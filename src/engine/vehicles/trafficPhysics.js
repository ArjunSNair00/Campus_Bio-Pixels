// GTA-style dynamic traffic rigid bodies, swept CCD ramming against the player
// vehicle, and tire smoke / skidmark FX. Ported from cek_open-world.html.
import { _VH_VEH_MODS } from './handling.js';

const THREE = globalThis.THREE;

const _world = {
  scene: null,
  getCars: () => [],
  getRide: () => null,
  height: () => 0,
  hit: () => false,
};

export function setTrafficPhysicsWorld(world) {
  Object.assign(_world, world || {});
}


// === GTA-STYLE DYNAMIC TRAFFIC RIGID-BODY DISPLACEMENT & CCD ===
// Pure Three.js dynamic rigid-body physics (zero extra dependencies — no Rapier bundler required)
const _TRAFFIC_MASS = {
  bike: 210,
  auto: 420,
  car:  1050,   // Lower than player car (~1950 kg) so impacts favor player momentum
  bus:  6800,
};
const _PLAYER_MASS = {
  bike: 260,
  auto: 560,
  car:  1950,   // 1800–2200 kg GTA-style player mass
  bus:  9200,
};

function _ensureTrafficBody(oc) {
  if (oc.rb) return oc.rb;
  const vt = oc.vType || oc.mesh.userData.vType || 'car';
  oc.rb = {
    vType: vt,
    mass: _TRAFFIC_MASS[vt] || 1050,
    restitution: 0.20,
    vx: 0, vy: 0, vz: 0,
    yaw: -oc.mesh.rotation.y,
    yawRate: 0,
    pitch: 0, roll: 0,
    pitchVel: 0, rollVel: 0,
    skidTimer: 0,      // >0: reduced lateral friction / damping for smooth asphalt skid (1.5s)
    knocked: false,
    settleTimer: 0,
    grounded: true,
  };
  return oc.rb;
}

// Called from VehicleHandling with CCD swept sub-checks against all traffic vehicles
function resolveTrafficRammingCCD(vh, nextX, nextZ, nextVx, nextVz, dt) {
  const vm = vh.vMod;
  const myType = vh.vehicleType;
  const myMass = _PLAYER_MASS[myType] || 1950;
  const myR = vm.colRadius;
  const pSpeed = Math.hypot(nextVx, nextVz);
  const steps = Math.max(1, Math.min(4, Math.ceil((pSpeed * dt) / 0.45)));
  const others = vh.otherCarsFn();
  let hitAny = false;
  let retainVx = nextVx, retainVz = nextVz;

  for (let s = 1; s <= steps; s++) {
    const t = s / steps;
    const sx = vh.pos.x + (nextX - vh.pos.x) * t;
    const sz = vh.pos.z + (nextZ - vh.pos.z) * t;

    for (let i = 0; i < others.length; i++) {
      const oc = others[i];
      if (oc.mesh === vh.mesh) continue;
      const oType = oc.vType || oc.mesh.userData.vType || 'car';
      const oMod = _VH_VEH_MODS[oType] || _VH_VEH_MODS.car;
      const minD = myR + oMod.colRadius;

      const dx = oc.mesh.position.x - sx;
      const dz = oc.mesh.position.z - sz;
      const distSq = dx * dx + dz * dz;
      // Cheap reject first — sqrt only for vehicles actually in contact range.
      if (distSq < minD * minD) {
        const dist = Math.sqrt(distSq);
        hitAny = true;
        const rb = _ensureTrafficBody(oc);
        const inv = 1 / (dist || 1);
        // Normal points FROM player car TOWARD hit traffic vehicle
        const nx = dx * inv, nz = dz * inv;
        const overlap = minD - dist;

        // Clean positional separation favoring player path (no physics explosion)
        const massRatio = rb.mass / (myMass + rb.mass);
        const playerPush = overlap * Math.min(0.45, massRatio * 0.6);
        const trafficPush = overlap - playerPush;
        vh.pos.x -= nx * playerPush;
        vh.pos.z -= nz * playerPush;
        oc.mesh.position.x += nx * trafficPush;
        oc.mesh.position.z += nz * trafficPush;

        // (dist is computed inside the contact branch above)
        // Relative velocity along impact normal
        const relVx = nextVx - rb.vx;
        const relVz = nextVz - rb.vz;
        const closing = relVx * nx + relVz * nz;

        // High-speed GTA-style ramming threshold (> 2.2 m/s)
        if (closing > 2.2) {
          const e = 0.20; // tuned restitution (~0.15–0.25)
          const jBase = ((1 + e) * closing) / (1 / myMass + 1 / rb.mass);
          // Extra directional arcade knock impulse so traffic flies/slides convincingly aside
          const knockBoost = Math.min(1.85, 1.15 + (closing / 26) * 0.70);
          const impX = nx * (jBase / rb.mass) * knockBoost + nextVx * 0.34;
          const impZ = nz * (jBase / rb.mass) * knockBoost + nextVz * 0.34;

          rb.vx += impX;
          rb.vz += impZ;
          // Slight upward pop & rotational spin/tilt impulse for dramatic slide/flip
          const hitPower = Math.min(1, closing / 18);
          rb.vy = Math.max(rb.vy, 1.6 + hitPower * (oType === 'bike' ? 5.2 : 2.8));
          // Cross product sign determines spin direction from off-center impact
          const fx = Math.cos(vh.yaw), fz = Math.sin(vh.yaw);
          const sideSign = (fx * nz - fz * nx) >= 0 ? 1 : -1;
          rb.yawRate += sideSign * (2.6 + hitPower * 5.8) * (1 - Math.min(0.65, rb.mass / 7000));
          rb.pitchVel += (Math.random() - 0.5) * hitPower * 3.4;
          rb.rollVel += sideSign * hitPower * (oType === 'bike' ? 6.5 : 2.9);

          // Temporarily reduce lateral tire friction / linear damping for 1.5s skid!
          rb.skidTimer = 1.5;
          rb.knocked = true;
          rb.settleTimer = 4.2;
          rb.grounded = false;
          rb.yaw = -oc.mesh.rotation.y;
          oc.free = true; // decouple from AI rail while displaced

          // Anti-dead-stop momentum retention: keep 74–85% of player forward velocity!
          const retention = Math.max(0.72, Math.min(0.86, 0.86 - massRatio * 0.22));
          retainVx = nextVx * retention;
          retainVz = nextVz * retention;

          // Audio + camera shake feedback
          vh.events.push({ type: 'impact', power: Math.max(0.25, hitPower) });
          if (vh.onCrash) vh.onCrash(hitPower * 0.72);
        } else {
          // Gentle low-speed scrape/nudge
          rb.vx += nx * Math.max(0.8, Math.abs(closing) * 0.6);
          rb.vz += nz * Math.max(0.8, Math.abs(closing) * 0.6);
          rb.skidTimer = Math.max(rb.skidTimer, 0.6);
          retainVx = nextVx * 0.88;
          retainVz = nextVz * 0.88;
        }
      }
    }
    if (hitAny) break;
  }
  return { hitAny, retainVx, retainVz };
}

function updateTrafficRigidBodies(dt) {
  const cars = _world.getCars();
  const ride = _world.getRide();
  const height = _world.height;
  const hit = _world.hit;
  for (let i = 0; i < cars.length; i++) {
    const oc = cars[i];
    const rb = oc.rb;
    if (!rb || !rb.knocked) continue;
    if (ride && oc.mesh === ride.mesh) continue;

    // Gravity & vertical bounce
    if (!rb.grounded) {
      rb.vy -= 14.5 * dt;
      oc.mesh.position.y += rb.vy * dt;
    }
    const gy = height(oc.mesh.position.x, oc.mesh.position.z);
    if (oc.mesh.position.y <= gy) {
      oc.mesh.position.y = gy;
      if (rb.vy < -2.0) {
        rb.vy = -rb.vy * rb.restitution;
      } else {
        rb.vy = 0;
        rb.grounded = true;
      }
    }

    // Skid-state damping: VERY LOW during the 1.5s skid window so traffic glides across asphalt!
    const inSkid = rb.skidTimer > 0;
    if (inSkid) rb.skidTimer = Math.max(0, rb.skidTimer - dt);

    const damp = rb.grounded ? (inSkid ? 0.58 : 2.8) : 0.15;
    rb.vx *= Math.exp(-damp * dt);
    rb.vz *= Math.exp(-damp * dt);

    const nx = oc.mesh.position.x + rb.vx * dt;
    const nz = oc.mesh.position.z + rb.vz * dt;
    if (Math.abs(nx) < 735 && Math.abs(nz) < 735 && !hit(nx, nz, 0.5)) {
      oc.mesh.position.x = nx;
      oc.mesh.position.z = nz;
    } else {
      rb.vx *= -0.25;
      rb.vz *= -0.25;
    }

    // Angular spin & body wobble (smoothly settles back upright)
    rb.yaw += rb.yawRate * dt;
    rb.yawRate *= Math.exp((rb.grounded ? (inSkid ? -1.1 : -3.8) : -0.4) * dt);
    rb.pitchVel += (-rb.pitch * 18 - rb.pitchVel * 4.2) * dt;
    rb.rollVel += (-rb.roll * 16 - rb.rollVel * 3.8) * dt;
    rb.pitch = Math.max(-0.55, Math.min(0.55, rb.pitch + rb.pitchVel * dt));
    rb.roll = Math.max(-0.65, Math.min(0.65, rb.roll + rb.rollVel * dt));

    oc.mesh.rotation.order = 'YXZ';
    oc.mesh.rotation.y = -rb.yaw;
    oc.mesh.rotation.z = rb.pitch;
    oc.mesh.rotation.x = rb.roll;

    // Emit smoke & skidmarks from displaced traffic vehicle while sliding fast!
    const spdSq = rb.vx * rb.vx + rb.vz * rb.vz;
    if (rb.grounded && spdSq > 4.84 && Math.random() < 0.45) {
      spawnTireSmoke(oc.mesh.position.x, gy, oc.mesh.position.z, Math.min(1.0, Math.sqrt(spdSq) / 10));
      spawnSkidMark(oc.mesh.position.x, gy, oc.mesh.position.z, rb.yaw);
    }

    // Settle down cleanly once stopped
    if (spdSq < 0.0625 && Math.abs(rb.yawRate) < 0.08 && rb.grounded) {
      rb.settleTimer -= dt;
      if (rb.settleTimer <= 0) {
        rb.knocked = false;
        rb.vx = rb.vy = rb.vz = 0;
        rb.yawRate = rb.pitchVel = rb.rollVel = 0;
        rb.pitch = rb.roll = 0;
        oc.mesh.rotation.z = 0;
        oc.mesh.rotation.x = 0;
      }
    }
  }
}


// === EXHAUST SMOKE FX ===
// Rear-exit exhaust puffs, tuned per vehicle type: diesel coaches belch dark
// soot, autos/bikes thump light gray, petrol cars puff faint vapor.
const exhaustPuffs = [];
const MAX_EXHAUST = 130;
const _EXHAUST_PROFILES = {
  car:  { back: 2.15, side: 0.5,  y: 0.34, rate: 5,  size: 0.2,  grow: 1.35, life: 0.75, op: 0.34, col: 0xaab2bb },
  bus:  { back: 4.95, side: 0.62, y: 0.45, rate: 15, size: 0.33, grow: 2.0,  life: 1.1,  op: 0.5,  col: 0x2e3138 },
  auto: { back: 1.35, side: 0.12, y: 0.3,  rate: 8,  size: 0.18, grow: 1.35, life: 0.7,  op: 0.42, col: 0x5f636b },
  bike: { back: 1.05, side: 0.17, y: 0.27, rate: 7,  size: 0.12, grow: 0.95, life: 0.55, op: 0.3,  col: 0xc6ccd4 },
};
const _exhaustProfile = (vType) => _EXHAUST_PROFILES[vType] || _EXHAUST_PROFILES.car;

function _spawnExhaustPuff(wx, wy, wz, backX, backZ, prof) {
  const scene = _world.scene;
  if (!scene || exhaustPuffs.length > MAX_EXHAUST) return;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: _smokeTex, color: prof.col, transparent: true, opacity: prof.op, depthWrite: false }));
  sp.position.set(wx + (Math.random() - .5) * .12, wy, wz + (Math.random() - .5) * .12);
  const sz = prof.size * (0.75 + Math.random() * 0.5); sp.scale.set(sz, sz, 1); scene.add(sp);
  exhaustPuffs.push({
    sp,
    vx: backX * (0.7 + Math.random() * 0.7) + (Math.random() - .5) * 0.35,
    vy: 0.35 + Math.random() * 0.35,
    vz: backZ * (0.7 + Math.random() * 0.7) + (Math.random() - .5) * 0.35,
    age: 0, life: prof.life * (0.75 + Math.random() * 0.5), sz, op: prof.op, grow: prof.grow,
  });
}

// emitAcc is stored on the vehicle/ride object itself so each emitter paces itself
function _emitExhaust(obj, mesh, vType, throttle, rpm, engineOn, dt) {
  if (engineOn === false) return;
  const prof = _exhaustProfile(vType);
  const thr = Math.min(1, Math.max(0, throttle || 0));
  let rate = prof.rate * (0.4 + 1.6 * thr);
  // Thump engines fire in pulses - jitter the rate so puffs come in bursts
  if (vType === 'auto' || vType === 'bike') rate *= 0.55 + 0.9 * (0.5 + 0.5 * Math.sin(performance.now() * 0.001 * (rpm || 900) * 0.105));
  obj._exhaustAcc = (obj._exhaustAcc || 0) + rate * dt;
  // World-space forward is (cos(-rotY)... ) for rotation order YXZ: local +X maps to (cos ry, 0, -sin ry)
  const ry = mesh.rotation.y, fx = Math.cos(ry), fz = -Math.sin(ry);
  const backX = -fx, backZ = -fz;
  const rx = Math.sin(ry), rz = Math.cos(ry); // local +Z (right side) in world space
  const px = mesh.position.x - fx * prof.back + rx * prof.side;
  const pz = mesh.position.z - fz * prof.back + rz * prof.side;
  const py = mesh.position.y + prof.y;
  while (obj._exhaustAcc >= 1) {
    obj._exhaustAcc -= 1;
    _spawnExhaustPuff(px, py, pz, backX, backZ, prof);
  }
}

function updateExhaustFX(dt) {
  const scene = _world.scene;
  if (!scene) return;
  const cars = _world.getCars();
  const ride = _world.getRide();
  const cam = _world.camera;
  const MAX_RANGE_SQ = 70 * 70;
  for (let i = 0; i < cars.length; i++) {
    const c = cars[i];
    const m = c.mesh;
    if (!m) continue;
    if (ride && m === ride.mesh) continue;
    if (cam) {
      const dx = m.position.x - cam.position.x, dz = m.position.z - cam.position.z;
      if (dx * dx + dz * dz > MAX_RANGE_SQ) continue;
    }
    const spd = c.path ? Math.abs(c.spd || 0) : Math.hypot(m.position.x - (c._exPrevX ?? m.position.x), m.position.z - (c._exPrevZ ?? m.position.z)) / Math.max(dt, 1e-4);
    c._exPrevX = m.position.x; c._exPrevZ = m.position.z;
    // Traffic/parked vehicles: puffs only while rolling (idling radius would smoke every parked car)
    if (c.path ? spd > 0.5 : spd > 0.5) _emitExhaust(c, m, c.vType || 'car', 0.45, 1200, true, dt);
    else c._exhaustAcc = 0;
  }
  if (ride && ride.mesh && ride.spd !== undefined) {
    _emitExhaust(ride, ride.mesh, ride.vType || 'car', ride.throttle ?? 0, ride.rpm || 900, ride.engineOn !== false, dt);
  }
  for (let i = exhaustPuffs.length - 1; i >= 0; i--) {
    const s = exhaustPuffs[i]; s.age += dt;
    if (s.age >= s.life) { scene.remove(s.sp); s.sp.material.dispose(); exhaustPuffs.splice(i, 1); continue; }
    const t = s.age / s.life;
    s.sp.position.x += s.vx * dt; s.sp.position.y += s.vy * dt; s.sp.position.z += s.vz * dt;
    s.vx *= (1 - 0.6 * dt); s.vz *= (1 - 0.6 * dt); s.vy += 0.25 * dt;
    const sc = s.sz + t * s.grow; s.sp.scale.set(sc, sc, 1); s.sp.material.opacity = (1 - t) * s.op;
  }
}

export function clearExhaustFX() {
  const scene = _world.scene;
  if (scene) for (const s of exhaustPuffs) { try { scene.remove(s.sp); s.sp.material?.dispose?.(); } catch (e) {} }
  while (exhaustPuffs.length) { const s = exhaustPuffs.pop(); try { s.sp.material?.dispose?.(); } catch (e) {} }
  for (const c of _world.getCars()) { delete c._exhaustAcc; delete c._exPrevX; delete c._exPrevZ; }
  const ride = _world.getRide();
  if (ride) delete ride._exhaustAcc;
}

// === TIRE SMOKE & SKIDMARK FX ===
const tireSmokes = [], skidMarks = [], MAX_SKIDS = 180;
// === SPARK FX (metal scraping walls / body dragging on the ground) ===
const sparks = [], MAX_SPARKS = 260;
const _sparkPos = new Float32Array(MAX_SPARKS * 3);
const _sparkCol = new Float32Array(MAX_SPARKS * 3);
const _sparkGeo = new THREE.BufferGeometry();
_sparkGeo.setAttribute('position', new THREE.BufferAttribute(_sparkPos, 3));
_sparkGeo.setAttribute('color', new THREE.BufferAttribute(_sparkCol, 3));
_sparkGeo.setDrawRange(0, 0);
const _sparkTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,235,1)');
  gr.addColorStop(0.28, 'rgba(255,215,110,0.95)');
  gr.addColorStop(0.65, 'rgba(255,130,25,0.55)');
  gr.addColorStop(1, 'rgba(255,70,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
})();
const _sparkMat = new THREE.PointsMaterial({
  size: 0.17, map: _sparkTex, vertexColors: true, transparent: true, opacity: 1,
  blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
});
let _sparkPoints = null;
function _ensureSparkPoints(scene) {
  if (!_sparkPoints) {
    _sparkPoints = new THREE.Points(_sparkGeo, _sparkMat);
    _sparkPoints.frustumCulled = false; _sparkPoints.renderOrder = 6;
  }
  if (_sparkPoints.parent !== scene) scene.add(_sparkPoints);
  return _sparkPoints;
}
function spawnSparks(wx, wy, wz, count = 2, intensity = 1, baseVx = 0, baseVy = 0, baseVz = 0) {
  const scene = _world.scene;
  if (!scene) return;
  _ensureSparkPoints(scene);
  const iv = Math.max(0.15, Math.min(1.5, intensity || 1));
  for (let i = 0; i < count; i++) {
    if (sparks.length >= MAX_SPARKS) sparks.shift();
    const kick = 2.0 + iv * 4.2;
    sparks.push({
      x: wx + (Math.random() - 0.5) * 0.16,
      y: wy + Math.random() * 0.12,
      z: wz + (Math.random() - 0.5) * 0.16,
      vx: baseVx * 0.38 + (Math.random() - 0.5) * kick,
      vy: baseVy * 0.25 + 0.7 + Math.random() * (1.6 + iv * 2.4),
      vz: baseVz * 0.38 + (Math.random() - 0.5) * kick,
      age: 0, life: (0.18 + Math.random() * 0.38) * (0.75 + iv * 0.4),
      r: 1.0, g: 0.68 + Math.random() * 0.27, b: 0.22 + Math.random() * 0.35,
    });
  }
}
function updateSparkFX(dt) {
  const scene = _world.scene;
  if (!scene) return;
  if (sparks.length === 0) {
    if (_sparkGeo.drawRange.count !== 0) _sparkGeo.setDrawRange(0, 0);
    return;
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.age += dt;
    if (s.age >= s.life) { sparks.splice(i, 1); continue; }
    s.vy -= 11.0 * dt;
    s.vx *= 1 - 0.6 * dt; s.vz *= 1 - 0.6 * dt;
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
  }
  const n = sparks.length;
  for (let i = 0; i < n; i++) {
    const s = sparks[i];
    const t = 1 - s.age / s.life, f = t * t;
    _sparkPos[i * 3] = s.x; _sparkPos[i * 3 + 1] = s.y; _sparkPos[i * 3 + 2] = s.z;
    _sparkCol[i * 3] = s.r * f; _sparkCol[i * 3 + 1] = s.g * f; _sparkCol[i * 3 + 2] = s.b * f;
  }
  _sparkGeo.setDrawRange(0, n);
  _sparkGeo.attributes.position.needsUpdate = true;
  _sparkGeo.attributes.color.needsUpdate = true;
  if (!_sparkPoints) _ensureSparkPoints(scene);
}
const _smokeTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32,32,2,32,32,30);
  gr.addColorStop(0,'rgba(225,228,232,0.58)'); gr.addColorStop(0.5,'rgba(200,204,210,0.28)'); gr.addColorStop(1,'rgba(180,185,192,0)');
  g.fillStyle = gr; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c);
})();
const _skidGeo = new THREE.PlaneGeometry(0.46, 0.18).rotateX(-Math.PI / 2);
const _skidMat = new THREE.MeshBasicMaterial({ color: 0x0b0c0e, transparent: true, opacity: 0.36, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 });
let _skidAccum = 0;
const _ribbonPrev = {};
const _ribDir = new THREE.Vector3(), _ribSide = new THREE.Vector3();
function spawnSkidRibbon(id, wx, wy, wz, width = 0.22) {
  const scene = _world.scene;
  if (!scene) return;
  const prev = _ribbonPrev[id];
  const cur = new THREE.Vector3(wx, wy + 0.085, wz);
  if (prev && prev.distanceToSquared(cur) > 0.0324 && prev.distanceToSquared(cur) < 12.25) {
    const dir = _ribDir.copy(cur).sub(prev);
    const side = _ribSide.set(-dir.z, 0, dir.x).normalize().multiplyScalar(width * 0.5);
    const pos = new Float32Array([
      prev.x + side.x, prev.y, prev.z + side.z,
      prev.x - side.x, prev.y, prev.z - side.z,
      cur.x + side.x, cur.y, cur.z + side.z,
      cur.x - side.x, cur.y, cur.z - side.z,
    ]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setIndex([0, 2, 1, 1, 2, 3]);
    const m = new THREE.Mesh(g, _skidMat);
    scene.add(m);
    skidMarks.push(m);
    if (skidMarks.length > MAX_SKIDS * 2) {
      const old = skidMarks.shift();
      scene.remove(old);
      if (old.geometry !== _skidGeo) old.geometry.dispose();
    }
  }
  _ribbonPrev[id] = cur;
}
function clearSkidRibbon(id) { delete _ribbonPrev[id]; }
// Pooled SpriteMaterials: opacity is rewritten per frame per sprite, so the
// pool cycles materials round-robin instead of allocating/disposing per puff.
const _smokeMatPool = [];
function _borrowSmokeMat(intensity) {
  for (let i = 0; i < _smokeMatPool.length; i++) {
    const m = _smokeMatPool[i];
    if (!m.userData.inUse) { m.userData.inUse = true; return m; }
  }
  const m = new THREE.SpriteMaterial({ map: _smokeTex, color: 0xe2e8f0, transparent: true, opacity: 0.42, depthWrite: false });
  m.userData.inUse = true;
  _smokeMatPool.push(m);
  return m;
}
function spawnTireSmoke(wx, wy, wz, intensity = 1) {
  const scene = _world.scene;
  if (!scene) return;
  if (tireSmokes.length > 90) return;
  const smokeMat = _borrowSmokeMat(intensity);
  smokeMat.opacity = 0.42 * intensity;
  const sp = new THREE.Sprite(smokeMat);
  sp.position.set(wx + (Math.random() - .5) * .25, wy + .18, wz + (Math.random() - .5) * .25);
  const sz = .65 + Math.random() * .45; sp.scale.set(sz, sz, 1); scene.add(sp);
  tireSmokes.push({ sp, vx: (Math.random()-.5)*.9, vy: .6+Math.random()*.8, vz: (Math.random()-.5)*.9, age: 0, life: .65+Math.random()*.45, sz });
}
function spawnSkidMark(wx, wy, wz, yaw) {
  const scene = _world.scene;
  if (!scene) return;
  const m = new THREE.Mesh(_skidGeo, _skidMat); m.position.set(wx, wy + .08, wz); m.rotation.y = -yaw; scene.add(m); skidMarks.push(m);
  if (skidMarks.length > MAX_SKIDS) scene.remove(skidMarks.shift());
}
function updateTireFX(dt) {
  const scene = _world.scene;
  if (!scene) return;
  for (let i = tireSmokes.length - 1; i >= 0; i--) {
    const s = tireSmokes[i]; s.age += dt;
    if (s.age >= s.life) { scene.remove(s.sp); if (s.sp.material) s.sp.material.userData.inUse = false; tireSmokes.splice(i, 1); continue; }
    const t = s.age / s.life; s.sp.position.x += s.vx*dt; s.sp.position.y += s.vy*dt; s.sp.position.z += s.vz*dt;
    const sc = s.sz + t * 2.1; s.sp.scale.set(sc, sc, 1); s.sp.material.opacity = (1 - t) * 0.34;
  }
  updateSparkFX(dt);
}



export function clearTireFX() {
  const scene = _world.scene;
  if (scene) {
    for (const m of skidMarks) { try { scene.remove(m); } catch (e) {} }
    for (const s of tireSmokes) { try { scene.remove(s.sp); if (s.sp.material) s.sp.material.userData.inUse = false; } catch (e) {} }
  }
  while (skidMarks.length) {
    const old = skidMarks.shift();
    try { if (old.geometry && old.geometry !== _skidGeo) old.geometry.dispose(); } catch (e) {}
  }
  while (tireSmokes.length) {
    const s = tireSmokes.shift();
    try { if (s.sp.material) s.sp.material.userData.inUse = false; } catch (e) {}
  }
  for (const k of Object.keys(_ribbonPrev)) delete _ribbonPrev[k];
  sparks.length = 0; _sparkGeo.setDrawRange(0, 0);
  if (_sparkPoints) {
    try { if (_sparkPoints.parent) _sparkPoints.parent.remove(_sparkPoints); } catch (_) {}
    _sparkPoints = null;
  }
}

export {
  _TRAFFIC_MASS,
  _PLAYER_MASS,
  _ensureTrafficBody,
  resolveTrafficRammingCCD,
  updateTrafficRigidBodies,
  spawnSkidRibbon,
  clearSkidRibbon,
  spawnTireSmoke,
  spawnSparks,
  spawnSkidMark,
  updateTireFX,
  updateExhaustFX,
};
