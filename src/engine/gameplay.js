// Open-world gameplay: traffic, drivable vehicles, vehicle physics/camera/audio/cockpit,
// minimap and full map.
// Vehicle system ported from cek_open-world.html to the project engine (Three r128).
import { camera, renderer, scene } from './renderer.js';
import { injectDistanceFog } from './distanceFog.js';
import { shared } from './state.js';
import { isFPS, keys, player, releasePointerForUI, capturePointerForUI, stopFly } from './fps.js';
import { solidBoxes, walkableZones } from './world.js';
import { weaponRig } from './weapons.js';
import { sfxVehicleBodyHit } from './combatAudio.js';
import {
  B, CHEM_LAB, DR, HOUSES, LANDMARKS, POND_SMALL, PUPPY, RD, VIVARIUM, WORLD_SIZE, Z as ZONES,
  getTerrainHeight,
} from '../world/layout.js';
import { recycleHmrModule, registerHmrModule, disposeObject3D } from './hmrState.js';
import { carGeo, busGeo, bikeGeo } from './vehicles/models.js';
import { createKeralaAuto } from './vehicles/loaders.js';
import { _VH_VEH_MODS, VehicleHandling } from './vehicles/handling.js';
import { CarAudio } from './vehicles/carAudio.js';
import { BikeAudio } from './vehicles/bikeAudio.js';
import { HeadlightSystem, ThreeHeadlightRig, LIGHT_PRESETS } from './vehicles/headlights.js';
import { cekHeadlightUniforms } from './cekShader.js';
import { VehicleCockpitRig } from './vehicles/cockpit.js';
import { VehicleCameraController } from './vehicles/camera.js';
import { BusAudioEngine } from './vehicles/busAudio.js';
import { autoAudio, AutoAudio } from './vehicles/autoAudio.js';
import { TrafficSpatialAudio } from './vehicles/spatialAudio.js';
import {
  setTrafficPhysicsWorld, updateTrafficRigidBodies, updateTireFX,
  spawnSkidRibbon, clearSkidRibbon, spawnTireSmoke, spawnSparks, clearTireFX,
  updateExhaustFX, clearExhaustFX,
} from './vehicles/trafficPhysics.js';
import { ScrapeAudioFX } from './vehicles/scrapeAudio.js';

recycleHmrModule('Gameplay');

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

const W = WORLD_SIZE;
const gy = (x, z) => getTerrainHeight(x, z);

// =========================================================================
// Path helper + deterministic RNG (source: ROAD1/ROAD2/makePath/rnd)
// =========================================================================
const ROAD1 = [[-285, -600], [-285, 0], [-285, 48], [-262, 80], [-238, 110], [-235, 130], [-272, 470], [-280, 700]];
const ROAD2 = [[-420, -445], [150, -445]];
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
  function at(s) {
    s = Math.max(0, Math.min(tot, s));
    for (let i = 0; i < seg.length; i++) {
      const g = seg[i];
      if (s <= g.start + g.len || i === seg.length - 1) {
        const t = g.len > 0 ? Math.max(0, Math.min(1, (s - g.start) / g.len)) : 0;
        return {
          x: g.a[0] + (g.b[0] - g.a[0]) * t,
          z: g.a[1] + (g.b[1] - g.a[1]) * t,
          dx: g.dx, dz: g.dz,
        };
      }
    }
    return { x: pts[0][0], z: pts[0][1], dx: 0, dz: 1 };
  }
  return { pts, seg, tot, at };
}
function rnd(i, seed) {
  const x = Math.sin(i * 12.99 + seed * 78.23) * 43758.5453;
  return x - Math.floor(x);
}

// =========================================================================
// Vehicle registry, collision helpers and traffic spawns
// =========================================================================
export const vehicles = [];   // all vehicles: { mesh, path, s, spd, dir, lane, free, bounce, vType }
const cars = vehicles;
let ride = null;              // currently driven { mesh, spd, theta, vType }

// Solid building / obstacle test used by vehicle physics (circle vs solidBoxes footprint).
function vehicleHit(x, z, radius = 0.6) {
  const g = gy(x, z);
  for (let i = 0; i < solidBoxes.length; i++) {
    const b = solidBoxes[i];
    if (b.maxY < g + 0.35 || b.minY > g + 2.0) continue;
    const cx = Math.max(b.minX, Math.min(x, b.maxX));
    const cz = Math.max(b.minZ, Math.min(z, b.maxZ));
    const dx = x - cx, dz = z - cz;
    if (dx * dx + dz * dz < radius * radius) return true;
  }
  return false;
}

function makeDrivable(geo, x, z, ry, path = null, s = 0, spd = 0, dir = 1, lane = 0, bounce = false, vType = 'car') {
  const m = geo;
  let px = x, pz = z, pyaw = ry;
  if (path) {
    const q = path.at(s);
    px = q.x + dir * q.dz * lane;
    pz = q.z - dir * q.dx * lane;
    pyaw = -Math.atan2(q.dz * dir, q.dx * dir);
  }
  m.position.set(px, gy(px, pz), pz);
  m.rotation.order = 'YXZ';
  m.rotation.y = pyaw;
  scene.add(m);
  injectDistanceFog(m);
  const c = { mesh: m, path, s, spd, dir, lane, free: !path, bounce, vType, engineOn: !!path, ign: null, rig: null, lights: null };
  m.userData.car = c;
  m.userData.vType = vType;
  cars.push(c);
  return c;
}

// Parked campus vehicles (all drivable with E)
makeDrivable(busGeo([.90, .66, .08], 2.45, 2.45, 9.6, [.55, .08, .06]), -16.5, 14.5, 0, null, 0, 0, 1, 0, false, 'bus');
makeDrivable(busGeo([.90, .66, .08], 2.45, 2.45, 9.6, [.55, .08, .06]), -44.5, 13.5, 0, null, 0, 0, 1, 0, false, 'bus');
makeDrivable(carGeo([.12, .14, .16], 1.74, 1.22, 3.95), -274.2, 8.6, 0);

// Traffic on the public outer roads
const CARCOL = [[.72, .72, .7], [.5, .5, .52], [.35, .05, .04], [.05, .12, .4], [.6, .55, .3], [.85, .85, .83], [.12, .3, .2], [.45, .45, .48]];
const RP = [makePath(ROAD1), makePath(ROAD2)];
for (let i = 0; i < 14; i++) {
  const p = RP[i % 2], body = CARCOL[i % CARCOL.length];
  makeDrivable(carGeo(body, 1.72 + rnd(i, 4) * .16, 1.18 + rnd(i, 8) * .18, 3.9 + rnd(i, 6) * .7),
    0, 0, 0, p, rnd(i, 21) * p.tot, 7 + rnd(i, 17) * 6, (i % 2 ? 1 : -1), 2.2, i % 2 === 1);
}
for (let i = 0; i < 2; i++) {
  const p = RP[0];
  makeDrivable(busGeo([.58, .07, .05], 2.4, 2.5, 10.5, [.88, .86, .82]),
    0, 0, 0, p, rnd(i, 33) * p.tot, 9 + rnd(i, 44) * 3, i ? 1 : -1, 2.9, false, 'bus');
}
for (let i = 0; i < 4; i++) {
  const p = RP[0];
  makeDrivable(createKeralaAuto(),
    0, 0, 0, p, rnd(i, 55) * p.tot, 6 + rnd(i, 66) * 3, i % 2 ? 1 : -1, 1.9, false, 'auto');
}
makeDrivable(bikeGeo([.76, .08, .06]), -263.5, 4.2, 0, null, 0, 0, 1, 0, false, 'bike');
makeDrivable(bikeGeo([.08, .28, .65]), -259.5, -17.5, Math.PI / 2, null, 0, 0, 1, 0, false, 'bike');
makeDrivable(bikeGeo([.12, .14, .16]), -24.0, -4.5, 0, null, 0, 0, 1, 0, false, 'bike');
makeDrivable(bikeGeo([.82, .42, .04]), -34.0, 8.2, 0, null, 0, 0, 1, 0, false, 'bike');
for (let i = 0; i < 3; i++) {
  const p = RP[0];
  makeDrivable(bikeGeo([[.76, .08, .06], [.08, .28, .65], [.16, .18, .20]][i]),
    0, 0, 0, p, rnd(i, 77) * p.tot, 11 + rnd(i, 88) * 4, i % 2 ? 1 : -1, 1.4, false, 'bike');
}

// =========================================================================
// Vehicle systems: handling, audio, headlights, camera, cockpit, skid FX
// =========================================================================
// Per-entry headlight state factory: the player gets the full auto-dim system,
// traffic vehicles run a dipped-beam fake rig so they are visibly on at all times.
const _mkPlayerLights = () => new HeadlightSystem({ auto: true, autoThreshold: .42, intensity: .96 });
const _mkTrafficLights = () => new HeadlightSystem({ auto: false, mode: 'dipped', intensity: .8 });
// Car and bike each get their own engine voice (separate instances so they can
// hold independent presets/contexts); vAudio(vType) picks the right one.
const carAudio = new CarAudio({ volumes: { master: .85, engine: .82, fx: .95, ambience: .55 } });
const bikeAudio = new BikeAudio({ volumes: { master: .85, engine: .82, fx: .95, ambience: .55 } });
const vAudio = (vType) => (vType === 'bike' ? bikeAudio : carAudio);
const _eachVAudio = (fn) => { for (const a of [carAudio, bikeAudio]) { try { fn(a); } catch (_) {} } };
const busAudio = new BusAudioEngine();
const spatialAudio = new TrafficSpatialAudio(6);
const cockpitRig = new VehicleCockpitRig(THREE, scene);
const vehCamCtrl = new VehicleCameraController(THREE, camera, {
  heightFn: gy,
  getObstacles: () => [],
});
let vehicleHandling = null;
let headlightRig = null; // full rig for the ridden vehicle (mirrors entry.rig)
let headlightSystem = null; // mirrors ride entry's lights while driving
const _rigBudget = { fake: 0 };
// Real spotlight pool for the nearest lit traffic vehicles. Fake rigs carry
// no lights, so without these the player's car (standard materials) receives
// zero illumination from passing traffic. Capped at 2 rigs x 2 lamps.
const _beamFwd = new THREE.Vector3(), _beamRight = new THREE.Vector3();
const _beamPool = [];
function _beamPoolEntry(i) {
  if (!_beamPool[i]) {
    const lamps = [];
    for (let k = 0; k < 2; k++) {
      const spot = new THREE.SpotLight(0xf2f7ff, 0, 90, 0.5, 0.58, 1.3);
      spot.castShadow = false;
      const target = new THREE.Object3D();
      scene.add(spot, target);
      spot.target = target;
      lamps.push({ spot, target });
    }
    _beamPool[i] = { lamps, level: 0 };
  }
  return _beamPool[i];
}
// Feed the two nearest lit traffic vehicles into the cek custom-shader pipeline
// (uTraf* slots) and into the spotlight pool, so their beams wash terrain/roads
// AND light the player's car. Slots are zeroed when fewer than 2 qualify.
function applyTrafficBeams(cand, night, rain, dt) {
  const HU = cekHeadlightUniforms;
  const vis = Math.min(1, 0.34 + night * 0.66 + rain * 0.38);
  const k = 1 - Math.exp(-8 * dt);
  // Only vehicles whose beam cone actually covers the player/ridden car are
  // worth a slot — pick the nearest of those, not simply the nearest overall.
  const target = ride ? ride.mesh.position : player.pos;
  const facing = [];
  for (const e of cand) {
    const s = e.s;
    const beam = s.headlight + s.mainBeam * 0.85;
    if (beam <= 0.02) continue;
    const cfg = LIGHT_PRESETS[e.c.vType] || LIGHT_PRESETS.car;
    const range = cfg.range * (1 + s.mainBeam * 0.55) + 14.0;
    _beamFwd.set(1, 0, 0).applyQuaternion(e.m.quaternion);
    const dx = target.x - e.m.position.x, dz = target.z - e.m.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist >= range || dist < 1e-3) continue;
    const dot = (_beamFwd.x * dx + _beamFwd.z * dz) / dist;
    if (dot >= Math.cos(cfg.angle * 1.22)) facing.push(e);
  }
  if (facing.length > 2) facing.length = 2;
  for (let i = 0; i < 2; i++) {
    const entry = _beamPoolEntry(i);
    const c = i < facing.length ? facing[i] : null;
    const s = c ? c.s : null;
    const beam = s ? s.headlight + s.mainBeam * 0.85 : 0;
    if (!c || beam <= 0.02) {
      // Fade the slot out instead of snapping to black.
      entry.level += (0 - entry.level) * k;
      HU.uTrafStrength.value[i] += (0 - HU.uTrafStrength.value[i]) * k;
      if (entry.level < 0.01) {
        for (const { spot } of entry.lamps) spot.intensity = 0;
        if (HU.uTrafStrength.value[i] < 0.01) HU.uTrafStrength.value[i] = 0;
      } else {
        for (const { spot } of entry.lamps) spot.intensity = entry.level;
      }
      continue;
    }
    const cfg = LIGHT_PRESETS[c.c.vType] || LIGHT_PRESETS.car;
    const m = c.m;
    _beamFwd.set(1, 0, 0).applyQuaternion(m.quaternion);
    _beamRight.set(0, 0, 1).applyQuaternion(m.quaternion);
    const fx = _beamFwd.x, fz = _beamFwd.z;
    const dirY = -0.075;
    const dirLen = Math.hypot(fx, dirY, fz) || 1;
    const strength = beam * (0.8 + s.mainBeam * 0.6) * 0.9;
    const range = cfg.range * (1 + s.mainBeam * 0.55) + 14.0;
    // cek pipeline slot: beam origin at the lamps, aimed forward and slightly down.
    HU.uTrafPos.value[i].set(m.position.x + fx * cfg.headX, m.position.y + cfg.headY, m.position.z + fz * cfg.headX);
    HU.uTrafDir.value[i].set(fx / dirLen, dirY / dirLen, fz / dirLen);
    HU.uTrafRange.value[i] = range;
    HU.uTrafCosInner.value[i] = Math.cos(cfg.angle * 0.62);
    HU.uTrafCosOuter.value[i] = Math.cos(cfg.angle * 1.22);
    HU.uTrafStrength.value[i] = strength;
    // Spotlight pool: one lamp per headlamp, aligned with the fake rig's spots.
    const offs = cfg.spots === 1 ? [0] : [-cfg.headSpread, cfg.headSpread];
    entry.level += (strength * 2.1 * vis - entry.level) * k;
    for (let j = 0; j < entry.lamps.length; j++) {
      const lamp = entry.lamps[j];
      if (j < offs.length) {
        const zOff = offs[j];
        lamp.spot.position.set(
          m.position.x + fx * (cfg.headX + 0.08) + _beamRight.x * zOff,
          m.position.y + cfg.headY,
          m.position.z + fz * (cfg.headX + 0.08) + _beamRight.z * zOff);
        lamp.target.position.set(
          m.position.x + fx * (cfg.headX + 34) + _beamRight.x * zOff * 1.3,
          m.position.y - 0.3,
          m.position.z + fz * (cfg.headX + 34) + _beamRight.z * zOff * 1.3);
        lamp.spot.angle = cfg.angle;
        lamp.spot.distance = cfg.range * (1 + s.mainBeam * 0.55);
        lamp.spot.intensity = entry.level;
      } else {
        lamp.spot.intensity = 0;
      }
    }
  }
}
// Six camera views, cycled with V: farthest/mid/close third-person chase,
// first-person cockpit, front-bumper nose camera, GTA-style cinematic.
const VEH_VIEWS = ['far', 'mid', 'close', 'fp', 'front', 'cinematic'];
const VEH_VIEW_LABELS = ['3P FAR', '3P MID', '3P CLOSE', '1P', 'FRONT', 'CINEMATIC'];
const FP_INDEX = VEH_VIEWS.indexOf('fp');
let vehView = 0;
let vehFPReturn = 0; // view to restore when C toggles out of first person
const isVehFP = () => VEH_VIEWS[vehView] === 'fp';
let camShake = 0;
let _wcMeanPrev = null, _wcDevPrev = null; // wheel-jounce history for terrain rumble
let _walkFov = camera.fov;
let _skidAccum = 0.035;
let _sparkAccum = 0, _vehScrapePower = 0;
const _scrapeCorner = new THREE.Vector3();
const vehScrapeFx = new ScrapeAudioFX();
const _vehDrag = { active: false, x: 0, y: 0 };
// Unified ignition across all vehicle types: E starts the engine (crank + fire),
// * toggles start/stop any time. State persists on the vehicle's car entry so a
// parked vehicle "remembers" it was left running. handling.engineOn is telemetry-only
// (doesn't gate physics); the crank delay blocks driving by zeroing input until the engine fires.
let _autoImpactAt = -10;

setTrafficPhysicsWorld({
  scene,
  getCars: () => cars,
  getRide: () => ride,
  height: gy,
  hit: (x, z, r) => vehicleHit(x, z, r),
  camera,
});

function envNight() {
  const t = window.__campusTimeOfDay && window.__campusTimeOfDay.tod;
  return t && Number.isFinite(t.night) ? t.night : 0;
}
function envRain() {
  const t = window.__campusTimeOfDay && window.__campusTimeOfDay.tod;
  if (t && Number.isFinite(t.rain)) return t.rain;
  const s = window.__allWeather && window.__allWeather.state;
  return s && Number.isFinite(s.rain) ? s.rain : 0;
}

function unlockAudio() {
  try {
    autoAudio.init(); // builds the shared context traffic voices render into; stays silent until setActive(true)
    spatialAudio.init();
    _eachVAudio((a) => { if (a.ctx && a.ctx.state === 'suspended') a.ctx.resume().catch(() => {}); });
    if (busAudio.ctx && busAudio.ctx.state === 'suspended') busAudio.ctx.resume().catch(() => {});
    if (autoAudio.ctx && autoAudio.ctx.state === 'suspended') autoAudio.ctx.resume().catch(() => {});
  } catch (err) {}
}
_hmrOn(window, 'pointerdown', unlockAudio);
_hmrOn(window, 'keydown', unlockAudio);

// Mouse-look & wheel zoom for the vehicle camera while driving.
_hmrOn(document, 'mousemove', (e) => {
  if (!ride) return;
  if (document.pointerLockElement === renderer.domElement) {
    vehCamCtrl.onMouseDelta(e.movementX || 0, e.movementY || 0);
  } else if (_vehDrag.active) {
    vehCamCtrl.onMouseDelta(e.clientX - _vehDrag.x, e.clientY - _vehDrag.y);
    _vehDrag.x = e.clientX; _vehDrag.y = e.clientY;
  }
});
_hmrOn(renderer.domElement, 'pointerdown', (e) => {
  if (!ride || e.button !== 0) return;
  if (document.pointerLockElement === renderer.domElement) return;
  _vehDrag.active = true; _vehDrag.x = e.clientX; _vehDrag.y = e.clientY;
});
_hmrOn(window, 'pointerup', () => { _vehDrag.active = false; });
_hmrOn(renderer.domElement, 'wheel', (e) => { if (ride) vehCamCtrl.onWheel(e.deltaY); }, { passive: true });

function nearestVehicle(maxDist = 10) {
  let best = null, bd = maxDist;
  const cx = player.pos.x, cz = player.pos.z;
  for (const c of cars) {
    const m = c.mesh;
    const d = Math.hypot(m.position.x - cx, m.position.z - cz);
    if (d < bd) { bd = d; best = c; }
  }
  return best;
}

function showToast(msg) {
  const el = document.getElementById('scan-toast');
  if (!el) return;
  el.textContent = msg;
  el.style.borderColor = 'rgba(110,231,183,.55)';
  el.style.color = '#a7f3d0';
  el.classList.remove('hidden');
  el.classList.remove('toast-in');
  void el.offsetWidth;
  el.classList.add('toast-in');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add('hidden'), 3600);
}

// Apply VEH_VIEWS[vehView] to auto-rickshaw audio + the camera toast
// (shared by the V cycle and the C first-person toggle).
function applyVehView() {
  const view = VEH_VIEWS[vehView];
  if (ride && ride.vType === 'auto') autoAudio.setView(view === 'fp' ? 'interior' : view === 'cinematic' ? 'passby' : 'exterior');
  showToast('CAMERA - ' + VEH_VIEW_LABELS[vehView]);
}

function updateDrvHud() {
  if (typeof drvHudEl === 'undefined' || !drvHudEl) return;
  if (!ride || !vehicleHandling) { drvHudEl.hidden = true; return; }
  drvHudEl.hidden = false;
  const kmh = vehicleHandling.speed * 3.6;
  const spdEl = document.getElementById('dhSpd');
  const gearEl = document.getElementById('dhGear');
  const prEl = document.getElementById('dhPreset');
  const camEl = document.getElementById('dhCam');
  const lightEl = document.getElementById('dhLight');
  const hbEl = document.getElementById('dhHb');
  const engEl = document.getElementById('dhEng');
  const sigLEl = document.getElementById('dhSigL');
  const sigREl = document.getElementById('dhSigR');
  if (spdEl) spdEl.textContent = String(Math.round(kmh));
  if (gearEl) gearEl.textContent = vehicleHandling.gearLabel;
  if (prEl) prEl.textContent = vehicleHandling.preset.shortName + ' \u00b7 ' + vehicleHandling.vMod.label.toUpperCase();
  if (camEl) camEl.textContent = VEH_VIEW_LABELS[vehView];
  if (lightEl) {
    const s = headlightSystem.state;
    lightEl.textContent = s.headlight > 0.1 ? (s.effectiveMode === 'main' ? 'HIGH BEAM' : 'LIGHTS ON') : 'LIGHTS OFF';
    lightEl.className = s.headlight > 0.1 ? 'on' : '';
  }
  if (engEl) {
    const c = entryOf(ride.mesh);
    const ign = c && (c.ign || { on: c.engineOn !== false, cranking: false, crankEndsAt: 0 });
    const on = ign ? ign.on : true;
    engEl.textContent = on ? 'ENGINE ON' : 'ENGINE OFF';
    engEl.className = on ? 'on' : 'off';
  }
  if (sigLEl) sigLEl.className = headlightSystem.state.left > 0.5 ? 'on' : '';
  if (sigREl) sigREl.className = headlightSystem.state.right > 0.5 ? 'on' : '';
  if (hbEl) hbEl.className = vehicleHandling.handbrake ? 'on' : '';
}

// Pre-build the GPU programs the first vehicle entry needs. Without this,
// the first E press creates the handling rig + four shader-heavy headlight
// presets on the spot, which can hitch the frame noticeably.
function prewarmVehicleSystems() {
  const dummy = new THREE.Group();
  dummy.name = 'VehiclePrewarm';
  try {
    vehicleHandling = new VehicleHandling(dummy, {
      presetKey: 'GTA6_MODERN', vehicleType: 'car', heightFn: gy, walkableZones,
      raycastTargets: [],
      collisionCheck: (x, z, r) => vehicleHit(x, z, r),
      otherCarsFn: () => cars,
      onCrash: pwr => {
        camShake = Math.max(camShake, Math.min(.42, pwr * .42));
        vehCamCtrl.addTrauma(pwr * .65);
      },
    });
    const warmRigs = [];
    for (const preset of ['car', 'bus', 'auto', 'bike']) {
      warmRigs.push(new ThreeHeadlightRig(THREE, dummy, { preset, scene }));
    }
    if (renderer.compile) renderer.compile(scene, camera);
    for (const rig of warmRigs) rig.dispose();
  } catch (err) {
    if (headlightRig) { try { headlightRig.dispose(); } catch (_) {} headlightRig = null; }
    console.warn('[Gameplay] vehicle system prewarm failed; first vehicle entry may hitch.', err);
  }
}
// Build the driving GPU programs after boot, not at module scope: compiling
// everything up front delays reaching the game for players. Idle time covers
// the walk over to a car; entering a vehicle before it runs falls back to the
// lazy path in ensureVehicleSystems().
const _schedulePrewarm = (typeof window !== 'undefined' && window.requestIdleCallback)
  ? (fn => window.requestIdleCallback(fn, { timeout: 3000 }))
  : (typeof window !== 'undefined' ? (fn => window.setTimeout(fn, 1200)) : (fn => fn()));
_schedulePrewarm(() => { try { prewarmVehicleSystems(); } catch (err) { console.warn('[Gameplay] vehicle prewarm failed.', err); } });

// Lazily build the per-vehicle headlight state. Parked entries get the player's
// auto-dim system; traffic entries run dipped beams so they carry lights day and night.
function lightsOf(c) {
  if (!c.lights) c.lights = c.path ? _mkTrafficLights() : _mkPlayerLights();
  return c.lights;
}
const entryOf = (m) => (m && m.userData && m.userData.car) || null;

function ensureVehicleSystems(m, vType) {
  const vm = _VH_VEH_MODS[vType] || _VH_VEH_MODS.car;
  const presetAudio = { engineChar: vm.engineChar, horn: vm.horn, cylinders: vm.cylinders, redline: vm.redline };
  const entry = entryOf(m);
  if (!vehicleHandling) {
    vehicleHandling = new VehicleHandling(m, {
      presetKey: 'GTA6_MODERN', vehicleType: vType, heightFn: gy, walkableZones,
      raycastTargets: [],
      collisionCheck: (x, z, r) => vehicleHit(x, z, r),
      otherCarsFn: () => cars,
      onCrash: pwr => {
        camShake = Math.max(camShake, Math.min(.42, pwr * .42));
        vehCamCtrl.addTrauma(pwr * .65);
        // Landing / collision jolt: procedural vertical bump + roll kick
        vehCamCtrl.addBump(Math.min(1.3, pwr * 1.6 + 0.22));
        if (ride && ride.vType === 'auto') {
          const nowS = performance.now() / 1000;
          if (nowS - _autoImpactAt > 0.4) {
            _autoImpactAt = nowS;
            autoAudio.triggerImpact(Math.max(0, Math.min(1, pwr)));
          }
        }
      },
    });
  } else {
    vehicleHandling.raycastTargets = [];
    vehicleHandling.attach(m, vType);
  }
  if (vType === 'bus') {
    autoAudio.setActive(false);
    busAudio.init();
    busAudio.setMuted(false); spatialAudio.setMuted(false);
    busAudio.setActive(true);
    _eachVAudio((a) => { if (a.ready) a.setMuted(true); });
  } else if (vType === 'auto') {
    busAudio.setActive(false);
    _eachVAudio((a) => { if (a.ready) a.setMuted(true); });
    autoAudio.init();
    autoAudio.setMuted(false);
    autoAudio.setActive(true);
    autoAudio.setView('exterior'); // entering always resets to chase cam
  } else {
    busAudio.setActive(false);
    autoAudio.setActive(false);
    const va = vAudio(vType);
    va.setMuted(false);
    if (va.ready) va.setVehicle(presetAudio);
    else va.unlock(presetAudio).then(() => va.setVehicle(presetAudio)).catch(() => {});
  }
  // Headlights: reuse the vehicle's persisted state; upgrade a parked fake rig to the full rig
  if (entry) {
    if (entry.rig) { entry.rig.dispose(); entry.rig = null; }
    headlightSystem = lightsOf(entry);
  }
  if (headlightRig) { headlightRig.dispose(); headlightRig = null; }
  headlightRig = new ThreeHeadlightRig(THREE, m, { preset: vType, scene, fake: false });
  if (entry) entry.rig = headlightRig;
}

// Unified ignition for every vehicle type: cranks, fires, or shuts down with the
// matching per-type sound. Engine state persists on the vehicle's car entry so a
// parked vehicle "remembers" it was left running.
function startEngine(c, vType) {
  if (!c) return;
  const ign = c.ign || (c.ign = { on: c.engineOn !== false, cranking: false, crankEndsAt: 0 });
  const nowS = performance.now() / 1000;
  if (ign.on) {
    // still running from before: re-engage the dedicated audio for this ride
    if (vType === 'bus') { busAudio.engineOn = true; busAudio.setActive(true); }
    else if (vType === 'auto') { autoAudio.setActive(true); autoAudio.setView('exterior'); }
    else { const va = vAudio(vType); va.setActive(true); va.setMuted(false); }
    if (vehicleHandling) vehicleHandling.engineOn = true;
    return;
  }
  let delay = 0;
  if (vType === 'bus') {
    busAudio.init();
    busAudio.setMuted(false); busAudio.setActive(true); spatialAudio.setMuted(false);
    busAudio.engineOn = true;
    delay = busAudio.triggerStart();
  } else if (vType === 'auto') {
    autoAudio.init();
    autoAudio.setMuted(false); autoAudio.setActive(true);
    autoAudio.setView('exterior');
    delay = autoAudio.triggerStart('lever');
  } else {
    const vm = (vehicleHandling && vehicleHandling.vMod) || _VH_VEH_MODS[vType] || _VH_VEH_MODS.car;
    const pAud = { engineChar: vm.engineChar, horn: vm.horn, cylinders: vm.cylinders, redline: vm.redline };
    const va = vAudio(vType);
    if (va.ready) {
      va.setVehicle(pAud);
      va.setMuted(false);
      va.setActive(true);
      delay = va.triggerStart();
    } else {
      va.unlock(pAud).then((ok) => { if (ok !== false && va.ready) va.triggerStart(); }).catch(() => {});
      delay = 1.6; // fires shortly after the starter gets going
    }
  }
  c.engineOn = true;
  ign.on = true;
  ign.cranking = delay > 0;
  // Let the controls in after ~0.25 s - just enough for the starter to catch,
  // instead of freezing throttle and steering for the whole crank.
  ign.crankEndsAt = nowS + Math.min(delay, 0.25);
  if (vehicleHandling) vehicleHandling.engineOn = true;
  showToast(vType === 'auto'
    ? 'KICKING THE LEVER - engine fires in ~' + delay.toFixed(1) + 's'
    : vType === 'bus'
      ? 'CRANKING THE DIESEL - it catches in ~' + delay.toFixed(1) + 's'
      : 'CRANKING...');
}

function stopEngine(c, vType) {
  if (!c) return;
  const ign = c.ign || (c.ign = { on: c.engineOn !== false, cranking: false, crankEndsAt: 0 });
  ign.on = false;
  ign.cranking = false;
  c.engineOn = false;
  if (vehicleHandling) vehicleHandling.engineOn = false;
  if (vType === 'bus') {
    busAudio.engineOn = false;
    busAudio.triggerStop();
    setTimeout(() => busAudio.setActive(false), 700);
  } else if (vType === 'auto') {
    autoAudio.triggerStop();
    autoAudio.setActive(false);
  } else {
    const va = vAudio(vType);
    va.triggerStop();
    setTimeout(() => va.setActive(false), 700);
  }
  showToast('ENGINE OFF - press * to start it');
}

export function enterVehicle(v) {
  if (ride) return;
  const m = v && v.mesh ? v.mesh : v;
  if (!m || typeof m.position === 'undefined') return;
  if (document.body.classList.contains('bike-mounted')) return;
  let c = m.userData && m.userData.car;
  if (!c) {
    c = { mesh: m, path: null, s: 0, spd: 0, dir: 1, lane: 0, free: true, bounce: false, vType: (m.userData && m.userData.vType) || 'car' };
    m.userData.car = c;
    cars.push(c);
  }
  c.free = true;
  const vType = c.vType || m.userData.vType || 'car';
  ride = { mesh: m, spd: 0, theta: -m.rotation.y, vType };
  _walkFov = camera.fov;
  ensureVehicleSystems(m, vType);
  vehCamCtrl.baseFov = 60;
  vehCamCtrl.targetDistance = vType === 'bus' ? 12.0 : vType === 'bike' ? 5.4 : 6.5;
  vehCamCtrl.reset(m.position);
  camShake = 0; vehView = 0; vehFPReturn = 0; _wcMeanPrev = null; _wcDevPrev = null;
  shared.driving = true;
  document.body.classList.add('driving');
  weaponRig.visible = false;
  m.visible = true;
  if (m.userData.driver) m.userData.driver.visible = true;
  updateDrvHud();
  // Crank the engine on entry (E). Engines left on keep running after exit.
  const _ec = entryOf(m);
  if (_ec) startEngine(_ec, vType);
  try { vehScrapeFx.unlock(); } catch (err) {}
  showToast('DRIVING - W/S throttle & reverse - A/D steer - ◀/▶ signals - Space handbrake - H horn - V camera view - C first-person - T handling - L lights - K hazards - * engine - E exit');
}

export function exitVehicle() {
  if (!ride) return;
  const m = ride.mesh;
  const vType = ride.vType || 'car';
  const entry = entryOf(m);
  m.visible = true;
  if (m.userData.driver) m.userData.driver.visible = false;
  if (m.userData.driverHead) m.userData.driverHead.visible = true;
  cockpitRig.update(false, vType, camera.position, 0, 0, 0, 0);
  _eachVAudio((a) => a.setHorn(false));
  autoAudio.setHorn(false);
  autoAudio.setActive(false);
  autoAudio.setView('exterior');
  _eachVAudio((a) => a.setActive(false)); // surround system voices it from here on if the engine is left on
  if (vType === 'bus') {
    busAudio.triggerAirHiss(0.45, 0.26);
    busAudio._offTimer = setTimeout(() => busAudio.setActive(false), 420);
  } else busAudio.setActive(false);
  // Keep the lights on: swap the full rig for a fake one that persists on the vehicle
  if (entry) {
    if (entry.rig) { entry.rig.dispose(); entry.rig = null; }
    entry.rig = new ThreeHeadlightRig(THREE, m, { preset: vType, scene, fake: true });
  } else if (headlightRig) { headlightRig.dispose(); }
  headlightRig = null;
  cekHeadlightUniforms.uHeadStrength.value = 0;
  // Step out onto the ground right beside the driver door in first-person walking mode.
  const sideDist = vType === 'bus' ? 3.2 : vType === 'bike' ? 1.5 : 2.4;
  const theta = ride.theta;
  const ex = m.position.x - Math.sin(theta) * sideDist;
  const ez = m.position.z + Math.cos(theta) * sideDist;
  const g = gy(ex, ez);
  player.pos.set(ex, g + player.eyeHeight, ez);
  player.velY = 0;
  player.pitch = 0;
  // Face the same direction the vehicle was facing (fps yaw convention: forward = -sin/-cos).
  player.yaw = Math.atan2(-Math.cos(theta), -Math.sin(theta));
  camera.position.copy(player.pos);
  camera.fov = _walkFov;
  camera.updateProjectionMatrix();
  ride = null;
  vehView = 0; vehFPReturn = 0; _wcMeanPrev = null; _wcDevPrev = null;
  _vehDrag.active = false;
  _vehScrapePower = 0; _sparkAccum = 0;
  try { vehScrapeFx.stop(); } catch (err) {}
  shared.driving = false;
  document.body.classList.remove('driving');
  if (isFPS) weaponRig.visible = true;
  updateDrvHud();
  showToast('EXITED VEHICLE - press E near a vehicle to drive');
}

// Horn / camera views (V) / handling preset / light keys while driving.
_hmrOn(window, 'keydown', (e) => {
  if (e.repeat) return;
  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (!ride) return;
  if (e.code === 'KeyH') {
    unlockAudio();
    const vm = (vehicleHandling && vehicleHandling.vMod) || _VH_VEH_MODS[ride.vType] || _VH_VEH_MODS.car;
    const hKind = vm.horn || (ride.vType === 'bus' ? 'bus' : ride.vType === 'auto' ? 'auto' : ride.vType === 'bike' ? 'bike' : 'sedan');
    if (ride.vType === 'bus') {
      busAudio.init();
      busAudio.setMuted(false); busAudio.setActive(true);
      busAudio.triggerHorn(0.65);
    } else if (ride.vType === 'auto') {
      autoAudio.init();
      autoAudio.setMuted(false);
      autoAudio.setActive(true);
      autoAudio.setHorn(true);
    } else {
      const va = vAudio(ride.vType);
      va.setMuted(false);
      const pAud = { engineChar: vm.engineChar, horn: hKind, cylinders: vm.cylinders, redline: vm.redline };
      if (!va.ready) {
        va.unlock(pAud).then(() => { va.setVehicle(pAud); va.setHorn(true, hKind); }).catch(() => {});
      } else {
        if (!va.preset || va.preset.horn !== hKind) va.setVehicle(pAud);
        va.setHorn(true, hKind);
      }
    }
  } else if (e.code === 'KeyI' || e.key === '*' || e.code === 'NumpadMultiply') {
    // Unified ignition: * (or I) toggles the engine on any vehicle
    const c = entryOf(ride.mesh);
    if (c) {
      const ign = c.ign || (c.ign = { on: c.engineOn !== false, cranking: false, crankEndsAt: 0 });
      if (ign.on) stopEngine(c, ride.vType); else startEngine(c, ride.vType);
    }
  } else if (e.code === 'ArrowLeft') {
    const on = headlightSystem.toggleIndicator('left');
    showToast(on ? '◀ LEFT SIGNAL' : 'SIGNAL OFF');
    updateDrvHud();
  } else if (e.code === 'ArrowRight') {
    const on = headlightSystem.toggleIndicator('right');
    showToast(on ? 'RIGHT SIGNAL ▶' : 'SIGNAL OFF');
    updateDrvHud();
  } else if (e.code === 'KeyT') {
    if (vehicleHandling) vehicleHandling.togglePreset();
    updateDrvHud();
  } else if (e.code === 'KeyV') {
    // Cycle the six camera views.
    vehView = (vehView + 1) % VEH_VIEWS.length;
    applyVehView();
    updateDrvHud();
  } else if (e.code === 'KeyC') {
    // Toggle first person, remembering (and restoring) the view we came from.
    if (vehView === FP_INDEX) vehView = vehFPReturn;
    else { vehFPReturn = vehView; vehView = FP_INDEX; }
    applyVehView();
    updateDrvHud();
  } else if (e.code === 'KeyL') {
    headlightSystem.cycleMode();
    updateDrvHud();
  } else if (e.code === 'KeyK') {
    headlightSystem.toggleHazard();
    updateDrvHud();
  }
});
_hmrOn(window, 'keyup', (e) => {
  if (e.code === 'KeyH') {
    _eachVAudio((a) => a.setHorn(false));
    autoAudio.setHorn(false);
  }
});

// Last stable {x,y,z,theta} sampled while grounded on dry land; used to recover
// a vehicle that blows up numerically, sinks under water (water plane is at
// y = 0.02) or leaves the playable area — instead of silently vanishing.
const _safeRide = { x: 0, y: 5.05, z: 0, theta: 0, ok: false };
let _safeRideAccum = 0;
function _vehicleWatchdog(dt, m) {
  const p = m.position;
  const theta = ride && ride.theta;
  const finite = Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z) && Number.isFinite(theta);
  const inBounds = finite && Math.abs(p.x) <= 740 && Math.abs(p.z) <= 740;
  const aboveWater = finite && p.y > -1.6; // water plane sits at y = 0.02
  if (inBounds && aboveWater) {
    _safeRideAccum += dt;
    if (_safeRideAccum >= 0.5) {
      _safeRideAccum = 0;
      _safeRide.x = p.x; _safeRide.y = p.y; _safeRide.z = p.z; _safeRide.theta = theta; _safeRide.ok = true;
    }
    return;
  }
  if (!_safeRide.ok) return;
  try {
    vehicleHandling.teleport(_safeRide.x, _safeRide.z, _safeRide.theta);
    vehCamCtrl.reset(vehicleHandling.pos);
    camShake = 0;
    showToast('VEHICLE RECOVERED - you left the playable area');
  } catch (err) { console.error('[Gameplay] vehicle recovery failed', err); }
}

function updateDriving(dt) {
  const m = ride.mesh;
  _vehicleWatchdog(dt, m);
  const inp = {
    throttle: (keys['KeyW'] || keys['ArrowUp']) ? 1 : 0,
    brake: (keys['KeyS'] || keys['ArrowDown']) ? 1 : 0,
    steer: (keys['KeyA'] ? 1 : 0) - (keys['KeyD'] ? 1 : 0), // ◀/▶ are reserved for turn signals
    handbrake: !!keys['Space'],
  };
  const _rEntry = entryOf(m);
  const _ign = _rEntry ? (_rEntry.ign || (_rEntry.ign = { on: _rEntry.engineOn !== false, cranking: false, crankEndsAt: 0 })) : { on: true, cranking: false, crankEndsAt: 0 };
  const _nowS = performance.now() / 1000;
  if (_ign.cranking && _nowS >= _ign.crankEndsAt) _ign.cranking = false;
  if (_ign.cranking) { inp.throttle = 0; inp.brake = 0; inp.steer = 0; } // pulling the starter
  else if (!_ign.on) { inp.throttle = 0; } // engine off: coast, steer, brake - no power
  vehicleHandling.update(dt, inp);
  ride.spd = vehicleHandling.forwardSpeed;
  ride.theta = vehicleHandling.yaw;
  const tel = vehicleHandling.getTelemetry();
  ride.throttle = tel.throttle; ride.rpm = tel.rpm;
  ride.engineOn = _ign.on;

  if (ride.vType === 'bus') {
    busAudio.update(tel.rpm, tel.throttle, tel.speed, tel.brake > 0.2 || tel.handbrake, isVehFP(), tel.reversing, dt, tel.airborne);
    vehicleHandling.drainEvents();
  } else if (ride.vType === 'auto') {
    // handling.slip is |lateralSpeed| in m/s (+ handbrake/brake-lock/wheelspin bonuses);
    // map to 0..1 with a high threshold so normal cornering stays silent and only a real slide sings
    const slipNorm = Math.max(0, Math.min(1, (Math.abs(tel.slip || 0) - 1.8) / 1.8));
    if (autoAudio.active) autoAudio.update({ ...tel, engineOn: _ign.on, slip: slipNorm }, dt);
    const evs = vehicleHandling.drainEvents();
    if (_ign.on && evs && evs.some(ev => ev.type === 'shift')) autoAudio.triggerShiftClunk();
  } else {
    const va = vAudio(ride.vType);
    va.update(tel, dt);
    va.handleEvents(vehicleHandling.drainEvents());
  }

  // Procedural terrain rumble: high-passed wheel-suspension jounce. Steady slopes
  // cancel out (all four wheels move together); bumps and cobble buzz through.
  {
    const wc = vehicleHandling.wheelComp;
    // Skip suspension jounce rumble while airborne — the wheels carry no load,
    // so any compression deltas are the body pitching, not the road thumping.
    const wcMean = (wc[0] + wc[1] + wc[2] + wc[3]) * 0.25;
    const wcDev = (Math.abs(wc[0] - wcMean) + Math.abs(wc[1] - wcMean) + Math.abs(wc[2] - wcMean) + Math.abs(wc[3] - wcMean)) * 0.25;
    const speedAbs = Math.abs(vehicleHandling.speed);
    if (tel.airborne) { _wcMeanPrev = null; _wcDevPrev = null; }
    else {
      if (_wcMeanPrev !== null) {
        const dtEff = Math.max(1 / 240, dt);
        const bodyJounce = Math.abs(wcMean - _wcMeanPrev) / dtEff;
        const devJounce = Math.abs(wcDev - _wcDevPrev) / dtEff;
        const rough = Math.min(1.15, (bodyJounce * 0.22 + devJounce * 0.65) * Math.min(1.5, speedAbs / 7 + 0.2));
        if (rough > 0.14) vehCamCtrl.addRough(rough);
      }
      _wcMeanPrev = wcMean; _wcDevPrev = wcDev;
    }
  }

  // Metal scraping (glancing wall contact or rolled body dragging on the
  // terrain): emit hot sparks at the contact point and drive the grinding loop.
  {
    const vh = vehicleHandling, vmod = vh.vMod;
    let scrapeP = 0, sx = 0, sy = 0, sz = 0;
    if (vh.scraping && vh.scrapePower > 0.04) {
      scrapeP = vh.scrapePower;
      sx = vh.scrapeX; sy = vh.scrapeY; sz = vh.scrapeZ;
    }
    if (!vmod.leanMode && !vh.wasAirborne && vh.speed > 1.2 &&
        (vh.rolledOver || Math.abs(vh.roll) > 0.5 || Math.abs(vh.pitch) > 0.6)) {
      const b = vmod.box || [2.0, 1.5, 0.85];
      let minGap = Infinity, cx = 0, cy = 0, cz = 0;
      for (const ix of [-1, 1]) for (const iy of [0, 1]) for (const iz of [-1, 1]) {
        _scrapeCorner.set(ix * b[0], iy * b[1], iz * b[2]).applyQuaternion(m.quaternion);
        const wx = m.position.x + _scrapeCorner.x, wy = m.position.y + _scrapeCorner.y, wz = m.position.z + _scrapeCorner.z;
        const gY = gy(wx, wz);
        if (wy - gY < minGap) { minGap = wy - gY; cx = wx; cy = gY + 0.06; cz = wz; }
      }
      if (minGap < 0.24) {
        const p = Math.min(1, 0.25 + vh.speed / 13);
        if (p > scrapeP) { scrapeP = p; sx = cx; sy = cy; sz = cz; }
      }
    }
    if (scrapeP > 0.03) {
      _sparkAccum += dt * (10 + 48 * scrapeP);
      while (_sparkAccum >= 1) {
        _sparkAccum -= 1;
        const n = 1 + (Math.random() < scrapeP * 0.65 ? 1 : 0);
        spawnSparks(sx, sy, sz, n, 0.45 + scrapeP * 0.9, vh.vel.x, 0, vh.vel.z);
      }
    } else if (_sparkAccum > 0.4) _sparkAccum = 0.4;
    _vehScrapePower += (scrapeP - _vehScrapePower) * Math.min(1, dt * 12);
    vehScrapeFx.setScrape(_vehScrapePower);
  }

  // Tire smoke + skid ribbons emitted from the rear wheels while sliding.
  if (vehicleHandling.isSkidding) {
    _skidAccum += dt;
    const fx = Math.cos(ride.theta), fz = Math.sin(ride.theta), rx = -Math.sin(ride.theta), rz = Math.cos(ride.theta);
    const vm = vehicleHandling.vMod;
    vm.rearSkidZ.forEach((zOff, zi) => {
      const wx = m.position.x + fx * vm.rearSkidX + rx * zOff;
      const wz = m.position.z + fz * vm.rearSkidX + rz * zOff;
      const wy = gy(wx, wz);
      spawnSkidRibbon('p' + zi, wx, wy, wz, ride.vType === 'bus' ? 0.34 : 0.22);
      if (_skidAccum >= 0.035) {
        spawnTireSmoke(wx, wy, wz, Math.min(1.4, 0.55 + vehicleHandling.slip * 0.18));
      }
    });
    if (_skidAccum >= 0.035) _skidAccum = 0;
  } else {
    _skidAccum = 0.035;
    for (let zi = 0; zi < 4; zi++) clearSkidRibbon('p' + zi);
  }

  // Headlights + beam rig attached to the scene.
  const night = envNight(), rain = envRain();
  const lState = headlightSystem.update(dt, tel, { ambient: 1 - night, rain });
  if (headlightRig) {
    headlightRig.group.position.copy(m.position);
    headlightRig.group.rotation.copy(m.rotation);
    headlightRig.apply(lState, night, rain, dt);
  }
  // Feed the cek custom-shader pipeline (terrain/grass/trees/water/buildings)
  // so the beam washes everything in front of the car, not just standard materials.
  {
    const beam = lState.headlight + lState.mainBeam * 0.85;
    const HU = cekHeadlightUniforms;
    if (headlightRig && beam > 0.01) {
      const c = headlightRig.cfg;
      const fx0 = Math.cos(ride.theta), fz0 = Math.sin(ride.theta);
      const phiB = -lState.beamYaw * 0.55 - ride.theta;
      const dirY = -0.075 + lState.beamPitch * 1.15;
      HU.uHeadPos.value.set(m.position.x + fx0 * c.headX, m.position.y + c.headY, m.position.z + fz0 * c.headX);
      HU.uHeadDir.value.set(Math.cos(phiB), dirY, -Math.sin(phiB)).normalize();
      HU.uHeadRange.value = c.range * (1 + lState.mainBeam * 0.55) + 14.0;
      HU.uHeadStrength.value = beam * (0.8 + lState.mainBeam * 0.6);
      HU.uHeadCosInner.value = Math.cos(c.angle * 0.62);
      HU.uHeadCosOuter.value = Math.cos(c.angle * 1.22);
    } else {
      HU.uHeadStrength.value = 0;
    }
  }

  // Driver + steering wheel animation; hide the head in first person so it never clips the camera.
  m.visible = true;
  if (m.userData.driver) m.userData.driver.visible = true;
  if (m.userData.driverHead) m.userData.driverHead.visible = !isVehFP();
  if (m.userData.steerWheel) {
    if (m.userData.steerMode === 'bar') m.userData.steerWheel.rotation.y = vehicleHandling.steerAngle * 0.85;
    else m.userData.steerWheel.rotation.x = vehicleHandling.steerAngle * 2.1;
  }

  const shX = (Math.random() - .5) * camShake * .16, shY = (Math.random() - .5) * camShake * .12;
  vehCamCtrl.update(dt, m, vehicleHandling, VEH_VIEWS[vehView], inp.steer, shX, shY);

  // First-person cockpit overlay (dash/wheel/hands anchored to the car interior).
  if (isVehFP()) {
    cockpitRig.update(true, ride.vType, camera.position,
      vehicleHandling.yaw,
      vehicleHandling.slopePitch + vehicleHandling.pitch,
      vehicleHandling.roll - vehicleHandling.slopeRoll,
      vehicleHandling.steerAngle);
  } else {
    cockpitRig.update(false, ride.vType, camera.position, 0, 0, 0, 0);
  }

  // Keep logical player position inside the car (grass, minimap, etc.).
  player.pos.set(m.position.x, m.position.y + player.eyeHeight, m.position.z);
  updateDrvHud();
}

function updateTraffic(dt) {
  for (let i = 0; i < cars.length; i++) {
    const c = cars[i];
    if (c.free || !c.path) continue;
    const pth = c.path;
    if (c.bounce) {
      c.s += c.dir * c.spd * dt;
      if (c.s > pth.tot) { c.s = pth.tot; c.dir = -1; }
      if (c.s < 0) { c.s = 0; c.dir = 1; }
    } else {
      c.s = ((c.s + c.dir * c.spd * dt) % pth.tot + pth.tot) % pth.tot;
    }
    const q = pth.at(c.s);
    const x = q.x + c.dir * q.dz * c.lane, z = q.z - c.dir * q.dx * c.lane;
    c.mesh.position.set(x, gy(x, z), z);
    c.mesh.rotation.order = 'YXZ';
    c.mesh.rotation.y = -Math.atan2(q.dz * c.dir, q.dx * c.dir);
  }
}

// ---- Traffic vehicles: nearest 3 get passby voices sharing the main auto context ----
// Every drivable type is voiced by the SAME synth used when you drive it
// (Kerala auto / KSRTC bus / car / bike), heard from outside with distance
// falloff, air-absorption, stereo pan and doppler. Replaces the generic
// spatialAudio synth for all drivable types.
const _trafficVoiceMax = 3;
const _trafficVoiceRange = 90; // metres
const _trafficVoices = new Map(); // car -> { kind, voice, prevPos, vel }
const _avFwd = new THREE.Vector3(), _avRight = new THREE.Vector3();
const _avUp = new THREE.Vector3(0, 1, 0);
const _prevCamPos = new THREE.Vector3(), _camVel = new THREE.Vector3();
let _prevCamSet = false;
const _tvClamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const _trafficFallback = []; // reused scratch: drivable vehicles spatialAudio should NOT voice

// Shared passby math: level/cutoff get darker and quieter with distance,
// velocity projected into the listener frame gives doppler + pan.
function _passbyFrame(dxW, dzW, rvxW, rvzW) {
  const rx = dxW * _avRight.x + dzW * _avRight.z;
  const rz = dxW * _avFwd.x + dzW * _avFwd.z;
  const vx = rvxW * _avRight.x + rvzW * _avRight.z;
  const vz = rvxW * _avFwd.x + rvzW * _avFwd.z;
  const d = Math.hypot(rx, rz);
  const closing = _tvClamp(-(rx * vx + rz * vz) / Math.max(1, d), -60, 60);
  return {
    rx, rz, vx, vz, d,
    dop: Math.pow(343 / (343 - closing), 1.3),
    level: 6 / Math.max(6, d),
    cutoff: _tvClamp(14000 * Math.pow(8 / Math.max(8, d), 0.8), 900, 14000),
    side: _tvClamp(rx / Math.max(d, 4), -1, 1) * 0.9,
  };
}

function _createTrafficVoice(kind) {
  const ctx = autoAudio.ctx;
  if (kind === 'auto') {
    const voice = new AutoAudio({ context: ctx });
    voice.init();
    voice.setView('passby');
    voice.setActive(true);
    return voice;
  }
  if (kind === 'bus') {
    const voice = new BusAudioEngine({ context: ctx });
    voice.init();
    voice.setActive(true);
    return voice;
  }
  // car / bike
  const VoiceCtor = kind === 'bike' ? BikeAudio : CarAudio;
  const voice = new VoiceCtor({ context: ctx, volumes: { master: 0.6, engine: 0.8, fx: 0.7, ambience: 0 } });
  const mods = _VH_VEH_MODS[kind] || _VH_VEH_MODS.car;
  const preset = { engineChar: mods.engineChar, horn: mods.horn, cylinders: mods.cylinders, redline: mods.redline };
  voice.unlock(preset).then(() => voice.setVehicle(preset)).catch(() => {});
  return voice;
}

function _updateTrafficVoice(v, c, fr, spd, dt) {
  const mods = _VH_VEH_MODS[v.kind] || _VH_VEH_MODS.car;
  const sNorm = _tvClamp(spd / 24, 0, 1);
  // no handling model for traffic AI — rpm/throttle estimated from road speed
  if (v.kind === 'auto') {
    const s12 = _tvClamp(spd / 12, 0, 1);
    v.voice.update({
      rpm: 1100 + s12 * 2000,
      throttle: 0.25 + s12 * 0.35,
      brake: 0, handbrake: false, slip: 0,
      speed: spd, roughness: 0.25, engineOn: true,
      relative: { x: fr.rx, z: fr.rz, vx: fr.vx, vz: fr.vz },
    }, dt);
  } else if (v.kind === 'bus') {
    v.voice.update(750 + sNorm * 1500, 0.32 + sNorm * 0.3, spd, false, false, false, dt);
    v.voice.setDistant(fr.level, fr.cutoff, fr.side, fr.dop);
  } else {
    v.voice.update({
      rpm: 900 + sNorm * 2600,
      throttle: 0.3 + sNorm * 0.35,
      brake: 0, handbrake: false, boost: 0.1 + sNorm * 0.2,
      slip: 0, speed: spd, roughness: 0.15, reversing: false,
      engineOn: true, damage: 0,
    }, dt);
    v.voice.setDistant(fr.level, fr.cutoff, fr.side, fr.dop);
  }
}

function updateTrafficVoices(dt) {
  if (!autoAudio.ready || !autoAudio.ctx) {
    // shared context not ready yet (no user gesture, or torn down)
    if (_trafficVoices.size) { for (const v of _trafficVoices.values()) v.voice.dispose(); _trafficVoices.clear(); }
    return;
  }
  const cam = camera.position;
  camera.getWorldDirection(_avFwd); _avFwd.y = 0;
  if (_avFwd.lengthSq() < 1e-8) _avFwd.set(0, 0, -1); else _avFwd.normalize();
  _avRight.crossVectors(_avFwd, _avUp); // fwd x up = listener's right
  if (_prevCamSet && dt > 0) {
    _camVel.set((cam.x - _prevCamPos.x) / dt, 0, (cam.z - _prevCamPos.z) / dt);
    if (_camVel.lengthSq() > 1600) _camVel.set(0, 0, 0); // teleport — drop the spike
  } else _camVel.set(0, 0, 0);
  _prevCamPos.copy(cam); _prevCamSet = true;

  const cand = [];
  for (const c of cars) {
    const vt = c.vType;
    if (vt !== 'auto' && vt !== 'bus' && vt !== 'car' && vt !== 'bike') continue;
    const m = c.mesh;
    if (ride && m === ride.mesh) continue;
    if (c.engineOn === false) continue; // parked with the engine off — stay silent
    const estSpd = Math.abs(c.spd || 0);
    const dx = m.position.x - cam.x, dz = m.position.z - cam.z;
    const d2 = dx * dx + dz * dz;
    if (d2 > _trafficVoiceRange * _trafficVoiceRange) continue;
    if (estSpd < 0.5 && d2 > 1600) continue; // idling beyond 40 m — don't voice it
    cand.push({ c, m, dx, dz, d2 });
  }
  cand.sort((a, b) => a.d2 - b.d2);
  const keep = cand.slice(0, _trafficVoiceMax);
  const keepSet = new Set(keep.map(k => k.c));
  for (const [c, v] of _trafficVoices) {
    if (!keepSet.has(c)) { v.voice.dispose(); _trafficVoices.delete(c); }
  }
  for (const { c, m, dx, dz } of keep) {
    const kind = c.vType || 'car';
    let v = _trafficVoices.get(c);
    if (!v || v.kind !== kind) {
      if (v) { v.voice.dispose(); _trafficVoices.delete(c); }
      v = { kind, voice: _createTrafficVoice(kind), prevPos: m.position.clone(), vel: new THREE.Vector3() };
      _trafficVoices.set(c, v);
    }
    // world velocity from position delta (real motion, rotation-independent)
    if (dt > 0) {
      v.vel.set((m.position.x - v.prevPos.x) / dt, 0, (m.position.z - v.prevPos.z) / dt);
      if (v.vel.lengthSq() > 1600) v.vel.set(0, 0, 0); // teleport — drop the spike
    }
    v.prevPos.copy(m.position);
    const spd = Math.hypot(v.vel.x, v.vel.z);
    // relative velocity in the listener frame
    const dxw = m.position.x - cam.x, dzw = m.position.z - cam.z;
    const dxv = v.vel.x - _camVel.x, dzv = v.vel.z - _camVel.z;
    const fr = _passbyFrame(dxw, dzw, dxv, dzv);
    _updateTrafficVoice(v, c, fr, spd, dt);
  }
}

// =========================================================================
// Map: base canvas, minimap, full map overlay, waypoint
// =========================================================================
const BASE_SZ = 1024;
function buildBaseMap() {
  const c = document.createElement('canvas');
  c.width = c.height = BASE_SZ;
  const g = c.getContext('2d');
  const raster = 256;
  const tmp = document.createElement('canvas');
  tmp.width = tmp.height = raster;
  const tg = tmp.getContext('2d');
  const img = tg.createImageData(raster, raster);
  const d = img.data;
  for (let j = 0; j < raster; j++) {
    for (let i = 0; i < raster; i++) {
      const wx = ((i + 0.5) / raster - 0.5) * W;
      const wz = ((j + 0.5) / raster - 0.5) * W;
      const h = gy(wx, wz);
      let r, gr, b;
      if (h < 0) { r = 14; gr = 56; b = 74; }
      else if (h < 1.15) { r = 142; gr = 120; b = 88; }
      else if (h < 1.8) { r = 62; gr = 118; b = 42; }
      else if (h > 45) { r = 58; gr = 88; b = 44; }
      else { const sh = Math.min(1, Math.max(0, (h - 2) / 20)); r = 40 + sh * 34; gr = 92 + sh * 34; b = 34 + sh * 18; }
      const k = (j * raster + i) * 4;
      d[k] = r; d[k + 1] = gr; d[k + 2] = b; d[k + 3] = 255;
    }
  }
  tg.putImageData(img, 0, 0);
  g.imageSmoothingEnabled = true;
  g.drawImage(tmp, 0, 0, BASE_SZ, BASE_SZ);

  const sc = BASE_SZ / W;
  const toP = (x, z) => [(x + W / 2) * sc, (z + W / 2) * sc];
  // zones
  const zoneCol = { ground: '#3b7832', small: '#3b7832', court: '#0f6b58', marsh: '#2d5c28', yard: '#6b6458', fore: '#6b6458' };
  for (const [nm, q] of Object.entries({ ...ZONES })) {
    if (!zoneCol[nm]) continue;
    const [x0, y0] = toP(q[0] - q[2], q[1] - q[3]);
    const [x1, y1] = toP(q[0] + q[2], q[1] + q[3]);
    g.fillStyle = zoneCol[nm] || '#5e554c';
    g.fillRect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
  }
  // ponds
  g.fillStyle = '#1b6b84';
  let p0 = toP(POND_SMALL.x - POND_SMALL.r, POND_SMALL.z - POND_SMALL.r);
  g.beginPath(); g.arc(toP(POND_SMALL.x, POND_SMALL.z)[0], toP(POND_SMALL.x, POND_SMALL.z)[1], POND_SMALL.r * sc, 0, 6.283); g.fill();
  {
    const c1 = toP(VIVARIUM.x, VIVARIUM.z);
    g.beginPath(); g.ellipse(c1[0], c1[1], 14.45 * sc, 23.8 * sc, 0, 0, 6.283); g.fill();
  }
  // roads
  g.lineCap = 'round'; g.lineJoin = 'round';
  const drawSegs = (arr, col, w) => {
    g.strokeStyle = col; g.lineWidth = w;
    g.beginPath();
    arr.forEach(([a, b, c2, d2]) => {
      const pA = toP(a, b), pB = toP(c2, d2);
      g.moveTo(pA[0], pA[1]); g.lineTo(pB[0], pB[1]);
    });
    g.stroke();
  };
  drawSegs(RD, '#3b3e42', Math.max(2, 9 * sc));
  drawSegs(DR, '#dcdfe3', Math.max(1.2, 5.2 * sc));
  // houses
  g.fillStyle = '#7c6252';
  for (const hs of HOUSES) {
    const [hx, hz, hw, hd] = hs;
    const [x0, y0] = toP(hx - hw / 2, hz - hd / 2);
    g.fillRect(x0, y0, Math.max(1.2, hw * sc), Math.max(1.2, hd * sc));
  }
  // buildings
  g.fillStyle = '#e2e8f0'; g.strokeStyle = '#8b4328'; g.lineWidth = 0.8;
  for (const b of B) {
    const [x0, y0] = toP(b[1] - b[3] / 2, b[2] - b[4] / 2);
    const bw = Math.max(2, b[3] * sc), bh = Math.max(2, b[4] * sc);
    g.fillRect(x0, y0, bw, bh); g.strokeRect(x0, y0, bw, bh);
  }
  // chem lab
  {
    const [x0, y0] = toP(CHEM_LAB.x - CHEM_LAB.width / 2, CHEM_LAB.z - CHEM_LAB.depth / 2);
    g.fillStyle = '#5eead4'; g.strokeStyle = '#0f766e';
    g.fillRect(x0, y0, CHEM_LAB.width * sc, CHEM_LAB.depth * sc);
    g.strokeRect(x0, y0, CHEM_LAB.width * sc, CHEM_LAB.depth * sc);
  }
  // landmarks
  g.fillStyle = '#facc15';
  for (const [nm, L] of Object.entries(LANDMARKS)) {
    if (!L || typeof L.x !== 'number') continue;
    const [lx, lz] = toP(L.x, L.z);
    g.beginPath(); g.arc(lx, lz, 2.2, 0, 6.283); g.fill();
  }
  return c;
}

const baseMap = buildBaseMap();

// ---- waypoint beacon in world ----
const wpBeacon = new THREE.Group();
const wpBeam = new THREE.Mesh(
  new THREE.CylinderGeometry(0.35, 1.2, 140, 12, 1, true),
  new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false })
);
wpBeam.position.y = 70;
wpBeacon.add(wpBeam);
const wpRing = new THREE.Mesh(
  new THREE.RingGeometry(1.6, 2.4, 24).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
);
wpRing.position.y = 0.35;
wpBeacon.add(wpRing);
wpBeacon.visible = false;
scene.add(wpBeacon);
let waypoint = null;

function setWaypoint(x, z) {
  x = Math.max(-760, Math.min(760, x));
  z = Math.max(-760, Math.min(760, z));
  waypoint = { x, z };
  wpBeacon.position.set(x, gy(x, z), z);
  wpBeacon.visible = true;
  drawFullMap();
}
function clearWaypoint() {
  waypoint = null;
  wpBeacon.visible = false;
  drawFullMap();
}

// ---- DOM: minimap + full map overlay ----
const uiRoot = document.getElementById('canvas-container') || document.body;

const mmWrap = document.createElement('div');
mmWrap.id = 'ow-minimap';
mmWrap.title = 'Click to open the full map (M)';
const mmCanvas = document.createElement('canvas');
mmCanvas.id = 'ow-minimap-canvas';
mmCanvas.width = mmCanvas.height = 172;
mmWrap.appendChild(mmCanvas);
const mmDist = document.createElement('div');
mmDist.id = 'ow-mm-dist';
mmDist.hidden = true;
mmWrap.appendChild(mmDist);
uiRoot.appendChild(mmWrap);
const mmCtx = mmCanvas.getContext('2d');
const hintEl = document.createElement('div');
hintEl.id = 'ow-vehicle-hint';
hintEl.hidden = true;
uiRoot.appendChild(hintEl);

// Lightweight in-vehicle HUD (speed / gear / mode / lights / handbrake).
const drvHudEl = document.createElement('div');
drvHudEl.id = 'drvHud';
drvHudEl.hidden = true;
drvHudEl.innerHTML = `
  <div id="dhLeft"><div id="dhSpd">0</div><div id="dhUnit">km/h</div></div>
  <div id="dhGear">N</div>
  <div id="dhInfo">
    <span id="dhPreset">G6</span>
    <span id="dhCam">3P FAR</span>
    <span id="dhLight">LIGHTS</span>
    <span id="dhEng">ENGINE</span>
    <span id="dhSig"><i id="dhSigL">◀</i><i id="dhSigR">▶</i></span>
    <span id="dhHb">HB</span>
  </div>`;
uiRoot.appendChild(drvHudEl);
const drvHudStyle = document.createElement('style');
drvHudStyle.id = 'drv-hud-style';
drvHudStyle.textContent = `
#drvHud{position:fixed;right:18px;bottom:104px;z-index:30;display:flex;align-items:center;gap:12px;padding:8px 14px;border-radius:12px;background:rgba(8,15,24,.72);border:1px solid rgba(148,163,184,.28);color:#e2e8f0;font:600 12px/1.1 system-ui,sans-serif;backdrop-filter:blur(6px);pointer-events:none;text-shadow:0 1px 2px rgba(0,0,0,.6)}
#drvHud[hidden]{display:none!important}
#dhSpd{font:800 26px/1 system-ui,sans-serif;color:#f8fafc;min-width:52px;text-align:right}
#dhUnit{font:600 9px/1 system-ui,sans-serif;color:#94a3b8;text-transform:uppercase;letter-spacing:.08em;margin-top:2px}
#dhLeft{display:flex;flex-direction:column;align-items:flex-end}
#dhGear{font:800 20px/1 system-ui,sans-serif;color:#facc15;min-width:22px;text-align:center;border-left:1px solid rgba(148,163,184,.25);border-right:1px solid rgba(148,163,184,.25);padding:0 8px}
#dhInfo{display:flex;flex-direction:column;gap:3px;font:600 10px/1.1 system-ui,sans-serif;color:#cbd5e1;letter-spacing:.04em}
#dhLight.on{color:#7dd3fc}
#dhHb.on{color:#f87171}
#dhEng{color:#64748b}
#dhEng.on{color:#4ade80}
#dhEng.off{color:#fb923c}
#dhSig{display:flex;gap:8px;font-size:12px}
#dhSig i{font-style:normal;color:#334155;transition:color .09s}
#dhSigL.on,#dhSigR.on{color:#4ade80}
#dhCam{color:#a7f3d0}
`;
document.head.appendChild(drvHudStyle);

const fmWrap = document.createElement('div');
fmWrap.id = 'ow-fullmap';
fmWrap.hidden = true;
fmWrap.innerHTML = `
  <div id="ow-fm-card">
    <div id="ow-fm-top">
      <b>CE Karunagappally &middot; Open World Map</b>
      <span id="ow-fm-info">Click the map to set a waypoint. Press M to close.</span>
      <span class="ow-fm-actions">
        <button id="ow-fm-tp" type="button" disabled>Teleport</button>
        <button id="ow-fm-view" type="button">World view</button>
        <button id="ow-fm-clear" type="button">Clear</button>
        <button id="ow-fm-close" type="button">Close (M)</button>
      </span>
    </div>
    <canvas id="ow-fm-canvas" width="720" height="720"></canvas>
  </div>`;
uiRoot.appendChild(fmWrap);
const fmCanvas = document.getElementById('ow-fm-canvas');
const fmCtx = fmCanvas.getContext('2d');
const fmInfo = document.getElementById('ow-fm-info');
const fmTp = document.getElementById('ow-fm-tp');
const fmClose = document.getElementById('ow-fm-close');
const fmClear = document.getElementById('ow-fm-clear');
const fmView = document.getElementById('ow-fm-view');
let fullMapOpen = false;

const MAP_VIEWS = {
  campus: { cx: -92, cz: 18, span: 470 },
  world: { cx: 0, cz: 0, span: W },
};
let mapView = 'campus';
// [label, x, z, labelOffsetX, labelOffsetY] in map pixels at 720 canvas
const CAMPUS_LABELS = [
  ['A Block', -8, 0, 0, -26],
  ['Canteen', 11.5, -36.7, 34, -6],
  ['Main Ground', -66, -96, 0, -22],
  ['D Block', -234, -46, 0, -24],
  ['Chem Lab', -216, -18, 0, 24],
  ['Gate', -268.5, 0.4, 6, -26],
  ['Parking', -261, -21, -34, 14],
  ['B Block', -38, 118, 36, -20],
  ['C Block', 8.3, 106, 42, 4],
  ['Vivarium', VIVARIUM.x, VIVARIUM.z, 0, -22],
  ['Puppy', PUPPY.x, PUPPY.z, 0, 16],
  ['Small Ground', -59, 77, -46, 6],
  ['Volleyball', 4, 82, 40, 14],
];
const WORLD_LABELS = [
  ['Backwaters', 340, 340, 0, -14],
  ['Lighthouse', -590, 520, 0, -16],
  ['Temple', -154, 440, 0, -16],
  ['Masjid', -50, -465, 0, -16],
];

function getPlayerXZ() {
  if (ride && ride.mesh) {
    const m = ride.mesh;
    const theta = vehicleHandling ? vehicleHandling.yaw : -m.rotation.y;
    const mapYaw = Math.atan2(-Math.cos(theta), -Math.sin(theta));
    return [m.position.x, m.position.z, mapYaw];
  }
  if (isFPS) return [player.pos.x, player.pos.z, player.yaw];
  return [camera.position.x, camera.position.z, Math.atan2(-(camera.getWorldDirection(new THREE.Vector3()).x), -(camera.getWorldDirection(new THREE.Vector3()).z))];
}

function drawMinimap() {
  const [px0, pz0, yaw] = getPlayerXZ();
  const s = mmCanvas.width, span = 300, half = s / 2;
  const scale = s / span;
  const mapRot = yaw;
  mmCtx.clearRect(0, 0, s, s);
  mmCtx.save();
  mmCtx.beginPath(); mmCtx.arc(half, half, half - 1, 0, 6.283); mmCtx.clip();
  mmCtx.translate(half, half);
  mmCtx.rotate(mapRot);
  const baseSize = W * scale;
  mmCtx.drawImage(baseMap, -px0 * scale - baseSize / 2, -pz0 * scale - baseSize / 2, baseSize, baseSize);
  // vehicles
  const toLocal = (x, z) => [(x - px0) * scale, (z - pz0) * scale];
  for (const v of vehicles) {
    if (ride && v.mesh === ride.mesh) continue;
    const [vx, vz] = toLocal(v.mesh.position.x, v.mesh.position.z);
    if (Math.abs(vx) > half * 1.5 || Math.abs(vz) > half * 1.5) continue;
    mmCtx.fillStyle = v.free ? '#facc15' : '#f8fafc';
    mmCtx.fillRect(vx - 2, vz - 2, 4, 4);
  }
  // puppy & vivarium markers
  for (const [mx, mz, col] of [[PUPPY.x, PUPPY.z, '#fde68a'], [VIVARIUM.x, VIVARIUM.z, '#6ee7b7'], [CHEM_LAB.x, CHEM_LAB.z, '#2dd4bf']]) {
    const [ux, uz] = toLocal(mx, mz);
    mmCtx.fillStyle = col;
    mmCtx.beginPath(); mmCtx.arc(ux, uz, 3, 0, 6.283); mmCtx.fill();
  }
  // waypoint
  if (waypoint) {
    const [wx, wz] = toLocal(waypoint.x, waypoint.z);
    mmCtx.strokeStyle = '#38bdf8'; mmCtx.lineWidth = 2; mmCtx.setLineDash([6, 4]);
    mmCtx.beginPath(); mmCtx.moveTo(0, 0); mmCtx.lineTo(wx, wz); mmCtx.stroke(); mmCtx.setLineDash([]);
    mmCtx.fillStyle = '#f43f5e'; mmCtx.beginPath(); mmCtx.arc(wx, wz, 5, 0, 6.283); mmCtx.fill();
    mmCtx.strokeStyle = '#fff'; mmCtx.lineWidth = 1.5; mmCtx.stroke();
  }
  mmCtx.restore();
  // player arrow fixed pointing up
  mmCtx.save();
  mmCtx.translate(half, half);
  mmCtx.fillStyle = ride ? '#facc15' : '#38bdf8';
  mmCtx.strokeStyle = '#fff'; mmCtx.lineWidth = 1.6;
  mmCtx.beginPath(); mmCtx.moveTo(0, -8); mmCtx.lineTo(6, 6); mmCtx.lineTo(0, 3); mmCtx.lineTo(-6, 6); mmCtx.closePath();
  mmCtx.fill(); mmCtx.stroke();
  mmCtx.restore();
  // north badge
  const na = mapRot, nR = half - 14;
  const nx = half + Math.sin(na) * nR, ny = half - Math.cos(na) * nR;
  mmCtx.fillStyle = 'rgba(11,21,30,0.9)';
  mmCtx.beginPath(); mmCtx.arc(nx, ny, 9, 0, 6.283); mmCtx.fill();
  mmCtx.strokeStyle = '#f43f5e'; mmCtx.lineWidth = 1.5; mmCtx.stroke();
  mmCtx.fillStyle = '#f8fafc'; mmCtx.font = '700 10px sans-serif'; mmCtx.textAlign = 'center';
  mmCtx.fillText('N', nx, ny + 3.5);
  // waypoint distance
  if (waypoint) {
    const dist = Math.round(Math.hypot(waypoint.x - px0, waypoint.z - pz0));
    mmDist.hidden = false; mmDist.textContent = 'WP: ' + dist + ' m';
  } else mmDist.hidden = true;
}

const fmProject = { toFM: (x, z) => [0, 0], view: MAP_VIEWS.campus };

function drawMapLabel(text, x, y, anchor) {
  fmCtx.font = '700 12px sans-serif';
  const tw = fmCtx.measureText(text).width + 10;
  let bx = x - tw / 2;
  if (anchor === 'left') bx = x - tw;
  else if (anchor === 'right') bx = x;
  const by = y - 10;
  fmCtx.fillStyle = 'rgba(8, 17, 26, 0.82)';
  fmCtx.beginPath();
  if (fmCtx.roundRect) fmCtx.roundRect(bx, by, tw, 17, 5); else fmCtx.rect(bx, by, tw, 17);
  fmCtx.fill();
  fmCtx.fillStyle = '#e2e8f0';
  fmCtx.textAlign = 'left'; fmCtx.textBaseline = 'middle';
  fmCtx.fillText(text, bx + 5, y - 1);
  fmCtx.textBaseline = 'alphabetic';
}

function drawFullMap() {
  if (!fullMapOpen) return;
  const s = fmCanvas.width;
  const view = MAP_VIEWS[mapView];
  fmCtx.clearRect(0, 0, s, s);
  const sc = BASE_SZ / W;
  const sx = (view.cx - view.span / 2 + W / 2) * sc;
  const sy = (view.cz - view.span / 2 + W / 2) * sc;
  const sw = view.span * sc;
  fmCtx.imageSmoothingEnabled = true;
  fmCtx.drawImage(baseMap, sx, sy, sw, sw, 0, 0, s, s);
  const toFM = (x, z) => [((x - view.cx) / view.span + 0.5) * s, ((z - view.cz) / view.span + 0.5) * s];
  fmProject.toFM = toFM; fmProject.view = view;

  // scale bar (bottom-left)
  const meters = mapView === 'campus' ? 50 : 250;
  const barPx = (meters / view.span) * s;
  fmCtx.fillStyle = 'rgba(8, 17, 26, 0.72)';
  fmCtx.fillRect(14, s - 34, barPx + 18, 22);
  fmCtx.strokeStyle = '#e2e8f0'; fmCtx.lineWidth = 2;
  fmCtx.beginPath(); fmCtx.moveTo(22, s - 22); fmCtx.lineTo(22 + barPx, s - 22); fmCtx.stroke();
  fmCtx.fillStyle = '#e2e8f0'; fmCtx.font = '600 10px sans-serif'; fmCtx.textAlign = 'left';
  fmCtx.fillText(meters + ' m', 26 + barPx, s - 19);

  if (mapView === 'campus') {
    for (const [nm, x, z, ox, oy] of CAMPUS_LABELS) {
      const [px, py] = toFM(x, z);
      const lx = px + ox, ly = py + oy + 8;
      if (ox || oy) {
        fmCtx.strokeStyle = 'rgba(226, 232, 240, 0.55)'; fmCtx.lineWidth = 1;
        fmCtx.beginPath(); fmCtx.moveTo(px, py); fmCtx.lineTo(lx, ly); fmCtx.stroke();
        fmCtx.fillStyle = '#f8fafc';
        fmCtx.beginPath(); fmCtx.arc(px, py, 2.6, 0, 6.283); fmCtx.fill();
      }
      const anchor = ox > 12 ? 'right' : ox < -12 ? 'left' : 'center';
      drawMapLabel(nm, lx, ly, anchor);
    }
  } else {
    for (const [nm, x, z, , oy] of WORLD_LABELS) {
      const [px, py] = toFM(x, z);
      drawMapLabel(nm, px, py + oy, 'center');
    }
    // campus highlight box
    const [cx0, cz0] = toFM(-286, -78), [cx1, cz1] = toFM(80, 142);
    fmCtx.strokeStyle = '#facc15'; fmCtx.lineWidth = 2; fmCtx.setLineDash([6, 4]);
    fmCtx.strokeRect(cx0, cz0, cx1 - cx0, cz1 - cz0); fmCtx.setLineDash([]);
    const [mx, my] = toFM(-92, -78);
    fmCtx.font = '700 13px sans-serif';
    const cw = fmCtx.measureText('CE Karunagappally Campus').width + 16;
    fmCtx.fillStyle = 'rgba(8, 17, 26, 0.86)';
    fmCtx.fillRect(mx - cw / 2, my - 27, cw, 20);
    fmCtx.fillStyle = '#fde047'; fmCtx.textAlign = 'center';
    fmCtx.fillText('CE Karunagappally Campus', mx, my - 12);
  }

  const [px0, pz0, hd] = getPlayerXZ();
  const [plx, plz] = toFM(px0, pz0);
  if (waypoint) {
    const [wx, wz] = toFM(waypoint.x, waypoint.z);
    fmCtx.strokeStyle = '#38bdf8'; fmCtx.lineWidth = 2.5; fmCtx.setLineDash([7, 5]);
    fmCtx.beginPath(); fmCtx.moveTo(plx, plz); fmCtx.lineTo(wx, wz); fmCtx.stroke(); fmCtx.setLineDash([]);
    fmCtx.fillStyle = '#f43f5e'; fmCtx.beginPath(); fmCtx.arc(wx, wz, 7, 0, 6.283); fmCtx.fill();
    fmCtx.strokeStyle = '#fff'; fmCtx.lineWidth = 2; fmCtx.stroke();
    const dist = Math.round(Math.hypot(waypoint.x - px0, waypoint.z - pz0));
    fmInfo.textContent = 'Waypoint at (' + Math.round(waypoint.x) + ', ' + Math.round(waypoint.z) + ') - ' + dist + ' m away. Right-click to clear.';
  } else {
    fmInfo.textContent = 'Click anywhere on the map to set a waypoint. Press M or Esc to close.';
  }
  fmTp.disabled = !waypoint;
  fmView.textContent = mapView === 'campus' ? 'World view' : 'Campus view';
  // player arrow
  if (plx > -20 && plx < s + 20 && plz > -20 && plz < s + 20) {
    fmCtx.save();
    fmCtx.translate(plx, plz);
    fmCtx.rotate(-hd);
    fmCtx.fillStyle = ride ? '#facc15' : '#38bdf8';
    fmCtx.strokeStyle = '#fff'; fmCtx.lineWidth = 1.8;
    fmCtx.beginPath(); fmCtx.moveTo(0, -11); fmCtx.lineTo(7.5, 8); fmCtx.lineTo(0, 4.5); fmCtx.lineTo(-7.5, 8); fmCtx.closePath();
    fmCtx.fill(); fmCtx.stroke();
    fmCtx.restore();
  }
}

function toggleFullMap(force) {
  fullMapOpen = typeof force === 'boolean' ? force : !fullMapOpen;
  fmWrap.hidden = !fullMapOpen;
  if (fullMapOpen) {
    // release pointer lock without leaving FPS mode so the map is clickable
    try { if (typeof releasePointerForUI === 'function') releasePointerForUI(); } catch (e) {}
    drawFullMap();
  } else {
    try { if (isFPS && typeof capturePointerForUI === 'function') capturePointerForUI(); } catch (e) {}
  }
}

function teleportToWaypoint() {
  if (!waypoint) return;
  const wx = waypoint.x, wz = waypoint.z, y = gy(wx, wz);
  if (ride) {
    vehicleHandling.teleport(wx, wz, vehicleHandling.yaw);
    vehCamCtrl.reset(ride.mesh.position);
  } else if (isFPS) {
    player.pos.set(wx, y + player.eyeHeight, wz);
    player.velY = 0;
    camera.position.copy(player.pos);
  } else {
    stopFly();
    camera.position.set(wx, Math.max(y + 24, 28), wz);
    if (window.__campusEngine && window.__campusEngine.orbitControls) {
      window.__campusEngine.orbitControls.target.set(wx, y, wz);
      window.__campusEngine.orbitControls.update();
    }
  }
  toggleFullMap(false);
}

_hmrOn(mmWrap, 'click', () => toggleFullMap(true));
_hmrOn(fmClose, 'click', () => toggleFullMap(false));
_hmrOn(fmTp, 'click', teleportToWaypoint);
_hmrOn(fmClear, 'click', clearWaypoint);
_hmrOn(fmCanvas, 'click', (e) => {
  const r = fmCanvas.getBoundingClientRect();
  const u = (e.clientX - r.left) / r.width;
  const v = (e.clientY - r.top) / r.height;
  const view = MAP_VIEWS[mapView];
  setWaypoint(view.cx + (u - 0.5) * view.span, view.cz + (v - 0.5) * view.span);
});
_hmrOn(fmCanvas, 'contextmenu', (e) => { e.preventDefault(); clearWaypoint(); });
_hmrOn(fmView, 'click', () => {
  mapView = mapView === 'campus' ? 'world' : 'campus';
  drawFullMap();
});

const btnOpenMap = document.getElementById('btn-open-map');
if (btnOpenMap) _hmrOn(btnOpenMap, 'click', () => toggleFullMap(true));

_hmrOn(window, 'keydown', (e) => {
  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.code === 'KeyM' && !e.repeat) {
    e.preventDefault();
    toggleFullMap();
  } else if (e.code === 'Escape' && fullMapOpen) {
    e.preventDefault();
    e.stopPropagation();
    toggleFullMap(false);
  } else if (e.code === 'KeyE' && !e.repeat) {
    if (fullMapOpen) return;
    if (document.body.classList.contains('puppy-lab-open')) return;
    if (!isFPS) return;
    if (ride) exitVehicle();
    else if (!shared.driving) {
      const v = nearestVehicle(10);
      if (v) enterVehicle(v);
    }
  }
}, true);

// =========================================================================
// Frame update
// =========================================================================
// Per-vehicle rig manager: every vehicle in range with its lights on gets a fake rig
// (emissive lenses + halos + volumetric cones, no real SpotLights) so parked and passing
// traffic vehicles carry their headlights too. The ridden vehicle keeps its full rig.
const _IDLE_TELEM = { brake: 0, handbrake: false, reversing: false, accel: 0, steer: 0 };
const RIG_RANGE_SQ = 70 * 70;
const RIG_MAX_FAKE = 8;

function updateVehicleRigs(dt, now) {
  const night = envNight(), rain = envRain();
  const ambient = 1 - night;
  const cam = camera.position;
  // Two passes: collect the in-range lit candidates, update the nearest RIG_MAX_FAKE
  const cand = [];
  for (let i = 0; i < cars.length; i++) {
    const c = cars[i];
    const m = c.mesh;
    if (!m) continue;
    if (ride && m === ride.mesh) continue; // ride handled in updateDriving
    const dx = m.position.x - cam.x, dz = m.position.z - cam.z;
    const d2 = dx * dx + dz * dz;
    if (d2 > RIG_RANGE_SQ) {
      if (c.rig) { c.rig.dispose(); c.rig = null; }
      continue;
    }
    const lights = lightsOf(c);
    const s = lights.update(dt, _IDLE_TELEM, { ambient, rain });
    const lit = s.headlight > 0.02 || s.parking > 0.02 || s.brake > 0.02 || s.left > 0.02 || s.right > 0.02;
    if (!lit) {
      if (c.rig) { c.rig.dispose(); c.rig = null; }
      continue;
    }
    cand.push({ c, m, s, d2 });
  }
  cand.sort((a, b) => a.d2 - b.d2);
  if (cand.length > RIG_MAX_FAKE) {
    // Over budget: leave the farthest vehicles exactly as they are this frame
    // (no dispose/recreate churn); they get updated when nearer ones drop out.
    cand.length = RIG_MAX_FAKE;
  }
  applyTrafficBeams(cand, night, rain, dt);
  for (const { c, m, s } of cand) {
    if (!c.rig) c.rig = new ThreeHeadlightRig(THREE, m, { preset: c.vType || 'car', scene, fake: true });
    c.rig.group.position.copy(m.position);
    c.rig.group.rotation.copy(m.rotation);
    c.rig.apply(s, night, rain, dt);
  }
}

export function updateGameplay(dt, now) {
  // Leaving FPS mode exits the car.
  if (shared.driving && !isFPS) exitVehicle();

  // Traffic engines are on at all times (they are moving campus/traffic vehicles);
// parked vehicles default to engine-off and are started with E or *.
  updateTraffic(dt);
  camShake = Math.max(0, camShake - dt * 2.8);

  updateTireFX(dt);
  updateExhaustFX(dt);
  updateTrafficRigidBodies(dt);
  // Drivable types are voiced by their own synths via updateTrafficVoices; spatialAudio is only a fallback
  _trafficFallback.length = 0;
  for (const c of cars) { const vt = c.vType; if (vt !== 'auto' && vt !== 'bus' && vt !== 'car' && vt !== 'bike') _trafficFallback.push(c); }
  if (_trafficFallback.length) spatialAudio.update(dt, camera, _trafficFallback, ride ? ride.mesh : null);
  updateTrafficVoices(dt);
  updateVehicleRigs(dt, now);

  if (ride) updateDriving(dt);

  // Vehicle plows into pedestrians/students: ragdoll launch, impact thump scaled by mass & speed (cek port).
  if (ride && Math.abs(ride.spd) > 2) {
    const nh = (typeof window !== 'undefined') ? window.__campusNPCs : null;
    const rd = (typeof window !== 'undefined') ? window.__campusRagdoll : null;
    if (nh && rd && typeof nh.allPeople === 'function' && typeof rd.spawnRagdoll === 'function') {
      const people = nh.allPeople();
      const spdAbs = Math.abs(ride.spd);
      const vMassMul = { bike: 0.52, auto: 0.70, car: 1.0, bus: 1.48 }[ride.vType] || 1.0;
      const colR = (ride.vType === 'bus' ? 2.6 : ride.vType === 'bike' ? 1.2 : 2.0) + 0.85;
      const fx0 = Math.cos(ride.theta), fz0 = Math.sin(ride.theta);
      for (const pg of people) {
        if (pg.userData.rag) continue;
        const dx = pg.position.x - ride.mesh.position.x, dz = pg.position.z - ride.mesh.position.z;
        if (dx * dx + dz * dz >= colR * colR) continue;
        const l = Math.hypot(dx, dz) || 1, nx = dx / l, nz = dz / l;
        const pwr = Math.min(12.5, spdAbs * 0.58 * vMassMul);
        const lift = Math.min(4.8, 0.55 + spdAbs * 0.18 * vMassMul);
        const spinSign = (fx0 * nz - fz0 * nx) >= 0 ? 1 : -1;
        const vel = vehicleHandling && vehicleHandling.vel;
        const vxI = nx * pwr * 0.65 + (vel ? vel.x * 0.52 : 0);
        const vzI = nz * pwr * 0.65 + (vel ? vel.z * 0.52 : 0);
        rd.spawnRagdoll(pg, vxI, lift, vzI, 7, true, spinSign);
        sfxVehicleBodyHit(spdAbs, vMassMul);
        if (spdAbs > 4.5 && typeof rd.spawnBloodBurst === 'function') {
          rd.spawnBloodBurst(new THREE.Vector3(pg.position.x, pg.position.y + 0.9, pg.position.z), new THREE.Vector3(nx, 0.2, nz), Math.min(1.5, 0.45 + spdAbs * 0.06 * vMassMul), 'torso');
        }
        camShake = Math.max(camShake, Math.min(0.28, 0.06 + spdAbs * 0.012 * vMassMul));
      }
    }
  }

  // Proximity prompt.
  if (isFPS && !ride && !shared.driving && !fullMapOpen) {
    const near = nearestVehicle(10);
    if (near) {
      const vt = near.vType || 'car';
      const label = vt === 'bus' ? 'bus' : vt === 'auto' ? 'auto' : vt === 'bike' ? 'motorcycle' : 'car';
      hintEl.hidden = false;
      hintEl.innerHTML = 'Press <kbd>E</kbd> to drive the ' + label;
    } else hintEl.hidden = true;
  } else hintEl.hidden = true;

  // Minimap (hidden while the full map is open).
  if (!fullMapOpen) drawMinimap();
}

// expose for smoke tests, HMR and the main animation loop (reads window.__campusGameplay).
// Note: registerHmrModule('Gameplay', handle) assigns window.__campusGameplay = handle,
// so the handle itself must carry enterVehicle/exitVehicle/update/dispose.
const gameplayHandle = {
    vehicles, enterVehicle, exitVehicle, toggleFullMap, setWaypoint, clearWaypoint,
    update: updateGameplay, dispose: _disposeGameplay, sharedUniforms: null,
    get activeVehicle() { return ride; },
    get ride() { return ride; },
    get vehicleHandling() { return vehicleHandling; },
    get vehicleAudio() { return vAudio(ride && ride.vType); },
    get carAudio() { return carAudio; },
    get bikeAudio() { return bikeAudio; },
    get busAudio() { return busAudio; },
    get autoAudio() { return autoAudio; },
    get autoIgnition() {
      const c = entryOf(ride && ride.mesh ? ride.mesh : null);
      return c ? (c.ign || { on: c.engineOn !== false, cranking: false, crankEndsAt: 0 }) : { on: false, cranking: false, crankEndsAt: 0 };
    },
    get trafficVoices() { return _trafficVoices; },
    get spatialAudio() { return spatialAudio; },
    get headlightSystem() { return headlightSystem; },
    get headlightRig() { return headlightRig; },
    get cockpitRig() { return cockpitRig; },
    get vehCamCtrl() { return vehCamCtrl; },
    get vehFP() { return isVehFP(); },
    get vehView() { return vehView; },
    get vehViewName() { return VEH_VIEWS[vehView]; },
    get isFPS() { return isFPS; },
    get player() { return player; },
    keys,
};
window.__openWorldGameplay = gameplayHandle;
registerHmrModule('Gameplay', gameplayHandle);

// =========================================================================
// HMR lifecycle: tear down this module instance before re-evaluation.
// =========================================================================
function _disposeGameplay() {
  _hmrOffAll();
  try { clearTimeout(showToast._timer); } catch (err) {}
  try { if (ride) exitVehicle(); } catch (err) {}
  try { shared.driving = false; } catch (err) {}
  try { document.body.classList.remove('driving'); } catch (err) {}
  try { if (busAudio._offTimer) clearTimeout(busAudio._offTimer); } catch (err) {}
  try { for (const v of _trafficVoices.values()) v.voice.dispose(); _trafficVoices.clear(); } catch (err) {}
  try { autoAudio.setActive(false); autoAudio.dispose(); } catch (err) {}
  try { busAudio.setMuted(true); if (busAudio.ctx) busAudio.ctx.close(); } catch (err) {}
  try { spatialAudio.setMuted(true); if (spatialAudio.ctx) spatialAudio.ctx.close(); } catch (err) {}
  try { carAudio.dispose(); } catch (err) {}
  try { bikeAudio.dispose(); } catch (err) {}
  try { if (headlightRig) { headlightRig.dispose(); headlightRig = null; } } catch (err) {}
  try {
    cekHeadlightUniforms.uHeadStrength.value = 0;
    cekHeadlightUniforms.uTrafStrength.value[0] = 0;
    cekHeadlightUniforms.uTrafStrength.value[1] = 0;
    for (const entry of _beamPool) for (const { spot } of entry.lamps) spot.intensity = 0;
  } catch (err) {}
  try {
    if (cockpitRig && cockpitRig.group) {
      if (cockpitRig.group.parent) cockpitRig.group.parent.remove(cockpitRig.group);
      disposeObject3D(cockpitRig.group);
    }
  } catch (err) {}
  try { vehScrapeFx.dispose(); } catch (err) {}
  try {
    clearTireFX();
    clearExhaustFX();
    setTrafficPhysicsWorld({ scene: null, getCars: () => [], getRide: () => null });
  } catch (err) {}
  for (const c of vehicles.splice(0)) {
    try { if (c.rig) c.rig.dispose(); } catch (err) {}
    try { const v = c.mesh; if (v) { if (v.parent) v.parent.remove(v); disposeObject3D(v); } } catch (err) {}
  }
  ride = null;
  vehicleHandling = null;
  try { if (wpBeacon) { if (wpBeacon.parent) wpBeacon.parent.remove(wpBeacon); disposeObject3D(wpBeacon); } } catch (err) {}
  // Remove the DOM this module appended (minimap, hint, HUD, full map overlay).
  try { if (mmWrap.parentNode) mmWrap.parentNode.removeChild(mmWrap); } catch (err) {}
  try { if (hintEl.parentNode) hintEl.parentNode.removeChild(hintEl); } catch (err) {}
  try { if (fmWrap.parentNode) fmWrap.parentNode.removeChild(fmWrap); } catch (err) {}
  try { if (drvHudEl && drvHudEl.parentNode) drvHudEl.parentNode.removeChild(drvHudEl); } catch (err) {}
  try { if (drvHudStyle && drvHudStyle.parentNode) drvHudStyle.parentNode.removeChild(drvHudStyle); } catch (err) {}
  try { delete window.__openWorldGameplay; } catch (err) {}
  try { delete window.__campusGameplay; } catch (err) {}
}
