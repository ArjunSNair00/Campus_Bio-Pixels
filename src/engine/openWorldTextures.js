// Procedural canvas textures + shared materials for the open-world exterior.
// Ported from cek_open-world.html to Three r128 (texture.encoding = sRGBEncoding).
import { renderer } from './renderer.js';
import { cekMat } from './cekShader.js';
import { recycleHmrModule, registerHmrModule } from './hmrState.js';

recycleHmrModule('OpenWorldTextures');

// Every texture this module creates (via mkTex or direct CanvasTexture creation,
// including makeSignTex) is tracked here so dispose() can release GPU resources.
const _owtCreatedTextures = [];

const MAX_ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);

// Derive a tangent-space normal map (Sobel on sRGB luminance) from an albedo
// canvas, so relief always matches the albedo exactly (same canvas, same
// tiling). Used for materials that have no authored companion normal map.
function normalFromCanvas(srcCanvas, strength = 1.0) {
  const S = srcCanvas.width, H = srcCanvas.height;
  const sctx = srcCanvas.getContext('2d');
  const src = sctx.getImageData(0, 0, S, H);
  const [c, ctx] = canvas2d(S, H);
  const img = ctx.createImageData(S, H);
  const lumAt = (x, y) => {
    x = ((x % S) + S) % S; y = ((y % H) + H) % H;
    const i = (y * S + x) * 4;
    return 0.2126 * src.data[i] + 0.7152 * src.data[i + 1] + 0.0722 * src.data[i + 2];
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < S; x++) {
    const dx = (lumAt(x + 1, y) - lumAt(x - 1, y)) / 255 * strength;
    const dy = (lumAt(x, y + 1) - lumAt(x, y - 1)) / 255 * strength;
    const nx = -dx, ny = -dy, nz = 1;
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
    const i = (y * S + x) * 4;
    img.data[i] = (nx / l * 0.5 + 0.5) * 255;
    img.data[i + 1] = (ny / l * 0.5 + 0.5) * 255;
    img.data[i + 2] = (nz / l * 0.5 + 0.5) * 255;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
// Create a tracked CanvasTexture normal map derived from an existing TEX entry.
function deriveNrm(tex, strength = 1.0) {
  return mkTex(normalFromCanvas(tex.image, strength), tex.repeat.x, tex.repeat.y, false);
}

function texNoise(grid, seed) {
  const g = new Float32Array(grid * grid);
  let sd = seed >>> 0;
  const rand = () => {
    sd = (sd + 0x6D2B79F5) >>> 0;
    let t = Math.imul(sd ^ (sd >>> 15), sd | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < g.length; i++) g[i] = rand();
  return (u, v) => {
    const x = u * grid, y = v * grid, x0 = Math.floor(x), y0 = Math.floor(y);
    let tx = x - x0, ty = y - y0;
    tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
    const i0 = ((x0 % grid) + grid) % grid, i1 = (i0 + 1) % grid;
    const j0 = ((y0 % grid) + grid) % grid, j1 = (j0 + 1) % grid;
    const a = g[j0 * grid + i0], b0 = g[j0 * grid + i1], c0 = g[j1 * grid + i0], d0 = g[j1 * grid + i1];
    const top = a + (b0 - a) * tx, bot = c0 + (d0 - c0) * tx;
    return top + (bot - top) * ty;
  };
}

function canvas2d(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function mkTex(c, rx = 1, ry = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c); _owtCreatedTextures.push(t);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = MAX_ANISO;
  if (srgb) t.encoding = THREE.sRGBEncoding;
  t.needsUpdate = true;
  return t;
}

// ---------------- plaster / stucco ----------------
function createPlasterTex() {
  const S = 512, [c, ctx] = canvas2d(S, S);
  const nL = texNoise(5, 1103), nM = texNoise(17, 2207), nF = texNoise(47, 3319);
  const img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = (y * S + x) * 4;
    const low = nL(u, v), mid = nM(u, v), fine = nF(u, v);
    const mott = (low - 0.5) * 0.72 + (mid - 0.5) * 0.42 + (fine - 0.5) * 0.2;
    const grain = (Math.random() - 0.5) * 16 * 0.42;
    const warm = (low - 0.5) * 7;
    img.data[i] = Math.min(255, Math.max(0, 244 + mott * 34 + grain + warm));
    img.data[i + 1] = Math.min(255, Math.max(0, 240 + mott * 31 + grain * 0.86 + warm * 0.4));
    img.data[i + 2] = Math.min(255, Math.max(0, 230 + mott * 27 + grain * 0.8 - warm * 0.5));
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  // weathering streaks
  for (let st = 0; st < 26; st++) {
    const x = 10 + Math.random() * (S - 24), y = 6 + Math.random() * (S - 96);
    const w = 1.5 + Math.random() * 5, len = 28 + Math.random() * 75;
    const dark = Math.random() < 0.72;
    const gr = ctx.createLinearGradient(x, y, x, y + len);
    gr.addColorStop(0, dark ? 'rgba(64,52,38,0)' : 'rgba(255,250,240,0)');
    gr.addColorStop(0.18, dark ? 'rgba(64,52,38,0.09)' : 'rgba(255,250,240,0.1)');
    gr.addColorStop(1, dark ? 'rgba(64,52,38,0)' : 'rgba(255,250,240,0)');
    ctx.fillStyle = gr; ctx.fillRect(x, y, w, len);
  }
  // mildew speckles
  for (let k = 0; k < 80; k++) {
    ctx.fillStyle = 'rgba(78,64,48,' + (0.06 + Math.random() * 0.09).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(6 + Math.random() * (S - 12), 6 + Math.random() * (S - 12), 0.5 + Math.random() * 1.2, 0, 6.283); ctx.fill();
  }
  // hairline cracks
  ctx.lineWidth = 0.7;
  for (let cr = 0; cr < 3; cr++) {
    let x = 15 + Math.random() * (S - 30), y = 10 + Math.random() * 40;
    ctx.strokeStyle = 'rgba(66,54,42,0.16)';
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < 18; k++) { x += (Math.random() - 0.5) * 14; y += 4 + Math.random() * 7; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  return mkTex(c, 1, 1);
}

// ---------------- clay country tiles ----------------
function createClayTileTex() {
  const S = 256, [c, ctx] = canvas2d(S, S);
  const cols = 10, rows = 14, cw = S / cols, rh = S / rows;
  ctx.fillStyle = '#3a1a10'; ctx.fillRect(0, 0, S, S);
  for (let r = 0; r < rows; r++) for (let cl = 0; cl < cols; cl++) {
    const x = cl * cw, y = r * rh, d = (Math.random() - 0.5) * 26, hs = Math.random();
    const R = 190 + d + hs * 20, G = 104 + d * 0.62 + hs * 12, B = 72 + d * 0.45 + hs * 8;
    const gr = ctx.createLinearGradient(x, y, x + cw, y);
    gr.addColorStop(0, `rgb(${R * 0.46 | 0},${G * 0.44 | 0},${B * 0.42 | 0})`);
    gr.addColorStop(0.3, `rgb(${R * 1.04 | 0},${G * 1.02 | 0},${B | 0})`);
    gr.addColorStop(0.52, `rgb(${Math.min(255, R * 1.16) | 0},${G * 1.1 | 0},${B * 1.05 | 0})`);
    gr.addColorStop(0.8, `rgb(${R * 0.78 | 0},${G * 0.74 | 0},${B * 0.7 | 0})`);
    gr.addColorStop(1, `rgb(${R * 0.42 | 0},${G * 0.4 | 0},${B * 0.38 | 0})`);
    ctx.fillStyle = gr; ctx.beginPath();
    ctx.moveTo(x, y + rh); ctx.lineTo(x, y + rh * 0.35);
    ctx.quadraticCurveTo(x + cw * 0.5, y - rh * 0.38, x + cw, y + rh * 0.35);
    ctx.lineTo(x + cw, y + rh); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(24,9,4,0.55)'; ctx.fillRect(x, y + rh - 2.5, cw, 2.5);
    if (Math.random() < 0.18) {
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(82,92,52,0.35)' : 'rgba(226,196,150,0.25)';
      ctx.beginPath();
      ctx.ellipse(x + cw * (0.25 + Math.random() * 0.5), y + rh * (0.45 + Math.random() * 0.4), 2, 1.2, Math.random() * 3, 0, 6.283);
      ctx.fill();
    }
  }
  return mkTex(c, 1, 1);
}

// ---------------- interlock pavers ----------------
function createPaverTex() {
  const S = 256, [c, ctx] = canvas2d(S, S);
  ctx.fillStyle = '#3c3731'; ctx.fillRect(0, 0, S, S);
  const bw = 32, bh = 16, cols = S / bw;
  for (let r = 0; r < S / bh; r++) for (let cl = 0; cl < cols; cl++) {
    const x = cl * bw - (r % 2 ? bw / 2 : 0), y = r * bh;
    const v = (Math.random() - 0.5) * 30, warm = Math.random() * 16;
    const R = 166 + v + warm, G = 132 + v * 0.8 + warm * 0.5, B = 108 + v * 0.62 + warm * 0.25;
    const gx = x + 1.5, gy = y + 1.5, gw = bw - 3, gh = bh - 3;
    const gr = ctx.createLinearGradient(gx, gy, gx + gw, gy + gh);
    gr.addColorStop(0, `rgb(${Math.min(255, R * 1.12) | 0},${Math.min(255, G * 1.1) | 0},${Math.min(255, B * 1.08) | 0})`);
    gr.addColorStop(0.5, `rgb(${R * 0.98 | 0},${G * 0.98 | 0},${B * 0.98 | 0})`);
    gr.addColorStop(1, `rgb(${R * 0.8 | 0},${G * 0.79 | 0},${B * 0.78 | 0})`);
    ctx.fillStyle = gr; ctx.fillRect(gx, gy, gw, gh);
    ctx.fillStyle = 'rgba(255,246,232,0.22)'; ctx.fillRect(gx, gy, gw, 1); ctx.fillRect(gx, gy, 1, gh);
  }
  return mkTex(c, 1, 1);
}

// ---------------- asphalt ----------------
function createAsphaltTex() {
  const S = 512, [c, ctx] = canvas2d(S, S);
  const nL = texNoise(6, 5501), nM = texNoise(23, 6101);
  const img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = (y * S + x) * 4;
    const low = nL(u, v), mid = nM(u, v);
    const track = Math.exp(-Math.pow((u - 0.29) / 0.075, 2)) + Math.exp(-Math.pow((u - 0.71) / 0.075, 2));
    const base = 92 + (low - 0.5) * 16 + (mid - 0.5) * 10 - track * 12, g = (Math.random() - 0.5) * 14;
    img.data[i] = Math.max(0, Math.min(255, base + g - 1));
    img.data[i + 1] = Math.max(0, Math.min(255, base + 1 + g));
    img.data[i + 2] = Math.max(0, Math.min(255, base + 4 + g * 1.05));
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  for (let k = 0; k < 1200; k++) {
    ctx.fillStyle = Math.random() < 0.55 ? 'rgba(150,146,138,0.16)' : 'rgba(12,12,14,0.22)';
    ctx.fillRect(Math.random() * S, Math.random() * S, 1.2, 1.2);
  }
  return mkTex(c, 1, 1);
}

// ---------------- framed glass window (albedo + emissive) ----------------
function createWindowTex() {
  const S = 128, [c, ctx] = canvas2d(S, S), [e, ec] = canvas2d(S, S);
  const gr = ctx.createLinearGradient(0, 0, 0, S);
  gr.addColorStop(0, '#8aa8be'); gr.addColorStop(0.32, '#4b6a7e'); gr.addColorStop(0.68, '#243946'); gr.addColorStop(1, '#14222b');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = '#2a231d';
  ctx.fillRect(0, 0, S, 8); ctx.fillRect(0, S - 8, S, 8); ctx.fillRect(0, 0, 8, S); ctx.fillRect(S - 8, 0, 8, S);
  ctx.fillRect(S / 2 - 3, 0, 6, S); ctx.fillRect(0, S / 2 - 3, S, 6);
  for (let p = 0; p < 4; p++) {
    const px = (p % 2) * S / 2 + 8, py = Math.floor(p / 2) * S / 2 + 8, pw = S / 2 - 13, ph = S / 2 - 11;
    const dg = ctx.createLinearGradient(px, py, px + pw, py + ph);
    dg.addColorStop(0, 'rgba(210,235,250,0)'); dg.addColorStop(0.35, 'rgba(210,235,250,0.28)');
    dg.addColorStop(0.65, 'rgba(255,255,255,0.16)'); dg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = dg; ctx.fillRect(px, py, pw, ph);
  }
  ec.fillStyle = '#000'; ec.fillRect(0, 0, S, S);
  const lit = [1, 0, 1, 1];
  for (let p = 0; p < 4; p++) {
    if (!lit[p]) continue;
    const px = (p % 2) * S / 2 + 8, py = Math.floor(p / 2) * S / 2 + 8, pw = S / 2 - 13, ph = S / 2 - 11;
    const eg = ec.createLinearGradient(px, py, px, py + ph);
    eg.addColorStop(0, p === 1 ? '#ffd9a1' : '#ffe2b5'); eg.addColorStop(0.6, '#e9ad63'); eg.addColorStop(1, '#8a5426');
    ec.fillStyle = eg; ec.fillRect(px, py, pw, ph);
  }
  ec.fillStyle = '#000';
  ec.fillRect(0, 0, S, 8); ec.fillRect(0, S - 8, S, 8); ec.fillRect(0, 0, 8, S); ec.fillRect(S - 8, 0, 8, S);
  ec.fillRect(S / 2 - 3, 0, 6, S); ec.fillRect(0, S / 2 - 3, S, 6);
  return { map: mkTex(c, 1, 1), em: mkTex(e, 1, 1) };
}

function createDoorTex() {
  const S = 128, [c, ctx] = canvas2d(S, S);
  ctx.fillStyle = '#5f3d22'; ctx.fillRect(0, 0, S, S);
  for (let k = 0; k < 50; k++) {
    const x = Math.random() * S;
    ctx.strokeStyle = Math.random() < 0.5 ? 'rgba(30,16,7,0.28)' : 'rgba(168,112,64,0.22)';
    ctx.lineWidth = 0.8 + Math.random() * 1.4;
    ctx.beginPath(); ctx.moveTo(x, 0);
    for (let y = 0; y <= S; y += 16) ctx.lineTo(x + Math.sin(y * 0.05 + k) * 2, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(22,11,5,0.7)'; ctx.lineWidth = 5;
  ctx.strokeRect(6, 6, S - 12, S - 12);
  ctx.beginPath(); ctx.moveTo(S / 2, 8); ctx.lineTo(S / 2, S - 8); ctx.stroke();
  // panels
  ctx.strokeStyle = 'rgba(26,13,6,0.55)'; ctx.lineWidth = 3;
  ctx.strokeRect(16, 22, 40, 36); ctx.strokeRect(72, 22, 40, 36);
  ctx.strokeRect(16, 72, 40, 40); ctx.strokeRect(72, 72, 40, 40);
  // brass handle
  ctx.fillStyle = '#c9a54a'; ctx.beginPath(); ctx.arc(S / 2 + 8, S * 0.55, 4, 0, 6.283); ctx.fill();
  return mkTex(c, 1, 1);
}

// ---------------- wood ----------------
function createWoodTex() {
  const S = 128, [c, ctx] = canvas2d(S, S);
  ctx.fillStyle = '#4a2d1a'; ctx.fillRect(0, 0, S, S);
  for (let k = 0; k < 95; k++) {
    const x = Math.random() * S, dark = Math.random() < 0.6;
    ctx.strokeStyle = dark ? 'rgba(22,11,5,0.22)' : 'rgba(150,100,58,0.18)';
    ctx.lineWidth = 0.8 + Math.random() * 1.4;
    ctx.beginPath(); ctx.moveTo(x, 0);
    for (let y = 0; y <= S; y += 16) ctx.lineTo(x + Math.sin(y * 0.045 + k * 1.7) * 2.5, y);
    ctx.stroke();
  }
  for (let x = 0; x < S; x += 32) { ctx.fillStyle = 'rgba(12,7,4,0.65)'; ctx.fillRect(x, 0, 1.5, S); }
  return mkTex(c, 1, 1);
}

// ---------------- corrugated metal sheet ----------------
function createMetalRoofTex() {
  const S = 256, [c, ctx] = canvas2d(S, S);
  const nL = texNoise(6, 8101), nM = texNoise(29, 8209);
  const img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = (y * S + x) * 4;
    const low = nL(u, v), mid = nM(u, v), seam = Math.abs(((u * 8) % 1) - 0.5);
    const rib = seam > 0.47 ? 0.62 : (seam > 0.4 ? 1.12 : 1);
    const base = (138 + (low - 0.5) * 26 + (mid - 0.5) * 16) * rib;
    img.data[i] = Math.max(0, Math.min(255, base - 4));
    img.data[i + 1] = Math.max(0, Math.min(255, base));
    img.data[i + 2] = Math.max(0, Math.min(255, base + 8));
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  for (let k = 0; k < 24; k++) { ctx.fillStyle = 'rgba(128,74,38,0.2)'; ctx.fillRect(Math.random() * S, Math.random() * S, 1.5, 1.5); }
  return mkTex(c, 1, 1);
}

// ---------------- weathered concrete ----------------
function createConcreteTex() {
  const S = 512, [c, ctx] = canvas2d(S, S);
  const nL = texNoise(5, 9103), nM = texNoise(19, 9209), nF = texNoise(53, 9311);
  const img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = (y * S + x) * 4;
    const mott = (nL(u, v) - 0.5) * 0.7 + (nM(u, v) - 0.5) * 0.42 + (nF(u, v) - 0.5) * 0.26;
    const base = 172 + mott * 36 + (Math.random() - 0.5) * 11;
    img.data[i] = Math.max(0, Math.min(255, base + 3));
    img.data[i + 1] = Math.max(0, Math.min(255, base));
    img.data[i + 2] = Math.max(0, Math.min(255, base - 5));
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  for (let k = 0; k < 130; k++) {
    ctx.fillStyle = 'rgba(66,58,48,0.12)';
    ctx.beginPath(); ctx.arc(Math.random() * S, Math.random() * S, 1 + Math.random() * 1.4, 0, 6.283); ctx.fill();
  }
  return mkTex(c, 1, 1);
}

// ---------------- bamboo ----------------
function createBambooTex() {
  const W = 64, H = 256, [c, ctx] = canvas2d(W, H);
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#34521c'); g.addColorStop(0.2, '#5b8a2e'); g.addColorStop(0.45, '#8fba4e');
  g.addColorStop(0.75, '#446d22'); g.addColorStop(1, '#2b4416');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let n = 0; n < 4; n++) {
    const y = 32 + n * 64;
    ctx.fillStyle = 'rgba(28,40,14,0.85)'; ctx.fillRect(0, y - 2, W, 4);
    ctx.fillStyle = 'rgba(224,232,196,0.82)'; ctx.fillRect(0, y + 2, W, 4);
  }
  return mkTex(c, 1, 1);
}

// ---------------- bark / palm trunk ----------------
function createBarkTex() {
  const S = 128, [c, ctx] = canvas2d(S, S);
  ctx.fillStyle = '#8a7862'; ctx.fillRect(0, 0, S, S);
  for (let r = 0; r < 12; r++) {
    const y = r * S / 12;
    ctx.fillStyle = 'rgba(58,46,34,0.5)'; ctx.fillRect(0, y, S, 3);
    ctx.fillStyle = 'rgba(196,172,136,0.28)'; ctx.fillRect(0, y + 3, S, 2);
  }
  for (let k = 0; k < 70; k++) {
    ctx.fillStyle = Math.random() < 0.5 ? 'rgba(44,32,22,0.22)' : 'rgba(192,168,132,0.16)';
    ctx.fillRect(Math.random() * S, Math.random() * S, 1.5 + Math.random() * 2, 4 + Math.random() * 14);
  }
  return mkTex(c, 1, 1);
}

// ---------------- leaf cluster alpha card ----------------
function createLeafClusterTex() {
  const S = 512, [c, g] = canvas2d(S, S);
  const rndL = (i, s) => { const v = Math.sin(i * 12.99 + s * 78.23) * 43758.5; return v - Math.floor(v); };
  g.strokeStyle = '#3d3126'; g.lineWidth = 5; g.lineCap = 'round';
  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2 + 0.2;
    g.beginPath(); g.moveTo(S * 0.5, S * 0.52);
    g.lineTo(S * 0.5 + Math.cos(a) * 165, S * 0.5 + Math.sin(a) * 155); g.stroke();
  }
  for (let i = 0; i < 120; i++) {
    const a = rndL(i, 1) * Math.PI * 2, dist = Math.pow(rndL(i, 2), 0.65) * 196;
    const lx = S * 0.5 + Math.cos(a) * dist, ly = S * 0.5 + Math.sin(a) * dist;
    const rot = a + (rndL(i, 3) - 0.5) * 1.2, len = 28 + rndL(i, 4) * 34, wid = 12 + rndL(i, 5) * 16;
    const sunLit = Math.min(1, dist / 195);
    const r = Math.round(52 + sunLit * 46 + (rndL(i, 6) - 0.5) * 18);
    const gr = Math.round(74 + sunLit * 52 + (rndL(i, 7) - 0.5) * 16);
    const bl = Math.round(34 + sunLit * 20 + (rndL(i, 8) - 0.5) * 10);
    g.save(); g.translate(lx, ly); g.rotate(rot);
    g.fillStyle = `rgb(${r},${gr},${bl})`;
    g.beginPath(); g.moveTo(-len * 0.5, 0);
    g.quadraticCurveTo(0, -wid, len * 0.5, 0);
    g.quadraticCurveTo(0, wid, -len * 0.5, 0);
    g.fill();
    g.strokeStyle = `rgba(${Math.min(255, r + 18)},${Math.min(255, gr + 22)},${Math.min(255, bl + 10)},0.45)`;
    g.lineWidth = 1.2; g.beginPath(); g.moveTo(-len * 0.42, 0); g.lineTo(len * 0.42, 0); g.stroke();
    g.restore();
  }
  const t = new THREE.CanvasTexture(c); _owtCreatedTextures.push(t);
  t.encoding = THREE.LinearEncoding;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = MAX_ANISO;
  t.needsUpdate = true;
  return t;
}

// ---------------- terrain detail grain ----------------
function createGroundDetailTex() {
  const S = 512, [c, ctx] = canvas2d(S, S);
  const nL = texNoise(6, 411), nM = texNoise(24, 733), nF = texNoise(64, 977);
  const img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = (y * S + x) * 4;
    const mott = (nL(u, v) - 0.5) * 0.16 + (nM(u, v) - 0.5) * 0.16 + (nF(u, v) - 0.5) * 0.12;
    const g = (Math.random() - 0.5) * 0.1;
    const b = 0.9 + mott + g;
    img.data[i] = Math.min(255, Math.max(0, 255 * (b + 0.015)));
    img.data[i + 1] = Math.min(255, Math.max(0, 255 * (b + 0.02)));
    img.data[i + 2] = Math.min(255, Math.max(0, 255 * (b - 0.02)));
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  // grass tufts / speckles
  for (let k = 0; k < 1500; k++) {
    const x = Math.random() * S, y = Math.random() * S;
    const dark = Math.random() < 0.55;
    ctx.strokeStyle = dark ? 'rgba(30,46,16,0.16)' : 'rgba(220,226,170,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 3, y - 2 - Math.random() * 3); ctx.stroke();
  }
  return mkTex(c, 3, 3);
}

// ---------------- water ripples ----------------
function createWaterTex() {
  const S = 512, [c, ctx] = canvas2d(S, S);
  const nL = texNoise(5, 2211), nM = texNoise(14, 3313), nF = texNoise(46, 4441);
  const img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = (y * S + x) * 4;
    const wav = Math.sin((u * 5 + v * 2.4) * 6.283 + nL(u, v) * 6) * 0.5 + 0.5;
    const ridg = Math.sin((u * 9 - v * 3.5) * 6.283 + nM(u, v) * 8) * 0.5 + 0.5;
    const b = 0.56 + 0.20 * nL(u, v) + 0.15 * nM(u, v) + 0.10 * nF(u, v) + 0.13 * wav + 0.07 * ridg;
    img.data[i] = Math.min(255, Math.max(0, 255 * b * 0.44));
    img.data[i + 1] = Math.min(255, Math.max(0, 255 * b * 0.84));
    img.data[i + 2] = Math.min(255, Math.max(0, 255 * b * 0.94));
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); _owtCreatedTextures.push(t);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(26, 26);
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = MAX_ANISO;
  t.encoding = THREE.sRGBEncoding;
  t.needsUpdate = true;
  return t;
}

// ---------------- signboard ----------------
export function makeSignTex(lines, sizes) {
  const w = 1024, h = 256, [c, ctx] = canvas2d(w, h);
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.fillStyle = '#1e3a8a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((ln, i) => {
    ctx.font = `bold ${sizes[i]}px Arial,sans-serif`;
    ctx.fillText(ln, w / 2, ((i + 1) / (lines.length + 1)) * h);
  });
  const t = new THREE.CanvasTexture(c); _owtCreatedTextures.push(t);
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = MAX_ANISO;
  t.encoding = THREE.sRGBEncoding;
  t.needsUpdate = true;
  return t;
}

// ---------------- textures ----------------
export const TEX = {
  plaster: createPlasterTex(),
  tile: createClayTileTex(),
  paver: createPaverTex(),
  asphalt: createAsphaltTex(),
  window: createWindowTex(),
  door: createDoorTex(),
  wood: createWoodTex(),
  metalRoof: createMetalRoofTex(),
  concrete: createConcreteTex(),
  bamboo: createBambooTex(),
  bark: createBarkTex(),
  leaf: createLeafClusterTex(),
  groundDetail: createGroundDetailTex(),
  water: createWaterTex(),
};

// ──────────────── real CC0 PBR textures ────────────────
// Ground: Poly Haven "Leafy Grass" (CC0) · Sand: Poly Haven "Coast Sand 01" (CC0)
// Soil: Poly Haven "Brown Mud 03" (CC0) · Water normals: three.js waternormals.jpg (MIT)
// All downloaded into public/assets/textures/terrain/ — sampled raw (normal/diff
// decode happens in-shader for ShaderMaterials; sRGB encoding is set for the
// MeshStandardMaterial shoulders only).
const TERRAIN_TEX_DIR = '/assets/textures/terrain/';
function _rt(url, srgb = false) {
  const t = new THREE.TextureLoader().load(url, undefined, undefined, err => {
    console.warn('[OpenWorldTextures] texture failed to load:', url, err);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = MAX_ANISO;
  if (srgb) t.encoding = THREE.sRGBEncoding;
  _owtCreatedTextures.push(t);
  return t;
}
export const TEX_REAL = {
  groundDiff: _rt(TERRAIN_TEX_DIR + 'ground_diff.jpg', true),
  groundNor: _rt(TERRAIN_TEX_DIR + 'ground_nor.jpg'),
  sandDiff: _rt(TERRAIN_TEX_DIR + 'sand_diff.jpg', true),
  sandNor: _rt(TERRAIN_TEX_DIR + 'sand_nor.jpg'),
  soilDiff: _rt(TERRAIN_TEX_DIR + 'soil_diff.jpg', true),
  soilNor: _rt(TERRAIN_TEX_DIR + 'soil_nor.jpg'),
  waterNor: _rt(TERRAIN_TEX_DIR + 'water_nor.jpg'),
};

// Normal maps derived 1:1 from the albedo canvases above (same tiles/repeat).
export const TEX_NRM = {
  plaster: deriveNrm(TEX.plaster, 1.0),
  tile: deriveNrm(TEX.tile, 1.4),
  paver: deriveNrm(TEX.paver, 1.5),
  asphalt: deriveNrm(TEX.asphalt, 0.9),
  concrete: deriveNrm(TEX.concrete, 1.2),
  wood: deriveNrm(TEX.wood, 1.2),
  metalRoof: deriveNrm(TEX.metalRoof, 1.6),
  bamboo: deriveNrm(TEX.bamboo, 1.3),
  bark: deriveNrm(TEX.bark, 1.5),
  water: deriveNrm(TEX.water, 0.6),
  groundDetail: deriveNrm(TEX.groundDetail, 1.0),
};

const std = (o) => new THREE.MeshStandardMaterial(o);
const offset = (m, f = -1, u = -1) => { m.polygonOffset = true; m.polygonOffsetFactor = f; m.polygonOffsetUnits = u; return m; };

// Radial contact-shadow texture (cek addContactShadow): baked ground patches
// that visually anchor houses and shops to the terrain.
function createContactShadowTex() {
  const [c, ctx] = canvas2d(128, 128);
  const gr = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  gr.addColorStop(0, 'rgba(0,0,0,0.72)');
  gr.addColorStop(0.5, 'rgba(0,0,0,0.4)');
  gr.addColorStop(0.82, 'rgba(0,0,0,0.12)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); _owtCreatedTextures.push(t);
  t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
  return t;
}
export const contactShadowTex = createContactShadowTex();

// Standard materials also pick up the PMREM sky environment; keep
// envMapIntensity low so sunlit plaster keeps its texture instead of glowing.
export const plasterMat = (hex) => cekMat({ map: TEX.plaster, color: hex, normalMap: TEX_NRM.plaster, normalScale: 0.85 });

export const MATS = {
  wall: [
    plasterMat(0xe6dfd0), // warm white
    plasterMat(0xdccfae), // cream
    plasterMat(0xd2ab80), // ochre / yellow
    plasterMat(0xc48f70), // terracotta / pink
    plasterMat(0x93aebe), // blue-grey
    plasterMat(0xb4bf9a), // sage
    plasterMat(0xe4d8bd), // pale ivory
  ],
  trim: offset(plasterMat(0xe8e2d5)),
  concrete: offset(cekMat({ map: TEX.concrete, color: 0xffffff, normalMap: TEX_NRM.concrete, normalScale: 1.0 })),
  concreteDark: cekMat({ map: TEX.concrete, color: 0x9a958c, normalMap: TEX_NRM.concrete, normalScale: 0.8 }),
  tile: offset(cekMat({ map: TEX.tile, color: 0xffffff, normalMap: TEX_NRM.tile, normalScale: 1.15 })),
  tileRust: offset(cekMat({ map: TEX.tile, color: 0xc9a284, normalMap: TEX_NRM.tile, normalScale: 1.15 })),
  tileDark: offset(cekMat({ map: TEX.tile, color: 0x9d8276, normalMap: TEX_NRM.tile, normalScale: 1.15 })),
  metalRoof: offset(cekMat({ map: TEX.metalRoof, color: 0xb4bfc6, normalMap: TEX_NRM.metalRoof, normalScale: 1.3 })),
  wood: cekMat({ map: TEX.wood, color: 0xffffff, normalMap: TEX_NRM.wood, normalScale: 1.1 }),
  darkWood: cekMat({ map: TEX.wood, color: 0x6f5b48, normalMap: TEX_NRM.wood, normalScale: 0.9 }),
  paver: cekMat({ map: TEX.paver, color: 0xffffff, normalMap: TEX_NRM.paver, normalScale: 1.2 }),
  asphalt: cekMat({ map: TEX.asphalt, color: 0x8e9094, normalMap: TEX_NRM.asphalt, normalScale: 0.9 }),
  bamboo: cekMat({ map: TEX.bamboo, color: 0xffffff, normalMap: TEX_NRM.bamboo, normalScale: 1.1 }),
  window: offset(cekMat({
    map: TEX.window.map, emissiveMap: TEX.window.em, emissiveIntensity: 1.25,
    color: 0xffffff,
  }), -2, -2),
  door: offset(cekMat({ map: TEX.door, color: 0xffffff }), -2, -2),
  bark: std({ map: TEX.bark, normalMap: TEX_NRM.bark, normalScale: new THREE.Vector2(1.2, 1.2), color: 0xa8977f, roughness: 0.96, envMapIntensity: 0.25 }),
  palmLeaf: std({ color: 0x557d30, roughness: 0.86, side: THREE.DoubleSide, vertexColors: true, envMapIntensity: 0.25 }),
  leaf: std({ map: TEX.leaf, color: 0xb2c69c, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9, envMapIntensity: 0.3 }),
  redPaint: plasterMat(0x7c150e),
  whitePaint: plasterMat(0xf7f3e8),
  greenPaint: plasterMat(0x2f6b4a),
  blueMetal: std({ color: 0x2c4f8a, roughness: 0.6, metalness: 0.25 }),
  darkMetal: std({ color: 0x33383d, roughness: 0.55, metalness: 0.55 }),
  poleGrey: cekMat({ map: TEX.concrete, color: 0xb9b6ae }),
  gold: std({ color: 0xd9a72e, roughness: 0.32, metalness: 0.8 }),
  lampGlow: std({ color: 0xfff1cf, emissive: 0xffd99a, emissiveIntensity: 0.9, roughness: 0.4 }),
  lampPole: std({ color: 0x7d8388, roughness: 0.6, metalness: 0.45 }),
  water: std({
    map: TEX.water, normalMap: TEX_NRM.water, normalScale: new THREE.Vector2(0.6, 0.6), color: 0xcfe4e6,
    roughness: 0.5, metalness: 0.0,
    transparent: true, opacity: 0.95, envMapIntensity: 0.08,
  }),
};

// ──────────────── HMR disposal ────────────────
function _collectTextures(v, sink) {
  if (!v) return;
  if (v.isTexture) { sink.add(v); return; }
  if (Array.isArray(v)) { for (const item of v) _collectTextures(item, sink); return; }
  if (typeof v === 'object' && !v.isMaterial && typeof v.dispose !== 'function') {
    for (const k of Object.keys(v)) _collectTextures(v[k], sink);
  }
}

function _collectMaterials(v, sink) {
  if (!v) return;
  if (Array.isArray(v)) { for (const item of v) _collectMaterials(item, sink); return; }
  if (v.isTexture) return;
  if (typeof v.dispose === 'function') sink.add(v);
}

function dispose() {
  const texs = new Set();
  for (const t of _owtCreatedTextures) { try { if (t && t.isTexture) texs.add(t); } catch (err) {} }
  try { for (const v of Object.values(TEX)) _collectTextures(v, texs); } catch (err) {}
  try { for (const v of Object.values(TEX_REAL)) _collectTextures(v, texs); } catch (err) {}
  try { for (const v of Object.values(TEX_NRM)) _collectTextures(v, texs); } catch (err) {}
  try { if (typeof contactShadowTex !== 'undefined' && contactShadowTex && contactShadowTex.isTexture) texs.add(contactShadowTex); } catch (err) {}
  const mats = new Set();
  try { for (const v of Object.values(MATS)) _collectMaterials(v, mats); } catch (err) {}
  for (const m of mats) { try { m.dispose(); } catch (err) {} }
  for (const t of texs) { try { t.dispose(); } catch (err) {} }
  _owtCreatedTextures.length = 0;
}

registerHmrModule('OpenWorldTextures', { dispose, sharedUniforms: null });
