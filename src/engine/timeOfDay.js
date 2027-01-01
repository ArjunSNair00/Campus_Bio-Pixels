// Cek open-world time-of-day model: solar elevation/azimuth, extinction-tinted
// sun colour, golden-hour weighting, light colours, sky palette and fog.
// Everything is in linear RGB so built-in materials and the manual ACES
// shaders (grass / trees / water / sky) share one physically consistent state.
import { installHmrSaver } from './hmrState.js';

const DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

const srgb = hex => new THREE.Color().setHex(hex).convertSRGBToLinear();
// Standard-material fog (built-in FogExp2) uses a warmer, muted horizon haze
// so houses/landmarks fade into the same pale warm band as the cek sky shader.
const DAY_FOG = srgb(0xcfd2bb), GOLD_FOG = srgb(0xdc9a64);
const NIGHT_FOG = srgb(0x0c1422), STORM_FOG = srgb(0x56606b);

export const MOON_DIR = new THREE.Vector3(-0.54, 0.82, -0.20).normalize();

// Preset buttons -> [hour, overcast] (mirrors cek's preset list).
export const PRESETS = {
  morning: { hour: 7.5, overcast: 0 },
  afternoon: { hour: 13.5, overcast: 0 },
  golden: { hour: 17.55, overcast: 0 },
  overcast: { hour: 11.2, overcast: 1 },
  night: { hour: 22.5, overcast: 0 },
};

export const tod = {
  hour: 7.5, target: null, cycleOn: false,
  overcast: 0, targetOvercast: 0, rain: 0,
  night: 0, gold: 0, elDeg: 0, dayFade: 1,
  sunSky: new THREE.Vector3(0, 1, 0),       // geometric sun (sky scattering)
  sunDir: new THREE.Vector3(0.4, 0.7, 0.3).normalize(), // blended sun/moon
  sunCol: new THREE.Vector3(1, 1, 1),       // extinction-weighted sun colour
  skySun: new THREE.Vector3(1, 1, 1),       // cek uSunColor (sky/cloud tint)
  sunLightColor: new THREE.Color(1, 1, 1),
  hemiSky: new THREE.Color(0.55, 0.74, 0.91),
  hemiGround: new THREE.Color(0.36, 0.27, 0.19),
  sunIntensity: 3.1, hemiIntensity: 0.85,
  zenith: new THREE.Color(0.11, 0.32, 0.72),
  horizon: new THREE.Color(0.70, 0.82, 0.94),
  fogColor: new THREE.Color(), fogDensity: 0.00058,
  cloudCover: 0.48, cloudDensity: 0.82, windSpeed: 1,
};

// ---- HMR / reload safety net: restore exact time-of-day ------------
// Saved before a hot-module disposal or browser unload; a full page
// reload from a core bootstrap edit lands here and restores tod.
try {
  const s = JSON.parse(window.sessionStorage.getItem('campus.hmr.tod') || 'null');
  if (s) {
    if (typeof s.hour === 'number' && Number.isFinite(s.hour)) { tod.hour = ((s.hour % 24) + 24) % 24; tod.target = null; }
    if (typeof s.overcast === 'number') tod.overcast = s.overcast;
    if (typeof s.targetOvercast === 'number') tod.targetOvercast = s.targetOvercast;
    tod.cycleOn = !!s.cycleOn;
  }
} catch (err) { /* corrupted state — boot with defaults */ }

export function setHour(h, smooth = false) {
  h = ((h % 24) + 24) % 24;
  if (smooth) tod.target = h;
  else { tod.target = null; tod.hour = h; }
}

export function snapHour(h) {
  tod.target = null;
  tod.hour = ((h % 24) + 24) % 24;
}

export function setPreset(key) {
  const p = PRESETS[key];
  if (!p) return;
  tod.targetOvercast = p.overcast;
  tod.cycleOn = false;
  tod.target = p.hour;
}

export function setCycleMode(on) {
  tod.cycleOn = !!on;
  if (on) tod.target = null;
}

const _v = new THREE.Vector3();

// Dirty-check cache: the time-of-day model is called twice per frame from the
// vivarium (updateTimeOfDay + computeTod). With hour/overcast/rain unchanged,
// the second call returns immediately with identical output.
let _cH = NaN, _cO = NaN, _cR = NaN;
export function computeTod() {
  const hour = tod.hour, overcast = tod.overcast;
  if (Math.abs(hour - _cH) < 1e-5 && Math.abs(overcast - _cO) < 1e-5 && Math.abs(tod.rain - _cR) < 1e-5) return tod;
  _cH = hour; _cO = overcast; _cR = tod.rain;
  const er = (hour - 6) * Math.PI / 12;
  // 07:30 Kerala sun sits ~21-22 deg above the horizon (long readable shadows).
  // 07:30 Kerala sun: ~23 deg above the horizon, azimuth offset so it cross-lights
  // the scene (45-75 deg across the camera view) and shadows rake the ground.
  const elDeg = 58 * Math.sin(er), azDeg = (hour - 6) * 15 + 26;
  const el = elDeg * DEG, az = azDeg * DEG;
  const sx = Math.cos(el) * Math.cos(az), sy = Math.sin(el), sz = Math.cos(el) * Math.sin(az);

  tod.elDeg = elDeg;
  tod.sunSky.set(sx, Math.max(sy, -0.55), sz).normalize();

  let nt = clamp((6 - elDeg) / 12, 0, 1);
  nt = nt * nt * (3 - 2 * nt);
  tod.night = nt;

  _v.set(sx, Math.max(sy, 0.01), sz).normalize();
  tod.sunDir.copy(_v).lerp(MOON_DIR, nt).normalize();

  // Extinction-weighted sun colour (linear); moon colour takes over at night.
  let sr = 0, sg = 0, sb = 0;
  if (elDeg > -6) {
    const am = 1 / (Math.max(Math.sin(el), 0) + 0.075);
    sr = 5.6 * Math.exp(-0.042 * am);
    sg = 5.6 * Math.exp(-0.095 * am);
    sb = 5.6 * Math.exp(-0.215 * am);
  }
  const kt = clamp((elDeg + 6) / 12, 0, 1), k = kt * kt * (3 - 2 * kt);
  tod.sunCol.set(sr * k + 0.07 * (1 - k), sg * k + 0.09 * (1 - k), sb * k + 0.155 * (1 - k));
  tod.skySun.set(
    Math.min(1.8, tod.sunCol.x * 0.38 + 0.25),
    Math.min(1.6, tod.sunCol.y * 0.38 + 0.22),
    Math.min(1.6, tod.sunCol.z * 0.38 + 0.20)
  );

  const gold = Math.max(0, 1 - Math.abs(tod.sunSky.y - 0.10) / 0.34) * (1 - overcast * 0.65);
  tod.gold = gold;

  const dayFade = Math.max(0, 1 - nt * 0.92);
  tod.dayFade = dayFade;

  // Cek directional sun + hemisphere bounce (linear RGB, r128 lights).
  tod.sunLightColor.setRGB(
    lerp(1.0, 0.38, nt),
    lerp(lerp(0.95, 0.52, gold), 0.48, nt),
    lerp(lerp(0.86, 0.16, gold), 0.72, nt)
  );
  tod.hemiSky.setRGB(
    lerp(lerp(0.55, 0.98, gold), 0.10, nt),
    lerp(lerp(0.74, 0.60, gold), 0.13, nt),
    lerp(lerp(0.91, 0.34, gold), 0.26, nt)
  );
  tod.hemiGround.setRGB(
    lerp(lerp(0.27, 0.34, gold), 0.07, nt),
    lerp(lerp(0.20, 0.17, gold), 0.055, nt),
    lerp(lerp(0.14, 0.08, gold), 0.055, nt)
  );
  // Boosted key light vs. minimal ambient fill (~0.30) for deep light/shadow contrast.
  tod.sunIntensity = Math.max(0.25, dayFade * (1 + gold * 0.35) * (1 - overcast * 0.55) * 2.35);
  tod.hemiIntensity = Math.max(0.12, 0.30 * (1 - nt * 0.72));

  // Cek env sky gradient (linear): day azure -> warm amber golden hour ->
  // deep night navy, greyed out in overcast.
  const ov = overcast * 0.68;
  const gzR = lerp(lerp(0.11, 0.46, gold), 0.012, nt);
  const gzG = lerp(lerp(0.32, 0.26, gold), 0.022, nt);
  const gzB = lerp(lerp(0.72, 0.14, gold), 0.055, nt);
  const ghR = lerp(lerp(0.70, 1.38, gold), 0.032, nt);
  const ghG = lerp(lerp(0.82, 0.58, gold), 0.044, nt);
  const ghB = lerp(lerp(0.94, 0.15, gold), 0.082, nt);
  const grey = 1 - nt * 0.78;
  tod.zenith.setRGB(lerp(gzR, 0.32 * grey, ov), lerp(gzG, 0.35 * grey, ov), lerp(gzB, 0.40 * grey, ov));
  tod.horizon.setRGB(lerp(ghR, 0.32 * grey, ov), lerp(ghG, 0.35 * grey, ov), lerp(ghB, 0.40 * grey, ov));

  // Fog colour + exponential density (cek palette, boosted in monsoon).
  tod.fogColor.copy(DAY_FOG).lerp(GOLD_FOG, gold * 0.85).lerp(NIGHT_FOG, nt).lerp(STORM_FOG, overcast * 0.75);
  // Thinner daytime haze so aerial views keep deep shadow contrast and terrain colour.
  tod.fogDensity = 0.00028 + overcast * 0.00036 + nt * 0.00018 + tod.rain * 0.00052;

  lodTime(overcast);
  return tod;
}

function lodTime(overcast) {
  tod.cloudCover = 0.48 + overcast * 0.30;
  tod.cloudDensity = 0.82 + overcast * 0.48;
  tod.windSpeed = 1.0 + tod.rain * 2.2;
}

export function updateTimeOfDay(dt, rain = 0) {
  tod.rain = rain;
  const ot = clamp(Math.max(tod.targetOvercast, rain * 0.8), 0, 1);
  tod.overcast += (ot - tod.overcast) * Math.min(1, dt * 1.6);
  if (tod.target !== null) {
    let diff = tod.target - tod.hour;
    if (diff > 12) diff -= 24; else if (diff < -12) diff += 24;
    if (Math.abs(diff) < 0.02) { tod.hour = tod.target; tod.target = null; }
    else tod.hour = ((tod.hour + diff * Math.min(1, dt * 2.4)) % 24 + 24) % 24;
  } else if (tod.cycleOn) {
    tod.hour = (tod.hour + dt * (24 / 165)) % 24;
  }
  return computeTod();
}

computeTod();

// Persist time-of-day before hot-module disposal / browser unload.
function saveTodState() {
  try {
    window.sessionStorage.setItem('campus.hmr.tod', JSON.stringify({ hour: tod.hour, target: tod.target, overcast: tod.overcast, targetOvercast: tod.targetOvercast, cycleOn: tod.cycleOn }));
  } catch (err) {}
}
installHmrSaver(saveTodState, 'tod');
if (typeof window !== 'undefined') {
  window.__campusTimeOfDay = { tod, PRESETS, MOON_DIR, setHour, snapHour, setPreset, setCycleMode, computeTod, updateTimeOfDay, dispose: saveTodState };
}
