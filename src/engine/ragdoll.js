// Articulated Verlet ragdoll physics + blood feedback FX.
// Ported from cek_open-world.html (single-file campus game): spawnRagdoll(),
// the per-frame Verlet/constraint update, spawnBloodBurst() / spawnBloodSplatter().
// Zero external solvers, 60+ FPS, no self-collision jitter.

import { scene } from './renderer.js';
import { getTerrainHeight } from '../world/layout.js';
import { srThud, srBodyLand } from './combatAudio.js';
import { recycleHmrModule, registerHmrModule, disposeObject3D } from './hmrState.js';

// Tear down the previous module instance BEFORE anything is created on re-evaluation.
recycleHmrModule('Ragdoll');

// Three r128 predates THREE.CapsuleGeometry; install a LatheGeometry-based
// capsule if nothing else has (npcs.js installs the same shim).
if (typeof THREE !== 'undefined' && !THREE.CapsuleGeometry) {
  class CapsuleGeometry extends THREE.LatheGeometry {
    constructor(radius = 1, length = 1, capSegments = 4, radialSegments = 8) {
      const r = Math.max(0.0001, radius);
      const half = Math.max(0, length) * 0.5;
      const caps = Math.max(1, Math.floor(capSegments));
      const pts = [];
      for (let i = 0; i <= caps; i++) {
        const a = -Math.PI / 2 + (i / caps) * (Math.PI / 2);
        pts.push(new THREE.Vector2(Math.max(0.0001, Math.cos(a) * r), -half + Math.sin(a) * r));
      }
      for (let i = 0; i <= caps; i++) {
        const a = (i / caps) * (Math.PI / 2);
        pts.push(new THREE.Vector2(Math.max(0.0001, Math.cos(a) * r), half + Math.sin(a) * r));
      }
      super(pts, Math.max(3, Math.floor(radialSegments)));
      this.type = 'CapsuleGeometry';
    }
  }
  THREE.CapsuleGeometry = CapsuleGeometry;
}

export const ragdolls = [];

// Articulated 11-body Verlet/constraint ragdoll solver (head, chest, pelvis, L/R elbows/hands, L/R knees/feet)
const _ragLimbGeo = new THREE.CapsuleGeometry(0.055, 1.0, 4, 6);
const _ragTorsoGeo = new THREE.CapsuleGeometry(0.145, 0.28, 4, 8);
const _ragHeadGeo = new THREE.SphereGeometry(0.115, 8, 6);
const _ragUp = new THREE.Vector3(0, 1, 0);
const _ragTmp = new THREE.Vector3();
const _plane = new THREE.PlaneGeometry(1, 1);

function _makeRagMesh(geo, col) {
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.84, metalness: 0.05 }));
  m.castShadow = false; m.receiveShadow = true; scene.add(m); return m;
}

// Soft radial dot texture for blood sprites (white gradient, tinted per particle)
let _dotT = null;
function _dotTex() {
  if (_dotT) return _dotT;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, '#fff'); r.addColorStop(0.4, '#fffb'); r.addColorStop(1, '#fff0');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  _dotT = new THREE.CanvasTexture(c);
  return _dotT;
}

// Blood particle pool + splatter decal registry
const _bloodFX = [];
const _bloodSplatters = [];
const BLOOD_SPLATTER_CAP = 140;
const BLOOD_FX_CAP = 110;

// Grounded blood splatter decal helper (irregular radial polygon + satellite dots)
const _bloodDecalTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.translate(32, 32); g.fillStyle = 'rgba(110,12,12,0.82)';
  g.beginPath(); for (let i = 0; i < 14; i++) { const a = i * 0.45, r = 10 + Math.random() * 14; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill();
  for (let i = 0; i < 8; i++) { const a = Math.random() * 6.28, r = 14 + Math.random() * 14; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 2 + Math.random() * 3.2, 0, 6.28); g.fill(); }
  return new THREE.CanvasTexture(c);
})();

export function spawnBloodSplatter(wx, wz, size = 0.9) {
  // Per-decal material (shared map) so capped-out decals can be disposed safely.
  const m = new THREE.Mesh(_plane, new THREE.MeshBasicMaterial({ map: _bloodDecalTex, transparent: true, opacity: 0.88, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
  m.position.set(wx, getTerrainHeight(wx, wz) + 0.055, wz);
  m.rotation.x = -Math.PI / 2; m.rotation.z = Math.random() * 6.28; m.scale.setScalar(size);
  scene.add(m); _bloodSplatters.push(m);
  if (_bloodSplatters.length > BLOOD_SPLATTER_CAP) {
    const old = _bloodSplatters.shift();
    if (old.parent) old.parent.remove(old);
    try { old.material.dispose(); } catch (err) {}
  }
}

// Blood particle sprite (normal blending, tinted dark reds)
function _bloodPuff(p, v, color, size, life, grav = 0, grow = 0) {
  if (_bloodFX.length > BLOOD_FX_CAP) return;
  const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: _dotTex(), color, transparent: true, opacity: 1.0, depthWrite: false, blending: THREE.NormalBlending }));
  o.position.copy(p); o.scale.setScalar(size); scene.add(o);
  _bloodFX.push({ o, v, life, max: life, grav, grow });
}

export function spawnBloodBurst(pt, dir, power = 1.0, zone = 'torso') {
  const count = Math.min(18, Math.max(4, Math.round((zone === 'head' ? 11 : zone === 'limb' ? 6 : 8) * power)));
  for (let i = 0; i < count; i++) {
    const sp = 1.2 + Math.random() * 3.4 * power;
    const col = Math.random() < 0.4 ? 0x6e0a0a : (Math.random() < 0.7 ? 0x991212 : 0x4c0707);
    const v = new THREE.Vector3(dir.x * sp + (Math.random() - 0.5) * 2.4 * power, 0.6 + Math.random() * 2.2 * power, dir.z * sp + (Math.random() - 0.5) * 2.4 * power);
    const sz = (0.07 + Math.random() * 0.11) * (zone === 'head' ? 1.25 : 1.0) * Math.min(1.4, 0.8 + power * 0.35);
    _bloodPuff(pt, v, col, sz, 0.28 + Math.random() * 0.30, 11, 0.18);
  }
  // Soft directional mist puff
  _bloodPuff(pt, new THREE.Vector3(dir.x * 0.9, 0.35, dir.z * 0.9), 0x7c1111, 0.32 * Math.min(1.4, power), 0.38, 1.5, 0.9);
  spawnBloodSplatter(pt.x + dir.x * (0.2 + Math.random() * 0.6), pt.z + dir.z * (0.2 + Math.random() * 0.6), (0.55 + Math.random() * 0.55) * Math.min(1.5, 0.75 + power * 0.4));
}

export function updateBloodFX(dt) {
  for (let i = _bloodFX.length - 1; i >= 0; i--) {
    const e = _bloodFX[i], o = e.o;
    e.life -= dt; e.v.y -= (e.grav || 0) * dt; o.position.addScaledVector(e.v, dt);
    o.material.opacity = Math.max(0, e.life / e.max);
    if (e.grow) { o.scale.addScalar(e.grow * dt); e.v.multiplyScalar(1 - 2 * dt); }
    if (e.life <= 0) { scene.remove(o); try { o.material.dispose(); } catch (err) {} _bloodFX.splice(i, 1); }
  }
}

// hitPoint: optional world-space impact point (defaults to the hit node).
// Angular impulse about the center of mass is derived from it, so where the
// bullet lands decides how the body tumbles — headshots pitch the torso
// backward over the hips, leg shots sweep the leg and crumple the far side,
// arm shots twist the spine. Pure translation (the old behaviour) made every
// corpse fall as the same stiff plank.
export function spawnRagdoll(obj, vx, vy, vz, hitNode = 1, isVehicle = false, spinDir = 0, hitPoint = null) {
  // If already ragdolled, apply localized secondary impulse directly to hit node!
  if (obj.userData.rag) {
    const nd = obj.userData.rag.nodes[hitNode] || obj.userData.rag.nodes[1];
    nd.px -= vx * 0.016; nd.py -= vy * 0.016; nd.pz -= vz * 0.016;
    return;
  }
  const p0 = obj.position.clone(), yaw0 = obj.rotation.y;
  const rx = Math.cos(yaw0), rz = -Math.sin(yaw0);
  const asym = (Math.random() - 0.5) * 0.12;
  // Base body nodes start near rest with slight natural sway/asymmetry (NOT blasted uniformly!)
  const mkN = (lx, ly, lz, rad, mass) => {
    const wx = p0.x + lx * rx + (Math.random() - 0.5) * 0.02;
    const wy = p0.y + ly;
    const wz = p0.z + lx * rz + (Math.random() - 0.5) * 0.02;
    const baseCarry = isVehicle ? 0.24 : 0.08;
    return { x: wx, y: wy, z: wz, px: wx - vx * 0.016 * baseCarry, py: wy - vy * 0.016 * baseCarry, pz: wz - vz * 0.016 * baseCarry, r: rad, invM: 1 / mass };
  };
  // Anatomical nodes: 0 pelvis, 1 chest, 2 head, 3 L-elbow, 4 L-hand, 5 R-elbow, 6 R-hand, 7 L-knee, 8 L-foot, 9 R-knee, 10 R-foot
  const nodes = [
    mkN(0, 0.92, 0, 0.14, 2.6),
    mkN(asym * 0.4, 1.32, 0, 0.16, 3.0),
    mkN(asym, 1.64, 0, 0.12, 1.1),
    mkN(-0.28, 1.10, 0, 0.06, 0.7),
    mkN(-0.34, 0.84, 0, 0.05, 0.45),
    mkN(0.28, 1.10, 0, 0.06, 0.7),
    mkN(0.34, 0.84, 0, 0.05, 0.45),
    mkN(-0.11, 0.52, 0, 0.07, 1.1),
    mkN(-0.12, 0.10, 0, 0.06, 0.7),
    mkN(0.11, 0.52, 0, 0.07, 1.1),
    mkN(0.12, 0.10, 0, 0.06, 0.7),
  ];
  // Apply REAL anatomical impulse localized strictly around the actual impact zone!
  const kick = (idx, f) => { nodes[idx].px -= vx * 0.016 * f; nodes[idx].py -= vy * 0.016 * f; nodes[idx].pz -= vz * 0.016 * f; };
  if (isVehicle) {
    // Low bumper sweeps legs forward/out while chest rotates over hood/windshield!
    kick(7, 1.15); kick(9, 1.15); kick(8, 0.85); kick(10, 0.85); kick(0, 0.75);
    kick(1, 0.35); kick(2, 0.18);
    // Subtle lateral spin from off-center vehicle impact
    const sX = -vz * spinDir * 0.005, sZ = vx * spinDir * 0.005;
    nodes[2].px -= sX; nodes[2].pz -= sZ; nodes[3].px += sX * 0.8; nodes[5].px -= sX * 0.8;
  } else if (hitNode === 2) {
    // Headshot: sharp snap-back of head, delayed chest slump, knees buckle straight down
    kick(2, 1.35); kick(1, 0.32); nodes[0].py += 0.018; nodes[7].py += 0.012; nodes[9].py += 0.012;
  } else if (hitNode >= 7) {
    // Leg/knee shot: sweeps hit leg out so body drops asymmetrically sideways/forward
    kick(hitNode, 1.25); kick(hitNode === 7 ? 8 : 10, 0.75); kick(0, 0.42); kick(1, 0.18);
  } else if (hitNode >= 3) {
    // Arm/shoulder shot: whips arm back with off-center torso twist
    kick(hitNode, 1.30); kick(hitNode + (hitNode === 3 || hitNode === 5 ? 1 : 0), 0.95); kick(1, 0.48);
  } else {
    // Torso/chest shot: grounded push along exact bullet direction
    kick(1, 0.92); kick(0, 0.48); kick(2, 0.38);
  }
  // ---- Angular impulse from the offset hit point -------------------------
  // L = r x J about the mass-weighted COM; each node gets omega x r added as
  // a Verlet velocity (same per-frame units as kick). Without this the linear
  // kicks land on a near-vertical column and nearly cancel out as pure
  // translation — the body dropped straight down like a plank.
  {
    let mSum = 0, cx = 0, cy = 0, cz = 0;
    for (const n of nodes) {
      const m = 1 / n.invM;
      mSum += m; cx += n.x * m; cy += n.y * m; cz += n.z * m;
    }
    cx /= mSum; cy /= mSum; cz /= mSum;
    const hn = nodes[Math.max(0, Math.min(nodes.length - 1, hitNode))];
    const hx = hitPoint ? hitPoint.x : hn.x, hy = hitPoint ? hitPoint.y : hn.y, hz = hitPoint ? hitPoint.z : hn.z;
    const rx = hx - cx, ry = hy - cy, rz = hz - cz;
    const jx = vx * 0.016, jy = vy * 0.016, jz = vz * 0.016;
    const lx = ry * jz - rz * jy, ly = rz * jx - rx * jz, lz = rx * jy - ry * jx;
    let inertia = 0;
    for (const n of nodes) {
      const m = 1 / n.invM;
      const dx = n.x - cx, dy = n.y - cy, dz = n.z - cz;
      inertia += m * (dx * dx + dy * dy + dz * dz);
    }
    inertia = Math.max(inertia, 0.5);
    const ROT_GAIN = 2.0, W_MAX = 0.05; // rad/frame clamp keeps the constraint solver stable
    let wx = (lx / inertia) * ROT_GAIN, wy = (ly / inertia) * ROT_GAIN, wz = (lz / inertia) * ROT_GAIN;
    const wLen = Math.hypot(wx, wy, wz);
    if (wLen > W_MAX) { const s = W_MAX / wLen; wx *= s; wy *= s; wz *= s; }
    for (const n of nodes) {
      const dx = n.x - cx, dy = n.y - cy, dz = n.z - cz;
      // omega x r
      n.px -= (wy * dz - wz * dy);
      n.py -= (wz * dx - wx * dz);
      n.pz -= (wx * dy - wy * dx);
    }
  }
  // Anatomical bone length constraints (adjacent pairs) + anti-fold cone-twist/hinge spans
  const sticks = [
    [0, 1, 0.40], [1, 2, 0.32],
    [1, 3, 0.32], [3, 4, 0.28], [1, 5, 0.32], [5, 6, 0.28],
    [0, 7, 0.42], [7, 8, 0.42], [0, 9, 0.42], [9, 10, 0.42],
    // Soft spine & hip cone-twist stabilizers (prevent backwards folding / exploding)
    [0, 2, 0.66], [7, 9, 0.20], [3, 5, 0.46]
  ];
  const shirtCol = 0x4676b2, pantCol = 0x1d222b, skinCol = 0x8d5f3f;
  const parts = [
    { a: 0, b: 1, m: _makeRagMesh(_ragTorsoGeo, shirtCol), isTorso: true },
    { a: 2, b: 2, m: _makeRagMesh(_ragHeadGeo, skinCol), isHead: true },
    { a: 1, b: 3, m: _makeRagMesh(_ragLimbGeo, shirtCol) }, { a: 3, b: 4, m: _makeRagMesh(_ragLimbGeo, skinCol) },
    { a: 1, b: 5, m: _makeRagMesh(_ragLimbGeo, shirtCol) }, { a: 5, b: 6, m: _makeRagMesh(_ragLimbGeo, skinCol) },
    { a: 0, b: 7, m: _makeRagMesh(_ragLimbGeo, pantCol) }, { a: 7, b: 8, m: _makeRagMesh(_ragLimbGeo, pantCol) },
    { a: 0, b: 9, m: _makeRagMesh(_ragLimbGeo, pantCol) }, { a: 9, b: 10, m: _makeRagMesh(_ragLimbGeo, pantCol) },
  ];
  obj.visible = false;
  const r = { g: obj, nodes, sticks, parts, t: 0, lastLandSnd: 0 };
  obj.userData.rag = r; ragdolls.push(r);
  srThud(0.22, 160);
}

export function updateRagdolls(dt) {
  updateBloodFX(dt);
  // Articulated multi-body ragdoll Verlet integration, joint constraints & terrain collision
  for (let i = ragdolls.length - 1; i >= 0; i--) {
    const r = ragdolls[i]; r.t += dt;
    const nd = r.nodes, st = r.sticks, damp = 0.985, gAcc = -18.5 * dt * dt;
    for (let k = 0; k < nd.length; k++) {
      const p = nd[k];
      const vx = (p.x - p.px) * damp, vy = (p.y - p.py) * damp, vz = (p.z - p.pz) * damp;
      p.px = p.x; p.py = p.y; p.pz = p.z;
      p.x += vx; p.y += vy + gAcc; p.z += vz;
    }
    // 4 solver iterations for crisp joint stability (zero limb stretch or jitter)
    for (let it = 0; it < 4; it++) {
      for (let s = 0; s < st.length; s++) {
        const [ia, ib, rest] = st[s], a = nd[ia], b = nd[ib];
        const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
        const d = Math.hypot(dx, dy, dz) || 0.0001;
        // Soft stabilizers (s>=10) only enforce minimum distance (cone-twist limit)
        if (s >= 10 && d >= rest) continue;
        const diff = (d - rest) / d, invSum = a.invM + b.invM;
        const wa = a.invM / invSum, wb = b.invM / invSum;
        a.x += dx * diff * wa; a.y += dy * diff * wa; a.z += dz * diff * wa;
        b.x -= dx * diff * wb; b.y -= dy * diff * wb; b.z -= dz * diff * wb;
      }
      for (let k = 0; k < nd.length; k++) {
        const p = nd[k], gy = getTerrainHeight(p.x, p.z) + p.r * 0.75;
        if (p.y < gy) {
          // Hard landing thud (throttled to one sound per ragdoll per 0.35 s)
          const vyPre = dt > 0 ? (p.y - p.py) / dt : 0;
          if (vyPre < -2.5 && (r.t - (r.lastLandSnd || 0)) >= 0.35) {
            srBodyLand(Math.min(1.5, Math.abs(vyPre) / 6));
            r.lastLandSnd = r.t;
          }
          const vx = p.x - p.px, vz = p.z - p.pz;
          p.y = gy;
          // Ground friction
          p.px = p.x - vx * 0.62; p.pz = p.z - vz * 0.62;
        }
      }
    }
    // Sync 3D limb capsule meshes directly to physics node pairs
    for (let pi = 0; pi < r.parts.length; pi++) {
      const pt = r.parts[pi], a = nd[pt.a], b = nd[pt.b];
      if (pt.isHead) {
        pt.m.position.set(a.x, a.y, a.z);
      } else {
        pt.m.position.set((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, (a.z + b.z) * 0.5);
        _ragTmp.set(b.x - a.x, b.y - a.y, b.z - a.z);
        const len = _ragTmp.length() || 0.01;
        _ragTmp.divideScalar(len);
        pt.m.quaternion.setFromUnitVectors(_ragUp, _ragTmp);
        if (!pt.isTorso) pt.m.scale.set(1, Math.max(0.2, len * 0.82), 1);
      }
    }
    if (r.t > 6.5) {
      for (const pt of r.parts) {
        try { if (pt.m.parent) pt.m.parent.remove(pt.m); } catch (err) {}
        try { pt.m.material.dispose(); } catch (err) {}
      }
      r.g.position.set(nd[0].x, getTerrainHeight(nd[0].x, nd[0].z), nd[0].z);
      r.g.rotation.set(0, r.g.rotation.y, 0);
      r.g.visible = true; r.g.userData.rag = null; ragdolls.splice(i, 1);
    }
  }
}

export function disposeRagdolls() {
  for (let i = ragdolls.length - 1; i >= 0; i--) {
    const r = ragdolls[i];
    for (const pt of r.parts) {
      try { if (pt.m.parent) pt.m.parent.remove(pt.m); } catch (err) {}
      try { disposeObject3D(pt.m); } catch (err) {}
    }
    if (r.g) { r.g.visible = true; r.g.userData.rag = null; }
    ragdolls.splice(i, 1);
  }
  for (const e of _bloodFX.splice(0)) {
    try { if (e.o.parent) e.o.parent.remove(e.o); } catch (err) {}
    try { e.o.material.dispose(); } catch (err) {}
  }
  for (const m of _bloodSplatters.splice(0)) {
    try { if (m.parent) m.parent.remove(m); } catch (err) {}
    try { m.material.dispose(); } catch (err) {}
  }
  try { _ragLimbGeo.dispose(); } catch (err) {}
  try { _ragTorsoGeo.dispose(); } catch (err) {}
  try { _ragHeadGeo.dispose(); } catch (err) {}
  try { _plane.dispose(); } catch (err) {}
  try { _bloodDecalTex.dispose(); } catch (err) {}
  if (_dotT) { try { _dotT.dispose(); } catch (err) {} _dotT = null; }
}

// animation.js drives this module through window.__campusRagdoll.update (the
// same convention as every other engine module) — register it under that name
// or the physics solver never ticks and corpses stay frozen in spawn pose.
registerHmrModule('Ragdoll', { ragdolls, spawnRagdoll, update: updateRagdolls, updateRagdolls, spawnBloodBurst, spawnBloodSplatter, dispose: disposeRagdolls, sharedUniforms: null });
