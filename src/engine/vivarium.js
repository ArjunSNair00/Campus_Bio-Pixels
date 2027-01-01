// Cloud-forest vivarium, puppy state, Puppy Lab, bio-scanner and specimen dossiers.
// Extracted from the original single-file campus application.

import { shared } from './state.js';
import { streetLampLights, swampWater, campusContactAoMat } from './world.js';
import { CAMPUS_Y, PUPPY, VIVARIUM, VIV_PIVOT, VIV_RADII, VIV_ROT, getTerrainHeight } from '../world/layout.js';
import { camera, container, orbitControls, renderer, scene } from './renderer.js';
import { injectDistanceFog } from './distanceFog.js';
import { applyLighting, audioCtx, currentWeapon, ensureAudio, hemiLight, porticoFill, selectWeapon, soundMuted, sunLight, weaponRig } from './weapons.js';
import { AmbientAudioEngine } from './audio/ambientAudio.js';
import { isFPS, player, pointerLocked, setFPSMode, updateFPSCameraOrientation, getSupportHeight } from './fps.js';
import { puppyProc } from './puppy/puppyProc.js';
import { climate, rebuildEnvMap, skyClouds, skyUniforms } from './weatherSky.js';
import { tod, updateTimeOfDay, computeTod, snapHour, setCycleMode, setPreset as setTodPreset } from './timeOfDay.js';
import { matGlass } from './materials.js';
import { grassUniforms, updateProceduralGrass } from './grass.js';
import { worldWaterUniforms } from './openWorld.js';
import { CEK_COMMON, cekUniforms, cekMat, cekShadowUniforms } from './cekShader.js';
import { recycleHmrModule, registerHmrModule, readHmrKey, writeHmrKey, installHmrSaver, disposeObject3D } from './hmrState.js';

// HMR: tear down the previous instance (listeners, ambience timer, scene
// roots) before creating fresh vivarium geometry.
recycleHmrModule('Vivarium');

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

// =========================================================================
// 14b. CLOUD FOREST VIVARIUM — GREEN SWAMP BIOME (west shore meadow)
// -------------------------------------------------------------------------
// The biome below is adapted from "Cloud Forest — Vivarium Nº 12"
//   https://github.com/RWitzner/cloud-forest-vivarium
//   MIT License · Copyright (c) 2026 Robin Witzner · three.js authors (MIT)
// Procedural foliage & vein atlas, bromeliad phyllotaxis (golden angle),
// morpho wing pattern outline & palette, dart-frog / isopod / leaf-cutter
// ant inhabitants, pool-water & weather ideas and the compressed day/rain
// climate cycle are re-implemented here for this page's three.js r128
// build, concentrated on the west shore of the Green Swamp.
// =========================================================================

  // Open-world relocation + clockwise rotation around the pool centre:
  // vivarium geometry stays authored around the old swamp centre (32, 42).
  // vivSpin pivots at the world pool centre; vivRoot cancels the pivot offset
  // so all authored local coordinates still work unchanged.
  const VIV_SHIFT = new THREE.Vector3(VIVARIUM.x - VIV_PIVOT.x, CAMPUS_Y, VIVARIUM.z - VIV_PIVOT.z);
  const vivSpin = new THREE.Group();
  vivSpin.name = 'VivariumSpin';
  vivSpin.position.set(VIVARIUM.x, CAMPUS_Y, VIVARIUM.z);
  vivSpin.rotation.y = VIV_ROT;
  // Attach directly to the scene rather than the campus group: world.js is
  // disposed and rebuilt on HMR, and if its dispose runs after this module the
  // old campus (holding vivSpin) is destroyed while this module is not
  // re-run in time — the whole biome vanishes. The puppy root already uses
  // scene attachment for the same reason.
  scene.add(vivSpin);
  const vivRoot = new THREE.Group();
  vivRoot.name = 'VivariumAnchor';
  vivRoot.position.set(-VIV_PIVOT.x, 0, -VIV_PIVOT.z);
  vivSpin.add(vivRoot);
  swampWater.position.set(32, 0.08, 42);
  swampWater.scale.set(23.8, 1, 14.45);
  vivRoot.add(swampWater);

export const vivariumUpdate = (() => {
  'use strict';
  const TAU = Math.PI * 2, GOLDEN = 2.399963229728653, DEG = Math.PI / 180;
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const clampN = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const rng32 = seed => {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const rnd = rng32(0x0c10d512);
  const rr = (a, b) => a + (b - a) * rnd();
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  // Hex (sRGB) -> linear RGB triple, used for vertex colours / custom blending.
  const C = hex => {
    const c = new THREE.Color(hex), f = v => Math.pow(v, 2.2);
    return [f(c.r), f(c.g), f(c.b)];
  };
  const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const mul3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];

  // -----------------------------------------------------------------------
  // Zone: west shore of the Green Swamp + the grass wedge to the main road
  // -----------------------------------------------------------------------
  const ZONE = { cz: 42, rz: 14.45, cx: 32, rx: 23.8 };
  function shoreX(z) {
    const dz = (z - ZONE.cz) / ZONE.rz;
    if (Math.abs(dz) >= 1) return ZONE.cx;
    return ZONE.cx - ZONE.rx * Math.sqrt(1 - dz * dz);
  }
  function zoneW(x, z) {
    const dx = (x - 10.6) / 10.9, dz = (z - 42.4) / 10.4;
    const e = 1 - dx * dx - dz * dz;
    return e > 0 ? e : 0;
  }
  function sampleLand(margin = 0.7, bias = 0.9) {
    for (let i = 0; i < 80; i++) {
      const z = rr(31.6, 53.4), maxX = shoreX(z) - margin;
      if (maxX < 0.9) continue;
      const x = 0.5 + (maxX - 0.5) * Math.pow(rnd(), bias);
      if (zoneW(x, z) > 0.08) return [x, z];
    }
    return [3.5, 42];
  }

  // -----------------------------------------------------------------------
  // Procedural textures (vein atlas, bark, morpho wings, glows, mist, moon)
  // -----------------------------------------------------------------------
  function makeCanvas(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); draw(g, w, h); return c;
  }
  function canvasTexture(c, opts = {}) {
    const t = new THREE.CanvasTexture(c);
    if (opts.srgb !== false) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    if (opts.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  // Broad-leaf vein atlas: pale background (tinted by vertex colour), midrib,
  // branching lateral veins and a fine reticulate mesh.
  const broadTex = canvasTexture(makeCanvas(512, 512, (g, w, h) => {
    const bg = g.createLinearGradient(0, h, 0, 0);
    bg.addColorStop(0, '#f2f6ee'); bg.addColorStop(0.55, '#e6efe4'); bg.addColorStop(1, '#dbe8d8');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(48,84,44,0.055)';
      const r = rr(1, 5);
      g.beginPath(); g.ellipse(rr(0, w), rr(0, h), r * rr(0.7, 1.7), r, rr(0, 3), 0, TAU); g.fill();
    }
    // secondary lateral veins
    g.lineCap = 'round';
    for (let k = 0; k < 15; k++) {
      const y0 = 496 - k * 34, side = [-1, 1];
      for (const sd of side) {
        g.strokeStyle = 'rgba(70,104,62,0.34)'; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(256, y0);
        g.quadraticCurveTo(256 + sd * 110, y0 - 12, 256 + sd * 250, y0 - 66 - (k % 3) * 6);
        g.stroke();
        g.strokeStyle = 'rgba(66,100,58,0.22)'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(256 + sd * 86, y0 - 8);
        g.quadraticCurveTo(256 + sd * 150, y0 + 8, 256 + sd * 226, y0 - 40);
        g.stroke();
      }
    }
    for (let k = 0; k < 46; k++) {
      const x0 = rr(20, 492), y0 = rr(20, 492);
      g.strokeStyle = 'rgba(62,96,58,0.16)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + rr(-14, 14), y0 - 18, x0 + rr(-22, 22), y0 - rr(24, 44)); g.stroke();
    }
    // midrib
    const mr = g.createLinearGradient(0, h, 0, 0);
    mr.addColorStop(0, 'rgba(78,110,64,0.72)'); mr.addColorStop(0.7, 'rgba(96,128,78,0.5)'); mr.addColorStop(1, 'rgba(130,160,110,0.22)');
    g.strokeStyle = mr; g.lineWidth = 13; g.beginPath(); g.moveTo(256, 512); g.lineTo(256, 6); g.stroke();
    g.strokeStyle = 'rgba(232,244,220,0.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(256, 506); g.lineTo(256, 28); g.stroke();
    // darken margins slightly
    const eg = g.createLinearGradient(0, 0, w, 0);
    eg.addColorStop(0, 'rgba(18,48,26,0.34)'); eg.addColorStop(0.16, 'rgba(18,48,26,0)');
    eg.addColorStop(0.84, 'rgba(18,48,26,0)'); eg.addColorStop(1, 'rgba(18,48,26,0.34)');
    g.fillStyle = eg; g.fillRect(0, 0, w, h);
  }));

  // Parallel-vein atlas for ferns, sedges, reeds, bromeliad straps & grass.
  const strapTex = canvasTexture(makeCanvas(256, 512, (g, w, h) => {
    const bg = g.createLinearGradient(0, h, 0, 0);
    bg.addColorStop(0, '#eef4e6'); bg.addColorStop(0.6, '#e4eedc'); bg.addColorStop(1, '#d8e6d0');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let x = 6; x < w; x += 11) {
      g.strokeStyle = rnd() > 0.5 ? 'rgba(64,100,56,0.32)' : 'rgba(255,255,255,0.28)';
      g.lineWidth = rr(1, 2.2);
      g.beginPath(); g.moveTo(x + rr(-2, 2), 0); g.quadraticCurveTo(x + rr(-5, 5), h * 0.5, x + rr(-3, 3), h); g.stroke();
    }
    g.strokeStyle = 'rgba(88,122,74,0.5)'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    const eg = g.createLinearGradient(0, 0, w, 0);
    eg.addColorStop(0, 'rgba(16,46,24,0.36)'); eg.addColorStop(0.2, 'rgba(16,46,24,0)');
    eg.addColorStop(0.8, 'rgba(16,46,24,0)'); eg.addColorStop(1, 'rgba(16,46,24,0.36)');
    g.fillStyle = eg; g.fillRect(0, 0, w, h);
  }));

  // Bark: vertical furrows & lichen flecks for cloud-forest trunks.
  const barkTex = canvasTexture(makeCanvas(256, 256, (g, w, h) => {
    g.fillStyle = '#5a4433'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const x = rr(0, w), wd = rr(1, 6), y0 = rr(-20, h);
      g.strokeStyle = rnd() > 0.45 ? 'rgba(28,18,12,' + rr(0.15, 0.5).toFixed(2) + ')' : 'rgba(150,120,88,' + rr(0.08, 0.3).toFixed(2) + ')';
      g.lineWidth = wd; g.beginPath(); g.moveTo(x, y0);
      g.bezierCurveTo(x + rr(-9, 9), y0 + 60, x + rr(-9, 9), y0 + 130, x + rr(-12, 12), y0 + 220); g.stroke();
    }
    for (let i = 0; i < 46; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(112,140,84,0.22)' : 'rgba(180,190,160,0.13)';
      g.beginPath(); g.ellipse(rr(0, w), rr(0, h), rr(3, 12), rr(4, 18), rr(0, 3), 0, TAU); g.fill();
    }
  }), { repeat: true });
  barkTex.repeat.set(1, 2.2);

  // Morpho wing outlines, ported from vivarium src/life/morpho/wings.ts
  function wingPerimeter(start, arcs) {
    const edge = []; let [x, y] = start;
    for (const [a, b, c, d, e, f, n] of arcs) {
      for (let i = 0; i < n; i++) {
        const t = i / n, s = 1 - t;
        edge.push([s * s * s * x + 3 * s * t * (s * a + t * c) + t * t * t * e, s * s * s * y + 3 * s * t * (s * b + t * d) + t * t * t * f]);
      }
      x = e; y = f;
    }
    return edge;
  }
  const FOREWING = wingPerimeter([9, 203], [
    [91, 116, 199, 37, 339, 13, 24], [379, 6, 425, 3, 439, 9, 10], [451, 13, 452, 22, 450, 35, 7],
    [448, 44, 443, 48, 442, 59, 5], [431, 72, 434, 81, 427, 92, 5], [413, 105, 416, 119, 407, 129, 5],
    [392, 142, 395, 155, 385, 166, 5], [369, 176, 375, 191, 362, 201, 5], [347, 207, 351, 223, 337, 231, 5],
    [324, 236, 326, 249, 313, 255, 5], [296, 261, 296, 269, 281, 270, 5], [218, 268, 155, 255, 92, 244, 10],
    [55, 237, 36, 233, 10, 230, 6], [7, 220, 7, 211, 9, 203, 3]
  ]);
  const HINDWING = wingPerimeter([12, 223], [
    [100, 185, 212, 173, 277, 207, 18], [309, 224, 341, 271, 336, 297, 9], [327, 309, 340, 326, 323, 341, 6],
    [310, 349, 318, 365, 295, 380, 6], [275, 384, 285, 400, 257, 413, 6], [237, 414, 238, 432, 210, 437, 6],
    [189, 433, 189, 453, 155, 451, 7], [138, 445, 131, 464, 101, 455, 8], [86, 446, 76, 454, 58, 445, 7],
    [43, 437, 51, 426, 38, 418, 6], [34, 402, 23, 403, 23, 382, 6], [19, 325, 22, 269, 12, 240, 10],
    [10, 233, 10, 229, 12, 223, 3]
  ]);
  const WING_SCALE = 512 / 474;
  function traceWing(g) {
    g.beginPath();
    for (const poly of [FOREWING, HINDWING]) {
      g.moveTo(poly[0][0], poly[0][1]);
      for (let i = 1; i < poly.length; i++) g.lineTo(poly[i][0], poly[i][1]);
      g.closePath();
    }
  }
  function wingCanvas(dorsal) {
    return makeCanvas(512, 512, (g, w, h) => {
      g.save(); g.translate(3, 3); g.scale(WING_SCALE, WING_SCALE);
      traceWing(g); g.clip();
      if (dorsal) {
        // Iridescent blue gradient sampled from the vivarium's dorsal pattern.
        const blue = g.createRadialGradient(9, 220, 6, 9, 220, 425);
        blue.addColorStop(0, '#121629'); blue.addColorStop(0.15, '#11265f'); blue.addColorStop(0.34, '#0e449d');
        blue.addColorStop(0.54, '#057adf'); blue.addColorStop(0.72, '#229ce9'); blue.addColorStop(0.88, '#0c54be');
        blue.addColorStop(1, '#2f3270');
        g.fillStyle = blue; g.fillRect(0, 0, 500, 500);
        // dark outer margins & apex
        const apex = g.createRadialGradient(432, 58, 8, 420, 62, 130);
        apex.addColorStop(0, 'rgba(9,12,22,0.97)'); apex.addColorStop(0.62, 'rgba(12,16,30,0.82)'); apex.addColorStop(1, 'rgba(12,16,30,0)');
        g.fillStyle = apex; g.fillRect(180, 0, 320, 260);
        g.fillStyle = 'rgba(9,12,22,0.82)';
        g.beginPath(); g.ellipse(84, 440, 70, 54, 0.5, 0, TAU); g.fill();
        g.fillRect(0, 0, 0, 0);
        // shimmering band
        g.fillStyle = 'rgba(118,214,255,0.20)';
        g.beginPath(); g.moveTo(60, 205); g.quadraticCurveTo(180, 120, 290, 62); g.quadraticCurveTo(180, 122, 84, 214); g.closePath(); g.fill();
        // veins
        g.strokeStyle = 'rgba(6,14,34,0.5)'; g.lineCap = 'round';
        for (const d of ['M9 207 Q195 15 428 7', 'M10 211 Q124 117 204 82 Q283 45 379 7', 'M75 162 C128 128 165 114 206 103 Q247 92 305 31',
          'M180 110 C226 103 236 94 269 72 Q324 37 437 10', 'M9 218 Q145 185 214 169', 'M227 114 Q287 114 326 108 Q370 98 428 93',
          'M172 178 Q305 184 362 202', 'M10 228 Q173 254 281 270', 'M14 226 C118 198 268 205 336 291', 'M180 288 Q232 311 296 381',
          'M157 314 Q201 339 257 414', 'M136 331 Q174 365 211 438', 'M103 311 Q139 376 157 452', 'M49 270 Q98 350 102 456', 'M16 240 Q55 305 58 446']) {
          g.lineWidth = 2.4; g.stroke(new Path2D(d));
        }
        // white marginal & submarginal flecks along the forewing edge
        g.fillStyle = 'rgba(225,240,255,0.86)';
        for (const [x, y, rx, ry, rot] of [[396, 26, 11, 4, -0.5], [431, 44, 9, 3.5, -0.2], [424, 66, 8, 3.5, 0.5], [408, 92, 8, 3.5, 0.7],
          [388, 122, 7, 3, 0.8], [368, 154, 6, 2.7, 0.9], [345, 186, 6, 2.6, 1.0], [318, 222, 5, 2.4, 1.05], [282, 252, 5, 2.4, 0.3], [246, 256, 5, 2.2, 0.1]]) {
          g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill();
        }
        g.fillStyle = 'rgba(160,220,255,0.5)';
        for (const [x, y, rx, ry, rot] of [[370, 60, 7, 3, -0.5], [392, 84, 6, 2.6, 0.3], [352, 108, 6, 2.4, 0.6], [328, 140, 5, 2.2, 0.7], [300, 172, 5, 2.2, 0.8]]) {
          g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill();
        }
        // hindwing eyespots & dark cell spot
        g.fillStyle = 'rgba(7,10,20,0.72)';
        g.beginPath(); g.ellipse(208, 332, 26, 20, 0.3, 0, TAU); g.fill();
        g.fillStyle = 'rgba(70,150,235,0.85)'; g.beginPath(); g.ellipse(208, 332, 12, 9, 0.3, 0, TAU); g.fill();
      } else {
        // Ventral crypt: bark-brown striations with concentric eyespots.
        const tan = g.createLinearGradient(0, 40, 500, 470);
        tan.addColorStop(0, '#2a1c14'); tan.addColorStop(0.35, '#6b4a2e'); tan.addColorStop(0.6, '#8e6a44');
        tan.addColorStop(0.82, '#5e4128'); tan.addColorStop(1, '#2d1f16');
        g.fillStyle = tan; g.fillRect(0, 0, 500, 500);
        for (let i = 0; i < 60; i++) {
          g.strokeStyle = 'rgba(30,20,12,0.34)'; g.lineWidth = 1.4;
          g.beginPath(); g.moveTo(0, rr(0, 500)); g.bezierCurveTo(rr(100, 200), rr(0, 500), rr(250, 380), rr(0, 500), 500, rr(0, 500)); g.stroke();
        }
        const eye = (x, y, r) => {
          for (const [k, col] of [[1.5, '#231710'], [1.22, '#c9a675'], [0.95, '#3a2416'], [0.62, '#15100c'], [0.36, '#7fb6ff'], [0.16, '#e9f4ff']]) {
            g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r * k, r * k * 0.86, 0.2, 0, TAU); g.fill();
          }
        };
        eye(392, 86, 44); eye(318, 190, 26); eye(226, 338, 42);
        g.strokeStyle = 'rgba(20,14,10,0.85)'; g.lineWidth = 9; traceWing(g); g.stroke();
      }
      g.restore();
    });
  }
  const wingDorsalTex = canvasTexture(wingCanvas(true));
  const wingVentralTex = canvasTexture(wingCanvas(false));
  wingDorsalTex.anisotropy = 8; wingVentralTex.anisotropy = 8;

  // Soft radial glow / mist / moon sprites
  const glowTex = canvasTexture(makeCanvas(128, 128, (g, w, h) => {
    const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.25, 'rgba(255,255,255,0.72)');
    rg.addColorStop(0.6, 'rgba(255,255,255,0.2)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
  }));
  const mistTex = canvasTexture(makeCanvas(256, 128, (g, w, h) => {
    for (let i = 0; i < 26; i++) {
      const x = rr(40, w - 40), y = rr(42, h - 36), r = rr(28, 62);
      const rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, 'rgba(255,255,255,0.16)'); rg.addColorStop(0.6, 'rgba(255,255,255,0.06)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
    }
  }));

  // -----------------------------------------------------------------------
  // Merged foliage plots + wind-bound PBR materials
  // -----------------------------------------------------------------------
  function newPlot() { return { pos: [], uv: [], col: [], sway: [], idx: [], count: 0 }; }
  const plotBroad = newPlot();   // calathea, philodendron, arrowhead, orchids, pads
  const plotStrap = newPlot();   // ferns, bromeliad straps, grasses, reeds
  const plotCanopy = newPlot();  // tree crowns, lianas, saplings

  // Adds one curved, folded leaf blade (3 vertices across, seg+1 rings along).
  function addBlade(plot, o) {
    const seg = o.seg || 5, yaw = o.yaw || 0, rise = o.rise ?? 0.9, fall = o.fall ?? 0.8;
    const roll = o.roll || 0, fold = o.fold ?? 0.22, curve = o.curve || 1.5;
    const cA = o.colA, cB = o.colB, basePow = o.basePow ?? 0.72;
    const dxh = Math.sin(yaw), dzh = Math.cos(yaw);
    const sx = Math.cos(yaw), sz = -Math.sin(yaw), sr = Math.sin(roll), cr = Math.cos(roll);
    const step = o.len / seg; let px = o.x, py = o.y, pz = o.z;
    const base = plot.count, swayK = o.sway ?? 1;
    for (let i = 0; i <= seg; i++) {
      const s = i / seg;
      if (i > 0) {
        const am = rise - fall * Math.pow((i - 0.5) / seg, curve);
        px += dxh * Math.cos(am) * step; pz += dzh * Math.cos(am) * step; py += Math.sin(am) * step;
      }
      const ang = rise - fall * Math.pow(s, curve), ca = Math.cos(ang), sa = Math.sin(ang);
      const w = o.wid * 0.5 * Math.sin(Math.pow(s, basePow) * Math.PI) * (o.tipScale ?? 1);
      const lx = sx * cr, ly = sr, lz = sz * cr;
      const nx = -dxh * sa, ny = ca, nz = -dzh * sa, lift = fold * w;
      const t = o.twist ? Math.sin(s * 3.1) * o.twist : 0;
      const tS = sr + t, tC = Math.sqrt(Math.max(0.05, 1 - tS * tS));
      const lx2 = sx * tC, ly2 = tS, lz2 = sz * tC;
      const cr_ = lerp(cA[0], cB[0], s), cg_ = lerp(cA[1], cB[1], s), cb_ = lerp(cA[2], cB[2], s);
      const verts = [
        [px - lx2 * w * cr + nx * lift, py - ly2 * w * cr + ny * lift, pz - lz2 * w * cr + nz * lift, 0.04, 0.84],
        [px, py, pz, 0.5, 1.08],
        [px + lx2 * w * cr - nx * lift, py + ly2 * w * cr - ny * lift, pz + lz2 * w * cr - nz * lift, 0.96, 0.84]
      ];
      for (const v of verts) {
        plot.pos.push(v[0], v[1], v[2]);
        plot.uv.push(v[3], s);
        plot.col.push(clamp01(cr_ * v[4]), clamp01(cg_ * v[4]), clamp01(cb_ * v[4]));
        plot.sway.push(s * swayK);
      }
      if (i < seg) {
        const a = base + i * 3, b = a + 3;
        plot.idx.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1);
      }
    }
    plot.count += (seg + 1) * 3;
  }

  // Point & pitch along a blade's centreline (used to hang fern pinnae, etc.)
  function bladePoint(x, y, z, yaw, rise, fall, len, s) {
    const dxh = Math.sin(yaw), dzh = Math.cos(yaw);
    let px = x, py = y, pz = z; const seg = 8, step = len * s / seg;
    for (let i = 1; i <= seg; i++) {
      const am = rise - fall * Math.pow((i - 0.5) / seg, 1.5);
      px += dxh * Math.cos(am) * step; pz += dzh * Math.cos(am) * step; py += Math.sin(am) * step;
    }
    return [px, py, pz, rise - fall * Math.pow(s, 1.5)];
  }

  function foliageMaterial(map, roughness, key) {
    const uniforms = { uTime: { value: 0 }, uWind: { value: 0.55 } };
    const mat = new THREE.MeshStandardMaterial({
      map, vertexColors: true, roughness, metalness: 0.0, side: THREE.DoubleSide, color: 0xffffff
    });
    mat.onBeforeCompile = shader => {
      shader.uniforms.uTime = uniforms.uTime; shader.uniforms.uWind = uniforms.uWind;
      shader.vertexShader = 'attribute float sway;\nuniform float uTime;\nuniform float uWind;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', [
          '#include <begin_vertex>',
          'float vPh = position.x * 0.63 + position.z * 0.81;',
          'float vSw = sway * uWind;',
          'transformed.x += (sin(uTime * 1.35 + vPh + position.y * 0.45) * 0.085 + sin(uTime * 3.1 + vPh * 2.7 + position.y) * 0.02) * vSw;',
          'transformed.z += (cos(uTime * 1.12 + vPh * 1.31 + position.y * 0.5) * 0.065 + sin(uTime * 2.6 + vPh * 1.9) * 0.016) * vSw;',
          'transformed.y += sin(uTime * 1.7 + vPh * 1.7) * 0.02 * vSw;'
        ].join('\n'));
    };
    mat.customProgramCacheKey = () => 'vivFoliage-' + key;
    return { mat, uniforms };
  }
  const broadFoliage = foliageMaterial(broadTex, 0.56, 'broad');
  const strapFoliage = foliageMaterial(strapTex, 0.62, 'strap');
  const canopyFoliage = foliageMaterial(broadTex, 0.48, 'canopy');

  function finalizePlot(plot, foliage, opts = {}) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(plot.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(plot.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(plot.col, 3));
    g.setAttribute('sway', new THREE.Float32BufferAttribute(plot.sway, 1));
    g.setIndex(plot.idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, foliage.mat);
    m.castShadow = !!opts.castShadow; m.receiveShadow = true;
    m.name = opts.name || 'vivFoliage';
    return m;
  }

  // Generic accumulator for non-indexed low-poly props (rocks, mushrooms, ...)
  class GeoAcc {
    constructor() { this.pos = []; this.col = []; }
    add(geo, color, matrix) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      if (matrix) g.applyMatrix4(matrix);
      const p = g.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) {
        this.pos.push(p[i], p[i + 1], p[i + 2]);
        const shade = 0.86 + 0.28 * rnd();
        this.col.push(color[0] * shade, color[1] * shade, color[2] * shade);
      }
      g.dispose();
    }
    mesh(mat, name) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.name = name || 'vivProps'; m.receiveShadow = true; m.castShadow = true;
      return m;
    }
  }
  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v3 = new THREE.Vector3(), _s3 = new THREE.Vector3();
  function xform(px, py, pz, rx, ry, rz, sx, sy, sz) {
    _e.set(rx, ry, rz); _q.setFromEuler(_e);
    return _m4.compose(_v3.set(px, py, pz), _q, _s3.set(sx, sy ?? sx, sz ?? sx));
  }

  // -----------------------------------------------------------------------
  // Botanical builders (shapes & colour ranges follow the vivarium botany)
  // -----------------------------------------------------------------------
  const GREEN = {
    deep: C(0x17512a), mid: C(0x2b7a36), fresh: C(0x4f9f42), lime: C(0x8fc24a), gold: C(0xb7c954),
    dark: C(0x0f3a22), blue: C(0x1b5e3c), olive: C(0x5c7a2a), pale: C(0x74b86a), blush: C(0xc8451e), rose: C(0xd45a6a)
  };

  function addFern(x, z, scale = 1, nF = 6, yBase = 0) {
    const colA = mix3(GREEN.deep, GREEN.mid, rr(0.2, 0.8)), colB = mix3(GREEN.fresh, GREEN.lime, rr(0.1, 0.7));
    for (let f = 0; f < nF; f++) {
      const yaw = f * GOLDEN + rr(-0.35, 0.35) + rr(0, 1);
      const rise = rr(1.0, 1.34), fall = rr(1.62, 2.14), len = rr(0.95, 1.55) * scale;
      const bx = x + Math.cos(yaw) * 0.05, bz = z + Math.sin(yaw) * 0.05, by = yBase + 0.04;
      addBlade(plotStrap, { x: bx, y: by, z: bz, len: len * 0.98, wid: 0.05 * scale, yaw, rise, fall, curve: 1.5, seg: 7, fold: 0.5, colA: mul3(colA, 0.85), colB: colB, sway: 1.25 });
      const pairs = 13;
      for (let k = 0; k < pairs; k++) {
        const s = 0.14 + (k / pairs) * 0.82;
        const p = bladePoint(bx, by, bz, yaw, rise, fall, len, s);
        const prof = Math.sin(Math.pow(s, 0.68) * Math.PI) * (1 - 0.18 * s);
        const plen = len * 0.32 * prof + 0.05;
        for (const sd of [-1, 1]) {
          const pyaw = yaw + sd * rr(1.05, 1.35);
          addBlade(plotStrap, {
            x: p[0], y: p[1], z: p[2], len: plen, wid: 0.085 * scale * prof + 0.03, yaw: pyaw,
            rise: p[3] + rr(-0.15, 0.2), fall: rr(0.32, 0.62), curve: 1.5, seg: 3,
            colA: mix3(colA, GREEN.fresh, 0.35 + 0.3 * s), colB: mix3(colB, GREEN.lime, 0.25 + 0.5 * rnd()), sway: 1.35
          });
        }
      }
    }
  }

  function addCalathea(x, z, scale = 1, nL = 4) {
    const dark = mix3(GREEN.deep, GREEN.blue, rr(0.2, 0.6)), light = mix3(GREEN.fresh, GREEN.pale, rr(0.05, 0.4));
    for (let i = 0; i < nL; i++) {
      const yaw = i * GOLDEN + rr(-0.4, 0.4), stemLen = rr(0.24, 0.58) * scale;
      const rise = rr(1.1, 1.38), fall = rr(0.42, 0.95);
      const p = bladePoint(x, 0.02, z, yaw, rise, fall, stemLen, 1);
      addBlade(plotStrap, { x, y: 0.02, z, len: stemLen, wid: 0.05 * scale, yaw, rise, fall, seg: 3, curve: 1.3, fold: 0.15, colA: mul3(dark, 0.8), colB: mix3(dark, light, 0.45), sway: 0.8 });
      const lLen = rr(0.55, 0.86) * scale, lWid = lLen * rr(0.5, 0.62);
      addBlade(plotBroad, {
        x: p[0], y: p[1], z: p[2], len: lLen, wid: lWid, yaw: yaw + rr(-0.3, 0.3),
        rise: rr(0.28, 0.72), fall: rr(0.72, 1.16), curve: 1.6, seg: 6, fold: rr(0.18, 0.34), basePow: 0.66,
        roll: rr(-0.16, 0.16), twist: rr(-0.12, 0.12), colA: dark, colB: light, sway: 1.05
      });
    }
  }

  // Heart-leaf philodendron / arrowhead clumps
  function addArrowhead(x, z, scale = 1, nL = 3, tall = false) {
    for (let i = 0; i < nL; i++) {
      const yaw = i * GOLDEN + rr(-0.5, 0.5), petLen = rr(0.42, 1.05) * scale * (tall ? 1.25 : 1);
      const rise = rr(1.12, 1.42), fall = rr(0.4, 0.95);
      const p = bladePoint(x, 0.02, z, yaw, rise, fall, petLen, 1);
      const cStem = mix3(GREEN.mid, GREEN.fresh, rr(0.1, 0.5));
      addBlade(plotBroad, { x, y: 0.02, z, len: petLen, wid: 0.06 * scale, yaw, rise, fall, seg: 4, curve: 1.3, fold: 0.2, colA: mul3(GREEN.deep, 0.85), colB: cStem, sway: 0.75, basePow: 0.5 });
      const lLen = rr(0.52, 0.88) * scale, lWid = lLen * rr(0.78, 0.98);
      const cA = mix3(GREEN.deep, GREEN.mid, rr(0.2, 0.7)), cB = mix3(GREEN.mid, GREEN.fresh, rr(0.25, 0.85));
      addBlade(plotBroad, {
        x: p[0], y: p[1], z: p[2], len: lLen, wid: lWid, yaw: yaw + rr(-0.4, 0.4),
        rise: rr(0.2, 0.6), fall: rr(0.92, 1.3), curve: 1.65, seg: 6, fold: rr(0.16, 0.3),
        basePow: 0.52, roll: rr(-0.14, 0.14), colA: cA, colB: cB, sway: 1.15
      });
    }
  }

  // Philodendron / heart-leaf vine: small glossy leaves on a wandering stem
  function addHeartLeaf(x, z, scale = 1, nL = 5, y = 0, spread = 0.5) {
    const cA = mix3(GREEN.deep, GREEN.blue, rr(0.1, 0.5)), cB = mix3(GREEN.mid, GREEN.fresh, rr(0.2, 0.8));
    for (let i = 0; i < nL; i++) {
      const yaw = i * GOLDEN + rr(-0.6, 0.6), petLen = rr(0.12, 0.3) * scale + y * 0.8;
      const ox = x + rr(-spread, spread) * 0.4, oz = z + rr(-spread, spread) * 0.4;
      const p = [ox + Math.sin(yaw) * Math.cos(yaw * 0.3) * 0.2, y + rr(0.08, 0.5) * scale, oz + Math.cos(yaw * 0.3) * 0.2];
      const lLen = rr(0.24, 0.4) * scale, lWid = lLen * rr(0.62, 0.8);
      addBlade(plotBroad, {
        x: p[0], y: p[1], z: p[2], len: lLen, wid: lWid, yaw, rise: rr(0.05, 0.75), fall: rr(0.7, 1.15),
        curve: 1.6, seg: 4, fold: rr(0.12, 0.26), basePow: 0.56, roll: rr(-0.2, 0.2),
        colA: cA, colB: mix3(cB, GREEN.lime, rr(0, 0.3)), sway: 1.3
      });
    }
  }

  // Imbricated rosette around a deep rain cup (phyllotaxis from epiphytes.ts).
  function addBromeliad(x, z, y = 0, scale = 1, tilt = 0, yawBase = 0) {
    const count = 13 + Math.floor(rnd() * 3);
    const shade = mix3(GREEN.deep, GREEN.mid, rnd()), blush = mix3(GREEN.blush, C(0xa9181d), rnd());
    const red = rr(0.52, 0.8);
    const up = [Math.sin(tilt) * Math.cos(yawBase), Math.cos(tilt), Math.sin(tilt) * Math.sin(yawBase)];
    for (let i = 0; i < count; i++) {
      const age = i / (count - 1);
      const len = (i === 2 ? 1 : rr(0.72, 0.92) * (1 - 0.55 * Math.pow(age, 2.2))) * scale * 0.9;
      const yaw = GOLDEN * i + rr(-0.2, 0.2) + yawBase;
      const rise = (0.9 + age * 0.52 + rr(-0.18, 0.14)) + tilt;
      const fall = rr(-1.6, -1.16) + 2.2 * Math.pow(age, 1.3);
      const base = mul3(shade, 0.7 + 0.55 * age);
      const warm = mix3(base, blush, clamp01((age - red + 0.17) * 4));
      const tip = mix3(base, blush, clamp01((age - red) * 5.2));
      addBlade(plotStrap, {
        x: x + Math.sin(yaw) * 0.04 * (1 - age), y: y + Math.max(0, up[1] - 1) * 0.15, z: z + Math.cos(yaw) * 0.04 * (1 - age),
        len, wid: (0.105 + 0.045 * age) * scale, yaw, rise, fall, curve: 1.75, seg: 6, fold: 0.34,
        roll: rr(-0.18, 0.18), twist: rr(-0.1, 0.1), basePow: 0.5, colA: warm, colB: tip, sway: 0.75
      });
    }
  }

  function addOrchid(x, z, scale = 1) {
    // dark leathery leaves
    const nL = 4 + Math.floor(rnd() * 2);
    for (let i = 0; i < nL; i++) {
      const yaw = i * GOLDEN + rr(-0.4, 0.4);
      addBlade(plotBroad, {
        x, y: 0.03, z, len: rr(0.34, 0.52) * scale, wid: 0.13 * scale, yaw, rise: rr(0.2, 0.55), fall: rr(0.85, 1.2),
        seg: 4, curve: 1.6, fold: 0.28, colA: C(0x14502a), colB: mix3(C(0x2c7a3c), GREEN.olive, rr(0, 0.4)), sway: 0.7
      });
    }
    // arching flower spike with blossoms
    const spikes = 1 + (rnd() > 0.55 ? 1 : 0);
    for (let s = 0; s < spikes; s++) {
      const yaw = rr(0, TAU), rise = rr(1.25, 1.48), fall = rr(0.45, 0.8), len = rr(0.62, 0.95) * scale;
      addBlade(plotStrap, { x, y: 0.03, z, len, wid: 0.035 * scale, yaw, rise, fall, seg: 5, curve: 1.5, fold: 0.1, colA: C(0x2a6a34), colB: C(0x6a9a4a), sway: 0.95 });
      const pink = rnd() > 0.35;
      const cA = pink ? C(0xd956a6) : C(0xe7b43c), cB = pink ? C(0xfde5f2) : C(0xfff0c2);
      for (let k = 0; k < 5; k++) {
        const t = 0.42 + k * 0.12;
        const p = bladePoint(x, 0.03, z, yaw, rise, fall, len, t);
        for (let pt = 0; pt < 5; pt++) {
          const pyaw = yaw + pt * TAU / 5 + rr(-0.2, 0.2);
          addBlade(plotBroad, {
            x: p[0], y: p[1], z: p[2], len: 0.14 * scale, wid: 0.085 * scale, yaw: pyaw,
            rise: rr(-0.15, 0.35), fall: rr(0.35, 0.6), seg: 2, curve: 1.5, fold: 0.3,
            colA: cA, colB: cB, sway: 1.5
          });
        }
        addBlade(plotBroad, { x: p[0], y: p[1] + 0.01, z: p[2], len: 0.07 * scale, wid: 0.06 * scale, yaw: yaw + 0.4, rise: 0.6, fall: 0.9, seg: 2, colA: C(0xf3c53d), colB: C(0xfff2a8), sway: 1.5 });
      }
    }
  }

  function addGrass(x, z, scale = 1, n = 12, colTint = 0) {
    for (let i = 0; i < n; i++) {
      const yaw = rr(0, TAU), cA = mix3(C(0x2f6e22), C(0x4a8a2c), rnd()), cB = mix3(C(0x7fb24a), GREEN.gold, rnd() * 0.6 + colTint);
      addBlade(plotStrap, {
        x: x + rr(-0.1, 0.1), y: 0.02, z: z + rr(-0.1, 0.1), len: rr(0.32, 0.78) * scale, wid: rr(0.032, 0.055) * scale,
        yaw, rise: rr(1.1, 1.5), fall: rr(0.95, 1.75), curve: 1.7, seg: 4, fold: 0.4,
        colA: cA, colB: cB, sway: 1.5
      });
    }
  }

  function addReeds(x, z, scale = 1, n = 14, y = 0.04) {
    for (let i = 0; i < n; i++) {
      const yaw = rr(0, TAU), cA = C(0x3c6e28), cB = mix3(C(0x8fae4e), GREEN.gold, rnd() * 0.5);
      addBlade(plotStrap, {
        x: x + rr(-0.22, 0.22), y, z: z + rr(-0.22, 0.22), len: rr(1.15, 2.25) * scale, wid: rr(0.05, 0.085) * scale,
        yaw, rise: rr(1.32, 1.5), fall: rr(0.35, 1.05), curve: 1.8, seg: 6, fold: 0.42,
        colA: cA, colB: cB, sway: 1.5
      });
    }
  }

  // Round lily pad with a radial notch (notched CircleGeometry) merged flat.
  function addPad(x, z, r, y = 0.075, tint = 0) {
    const segs = 11, cA = mix3(C(0x1c5e33), C(0x2f7f3f), rnd()), cB = mix3(C(0x3f9549), GREEN.lime, 0.15 + 0.45 * rnd() + tint);
    const base = plotBroad.count, notch = rr(0.2, 0.38), rot = rr(0, TAU), tiltX = rr(-0.04, 0.04), tiltZ = rr(-0.04, 0.04);
    plotBroad.pos.push(x + tiltX * r * 0.5, y + 0.01, z + tiltZ * r * 0.5);
    plotBroad.uv.push(0.5, 0.5); plotBroad.col.push(cA[0] * 1.05, cA[1] * 1.05, cA[2] * 1.05); plotBroad.sway.push(0.02);
    for (let i = 0; i < segs + 1; i++) {
      const a = rot + notch * 0.5 + (i / segs) * (TAU - notch);
      const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      plotBroad.pos.push(px, y + (Math.cos(a - rot) * tiltX + Math.sin(a - rot) * tiltZ) * r, pz);
      plotBroad.uv.push(0.5 + Math.cos(a) * 0.45, 0.5 + Math.sin(a) * 0.45);
      plotBroad.col.push(cB[0], cB[1], cB[2]); plotBroad.sway.push(0.05);
    }
    for (let i = 0; i < segs; i++) plotBroad.idx.push(base, base + 1 + i, base + 2 + i);
    plotBroad.count += segs + 2;
  }

  function addLotus(x, z, y = 0.1, s = 1) {
    // outer & inner whorl of petals (pink-white as in the vivarium pool)
    for (let ring = 0; ring < 2; ring++) {
      const n = ring === 0 ? 10 : 7;
      for (let i = 0; i < n; i++) {
        const yaw = (i / n) * TAU + ring * 0.33 + rr(-0.1, 0.1);
        const cA = ring === 0 ? C(0xe67ab5) : C(0xf7a8d2), cB = ring === 0 ? C(0xfbe3ef) : C(0xfff6fa);
        addBlade(plotBroad, {
          x: x + Math.sin(yaw) * 0.025, y: y + 0.02, z: z + Math.cos(yaw) * 0.025,
          len: (ring === 0 ? 0.24 : 0.17) * s, wid: (ring === 0 ? 0.13 : 0.095) * s, yaw,
          rise: ring === 0 ? rr(0.5, 0.72) : rr(0.95, 1.2), fall: ring === 0 ? rr(0.75, 0.98) : rr(0.3, 0.55),
          seg: 3, curve: 1.7, fold: 0.36, basePow: 0.6, colA: cA, colB: cB, sway: 0.4
        });
      }
    }
    // golden seed receptacle
    addBlade(plotBroad, { x, y: y + 0.02, z, len: 0.09 * s, wid: 0.09 * s, yaw: 0, rise: 1.5, fall: 0.2, seg: 2, fold: 0.6, basePow: 0.5, colA: C(0xf3c23c), colB: C(0xffe37a), sway: 0.3 });
  }

  // -----------------------------------------------------------------------
  // Specimen catalogue: scientific profiles for every flora, fauna and
  // microhabitat in the Cloud Forest Biome, plus the pickable registry.
  // Adapted from cloud-forest-vivarium (MIT) — profiles written for the
  // campus Green Swamp context.
  // -----------------------------------------------------------------------
  const SPECIMENS = [];
  const SPECIES = {
    // ---- Flora ----------------------------------------------------------
    tree: {
      kind: 'FLORA', group: 'Canopy tree', common: 'Java plum (Jamun)', sci: 'Syzygium cumini', family: 'Myrtaceae',
      status: 'Least Concern', tone: 'ok', native: 'Indian subcontinent & Southeast Asia', size: '8–20 m tall, crown 6–12 m wide',
      habitat: 'Laterite plateau edges, swamp margins and moist deciduous groves',
      roleLabel: 'Ecological role', role: 'Canopy shade, fruit for birds and bats, leaf litter for the detritus food web',
      behavior: 'Evergreen; cauliflorous flower clusters are bat- and insect-pollinated; purple fruit ripens through the monsoon.',
      fact: 'The trunk is hollow and buttressed — a natural planter for moss, bromeliads and liana roots.',
      desc: 'A broad-crowned evergreen that anchors the west-bank grove. Its limbs are draped with lianas, epiphytic bromeliads and moss, and its crown casts the dappled shade the understory depends on.'
    },
    wildbanana: {
      kind: 'FLORA', group: 'Understory herb', common: 'Cliff banana', sci: 'Ensete superbum', family: 'Musaceae',
      status: 'Native · Western Ghats', tone: 'ok', native: 'Western Ghats and Konkan, India', size: '2–4 m tall, leaves 1–1.5 m',
      habitat: 'Rocky laterite slopes, moist forest clearings and stream banks',
      roleLabel: 'Ecological role', role: 'Fast-growing shelter for frogs and insects; its rain-filled leaf sheaths trap water',
      behavior: 'Monocarpic — flowers once, then dies back after setting seed.',
      fact: 'Unlike cultivated bananas it is not stoloniferous: it grows from a swollen base wedged into rock crevices.',
      desc: 'A wild, rock-loving banana with a thick pseudostem and paddle-shaped leaves that shred in the wind and funnel monsoon rain to the roots.'
    },
    fern: {
      kind: 'FLORA', group: 'Fern', common: 'Tuberous sword fern', sci: 'Nephrolepis cordifolia', family: 'Nephrolepidaceae',
      status: 'Native · Common', tone: 'ok', native: 'Tropical Asia to Polynesia', size: 'Fronds 0.5–1.2 m long, arching',
      habitat: 'Shaded banks, tree bases and mossy rocks',
      roleLabel: 'Ecological role', role: 'Dense ground cover that holds soil moisture and shelters small frogs',
      behavior: 'Spreads by scaly stolons and tubers; fertile fronds carry rows of round spore cases under each pinna.',
      fact: 'A single arching frond can bear more than fifty pairs of pinnae, each lined with two rows of spores.',
      desc: 'Feathery sword-shaped fronds arch over the bank. Older fronds turn bronze and collapse into the leaf litter, building the sponge-like humus layer.'
    },
    calathea: {
      kind: 'FLORA', group: 'Prayer plant', common: 'Pampano', sci: 'Calathea lutea', family: 'Marantaceae',
      status: 'Cultivated exotic', tone: 'info', native: 'Tropical America', size: '1–2.5 m tall',
      habitat: 'Humid shade and wet ditches',
      roleLabel: 'Ecological role', role: 'Broad leaves shed heavy rain and provide shelter for tree frogs',
      behavior: 'Leaves fold upward at night — a nyctinastic movement powered by swollen pulvini at the leaf stalk.',
      fact: 'The pale underside of each leaf reflects light and is often mistaken for an exotic flower.',
      desc: 'A clump-forming ginger relative with large paddle-shaped leaves, silver-green beneath and pleated above, each creased by a strong midrib.'
    },
    arrowhead: {
      kind: 'FLORA', group: 'Aroid', common: 'Giant taro', sci: 'Alocasia macrorrhizos', family: 'Araceae',
      status: 'Naturalised · Common', tone: 'info', native: 'Southeast Asia & Malesia', size: '1–2 m tall, leaves to 1.2 m',
      habitat: 'Swamp margins, roadside ditches and seepages',
      roleLabel: 'Ecological role', role: 'Shades the water edge; its leaf axils hold rain for insects',
      behavior: 'Produces a pale spathe and spadix; corms offset into dense clumps.',
      fact: 'Its sap contains needle-shaped calcium oxalate crystals that irritate skin — handle it with care.',
      desc: 'Arrowhead-shaped leaves on long fleshy stalks give the swamp edge its lush tropical silhouette. Droplets roll off its waxy cuticle into the shallows below.'
    },
    heartleaf: {
      kind: 'FLORA', group: 'Aroid climber', common: 'Heart-leaf philodendron', sci: 'Philodendron hederaceum', family: 'Araceae',
      status: 'Cultivated exotic', tone: 'info', native: 'Central America & the Caribbean', size: 'Vines 1–4 m long',
      habitat: 'Humid understory, tree bases and fallen logs',
      roleLabel: 'Ecological role', role: 'Low trailing cover that hides the forest floor and shelters invertebrates',
      behavior: 'Climbs by aerial roots; leaves hang from long petioles and track low light.',
      fact: 'The leaf surface turns glossy when turgid — the first visible sign of water stress is a dull, matte sheen.',
      desc: 'A trailing aroid with glossy heart-shaped leaves that shingle along logs and tree bases, thriving in the deep shade of the grove.'
    },
    bromeliad: {
      kind: 'FLORA', group: 'Epiphyte', common: 'Silver vase bromeliad', sci: 'Aechmea fasciata', family: 'Bromeliaceae',
      status: 'Cultivated exotic', tone: 'info', native: 'Atlantic Forest, Brazil', size: 'Rosette 0.4–0.8 m, flower spike to 1 m',
      habitat: 'Epiphytic on trunks and limbs, on rocks and the fallen log',
      roleLabel: 'Ecological role', role: 'Its leaf tank holds a miniature aquatic ecosystem for insects, tadpoles and microbes',
      behavior: 'Leaves are arranged in a tight spiral rosette (golden-angle phyllotaxis) around a central reservoir.',
      fact: 'The silver sheen comes from tiny peltate scales that absorb water and dissolved nutrients straight from rain.',
      desc: 'Stiff strap-shaped leaves form an urn that stores rainwater — a phytotelma. The inner leaves blush rose-pink around a powdery flower spike.'
    },
    orchid: {
      kind: 'FLORA', group: 'Orchid', common: 'Dendrobium orchid', sci: 'Dendrobium ovatum', family: 'Orchidaceae',
      status: 'Native · Western Ghats', tone: 'ok', native: 'Western Ghats, India', size: '0.3–0.6 m, flowers 1–2 cm',
      habitat: 'Epiphytic on mossy bark and warm humid shade',
      roleLabel: 'Ecological role', role: 'Nectar and pollen for small bees; a humidity indicator of undisturbed shade',
      behavior: 'Pseudobulbs store water between monsoons; flowers appear in dense clusters along the cane.',
      fact: 'Orchid seeds are dust-fine and have no food store — they must partner with a mycorrhizal fungus to germinate.',
      desc: 'Clusters of small pink-and-gold blossoms rise on slender stems from swollen canes. Roots grip the bark and absorb moisture straight from the humid air.'
    },
    grass: {
      kind: 'FLORA', group: 'Grass', common: 'Vetiver', sci: 'Chrysopogon zizanioides', family: 'Poaceae',
      status: 'Native · Planted', tone: 'ok', native: 'Indian subcontinent', size: '0.5–1.5 m tuft',
      habitat: 'Damp grassland, field bunds and swamp banks',
      roleLabel: 'Ecological role', role: 'Bank stabiliser — dense roots bind soil and filter runoff before it reaches the swamp',
      behavior: 'Drought-tolerant C4 grass; non-invasive sterile cultivars spread only by clumping.',
      fact: 'Its aromatic roots can reach 2–3 m deep, which is why it is planted along eroding banks across the tropics.',
      desc: 'Stiff upright tufts of narrow leaves crowd the bank between the grove and the lawn, their roots knitting the soil together.'
    },
    reed: {
      kind: 'FLORA', group: 'Emergent aquatic', common: 'Narrow-leaved cattail', sci: 'Typha angustifolia', family: 'Typhaceae',
      status: 'Native · Common', tone: 'ok', native: 'Cosmopolitan in temperate and tropical wetlands', size: '1–2 m tall',
      habitat: 'Shallow water and saturated swamp margins',
      roleLabel: 'Ecological role', role: 'Roots oxygenate and filter the water; stems shelter fish fry, dragonflies and water birds',
      behavior: 'Rhizomes spread sideways to form dense stands; wind-pollinated flower spikes ripen into velvety brown seed heads.',
      fact: 'One cattail seed head can release more than 200,000 wind-blown seeds.',
      desc: 'Tall reed blades and brown poker-shaped seed heads line the water’s edge, softening the boundary between bank and swamp.'
    },
    pad: {
      kind: 'FLORA', group: 'Water lily', common: 'Blue water lily', sci: 'Nymphaea nouchali', family: 'Nymphaeaceae',
      status: 'Native · Common', tone: 'ok', native: 'South and Southeast Asia', size: 'Pads 10–30 cm across',
      habitat: 'Still, shallow freshwater up to 1 m deep',
      roleLabel: 'Ecological role', role: 'Pads shade the shallows and give butterflies and dragonflies basking platforms',
      behavior: 'Flowers open in the morning and close by afternoon; pads are buoyed by spongy air channels.',
      fact: 'The notched, floating pad is a masterclass in air-filled buoyancy — its underside is purple with anthocyanin.',
      desc: 'Floating circular pads, each slit by a V-shaped notch, dot the swamp surface. The pads’ shade keeps the water cool beneath them.'
    },
    lotus: {
      kind: 'FLORA', group: 'Water lotus', common: 'Sacred lotus', sci: 'Nelumbo nucifera', family: 'Nelumbonaceae',
      status: 'Native · Cultivated', tone: 'ok', native: 'Asia, from India to China', size: 'Flowers 10–25 cm, leaves raised 0.5–1.5 m',
      habitat: 'Sunlit ponds and slow shallow water',
      roleLabel: 'Ecological role', role: 'Nectar source for bees; seeds feed water birds',
      behavior: 'Flowers are thermogenic — they warm themselves a few degrees above air temperature to attract pollinators.',
      fact: 'Lotus leaves are superhydrophobic: rain beads into spheres and rolls off, carrying dust away — the lotus effect.',
      desc: 'Pink-tipped petals cup a golden seed pod above the pads, an unmistakable emblem of still freshwater across Asia.'
    },
    moss: {
      kind: 'FLORA', group: 'Bryophyte', common: 'Cushion moss', sci: 'Leucobryum sp.', family: 'Dicranaceae',
      status: 'Native', tone: 'ok', native: 'Pantropical', size: 'Cushions 2–10 cm thick',
      habitat: 'Damp soil, logs, rocks and tree roots',
      roleLabel: 'Ecological role', role: 'Sponge-like water store that keeps the grove floor humid and buffers heavy rain',
      behavior: 'No true roots or vascular tissue — absorbs water and nutrients directly through its leaves.',
      fact: 'Dry moss turns crisp and pale, then greens and expands within minutes of the first rain.',
      desc: 'Velvety green cushions blanket stones, roots and the fallen log, holding in moisture like a living sponge.'
    },
    waxcap: {
      kind: 'FLORA', group: 'Fungus', common: 'Scarlet waxcap', sci: 'Hygrocybe coccinea', family: 'Hygrophoraceae',
      status: 'Native · Saprotroph', tone: 'ok', native: 'Widespread in tropical and temperate regions', size: 'Cap 2–5 cm, stem 3–7 cm',
      habitat: 'Damp litter and mossy grassland',
      roleLabel: 'Ecological role', role: 'Decomposer — breaks down leaf litter and recycles nutrients to the soil',
      behavior: 'Fruiting bodies appear fresh after monsoon showers; caps are waxy and vivid scarlet to orange.',
      fact: 'Waxcaps are sensitive to soil disturbance and nutrient enrichment, so they are indicators of healthy, undisturbed ground.',
      desc: 'Scarlet caps glow against the dark litter, each flecked with pale scales and carried on a slender pale stem.'
    },
    pinwheel: {
      kind: 'FLORA', group: 'Fungus', common: 'Blood-red webcap', sci: 'Cortinarius sanguineus', family: 'Cortinariaceae',
      status: 'Native · Saprotroph', tone: 'ok', native: 'Pantropical & temperate forest litter', size: 'Cap 1–4 cm',
      habitat: 'Decaying wood and leaf litter in deep shade',
      roleLabel: 'Ecological role', role: 'Decomposer of cellulose and lignin; its mycelium binds litter into soil',
      behavior: 'Forms ectomycorrhizal-like partnerships with nearby roots; fruiting bodies follow warm rain.',
      fact: 'Its deep blood-red pigment, sanguinarine-like anthraquinones, does not fade when the cap dries.',
      desc: 'Clusters of small dark-crimson caps emerge from the humus, recycling the grove’s fallen leaves back into soil.'
    },
    bolete: {
      kind: 'FLORA', group: 'Fungus', common: 'Black bolete', sci: 'Phlebopus portentosus', family: 'Boletinellaceae',
      status: 'Native · Edible', tone: 'ok', native: 'South and Southeast Asia', size: 'Cap 5–15 cm, stem stout',
      habitat: 'Soil and buried roots near trees and logs',
      roleLabel: 'Ecological role', role: 'Mycorrhizal partner of canopy roots; moves water and minerals to the trees',
      behavior: 'Forms large tan-brown caps after monsoon rain; pores under the cap replace gills.',
      fact: 'It is one of the few boletes cultivated in captivity, and is prized as food across mainland Southeast Asia.',
      desc: 'A stout tan-capped mushroom that rises beside the log and tree roots, its spongy pore layer hidden under the cap.'
    },
    log: {
      kind: 'HABITAT', group: 'Nurse log', common: 'Fallen canopy log', sci: 'decaying hardwood', family: 'Microhabitat',
      status: 'Nurse log', tone: 'info', native: 'Grove floor (Green Swamp west bank)', size: '~4.7 m long, 0.4 m diameter',
      habitat: 'Shaded, humid ground at the bank–swamp boundary',
      roleLabel: 'Ecological role', role: 'Nurse log: moss, ferns, bromeliads, fungi, woodlice, ants and frogs all live on or in it',
      behavior: 'Slowly decomposed by fungi and isopods; holds moisture through dry spells and softens rain impact.',
      fact: 'A single fallen tree can host more species during its decomposition than the standing tree did while alive.',
      desc: 'A mossy, fungi-crusted trunk lying half in the shade and half toward the shallows. It is the busiest address in the grove — dart frogs perch on it while woodlice and ants work its surface.'
    },
    fig: {
      kind: 'FLORA', group: 'Fruit', common: 'Fallen fig', sci: 'Ficus sp.', family: 'Moraceae',
      status: 'Native · Food cache', tone: 'ok', native: 'Pantropical', size: 'Fruit ~3–4 cm across',
      habitat: 'Grove floor near ant trails',
      roleLabel: 'Ecological role', role: 'Sugar-rich food drop that fuels the leaf-cutter ant column and fruit flies',
      behavior: 'Soft fig fruit ferments quickly on the humid floor, attracting ants, butterflies and beetles.',
      fact: 'Figs are keystone fruits: on cloud-forest floors they supply food when little else is ripe.',
      desc: 'A squashed, split fig lies beside the ant trail. Its pale flesh is already being carved up by leaf-cutter workers.'
    },

    // ---- Fauna ----------------------------------------------------------
    morpho: {
      kind: 'FAUNA', group: 'Butterfly', common: 'Blue morpho', sci: 'Morpho peleides', family: 'Nymphalidae',
      status: 'Least Concern', tone: 'ok', native: 'Central America and northern South America', size: 'Wingspan 12–15 cm (grove morphs slightly larger)',
      habitat: 'Forest understory, clearings and edges near water',
      roleLabel: 'Diet', role: 'Nectar, rotting fruit and tree sap; caterpillars eat Fabaceae leaves',
      behavior: 'Erratic, bouncing flight with gliding pauses. Wings are electric blue above and eyespotted brown below; roosts under leaves at night.',
      fact: 'The blue is structural colour — microscopic ridges on wing scales scatter blue light; there is no blue pigment at all.',
      desc: 'A flash of electric blue in the dappled grove. When it lands and folds its wings it vanishes into a brown leaf-like underside ringed with eyespots.'
    },
    frogBlue: {
      kind: 'FAUNA', group: 'Poison dart frog', common: 'Blue poison dart frog', sci: 'Dendrobates tinctorius "Azureus"', family: 'Dendrobatidae',
      status: 'Least Concern', tone: 'ok', native: 'Sipaliwini savanna, southern Suriname (Azureus morph of D. tinctorius)',
      size: 'Adult 3–4.5 cm (displayed enlarged)', habitat: 'Humid leaf litter, log surfaces and epiphyte axils',
      roleLabel: 'Diet', role: 'Ants, termites, mites and tiny beetles',
      behavior: 'Diurnal and territorial; sits alert, pulses its throat, and flicks a sticky tongue in milliseconds. Carries tadpoles to water held in bromeliads.',
      fact: 'Its potent skin alkaloids are sequestered from its diet of ants and mites — captive-bred frogs fed other food are not toxic.',
      desc: 'A bead-bright azure frog with black spotting and golden eyes. One of the most attentive parents in the grove: it moves its tadpoles piggyback to bromeliad tanks.'
    },
    frogYellow: {
      kind: 'FAUNA', group: 'Poison dart frog', common: 'Yellow-banded poison frog', sci: 'Dendrobates leucomelas', family: 'Dendrobatidae',
      status: 'Least Concern', tone: 'ok', native: 'Orinoco basin — Venezuela, Guyana, northern Brazil',
      size: 'Adult 3–4 cm (displayed enlarged)', habitat: 'Humid forest floor, roots and fallen logs',
      roleLabel: 'Diet', role: 'Ants, termites and small arthropods',
      behavior: 'Bold and diurnal. Calls in short trills from under cover; hops in quick bursts and freezes when disturbed.',
      fact: 'The black bands break up its outline against dappled light — disruptive camouflage on top of warning colouration.',
      desc: 'A canary-yellow frog crossed by bold black bands and blotches. Its bright pattern advertises distastefulness to predators; its throat pulses steadily as it breathes.'
    },
    ant: {
      kind: 'FAUNA', group: 'Leaf-cutter ant', common: 'Leaf-cutter ant (worker)', sci: 'Atta cephalotes', family: 'Formicidae',
      status: 'Least Concern', tone: 'ok', native: 'Neotropical forests',
      size: 'Worker 4–12 mm (enlarged for visibility)', habitat: 'Grove floor, trails and leaf litter',
      roleLabel: 'Diet', role: 'Does not eat leaves — feeds cut foliage to a symbiotic fungus and eats the fungus',
      behavior: 'Runs in pheromone-marked columns; larger workers carry leaf fragments, smaller ones ride them as guards.',
      fact: 'The colony functions as a superorganism: its fungus garden digests cellulose the ants cannot, and the ants tend it like a crop.',
      desc: 'A rust-coloured column of workers streams between a fallen fig and the log, each carrying a small green leaf fragment held like a pennant.'
    },
    woodlouse: {
      kind: 'FAUNA', group: 'Isopod (pill bug)', common: 'Common pill woodlouse', sci: 'Armadillidium vulgare', family: 'Armadillidiidae',
      status: 'Not Evaluated', tone: 'info', native: 'Mediterranean; introduced worldwide', size: '8–15 mm long',
      habitat: 'Damp rotting wood, moss and leaf litter',
      roleLabel: 'Diet', role: 'Detritivore — shreds decaying wood and leaves, speeding decomposition',
      behavior: 'Congregates in moist crevices; rolls into a tight ball when disturbed or when the air dries.',
      fact: 'Woodlice are crustaceans, more closely related to crabs and shrimp than to insects, and breathe through gill-like pleopods.',
      desc: 'Armoured grey-violet segments trundle along the mossy log. Their chewing opens up rotting wood for fungi and bacteria, keeping the nutrient cycle moving.'
    },
    puppy: {
      kind: 'FAUNA', group: 'Domestic dog · Indie mix twin', common: 'Campus puppy', sci: 'Canis lupus familiaris', family: 'Canidae',
      status: 'Hand-built look-alike · ink & cream twin', tone: 'ok',
      native: 'Indian native dog (Indie) or mix — Indian subcontinent; this pup lives on the Bamboo Grove lawn',
      size: '0.62 m tall at the head in the 3D twin · 26 joints · 220,378 triangles · expected adult 12–20 kg, 45–60 cm tall',
      habitat: 'Open grass between the Bamboo Grove and the main road; rests in leaf litter on packed dirt',
      roleLabel: 'Diet', role: 'Omnivore — puppy food, kibble and canteen rice, plus biscuits and the occasional scrap from students',
      behavior: 'Age 5–8 weeks (visual guess): mouthy, curious and quick to bond. The 3D twin trots the lawn verge, pauses to sniff and look around, and breaks into Happy (tail-wagging paw prance) when focused. Its four seamless rig loops are Idle (breathing, ear and tail drift), Walk (diagonal trot), Happy (rapid tail wag) and LookAround (head turn with body counter-sway).',
      fact: 'Updated from the custom Blender puppy: a 26-joint skeleton (with a hinged jaw) moves 220,378 triangles, with 128k dark and 36k cream fur strands across five looping clips including a jaw-opening Bark. The twin is a hand-built look-alike, not a 3D scan.',
      desc: 'A short-coated black pup with a cream chest bib, white muzzle, chin, chest and hind-toe markings, folded ears and a tail that curls up. He patrols the lawn below the Bamboo Grove; his Bio-Scanner twin brings the coat to life as it trots, looks around and wags.',
      photo: true,
      photoCap: 'Real pup reference photo · the 3D twin is a hand-built look-alike, not a 3D scan. Click the photo to open the Puppy Lab.',
      profile: [
        ['Age (visual guess)', '5–8 weeks'],
        ['Likely type', 'Indian native dog (Indie) or mix'],
        ['Coat', 'Short, black'],
        ['White markings', 'Muzzle, chin, chest, hind toes'],
        ['Ears and tail', 'Folded ears, tail curls up']
      ],
      careTitle: 'Care for this age',
      care: [
        { h: 'Vet visit', p: 'Ask a vet about deworming and the first combined vaccine (usually at 6–8 weeks, with boosters to 16 weeks) and rabies vaccine (usually at 12 weeks).' },
        { h: 'Bite or scratch first aid', p: 'If he bites or scratches someone, wash the wound with soap and running water for 15 minutes and see a doctor the same day about rabies shots.', urgent: true }
      ],
      disclaimer: 'This is a hand-built look-alike, not a 3D scan. Vitals and growth are textbook-style estimates, not readings from him, and can’t show whether he is healthy.',
      labFacts: [
        ['Common name', 'Campus puppy (twin)'],
        ['Scientific name', 'Canis lupus familiaris'],
        ['Family / order', 'Canidae · Carnivora · Mammalia'],
        ['Likely type', 'Indian native dog (Indie) or mix'],
        ['Age now (guess)', '5–8 weeks'],
        ['Coat', 'Short, black'],
        ['White markings', 'Muzzle, chin, chest, hind toes'],
        ['Ears and tail', 'Folded ears, tail curls up'],
        ['Diet', 'Omnivore — puppy food, kibble, rice, biscuits'],
        ['Adult size', 'Medium: 12–20 kg, 45–60 cm tall'],
        ['Lifespan', '10–13 years'],
        ['Native range', 'Indian subcontinent (Indie dogs), mixed breed worldwide']
      ],
      labCareHeading: 'Care for this age',
      twinNote: 'Twin disclaimer: this is a hand-built look-alike, not a 3D scan. Vitals and growth are textbook-style estimates, not readings from him, and can’t show whether he is healthy.'
    }
  };

  function registerSpec(key, x, y, z, opts = {}) {
    const data = SPECIES[key];
    if (!data) return null;
    const spec = {
      id: SPECIMENS.length + 1, key, data,
      pos: new THREE.Vector3(x, y, z),
      radius: opts.radius || 0.5, viewSize: opts.viewSize || 2,
      getPos: null, mover: false, label: data.common
    };
    if (opts.spheres && opts.spheres.length) spec.spheres = opts.spheres;
    SPECIMENS.push(spec); return spec;
  }
  const _moverPos = new THREE.Vector3();
  function registerMover(key, getPos, opts = {}) {
    const data = SPECIES[key];
    if (!data) return null;
    const spec = {
      id: SPECIMENS.length + 1, key, data,
      pos: new THREE.Vector3(), radius: opts.radius || 0.4, viewSize: opts.viewSize || 1.8,
      getPos, mover: true, label: data.common
    };
    SPECIMENS.push(spec);
    spec.pos.copy(getPos());
    return spec;
  }

  // -----------------------------------------------------------------------
  // Ground litter decals, fallen log, rocks, moss, fungi & cloud-forest trees
  // -----------------------------------------------------------------------
  function splotchTexture(baseRgb, accentRgb) {
    return canvasTexture(makeCanvas(256, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      // irregular blob path
      const pts = [];
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU, r = 96 + rr(-20, 22);
        pts.push([128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.94]);
      }
      g.beginPath(); g.moveTo((pts[0][0] + pts[13][0]) / 2, (pts[0][1] + pts[13][1]) / 2);
      for (let i = 0; i < 14; i++) {
        const a = pts[i], b = pts[(i + 1) % 14];
        g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      }
      g.closePath(); g.clip();
      const rg = g.createRadialGradient(128, 128, 10, 128, 128, 130);
      rg.addColorStop(0, 'rgba(' + baseRgb + ',0.92)'); rg.addColorStop(0.62, 'rgba(' + baseRgb + ',0.72)'); rg.addColorStop(1, 'rgba(' + baseRgb + ',0.0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
      // speckles: leaf scraps, pebbles, moss flecks
      for (let i = 0; i < 130; i++) {
        const r = rr(3, 11), x = rr(20, 236), y = rr(20, 236);
        g.fillStyle = 'rgba(' + (rnd() > 0.45 ? accentRgb : baseRgb) + ',' + rr(0.25, 0.6).toFixed(2) + ')';
        g.beginPath(); g.ellipse(x, y, r, r * rr(0.35, 0.8), rr(0, TAU), 0, TAU); g.fill();
      }
      const dark = g.createRadialGradient(128, 128, 50, 128, 128, 150);
      dark.addColorStop(0, 'rgba(0,0,0,0)'); dark.addColorStop(1, 'rgba(0,0,0,0.4)');
      g.fillStyle = dark; g.fillRect(0, 0, w, h);
    }));
  }
  const decalMats = [
    new THREE.MeshStandardMaterial({ map: splotchTexture('42,30,17', '92,62,30'), transparent: true, depthWrite: false, roughness: 1, metalness: 0 }),
    new THREE.MeshStandardMaterial({ map: splotchTexture('30,48,20', '70,104,40'), transparent: true, depthWrite: false, roughness: 1, metalness: 0 }),
    new THREE.MeshStandardMaterial({ map: splotchTexture('54,38,20', '128,86,34'), transparent: true, depthWrite: false, roughness: 1, metalness: 0 })
  ];
  const decalPlane = new THREE.PlaneGeometry(1, 1);
  function addDecal(x, z, size, matIdx) {
    const m = new THREE.Mesh(decalPlane, decalMats[matIdx % 3]);
    m.rotation.x = -Math.PI / 2; m.rotation.z = rr(0, TAU);
    m.position.set(x, 0.028 + rnd() * 0.012, z);
    m.scale.set(size * rr(0.85, 1.3), size, 1);
    m.renderOrder = 1; m.receiveShadow = true;
    vivRoot.add(m);
  }

  const accWood = new GeoAcc(), accRock = new GeoAcc(), accMoss = new GeoAcc(), accCap = new GeoAcc(), accStem = new GeoAcc();
  const _up = new THREE.Vector3(0, 1, 0), _dir = new THREE.Vector3();
  function cylBetween(acc, ax, ay, az, bx, by, bz, r0, r1, color, radial = 7) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, len = Math.hypot(dx, dy, dz);
    _dir.set(dx / len, dy / len, dz / len); _q.setFromUnitVectors(_up, _dir);
    _m4.compose(_v3.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2), _q, _s3.set(1, 1, 1));
    acc.add(new THREE.CylinderGeometry(r1, r0, len, radial, 1), color, _m4);
  }
  function addMoss(x, y, z, rx, ry, rz, hex) {
    accMoss.add(new THREE.IcosahedronGeometry(1, 1), C(hex), xform(x, y, z, rr(-0.25, 0.25), rr(0, TAU), rr(-0.25, 0.25), rx, ry, rz));
  }
  function addShroom(x, z, y, kind) {
    const n = 1 + Math.floor(rnd() * 4);
    const capCol = kind === 0 ? C(0xc94a1c) : kind === 1 ? C(0xb4301f) : C(0xc79a5a);
    const stemCol = C(0xe9dfc6);
    for (let i = 0; i < n; i++) {
      const sx = x + rr(-0.22, 0.22), sz = z + rr(-0.22, 0.22), r = rr(0.055, 0.13), hgt = rr(0.12, 0.3);
      accStem.add(new THREE.CylinderGeometry(r * 0.24, r * 0.34, hgt, 6), stemCol, xform(sx, y + hgt / 2, sz, rr(-0.2, 0.2), 0, rr(-0.2, 0.2), 1, 1, 1));
      accCap.add(new THREE.SphereGeometry(r, 8, 5, 0, TAU, 0, Math.PI * 0.56), capCol, xform(sx + rr(-0.02, 0.02), y + hgt, sz, rr(-0.18, 0.18), rr(0, TAU), rr(-0.18, 0.18), 1, 0.62, 1));
      if (kind === 0 && rnd() > 0.35) {
        // pale warts on the fly-agaric style caps
        for (let w = 0; w < 3; w++) accCap.add(new THREE.SphereGeometry(r * 0.13, 4, 3), C(0xf1e6cf), xform(sx + rr(-r * 0.5, r * 0.5), y + hgt + r * 0.36, sz + rr(-r * 0.5, r * 0.5), 0, 0, 0, 1, 0.6, 1));
      }
    }
  }

  // ---- Cloud-forest canopy trees -----------------------------------------
  const barkMat = cekMat({ map: barkTex, color: new THREE.Color(0.62, 0.54, 0.44) });
  const crownMats = [[0.030, 0.085, 0.032], [0.042, 0.115, 0.040], [0.060, 0.150, 0.050]].map(rgb => cekMat({ color: new THREE.Color(rgb[0], rgb[1], rgb[2]) }));
  const icoGeo = new THREE.IcosahedronGeometry(1, 1);

  function addCloudTree(x, z, o) {
    const g = new THREE.Group(); g.position.set(x, 0, z); vivRoot.add(g);
    const h = o.h, r0 = o.r0 || 0.46, R = o.R, lean = rr(-0.5, 0.5), leanZ = rr(-0.4, 0.4);
    // buttressed, gently leaning trunk in two tapered sections
    const seg1H = h * 0.52, seg2H = h * 0.52;
    const s1 = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 0.8, r0 * 1.45, seg1H, 9, 1), barkMat);
    s1.position.set(lean * 0.18, seg1H / 2, leanZ * 0.18); s1.rotation.z = -lean * 0.14; s1.rotation.x = leanZ * 0.14;
    const s2 = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 0.42, r0 * 0.8, seg2H, 9, 1), barkMat);
    s2.position.set(lean * 0.62, h * 0.72, leanZ * 0.62); s2.rotation.z = -lean * 0.3; s2.rotation.x = leanZ * 0.3;
    [s1, s2].forEach(m => { m.castShadow = true; m.receiveShadow = true; g.add(m); });
    // buttress roots
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 + rr(-0.3, 0.3), len = rr(0.9, 1.5) * r0 * 2.4;
      const root = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 0.2, r0 * 0.5, len, 5), barkMat);
      root.position.set(Math.cos(a) * len * 0.42, 0.28, Math.sin(a) * len * 0.42);
      root.quaternion.setFromUnitVectors(_up, _dir.set(Math.cos(a), 0.55, Math.sin(a)).normalize());
      root.castShadow = true; g.add(root);
    }
    // spreading limbs
    const topX = lean * 0.9, topZ = leanZ * 0.9, topY = h * 0.86;
    const branchEnds = [];
    const nb = 5;
    for (let i = 0; i < nb; i++) {
      const a = i * TAU / nb + rr(-0.35, 0.35), bl = R * rr(0.55, 0.85), riseY = rr(0.2, 1.0);
      const sx = topX * 0.7, sy = topY - rr(0.1, 1.2), sz = topZ * 0.7;
      const mx = sx + Math.cos(a) * bl * 0.55, my = sy + riseY * 0.55, mz = sz + Math.sin(a) * bl * 0.55;
      const ex = sx + Math.cos(a) * bl * 1.05, ey = sy + riseY, ez = sz + Math.sin(a) * bl * 1.05;
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(sx, sy, sz), new THREE.Vector3(mx, my, mz), new THREE.Vector3(ex, ey, ez));
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 7, r0 * rr(0.2, 0.3), 5, false), barkMat);
      tube.castShadow = true; g.add(tube);
      branchEnds.push([ex, ey, ez]);
    }
    // dense crown core blobs (cast dappled shadow) + leaf shell
    const cy = h;
    for (let i = 0; i < 8; i++) {
      const a = rr(0, TAU), rad = R * rr(0.15, 0.62);
      const blob = new THREE.Mesh(icoGeo, crownMats[i % 3]);
      blob.position.set(topX + Math.cos(a) * rad, cy + rr(-1.1, 1.3), topZ + Math.sin(a) * rad);
      blob.scale.set(R * rr(0.30, 0.44), R * rr(0.2, 0.29), R * rr(0.30, 0.44));
      blob.rotation.set(rr(0, TAU), rr(0, TAU), rr(0, TAU));
      blob.castShadow = true; blob.receiveShadow = true; g.add(blob);
    }
    const leaves = o.leaves || 620, lscale = o.leafScale || 1;
    for (let i = 0; i < leaves; i++) {
      const ux = rr(-1, 1), uy = rr(-0.5, 1), uz = rr(-1, 1), ul = Math.hypot(ux, uy, uz) || 1;
      const nx = ux / ul, ny = uy / ul, nz = uz / ul, rad = R * rr(0.58, 1.08);
      const lx = x + topX + nx * rad, ly = cy + ny * rad * 0.64, lz = z + topZ + nz * rad;
      if (ly < cy - R * 0.5) continue;
      const len = rr(0.44, 0.74) * lscale, tone = rnd();
      const cA = mix3(C(0x0c3118), C(0x1c5726), rnd()), cB = tone > 0.92 ? mix3(C(0x7ea63a), C(0xb2c050), rnd()) : mix3(C(0x2c7a32), C(0x62a642), rnd());
      addBlade(plotCanopy, {
        x: lx, y: ly, z: lz, len, wid: len * rr(0.46, 0.64), yaw: Math.atan2(nx, nz) + rr(-1.15, 1.15),
        rise: Math.asin(clampN(ny, -0.7, 1)) * 0.6 + rr(-0.05, 0.55), fall: rr(0.35, 0.95), seg: 4, curve: 1.6,
        fold: rr(0.16, 0.32), roll: rr(-0.35, 0.35), basePow: 0.68, colA: cA, colB: cB, sway: rr(1.3, 2.1)
      });
    }
    // hanging lianas with small leaves
    for (let l = 0; l < 2; l++) {
      const be = branchEnds[(l * 2 + 1) % branchEnds.length];
      const L = rr(2.2, 3.8), sway = rr(-0.35, 0.35);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(be[0] * 0.86, be[1], be[2] * 0.86),
        new THREE.Vector3(be[0] * 0.92 + sway * 0.3, be[1] - L * 0.45, be[2] * 0.92 + sway * 0.3),
        new THREE.Vector3(be[0] * 0.98 + sway, Math.max(1.1, be[1] - L), be[2] * 0.98 + sway)
      ]);
      const vine = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.028, 4, false), barkMat);
      g.add(vine);
      // leaf pairs along the liana, in world coordinates
      for (let k = 1; k <= 11; k++) {
        const p = curve.getPoint(k / 12), off = rr(0, TAU);
        for (const sd of [-1, 1]) {
          addBlade(plotCanopy, {
            x: x + p.x, y: p.y, z: z + p.z, len: rr(0.22, 0.34), wid: rr(0.12, 0.17), yaw: off + sd * 1.2 + rr(-0.3, 0.3),
            rise: rr(-0.2, 0.4), fall: rr(0.4, 0.8), seg: 3, fold: 0.25, colA: C(0x1b5528), colB: mix3(C(0x479640), C(0x86bb4a), rnd()), sway: 1.9
          });
        }
      }
    }
    // epiphytes: bromeliads & moss on the trunk and in limb forks
    for (let e = 0; e < 2; e++) {
      const a = rr(0, TAU), yy = h * rr(0.42, 0.7);
      addBromeliad(x + topX * 0.2 + Math.cos(a) * r0 * 0.8, z + topZ * 0.2 + Math.sin(a) * r0 * 0.8, yy, rr(0.55, 0.75), rr(0.5, 0.95), a);
    }
    addMoss(x + r0 * 0.5, 0.42, z + r0 * 0.4, 0.55, 0.28, 0.48, 0x2e5423);
    addMoss(x - r0 * 0.5, 0.38, z + r0 * 0.2, 0.5, 0.25, 0.55, 0x3a6428);
    return g;
  }

  // Slender understory tree / banana-like plant for the mid tier.
  function addUnderstory(x, z, h, nLeaves, leafLen, leafWid, colDeep, colLight) {
    const g = new THREE.Group(); g.position.set(x, 0, z); vivRoot.add(g);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, h, 6), barkMat);
    stem.position.y = h / 2; stem.rotation.z = rr(-0.08, 0.08); stem.castShadow = true; g.add(stem);
    for (let i = 0; i < nLeaves; i++) {
      const yaw = i * GOLDEN + rr(-0.3, 0.3), rise = rr(0.75, 1.32), fall = rr(0.85, 1.35);
      const len = rr(0.75, 1.15) * leafLen * (i < 2 ? 0.72 : 1);
      addBlade(plotCanopy, {
        x, y: h - rr(0, 0.25), z, len, wid: leafWid * (i < 2 ? 0.8 : 1), yaw, rise, fall, seg: 7, curve: 1.7,
        fold: rr(0.14, 0.26), basePow: 0.62, roll: rr(-0.14, 0.14), colA: colDeep, colB: colLight, sway: 1.5
      });
    }
    return g;
  }

  // ---- Assemble the vivarium grove -----------------------------------------
  // 1. Litter / moss / soil patches through the grove and along the bank.
  for (let i = 0; i < 34; i++) {
    const [x, z] = sampleLand(0.4, 0.8);
    addDecal(x, z, rr(2.2, 4.4), i % 3);
  }
  for (let i = 0; i < 12; i++) {
    const z = rr(33, 52.5), x = shoreX(z) - rr(0.6, 3.2);
    addDecal(x, z, rr(1.6, 2.8), rnd() > 0.4 ? 1 : 0);
  }

  // 2. Landmark cloud-forest canopy trees, kept clear of the viewing corridor.
  const TREES = [
    { x: 6.2, z: 35.9, h: 9.2, R: 3.3, r0: 0.46, leaves: 640 },
    { x: 1.9, z: 39.6, h: 8.4, R: 3.0, r0: 0.42, leaves: 560 },
    { x: 4.4, z: 47.4, h: 10.1, R: 3.7, r0: 0.52, leaves: 720 },
    { x: 9.5, z: 51.2, h: 8.8, R: 3.2, r0: 0.44, leaves: 600 },
    { x: 11.6, z: 33.1, h: 9.6, R: 3.4, r0: 0.46, leaves: 620 },
    { x: 1.3, z: 51.0, h: 8.9, R: 3.3, r0: 0.44, leaves: 580 }
  ];
  TREES.forEach(t => {
    addCloudTree(t.x, t.z, t);
    registerSpec('tree', t.x, t.h * 0.5, t.z, {
      radius: Math.max(2.2, t.R * 0.92), viewSize: 9.0,
      spheres: [{ x: t.x, y: t.h * 0.58, z: t.z, r: Math.max(2.2, t.R * 0.95) }, { x: t.x, y: 1.5, z: t.z, r: 1.05 }]
    });
  });

  // 3. Mid-tier banana / trumpet plants & saplings.
  const UPPER = [
    [10.2, 36.8, 2.9, 7, 1.22, 0.46], [5.8, 39.0, 2.5, 6, 1.1, 0.42], [8.6, 49.4, 3.1, 7, 1.25, 0.46],
    [2.9, 43.6, 2.4, 6, 1.0, 0.4], [12.2, 45.8, 2.6, 6, 1.08, 0.42], [7.0, 32.8, 2.6, 6, 1.05, 0.42],
    [0.9, 46.4, 2.2, 5, 0.95, 0.38], [9.9, 44.0, 2.0, 6, 0.72, 0.34], [13.0, 40.2, 2.3, 6, 0.8, 0.36]
  ];
  UPPER.forEach(([x, z, h, n, ll, lw], i) => {
    const deep = mix3(C(0x144524), C(0x1e5e2c), rnd()), light = mix3(C(0x3f8f3c), C(0x74b24c), rnd());
    addUnderstory(x, z, h, n, ll, lw, deep, light);
    registerSpec('wildbanana', x, h * 0.55, z, { radius: 1.0, viewSize: 3.6, spheres: [{ x, y: h * 0.62, z, r: 1.3 }, { x, y: 0.55, z, r: 0.75 }] });
  });

  // 4. Understory layers: ferns, calathea, arrowhead, heart-leaf, bromeliads.
  for (let i = 0; i < 22; i++) {
    const [x, z] = sampleLand(0.9, 0.85);
    addFern(x, z, rr(0.8, 1.3), 6 + Math.floor(rnd() * 3));
    registerSpec('fern', x, 0.42, z, { radius: 0.62, viewSize: 1.7 });
  }
  for (let i = 0; i < 30; i++) {
    const [x, z] = sampleLand(0.8, 0.85);
    addCalathea(x, z, rr(0.85, 1.35), 4 + Math.floor(rnd() * 2));
    registerSpec('calathea', x, 0.62, z, { radius: 0.62, viewSize: 1.9 });
  }
  for (let i = 0; i < 26; i++) {
    const [x, z] = sampleLand(0.6, 0.8);
    addArrowhead(x, z, rr(0.85, 1.3), 3 + (rnd() > 0.5 ? 1 : 0), rnd() > 0.55);
    registerSpec('arrowhead', x, 0.62, z, { radius: 0.68, viewSize: 2.0 });
  }
  for (let i = 0; i < 36; i++) {
    const [x, z] = sampleLand(0.45, 0.9);
    addHeartLeaf(x, z, rr(0.9, 1.35), 4 + Math.floor(rnd() * 3), 0, 0.45);
    registerSpec('heartleaf', x, 0.34, z, { radius: 0.55, viewSize: 1.6 });
  }
  for (let i = 0; i < 13; i++) {
    const [x, z] = sampleLand(0.7, 0.85);
    addBromeliad(x, z, 0.02, rr(0.85, 1.2));
    registerSpec('bromeliad', x, 0.34, z, { radius: 0.46, viewSize: 1.45 });
  }
  for (let i = 0; i < 9; i++) {
    const [x, z] = sampleLand(1.0, 0.9);
    addOrchid(x, z, rr(0.85, 1.15));
    registerSpec('orchid', x, 0.5, z, { radius: 0.42, viewSize: 1.4 });
  }
  for (let i = 0; i < 52; i++) {
    const [x, z] = sampleLand(0.35, 0.95);
    addGrass(x, z, rr(0.75, 1.3), 9 + Math.floor(rnd() * 5), rnd() * 0.25);
    registerSpec('grass', x, 0.38, z, { radius: 0.45, viewSize: 1.4 });
  }

  // 5. Fallen mossy log on the bank, reaching into the shallows (hero prop).
  const LOG_A = [5.0, 43.3], LOG_B = [9.7, 45.2], LOG_R = 0.4;
  // Precomputed log-axis frame (constant): reused by frogs & woodlice per frame.
  const _LD = Math.hypot(LOG_B[0] - LOG_A[0], LOG_B[1] - LOG_A[1]);
  const _LUX = (LOG_B[0] - LOG_A[0]) / _LD, _LUZ = (LOG_B[1] - LOG_A[1]) / _LD;
  (function buildLog() {
    const steps = 4, woodDark = mix3(C(0x3a281a), C(0x543a24), rnd()), woodLite = C(0x6a4a2c);
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps, t1 = (i + 1) / steps + 0.06;
      const ax = lerp(LOG_A[0], LOG_B[0], t0), az = lerp(LOG_A[1], LOG_B[1], t0);
      const bx = lerp(LOG_A[0], LOG_B[0], t1), bz = lerp(LOG_A[1], LOG_B[1], t1);
      const rA = LOG_R * (1.04 - 0.12 * i), rB = LOG_R * (1.04 - 0.12 * (i + 1));
      cylBetween(accWood, ax, 0.34 + 0.03 * i, az, bx, 0.33, bz, rA, rB, mix3(woodDark, woodLite, rr(0.1, 0.5)), 9);
    }
    // broken branch stub & root flare
    cylBetween(accWood, 6.6, 0.55, 44.0, 7.1, 0.95, 43.5, 0.11, 0.06, woodDark, 6);
    // moss blanket & little epiphytes on top of the log
    for (let i = 0; i < 16; i++) {
      const t = rr(0.04, 0.9), ox = lerp(LOG_A[0], LOG_B[0], t), oz = lerp(LOG_A[1], LOG_B[1], t);
      addMoss(ox + rr(-0.12, 0.12), 0.6 + rr(-0.08, 0.08), oz + rr(-0.12, 0.12), rr(0.2, 0.36), rr(0.07, 0.12), rr(0.2, 0.34), pick([0x2f5a24, 0x3f6f2a, 0x264d20, 0x547f34]));
    }
    // shelf fungi on the log flank
    for (const [t, sd] of [[0.3, 1], [0.45, -1], [0.62, 1], [0.22, -1]]) {
      const ox = lerp(LOG_A[0], LOG_B[0], t), oz = lerp(LOG_A[1], LOG_B[1], t);
      const nx = (LOG_B[1] - LOG_A[1]), nz = -(LOG_B[0] - LOG_A[0]), nl = Math.hypot(nx, nz);
      accCap.add(new THREE.SphereGeometry(0.16, 7, 4, 0, TAU, 0, Math.PI * 0.5), pick([C(0xd27a2e), C(0xb95f24), C(0xe0933a)]),
        xform(ox + (nx / nl) * sd * 0.34, 0.42 + rr(-0.05, 0.08), oz + (nz / nl) * sd * 0.34, 0, Math.atan2(nx * sd, nz * sd), Math.PI * 0.48, 1, 0.45, 0.9));
    }
    // epiphytes on the log
    addBromeliad(6.1, 43.75, 0.62, 0.62, 0.35, 0.6);
    addFern(7.9, 44.7, 0.55, 5, 0.62);
    addOrchid(8.5, 43.9, 0.8);
    const log = accWood.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 }), 'vivFallenLog');
    vivRoot.add(log);
  })();

  // 5b. Register the fallen log as a pickable microhabitat.
  registerSpec('log', (LOG_A[0] + LOG_B[0]) / 2, 0.42, (LOG_A[1] + LOG_B[1]) / 2, {
    radius: 1.1, viewSize: 4.4,
    spheres: [{ x: LOG_A[0] + 0.4, y: 0.45, z: LOG_A[1] + 0.16, r: 1.0 }, { x: (LOG_A[0] + LOG_B[0]) / 2, y: 0.45, z: (LOG_A[1] + LOG_B[1]) / 2, r: 1.15 }, { x: LOG_B[0] - 0.4, y: 0.45, z: LOG_B[1] - 0.16, r: 1.0 }]
  });

  // 6. Rocks & moss boulders along the bank, with small ferns.
  const ROCKS = [[9.2, 40.4, 0.55], [10.6, 47.6, 0.7], [11.6, 37.4, 0.6], [6.6, 41.2, 0.42], [13.2, 43.6, 0.64], [8.9, 38.1, 0.45], [4.0, 48.9, 0.5]];
  ROCKS.forEach(([x, z, s], i) => {
    const rockCol = mix3(C(0x5a5448), C(0x7a705e), rnd());
    for (let k = 0; k < 3; k++) {
      accRock.add(new THREE.DodecahedronGeometry(s * rr(0.55, 0.95), 0), mix3(rockCol, C(0x4b4a3c), rnd() * 0.4),
        xform(x + rr(-0.3, 0.3) * s, s * rr(0.2, 0.42), z + rr(-0.3, 0.3) * s, rr(0, 3), rr(0, 3), rr(0, 3), 1, rr(0.6, 0.9), 1));
    }
    addMoss(x + rr(-0.15, 0.15), s * 0.66, z + rr(-0.15, 0.15), s * rr(0.6, 0.85), s * rr(0.2, 0.3), s * rr(0.55, 0.8), pick([0x2f5a24, 0x3f6f2a, 0x547f34]));
    if (i % 2 === 0) addFern(x - 0.2, z + 0.2, 0.5, 5, s * 0.58);
  });

  // 7. Moss mounds, extra moss carpets and fungi clusters.
  for (let i = 0; i < 46; i++) {
    const [x, z] = sampleLand(0.15, 0.9);
    addMoss(x, 0.04, z, rr(0.3, 0.8), rr(0.1, 0.3), rr(0.3, 0.75), pick([0x2f5a24, 0x3b6a28, 0x486f2c, 0x264d20, 0x55823a]));
  }
  for (let i = 0; i < 16; i++) {
    const z = rr(33, 52.5), x = shoreX(z) - rr(0.1, 1.3);
    addMoss(x, 0.03, z, rr(0.45, 0.95), rr(0.12, 0.26), rr(0.4, 0.85), pick([0x2c5622, 0x3f6f2a, 0x547f34, 0x234a1f]));
  }
  const SHROOMS = [[6.9, 43.0, 0], [4.5, 44.9, 0], [2.6, 47.8, 2], [3.1, 36.4, 1], [8.8, 39.4, 0], [5.2, 37.6, 2], [12.6, 41.8, 1], [7.6, 50.6, 0],
    [1.6, 42.2, 2], [10.4, 34.6, 1], [4.2, 46.1, 0], [11.9, 48.8, 2], [0.6, 49.4, 1], [9.0, 44.0, 2]];
  SHROOMS.forEach(([x, z, k]) => {
    addShroom(x, z, 0.04, k);
    registerSpec(k === 0 ? 'waxcap' : k === 1 ? 'pinwheel' : 'bolete', x, 0.24, z, { radius: 0.32, viewSize: 1.15 });
  });

  // 8. Water-edge belt: reeds, lily pads, lotus blossoms and duckweed.
  for (let i = 0; i < 18; i++) {
    const z = rr(33.2, 52.2);
    const rx = shoreX(z) + rr(-0.45, 0.55);
    addReeds(rx, z, rr(0.8, 1.12), 11 + Math.floor(rnd() * 6), 0.04);
    registerSpec('reed', rx, 0.82, z, { radius: 0.5, viewSize: 1.7 });
  }
  for (let i = 0; i < 8; i++) {
    const z = rr(34, 51), x = shoreX(z) - rr(0.3, 0.9);
    addArrowhead(x, z, rr(1.05, 1.45), 3 + (rnd() > 0.5 ? 1 : 0), true);
    registerSpec('arrowhead', x, 0.8, z, { radius: 0.68, viewSize: 2.0 });
  }
  const lotusSpots = [];
  for (let c = 0; c < 16; c++) {
    const z0 = rr(34.6, 50.4), x0 = shoreX(z0) + rr(0.7, 4.4);
    const n = 2 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) {
      const z = clampN(z0 + rr(-0.9, 0.9), 33.6, 51.6), x = Math.min(shoreX(z) + 5.4, Math.max(shoreX(z) + 0.35, x0 + rr(-1.0, 1.0)));
      addPad(x, z, rr(0.28, 0.6));
    }
    registerSpec('pad', x0, 0.12, z0, { radius: 0.8, viewSize: 1.7 });
    if (c < 7) lotusSpots.push([x0 + rr(-0.4, 0.4), z0 + rr(-0.4, 0.3)]);
  }
  lotusSpots.forEach(([x, z]) => {
    addLotus(x, z, 0.09, rr(0.9, 1.25));
    registerSpec('lotus', x, 0.2, z, { radius: 0.42, viewSize: 1.25 });
  });
  for (let i = 0; i < 110; i++) {
    const z = rr(33.4, 52.2), x = shoreX(z) + rr(0.25, 5.2);
    addPad(x, z, rr(0.045, 0.11), 0.07 + rnd() * 0.005, 0.15);
  }

  // 9. Finalize merged foliage meshes (3 draw calls for thousands of leaves).
  const broadMesh = finalizePlot(plotBroad, broadFoliage, { name: 'vivBroadleaf', castShadow: false });
  const strapMesh = finalizePlot(plotStrap, strapFoliage, { name: 'vivFernsStrap', castShadow: false });
  const canopyMesh = finalizePlot(plotCanopy, canopyFoliage, { name: 'vivCanopy', castShadow: false });
  vivRoot.add(broadMesh, strapMesh, canopyMesh);

  // 10. Props: log & rocks (lit standard, vertex-coloured), moss, fungi.
  const propMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0.0 });
  const rocksMesh = accRock.mesh(propMat, 'vivRocks'); vivRoot.add(rocksMesh);
  const mossMesh = accMoss.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0.0 }), 'vivMoss'); vivRoot.add(mossMesh);
  const capMesh = accCap.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.0 }), 'vivFungiCaps'); vivRoot.add(capMesh);
  const stemMesh = accStem.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0.0 }), 'vivFungiStems'); vivRoot.add(stemMesh);

  // -----------------------------------------------------------------------
  // Pool water: animated cloud-forest swamp shader (replaces matWater on the
  // swamp only). Wave packets, fresnel sky sheen, sun glitter & rain ripples
  // follow the vivarium's pool.ts ideas in a compact r128 ShaderMaterial.
  // -----------------------------------------------------------------------
  const waterUniforms = {
    uTime: { value: 0 }, uRain: { value: 0 }, uDay: { value: 1 }, uAmbient: { value: 1 },
    uSunDir: { value: new THREE.Vector3(0.5, 0.6, 0.3) },
    uSunColor: { value: new THREE.Color(0xfff3d6) },
    uTop: { value: new THREE.Color(0x1d4ed8).convertSRGBToLinear() }, uHorizon: { value: new THREE.Color(0x93c5fd).convertSRGBToLinear() },
    uDeep: { value: new THREE.Color(0x041c17).convertSRGBToLinear() }, uShallow: { value: new THREE.Color(0x16483a).convertSRGBToLinear() }
  };
  const waterVert = [
    'varying vec3 vWorld;',
    'void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }'
  ].join('\n');
  const waterFrag = [
    'precision highp float;',
    CEK_COMMON,
    'uniform float uTime, uRain, uDay, uAmbient, uCanopy;',
    'uniform vec3 uSunDir, uSunColor, uTop, uHorizon, uDeep, uShallow;',
    'uniform vec2 uCenter, uRadii;',
    'varying vec3 vWorld;',
    'float h12(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'vec3 h32(vec2 p){ return fract(sin(vec3(dot(p, vec2(127.1,311.7)), dot(p, vec2(269.5,183.3)), dot(p, vec2(419.2,371.9)))) * 43758.5453); }',
    // Expanding raindrop wave packets on a jittered grid (pool.ts).
    'vec3 rainPacket(vec2 st, float speed){',
    '  vec2 id = floor(st); vec3 c = h32(id);',
    '  float clock = uTime * speed * (0.67 + 0.75 * c.x) + c.z;',
    '  vec3 h = h32(id + vec2(1.751, 2.127) * mod(floor(clock), 769.0));',
    '  vec2 off = fract(st) - 0.5 - (h.xy - 0.5) * 0.284;',
    '  float d = length(off); float t = fract(clock);',
    '  float x = d - sqrt(t) * 0.393;',
    '  float spread = (1.0 - smoothstep(0.15, 0.80, t)) * (1.0 - smoothstep(0.29, 0.357, d));',
    '  float n = sin(x * (83.0 + h.y * 28.0)) * exp(-491.0 * x * x) * spread * (0.29 + 0.79 * h.z);',
    '  float bead = (1.0 - smoothstep(0.0, 0.048, d)) * (1.0 - smoothstep(0.02, 0.16, t));',
    '  return vec3(n * off / max(0.001, d), bead);',
    '}',
    'void main(){',
    '  vec2 p = vWorld.xz; float t = uTime;',
    '  vec3 V = normalize(cameraPosition - vWorld);',
    '  vec2 sl = vec2(0.0);',
    '  sl += vec2(0.90, 0.50) * 0.034 * cos(dot(p, vec2(0.90, 0.50)) + t * 0.85);',
    '  sl += vec2(-0.40, 1.00) * 0.026 * cos(dot(p, vec2(-0.40, 1.00)) * 1.6 + t * 1.22);',
    '  sl += vec2(0.80, -0.60) * 0.022 * cos(dot(p, vec2(0.80, -0.60)) * 2.7 + t * 1.9);',
    '  sl += vec2(1.00, 0.90) * 0.017 * cos(dot(p, vec2(1.00, 0.90)) * 4.3 - t * 2.4);',
    '  sl += vec2(-0.70, 0.80) * 0.011 * cos(dot(p, vec2(-0.70, 0.80)) * 7.1 + t * 3.1 + sin(p.x * 0.7) * 1.2);',
    '  sl += vec2(0.30, 1.00) * 0.008 * cos(dot(p, vec2(0.30, 1.00)) * 11.0 + t * 4.2 + sin(p.y * 0.9 + t) * 1.4);',
    '  vec3 rp = rainPacket(p * 0.85, 1.0) + rainPacket(p * 1.37 + 13.7, 1.25) + rainPacket(p * 0.57 + 7.3, 0.82);',
    '  sl += rp.xy * uRain * 0.7;',
    '  vec3 N = normalize(vec3(-sl.x, 1.0, -sl.y));',
    '  vec2 e = vec2((p.x - uCenter.x) / uRadii.x, (p.y - uCenter.y) / uRadii.y);',
    '  float er = length(e);',
    '  vec3 R = reflect(-V, N); R.y = abs(R.y);',
    // Real cek sky reflection (skyAt reads the baked Rayleigh/Mie LUT), so the
    // pool tracks noon blue / golden amber / night navy exactly like the terrain.
    '  vec3 refl = skyAt(R);',
    // canopy shade reflecting on the north bank (rotated grove)
    '  float leafShade = smoothstep(0.15, 0.95, ((uCenter.y - 19.0) - p.y) / 12.0) * (0.55 + 0.45 * sin(p.x * 0.8 + p.y * 0.6 + sin(p.y * 1.7) * 1.3)) * uCanopy;',
    '  vec3 canopyRefl = vec3(0.03, 0.075, 0.038) * (0.35 + 0.65 * uAmbient) * (1.0 - 0.55 * uCekNight);',
    '  refl = mix(refl, canopyRefl, clamp(leafShade, 0.0, 1.0) * 0.55);',
    '  float fres = 0.04 + 0.86 * pow(1.0 - max(dot(N, V), 0.0), 4.4);',
    '  float deepMix = smoothstep(0.10, 0.86, 1.0 - er);',
    '  float sunLum = dot(uCekSunCol, vec3(0.2126, 0.7152, 0.0722));',
    '  float sunUp = clamp(uCekSunDir.y, 0.0, 1.0);',
    '  float lightK = clamp(sunLum * 0.19, 0.0, 1.0) * (1.0 - 0.72 * uCekNight);',
    // cek pool body: dark teal water lit by sun (absorbs to deep over the bed)
    '  vec3 body = mix(uShallow, uDeep, deepMix) * (0.30 + 0.95 * lightK);',
    '  body += vec3(0.006, 0.03, 0.035) * uCekSunCol * 0.06 * (1.0 - deepMix);',
    '  float caust = pow(abs(sin(p.x * 1.35 + t * 0.7 + sin(p.y * 1.15 - t * 0.5) * 1.5) * sin(p.y * 1.45 - t * 0.6 + sin(p.x * 0.95 + t * 0.4) * 1.4)), 6.0);',
    '  body += uShallow * caust * 0.85 * uDay * (1.0 - deepMix * 0.6);',
    '  vec3 col = mix(body, refl, clamp(fres, 0.0, 0.94));',
    '  vec3 L = normalize(uCekSunDir);',
    '  float sd = max(dot(R, L), 0.0);',
    '  col += uCekSunCol * (pow(sd, 320.0) * 5.0 + pow(sd, 36.0) * 0.35) * sunUp * (1.0 - uCekOvercast * 0.6) * 0.55;',
    '  col += vec3(0.80, 0.90, 0.96) * rp.z * uRain * 0.30 * (0.35 + 0.65 * uDay);',
    // Night shimmer: faint cool moon/sky gradient riding the slow ripples so
    // the pool reads as water after dark instead of a flat teal ellipse.
    '  float ripA = 0.5 + 0.5 * sin(p.x * 1.15 + p.y * 0.55 + t * 0.55 + sin(p.y * 0.9 - t * 0.35) * 1.4);',
    '  float ripB = 0.5 + 0.5 * sin(p.y * 1.7 - p.x * 0.6 - t * 0.4 + sin(p.x * 0.7 + t * 0.3) * 1.2);',
    '  float nightSheen = smoothstep(0.25, 0.95, ripA * 0.65 + ripB * 0.35) * uCekNight * (1.0 - clamp(fres, 0.0, 0.94));',
    '  col += vec3(0.010, 0.022, 0.040) * nightSheen + vec3(0.006, 0.012, 0.022) * ripB * uCekNight;',
    '  float rim = smoothstep(0.955, 1.0, er);',
    '  col = mix(col, uShallow * (0.10 + 0.55 * lightK), rim * 0.55);',
    '  gl_FragColor = vec4(cekFinish(cekFog(col, vWorld)), 1.0);',
    '}'
  ].join('\n');
  function makeWaterMaterial(cx, cz, rx, rz, canopy) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({}, cekUniforms, waterUniforms, {
        uCenter: { value: new THREE.Vector2(cx, cz) },
        uRadii: { value: new THREE.Vector2(rx, rz) },
        uCanopy: { value: canopy }
      }),
      vertexShader: waterVert,
      fragmentShader: waterFrag,
      toneMapped: false
    });
  }
  const vivWater = makeWaterMaterial(VIVARIUM.x, VIVARIUM.z, VIV_RADII.x, VIV_RADII.z, 1.0);
  swampWater.material = vivWater;
  swampWater.receiveShadow = false;

  // -----------------------------------------------------------------------
  // Wildlife: morpho butterflies, dart frogs, woodlice & leaf-cutter ants
  // -----------------------------------------------------------------------
  const vivGroup = new THREE.Group(); vivGroup.name = 'CloudForestVivarium'; vivRoot.add(vivGroup);

  // Merges primitive parts by material into a single smooth-shaded mesh so
  // hundreds of small creature parts cost only a few draw calls.
  class Merger {
    constructor() { this.pos = []; this.nor = []; }
    add(geo, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      _e.set(rx, ry, rz); _q.setFromEuler(_e);
      _m4.compose(_v3.set(x, y, z), _q, _s3.set(sx, sy, sz));
      g.applyMatrix4(_m4);
      const p = g.attributes.position.array, n = g.attributes.normal ? g.attributes.normal.array : null;
      for (let i = 0; i < p.length; i++) { this.pos.push(p[i]); if (n) this.nor.push(n[i]); }
      g.dispose();
      return this;
    }
    mesh(mat, parent) {
      if (!this.pos.length) return null;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
      if (this.nor.length === this.pos.length) g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
      else g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); parent.add(m); return m;
    }
  }
  const sphHi = new THREE.SphereGeometry(1, 10, 8);
  const sphLo = new THREE.SphereGeometry(1, 7, 5);
  const cylLo = new THREE.CylinderGeometry(1, 1, 1, 6);

  // ---- Morpho butterflies (iridescent blue dorsal, cryptic brown ventral) --
  const wingGeo = new THREE.PlaneGeometry(1, 1, 2, 2);
  wingGeo.translate(0.5, 0, 0); wingGeo.rotateX(-Math.PI / 2);
  const wingTopMat = new THREE.MeshStandardMaterial({
    map: wingDorsalTex, alphaTest: 0.45, side: THREE.FrontSide, roughness: 0.34, metalness: 0.3,
    emissive: 0x0a2a66, emissiveIntensity: 0.3, envMapIntensity: 1.3
  });
  const wingBotMat = new THREE.MeshStandardMaterial({
    map: wingVentralTex, alphaTest: 0.45, side: THREE.BackSide, roughness: 0.78, metalness: 0.0
  });
  const morphoBodyMat = new THREE.MeshStandardMaterial({ color: 0x241a18, roughness: 0.5, metalness: 0.15 });
  const morphoAbdomenMat = new THREE.MeshStandardMaterial({ color: 0x3d2a22, roughness: 0.55 });
  const morphoEyeMat = new THREE.MeshStandardMaterial({ color: 0x0c0c10, roughness: 0.25 });

  const PERCHES = [];
  lotusSpots.forEach(([x, z]) => PERCHES.push([x, 0.22, z]));
  PERCHES.push([6.2, 0.8, 43.9], [8.9, 0.82, 44.9], [9.3, 0.8, 40.4], [10.6, 0.98, 47.6], [11.6, 0.88, 37.4]);

  const ROOSTS = TREES.map((t, i) => [t.x + Math.cos(i * 2.1 + 0.6) * (t.r0 + 0.45), t.h * 0.5 + (i % 3) * 0.45, t.z + Math.sin(i * 2.1 + 0.6) * (t.r0 + 0.45)]);
  const morphos = [];
  function makeMorpho(cx, cz, idx) {
    const root = new THREE.Group(); vivGroup.add(root);
    const span = rr(0.86, 1.08), s = span / 2;
    root.scale.setScalar(s);
    const pivR = new THREE.Group(), pivL = new THREE.Group();
    pivL.scale.x = -1;
    pivR.add(new THREE.Mesh(wingGeo, wingTopMat), new THREE.Mesh(wingGeo, wingBotMat));
    pivL.add(new THREE.Mesh(wingGeo, wingTopMat), new THREE.Mesh(wingGeo, wingBotMat));
    root.add(pivR, pivL);
    // body (local units; scaled by s)
    const body = new THREE.Group(); root.add(body);
    const bDark = new Merger(), bAbd = new Merger(), bEye = new Merger();
    bDark.add(sphLo, 0, 0, 0.03, 0.085, 0.08, 0.115).add(sphLo, 0, 0, 0.15, 0.07, 0.068, 0.07);
    bAbd.add(sphLo, 0, 0, -0.2, 0.063, 0.06, 0.238);
    for (const sd of [-1, 1]) {
      bEye.add(sphLo, sd * 0.052, 0.012, 0.175, 0.036, 0.036, 0.036);
      bDark.add(cylLo, sd * 0.07, 0.07, 0.29, 0.008, 0.24, 0.008, 1.05, 0, sd * -0.45);
    }
    bDark.mesh(morphoBodyMat, body); bAbd.mesh(morphoAbdomenMat, body); bEye.mesh(morphoEyeMat, body);
    const m = {
      root, pivR, pivL, body, span, idx,
      pos: new THREE.Vector3(cx, rr(2.2, 3.8), cz),
      yaw: rr(0, TAU), pitch: 0, roll: 0,
      center: [cx, cz], rad: rr(2.3, 3.6), seed: rr(0, 100),
      state: 'fly', timer: rr(1, 7), flap: 0, flapPhase: rr(0, 10), glide: rr(-1.2, 1.5),
      perch: null, roost: null, arrived: false, speed: rr(1.7, 2.5), height: rr(2.2, 3.7)
    };
    // roost on the sheltered underside of the nearest crown, tucked beside its trunk
    let rbest = ROOSTS[0], rbd = 1e9;
    for (const rs of ROOSTS) { const d = (rs[0] - cx) * (rs[0] - cx) + (rs[2] - cz) * (rs[2] - cz); if (d < rbd) { rbd = d; rbest = rs; } }
    m.roost = new THREE.Vector3(rbest[0] + rr(-0.3, 0.3), rbest[1] + rr(-0.3, 0.3), rbest[2] + rr(-0.3, 0.3));
    root.position.copy(m.pos);
    morphos.push(m);
    registerMover('morpho', () => _moverPos.copy(m.pos), { radius: 0.5, viewSize: 1.45 });
  }
  const MORPHO_HOMES = [[7.6, 41.6], [9.0, 44.6], [6.2, 38.8], [10.4, 46.6], [4.2, 42.8], [8.0, 48.6], [11.0, 40.8], [4.8, 46.0], [7.2, 36.4], [9.8, 43.2]];
  MORPHO_HOMES.forEach(([x, z], i) => makeMorpho(x, z, i));

  const _roost = new THREE.Vector3(), _perchV = new THREE.Vector3();
  function updateMorphos(dt, time, night, rain) {
    for (const m of morphos) {
      const p = m.pos;
      if (night > 0.55) {
        if (m.state !== 'roost') { m.state = 'roost'; m.timer = 0; }
      } else if (m.state === 'roost') {
        m.state = 'fly'; m.timer = rr(1, 4); m.glide = rr(0.5, 2);
      }
      if (m.state === 'fly') {
        m.timer -= dt; m.glide -= dt;
        if (m.glide < -9) m.glide = rr(0.6, 2.2);
        if (m.timer <= 0) {
          if (m.glide < -1.6 && rain < 0.4 && rnd() < 0.55) {
            // land on the nearest perch
            let best = null, bd = 64;
            for (const q of PERCHES) {
              const d = (q[0] - p.x) * (q[0] - p.x) + (q[2] - p.z) * (q[2] - p.z);
              if (d < bd) { bd = d; best = q; }
            }
            if (best) { m.state = 'perch'; m.perch = new THREE.Vector3(best[0], best[1], best[2]); m.timer = rr(2.6, 6.0); m.glide = rr(0.5, 1.5); }
            else m.timer = rr(1.8, 4.2);
          } else m.timer = rr(2.2, 5.2);
        }
        // wander heading, gently pulled back toward its home clearing
        const dxc = m.center[0] - p.x, dzc = m.center[1] - p.z, far = (dxc * dxc + dzc * dzc) > m.rad * m.rad;
        const toC = Math.atan2(dxc, dzc);
        const dyaw = Math.atan2(Math.sin(toC - m.yaw), Math.cos(toC - m.yaw));
        m.yaw += dyaw * Math.min(1, dt * (far ? 1.9 : 0.35)) + Math.sin(time * 0.9 + m.seed) * dt * 1.1 + Math.sin(time * 2.3 + m.seed * 2.7) * dt * 0.4;
        const ty = m.height + Math.sin(time * 0.55 + m.seed * 1.3) * 0.85;
        p.x += Math.sin(m.yaw) * m.speed * dt;
        p.z += Math.cos(m.yaw) * m.speed * dt;
        p.y += (ty - p.y) * Math.min(1, dt * 1.3);
        const maxX = shoreX(p.z) + 2.2, minX = 0.4;
        if (p.x > maxX) { p.x = maxX; m.yaw += dt * 2.4; }
        if (p.x < minX) { p.x = minX; m.yaw -= dt * 2.4; }
        if (p.z < 32.6) { p.z = 32.6; m.yaw += dt * 2.2; }
        if (p.z > 53.0) { p.z = 53.0; m.yaw -= dt * 2.2; }
        // wing beat with gliding pauses
        const flapping = m.glide > -1.6 || rain > 0.35;
        const freq = flapping ? (rain > 0.35 ? 14 : 11.5) : 2.2;
        m.flapPhase += dt * freq * TAU * 0.5;
        const target = flapping ? 0.15 + (0.5 + 0.5 * Math.sin(m.flapPhase)) * 1.15 : 0.2 + Math.sin(m.flapPhase) * 0.1;
        m.flap += (target - m.flap) * Math.min(1, dt * 16);
        m.pitch = lerp(m.pitch, clampN((ty - p.y) * 0.45, -0.35, 0.35) + (flapping ? -0.1 : 0.04), Math.min(1, dt * 4));
        m.roll = Math.sin(time * 1.3 + m.seed) * 0.12;
      } else if (m.state === 'perch' && m.perch) {
        _perchV.copy(m.perch); _perchV.y += 0.07;
        const dx = _perchV.x - p.x, dy = _perchV.y - p.y, dz = _perchV.z - p.z, dist = Math.hypot(dx, dy, dz);
        if (!m.arrived) {
          const step = Math.min(dist, (0.5 + dist * 3.2) * dt);
          p.x += dx / Math.max(dist, 1e-4) * step; p.y += dy / Math.max(dist, 1e-4) * step; p.z += dz / Math.max(dist, 1e-4) * step;
          const wantYaw = Math.atan2(dx, dz), dyaw = Math.atan2(Math.sin(wantYaw - m.yaw), Math.cos(wantYaw - m.yaw));
          m.yaw += dyaw * Math.min(1, dt * 6);
          m.flapPhase += dt * 4.4 * TAU;
          m.flap = 0.55 + 0.5 * Math.sin(m.flapPhase);
          m.pitch = lerp(m.pitch, 0.28, Math.min(1, dt * 5));
          if (dist < 0.03) { m.arrived = true; m.timer = rr(3, 6.5) / (1 + rain * 0.6); }
        } else {
          m.timer -= dt;
          m.flap = lerp(m.flap, 1.22 + Math.sin(time * 1.5 + m.seed) * 0.16, Math.min(1, dt * 4));
          m.pitch = lerp(m.pitch, -0.42, Math.min(1, dt * 4));
          if (m.timer <= 0 || rain > 0.5) { m.state = 'fly'; m.arrived = false; m.timer = rr(3, 7); m.height = rr(2.0, 3.8); }
        }
        m.roll = 0;
      } else if (m.state === 'roost' && m.roost) {
        _roost.copy(m.roost);
        const dx = _roost.x - p.x, dy = _roost.y - p.y, dz = _roost.z - p.z, dist = Math.hypot(dx, dy, dz);
        if (dist > 0.05) {
          const step = Math.min(dist, (0.6 + dist * 2.4) * dt);
          p.x += dx / dist * step; p.y += dy / dist * step; p.z += dz / dist * step;
          m.flapPhase += dt * 9 * TAU;
          m.flap = 0.75 + 0.3 * Math.sin(m.flapPhase);
          m.pitch = lerp(m.pitch, 0.15, Math.min(1, dt * 4));
        } else {
          // wings folded over the back: cryptic brown underside outward
          m.flap = lerp(m.flap, 1.46 + Math.sin(time * 0.8 + m.seed) * 0.04, Math.min(1, dt * 3));
          m.pitch = lerp(m.pitch, -1.15, Math.min(1, dt * 3));
        }
        m.roll = 0;
      }
      m.pivR.rotation.z = m.flap; m.pivL.rotation.z = -m.flap;
      m.root.rotation.set(m.pitch, m.yaw, m.roll, 'YXZ');
      m.root.position.copy(p);
    }
  }

  // ---- Dart frogs (azureus blue & yellow-banded morphs) -------------------
  const frogBlue = new THREE.MeshStandardMaterial({ color: 0x0b55e6, roughness: 0.34, metalness: 0.1, emissive: 0x04246e, emissiveIntensity: 0.42 });
  const frogBlueDark = new THREE.MeshStandardMaterial({ color: 0x0a3bb0, roughness: 0.4, metalness: 0.08, emissive: 0x03184c, emissiveIntensity: 0.34 });
  const frogYellow = new THREE.MeshStandardMaterial({ color: 0xf2c41b, roughness: 0.4, metalness: 0.04, emissive: 0x4a3a00, emissiveIntensity: 0.34 });
  const frogYellowLight = new THREE.MeshStandardMaterial({ color: 0xffe066, roughness: 0.42, metalness: 0.02, emissive: 0x3a2c00, emissiveIntensity: 0.3 });
  const frogBlack = new THREE.MeshStandardMaterial({ color: 0x0c0e14, roughness: 0.36, metalness: 0.1 });
  const frogThroat = new THREE.MeshStandardMaterial({ color: 0x9fc4ff, roughness: 0.45, emissive: 0x1c3a88, emissiveIntensity: 0.25 });
  const frogThroatY = new THREE.MeshStandardMaterial({ color: 0xfff0b0, roughness: 0.45, emissive: 0x554400, emissiveIntensity: 0.2 });
  const frogEye = new THREE.MeshStandardMaterial({ color: 0x08080a, roughness: 0.15, metalness: 0.2 });
  const frogEyeRing = new THREE.MeshStandardMaterial({ color: 0xc9a23a, roughness: 0.4 });
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xd85a7a, roughness: 0.4 });
  const throatBall = new THREE.SphereGeometry(1, 10, 7);

  const frogs = [];
  function makeFrog(x, z, y, kind, scale, hopR, logT) {
    const root = new THREE.Group(); vivGroup.add(root);
    const rig = new THREE.Group(); root.add(rig); rig.scale.setScalar(scale);
    const main = kind === 0 ? frogBlue : frogYellow, dark = kind === 0 ? frogBlueDark : frogYellow, light = kind === 0 ? frogYellow : frogYellowLight;
    const M = { main: new Merger(), dark: new Merger(), light: new Merger(), black: new Merger(), eye: new Merger(), ring: new Merger() };
    // body & head
    M.main.add(sphHi, 0, 0.17, -0.02, 0.155, 0.125, 0.21).add(sphHi, 0, 0.18, 0.17, 0.13, 0.105, 0.125);
    // golden eye rings, black eyes, nostrils
    for (const sd of [-1, 1]) {
      M.ring.add(sphLo, sd * 0.095, 0.245, 0.195, 0.056, 0.06, 0.056).add(sphLo, sd * 0.043, 0.275, 0.165, 0.014, 0.014, 0.012);
      M.eye.add(sphLo, sd * 0.103, 0.262, 0.205, 0.042, 0.045, 0.042);
      M.dark.add(cylLo, sd * 0.125, 0.08, 0.15, 0.026, 0.17, 0.026, 0.55, 0, sd * 0.34);
      M.main.add(sphLo, sd * 0.165, 0.022, 0.215, 0.04, 0.022, 0.06);
      M.dark.add(sphLo, sd * 0.125, 0.115, -0.085, 0.06, 0.07, 0.135, 0.2, sd * 0.52, 0);
      M.main.add(sphLo, sd * 0.185, 0.055, -0.155, 0.048, 0.042, 0.15, 0.1, sd * -0.62, 0);
      M.dark.add(sphLo, sd * 0.235, 0.022, -0.04, 0.042, 0.02, 0.075, 0, sd * 0.5, 0);
      M.light.add(sphLo, sd * 0.14, 0.16, -0.06, 0.035, 0.03, 0.08, 0.2, sd * 0.52, 0);
    }
    if (kind === 0) {
      // black maculae over the blue skin + bright yellow dorsolateral patches
      for (const [px, py, pz, rx, ry, rz] of [[0.06, 0.283, 0.02, 0.05, 0.024, 0.06], [-0.07, 0.278, -0.07, 0.045, 0.022, 0.055], [0.085, 0.262, 0.09, 0.036, 0.022, 0.045],
        [-0.06, 0.27, 0.12, 0.03, 0.02, 0.04], [0.02, 0.27, -0.13, 0.05, 0.02, 0.035], [-0.1, 0.25, -0.01, 0.03, 0.02, 0.04], [0.03, 0.285, 0.1, 0.028, 0.018, 0.032]]) {
        M.black.add(sphLo, px, py, pz, rx, ry, rz);
      }
      for (const [px, py, pz, rx, ry, rz] of [[0.11, 0.196, 0.12, 0.022, 0.036, 0.07], [-0.11, 0.196, 0.12, 0.022, 0.036, 0.07], [0.095, 0.225, 0.03, 0.018, 0.03, 0.055], [-0.095, 0.225, 0.03, 0.018, 0.03, 0.055]]) {
        M.light.add(sphLo, px, py, pz, rx, ry, rz);
      }
    } else {
      // black bands across the yellow back, limbs and flanks
      for (const [px, py, pz, rx, ry, rz, ryy] of [[0, 0.285, -0.03, 0.064, 0.022, 0.155, 0], [0.075, 0.262, 0.09, 0.03, 0.022, 0.06, 0.3], [-0.075, 0.262, 0.09, 0.03, 0.022, 0.06, -0.3],
        [0.03, 0.282, 0.16, 0.03, 0.018, 0.04, 0], [-0.045, 0.268, -0.15, 0.04, 0.02, 0.045, 0.4], [0.125, 0.13, -0.09, 0.034, 0.05, 0.06, 0.4], [-0.125, 0.13, -0.09, 0.034, 0.05, 0.06, -0.4]]) {
        M.black.add(sphLo, px, py, pz, rx, ry, rz, 0, ryy, 0);
      }
      M.main.add(sphLo, 0, 0.055, -0.03, 0.115, 0.055, 0.16);
    }
    M.main.mesh(main, rig); M.dark.mesh(dark, rig); M.light.mesh(light, rig); M.black.mesh(frogBlack, rig); M.eye.mesh(frogEye, rig); M.ring.mesh(frogEyeRing, rig);
    // flexible throat sac & tongue (animated separately)
    const throat = new THREE.Mesh(throatBall, kind === 0 ? frogThroat : frogThroatY);
    throat.position.set(0, 0.135, 0.24); rig.add(throat);
    const tongue = new THREE.Mesh(cylLo, tongueMat);
    tongue.scale.set(0.018, 0.3, 0.018); tongue.position.set(0, 0.14, 0.42); tongue.rotation.x = Math.PI / 2; tongue.visible = false; rig.add(tongue);

    const f = {
      root, rig, kind, scale, tongue, throat,
      x, z, y, homeX: x, homeZ: z, hopR, logT: logT ?? null, mode: logT === undefined ? 'ground' : 'log',
      tx: x, tz: z, ty: y, sx: x, sy: y, sz: z, hopT: 1, hopDur: 0.5, hopH: 0.2, state: 'sit', timer: rr(0.6, 3.2),
      yaw: rr(-0.6, 0.6), breath: rr(0, 6), strike: 0, strikeCd: rr(2.5, 6.5), squash: 0
    };
    root.position.set(x, y, z);
    frogs.push(f);
    registerMover(kind === 0 ? 'frogBlue' : 'frogYellow', () => _moverPos.set(f.root.position.x, f.root.position.y + 0.2 * f.scale, f.root.position.z), { radius: 0.26, viewSize: 0.95 });
  }
  makeFrog(6.35, 43.86, 0.72, 0, 0.92, 0, 0.26);
  makeFrog(7.55, 44.28, 0.72, 1, 0.86, 0, 0.48);
  makeFrog(8.65, 44.74, 0.70, 0, 0.9, 0, 0.70);
  makeFrog(8.2, 41.6, 0.03, 0, 0.96, 1.1);
  makeFrog(5.2, 41.9, 0.03, 1, 0.9, 1.0);
  makeFrog(9.4, 47.2, 0.03, 0, 0.98, 1.2);
  makeFrog(3.4, 45.6, 0.03, 1, 0.86, 0.9);

  function updateFrogs(dt, time, night, rain) {
    const LA = LOG_A, LB = LOG_B;
    const ld = _LD, lux = _LUX, luz = _LUZ;
    for (const f of frogs) {
      const pulse = 1 + 0.24 * Math.sin(time * (5.2 + (f.kind ? 0.6 : 0)) + f.breath);
      f.throat.scale.set(0.085 * pulse, 0.06 * pulse, 0.07 * pulse);
      if (f.strike > 0) {
        f.strike -= dt;
        const k = Math.sin(clamp01(1 - f.strike / 0.16) * Math.PI);
        f.tongue.visible = true; f.tongue.position.z = 0.3 + k * 0.26; f.tongue.scale.y = 0.12 + k * 0.34;
      } else f.tongue.visible = false;
      if (f.hopT < 1) {
        f.hopT = Math.min(1, f.hopT + dt / f.hopDur);
        const u = f.hopT, e = u * u * (3 - 2 * u);
        let x = lerp(f.sx, f.tx, e), z = lerp(f.sz, f.tz, e);
        const y = lerp(f.sy, f.ty, e) + Math.sin(u * Math.PI) * f.hopH;
        if (f.mode === 'log') {
          const t = clamp01(((x - LA[0]) * lux + (z - LA[1]) * luz) / ld);
          x = LA[0] + lux * ld * t; z = LA[1] + luz * ld * t;
        }
        f.x = x; f.z = z; f.y = y;
        const stretch = Math.sin(u * Math.PI);
        f.rig.scale.set(f.scale * (1 - 0.08 * stretch), f.scale * (1 + 0.16 * stretch), f.scale * (1 + 0.07 * stretch));
        f.rig.rotation.x = -Math.cos(u * Math.PI) * 0.32;
        if (u >= 1) { f.hopT = 1; f.state = 'sit'; f.timer = rr(1.2, 3.8) * (1 + 0.6 * night); f.rig.scale.setScalar(f.scale); f.rig.rotation.x = 0; f.squash = 0.16; }
      } else {
        if (f.squash > 0) f.squash = Math.max(0, f.squash - dt * 0.9);
        const sq = f.squash;
        f.rig.scale.set(f.scale * (1 + sq * 0.5), f.scale * (1 - sq * 0.7), f.scale * (1 + sq * 0.2));
        f.timer -= dt * (1 - 0.55 * night);
        f.strikeCd -= dt * (1 - 0.5 * night);
        if (f.strikeCd <= 0) { f.strike = 0.16; f.strikeCd = rr(3.5, 8.5); }
        if (f.timer <= 0) {
          let tx, tz, ty = 0.03;
          if (f.mode === 'log') {
            const t = clampN(f.logT + rr(-0.07, 0.07), 0.1, 0.9);
            tx = LA[0] + lux * ld * t; tz = LA[1] + luz * ld * t; ty = 0.70; f.logT = t;
          } else {
            const ang = rr(0, TAU), r = rr(0.35, f.hopR);
            tx = f.homeX + Math.cos(ang) * r; tz = f.homeZ + Math.sin(ang) * r;
            if (tz > 30 && tz < 55) tx = Math.min(tx, shoreX(tz) - 0.35);
            tx = clampN(tx, 0.6, 30); tz = clampN(tz, 32, 53);
            if ((tx - f.x) * (tx - f.x) + (tz - f.z) * (tz - f.z) < 0.04) tz += 0.22;
          }
          f.sx = f.x; f.sz = f.z; f.sy = f.y; f.tx = tx; f.tz = tz; f.ty = ty;
          f.hopDur = rr(0.34, 0.52); f.hopH = rr(0.14, 0.26) * (f.mode === 'log' ? 0.7 : 1); f.hopT = 0;
          f.yaw = Math.atan2(tx - f.x, tz - f.z);
        }
      }
      f.root.position.set(f.x, f.y, f.z);
      const cur = f.root.rotation.y, d = Math.atan2(Math.sin(f.yaw - cur), Math.cos(f.yaw - cur));
      f.root.rotation.y = cur + d * Math.min(1, dt * 8);
    }
  }

  // ---- Leaf-cutter ant column & woodlice on the fallen log ----------------
  const trailPts = [
    new THREE.Vector3(4.25, 0.035, 42.3), new THREE.Vector3(5.0, 0.04, 42.75), new THREE.Vector3(5.6, 0.05, 43.4),
    new THREE.Vector3(6.6, 0.06, 42.9), new THREE.Vector3(7.4, 0.07, 42.1), new THREE.Vector3(8.35, 0.06, 42.65),
    new THREE.Vector3(7.9, 0.06, 43.55), new THREE.Vector3(6.9, 0.05, 43.25), new THREE.Vector3(5.85, 0.04, 42.45),
    new THREE.Vector3(4.9, 0.04, 42.0), new THREE.Vector3(4.15, 0.04, 41.85)
  ];
  const antTrail = new THREE.CatmullRomCurve3(trailPts, true, 'catmullrom', 0.4);
  const antBodyMat = new THREE.MeshStandardMaterial({ color: 0x4a2210, roughness: 0.42, metalness: 0.12 });
  const antDarkMat = new THREE.MeshStandardMaterial({ color: 0x27120a, roughness: 0.48 });
  const leafBitMat = new THREE.MeshStandardMaterial({ color: 0x5aa53a, roughness: 0.6, side: THREE.DoubleSide });
  const ants = [];
  const ANT_N = 26;
  for (let i = 0; i < ANT_N; i++) {
    const g = new THREE.Group(); vivGroup.add(g);
    const sc = rr(0.82, 1.08) * 1.25;
    const Mb = new Merger(), Md = new Merger();
    Md.add(sphLo, 0, 0.035, 0.06, 0.024, 0.02, 0.026).add(sphLo, 0, 0.038, -0.04, 0.03, 0.026, 0.042);
    Mb.add(sphLo, 0, 0.036, 0.02, 0.022, 0.02, 0.032);
    for (const sd of [-1, 1]) {
      Md.add(cylLo, sd * 0.03, 0.024, 0.025, 0.005, 0.06, 0.005, 0, 0, sd * 0.9)
        .add(cylLo, sd * 0.03, 0.024, -0.01, 0.005, 0.06, 0.005, 0, 0, sd * -0.9)
        .add(cylLo, sd * 0.03, 0.024, -0.04, 0.005, 0.06, 0.005, 0, 0, sd * 0.9)
        .add(cylLo, sd * 0.022, 0.06, 0.08, 0.003, 0.07, 0.003, 1.0, 0, sd * -0.4);
    }
    Mb.mesh(antBodyMat, g); Md.mesh(antDarkMat, g);
    g.scale.setScalar(sc);
    const carries = i % 3 === 0;
    let bit = null;
    if (carries) {
      bit = new THREE.Mesh(sphLo, leafBitMat);
      bit.scale.set(0.045, 0.008, 0.036); bit.position.set(0, 0.115, 0.085); bit.rotation.z = 0.4; g.add(bit);
    }
    const a = { g, bit, u: i / ANT_N + rr(-0.01, 0.01), speed: rr(0.024, 0.034), lane: rr(-0.09, 0.09), seed: rr(0, 9) };
    ants.push(a);
    registerMover('ant', () => _moverPos.set(a.g.position.x, a.g.position.y + 0.055, a.g.position.z), { radius: 0.14, viewSize: 0.72 });
  }
  // food cache at the trail: fallen fig-like fruit + leaf fragments
  (function foodCache() {
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0xb44a2a, roughness: 0.55 }));
    fruit.scale.set(1.2, 0.78, 1.1); fruit.position.set(7.55, 0.1, 42.15); fruit.rotation.y = 0.5; fruit.castShadow = true; vivRoot.add(fruit);
    const cut = new THREE.Mesh(new THREE.CircleGeometry(0.1, 12), new THREE.MeshStandardMaterial({ color: 0xf0c66a, roughness: 0.6, side: THREE.DoubleSide }));
    cut.rotation.x = -Math.PI / 2; cut.position.set(7.55, 0.225, 42.15); vivRoot.add(cut);
    const frag = new GeoAcc();
    for (let i = 0; i < 14; i++) {
      const a = rr(0, TAU), r = rr(0.16, 0.55), lx = 7.55 + Math.cos(a) * r, lz = 42.15 + Math.sin(a) * r;
      frag.add(sphLo, C(pick([0x5b8a2e, 0x8a7a2c, 0x6a5a24, 0x4a7a2c])), xform(lx, 0.06, lz, 0, rr(0, TAU), 0, rr(0.05, 0.09), 0.008, rr(0.035, 0.06)));
    }
    vivRoot.add(frag.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), 'vivLeafLitterBits'));
  })();

  // Scratch vectors — getPointAt/getTangentAt accept an optional out target.
  const _antP = new THREE.Vector3(), _antTg = new THREE.Vector3();
  function updateAnts(dt, time, night, rain) {
    const slow = Math.max(0.18, 1 - rain * 0.55) * Math.max(0.35, 1 - night * 0.6);
    for (const a of ants) {
      a.u = (a.u + a.speed * slow * dt) % 1;
      const p = antTrail.getPointAt(a.u, _antP), tg = antTrail.getTangentAt(a.u, _antTg);
      const nx = -tg.z, nz = tg.x, wob = Math.sin(time * 3.2 + a.seed) * 0.035;
      a.g.position.set(p.x + nx * (a.lane + wob), 0.045 + Math.abs(Math.sin(time * 6 + a.seed)) * 0.006, p.z + nz * (a.lane + wob));
      a.g.rotation.y = Math.atan2(tg.x, tg.z);
      if (a.bit) a.bit.rotation.z = 0.35 + Math.sin(time * 9 + a.seed) * 0.12;
    }
  }

  const isopodMat = new THREE.MeshStandardMaterial({ color: 0x6c647c, roughness: 0.36, metalness: 0.18 });
  const isopodDark = new THREE.MeshStandardMaterial({ color: 0x4d475c, roughness: 0.4, metalness: 0.12 });
  const woodlice = [];
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Group(); vivGroup.add(g);
    const Ma = new Merger(), Md = new Merger();
    for (let k = 0; k < 6; k++) {
      const z = 0.09 - k * 0.036, f = Math.sin((k + 0.7) / 6.8 * Math.PI);
      const w = 0.058 * f + 0.018, h = 0.034 * f + 0.012;
      (k % 2 ? Ma : Md).add(sphLo, 0, 0.03 + (k === 0 ? -0.006 : 0), z, w, h, 0.03);
    }
    for (let k = 0; k < 7; k++) for (const sd of [-1, 1]) {
      Md.add(cylLo, sd * 0.052, 0.008, 0.065 - k * 0.026, 0.005, 0.035, 0.005, 0, 0, sd * 0.9);
    }
    Ma.mesh(isopodMat, g); Md.mesh(isopodDark, g);
    g.scale.setScalar(rr(0.95, 1.2) * 0.82);
    const wl = { g, t: rr(0.12, 0.85), dir: rnd() > 0.5 ? 1 : -1, speed: rr(0.016, 0.03), side: rr(-0.13, 0.13), seed: rr(0, 9), drift: rr(0, 6) };
    woodlice.push(wl);
    registerMover('woodlouse', () => _moverPos.set(wl.g.position.x, wl.g.position.y + 0.03, wl.g.position.z), { radius: 0.17, viewSize: 0.72 });
  }
  function updateWoodlice(dt, time, night, rain) {
    const LA = LOG_A, LB = LOG_B;
    const ld = _LD, lux = _LUX, luz = _LUZ, lnx = -luz, lnz = lux;
    const slow = Math.max(0.15, 1 - rain * 0.5) * Math.max(0.35, 1 - night * 0.5);
    for (const w of woodlice) {
      w.t += w.dir * w.speed * slow * dt;
      if (w.t > 0.86) { w.t = 0.86; w.dir = -1; }
      if (w.t < 0.12) { w.t = 0.12; w.dir = 1; }
      const side = w.side + Math.sin(time * 0.5 + w.drift) * 0.08;
      const x = LA[0] + lux * ld * w.t + lnx * side, z = LA[1] + luz * ld * w.t + lnz * side;
      const hgt = 0.34 + Math.sqrt(Math.max(0.02, 0.4 * 0.4 - side * side * 0.9)) * 0.95;
      w.g.position.set(x, hgt - 0.005, z);
      w.g.rotation.set(0, Math.atan2(lux * w.dir, luz * w.dir) + (side < 0 ? 0.15 : -0.15), -side * 0.9);
    }
  }
  // -----------------------------------------------------------------------
  // Campus puppy — updated custom Blender model and grounded animation set.
  // -----------------------------------------------------------------------
  // The 0.62 m twin uses a 26-joint skeleton (with a hinged jaw) and ~220k triangles.
  // Five authored clips (Idle / Walk / Happy / LookAround / Bark) keep the feet grounded;
  // Bark opens the real sculpted mouth (lips, slit, cavity, tongue & teeth).
  // The Draco-compressed export and decoder are external files under assets/.
  // Only the real rig is shown normally; a dark-coated, cream-bibbed low-poly
  // pup is kept strictly as an emergency fallback if the GLB cannot be loaded.
  const PUPPY_SCALE = 1.0;
  const PUPPY_HOME = { x: PUPPY.x, z: PUPPY.z }; // grass strip beside the volleyball court
  // Short patrol loop on the lawn between the A/B-block road and the court.
  const PUPPY_WAYPOINTS = [
    [PUPPY.x + 1.4, PUPPY.z - 1.8], [PUPPY.x + 3.6, PUPPY.z - 0.8], [PUPPY.x + 2.8, PUPPY.z + 1.6],
    [PUPPY.x + 0.4, PUPPY.z + 2.4], [PUPPY.x - 2.0, PUPPY.z + 1.0], [PUPPY.x - 0.6, PUPPY.z - 2.2]
  ];

  const puppyRoot = new THREE.Group();
  puppyRoot.name = 'CampusPuppy';
  puppyRoot.scale.setScalar(PUPPY_SCALE);
  puppyRoot.position.set(PUPPY_HOME.x, getTerrainHeight(PUPPY_HOME.x, PUPPY_HOME.z) + 0.02, PUPPY_HOME.z);
  puppyRoot.visible = false; // revealed when the real rig is decoded (or the emergency fallback is needed)
  scene.add(puppyRoot);

  // ---- Emergency low-poly stand-in (only if the GLB cannot be decoded) -----
  // Modelled on the original: charcoal-black fluffy coat, cream chest bib,
  // white sock tips, floppy ears, dark muzzle and a cream-tipped tail.
  const puppyFallback = new THREE.Group();
  puppyFallback.name = 'PuppyFallback';
  puppyFallback.visible = false;
  puppyRoot.add(puppyFallback);
  const puppyFallbackBody = new THREE.Group();
  puppyFallback.add(puppyFallbackBody);
  const puppyTailPivot = new THREE.Group();
  puppyTailPivot.position.set(-0.225, 0.375, 0);
  puppyFallback.add(puppyTailPivot);

  (function buildPuppyFallback() {
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x1d1917, roughness: 0.92 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xf4ecdc, roughness: 0.86 });
    const noseMat = new THREE.MeshStandardMaterial({ color: 0x0d0a09, roughness: 0.22, metalness: 0.05 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.2 });
    const coat = new Merger(), cream = new Merger(), nose = new Merger(), eye = new Merger();
    // compact torso, haunches and big round head
    coat.add(sphHi, 0, 0.31, 0, 0.23, 0.155, 0.145)
        .add(sphHi, -0.13, 0.315, 0, 0.155, 0.15, 0.145)
        .add(sphHi, 0.29, 0.475, 0, 0.135, 0.125, 0.125)
        .add(sphHi, 0.392, 0.432, 0, 0.082, 0.058, 0.064);
    // cream bib: chest + throat, sitting proud of the dark torso
    cream.add(sphHi, 0.135, 0.305, 0, 0.128, 0.15, 0.132)
         .add(sphHi, 0.205, 0.4, 0, 0.102, 0.095, 0.112);
    // floppy ears
    coat.add(sphLo, 0.255, 0.455, 0.122, 0.044, 0.098, 0.05, 0.2, 0, -0.24)
        .add(sphLo, 0.255, 0.455, -0.122, 0.044, 0.098, 0.05, -0.2, 0, 0.24);
    // stocky legs + white paw tips
    for (const sx of [0.15, -0.15]) for (const sz of [0.078, -0.078]) {
      coat.add(cylLo, sx, 0.125, sz, 0.04, 0.24, 0.04);
      cream.add(sphLo, sx + 0.014, 0.034, sz, 0.052, 0.034, 0.048);
    }
    // eyes and wet nose
    eye.add(sphLo, 0.384, 0.505, 0.06, 0.019, 0.021, 0.014).add(sphLo, 0.384, 0.505, -0.06, 0.019, 0.021, 0.014);
    nose.add(sphLo, 0.468, 0.448, 0, 0.029, 0.025, 0.031);
    coat.mesh(coatMat, puppyFallbackBody).castShadow = true;
    cream.mesh(creamMat, puppyFallbackBody).castShadow = true;
    nose.mesh(noseMat, puppyFallbackBody).castShadow = true;
    eye.mesh(eyeMat, puppyFallbackBody);
    // tail on its own pivot so it can wag; dark with a cream tip
    const mt = new Merger().add(sphLo, -0.005, 0.035, 0, 0.034, 0.052, 0.034, 0, 0, 0.22)
      .add(sphLo, -0.02, 0.095, 0, 0.03, 0.048, 0.03, 0, 0, 0.34)
      .add(sphLo, -0.046, 0.142, 0, 0.026, 0.04, 0.026, 0, 0, 0.46);
    mt.mesh(coatMat, puppyTailPivot).castShadow = true;
    new Merger().add(sphLo, -0.075, 0.176, 0, 0.024, 0.03, 0.024).mesh(creamMat, puppyTailPivot);
  })();

  registerMover('puppy', () => _moverPos.set(puppyRoot.position.x, puppyRoot.position.y + 0.34 * PUPPY_SCALE, puppyRoot.position.z), { radius: 0.5, viewSize: 1.45 });

  // ---- Rig + behaviour state machine --------------------------------------
  const puppy = { state: 'idle', timer: 1.8, wp: 0, heading: -Math.PI / 2, celebrateT: 0, clip: '', speed: 0.44, barkLeft: 0 };
  const puppyActions = Object.create(null);
  const puppyStats = { bones: 0, tris: 0 };
  let puppyMixer = null;
  let puppyUsingGlb = false;
  let puppyFallbackShown = false;

  function puppyShowFallback() {
    if (puppyUsingGlb) return;
    puppyFallbackShown = true;
    puppyFallback.visible = true;
    puppyRoot.visible = true;
  }

  function puppyPlay(name, fade) {
    if (!puppyMixer || !puppyActions[name]) { puppy.clip = name; return; }
    // Let an in-flight Bark clip finish its three yaps before another loop takes over.
    if (puppy.clip === 'Bark' && name !== 'Bark' && puppy.barkLeft > 0.05) return;
    if (puppy.clip === name && puppyActions[name].isRunning()) return;
    const next = puppyActions[name];
    const prev = puppy.clip && puppyActions[puppy.clip] !== next ? puppyActions[puppy.clip] : null;
    const f = fade === undefined ? 0.28 : fade;
    next.reset();
    next.setEffectiveTimeScale(1);
    next.setEffectiveWeight(1);
    if (prev && f > 0) { next.play(); next.crossFadeFrom(prev, f, false); }
    else { if (prev) prev.stop(); next.play(); }
    puppy.clip = name;
  }

  // Real Blender-authored Bark clip: jaw, lower lip, tongue, teeth, cavity, head & tail.
  const PUPPY_BARK_SECONDS = 2.58;
  let puppyBarkMissingWarned = false;
  function puppyStartBarkClip() {
    if (!puppyMixer || !puppyActions.Bark) {
      if (puppyMixer && !puppyBarkMissingWarned) {
        puppyBarkMissingWarned = true;
        console.warn('[CampusPuppy] Bark clip missing from puppy.glb; available clips:', Object.keys(puppyActions));
      }
      return false;
    }
    if (puppy.clip === 'Bark' && puppy.barkLeft > PUPPY_BARK_SECONDS - 0.15) {
      return true;
    }
    if (puppy.clip === 'Bark' && puppyActions.Bark.isRunning()) {
      puppyActions.Bark.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
    } else {
      puppyPlay('Bark', 0.08);
    }
    puppy.barkLeft = PUPPY_BARK_SECONDS;
    return true;
  }

  // Called by focusSpecimen() when the puppy is focused / scanned.

  let puppyAudioEnabled = true, puppyAudioReady = false, puppyAudioLevel = 0.42;
  let puppyDogAudio = null, puppyLastDogAt = 0;
  let puppySoundEngine = null, puppySoundLastVol = -1, puppySoundStarting = false;
  let puppySoundTarget = { rain: 0, wind: 0.15, storm: 0 };
  let puppySoundLastClimate = -10, puppySoundLastRain = -1;
  let lightningFlash = 0, lightningFlashStart = 0, lightningFlashEl = null;
  const _soundCamDir = new THREE.Vector3();
  const _soundUp = new THREE.Vector3();

  function puppyAudioSource(id) {
    return id === 'dog-call-b64' ? '/assets/audio/dog-call.mp3' : '';
  }

  function puppyEnsureAudio() {
    if (puppyAudioReady) return !!puppyDogAudio;
    const dog = puppyAudioSource('dog-call-b64');
    if (!dog || typeof Audio === 'undefined') return false;
    puppyDogAudio = new Audio(dog);
    puppyDogAudio.preload = 'none';
    puppyDogAudio.volume = 0.62 * puppyAudioLevel;
    puppyAudioReady = true;
    return true;
  }

  function puppyOnLightning(info) {
    const d = info && isFinite(info.distance) ? info.distance : 600;
    const near = Math.max(0.15, 1 - Math.min(1, d / 2200));
    lightningFlash = Math.min(1, 0.45 + near * 0.8);
    lightningFlashStart = performance.now();
  }

  // Map the vivarium's clock/weather to the engine's climate state. Guarded
  // because the audio UI can initialize before the later climate declarations.
  function puppyEngineTime() {
    try {
      const h = tod.hour;
      return ((h % 24) + 24) % 24;
    } catch (err) { return 9.0; }
  }
  function puppyEngineTemp(rainOverride) {
    try {
      const night = weather.night || 0, rain = isFinite(rainOverride) ? rainOverride : (weather.rain || 0);
      return 29.5 - night * 5.5 - rain * 3.0;
    } catch (err) { return 29.0; }
  }

  function puppyEnsureEngine() {
    if (puppySoundEngine) return puppySoundEngine;
    if (typeof ensureAudio === 'function') ensureAudio();
    if (!audioCtx || !AmbientAudioEngine || !AmbientAudioEngine.AmbientAudio) return null;
    try {
      puppySoundEngine = new AmbientAudioEngine.AmbientAudio({
        context: audioCtx,
        destination: audioCtx.destination,
        volume: 0,
        time: puppyEngineTime(),
        temperature: puppyEngineTemp(),
        dayLength: 0,
        autoWeather: false,
        onLightning: puppyOnLightning
      });
      puppySoundEngine.setWeather(puppySoundTarget, 2.0);
      if (audioCtx && !audioCtx.__campusAmbientWatched) {
        audioCtx.__campusAmbientWatched = true;
        _hmrOn(audioCtx, 'statechange', () => {
          if (audioCtx.state === 'running' && puppyAudioEnabled) puppyUpdateAmbientAudio();
        });
      }
    } catch (err) {
      console.warn('[Campus] AmbientAudioEngine construction failed:', err);
      puppySoundEngine = null;
    }
    return puppySoundEngine;
  }

  function puppySyncEngineClimate(timeSec, rain) {
    const eng = puppySoundEngine;
    if (!eng) return;
    if (timeSec - puppySoundLastClimate < 0.2 && Math.abs(rain - puppySoundLastRain) < 0.015) return;
    puppySoundLastClimate = timeSec;
    puppySoundLastRain = rain;
    eng.setTime(puppyEngineTime());
    eng.state.temperature = puppyEngineTemp(rain);
    const target = {
      rain: rain,
      wind: Math.max(0.12, Math.min(0.95, 0.15 + 0.55 * rain + 0.07 * Math.sin(timeSec * 0.23) + 0.04 * Math.sin(timeSec * 0.71))),
      storm: Math.max(0, Math.min(1, (rain - 0.5) * 2.2))
    };
    puppySoundTarget = target;
    const prevRain = eng.target.rain || 0, prevStorm = eng.target.storm || 0, prevWind = eng.target.wind || 0;
    if (Math.abs(target.rain - prevRain) > 0.04 || Math.abs(target.storm - prevStorm) > 0.06 || Math.abs(target.wind - prevWind) > 0.08) {
      eng.setWeather(target, target.rain > prevRain ? 1.6 : 3.2);
    }
  }

  function puppySoundListenerPos() {
    if (typeof isFPS !== 'undefined' && isFPS && typeof player !== 'undefined' && player.pos) return player.pos;
    return camera.position;
  }

  function puppySyncListener(engine) {
    const ctx = engine && engine.ctx ? engine.ctx : audioCtx;
    if (!ctx || typeof camera === 'undefined') return;
    const p = puppySoundListenerPos();
    camera.getWorldDirection(_soundCamDir);
    if (camera.up) _soundUp.copy(camera.up); else _soundUp.set(0, 1, 0);
    const listener = ctx.listener;
    if (listener) {
      try {
        if (listener.positionX) {
          listener.positionX.value = p.x;
          listener.positionY.value = p.y;
          listener.positionZ.value = p.z;
          listener.forwardX.value = _soundCamDir.x;
          listener.forwardY.value = _soundCamDir.y;
          listener.forwardZ.value = _soundCamDir.z;
          listener.upX.value = _soundUp.x;
          listener.upY.value = _soundUp.y;
          listener.upZ.value = _soundUp.z;
        } else if (typeof listener.setPosition === 'function') {
          listener.setPosition(p.x, p.y, p.z);
          if (typeof listener.setOrientation === 'function') {
            listener.setOrientation(_soundCamDir.x, _soundCamDir.y, _soundCamDir.z, _soundUp.x, _soundUp.y, _soundUp.z);
          }
        }
      } catch (err) {}
    }
    engine.setCenter({ x: p.x, y: p.y, z: p.z });
  }

  function puppyUpdateAmbientAudio() {
    // Lightning overlay decays even when ambience is muted/off.
    const flashEl = lightningFlashEl || (lightningFlashEl = document.getElementById('lightning-flash'));
    if (flashEl) {
      if (lightningFlash > 0.004) {
        const age = Math.max(0, (performance.now() - lightningFlashStart) * 0.001);
        const pulse = age < 0.7 ? Math.max(0, 1 - age / 0.7) * (0.5 + 0.5 * Math.abs(Math.sin(age * 42))) : 0;
        flashEl.style.opacity = Math.min(1, lightningFlash * pulse).toFixed(3);
        if (age >= 0.7) { lightningFlash = 0; flashEl.style.opacity = '0'; }
      } else if (flashEl.style.opacity && flashEl.style.opacity !== '0') {
        flashEl.style.opacity = '0';
      }
    }
    const engine = puppySoundEngine;
    if (!puppyAudioEnabled) {
      if (engine && engine.timer) engine.stop();
      if (puppyDogAudio && !puppyDogAudio.paused) puppyDogAudio.pause();
      return;
    }
    if (!puppyEnsureAudio()) return;
    const eng = puppyEnsureEngine();
    if (!eng) return;
    puppySyncListener(eng);
    const muted = (typeof document !== 'undefined' && document.hidden) || (typeof puppyLabOpen !== 'undefined' && puppyLabOpen);
    const vol = muted ? 0 : Math.max(0, Math.min(1, puppyAudioLevel));
    if (Math.abs(vol - puppySoundLastVol) > 0.002) {
      puppySoundLastVol = vol;
      eng.setVolume(vol);
    }
    if (!eng.timer && !muted && !puppySoundStarting) {
      const ctx = eng.ctx || audioCtx;
      // Browsers suspend a new AudioContext until a user gesture. Wait until the
      // context is actually running before calling start(): start() awaits
      // ctx.resume(), and parking it while suspended used to wedge the startup
      // flag until some unrelated action (like a scanner beep) resumed audio.
      if (!ctx) {
        console.warn('[Campus] No AudioContext available for ambience');
        return;
      }
      if (ctx.state !== 'running') {
        // Context is suspended — retry once it resumes (user gesture required).
        _hmrOn(ctx, 'statechange', () => {
          if (ctx.state === 'running' && puppyAudioEnabled && !eng.timer && !muted) puppyUpdateAmbientAudio();
        }, { once: true });
        return;
      }
      puppySoundStarting = true;
      Promise.resolve(eng.start()).catch(err => {
        console.warn('[Campus] AmbientAudioEngine start failed:', err);
      }).finally(() => {
        puppySoundStarting = false;
        if (!eng.timer && puppyAudioEnabled && !document.hidden) puppyUpdateAmbientAudio();
      });
    }
  }

  function puppySyncAudioUI() {
    const on = puppyAudioEnabled;
    const text = 'Nature audio: ' + (on ? 'On' : 'Off');
    ['btn-nature-sound', 'pl-sound-toggle'].forEach(id => {
      const b = document.getElementById(id);
      if (!b) return;
      b.textContent = text;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('btn-active', on);
    });
    const range = document.getElementById('pl-audio-volume');
    if (range && document.activeElement !== range) range.value = String(puppyAudioLevel);
    const hint = document.getElementById('pl-audio-status');
    if (hint) hint.textContent = on
      ? 'Procedural campus ambience active · day birds, night insects, rain & thunder, plus dog call on demand.'
      : 'Optional sounds · off until you enable them.';
  }

  function puppySetAudioEnabled(on, quiet) {
    puppyAudioEnabled = !!on;
    puppySoundLastVol = -1;
    if (puppyAudioEnabled) {
      // Called from click handlers: resume the shared context inside that gesture
      // so enabling the ambience starts playing immediately.
      if (typeof ensureAudio === 'function') ensureAudio();
      puppyEnsureAudio();
    }
    puppySyncAudioUI();
    puppyUpdateAmbientAudio();
    if (!puppyAudioEnabled && puppySoundEngine && puppySoundEngine.timer) puppySoundEngine.stop();
    if (!quiet) {
      const text = puppyAudioEnabled ? 'Procedural nature ambience on' : 'Nature audio off';
      if (puppyLabOpen) puppyLabToast(text);
      else if (typeof showToast === 'function') showToast(text, 'ok');
    }
    return puppyAudioEnabled;
  }

  function puppyPlayDogCall(enableFromGesture) {
    if (!puppyAudioEnabled && enableFromGesture) puppySetAudioEnabled(true, true);
    if (!puppyAudioEnabled || !puppyEnsureAudio()) return false;
    const now = Date.now();
    if (now - puppyLastDogAt < 1600) return false;
    puppyLastDogAt = now;
    puppyDogAudio.volume = 0.62 * puppyAudioLevel;
    try { puppyDogAudio.currentTime = 0; } catch (err) {}
    puppyDogAudio.play().catch(err => {
      console.warn('[Campus] Puppy dog-call play failed:', err);
    });
    if (puppyProc) puppyProc.bark();
    return true;
  }

  // Dark forest-paper is the default; a single persisted switch keeps both field surfaces in sync.
  let puppyFieldLight = false;
  function puppySetFieldTheme(light, persist) {
    puppyFieldLight = !!light;
    document.body.classList.toggle('field-theme-light', puppyFieldLight);
    const label = 'Field: ' + (puppyFieldLight ? 'Light' : 'Dark');
    ['btn-field-theme', 'pl-theme-toggle'].forEach(id => {
      const b = document.getElementById(id);
      if (!b) return;
      b.textContent = label;
      b.setAttribute('aria-pressed', puppyFieldLight ? 'true' : 'false');
      b.setAttribute('aria-label', 'Field theme is ' + (puppyFieldLight ? 'light' : 'dark') + '; activate to switch');
      b.classList.toggle('btn-active', puppyFieldLight);
    });
    if (persist) { try { localStorage.setItem('campusFieldTheme.v1', puppyFieldLight ? 'light' : 'dark'); } catch (err) {} try { writeHmrKey('campus.hmr.fieldTheme', puppyFieldLight ? 'light' : 'dark'); } catch (err) {} }
    return puppyFieldLight;
  }

  function puppyInitFieldTheme() {
    let light = false;
    try { const s = readHmrKey('campus.hmr.fieldTheme'); light = (s == null ? window.localStorage.getItem('campusFieldTheme.v1') : s) === 'light'; } catch (err) { try { light = window.localStorage.getItem('campusFieldTheme.v1') === 'light'; } catch (err2) {} }
    puppySetFieldTheme(light, false);
    ['btn-field-theme', 'pl-theme-toggle'].forEach(id => {
      const b = document.getElementById(id);
      if (b) _hmrOn(b, 'click', () => puppySetFieldTheme(!puppyFieldLight, true));
    });
  }

  window.__vivariumFieldTheme = {
    set: light => puppySetFieldTheme(!!light, true),
    state: () => ({ theme: puppyFieldLight ? 'light' : 'dark', light: puppyFieldLight, persisted: (localStorage.getItem('campusFieldTheme.v1') || 'dark') })
  };

  function puppyInitSoundscape() {
    const main = document.getElementById('btn-nature-sound');
    if (main) _hmrOn(main, 'click', () => puppySetAudioEnabled(!puppyAudioEnabled));
    const lab = document.getElementById('pl-sound-toggle');
    if (lab) _hmrOn(lab, 'click', () => puppySetAudioEnabled(!puppyAudioEnabled));
    const pup = document.getElementById('pl-pup-audio');
    if (pup) _hmrOn(pup, 'click', () => {
      if (puppyPlayDogCall(true)) puppyLabToast('Dog call · sourced field recording, not this pup’s voice');
    });
    const volume = document.getElementById('pl-audio-volume');
    if (volume) _hmrOn(volume, 'input', () => {
      puppyAudioLevel = Math.max(0, Math.min(1, Number(volume.value) || 0));
      if (puppyDogAudio) puppyDogAudio.volume = 0.62 * puppyAudioLevel;
      puppySoundLastVol = -1;
      puppyUpdateAmbientAudio();
    });
    document.querySelectorAll('.loc-btn').forEach(b => _hmrOn(b, 'click', () => setTimeout(puppyUpdateAmbientAudio, 0)));
    _hmrOn(document, 'visibilitychange', () => {
      if (document.hidden && puppyDogAudio && !puppyDogAudio.paused) puppyDogAudio.pause();
      puppySoundLastVol = -1;
      puppyUpdateAmbientAudio();
    });
    // Browsers only let audio start after a gesture: the very first interaction
    // anywhere resumes the shared AudioContext and starts the nature soundscape.
    const puppyUnlockAmbientAudio = () => {
      if (!puppyAudioEnabled) return;
      if (typeof ensureAudio === 'function') ensureAudio();
      const ctx = (puppySoundEngine && puppySoundEngine.ctx) || audioCtx;
      if (ctx && ctx.state === 'suspended') {
        try {
          const p = ctx.resume();
          if (p && typeof p.then === 'function') p.then(() => puppyUpdateAmbientAudio()).catch(() => {});
        } catch (err) {}
      }
      puppyUpdateAmbientAudio();
    };
    ['pointerdown', 'pointerup', 'keydown', 'click', 'touchstart'].forEach(ev => _hmrOn(window, ev, puppyUnlockAmbientAudio, { capture: true, passive: true }));
    // If another feature (scanner beep, weapon, dog call) resumes the context,
    // the state change itself starts the ambience too.
    const puppyWatchAudioCtx = () => {
      if (!audioCtx || audioCtx.__campusAmbientWatched) return;
      audioCtx.__campusAmbientWatched = true;
      _hmrOn(audioCtx, 'statechange', () => {
        if (audioCtx.state === 'running' && puppyAudioEnabled) puppyUpdateAmbientAudio();
      });
    };
    puppyWatchAudioCtx();
    puppySyncAudioUI();
    puppyUpdateAmbientAudio();
  }

  window.__vivariumSoundscape = {
    enable: on => puppySetAudioEnabled(on),
    playPuppy: () => puppyPlayDogCall(true),
    update: puppyUpdateAmbientAudio,
    state: () => {
      const eng = puppySoundEngine;
      const ctx = eng ? eng.ctx : audioCtx;
      const es = eng ? eng.state : null;
      return {
        enabled: puppyAudioEnabled,
        ready: puppyAudioReady,
        level: puppyAudioLevel,
        volume: eng ? eng.volume : 0,
        engineBuilt: !!(eng && eng.master),
        running: !!(eng && eng.timer),
        context: ctx ? ctx.state : 'none',
        engine: es ? {
          time: Number(es.time.toFixed(2)),
          temperature: Number(es.temperature.toFixed(1)),
          rain: Number(es.rain.toFixed(2)),
          wind: Number(es.wind.toFixed(2)),
          storm: Number(es.storm.toFixed(2)),
          wetness: Number(es.wetness.toFixed(2))
        } : null,
        activity: eng ? eng.activity() : null,
        target: eng ? { rain: eng.target.rain, wind: eng.target.wind, storm: eng.target.storm } : null,
        dog: {
          paused: puppyDogAudio ? puppyDogAudio.paused : true,
          time: puppyDogAudio ? Number(puppyDogAudio.currentTime.toFixed(2)) : 0
        },
        lightning: Number(lightningFlash.toFixed(2))
      };
    }
  };


  function puppyCelebrate() {
    if (puppyLabOpen) return;
    // Celebrate merges bark + Happy: play the 3-yap dog call and start the
    // Blender-authored Bark clip (jaw, lower lip, tongue, teeth). updatePuppy
    // transitions into the Happy tail-wag loop once puppy.barkLeft reaches 0.
    puppy.state = 'celebrate';
    puppy.celebrateT = 5.2;
    puppyPlayDogCall(false);
    if (puppyProc) puppyProc.bark();
    if (puppy.clip !== 'Bark' && puppy.barkLeft <= 0) {
      puppyPlay('Happy', 0.22);
    }
  }

  // Throttle the ambient-audio tick from 60 Hz to ~4 Hz — its climate sync
  // is already 0.2 s-throttled internally and audio ramps are seconds-scale.
  let _ambAcc = 0;
  function updatePuppy(dt, time) {
    _ambAcc += dt;
    if (_ambAcc >= 0.25) { _ambAcc = 0; puppyUpdateAmbientAudio(); }
    const step = dt > 0.1 ? 0.1 : dt; // don't teleport after tab switches
    if (puppy.barkLeft > 0) {
      puppy.barkLeft -= step;
      if (puppy.barkLeft <= 0) {
        puppy.barkLeft = 0;
        if (puppy.clip === 'Bark') {
          if (puppyLabOpen) puppyPlay(puppyLab.clip || 'Idle', 0.25);
          else if (puppy.state === 'celebrate') puppyPlay('Happy', 0.25);
          else puppyPlay(puppy.state === 'walk' ? 'Walk' : 'Idle', 0.25);
        }
      }
    }
    if (puppyLabOpen && typeof isFPS !== 'undefined' && isFPS) puppyCloseLab();
    if (puppyLabOpen) {
      // Isolated Puppy Lab: stay planted on the pedestal while the viewer orbits.
      puppy.state = 'lab';
      puppyRoot.position.y = 0;
      puppyRoot.rotation.y = puppy.heading;
      if (puppyFallbackShown) {
        const happy = puppy.clip === 'Happy';
        puppyTailPivot.rotation.y = Math.sin(time * (happy ? 15 : 3.4)) * (happy ? 0.85 : 0.55);
        puppyFallbackBody.position.y = Math.sin(time * 2.1) * 0.004;
      }
      if (puppyMixer) {
        if (puppyActions.Walk) puppyActions.Walk.setEffectiveTimeScale(puppy.clip === 'Walk' ? 1.0 : 1.35);
        puppyMixer.update(step);
      }
      puppyProc.apply(step, time, true);
      return;
    }
    let trotting = false;
    if (puppy.state === 'celebrate') {
      puppy.celebrateT -= step;
      if (puppy.celebrateT <= 0) {
        puppy.state = 'idle';
        puppy.timer = rr(2.0, 4.2);
        puppyPlay(rnd() < 0.65 ? 'LookAround' : 'Idle', 0.3);
      }
    } else if (puppy.state === 'idle') {
      puppy.timer -= step;
      if (puppy.timer <= 0) {
        puppy.wp = (puppy.wp + 1 + (rnd() < 0.18 ? 1 : 0)) % PUPPY_WAYPOINTS.length;
        puppy.state = 'walk';
        puppy._walkSpeed = puppy.speed * 0.25;
        puppyPlay('Walk', 0.28);
      }
    } else if (puppy.state === 'walk') {
      trotting = true;
      const wp = PUPPY_WAYPOINTS[puppy.wp];
      const dx = wp[0] - puppyRoot.position.x, dz = wp[1] - puppyRoot.position.z;
      const d = Math.hypot(dx, dz);
      // The rig faces +X: rotation.y = atan2(-dz, dx) turns +X onto (dx, dz).
      const targetHeading = Math.atan2(-dz, dx);
      puppy.heading = lerpAngle(puppy.heading, targetHeading, Math.min(1, step * 6.5));
      const headingErr = Math.atan2(
        Math.sin(targetHeading - puppy.heading),
        Math.cos(targetHeading - puppy.heading)
      );
      // Pivot in place on sharp turns instead of sliding sideways across the ground.
      const turnAlign = Math.max(0, Math.cos(headingErr));
      const walkAction = puppyActions && puppyActions.Walk;
      const walkWeight = walkAction ? Math.max(0.25, walkAction.getEffectiveWeight()) : 1.0;
      const effectiveSpeed = puppy.speed * turnAlign * walkWeight;
      const move = effectiveSpeed * step;
      if (d <= Math.max(move, 0.04)) {
        puppyRoot.position.x = wp[0]; puppyRoot.position.z = wp[1];
        puppy.state = 'idle';
        puppy._walkSpeed = 0;
        puppy.timer = rr(2.2, 5.8);
        const r = rnd();
        const nextClip = r < 0.5 ? 'Idle' : r < 0.82 ? 'LookAround' : 'Happy';
        if (nextClip === 'Happy' && puppyProc) {
          puppyProc.bark();
          if (puppy.clip !== 'Bark') puppyPlay('Happy', 0.28);
        } else {
          puppyPlay(nextClip, 0.28);
        }
      } else {
        puppyRoot.position.x += dx / d * move;
        puppyRoot.position.z += dz / d * move;
        puppy._walkSpeed = effectiveSpeed;
      }
    }
    // Snap the puppy to the ground so its feet plant properly on grass,
    // verandas and slopes instead of hovering/sinking (fixed y = 0.02
    // caused feet to float above uneven ground). uRootY in grass.js is 0.02,
    // so keep that root offset above the sampled ground height.
    // Re-sample support height only when the puppy moved (>0.25 m) or 150 ms
    // passed — the puppy walks ≤ ~2 m/s, so per-frame fbm2 resolution is invisible.
    const _gsMove = puppy._gsX === undefined ? 99 : Math.hypot(puppyRoot.position.x - puppy._gsX, puppyRoot.position.z - puppy._gsZ);
    if (_gsMove > 0.25 || !puppy._gsAt || time - puppy._gsAt > 0.15) {
      const ground = getSupportHeight(puppyRoot.position.x, puppyRoot.position.z, puppyRoot.position.y);
      puppy._gsY = ground.y;
      puppy._gsX = puppyRoot.position.x; puppy._gsZ = puppyRoot.position.z; puppy._gsAt = time;
    }
    puppyRoot.position.y = puppy._gsY;
    puppyRoot.rotation.y = puppy.heading;

    if (puppyFallbackShown) {
      const happy = puppy.state === 'celebrate' || puppy.clip === 'Happy';
      const wagSpeed = happy ? 15 : (trotting ? 9 : 3.4);
      puppyTailPivot.rotation.y = Math.sin(time * wagSpeed) * (happy ? 0.85 : 0.55);
      puppyFallbackBody.position.y = trotting ? Math.abs(Math.sin(time * 11)) * 0.02 : Math.sin(time * 2.1) * 0.004;
      puppyFallbackBody.rotation.x = trotting ? Math.sin(time * 11) * 0.03 : 0;
    }
    if (puppyMixer) {
      if (puppyActions.Walk) {
        const refSpeed = puppy.speed > 0 ? puppy.speed : 0.44;
        const speedRatio = puppy.state === 'walk'
          ? Math.min(1.25, Math.max(0.65, (puppy._walkSpeed || refSpeed) / refSpeed))
          : 1.0;
        puppyActions.Walk.setEffectiveTimeScale(speedRatio);
      }
      puppyMixer.update(step);
    }
    puppyProc.apply(step, time, false);
  }

  // ---- Rigged dog.glb from assets/models/puppy.glb --------------------------
  function onPuppyGlbLoaded(gltf) {
    try {
      const boneSet = new Set();
      let tris = 0;
      gltf.scene.traverse(o => {
        if (!o.isMesh) return;
        o.frustumCulled = false; // skinned meshes move outside their bind-pose bounds
        const fur = /FurWeb/i.test(o.name);
        o.castShadow = true;     // all meshes cast shadows so the puppy's coat reads as one solid shadow (no detached fur)
        o.receiveShadow = false;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) { if (m && 'envMapIntensity' in m) m.envMapIntensity = 0.85; }
        if (o.isSkinnedMesh && o.skeleton) o.skeleton.bones.forEach(b => boneSet.add(b));
        const g = o.geometry;
        if (g) tris += Math.floor((g.index ? g.index.count : g.attributes.position.count) / 3);
      });
      puppyStats.bones = boneSet.size; puppyStats.tris = tris;
      puppyRoot.add(gltf.scene);
      puppyFallback.visible = false;
      puppyFallbackShown = false;
      puppyRoot.visible = true;
      puppyProc.init(gltf.scene);

      puppyMixer = new THREE.AnimationMixer(gltf.scene);
      for (const clip of gltf.animations) {
        const action = puppyMixer.clipAction(clip);
        action.setLoop(THREE.LoopRepeat, Infinity);
        action.clampWhenFinished = false;
        puppyActions[clip.name] = action;
      }
      puppyUsingGlb = true;
      puppy.clip = '';
      puppyPlay(puppyLabOpen ? (puppyLab.clip || 'Idle') : (puppy.state === 'celebrate' ? 'Happy' : (puppy.state === 'walk' ? 'Walk' : 'Idle')), 0);
      if (typeof puppyFillLabRig === 'function') puppyFillLabRig();
      if (window.console && console.info) console.info('[CampusPuppy] rigged puppy ready — ' + puppyStats.bones + ' joints, ' + tris + ' tris, clips: ' + Object.keys(puppyActions).join(', '));
    } catch (err) {
      console.warn('[CampusPuppy] could not attach the rigged puppy; showing the low-poly fallback.', err);
      puppyShowFallback();
    }
  }

  let puppyLoadStarted = false;
  function startPuppyGlbLoad() {
    if (puppyLoadStarted) return;
    puppyLoadStarted = true;
    if (!THREE.GLTFLoader || !THREE.DRACOLoader) {
      console.warn('[CampusPuppy] GLTF/DRACO loaders unavailable — showing the low-poly fallback.');
      puppyShowFallback();
      return;
    }
    try {
      const draco = new THREE.DRACOLoader();
      draco.setDecoderPath('/assets/draco/');
      const loader = new THREE.GLTFLoader();
      loader.setDRACOLoader(draco);
      loader.load('/assets/models/puppy.glb', gltf => onPuppyGlbLoaded(gltf), undefined, err => {
        console.warn('[CampusPuppy] GLB load failed — showing the low-poly fallback.', err);
        puppyShowFallback();
      });
    } catch (err) {
      console.warn('[CampusPuppy] GLB setup failed — showing the low-poly fallback.', err);
      puppyShowFallback();
    }
  }

  // =======================================================================
  // Puppy Lab — isolated, detailed & focused view + dossier reference/care
  // =======================================================================
  // The dossier gets the real pup reference photo, the photo-based profile
  // and the age-specific care card. "Open Puppy Lab" hides every other scene
  // object and the whole campus HUD, lights the pup on a pedestal inside a
  // studio backdrop, and shows reference photo, scientific details, care,
  // measurements twin (age/weight growth estimate) and rig telemetry.
  let puppyLabOpen = false;
  let puppyPhotoSrc = '';
  let puppyLabDomReady = false;
  const puppyLab = { saved: null, hidden: null, view: 'hero', spin: false, clip: 'Idle', age: null, weight: null };
  const PUPPY_GROWTH = [[4, 0.16], [6, 0.26], [8, 0.36], [10, 0.43], [12, 0.50], [16, 0.64], [20, 0.74], [26, 0.83], [36, 0.93], [52, 1.0], [78, 1.0]];
  const PUPPY_ADULT_TYPICAL = [12, 20]; // kg — typical medium-sized adult dog

  function puppyLabIsOpen() { return puppyLabOpen; }
  function escHtml(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function puppyGrowthFraction(weeks) {
    if (!isFinite(weeks) || weeks <= 0) return null;
    if (weeks <= PUPPY_GROWTH[0][0]) return PUPPY_GROWTH[0][1];
    for (let i = 1; i < PUPPY_GROWTH.length; i++) {
      const a = PUPPY_GROWTH[i - 1], b = PUPPY_GROWTH[i];
      if (weeks <= b[0]) return a[1] + (b[1] - a[1]) * (weeks - a[0]) / (b[0] - a[0]);
    }
    return 1;
  }

  // ---- Reference photo (assets/images) -----------------------------------
  function puppyLoadPhoto() {
    if (puppyPhotoSrc) return true;
    const a = document.getElementById('spec-photo'), b = document.getElementById('puppy-lab-photo');
    const existing = a && a.getAttribute('src');
    if (!existing) return false;
    puppyPhotoSrc = existing;
    if (b && b.getAttribute('src') !== existing) b.src = existing;
    return true;
  }

  // ---- Dossier extras (shown only for species with data.photo) ------------
  function puppyFillDossierExtras(spec) {
    const d = spec && spec.data;
    const isPup = !!(d && d.photo);
    const btn = document.getElementById('spec-lab-btn');
    const photoWrap = document.getElementById('spec-photo-wrap');
    const profileWrap = document.getElementById('spec-profile-wrap');
    const careWrap = document.getElementById('spec-care-wrap');
    if (btn) btn.style.display = isPup ? 'flex' : 'none';
    if (photoWrap) photoWrap.classList.toggle('hidden', !isPup);
    if (profileWrap) profileWrap.classList.toggle('hidden', !isPup);
    if (careWrap) careWrap.classList.toggle('hidden', !isPup);
    if (!isPup) return;
    puppyLoadPhoto();
    const cap = document.getElementById('spec-photo-cap'); if (cap) cap.textContent = d.photoCap || '';
    if (profileWrap) profileWrap.innerHTML =
      '<section class="field-profile"><h3 class="field-subhead">Profile from photos</h3>' +
        '<dl>' + (d.profile || []).map(r => '<dt>' + escHtml(r[0]) + '</dt><dd>' + escHtml(r[1]) + '</dd>').join('') + '</dl></section>';
    if (careWrap) careWrap.innerHTML =
      '<section class="field-care"><h3 class="field-subhead">' + escHtml(d.careTitle || 'Care for this age') + '</h3>' +
        (d.care || []).map(c => '<p class="field-care-item' + (c.urgent ? ' urgent' : '') + '"><strong>' + escHtml(c.h) + ':</strong> ' + escHtml(c.p) + '</p>').join('') +
        (d.disclaimer ? '<p class="field-disclaimer">' + escHtml(d.disclaimer) + '</p>' : '') +
      '</section>';
  }

  // ---- Lab panel content ---------------------------------------------------
  function puppyFillLabRig() {
    const rigEl = document.getElementById('pl-rig');
    if (!rigEl) return;
    const st = (window.__vivariumPuppy && window.__vivariumPuppy.ready) ? window.__vivariumPuppy.stats : { bones: 26, tris: 220378, clips: ['Bark', 'Happy', 'Idle', 'LookAround', 'Walk'] };
    const rows = [
      ['Source', 'Campus custom Blender build'],
      ['Rig', st.bones + ' joints · skinned'],
      ['Geometry', st.tris.toLocaleString('en-US') + ' triangles'],
      ['Clips', (st.clips && st.clips.length ? st.clips.join(' · ') : 'Idle · Walk · Happy · LookAround · Bark')],
      ['Model height', '0.62 m at the head · faces +X'],
      ['Coat', 'Ink fur + cream chest bib & socks']
    ];
    rigEl.innerHTML = rows.map(r => '<dt>' + escHtml(r[0]) + '</dt><dd>' + escHtml(r[1]) + '</dd>').join('');
  }

  function puppyBuildLabDom() {
    const d = SPECIES.puppy || {};
    puppyLoadPhoto();
    const profileEl = document.getElementById('pl-profile');
    if (profileEl) profileEl.innerHTML = (d.profile || []).map(r => '<dt>' + escHtml(r[0]) + '</dt><dd>' + escHtml(r[1]) + '</dd>').join('');
    const careEl = document.getElementById('pl-care');
    if (careEl) careEl.innerHTML = (d.care || []).map(c => '<div class="pl-care-item' + (c.urgent ? ' urgent' : '') + '"><div class="h">' + escHtml(c.h) + '</div><div class="p">' + escHtml(c.p) + '</div></div>').join('');
    const factsEl = document.getElementById('pl-facts');
    if (factsEl) factsEl.innerHTML = (d.labFacts || []).map(r => '<dt>' + escHtml(r[0]) + '</dt><dd>' + escHtml(r[1]) + '</dd>').join('');
    const disc = document.getElementById('pl-disclaimer'); if (disc) disc.textContent = d.disclaimer || '';
    const note = document.getElementById('pl-twin-note'); if (note) note.textContent = d.twinNote || d.disclaimer || '';
    puppyFillLabRig();
  }

  function puppyLabToast(msg) {
    const t = document.getElementById('pl-toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(puppyLabToast._t);
    puppyLabToast._t = setTimeout(() => t.classList.remove('show'), 1700);
  }

  // ---- Measurements twin: age (weeks) + weight (kg) → growth estimate ------
  function puppyUpdateMeasureUI(persist) {
    const age = puppyLab.age, weight = puppyLab.weight;
    const hasAge = age != null && isFinite(age), hasWt = weight != null && isFinite(weight);
    const f = hasAge ? puppyGrowthFraction(age) : null;
    const expMin = f != null ? PUPPY_ADULT_TYPICAL[0] * f : null;
    const expMax = f != null ? PUPPY_ADULT_TYPICAL[1] * f : null;
    const adultEst = hasAge && hasWt ? weight / f : null;
    let status = 'Not measured yet: the twin assumes a typical medium-sized dog.';
    let statusCls = '';
    if (hasAge && hasWt) {
      const rel = adultEst < PUPPY_ADULT_TYPICAL[0] * 0.92 ? 'lighter than' : adultEst > PUPPY_ADULT_TYPICAL[1] * 1.08 ? 'heavier than' : 'within';
      status = 'Twin updated · ' + age + ' weeks, ' + weight + ' kg → adult ≈ ' + adultEst.toFixed(1) + ' kg (' + rel + ' the typical 12–20 kg medium range).';
      statusCls = ' ok';
    } else if (hasAge) {
      status = 'Twin updated · at ' + age + ' weeks a typical medium pup weighs ≈ ' + expMin.toFixed(1) + '–' + expMax.toFixed(1) + ' kg. Add his weight to estimate adult size.';
      statusCls = ' ok';
    } else if (hasWt) {
      status = 'Weight saved · add his age in weeks to estimate adult size from the growth curve.';
      statusCls = ' ok';
    }
    const cell = (k, v, s) => '<div class="pl-twin-cell"><div class="k">' + k + '</div><div class="v">' + v + '</div><div class="s">' + s + '</div></div>';
    const ageCell = cell('Twin age', hasAge ? age + ' wk' : 'Not set', hasAge ? '≈ ' + Math.round(f * 100) + '% of adult weight' : 'visual guess 5–8 wk');
    const wtCell = cell('Twin weight', hasWt ? weight + ' kg' : 'Not measured', hasWt ? 'your measurement' : 'typical adult 12–20 kg');
    const adultCell = cell('Estimated adult', adultEst != null ? '≈ ' + adultEst.toFixed(1) + ' kg' : '12–20 kg', adultEst != null ? (adultEst < PUPPY_ADULT_TYPICAL[0] ? 'lighter than typical medium' : adultEst > PUPPY_ADULT_TYPICAL[1] ? 'heavier than typical medium' : 'typical medium adult range') : 'typical medium dog');
    const typCell = cell('Typical at this age', hasAge ? expMin.toFixed(1) + '–' + expMax.toFixed(1) + ' kg' : '—', hasAge ? 'textbook growth curve' : 'set an age to see');
    const pct = f != null ? Math.round(f * 100) : 0;
    const bar = '<div class="pl-twin-bar"><i style="width:' + pct + '%"></i></div><div class="pl-twin-bar-wrap">' +
      (f != null ? 'Growth curve · ≈ ' + pct + '% of adult weight at ' + age + ' weeks' : 'Growth curve · set an age to place the twin on the curve') + '</div>';
    const card = document.getElementById('pl-twin-card'); if (card) card.innerHTML = ageCell + wtCell + adultCell + typCell + bar;
    const stEl = document.getElementById('pl-measure-status');
    if (stEl) { stEl.textContent = status; stEl.className = 'pl-note pl-status' + statusCls; }
    const ai = document.getElementById('pl-age'), wi = document.getElementById('pl-weight');
    if (ai && document.activeElement !== ai) ai.value = hasAge ? String(age) : '';
    if (wi && document.activeElement !== wi) wi.value = hasWt ? String(weight) : '';
    if (persist) {
      try { localStorage.setItem('campusPuppyLab.v1', JSON.stringify({ age: puppyLab.age, weight: puppyLab.weight })); } catch (err) {}
    }
  }

  function puppyApplyMeasurements(ageRaw, weightRaw) {
    const ageStr = ageRaw == null ? '' : String(ageRaw).trim();
    const wtStr = weightRaw == null ? '' : String(weightRaw).trim();
    const age = ageStr === '' ? null : Number(ageStr);
    const wt = wtStr === '' ? null : Number(wtStr);
    const badAge = ageStr !== '' && (!isFinite(age) || age < 1 || age > 104);
    const badWt = wtStr !== '' && (!isFinite(wt) || wt < 0.1 || wt > 80);
    const stEl = document.getElementById('pl-measure-status');
    if (badAge || badWt) {
      if (stEl) { stEl.textContent = 'Check the inputs — age in weeks (1–104) and weight in kg (0.1–80).'; stEl.className = 'pl-note pl-status bad'; }
      return false;
    }
    puppyLab.age = age == null ? null : Math.round(age * 10) / 10;
    puppyLab.weight = wt == null ? null : Math.round(wt * 100) / 100;
    puppyUpdateMeasureUI(true);
    return true;
  }

  // ---- Isolated lab scene: studio backdrop, pedestal, lights ---------------
  let labGroup = null;
  const _labV = new THREE.Vector3();

  function puppyEnsureLabScene() {
    if (labGroup) return;
    labGroup = new THREE.Group();
    labGroup.name = 'PuppyLabStage';
    labGroup.visible = false;
    scene.add(labGroup);

    // Inside-out sphere carrying a painted studio gradient (seen from inside only).
    const bc = document.createElement('canvas'); bc.width = 1024; bc.height = 512;
    const bg = bc.getContext('2d');
    const gg = bg.createLinearGradient(0, 0, 0, 512);
    gg.addColorStop(0, '#ebe7da'); gg.addColorStop(0.42, '#dfdccf'); gg.addColorStop(0.64, '#d5d2c6'); gg.addColorStop(1, '#c8c7bb');
    bg.fillStyle = gg; bg.fillRect(0, 0, 1024, 512);
    const rg = bg.createRadialGradient(512, 252, 20, 512, 252, 430);
    rg.addColorStop(0, 'rgba(255,255,250,0.62)'); rg.addColorStop(0.4, 'rgba(247,244,232,0.24)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    bg.fillStyle = rg; bg.fillRect(0, 0, 1024, 512);
    bg.strokeStyle = 'rgba(75,91,71,0.035)'; bg.lineWidth = 1;
    for (let x = 0; x <= 1024; x += 64) { bg.beginPath(); bg.moveTo(x + 0.5, 0); bg.lineTo(x + 0.5, 512); bg.stroke(); }
    for (let y = 0; y <= 512; y += 64) { bg.beginPath(); bg.moveTo(0, y + 0.5); bg.lineTo(1024, y + 0.5); bg.stroke(); }
    const btex = new THREE.CanvasTexture(bc); btex.encoding = THREE.sRGBEncoding;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(26, 48, 24), new THREE.MeshBasicMaterial({ map: btex, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
    dome.name = 'LabBackdrop'; labGroup.add(dome);

    // Dark stage floor that catches the pedestal's contact shadow.
    const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: 0xd1cdbf, roughness: 0.92, metalness: 0.02 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.135; floor.receiveShadow = true; labGroup.add(floor);

    // Presentation pedestal (top at y ≈ 0, so the pup's feet at y = 0.02 rest on it).
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.16, 0.13, 72), new THREE.MeshStandardMaterial({ color: 0x294536, roughness: 0.68, metalness: 0.12 }));
    ped.position.y = -0.065; ped.castShadow = true; ped.receiveShadow = true; labGroup.add(ped);
    const pedTop = new THREE.Mesh(new THREE.CircleGeometry(1.06, 72), new THREE.MeshStandardMaterial({ color: 0x435a43, roughness: 0.72, metalness: 0.08 }));
    pedTop.rotation.x = -Math.PI / 2; pedTop.position.y = 0.0005; pedTop.receiveShadow = true; labGroup.add(pedTop);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.012, 8, 96), new THREE.MeshBasicMaterial({ color: 0xb17a43, toneMapped: false }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.006; labGroup.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.80, 0.006, 6, 84), new THREE.MeshBasicMaterial({ color: 0xc29a61, transparent: true, opacity: 0.40, toneMapped: false }));
    ring2.rotation.x = Math.PI / 2; ring2.position.y = 0.008; labGroup.add(ring2);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2, major = i % 6 === 0;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.006, major ? 0.14 : 0.07), new THREE.MeshBasicMaterial({ color: major ? 0xe4c18c : 0xb17a43, transparent: true, opacity: major ? 0.85 : 0.45, toneMapped: false }));
      tick.position.set(Math.sin(a) * 0.945, 0.007, Math.cos(a) * 0.945); tick.rotation.y = a; labGroup.add(tick);
    }

    // Studio lights (children of labGroup, so they only exist while the lab is shown).
    labGroup.add(new THREE.HemisphereLight(0xfaf3df, 0x4b5848, 0.55));
    const key = new THREE.DirectionalLight(0xfff4e2, 1.55);
    key.position.set(2.4, 4.4, 3.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.5; key.shadow.camera.far = 12;
    key.shadow.camera.left = -1.7; key.shadow.camera.right = 1.7; key.shadow.camera.top = 1.7; key.shadow.camera.bottom = -1.7;
    key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
    labGroup.add(key); labGroup.add(key.target);
    const fill = new THREE.DirectionalLight(0xf1e7d0, 0.52); fill.position.set(-3.0, 2.2, 2.2); labGroup.add(fill); labGroup.add(fill.target);
    const rim = new THREE.DirectionalLight(0xa8b28b, 0.68); rim.position.set(-1.4, 2.6, -3.2); labGroup.add(rim); labGroup.add(rim.target);
  }

  function puppyLabSyncClipButtons() {
    const labEl = document.getElementById('puppy-lab');
    if (labEl) labEl.querySelectorAll('.pl-clip-btn').forEach(b => b.classList.toggle('btn-active', b.dataset.plClip === puppyLab.clip));
  }

  function puppySetLabView(name, silent) {
    const view = (name === 'front' || name === 'side' || name === 'top' || name === 'hero') ? name : 'hero';
    puppyLab.view = view;
    if (!puppyLabOpen) return view;
    const x = puppyRoot.position.x, z = puppyRoot.position.z;
    let px = x + 1.0, py = 0.68, pz = z + 1.38;
    if (view === 'front') { px = x; py = 0.52; pz = z + 1.85; }
    else if (view === 'side') { px = x + 1.9; py = 0.5; pz = z + 0.1; }
    else if (view === 'top') { px = x + 0.05; py = 2.55; pz = z + 0.72; }
    camera.position.set(px, py, pz);
    orbitControls.target.set(x, 0.42, z);
    orbitControls.update();
    const labEl = document.getElementById('puppy-lab');
    if (labEl) labEl.querySelectorAll('.pl-view-btn').forEach(b => b.classList.toggle('btn-active', b.dataset.plView === view));
    if (!silent && view !== 'hero') puppyLabToast('View · ' + view.charAt(0).toUpperCase() + view.slice(1));
    return view;
  }

  function puppySetLabClip(name, silent) {
    if (name === 'Bark') name = 'Happy';
    if (['Idle', 'Walk', 'Happy', 'LookAround'].indexOf(name) < 0) return false;
    puppyLab.clip = name;
    if (!puppyLabOpen) return true;
    if (name === 'Happy') {
      puppyPlayDogCall(false);
      if (puppyProc) puppyProc.bark();
      if (puppy.clip !== 'Bark' && puppy.barkLeft <= 0) puppyPlay('Happy', 0.2);
    } else {
      puppy.barkLeft = 0;
      puppyPlay(name, 0.2);
    }
    puppy.state = 'lab';
    puppyLabSyncClipButtons();
    if (!silent) { const blurb = { Idle: 'Idle · breathing, ear & tail drift', Walk: 'Walk · diagonal trot in place', Happy: 'Happy · joyful bark (jaw, tongue & audio) then tail-wag loop', LookAround: 'LookAround · head turn & body sway' }; puppyLabToast(blurb[name] || name); }
    return true;
  }

  function puppySetLabSpin(on, silent) {
    puppyLab.spin = !!on;
    if (puppyLabOpen) { orbitControls.autoRotate = puppyLab.spin; orbitControls.autoRotateSpeed = 1.05; }
    const el = document.getElementById('pl-spin-btn');
    if (el) { el.textContent = 'Turntable: ' + (puppyLab.spin ? 'On' : 'Off'); el.classList.toggle('btn-active', puppyLab.spin); }
    if (!silent && puppyLabOpen) puppyLabToast(puppyLab.spin ? 'Turntable on — camera orbits the puppy' : 'Turntable off');
    return puppyLab.spin;
  }

  function puppyLabSyncResponsive() {
    const labEl = document.getElementById('puppy-lab');
    if (!labEl) return;
    const tiny = window.matchMedia && window.matchMedia('(max-width: 420px) and (max-height: 640px)').matches;
    if (!tiny) { labEl.classList.remove('pl-mobile-profile', 'pl-mobile-details'); return; }
    if (!labEl.classList.contains('pl-mobile-profile') && !labEl.classList.contains('pl-mobile-details')) labEl.classList.add('pl-mobile-profile');
    labEl.querySelectorAll('.pl-mobile-tab').forEach(b => b.classList.toggle('btn-active', (labEl.classList.contains('pl-mobile-profile') && b.dataset.plTab === 'profile') || (labEl.classList.contains('pl-mobile-details') && b.dataset.plTab === 'details')));
  }

  function puppyOpenLab() {
    if (puppyLabOpen) return true;
    if (!puppyRoot.visible) return false;
    if (!puppyLabDomReady) puppyInitLabDom();
    const labEl = document.getElementById('puppy-lab');
    if (!labEl) return false;
    // Visiting the lab from FPS leaves FPS first so the lab owns the orbit
    // camera and free cursor (no stale pointer lock, weapon rig or HUD state).
    if (typeof isFPS !== 'undefined' && isFPS && typeof setFPSMode === 'function') setFPSMode(false);
    if (typeof releaseFocus === 'function') releaseFocus();
    puppyEnsureLabScene();
    puppyFillLabRig();
    const x = puppyRoot.position.x, z = puppyRoot.position.z;
    puppyLabOpen = true;
    if (typeof puppyUpdateAmbientAudio === 'function') puppyUpdateAmbientAudio();
    puppyLab.saved = {
      cam: camera.position.clone(), tgt: orbitControls.target.clone(),
      minD: orbitControls.minDistance, maxD: orbitControls.maxDistance,
      enablePan: orbitControls.enablePan, autoRotate: orbitControls.autoRotate, autoRotateSpeed: orbitControls.autoRotateSpeed,
      heading: puppy.heading, state: puppy.state, timer: puppy.timer
    };
    if (typeof shared.camAnim !== 'undefined') shared.camAnim = null;
    labGroup.position.set(x, 0, z);
    labGroup.visible = true;
    // Isolate: hide every other scene child (campus, sky, clouds, lights, etc.).
    puppyLab.hidden = [];
    for (let i = 0; i < scene.children.length; i++) {
      const child = scene.children[i];
      if (child === puppyRoot || child === labGroup || child === camera) continue;
      if (child.visible) { puppyLab.hidden.push(child); child.visible = false; }
    }
    puppyLab.savedBg = scene.background; puppyLab.savedFog = scene.fog;
    scene.background = new THREE.Color(0xe4e0d4); scene.fog = null;
    if (typeof weaponRig !== 'undefined') { puppyLab.saved.weapon = weaponRig.visible; weaponRig.visible = false; }
    document.body.classList.add('puppy-lab-open');
    labEl.classList.remove('hidden');
    puppyLabSyncResponsive();
    puppy.state = 'lab';
    puppy.heading = -Math.PI / 2; // face +Z so the front view sees his face
    puppyRoot.position.y = 0;
    puppyRoot.rotation.y = puppy.heading;
    puppyPlay(puppyLab.clip || 'Idle', 0.18);
    orbitControls.minDistance = 0.72; orbitControls.maxDistance = 4.6; orbitControls.enablePan = false;
    orbitControls.autoRotate = !!puppyLab.spin; orbitControls.autoRotateSpeed = 1.05;
    puppyLabSyncClipButtons();
    const spinEl = document.getElementById('pl-spin-btn');
    if (spinEl) { spinEl.textContent = 'Turntable: ' + (puppyLab.spin ? 'On' : 'Off'); spinEl.classList.toggle('btn-active', !!puppyLab.spin); }
    puppySetLabView(puppyLab.view || 'hero', true);
    renderer.domElement.style.cursor = 'grab';
    return true;
  }

  function puppyCloseLab() {
    if (!puppyLabOpen) return false;
    puppyLabOpen = false;
    if (typeof puppyUpdateAmbientAudio === 'function') puppyUpdateAmbientAudio();
    const labEl = document.getElementById('puppy-lab'); if (labEl) labEl.classList.add('hidden');
    document.body.classList.remove('puppy-lab-open');
    if (puppyLab.hidden) { for (let i = 0; i < puppyLab.hidden.length; i++) puppyLab.hidden[i].visible = true; puppyLab.hidden = null; }
    if (labGroup) labGroup.visible = false;
    scene.background = puppyLab.savedBg; scene.fog = puppyLab.savedFog;
    const s = puppyLab.saved; puppyLab.saved = null;
    if (s) {
      if (typeof weaponRig !== 'undefined' && typeof s.weapon === 'boolean') weaponRig.visible = s.weapon;
      camera.position.copy(s.cam); orbitControls.target.copy(s.tgt);
      orbitControls.minDistance = s.minD; orbitControls.maxDistance = s.maxD; orbitControls.enablePan = s.enablePan;
      orbitControls.autoRotate = s.autoRotate; orbitControls.autoRotateSpeed = s.autoRotateSpeed;
      orbitControls.update();
      puppy.heading = s.heading;
    }
    puppy.state = 'idle'; puppy.timer = 1.6;
    puppyPlay('Idle', 0.25);
    renderer.domElement.style.cursor = '';
    return true;
  }

  function puppyInitLabDom() {
    if (puppyLabDomReady) return;
    puppyLabDomReady = true;
    puppyInitFieldTheme();
    puppyInitSoundscape();
    _hmrOn(window, 'resize', puppyLabSyncResponsive);
    try {
      const raw = localStorage.getItem('campusPuppyLab.v1');
      if (raw) {
        const s = JSON.parse(raw);
        if (s && typeof s.age === 'number' && isFinite(s.age)) puppyLab.age = s.age;
        if (s && typeof s.weight === 'number' && isFinite(s.weight)) puppyLab.weight = s.weight;
      }
    } catch (err) {}
    puppyBuildLabDom();
    puppyUpdateMeasureUI(false);
    const tryOpenLab = () => {
      if (puppyOpenLab()) return;
      if (typeof showToast === 'function') showToast('PUPPY LAB · model is still loading', 'warn');
    };
    const labBtn = document.getElementById('spec-lab-btn');
    if (labBtn) _hmrOn(labBtn, 'click', e => { e.preventDefault(); tryOpenLab(); });
    const photo = document.getElementById('spec-photo');
    if (photo) {
      _hmrOn(photo, 'click', e => { e.preventDefault(); tryOpenLab(); });
      _hmrOn(photo, 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tryOpenLab(); } });
    }
    const labEl = document.getElementById('puppy-lab');
    if (labEl) {
      const closeBtn = document.getElementById('pl-close'); if (closeBtn) _hmrOn(closeBtn, 'click', () => puppyCloseLab());
      labEl.querySelectorAll('.pl-mobile-tab').forEach(b => _hmrOn(b, 'click', () => {
        const profile = b.dataset.plTab === 'profile';
        labEl.classList.toggle('pl-mobile-profile', profile);
        labEl.classList.toggle('pl-mobile-details', !profile);
        labEl.querySelectorAll('.pl-mobile-tab').forEach(t => t.classList.toggle('btn-active', t.dataset.plTab === b.dataset.plTab));
      }));
      labEl.querySelectorAll('.pl-view-btn').forEach(b => _hmrOn(b, 'click', () => puppySetLabView(b.dataset.plView)));
      labEl.querySelectorAll('.pl-clip-btn').forEach(b => _hmrOn(b, 'click', () => puppySetLabClip(b.dataset.plClip)));
      const spinBtn = document.getElementById('pl-spin-btn'); if (spinBtn) _hmrOn(spinBtn, 'click', () => puppySetLabSpin(!puppyLab.spin));
      const updateBtn = document.getElementById('pl-update');
      const doUpdate = () => {
        const ai = document.getElementById('pl-age'), wi = document.getElementById('pl-weight');
        if (puppyApplyMeasurements(ai ? ai.value : '', wi ? wi.value : '')) {
          const ok = document.getElementById('pl-measure-status');
          if (ok && puppyLab.age != null && puppyLab.weight != null) puppyLabToast('Twin updated · growth estimate recalculated');
        }
      };
      if (updateBtn) _hmrOn(updateBtn, 'click', doUpdate);
      ['pl-age', 'pl-weight'].forEach(id => {
        const inp = document.getElementById(id);
        if (inp) _hmrOn(inp, 'keydown', e => { if (e.key === 'Enter') { e.preventDefault(); doUpdate(); } });
      });
    }
  }

  // Escape closes the lab before the dossier/scanner Escape handler sees it.
  _hmrOn(window, 'keydown', e => {
    if (puppyLabOpen && (e.code === 'Escape' || e.key === 'Escape')) {
      e.preventDefault(); e.stopImmediatePropagation();
      puppyCloseLab();
    }
  }, true);

  window.__vivariumPuppyLab = {
    open: puppyOpenLab, close: puppyCloseLab, isOpen: puppyLabIsOpen,
    setView: name => puppySetLabView(name), setClip: name => puppySetLabClip(name, true), setSpin: on => puppySetLabSpin(on, true),
    applyMeasurements: (age, weight) => puppyApplyMeasurements(age, weight),
    estimate: function (age, wt) {
      const f = puppyGrowthFraction(age);
      if (f == null) return null;
      return { fraction: +f.toFixed(3), min: +(PUPPY_ADULT_TYPICAL[0] * f).toFixed(2), max: +(PUPPY_ADULT_TYPICAL[1] * f).toFixed(2), adult: wt > 0 ? +(wt / f).toFixed(2) : null };
    },
    state: function () {
      return {
        open: puppyLabOpen, view: puppyLab.view, spin: puppyLab.spin, clip: puppyLab.clip, puppyClip: puppy.clip, puppyState: puppy.state,
        isolated: puppyLab.hidden ? puppyLab.hidden.length : 0, fog: scene.fog !== null,
        bg: scene.background && scene.background.isColor ? scene.background.getHexString() : (scene.background ? scene.background.type : null),
        photoReady: !!puppyPhotoSrc, age: puppyLab.age, weight: puppyLab.weight,
        bodyClass: document.body.classList.contains('puppy-lab-open'),
        camera: camera.position.toArray().map(v => +v.toFixed(2)), target: orbitControls.target.toArray().map(v => +v.toFixed(2))
      };
    }
  };

  // Debug / test handle.
  window.__vivariumPuppy = {
    root: puppyRoot, celebrate: puppyCelebrate, play: puppyPlay,
    get ready() { return puppyUsingGlb; },
    get fallback() { return puppyFallbackShown; },
    get visible() { return puppyRoot.visible; },
    get state() { return puppy.state; },
    get clip() { return puppy.clip; },
    get stats() { return { bones: puppyStats.bones, tris: puppyStats.tris, clips: Object.keys(puppyActions) }; },
    get pos() { return { x: +puppyRoot.position.x.toFixed(3), y: +puppyRoot.position.y.toFixed(3), z: +puppyRoot.position.z.toFixed(3) }; },
    proc: {
      state: () => puppyProc.state(),
      refs: () => puppyProc.refs(),
      bark: () => puppyProc.bark(),
      force: o => puppyProc.force(o)
    }
  };

  // Puppy assets are external files, so start loading as soon as the DOM is parsed.
  if (document.readyState === 'loading') {
    _hmrOn(document, 'DOMContentLoaded', () => { puppyInitLabDom(); setTimeout(startPuppyGlbLoad, 60); }, { once: true });
  } else {
    puppyInitLabDom();
    setTimeout(startPuppyGlbLoad, 60);
  }

  // -----------------------------------------------------------------------
  // Atmosphere: drifting spores, fireflies, monsoon rain, falling leaves,
  // low mist, throughfall light shafts, moon & stars
  // -----------------------------------------------------------------------
  // ---- Luminous spores / pollen motes (Points, additive) ------------------
  const SPORE_N = 430;
  const sporeGeo = new THREE.BufferGeometry();
  {
    const pa = new Float32Array(SPORE_N * 3), sa = new Float32Array(SPORE_N * 3);
    for (let i = 0; i < SPORE_N; i++) {
      const z = rr(32.4, 53.6), maxX = Math.min(26, shoreX(z) + 4.4);
      pa[i * 3] = rr(1.0, maxX); pa[i * 3 + 1] = rr(0.35, 7.8); pa[i * 3 + 2] = z;
      sa[i * 3] = rr(0, 100); sa[i * 3 + 1] = rr(0, 100); sa[i * 3 + 2] = rr(0.45, 1.5);
    }
    sporeGeo.setAttribute('position', new THREE.BufferAttribute(pa, 3));
    sporeGeo.setAttribute('aSeed', new THREE.BufferAttribute(sa, 3));
  }
  const sporeUniforms = { uTime: { value: 0 }, uAmt: { value: 0.6 }, uColor: { value: new THREE.Color(0xffe7ae) } };
  const spores = new THREE.Points(sporeGeo, new THREE.ShaderMaterial({
    uniforms: sporeUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: [
      'attribute vec3 aSeed; uniform float uTime; varying float vA;',
      'void main(){',
      '  float t = uTime * (0.18 + aSeed.z * 0.12) + aSeed.x;',
      '  vec3 pos = position + vec3(sin(t * 1.3) * 0.85 + sin(t * 0.37 + aSeed.y) * 0.7, sin(t * 0.9 + aSeed.y) * 0.55, cos(t * 1.1) * 0.85 + cos(t * 0.31 + aSeed.x) * 0.6);',
      '  pos.y += sin(uTime * 0.25 + aSeed.x * 0.3) * 0.35;',
      '  vec4 mv = modelViewMatrix * vec4(pos, 1.0);',
      '  float tw = 0.55 + 0.45 * sin(uTime * (0.9 + aSeed.z) + aSeed.y);',
      '  float beam = exp(-0.22 * abs(pos.x - 8.0 - 3.2 * sin(pos.z * 0.21 + 0.5)));',
      '  vA = (0.28 + 0.72 * beam) * (0.35 + 0.65 * tw) * aSeed.z;',
      '  gl_PointSize = clamp((46.0 + 52.0 * aSeed.z) / max(2.0, -mv.z), 1.2, 12.0);',
      '  gl_Position = projectionMatrix * mv;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform float uAmt; uniform vec3 uColor; varying float vA;',
      'void main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; float d = 1.0 - smoothstep(0.0, 1.0, dot(p, p)); gl_FragColor = vec4(uColor, d * d * vA * uAmt); }'
    ].join('\n')
  }));
  spores.frustumCulled = false; spores.renderOrder = 7; vivGroup.add(spores);

  // ---- Fireflies (dusk / night) ------------------------------------------
  const FIRE_N = 96;
  const fireGeo = new THREE.BufferGeometry();
  {
    const pa = new Float32Array(FIRE_N * 3), sa = new Float32Array(FIRE_N * 3);
    for (let i = 0; i < FIRE_N; i++) {
      const z = rr(32.6, 53.2);
      pa[i * 3] = rr(0.8, Math.min(25, shoreX(z) + 3.6)); pa[i * 3 + 1] = rr(0.3, 2.7); pa[i * 3 + 2] = z;
      sa[i * 3] = rr(0, 100); sa[i * 3 + 1] = rr(0.3, 1.15); sa[i * 3 + 2] = rr(0.22, 0.62);
    }
    fireGeo.setAttribute('position', new THREE.BufferAttribute(pa, 3));
    fireGeo.setAttribute('aSeed', new THREE.BufferAttribute(sa, 3));
  }
  const fireUniforms = { uTime: { value: 0 }, uFire: { value: 0 } };
  const fireflies = new THREE.Points(fireGeo, new THREE.ShaderMaterial({
    uniforms: fireUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: [
      'attribute vec3 aSeed; uniform float uTime, uFire; varying float vA;',
      'void main(){',
      '  float t = uTime * aSeed.z + aSeed.x;',
      '  vec3 pos = position + vec3(sin(t) * aSeed.y, sin(t * 0.83 + aSeed.x) * 0.35, cos(t * 0.9 + aSeed.x * 1.3) * aSeed.y);',
      '  vec4 mv = modelViewMatrix * vec4(pos, 1.0);',
      '  float pulse = pow(max(0.0, sin(uTime * (1.5 + aSeed.z * 1.6) + aSeed.x * 6.0)), 3.0);',
      '  vA = (0.22 + 1.15 * pulse) * uFire;',
      '  gl_PointSize = clamp(330.0 / max(2.0, -mv.z) * (0.6 + 0.7 * aSeed.y), 2.0, 38.0);',
      '  gl_Position = projectionMatrix * mv;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'varying float vA;',
      'void main(){',
      '  vec2 p = gl_PointCoord * 2.0 - 1.0; float d = length(p);',
      '  float core = 1.0 - smoothstep(0.0, 0.34, d);',
      '  float halo = 1.0 - smoothstep(0.0, 1.0, d);',
      '  vec3 col = vec3(0.92, 1.0, 0.58) * core + vec3(0.42, 0.86, 0.24) * halo * 0.55;',
      '  gl_FragColor = vec4(col * vA, (core + halo * 0.5) * vA);',
      '}'
    ].join('\n')
  }));
  fireflies.frustumCulled = false; fireflies.renderOrder = 8; vivGroup.add(fireflies);

  // ---- Monsoon rain streaks (campus-wide + camera-local GPU-wrapped quads) --
  // A dense local rain volume follows the viewer, while a wider layer covers the
  // whole campus (X -88..92, Z -62..72) so every location sits under the shower.
  const RAIN_LOCAL = 3200;
  const RAIN_WORLD = 6200;
  const RAIN_N = RAIN_LOCAL + RAIN_WORLD;
  const rainGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(RAIN_N * 4 * 3), base = new Float32Array(RAIN_N * 4 * 3), rndA = new Float32Array(RAIN_N * 4 * 3);
    const corner = new Float32Array(RAIN_N * 4 * 2), local = new Float32Array(RAIN_N * 4 * 1), idx = [];
    const corners = [[-1, 0], [1, 0], [-1, 1], [1, 1]];
    for (let i = 0; i < RAIN_N; i++) {
      const isLocal = i < RAIN_LOCAL;
      const bx = isLocal ? rr(-30, 30) : rr(-88, 92);
      const bz = isLocal ? rr(-30, 30) : rr(-62, 72);
      const by = rnd(), sp = rr(0.75, 1.35), ln = rr(0.55, 1.35), al = isLocal ? rr(0.45, 1.0) : rr(0.28, 0.78);
      for (let k = 0; k < 4; k++) {
        const v = i * 4 + k;
        corner[v * 2] = corners[k][0]; corner[v * 2 + 1] = corners[k][1];
        base[v * 3] = bx; base[v * 3 + 1] = by; base[v * 3 + 2] = bz;
        rndA[v * 3] = sp; rndA[v * 3 + 1] = ln; rndA[v * 3 + 2] = al;
        local[v] = isLocal ? 1.0 : 0.0;
      }
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    rainGeo.setAttribute('aBase', new THREE.BufferAttribute(base, 3));
    rainGeo.setAttribute('aRand', new THREE.BufferAttribute(rndA, 3));
    rainGeo.setAttribute('corner', new THREE.BufferAttribute(corner, 2));
    rainGeo.setAttribute('aLocal', new THREE.BufferAttribute(local, 1));
    rainGeo.setIndex(idx);
  }
  const rainUniforms = { uTime: { value: 0 }, uRain: { value: 0 }, uWind: { value: new THREE.Vector2(0.32, 0.1) }, uCenter: { value: new THREE.Vector3() } };
  const rainMesh = new THREE.Mesh(rainGeo, new THREE.ShaderMaterial({
    uniforms: rainUniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    vertexShader: [
      'attribute vec3 aBase; attribute vec3 aRand; attribute vec2 corner; attribute float aLocal;',
      'uniform float uTime, uRain; uniform vec2 uWind; uniform vec3 uCenter; varying vec2 vC; varying float vA;',
      'void main(){',
      '  float H = 24.0;',
      '  float fall = mod(aBase.y * H + uTime * aRand.x * 13.5, H);',
      '  float y = H - fall;',
      '  float x, z;',
      '  if (aLocal > 0.5) {',
      '    x = uCenter.x + mod(aBase.x + uWind.x * fall - uCenter.x + 30.0, 60.0) - 30.0;',
      '    z = uCenter.z + mod(aBase.z + uWind.y * fall - uCenter.z + 30.0, 60.0) - 30.0;',
      '  } else {',
      '    x = aBase.x + uWind.x * (H - y);',
      '    z = aBase.z + uWind.y * (H - y);',
      '  }',
      '  vec4 mv = modelViewMatrix * vec4(x, y, z, 1.0);',
      '  mv.x += corner.x * 0.016;',
      '  mv.y += (corner.y - 0.5) * aRand.y * 1.15;',
      '  vC = corner;',
      '  float localFade = 1.0 - smoothstep(21.0, 29.5, length(vec2(x - uCenter.x, z - uCenter.z)));',
      '  float env = smoothstep(0.0, 1.2, y) * (1.0 - smoothstep(H - 2.2, H, y));',
      '  vA = aRand.z * env * mix(1.0, localFade, aLocal) * uRain;',
      '  gl_Position = projectionMatrix * mv;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'varying vec2 vC; varying float vA;',
      'void main(){',
      '  float ax = 1.0 - vC.x * vC.x;',
      '  float ay = smoothstep(0.0, 0.25, vC.y) * (1.0 - smoothstep(0.65, 1.0, vC.y));',
      '  gl_FragColor = vec4(0.80, 0.88, 0.96, ax * ay * vA * 0.42);',
      '}'
    ].join('\n')
  }));
  rainMesh.frustumCulled = false; rainMesh.renderOrder = 9; rainMesh.visible = false; vivGroup.add(rainMesh);
  window.__vivariumRain = { mesh: rainMesh, uniforms: rainUniforms, count: RAIN_N, localCount: RAIN_LOCAL, worldCount: RAIN_WORLD, bounds: { minX: -88, maxX: 92, minZ: -62, maxZ: 72, height: 24 } };

  // ---- Drifting low mist cards --------------------------------------------
  const mistSprites = [];
  const mistMatCache = [];
  for (let i = 0; i < 12; i++) {
    const mat = new THREE.SpriteMaterial({ map: mistTex, transparent: true, depthWrite: false, opacity: 0.0, color: 0xe8f1f4, fog: false });
    mistMatCache.push(mat);
    const sp = new THREE.Sprite(mat);
    const z = rr(34.5, 51.5), x = shoreX(z) + rr(-1.0, 4.2), y = rr(0.55, 1.7), sx = rr(5.5, 9.5), sy = rr(1.7, 3.0);
    sp.position.set(x, y, z); sp.scale.set(sx, sy, 1); sp.renderOrder = 6; vivGroup.add(sp);
    mistSprites.push({ sp, mat, x0: x, z, y, speed: rr(0.12, 0.38), seed: rr(0, 9), base: rr(0.07, 0.14) });
  }

  // ---- Throughfall light shafts (slanted additive beams) ------------------
  const SHAFT_DEFS = [
    [7.2, 41.4, 3.1, 9.2], [9.0, 44.6, 2.4, 8.8], [5.0, 38.8, 2.1, 9.4], [10.6, 46.2, 2.7, 8.6],
    [3.8, 43.6, 2.0, 9.0], [8.2, 48.6, 2.5, 8.4], [11.0, 39.8, 2.2, 9.0], [6.2, 45.6, 1.8, 8.2]
  ];
  const shaftUniforms = { uTime: { value: 0 }, uIntensity: { value: 0.0 }, uColor: { value: new THREE.Color(0xffe3ad) } };
  const shaftMat = new THREE.ShaderMaterial({
    uniforms: shaftUniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: [
      'uniform float uTime, uIntensity; uniform vec3 uColor; varying vec2 vUv;',
      'void main(){',
      '  float x = abs(vUv.x - 0.5) * 2.0;',
      '  float edge = pow(max(0.0, 1.0 - x), 3.0);',
      '  float vfade = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.68, 1.0, vUv.y));',
      '  float streak = 0.7 + 0.3 * sin(vUv.x * 23.0 + vUv.y * 6.0 - uTime * 0.8) * sin(vUv.x * 9.0 - vUv.y * 13.0 + uTime * 0.55);',
      '  float a = edge * vfade * (0.55 + 0.45 * uIntensity) * min(1.6, uIntensity * 1.5) * streak;',
      '  gl_FragColor = vec4(uColor, a);',
      '}'
    ].join('\n')
  });
  const shafts = SHAFT_DEFS.map(([x, z, w, h], i) => {
    const grp = new THREE.Group(); grp.position.set(x, 0.06, z); vivGroup.add(grp);
    const tilt = new THREE.Group(); grp.add(tilt);
    const g1 = new THREE.PlaneGeometry(w, h); g1.translate(0, h / 2, 0);
    const g2 = g1.clone(); g2.rotateY(Math.PI / 2);
    const m1 = new THREE.Mesh(g1, shaftMat), m2 = new THREE.Mesh(g2, shaftMat);
    m1.renderOrder = 6; m2.renderOrder = 6; tilt.add(m1, m2);
    return { grp, tilt, phase: i * 0.7, az: 0, tiltA: 0 };
  });

  // ---- Falling / drifting leaves (abscission) ------------------------------
  function makeFallingLeafGeo(colA, colB) {
    const p = newPlot();
    addBlade(p, { x: 0, y: 0, z: 0, len: 1, wid: 0.56, yaw: 0, rise: 0.12, fall: 0.55, seg: 6, curve: 1.6, fold: 0.26, basePow: 0.62, colA, colB, sway: 0.2 });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(p.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(p.col, 3));
    g.setIndex(p.idx); g.computeVertexNormals();
    return g;
  }
  const fallingGeo = [
    makeFallingLeafGeo(C(0x4f9a3e), C(0x9fc04a)),
    makeFallingLeafGeo(C(0xb98a2a), C(0xe0c25a)),
    makeFallingLeafGeo(C(0x8a4a22), C(0xc27a3a))
  ];
  const fallingMat = new THREE.MeshStandardMaterial({ map: broadTex, vertexColors: true, side: THREE.DoubleSide, roughness: 0.62, metalness: 0.0 });
  const fallingLeaves = [];
  for (let i = 0; i < 15; i++) {
    const mesh = new THREE.Mesh(fallingGeo[i % 3], fallingMat);
    mesh.castShadow = false; vivGroup.add(mesh);
    fallingLeaves.push({ mesh, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, state: 'wait', t: rr(0, 9), rot: [rr(0, 6), rr(0, 6), rr(0, 6)], spin: [rr(-2, 2), rr(-2.5, 2.5), rr(-2, 2)], size: rr(0.24, 0.4), seed: rr(0, 9), restT: 0 });
  }
  function resetFallingLeaf(l) {
    const z = rr(33.5, 52.2), x = rr(1.5, shoreX(z) + 2.6);
    l.x = x; l.z = z; l.y = rr(6.4, 9.6); l.vy = rr(0.4, 0.7); l.state = 'fall'; l.t = 0; l.restT = 0;
    l.seed = rr(0, 9); l.mesh.scale.setScalar(l.size);
  }
  function updateFallingLeaves(dt, time, windK) {
    for (const l of fallingLeaves) {
      if (l.state === 'wait') {
        l.t -= dt;
        l.mesh.visible = false;
        if (l.t <= 0) { resetFallingLeaf(l); l.mesh.visible = true; }
        continue;
      }
      if (l.state === 'fall') {
        l.t += dt;
        const sway = Math.sin(l.t * 2.4 + l.seed);
        l.x += (Math.sin(l.t * 1.3 + l.seed) * 0.65 + 0.25 * windK) * dt;
        l.z += Math.cos(l.t * 1.05 + l.seed) * 0.5 * dt;
        l.y -= l.vy * (1 - 0.25 * Math.abs(sway)) * dt;
        l.rot[0] += l.spin[0] * dt; l.rot[1] += l.spin[1] * dt; l.rot[2] += l.spin[2] * dt;
        const _sx = shoreX(l.z);
        const overWater = l.x > _sx + 0.2;
        const ground = overWater ? 0.085 : 0.07;
        if (l.y <= ground) {
          l.y = ground + (l.x > _sx ? 0.005 : 0.012);
          l.state = 'rest'; l.restT = rr(4.5, 8.5);
          if (l.x > _sx) { l.rot[0] = 0; l.rot[1] += 0.6; l.rot[2] = 0.06; }
          else { l.rot[0] = rr(-0.15, 0.15); l.rot[1] += 0.4; l.rot[2] = rr(-0.15, 0.15); }
        }
      } else {
        l.restT -= dt;
        if (l.x > shoreX(l.z)) { l.z += 0.045 * dt; l.x += 0.02 * dt; l.rot[1] += 0.04 * dt; }
        if (l.restT <= 0) { l.state = 'wait'; l.t = rr(0.5, 4); l.mesh.visible = false; }
      }
      l.mesh.position.set(l.x, l.y, l.z);
      l.mesh.rotation.set(l.rot[0], l.rot[1], l.rot[2]);
    }
  }

  // -----------------------------------------------------------------------
  // Compressed climate cycle (one exhibit minute ≈ 0.11 s → ~165 s / day)
  // and weather state. Follows vivarium cycles.ts: day/gold/azimuth/rain.
  // -----------------------------------------------------------------------
  const hhmm = h => { const m = Math.floor((h % 24) * 60 + 0.5); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const _qs = new URLSearchParams(location.search);
  const _qt = parseFloat(_qs.get('vivt'));
  const _q0 = isFinite(_qt) ? ((_qt % 24) + 24) % 24 : 6.05;
  const cycle = { on: false, time: _q0, startTime: _q0, daySeconds: 165, shower: 0, prevTime: _q0 };
  const weather = { rainManual: false, rain: 0, amb: 1, gold: 0.28, night: 0, showerBoost: 0 };
  const _restoredPreset = readHmrKey('campus.hmr.lighting.preset');
  let activePreset = (typeof _restoredPreset === 'string' && _restoredPreset) || 'morning';
  const rainHorCol = new THREE.Color(0xa9b4c2).convertSRGBToLinear(), _cA = new THREE.Color();
  let previousConditions = '', probeTime = -Infinity, probeHour = -24, probeRain = -1, probeClouds = -1;
  let lastCycleLabel = '', lastTodClock = '', lastTodUi = 0;

  // ---- Cycle & weather UI hooks --------------------------------------------
  const btnCycle = document.getElementById('btn-vivarium-cycle');
  const btnRain = document.getElementById('btn-vivarium-rain');
  const todSlider = document.getElementById('tod');
  const todClock = document.getElementById('tod-clock');
  function clearPresetButtons() {
    document.querySelectorAll('.light-btn').forEach(b => b.classList.remove('btn-active'));
  }
  function syncTodUi(force) {
    const h = tod.hour;
    if (todSlider && (force || document.activeElement !== todSlider)) todSlider.value = h.toFixed(2);
    const label = hhmm(h);
    if (todClock && label !== lastTodClock) { todClock.textContent = label; lastTodClock = label; }
  }
  function stopCycleUi() {
    cycle.on = false; cycle.shower = 0;
    setCycleMode(false);
    btnCycle.classList.remove('btn-active');
    btnCycle.textContent = 'Vivarium Cycle: Off';
  }
  function setCycle(on, skipApply) {
    if (on === cycle.on) return;
    cycle.on = on;
    if (on) {
      cycle.time = cycle.startTime; cycle.prevTime = cycle.time; cycle.shower = 0;
      setCycleMode(true);
      snapHour(cycle.time);
      tod.targetOvercast = 0;
      btnCycle.classList.add('btn-active');
      clearPresetButtons();
      lastCycleLabel = '';
      syncTodUi(true);
    } else {
      btnCycle.classList.remove('btn-active');
      btnCycle.textContent = 'Vivarium Cycle: Off';
      setCycleMode(false);
      if (!skipApply) {
        applyLighting(activePreset || 'morning');
        document.querySelectorAll('.light-btn').forEach(b => b.classList.toggle('btn-active', b.dataset.light === (activePreset || 'morning')));
      }
    }
  }
  _hmrOn(btnCycle, 'click', () => setCycle(!cycle.on));
  _hmrOn(btnRain, 'click', () => {
    weather.rainManual = !weather.rainManual;
    btnRain.textContent = 'Monsoon Rain: ' + (weather.rainManual ? 'On' : 'Off');
    btnRain.classList.toggle('btn-active', weather.rainManual);
  });
  if (todSlider) _hmrOn(todSlider, 'input', () => {
    snapHour(parseFloat(todSlider.value) || 0);
    activePreset = '';
    try { writeHmrKey('campus.hmr.lighting.preset', ''); } catch (err) {}
    tod.targetOvercast = 0;
    if (cycle.on) stopCycleUi();
    clearPresetButtons();
    lastTodClock = '';
    syncTodUi(true);
  });
  document.querySelectorAll('.light-btn').forEach(btn => _hmrOn(btn, 'click', () => {
    activePreset = btn.dataset.light;
    try { writeHmrKey('campus.hmr.lighting.preset', activePreset); } catch (err) {}
    if (cycle.on) setCycle(false, true);
    setTodPreset(activePreset);
    syncTodUi(true);
  }));
  installHmrSaver(() => { try { writeHmrKey('campus.hmr.lighting.preset', activePreset); } catch (err) {} }, 'preset');
  // Console / legacy hooks: lighting mood == time-of-day preset.
  window.__skyMood = key => { if (key) setTodPreset(key); };
  if (window.__allWeather) window.__allWeather.setHour = h => { snapHour(h); syncTodUi(true); };

  // ---- Per-frame vivarium update -------------------------------------------
  let lastNow = 0, uiAccum = 0;
  const _lightFocus = new THREE.Vector3();
  let _shadowSd = 130; // last applied shadow-frustum half-extent
  function update(dt, now) {
    const time = now * 0.001;
    dt = Math.min(dt, 0.06);

    // 1. Clock & shower schedule (cek time-of-day model drives light + sky)
    if (cycle.on) cycle.prevTime = cycle.time;
    const td = updateTimeOfDay(dt, weather.rain);
    if (cycle.on) {
      cycle.time = td.hour;
      if (cycle.prevTime < 15.2 && cycle.time >= 15.2 && cycle.shower <= 0) cycle.shower = 9.0;
      if (cycle.shower > 0) cycle.shower = Math.max(0, cycle.shower - dt);
    }
    const showering = cycle.on && cycle.shower > 0;
    const conditions = weather.rainManual || showering ? 'rain'
      : (!cycle.on && activePreset === 'overcast' ? 'cloudy' : 'fair');
    if (conditions !== previousConditions) {
      climate.set(conditions); previousConditions = conditions;
    }
    if (Math.abs(td.hour - climate.state.hour) > .00001) climate.setHour(td.hour);
    const state = climate.update(dt, camera.position);
    const rain = weather.rain = state.rain;
    tod.rain = rain;
    computeTod();
    weather.gold = td.gold; weather.night = td.night;
    weather.amb = clamp01(td.dayFade * (1 - td.overcast * 0.18));

    // Cek lighting: extinction-weighted sun/moon colour + golden-hour hemisphere.
    const direction = td.sunDir;
    const u = skyUniforms;
    u.sunDir.value.copy(direction);
    u.sunColor.value.copy(td.sunLightColor).multiplyScalar(td.sunIntensity / 3.1);
    u.sunIntensity.value = td.sunIntensity;
    u.topColor.value.copy(td.zenith);
    u.horizonColor.value.copy(td.horizon);
    sunLight.color.copy(td.sunLightColor);
    sunLight.intensity = td.sunIntensity;
    hemiLight.color.copy(td.hemiSky);
    hemiLight.groundColor.copy(td.hemiGround);
    hemiLight.intensity = td.hemiIntensity;
    if (isFPS) _lightFocus.set(player.pos.x, player.pos.y, player.pos.z);
    else _lightFocus.copy(orbitControls.target);
    sunLight.target.position.copy(_lightFocus);
    sunLight.target.updateMatrixWorld();
    sunLight.position.set(
      _lightFocus.x + td.sunSky.x * 180,
      _lightFocus.y + Math.max(18, td.sunSky.y * 220),
      _lightFocus.z + td.sunSky.z * 180
    );
    // Dynamically scale/center the orthographic shadow box with camera
    // altitude/zoom so buildings stay inside it in the aerial Campus Map view.
    const camAlt = Math.max(0, camera.position.y - _lightFocus.y);
    const orbitD = camera.position.distanceTo(_lightFocus);
    const sd = clampN(80 + camAlt * 1.5 + Math.max(0, orbitD - 60) * 0.45, 80, 300);
    if (Math.abs(sd - _shadowSd) > 3) {
      _shadowSd = sd;
      const sc = sunLight.shadow.camera;
      sc.left = -sd; sc.right = sd; sc.top = sd; sc.bottom = -sd;
      sc.near = 10; sc.far = 200 + sd * 1.7;
      sc.updateProjectionMatrix();
    }
    renderer.toneMappingExposure = 0.95;
    porticoFill.intensity = 2.2 * td.night + .8 * td.gold;
    streetLampLights.forEach(l => l.intensity = porticoFill.intensity * 1.2);
    if (scene.fog) {
      scene.fog.color.copy(td.fogColor);
      scene.fog.density = td.fogDensity;
    }
    // Sky dome + cloud deck state (cek spherical cloud + env sky model).
    const sc = skyClouds;
    if (sc) {
      sc.sunDir.value.copy(td.sunDir);
      sc.uSunSky.value.copy(td.sunSky);
      sc.uSkySunColor.value.copy(td.skySun);
      sc.uGold.value = td.gold; sc.uNight.value = td.night; sc.uOvercast.value = td.overcast;
      sc.uCloudCover.value = td.cloudCover; sc.uCloudDensity.value = td.cloudDensity;
      sc.uWindSpeed.value = td.windSpeed;
      // Shared cek palette uniforms: geometry shaders sample the same baked sky LUT.
      cekUniforms.uSky.value = sc.uSky.value;
      cekUniforms.uCekSunDir.value.copy(td.sunDir);
      cekUniforms.uCekSunCol.value.copy(td.sunCol);
      cekUniforms.uCekNight.value = td.night;
      cekUniforms.uCekOvercast.value = td.overcast;
    }
    // Vivarium pool water shares the linear cek lighting/fog/finish pipeline.
    waterUniforms.uTop.value.copy(td.zenith);
    waterUniforms.uHorizon.value.copy(td.horizon);
    waterUniforms.uSunDir.value.copy(direction); waterUniforms.uSunColor.value.copy(u.sunColor.value);
    // Rebuild the PMREM probe at most every ~1.4 game-hours of drift (was 0.03h:
    // ~2 rebuilds/s constant during cycles for a blurred irradiance — imperceptible).
    if (!puppyLabOpen && now - probeTime > 450 && (Math.abs(td.hour-probeHour) > .1 || Math.abs(rain-probeRain) > .08 || Math.abs(td.overcast-probeClouds) > .04)) {
      rebuildEnvMap(td.hemiGround);
      _cA.copy(td.zenith).convertLinearToSRGB();
      const topHex = _cA.getHexString();
      _cA.copy(td.horizon).convertLinearToSRGB();
      container.style.background = 'linear-gradient(#'+topHex+',#'+_cA.getHexString()+')';
      probeHour = td.hour; probeTime = now; probeRain = rain; probeClouds = td.overcast;
    }
    const amb = weather.amb, gold = td.gold, night = td.night;
    matGlass.emissiveIntensity = 0.03 + night * 1.32 + gold * 0.26;
    waterUniforms.uTime.value = time; waterUniforms.uRain.value = rain;
    waterUniforms.uDay.value = clamp01(amb); waterUniforms.uAmbient.value = clamp01(amb) * (1 - 0.1 * rain);

    // 5. Atmosphere systems
    const windK = 0.55 + 0.5 * rain + 0.2 * Math.sin(time * 0.23) + 0.1 * Math.sin(time * 0.71);
    broadFoliage.uniforms.uTime.value = time; broadFoliage.uniforms.uWind.value = windK;
    strapFoliage.uniforms.uTime.value = time; strapFoliage.uniforms.uWind.value = windK * 1.15;
    canopyFoliage.uniforms.uTime.value = time; canopyFoliage.uniforms.uWind.value = windK * 1.1;
    grassUniforms.uTime.value = time; grassUniforms.uWind.value = clamp01(windK * 0.95);
    grassUniforms.uRain.value = rain;
    grassUniforms.uNight.value = night;
    grassUniforms.uFrame.value = Math.floor(time * 24) % 4096;
    grassUniforms.uSunDir.value.copy(direction);
    grassUniforms.uSunCol.value.copy(sunLight.color).multiplyScalar(sunLight.intensity);
    grassUniforms.uHemiSky.value.copy(hemiLight.color).multiplyScalar(hemiLight.intensity);
    grassUniforms.uHemiGnd.value.copy(hemiLight.groundColor).multiplyScalar(hemiLight.intensity);
    if (scene.fog) {
      grassUniforms.uFogColor.value.copy(scene.fog.color);
      grassUniforms.uFogDensity.value = scene.fog.density || 0.0;
    }
    grassUniforms.uExposure.value = renderer.toneMappingExposure;
    // Open-world water shader state (waves / fresnel / depth / foam)
    worldWaterUniforms.uTime.value = time;
    worldWaterUniforms.uRain.value = rain;
    worldWaterUniforms.uSunDir.value.copy(direction);
    worldWaterUniforms.uSunCol.value.copy(sunLight.color).multiplyScalar(sunLight.intensity);
    worldWaterUniforms.uSkyTop.value.copy(td.zenith);
    worldWaterUniforms.uSkyHorizon.value.copy(td.horizon);
    if (scene.fog) {
      worldWaterUniforms.uFogColor.value.copy(scene.fog.color);
      worldWaterUniforms.uFogDensity.value = scene.fog.density || 0.0;
    }
    worldWaterUniforms.uExposure.value = renderer.toneMappingExposure;
    if (isFPS) {
      grassUniforms.uFocus.value.set(camera.position.x, 0, camera.position.z);
      grassUniforms.uPlayer.value.set(player.pos.x, player.pos.z, 1.55);
    } else {
      grassUniforms.uFocus.value.set(orbitControls.target.x, 0, orbitControls.target.z);
      grassUniforms.uPlayer.value.set(0, 0, 0.001);
    }
    if (puppyRoot) grassUniforms.uPuppy.value.set(puppyRoot.position.x, puppyRoot.position.z, 0.95);
    // Feed the cek custom-shader pipeline (terrain + buildings sample this).
    const cekSunShadow = sunLight.shadow;
    if (cekSunShadow && cekSunShadow.map) {
      if (cekShadowUniforms.uShadowMap.value !== cekSunShadow.map.texture) cekShadowUniforms.uShadowMap.value = cekSunShadow.map.texture;
      cekShadowUniforms.uShadowMatrix.value.copy(cekSunShadow.matrix);
      cekShadowUniforms.uShadowSize.value.set(cekSunShadow.mapSize.x, cekSunShadow.mapSize.y);
      cekShadowUniforms.uShadowBias.value = cekSunShadow.bias;
      cekShadowUniforms.uShadowOn.value = 1;
    } else {
      cekShadowUniforms.uShadowOn.value = 0;
    }
    // Contact-AO pads fade out with camera distance (invisible from the aerial view).
    if (campusContactAoMat) campusContactAoMat.opacity = 0.45 * (1 - clampN((orbitD - 220) / 260, 0, 1));
    const grassSunShadow = sunLight.shadow;
    if (grassSunShadow && grassSunShadow.map) {
      if (grassUniforms.uShadowMap.value !== grassSunShadow.map.texture) grassUniforms.uShadowMap.value = grassSunShadow.map.texture;
      grassUniforms.uShadowMatrix.value.copy(grassSunShadow.matrix);
      grassUniforms.uShadowSize.value.set(grassSunShadow.mapSize.x, grassSunShadow.mapSize.y);
      grassUniforms.uShadowBias.value = grassSunShadow.bias;
      grassUniforms.uShadowOn.value = 1;
    } else {
      grassUniforms.uShadowOn.value = 0;
    }
    if (updateProceduralGrass) updateProceduralGrass();
    if (now - lastTodUi > 120) { lastTodUi = now; syncTodUi(false); }

    sporeUniforms.uTime.value = time;
    sporeUniforms.uAmt.value = (0.28 + 0.5 * clamp01(amb)) * (1 - 0.35 * rain) * (1 - 0.45 * night);
    spores.visible = sporeUniforms.uAmt.value > 0.02;

    fireUniforms.uTime.value = time;
    fireUniforms.uFire.value = clamp01(night * (0.55 + 0.45 * (1 - rain * 0.55)));
    fireflies.visible = fireUniforms.uFire.value > 0.015;

    const rainListenerPos = (typeof isFPS !== 'undefined' && isFPS && typeof player !== 'undefined' && player.pos) ? player.pos : camera.position;
    rainUniforms.uTime.value = time; rainUniforms.uRain.value = rain;
    rainUniforms.uCenter.value.set(rainListenerPos.x, 0, rainListenerPos.z);
    rainUniforms.uWind.value.set(0.18 * windK, 0.06 * windK);
    rainMesh.visible = rain > 0.01;

    // mist cards thicken with rain & at dawn/dusk
    const mistAmt = 0.35 + 0.55 * rain + 0.45 * gold * clamp01(amb * 1.4) + 0.18 * night;
    const isDayMix = clamp01(1 - night), mistLerp = _cA.setRGB(0.95, 0.97, 1.0);
    for (const ms of mistSprites) {
      ms.mat.opacity = ms.base * mistAmt;
      ms.sp.position.x = ms.x0 + Math.sin(time * ms.speed + ms.seed) * 1.8;
      ms.sp.position.y = ms.y + Math.sin(time * 0.2 + ms.seed) * 0.12;
      ms.mat.rotation = Math.sin(time * 0.05 + ms.seed) * 0.15;
      ms.mat.color.copy(skyUniforms.horizonColor.value).lerp(rainHorCol, 0.35 + 0.3 * rain).lerp(mistLerp, 0.25 * isDayMix);
    }

    // throughfall shafts lean along the sun and shimmer
    const sunDir = skyUniforms.sunDir.value;
    const hlen = Math.hypot(sunDir.x, sunDir.z) || 0.001;
    const azTarget = Math.atan2(-sunDir.z, sunDir.x);
    const tiltTarget = clampN(Math.atan2(hlen, Math.max(0.16, sunDir.y)) * 0.72, 0.06, 0.72);
    for (const s of shafts) {
      s.az = lerpAngle(s.az, azTarget, Math.min(1, dt * 0.6));
      s.tiltA = lerp(s.tiltA, tiltTarget, Math.min(1, dt * 0.6));
      s.grp.rotation.y = s.az; s.tilt.rotation.z = -s.tiltA;
    }
    const lightLevel = clamp01(amb);
    const shaftI = clamp01(lightLevel * 1.1) * (0.15 + 0.36 * gold) * (1 - 0.88 * rain) * (1 - night) * (0.86 + 0.14 * Math.sin(time * 0.6));
    shaftUniforms.uTime.value = time;
    shaftUniforms.uIntensity.value = shaftI;
    shaftUniforms.uColor.value.copy(skyUniforms.sunColor.value).lerp(_cA.setRGB(1.0, 0.86, 0.6), 0.45);
    for (const s of shafts) s.tilt.visible = shaftI > 0.01;

    // 6. Inhabitants
    updateMorphos(dt, time, night, rain);
    updateFrogs(dt, time, night, rain);
    updateAnts(dt, time, night, rain);
    updateWoodlice(dt, time, night, rain);
    puppySyncEngineClimate(time, rain);
    updatePuppy(dt, time);
    updateFallingLeaves(dt, time, windK);

    // 7. UI clock (throttled)
    if (cycle.on) {
      uiAccum += dt;
      if (uiAccum > 0.12) {
        uiAccum = 0;
        const label = 'Vivarium Cycle · ' + hhmm(cycle.time) + (cycle.shower > 0 ? ' · Shower' : (rain > 0.35 ? ' · Rain' : ''));
        if (label !== lastCycleLabel) { lastCycleLabel = label; btnCycle.textContent = label; }
      }
    }

    // 8. Specimen research lock, camera follow & bio-scanner overlay
    updateSpecimenFocus(dt, time);
  }
  function lerpAngle(a, b, t) {
    const d = Math.atan2(Math.sin(b - a), Math.cos(b - a));
    return a + d * t;
  }

  // (The IIFE returns update at the end of vsec5.js.)
  // -----------------------------------------------------------------------
  // 16. SPECIMEN RESEARCH LOCK, CAMERA FOLLOW & FPS BIO-SCANNER
  // -----------------------------------------------------------------------
  // Clicking (orbit) or scanning with the [1] Bio-Scanner (FPS) locks the
  // camera onto any flora / fauna / microhabitat in the Cloud Forest Biome,
  // follows it live and opens a scientific dossier overlay. Patterns follow
  // cloud-forest-vivarium (MIT) — camera tracking + field-guide profiles are
  // written for this campus page.
  // -----------------------------------------------------------------------
  const SCAN_RANGE = 64;
  const scanPanel = document.getElementById('spec-panel');
  const scanEls = {
    scroll: document.getElementById('spec-scroll'), close: document.getElementById('spec-close'),
    live: document.getElementById('spec-live'), dotPing: document.getElementById('spec-dot-ping'),
    kind: document.getElementById('spec-kind'), group: document.getElementById('spec-group'),
    status: document.getElementById('spec-status'), id: document.getElementById('spec-id'),
    common: document.getElementById('spec-common'), sci: document.getElementById('spec-sci'), family: document.getElementById('spec-family'),
    progress: document.getElementById('spec-progress'), desc: document.getElementById('spec-desc'),
    native: document.getElementById('spec-native'), size: document.getElementById('spec-size'), habitat: document.getElementById('spec-habitat'),
    roleLabel: document.getElementById('spec-role-label'), role: document.getElementById('spec-role'), behavior: document.getElementById('spec-behavior'),
    fact: document.getElementById('spec-fact'), telemetry: document.getElementById('spec-telemetry'), hint: document.getElementById('spec-hint')
  };
  const scanReticle = document.getElementById('scan-reticle');
  const scanReticleTag = document.getElementById('scan-reticle-tag');
  const scanTip = document.getElementById('scan-tip');
  const scanTipAction = document.getElementById('scan-tip-action');
  const scanTipName = document.getElementById('scan-tip-name');
  const scanTipMeta = document.getElementById('scan-tip-meta');
  const scanToast = document.getElementById('scan-toast');
  const baseMinDistance = orbitControls.minDistance;

  let focus = null, scanAnim = 0, scanFailT = 0, toastT = 0, screenDirty = true, screenAcc = 0;
  let telemetryAcc = 0, hoverSpec = null, hoverScanMode = false, hoverRelease = false, hoverActive = false;
  let pdId = -1, pdX = 0, pdY = 0;
  const hoverNdc = { x: 0, y: 0 }, hoverClient = { x: 0, y: 0 };
  const _live = new THREE.Vector3(), _delta = new THREE.Vector3(), _desired = new THREE.Vector3(), _probe = new THREE.Vector3();
  const _mv = new THREE.Vector3(), _clip = new THREE.Vector3(), _fwd = new THREE.Vector3();

  const KIND_STYLE = {
    FLORA: 'background:rgba(52,211,153,.18);color:#a7f3d0;border:1px solid rgba(110,231,183,.42);',
    FAUNA: 'background:rgba(56,189,248,.18);color:#bae6fd;border:1px solid rgba(125,211,252,.45);',
    HABITAT: 'background:rgba(251,191,36,.18);color:#fde68a;border:1px solid rgba(252,211,77,.42);'
  };
  const TONE_STYLE = {
    ok: 'background:rgba(52,211,153,.16);color:#a7f3d0;border:1px solid rgba(110,231,183,.36);',
    info: 'background:rgba(56,189,248,.16);color:#bae6fd;border:1px solid rgba(125,211,252,.38);',
    warn: 'background:rgba(251,191,36,.18);color:#fde68a;border:1px solid rgba(252,211,77,.4);'
  };

  // ---- Bio-Scanner first-person viewmodel & its live data screen --------
  const scanCanvas = document.createElement('canvas');
  scanCanvas.width = 640; scanCanvas.height = 360;
  const scanCtx = scanCanvas.getContext('2d');
  const scanTex = new THREE.CanvasTexture(scanCanvas);
  scanTex.encoding = THREE.sRGBEncoding;
  scanTex.minFilter = THREE.LinearFilter; scanTex.magFilter = THREE.LinearFilter; scanTex.generateMipmaps = false;

  const scannerModel = new THREE.Group();
  const scannerRingParts = [];
  (function buildScannerModel() {
    const TAU = Math.PI * 2;
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Close-up studio cubemap: a controlled lighting environment for the instrument only,
    // so the bright campus sky PMREM never washes the metal out to flat grey.
    function makeWeaponEnvMap() {
      const faces = [];
      for (let f = 0; f < 6; f++) {
        const c = document.createElement('canvas'); c.width = c.height = 64;
        const g = c.getContext('2d');
        const bases = [
          ['#2a404b', '#080f14'], ['#425866', '#0b1318'], ['#e8f6fc', '#566b75'],
          ['#3b2b1d', '#070606'], ['#1c3540', '#060b0e'], ['#274a58', '#060b10']
        ];
        const grd = g.createLinearGradient(0, 0, 0, 64);
        grd.addColorStop(0, bases[f][0]); grd.addColorStop(1, bases[f][1]);
        g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
        const soft = (x, y, r, inner) => {
          const rg = g.createRadialGradient(x, y, 1, x, y, r);
          rg.addColorStop(0, inner); rg.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
        };
        if (f === 0) { soft(14, 22, 22, 'rgba(196,238,255,0.92)'); soft(46, 44, 15, 'rgba(90,220,235,0.55)'); }
        else if (f === 1) { soft(30, 20, 28, 'rgba(255,244,226,0.90)'); soft(52, 48, 16, 'rgba(160,210,240,0.55)'); }
        else if (f === 2) { soft(32, 26, 34, 'rgba(244,252,255,0.98)'); soft(14, 46, 18, 'rgba(184,224,255,0.6)'); }
        else if (f === 3) { soft(38, 46, 24, 'rgba(170,118,74,0.55)'); }
        else if (f === 4) { soft(13, 34, 12, 'rgba(118,246,255,0.78)'); soft(49, 13, 13, 'rgba(255,204,148,0.58)'); }
        else { soft(40, 20, 20, 'rgba(246,253,255,0.88)'); soft(12, 42, 13, 'rgba(112,232,255,0.68)'); }
        faces.push(c);
      }
      const tex = new THREE.CubeTexture(faces);
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      return tex;
    }
    const weaponEnvMap = makeWeaponEnvMap();

    // Procedural micro-surface bakes (brushed alloy / carbon-filled polymer / stippled rubber)
    function makeNoiseBump(kind) {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d');
      if (kind === 'brush') {
        g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128);
        for (let y = 0; y < 128; y++) {
          const v = 108 + Math.floor(Math.random() * 40);
          g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
          g.fillRect(0, y, 128, 1);
        }
        g.globalAlpha = 0.35;
        for (let i = 0; i < 90; i++) {
          const y = Math.floor(Math.random() * 128), v = 150 + Math.floor(Math.random() * 90);
          g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
          g.fillRect(Math.random() * 128, y, 20 + Math.random() * 80, 1);
        }
        g.globalAlpha = 1;
      } else if (kind === 'grain') {
        const im = g.createImageData(128, 128);
        for (let i = 0; i < im.data.length; i += 4) {
          const v = 96 + Math.random() * 64;
          im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255;
        }
        g.putImageData(im, 0, 0);
      } else {
        g.fillStyle = '#7c7c7c'; g.fillRect(0, 0, 128, 128);
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          const cx = x * 8 + ((y & 1) ? 4 : 0), cy = y * 8;
          const rg = g.createRadialGradient(cx, cy, 0.5, cx, cy, 4.6);
          rg.addColorStop(0, '#d8d8d8'); rg.addColorStop(1, 'rgba(124,124,124,0)');
          g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, 4.6, 0, TAU); g.fill();
        }
      }
      const t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.encoding = THREE.LinearEncoding;
      t.anisotropy = maxAniso;
      const rep = kind === 'brush' ? 3 : 5;
      t.repeat.set(rep, rep);
      return t;
    }
    const bumpBrush = makeNoiseBump('brush');
    const bumpGrain = makeNoiseBump('grain');
    const bumpRubber = makeNoiseBump('stipple');

    // Palette: graphite anodised alloy, brushed titanium, machined steel, copper inlays,
    // carbon-filled polymer, stippled rubber, clear-coated lens glass and live OLED.
    const mAnod = new THREE.MeshStandardMaterial({ color: 0x1a252c, metalness: 0.88, roughness: 0.30, bumpMap: bumpBrush, bumpScale: 0.006, envMap: weaponEnvMap, envMapIntensity: 1.35 });
    const mTitan = new THREE.MeshStandardMaterial({ color: 0x4c5b65, metalness: 0.95, roughness: 0.25, bumpMap: bumpBrush, bumpScale: 0.004, envMap: weaponEnvMap, envMapIntensity: 1.5 });
    const mSteel = new THREE.MeshStandardMaterial({ color: 0xa8b6bd, metalness: 1.0, roughness: 0.20, envMap: weaponEnvMap, envMapIntensity: 1.5 });
    const mCopper = new THREE.MeshStandardMaterial({ color: 0xc9834f, metalness: 1.0, roughness: 0.24, envMap: weaponEnvMap, envMapIntensity: 1.55 });
    const mPolymer = new THREE.MeshStandardMaterial({ color: 0x11171b, metalness: 0.12, roughness: 0.56, bumpMap: bumpGrain, bumpScale: 0.025, envMap: weaponEnvMap, envMapIntensity: 0.85 });
    const mRubber = new THREE.MeshStandardMaterial({ color: 0x0b0e10, metalness: 0.0, roughness: 0.88, bumpMap: bumpRubber, bumpScale: 0.055, envMap: weaponEnvMap, envMapIntensity: 0.5 });
    const mMatte = new THREE.MeshStandardMaterial({ color: 0x04070a, metalness: 0.0, roughness: 0.7, envMap: weaponEnvMap, envMapIntensity: 0.32 });
    const mLens = new THREE.MeshPhysicalMaterial({ color: 0x6bb9d2, metalness: 0.0, roughness: 0.035, clearcoat: 1.0, clearcoatRoughness: 0.025, transparent: true, opacity: 0.28, envMap: weaponEnvMap, envMapIntensity: 1.8, depthWrite: false });
    const mScreenGlass = new THREE.MeshPhysicalMaterial({ color: 0x9ad7e8, metalness: 0.0, roughness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.03, transparent: true, opacity: 0.06, envMap: weaponEnvMap, envMapIntensity: 1.1, depthWrite: false });
    const mScanBtn = new THREE.MeshStandardMaterial({ color: 0x0c2020, emissive: 0x2ee6d2, emissiveIntensity: 0.85, metalness: 0.35, roughness: 0.28, envMap: weaponEnvMap, envMapIntensity: 0.8 });
    const mModeBtn = new THREE.MeshStandardMaterial({ color: 0x24170b, emissive: 0xff9f3d, emissiveIntensity: 0.7, metalness: 0.35, roughness: 0.3, envMap: weaponEnvMap, envMapIntensity: 0.8 });
    const mGlow = new THREE.MeshBasicMaterial({ color: 0x86fff0, toneMapped: false, fog: false });
    const mGlowDim = new THREE.MeshBasicMaterial({ color: 0x27d6c7, toneMapped: false, fog: false });
    const mAmber = new THREE.MeshBasicMaterial({ color: 0xffb45a, toneMapped: false, fog: false });
    const mSensorBlue = new THREE.MeshBasicMaterial({ color: 0x7cdcff, toneMapped: false, fog: false });
    const mIris = new THREE.MeshBasicMaterial({ color: 0x07272d, toneMapped: false, fog: false });

    // Procedural emissive / decal textures
    function makeIrisTex() {
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(128, 128, 2, 128, 128, 128);
      grd.addColorStop(0.0, '#f6fffe'); grd.addColorStop(0.08, '#b9fff7'); grd.addColorStop(0.2, '#3ad9d4');
      grd.addColorStop(0.42, '#0f7d87'); grd.addColorStop(0.68, '#07343f'); grd.addColorStop(0.9, '#03131a'); grd.addColorStop(1.0, '#01070a');
      g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(190,255,248,0.24)'; g.lineWidth = 2;
      for (const r of [42, 66, 90, 112]) { g.beginPath(); g.arc(128, 128, r, 0, TAU); g.stroke(); }
      g.strokeStyle = 'rgba(160,255,244,0.15)'; g.lineWidth = 1;
      for (let i = 0; i < 36; i++) {
        const a = i / 36 * TAU;
        g.beginPath(); g.moveTo(128 + Math.cos(a) * 52, 128 + Math.sin(a) * 52);
        g.lineTo(128 + Math.cos(a) * 126, 128 + Math.sin(a) * 126); g.stroke();
      }
      g.strokeStyle = 'rgba(0,8,12,0.45)'; g.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU;
        g.beginPath(); g.arc(128 + Math.cos(a + 0.4) * 30, 128 + Math.sin(a + 0.4) * 30, 34, a + 1.0, a + 2.6); g.stroke();
      }
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = maxAniso; return t;
    }
    const irisTex = makeIrisTex();

    function makeHaloTex() {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, 'rgba(190,255,248,0.95)'); grd.addColorStop(0.22, 'rgba(86,242,228,0.55)');
      grd.addColorStop(0.55, 'rgba(38,190,185,0.16)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
    }
    const haloMap = makeHaloTex();

    function decalPlane(text, width, height, o) {
      o = o || {};
      const c = document.createElement('canvas'); c.width = o.cw || 512; c.height = o.ch || 64;
      const g = c.getContext('2d');
      g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = o.color || 'rgba(214,236,231,0.92)';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      let fs = o.size || 34;
      const family = o.font || "'Consolas', 'SFMono-Regular', monospace";
      const weight = o.weight || 700;
      g.font = weight + ' ' + fs + 'px ' + family;
      while (g.measureText(text).width > c.width * 0.92 && fs > 10) { fs -= 2; g.font = weight + ' ' + fs + 'px ' + family; }
      g.fillText(text, c.width / 2, c.height / 2 + (o.dy || 0));
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
      t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.anisotropy = maxAniso;
      const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false });
      return new THREE.Mesh(new THREE.PlaneGeometry(width, height), m);
    }

    // Geometry helpers ------------------------------------------------------
    function roundedShape(w, h, r) {
      const s = new THREE.Shape();
      const x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      return s;
    }
    function roundedMesh(w, h, depth, r, mat, bevel) {
      const geo = new THREE.ExtrudeGeometry(roundedShape(w, h, r), { depth: depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 8, steps: 1 });
      geo.translate(0, 0, -depth / 2);
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, mat);
    }
    function roundedFrameMesh(ow, oh, orad, iw, ih, irad, depth, mat, bevel) {
      const shape = roundedShape(ow, oh, orad);
      shape.holes.push(roundedShape(iw, ih, irad));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 8, steps: 1 });
      geo.translate(0, 0, -depth / 2);
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, mat);
    }
    function knurlShape(teeth, rIn, rOut) {
      const sh = new THREE.Shape();
      const n = teeth * 4;
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU;
        const r = (i % 4 === 0 || i % 4 === 1) ? rOut : rIn;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
      }
      sh.closePath();
      return sh;
    }
    function addBolt(parent, x, y, z, axis, r) {
      r = r || 0.0046;
      const grp = new THREE.Group();
      const head = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.9, 6), mSteel);
      const socket = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.44, r * 0.44, r * 0.2, 6), mMatte);
      socket.position.y = r * 0.42;
      grp.add(head); grp.add(socket);
      grp.position.set(x, y, z);
      if (axis === 'z') grp.rotation.x = Math.PI / 2;
      else if (axis === 'x') grp.rotation.z = -Math.PI / 2;
      else if (axis === '-x') grp.rotation.z = Math.PI / 2;
      parent.add(grp);
      return grp;
    }

    // 1. Chassis, top deck and side rails ------------------------------------
    scannerModel.add(roundedMesh(0.214, 0.072, 0.302, 0.030, mAnod, 0.009));

    const belly = roundedMesh(0.156, 0.216, 0.018, 0.022, mPolymer, 0.005);
    belly.rotation.x = -Math.PI / 2; belly.position.set(0, -0.041, 0.006);
    scannerModel.add(belly);

    const topPlate = roundedMesh(0.170, 0.252, 0.012, 0.020, mTitan, 0.0035);
    topPlate.rotation.x = -Math.PI / 2; topPlate.position.set(0, 0.0455, -0.008);
    scannerModel.add(topPlate);

    for (const sx of [-1, 1]) {
      const rail = roundedMesh(0.014, 0.050, 0.236, 0.007, mRubber, 0.003);
      rail.position.set(sx * 0.113, -0.005, -0.010);
      scannerModel.add(rail);
      const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.0026, 0.0034, 0.200), mCopper);
      inlay.position.set(sx * 0.1158, 0.0268, -0.006);
      scannerModel.add(inlay);
      for (const bz of [-0.088, 0.0, 0.088]) addBolt(scannerModel, sx * 0.1225, 0.001, bz, sx > 0 ? 'x' : '-x', 0.0052);
    }

    const frontPlate = roundedMesh(0.176, 0.050, 0.012, 0.020, mTitan, 0.003);
    frontPlate.position.set(0, 0.0, -0.160); scannerModel.add(frontPlate);
    const rearPlate = roundedMesh(0.188, 0.054, 0.012, 0.018, mTitan, 0.003);
    rearPlate.position.set(0, 0.0, 0.160); scannerModel.add(rearPlate);

    // 2. Rear status/charging panel ------------------------------------------
    const rearInset = roundedMesh(0.156, 0.042, 0.006, 0.012, mPolymer, 0.002);
    rearInset.position.set(0, -0.002, 0.171); scannerModel.add(rearInset);
    const rearMetalRing = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0042, 12, 36), mCopper);
    rearMetalRing.position.set(-0.050, 0.001, 0.1765); scannerModel.add(rearMetalRing);
    const rearLens = new THREE.Mesh(new THREE.CircleGeometry(0.0155, 32), mIris);
    rearLens.position.set(-0.050, 0.001, 0.1772); scannerModel.add(rearLens);
    const rearRing = new THREE.Mesh(new THREE.TorusGeometry(0.0125, 0.0025, 8, 28), mGlow);
    rearRing.position.set(-0.050, 0.001, 0.1780); rearRing.userData.baseScale = 1;
    scannerModel.add(rearRing); scannerRingParts.push(rearRing);
    const rearCore = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 16, 10), mGlow);
    rearCore.position.set(-0.050, 0.001, 0.1785); rearCore.userData.baseScale = 1;
    scannerModel.add(rearCore); scannerRingParts.push(rearCore);
    for (let i = 0; i < 4; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.0065, i === 3 ? 0.015 : 0.022, 0.004), i === 3 ? mAmber : (i === 0 ? mGlowDim : mGlow));
      bar.position.set(0.026 + i * 0.015, 0.0, 0.1765); scannerModel.add(bar);
    }
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) addBolt(scannerModel, sx * 0.066, sy * 0.014, 0.1758, 'z', 0.0042);

    // 3. Top deck: etched branding, knurled mode dial, scan/mode keys, vents, bolts
    const brand = decalPlane('AERIS  ·  BIO-SCANNER  MK.IV', 0.066, 0.0062, { cw: 640, ch: 60, size: 31, weight: 600, font: "'Inter', system-ui, sans-serif", color: 'rgba(228,243,238,0.92)' });
    brand.rotation.x = -Math.PI / 2; brand.position.set(-0.040, 0.0560, -0.123);
    scannerModel.add(brand);

    const dialBase = new THREE.Mesh(new THREE.TorusGeometry(0.0275, 0.0022, 10, 40), mCopper);
    dialBase.rotation.x = Math.PI / 2; dialBase.position.set(-0.050, 0.0564, -0.080);
    scannerModel.add(dialBase);
    const dialGeo = new THREE.ExtrudeGeometry(knurlShape(24, 0.0222, 0.0258), { depth: 0.014, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0010, bevelSegments: 1, steps: 1 });
    dialGeo.translate(0, 0, -0.007);
    const dialKnob = new THREE.Mesh(dialGeo, mAnod);
    dialKnob.rotation.x = -Math.PI / 2; dialKnob.position.set(-0.050, 0.0672, -0.080);
    scannerModel.add(dialKnob);
    const dialCap = new THREE.Mesh(new THREE.CylinderGeometry(0.0168, 0.0176, 0.0032, 36), mCopper);
    dialCap.position.set(-0.050, 0.0746, -0.080); scannerModel.add(dialCap);
    const dialInset = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0105, 0.0012, 32), mAnod);
    dialInset.position.set(-0.050, 0.0766, -0.080); scannerModel.add(dialInset);
    const dialMark = new THREE.Mesh(new THREE.BoxGeometry(0.0024, 0.0016, 0.011), mGlow);
    dialMark.position.set(-0.050, 0.0770, -0.0865); scannerModel.add(dialMark);

    const scanCollar = new THREE.Mesh(new THREE.TorusGeometry(0.0125, 0.0020, 10, 36), mSteel);
    scanCollar.rotation.x = Math.PI / 2; scanCollar.position.set(0.021, 0.0568, -0.066);
    scannerModel.add(scanCollar);
    const scanBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.0104, 0.0108, 0.0075, 32), mScanBtn);
    scanBtn.position.set(0.021, 0.0608, -0.066); scannerModel.add(scanBtn);
    const scanIcon = new THREE.Mesh(new THREE.TorusGeometry(0.0048, 0.0010, 8, 24), mGlow);
    scanIcon.rotation.x = Math.PI / 2; scanIcon.position.set(0.021, 0.0649, -0.066);
    scannerModel.add(scanIcon);

    const modeCollar = new THREE.Mesh(new THREE.TorusGeometry(0.0090, 0.0016, 8, 32), mSteel);
    modeCollar.rotation.x = Math.PI / 2; modeCollar.position.set(0.060, 0.0566, -0.066);
    scannerModel.add(modeCollar);
    const modeBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.0074, 0.0078, 0.0065, 28), mModeBtn);
    modeBtn.position.set(0.060, 0.0602, -0.066); scannerModel.add(modeBtn);

    const lblScan = decalPlane('SCAN', 0.022, 0.0055, { cw: 256, ch: 64, size: 44, weight: 700 });
    lblScan.rotation.x = -Math.PI / 2; lblScan.position.set(0.021, 0.0558, -0.0878); scannerModel.add(lblScan);
    const lblMode = decalPlane('MODE', 0.022, 0.0055, { cw: 256, ch: 64, size: 44, weight: 700 });
    lblMode.rotation.x = -Math.PI / 2; lblMode.position.set(0.060, 0.0558, -0.0878); scannerModel.add(lblMode);

    for (let i = 0; i < 3; i++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.0018, 0.0042), mMatte);
      vent.position.set(0.056, 0.0557, -0.108 - i * 0.0072); scannerModel.add(vent);
    }
    for (const sx of [-1, 1]) for (const sz of [-0.126, 0.108]) addBolt(scannerModel, sx * 0.081, 0.0554, sz, 'y', 0.0034);
    addBolt(scannerModel, 0.081, 0.0554, -0.014, 'y', 0.0034);
    addBolt(scannerModel, -0.081, 0.0554, -0.014, 'y', 0.0034);

    // 4. Angled OLED display pod --------------------------------------------
    const pod = new THREE.Group();
    pod.position.set(0, 0.066, 0.028);
    pod.rotation.set(-0.88, -0.17, 0);
    scannerModel.add(pod);

    const podBack = roundedMesh(0.184, 0.110, 0.028, 0.020, mPolymer, 0.004);
    podBack.position.set(0, 0, -0.017); pod.add(podBack);
    const podFrame = roundedFrameMesh(0.194, 0.122, 0.018, 0.171, 0.0985, 0.011, 0.014, mAnod, 0.003);
    pod.add(podFrame);
    const podTrim = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.0036, 0.004), mCopper);
    podTrim.position.set(0, -0.0642, 0.004); pod.add(podTrim);
    const scannerScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.166, 0.0934), new THREE.MeshBasicMaterial({ map: scanTex, toneMapped: false, fog: false }));
    scannerScreen.position.set(0, 0, 0.0094); scannerScreen.renderOrder = 1; pod.add(scannerScreen);
    const screenGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.1705, 0.0980), mScreenGlass);
    screenGlass.position.set(0, 0, 0.0106); screenGlass.renderOrder = 2; pod.add(screenGlass);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) addBolt(pod, sx * 0.086, sy * 0.0515, 0.0090, 'z', 0.0032);

    // 5. Pistol grip with ribbed overmould, trigger & guard ------------------
    const gripGroup = new THREE.Group();
    gripGroup.position.set(0.004, -0.035, 0.064);
    gripGroup.rotation.x = -0.30;
    scannerModel.add(gripGroup);

    const grip = roundedMesh(0.058, 0.162, 0.064, 0.022, mRubber, 0.008);
    grip.position.set(0, -0.076, 0.012); gripGroup.add(grip);
    for (let i = 0; i < 5; i++) {
      const rib = roundedMesh(0.073, 0.011, 0.078, 0.0045, mPolymer, 0.0025);
      rib.position.set(0, -0.031 - i * 0.026, 0.012); gripGroup.add(rib);
    }
    const heel = roundedMesh(0.060, 0.070, 0.008, 0.012, mTitan, 0.003);
    heel.rotation.x = -Math.PI / 2; heel.position.set(0, -0.166, 0.012); gripGroup.add(heel);
    addBolt(gripGroup, 0.0365, -0.018, 0.012, 'x', 0.0038);
    addBolt(gripGroup, -0.0365, -0.018, 0.012, '-x', 0.0038);

    const guardCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.004, -0.040, 0.030),
      new THREE.Vector3(0.004, -0.068, -0.006),
      new THREE.Vector3(0.004, -0.102, -0.002),
      new THREE.Vector3(0.004, -0.112, 0.030),
      new THREE.Vector3(0.004, -0.100, 0.056)
    ], false, 'centripetal');
    scannerModel.add(new THREE.Mesh(new THREE.TubeGeometry(guardCurve, 28, 0.0052, 10, false), mTitan));
    const trigCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.004, -0.044, 0.034),
      new THREE.Vector3(0.004, -0.064, 0.027),
      new THREE.Vector3(0.004, -0.083, 0.031)
    ], false, 'centripetal');
    scannerModel.add(new THREE.Mesh(new THREE.TubeGeometry(trigCurve, 14, 0.0048, 10, false), mCopper));

    // 6. Forward optical head: tapered collar, bezel, emitters & lens --------
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.064, 0.054, 44, 1), mAnod);
    collar.rotation.x = Math.PI / 2; collar.position.set(0, 0.003, -0.180); scannerModel.add(collar);
    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.0648, 0.0046, 12, 56), mCopper);
    collarRing.position.set(0, 0.003, -0.2045); scannerModel.add(collarRing);
    const collarGroove = new THREE.Mesh(new THREE.TorusGeometry(0.0688, 0.0022, 8, 56), mTitan);
    collarGroove.position.set(0, 0.003, -0.186); scannerModel.add(collarGroove);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0615, 0.0655, 0.042, 44, 1), mAnod);
    barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.003, -0.2245); scannerModel.add(barrel);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.0555, 0.0072, 16, 72), mTitan);
    bezel.position.set(0, 0.003, -0.2448); scannerModel.add(bezel);
    const gasket = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.0032, 10, 56), mRubber);
    gasket.position.set(0, 0.003, -0.2495); scannerModel.add(gasket);

    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.0385, 56), new THREE.MeshBasicMaterial({ map: irisTex, toneMapped: false, fog: false }));
    iris.position.set(0, 0.003, -0.2460); scannerModel.add(iris);

    const emitterRing = new THREE.Mesh(new THREE.TorusGeometry(0.0305, 0.0028, 10, 56), mGlow);
    emitterRing.position.set(0, 0.003, -0.2490); emitterRing.userData.baseScale = 1;
    scannerModel.add(emitterRing); scannerRingParts.push(emitterRing);
    const emitterInner = new THREE.Mesh(new THREE.TorusGeometry(0.0180, 0.0018, 10, 48), mGlowDim);
    emitterInner.position.set(0, 0.003, -0.2505); emitterInner.userData.baseScale = 1;
    scannerModel.add(emitterInner); scannerRingParts.push(emitterInner);

    const coreGlow = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 20, 14), mGlow);
    coreGlow.position.set(0, 0.003, -0.2515); coreGlow.userData.baseScale = 1;
    scannerModel.add(coreGlow); scannerRingParts.push(coreGlow);

    const lensDome = new THREE.Mesh(new THREE.SphereGeometry(0.037, 40, 24), mLens);
    lensDome.scale.set(1, 1, 0.50); lensDome.position.set(0, 0.003, -0.2465); lensDome.renderOrder = 3;
    scannerModel.add(lensDome);

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloMap, color: 0xffffff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, toneMapped: false, fog: false }));
    halo.position.set(0, 0.003, -0.268);
    halo.scale.set(0.105, 0.105, 1);
    halo.renderOrder = 4;
    halo.userData.baseScale = 0.105;
    scannerModel.add(halo); scannerRingParts.push(halo);
    scannerModel.userData.haloMat = halo.material;

    // 7. Top sensor bridge with twin rangefinder optics ----------------------
    const bridge = roundedMesh(0.088, 0.056, 0.018, 0.008, mTitan, 0.003);
    bridge.rotation.x = -Math.PI / 2; bridge.position.set(0, 0.074, -0.190);
    scannerModel.add(bridge);
    const bridgeDecal = decalPlane('LiDAR · 940nm', 0.050, 0.0060, { cw: 384, ch: 56, size: 34, weight: 700, color: 'rgba(210,232,226,0.82)' });
    bridgeDecal.rotation.x = -Math.PI / 2; bridgeDecal.position.set(0, 0.0863, -0.186);
    scannerModel.add(bridgeDecal);
    for (const sx of [-1, 1]) {
      const podBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0115, 0.024, 28), mAnod);
      podBarrel.rotation.x = Math.PI / 2; podBarrel.position.set(sx * 0.025, 0.074, -0.218); scannerModel.add(podBarrel);
      const podLip = new THREE.Mesh(new THREE.TorusGeometry(0.0092, 0.0016, 8, 32), mCopper);
      podLip.position.set(sx * 0.025, 0.074, -0.2302); scannerModel.add(podLip);
      const podLens = new THREE.Mesh(new THREE.CircleGeometry(0.0064, 28), sx < 0 ? mSensorBlue : mAmber);
      podLens.rotation.y = Math.PI; podLens.position.set(sx * 0.025, 0.074, -0.2306); scannerModel.add(podLens);
    }

    scannerModel.position.set(0.268, -0.156, -0.60);
    scannerModel.rotation.set(0.05, 0.32, -0.03);
    scannerModel.scale.setScalar(0.68);
    scannerModel.visible = true;
    weaponRig.add(scannerModel);
  })();

  function wrapCanvasText(g, text, maxW, maxLines) {
    const words = text.split(' '), lines = []; let cur = '';
    for (let i = 0; i < words.length; i++) {
      const test = cur ? cur + ' ' + words[i] : words[i];
      if (g.measureText(test).width > maxW && cur) {
        lines.push(cur); cur = words[i];
        if (lines.length >= maxLines) { cur = ''; break; }
      } else cur = test;
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    return lines;
  }
  function fitCanvasText(g, text, maxW) {
    if (g.measureText(text).width <= maxW) return text;
    while (text.length > 4 && g.measureText(text + '…').width > maxW) text = text.slice(0, -1);
    return text + '…';
  }
  function scanRoundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }
  function drawScannerScreen(time, liveDist) {
    const g = scanCtx, W = 640, H = 360, T = time || 0;
    const cyan = '#7ff7e6', cyanDim = '#42b8ad', amber = '#ffc36b', red = '#ff9494', white = '#effffb', muted = '#7da29c';
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1; g.shadowBlur = 0; g.shadowColor = 'transparent'; g.lineCap = 'butt'; g.setLineDash([]);

    // deep instrument-glass backdrop
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#051d19'); bg.addColorStop(0.55, '#03120f'); bg.addColorStop(1, '#020b0b');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const bloom = g.createRadialGradient(W * 0.2, H * 0.24, 10, W * 0.2, H * 0.24, W * 0.72);
    bloom.addColorStop(0, 'rgba(36,205,180,0.20)'); bloom.addColorStop(0.6, 'rgba(18,100,96,0.08)'); bloom.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = bloom; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(110,231,200,0.055)'; g.lineWidth = 1;
    for (let x = 20; x < W; x += 32) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
    for (let y = 20; y < H; y += 32) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
    const sweepY = ((T * 46) % (H + 120)) - 60;
    const road = g.createLinearGradient(0, sweepY - 44, 0, sweepY + 12);
    road.addColorStop(0, 'rgba(110,231,190,0)'); road.addColorStop(1, 'rgba(110,231,190,0.07)');
    g.fillStyle = road; g.fillRect(0, sweepY - 44, W, 56);

    // header: reticle brand mark + live status pill
    g.strokeStyle = cyan; g.lineWidth = 2.4;
    g.beginPath(); g.arc(31, 31, 11, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(31, 31, 5, 0, Math.PI * 2); g.stroke();
    g.fillStyle = cyan; g.beginPath(); g.arc(31, 31, 2, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(31, 11); g.lineTo(31, 17); g.moveTo(31, 45); g.lineTo(31, 51);
    g.moveTo(11, 31); g.lineTo(17, 31); g.moveTo(45, 31); g.lineTo(51, 31); g.stroke();
    g.textBaseline = 'middle'; g.textAlign = 'left';
    g.fillStyle = white; g.font = "800 21px 'Inter', system-ui, sans-serif";
    g.fillText('BIO-SCANNER', 60, 25);
    g.fillStyle = cyan; g.font = "700 15px 'Consolas', monospace";
    g.fillText('MK.IV', 221, 26);
    g.fillStyle = muted; g.font = "600 12px 'Consolas', monospace";
    g.fillText('AERIS FIELD SPECTROMETRY', 60, 43);

    let status = 'STANDBY', statusCol = cyanDim, analyzing = false;
    if (focus) {
      if (focus.scanT < 1) { status = 'ANALYZING ' + Math.round(focus.scanT * 100) + '%'; statusCol = amber; analyzing = true; }
      else { status = focus.mode === 'fps' ? 'TRACKING LIVE' : 'LOCKED'; statusCol = cyan; }
    } else if (scanFailT > 0) { status = 'NO MATCH'; statusCol = red; }
    else if (scanAnim > 0.05) { status = 'SCANNING'; statusCol = amber; }
    g.font = "700 16px 'Consolas', monospace";
    const stW = g.measureText(status).width + 44, stX = W - 22 - stW, stY = 17;
    g.fillStyle = 'rgba(8,34,32,0.72)'; g.strokeStyle = statusCol + '88'; g.lineWidth = 1.5;
    scanRoundRect(g, stX, stY, stW, 29, 15); g.fill(); g.stroke();
    const blink = analyzing ? (0.55 + 0.45 * Math.abs(Math.sin(T * 5))) : (focus ? 0.72 + 0.28 * Math.abs(Math.sin(T * 2.4)) : 1);
    g.globalAlpha = blink; g.fillStyle = statusCol; g.beginPath(); g.arc(stX + 15, stY + 14.5, 4.2, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    g.fillStyle = statusCol; g.textAlign = 'left'; g.fillText(status, stX + 27, stY + 15.5);
    g.strokeStyle = 'rgba(127,247,230,0.28)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(22, 58.5); g.lineTo(W - 22, 58.5); g.stroke();

    if (focus) {
      const d = focus.spec.data;
      // specimen card panel
      g.fillStyle = 'rgba(10,36,34,0.62)'; g.strokeStyle = 'rgba(127,247,230,0.16)'; g.lineWidth = 1.2;
      scanRoundRect(g, 22, 68, 596, 236, 12); g.fill(); g.stroke();
      g.fillStyle = statusCol; scanRoundRect(g, 22, 86, 4, 62, 2); g.fill();

      // taxonomy chips + ID
      g.font = "700 15px 'Consolas', monospace"; g.textAlign = 'left';
      const chip1 = (d.kind || 'SPECIMEN').toUpperCase(), chip2 = (d.group || '').toUpperCase();
      g.fillStyle = 'rgba(127,247,230,0.15)'; g.strokeStyle = 'rgba(127,247,230,0.45)'; g.lineWidth = 1.2;
      let cx = 40; const cy = 78;
      const w1 = g.measureText(chip1).width + 22;
      scanRoundRect(g, cx, cy, w1, 25, 6); g.fill(); g.stroke(); g.fillStyle = cyan; g.fillText(chip1, cx + 11, cy + 13.5);
      cx += w1 + 8;
      if (chip2) {
        const w2 = Math.min(214, g.measureText(chip2).width + 22);
        scanRoundRect(g, cx, cy, w2, 25, 6); g.fill(); g.stroke(); g.fillStyle = cyan;
        g.fillText(fitCanvasText(g, chip2, w2 - 22), cx + 11, cy + 13.5);
      }
      g.textAlign = 'right'; g.fillStyle = muted; g.font = "700 14px 'Consolas', monospace";
      g.fillText('ID #' + ('00' + focus.spec.id).slice(-3), 600, 91);
      g.textAlign = 'left';

      // common name: fit up to two balanced lines inside the left column
      let fs = 38, lines;
      do {
        g.font = "800 " + fs + "px 'Inter', system-ui, sans-serif";
        lines = wrapCanvasText(g, d.common, 344, 2);
        if (lines.length < 2) break;
        if (g.measureText(lines[0]).width <= 344 && g.measureText(lines[1]).width <= 344) break;
        fs -= 2;
      } while (fs > 22);
      g.fillStyle = white;
      let ly = 128;
      for (const ln of lines) { g.fillText(ln, 40, ly); ly += fs + 3; }
      const sciY = lines.length === 1 ? 178 : 128 + fs + 3 + 26;
      g.fillStyle = cyan; g.font = "italic 700 21px 'Inter', system-ui, sans-serif";
      g.fillText(fitCanvasText(g, d.sci, 344), 40, sciY);
      g.fillStyle = muted; g.font = "600 14px 'Consolas', monospace";
      g.fillText(fitCanvasText(g, (d.family || 'CAMPUS SPECIMEN').toUpperCase(), 344), 40, sciY + 27);

      // analysis progress
      const prog = Math.max(0.02, focus.scanT);
      g.fillStyle = muted; g.font = "700 13px 'Consolas', monospace";
      g.fillText(focus.locked ? 'ANALYSIS COMPLETE' : 'ANALYZING SPECIMEN', 40, 262);
      g.textAlign = 'right'; g.fillStyle = statusCol; g.fillText(Math.round(prog * 100) + '%', 388, 262); g.textAlign = 'left';
      g.fillStyle = 'rgba(255,255,255,0.09)'; scanRoundRect(g, 40, 272, 348, 8, 4); g.fill();
      g.fillStyle = focus.locked ? cyan : amber; scanRoundRect(g, 40, 272, Math.max(8, 348 * prog), 8, 4); g.fill();

      // right-hand tracking aperture
      const rx = 508, ry = 158, rr = 58;
      g.fillStyle = 'rgba(4,22,22,0.78)'; g.beginPath(); g.arc(rx, ry, rr + 9, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(127,247,230,0.22)'; g.lineWidth = 1.5;
      g.beginPath(); g.arc(rx, ry, rr, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(127,247,230,0.12)';
      g.beginPath(); g.arc(rx, ry, rr * 0.66, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(rx, ry, rr * 0.33, 0, Math.PI * 2); g.stroke();
      g.setLineDash([4, 6]); g.beginPath(); g.arc(rx, ry, rr + 5, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      g.strokeStyle = 'rgba(127,247,230,0.24)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(rx - rr - 7, ry); g.lineTo(rx - rr + 8, ry); g.moveTo(rx + rr - 8, ry); g.lineTo(rx + rr + 7, ry);
      g.moveTo(rx, ry - rr - 7); g.lineTo(rx, ry - rr + 8); g.moveTo(rx, ry + rr - 8); g.lineTo(rx, ry + rr + 7); g.stroke();
      g.strokeStyle = statusCol + 'cc'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.arc(rx, ry, rr - 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog); g.stroke(); g.lineCap = 'butt';
      if (!focus.locked) {
        const sa = T * 2.4;
        g.strokeStyle = 'rgba(255,195,107,0.55)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.cos(sa) * (rr - 9), ry + Math.sin(sa) * (rr - 9)); g.stroke();
        g.font = "800 40px 'Consolas', monospace"; g.textAlign = 'center'; g.fillStyle = amber;
        g.fillText(Math.round(focus.scanT * 100) + '%', rx, ry - 2);
        g.font = "700 12px 'Consolas', monospace"; g.fillText('ANALYZING', rx, ry + 31);
      } else {
        const pr = 22 + 2 * Math.sin(T * 4.5);
        g.strokeStyle = cyan; g.lineWidth = 3.5; g.beginPath(); g.arc(rx, ry, pr, 0, Math.PI * 2); g.stroke();
        g.fillStyle = cyan; g.beginPath(); g.arc(rx, ry, 17, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#04201d'; g.beginPath(); g.arc(rx, ry, 11, 0, Math.PI * 2); g.fill();
        g.fillStyle = cyan; g.beginPath(); g.arc(rx, ry, 6.5, 0, Math.PI * 2); g.fill();
        g.font = "800 22px 'Consolas', monospace"; g.textAlign = 'center'; g.fillStyle = cyan;
        g.fillText('LOCKED', rx, 262);
      }
      g.textAlign = 'left';
      // footer strip
      g.fillStyle = 'rgba(6,26,24,0.85)'; g.fillRect(0, 316, W, 44);
      g.strokeStyle = 'rgba(127,247,230,0.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 316.5); g.lineTo(W, 316.5); g.stroke();
      g.font = "700 15px 'Consolas', monospace"; g.fillStyle = cyan;
      const distTxt = (liveDist && liveDist > 0) ? ('RANGE ' + liveDist.toFixed(liveDist < 10 ? 1 : 0) + ' m') : 'RANGE TRACKING';
      g.fillText(distTxt + '  ·  ' + (focus.spec.mover ? 'MOVING' : 'STATIONARY'), 24, 339);
      g.textAlign = 'right'; g.fillStyle = muted; g.fillText('BIO-SCANNER // [1] ACTIVE', W - 24, 339); g.textAlign = 'left';
    } else {
      // idle / scanning / no-match state
      g.fillStyle = scanFailT > 0 ? red : amber; g.font = "700 15px 'Consolas', monospace";
      g.fillText(scanFailT > 0 ? '● SIGNAL LOST' : '● OPTICAL BIO-SENSOR ONLINE', 26, 86);
      g.fillStyle = scanFailT > 0 ? '#ffd6d6' : white; g.font = "800 36px 'Inter', system-ui, sans-serif";
      g.fillText(scanFailT > 0 ? 'NO SPECIMEN' : 'AIM · CLICK · SCAN', 24, 134);
      g.fillStyle = muted; g.font = "500 18px 'Inter', system-ui, sans-serif";
      g.fillText(scanFailT > 0 ? 'Centre a plant or animal in the reticle, then click.' : 'Lock onto flora, fauna or a microhabitat.', 26, 172);
      g.fillText(scanFailT > 0 ? 'Nothing to analyse at this bearing.' : 'Click the locked specimen again to release.', 26, 196);

      // live spectral channel
      g.fillStyle = 'rgba(10,36,34,0.58)'; g.strokeStyle = 'rgba(127,247,230,0.16)'; g.lineWidth = 1.2;
      scanRoundRect(g, 24, 222, 402, 76, 8); g.fill(); g.stroke();
      g.fillStyle = muted; g.font = "700 11px 'Consolas', monospace";
      g.fillText('LIVE SPECTRAL CHANNEL · 940 nm', 36, 238);
      for (let i = 0; i < 44; i++) {
        const ph = i * 0.55;
        const amp = 0.36 + 0.30 * Math.sin(T * 2.3 + ph * 1.7) + 0.20 * Math.sin(T * 4.1 + ph * 0.6) + 0.14 * Math.sin(ph * 2.2);
        const bh = Math.max(3, Math.min(42, 6 + amp * 26 + (i % 7 === 0 ? 7 : 0)));
        const gr = g.createLinearGradient(0, 286 - bh, 0, 287);
        gr.addColorStop(0, i % 9 === 4 ? amber : cyan); gr.addColorStop(1, 'rgba(46,160,148,0.22)');
        g.fillStyle = gr; g.fillRect(36 + i * 8.4, 287 - bh, 4.2, bh);
      }

      // passive sweep aperture
      const rx = 528, ry = 148, rr = 52;
      g.fillStyle = 'rgba(4,22,22,0.72)'; g.beginPath(); g.arc(rx, ry, rr + 8, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(127,247,230,0.22)'; g.lineWidth = 1.5;
      for (const r of [rr, rr * 0.66, rr * 0.33]) { g.beginPath(); g.arc(rx, ry, r, 0, Math.PI * 2); g.stroke(); }
      g.strokeStyle = 'rgba(127,247,230,0.14)';
      g.beginPath(); g.moveTo(rx - rr, ry); g.lineTo(rx + rr, ry); g.moveTo(rx, ry - rr); g.lineTo(rx, ry + rr); g.stroke();
      const a = T * 1.9;
      for (let k = 0; k < 5; k++) {
        g.strokeStyle = 'rgba(127,247,230,' + (0.05 + k * 0.055).toFixed(3) + ')'; g.lineWidth = 5 - k * 0.6;
        g.beginPath(); g.arc(rx, ry, rr - 4, a - (k + 1) * 0.10, a - k * 0.10); g.stroke();
      }
      g.strokeStyle = 'rgba(127,247,230,0.7)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.cos(a) * (rr - 3), ry + Math.sin(a) * (rr - 3)); g.stroke();
      const blips = [[0.26, 0.9], [0.6, 0.72], [0.82, 0.45]];
      for (const [ang, rad] of blips) {
        const bx = rx + Math.cos(ang) * rr * rad, by = ry + Math.sin(ang) * rr * rad;
        g.fillStyle = amber; g.beginPath(); g.arc(bx, by, 3, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(255,195,107,0.42)'; g.lineWidth = 1.5; g.beginPath(); g.arc(bx, by, 6.5, 0, Math.PI * 2); g.stroke();
      }
      g.fillStyle = muted; g.font = "700 11px 'Consolas', monospace"; g.textAlign = 'center';
      g.fillText('PASSIVE SWEEP', rx, 224); g.textAlign = 'left';

      // footer
      g.fillStyle = 'rgba(6,26,24,0.85)'; g.fillRect(0, 316, W, 44);
      g.strokeStyle = 'rgba(127,247,230,0.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 316.5); g.lineTo(W, 316.5); g.stroke();
      g.font = "700 15px 'Consolas', monospace"; g.fillStyle = cyan;
      g.fillText('● READY  ·  RANGE 64 m  ·  WIDE', 24, 339);
      g.textAlign = 'right'; g.fillStyle = muted; g.fillText('BAT 92%  ·  [1] ACTIVE', W - 24, 339); g.textAlign = 'left';
    }
    // viewfinder corner brackets
    g.strokeStyle = 'rgba(127,247,230,0.5)'; g.lineWidth = 2;
    const c0 = 9, c1 = 22, c2 = W - 9, c3 = W - 22, c4 = H - 9, c5 = H - 22;
    g.beginPath();
    g.moveTo(c0, c1); g.lineTo(c0, c0); g.lineTo(c1, c0);
    g.moveTo(c3, c0); g.lineTo(c2, c0); g.lineTo(c2, c1);
    g.moveTo(c0, c5); g.lineTo(c0, c4); g.lineTo(c1, c4);
    g.moveTo(c3, c4); g.lineTo(c2, c4); g.lineTo(c2, c5);
    g.stroke();
    scanTex.needsUpdate = true;
  }
  drawScannerScreen(0);


  // ---- WebAudio feedback for the bio-scanner -----------------------------
  function scannerBeep(kind) {
    if (soundMuted) return;
    try { ensureAudio(); } catch (err) { return; }
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    g.gain.setValueAtTime(0.0001, t0);
    if (kind === 'lock') {
      o.type = 'sine'; o.frequency.setValueAtTime(880, t0); o.frequency.setValueAtTime(1318.5, t0 + 0.075);
      g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
      o.start(t0); o.stop(t0 + 0.28);
    } else if (kind === 'miss') {
      o.type = 'sawtooth'; o.frequency.setValueAtTime(260, t0); o.frequency.exponentialRampToValueAtTime(110, t0 + 0.18);
      g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
      o.start(t0); o.stop(t0 + 0.24);
    } else {
      o.type = 'triangle'; o.frequency.setValueAtTime(540, t0); o.frequency.exponentialRampToValueAtTime(980, t0 + 0.16);
      g.gain.exponentialRampToValueAtTime(0.09, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
      o.start(t0); o.stop(t0 + 0.22);
    }
  }

  // ---- Projected-sphere specimen picking ---------------------------------
  let _fovKH = -1, _fovKF = -1, _fovK = 0;
  function _getFovK(h) {
    if (h !== _fovKH || camera.fov !== _fovKF) {
      _fovKF = camera.fov; _fovKH = h;
      _fovK = (h * 0.5) / Math.tan(camera.fov * 0.5 * (Math.PI / 180));
    }
    return _fovK;
  }
  const _vivC = Math.cos(VIV_ROT), _vivS = Math.sin(VIV_ROT);
  function specLivePos(spec, out) {
    if (spec.getPos) out.copy(spec.getPos()); else out.copy(spec.pos);
    if (spec.key !== 'puppy') {
      const dx = out.x - VIV_PIVOT.x, dz = out.z - VIV_PIVOT.z;
      out.x = VIVARIUM.x + dx * _vivC + dz * _vivS;
      out.z = VIVARIUM.z - dx * _vivS + dz * _vivC;
      out.y += CAMPUS_Y;
    }
    return out;
  }
  function pickSpecimen(nx, ny, padPx) {
    const w = container.clientWidth || window.innerWidth, h = container.clientHeight || window.innerHeight;
    const fovK = _getFovK(h);
    camera.updateMatrixWorld();
    const px = (nx * 0.5 + 0.5) * w, py = (-ny * 0.5 + 0.5) * h;
    let best = null, bestScore = 1e9, bestDist = 0;
    for (let i = 0; i < SPECIMENS.length; i++) {
      const spec = SPECIMENS[i];
      specLivePos(spec, _probe);
      _mv.copy(_probe).applyMatrix4(camera.matrixWorldInverse);
      const lsq = _mv.lengthSq();
      if (_mv.z > -0.2 || lsq < 0.0025) continue;
      const dist = Math.sqrt(lsq);
      // project() re-applies matrixWorldInverse — reuse the already-transformed _mv.
      _clip.copy(_mv).applyMatrix4(camera.projectionMatrix);
      if (_clip.x < -1.25 || _clip.x > 1.25 || _clip.y < -1.25 || _clip.y > 1.25) continue;
      const sx = (_clip.x * 0.5 + 0.5) * w, sy = (-_clip.y * 0.5 + 0.5) * h;
      let rpx = (spec.radius / dist) * fovK;
      if (rpx < padPx) rpx = padPx;
      if (rpx > 300) rpx = 300;
      const dx = px - sx, dy = py - sy, d2 = dx * dx + dy * dy;
      if (d2 > rpx * rpx) continue;
      // Fauna (movers) get a small bias so fluttering wings & hopping frogs are easier to catch.
      const score = Math.sqrt(d2) / rpx + dist * 0.0025 - (spec.mover ? 0.12 : 0);
      if (score < bestScore) { bestScore = score; best = spec; bestDist = dist; }
    }
    return best ? { spec: best, dist: bestDist } : null;
  }

  // ---- Dossier panel ------------------------------------------------------
  function fillSpecPanel(spec) {
    const d = spec.data;
    scanEls.kind.textContent = d.kind; scanEls.kind.setAttribute('style', KIND_STYLE[d.kind] || KIND_STYLE.FLORA);
    scanEls.group.textContent = d.group;
    scanEls.status.textContent = d.status; scanEls.status.setAttribute('style', TONE_STYLE[d.tone] || TONE_STYLE.ok);
    scanEls.id.textContent = 'SPECIMEN #' + String(spec.id).padStart(3, '0');
    scanEls.common.textContent = d.common;
    scanEls.sci.textContent = d.sci;
    scanEls.family.textContent = d.family;
    scanEls.desc.textContent = d.desc;
    scanEls.native.textContent = d.native;
    scanEls.size.textContent = d.size;
    scanEls.habitat.textContent = d.habitat;
    scanEls.roleLabel.textContent = d.roleLabel || 'Ecological role';
    scanEls.role.textContent = d.role;
    scanEls.behavior.textContent = d.behavior;
    scanEls.fact.textContent = d.fact;
    if (typeof puppyFillDossierExtras === 'function') puppyFillDossierExtras(spec);
    scanEls.hint.textContent = focus.mode === 'fps' ? 'F unlocks mouse for dossier · WASD walks lock · Click again or [1–4] releases · Esc exits FPS' : 'Drag to orbit · Scroll to zoom · Click again or Esc releases';
    scanEls.live.textContent = 'BIO-SCANNER · ANALYZING 0%';
    scanEls.progress.style.width = '0%';
    scanEls.telemetry.textContent = '';
    scanEls.scroll.scrollTop = 0;
  }
  function showToast(msg, tone) {
    scanToast.textContent = msg;
    scanToast.style.borderColor = tone === 'warn' ? 'rgba(252,211,77,.55)' : (tone === 'ok' ? 'rgba(110,231,183,.55)' : 'rgba(255,255,255,.22)');
    scanToast.style.color = tone === 'warn' ? '#fde68a' : (tone === 'ok' ? '#a7f3d0' : '#e2e8f0');
    scanToast.classList.remove('hidden');
    scanToast.classList.remove('toast-in'); void scanToast.offsetWidth; scanToast.classList.add('toast-in');
    toastT = 2.4;
  }

  function computeOrbitOffset(spec, live, from) {
    const d = clampN(spec.viewSize * 1.55, 2.3, 17);
    let dx = from.x - live.x, dz = from.z - live.z, hl = Math.hypot(dx, dz);
    if (hl < 0.05) { dx = 0.55; dz = 1; hl = Math.hypot(dx, dz); }
    const elev = clampN(0.34 + spec.radius * 0.05, 0.34, 0.56);
    const horiz = Math.sqrt(Math.max(0.1, 1 - Math.sin(elev) * Math.sin(elev)));
    return new THREE.Vector3(dx / hl * horiz * d, Math.sin(elev) * d, dz / hl * horiz * d);
  }

  function focusSpecimen(spec, mode) {
    if (!spec) return;
    if (spec.key === 'puppy') puppyCelebrate();
    const live = specLivePos(spec, _live);
    if (mode === 'orbit' && shared.camAnim) shared.camAnim = null;
    const next = {
      spec: spec, mode: mode, t: 0, dur: mode === 'orbit' ? 0.95 : 0.45, scanT: 0, locked: false,
      lastPos: live.clone(), oStartPos: camera.position.clone(), oStartTgt: orbitControls.target.clone(), oOffset: null
    };
    if (mode === 'orbit') {
      next.oOffset = computeOrbitOffset(spec, live, camera.position);
      const d = next.oOffset.length();
      orbitControls.minDistance = Math.min(baseMinDistance, Math.max(0.65, d * 0.42));
    } else {
      orbitControls.minDistance = baseMinDistance;
    }
    focus = next;
    window.__vivariumScannerFocused = (next.mode === 'fps');
    scanFailT = 0;
    scanReticle.dataset.state = 'scanning';
    scanReticleTag.textContent = 'ANALYZING 0%';
    scanReticle.classList.remove('hidden');
    scanReticle.style.opacity = '1';
    scanPanel.classList.remove('hidden');
    scanPanel.classList.remove('spec-in'); void scanPanel.offsetWidth; scanPanel.classList.add('spec-in');
    fillSpecPanel(spec);
    screenDirty = true;
    hoverSpec = null;
    scanTip.classList.add('hidden');
    scannerBeep('scan');
  }

  function releaseFocus() {
    if (!focus) return;
    if (focus.mode === 'orbit') orbitControls.minDistance = baseMinDistance;
    focus = null;
    window.__vivariumScannerFocused = false;
    scanPanel.classList.add('hidden');
    scanReticle.classList.add('hidden');
    scanFailT = 0; screenDirty = true;
    renderer.domElement.style.cursor = '';
  }

  function onScanComplete() {
    if (!focus) return;
    focus.locked = true;
    scanEls.live.textContent = focus.mode === 'fps' ? 'BIO-SCANNER · TRACKING LIVE' : 'BIO-SCANNER · TARGET LOCKED';
    scanEls.progress.style.width = '100%';
    scanReticle.dataset.state = 'locked';
    scanReticleTag.textContent = '';
    scannerBeep('lock');
    screenDirty = true;
    if (focus.mode === 'fps') showToast('LOCKED · ' + focus.spec.label, 'ok');
  }

  function scannerMiss(msg) {
    if (focus && focus.mode === 'fps') {
      focus = null; window.__vivariumScannerFocused = false; scanPanel.classList.add('hidden'); scanReticle.classList.add('hidden');
    }
    scanFailT = 1.3; screenDirty = true;
    scannerBeep('miss');
    showToast(msg, 'warn');
  }
  // Called from the patched fireWeapon() when the Bio-Scanner is equipped.
  function scannerFire() {
    if (shared.fireCooldown > 0) return;
    shared.fireCooldown = 0.42; shared.recoilOffset = 0.05; scanAnim = 1;
    // Clicking again while scanner-locked releases the lock (switch targets by releasing first).
    if (focus && focus.mode === 'fps') {
      const unlocked = focus.spec.label;
      releaseFocus();
      scanFailT = 0; screenDirty = true;
      scannerBeep('scan');
      showToast('LOCK RELEASED · ' + unlocked, 'ok');
      return;
    }
    const hit = pickSpecimen(0, 0, 30);
    if (!hit) { scannerMiss('No flora or fauna under the reticle — centre a target and click'); return; }
    if (hit.dist > SCAN_RANGE) { scannerMiss('Target is ' + hit.dist.toFixed(0) + ' m away — Bio-Scanner range is ' + SCAN_RANGE + ' m'); return; }
    scanFailT = 0;
    focusSpecimen(hit.spec, 'fps');
  }

  // ---- Per-frame focus follow, reticle, tooltip & scanner screen ---------
  function updateSpecimenFocus(dt, time) {
    // Read the viewport once per frame — mid-loop clientWidth reads force layout.
    const cw = container.clientWidth || window.innerWidth, ch = container.clientHeight || window.innerHeight;
    if (scanAnim > 0) scanAnim = Math.max(0, scanAnim - dt * 2.6);
    if (scanFailT > 0) { scanFailT = Math.max(0, scanFailT - dt); if (scanFailT === 0) screenDirty = true; }
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) scanToast.classList.add('hidden'); }

    // Puppy Lab is an isolated view: no specimen picking, tooltips or reticles over it.
    if (typeof puppyLabIsOpen === 'function' && puppyLabIsOpen()) {
      if (focus) releaseFocus();
      if (!scanTip.classList.contains('hidden')) scanTip.classList.add('hidden');
      hoverSpec = null;
      if (renderer.domElement.style.cursor) renderer.domElement.style.cursor = '';
      return;
    }

    if (focus) {
      if (focus.mode === 'orbit' && isFPS) releaseFocus();
      else if (focus.mode === 'fps' && !isFPS) releaseFocus();
    }
    let live = null;
    if (focus) {
      const spec = focus.spec;
      live = specLivePos(spec, _live);
      if (focus.scanT < 1) {
        focus.scanT = Math.min(1, focus.scanT + dt / 0.6);
        const pct = Math.round(focus.scanT * 100);
        // Writes only when the integer percent moved — was every frame.
        if (pct !== focus._lastPct) {
          focus._lastPct = pct;
          scanEls.progress.style.width = pct + '%';
          scanEls.live.textContent = 'BIO-SCANNER · ANALYZING ' + pct + '%';
          scanReticleTag.textContent = 'ANALYZING ' + pct + '%';
          screenDirty = true;
        }
        if (focus.scanT >= 1) onScanComplete();
      }
      if (focus.mode === 'orbit') {
        if (focus.t < 1) {
          focus.t = Math.min(1, focus.t + dt / focus.dur);
          const e = 1 - Math.pow(1 - focus.t, 3);
          _desired.copy(live).add(focus.oOffset);
          camera.position.lerpVectors(focus.oStartPos, _desired, e);
          orbitControls.target.lerpVectors(focus.oStartTgt, live, e);
        } else {
          _delta.copy(live).sub(focus.lastPos);
          camera.position.add(_delta);
          orbitControls.target.copy(live);
        }
        camera.lookAt(orbitControls.target);
      } else {
        // FPS scanner aim-lock: steer yaw/pitch onto the live specimen
        _fwd.copy(live).sub(camera.position);
        const len = _fwd.length();
        if (len > 95) { showToast('Target out of tracking range', 'warn'); releaseFocus(); }
        else {
          _fwd.multiplyScalar(1 / Math.max(0.001, len));
          const yawT = Math.atan2(-_fwd.x, -_fwd.z);
          const pitchT = clampN(Math.asin(clampN(_fwd.y, -1, 1)), -1.42, 1.42);
          focus.t = Math.min(1, focus.t + dt / focus.dur);
          const k = 1 - Math.exp(-dt * lerp(8, 36, focus.t));
          player.yaw = lerpAngle(player.yaw, yawT, k);
          player.pitch = lerp(player.pitch, pitchT, k);
          updateFPSCameraOrientation();
        }
      }
      if (focus) focus.lastPos.copy(live);
    }

    // Reticle brackets + telemetry
    if (focus) {
      const spec = focus.spec;
      const w = cw, h = ch;
      camera.updateMatrixWorld();
      _mv.copy(live).applyMatrix4(camera.matrixWorldInverse);
      const dist = _mv.length();
      _clip.copy(_mv).applyMatrix4(camera.projectionMatrix);
      const onScreen = _mv.z < -0.05 && _clip.x > -1.08 && _clip.x < 1.08 && _clip.y > -1.08 && _clip.y < 1.08;
      if (onScreen) {
        const fovK = _getFovK(h);
        let rpx = (spec.radius / Math.max(0.25, dist)) * fovK;
        rpx = clampN(rpx, 30, Math.min(w, h) * 0.42);
        // Cache the rounded values — write style only when they actually change.
        const rw = (rpx * 2).toFixed(1), rl = ((_clip.x * 0.5 + 0.5) * w).toFixed(1), rt = ((-_clip.y * 0.5 + 0.5) * h).toFixed(1);
        const rc = scanReticle._wcache || (scanReticle._wcache = {});
        if (rc.w !== rw) { rc.w = rw; scanReticle.style.width = rw + 'px'; scanReticle.style.height = rw + 'px'; }
        if (rc.l !== rl) { rc.l = rl; scanReticle.style.left = rl + 'px'; }
        if (rc.t !== rt) { rc.t = rt; scanReticle.style.top = rt + 'px'; }
        if (scanReticle.classList.contains('hidden')) scanReticle.classList.remove('hidden');
        if (scanReticle.style.opacity !== '1') scanReticle.style.opacity = '1';
      } else {
        if (scanReticle.style.opacity !== '0') scanReticle.style.opacity = '0';
      }
      telemetryAcc += dt;
      if (telemetryAcc > 0.12) {
        telemetryAcc = 0;
        scanEls.telemetry.textContent = 'RANGE ' + dist.toFixed(dist < 10 ? 1 : 0) + ' m · ' + (spec.mover ? 'MOVING' : 'STATIONARY');
      }
    }

    // Scanner viewmodel pulse + screen
    if (scannerModel.visible) {
      const pulse = 1 + 0.15 * scanAnim + 0.032 * Math.sin(time * 8.5);
      for (let i = 0; i < scannerRingParts.length; i++) {
        const part = scannerRingParts[i];
        part.scale.setScalar(pulse * (part.userData.baseScale || 1));
      }
      const haloMat = scannerModel.userData.haloMat;
      if (haloMat) haloMat.opacity = 0.46 + 0.07 * Math.sin(time * 2.1) + 0.28 * scanAnim;
      screenAcc += dt;
      if (screenDirty || screenAcc > 0.085) {
        screenAcc = 0; screenDirty = false;
        drawScannerScreen(time, live ? live.distanceTo(camera.position) : 0);
      }
    }

    // Aim / hover preview + tooltip
    let cand = null, candScan = false, candRelease = false;
    if (isFPS) {
      if (currentWeapon === 'scanner' && pointerLocked) {
        const hit = pickSpecimen(0, 0, 30);
        if (hit && hit.dist <= SCAN_RANGE) {
          cand = hit.spec; candScan = true;
          candRelease = !!(focus && focus.mode === 'fps' && focus.spec === hit.spec);
          // While locked onto a different specimen, don't preview overlapping targets.
          if (focus && focus.mode === 'fps' && !candRelease) cand = null;
        }
      }
    } else if (hoverActive && pdId < 0) {
      const hit = pickSpecimen(hoverNdc.x, hoverNdc.y, 15);
      if (hit) {
        cand = hit.spec;
        // Hovering the already-focused specimen offers the click-again unlock.
        candRelease = !!(focus && focus.mode === 'orbit' && focus.spec === hit.spec);
      }
    }
    if (cand !== hoverSpec || candScan !== hoverScanMode || candRelease !== hoverRelease) {
      hoverSpec = cand; hoverScanMode = candScan; hoverRelease = candRelease;
      if (cand) {
        scanTipAction.textContent = candRelease ? 'CLICK TO RELEASE' : (candScan ? 'CLICK TO SCAN' : 'CLICK TO FOCUS');
        scanTipName.textContent = cand.label;
        scanTipMeta.textContent = cand.data.kind + ' · ' + cand.data.group + ' · ' + cand.data.sci;
        scanTip.classList.remove('hidden');
      } else scanTip.classList.add('hidden');
    }
    if (cand) {
      if (candScan) {
        scanTip.style.left = (cw * 0.5 + 34) + 'px'; scanTip.style.top = (ch * 0.5 + 26) + 'px';
      } else {
        let tx = hoverClient.x + 16, ty = hoverClient.y + 18;
        if (tx > cw - 260) tx = Math.max(8, hoverClient.x - 256);
        if (ty > ch - 76) ty = hoverClient.y - 62;
        scanTip.style.left = tx + 'px'; scanTip.style.top = ty + 'px';
      }
    }
    if (!isFPS) {
      const want = cand ? 'pointer' : '';
      if (renderer.domElement.style.cursor !== want) renderer.domElement.style.cursor = want;
    }
  }

  // ---- Input wiring -------------------------------------------------------
  function onWeaponSelect(w) {
    scannerModel.visible = (w === 'scanner');
    screenDirty = true;
    if (focus && focus.mode === 'fps' && w !== 'scanner') releaseFocus();
  }

  _hmrOn(renderer.domElement, 'pointerdown', e => {
    if (puppyLabIsOpen() || isFPS || (e.pointerType === 'mouse' && e.button !== 0)) return;
    pdId = e.pointerId; pdX = e.clientX; pdY = e.clientY;
  });
  _hmrOn(renderer.domElement, 'pointerup', e => {
    if (puppyLabIsOpen()) { pdId = -1; return; }
    if (pdId !== e.pointerId) return;
    pdId = -1;
    if (isFPS || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (Math.hypot(e.clientX - pdX, e.clientY - pdY) > 7) return; // dragged, not clicked
    const r = renderer.domElement.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = -((e.clientY - r.top) / r.height) * 2 + 1;
    const hit = pickSpecimen(nx, ny, 16);
    if (hit) {
      // Clicking the locked specimen again releases the camera lock.
      if (focus && focus.mode === 'orbit' && focus.spec === hit.spec) { releaseFocus(); return; }
      scanAnim = 1; screenDirty = true; focusSpecimen(hit.spec, 'orbit');
    }
  });
  _hmrOn(renderer.domElement, 'pointercancel', e => { if (pdId === e.pointerId) pdId = -1; });
  _hmrOn(renderer.domElement, 'pointermove', e => {
    if (puppyLabIsOpen()) return;
    const r = renderer.domElement.getBoundingClientRect();
    hoverActive = true;
    hoverClient.x = e.clientX - r.left; hoverClient.y = e.clientY - r.top;
    hoverNdc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    hoverNdc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  });
  _hmrOn(renderer.domElement, 'pointerleave', () => { if (!puppyLabIsOpen()) hoverActive = false; });

  _hmrOn(window, 'keydown', e => {
    if (puppyLabIsOpen()) return;
    if (e.code === 'Digit1') selectWeapon('scanner');
    else if (e.code === 'Escape' && !isFPS) releaseFocus();
  });
  _hmrOn(document, 'pointerlockchange', () => {
    if (!pointerLocked && focus && focus.mode === 'fps' && !window.__fpsMouseFree) releaseFocus();
  });
  _hmrOn(orbitControls, 'start', () => {
    if (focus && focus.mode === 'orbit' && focus.t < 1) focus.t = 1;
  });
  const btnModeToggleEl = document.getElementById('btn-mode-toggle');
  if (btnModeToggleEl) _hmrOn(btnModeToggleEl, 'click', () => releaseFocus());
  document.querySelectorAll('.loc-btn').forEach(b => _hmrOn(b, 'click', () => releaseFocus()));
  _hmrOn(scanEls.close, 'click', () => releaseFocus());

  function _disposeVivariumInstance() {
    // Stop procedural ambience (clears its internal timer)
    try { if (puppySoundEngine) puppySoundEngine.stop(); } catch (err) {}
    try { puppySoundEngine = null; } catch (err) {}
    try { if (cycle) cycle.on = false; } catch (err) {}
    _hmrOffAll();
    // Remove & dispose scene roots created by this module
    try { scene.remove(vivSpin); } catch (err) {}
    try { if (puppyRoot.parent) puppyRoot.parent.remove(puppyRoot); } catch (err) {}
    try { if (labGroup && labGroup.parent) labGroup.parent.remove(labGroup); } catch (err) {}
    try { disposeObject3D(vivSpin); } catch (err) {}
    try { disposeObject3D(puppyRoot); } catch (err) {}
    try { if (labGroup) disposeObject3D(labGroup); } catch (err) {}
  }
  registerHmrModule('Vivarium', { update, dispose: _disposeVivariumInstance, sharedUniforms: null });

  // Debug / test handle for the specimen registry and scanner state.
  window.__vivariumScanner = {
    fire: scannerFire, onSelect: onWeaponSelect, specimens: SPECIMENS,
    focusSpecimen: focusSpecimen, release: releaseFocus, pick: pickSpecimen,
    state: function () {
      return {
        focus: focus ? { id: focus.spec.id, key: focus.spec.key, label: focus.spec.label, mode: focus.mode, scanT: focus.scanT, locked: !!focus.locked } : null,
        weapon: currentWeapon, hover: hoverSpec ? hoverSpec.label : null, failT: scanFailT
      };
    }
  };
  // Bio-Scanner is the default equipped FPS tool: sync the viewmodel, HUD pill and label.
  selectWeapon('scanner');

  // Wire the live references the procedural puppy face layer needs from this
  // module's scope so puppyProc.apply never reads an undefined variable once
  // the rigged GLB decodes (they are module-scoped here, not globals).
  puppyProc.ctx = {
    puppyRoot, puppyLab, puppy, puppyMixer,
    puppyStartBarkClip
  };


  injectDistanceFog(vivSpin);

  return update;
})();
