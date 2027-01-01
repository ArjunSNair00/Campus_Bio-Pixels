// GTA-style vehicle camera controller: spring-damper chase cam, dynamic FOV,
// trauma shake, first-person cockpit eye + free-look, zoom + auto-centering.
// Six views cycled with V: 'far'/'mid'/'close' chase, 'fp' cockpit, 'front' nose
// camera, 'cinematic' low front-three-quarter tracking shot.
// Ported from cek_open-world.html.
const THREE = globalThis.THREE;

// Chase-camera presets for the three third-person views (cycled with V).
// 'far' matches the classic default chase view; mid/close step in toward the bumper.
const CHASE_PRESETS = {
  far:   { dist: 6.5,  min: 4.5, max: 11.0, busDist: 12.0, busMin: 8.0, busMax: 17.5, bikeDist: 5.4, pitch: 0.22  },
  mid:   { dist: 5.1,  min: 3.6, max: 8.5,  busDist: 8.2,  busMin: 6.0, busMax: 13.0, bikeDist: 4.4, pitch: 0.20  },
  close: { dist: 4.15, min: 2.9, max: 6.5,  busDist: 6.7,  busMin: 4.8, busMax: 10.0, bikeDist: 3.6, carDist: 3.55, pitch: 0.175 },
};

class VehicleCameraController {
  constructor(THREE, camera, options = {}) {
    this.THREE = THREE;
    this.camera = camera;
    this.heightFn = options.heightFn || (() => 0);
    this.getObstacles = options.getObstacles || (() => []);

    // Orbit offsets (relative to vehicle heading)
    this.yawOffset = 0;         // 0 = directly behind car
    this.pitch = 0.22;          // default cruising elevation (rad)
    this.distance = 6.5;        // follow distance (4.5..11.0)
    this.targetDistance = 6.5;
    this.viewMin = 4.5;         // per-view zoom clamps (set from the active view preset)
    this.viewMax = 11.0;
    this._viewKey = null;       // force the first update() to apply the view preset
    this.baseFov = 60;
    this.maxFov = 78;           // dynamic FOV ceiling (live tunable)
    this.chaseLock = false;     // lock camera behind vehicle toggle

    // Live-tunable dynamic feel parameters
    this.followStiffness = 10.0;
    this.accelLagScale = 1.0;
    this.lateralSwayScale = 1.0;

    this.lastMouseMoveTime = 0;
    this.idleDelay = 1.2;

    // Pure Three.js kinematic motion tracking (prevPos -> worldVel -> localVel -> accel)
    this._prevPos = new THREE.Vector3();
    this._hasPrevPos = false;
    this._worldVel = new THREE.Vector3();
    this._localVel = new THREE.Vector3();
    this._invQuat = new THREE.Quaternion();
    this._prevFwdSpeed = 0;
    this._smoothAccel = 0;
    this._smoothLatVel = 0;

    // Spring-damper offsets & trauma shake
    this._pivot = new THREE.Vector3();
    this._desiredPos = new THREE.Vector3();
    this._longInertia = 0;
    this._latSway = 0;
    this._dutchRoll = 0;
    this._trauma = 0;
    this._shakeTime = 0;
    this._rc = new THREE.Raycaster();
    this._dir = new THREE.Vector3();
    this._hasPivot = false;
    this._frontPos = new THREE.Vector3();
    this._hasFrontPos = false;
    this._cinePos = new THREE.Vector3();
    this._hasCinePos = false;
    // Procedural bump spring: vertical jolt + roll kick, decays via underdamped spring
    this._bumpY = 0;
    this._bumpV = 0;
    this._bumpRoll = 0;
    this._rough = 0;          // smoothed terrain roughness 0..1.2 (fed by wheel jounce)
    this._roughTime = 0;
  }

  onMouseDelta(dx, dy) {
    if (this.chaseLock) return;
    this.yawOffset -= dx * 0.0042;
    this.pitch = Math.max(-0.1, Math.min(1.1, this.pitch + dy * 0.0036));
    this.lastMouseMoveTime = performance.now() / 1000;
  }

  onWheel(deltaY) {
    this.targetDistance = Math.max(this.viewMin, Math.min(this.viewMax, this.targetDistance + deltaY * 0.0045));
  }

  addTrauma(amount) {
    this._trauma = Math.min(1.0, this._trauma + Math.max(0, Math.min(0.85, amount)));
  }

  // Sharp procedural jolt: landing, collision, hard curb strike. strength 0..1.3
  addBump(strength) {
    const s = Math.max(0, Math.min(1.3, strength || 0));
    if (s <= 0.01) return;
    this._bumpV -= s * 3.1;
    this._bumpRoll += (Math.random() - 0.5) * s * 0.22;
  }

  // Sustained rumble target for rough terrain (call every frame with measured roughness)
  addRough(v) {
    const r = Math.max(0, Math.min(1.2, v || 0));
    if (r > this._rough) this._rough = r;
  }

  reset(vehPos) {
    this._pivot.copy(vehPos);
    this._prevPos.copy(vehPos);
    this._hasPrevPos = true;
    this._hasPivot = true;
    this._prevFwdSpeed = 0;
    this._smoothAccel = 0;
    this._smoothLatVel = 0;
    this._longInertia = 0;
    this._latSway = 0;
    this._dutchRoll = 0;
    this._trauma = 0;
    this.yawOffset = 0;
    this.pitch = 0.22;
    this._viewKey = 'far';
    this._hasFrontPos = false;
    this._hasCinePos = false;
    this._bumpY = 0;
    this._bumpV = 0;
    this._bumpRoll = 0;
    this._rough = 0;
  }

  // view: 'far' | 'mid' | 'close' | 'fp' | 'front' | 'cinematic'
  // (legacy boolean isFirstPerson is still accepted: true -> 'fp', false -> 'far')
  update(dt, vehMesh, vh, view = 'far', steerInput = 0, shakeX = 0, shakeY = 0) {
    if (view === true) view = 'fp'; else if (view !== false && view != null) view = String(view); else view = 'far';
    const T = this.THREE, cam = this.camera;
    const safeDt = Math.min(0.05, Math.max(0.001, dt));
    const damp = (s) => 1 - Math.exp(-s * safeDt);

    // Procedural bump spring (landings, terrain chatter, collisions): vertical jolt
    // from an underdamped spring + a slowly-decaying roll kick, plus a high-frequency
    // roughness buzz while _rough is charged by the wheel-jounce feed.
    const kSpring = 62, cSpring = 8.0;
    this._bumpV += (-kSpring * this._bumpY - cSpring * this._bumpV) * safeDt;
    this._bumpY += this._bumpV * safeDt;
    this._bumpRoll *= Math.exp(-5.5 * safeDt);
    if (this._rough > 0) this._rough = Math.max(0, this._rough - safeDt * 1.5);
    this._roughTime += safeDt * (13 + 9 * this._rough);
    const roughAmp = Math.min(0.085, this._rough * this._rough * 0.065);
    const bumpY = this._bumpY + Math.sin(this._roughTime * 1.83) * roughAmp + Math.sin(this._roughTime * 3.41 + 0.7) * roughAmp * 0.6;
    const bumpRoll = this._bumpRoll + Math.sin(this._roughTime * 2.6 + 1.9) * roughAmp * 0.55;

    // 1. Smooth Kinematic Motion Tracking (uses physics velocity directly — zero sub-step jitter!)
    this._worldVel.copy(vh.vel);
    this._invQuat.copy(vehMesh.quaternion).invert();
    this._localVel.copy(this._worldVel).applyQuaternion(this._invQuat);

    // In this project's coordinate system: +X is forward, +Z is right
    const fwdSpeed = vh.forwardSpeed;
    const latSpeed = vh.lateralSpeed;
    const clampedAccel = Math.max(-14.0, Math.min(12.0, vh.accelLong));
    this._smoothAccel += (clampedAccel - this._smoothAccel) * damp(5.5);
    this._smoothLatVel += (latSpeed - this._smoothLatVel) * damp(6.0);

    // 6. Trauma Shake (triggered ONLY by real collisions via addTrauma(), never frame jitter!)
    this._trauma = Math.max(0, this._trauma - dt * 2.4);
    this._shakeTime += dt * 36.0;
    const tSq = this._trauma * this._trauma;
    const trX = Math.sin(this._shakeTime * 1.1) * tSq * 0.28;
    const trY = Math.cos(this._shakeTime * 1.7) * tSq * 0.20;

    // 4. Dynamic FOV Kick (per-view base -> per-view ceiling at top speed)
    const spdFrac = Math.min(1, Math.abs(fwdSpeed) / 30);
    const fovBase = view === 'cinematic' ? 50 : view === 'front' ? 66 : this.baseFov;
    const fovMax = view === 'cinematic' ? 56 : view === 'front' ? 78 : this.maxFov;
    const targetFov = fovBase + spdFrac * (fovMax - fovBase);
    if (Math.abs(cam.fov - targetFov) > 0.05) {
      cam.fov += (targetFov - cam.fov) * damp(5.2);
      cam.updateProjectionMatrix();
    }

    // Chase-view presets ('far' keeps the classic default; mid/close step in toward the bumper)
    const isChase = view === 'far' || view === 'mid' || view === 'close';
    const chase = isChase ? CHASE_PRESETS[view] : CHASE_PRESETS.far;
    const isBus = vh.vehicleType === 'bus';
    const isBike = vh.vehicleType === 'bike';
    const minDist = isBus ? chase.busMin : chase.min;
    const maxDist = isBus ? chase.busMax : chase.max;
    const restDist = isBus ? chase.busDist : (isBike ? chase.bikeDist : (vh.vehicleType === 'car' && chase.carDist ? chase.carDist : chase.dist));
    const restPitch = chase.pitch;
    this.viewMin = minDist;
    this.viewMax = maxDist;
    if (this._viewKey !== view) {
      this._viewKey = view;
      if (isChase) { this.targetDistance = restDist; this.pitch = restPitch; }
    }

    // Zoom & GTA-style Auto-Centering
    const clampedTargetDist = Math.max(minDist, Math.min(maxDist, this.targetDistance));
    this.distance += (clampedTargetDist - this.distance) * damp(9.0);

    const idleSec = performance.now() / 1000 - this.lastMouseMoveTime;
    const shouldAutoCenter = this.chaseLock || (idleSec > this.idleDelay && vh.speed > 1.5);
    if (shouldAutoCenter) {
      const targetYaw = vh.forwardSpeed < -0.9 ? Math.PI : 0;
      let diff = targetYaw - this.yawOffset;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.yawOffset += diff * damp(this.chaseLock ? 8.5 : 3.4);
      this.pitch += (restPitch - this.pitch) * damp(this.chaseLock ? 7.0 : 2.8);
    }

    // First-person cockpit camera with free-look
    if (view === 'fp') {
      const [ox, oy, oz] = vh.vMod.fpOffset;
      const eyeLocal = new T.Vector3(ox, oy, oz).applyEuler(vehMesh.rotation).add(vehMesh.position);
      cam.position.set(eyeLocal.x + (shakeX + trX) * 0.25, eyeLocal.y + (shakeY + trY) * 0.25 + bumpY, eyeLocal.z);
      const lookYaw = vh.yaw - this.yawOffset;
      const lookPitch = -vh.slopePitch - vh.pitch * 0.45 + Math.max(-0.55, Math.min(0.65, (0.22 - this.pitch) * 1.4));
      cam.lookAt(
        cam.position.x + Math.cos(lookYaw) * Math.cos(lookPitch) * 18,
        cam.position.y + Math.sin(lookPitch) * 18,
        cam.position.z + Math.sin(lookYaw) * Math.cos(lookPitch) * 18
      );
      if (Math.abs(bumpRoll) > 0.0005) cam.rotateZ(bumpRoll);
      return;
    }

    // Front-bumper camera: rigidly mounted on the nose, looking down the road
    if (view === 'front') {
      const fx0 = Math.cos(vh.yaw), fz0 = Math.sin(vh.yaw);
      const nose = vh.vehicleType === 'bus' ? 4.7 : vh.vehicleType === 'bike' ? 1.0 : vh.vehicleType === 'auto' ? 1.45 : 2.2;
      const noseH = vh.vehicleType === 'bus' ? 2.35 : vh.vehicleType === 'bike' ? 1.02 : vh.vehicleType === 'auto' ? 1.18 : 1.02;
      this._desiredPos.set(
        vehMesh.position.x + fx0 * nose,
        vehMesh.position.y + noseH,
        vehMesh.position.z + fz0 * nose
      );
      if (!this._hasFrontPos) { this._frontPos.copy(this._desiredPos); this._hasFrontPos = true; }
      this._frontPos.lerp(this._desiredPos, damp(12));
      cam.position.set(this._frontPos.x, this._frontPos.y + (shakeY + trY) * 0.2 + bumpY, this._frontPos.z);
      cam.lookAt(this._frontPos.x + fx0 * 20, this._frontPos.y - 0.75, this._frontPos.z + fz0 * 20);
      if (Math.abs(bumpRoll) > 0.0005) cam.rotateZ(bumpRoll);
      return;
    }

    // GTA-style cinematic: low front three-quarter tracking shot with a slow breathing sway
    if (view === 'cinematic') {
      const t = performance.now() / 1000;
      const fx0 = Math.cos(vh.yaw), fz0 = Math.sin(vh.yaw);
      const rx0 = -Math.sin(vh.yaw), rz0 = Math.cos(vh.yaw);
      const side = 5.1 + Math.sin(t * 0.42) * 1.5;          // drifts in and out on the right flank
      const lead = 5.6 + Math.cos(t * 0.31 + 0.8) * 1.6;    // ahead of the nose
      const height = 1.18 + Math.sin(t * 0.23 + 2.1) * 0.38;
      this._desiredPos.set(
        vehMesh.position.x + fx0 * lead + rx0 * side,
        vehMesh.position.y + height,
        vehMesh.position.z + fz0 * lead + rz0 * side
      );
      const gAtCam = this.heightFn(this._desiredPos.x, this._desiredPos.z) + 0.42;
      if (this._desiredPos.y < gAtCam) this._desiredPos.y = gAtCam;
      if (!this._hasCinePos) { this._cinePos.copy(this._desiredPos); this._hasCinePos = true; }
      this._cinePos.lerp(this._desiredPos, damp(4.2));
      cam.position.set(this._cinePos.x + shakeX + trX, this._cinePos.y + shakeY + trY + bumpY, this._cinePos.z);
      cam.lookAt(vehMesh.position.x, vehMesh.position.y + (vh.vehicleType === 'bus' ? 2.3 : 1.15), vehMesh.position.z);
      if (Math.abs(bumpRoll) > 0.0005) cam.rotateZ(bumpRoll);
      return;
    }

    // 3. Acceleration & Braking Inertia (longitudinal follow distance offset)
    // accel > 0 pushes camera back; accel < 0 surges camera forward toward rear bumper
    const targetLongLag = Math.max(-1.1, Math.min(1.4, this._smoothAccel * 0.09 * this.accelLagScale));
    this._longInertia += (targetLongLag - this._longInertia) * damp(6.0);
    const effectiveDist = Math.max(minDist - 0.6, Math.min(maxDist + 2.2, this.distance + this._longInertia));

    // 5. Lateral Sway & Dutch Roll (3° max tilt tied to lateral velocity & steering)
    const targetLatSway = Math.max(-1.6, Math.min(1.6, (this._smoothLatVel * 0.18 - steerInput * 0.45) * this.lateralSwayScale));
    this._latSway += (targetLatSway - this._latSway) * damp(6.5);
    const targetRoll = Math.max(-0.068, Math.min(0.068, (this._smoothLatVel * 0.0085 - steerInput * 0.022) * this.lateralSwayScale));
    this._dutchRoll += (targetRoll - this._dutchRoll) * damp(6.0);

    // 2. Frame-rate independent spring-damper chase pivot with velocity look-ahead
    const rx = -Math.sin(vh.yaw), rz = Math.cos(vh.yaw);
    const targetPivot = new T.Vector3(
      vehMesh.position.x + this._worldVel.x * 0.05 + rx * this._latSway * 0.55,
      vehMesh.position.y + (vh.vehicleType === 'bus' ? 2.2 : 1.38),
      vehMesh.position.z + this._worldVel.z * 0.05 + rz * this._latSway * 0.55
    );
    if (!this._hasPivot) { this._pivot.copy(targetPivot); this._hasPivot = true; }
    this._pivot.lerp(targetPivot, damp(this.followStiffness));

    const worldYaw = vh.yaw - this.yawOffset;
    const horiz = Math.cos(this.pitch) * effectiveDist;
    const vert = Math.sin(this.pitch) * effectiveDist;
    this._desiredPos.set(
      this._pivot.x - Math.cos(worldYaw) * horiz + rx * this._latSway * 0.35,
      this._pivot.y + vert + 0.55,
      this._pivot.z - Math.sin(worldYaw) * horiz + rz * this._latSway * 0.35
    );

    // Ground & obstacle anti-clip raycast
    const gAtCam = this.heightFn(this._desiredPos.x, this._desiredPos.z) + 0.45;
    if (this._desiredPos.y < gAtCam) this._desiredPos.y = gAtCam;
    this._dir.subVectors(this._desiredPos, this._pivot);
    const idealLen = this._dir.length();
    if (idealLen > 0.1) {
      this._dir.divideScalar(idealLen);
      const obs = this.getObstacles();
      if (obs.length > 0) {
        this._rc.set(this._pivot, this._dir);
        this._rc.near = 0.25; this._rc.far = idealLen;
        const hits = this._rc.intersectObjects(obs, false);
        if (hits.length > 0) {
          this._desiredPos.copy(this._pivot).addScaledVector(this._dir, Math.max(2.0, hits[0].distance - 0.30));
        }
      }
    }

    cam.position.set(this._desiredPos.x + shakeX + trX, this._desiredPos.y + shakeY + trY + bumpY, this._desiredPos.z);
    cam.lookAt(this._pivot);
    // Apply subtle Dutch roll + bump kick around view axis after lookAt
    if (Math.abs(this._dutchRoll + bumpRoll) > 0.0005) {
      cam.rotateZ(this._dutchRoll + bumpRoll);
    }
  }
}


export { VehicleCameraController };
