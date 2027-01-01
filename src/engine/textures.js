// Procedural canvas PBR textures (colour + bump).
// Extracted from the original single-file campus application.
import { recycleHmrModule, registerHmrModule } from './hmrState.js';

recycleHmrModule('Textures');

const _hmrTextures = [];
    // =========================================================================
    // 3. HIGH-DETAIL PROCEDURAL PBR TEXTURES (COLOR + BUMP)
    // =========================================================================
    function _texNoise(grid, seed) {
      const g = new Float32Array(grid * grid);
      let sd = seed >>> 0;
      const rand = () => { sd = (sd + 0x6D2B79F5) >>> 0; let t = Math.imul(sd ^ (sd >>> 15), sd | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      for (let i = 0; i < g.length; i++) g[i] = rand();
      return (u, v) => {
        const x = u * grid, y = v * grid;
        const x0 = Math.floor(x), y0 = Math.floor(y);
        let tx = x - x0, ty = y - y0;
        tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
        const i0 = ((x0 % grid) + grid) % grid, i1 = (i0 + 1) % grid;
        const j0 = ((y0 % grid) + grid) % grid, j1 = (j0 + 1) % grid;
        const a = g[j0 * grid + i0], b0 = g[j0 * grid + i1], c0 = g[j1 * grid + i0], d0 = g[j1 * grid + i1];
        const top = a + (b0 - a) * tx, bot = c0 + (d0 - c0) * tx;
        return top + (bot - top) * ty;
      };
    }
    function _sealCanvasTex(canvas, repeatX, repeatY, srgb = true) {
      const t = new THREE.CanvasTexture(canvas);
      _hmrTextures.push(t);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      if (srgb) t.encoding = THREE.sRGBEncoding;
      t.repeat.set(repeatX, repeatY);
      t.anisotropy = 8;
      return t;
    }

    // ---- Stucco / plaster: multi-scale mottling, rain streaks, hairline cracks
    export function createPlasterTex(hex, variance = 20) {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = b.height = S;
      const bCtx = b.getContext('2d');
      const col = new THREE.Color(hex);
      const r0 = col.r * 255, g0 = col.g * 255, b0 = col.b * 255;
      const nLow = _texNoise(5, 1103), nMid = _texNoise(17, 2207), nFine = _texNoise(79, 3319);
      const img = ctx.createImageData(S, S), bmp = bCtx.createImageData(S, S);
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const u = x / S, v = y / S, i = (y * S + x) * 4;
          const low = nLow(u, v), mid = nMid(u, v), fine = nFine(u, v);
          const mott = (low - 0.5) * 0.72 + (mid - 0.5) * 0.42 + (fine - 0.5) * 0.20;
          const grain = (Math.random() - 0.5) * variance * 0.42;
          const warm = (low - 0.5) * 7;
          img.data[i] = Math.min(255, Math.max(0, r0 + mott * 34 + grain + warm));
          img.data[i + 1] = Math.min(255, Math.max(0, g0 + mott * 31 + grain * 0.86 + warm * 0.4));
          img.data[i + 2] = Math.min(255, Math.max(0, b0 + mott * 27 + grain * 0.8 - warm * 0.5));
          img.data[i + 3] = 255;
          const bv = Math.min(255, Math.max(0, 128 + mott * 80 + (fine - 0.5) * 46 + (Math.random() - 0.5) * 18));
          bmp.data[i] = bmp.data[i + 1] = bmp.data[i + 2] = bv; bmp.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0); bCtx.putImageData(bmp, 0, 0);
      // soft vertical rain/weather streaks (kept away from tile edges so it repeats cleanly)
      for (let st = 0; st < 42; st++) {
        const x = 18 + Math.random() * (S - 44), y = 10 + Math.random() * (S - 190);
        const w = 2 + Math.random() * 9, len = 55 + Math.random() * 140;
        const gr = ctx.createLinearGradient(x, y, x, y + len);
        const dark = Math.random() < 0.72;
        gr.addColorStop(0, dark ? 'rgba(64,52,38,0)' : 'rgba(255,250,240,0)');
        gr.addColorStop(0.18, dark ? 'rgba(64,52,38,0.085)' : 'rgba(255,250,240,0.10)');
        gr.addColorStop(1, dark ? 'rgba(64,52,38,0)' : 'rgba(255,250,240,0)');
        ctx.fillStyle = gr; ctx.fillRect(x, y, w, len);
        const gb = bCtx.createLinearGradient(x, y, x, y + len);
        gb.addColorStop(0, 'rgba(70,70,70,0)'); gb.addColorStop(0.2, 'rgba(70,70,70,0.22)'); gb.addColorStop(1, 'rgba(70,70,70,0)');
        bCtx.fillStyle = gb; bCtx.fillRect(x, y, w, len);
      }
      // pitting / small chips
      for (let k = 0; k < 130; k++) {
        const x = 10 + Math.random() * (S - 20), y = 10 + Math.random() * (S - 20), r = 0.6 + Math.random() * 1.8;
        ctx.fillStyle = 'rgba(78,64,48,' + (0.06 + Math.random() * 0.09).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
      // hairline cracks
      ctx.lineWidth = 0.8; ctx.lineCap = 'round';
      for (let cr = 0; cr < 4; cr++) {
        let x = 30 + Math.random() * (S - 60), y = 20 + Math.random() * 80;
        ctx.strokeStyle = 'rgba(66,54,42,0.16)'; ctx.beginPath(); ctx.moveTo(x, y);
        for (let k = 0; k < 28; k++) { x += (Math.random() - 0.5) * 22; y += 5 + Math.random() * 11; ctx.lineTo(x, y); }
        ctx.stroke();
      }
      const map = new THREE.CanvasTexture(c); _hmrTextures.push(map);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(3, 2); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b); _hmrTextures.push(bumpMap);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(3, 2); bumpMap.anisotropy = 4;
      return { map, bumpMap };
    }

    // ---- Barrel clay roof tiles: convex highlights, overlap shadows, moss
    export function createClayTileTex(rx = 8, ry = 4) {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = b.height = S;
      const bCtx = b.getContext('2d');
      const cols = 14, rows = 18, cw = S / cols, rh = S / rows;
      ctx.fillStyle = '#3a1a10'; ctx.fillRect(0, 0, S, S);
      bCtx.fillStyle = '#181818'; bCtx.fillRect(0, 0, S, S);
      for (let r = 0; r < rows; r++) {
        for (let cl = 0; cl < cols; cl++) {
          const x = cl * cw, y = r * rh, d = (Math.random() - 0.5) * 26;
          const hueShift = Math.random();
          const R = 164 + d + hueShift * 20, G = 82 + d * 0.62 + hueShift * 10, B = 50 + d * 0.45;
          const gr = ctx.createLinearGradient(x, y, x + cw, y);
          gr.addColorStop(0, 'rgb(' + Math.round(R * 0.46) + ',' + Math.round(G * 0.44) + ',' + Math.round(B * 0.42) + ')');
          gr.addColorStop(0.30, 'rgb(' + Math.round(R * 1.04) + ',' + Math.round(G * 1.02) + ',' + Math.round(B) + ')');
          gr.addColorStop(0.52, 'rgb(' + Math.round(R * 1.16) + ',' + Math.round(G * 1.1) + ',' + Math.round(B * 1.05) + ')');
          gr.addColorStop(0.80, 'rgb(' + Math.round(R * 0.78) + ',' + Math.round(G * 0.74) + ',' + Math.round(B * 0.70) + ')');
          gr.addColorStop(1, 'rgb(' + Math.round(R * 0.42) + ',' + Math.round(G * 0.40) + ',' + Math.round(B * 0.38) + ')');
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.moveTo(x, y + rh);
          ctx.lineTo(x, y + rh * 0.35);
          ctx.quadraticCurveTo(x + cw * 0.5, y - rh * 0.38, x + cw, y + rh * 0.35);
          ctx.lineTo(x + cw, y + rh);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(24,9,4,0.55)';
          ctx.fillRect(x, y + rh - 3.2, cw, 3.2);
          // stray lichen / weathering spots on some tiles
          if (Math.random() < 0.16) {
            ctx.fillStyle = Math.random() < 0.5 ? 'rgba(82,92,52,0.35)' : 'rgba(226,196,150,0.25)';
            ctx.beginPath(); ctx.ellipse(x + cw * (0.25 + Math.random() * 0.5), y + rh * (0.45 + Math.random() * 0.4), 2 + Math.random() * 3, 1.2 + Math.random() * 2, Math.random() * 3, 0, 6.283); ctx.fill();
          }
          const bg = bCtx.createLinearGradient(x, y, x + cw, y);
          bg.addColorStop(0, '#1c1c1c'); bg.addColorStop(0.45, '#f2f2f2'); bg.addColorStop(0.75, '#b8b8b8'); bg.addColorStop(1, '#151515');
          bCtx.fillStyle = bg;
          bCtx.beginPath();
          bCtx.moveTo(x, y + rh); bCtx.lineTo(x, y + rh * 0.35);
          bCtx.quadraticCurveTo(x + cw * 0.5, y - rh * 0.38, x + cw, y + rh * 0.35);
          bCtx.lineTo(x + cw, y + rh); bCtx.closePath(); bCtx.fill();
          bCtx.fillStyle = '#0c0c0c'; bCtx.fillRect(x, y + rh - 4, cw, 4);
        }
      }
      const map = new THREE.CanvasTexture(c); _hmrTextures.push(map);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(rx, ry); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b); _hmrTextures.push(bumpMap);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(rx, ry); bumpMap.anisotropy = 4;
      return { map, bumpMap };
    }

    // ---- Stone block pavers with bevelled edges, joints and fine aggregate
    export function createPaverTex() {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = b.height = S;
      const bCtx = b.getContext('2d');
      ctx.fillStyle = '#3c3731'; ctx.fillRect(0, 0, S, S);
      bCtx.fillStyle = '#101010'; bCtx.fillRect(0, 0, S, S);
      const bw = 64, bh = 32, cols = S / bw;
      for (let r = 0; r < S / bh; r++) {
        for (let cl = 0; cl < cols; cl++) {
          const x = cl * bw - (r % 2 ? bw / 2 : 0), y = r * bh;
          const v = Math.round((Math.random() - 0.5) * 30);
          const warm = Math.random() * 16;
          const base = [166 + v + warm, 132 + v * 0.8 + warm * 0.5, 108 + v * 0.62 + warm * 0.25];
          const gx = x + 2, gy = y + 2, gw = bw - 4, gh = bh - 4;
          const gr = ctx.createLinearGradient(gx, gy, gx + gw, gy + gh);
          gr.addColorStop(0, 'rgb(' + Math.round(base[0] * 1.13) + ',' + Math.round(base[1] * 1.12) + ',' + Math.round(base[2] * 1.10) + ')');
          gr.addColorStop(0.45, 'rgb(' + base.map(n => Math.round(n * 0.98)).join(',') + ')');
          gr.addColorStop(1, 'rgb(' + Math.round(base[0] * 0.80) + ',' + Math.round(base[1] * 0.79) + ',' + Math.round(base[2] * 0.78) + ')');
          ctx.fillStyle = gr; ctx.fillRect(gx, gy, gw, gh);
          // aggregate speckles
          for (let k = 0; k < 14; k++) {
            const px = gx + Math.random() * gw, py = gy + Math.random() * gh;
            const lightDot = Math.random() < 0.5;
            ctx.fillStyle = lightDot ? 'rgba(245,235,220,0.16)' : 'rgba(40,34,28,0.15)';
            ctx.fillRect(px, py, 1 + Math.random() * 2, 1 + Math.random() * 2);
          }
          // bevel highlight top & left
          ctx.fillStyle = 'rgba(255,246,232,0.22)'; ctx.fillRect(gx, gy, gw, 1.6); ctx.fillRect(gx, gy, 1.6, gh);
          const bgr = bCtx.createLinearGradient(gx, gy, gx + gw, gy + gh);
          bgr.addColorStop(0, '#e8e8e8'); bgr.addColorStop(0.5, '#c4c4c4'); bgr.addColorStop(1, '#8a8a8a');
          bCtx.fillStyle = bgr; bCtx.fillRect(gx, gy, gw, gh);
        }
      }
      // subtle dirt/moss in joints
      for (let k = 0; k < 40; k++) {
        const x = Math.random() * S, y = Math.random() * S;
        ctx.fillStyle = 'rgba(52,66,34,' + (0.08 + Math.random() * 0.12).toFixed(3) + ')';
        ctx.beginPath(); ctx.ellipse(x, y, 3 + Math.random() * 7, 1.5 + Math.random() * 2.5, Math.random() * 3, 0, 6.283); ctx.fill();
      }
      const map = new THREE.CanvasTexture(c); _hmrTextures.push(map);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(8, 8); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b); _hmrTextures.push(bumpMap);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(8, 8); bumpMap.anisotropy = 4;
      return { map, bumpMap };
    }

    export function createGrassTex(rx = 28, ry = 28) {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = b.height = S;
      const bCtx = b.getContext('2d');
      // Seamless low-frequency mottling from periodic value noise.
      function periodicField(grid, seed) {
        const g = new Float32Array(grid * grid);
        let s = seed >>> 0;
        const rand = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
        for (let i = 0; i < g.length; i++) g[i] = rand();
        return (u, v) => {
          const x = u * grid, y = v * grid;
          const x0 = Math.floor(x), y0 = Math.floor(y);
          let tx = x - x0, ty = y - y0;
          tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
          const i0 = ((x0 % grid) + grid) % grid, i1 = (i0 + 1) % grid;
          const j0 = ((y0 % grid) + grid) % grid, j1 = (j0 + 1) % grid;
          const a = g[j0 * grid + i0], b0 = g[j0 * grid + i1], c0 = g[j1 * grid + i0], d0 = g[j1 * grid + i1];
          const top = a + (b0 - a) * tx, bot = c0 + (d0 - c0) * tx;
          return top + (bot - top) * ty;
        };
      }
      const n1 = periodicField(7, 7101), n2 = periodicField(19, 1907), n3 = periodicField(47, 4711);
      const mapImg = ctx.createImageData(S, S), bumpImg = bCtx.createImageData(S, S);
      const dm = mapImg.data, db = bumpImg.data;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const u = x / S, v = y / S;
          const low = n1(u, v), mid = n2(u, v), fine = n3(u, v);
          const f = low * 0.55 + mid * 0.3 + fine * 0.15;
          const idx = (y * S + x) * 4;
          // Deep tropical lawn base with warm/cool clumps and fine grain.
          dm[idx] = Math.round(32 + f * 26 + fine * 7);
          dm[idx + 1] = Math.round(78 + f * 46 + low * 12);
          dm[idx + 2] = Math.round(27 + f * 20 + (1 - low) * 6);
          dm[idx + 3] = 255;
          const bv = Math.round(90 + f * 74 + (fine - 0.5) * 44);
          db[idx] = bv; db[idx + 1] = bv; db[idx + 2] = bv; db[idx + 3] = 255;
        }
      }
      ctx.putImageData(mapImg, 0, 0); bCtx.putImageData(bumpImg, 0, 0);
      // Thousands of curved blades, each wrapped across the borders so the tile is seamless.
      let seed = 0x9e3779b9;
      const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      for (let i = 0; i < 5200; i++) {
        const x = rand() * S, y = rand() * S;
        const len = 5 + rand() * 13;
        const ang = -Math.PI / 2 + (rand() - 0.5) * 2.1;
        const bend = (rand() - 0.5) * len * 0.8;
        const w = 0.9 + rand() * 1.5;
        const lush = rand(), light = 0.72 + rand() * 0.36;
        const rCol = Math.round((26 + lush * 44 + rand() * 10) * light);
        const gCol = Math.round((70 + lush * 68 + rand() * 18) * light);
        const bCol = Math.round((22 + lush * 28 + rand() * 8) * light);
        ctx.strokeStyle = `rgba(${rCol},${gCol},${bCol},${(0.55 + rand() * 0.35).toFixed(2)})`;
        ctx.lineWidth = w; ctx.lineCap = 'round';
        const bTone = 110 + Math.round(rand() * 110);
        bCtx.strokeStyle = `rgba(${bTone},${bTone},${bTone},0.8)`;
        bCtx.lineWidth = w; bCtx.lineCap = 'round';
        const dx1 = Math.cos(ang) * len + bend, dy1 = Math.sin(ang) * len;
        const cx = Math.cos(ang) * len * 0.5 + bend * 0.25, cy = Math.sin(ang) * len * 0.5;
        for (let ox = -S; ox <= S; ox += S) {
          for (let oy = -S; oy <= S; oy += S) {
            const px = x + ox, py = y + oy;
            if (px < -32 || px > S + 32 || py < -32 || py > S + 32) continue;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + cx, py + cy, px + dx1, py + dy1); ctx.stroke();
            bCtx.beginPath(); bCtx.moveTo(px, py); bCtx.quadraticCurveTo(px + cx, py + cy, px + dx1, py + dy1); bCtx.stroke();
          }
        }
      }
      const map = new THREE.CanvasTexture(c); _hmrTextures.push(map);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(rx, ry);
      map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b); _hmrTextures.push(bumpMap);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(rx, ry);
      bumpMap.anisotropy = 4;
      return { map, bumpMap };
    }

    // ---- Asphalt: aggregate, faint wheel-track wear, sealed cracks, oil stains
    export function createAsphaltTex() {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = b.height = S;
      const bCtx = b.getContext('2d');
      const nLow = _texNoise(6, 5501), nMid = _texNoise(23, 6101);
      const img = ctx.createImageData(S, S), bmp = bCtx.createImageData(S, S);
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const u = x / S, v = y / S, i = (y * S + x) * 4;
          const low = nLow(u, v), mid = nMid(u, v);
          const track = Math.exp(-Math.pow((u - 0.29) / 0.075, 2)) + Math.exp(-Math.pow((u - 0.71) / 0.075, 2));
          const base = 84 + (low - 0.5) * 16 + (mid - 0.5) * 10 - track * 11;
          const g = (Math.random() - 0.5) * 12;
          img.data[i] = Math.max(0, Math.min(255, base + g - 1));
          img.data[i + 1] = Math.max(0, Math.min(255, base + 1 + g));
          img.data[i + 2] = Math.max(0, Math.min(255, base + 4 + g * 1.05));
          img.data[i + 3] = 255;
          const bv = Math.max(0, Math.min(255, 118 + (Math.random() - 0.5) * 110 + (mid - 0.5) * 36 - track * 10));
          bmp.data[i] = bmp.data[i + 1] = bmp.data[i + 2] = bv; bmp.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0); bCtx.putImageData(bmp, 0, 0);
      // exposed aggregate flecks
      for (let k = 0; k < 2600; k++) {
        const x = Math.random() * S, y = Math.random() * S, s = 0.7 + Math.random() * 1.8;
        const light = Math.random() < 0.55;
        ctx.fillStyle = light ? 'rgba(150,146,138,' + (0.10 + Math.random() * 0.20).toFixed(2) + ')' : 'rgba(12,12,14,' + (0.18 + Math.random() * 0.25).toFixed(2) + ')';
        ctx.fillRect(x, y, s, s);
      }
      // sealed hairline cracks
      ctx.lineCap = 'round';
      for (let cr = 0; cr < 3; cr++) {
        let x = 30 + Math.random() * (S - 60), y = 10;
        ctx.strokeStyle = 'rgba(10,10,12,0.45)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y);
        while (y < S - 10) { x += (Math.random() - 0.5) * 26; y += 14 + Math.random() * 26; ctx.lineTo(x, y); }
        ctx.stroke();
      }
      // oil drip blotches
      for (let k = 0; k < 3; k++) {
        const x = 60 + Math.random() * (S - 120), y = 60 + Math.random() * (S - 120), r = 22 + Math.random() * 32;
        const gr = ctx.createRadialGradient(x, y, 2, x, y, r);
        gr.addColorStop(0, 'rgba(8,8,10,0.22)'); gr.addColorStop(1, 'rgba(8,8,10,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
      const map = new THREE.CanvasTexture(c); _hmrTextures.push(map);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(1, 1); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b); _hmrTextures.push(bumpMap);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(1, 1); bumpMap.anisotropy = 4;
      return { map, bumpMap };
    }

    // ---- Window glazing: sky-reflecting glass, panes & frame + night glow map
    export function createWindowTex() {
      const S = 256;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const e = document.createElement('canvas'); e.width = e.height = S;
      const eCtx = e.getContext('2d');
      // glass base
      const gr = ctx.createLinearGradient(0, 0, 0, S);
      gr.addColorStop(0, '#7d9bb2'); gr.addColorStop(0.32, '#456275'); gr.addColorStop(0.68, '#22343f'); gr.addColorStop(1, '#131e26');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, S, S);
      // mullions 2 x 2 panes
      ctx.fillStyle = '#26221f';
      ctx.fillRect(0, 0, S, 15); ctx.fillRect(0, S - 15, S, 15); ctx.fillRect(0, 0, 15, S); ctx.fillRect(S - 15, 0, 15, S);
      ctx.fillRect(S / 2 - 5, 0, 10, S); ctx.fillRect(0, S / 2 - 5, S, 10);
      // frame bevel light catch
      ctx.fillStyle = 'rgba(255,235,205,0.16)';
      ctx.fillRect(15, 15, S - 30, 2); ctx.fillRect(15, 15, 2, S - 30);
      ctx.fillRect(S / 2 + 5, 15, 2, S - 30);
      // reflection diagonals & faint blinds per pane
      for (let p = 0; p < 4; p++) {
        const px = (p % 2) * S / 2 + 15, py = Math.floor(p / 2) * S / 2 + 15, pw = S / 2 - 25, ph = S / 2 - 20;
        ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
        const dg = ctx.createLinearGradient(px, py, px + pw, py + ph);
        dg.addColorStop(0.0, 'rgba(210,235,250,0.0)'); dg.addColorStop(0.34, 'rgba(210,235,250,0.26)');
        dg.addColorStop(0.46, 'rgba(210,235,250,0.08)'); dg.addColorStop(0.6, 'rgba(255,255,255,0.16)'); dg.addColorStop(0.72, 'rgba(255,255,255,0)');
        ctx.fillStyle = dg; ctx.fillRect(px, py, pw, ph);
        // blinds / interior slats
        if (p === 1 || p === 2) {
          ctx.strokeStyle = 'rgba(20,24,28,0.22)'; ctx.lineWidth = 1;
          for (let b = 6; b < ph; b += 6) { ctx.beginPath(); ctx.moveTo(px, py + b); ctx.lineTo(px + pw, py + b); ctx.stroke(); }
        }
        // lower interior darkening
        const lg = ctx.createLinearGradient(px, py + ph * 0.55, px, py + ph);
        lg.addColorStop(0, 'rgba(6,10,14,0)'); lg.addColorStop(1, 'rgba(6,10,14,0.45)');
        ctx.fillStyle = lg; ctx.fillRect(px, py + ph * 0.55, pw, ph * 0.45);
        // grime in corners
        const cg = ctx.createRadialGradient(px + pw * 0.5, py + ph * 0.5, ph * 0.2, px + pw * 0.5, py + ph * 0.5, ph * (0.75 + (p % 2) * 0.2));
        cg.addColorStop(0, 'rgba(40,46,42,0)'); cg.addColorStop(1, 'rgba(40,46,42,0.20)');
        ctx.fillStyle = cg; ctx.fillRect(px, py, pw, ph);
        ctx.restore();
      }
      // emissive map: warm lit panes (some dark), frames stay black
      eCtx.fillStyle = '#000'; eCtx.fillRect(0, 0, S, S);
      const lit = [1, 1, 0, 1]; // deterministic: 3 of 4 panes lit, one dark room
      for (let p = 0; p < 4; p++) {
        if (!lit[p]) continue;
        const px = (p % 2) * S / 2 + 15, py = Math.floor(p / 2) * S / 2 + 15, pw = S / 2 - 25, ph = S / 2 - 20;
        const eg = eCtx.createLinearGradient(px, py, px, py + ph);
        const warmA = p === 2 ? '#ffb867' : (p === 1 ? '#ffd9a1' : '#ffe2b5');
        const warmB = p === 2 ? '#e08b3a' : (p === 1 ? '#f0b56a' : '#e9ad63');
        eg.addColorStop(0, warmA); eg.addColorStop(0.55, warmB); eg.addColorStop(1, '#8a5426');
        eCtx.fillStyle = eg; eCtx.fillRect(px, py, pw, ph);
        // soft dark curtain/blinds silhouette in the glow
        eCtx.fillStyle = 'rgba(52,28,10,0.42)';
        eCtx.fillRect(px, py, pw * 0.16, ph); eCtx.fillRect(px + pw * 0.86, py, pw * 0.14, ph);
        eCtx.fillStyle = 'rgba(64,34,12,0.28)'; eCtx.fillRect(px, py + ph * 0.62, pw, ph * 0.38);
      }
      // keep frames dark in emissive
      eCtx.fillStyle = '#000';
      eCtx.fillRect(0, 0, S, 15); eCtx.fillRect(0, S - 15, S, 15); eCtx.fillRect(0, 0, 15, S); eCtx.fillRect(S - 15, 0, 15, S);
      eCtx.fillRect(S / 2 - 5, 0, 10, S); eCtx.fillRect(0, S / 2 - 5, S, 10);
      const map = new THREE.CanvasTexture(c); _hmrTextures.push(map);
      map.encoding = THREE.sRGBEncoding; map.anisotropy = 4;
      const emissiveMap = new THREE.CanvasTexture(e); _hmrTextures.push(emissiveMap);
      emissiveMap.encoding = THREE.sRGBEncoding;
      return { map, emissiveMap };
    }

    // ---- Dark timber / varnished wood with grain, knots and plank joints
    export function createWoodTex() {
      const S = 256;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = c.height = S;
      const bCtx = b.getContext('2d');
      ctx.fillStyle = '#3d2416'; ctx.fillRect(0, 0, S, S);
      bCtx.fillStyle = '#909090'; bCtx.fillRect(0, 0, S, S);
      for (let k = 0; k < 190; k++) {
        const x = Math.random() * S, w = 0.7 + Math.random() * 2.6, dark = Math.random() < 0.6;
        const col = dark ? 'rgba(22,11,5,' + (0.12 + Math.random() * 0.24).toFixed(2) + ')' : 'rgba(140,92,52,' + (0.10 + Math.random() * 0.22).toFixed(2) + ')';
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
        let px = x; ctx.moveTo(px, 0);
        for (let y = 0; y <= S; y += 16) { px = x + Math.sin(y * 0.045 + k * 1.7) * (2 + Math.random() * 5); ctx.lineTo(px, y); }
        ctx.stroke();
        bCtx.strokeStyle = dark ? 'rgba(40,40,40,0.5)' : 'rgba(220,220,220,0.4)'; bCtx.lineWidth = w; bCtx.beginPath();
        px = x; bCtx.moveTo(px, 0);
        for (let y = 0; y <= S; y += 16) { px = x + Math.sin(y * 0.045 + k * 1.7) * (2 + Math.random() * 5); bCtx.lineTo(px, y); }
        bCtx.stroke();
      }
      for (let kn = 0; kn < 4; kn++) {
        const x = 30 + Math.random() * (S - 60), y = 30 + Math.random() * (S - 60);
        for (let r = 12; r > 1; r -= 2.4) {
          ctx.strokeStyle = 'rgba(22,10,4,0.5)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.ellipse(x, y, r * 0.62, r * 1.3, 0.2, 0, 6.283); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(18,8,3,0.75)'; ctx.beginPath(); ctx.ellipse(x, y, 3, 5, 0.2, 0, 6.283); ctx.fill();
      }
      // plank joints vertically
      for (let x = 0; x < S; x += 64) {
        ctx.fillStyle = 'rgba(12,7,4,0.72)'; ctx.fillRect(x, 0, 2.5, S);
        ctx.fillStyle = 'rgba(130,88,52,0.22)'; ctx.fillRect(x + 2.5, 0, 1.5, S);
        bCtx.fillStyle = '#1c1c1c'; bCtx.fillRect(x, 0, 2.5, S);
      }
      const map = new THREE.CanvasTexture(c); _hmrTextures.push(map);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(1, 1); map.anisotropy = 4;
      const bumpMap = new THREE.CanvasTexture(b); _hmrTextures.push(bumpMap);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(1, 1);
      return { map, bumpMap };
    }

    // ---- Standing-seam zinc/aluminium roof sheet with weathering
    export function createMetalRoofTex() {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = c.height = S;
      const bCtx = b.getContext('2d');
      const nLow = _texNoise(6, 8101), nMid = _texNoise(29, 8209);
      const img = ctx.createImageData(S, S), bmp = bCtx.createImageData(S, S);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const u = x / S, v = y / S, i = (y * S + x) * 4;
        const low = nLow(u, v), mid = nMid(u, v);
        const seam = Math.abs(((u * 8) % 1) - 0.5);
        const rib = seam > 0.47 ? 0.62 : (seam > 0.40 ? 1.12 : 1.0);
        const base = (204 + (low - 0.5) * 26 + (mid - 0.5) * 16) * rib;
        img.data[i] = Math.max(0, Math.min(255, base - 2)); img.data[i + 1] = Math.max(0, Math.min(255, base + 1));
        img.data[i + 2] = Math.max(0, Math.min(255, base + 3)); img.data[i + 3] = 255;
        const bv = Math.max(0, Math.min(255, rib > 1.05 ? 245 : (rib < 0.8 ? 95 : 140 + (mid - 0.5) * 28)));
        bmp.data[i] = bmp.data[i + 1] = bmp.data[i + 2] = bv; bmp.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0); bCtx.putImageData(bmp, 0, 0);
      // grime streaks and rust speckles near seams
      for (let k = 0; k < 34; k++) {
        const x = Math.random() * S, y = Math.random() * S * 0.7, len = 60 + Math.random() * 150;
        const gr = ctx.createLinearGradient(x, y, x, y + len);
        gr.addColorStop(0, 'rgba(96,88,72,0.16)'); gr.addColorStop(1, 'rgba(96,88,72,0)');
        ctx.fillStyle = gr; ctx.fillRect(x, y, 2 + Math.random() * 5, len);
      }
      for (let k = 0; k < 60; k++) {
        ctx.fillStyle = 'rgba(128,74,38,' + (0.12 + Math.random() * 0.25).toFixed(2) + ')';
        ctx.fillRect(Math.random() * S, Math.random() * S, 1 + Math.random() * 2.5, 1 + Math.random() * 2.5);
      }
      const map = new THREE.CanvasTexture(c); _hmrTextures.push(map);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(0.22, 0.22); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b); _hmrTextures.push(bumpMap);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(0.22, 0.22); bumpMap.anisotropy = 4;
      return { map, bumpMap };
    }

    // ---- Weathered board-formed concrete / stone plinths
    export function createConcreteTex() {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = c.height = S;
      const bCtx = b.getContext('2d');
      const nLow = _texNoise(5, 9103), nMid = _texNoise(19, 9209), nFine = _texNoise(67, 9311);
      const img = ctx.createImageData(S, S), bmp = bCtx.createImageData(S, S);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const u = x / S, v = y / S, i = (y * S + x) * 4;
        const low = nLow(u, v), mid = nMid(u, v), fine = nFine(u, v);
        const mott = (low - 0.5) * 0.7 + (mid - 0.5) * 0.42 + (fine - 0.5) * 0.26;
        const base = 186 + mott * 36 + (Math.random() - 0.5) * 11;
        img.data[i] = Math.max(0, Math.min(255, base + 4)); img.data[i + 1] = Math.max(0, Math.min(255, base)); img.data[i + 2] = Math.max(0, Math.min(255, base - 6)); img.data[i + 3] = 255;
        const bv = Math.max(0, Math.min(255, 128 + mott * 84 + (Math.random() - 0.5) * 34));
        bmp.data[i] = bmp.data[i + 1] = bmp.data[i + 2] = bv; bmp.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0); bCtx.putImageData(bmp, 0, 0);
      for (let k = 0; k < 280; k++) {
        const r = 0.7 + Math.random() * 2.2;
        ctx.fillStyle = 'rgba(66,58,48,' + (0.08 + Math.random() * 0.16).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(Math.random() * S, Math.random() * S, r, 0, 6.283); ctx.fill();
      }
      for (let k = 0; k < 9; k++) {
        const x = Math.random() * S;
        const gr = ctx.createLinearGradient(0, 0, 0, S);
        gr.addColorStop(0, 'rgba(62,54,42,0.10)'); gr.addColorStop(0.6, 'rgba(62,54,42,0.03)'); gr.addColorStop(1, 'rgba(62,54,42,0)');
        ctx.fillStyle = gr; ctx.fillRect(x, 0, 4 + Math.random() * 20, S);
      }
      const map = new THREE.CanvasTexture(c); _hmrTextures.push(map);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(2, 2); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b); _hmrTextures.push(bumpMap);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(2, 2);
      return { map, bumpMap };
    }

    // ---- Tree bark: fibrous ridges, lichen bloom
    export function createBarkTex() {
      const W = 256, H = 512;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = W; b.height = H;
      const bCtx = b.getContext('2d');
      ctx.fillStyle = '#6a4a34'; ctx.fillRect(0, 0, W, H);
      bCtx.fillStyle = '#808080'; bCtx.fillRect(0, 0, W, H);
      const nLow = _texNoise(4, 1201), nMid = _texNoise(13, 1303);
      for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
        const n = (nLow(x / W, y / H) - 0.5) * 30 + (nMid(x / W, y / H) - 0.5) * 20;
        ctx.fillStyle = 'rgba(' + Math.round(n + 110) + ',' + Math.round(n + 82) + ',' + Math.round(n + 60) + ',0.14)';
        ctx.fillRect(x, y, 2, 2);
      }
      for (let k = 0; k < 150; k++) {
        const x = Math.random() * W, w = 1.2 + Math.random() * 5, dark = Math.random() < 0.58;
        const amp = 3 + Math.random() * 9, ph = Math.random() * 6.28, fr = 0.012 + Math.random() * 0.02;
        ctx.strokeStyle = dark ? 'rgba(30,19,12,' + (0.35 + Math.random() * 0.35).toFixed(2) + ')' : 'rgba(168,136,104,' + (0.20 + Math.random() * 0.28).toFixed(2) + ')';
        ctx.lineWidth = w; ctx.beginPath();
        for (let y = 0; y <= H; y += 16) {
          const px = x + Math.sin(y * fr + ph) * amp;
          if (y === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
        }
        ctx.stroke();
        bCtx.strokeStyle = dark ? 'rgba(20,20,20,0.6)' : 'rgba(235,235,235,0.5)';
        bCtx.lineWidth = w; bCtx.beginPath();
        for (let y = 0; y <= H; y += 16) {
          const px = x + Math.sin(y * fr + ph) * amp;
          if (y === 0) bCtx.moveTo(px, y); else bCtx.lineTo(px, y);
        }
        bCtx.stroke();
      }
      // lichen / moss patches
      for (let k = 0; k < 26; k++) {
        const x = Math.random() * W, y = Math.random() * H, r = 6 + Math.random() * 18;
        const gr = ctx.createRadialGradient(x, y, 1, x, y, r);
        const green = Math.random() < 0.6;
        gr.addColorStop(0, green ? 'rgba(108,126,84,0.34)' : 'rgba(196,192,170,0.28)');
        gr.addColorStop(1, green ? 'rgba(108,126,84,0)' : 'rgba(196,192,170,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
      const map = new THREE.CanvasTexture(c); _hmrTextures.push(map);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(2, 2); map.anisotropy = 4;
      const bumpMap = new THREE.CanvasTexture(b); _hmrTextures.push(bumpMap);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(2, 2);
      return { map, bumpMap };
    }

    // ---- Leafy canopy texture: dappled foliage clumps for tree crowns
    export function createFoliageTex() {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = c.height = S;
      const bCtx = b.getContext('2d');
      const nLow = _texNoise(5, 1411), nMid = _texNoise(17, 1511), nFine = _texNoise(53, 1613);
      const img = ctx.createImageData(S, S), bmp = bCtx.createImageData(S, S);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const u = x / S, v = y / S, i = (y * S + x) * 4;
        const low = nLow(u, v), mid = nMid(u, v), fine = nFine(u, v);
        const f = low * 0.42 + mid * 0.36 + fine * 0.22;
        const sh = 0.62 + f * 0.62; // 0.62..1.24
        img.data[i] = Math.max(0, Math.min(255, 190 * sh));
        img.data[i + 1] = Math.max(0, Math.min(255, 206 * sh));
        img.data[i + 2] = Math.max(0, Math.min(255, 172 * sh)); img.data[i + 3] = 255;
        const bv = Math.max(0, Math.min(255, 70 + f * 150 + (fine - 0.5) * 60));
        bmp.data[i] = bmp.data[i + 1] = bmp.data[i + 2] = bv; bmp.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0); bCtx.putImageData(bmp, 0, 0);
      // thousands of small leaf daubs (wrapped for seamless tiling)
      let sd = 0x1f3d5b79;
      const rand = () => { sd = (sd + 0x6D2B79F5) >>> 0; let t = Math.imul(sd ^ (sd >>> 15), sd | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      for (let k = 0; k < 3600; k++) {
        const x = rand() * S, y = rand() * S, a = rand() * 6.283, l = 3 + rand() * 7, w = 1.3 + rand() * 2.6;
        const light = rand() < 0.46;
        ctx.fillStyle = light ? 'rgba(236,244,208,' + (0.20 + rand() * 0.34).toFixed(2) + ')' : 'rgba(44,58,34,' + (0.20 + rand() * 0.34).toFixed(2) + ')';
        bCtx.fillStyle = light ? 'rgba(238,238,238,0.5)' : 'rgba(26,26,26,0.5)';
        for (let ox = -S; ox <= S; ox += S) for (let oy = -S; oy <= S; oy += S) {
          const px = x + ox, py = y + oy;
          if (px < -14 || px > S + 14 || py < -14 || py > S + 14) continue;
          ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, l, w, 0, 0, 6.283); ctx.fill(); ctx.restore();
          bCtx.save(); bCtx.translate(px, py); bCtx.rotate(a); bCtx.beginPath(); bCtx.ellipse(0, 0, l, w, 0, 0, 6.283); bCtx.fill(); bCtx.restore();
        }
      }
      const map = new THREE.CanvasTexture(c); _hmrTextures.push(map);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(2, 2); map.anisotropy = 4;
      const bumpMap = new THREE.CanvasTexture(b); _hmrTextures.push(bumpMap);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(2, 2);
      return { map, bumpMap };
    }

    // ---- Cattail reed stalk: green culm with brown velvety seed head near tip
    export function createReedTex() {
      const W = 32, H = 256;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      const gr = ctx.createLinearGradient(0, 0, W, 0);
      gr.addColorStop(0, '#335a19'); gr.addColorStop(0.45, '#7fae43'); gr.addColorStop(0.62, '#6c9a36'); gr.addColorStop(1, '#2c4d16');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      for (let k = 0; k < 26; k++) {
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(20,44,10,0.18)' : 'rgba(190,225,130,0.14)';
        ctx.fillRect(Math.random() * W, 68 + Math.random() * (H - 74), 1 + Math.random() * 2, 20 + Math.random() * 70);
      }
      // brown cattail head occupying the top ~26%
      const hg = ctx.createLinearGradient(0, 4, W, 4);
      hg.addColorStop(0, '#3d2412'); hg.addColorStop(0.42, '#8a5a2f'); hg.addColorStop(0.62, '#6f4522'); hg.addColorStop(1, '#2f1b0d');
      ctx.fillStyle = hg; ctx.fillRect(3, 8, W - 6, 60);
      for (let k = 0; k < 140; k++) {
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(30,16,6,0.35)' : 'rgba(190,140,84,0.28)';
        ctx.fillRect(3 + Math.random() * (W - 6), 8 + Math.random() * 60, 1.4, 1.4);
      }
      // pale spike above head
      ctx.fillStyle = '#b59a62'; ctx.fillRect(W / 2 - 1.5, 0, 3, 9);
      const t = new THREE.CanvasTexture(c); _hmrTextures.push(t);
      t.encoding = THREE.sRGBEncoding; t.anisotropy = 2;
      return { map: t };
    }

    // ---- Bamboo culm: 4 nodes per tile, glossy green internodes, waxy rings
    export function createBambooTex() {
      const W = 128, H = 512;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = W; b.height = H;
      const bCtx = b.getContext('2d');
      // cylindrical lighting gradient across the culm
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0.0, '#34521c'); g.addColorStop(0.18, '#5b8a2e'); g.addColorStop(0.42, '#8fba4e');
      g.addColorStop(0.60, '#6a9a38'); g.addColorStop(0.84, '#446d22'); g.addColorStop(1.0, '#2b4416');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const bg = bCtx.createLinearGradient(0, 0, W, 0);
      bg.addColorStop(0, '#3a3a3a'); bg.addColorStop(0.45, '#e8e8e8'); bg.addColorStop(0.62, '#bcbcbc'); bg.addColorStop(1, '#303030');
      bCtx.fillStyle = bg; bCtx.fillRect(0, 0, W, H);
      // vertical grain & subtle mottling
      for (let k = 0; k < 90; k++) {
        const x = Math.random() * W, w = 0.7 + Math.random() * 2;
        ctx.fillStyle = Math.random() < 0.55 ? 'rgba(26,50,14,0.18)' : 'rgba(200,228,140,0.14)';
        ctx.fillRect(x, 0, w, H);
        bCtx.fillStyle = Math.random() < 0.5 ? 'rgba(30,30,30,0.28)' : 'rgba(238,238,238,0.22)';
        bCtx.fillRect(x, 0, w, H);
      }
      for (let k = 0; k < 26; k++) {
        const x = 8 + Math.random() * (W - 16), y = Math.random() * H, r = 2 + Math.random() * 5;
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(48,62,24,0.16)' : 'rgba(196,204,150,0.13)';
        ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, Math.random() * 3, 0, 6.283); ctx.fill();
      }
      // nodes: dark ring, pale waxy band below it, raised lip shadow above
      for (let n = 0; n < 4; n++) {
        const y = 64 + n * 128;
        ctx.fillStyle = 'rgba(28,40,14,0.85)'; ctx.fillRect(0, y - 3, W, 6);
        ctx.fillStyle = 'rgba(224,232,196,0.82)'; ctx.fillRect(0, y + 3, W, 7);
        ctx.fillStyle = 'rgba(150,170,100,0.30)'; ctx.fillRect(0, y + 10, W, 4);
        ctx.fillStyle = 'rgba(255,255,235,0.22)'; ctx.fillRect(0, y - 4, W, 1.6);
        bCtx.fillStyle = '#181818'; bCtx.fillRect(0, y - 3, W, 6);
        bCtx.fillStyle = '#bdbdbd'; bCtx.fillRect(0, y + 3, W, 7);
        bCtx.fillStyle = '#f4f4f4'; bCtx.fillRect(0, y - 4, W, 1.6);
      }
      const map = new THREE.CanvasTexture(c); _hmrTextures.push(map);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.anisotropy = 4;
      const bumpMap = new THREE.CanvasTexture(b); _hmrTextures.push(bumpMap);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
      return { map, bumpMap };
    }

    // ---- Mown sports turf with mower stripes & wear
    export function createTurfTex() {
      const S = 256;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = c.height = S;
      const bCtx = b.getContext('2d');
      const stripes = 8, sw = S / stripes;
      for (let i = 0; i < stripes; i++) {
        const light = i % 2 === 0;
        const gr = ctx.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
        gr.addColorStop(0, light ? '#3c7e2f' : '#2d6a25'); gr.addColorStop(0.5, light ? '#478f38' : '#35782b'); gr.addColorStop(1, light ? '#3c7e2f' : '#2d6a25');
        ctx.fillStyle = gr; ctx.fillRect(i * sw, 0, sw, S);
      }
      const img = ctx.getImageData(0, 0, S, S), bmp = bCtx.createImageData(S, S);
      for (let i = 0; i < S * S; i++) {
        const k = i * 4, n = (Math.random() - 0.5) * 18;
        img.data[k] = Math.max(0, Math.min(255, img.data[k] + n * 0.7));
        img.data[k + 1] = Math.max(0, Math.min(255, img.data[k + 1] + n));
        img.data[k + 2] = Math.max(0, Math.min(255, img.data[k + 2] + n * 0.5));
        const bv = Math.max(0, Math.min(255, 128 + (Math.random() - 0.5) * 150));
        bmp.data[k] = bmp.data[k + 1] = bmp.data[k + 2] = bv; bmp.data[k + 3] = 255;
      }
      ctx.putImageData(img, 0, 0); bCtx.putImageData(bmp, 0, 0);
      // worn goalmouth / centre patches
      for (let k = 0; k < 14; k++) {
        const x = Math.random() * S, y = Math.random() * S, r = 8 + Math.random() * 22;
        const gr = ctx.createRadialGradient(x, y, 1, x, y, r);
        gr.addColorStop(0, 'rgba(124,108,66,0.30)'); gr.addColorStop(1, 'rgba(124,108,66,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
      const map = new THREE.CanvasTexture(c); _hmrTextures.push(map);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(1, 1); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b); _hmrTextures.push(bumpMap);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(1, 1);
      return { map, bumpMap };
    }

    // ---- Terracotta clay court surface with brushed sand texture
    export function createCourtTex() {
      const S = 256;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = c.height = S;
      const bCtx = b.getContext('2d');
      const nLow = _texNoise(6, 1801), nMid = _texNoise(23, 1811);
      const img = ctx.createImageData(S, S), bmp = bCtx.createImageData(S, S);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const u = x / S, v = y / S, i = (y * S + x) * 4;
        const low = nLow(u, v), mid = nMid(u, v), br = Math.sin((v * 90 + Math.sin(u * 11) * 1.5)) * 3;
        const m = (low - 0.5) * 26 + (mid - 0.5) * 16 + br + (Math.random() - 0.5) * 10;
        img.data[i] = Math.max(0, Math.min(255, 178 + m)); img.data[i + 1] = Math.max(0, Math.min(255, 92 + m * 0.55));
        img.data[i + 2] = Math.max(0, Math.min(255, 64 + m * 0.42)); img.data[i + 3] = 255;
        const bv = Math.max(0, Math.min(255, 128 + (Math.random() - 0.5) * 110 + br * 2));
        bmp.data[i] = bmp.data[i + 1] = bmp.data[i + 2] = bv; bmp.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0); bCtx.putImageData(bmp, 0, 0);
      for (let k = 0; k < 20; k++) {
        const x = Math.random() * S, y = Math.random() * S, r = 10 + Math.random() * 26;
        const gr = ctx.createRadialGradient(x, y, 1, x, y, r);
        gr.addColorStop(0, Math.random() < 0.5 ? 'rgba(224,176,140,0.22)' : 'rgba(96,46,30,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
      const map = new THREE.CanvasTexture(c); _hmrTextures.push(map);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(2, 1); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b); _hmrTextures.push(bumpMap);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(2, 1);
      return { map, bumpMap };
    }


    export function createSignboardTex(lines, sizes) {
      const w = 1024, h = 256, c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#1e3a8a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      lines.forEach((ln, i) => {
        ctx.font = `bold ${sizes[i]}px "Inter", Arial, sans-serif`;
        ctx.fillText(ln, w / 2, ((i + 1) / (lines.length + 1)) * h);
      });
      const t = new THREE.CanvasTexture(c); _hmrTextures.push(t); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
      return t;
    }

    // ──────────────── HMR disposal ────────────────
    function dispose() {
      const seen = new Set(_hmrTextures);
      for (const t of seen) { try { t.dispose(); } catch (err) {} }
      _hmrTextures.length = 0;
    }

    registerHmrModule('Textures', { dispose, sharedUniforms: null });
