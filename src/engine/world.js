// Campus geometry on the cek_open-world GeoJSON layout (A Block E-shape,
// B/C/D blocks, canteen, guard house, chem lab, grounds, trees).
import {
  matAsphalt, matAwningRoof, matClayRoof, matCol, matConcrete, matCourt, matCupolaRoof,
  matDarkWood, matFlatRoof, matGlass, matMetalRoof, matOrangePlinth, matPavWall, matPaver,
  matPole, matRecessed, matTurf, matWall, matWater, matWhiteTrim,
} from './materials.js';
import { TEX as owTEX, plasterMat, contactShadowTex as owContactShadowTex } from './openWorldTextures.js';
import { injectDistanceFog } from './distanceFog.js';
import { scene } from './renderer.js';
import { createGrassTex, createSignboardTex } from './textures.js';
import {
  B, CHEM_LAB, CAMPUS_Y, DR, GATE, HARDSCAPE, PARKING_SHED, POND_SMALL, PUPPY_ZONE, Z, getTerrainHeight,
  inBuilding, rnd, segd,
} from '../world/layout.js';
import { recycleHmrModule, registerHmrModule, disposeObject3D } from './hmrState.js';

// Tear down the previous module instance BEFORE anything is created on re-evaluation.
recycleHmrModule('World');

// Track every listener this module registers so dispose can remove them after HMR.
const _hmrListeners = [];
function _hmrOn(target, type, fn, opts) {
  target.addEventListener(type, fn, opts);
  _hmrListeners.push([target, type, fn, opts]);
  return fn;
}
function _hmrOffAll() {
  for (let i = _hmrListeners.length - 1; i >= 0; i--) {
    const [t, ty, fn, o] = _hmrListeners[i];
    try { t.removeEventListener(ty, fn, o); } catch (err) {}
  }
  _hmrListeners.length = 0;
}

export const solidBoxes = [];
export const walkableZones = [];
export const destructibles = [];
export const treeKeepouts = [];
export const grassClear = []; // non-solid footprints that must stay grass-free (lawn slabs, etc.)
export const streetLampLights = [];
export const pondWater = new THREE.Mesh();
export const swampWater = new THREE.Mesh();
export const campus = new THREE.Group();
campus.name = 'Campus';
scene.add(campus);
export const AX = -0.15, AZ = -0.5;
const gy = (x, z) => getTerrainHeight(x, z);

// Soft dark contact-AO pad under each building base (opacity 0.45, depthWrite off,
// polygonOffset on) so walls never look like they float. The shared material's
// opacity is faded with camera distance in vivarium.js so the pads disappear in
// the aerial view instead of reading through the haze.
export const campusContactAoMat = new THREE.MeshBasicMaterial({
  map: owContactShadowTex, transparent: true, opacity: 0.45, depthWrite: false,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  toneMapped: false,
});
function addContactAO(x, z, w, d, rotY = 0, lift = 0.07) {
  const g = new THREE.PlaneGeometry(w, d);
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, campusContactAoMat);
  m.position.set(x, gy(x, z) + lift, z);
  m.rotation.y = rotY;
  m.renderOrder = 1;
  m.name = 'BuildingContactAO';
  campus.add(m);
  return m;
}



function registerSolid(cx, cy, cz, w, h, d) {
  solidBoxes.push({
    minX: cx - w / 2, maxX: cx + w / 2,
    minY: cy - h / 2, maxY: cy + h / 2,
    minZ: cz - d / 2, maxZ: cz + d / 2,
  });
}
function markDestructible(mesh, hp = 1) {
  mesh.userData.destructible = true;
  mesh.userData.hp = hp;
  mesh.userData.maxHp = hp;
  destructibles.push(mesh);
  return mesh;
}
function addBox(parent, w, h, d, x, y, z, mat, cast = true, receive = true, solid = false) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = cast; m.receiveShadow = receive;
  parent.add(m);
  if (solid) {
    registerSolid(x, y, z, w, h, d);
    markDestructible(m, w * h * d > 80 ? 2 : 1);
  }
  return m;
}
function addCol(parent, rt, rb, h, x, y, z, mat = matCol, solid = false) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 18), mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  if (solid) { registerSolid(x, y, z, rt * 2 + 0.2, h, rt * 2 + 0.2); markDestructible(m, 1); }
  return m;
}
function signTex(lines, sizes, bg) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg || '#1e3a8a'; ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((ln, i) => { ctx.font = 'bold ' + (sizes[i] || 34) + 'px Arial,sans-serif'; ctx.fillText(ln, 256, ((i + 1) / (lines.length + 1)) * 128); });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
function addSign(parent, lines, sizes, w, h, x, y, z, ry = 0, bg) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: signTex(lines, sizes, bg), roughness: 0.5, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.rotation.y = ry; parent.add(m);
  return m;
}

// =========================================================================
// Hardscape: forecourt paver, compound walls & gate, roads
// =========================================================================
// Compound wall uses cek's warm cream plaster (TX_COMP) with weathered detail.
const matCompoundWall = plasterMat(0xefe5d4);
matCompoundWall.bumpMap = owTEX.concrete;
matCompoundWall.bumpScale = 0.015;
matCompoundWall.needsUpdate = true;
const matGateGold = new THREE.MeshStandardMaterial({ color: 0xc99a2e, roughness: 0.34, metalness: 0.78 });

// Box geometry with world-metre tiling UVs (so textures repeat instead of
// stretching over long roads, footpaths and aprons).
function tileBoxGeo(w, h, d, tile = 2.4) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    const [su, sv] = dims[f];
    for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      uv.setXY(k, uv.getX(k) * su / tile, uv.getY(k) * sv / tile);
    }
  }
  return geo;
}
function addClearBox(x, z, w, d, pad = 0.25) {
  grassClear.push({ minX: x - w / 2 - pad, maxX: x + w / 2 + pad, minZ: z - d / 2 - pad, maxZ: z + d / 2 + pad });
}

// interlock paver forecourt outside the gate
{
  const F = HARDSCAPE.forecourt;
  const fx = F.x, fz = F.z, fy = gy(fx, fz) + 0.045;
  const pv = new THREE.Mesh(tileBoxGeo(F.w, 0.08, F.d, 12.8), matPaver);
  pv.position.set(fx, fy, fz); pv.receiveShadow = true; campus.add(pv);
  addClearBox(fx, fz, F.w, F.d, 0.3);
}
function addRoad(x1, z1, x2, z2, width = 6.4) {
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), ang = Math.atan2(dx, dz);
  const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, y = gy(cx, cz) + 0.05;
  const g = new THREE.Group();
  g.position.set(cx, y, cz); g.rotation.y = ang;
  const road = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, len), matAsphalt);
  road.receiveShadow = true; g.add(road);
  for (const side of [-1, 1]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.14, len), matConcrete);
    curb.position.set(side * (width / 2 + 0.12), 0.03, 0); curb.receiveShadow = true; g.add(curb);
  }
  for (let d = -len / 2 + 1.8; d < len / 2 - 1.2; d += 3.6) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 1.6), matWhiteTrim);
    dash.position.set(0, 0.05, d); g.add(dash);
  }
  campus.add(g);
}
addRoad(-268.5, 0.4, -28.0, 0.4, 6.4);
addRoad(-28.0, 0.4, -28.0, 100.2, 4.6);
addRoad(-233.75, -2.8, -233.75, -38.0, 3.2);

// Cek footpaths flanking the main college road: two interlock paver strips
// with outer concrete kerbs, plus the circular paver apron at A Block.
{
  const fp = HARDSCAPE.footpath;
  const len = fp.x2 - fp.x1, cx = (fp.x1 + fp.x2) / 2;
  for (const side of [-1, 1]) {
    const zPav = fp.z + side * fp.span;
    const py = gy(cx, zPav);
    const strip = new THREE.Mesh(tileBoxGeo(len, 0.16, fp.width, 12.8), matPaver);
    strip.position.set(cx, py + 0.075, zPav); strip.receiveShadow = true; campus.add(strip);
    const zKerb = fp.z + side * (fp.span + fp.kerbOff);
    const kerb = new THREE.Mesh(tileBoxGeo(len, 0.18, fp.kerbW, 4.0), matConcrete);
    kerb.position.set(cx, gy(cx, zKerb) + 0.085, zKerb); kerb.receiveShadow = true; campus.add(kerb);
  }
  addClearBox(cx, fp.z, len, (fp.span + fp.kerbOff + fp.kerbW / 2) * 2, 0.3);
}
{
  const A = HARDSCAPE.apron;
  const geo = new THREE.CircleGeometry(A.r, 56).rotateX(-Math.PI / 2);
  const uv = geo.attributes.uv;
  const rep = (A.r * 2) / 12.8;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rep, uv.getY(i) * rep);
  const apron = new THREE.Mesh(geo, matPaver);
  apron.position.set(A.x, gy(A.x, A.z) + 0.045, A.z); apron.receiveShadow = true; campus.add(apron);
  grassClear.push({ x: A.x, z: A.z, rx: A.r + 0.15, rz: A.r + 0.15 });
  // outer paver kerb ring
  const ring = new THREE.Mesh(new THREE.RingGeometry(A.r - 0.02, A.r + 0.2, 56).rotateX(-Math.PI / 2), matConcrete);
  ring.position.set(A.x, gy(A.x, A.z) + 0.052, A.z); ring.receiveShadow = true; campus.add(ring);
}
// parking apron
{
  const PK = HARDSCAPE.parking;
  const p = new THREE.Mesh(tileBoxGeo(PK.w, 0.1, PK.d, 4.0), matConcrete);
  addContactAO(PARKING_SHED.x, PARKING_SHED.z, 12.6, 16.0);
  p.position.set(PARKING_SHED.x, gy(PARKING_SHED.x, PARKING_SHED.z) + 0.05, PARKING_SHED.z); p.receiveShadow = true; campus.add(p);
  addClearBox(PK.x, PK.z, PK.w, PK.d, 0.25);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.18, 11.2), matMetalRoof);
  roof.position.set(PARKING_SHED.x, gy(PARKING_SHED.x, PARKING_SHED.z) + 2.85, PARKING_SHED.z); roof.castShadow = true; campus.add(roof);
  for (const dx of [-3.4, 3.4]) for (const dz of [-4.8, -1.6, 1.6, 4.8]) {
    addCol(campus, 0.1, 0.1, 2.8, PARKING_SHED.x + dx, gy(PARKING_SHED.x, PARKING_SHED.z) + 1.4, PARKING_SHED.z + dz, matMetalRoof);
  }
}
// small pond behind the parking shed
{
  const p = POND_SMALL;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(p.r, 28).rotateX(-Math.PI / 2), matWater);
  disc.position.set(p.x, gy(p.x, p.z) + 0.06, p.z); disc.receiveShadow = true; campus.add(disc);
}
// Box with world-metre UVs so the plaster texture tiles evenly on every wall length.
function addWallBox(w, h, d, x, y, z, ry = 0, mat = matCompoundWall) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  const tile = 3.4;
  for (let f = 0; f < 6; f++) {
    const [su, sv] = dims[f];
    for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      uv.setXY(k, uv.getX(k) * su / tile, uv.getY(k) * sv / tile);
    }
  }
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.y = ry;
  m.castShadow = true; m.receiveShadow = true;
  campus.add(m);
  return m;
}
// compound wall west of campus with inward curve to the gate
function wallSeg(x1, z1, x2, z2) {
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz) + 0.12, ang = Math.atan2(dx, dz);
  const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, wy = gy(cx, cz);
  addWallBox(0.5, 2.2, len, cx, wy + 1.1, cz, ang);
}
// Front boundary only (cek_open-world.html has no walls on the N/E/S sides):
// north wing (-70..-12.5) and south wing (14..52) along the road at x=-277.
wallSeg(-277, -70, -277, -12.5);
wallSeg(-277, 14.0, -277, 52);
// inward curves to gate pillars at x = -268.5 (gate along z=0.4)
for (let i = 0; i < 8; i++) {
  const a0 = (i / 8) * Math.PI / 2, a1 = ((i + 1) / 8) * Math.PI / 2;
  wallSeg(-277.0 + Math.sin(a0) * 8.5, -12.5 + (1 - Math.cos(a0)) * 8.3, -277.0 + Math.sin(a1) * 8.5, -12.5 + (1 - Math.cos(a1)) * 8.3);
  wallSeg(-277.0 + Math.sin(a0) * 8.5, 14.0 - (1 - Math.cos(a0)) * 9.0, -277.0 + Math.sin(a1) * 8.5, 14.0 - (1 - Math.cos(a1)) * 9.0);
}
const gatePillars = [];
for (const gz of [-4.2, 5.0]) {
  const py = gy(-268.5, gz);
  addBox(campus, 1.1, 3.4, 1.1, -268.5, py + 1.7, gz, matWall);
  addBox(campus, 1.35, 0.3, 1.35, -268.5, py + 3.55, gz, matOrangePlinth);
  gatePillars.push([-268.5, gz]);
}
// wrought iron gate wings with gold finial balls (cek)
for (const [a, b] of [[-9.2, -4.6], [5.4, 10.0]]) {
  for (let z = a; z <= b; z += 0.45) addBox(campus, 0.08, 2.2, 0.08, -268.5, gy(-268.5, z) + 1.1, z, matRecessed, false, false);
  for (const y of [0.4, 1.9]) addBox(campus, 0.1, 0.12, b - a, -268.5, gy(-268.5, (a + b) / 2) + y, (a + b) / 2, matRecessed, false, false);
  for (let z = a + 1; z < b; z += 2) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8), matGateGold);
    s.position.set(-268.6, gy(-268.5, z) + 2.3, z); s.castShadow = true; campus.add(s);
  }
}
// wall name plaques on the west wing (cek text panels facing the road)
function addWallPlaque(z, lines, w = 9.5, h = 1.8, bg = '#4a1210', fg = '#f2c14e') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.max(128, Math.round(1024 * h / w));
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => {
    let px = c.height / lines.length * (i ? 0.6 : 0.8);
    g.font = `700 ${px}px Georgia,serif`;
    px *= Math.min(1, 960 / Math.max(1, g.measureText(t).width));
    g.font = `700 ${px}px Georgia,serif`;
    g.fillText(t, 512, c.height * (i + 0.5) / lines.length);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4; tex.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, metalness: 0.0 }));
  m.position.set(-277.32, gy(-277, z) + 1.15, z); m.rotation.y = -Math.PI / 2;
  campus.add(m);
  return m;
}
addWallPlaque(-19, ['COLLEGE OF ENGINEERING', 'KARUNAGAPPALLY', 'Govt. of Kerala, Managed by IHRD']);
addWallPlaque(21, ['COLLEGE OF ENGINEERING', 'KARUNAGAPPALLY', 'Govt. of Kerala, Managed by IHRD']);
// main entrance sign arch above the gate
{
  const gy0 = gy(-268.5, 0.4);
  addBox(campus, 0.5, 0.4, 16, -268.5, gy0 + 5.0, 0.4, matOrangePlinth);
  addSign(campus, ['COLLEGE OF ENGINEERING', 'KARUNAGAPPALLY'], [40, 30], 8.8, 1.5, -268.2, gy0 + 5.0, 0.4, Math.PI / 2);
}

// =========================================================================
// Generic building builder
// =========================================================================
function addWindows(parent, x, z, w, d, floors, h, baseY, floorH, opts = {}) {
  const winMat = matGlass;
  const yStart = baseY + 2.0;
  for (let f = 0; f < floors; f++) {
    const wy = yStart + f * floorH;
    if (wy + 0.8 > baseY + h) break;
    // west & east faces (z varies)
    const nz = Math.max(1, Math.floor(d / 3.4));
    for (let i = 0; i < nz; i++) {
      const zz = z - d / 2 + (i + 0.5) * (d / nz);
      if (opts.west !== false) addBox(parent, 0.12, 1.35, 1.15, x - w / 2 - 0.04, wy, zz, winMat, false, false);
      if (opts.east !== false) addBox(parent, 0.12, 1.35, 1.15, x + w / 2 + 0.04, wy, zz, winMat, false, false);
    }
    // north & south faces (x varies)
    const nx = Math.max(1, Math.floor(w / 3.4));
    for (let i = 0; i < nx; i++) {
      const xx = x - w / 2 + (i + 0.5) * (w / nx);
      if (opts.north !== false) addBox(parent, 1.15, 1.35, 0.12, xx, wy, z - d / 2 - 0.04, winMat, false, false);
      if (opts.south !== false) addBox(parent, 1.15, 1.35, 0.12, xx, wy, z + d / 2 + 0.04, winMat, false, false);
    }
  }
}

function addBuilding(x, z, w, d, floors, roofType = 'flat', opts = {}) {
  const y0 = gy(x, z);
  const floorH = opts.floorH || 3.4;
  const h = floors * floorH;
  const g = new THREE.Group(); campus.add(g);
  const wallMat = opts.wallMat || matWall;
  // plinth
  addBox(g, w + 0.6, 0.35, d + 0.6, x, y0 + 0.175, z, matConcrete, false, true, false);
  const baseY = y0 + 0.35;
  // main walls
  addBox(g, w, h, d, x, baseY + h / 2, z, wallMat, true, true, true);
  // floor bands
  for (let f = 1; f < floors; f++) addBox(g, w + 0.16, 0.18, d + 0.16, x, baseY + f * floorH, z, matWhiteTrim, false, true);
  addBox(g, w + 0.24, 0.22, d + 0.24, x, baseY + h, z, matWhiteTrim, false, true);
  addWindows(g, x, z, w, d, floors, h, baseY, floorH, opts);
  addContactAO(x, z, w + 4.2, d + 4.2);
  // roof
  if (roofType === 'metal') {
    const rh = 2.2, shape = new THREE.Shape();
    shape.moveTo(-(w / 2 + 0.55), 0); shape.lineTo(w / 2 + 0.55, 0); shape.lineTo(0, rh); shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: d + 0.7, bevelEnabled: false });
    geo.translate(0, 0, -(d + 0.7) / 2);
    const roof = new THREE.Mesh(geo, matMetalRoof);
    roof.position.set(x, baseY + h + 0.1, z); roof.castShadow = true; roof.receiveShadow = true; g.add(roof);
  } else if (roofType === 'tile') {
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.7071, 0.7071, 1, 4).rotateY(Math.PI / 4).scale(w + 1.3, 1.7, d + 1.3), matClayRoof);
    roof.position.set(x, baseY + h + 0.95, z); roof.castShadow = true; g.add(roof);
  } else {
    // flat roof with parapet
    addBox(g, w + 0.1, 0.16, d + 0.1, x, baseY + h + 0.18, z, matFlatRoof, false, true);
    const pw = 0.22, ph = 0.72;
    addBox(g, w + 0.24, ph, pw, x, baseY + h + 0.3 + ph / 2, z - d / 2 - 0.02, wallMat, false, true);
    addBox(g, w + 0.24, ph, pw, x, baseY + h + 0.3 + ph / 2, z + d / 2 + 0.02, wallMat, false, true);
    addBox(g, pw, ph, d + 0.24, x - w / 2 - 0.02, baseY + h + 0.3 + ph / 2, z, wallMat, false, true);
    addBox(g, pw, ph, d + 0.24, x + w / 2 + 0.02, baseY + h + 0.3 + ph / 2, z, wallMat, false, true);
  }
  return g;
}

// =========================================================================
// A BLOCK (Administration & Library) - full cek_open-world architectural
// detail mapped to the GeoJSON E-shape footprint (spine 62 m N-S x 13.3 m):
// split rear core around the open central stairwell, 3 walkable verandas with
// circular columns, balustrades + awnings, pitched metal gable roof, north &
// south wings, west portico with clay hip roof + cupola and the front lawn.
// =========================================================================
const AY = gy(AX, AZ), A_FLH = 3.55, A_TOTH = A_FLH * 3, A_ARY = -Math.PI / 2;
const A_WINGW = 62.0, A_CORED = 9.6, A_VERD = 3.6;
const blockA = new THREE.Group();
blockA.name = 'BlockA';
blockA.position.set(AX, AY, AZ);
blockA.rotation.y = A_ARY;
campus.add(blockA);
addContactAO(AX, AZ, 78, 26, A_ARY);
// local <-> world helpers for the rotated A block (local +X = world +Z, local +Z = world -X)
const aWorld = (lx, lz) => [AX + lx * Math.cos(A_ARY) + lz * Math.sin(A_ARY), AZ - lx * Math.sin(A_ARY) + lz * Math.cos(A_ARY)];
function addAWallZone(x1, x2, z1, z2, getY, name) {
  const p1 = aWorld(x1, z1), p2 = aWorld(x2, z2);
  walkableZones.push({
    minX: Math.min(p1[0], p2[0]), maxX: Math.max(p1[0], p2[0]),
    minZ: Math.min(p1[1], p2[1]), maxZ: Math.max(p1[1], p2[1]),
    getY, name,
  });
}
// World-space AABB from a local A-block box (local X -> world Z, local Z -> world X).
function addASolid(lx, lz, w, d, y0, y1) {
  const wc = aWorld(lx, lz);
  solidBoxes.push({
    minX: wc[0] - d / 2, maxX: wc[0] + d / 2,
    minY: AY + y0, maxY: AY + y1,
    minZ: wc[1] - w / 2, maxZ: wc[1] + w / 2,
  });
}
function createAwning(w, d, dropY, mat = matAwningRoof) {
  const g = new THREE.Group();
  const len = Math.sqrt(d * d + dropY * dropY);
  const ang = Math.atan2(dropY, d);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, len), mat);
  slab.rotation.x = ang;
  slab.position.set(0, -dropY / 2, d / 2);
  slab.castShadow = true; slab.receiveShadow = true;
  g.add(slab); markDestructible(slab, 1);
  addBox(g, w + 0.04, 0.09, 0.06, 0, -dropY, d, matWhiteTrim);
  return g;
}
function createPavilionWindow(w = 1.85, h = 1.45) {
  const g = new THREE.Group();
  addBox(g, w, h, 0.14, 0, 0, 0, matDarkWood);
  addBox(g, w - 0.16, h - 0.16, 0.06, 0, 0, 0.02, matGlass, false, false);
  addBox(g, 0.07, h - 0.1, 0.16, -w / 6, 0, 0.01, matDarkWood);
  addBox(g, 0.07, h - 0.1, 0.16, w / 6, 0, 0.01, matDarkWood);
  const ch = createAwning(w + 0.4, 0.55, 0.22, matAwningRoof);
  ch.position.set(0, h / 2 + 0.22, 0.04);
  g.add(ch);
  [-w * 0.38, w * 0.38].forEach(bx0 => addBox(g, 0.08, 0.26, 0.36, bx0, h / 2 + 0.02, 0.22, matWhiteTrim));
  return g;
}
function hipRoofGeo(w, d, h) {
  const a = w / 2, b = d / 2, long = d > w;
  const r = long ? [0, h, d / 2 - a] : [w / 2 - b, h, 0];
  const q = [-r[0], h, -r[2]];
  const c0 = [-a, 0, -b], c1 = [a, 0, -b], c2 = [a, 0, b], c3 = [-a, 0, b];
  const tris = long
    ? [c1, c0, q, c2, c1, q, c2, q, r, c3, c2, r, c0, c3, r, c0, r, q]
    : [c1, c0, q, c1, q, r, c2, c1, r, c3, c2, r, c3, r, q, c0, c3, q];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(), 3));
  g.computeVertexNormals();
  return g;
}

// Concrete foundation slab under main spine
addBox(blockA, A_WINGW + 0.6, 0.36, 13.9, 0, 0.18, 0, matConcrete);
// Split rear core around open CENTRAL STAIRWELL (local X = -3.2..+3.2)
const aSideW = (A_WINGW - 6.4) / 2;
addBox(blockA, aSideW, A_TOTH, A_CORED, -(3.2 + aSideW / 2), 0.36 + A_TOTH / 2, -1.85, matWall, true, true);
addBox(blockA, aSideW, A_TOTH, A_CORED, (3.2 + aSideW / 2), 0.36 + A_TOTH / 2, -1.85, matWall, true, true);
addBox(blockA, 6.8, A_TOTH, 0.4, 0, 0.36 + A_TOTH / 2, -6.45, matWall, true, true);
addBox(blockA, 0.28, A_TOTH, A_CORED, -3.2, 0.36 + A_TOTH / 2, -1.85, matWall, true, true);
addBox(blockA, 0.28, A_TOTH, A_CORED, 3.2, 0.36 + A_TOTH / 2, -1.85, matWall, true, true);
addASolid(-(3.2 + aSideW / 2), -1.85, aSideW, A_CORED, 0.36, 0.36 + A_TOTH);
addASolid(3.2 + aSideW / 2, -1.85, aSideW, A_CORED, 0.36, 0.36 + A_TOTH);
addASolid(0, -6.45, 6.8, 0.4, 0.36, 0.36 + A_TOTH);

// Walkable verandas on Ground, Floor 1 and Floor 2 along the west front (local Z = +2.95..+6.55)
[0.36, 0.36 + A_FLH, 0.36 + A_FLH * 2].forEach((fy, fi) => {
  addBox(blockA, A_WINGW + 0.2, 0.24, A_VERD, 0, fy - 0.12, 4.75, matWall, false, true);
  addAWallZone(-A_WINGW / 2 + 0.4, A_WINGW / 2 - 0.4, 2.95, 6.55, () => AY + fy,
    fi === 0 ? 'Block A - Ground Veranda' : 'Block A - Floor ' + fi + ' Veranda');
  if (fi > 0) {
    // Safety parapet collision along the veranda front edge (leaves the stairwell bay open)
    registerSolid(AX - 6.35, AY + fy + 0.6, AZ - 17.1, 0.26, 1.2, 27.8);
    registerSolid(AX - 6.35, AY + fy + 0.6, AZ + 17.1, 0.26, 1.2, 27.8);
  }
});
addBox(blockA, A_WINGW + 0.7, 0.2, A_VERD + 0.2, 0, 0.36 + A_TOTH, 4.75, matWhiteTrim, false, true);

// Veranda circular columns with orange plinth bases along the west front (local Z = +6.35)
for (let cx = -30; cx <= 30; cx += 6) {
  addCol(blockA, 0.2, 0.22, A_TOTH, cx, 0.36 + A_TOTH / 2, 6.35, matCol);
  addBox(blockA, 0.54, 0.22, 0.54, cx, 0.45, 6.35, matOrangePlinth, false, true);
}

// Framed glass windows on Ground, Floor 1 and Floor 2 along the rear core front wall (local Z = +2.98)
[-27, -21, -15, -9, 9, 15, 21, 27].forEach(wx => {
  addBox(blockA, 2.4, 1.5, 0.1, wx - 1.3, 0.36 + 1.8, 2.98, matGlass, false, false);
  addBox(blockA, 2.4, 1.5, 0.1, wx + 1.3, 0.36 + 1.8, 2.98, matGlass, false, false);
  addBox(blockA, 2.2, 1.4, 0.1, wx - 1.3, 0.36 + A_FLH + 1.9, 2.98, matGlass, false, false);
  addBox(blockA, 2.2, 1.4, 0.1, wx + 1.3, 0.36 + A_FLH + 1.9, 2.98, matGlass, false, false);
  addBox(blockA, 2.2, 1.2, 0.1, wx - 1.3, 0.36 + A_FLH * 2 + 2.1, 2.98, matGlass, false, false);
  addBox(blockA, 2.2, 1.2, 0.1, wx + 1.3, 0.36 + A_FLH * 2 + 2.1, 2.98, matGlass, false, false);
});

// Floor 1 balustrade railings + Floor 2 solid parapet + Ground sloped awnings
[-27, -21, -15, -9, 9, 15, 21, 27].forEach(bx0 => {
  const r1 = 0.36 + A_FLH;
  addBox(blockA, 5.6, 0.38, 0.18, bx0, r1 + 0.19, 6.35, matWall, false, true);
  addBox(blockA, 5.6, 0.18, 0.22, bx0, r1 + 0.98, 6.35, matWall, false, true);
  for (let s = -2.4; s <= 2.4; s += 0.4) addBox(blockA, 0.16, 0.56, 0.14, bx0 + s, r1 + 0.62, 6.35, matWall, false, true);
  const r2 = 0.36 + A_FLH * 2;
  addBox(blockA, 5.6, 0.95, 0.18, bx0, r2 + 0.48, 6.35, matWall, false, true);
  const aw = createAwning(5.5, 0.85, 0.32);
  aw.position.set(bx0, 0.36 + 2.85, 6.4);
  blockA.add(aw);
});

// Pitched metal gable roof with white ridge cap running North-South
{
  const agShape = new THREE.Shape();
  agShape.moveTo(-7.2, 0); agShape.lineTo(7.2, 0); agShape.lineTo(0, 2.4); agShape.closePath();
  const agGeo = new THREE.ExtrudeGeometry(agShape, { depth: A_WINGW + 1.2, bevelEnabled: false });
  const aRoof = new THREE.Mesh(agGeo, matMetalRoof);
  aRoof.position.set(AX, AY + 0.36 + A_TOTH + 0.12, AZ - (A_WINGW + 1.2) / 2);
  aRoof.castShadow = true; aRoof.receiveShadow = true; campus.add(aRoof); markDestructible(aRoof, 2);
  addBox(campus, 0.24, 0.2, A_WINGW + 1.3, AX, AY + 0.36 + A_TOTH + 2.56, AZ, matWhiteTrim, false, true);
}

// Central walkable staircase inside the open stairwell (Ground -> Floor 1 -> Floor 2)
function buildStairFlight(xCenter, zStart, zEnd, yStart, yEnd, steps = 10) {
  const dz = (zEnd - zStart) / steps, dy = (yEnd - yStart) / steps;
  for (let i = 0; i < steps; i++) {
    const sy = yStart + dy * (i + 0.5), sz = zStart + dz * (i + 0.5);
    addBox(blockA, 2.3, dy + 0.06, Math.abs(dz) + 0.04, xCenter, sy - 0.03, sz, matConcrete);
  }
  addBox(blockA, 0.08, 0.9, Math.abs(zEnd - zStart), xCenter - 1.1, (yStart + yEnd) / 2 + 0.45, (zStart + zEnd) / 2, matDarkWood);
  addBox(blockA, 0.08, 0.9, Math.abs(zEnd - zStart), xCenter + 1.1, (yStart + yEnd) / 2 + 0.45, (zStart + zEnd) / 2, matDarkWood);
  const minZ = Math.min(zStart, zEnd), maxZ = Math.max(zStart, zEnd);
  const pMin = aWorld(xCenter - 1.2, minZ), pMax = aWorld(xCenter + 1.2, maxZ);
  const sA = Math.sin(A_ARY), cA = Math.cos(A_ARY);
  walkableZones.push({
    minX: Math.min(pMin[0], pMax[0]), maxX: Math.max(pMin[0], pMax[0]),
    minZ: Math.min(pMin[1], pMax[1]), maxZ: Math.max(pMin[1], pMax[1]),
    getY: (wx, wz) => {
      const lx = wx - AX, lz = wz - AZ;
      const locZ = lx * sA + lz * cA;
      const t = (locZ - zStart) / (zEnd - zStart);
      return AY + yStart + Math.max(0, Math.min(1, t)) * (yEnd - yStart);
    },
    name: 'Block A - Central Staircase',
  });
}
buildStairFlight(-1.35, 2.8, -4.0, 0.36, 2.14, 10);
addBox(blockA, 5.8, 0.22, 2.2, 0, 2.03, -5.1, matConcrete);
addAWallZone(-2.9, 2.9, -6.2, -4.0, () => AY + 2.14, 'Block A - Stair Landing 1');
buildStairFlight(1.35, -4.0, 2.8, 2.14, 3.91, 10);
buildStairFlight(-1.35, 2.8, -4.0, 3.91, 5.68, 10);
addBox(blockA, 5.8, 0.22, 2.2, 0, 5.57, -5.1, matConcrete);
addAWallZone(-2.9, 2.9, -6.2, -4.0, () => AY + 5.68, 'Block A - Stair Landing 2');
buildStairFlight(1.35, -4.0, 2.8, 5.68, 7.46, 10);

// North & South west-projecting wings matching the GeoJSON footprints
[[-11.3, -24.8, 9.6, 13.2], [-11.75, 24.75, 9.5, 11.7]].forEach(([wx, wz, ww, wd]) => {
  const g = new THREE.Group(); g.position.set(wx, AY, wz); campus.add(g);
  addBox(g, ww + 0.6, 0.36, wd + 0.6, 0, 0.18, 0, matConcrete);
  addBox(g, ww, A_TOTH, wd, 0, 0.36 + A_TOTH / 2, 0, matWall, true, true);
  addBox(g, ww + 0.5, 0.28, wd + 0.5, 0, 0.36 + A_FLH, 0, matWhiteTrim, false, true);
  addBox(g, ww + 0.5, 0.28, wd + 0.5, 0, 0.36 + A_FLH * 2, 0, matWhiteTrim, false, true);
  addBox(g, ww + 0.7, 0.24, wd + 0.7, 0, 0.36 + A_TOTH, 0, matWhiteTrim, false, true);
  // window bays on the visible outer faces (west / north / south)
  for (let f = 0; f < 3; f++) {
    const wy = 0.36 + f * A_FLH + 1.85;
    for (let k = -1; k <= 1; k++) {
      addBox(g, 0.1, 1.3, 1.25, -ww / 2 - 0.03, wy, k * (wd / 3.4), matGlass, false, false);
    }
    for (let k = -1; k <= 1; k++) {
      addBox(g, 1.15, 1.3, 0.1, k * (ww / 3.6), wy, -wd / 2 - 0.03, matGlass, false, false);
      addBox(g, 1.15, 1.3, 0.1, k * (ww / 3.6), wy, wd / 2 + 0.03, matGlass, false, false);
    }
  }
  const hr = new THREE.Mesh(hipRoofGeo(ww + 1.4, wd + 1.4, 2.1), matMetalRoof);
  hr.position.set(0, 0.36 + A_TOTH + 0.12, 0); hr.castShadow = true; hr.receiveShadow = true; g.add(hr);
  const aw = createAwning(wd - 1.2, 0.85, 0.32);
  aw.rotation.y = -Math.PI / 2;
  aw.position.set(-ww / 2, 3.25, 0);
  g.add(aw);
  registerSolid(wx, AY + 0.36 + A_TOTH / 2, wz, ww, A_TOTH, wd);
});

// Center Wing: projecting 2-storey portico facing West with clay roof, awnings & cupola
const PX = -11.8, PZ = 0.4, PRY = -Math.PI / 2;
{
  const portico = new THREE.Group(); portico.name = 'BlockAPortico';
  portico.position.set(PX, AY, PZ); portico.rotation.y = PRY; campus.add(portico);
  addBox(portico, 12.8, 0.45, 10.0, 0, 0.225, 0, matConcrete);
  walkableZones.push({ minX: PX - 5.0, maxX: PX + 5.0, minZ: PZ - 6.4, maxZ: PZ + 6.4, getY: () => AY + 0.45, name: 'Block A - Main Portico' });
  addBox(portico, 12.4, 0.32, 9.6, 0, 3.85, 0, matPavWall);
  [-5.6, -1.86, 1.86, 5.6].forEach(cx => {
    addBox(portico, 0.72, 0.48, 0.72, cx, 0.68, 4.3, matOrangePlinth, false, true);
    addCol(portico, 0.22, 0.24, 3.05, cx, 2.38, 4.3, matCol);
  });
  [-5.6, 5.6].forEach(cx => {
    addBox(portico, 0.72, 0.48, 0.72, cx, 0.68, 0.2, matOrangePlinth, false, true);
    addCol(portico, 0.22, 0.24, 3.05, cx, 2.38, 0.2, matCol);
  });
  // Front awnings above the ground-floor entrances
  [-3.73, 0, 3.73].forEach(ax => {
    const aw = createAwning(3.3, 0.85, 0.34); aw.position.set(ax, 3.22, 4.35); portico.add(aw);
  });
  // Side awnings on the portico (world coords, as in cek)
  [-6.05, 6.05].forEach((sz, i) => {
    const aw = createAwning(3.6, 0.8, 0.32);
    aw.position.set(PX - 2.1, AY + 3.22, PZ + sz);
    aw.rotation.y = i ? 0 : Math.PI;
    campus.add(aw);
  });
  // Upper pavilion volume & framed windows with corbels and awnings
  addBox(portico, 12.0, 3.65, 9.2, 0, 5.82, -0.1, matPavWall, true, true);
  [-3.7, 0, 3.7].forEach(wx => {
    const w = createPavilionWindow(1.95, 1.5); w.position.set(wx, 5.85, 4.58); portico.add(w);
  });
  [-5.95, 5.95].forEach(sx => {
    [-1.8, 2.0].forEach(wz => {
      const w = createPavilionWindow(1.8, 1.35);
      w.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      w.position.set(sx, 5.85, wz); portico.add(w);
    });
  });
  // Clay-tiled pyramidal hip roof + white fascia
  const pRoofGeo = new THREE.CylinderGeometry(2.3, 9.2, 2.95, 4, 1).rotateY(Math.PI / 4).scale(1.06, 1, 0.84);
  const pRoof = new THREE.Mesh(pRoofGeo, matClayRoof);
  pRoof.position.set(0, 7.65 + 1.475, 0); pRoof.castShadow = true; pRoof.receiveShadow = true; portico.add(pRoof); markDestructible(pRoof, 2);
  addBox(portico, 13.8, 0.16, 11.2, 0, 7.62, 0, matWhiteTrim, false, true);
  // Crowning louvered cupola
  addBox(portico, 3.2, 1.2, 2.7, 0, 11.15, 0, matRecessed, false, true);
  addBox(portico, 3.5, 0.18, 3.0, 0, 10.63, 0, matPavWall, false, true);
  addBox(portico, 3.6, 0.18, 3.1, 0, 11.75, 0, matPavWall, false, true);
  for (let lx = -1.4; lx <= 1.4; lx += 0.22) {
    addBox(portico, 0.08, 0.96, 0.1, lx, 11.19, 1.38, matPavWall, false, false);
    addBox(portico, 0.08, 0.96, 0.1, lx, 11.19, -1.38, matPavWall, false, false);
  }
  for (let lz = -1.15; lz <= 1.15; lz += 0.22) {
    addBox(portico, 0.1, 0.96, 0.08, 1.62, 11.19, lz, matPavWall, false, false);
    addBox(portico, 0.1, 0.96, 0.08, -1.62, 11.19, lz, matPavWall, false, false);
  }
  const cupGeo = new THREE.ConeGeometry(2.85, 1.15, 4).rotateY(Math.PI / 4).scale(1.05, 1, 0.88);
  const cupM = new THREE.Mesh(cupGeo, matCupolaRoof);
  cupM.position.set(0, 12.37, 0); cupM.castShadow = true; portico.add(cupM); markDestructible(cupM, 1);
  // Signboards on the west face of the upper pavilion (below the windows)
  const signM = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.88, 0.08),
    new THREE.MeshStandardMaterial({ map: createSignboardTex(['COLLEGE OF ENGINEERING', 'KARUNAGAPPALLY', 'ADMINISTRATIVE (A) BLOCK'], [54, 42, 34]), roughness: 0.45 }));
  signM.position.set(-1.85, 4.6, 4.56); portico.add(signM); markDestructible(signM, 1);
  const signD = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.68, 0.08),
    new THREE.MeshStandardMaterial({ map: createSignboardTex(['BLOCK - A', 'DEPARTMENT OF COMPUTER SCIENCE'], [40, 38]), roughness: 0.45 }));
  signD.position.set(2.3, 4.56, 4.56); portico.add(signD); markDestructible(signD, 1);
  // Solid upper pavilion (ground floor stays open so the player can walk under the portico)
  registerSolid(PX + 0.1, AY + 5.82, PZ, 9.2, 3.65, 12.0);
}
// Semi-circular front lawn & flagpole west of the portico
{
  const lawnGeo = new THREE.CylinderGeometry(5.2, 5.4, 0.14, 24, 1, false, -Math.PI / 2, Math.PI).rotateY(-Math.PI / 2).scale(0.45, 1, 1.08);
  const lawn = new THREE.Mesh(lawnGeo, matTurf);
  lawn.position.set(PX - 5.4, AY + 0.07, PZ); lawn.receiveShadow = true; campus.add(lawn);
  addBox(campus, 0.65, 0.25, 0.65, PX - 6.6, AY + 0.14, PZ, matWhiteTrim, true, true);
  addCol(campus, 0.04, 0.06, 7.6, PX - 6.6, AY + 4.0, PZ, matPole);
  // Keep grass blades off the portico slab and the ornamental lawn
  grassClear.push({ minX: PX - 5.2, maxX: PX + 5.2, minZ: PZ - 6.6, maxZ: PZ + 6.6 });
  grassClear.push({ x: PX - 5.4, z: PZ, rx: 3.4, rz: 6.4 });
  grassClear.push({ x: PX - 6.6, z: PZ, rx: 0.9, rz: 0.9 });
}

// =========================================================================
// B BLOCK (U-shape) & C BLOCK
// =========================================================================
addBuilding(-37.95, 121.9, 49.3, 11.4, 2, 'flat');
addBuilding(-57.65, 111.5, 9.9, 10.0, 2, 'flat', { north: false });
addBuilding(-18.5, 110.5, 10.4, 11.0, 2, 'flat', { north: false });
addSign(campus, ['B BLOCK', 'SCIENCE & HUMANITIES'], [44, 26], 4.8, 1.0, -37.95, gy(-37.95, 115.8) + 5.2, 115.8, Math.PI, '#1d4ed8');
addBuilding(8.3, 110.7, 40.0, 11.2, 2, 'flat');
addSign(campus, ['C BLOCK', 'ENGINEERING'], [44, 28], 4.4, 1.0, 8.3, gy(8.3, 104.9) + 5.2, 104.9, 0, '#166534');

// =========================================================================
// D BLOCK (E-shape) at the end of the west campus branch road
// =========================================================================
addBuilding(-233.75, -51.3, 69.5, 10.8, 2, 'flat');
addBuilding(-263.4, -41.5, 10.2, 8.0, 2, 'flat', { south: false });
addBuilding(-233.75, -42.1, 10.3, 8.0, 2, 'flat', { south: false });
addBuilding(-203.95, -42.55, 9.9, 7.9, 2, 'flat', { south: false });
addSign(campus, ['D BLOCK', 'APPLIED SCIENCES'], [44, 26], 4.8, 1.0, -233.75, gy(-233.75, -45.4) + 5.6, -45.4, 0, '#7c2d12');

// =========================================================================
// CANTEEN (open pavilion) & GUARD HOUSE
// =========================================================================
{
  const CX = 11.55, CZ = -36.75, CY = gy(CX, CZ);
  addContactAO(CX, CZ, 15.5, 13.5);
  addBox(campus, 10.0, 0.35, 8.3, CX, CY + 0.175, CZ, matConcrete, false, true);
  for (const [dx, dz] of [[-4.2, -3.3], [0, -3.3], [4.2, -3.3], [-4.2, 0], [4.2, 0], [-4.2, 3.3], [0, 3.3], [4.2, 3.3]]) {
    addCol(campus, 0.18, 0.2, 3.2, CX + dx, CY + 1.9, CZ + dz, matWhiteTrim, true);
  }
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.7071, 0.7071, 1, 4).rotateY(Math.PI / 4).scale(11.4, 2.3, 9.8), matClayRoof);
  roof.position.set(CX, CY + 4.35, CZ); roof.castShadow = true; campus.add(roof);
  for (const [tx, tz] of [[-2.2, -1.4], [2.2, -1.4], [-2.2, 1.4], [2.2, 1.4]]) {
    addBox(campus, 1.7, 0.82, 0.95, CX + tx, CY + 0.78, CZ + tz, matDarkWood, true, true, true);
  }
  addBox(campus, 4.8, 1.1, 0.8, CX, CY + 0.9, CZ + 3.0, matConcrete, true, true, true);
  addSign(campus, ['CANTEEN'], [56], 3.0, 0.75, CX, CY + 3.45, CZ - 4.15, Math.PI, '#b45309');
}
{
  const GX = -269.6, GZ = 8.8, GY = gy(GX, GZ);
  addContactAO(GX, GZ, 8.6, 7.4);
  addBox(campus, 5.3, 0.28, 4.2, GX, GY + 0.14, GZ, matConcrete, false, true);
  addBox(campus, 4.9, 3.2, 3.8, GX, GY + 1.88, GZ, matWall, true, true, true);
  addBox(campus, 0.12, 1.9, 1.1, GX - 2.46, GY + 1.23, GZ, matDarkWood, false, false, false);
  const gh = new THREE.Mesh(new THREE.CylinderGeometry(0.7071, 0.7071, 1, 4).rotateY(Math.PI / 4).scale(6.2, 2.1, 5.1), matClayRoof);
  gh.position.set(GX, GY + 4.5, GZ); gh.castShadow = true; campus.add(gh);
  addCol(campus, 0.05, 0.2, 0.9, GX, GY + 5.65, GZ, matOrangePlinth);
}

// =========================================================================
// CHEMISTRY LAB beside the D-block branch road
// =========================================================================
{
  const lx = CHEM_LAB.x, lz = CHEM_LAB.z, lw = CHEM_LAB.width, ld = CHEM_LAB.depth;
  addContactAO(lx + 2.5, lz, 17.6, 14.6);
  const y0 = gy(lx, lz);
  const g = new THREE.Group(); g.name = 'ChemistryLab'; campus.add(g);
  // paved compound
  addBox(g, lw + 8, 0.12, ld + 6, lx, y0 + 0.06, lz, matConcrete, false, true);
  addClearBox(lx, lz, lw + 8, ld + 6, 0.25);
  // main hall (east side of plot), porch facing the road (west)
  const bw = 13.0, bd = 10.5, bx = lx + 2.5, bz = lz;
  addBox(g, bw + 0.7, 0.35, bd + 0.7, bx, y0 + 0.2, bz, matConcrete, false, true);
  addBox(g, bw, 4.2, bd, bx, y0 + 0.35 + 2.1, bz, matPavWall, true, true, true);
  addBox(g, bw + 0.3, 0.2, bd + 0.3, bx, y0 + 4.6, bz, matWhiteTrim, false, true);
  // parapet
  for (const [sx, sz, pw, pd] of [[0, -bd / 2, bw, 0.22], [0, bd / 2, bw, 0.22], [-bw / 2, 0, 0.22, bd], [bw / 2, 0, 0.22, bd]]) {
    addBox(g, pw, 0.65, pd, bx + sx, y0 + 5.0, bz + sz, matPavWall, false, true);
  }
  // teal accent stripe
  addBox(g, bw + 0.04, 0.4, bd + 0.04, bx, y0 + 3.2, bz, new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.6 }), false, false);
  // windows west face (toward road) & south face
  for (const dz of [-3.3, -0.9, 1.5, 3.7]) addBox(g, 0.14, 1.7, 1.7, bx - bw / 2 - 0.06, y0 + 2.25, bz + dz, matGlass, false, false);
  for (const dx of [-3.6, 0, 3.6]) addBox(g, 1.9, 1.6, 0.14, bx + dx, y0 + 2.25, bz + bd / 2 + 0.06, matGlass, false, false);
  // porch canopy on west with columns
  addBox(g, 4.4, 0.2, 8.2, bx - bw / 2 - 2.0, y0 + 3.9, bz, matWhiteTrim, true, true);
  for (const dz of [-3.6, 0, 3.6]) addCol(g, 0.16, 0.18, 3.6, bx - bw / 2 - 3.9, y0 + 2.05, bz + dz, matWhiteTrim, true);
  // fume hood stacks on roof
  for (const dx of [-3.5, 3.0]) {
    addBox(g, 1.4, 1.6, 1.4, bx + dx, y0 + 5.9, bz - 2.2, matMetalRoof, true, true);
    addCol(g, 0.35, 0.35, 1.4, bx + dx, y0 + 7.4, bz - 2.2, matPole);
  }
  // sign facing the road (west)
  addSign(g, ['CHEMISTRY LAB', 'CENTRAL INSTRUMENTATION'], [42, 28], 5.2, 1.25, bx - bw / 2 - 0.5, y0 + 3.95, bz, -Math.PI / 2, '#0f766e');
  // outdoor benches & gas cylinder rack
  for (const dz of [-3.2, 1.2]) {
    addBox(g, 2.6, 0.12, 0.7, lx - 4.5, y0 + 0.55, lz + dz, matDarkWood, true, true);
    addBox(g, 0.2, 0.55, 0.6, lx - 5.6, y0 + 0.28, lz + dz, matConcrete, false, true);
    addBox(g, 0.2, 0.55, 0.6, lx - 3.4, y0 + 0.28, lz + dz, matConcrete, false, true);
  }
  for (let i = 0; i < 3; i++) addCol(g, 0.24, 0.24, 1.4, lx + 8.6, y0 + 0.7, lz - 3.2 + i * 0.9, new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55, metalness: 0.3 }), true);
  walkableZones.push({ minX: bx - bw / 2 - 4.2, maxX: bx - bw / 2 + 0.5, minZ: bz - 4.4, maxZ: bz + 4.4, getY: () => y0 + 0.12, name: 'Chemistry Lab Porch' });
}

// =========================================================================
// SPORTS GROUNDS & bamboo grove
// =========================================================================
function addGoalPost(gx, gz, ry) {
  const y = gy(gx, gz);
  for (const s of [-2.2, 2.2]) addCol(campus, 0.06, 0.06, 2.2, gx + Math.cos(ry) * s, y + 1.1, gz - Math.sin(ry) * s, matPole);
  const bar = addBox(campus, 4.5, 0.1, 0.1, gx, y + 2.2, gz, matPole, true, false);
  bar.rotation.y = ry;
}
addGoalPost(-66, -142, 0); addGoalPost(-66, -50, 0);
addGoalPost(-59, 48, 0); addGoalPost(-59, 106, 0);
{
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.5, 2.7, 28).rotateX(-Math.PI / 2), matWhiteTrim);
  ring.position.set(-59, gy(-59, 77) + 0.08, 77); campus.add(ring);
  const cyC = gy(4, 82);
  addCol(campus, 0.05, 0.05, 2.5, 4, cyC + 1.25, 77.2, matPole);
  addCol(campus, 0.05, 0.05, 2.5, 4, cyC + 1.25, 86.8, matPole);
  addBox(campus, 0.05, 0.95, 9.6, 4, cyC + 1.95, 82, matWhiteTrim, false, false);
  // court surface
  const court = new THREE.Mesh(new THREE.PlaneGeometry(12, 16), matCourt);
  court.rotation.x = -Math.PI / 2; court.position.set(4, cyC + 0.05, 82); court.receiveShadow = true; campus.add(court);
}
// bamboo grove near canteen
{
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0x4c8a3c, roughness: 0.8 });
  const leafInst = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.55, 0), new THREE.MeshStandardMaterial({ color: 0x2f6e2a, roughness: 0.85 }), 72);
  const dummy = new THREE.Object3D();
  let bi = 0;
  for (let i = 0; i < 24; i++) {
    const bx0 = 20 + rnd(i, 7) * 8, bz0 = -42 + rnd(i, 13) * 10, bh = 7 + rnd(i, 19) * 6, by0 = gy(bx0, bz0);
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, bh, 6), bambooMat);
    stalk.position.set(bx0, by0 + bh / 2, bz0); stalk.castShadow = true; campus.add(stalk);
    for (let k = 0; k < 3; k++, bi++) {
      dummy.position.set(bx0 + (rnd(i + k, 29) - 0.5) * 1.2, by0 + bh * (0.68 + k * 0.12), bz0 + (rnd(i + k, 31) - 0.5) * 1.2);
      const s = 0.8 + rnd(i, k + 40) * 0.6; dummy.scale.setScalar(s); dummy.updateMatrix(); leafInst.setMatrixAt(bi, dummy.matrix);
    }
  }
  leafInst.count = bi; leafInst.instanceMatrix.needsUpdate = true; leafInst.castShadow = true; campus.add(leafInst);
}

// =========================================================================
// Street lamps along compound road
// =========================================================================
{
  // Cek lamp positions: north of the main road (clear of the new footpath)
  // and along the south branch / D-block road.
  const lampPos = [[-215, -5.4, 0, 1], [-175, -5.4, 0, 1], [-130, -5.4, 0, 1], [-85, -5.4, 0, 1], [-42, -5.4, 0, 1],
    [-31.5, 25, 1, 0], [-31.5, 55, 1, 0], [-31.5, 85, 1, 0],
    [-240, -20, 1, 0], [-233, -40, 1, 0], [-216, -25, 1, 0]];
  const lampMat = new THREE.MeshStandardMaterial({ color: 0x2f3438, roughness: 0.6, metalness: 0.5 });
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff2cc, emissive: 0xffd28a, emissiveIntensity: 0.4, roughness: 0.3 });
  for (const [lx, lz, ax, az] of lampPos) {
    const y = gy(lx, lz);
    addCol(campus, 0.07, 0.11, 5.6, lx, y + 2.8, lz, lampMat);
    addBox(campus, ax ? 1.0 : 0.1, 0.08, az ? 1.0 : 0.1, lx + ax * 0.45, y + 5.5, lz + az * 0.45, lampMat, false, false);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), bulbMat);
    bulb.position.set(lx + ax * 0.9, y + 5.42, lz + az * 0.9); campus.add(bulb);
    const pl = new THREE.PointLight(0xffdfb0, 0, 20, 1.8);
    pl.position.set(lx + ax * 0.9, y + 5.1, lz + az * 0.9); scene.add(pl); streetLampLights.push(pl);
  }
}

// =========================================================================
// Water meshes used by vivarium (positioned when vivarium relocates)
// =========================================================================
{
  const ring = (mesh, x, z, rx, rz) => {
    mesh.geometry = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
    // Style the stub now: on a bad HMR order (world rebuilt after vivarium
    // grabbed the stub) the fresh stub stays in the campus as a plain pond
    // basin instead of rendering as a giant white disc.
    mesh.material = matWater;
    mesh.position.set(x, gy(x, z) + 0.08, z);
    mesh.scale.set(rx, 1, rz);
    mesh.receiveShadow = true;
    campus.add(mesh);
  };
  ring(swampWater, 52, 24, 23.8, 14.45); // vivarium pond basin (reparented by vivarium)
}
// Built-in materials used in the campus (pond, signboards, accent stripes) get the cek-rate haze.
injectDistanceFog(campus);

// Tear down this module's instance (scene graph, lamp lights, shared AO material, tracked listeners).
function _disposeCampusWorld() {
  try { _hmrOffAll(); } catch (err) {}
  try { scene.remove(campus); } catch (err) {}
  for (const pl of streetLampLights.splice(0)) { try { scene.remove(pl); } catch (err) {} }
  try { disposeObject3D(campus); } catch (err) {}
  // pondWater / swampWater live inside campus/vivarium — disposing campus covers them.
  // Shared empty stub meshes are exported by this module and re-created on re-evaluation.
  solidBoxes.length = 0; walkableZones.length = 0; destructibles.length = 0;
  treeKeepouts.length = 0; grassClear.length = 0;
  try { campusContactAoMat.dispose(); } catch (err) {}
}

registerHmrModule('World', { campus, solidBoxes, walkableZones, destructibles, streetLampLights, AX, AZ, dispose: _disposeCampusWorld, sharedUniforms: null });
