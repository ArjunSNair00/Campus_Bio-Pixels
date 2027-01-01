// Single source of truth for the open-world geography and campus layout.
// Coordinates, footprints and terrain follow cek_open-world.html (Kollam,
// Kerala: College of Engineering Karunagappally) with x east, z south, metres.

export const WORLD_SIZE = 1600;
export const CAMPUS_Y = 5; // flat shelf height inside radius 400 m of (-90, 0)

// GeoJSON-accurate building footprints: [name, x, z, sizeX, sizeZ, floors, roof]
export const B = [
  ['Administration block and library', -0.15, -0.5, 13.3, 62.0, 3, 'metal'],
  ['', -11.3, -24.8, 9.6, 13.2, 3, 'metal'],
  ['', -11.8, 0.4, 10.0, 12.8, 2, 'tile'],
  ['', -11.75, 24.75, 9.5, 11.7, 3, 'metal'],
  ['B Block', -37.95, 121.9, 49.3, 11.4, 2, 'flat'],
  ['', -57.65, 111.5, 9.9, 10.0, 2, 'flat'],
  ['', -18.5, 110.5, 10.4, 11.0, 2, 'flat'],
  ['C Block', 8.3, 110.7, 40.0, 11.2, 2, 'flat'],
  ['D Block', -233.75, -51.3, 69.5, 10.8, 2, 'flat'],
  ['', -263.4, -41.5, 10.2, 8.0, 2, 'flat'],
  ['', -233.75, -42.1, 10.3, 8.0, 2, 'flat'],
  ['', -203.95, -42.55, 9.9, 7.9, 2, 'flat'],
  ['Canteen', 11.55, -36.75, 9.6, 7.9, 1, 'tile'],
  ['Guard House', -269.6, 8.8, 4.9, 3.8, 1, 'tile'],
];

// Outer tar roads [x1,z1,x2,z2]
export const RD = [
  [-285, -600, -285, 0], [-285, 0, -285, 48], [-285, 48, -262, 80],
  [-262, 80, -238, 110], [-238, 110, -235, 130], [-235, 130, -272, 470],
  [-272, 470, -280, 700], [-420, -445, 150, -445],
];
// Campus compound roads [x1,z1,x2,z2]
export const DR = [
  [-268.5, 0.4, -28.0, 0.4], [-28.0, 0.4, -28.0, 100.2], [-233.75, -2.8, -233.75, -38.0],
];
// ---------- anchors (single place to tune placements) ----------
// Cloud Forest vivarium / swamp: clearing west of the small ground, between
// the main campus road (z≈0.4) and B Block (z≈116).
export const VIVARIUM = { x: -168, z: 58 };
// Campus puppy: grass strip on the east side of the A/B-block road, beside
// the volleyball court.
export const PUPPY = { x: -17, z: 82 };
export const PUPPY_ZONE = { minX: -23.5, maxX: -5.5, minZ: 72, maxZ: 92 };

// Zones [x, z, halfX, halfZ]
export const Z = {
  ground: [-66, -96, 38, 54],
  small: [-59, 77, 15, 33],
  court: [4, 82, 8, 4],
  cleared: [VIVARIUM.x, VIVARIUM.z, 30, 50],
  yard: [-32, 1, 22, 13],
  fore: [-276, 2, 6, 11],
  marsh: [-134, -132, 30, 80],
};

export const GATE = { x: -268.5, z: 0.4 };
export const SPAWN = { x: -38.5, z: 5.0, yaw: -Math.PI / 2 }; // on the forecourt beside the compound road, facing A Block
export const CHEM_LAB = { x: -216, z: -18, width: 20, depth: 14, rot: 0 };
export const POND_SMALL = { x: -247, z: -21, r: 6.0 };
export const PARKING_SHED = { x: -261, z: -21 };
export const OFFICE = { x: -8, z: -26 }; // legacy alias area near A block

// Cloud-forest swamp is rotated clockwise (viewed from above) around its
// water centre so the canopy grove sits on the north bank.
export const VIV_ROT = -Math.PI / 2;
export const VIV_PIVOT = { x: 32, z: 42 };
export const VIV_RADII = { x: 14.45, z: 23.8 }; // world-space ellipse after rotation

// Hardscape footprints (cek_open-world reference). Grass must never grow on
// these, and they also drive map / parking / collision masks.
export const HARDSCAPE = {
  forecourt: { x: -274.8, z: 0.8, w: 12.8, d: 27.0 },
  footpath: { x1: -264, x2: -36, z: 0.4, span: 4.25, width: 1.6, kerbW: 0.18, kerbOff: 0.89 },
  apron: { x: -24.5, z: 0.4, r: 11.5 },
  parking: { x: PARKING_SHED.x, z: PARKING_SHED.z, w: 9.0, d: 12.5 },
  chemPad: { x: CHEM_LAB.x, z: CHEM_LAB.z, w: CHEM_LAB.width + 8, d: CHEM_LAB.depth + 6 },
};

export const BOUNDS = { minX: -700, maxX: 700, minZ: -700, maxZ: 700 };

// ---------- noise (mirrors the GLSL hash/noise/fbm in cek_open-world.html) ----------
function fract(v) { return v - Math.floor(v); }
function hash2(x, y) {
  let px = fract(x * 123.34), py = fract(y * 456.21);
  const d = px * (px + 45.32) + py * (py + 45.32);
  px += d; py += d;
  return fract(px * py);
}
export function noise2(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
}
export function fbm2(x, y) {
  let s = 0, a = 0.5;
  for (let i = 0; i < 5; i++) {
    s += a * noise2(x, y);
    const nx = 1.6 * x - 1.2 * y, ny = 1.2 * x + 1.6 * y;
    x = nx; y = ny; a *= 0.5;
  }
  return s;
}
function mix(a, b, t) { return a + (b - a) * t; }
function sstep(e0, e1, x) { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }

// CPU terrain height matching cek's "Kollam midland" bake.
// Pure function of (x, z) — memoize on a 6 cm grid. The physics/render hot
// paths (vehicle wheels, ragdolls, NPC bob, bullet marches) call this
// hundreds of times per frame; a cache hit is ~3 orders of magnitude cheaper
// than the fbm evaluation and shifts height by < 1 cm.
const _TH_CACHE = new Map();
const _TH_CACHE_MAX = 4096;
function _terrainHeightRaw(x, z) {
  let h = 3 + fbm2(x * 0.012, z * 0.012) * 6;
  h = mix(h, 1.45, sstep(0.5, 0.54, fbm2(x * 0.0045 + 4, z * 0.0045 + 4)));
  h = mix(h, 5.0, 1 - sstep(400, 490, Math.hypot(x + 90, z)));
  h += sstep(520, 800, x) * fbm2(x * 0.006, z * 0.006) * 140;
  const k = Math.hypot(x - 430, (z - 380) * 1.25) + (fbm2(x * 0.009, z * 0.009) - 0.48) * 500;
  h = mix(-4, h, sstep(225, 265, k));
  h = mix(-2.5, h, sstep(9, 16, Math.abs(x + 470 + Math.sin(z * 0.008) * 40)));
  h = mix(-8, h, sstep(-30, 60, x + 670 + (fbm2(x * 0.006, z * 0.006) - 0.48) * 60));
  return h;
}
export function getTerrainHeight(x, z) {
  const qx = Math.round(x * 16) + 2097152, qz = Math.round(z * 16) + 2097152;
  const key = qx * 4194304 + qz;
  const hit = _TH_CACHE.get(key);
  if (hit !== undefined) return hit;
  const h = _terrainHeightRaw(x, z);
  if (_TH_CACHE.size >= _TH_CACHE_MAX) _TH_CACHE.clear();
  _TH_CACHE.set(key, h);
  return h;
}
export const terrainHeight = getTerrainHeight;

// ---------- helpers ----------
export function segd(x, z, [a, b, c, d]) {
  const u = c - a, v = d - b;
  const t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v)));
  return Math.hypot(x - a - u * t, z - b - v * t);
}
export function roadDistance(x, z) {
  let d = Infinity;
  for (const r of RD) d = Math.min(d, segd(x, z, r) - 5.0);
  for (const r of DR) d = Math.min(d, segd(x, z, r) - 3.8);
  return d;
}
export function onRoad(x, z, margin = 0) {
  return RD.some(r => segd(x, z, r) < 5.0 + margin) || DR.some(r => segd(x, z, r) < 3.8 + margin);
}
export function inZone(x, z, k, m = 0) {
  const q = Z[k];
  return Math.abs(x - q[0]) < q[2] + m && Math.abs(z - q[1]) < q[3] + m;
}
export function inBuilding(x, z, margin = 0) {
  for (const b of B) {
    if (Math.abs(x - b[1]) < b[3] / 2 + margin && Math.abs(z - b[2]) < b[4] / 2 + margin) return b;
  }
  return null;
}
export function inChemLab(x, z, margin = 0) {
  return Math.abs(x - CHEM_LAB.x) < CHEM_LAB.width / 2 + margin && Math.abs(z - CHEM_LAB.z) < CHEM_LAB.depth / 2 + margin;
}
export function onHardscape(x, z, margin = 0) {
  const H = HARDSCAPE, fp = H.footpath;
  if (x > fp.x1 - 0.5 - margin && x < fp.x2 + 0.5 + margin && Math.abs(z - fp.z) < fp.span + fp.kerbOff + fp.kerbW + margin) return true;
  const f = H.forecourt;
  if (Math.abs(x - f.x) < f.w / 2 + margin && Math.abs(z - f.z) < f.d / 2 + margin) return true;
  const a = H.apron, ar = a.r + margin;
  if ((x - a.x) * (x - a.x) + (z - a.z) * (z - a.z) < ar * ar) return true;
  const pk = H.parking;
  if (Math.abs(x - pk.x) < pk.w / 2 + margin && Math.abs(z - pk.z) < pk.d / 2 + margin) return true;
  const c = H.chemPad;
  if (Math.abs(x - c.x) < c.w / 2 + margin && Math.abs(z - c.z) < c.d / 2 + margin) return true;
  if (Math.hypot(x - POND_SMALL.x, z - POND_SMALL.z) < POND_SMALL.r + margin * 0.5) return true;
  return false;
}
// True for ground that should not grow tall grass / host trees
export function isBlocked(x, z) {
  return onRoad(x, z) || onHardscape(x, z) || inBuilding(x, z, 1.5) || inChemLab(x, z, 1.5)
    || inZone(x, z, 'small') || inZone(x, z, 'yard') || inZone(x, z, 'fore') || inZone(x, z, 'court');
}
export function isCampusArea(x, z) {
  return x > -277 && x < 38 && z > -72 && z < 138;
}

// Deterministic hash used for scattered landmarks/trees
export function rnd(a, b) {
  const v = Math.sin(a * 12.99 + b * 78.23) * 43758.5;
  return v - Math.floor(v);
}

// ---------- scatter data shared by openWorld / grass / minimap ----------
export const HOUSES = [];
for (let x = -600; x < 380; x += 31) {
  for (let z = -620; z < 620; z += 31) {
    const X = x + rnd(x, z) * 20, Y = z + rnd(z, x) * 20;
    if (rnd(X, Y) > 0.55 || (X > -305 && X < 90 && Y > -200 && Y < 165) || RD.some(r => segd(X, Y, r) < 13)) continue;
    HOUSES.push([X, Y, 7 + rnd(Y, X) * 7, 6 + rnd(X, X) * 5]);
  }
}

// HMR: expose terrain helpers so the animation loop can resolve them fresh.
if (typeof window !== 'undefined') window.__campusLayout = { getTerrainHeight, terrainHeight, isBlocked, isCampusArea };

export const LANDMARKS = {
  lighthouse: { x: -590, z: 520 },
  temple: { x: -154, z: 440 },
  masjid: { x: -50, z: -465 },
  waterTank: { x: -32, z: 250 },
  bank: { x: -281, z: 74 },
};
