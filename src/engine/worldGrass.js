// Open-world procedural grass ported from cek_open-world.html.
// Wraps three thin, dense LOD rings around cameraPosition.xz (no spotlight
// offset) and culls blades using real clip-space view-frustum culling.
import { scene } from './renderer.js';
import { WORLD_DATA } from './worldData.js';
import { solidBoxes, treeKeepouts, grassClear } from './world.js';
import {
  PUPPY,
  VIVARIUM,
  VIV_RADII,
  inBuilding,
  inChemLab,
  inZone,
  isCampusArea,
  onHardscape,
  onRoad,
} from '../world/layout.js';
import { CEK_COMMON, cekUniforms, cekHeadlightUniforms } from './cekShader.js';
import { recycleHmrModule } from './hmrState.js';

const NOISE_GLSL = `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
`;

const grassV = `
attribute vec4 aOff;
uniform float uTime, uWind, uRain, uHMax;
uniform sampler2D uData;
uniform vec2 uDataMin, uDataSize;
uniform sampler2D uCampusMask;
uniform vec2 uCampusMin, uCampusMax;
uniform vec3 uPuppy, uFocus;
uniform float uBladeHeight, uBladeWidth, uBladeLean, uTipBrightness;
uniform vec3 uColorDark, uColorTip;
varying vec3 vWorldPos;
varying vec3 vNormalW;
varying vec3 vColor;
varying float vHeight;
varying float vClump;
varying float vFade;
${NOISE_GLSL}

float heightAt(vec2 w) {
  vec2 uv = clamp((w - uDataMin) / uDataSize, vec2(0.0), vec2(1.0));
  float sr = texture2D(uData, uv).r * 2.0 - 1.0;
  return sign(sr) * sr * sr * uHMax;
}

void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);

  // Camera-relative wrap with a coarse snap to kill sub-pixel "swimming".
  // Snapping ctr to 2 m increments makes the wrap boundary jump visibly only
  // when the camera crosses a snap cell, and the smooth radial dither hides it.
  float halfG = GR * 0.5;
  vec2 ctr = floor(cameraPosition.xz / 2.0) * 2.0;
  vec2 o = mod(aOff.xy * GR - ctr, GR) - halfG + ctr;

  // Organic world-space scattering (no grid rows).
  o += vec2(noise2(o * 0.24) - 0.5, noise2(o * 0.23 + 19.3) - 0.5) * 1.9
     + (vec2(hash12(aOff.xy * 41.0), hash12(aOff.zw * 57.0)) - 0.5) * 1.25;

  float d = length(o - ctr);

  // Radial ring fades. Boundaries overlap adjacent rings; blades stay full
  // size and are dissolved per-fragment with a screen-door dither (same
  // technique as the tree LOD cross-fade), never shrunk.
#ifdef RING_NEAR
  float fade = 1.0 - smoothstep(22.0, GR * 0.48, d);
#elif defined(RING_MID)
  float fade = smoothstep(14.0, 34.0, d) * (1.0 - smoothstep(GR * 0.38, GR * 0.485, d));
#else
  float fade = smoothstep(48.0, 88.0, d) * (1.0 - smoothstep(GR * 0.40, GR * 0.485, d));
#endif
  if (fade <= 0.008) return;
  vFade = fade;

  vec2 duv = clamp((o - uDataMin) / uDataSize, vec2(0.0), vec2(1.0));
  vec4 dat = texture2D(uData, duv);
  float sr = dat.r * 2.0 - 1.0;
  float th = sign(sr) * sr * sr * uHMax;

  // Real view-frustum culling (with padding for blade height/wind and near plane).
  vec4 baseClip = projectionMatrix * viewMatrix * vec4(o.x, th, o.y, 1.0);
  if (baseClip.w < -2.0) return;
  if (baseClip.w > 0.1) {
    float padX = baseClip.w * 1.15 + 2.0;
    float padY = baseClip.w * 1.15 + 2.0;
    if (abs(baseClip.x) > padX || baseClip.y > padY || baseClip.y < -baseClip.w * 1.35 - 2.0) {
      return;
    }
  }

  float mask = dat.g;

  // High-resolution campus lawn mask inside the compound walls.
  float inCampus = step(uCampusMin.x, o.x) * step(o.x, uCampusMax.x)
                 * step(uCampusMin.y, o.y) * step(o.y, uCampusMax.y);
  vec2 cuv = clamp((o - uCampusMin) / (uCampusMax - uCampusMin), vec2(0.0), vec2(1.0));
  float cm = step(0.5, texture2D(uCampusMask, cuv).r);
  mask = mix(mask, cm, inCampus);

  // Soft edge transition: a few sparse, taller tufts just outside the lawn
  // line (e.g. at the white wall base) fray the straight geometric cutoff.
  float fringe = 1.0;
  if (inCampus > 0.5 && cm < 0.5) {
    vec2 euv = vec2(1.7 / (uCampusMax.x - uCampusMin.x), 1.7 / (uCampusMax.y - uCampusMin.y));
    float nearLawn = max(
      max(texture2D(uCampusMask, cuv + vec2(euv.x, 0.0)).r,
          texture2D(uCampusMask, cuv - vec2(euv.x, 0.0)).r),
      max(texture2D(uCampusMask, cuv + vec2(0.0, euv.y)).r,
          texture2D(uCampusMask, cuv - vec2(0.0, euv.y)).r));
    if (nearLawn < 0.5) return;
    if (hash12(aOff.xy * 61.0 + aOff.zw * 17.0) > 0.30) return;
    mask = 1.0;
    fringe = 1.5;
  }

  float puppyD = length(o - uPuppy.xy);
  mask *= smoothstep(uPuppy.z * 0.35, uPuppy.z * 1.45, puppyD);
  if (mask <= 0.01) return;

  float e = 2.2;
  vec3 nrm = normalize(vec3(
    heightAt(o - vec2(e, 0.0)) - heightAt(o + vec2(e, 0.0)),
    2.0 * e,
    heightAt(o - vec2(0.0, e)) - heightAt(o + vec2(0.0, e))
  ));
  float ny = nrm.y;

  float cl = noise2(o * 0.09) * 0.62 + noise2(o * 0.24 + 4.7) * 0.38;
  float fineCl = noise2(o * 0.34 + 7.1);
  float zone = smoothstep(0.50, 0.74, noise2(o * 0.045 + 17.0) * 0.68 + noise2(o * 0.11 + 3.1) * 0.32);
  float r = hash12(aOff.xy * 91.0);
  float r2 = hash12(aOff.zw * 37.0);
  float rH = hash12(aOff.xy * 131.0 + aOff.zw * 19.0);
  float rice = step(th, 1.9);

  float fl = step(0.955, r) * step(0.46, noise2(o * 0.08 + 5.0));
  float head = max(fl, zone * step(0.78, r)) * (1.0 - rice) * (1.0 - inCampus);
  float gnd = step(-104.0, o.x) * step(o.x, -28.0) * step(-150.0, o.y) * step(o.y, -42.0);

  float patchVar = mix(0.55, 1.60, smoothstep(0.2, 0.82, cl * 0.72 + fineCl * 0.28));
  float wildSpike = step(0.84, rH) * 0.34;
  float baseH = (0.145 + aOff.w * 0.31 + wildSpike * 0.90) * patchVar * (1.0 + zone * 0.85) * (1.0 + head * 0.22);
  float H = mix(baseH, 0.50 + aOff.w * 0.28, rice) * HF * fringe
          * step(1.15, th) * smoothstep(0.16, 0.40, ny) * mask * (0.84 + 0.26 * uWind)
          * (1.0 - inCampus * 0.20) * (1.0 - gnd * 0.34);
  H *= uBladeHeight;
  if (H < 0.015) return;

  // Razor-thin in FPS/driving; only slightly wider from high overhead views.
  // Embed the root deeper as the ground slopes away: each blade is anchored
  // at one point, so on a slope the downhill side hangs in the air. Scaling
  // the embed by (1 - ny) keeps blades rooted on banks and steep ground.
  float rootDepth = 0.06 + (1.0 - ny) * 1.15;
  vec3 basePos = vec3(o.x, th - rootDepth, o.y);
  vec3 toCam = cameraPosition - basePos;
  float dist3 = length(toCam);
  vec3 V = dist3 > 0.001 ? toCam / dist3 : vec3(0.0, 1.0, 0.0);
  float topDown = smoothstep(0.50, 0.92, abs(V.y)) * smoothstep(28.0, 70.0, dist3);

  float a = aOff.z * 6.2831853;
  float y = position.y;
  vec3 s = vec3(cos(a), 0.0, sin(a));
  vec3 f = vec3(-s.z, 0.0, s.x);
  float wind = noise2(o * 0.06 - uTime * vec2(0.7, 0.35));
  float lean = (0.08 + r2 * r2 * 0.58 + zone * 0.12 + rice * 0.12 + topDown * 0.28) * uBladeLean;
  float push = (0.25 + 0.55 * wind) * (0.65 + uRain * 1.2) + 0.03 * sin(uTime * 2.2 + aOff.z * 20.0);
  push *= 0.55 + uWind * 0.85;
  float bend = y * y;
  float wid = WID * uBladeWidth * mix(1.0, 1.75, topDown) * (0.74 + 0.58 * r2) * (1.0 - zone * 0.12);

  vec3 p = basePos
         + s * position.x * wid
         + (f * lean + vec3(0.8, 0.0, 0.4) * push) * bend * H;
  p.y += H * y * (1.0 - 0.28 * (lean + push * 0.5) * y);

  vec3 tint = mix(uColorDark, uColorTip, hash12(aOff.yz * 53.0));
  tint = mix(tint, vec3(0.21, 0.16, 0.06), zone * (0.45 + 0.45 * r2));
  tint = mix(tint, vec3(0.12, 0.175, 0.048), rice);
  vec3 alb = tint * (0.32 + uTipBrightness * y);
  if (head > 0.5 && y > 0.6) {
    float c = noise2(o * 0.11 + 40.0);
    alb = c < 0.48 ? vec3(0.32, 0.30, 0.20)
        : (c < 0.78 ? vec3(0.34, 0.27, 0.11) : vec3(0.22, 0.20, 0.14));
  }

  vColor = alb;
  vWorldPos = p;
  vNormalW = normalize(mix(nrm, vec3(f.x * 0.5, 1.0, f.z * 0.5), 0.34));
  vHeight = y;
  vClump = 0.82 + 0.18 * cl;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const grassF = `
uniform float uRain, uTime;
uniform float uRootAOStrength, uRootAOHeight, uBackscatter, uBackPower, uGustContrast;
varying vec3 vWorldPos;
varying vec3 vNormalW;
varying vec3 vColor;
varying float vHeight;
varying float vClump;
varying float vFade;
${NOISE_GLSL}
${CEK_COMMON}
void main() {
  // Screen-door dither, identical in spirit to the tree LOD cross-fade:
  // opaque blades dissolve stochastically at ring boundaries instead of
  // fading to shorter/transparent geometry.
  if (vFade < hash12(vWorldPos.xz * 2.7 + vWorldPos.y * 1.3)) discard;
  vec3 alb = vColor * vClump;
  // Rolling wind-gust ripples: a slow low-frequency light/dark wave
  // drifting across the whole field.
  float gust = noise2(vWorldPos.xz * 0.013 - vec2(uTime * 0.060, uTime * 0.037));
  gust = smoothstep(0.30, 0.82, gust);
  alb *= (1.0 - uGustContrast * 0.75) + uGustContrast * gust;
  vec3 N = normalize(vNormalW);
  vec3 c = cekLight(alb, N, 1.0) * (0.45 + 0.55 * vHeight) + cekHeadlight(alb, vWorldPos, N) * (0.35 + 0.65 * vHeight);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(uCekSunDir);
  float viewSun = dot(V, L);
  float directBack = pow(max(viewSun, 0.0), uBackPower);
  float sideTrans = pow(max(viewSun * 0.55 + 0.45, 0.0), 2.4) * 0.48;
  float bladeFace = max(dot(normalize(vec3(N.x, 0.35, N.z)), L), 0.0) * 0.45;
  float sunGlow = min((directBack + sideTrans + bladeFace) * uBackscatter, 0.90);
  c += alb * uCekSunCol * sunGlow * vHeight;
  // Root contact AO: the base of each blade sits deep in shaded laterite soil.
  c *= (1.0 - uRootAOStrength) + uRootAOStrength * smoothstep(0.0, uRootAOHeight, vHeight);
  gl_FragColor = vec4(cekFinish(cekFog(c, vWorldPos)), 1.0);
}
`;

function bladeGeometry(segs) {
  const pos = [], idx = [];
  for (let j = 0; j <= segs; j++) {
    const y = j / segs;
    const w = 1 - 0.94 * y * y;
    pos.push(-0.5 * w, y, 0, 0.5 * w, y, 0);
  }
  for (let j = 0; j < segs; j++) {
    const a = j * 2;
    idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

function bakeCampusMask() {
  const MIN_X = -277, MAX_X = 38, MIN_Z = -72, MAX_Z = 138;
  const SIZE_X = MAX_X - MIN_X, SIZE_Z = MAX_Z - MIN_Z;
  const PX = 2, W = SIZE_X * PX, H = SIZE_Z * PX;
  const blocked = (x, z) => {
    if (!isCampusArea(x, z)) return true;
    if (onRoad(x, z, 0.5)) return true;
    if (onHardscape(x, z, 0.4)) return true;
    if (inBuilding(x, z, 0.7) || inChemLab(x, z, 0.6)) return true;
    if (
      inZone(x, z, 'small', 0.3) ||
      inZone(x, z, 'yard', 0.3) ||
      inZone(x, z, 'court', 0.3) ||
      inZone(x, z, 'fore', 0.3)
    ) return true;
    const ex = (x - VIVARIUM.x) / (VIV_RADII.x + 1.4);
    const ez = (z - VIVARIUM.z) / (VIV_RADII.z + 1.4);
    if (ex * ex + ez * ez < 1) return true;
    for (const b of solidBoxes) {
      if (x > b.minX - 0.55 && x < b.maxX + 0.55 && z > b.minZ - 0.55 && z < b.maxZ + 0.55) return true;
    }
    for (const t of treeKeepouts) {
      const dx = x - t.x, dz = z - t.z, rr = t.r + 0.22;
      if (dx * dx + dz * dz < rr * rr) return true;
    }
    for (const c of grassClear) {
      if (c.rx !== undefined) {
        const dx = (x - c.x) / (c.rx + 0.25), dz = (z - c.z) / (c.rz + 0.25);
        if (dx * dx + dz * dz < 1) return true;
      } else if (x > c.minX - 0.22 && x < c.maxX + 0.22 && z > c.minZ - 0.22 && z < c.maxZ + 0.22) {
        return true;
      }
    }
    return false;
  };
  const data = new Uint8Array(W * H * 4);
  for (let iz = 0; iz < H; iz++) {
    const z = MIN_Z + (iz + 0.5) / PX;
    for (let ix = 0; ix < W; ix++) {
      const x = MIN_X + (ix + 0.5) / PX;
      const k = (iz * W + ix) * 4;
      const v = blocked(x, z) ? 0 : 255;
      data[k] = v; data[k + 1] = v; data[k + 2] = v; data[k + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = false;
  tex.flipY = false;
  tex.needsUpdate = true;
  return { tex, minX: MIN_X, minZ: MIN_Z, maxX: MAX_X, maxZ: MAX_Z };
}

// ---------------------------------------------------------------------------
// [Grass Dev] live-tuning overlay: vanilla DOM, zero dependencies. Toggles with
// G / F2 or the header button. Starts collapsed. Writes straight into the
// shared grass uniforms (all three LOD rings read the same object) so changes
// apply at 60 FPS with no material rebuilds. destroy() removes the DOM +
// hotkey for HMR.
// ---------------------------------------------------------------------------
function initGrassDevPanel(uniforms) {
  const NUM_PARAMS = [
    { key: 'uBladeHeight',    label: 'Blade Height',    min: 0.5,  max: 1.8,  step: 0.01,  def: 1.06, fmt: 2 },
    { key: 'uBladeWidth',     label: 'Blade Width',     min: 0.5,  max: 1.8,  step: 0.01,  def: 0.94, fmt: 2 },
    { key: 'uBladeLean',      label: 'Blade Lean',      min: 0.2,  max: 2.0,  step: 0.01,  def: 1.0,  fmt: 2 },
    { key: 'uRootAOStrength', label: 'Root AO Strength',min: 0.0,  max: 0.95, step: 0.01,  def: 0.72, fmt: 2 },
    { key: 'uRootAOHeight',   label: 'Root AO Height',  min: 0.05, max: 0.5,  step: 0.005, def: 0.16, fmt: 3 },
    { key: 'uTipBrightness',  label: 'Tip Brightness',  min: 0.4,  max: 2.0,  step: 0.01,  def: 1.12, fmt: 2 },
    { key: 'uBackscatter',    label: 'Backscatter',     min: 0.0,  max: 2.0,  step: 0.01,  def: 0.85, fmt: 2 },
    { key: 'uBackPower',      label: 'Back Power',      min: 1.5,  max: 10.0, step: 0.05,  def: 4.0,  fmt: 2 },
    { key: 'uGustContrast',   label: 'Gust Contrast',   min: 0.0,  max: 0.45, step: 0.005, def: 0.16, fmt: 3 },
  ];
  const COL_PARAMS = [
    { key: 'uColorDark', label: 'Dark Tint (base)', def: '#0b1a09' },
    { key: 'uColorTip',  label: 'Tip Tint (warm)',  def: '#1e260c' },
  ];
  const CSS_ID = 'grass-dev-panel-css';
  const PANEL_ID = 'grass-dev-panel';
  if (document.getElementById(CSS_ID)) document.getElementById(CSS_ID).remove();
  if (document.getElementById(PANEL_ID)) document.getElementById(PANEL_ID).remove();

  const css = document.createElement('style');
  css.id = CSS_ID;
  css.textContent = [
    '#grass-dev-panel{position:fixed;top:52px;left:12px;width:250px;z-index:9999;font-size:11px;',
    'font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#cfe3c8;',
    'background:rgba(10,16,12,0.82);border:1px solid rgba(150,190,140,0.35);border-radius:8px;',
    'backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);box-shadow:0 8px 28px rgba(0,0,0,0.45);',
    'overflow:hidden;user-select:none;display:none;}#grass-dev-panel.gdp-open{display:block;}',
    '#grass-dev-panel .gdp-head{display:flex;align-items:center;justify-content:space-between;width:100%;',
    'padding:5px 9px;background:rgba(24,36,26,0.9);border:0;border-bottom:1px solid rgba(150,190,140,0.22);',
    'color:#a8d89a;font:inherit;font-weight:700;letter-spacing:0.08em;cursor:pointer;text-align:left;}',
    '#grass-dev-panel .gdp-head:hover{background:rgba(34,50,37,0.95);color:#cdf0bf;}',
    '#grass-dev-panel .gdp-head .gdp-caret{transition:transform 0.15s ease;}',
    '#grass-dev-panel.gdp-open .gdp-caret{transform:rotate(90deg);}',
    '#grass-dev-panel .gdp-body{display:none;padding:8px 9px 9px;max-height:62vh;overflow-y:auto;}',
    '#grass-dev-panel.gdp-open .gdp-body{display:block;}',
    '#grass-dev-panel .gdp-row{display:grid;grid-template-columns:86px 1fr 34px;gap:6px;align-items:center;margin:4px 0;}',
    '#grass-dev-panel .gdp-row label{color:#9db893;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '#grass-dev-panel input[type=range]{width:100%;height:14px;accent-color:#8fce7c;cursor:pointer;background:transparent;}',
    '#grass-dev-panel .gdp-val{color:#e8f4e0;text-align:right;font-size:10px;}',
    '#grass-dev-panel .gdp-color-row{display:grid;grid-template-columns:86px 1fr 52px;gap:6px;align-items:center;margin:6px 0;}',
    '#grass-dev-panel input[type=color]{width:100%;height:20px;padding:0;border:1px solid rgba(150,190,140,0.4);border-radius:4px;background:#141c14;cursor:pointer;}',
    '#grass-dev-panel .gdp-hex{color:#e8f4e0;font-size:10px;text-align:right;}',
    '#grass-dev-panel .gdp-foot{display:flex;gap:6px;margin-top:8px;padding-top:7px;border-top:1px solid rgba(150,190,140,0.22);}',
    '#grass-dev-panel button.gdp-btn{flex:1;padding:4px 6px;font:inherit;font-size:10px;font-weight:700;letter-spacing:0.05em;',
    'color:#dff2d2;background:rgba(46,74,44,0.85);border:1px solid rgba(150,210,130,0.4);border-radius:5px;cursor:pointer;}',
    '#grass-dev-panel button.gdp-btn:hover{background:rgba(63,99,60,0.95);}',
    '#grass-dev-panel button.gdp-btn.gdp-flash{background:#5d8a52;color:#ffffff;}',
  ].join('');
  document.head.appendChild(css);

  const panel = document.createElement('div');
  panel.id = PANEL_ID;
  panel.innerHTML =
    '<button type="button" class="gdp-head" title="Toggle Grass Dev overlay (G / F2)">' +
      '<span>[Grass Dev]</span><span class="gdp-caret">&#9656;</span>' +
    '</button>' +
    '<div class="gdp-body">' +
      NUM_PARAMS.map(p =>
        '<div class="gdp-row"><label for="gdp-' + p.key + '">' + p.label + '</label>' +
        '<input id="gdp-' + p.key + '" type="range" min="' + p.min + '" max="' + p.max + '" step="' + p.step + '" value="' + p.def + '">' +
        '<span class="gdp-val" id="gdp-v-' + p.key + '">' + p.def.toFixed(p.fmt) + '</span></div>'
      ).join('') +
      COL_PARAMS.map(p =>
        '<div class="gdp-color-row"><label for="gdp-' + p.key + '">' + p.label + '</label>' +
        '<input id="gdp-' + p.key + '" type="color" value="' + p.def + '">' +
        '<span class="gdp-hex" id="gdp-h-' + p.key + '">' + p.def + '</span></div>'
      ).join('') +
      '<div class="gdp-foot">' +
        '<button type="button" class="gdp-btn" id="gdp-copy">Copy JSON</button>' +
        '<button type="button" class="gdp-btn" id="gdp-reset">Reset</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(panel);

  const headBtn = panel.querySelector('.gdp-head');
  const setOpen = open => panel.classList.toggle('gdp-open', open);
  const toggle = () => setOpen(!panel.classList.contains('gdp-open'));
  headBtn.addEventListener('click', toggle);

  // Wire sliders -> uniforms (direct value writes, no rebuilds).
  const sliderEls = {};
  for (const p of NUM_PARAMS) {
    const el = panel.querySelector('#gdp-' + p.key);
    const out = panel.querySelector('#gdp-v-' + p.key);
    sliderEls[p.key] = { el, out, p };
    el.addEventListener('input', () => {
      const v = parseFloat(el.value);
      uniforms[p.key].value = v;
      out.textContent = v.toFixed(p.fmt);
    });
  }
  const colorEls = {};
  for (const p of COL_PARAMS) {
    const el = panel.querySelector('#gdp-' + p.key);
    const out = panel.querySelector('#gdp-h-' + p.key);
    colorEls[p.key] = { el, out, p };
    el.addEventListener('input', () => {
      uniforms[p.key].value.set(el.value);
      out.textContent = el.value;
    });
  }

  const buildSnippet = () => {
    const lines = ['// worldGrass.js — tuned with the [Grass Dev] overlay'];
    for (const p of NUM_PARAMS) lines.push('  ' + p.key + ': ' + Number(uniforms[p.key].value).toFixed(p.fmt) + ',');
    for (const p of COL_PARAMS) {
      const c = uniforms[p.key].value;
      const hex = '#' + [c.r, c.g, c.b].map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
      lines.push('  ' + p.key + ": new THREE.Color('" + hex + "'),");
    }
    return '{\n' + lines.join('\n') + '\n}';
  };

  const copyBtn = panel.querySelector('#gdp-copy');
  copyBtn.addEventListener('click', async () => {
    const text = buildSnippet();
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); ok = true; }
    } catch (err) { ok = false; }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      } catch (err) { ok = false; }
    }
    copyBtn.textContent = ok ? 'Copied!' : 'Copy failed';
    copyBtn.classList.add('gdp-flash');
    setTimeout(() => { copyBtn.textContent = 'Copy JSON'; copyBtn.classList.remove('gdp-flash'); }, 1200);
  });

  panel.querySelector('#gdp-reset').addEventListener('click', () => {
    for (const p of NUM_PARAMS) {
      uniforms[p.key].value = p.def;
      sliderEls[p.key].el.value = String(p.def);
      sliderEls[p.key].out.textContent = p.def.toFixed(p.fmt);
    }
    for (const p of COL_PARAMS) {
      uniforms[p.key].value.set(p.def);
      colorEls[p.key].el.value = p.def;
      colorEls[p.key].out.textContent = p.def;
    }
  });

  const onKeyDown = e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code !== 'KeyG' && e.code !== 'F2') return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) {
      if (e.code !== 'F2') return;
    }
    e.preventDefault();
    toggle();
  };
  window.addEventListener('keydown', onKeyDown);

  // Stay out of the way on load: collapsed by default.
  setOpen(false);

  return {
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      if (panel.parentNode) panel.parentNode.removeChild(panel);
      if (css.parentNode) css.parentNode.removeChild(css);
    },
  };
}

export function initWorldGrass(sharedUniforms) {
  // Tear down the previous instance (meshes, dev panel, keydown listener) before rebuilding.
  if (window.__campusWorldGrass && window.__campusWorldGrass.dispose) { try { window.__campusWorldGrass.dispose(); } catch (err) {} }
  const mobile = (window.matchMedia && window.matchMedia('(pointer:coarse)').matches) ||
    (typeof navigator !== 'undefined' && (
      (navigator.hardwareConcurrency || 8) <= 4 ||
      (navigator.deviceMemory && navigator.deviceMemory <= 4)
    ));
  const campus = bakeCampusMask();
  const uniforms = {
    uTime: sharedUniforms.uTime,
    uWind: sharedUniforms.uWind,
    uRain: sharedUniforms.uRain,
    uSunDir: sharedUniforms.uSunDir,
    uSunCol: sharedUniforms.uSunCol,
    uHemiSky: sharedUniforms.uHemiSky,
    uHemiGnd: sharedUniforms.uHemiGnd,
    uFogColor: sharedUniforms.uFogColor,
    uFogDensity: sharedUniforms.uFogDensity,
    uExposure: sharedUniforms.uExposure,
    uNight: sharedUniforms.uNight,
    uShadowMap: sharedUniforms.uShadowMap,
    uShadowMatrix: sharedUniforms.uShadowMatrix,
    uShadowSize: sharedUniforms.uShadowSize,
    uShadowBias: sharedUniforms.uShadowBias,
    uShadowOn: sharedUniforms.uShadowOn,
    uData: { value: WORLD_DATA.tex },
    uDataMin: { value: new THREE.Vector2(WORLD_DATA.minX, WORLD_DATA.minZ) },
    uDataSize: { value: new THREE.Vector2(WORLD_DATA.sizeX, WORLD_DATA.sizeZ) },
    uHMax: { value: WORLD_DATA.hMax },
    uCampusMask: { value: campus.tex },
    uCampusMin: { value: new THREE.Vector2(campus.minX, campus.minZ) },
    uCampusMax: { value: new THREE.Vector2(campus.maxX, campus.maxZ) },
    uPuppy: sharedUniforms.uPuppy || { value: new THREE.Vector3(PUPPY.x, PUPPY.z, 0.95) },
    uFocus: sharedUniforms.uFocus || { value: new THREE.Vector3(0, 0, 0) },
    uSky: cekUniforms.uSky,
    uCekSunDir: cekUniforms.uCekSunDir,
    uCekSunCol: cekUniforms.uCekSunCol,
    uCekNight: cekUniforms.uCekNight,
    uCekOvercast: cekUniforms.uCekOvercast,
    uHeadPos: cekHeadlightUniforms.uHeadPos,
    uHeadDir: cekHeadlightUniforms.uHeadDir,
    uHeadColor: cekHeadlightUniforms.uHeadColor,
    uHeadRange: cekHeadlightUniforms.uHeadRange,
    uHeadStrength: cekHeadlightUniforms.uHeadStrength,
    uHeadCosInner: cekHeadlightUniforms.uHeadCosInner,
    uHeadCosOuter: cekHeadlightUniforms.uHeadCosOuter,
    uTrafPos: cekHeadlightUniforms.uTrafPos,
    uTrafDir: cekHeadlightUniforms.uTrafDir,
    uTrafRange: cekHeadlightUniforms.uTrafRange,
    uTrafStrength: cekHeadlightUniforms.uTrafStrength,
    uTrafCosInner: cekHeadlightUniforms.uTrafCosInner,
    uTrafCosOuter: cekHeadlightUniforms.uTrafCosOuter,
    // Live-tunable dev-panel parameters (defaults reproduce the current look).
    uBladeHeight: { value: 1.06 },
    uBladeWidth: { value: 0.94 },
    uBladeLean: { value: 1.05 },
    uRootAOStrength: { value: 0.72 },
    uRootAOHeight: { value: 0.18 },
    uTipBrightness: { value: 1.12 },
    uBackscatter: { value: 0.80 },
    uBackPower: { value: 4.5 },
    uGustContrast: { value: 0.14 },
    uColorDark: { value: new THREE.Color('#0b1a09') },
    uColorTip: { value: new THREE.Color('#1e260c') },
  };

  const group = new THREE.Group();
  group.name = 'WorldGrass';
  scene.add(group);

  const meshes = [];
  function makeLayer(name, count, segs, defines) {
    const geo = new THREE.InstancedBufferGeometry();
    const base = bladeGeometry(segs);
    geo.index = base.index;
    geo.setAttribute('position', base.attributes.position);
    geo.instanceCount = count;
    const off = new Float32Array(count * 4);
    let seed = 0x1234abcd;
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < off.length; i++) off[i] = rand();
    geo.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 4));
    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: grassV,
      fragmentShader: grassF,
      defines,
      side: THREE.DoubleSide,
      transparent: false,
      depthTest: true,
      depthWrite: true,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.name = 'WorldGrass' + name;
    mesh.renderOrder = 1;
    group.add(mesh);
    meshes.push(mesh);
    return mesh;
  }

  // Roughly half the original blade budget (near 90k / mid 100k / far 170k):
  // grass blades are the single biggest vertex/fragment cost in the scene, and
  // per-blade density past this point is invisible at campus scale.
  const nearCount = mobile ? 50000 : 90000;
  const midCount = mobile ? 56000 : 100000;
  const farCount = mobile ? 80000 : 170000;
  const farGR = mobile ? '800.0' : '1250.0';
  const farWid = mobile ? '0.80' : '0.64';

  makeLayer('Near', nearCount, 3, { GR: '88.0', WID: '0.088', HF: '1.0', RING_NEAR: '1' });
  makeLayer('Mid', midCount, 2, { GR: '200.0', WID: '0.150', HF: '1.0', RING_MID: '1' });
  makeLayer('Far', farCount, 1, { GR: farGR, WID: farWid, HF: '1.04' });

  const devPanel = initGrassDevPanel(uniforms);

  const dispose = () => {
    if (devPanel) devPanel.destroy();
    for (const m of meshes) {
      m.geometry.dispose();
      m.material.dispose();
      group.remove(m);
    }
    campus.tex.dispose();
    scene.remove(group);
  };

  window.__campusWorldGrass = {
    group,
    campusMask: campus.tex,
    uniforms,
    sharedUniforms,
    counts: { near: nearCount, mid: midCount, far: farCount },
    dispose,
  };
}

if (import.meta.hot) {
  import.meta.hot.accept((newMod) => {
    const prev = window.__campusWorldGrass;
    if (prev && newMod && newMod.initWorldGrass) {
      const su = prev.sharedUniforms;
      prev.dispose();
      newMod.initWorldGrass(su);
    }
  });
}