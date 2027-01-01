// Vehicle handling: GTA4-heavy / GTA6-modern presets, per-type vehicle mods,
// and a fixed-step raycast/suspension/tyre-slip physics model with CCD ramming.
// Ported from cek_open-world.html.
import { resolveTrafficRammingCCD } from './trafficPhysics.js';

const HANDLING_PRESETS = {
  GTA4_HEAVY: {
    name: 'GTA 4 HEAVY', shortName: 'G4',
    mass: 1680, wheelbase: 2.68, trackWidth: 1.66, cgHeight: 0.65, wheelRadius: 0.38,
    restLength: 0.54, springStiffness: 24000, dampingCompression: 2700, dampingRebound: 3400,
    antiRollStiffness: 5200, maxPitchAngle: 0.095, maxRollAngle: 0.125,
    pitchResponse: 4.8, rollResponse: 4.2,
    frontGrip: 0.90, rearGrip: 0.92, loadSensitivity: 0.24,
    handbrakeFrontGrip: 0.90, handbrakeRearGrip: 0.45, handbrakeRecovery: 0.30, lateralDriftBias: 1.38,
    gears: [3.10, 1.95, 1.36, 1.02, 0.82], finalDrive: 3.55, reverseRatio: 2.95,
    idleRpm: 760, redline: 6200, peakTorque: 122, engineBrake: 2.1, brakeForce: 9200,
    dragCoeff: 0.62, rollingResist: 195, topSpeed: 26, turbo: 0.18,
    maxSteerAngle: 0.54, steerHighSpeedFade: 0.64, steerInRate: 2.6, steerReturnRate: 3.0,
    counterSteerAssist: 0.18, airStabilize: 2.8, normalAlignRate: 5.8,
  },
  GTA6_MODERN: {
    name: 'BEAMNG / GTA6', shortName: 'G6',
    mass: 1520, wheelbase: 2.68, trackWidth: 1.66, cgHeight: 0.56, wheelRadius: 0.38,
    restLength: 0.48, springStiffness: 33000, dampingCompression: 3600, dampingRebound: 4300,
    antiRollStiffness: 11200, maxPitchAngle: 0.068, maxRollAngle: 0.082,
    pitchResponse: 6.4, rollResponse: 5.8,
    frontGrip: 1.00, rearGrip: 0.98, loadSensitivity: 0.22,
    handbrakeFrontGrip: 0.90, handbrakeRearGrip: 0.45, handbrakeRecovery: 0.30, lateralDriftBias: 1.24,
    gears: [3.25, 2.08, 1.42, 1.08, 0.86], finalDrive: 3.68, reverseRatio: 3.05,
    idleRpm: 800, redline: 6800, peakTorque: 142, engineBrake: 2.6, brakeForce: 10800,
    dragCoeff: 0.56, rollingResist: 175, topSpeed: 28, turbo: 0.30,
    maxSteerAngle: 0.52, steerHighSpeedFade: 0.60, steerInRate: 3.5, steerReturnRate: 4.2,
    counterSteerAssist: 0.28, airStabilize: 4.0, normalAlignRate: 7.2,
  },
};

const _VH_VEH_MODS = {
  car: {
    label: 'Car', massScale: 1.0, wb: 2.68, tw: 1.66, wr: 0.38, colRadius: 1.65,
    torqueScale: 1.0, brakeScale: 1.0, gripScale: 1.0, topScale: 1.0, steerScale: 1.0,
    gears: [3.25, 2.08, 1.42, 1.08, 0.86], redline: 6800, idleRpm: 800,
    engineChar: 'i4', cylinders: 4, horn: 'sedan', airBrakes: false, turboMul: 1.0,
    leanMode: false, cgH: 0.58, box: [2.05, 1.5, 0.87], fpOffset: [-0.14, 1.09, 0.34], camDist: 6.8, camH: 2.4,
    rearSkidZ: [-0.72, 0.72], rearSkidX: -1.18,
  },
  bus: {
    label: 'Bus', massScale: 6.2, wb: 5.45, tw: 2.24, wr: 0.52, colRadius: 2.75,
    torqueScale: 5.2, brakeScale: 4.0, gripScale: 0.85, topScale: 0.82, steerScale: 0.78,
    gears: [4.4, 2.8, 1.9, 1.35, 1.0], redline: 2400, idleRpm: 620,
    engineChar: 'diesel', cylinders: 6, horn: 'bus', airBrakes: true, turboMul: 1.6,
    leanMode: false, cgH: 1.12, box: [4.8, 2.75, 1.25], fpOffset: [3.86, 2.26, 0.68], camDist: 10.5, camH: 3.6,
    rearSkidZ: [-0.95, 0.95], rearSkidX: -2.95,
  },
  auto: {
    label: 'Auto', massScale: 0.36, wb: 1.75, tw: 1.24, wr: 0.28, colRadius: 1.15,
    torqueScale: 0.24, brakeScale: 0.38, gripScale: 0.88, topScale: 0.48, steerScale: 1.15,
    gears: [3.4, 2.1, 1.44, 1.12, 0.90], redline: 5400, idleRpm: 1000,
    engineChar: 'thump', cylinders: 1, horn: 'auto', airBrakes: false, turboMul: 0.0,
    leanMode: false, cgH: 0.78, box: [1.35, 1.55, 0.72], fpOffset: [-0.12, 1.32, 0.0], camDist: 5.6, camH: 2.1,
    rearSkidZ: [-0.52, 0.52], rearSkidX: -0.78,
  },
  bike: {
    label: 'Motorcycle', massScale: 0.17, wb: 1.44, tw: 0.0, wr: 0.31, colRadius: 0.82,
    torqueScale: 0.19, brakeScale: 0.32, gripScale: 1.08, topScale: 1.04, steerScale: 1.08,
    gears: [2.85, 1.95, 1.45, 1.16, 0.96], redline: 8200, idleRpm: 1200,
    engineChar: 'thump', cylinders: 1, horn: 'bike', airBrakes: false, turboMul: 0.0,
    leanMode: true, cgH: 0.55, box: [0.95, 1.1, 0.35], fpOffset: [-0.18, 1.24, 0.0], camDist: 5.0, camH: 1.9,
    rearSkidZ: [0.0], rearSkidX: -0.72,
  },
};

const _gndResult = { y: 0, nx: 0, ny: 1, nz: 0 };
class VehicleHandling {
  constructor(vehicleMesh, options = {}) {
    this.mesh = vehicleMesh;
    this.presetKey = options.presetKey || 'GTA6_MODERN';
    this.preset = HANDLING_PRESETS[this.presetKey];
    this.vehicleType = options.vehicleType || 'car';
    this.vMod = _VH_VEH_MODS[this.vehicleType] || _VH_VEH_MODS.car;
    this.heightFn = options.heightFn || (() => 0);
    this.walkableZones = options.walkableZones || [];
    this.raycastTargets = options.raycastTargets || [];
    this.collisionCheck = options.collisionCheck || null;
    this.otherCarsFn = options.otherCarsFn || (() => []);
    this.onCrash = options.onCrash || null;
    this.fixedDt = 1 / 60; this._accum = 0;
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3();
    this.prevPos = new THREE.Vector3(); this.currPos = new THREE.Vector3();
    this.prevQuat = new THREE.Quaternion(); this.currQuat = new THREE.Quaternion();
    this._targetEuler = new THREE.Euler(0, 0, 0, 'YXZ');
    this._hbPressTime = 0; this.slipAngle = 0;
    this.yaw = 0; this.yawRate = 0;
    this.pitch = 0; this.roll = 0; this.pitchVel = 0; this.rollVel = 0;
    this.slopePitch = 0; this.slopeRoll = 0; this.inertiaY = 2400;
    this.wheelComp = [0,0,0,0]; this.wheelCompPrev = [0,0,0,0]; this.wheelLoad = [0,0,0,0];
    this.wheelGrounded = [true,true,true,true]; this.groundedCount = 4; this.wasAirborne = false; this.rolledOver = false;
    this.scraping = false; this.scrapePower = 0; this.scrapeX = 0; this.scrapeY = 0; this.scrapeZ = 0; this.latTireAccel = 0;
    this.scrapeNx = 0; this.scrapeNz = 0;
    this.prevLift = 0; this.currLift = 0;
    this._liftEuler = new THREE.Euler(0, 0, 0, 'YXZ'); this._liftQuat = new THREE.Quaternion(); this._liftV = new THREE.Vector3();
    this._boxCorners = [];
    this.steerAngle = 0; this.throttle = 0; this.brake = 0; this.handbrake = false;
    this._hbRecovery = 1.0; this.gear = 0; this.gearLabel = 'N';
    this.rpm = this.vMod.idleRpm; this.boost = 0; this.shiftTimer = 0;
    this.slip = 0; this.isSkidding = false;
    this.forwardSpeed = 0; this.lateralSpeed = 0; this.speed = 0;
    this.accelLong = 0; this.accelLat = 0; this.damage = 0; this.engineOn = true; this.events = [];
    this._rc = new THREE.Raycaster(); this._down = new THREE.Vector3(0,-1,0);
    this._tmpO = new THREE.Vector3(); this._tmpN = new THREE.Vector3(0,1,0);
    this._hps = [[0, 0], [0, 0], [0, 0], [0, 0]];
    this.attach(vehicleMesh, this.vehicleType);
  }
  attach(vehicleMesh, vehicleType = 'car') {
    this.mesh = vehicleMesh; this.vehicleType = vehicleType;
    this.vMod = _VH_VEH_MODS[vehicleType] || _VH_VEH_MODS.car;
    this.pos.copy(vehicleMesh.position); this.prevPos.copy(this.pos); this.currPos.copy(this.pos);
    this.prevQuat.copy(vehicleMesh.quaternion); this.currQuat.copy(vehicleMesh.quaternion);
    this.yaw = -vehicleMesh.rotation.y; this._hbPressTime = 0; this.slipAngle = 0;
    this.vel.set(0,0,0); this.yawRate = 0; this.pitch = 0; this.roll = 0; this.pitchVel = 0; this.rollVel = 0;
    this.steerAngle = 0; this.gear = 0; this.gearLabel = 'N'; this.rpm = this.vMod.idleRpm;
    this.boost = 0; this.shiftTimer = 0; this._hbRecovery = 1.0; this._accum = 0;
    this.isSkidding = false; this.wasAirborne = false; this.rolledOver = false;
    this.scraping = false; this.scrapePower = 0; this.prevLift = 0; this.currLift = 0;
    this._recomputeInertia();
  }
  _recomputeInertia() {
    const m = this.preset.mass * this.vMod.massScale, L = this.vMod.wb * 1.45, W = Math.max(0.55, this.vMod.tw) * 1.1;
    this.inertiaY = m * (L * L + W * W) / 12;
    // Hoist the axle offsets (fixed per vehicle) so _step() never allocates them.
    const hWB = this.vMod.wb * 0.5, hTW = this.vMod.tw * 0.5;
    const hps = this._hps;
    hps[0][0] = hWB; hps[0][1] = -hTW;
    hps[1][0] = hWB; hps[1][1] = hTW;
    hps[2][0] = -hWB; hps[2][1] = -hTW;
    hps[3][0] = -hWB; hps[3][1] = hTW;
    // 8 body-box corners (used for rollover lift so tyres never sink into ground
    // and for locating the low contact point while scraping).
    const b = this.vMod.box || [2.0, 1.5, 0.85];
    this._boxCorners.length = 0;
    for (const sx of [-1, 1]) for (const sy of [0, 1]) for (const sz of [-1, 1])
      this._boxCorners.push(new THREE.Vector3(sx * b[0], sy * b[1], sz * b[2]));
  }
  setPreset(key) {
    if (!HANDLING_PRESETS[key]) return this.presetKey;
    this.presetKey = key; this.preset = HANDLING_PRESETS[key]; this._recomputeInertia(); return key;
  }
  togglePreset() { return this.setPreset(this.presetKey === 'GTA4_HEAVY' ? 'GTA6_MODERN' : 'GTA4_HEAVY'); }
  teleport(x, z, yaw = this.yaw) {
    this.pos.set(x, this.heightFn(x, z), z); this.vel.set(0,0,0);
    this.yaw = yaw; this.yawRate = 0; this.pitch = 0; this.roll = 0; this.pitchVel = 0; this.rollVel = 0;
    this.vel.y = 0; this.rolledOver = false; this.scraping = false; this.scrapePower = 0;
    this._syncMesh();
  }
  drainEvents() { const e = this.events; this.events = []; return e; }
  // Scratch result — _step() consumes it synchronously per wheel, no copies escape.
  _sampleGroundAt(wx, wz, rayStartY) {
    const out = _gndResult;
    let bestY = this.heightFn(wx, wz);
    for (let i = 0; i < this.walkableZones.length; i++) {
      const z = this.walkableZones[i];
      if (wx >= z.minX && wx <= z.maxX && wz >= z.minZ && wz <= z.maxZ) bestY = Math.max(bestY, z.getY(wx, wz));
    }
    const eps = 0.65;
    const hx = this.heightFn(wx + eps, wz) - this.heightFn(wx - eps, wz);
    const hz = this.heightFn(wx, wz + eps) - this.heightFn(wx, wz - eps);
    let nx = -hx, ny = eps * 2, nz = -hz;
    const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    if (this.raycastTargets.length > 0) {
      this._tmpO.set(wx, rayStartY, wz); this._rc.set(this._tmpO, this._down);
      this._rc.near = 0.01; this._rc.far = 3.2;
      const hits = this._rc.intersectObjects(this.raycastTargets, false);
      if (hits.length > 0 && hits[0].point.y > bestY - 0.02 && hits[0].point.y <= rayStartY) {
        bestY = hits[0].point.y;
        if (hits[0].face) {
          this._tmpN.copy(hits[0].face.normal).transformDirection(hits[0].object.matrixWorld).normalize();
          nx = this._tmpN.x; ny = this._tmpN.y; nz = this._tmpN.z;
        }
      }
    }
    out.y = bestY; out.nx = nx; out.ny = ny; out.nz = nz;
    return out;
  }
  _torqueCurve(rpm) {
    const norm = Math.max(0, Math.min(1, rpm / this.vMod.redline));
    return this.preset.peakTorque * this.vMod.torqueScale * (0.56 + 0.44 * Math.sin(Math.pow(norm, 0.78) * Math.PI)) * (1 + 0.35 * this.boost);
  }
  update(dt, input = {}) {
    const clampedDt = Math.min(0.05, Math.max(0, dt));
    this._accum += clampedDt;
    let steps = 0;
    while (this._accum >= this.fixedDt && steps < 6) {
      this.prevPos.copy(this.currPos);
      this.prevQuat.copy(this.currQuat);
      this.prevLift = this.currLift;
      this._step(this.fixedDt, input);
      this.currPos.copy(this.pos);
      // Convention: roll > 0 = body leans right (Euler X positive); slopeRoll
      // is the terrain's rise toward local right, so it subtracts.
      this._targetEuler.set(this.roll - this.slopeRoll, -this.yaw, this.slopePitch + this.pitch, 'YXZ');
      this.currQuat.setFromEuler(this._targetEuler);
      this.currLift = this._visualLift();
      this._accum -= this.fixedDt;
      steps++;
    }
    const alpha = Math.max(0, Math.min(1, this._accum / this.fixedDt));
    this.mesh.position.lerpVectors(this.prevPos, this.currPos, alpha);
    this.mesh.position.y += this.prevLift + (this.currLift - this.prevLift) * alpha;
    this.mesh.quaternion.slerpQuaternions(this.prevQuat, this.currQuat, alpha);
  }
  // Vertical lift applied to the visual mesh (not the physics pos) so that
  // tilting/rolling the rigid model around its ground-level origin never pushes
  // the low-side wheels or the body shell below the terrain.
  _visualLift() {
    if (this.vMod.leanMode) return 0;
    const corners = this._boxCorners;
    if (!corners || corners.length === 0) return 0;
    this._liftEuler.set(this.roll, 0, this.pitch, 'YXZ');
    this._liftQuat.setFromEuler(this._liftEuler);
    let minY = 0;
    for (let i = 0; i < corners.length; i++) {
      this._liftV.copy(corners[i]).applyQuaternion(this._liftQuat);
      if (this._liftV.y < minY) minY = this._liftV.y;
    }
    return -minY;
  }
  _step(dt, input) {
    const p = this.preset, vm = this.vMod, m = p.mass * vm.massScale, g = 9.81;
    const wb = vm.wb, wr = vm.wr, redline = vm.redline, idleRpm = vm.idleRpm;
    const hWB = wb * 0.5; // half wheelbase — used by the lateral-grip/slip-angle block below
    this.scraping = false; this.scrapePower = 0;
    const rawT = Math.max(0, Math.min(1, input.throttle || 0));
    const rawB = Math.max(0, Math.min(1, input.brake || 0));
    const rawS = Math.max(-1, Math.min(1, input.steer || 0));
    const hb = !!input.handbrake;
    if (hb !== this.handbrake) { this.handbrake = hb; this.events.push({ type: 'handbrake', engaged: hb, air: vm.airBrakes }); }
    if (hb) this._hbPressTime += dt; else this._hbPressTime = 0;
    this._hbRecovery = hb ? 0 : Math.min(1, this._hbRecovery + dt / (p.handbrakeRecovery || 0.30));
    this.throttle += (rawT - this.throttle) * Math.min(1, dt * (vm.leanMode ? 13 : 10));
    this.brake += (rawB - this.brake) * Math.min(1, dt * 12);

    const fx = Math.cos(this.yaw), fz = Math.sin(this.yaw), rx = -Math.sin(this.yaw), rz = Math.cos(this.yaw);
    let vF = this.vel.x * fx + this.vel.z * fz, vL = this.vel.x * rx + this.vel.z * rz;
    const speedAbs = Math.hypot(vF, vL);

    const speedFade = 1 - Math.min(1, speedAbs / 38) * p.steerHighSpeedFade;
    const maxS = p.maxSteerAngle * vm.steerScale * speedFade;
    let targetSteer = -rawS * maxS;
    this.slipAngle = speedAbs > 1.5 ? Math.atan2(vL, Math.max(1.5, Math.abs(vF))) : 0;
    if (speedAbs > 3.8 && Math.abs(vL) > 0.8 && !vm.leanMode) {
      // Subtle automatic counter-steer assistance proportional to slip angle
      const csBoost = this.handbrake ? 1.45 : 1.0;
      targetSteer -= this.slipAngle * p.counterSteerAssist * csBoost * Math.sign(vF || 1);
      targetSteer = Math.max(-maxS * 1.28, Math.min(maxS * 1.28, targetSteer));
    }
    this.steerAngle += (targetSteer - this.steerAngle) * Math.min(1, dt * (Math.abs(rawS) > 0.01 ? p.steerInRate : p.steerReturnRate));

    const hps = this._hps;
    // Per-wheel ground sampling + unilateral contact constraint.
    // Each wheel is checked against the terrain directly beneath it. A wheel
    // in reach (gap <= contactEps) applies a rigid non-penetration constraint:
    // the body is held at the contact plane and its velocity is projected onto
    // the terrain tangent (only the into-ground normal component is removed).
    // That follows slopes smoothly with no fake lift, and because the contact
    // is unilateral, crests/ramps keep their upward velocity (launch) and
    // cliff edges simply have no ground beneath them (freefall).
    let avgNx = 0, avgNy = 0, avgNz = 0;
    let avgHitY = 0;
    const CONTACT_EPS = 0.10;
    const kSusp = p.springStiffness;
    for (let i = 0; i < 4; i++) {
      const wx = this.pos.x + fx * hps[i][0] + rx * hps[i][1], wz = this.pos.z + fz * hps[i][0] + rz * hps[i][1];
      const hit = this._sampleGroundAt(wx, wz, this.pos.y + p.restLength + 0.8);
      const gap = this.pos.y - hit.y;             // + above ground, - penetrated
      this.wheelCompPrev[i] = this.wheelComp[i];
      this.wheelComp[i] = Math.max(0, Math.min(p.restLength, -gap));
      avgHitY += hit.y; avgNx += hit.nx; avgNy += hit.ny; avgNz += hit.nz;
    }
    // Ground plane fitted through all four wheel samples: on a slope the wheel
    // heights differ, so contact is judged against the plane at the body centre.
    avgHitY *= 0.25;
    const invN = 1 / (Math.hypot(avgNx, avgNy, avgNz) || 1);
    avgNx *= invN; avgNy *= invN; avgNz *= invN;
    const contactCount = this.pos.y <= avgHitY + CONTACT_EPS ? 4 : 0;
    for (let i = 0; i < 4; i++) {
      const on = contactCount > 0;
      this.wheelGrounded[i] = on;
      // Static wheel load (for grip/telemetry only; vertical motion is the
      // constraint below, not a spring push that would launch the car).
      this.wheelLoad[i] = on ? m * g * 0.25 : 0;
    }
    this.groundedCount = contactCount;
    const tgtSP = Math.atan2(-(avgNx * fx + avgNz * fz), Math.max(0.25, avgNy));
    const tgtSR = Math.atan2(-(avgNx * rx + avgNz * rz), Math.max(0.25, avgNy));
    // Gravity always applies to vertical velocity first.
    const vyBefore = this.vel.y;
    this.vel.y -= g * dt;
    this.pos.y += this.vel.y * dt;
    // Contact constraint: a wheel is truly on the ground if it is within reach
    // AND the body is not pulling away from the surface along the normal.
    const vn = this.vel.x * avgNx + this.vel.y * avgNy + this.vel.z * avgNz;
    const touching = contactCount > 0 && (this.pos.y <= avgHitY + CONTACT_EPS) && vn <= 0.9;
    if (touching) {
      // Seat the body exactly on the contact plane: tyre bottoms touch the
      // ground (no hover) and can never sink below it.
      this.pos.y = avgHitY;
      if (vn < 0) {
        // Inelastic normal response: remove only the into-ground component,
        // preserving tangential momentum (so downhill speed keeps building).
        this.vel.x -= vn * avgNx; this.vel.y -= vn * avgNy; this.vel.z -= vn * avgNz;
      }
      // Wheel-load compression for landing feedback (purely cosmetic/audio).
      if (this.wasAirborne && vyBefore < -2.6) {
        const lp = Math.min(1, Math.abs(vyBefore) / 10);
        this.pitchVel -= lp * 0.9; this.events.push({ type: 'impact', power: lp * 0.55 });
        if (this.onCrash) this.onCrash(lp * 0.45);
        // Landing askew on a slope preserves the body's attitude and pushes
        // it over sideways/nose-down — enough to flip on bad landings.
        this.rollVel += (-tgtSR - this.roll) * lp * 1.5;
        this.pitchVel += (-tgtSP - this.pitch) * lp * 1.0;
      }
      this.wasAirborne = false;
      this.slopePitch += (tgtSP - this.slopePitch) * Math.min(1, dt * p.normalAlignRate);
      this.slopeRoll += (tgtSR - this.slopeRoll) * Math.min(1, dt * p.normalAlignRate);
    } else {
      this.wasAirborne = true;
      this.slopePitch *= Math.exp(-p.airStabilize * dt); this.slopeRoll *= Math.exp(-p.airStabilize * dt);
    }

    this.shiftTimer = Math.max(0, this.shiftTimer - dt);
    const ratio = vF < -0.5 ? p.reverseRatio : vm.gears[this.gear];
    const wRpm = (Math.abs(vF) / (2 * Math.PI * wr)) * ratio * p.finalDrive * 60;
    const clutch = Math.max(0, 1 - Math.abs(vF) / 7);
    this.rpm += (Math.min(redline + 80, Math.max(wRpm, idleRpm + this.throttle * redline * 0.36 * clutch)) - this.rpm) * Math.min(1, dt * 14);
    if (vF > -0.2 && this.shiftTimer <= 0 && !this.wasAirborne) {
      if (this.rpm > redline * 0.91 && this.gear < vm.gears.length - 1) {
        const bp = this.boost; this.gear++; this.shiftTimer = vm.engineChar === 'diesel' ? 0.55 : 0.30;
        this.boost *= 0.55; this.pitchVel -= 0.14; this.events.push({ type: 'shift', up: true, gear: this.gear });
        if (bp > 0.25) this.events.push({ type: 'blowoff', boost: bp });
      } else if (this.rpm < redline * 0.38 && this.gear > 0) {
        this.gear--; this.shiftTimer = 0.28; this.events.push({ type: 'shift', up: false, gear: this.gear });
      }
    }
    const spool = Math.max(0, Math.min(1, (this.rpm - redline * 0.30) / (redline * 0.42)));
    const bt = p.turbo * vm.turboMul * spool * (0.2 + 0.8 * this.throttle);
    this.boost += (bt - this.boost) * Math.min(1, dt * (bt > this.boost ? 2.6 : 4.2));

    const prevVF = vF, prevVL = vL;
    let fLong = 0;
    if (!this.wasAirborne && !this.rolledOver) {
      const top = p.topSpeed * vm.topScale;
      const revMax = vm.engineChar === 'diesel' ? -7 : -12;
      if (vF < -0.15) {
        // Actively reversing: W brakes forward, S drives backward smoothly
        if (this.throttle > 0.05) fLong += p.brakeForce * vm.brakeScale * 0.95 * this.throttle;
        if (this.brake > 0.05 && vF > revMax) fLong -= p.brakeForce * vm.brakeScale * 0.46 * this.brake;
      } else {
        if (this.throttle > 0.05 && vF < top && this.shiftTimer <= 0.12)
          fLong += ((this._torqueCurve(this.rpm) * ratio * p.finalDrive) / wr) * this.throttle;
        if (this.brake > 0.05) {
          // Strong braking when moving forward; cleanly engage reverse gear once near zero
          fLong -= p.brakeForce * vm.brakeScale * (vF > 0.5 ? this.brake : 0.55 * this.brake);
        }
      }
      if (this.throttle < 0.05 && this.brake < 0.05 && Math.abs(vF) > 0.3)
        fLong -= Math.sign(vF) * p.engineBrake * m * 0.22 * (this.rpm / redline + 0.2);
      // Momentum preservation: light rear braking on initial press, reduced rolling drag during slide
      if (this.handbrake && this._hbPressTime < 0.16) fLong -= Math.sign(vF) * p.brakeForce * vm.brakeScale * 0.16 * Math.min(1, Math.abs(vF));
      const dragScale = (this.handbrake && Math.abs(vL) > 1.2) ? 0.35 : 1.0;
      fLong -= p.rollingResist * dragScale * vm.massScale * Math.sign(vF) * Math.min(1, Math.abs(vF));
      fLong -= p.dragCoeff * vm.massScale * 0.7 * vF * Math.abs(vF);
      // Gravity along the slope: real downhill acceleration, uphill drag.
      fLong -= m * g * Math.sin(tgtSP);
    }

    const wtLong = (m * (fLong / m) * p.cgHeight) / wb;
    const sF = m * g * 0.52, sR = m * g * 0.48;
    const fLoad = Math.max(m * g * 0.15, sF - wtLong), rLoad = Math.max(m * g * 0.15, sR + wtLong);
    // Split front/rear lateral grip: front stays high (~0.9) while rear drops on handbrake;
    // handbrake also switches the rear tire to a locked (kinetic-friction) patch model below
    const hbFront = (p.handbrakeFrontGrip ?? 0.9) + (1 - (p.handbrakeFrontGrip ?? 0.9)) * this._hbRecovery;
    const muF = p.frontGrip * vm.gripScale * Math.max(0.65, Math.min(1.25, 1 - p.loadSensitivity * (fLoad / sF - 1))) * hbFront;
    const hbFactor = (p.handbrakeRearGrip ?? 0.25) + (1 - (p.handbrakeRearGrip ?? 0.25)) * this._hbRecovery;
    const muR = p.rearGrip * vm.gripScale * Math.max(0.65, Math.min(1.25, 1 - p.loadSensitivity * (rLoad / sR - 1))) * hbFactor;

    let yawT = 0, fLat = 0;
    if (!this.wasAirborne && !this.rolledOver) {
      const vSafe = Math.max(1.2, Math.abs(vF));
      const aF = Math.atan2(vL + this.yawRate * hWB, vSafe) - this.steerAngle * Math.sign(vF || 1);
      const aR = Math.atan2(vL - this.yawRate * hWB, vSafe);
      const tc = (a, ld, mu, st) => -ld * mu * Math.sin(1.45 * Math.atan(st * a));
      const fLF = tc(aF, fLoad, muF, 5.4);
      let fLR;
      if (this.handbrake) { const vR = vL - this.yawRate * hWB; fLR = -rLoad * muR * Math.sign(vR) * Math.min(1, Math.abs(vR) / 0.4); }
      else fLR = tc(aR, rLoad, muR, 5.0);
      const ls = Math.min(1, speedAbs / 2.8);
      fLat = (fLF + fLR) * ls; yawT = (fLF * hWB - fLR * hWB) * ls;
      if (this.handbrake && speedAbs > 3.5) yawT += (-rawS) * this.inertiaY * 0.3 * Math.min(1, speedAbs / 12);
      yawT -= this.yawRate * this.inertiaY * (this.handbrake ? 1.4 : 2.7);
      const bYaw = (vF / wb) * Math.tan(this.steerAngle);
      if (speedAbs < 6.5 && !this.handbrake) { const kl = 1 - speedAbs / 6.5; this.yawRate = this.yawRate * (1 - kl) + bYaw * kl; }
      else this.yawRate += (yawT / this.inertiaY) * dt;
      fLat -= m * g * Math.sin(tgtSR);
      this.latTireAccel = fLat / m;
      vF += (fLong / m) * dt; vL += (fLat / m) * dt;
      vL *= Math.exp(-(((muF + muR) * 0.5) * (this.handbrake ? 0.50 : 3.0 * (1 / p.lateralDriftBias))) * dt);
      if (Math.abs(vF) < 0.06 && this.throttle < 0.05 && this.brake < 0.05) vF = 0;
    } else { this.yawRate *= Math.exp(-p.airStabilize * dt); this.latTireAccel = 0; }

    const maxYaw = vm.engineChar === 'diesel' ? 1.25 : vm.leanMode ? 2.4 : 1.95;
    this.yawRate = Math.max(-maxYaw, Math.min(maxYaw, this.yawRate));
    this.yaw += this.yawRate * dt;

    const nextVx = fx * vF + rx * vL, nextVz = fz * vF + rz * vL;
    const nextX = this.pos.x + nextVx * dt, nextZ = this.pos.z + nextVz * dt;

    let blocked = false;
    const outOfBounds = Math.abs(nextX) >= 735 || Math.abs(nextZ) >= 735;
    if (outOfBounds || (this.collisionCheck && this.collisionCheck(nextX, nextZ, vm.colRadius))) {
      blocked = true;
      const spd = Math.hypot(nextVx, nextVz);
      // Glancing contact: slide along the obstacle instead of dead-stopping,
      // and flag continuous scraping (sparks + grinding sound read this state).
      let slideAxis = 0;
      if (!outOfBounds && this.collisionCheck) {
        const okX = !this.collisionCheck(nextX, this.pos.z, vm.colRadius);
        const okZ = !this.collisionCheck(this.pos.x, nextZ, vm.colRadius);
        if (okX && okZ && Math.abs(nextVx) > 0.04 && Math.abs(nextVz) > 0.04)
          slideAxis = Math.abs(nextVx) >= Math.abs(nextVz) ? 1 : 2;
        else if (okX && Math.abs(nextVx) > 0.04) slideAxis = 1;
        else if (okZ && Math.abs(nextVz) > 0.04) slideAxis = 2;
      }
      if (slideAxis === 1) {
        this.pos.x = nextX; this.vel.x = nextVx; this.vel.z = 0;
        const side = nextVz >= 0 ? 1 : -1; // obstacle lies on that local side
        this.scraping = spd > 1.4; this.scrapePower = Math.min(1, spd / 12);
        this.scrapeNx = 0; this.scrapeNz = -side;
        this.scrapeX = this.pos.x; this.scrapeZ = this.pos.z + side * vm.colRadius;
        this.scrapeY = this.pos.y + 0.42;
      } else if (slideAxis === 2) {
        this.pos.z = nextZ; this.vel.z = nextVz; this.vel.x = 0;
        const side = nextVx >= 0 ? 1 : -1;
        this.scraping = spd > 1.4; this.scrapePower = Math.min(1, spd / 12);
        this.scrapeNx = -side; this.scrapeNz = 0;
        this.scrapeX = this.pos.x + side * vm.colRadius; this.scrapeZ = this.pos.z;
        this.scrapeY = this.pos.y + 0.42;
      } else {
        if (spd > 2.4) { this.events.push({ type: 'impact', power: Math.min(1, spd / 16) }); if (this.onCrash) this.onCrash(Math.min(1, spd / 14)); }
        this.vel.x = -nextVx * 0.28; this.vel.z = -nextVz * 0.28;
      }
    } else {
      const ram = resolveTrafficRammingCCD(this, nextX, nextZ, nextVx, nextVz, dt);
      if (ram.hitAny) {
        // Keep 72–86% of player forward velocity (anti-dead-stop momentum retention!)
        const spdBefore = Math.hypot(this.vel.x, this.vel.z);
        this.vel.x = ram.retainVx;
        this.vel.z = ram.retainVz;
        this.pos.x += ram.retainVx * dt;
        this.pos.z += ram.retainVz * dt;
        blocked = true;
        // Ramming another vehicle should jolt the camera & honk the impact,
        // not just bleed momentum. Throttled so sustained contact fires once.
        const lost = spdBefore - Math.hypot(ram.retainVx, ram.retainVz);
        if (lost > 1.1 && Date.now() - (this._trafficHitAt || 0) > 350) {
          this._trafficHitAt = Date.now();
          const impact = Math.min(1, lost / 9);
          this.events.push({ type: 'impact', power: impact });
          if (this.onCrash) this.onCrash(Math.min(1, impact * 1.15));
        }
      }
    }
    if (!blocked) { this.vel.x = nextVx; this.vel.z = nextVz; this.pos.x = nextX; this.pos.z = nextZ; }

    this.accelLong = (vF - prevVF) / dt; this.accelLat = (vL - prevVL) / dt + this.yawRate * vF;
    this.forwardSpeed = vF; this.lateralSpeed = vL; this.speed = Math.hypot(this.vel.x, this.vel.z);

    // Body tilt dynamics: real pitch/roll angular DOFs (not clamp-quantised),
    // driven by tyre/brake/accel torque at CG height, suspension restoring
    // torque and gravity. Past the tipping angle the body topples over.
    const cgH = vm.cgH ?? p.cgHeight;
    const hTW = Math.max(0.3, vm.tw * 0.5);
    const rollTip = Math.atan2(hTW, cgH);
    const pitchTip = Math.atan2(hWB, cgH);
    const grounded = contactCount > 0;
    if (vm.leanMode) {
      // Motorcycle: lean into the turn (unchanged feel).
      const leanT = Math.max(-0.52, Math.min(0.52, this.steerAngle * Math.min(1, speedAbs / 10) * 1.15));
      this.roll += (leanT - this.roll) * Math.min(1, dt * p.rollResponse * 1.6);
      this.rollVel = 0;
    } else {
      const Iroll = Math.max(50, m * (cgH * cgH + hTW * hTW) * 0.9);
      // Roll stiffness scales with vehicle mass so heavy buses/light autos sit
      // proportionally as stably as the car.
      const kRoll = 4 * kSusp * vm.massScale * hTW * hTW * 0.85;
      const cRoll = 2 * 0.72 * Math.sqrt(kRoll * Iroll);
      // Lateral grip acts at the contact patch below the CG -> inertia rolls the
      // body OUTWARD (opposite the turn): right turn (accelLat > 0) rolls left
      // (roll < 0, left side down). The inside wheels only start lifting under
      // genuinely extreme lateral load, so normal cornering stays upright.
      const aTip = g * hTW / cgH * 1.35;
      const pastTip = Math.abs(this.roll) > rollTip;
      // Use the actual lateral tyre force (grip-limited), not accelLat, which
      // also includes the unmodelled yaw-frame term and overstates roll load.
      const latAcc = this.latTireAccel || 0;
      if (grounded) {
        let tr = -m * latAcc * cgH * 0.85;
        const lifting = Math.abs(latAcc) > aTip * 1.12;
        if (!pastTip) tr -= kRoll * this.roll * (lifting ? 0.25 : 1);
        // Gravity: restoring below 90°, but once the CG passes over the
        // contact edge it topples the body onwards to rest on its roof (180°).
        if (!pastTip) tr -= m * g * cgH * Math.sin(this.roll);
        else tr += m * g * cgH * Math.abs(Math.sin(this.roll)) * Math.sign(this.roll);
        tr -= cRoll * this.rollVel;
        this.rollVel += (tr / Iroll) * dt;
      } else {
        // In the air: angular momentum + gentle auto-levelling.
        this.rollVel += (-this.roll * p.airStabilize * 1.2 - this.rollVel * p.airStabilize * 0.6) * dt;
      }
      this.roll += this.rollVel * dt;
    }
    {
      const Ipitch = Math.max(50, m * (cgH * cgH + hWB * hWB) * 0.9);
      const kPitch = 4 * kSusp * vm.massScale * hWB * hWB * 0.55;
      const cPitch = 2 * 0.72 * Math.sqrt(kPitch * Ipitch);
      const pastTipP = Math.abs(this.pitch) > pitchTip;
      if (grounded) {
        let tp = m * this.accelLong * cgH;
        if (!pastTipP) tp -= kPitch * this.pitch;
        if (!pastTipP) tp -= m * g * cgH * Math.sin(this.pitch);
        else tp += m * g * cgH * Math.abs(Math.sin(this.pitch)) * Math.sign(this.pitch);
        tp -= cPitch * this.pitchVel;
        this.pitchVel += (tp / Ipitch) * dt;
      } else {
        this.pitchVel += (-this.pitch * p.airStabilize * 1.2 - this.pitchVel * p.airStabilize * 0.6) * dt;
      }
      this.pitch += this.pitchVel * dt;
    }
    // Lying on its side / upside-down: clamp at the physical stop and mark it
    // (drive forces are cut while rolled over; player exits with E).
    const ROLL_LIM = Math.PI - 0.02, PITCH_LIM = Math.PI - 0.02;
    if (this.roll > ROLL_LIM) { this.roll = ROLL_LIM; if (this.rollVel > 0) this.rollVel = 0; }
    else if (this.roll < -ROLL_LIM) { this.roll = -ROLL_LIM; if (this.rollVel < 0) this.rollVel = 0; }
    if (this.pitch > PITCH_LIM) { this.pitch = PITCH_LIM; if (this.pitchVel > 0) this.pitchVel = 0; }
    else if (this.pitch < -PITCH_LIM) { this.pitch = -PITCH_LIM; if (this.pitchVel < 0) this.pitchVel = 0; }
    this.rolledOver = Math.abs(this.roll) > 1.15 || Math.abs(this.pitch) > 1.15;

    let slip = Math.abs(vL);
    if (this.handbrake && this.speed > 2.8) slip += 3.8;
    if (this.brake > 0.75 && this.speed > 7.5) slip += 2.6;
    if (this.throttle > 0.85 && Math.abs(vF) < 7 && this.rpm > redline * 0.50) slip += 2.8;
    this.slip += (slip - this.slip) * Math.min(1, dt * 10);
    this.isSkidding = !this.wasAirborne && this.speed > 3.5 && (this.handbrake || Math.abs(vL) > 2.8 || (this.brake > 0.85 && this.speed > 11));
    this.gearLabel = vF < -0.35 ? 'R' : (this.speed < 0.45 && this.throttle < 0.05 ? 'N' : String(this.gear + 1));
  }
  _syncMesh() {
    this.prevPos.copy(this.pos); this.currPos.copy(this.pos);
    this._targetEuler.set(this.roll - this.slopeRoll, -this.yaw, this.slopePitch + this.pitch, 'YXZ');
    this.currQuat.setFromEuler(this._targetEuler); this.prevQuat.copy(this.currQuat);
    this.currLift = this._visualLift(); this.prevLift = this.currLift;
    this.mesh.position.copy(this.pos); this.mesh.position.y += this.currLift;
    this.mesh.quaternion.copy(this.currQuat);
  }
  getTelemetry() {
    return {
      vehicleId: this.vehicleType, cylinders: this.vMod.cylinders, engineChar: this.vMod.engineChar,
      redline: this.vMod.redline, idleRpm: this.vMod.idleRpm, airBrakes: this.vMod.airBrakes, horn: this.vMod.horn,
      rpm: this.rpm, gear: this.gear, gearLabel: this.gearLabel, throttle: this.throttle, brake: this.brake,
      steer: this.steerAngle, handbrake: this.handbrake, engineOn: this.engineOn, boost: this.boost,
      slip: this.slip, isSkidding: this.isSkidding, speed: this.speed, forwardSpeed: this.forwardSpeed,
      lateralSpeed: this.lateralSpeed, accel: this.accelLong, yawRate: this.yawRate, damage: this.damage,
      roughness: 0.12, reversing: this.forwardSpeed < -0.35, presetName: this.preset.name, presetKey: this.presetKey,
      rolledOver: this.rolledOver, airborne: this.wasAirborne,
      scraping: this.scraping, scrapePower: this.scrapePower,
    };
  }
}



export { HANDLING_PRESETS, _VH_VEH_MODS, VehicleHandling };
