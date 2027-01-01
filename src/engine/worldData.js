// Baked world height + grass-allowance map shared by the open-world water
// shader and the cek-style world grass layers.
// R = 0.5 + 0.5*sign(h)*sqrt(|h| / HMAX) (signed, high precision near sea level),
// G = grass allowed. 0.5 decodes to 0 m, values below are seabed.
import {
  BOUNDS, HARDSCAPE, HOUSES, LANDMARKS, RD, getTerrainHeight, inBuilding, inChemLab, isCampusArea, segd,
} from '../world/layout.js';

const N = 512;
const HMAX = 140;
const SIZE = BOUNDS.maxX - BOUNDS.minX;
const MIN_X = BOUNDS.minX;
const MIN_Z = BOUNDS.minZ;

function grassAllowed(x, z, h) {
  if (h < 1.08) return false; // beach / seabed / backwater
  if (x < BOUNDS.minX + 4 || x > BOUNDS.maxX - 4 || z < BOUNDS.minZ + 4 || z > BOUNDS.maxZ - 4) return false;
  // campus interior uses the dedicated high-res campus mask in worldGrass.js;
  // only the exact walled rectangle is excluded here so the strip outside the
  // walls keeps open-world grass.
  // public roads and shoulders
  for (const r of RD) if (segd(x, z, r) < 6.6) return false;
  // outer house plots incl. compound walls
  for (const hh of HOUSES) {
    if (Math.abs(x - hh[0]) < hh[2] / 2 + 3.6 && Math.abs(z - hh[1]) < hh[3] / 2 + 3.6) return false;
  }
  // landmarks / temple & masjid courtyards / water tower / bank / lighthouse
  const L = LANDMARKS;
  if (Math.hypot(x - L.lighthouse.x, z - L.lighthouse.z) < 16) return false;
  if (Math.abs(x - L.temple.x) < 18 && Math.abs(z - L.temple.z) < 16) return false;
  if (Math.abs(x - L.masjid.x) < 21 && Math.abs(z - L.masjid.z) < 18) return false;
  if (Math.hypot(x - L.waterTank.x, z - L.waterTank.z) < 9) return false;
  if (Math.abs(x - L.bank.x) < 11 && Math.abs(z - L.bank.z) < 11) return false;
  if (inBuilding(x, z, 0.4) || inChemLab(x, z, 0.4)) return false;
  // Forecourt paver apron sits outside the campus rectangle (x < -277).
  // Pad the exclusion past one ground-texture texel (~2.7 m) so linear
  // filtering never feathers grass onto the pavers.
  const F = HARDSCAPE.forecourt;
  if (Math.abs(x - F.x) < F.w / 2 + 3.2 && Math.abs(z - F.z) < F.d / 2 + 3.2) return false;
  if (isCampusArea(x, z)) return false;
  return true;
}

const data = new Uint8Array(N * N * 4);
for (let iz = 0; iz < N; iz++) {
  const z = MIN_Z + ((iz + 0.5) / N) * SIZE;
  for (let ix = 0; ix < N; ix++) {
    const x = MIN_X + ((ix + 0.5) / N) * SIZE;
    const h = getTerrainHeight(x, z);
    const hn = 0.5 + 0.5 * Math.sign(h) * Math.sqrt(Math.min(1, Math.abs(h) / HMAX));
    const k = (iz * N + ix) * 4;
    data[k] = Math.round(Math.min(1, Math.max(0, hn)) * 255);
    data[k + 1] = grassAllowed(x, z, h) ? 255 : 0;
    data[k + 2] = 255;
    data[k + 3] = 255;
  }
}

const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
tex.minFilter = THREE.LinearFilter;
tex.magFilter = THREE.LinearFilter;
tex.wrapS = THREE.ClampToEdgeWrapping;
tex.wrapT = THREE.ClampToEdgeWrapping;
tex.generateMipmaps = false;
tex.flipY = false;
tex.needsUpdate = true;

export const WORLD_DATA = {
  tex,
  minX: MIN_X,
  minZ: MIN_Z,
  sizeX: SIZE,
  sizeZ: SIZE,
  hMax: HMAX,
  grassGrid: N,
};

if (typeof window !== 'undefined') window.__campusWorldData = { WORLD_DATA, dispose() { try { tex.dispose(); } catch (err) {} } };
