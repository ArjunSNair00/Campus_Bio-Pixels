// Pedestrians & CE Karunagappally students — ported from cek_open-world.html.
// Vertex-colored merged-geometry peds (mundu / kurta / school uniform variants),
// perimeter + campus footpath walkers and dense standing student clusters.
import { getTerrainHeight, rnd } from '../world/layout.js';
import { campus } from './world.js';
import { recycleHmrModule, registerHmrModule, disposeObject3D } from './hmrState.js';

// Tear down the previous module instance BEFORE anything is created on re-evaluation.
recycleHmrModule('NPCs');

// Three r128 predates THREE.CapsuleGeometry; install a LatheGeometry-based
// capsule if nothing else has (vehicles/compat.js installs the same shim).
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

// ==========================================================================
// Materials & contact shadow (vertex colors baked into the 'color' attribute)
// ==========================================================================
const pedMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0.05 });

function mergeTint(parts) {
  const P = [], Nn = [], C = [];
  for (const { g, c } of parts) {
    const gg = g.index ? g.toNonIndexed() : g;
    gg.computeVertexNormals();
    const p = gg.attributes.position.array, nn = gg.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) {
      P.push(p[i], p[i + 1], p[i + 2]);
      Nn.push(nn[i], nn[i + 1], nn[i + 2]);
      C.push(c[0], c[1], c[2]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return g;
}

function _pedShadowTex() {
  if (_pedShadowTex._t) return _pedShadowTex._t;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(0,0,0,0.48)');
  gr.addColorStop(0.6, 'rgba(0,0,0,0.22)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return (_pedShadowTex._t = new THREE.CanvasTexture(c));
}
const _pedShadowGeo = new THREE.PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2);
const _pedShadowMat = new THREE.MeshBasicMaterial({ map: _pedShadowTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });

// ==========================================================================
// Path helper (source: gameplay.js makePath) — segments with cumulative length
// ==========================================================================
function makePath(pts) {
  const seg = [];
  let tot = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    seg.push({ a, b, len, start: tot, dx: dx / (len || 1), dz: dz / (len || 1) });
    tot += len;
  }
  // Scratch result — every caller consumes the fields synchronously and never
  // retains the object, so one is reused per path (no per-NPC-per-frame allocs).
  const _out = { x: 0, z: 0, dx: 0, dz: 1 };
  function at(s) {
    s = Math.max(0, Math.min(tot, s));
    for (let i = 0; i < seg.length; i++) {
      const g = seg[i];
      if (s <= g.start + g.len || i === seg.length - 1) {
        const t = g.len > 0 ? Math.max(0, Math.min(1, (s - g.start) / g.len)) : 0;
        _out.x = g.a[0] + (g.b[0] - g.a[0]) * t;
        _out.z = g.a[1] + (g.b[1] - g.a[1]) * t;
        _out.dx = g.dx; _out.dz = g.dz;
        return _out;
      }
    }
    _out.x = pts[0][0]; _out.z = pts[0][1]; _out.dx = 0; _out.dz = 1;
    return _out;
  }
  return { pts, seg, tot, at };
}

// ==========================================================================
// Ped factory — articulated body merged into one vertex-colored geometry,
// plus two separate leg meshes so they can swing. Child ordering:
//   0 = merged body, 1 = leg1, 2 = leg2, 3 = shadow blob
// ==========================================================================
function makePed(i, isStudent = false) {
  const isMundu = !isStudent && rnd(i, 29) < 0.35;
  const isKurta = !isStudent && !isMundu && rnd(i, 31) < 0.32;
  const shirtPalette = [[.34, .54, .84], [.74, .28, .24], [.22, .48, .38], [.78, .62, .28], [.48, .32, .56], [.86, .84, .78]];
  const shirt = isStudent ? [.32 + rnd(i, 11) * .08, .54 + rnd(i, 12) * .08, .86 + rnd(i, 13) * .06] : shirtPalette[i % shirtPalette.length];
  const pants = isStudent ? [.09, .10, .12] : (isMundu ? [.90, .88, .82] : [.14, .16, .20]);
  const skin = [.42 + rnd(i, 4) * .22, .28 + rnd(i, 5) * .14, .18 + rnd(i, 6) * .10];
  const hair = [.045, .035, .028];
  const shoe = [.08, .07, .06];

  // Articulated proportional body (torso, pelvis, neck, sculpted head, upper/lower torso silhouette)
  const bodyParts = [
    // Pelvis / waist
    { g: new THREE.CapsuleGeometry(0.135, 0.08, 4, 8).scale(1.05, 1.0, 0.72).translate(0, 0.88, 0), c: isKurta ? shirt : pants },
    // Tapered torso (ribcage & shoulders)
    { g: new THREE.CylinderGeometry(0.175, 0.13, 0.44, 10).scale(1.06, 1.0, 0.68).translate(0, 1.16, 0), c: shirt },
    { g: new THREE.CapsuleGeometry(0.16, 0.06, 4, 8).scale(1.18, 0.62, 0.72).translate(0, 1.35, 0), c: shirt },
    // Neck & sculpted oval head
    { g: new THREE.CylinderGeometry(0.052, 0.06, 0.10, 8).translate(0, 1.44, 0), c: skin },
    { g: new THREE.CapsuleGeometry(0.098, 0.065, 5, 10).scale(0.95, 1.05, 1.02).translate(0, 1.59, 0.01), c: skin },
    // Upper & lower arms (smooth rounded capsules)
    { g: new THREE.CapsuleGeometry(0.044, 0.20, 4, 8).translate(0.225, 1.22, 0), c: shirt },
    { g: new THREE.CapsuleGeometry(0.036, 0.18, 4, 8).translate(0.23, 1.00, 0.02), c: skin },
    { g: new THREE.CapsuleGeometry(0.044, 0.20, 4, 8).translate(-0.225, 1.22, 0), c: shirt },
    { g: new THREE.CapsuleGeometry(0.036, 0.18, 4, 8).translate(-0.23, 1.00, 0.02), c: skin },
  ];
  if (isMundu) {
    // Classic Kerala mundu wrap skirt with thin border stripe
    bodyParts.push({ g: new THREE.CylinderGeometry(0.155, 0.19, 0.68, 12).scale(1.02, 1.0, 0.82).translate(0, 0.52, 0), c: [.92, .90, .84] });
    bodyParts.push({ g: new THREE.CylinderGeometry(0.186, 0.191, 0.05, 12).scale(1.02, 1.0, 0.82).translate(0, 0.21, 0), c: [.78, .62, .20] });
  } else if (isKurta) {
    bodyParts.push({ g: new THREE.CylinderGeometry(0.145, 0.185, 0.28, 10).scale(1.05, 1.0, 0.75).translate(0, 0.74, 0), c: shirt });
  }
  if (isStudent) {
    // Blue/white ID card lanyard
    bodyParts.push({ g: new THREE.BoxGeometry(.038, .26, .02).translate(0, 1.24, .118), c: [.08, .22, .56] });
    bodyParts.push({ g: new THREE.BoxGeometry(.075, .10, .02).translate(0, 1.09, .122), c: [.92, .94, .96] });
    const rH = rnd(i, 19);
    if (rH < .22) {
      const hj = rH < .16 ? [.06, .06, .07] : [.86, .86, .88];
      bodyParts.push({ g: new THREE.CapsuleGeometry(0.115, 0.06, 5, 10).translate(0, 1.60, -0.01), c: hj });
      bodyParts.push({ g: new THREE.CylinderGeometry(0.11, 0.145, 0.22, 10).translate(0, 1.44, -0.02), c: hj });
    } else if (rH < .58) {
      bodyParts.push({ g: new THREE.SphereGeometry(0.112, 10, 8).translate(0, 1.63, -0.01), c: hair });
      bodyParts.push({ g: new THREE.CapsuleGeometry(0.085, 0.18, 4, 8).translate(0, 1.48, -0.085), c: hair });
    } else {
      bodyParts.push({ g: new THREE.SphereGeometry(0.108, 10, 8).scale(0.98, 0.86, 1.05).translate(0, 1.65, 0), c: hair });
    }
    if (rnd(i, 23) < .38) {
      const bp = [[.08, .10, .16], [.12, .12, .12], [.10, .22, .26], [.22, .10, .12]][i % 4];
      bodyParts.push({ g: new THREE.CapsuleGeometry(0.11, 0.22, 4, 8).scale(1.1, 1.0, 0.62).translate(0, 1.18, -0.15), c: bp });
    }
  } else {
    bodyParts.push({ g: new THREE.SphereGeometry(0.108, 10, 8).scale(0.98, 0.86, 1.05).translate(0, 1.65, 0), c: hair });
  }
  const bodyGeo = mergeTint(bodyParts);

  // Articulated tapered leg (thigh + calf + rounded shoe)
  const legGeo = mergeTint([
    { g: new THREE.CapsuleGeometry(0.068, 0.28, 4, 8).translate(0, -0.20, 0), c: pants },
    { g: new THREE.CapsuleGeometry(0.052, 0.28, 4, 8).translate(0, -0.54, 0), c: isMundu ? skin : pants },
    { g: new THREE.CapsuleGeometry(0.048, 0.11, 4, 6).rotateX(Math.PI / 2).translate(0, -0.73, 0.05), c: shoe }
  ]);

  const g = new THREE.Group();
  const body = new THREE.Mesh(bodyGeo, pedMat);
  body.castShadow = true;
  g.add(body);
  const l1 = new THREE.Mesh(legGeo, pedMat);
  l1.position.set(0.095, 0.78, 0);
  l1.castShadow = true;
  g.add(l1);
  const l2 = new THREE.Mesh(legGeo, pedMat);
  l2.position.set(-0.095, 0.78, 0);
  l2.castShadow = true;
  g.add(l2);
  // Grounded soft radial contact shadow blob directly under NPC feet
  const sh = new THREE.Mesh(_pedShadowGeo, _pedShadowMat);
  sh.position.y = 0.04;
  g.add(sh);
  campus.add(g);
  return g;
}

export const npcs = [];

const pedRoutes = [
  [[-292, -120], [-292, 70]], [[-292, 70], [-292, -120]],
  [[-292, -30], [-292, -160]], [[-292, 25], [-292, 110]]];
pedRoutes.forEach((r, i) => {
  const p = makePath(r), g = makePed(i, false);
  const s = rnd(i, 31) * p.tot;
  const k = p.at(s);
  g.position.set(k.x, getTerrainHeight(k.x, k.z), k.z);
  g.rotation.y = Math.atan2(k.dx, k.dz);
  npcs.push({ g, path: p, s, dir: i % 2 ? 1 : -1, spd: 1.1 + rnd(i, 41) * .55, ph: rnd(i, 51) * 6, idle: false, respawnTimer: 0 });
});
// Walking campus students in uniform (footpaths, A Block, B/C courtyard, Canteen, D Block lane)
const studentRoutes = [
  [[-264, -3.8], [-34, -3.8]], [[-34, -3.8], [-264, -3.8]],
  [[-264, 4.6], [-34, 4.6]], [[-34, 4.6], [-264, 4.6]],
  [[-260, -3.8], [-120, -3.8]], [[-120, 4.6], [-260, 4.6]],
  [[-28, 4], [-28, 98]], [[-28, 98], [-28, 4]],
  [[-24, 10], [-24, 95]], [[-24, 95], [-24, 10]],
  [[-233.75, -2.8], [-233.75, -37]], [[-233.75, -37], [-233.75, -2.8]],
  [[-18, -25], [-18, 22]], [[-18, 22], [-18, -25]],
  [[-10, -28], [8, -34]], [[8, -34], [-10, -28]],
  [[-50, 104], [-5, 104]], [[-5, 104], [-50, 104]],
  [[-20, 102], [22, 102]], [[22, 102], [-20, 102]]];
studentRoutes.forEach((r, i) => {
  for (let k = 0; k < 2; k++) {
    const p = makePath(r), g = makePed(100 + i * 3 + k, true);
    const s = rnd(i * 7 + k, 37) * p.tot;
    const at = p.at(s);
    g.position.set(at.x, getTerrainHeight(at.x, at.z), at.z);
    g.rotation.y = Math.atan2(at.dx, at.dz);
    npcs.push({ g, path: p, s, dir: (i + k) % 2 ? 1 : -1, spd: 1.05 + rnd(i, k + 43) * .5, ph: rnd(i, k + 57) * 6, idle: false, respawnTimer: 0 });
  }
});
// Dense standing/chatting student clusters: A Block, B/C Block, Canteen, Parking Shed & Gate
const studentClusters = [
  // A Block portico & front lawn
  [-22, -2.5], [-21.2, -1.2], [-22.8, -1.8], [-20.5, 5.0], [-19.6, 6.1], [-21.3, 5.8], [-15, -14], [-14.1, -13.0], [-15.8, -15.2],
  [-15, 10.5], [-14.2, 9.2], [-16.0, 18.2], [-15.2, 19.4], [-26, 3.2], [-25.1, 2.0], [-27, -8], [-26.2, -7.0], [-28, -16], [-27.0, -15.1],
  // Canteen & bamboo area
  [8.5, -34.5], [9.6, -33.8], [12.5, -34.2], [13.6, -35.1], [10.2, -39.5], [11.5, -40.2], [14.2, -38.8], [15.1, -37.4], [7.2, -36.0], [6.4, -37.2],
  // B Block & C Block courtyards
  [-38, 108], [-36.8, 107.2], [-39.0, 106.5], [-48, 112], [-46.8, 111.4], [-28, 106], [-26.9, 105.2], [-14, 104], [-12.8, 103.5],
  [-4, 102], [-2.8, 101.2], [6, 101], [7.1, 102.0], [16, 101.5], [17.2, 102.4], [22, 102], [10, 99.5], [8.8, 98.6], [-34, 114], [-32.8, 113.2],
  // Parking shed, pond & D Block road
  [-258, -18], [-259.2, -17.1], [-257.1, -22], [-258.5, -23.1], [-263, -16.5], [-262.1, -25.0], [-260.4, -25.8],
  [-238, -35], [-236.8, -34.2], [-230, -35.5], [-228.9, -34.6], [-232, -12], [-230.9, -11.2], [-242, -16], [-241.0, -15.1]];
studentClusters.forEach(([x, z], i) => {
  const g = makePed(500 + i, true), y = getTerrainHeight(x, z);
  g.position.set(x, y, z);
  g.rotation.y = rnd(i, 71) * 6.283;
  npcs.push({ g, ph: rnd(i, 73) * 6.283, idle: true, respawnTimer: 0 });
});

// Cached across frames: the npcs array is static after module init, so the
// ~110-entry mesh list is built once. Disposal invalidates it.
let _allPeopleCache = null;
export function allPeople() {
  if (!_allPeopleCache) {
    _allPeopleCache = new Array(npcs.length);
    for (let i = 0; i < npcs.length; i++) _allPeopleCache[i] = npcs[i].g;
  }
  return _allPeopleCache;
}

export function updateNPCs(dt, now) {
  for (const q of npcs) {
    if (q.g.userData.rag) continue;
    if (q.idle) {
      q.ph += dt * 1.8;
      q.g.rotation.y += Math.sin(q.ph) * .002;
      // Idle stance never translates — sample the terrain once, not per frame.
      if (q.terrainY === undefined) q.terrainY = getTerrainHeight(q.g.position.x, q.g.position.z);
      q.g.position.y = q.terrainY + Math.sin(q.ph * 2) * .012;
      continue;
    }
    q.s += q.dir * q.spd * dt;
    if (q.s > q.path.tot) { q.s = q.path.tot; q.dir = -1; }
    if (q.s < 0) { q.s = 0; q.dir = 1; }
    const k = q.path.at(q.s);
    q.ph += dt * q.spd * 4.2;
    const x = k.x, z = k.z;
    // Walkers move ~1.5 m/s; resample terrain at ~8 Hz instead of every frame
    // (sub-centimetre error on campus-grade slopes, invisible at eye height).
    q.hAccum = (q.hAccum || 0) + dt;
    if (q.terrainY === undefined || q.hAccum >= 0.12) {
      q.terrainY = getTerrainHeight(x, z);
      q.hAccum = 0;
    }
    const y = q.terrainY;
    q.g.position.set(x, y + Math.abs(Math.sin(q.ph)) * .035, z);
    q.g.rotation.y = Math.atan2(k.dx * q.dir, k.dz * q.dir);
    q.g.children[1].rotation.x = Math.sin(q.ph) * .55;
    q.g.children[2].rotation.x = -Math.sin(q.ph) * .55;
  }
}

export function disposeNPCs() {
  for (const n of npcs) {
    const g = n.g;
    try { if (g.parent) g.parent.remove(g); } catch (err) {}
    try { disposeObject3D(g); } catch (err) {}
  }
  npcs.length = 0;
  _allPeopleCache = null;
  try { pedMat.dispose(); } catch (err) {}
  try { _pedShadowMat.dispose(); } catch (err) {}
  try { _pedShadowGeo.dispose(); } catch (err) {}
  try { if (_pedShadowTex._t) { _pedShadowTex._t.dispose(); _pedShadowTex._t = null; } } catch (err) {}
}

registerHmrModule('NPCs', { npcs, allPeople, update: updateNPCs, dispose: disposeNPCs, sharedUniforms: null });
