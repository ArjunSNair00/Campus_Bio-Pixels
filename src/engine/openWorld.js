// Open-world terrain, water, roads, landmarks, outer houses and vegetation
// (cek_open-world geography ported to Three r128). The campus itself lives in world.js.
import { scene, camera } from './renderer.js';
import {
  BOUNDS, CAMPUS_Y, CHEM_LAB, HOUSES, LANDMARKS, RD, Z,
  fbm2, getTerrainHeight, inBuilding, inChemLab, inZone, isBlocked, rnd, segd,
} from '../world/layout.js';
import { TEX, MATS, makeSignTex, plasterMat, TEX_REAL } from './openWorldTextures.js';
import { createWorldWaterMaterial, worldWaterUniforms } from './worldWater.js';
import { updateWorldTrees } from './worldTrees.js';
import { cekUniforms, cekMat, CEK_NOISE, CEK_PLAN, CEK_COMMON, CEK_GROUND, CEK_SHADOW, cekShadowUniforms, cekHeadlightUniforms } from './cekShader.js';
import { injectDistanceFog } from './distanceFog.js';
import { recycleHmrModule, registerHmrModule, disposeObject3D } from './hmrState.js';

recycleHmrModule('OpenWorld');

export { worldWaterUniforms };

export const openWorld = new THREE.Group();
openWorld.name = 'OpenWorld';
scene.add(openWorld);

function mix(a, b, t) { return a + (b - a) * t; }
function sstep(e0, e1, x) { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }

// ---------------- shared geometry helpers ----------------
const _e = new THREE.Euler();
const _q = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _sv = new THREE.Vector3();
function m4(x, y, z, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  _e.set(rx, ry, rz, 'YXZ');
  _q.setFromEuler(_e);
  _p.set(x, y, z);
  _sv.set(sx, sy, sz);
  return new THREE.Matrix4().compose(_p, _q, _sv);
}

// Merge static geometry per material into a handful of draw calls.
class GeoBatch {
  constructor() { this.groups = new Map(); }
  add(mat, geo, m, cast = true) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (m) g.applyMatrix4(m);
    const pos = g.attributes.position.array;
    const nor = g.attributes.normal ? g.attributes.normal.array : null;
    const uv = g.attributes.uv ? g.attributes.uv.array : null;
    let grp = this.groups.get(mat);
    if (!grp) { grp = { p: [], n: [], u: [], cast }; this.groups.set(mat, grp); }
    for (let i = 0; i < pos.length; i++) grp.p.push(pos[i]);
    if (nor) for (let i = 0; i < nor.length; i++) grp.n.push(nor[i]);
    else for (let i = 0; i < pos.length; i++) grp.n.push(0);
    if (uv) for (let i = 0; i < uv.length; i++) grp.u.push(uv[i]);
    else for (let i = 0; i < pos.length / 3 * 2; i++) grp.u.push(0);
  }
  flush(parent, name) {
    for (const [mat, grp] of this.groups) {
      if (!grp.p.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(grp.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(grp.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(grp.u, 2));
      const mesh = new THREE.Mesh(g, mat);
      mesh.castShadow = grp.cast;
      mesh.receiveShadow = true;
      if (name) mesh.name = name;
      parent.add(mesh);
    }
    this.groups.clear();
  }
}

// Box with UVs scaled in metres so plaster/concrete/tile textures tile evenly on every face.
function boxGeo(w, h, d, tile = 3.2) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    const [su, sv] = dims[f];
    for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      uv.setXY(k, uv.getX(k) * su / tile, uv.getY(k) * sv / tile);
    }
  }
  return g;
}

function scaleUV(geo, su, sv) {
  const uv = geo.attributes.uv;
  if (!uv) return geo;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  return geo;
}

// Kerala-style hipped roof (ported from cek hip()), with face normals and tile-friendly UVs.
function hipGeo(w, d, h, uvScale = 0.32) {
  const a = w / 2, b = d / 2, L = d > w;
  const r = L ? [0, h, d / 2 - a] : [w / 2 - b, h, 0];
  const q = [-r[0], h, -r[2]];
  const c = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b]];
  const [c0, c1, c2, c3] = c;
  const tris = L
    ? [c1, c0, q, c2, c1, q, c2, q, r, c3, c2, r, c0, c3, r, c0, r, q]
    : [c1, c0, q, c1, q, r, c2, c1, r, c3, c2, r, c3, r, q, c0, c3, q];
  const P = [], N = [], U = [];
  for (let t = 0; t < tris.length; t += 3) {
    const p0 = tris[t], p1 = tris[t + 1], p2 = tris[t + 2];
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz);
    if (nl < 1e-6) continue;
    nx /= nl; ny /= nl; nz /= nl;
    let flip = false;
    if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; flip = true; }
    for (const p of [p0, p1, p2]) {
      P.push(p[0], p[1], p[2]); N.push(nx, ny, nz);
      if (Math.abs(nx) > Math.abs(nz)) U.push(p[2] * uvScale, (p[1] * 1.8 + Math.abs(p[0])) * uvScale);
      else U.push(p[0] * uvScale, (p[1] * 1.8 + Math.abs(p[2])) * uvScale);
    }
    if (flip) { /* winding stays consistent with upward face for DoubleSide roofs */ }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  return g;
}

// ---------------- ground colour palette ----------------
export function groundColor(x, z, h) {
  const v = fbm2(x * 0.045, z * 0.045), d = fbm2(x * 0.7, z * 0.7);
  const olive = [0.22, 0.34, 0.15], ochre = [0.42, 0.40, 0.22], soil = [0.42, 0.28, 0.19], sand = [0.62, 0.52, 0.36];
  let r = mix(olive[0], ochre[0], sstep(0.25, 0.82, v)) * (0.78 + 0.44 * d);
  let g = mix(olive[1], ochre[1], sstep(0.25, 0.82, v)) * (0.78 + 0.44 * d);
  let b = mix(olive[2], ochre[2], sstep(0.25, 0.82, v)) * (0.78 + 0.44 * d);
  const soilMix = sstep(0.58, 0.74, fbm2(x * 0.022 + 9, z * 0.022 + 9));
  r = mix(r, soil[0], soilMix); g = mix(g, soil[1], soilMix); b = mix(b, soil[2], soilMix);
  if (h > 1.15 && h < 1.8) {
    const gx = Math.abs((x / 24) - Math.floor(x / 24) - 0.5), gz = Math.abs((z / 24) - Math.floor(z / 24) - 0.5);
    if (Math.max(gx, gz) > 0.47) { r = mix(0.26, r, 0.5); g = mix(0.34, g, 0.5); b = mix(0.16, b, 0.5); }
  }
  const sandMix = sstep(0.3, 1.15, h);
  r = mix(sand[0], r, sandMix); g = mix(sand[1], g, sandMix); b = mix(sand[2], b, sandMix);
  if (inZone(x, z, 'ground')) {
    const t = sstep(0.50, 0.68, fbm2(x * 0.035, z * 0.035) + 0.2 * Math.exp(-Math.hypot(x + 55, z + 105) * 0.04));
    r = mix(0.30, soil[0], t); g = mix(0.40, soil[1], t); b = mix(0.20, soil[2], t);
  }
  if (inZone(x, z, 'marsh')) { r = 0.15; g = 0.29; b = 0.10; }
  if (inZone(x, z, 'small') || inZone(x, z, 'yard')) { r = mix(sand[0], soil[0], 0.35); g = mix(sand[1], soil[1], 0.35); b = mix(sand[2], soil[2], 0.35); }
  if (inZone(x, z, 'court')) { r = 0.12; g = 0.34; b = 0.26; }
  if (inZone(x, z, 'fore')) {
    const gx = Math.floor(x / 1.1), gz = Math.floor(z / 1.1);
    if (((gx + gz) & 1) === 0) { r = 0.56; g = 0.34; b = 0.24; } else { r = 0.36; g = 0.34; b = 0.32; }
  }
  // outer roads asphalt strip on the ground texture
  for (const rd of RD) {
    const sd = segd(x, z, rd);
    if (sd < 6.2) {
      const t = 1 - sstep(5.0, 6.2, sd);
      r = mix(r, 0.25 + 0.06 * d, t); g = mix(g, 0.26 + 0.06 * d, t); b = mix(b, 0.28 + 0.06 * d, t);
    }
  }
  // beach sand, seabed & backwater bed
  if (h < 1.15) { r = 0.62; g = 0.54; b = 0.38; }
  if (h < 0.1) { r = 0.14; g = 0.22; b = 0.20; }
  // campus clearing tint
  if (x > -277 && x < 38 && z > -72 && z < 138 && !isBlocked(x, z)) {
    r = mix(r, 0.28, 0.25); g = mix(g, 0.36, 0.25); b = mix(b, 0.19, 0.25);
  }
  return [r, g, b];
}

// ---------------- terrain ----------------
// Ported cek terrain shader: linear ground() palette lit with sky-LUT ambient
// + extinction sun colour, height-falloff sky fog and cek filmic finish.
const TSIZE = 200, TSEG = 40;
const CHUNKS = 8; // 8 x 8 x 200m = 1600m
const terrainMat = new THREE.ShaderMaterial({
  uniforms: Object.assign({}, cekUniforms, cekShadowUniforms, cekHeadlightUniforms, {
    uTexGround: { value: TEX_REAL.groundDiff },
    uNrmGround: { value: TEX_REAL.groundNor },
    uTexSand: { value: TEX_REAL.sandDiff },
    uNrmSand: { value: TEX_REAL.sandNor },
    uTexSoil: { value: TEX_REAL.soilDiff },
    uNrmSoil: { value: TEX_REAL.soilNor },
  }),
  vertexShader: `
    varying vec3 vWorldPos;
    varying vec3 vNormalW;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      vNormalW = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }`,
  fragmentShader: `
    varying vec3 vWorldPos;
    varying vec3 vNormalW;
    ${CEK_NOISE}
    ${CEK_PLAN}
    ${CEK_COMMON}
    ${CEK_SHADOW}
    ${CEK_GROUND}
    void main() {
      vec3 wp = vWorldPos;
      vec3 n = normalize(vNormalW);
      vec3 nb = cekGroundNormal(wp.xz, wp.y, n);
      vec3 alb = cekGround(wp.xz, wp.y, n);
      vec3 c = cekLight(alb, nb, cekShadowFactor(wp, n)) + cekHeadlight(alb, wp, nb);
      gl_FragColor = vec4(cekFinish(cekFog(c, wp)), 1.0);
    }`,
  side: THREE.DoubleSide,
  toneMapped: false,
});
terrainMat.name = 'OpenWorldTerrain';
for (let cx = 0; cx < CHUNKS; cx++) {
  for (let cz = 0; cz < CHUNKS; cz++) {
    const ox = -BOUNDS.maxX + TSIZE * cx + TSIZE / 2;
    const oz = -BOUNDS.maxZ + TSIZE * cz + TSIZE / 2;
    const geo = new THREE.PlaneGeometry(TSIZE, TSIZE, TSEG, TSEG);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const wx = ox + pos.getX(i), wz = oz + pos.getZ(i);
      pos.setY(i, getTerrainHeight(wx, wz));
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, terrainMat);
    mesh.position.set(ox, 0, oz);
    mesh.receiveShadow = true; // custom shader samples the shadow map directly
    mesh.name = 'TerrainChunk';
    openWorld.add(mesh);
  }
}

// ---------------- water ----------------
// cek-style water: animated waves, fresnel sky reflection, depth absorption,
// shore foam and sun glitter (shader uniform state synced in vivarium.js).
const water = new THREE.Mesh(
  new THREE.PlaneGeometry(3400, 3400).rotateX(-Math.PI / 2),
  createWorldWaterMaterial(),
);
water.position.set(0, 0.02, 0);
water.name = 'OpenWorldWater';
water.renderOrder = 2;
openWorld.add(water);

// ---------------- outer tarmac roads (RD) ----------------
const lineMat = new THREE.MeshBasicMaterial({ color: 0xd8d5cc, transparent: true, opacity: 0.62 });
const edgeMat = new THREE.MeshBasicMaterial({ color: 0xd6d2c6, transparent: true, opacity: 0.42 });
function roadRibbon(seg, width, yOff, offset, mat) {
  const [x1, z1, x2, z2] = seg;
  const len = Math.hypot(x2 - x1, z2 - z1);
  const dx = (x2 - x1) / len, dz = (z2 - z1) / len;
  const nx = -dz, nz = dx;
  const steps = Math.max(2, Math.ceil(len / 10));
  const P = [], U = [], I = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, x = x1 + (x2 - x1) * t + nx * offset, z = z1 + (z2 - z1) * t + nz * offset;
    for (const side of [-1, 1]) {
      const px = x + nx * side * width / 2, pz = z + nz * side * width / 2;
      P.push(px, getTerrainHeight(px, pz) + yOff, pz);
      U.push(side * 0.5 + 0.5, t * len / 10);
    }
    if (i < steps) { const a = i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  geo.setIndex(I); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  openWorld.add(m);
  return m;
}
function buildRoad(seg) {
  roadRibbon(seg, 10, 0.10, 0, MATS.asphalt);
  // continuous white edge lines
  for (const off of [-4.45, 4.45]) roadRibbon(seg, 0.14, 0.125, off, edgeMat);
  // dashed centre line
  const [x1, z1, x2, z2] = seg;
  const len = Math.hypot(x2 - x1, z2 - z1);
  const dx = (x2 - x1) / len, dz = (z2 - z1) / len;
  const nx = -dz, nz = dx;
  const LP = [];
  for (let s = 0; s < len; s += 12) {
    const ax = x1 + dx * s, az = z1 + dz * s;
    const bx = x1 + dx * Math.min(len, s + 5), bz = z1 + dz * Math.min(len, s + 5);
    const ya = getTerrainHeight(ax, az) + 0.13, yb = getTerrainHeight(bx, bz) + 0.13;
    LP.push(ax - nx * 0.09, ya, az - nz * 0.09, ax + nx * 0.09, ya, az + nz * 0.09,
      bx - nx * 0.09, yb, bz - nz * 0.09, bx + nx * 0.09, yb, bz + nz * 0.09);
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(LP, 3));
  openWorld.add(new THREE.Mesh(lg, lineMat));
}
for (const rd of RD) buildRoad(rd);

// set tile roofs double-sided (visible eaves undersides)
for (const m of [MATS.tile, MATS.tileRust, MATS.tileDark]) { m.side = THREE.DoubleSide; m.needsUpdate = true; }

// ============================================================
// OUTER HOUSES (Kerala residential plots with textured plaster,
// tiled hip roofs, windows, doors, verandas and compound walls)
// ============================================================
const housesGroup = new THREE.Group();
housesGroup.name = 'OuterHouses';
openWorld.add(housesGroup);
{
  const hb = new GeoBatch();
  const compoundMat = plasterMat(0xd6ccb6);
  const windowGeo = new THREE.PlaneGeometry(1.0, 1.25);
  const doorGeo = new THREE.PlaneGeometry(1.08, 2.18);
  const tankMat = MATS.darkMetal;

  function addWallRun(x1, z1, x2, z2, thick, height, mat, embed = 0.45) {
    const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
    if (len < 0.2) return;
    const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;
    const gy = getTerrainHeight(mx, mz);
    const ang = Math.atan2(dx, dz);
    hb.add(mat, boxGeo(thick, height + embed, len, 2.2), m4(mx, gy + height / 2 - embed / 2, mz, ang));
  }
  function addPillar(x, z, h, w = 0.36, mat = MATS.concrete) {
    const gy = getTerrainHeight(x, z);
    hb.add(mat, boxGeo(w, h + 0.5, w, 2.2), m4(x, gy + h / 2 - 0.15, z));
    hb.add(mat, boxGeo(w + 0.16, 0.14, w + 0.16, 2.2), m4(x, gy + h + 0.42, z));
  }

  for (let i = 0; i < HOUSES.length; i++) {
    const [hx, hz, hw, hd] = HOUSES[i];
    const hy = getTerrainHeight(hx, hz);
    if (hy < 2.2) continue;
    const hh = i % 4 ? 3.4 : 6.6;
    const baseY = hy + 0.28;
    const wallMat = MATS.wall[(i * 3 + (i >> 2)) % MATS.wall.length];

    // plinth / foundation
    hb.add(MATS.concreteDark, boxGeo(hw + 1.1, 1.0, hd + 1.1, 2.6), m4(hx, hy - 0.22, hz));

    // walls
    hb.add(wallMat, boxGeo(hw, hh, hd, 3.0), m4(hx, baseY + hh / 2, hz));

    // horizontal trim bands
    if (hh > 5) {
      // two-storey floor band + upper cornice
      hb.add(MATS.trim, boxGeo(hw + 0.2, 0.2, hd + 0.2, 2.4), m4(hx, baseY + hh / 2, hz));
      hb.add(MATS.trim, boxGeo(hw + 0.22, 0.22, hd + 0.22, 2.4), m4(hx, baseY + hh - 0.06, hz));
    } else if (i % 3 === 0) {
      hb.add(MATS.trim, boxGeo(hw + 0.18, 0.18, hd + 0.18, 2.4), m4(hx, baseY + hh - 0.06, hz));
    }

    // windows: front/back and both sides, one row per floor
    const floors = hh > 5 ? 2 : 1;
    const winW = 0.95, winH = 1.18;
    for (let f = 0; f < floors; f++) {
      const wy = baseY + (floors === 2 ? (f === 0 ? 1.65 : 4.65) : 1.65);
      const rowScale = f === 1 ? 0.9 : 1.0;
      const nRow = Math.max(1, Math.floor((hw - 1.2) / 2.7));
      for (let k = 0; k < nRow; k++) {
        const x = hx - hw / 2 + ((k + 1) / (nRow + 1)) * hw;
        const skipFront = f === 0 && Math.abs(x - hx) < 0.85;
        if (!skipFront) hb.add(MATS.window, windowGeo, m4(x, wy, hz + hd / 2 + 0.035, 0, 0, 0, winW * rowScale, winH * rowScale, 1), false);
        hb.add(MATS.window, windowGeo, m4(x, wy, hz - hd / 2 - 0.035, Math.PI, 0, 0, winW * rowScale, winH * rowScale, 1), false);
      }
      const nSide = Math.max(1, Math.floor((hd - 1.2) / 2.7));
      for (let k = 0; k < nSide; k++) {
        const z = hz - hd / 2 + ((k + 1) / (nSide + 1)) * hd;
        hb.add(MATS.window, windowGeo, m4(hx + hw / 2 + 0.035, wy, z, Math.PI / 2, 0, 0, winW * rowScale, winH * rowScale, 1), false);
        hb.add(MATS.window, windowGeo, m4(hx - hw / 2 - 0.035, wy, z, -Math.PI / 2, 0, 0, winW * rowScale, winH * rowScale, 1), false);
      }
    }

    // front door + doorstep
    const doorX = hx + (i % 2 ? 0 : 0);
    hb.add(MATS.door, doorGeo, m4(doorX, baseY + 1.09, hz + hd / 2 + 0.045), false);
    hb.add(MATS.trim, boxGeo(1.36, 2.36, 0.1, 2.0), m4(doorX, baseY + 1.18, hz + hd / 2 + 0.01));
    const stepY = getTerrainHeight(hx, hz + hd / 2 + 0.75);
    hb.add(MATS.concrete, boxGeo(1.9, 0.42, 1.15, 2.2), m4(hx, stepY - 0.05, hz + hd / 2 + 0.72));

    // little frontal veranda on some houses
    if (i % 4 === 1) {
      const vw = Math.min(3.8, hw * 0.46);
      hb.add(MATS.concrete, boxGeo(vw, 0.16, 1.5, 2.2), m4(hx, baseY - 0.02, hz + hd / 2 + 0.8));
      for (const dx of [-vw / 2 + 0.18, vw / 2 - 0.18]) {
        hb.add(MATS.darkWood, boxGeo(0.16, 2.45, 0.16, 1.5), m4(hx + dx, baseY + 1.22, hz + hd / 2 + 1.42));
      }
      hb.add(MATS.tile, boxGeo(vw + 0.5, 0.09, 1.9, 1.4), m4(hx, baseY + 2.58, hz + hd / 2 + 0.82, 0, -0.2));
    }

    // roof: 2/3 tiled hip roof, 1/3 flat concrete terrace (like cek)
    if (i % 3) {
      const rw = hw + 1.5, rd = hd + 1.5, rh = 2.1 + (hw + hd) * 0.014;
      const rMat = i % 5 === 0 ? MATS.tileDark : (i % 7 === 0 ? MATS.tileRust : MATS.tile);
      hb.add(MATS.trim, boxGeo(rw - 0.25, 0.14, rd - 0.25, 2.4), m4(hx, baseY + hh + 0.02, hz));
      hb.add(rMat, hipGeo(rw, rd, rh, 0.3), m4(hx, baseY + hh + 0.05, hz));
    } else {
      const rw = hw + 0.7, rd = hd + 0.7;
      hb.add(MATS.concrete, boxGeo(rw, 0.32, rd, 2.4), m4(hx, baseY + hh + 0.14, hz));
      // parapet walls
      const ph = 0.55, py = baseY + hh + 0.30 + ph / 2;
      hb.add(MATS.trim, boxGeo(rw, ph, 0.16, 2.4), m4(hx, py, hz + rd / 2 - 0.08));
      hb.add(MATS.trim, boxGeo(rw, ph, 0.16, 2.4), m4(hx, py, hz - rd / 2 + 0.08));
      hb.add(MATS.trim, boxGeo(0.16, ph, rd, 2.4), m4(hx + rw / 2 - 0.08, py, hz));
      hb.add(MATS.trim, boxGeo(0.16, ph, rd, 2.4), m4(hx - rw / 2 + 0.08, py, hz));
      // rooftop water tank on some
      if (i % 2 === 0) {
        const tx = hx + (i % 4 === 0 ? 1 : -1) * (hw * 0.26), tz = hz - hd * 0.2;
        const tg = scaleUV(new THREE.CylinderGeometry(0.62, 0.62, 1.15, 14), 2, 1);
        hb.add(tankMat, tg, m4(tx, baseY + hh + 1.0, tz));
        const stand = boxGeo(0.9, 0.35, 0.9, 2.0);
        hb.add(MATS.concreteDark, stand, m4(tx, baseY + hh + 0.32, tz));
      }
    }

    // compound wall around the plot with a front gate opening
    if (i % 5 < 4) {
      const m = 2.7;
      const xL = hx - hw / 2 - m, xR = hx + hw / 2 + m;
      const zF = hz + hd / 2 + m, zB = hz - hd / 2 - m;
      const gh = 1.05, gap = 1.55;
      addWallRun(xL, zF, hx - gap, zF, 0.2, gh, compoundMat);
      addWallRun(hx + gap, zF, xR, zF, 0.2, gh, compoundMat);
      addWallRun(xL, zB, xR, zB, 0.2, gh, compoundMat);
      addWallRun(xL, zB, xL, zF, 0.2, gh, compoundMat);
      addWallRun(xR, zB, xR, zF, 0.2, gh, compoundMat);
      // gate posts & corner pillars
      addPillar(hx - gap, zF, 1.5, 0.42);
      addPillar(hx + gap, zF, 1.5, 0.42);
      if (i % 3 === 0) { addPillar(xL, zF, 1.15, 0.34); addPillar(xR, zF, 1.15, 0.34); }
    }
  }
  hb.flush(housesGroup, 'HouseBatch');

  // a few scattered roadside shops / tea stalls along the main road
  const shopSpots = [[-282, 130, 4.4, 3.6], [-282, 172, 4.0, 3.4], [-266, 104, 4.2, 3.6], [-250, 390, 4.6, 3.6], [-250, 432, 4.2, 3.4], [-296, -420, 4.4, 3.6], [-296, -382, 4.2, 3.4], [96, -438, 4.6, 3.6], [-146, -438, 4.4, 3.6]];
  const sb = new GeoBatch();
  shopSpots.forEach(([sx, sz, sw, sd], k) => {
    const sy = getTerrainHeight(sx, sz);
    if (sy < 0.5) return;
    sb.add(MATS.concreteDark, boxGeo(sw + 0.6, 0.7, sd + 0.6, 2.4), m4(sx, sy - 0.05, sz));
    sb.add(MATS.wall[(k + 2) % MATS.wall.length], boxGeo(sw, 2.9, sd, 2.8), m4(sx, sy + 0.3 + 1.45, sz));
    sb.add(MATS.window, new THREE.PlaneGeometry(1.0, 1.25), m4(sx, sy + 1.65, sz + sd / 2 + 0.035, 0, 0, 0, sw * 0.62, 1.0, 1), false);
    sb.add(MATS.metalRoof, boxGeo(sw + 1.3, 0.12, sd + 1.3, 2.2), m4(sx, sy + 3.32, sz, 0, 0.1));
    sb.add(MATS.trim, boxGeo(sw + 1.0, 0.12, sd + 1.0, 2.2), m4(sx, sy + 3.16, sz));
    // counter / awning
    sb.add(MATS.darkWood, boxGeo(sw * 0.7, 0.9, 0.6, 1.5), m4(sx, sy + 0.75, sz + sd / 2 + 0.3));
    sb.add(MATS.tileRust, boxGeo(sw + 1.1, 0.08, 1.7, 1.4), m4(sx, sy + 2.72, sz + sd / 2 + 0.85, 0, -0.22));
    for (const dx of [-sw / 2, sw / 2]) sb.add(MATS.darkWood, boxGeo(0.1, 2.5, 0.1, 1.5), m4(sx + dx, sy + 1.55, sz + sd / 2 + 1.6));
  });
  sb.flush(housesGroup, 'ShopBatch');

}

// ============================================================
// LANDMARKS
// ============================================================
const landmarksGroup = new THREE.Group();
landmarksGroup.name = 'OuterLandmarks';
openWorld.add(landmarksGroup);
const compoundMatB = plasterMat(0xd8cfba);
{
  const lb = new GeoBatch();
  const cyl = (r0, r1, h, n = 16) => new THREE.CylinderGeometry(r1, r0, h, n);

  // ---- Lighthouse: red/white banded tower with gallery, lantern room and cottage ----
  {
    const L = LANDMARKS.lighthouse, ly = getTerrainHeight(L.x, L.z);
    lb.add(MATS.concreteDark, scaleUV(cyl(7.2, 6.0, 2.6, 20), 6, 1), m4(L.x, ly + 0.6, L.z));
    const baseTop = ly + 1.9;
    const H = 37, bands = 6, bh = H / bands;
    for (let i = 0; i < bands; i++) {
      const r0 = 3.8 - i * 0.28, r1 = 3.8 - (i + 1) * 0.28;
      const m = i % 2 ? MATS.whitePaint : MATS.redPaint;
      lb.add(m, scaleUV(cyl(r0, r1, bh, 28), 5, 2), m4(L.x, baseTop + bh / 2 + i * bh, L.z));
      // small tower windows every other band
      if (i > 0 && i < 4) {
        const wy = baseTop + bh * (i + 0.5), wyOff = Math.PI / 3;
        for (const a of [Math.PI / 2, Math.PI / 2 + wyOff, Math.PI / 2 - wyOff * 2]) {
          const rr = (r0 + r1) / 2 + 0.05;
          lb.add(MATS.window, new THREE.PlaneGeometry(0.7, 1.15), m4(L.x + Math.cos(a) * rr, wy, L.z + Math.sin(a) * rr, -a + Math.PI / 2, 0, 0, 1, 1, 1), false);
        }
      }
    }
    const topY = baseTop + H;
    // gallery deck + railing
    lb.add(MATS.concreteDark, cyl(4.55, 4.3, 0.5, 26), m4(L.x, topY + 0.1, L.z));
    lb.add(MATS.darkMetal, new THREE.TorusGeometry(4.25, 0.09, 6, 32).rotateX(Math.PI / 2), m4(L.x, topY + 1.35, L.z));
    for (let k = 0; k < 20; k++) {
      const a = k / 20 * Math.PI * 2;
      lb.add(MATS.darkMetal, boxGeo(0.09, 1.25, 0.09, 1.2), m4(L.x + Math.cos(a) * 4.25, topY + 0.72, L.z + Math.sin(a) * 4.25));
    }
    // lantern room: dark frame, glowing lamp, domed cap
    lb.add(MATS.darkMetal, scaleUV(cyl(2.25, 2.25, 0.55, 20), 4, 1), m4(L.x, topY + 0.55, L.z));
    lb.add(MATS.darkMetal, scaleUV(cyl(1.75, 1.75, 3.1, 16), 4, 2), m4(L.x, topY + 2.35, L.z));
    lb.add(MATS.lampGlow, new THREE.SphereGeometry(1.45, 16, 12), m4(L.x, topY + 2.35, L.z));
    lb.add(MATS.tile, scaleUV(new THREE.ConeGeometry(2.7, 2.6, 18), 5, 2), m4(L.x, topY + 5.2, L.z));
    lb.add(MATS.gold, new THREE.SphereGeometry(0.4, 12, 8), m4(L.x, topY + 6.7, L.z));
    lb.add(MATS.darkMetal, cyl(0.07, 0.07, 2.2, 6), m4(L.x, topY + 7.6, L.z));
    // base door
    lb.add(MATS.door, new THREE.PlaneGeometry(1.25, 2.4), m4(L.x, baseTop + 1.25, L.z + 3.78), false);
    lb.add(MATS.trim, boxGeo(1.7, 0.25, 0.5, 2), m4(L.x, baseTop + 2.55, L.z + 3.72));
    // keeper's cottage beside tower
    const cx = L.x + 11, cz = L.z - 5, cy = getTerrainHeight(cx, cz);
    lb.add(MATS.concreteDark, boxGeo(8.2, 0.8, 6.2, 2.4), m4(cx, cy - 0.12, cz));
    lb.add(MATS.wall[0], boxGeo(7.2, 3.1, 5.2, 3.0), m4(cx, cy + 0.28 + 1.55, cz));
    lb.add(MATS.tile, hipGeo(8.6, 6.6, 2.0, 0.3), m4(cx, cy + 3.4, cz));
    for (const dx of [-2.0, 2.0]) lb.add(MATS.window, new THREE.PlaneGeometry(0.95, 1.18), m4(cx + dx, cy + 2.0, cz + 2.63), false);
    lb.add(MATS.door, new THREE.PlaneGeometry(1.0, 2.05), m4(cx, cy + 1.3, cz + 2.63), false);
  }

  // ---- Temple: plinth, shrine, pillared mandapam, tiled hip roof, gold finial ----
  {
    const t = LANDMARKS.temple, ty = getTerrainHeight(t.x, t.z);
    lb.add(MATS.paver, boxGeo(27, 0.18, 23, 2.6), m4(t.x, ty + 0.05, t.z));
    lb.add(MATS.concrete, boxGeo(15, 1.0, 13, 2.6), m4(t.x, ty + 0.55, t.z));
    const py = ty + 1.05;
    // steps front (+z)
    for (let s = 0; s < 3; s++) lb.add(MATS.concrete, boxGeo(6.0 - s * 0.5, 0.35, 0.9, 2.4), m4(t.x, py - 0.2 - s * 0.32, t.z + 6.8 + s * 0.75));
    // main shrine (sanctum) at back, mandapam in front
    lb.add(MATS.wall[0], boxGeo(9, 4.1, 8.2, 3.0), m4(t.x, py + 2.05, t.z - 2.2));
    lb.add(MATS.wall[0], boxGeo(9, 3.3, 4.2, 3.0), m4(t.x, py + 1.65, t.z + 3.9));
    // mandapam pillars
    for (const px of [-4.2, -1.5, 1.5, 4.2]) for (const pz of [2.2, 5.6]) {
      if (Math.abs(px) < 1) continue;
      lb.add(MATS.trim, scaleUV(cyl(0.24, 0.3, 3.35, 10), 2, 2), m4(t.x + px, py + 1.67, t.z + pz));
      lb.add(MATS.gold, boxGeo(0.66, 0.16, 0.66, 1), m4(t.x + px, py + 3.42, t.z + pz));
    }
    // sanctuary doorway & small shrine door
    lb.add(MATS.door, new THREE.PlaneGeometry(1.6, 2.7), m4(t.x, py + 1.35, t.z + 6.01), false);
    // main tiled hip roof over sanctum (taller) and lower roof over mandapam
    lb.add(MATS.trim, boxGeo(10.4, 0.22, 9.6, 2.4), m4(t.x, py + 4.12, t.z - 2.2));
    lb.add(MATS.tile, hipGeo(12.0, 11.0, 3.4, 0.3), m4(t.x, py + 4.25, t.z - 2.2));
    lb.add(MATS.trim, boxGeo(10.0, 0.2, 5.4, 2.4), m4(t.x, py + 3.32, t.z + 3.9));
    lb.add(MATS.tile, hipGeo(11.4, 6.6, 2.2, 0.3), m4(t.x, py + 3.45, t.z + 3.9));
    // gold kalasam finial
    lb.add(MATS.gold, cyl(0.34, 0.22, 1.3, 12), m4(t.x, py + 8.25, t.z - 2.2));
    for (let k = 0; k < 3; k++) lb.add(MATS.gold, new THREE.SphereGeometry(0.34 - k * 0.06, 12, 8), m4(t.x, py + 8.95 + k * 0.42, t.z - 2.2));
    lb.add(MATS.gold, new THREE.ConeGeometry(0.14, 1.1, 8), m4(t.x, py + 10.7, t.z - 2.2));
    // golden flag staff (dwajasthambham)
    lb.add(MATS.concrete, boxGeo(1.3, 0.7, 1.3, 2), m4(t.x, ty + 0.55, t.z + 9.0));
    lb.add(MATS.gold, cyl(0.09, 0.13, 8.5, 10), m4(t.x, ty + 5.1, t.z + 9.0));
    lb.add(MATS.tileRust, boxGeo(0.9, 0.35, 0.06, 1), m4(t.x + 0.5, ty + 8.1, t.z + 9.0));
    // two small deepa-stambham lamp pillars
    for (const dx of [-8, 8]) {
      lb.add(MATS.trim, boxGeo(0.9, 2.2, 0.9, 2), m4(t.x + dx, ty + 1.2, t.z + 8.6));
      lb.add(MATS.gold, new THREE.ConeGeometry(0.55, 0.8, 8), m4(t.x + dx, ty + 2.75, t.z + 8.6));
    }
    // low boundary wall with gate gap
    const bw = 15.5, bd = 13.5, wh = 1.0;
    lb.add(compoundMatB, boxGeo(13, wh, 0.24, 2.2), m4(t.x - 8.5, ty + wh / 2 - 0.15, t.z + bd));
    lb.add(compoundMatB, boxGeo(13, wh, 0.24, 2.2), m4(t.x + 8.5, ty + wh / 2 - 0.15, t.z + bd));
    lb.add(compoundMatB, boxGeo(31, wh, 0.24, 2.2), m4(t.x, ty + wh / 2 - 0.15, t.z - bd));
    lb.add(compoundMatB, boxGeo(0.24, wh, bd * 2, 2.2), m4(t.x - bw, ty + wh / 2 - 0.15, t.z));
    lb.add(compoundMatB, boxGeo(0.24, wh, bd * 2, 2.2), m4(t.x + bw, ty + wh / 2 - 0.15, t.z));
    for (const dx of [-2.4, 2.4]) {
      lb.add(MATS.trim, boxGeo(0.7, 2.2, 0.7, 2), m4(t.x + dx, ty + 0.95, t.z + bd));
      lb.add(MATS.tile, hipGeo(1.1, 1.1, 0.6, 0.4), m4(t.x + dx, ty + 2.08, t.z + bd));
    }
  }

  // ---- Masjid: white hall, green dome, two minarets, arched windows ----
  {
    const mq = LANDMARKS.masjid, my = getTerrainHeight(mq.x, mq.z);
    lb.add(MATS.paver, boxGeo(34, 0.16, 28, 2.6), m4(mq.x, my + 0.04, mq.z));
    lb.add(MATS.concrete, boxGeo(22.4, 0.8, 18.4, 2.6), m4(mq.x, my + 0.42, mq.z));
    const py = my + 0.82;
    lb.add(MATS.wall[0], boxGeo(20, 7.0, 16, 3.2), m4(mq.x, py + 3.5, mq.z));
    lb.add(MATS.trim, boxGeo(20.5, 0.38, 16.5, 2.6), m4(mq.x, py + 7.05, mq.z));
    // drum + green dome + gold finial
    lb.add(MATS.wall[0], scaleUV(cyl(5.2, 5.2, 1.3, 24), 6, 1), m4(mq.x, py + 7.9, mq.z));
    lb.add(MATS.greenPaint, scaleUV(new THREE.SphereGeometry(4.7, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), 6, 2), m4(mq.x, py + 8.55, mq.z));
    lb.add(MATS.gold, cyl(0.22, 0.12, 1.4, 10), m4(mq.x, py + 13.9, mq.z));
    lb.add(MATS.gold, new THREE.SphereGeometry(0.32, 12, 8), m4(mq.x, py + 14.5, mq.z));
    // facade: arched central entrance + windows
    lb.add(MATS.door, new THREE.PlaneGeometry(2.2, 3.4), m4(mq.x, py + 1.7, mq.z + 8.04), false);
    lb.add(MATS.trim, boxGeo(2.9, 3.9, 0.16, 2.0), m4(mq.x, py + 1.95, mq.z + 8.0));
    for (const dx of [-7, -4.2, 4.2, 7]) {
      lb.add(MATS.window, new THREE.PlaneGeometry(1.05, 2.1), m4(mq.x + dx, py + 4.0, mq.z + 8.04, 0, 0, 0, 1, 1.5, 1), false);
    }
    for (const s of [-1, 1]) for (const dz of [-4.5, 0, 4.5]) {
      lb.add(MATS.window, new THREE.PlaneGeometry(1.0, 1.9), m4(mq.x + s * 10.04, py + 4.0, mq.z + dz, s * Math.PI / 2, 0, 0, 1, 1.4, 1), false);
    }
    // minarets at front corners
    for (const dx of [-11.2, 11.2]) {
      const mx = mq.x + dx, mz = mq.z + 7.4;
      const gy = my + 0.2;
      lb.add(MATS.concrete, boxGeo(2.2, 0.9, 2.2, 2.2), m4(mx, gy + 0.45, mz));
      lb.add(MATS.wall[0], scaleUV(cyl(1.05, 0.82, 16.6, 14), 3, 6), m4(mx, gy + 0.9 + 8.3, mz));
      lb.add(MATS.trim, scaleUV(cyl(1.75, 1.55, 0.45, 14), 3, 1), m4(mx, gy + 14.3, mz));
      lb.add(MATS.darkMetal, new THREE.TorusGeometry(1.5, 0.07, 6, 18).rotateX(Math.PI / 2), m4(mx, gy + 15.2, mz));
      for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; lb.add(MATS.darkMetal, boxGeo(0.07, 0.85, 0.07, 1), m4(mx + Math.cos(a) * 1.5, gy + 14.75, mz + Math.sin(a) * 1.5)); }
      lb.add(MATS.wall[0], scaleUV(cyl(0.8, 0.8, 2.0, 12), 2, 1), m4(mx, gy + 16.1, mz));
      lb.add(MATS.greenPaint, scaleUV(new THREE.ConeGeometry(1.15, 2.7, 14), 2, 2), m4(mx, gy + 18.4, mz));
      lb.add(MATS.gold, new THREE.SphereGeometry(0.2, 8, 6), m4(mx, gy + 19.9, mz));
    }
    // low boundary wall with gate
    const bw = 17, bd = 13.5, wh = 1.05;
    const mw = (x, y, z, w, h, d) => lb.add(compoundMatB, boxGeo(w, h, d, 2.2), m4(x, y, z));
    mw(mq.x - 10.5, my + wh / 2 - 0.12, mq.z + bd, 13, wh, 0.24);
    mw(mq.x + 10.5, my + wh / 2 - 0.12, mq.z + bd, 13, wh, 0.24);
    mw(mq.x, my + wh / 2 - 0.12, mq.z - bd, 34, wh, 0.24);
    mw(mq.x - bw, my + wh / 2 - 0.12, mq.z, 0.24, wh, bd * 2);
    mw(mq.x + bw, my + wh / 2 - 0.12, mq.z, 0.24, wh, bd * 2);
  }

  // ---- Water tank on braced steel legs ----
  {
    const wt = LANDMARKS.waterTank, wy = getTerrainHeight(wt.x, wt.z);
    const legH = 14;
    for (const [dx, dz] of [[-3.2, -3.2], [3.2, -3.2], [-3.2, 3.2], [3.2, 3.2]]) {
      lb.add(MATS.concreteDark, scaleUV(cyl(0.32, 0.42, legH, 8), 2, 2), m4(wt.x + dx, wy + legH / 2 - 0.3, wt.z + dz));
    }
    // horizontal bracing rings
    for (const y of [4.2, 8.4, 12.4]) {
      lb.add(MATS.concreteDark, boxGeo(6.4, 0.18, 0.18, 1.6), m4(wt.x, wy + y, wt.z - 3.2));
      lb.add(MATS.concreteDark, boxGeo(6.4, 0.18, 0.18, 1.6), m4(wt.x, wy + y, wt.z + 3.2));
      lb.add(MATS.concreteDark, boxGeo(0.18, 0.18, 6.4, 1.6), m4(wt.x - 3.2, wy + y, wt.z));
      lb.add(MATS.concreteDark, boxGeo(0.18, 0.18, 6.4, 1.6), m4(wt.x + 3.2, wy + y, wt.z));
    }
    // diagonal braces on two faces
    for (const s of [-1, 1]) {
      const len = Math.hypot(6.4, 8.2);
      lb.add(MATS.concreteDark, boxGeo(0.14, len, 0.14, 1.6), m4(wt.x, wy + 8.3, wt.z + s * 3.2, 0, Math.atan2(6.4, 8.2)));
    }
    // tank body with painted band
    lb.add(MATS.wall[0], scaleUV(cyl(5, 5, 5.2, 26), 14, 2), m4(wt.x, wy + legH + 2.4, wt.z));
    lb.add(MATS.blueMetal, scaleUV(cyl(5.04, 5.04, 0.55, 26), 14, 1), m4(wt.x, wy + legH + 3.6, wt.z));
    lb.add(MATS.concreteDark, scaleUV(cyl(5.2, 5.2, 0.3, 26), 14, 1), m4(wt.x, wy + legH + 5.0, wt.z));
    lb.add(MATS.metalRoof, scaleUV(new THREE.ConeGeometry(5.5, 1.7, 24), 10, 1), m4(wt.x, wy + legH + 6.0, wt.z));
    lb.add(MATS.gold, cyl(0.1, 0.1, 1.2, 8), m4(wt.x, wy + legH + 7.4, wt.z));
    // ladder up one leg
    for (const dx of [-0.26, 0.26]) lb.add(MATS.darkMetal, boxGeo(0.07, legH + 1.4, 0.07, 1), m4(wt.x + dx, wy + legH / 2 + 0.4, wt.z + 5.05));
    for (let k = 0; k < 16; k++) lb.add(MATS.darkMetal, boxGeo(0.58, 0.06, 0.06, 1), m4(wt.x, wy + 0.8 + k * 0.95, wt.z + 5.05));
    // riser pipe
    lb.add(MATS.darkMetal, cyl(0.2, 0.2, legH, 8), m4(wt.x + 2.2, wy + legH / 2, wt.z + 5.3));
  }

  // ---- State Bank building with signboard, columns and glass ----
  {
    const bk = LANDMARKS.bank, by = getTerrainHeight(bk.x, bk.z);
    lb.add(MATS.paver, boxGeo(15, 0.16, 18, 2.4), m4(bk.x - 0.5, by + 0.03, bk.z));
    lb.add(MATS.concrete, boxGeo(11.5, 0.7, 14.5, 2.4), m4(bk.x, by + 0.35, bk.z));
    const py = by + 0.7;
    lb.add(MATS.wall[0], boxGeo(9, 4.0, 12, 3.0), m4(bk.x, py + 2.0, bk.z));
    lb.add(MATS.blueMetal, boxGeo(10.2, 0.42, 13.2, 2.4), m4(bk.x, py + 4.2, bk.z));
    lb.add(MATS.trim, boxGeo(9.3, 0.22, 12.3, 2.4), m4(bk.x, py + 3.96, bk.z));
    // portico columns facing the road (west, -x)
    for (const dz of [-4.6, -1.6, 1.6, 4.6]) {
      lb.add(MATS.trim, scaleUV(cyl(0.3, 0.34, 3.9, 12), 2, 2), m4(bk.x - 5.2, py + 1.95, bk.z + dz));
    }
    lb.add(MATS.blueMetal, boxGeo(2.2, 0.34, 11.4, 2.2), m4(bk.x - 5.15, py + 4.05, bk.z));
    // entrance steps facing west
    for (let s = 0; s < 2; s++) lb.add(MATS.concrete, boxGeo(1.0, 0.3, 7.5 - s * 0.6, 2.2), m4(bk.x - 5.9 - s * 0.85, py - 0.15 - s * 0.28, bk.z));
    // west facade glass + doors
    for (const dz of [-4.5, -2.2, 2.2, 4.5]) lb.add(MATS.window, new THREE.PlaneGeometry(1.15, 1.9), m4(bk.x - 4.54, py + 2.05, bk.z + dz, -Math.PI / 2, 0, 0, 1, 1.3, 1), false);
    lb.add(MATS.window, new THREE.PlaneGeometry(2.0, 2.5), m4(bk.x - 4.54, py + 1.45, bk.z, -Math.PI / 2), false);
    // south facade windows
    for (const dx of [-2.4, 0, 2.4]) lb.add(MATS.window, new THREE.PlaneGeometry(1.15, 1.6), m4(bk.x + dx, py + 2.1, bk.z + 6.03), false);
    // sign board (uses makeSignTex)
    const signTex = makeSignTex(['STATE BANK OF INDIA', 'Karunagappally Branch'], [88, 50]);
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.65 });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.25), signMat);
    sign.position.set(bk.x - 4.68, py + 4.62, bk.z);
    sign.rotation.y = -Math.PI / 2;
    landmarksGroup.add(sign);
    // rooftop board frame + water tank
    lb.add(MATS.darkMetal, boxGeo(0.12, 1.2, 6.4, 1), m4(bk.x - 4.55, py + 4.62, bk.z));
  }

  lb.flush(landmarksGroup, 'LandmarkBatch');
}

// ---- utility poles + power lines along the west boundary (cek) ----
{
  const ub = new GeoBatch();
  const poleZ = [];
  for (let z = -560; z < 0; z += 32) poleZ.push(z);
  const poleTop = [];
  for (const z of poleZ) {
    const py = getTerrainHeight(-279.5, z) - 0.15;
    ub.add(MATS.poleGrey, scaleUV(new THREE.CylinderGeometry(0.14, 0.2, 9.3, 6), 1, 4), m4(-279.5, py + 4.65, z));
    ub.add(MATS.darkMetal, boxGeo(1.8, 0.12, 0.12, 1), m4(-279.5, py + 9.0, z));
    poleTop.push(py + 9.15);
  }
  // transformer on twin poles
  for (const z of [-24, -21]) {
    const py = getTerrainHeight(-279.5, z) - 0.15;
    ub.add(MATS.poleGrey, scaleUV(new THREE.CylinderGeometry(0.16, 0.2, 10.3, 6), 1, 4), m4(-279.5, py + 5.15, z));
  }
  const tryY = getTerrainHeight(-279.5, -22.5) - 0.15;
  ub.add(MATS.poleGrey, boxGeo(1.6, 1.5, 2.0, 1.6), m4(-279.5, tryY + 4.8, -22.5));
  ub.add(MATS.darkMetal, boxGeo(0.2, 0.15, 4.0, 1), m4(-279.5, tryY + 9.8, -22.5));
  ub.flush(openWorld, 'UtilityPoles');

  const WP = [];
  for (let pi = 0; pi + 1 < poleZ.length; pi++) {
    const z = poleZ[pi], tz = poleTop[pi], nz = poleZ[pi + 1], nt = poleTop[pi + 1];
    for (const dx of [-0.8, 0, 0.8]) WP.push(-279.5 + dx, tz, z, -279.5 + dx, nt, nz);
  }
  const wg = new THREE.BufferGeometry();
  wg.setAttribute('position', new THREE.Float32BufferAttribute(WP, 3));
  const wires = new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x666b73, transparent: true, opacity: 0.52 }));
  wires.name = 'PowerLines';
  openWorld.add(wires);
}

// ---- street lamps along the main outer road (cek ROAD1) ----
{
  const ROAD1 = [[-285, -600], [-285, 0], [-285, 48], [-262, 80], [-238, 110], [-235, 130], [-272, 470], [-280, 700]];
  const segs = [];
  let tot = 0;
  for (let i = 0; i + 1 < ROAD1.length; i++) {
    const a = ROAD1[i], b = ROAD1[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segs.push({ a, b, d, s: tot, dx: (b[0] - a[0]) / d, dz: (b[1] - a[1]) / d });
    tot += d;
  }
  const at = (s) => {
    s = Math.max(0, Math.min(tot - 0.001, s));
    let q = segs[segs.length - 1];
    for (const g of segs) { if (s < g.s + g.d) { q = g; break; } }
    const t = (s - q.s) / q.d;
    return { x: q.a[0] + (q.b[0] - q.a[0]) * t, z: q.a[1] + (q.b[1] - q.a[1]) * t, dx: q.dx, dz: q.dz };
  };
  const lampBatch = new GeoBatch();
  const lampSpots = [];
  for (let s = 15; s < tot; s += 40) {
    const q = at(s);
    for (const sd of [1, -1]) {
      const x = q.x + q.dz * sd * 6.5, z = q.z - q.dx * sd * 6.5;
      if (Math.abs(x) > 740 || Math.abs(z) > 740) continue;
      const y = getTerrainHeight(x, z);
      if (y < 0.6) continue;
      if (Math.hypot(x + 590, z - 520) < 14 || Math.hypot(x + 281, z - 74) < 12) continue;
      const lx = x + q.dz * sd * 1.5, lz = z - q.dx * sd * 1.5;
      lampBatch.add(MATS.lampPole, scaleUV(new THREE.CylinderGeometry(0.08, 0.12, 7.75, 6), 1, 4), m4(x, y - 0.15 + 3.875, z));
      const armAng = Math.atan2(q.dx * sd, q.dz * sd); // align arm box along local X toward road
      lampBatch.add(MATS.lampPole, boxGeo(1.6, 0.12, 0.22, 1), m4(x + q.dz * sd * 0.75, y + 7.35, z - q.dx * sd * 0.75, armAng));
      lampBatch.add(MATS.lampGlow, new THREE.SphereGeometry(0.24, 10, 8), m4(lx, y + 7.35, lz));
      lampSpots.push([lx, y + 7.35, lz]);
    }
  }
  lampBatch.flush(openWorld, 'StreetLamps');
  // soft additive light pools (glow texture)
  const gc = document.createElement('canvas'); gc.width = gc.height = 64;
  const gctx = gc.getContext('2d');
  const gr = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,225,160,1)'); gr.addColorStop(0.35, 'rgba(255,190,95,0.5)'); gr.addColorStop(1, 'rgba(255,170,60,0)');
  gctx.fillStyle = gr; gctx.fillRect(0, 0, 64, 64);
  const glowTex = new THREE.CanvasTexture(gc);
  const poolMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.16 });
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), poolMat, Math.max(1, lampSpots.length));
  const dm = new THREE.Object3D();
  lampSpots.forEach((p, i) => {
    dm.position.set(p[0], getTerrainHeight(p[0], p[2]) + 0.16, p[2]);
    dm.scale.set(9, 1, 9); dm.rotation.set(0, 0, 0); dm.updateMatrix(); pools.setMatrixAt(i, dm.matrix);
  });
  pools.frustumCulled = false;
  pools.name = 'StreetLampPools';
  openWorld.add(pools);
}

// ============================================================
// HOUSEBOATS + CHINESE FISHING NETS (backwater)
// ============================================================
const houseboats = [];
{
  for (const [x, z, ry] of [[430, 350, 0.6], [470, 420, 2.1], [520, 300, 1.4]]) {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10).scale(11, 1.3, 3), cekMat({ map: TEX.wood, color: new THREE.Color(0.80, 0.44, 0.17) }));
    hull.position.y = 0.4; hull.castShadow = true; g.add(hull);
    // cabin walls + curved thatch roof
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.5, 2.6), cekMat({ map: TEX.wood, color: new THREE.Color(0.92, 0.68, 0.38) }));
    cabin.position.set(-0.4, 1.45, 0); cabin.castShadow = true; g.add(cabin);
    const roofMat = cekMat({ color: new THREE.Color(0.42, 0.26, 0.085), side: THREE.DoubleSide });
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 10.4, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), roofMat);
    roof.position.set(-0.4, 2.15, 0); roof.castShadow = true; g.add(roof);
    // windows along both cabin sides
    const wmat = MATS.window;
    for (const side of [-1, 1]) for (const wx of [-3.0, -0.6, 1.8]) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.72), wmat);
      w.position.set(wx, 1.65, side * 1.31);
      w.rotation.y = side > 0 ? 0 : Math.PI;
      g.add(w);
    }
    // deck rails & posts
    const postMat = cekMat({ map: TEX.wood, color: new THREE.Color(0.62, 0.38, 0.16) });
    for (const px of [-4.6, 4.7]) for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 0.12), postMat);
      post.position.set(px, 1.35, side * 1.25); g.add(post);
    }
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.1, 0.1), postMat);
      rail.position.set(4.0, 1.75, side * 1.25); g.add(rail);
    }
    // bow canopy pole + lantern
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.3, 6), postMat);
    pole.position.set(4.6, 1.9, 0); g.add(pole);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), MATS.lampGlow);
    lantern.position.set(4.6, 2.55, 0); g.add(lantern);
    g.position.set(x, 0.05, z); g.rotation.y = ry;
    g.name = 'Houseboat';
    openWorld.add(g); houseboats.push({ g, baseX: x, baseZ: z, ry });
  }
}
// Chinese fishing nets along the backwater shore (cheena vala)
const fishingNets = [];
{
  for (let i = 0; i < 6; i++) {
    const q = 2.5 + i * 0.42;
    let r = 0, x = 430, z = 380;
    for (; r < 500; r += 3) {
      x = 430 + Math.cos(q) * r; z = 380 + Math.sin(q) * r;
      if (getTerrainHeight(x, z) > 0.4) break;
    }
    const P = [], c = (u, v) => [5 + u * 10, 4 - 2 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI), -5 + v * 10];
    const ln = (a, b) => P.push(...a, ...b);
    for (let k = 0; k <= 10; k++) for (let j = 0; j < 10; j++) { ln(c(k / 10, j / 10), c(k / 10, (j + 1) / 10)); ln(c(j / 10, k / 10), c((j + 1) / 10, k / 10)); }
    for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) ln([3, 11, 0], c(u, v));
    ln([0, -2, 0], [3, 11, 0]); ln([3, 11, 0], [-8, 7, 0]); ln([-8, 7, 0], [-8, 1, 0]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    // Per-net material so each net can fade out with camera distance.
    const lm = new THREE.LineBasicMaterial({ color: 0x5d5345, transparent: true, opacity: 0.72 });
    const m = new THREE.LineSegments(g, lm);
    m.position.set(x, 1, z); m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(-(380 - z), 430 - x);
    openWorld.add(m);
    fishingNets.push(m);
  }
}

// bamboo clump near the Canteen (cek)
{
  const bb = new GeoBatch();
  const leafBlob = cekMat({ color: new THREE.Color(0.045, 0.13, 0.04) });
  for (let i = 0; i < 24; i++) {
    const bx0 = 20 + rnd(i, 7) * 8, bz0 = -42 + rnd(i, 13) * 10, bh = 7 + rnd(i, 19) * 6;
    const by0 = getTerrainHeight(bx0, bz0);
    bb.add(MATS.bamboo, scaleUV(new THREE.CylinderGeometry(0.055, 0.085, bh, 6), 1, 3), m4(bx0, by0 + bh / 2, bz0));
    for (let k = 0; k < 3; k++) {
      const lx = bx0 + (rnd(i + k, 29) - 0.5) * 1.2, lz = bz0 + (rnd(i + k, 31) - 0.5) * 1.2;
      bb.add(leafBlob, new THREE.IcosahedronGeometry(0.55 + rnd(i, k + 40) * 0.4, 0), m4(lx, by0 + bh * (0.68 + k * 0.12), lz));
    }
  }
  bb.flush(openWorld, 'BambooClump');
}

// Everything that survived the cek conversion (landmark metals, shoulder, lamp glow...)
// gets the same distance haze as the rest of the world.
injectDistanceFog(openWorld);

export function updateOpenWorld(dt, t) {
  updateWorldTrees();
  // Fishing nets: fade out with distance so they never show through fog.
  // Quantized writes — skip the uniform churn when nothing visibly changed.
  for (const net of fishingNets) {
    const d = camera.position.distanceTo(net.position);
    const vis = d < 380;
    if (net.userData._fdVis !== vis) { net.visible = vis; net.userData._fdVis = vis; }
    if (vis) {
      const q = Math.round(0.72 * (1 - sstep(200, 380, d)) * 40);
      if (net.userData._fdQ !== q) { net.material.opacity = q / 40; net.userData._fdQ = q; }
    }
  }
  for (const hb of houseboats) {
    hb.g.position.y = 0.05 + Math.sin(t * 0.6 + hb.baseX) * 0.08;
    hb.g.rotation.z = Math.sin(t * 0.5 + hb.baseZ) * 0.015;
  }
}

// =========================================================================
// HMR lifecycle: tear down this module instance before re-evaluation.
// =========================================================================
function _disposeOpenWorld() {
  try { scene.remove(openWorld); } catch (err) {}
  try { disposeObject3D(openWorld); } catch (err) {}
}
registerHmrModule('OpenWorld', { openWorld, update: updateOpenWorld, dispose: _disposeOpenWorld, sharedUniforms: null });
