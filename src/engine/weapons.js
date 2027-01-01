// FPS weapons: Sundown Range gun system (ported from cek_open-world.html),
// bio-scanner passthrough, procedural destruction, lighting presets.
// Global THREE (r128) — never import THREE.

import { shared } from './state.js';
import { camera, renderer, scene } from './renderer.js';
import { destructibles, solidBoxes } from './world.js';
import { getTerrainHeight } from '../world/layout.js';
import { isFPS, pointerLocked, fpsMouseFree, player, keys } from './fps.js';
import { setPreset as setTodPreset, snapHour, PRESETS } from './timeOfDay.js';
import { allPeople, npcs } from './npcs.js';
import { spawnRagdoll, spawnBloodBurst } from './ragdoll.js';
import {
  soundMuted, setCombatAudioMuted, ensureCombatAudio,
  srBurst, srTone, srClick, srThud, srPlayBodyHit, srExplosionSound
} from './combatAudio.js';
import { recycleHmrModule, registerHmrModule, disposeObject3D } from './hmrState.js';

// Tear down the previous module instance BEFORE anything is created on re-evaluation.
recycleHmrModule('Weapons');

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

// audioCtx / soundMuted are live bindings from combatAudio — vivarium.js re-imports
// them here, so re-export the SAME bindings (not copies).
export { audioCtx, soundMuted } from './combatAudio.js';
export { npcs } from './npcs.js';

export const projectiles = [];
export const explosions = [];
export const debrisList = [];
export const hitCountEl = document.getElementById('hit-count');
const weaponNameEl = document.getElementById('weapon-name');
const hitCountSafe = () => (shared ? shared.hitCount : 0);
const drivingSafe = () => !!(shared && shared.driving);

// Thin wrapper kept for vivarium.js (ensureAudio contract).
export function ensureAudio() { return ensureCombatAudio(); }

// ============================================================================
// 11. WEAPON VIEWMODEL SCENE (Sundown Range port) + 1P GUNS
// ============================================================================
export const weaponRig = new THREE.Group();
camera.add(weaponRig);
scene.add(camera);
weaponRig.visible = false;

// ---- Viewmodel scene (own scene rendered after the main pass) -------------
const vmScene = new THREE.Scene();
const vmCam = new THREE.PerspectiveCamera(60, (camera.aspect || 1), 0.01, 12);
const vmHemi = new THREE.HemisphereLight(0xffdfb8, 0x343848, 0.95);
vmScene.add(vmHemi);
const vmDirL = new THREE.DirectionalLight(0xffcfa0, 2.2);
vmDirL.position.set(6, 10, 4);
vmScene.add(vmDirL);

const srGeo = new THREE.BoxGeometry(1, 1, 1);
const srCyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 10).rotateX(Math.PI / 2);
const _srPlane = new THREE.PlaneGeometry(1, 1);
const fbGeo = new THREE.SphereGeometry(0.9, 16, 16);
const ringGeo = new THREE.RingGeometry(0.5, 1.3, 24);

const srMats = {};
function srMat(c) {
  if (srMats[c]) return srMats[c];
  const isMetal = (c === 0x25272c || c === 0xb9bec6);
  const isWood = (c === 0x7a4a22);
  return (srMats[c] = new THREE.MeshStandardMaterial({
    color: c, roughness: isMetal ? 0.34 : isWood ? 0.78 : 0.62,
    metalness: isMetal ? 0.76 : isWood ? 0.04 : 0.18, envMapIntensity: isMetal ? 1.25 : 0.45
  }));
}

function srBox(p, x, y, z, w, h, d, c, isCyl) {
  const m = new THREE.Mesh(isCyl ? srCyl : srGeo, srMat(c));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  p.add(m);
  return m;
}
function srTex(w, h, f) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  f(c.getContext('2d'));
  return new THREE.CanvasTexture(c);
}
const srDot = srTex(64, 64, g => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, '#fff'); r.addColorStop(0.4, '#fffb'); r.addColorStop(1, '#fff0');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
});
const srHoleTex = srTex(64, 64, g => {
  g.translate(32, 32); g.fillStyle = '#0008'; g.beginPath();
  for (let i = 0; i < 14; i++) { const a = i * 0.45, r = 13 + Math.random() * 16; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.fill(); g.fillStyle = '#060403'; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill();
});
const srHoleMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, map: srHoleTex });

// [name,damage,rpm,auto,mag,reserve,spread,kickUp,kickSide,reloadTime,pellets,range,[lp,decay,thump,vol],muzzleZ,parts]
const _M = 0x25272c, _W = 0x7a4a22, _S = 0xb9bec6, _G = 0x4d5c36;
const SR_WP = [
  ['Pistol', 34, 380, 0, 15, 90, 0.008, 0.018, 0.004, 1.3, 1, 30, [3200, 0.2, 170, 0.6], -0.25, [[0, 0.03, -0.08, 0.05, 0.07, 0.3, _M], [0, -0.07, 0.03, 0.045, 0.15, 0.07, _M], [0, 0.075, -0.21, 0.012, 0.02, 0.015, _M]]],
  ['Revolver', 70, 130, 0, 6, 48, 0.004, 0.07, 0.008, 2.4, 1, 45, [2300, 0.45, 120, 0.9], -0.42, [[0, 0.045, -0.26, 0.04, 0.04, 0.32, _S, 1], [0, 0.02, -0.26, 0.02, 0.02, 0.3, _S], [0, 0.025, -0.05, 0.095, 0.095, 0.11, _S, 1], [0, -0.08, 0.05, 0.045, 0.17, 0.07, _W]]],
  ['Shotgun', 15, 75, 0, 8, 40, 0.055, 0.09, 0.012, 0.55, 9, 14, [1700, 0.55, 90, 1], -0.72, [[0, 0.045, -0.36, 0.05, 0.05, 0.72, _M, 1], [0, -0.01, -0.34, 0.045, 0.045, 0.56, _M, 1], [0, -0.01, -0.42, 0.075, 0.075, 0.2, _W, 1], [0, 0.015, 0, 0.07, 0.11, 0.24, _M], [0, -0.04, 0.22, 0.06, 0.11, 0.26, _W]]],
  ['AK-47', 33, 600, 1, 30, 180, 0.009, 0.016, 0.008, 2.4, 1, 50, [2800, 0.28, 110, 0.75], -0.68, [[0, 0.03, -0.05, 0.07, 0.1, 0.4, _M], [0, 0.04, -0.46, 0.028, 0.028, 0.42, _M, 1], [0, 0.075, -0.37, 0.03, 0.03, 0.24, _M, 1], [0, 0.025, -0.32, 0.065, 0.07, 0.2, _W], [0, -0.08, -0.1, 0.045, 0.13, 0.09, _M], [0, -0.18, -0.14, 0.045, 0.1, 0.09, _M], [0, -0.08, 0.1, 0.045, 0.13, 0.055, _W], [0, 0, 0.29, 0.055, 0.11, 0.28, _W], [0, 0.09, -0.64, 0.012, 0.08, 0.012, _M]]],
  ['SMG', 21, 900, 1, 32, 224, 0.018, 0.009, 0.006, 1.8, 1, 22, [4200, 0.14, 190, 0.5], -0.43, [[0, 0.03, -0.08, 0.07, 0.09, 0.34, _M], [0, 0.035, -0.33, 0.04, 0.04, 0.18, _M, 1], [0, -0.14, -0.1, 0.045, 0.26, 0.055, _M], [0, -0.07, 0.06, 0.045, 0.13, 0.06, _M], [0, 0.03, 0.2, 0.02, 0.05, 0.22, _S]]],
  ['RPG', 220, 40, 0, 1, 8, 0, 0.09, 0.01, 2.6, 1, 99, [900, 0.9, 70, 1], -0.7, [[0, 0, 0, 0.11, 0.11, 1, _G, 1], [0, 0, -0.6, 0.16, 0.16, 0.22, _G, 1], [0, 0, -0.74, 0.07, 0.07, 0.1, _M, 1], [0, 0, 0.55, 0.17, 0.17, 0.14, _M, 1], [0, -0.12, -0.05, 0.045, 0.16, 0.06, _W], [0, -0.02, 0.18, 0.125, 0.125, 0.2, _W, 1]]],
  ['Grenade', 180, 55, 0, 1, 10, 0, 0, 0, 0.8, 1, 99, [900, 0.12, 60, 0.2], -0.1, [[0, 0, -0.1, 0.12, 0.12, 0.15, _G, 1], [0, 0.08, -0.1, 0.03, 0.05, 0.05, _S]]]
];
const GUN_IDS = ['pistol', 'revolver', 'shotgun', 'ak47', 'smg', 'rpg', 'grenade'];
const SLOT_ORDER = ['scanner', 'pistol', 'revolver', 'shotgun', 'ak47', 'smg', 'rpg', 'grenade'];
const WEAPON_DISPLAY = {
  scanner: 'Bio-Scanner', pistol: 'Pistol', revolver: 'Revolver', shotgun: 'Shotgun',
  ak47: 'AK-47', smg: 'SMG', rpg: 'RPG-7', grenade: 'Grenade'
};
function gunIdxOf(id) { return GUN_IDS.indexOf(id); }

function srBuildGun(p, w) {
  const g = new THREE.Group();
  for (const a of w[14]) srBox(g, a[0], a[1], a[2], a[3], a[4], a[5], a[6], !!a[7]);
  p.add(g);
  return g;
}
const vmGuns = new THREE.Group();
vmScene.add(vmGuns);
const gunGroups = SR_WP.map(w => srBuildGun(vmGuns, w));
for (const g of gunGroups) g.visible = false;
// 1P hand & forearm holding the weapon
srBox(vmGuns, 0.01, -0.09, 0.07, 0.075, 0.08, 0.1, 0x8d5f3f);
srBox(vmGuns, 0.06, -0.13, 0.25, 0.09, 0.09, 0.3, 0x2b4b78).rotation.x = 0.35;
const srFlashSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: srDot, color: 0xffc050, blending: THREE.AdditiveBlending, depthWrite: false }));
srFlashSprite.visible = false;
vmGuns.add(srFlashSprite);
// Muzzle flash light lives in the MAIN scene so it lights the world.
const srFlashLight = new THREE.PointLight(0xffa040, 0, 22);
scene.add(srFlashLight);

// ---- Effects pool ---------------------------------------------------------
const srFX = [];
function srPuff(p, v, color, size, life, grav = 0, grow = 0, add = false) {
  if (srFX.length > 110) return;
  const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: srDot, color, transparent: true, opacity: 1.0, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  o.position.copy(p); o.scale.setScalar(size);
  scene.add(o);
  srFX.push({ o, v, life, max: life, grav, grow });
}
export const smokePuffs = srFX;
function srTracer(a, b) {
  const o = new THREE.Mesh(srGeo, new THREE.MeshBasicMaterial({ color: 0xffe6a0, transparent: true, opacity: 0.9 }));
  o.position.copy(a).lerp(b, 0.5);
  o.scale.set(0.018, 0.018, a.distanceTo(b));
  o.lookAt(b);
  scene.add(o);
  srFX.push({ o, v: new THREE.Vector3(), life: 0.06, max: 0.06, grav: 0, grow: 0 });
}
const _srDecals = [];
function srDecal(p, nm, s, parent = null) {
  const m = new THREE.Mesh(_srPlane, srHoleMat);
  m.position.copy(p).addScaledVector(nm, 0.035);
  m.lookAt(m.position.clone().add(nm));
  m.rotateZ((Math.random() - 0.5) * 6);
  m.scale.setScalar(s);
  if (parent) parent.attach(m); else scene.add(m);
  _srDecals.push(m);
  if (_srDecals.length > 180) {
    const old = _srDecals.shift();
    if (old.parent) old.parent.remove(old);
  }
}
const UP = new THREE.Vector3(0, 1, 0);

// ---- Weapon state ----------------------------------------------------------
export let currentWeapon = 'scanner';
let srCD = 0, srRL = 0, srBloom = 0, srRec = 0, srShots = 0, srLast = 0, srKick = 0;
let srADS = 0, srTrig = false, srUsed = false, srFT = 0, srBob = 0;
const srSt = SR_WP.map(w => ({ a: w[4], r: w[5] }));
let _fovGun = false;

// Cached element refs + last-written values: srUpdateHud() runs every frame,
// so DOM writes are emitted only on actual change.
const _hudCache = {};
function _hudEl(id) {
  if (_hudCache[id] === undefined) _hudCache[id] = document.getElementById(id);
  return _hudCache[id];
}
const srHudEl = () => _hudEl('sr-hud');
const srCrossEl = () => _hudEl('sr-cross');
const srMarkEl = () => _hudEl('sr-mark');
const _hudLast = { show: null, wn: null, am: null, sc: null };

function srUpdateHud() {
  const ci = gunIdxOf(currentWeapon);
  const show = ci >= 0 && isFPS && !drivingSafe();
  if (_hudLast.show !== show) {
    const hud = srHudEl(); if (hud) hud.hidden = !show;
    const cross = srCrossEl(); if (cross) cross.hidden = !show;
    _hudLast.show = show;
  }
  if (!show) return;
  const wnVal = WEAPON_DISPLAY[currentWeapon];
  if (_hudLast.wn !== wnVal) {
    const wn = _hudEl('sr-wn'); if (wn) wn.textContent = wnVal;
    _hudLast.wn = wnVal;
  }
  const amVal = (srRL && ci !== 2) ? 'Reloading' : (srSt[ci].a + ' / ' + srSt[ci].r);
  if (_hudLast.am !== amVal) {
    const am = _hudEl('sr-am'); if (am) am.textContent = amVal;
    _hudLast.am = amVal;
  }
  const scVal = 'Hits: ' + hitCountSafe() + ' \u00b7 1-8 \u00b7 R reload \u00b7 RMB aim';
  if (_hudLast.sc !== scVal) {
    const sc = _hudEl('sr-sc'); if (sc) sc.textContent = scVal;
    _hudLast.sc = scVal;
  }
}

export function selectWeapon(w) {
  if (SLOT_ORDER.indexOf(w) < 0) return; // unknown id -> ignore
  const prev = currentWeapon;
  currentWeapon = w;
  const ci = gunIdxOf(w);
  gunGroups.forEach((g, j) => { g.visible = (j === ci); });
  if (weaponNameEl) weaponNameEl.textContent = WEAPON_DISPLAY[w];
  document.querySelectorAll('.wpn-btn').forEach(b => b.classList.toggle('btn-active', b.dataset.wpn === w));
  if (window.__vivariumScanner && typeof window.__vivariumScanner.onSelect === 'function') window.__vivariumScanner.onSelect(w);
  if (prev !== w) {
    ensureCombatAudio();
    srThud(0.18, 170);
    srCD = Math.max(srCD, 0.25);
    srKick = Math.max(srKick, 1.1);
    srRL = 0;
  }
  srUpdateHud();
}

const weaponBtns = document.querySelectorAll('.wpn-btn');
weaponBtns.forEach(b => _hmrOn(b, 'click', () => selectWeapon(b.dataset.wpn)));
const muteBtn = document.getElementById('btn-mute');
if (muteBtn) _hmrOn(muteBtn, 'click', e => {
  setCombatAudioMuted(!soundMuted);
  e.target.textContent = 'Sound: ' + (soundMuted ? 'Off' : 'On');
});

function srMarkHit(kill = false) {
  const el = srMarkEl();
  if (el) {
    el.style.color = kill ? '#ff5040' : '#ffffff';
    el.style.opacity = '1';
    setTimeout(() => { el.style.opacity = '0'; }, 95);
  }
  srTone(kill ? 520 : 1480, kill ? 220 : 1150, 0.08, 0.16);
}

// ---- Ray helpers -----------------------------------------------------------
// Exact ray vs AABB (slab method). Returns a shared scratch { t, nm } or null.
// The caller copies nm before the next call (hitNorm.copy(r.nm)), so the
// scratch never escapes. No per-box allocations.
const _rayBoxNm = new THREE.Vector3();
const _rayBoxHit = { t: 0, nm: _rayBoxNm };
function _rayBox(ox, oy, oz, dx, dy, dz, b, maxT) {
  let tmin = -Infinity, tmax = Infinity, inAxis = -1, inSign = 1, outAxis = -1, outSign = 1;
  // X slab
  if (Math.abs(dx) < 1e-12) {
    if (ox < b.minX || ox > b.maxX) return null;
  } else {
    let t0 = (b.minX - ox) / dx, t1 = (b.maxX - ox) / dx, s0 = dx > 0 ? -1 : 1;
    if (t0 > t1) { const tt = t0; t0 = t1; t1 = tt; s0 = -s0; }
    if (t0 > tmin) { tmin = t0; inAxis = 0; inSign = s0; }
    if (t1 < tmax) { tmax = t1; outAxis = 0; outSign = dx > 0 ? 1 : -1; }
    if (tmin > tmax) return null;
  }
  // Y slab
  if (Math.abs(dy) < 1e-12) {
    if (oy < b.minY || oy > b.maxY) return null;
  } else {
    let t0 = (b.minY - oy) / dy, t1 = (b.maxY - oy) / dy, s0 = dy > 0 ? -1 : 1;
    if (t0 > t1) { const tt = t0; t0 = t1; t1 = tt; s0 = -s0; }
    if (t0 > tmin) { tmin = t0; inAxis = 1; inSign = s0; }
    if (t1 < tmax) { tmax = t1; outAxis = 1; outSign = dy > 0 ? 1 : -1; }
    if (tmin > tmax) return null;
  }
  // Z slab
  if (Math.abs(dz) < 1e-12) {
    if (oz < b.minZ || oz > b.maxZ) return null;
  } else {
    let t0 = (b.minZ - oz) / dz, t1 = (b.maxZ - oz) / dz, s0 = dz > 0 ? -1 : 1;
    if (t0 > t1) { const tt = t0; t0 = t1; t1 = tt; s0 = -s0; }
    if (t0 > tmin) { tmin = t0; inAxis = 2; inSign = s0; }
    if (t1 < tmax) { tmax = t1; outAxis = 2; outSign = dz > 0 ? 1 : -1; }
    if (tmin > tmax) return null;
  }
  if (tmax <= 0) return null;
  let t, ax, sg;
  if (tmin >= 0) { t = tmin; ax = inAxis; sg = inSign; } else { t = tmax; ax = outAxis; sg = outSign; }
  if (t > maxT) return null;
  _rayBoxNm.set(0, 0, 0).setComponent(ax, sg);
  _rayBoxHit.t = t;
  return _rayBoxHit;
}

function _vehicleList() {
  try {
    const gp = window.__campusGameplay;
    if (gp && Array.isArray(gp.vehicles)) return gp.vehicles;
  } catch (err) {}
  return [];
}
// Static lookup — shared scratch object, callers destructure synchronously.
const _VEHICLE_SPHERES = {
  bus: { rad: 2.4, hCenter: 1.8, halfH: 1.4 },
  bike: { rad: 0.78, hCenter: 0.88, halfH: 0.75 },
  auto: { rad: 1.15, hCenter: 0.88, halfH: 0.75 },
  car: { rad: 1.62, hCenter: 0.88, halfH: 0.75 },
};
function _vehicleSphere(v) {
  return _VEHICLE_SPHERES[v.vType] || _VEHICLE_SPHERES.car;
}
function _pointInVehicles(p, margin) {
  for (const v of _vehicleList()) {
    if (!v.mesh || !v.mesh.visible) continue;
    const { rad, hCenter, halfH } = _vehicleSphere(v);
    const dx = p.x - v.mesh.position.x, dz = p.z - v.mesh.position.z, py = p.y - (v.mesh.position.y + hCenter);
    const rr = rad + margin;
    if (dx * dx + dz * dz < rr * rr && Math.abs(py) < halfH + margin) return true;
  }
  return false;
}
function _pointInPeople(p, margin) {
  for (const g of allPeople()) {
    if (g.userData && g.userData.rag) continue;
    const dx = p.x - g.position.x, dz = p.z - g.position.z;
    if (dx * dx + dz * dz < (0.4 + margin) * (0.4 + margin) && p.y > g.position.y - 0.15 && p.y < g.position.y + 1.9 + margin) return true;
  }
  return false;
}
const _destPos = new THREE.Vector3();
function _pointInDestructibles(p, margin) {
  for (const m of destructibles) {
    if (!m.visible) continue;
    m.getWorldPosition(_destPos);
    const dx = p.x - _destPos.x, dy = p.y - _destPos.y, dz = p.z - _destPos.z;
    const rr = 0.62 + margin;
    if (dx * dx + dy * dy + dz * dz < rr * rr) return true;
  }
  return false;
}
function _pointInSolid(p, margin) {
  for (const b of solidBoxes) {
    if (p.x > b.minX - margin && p.x < b.maxX + margin &&
        p.y > b.minY - margin && p.y < b.maxY + margin &&
        p.z > b.minZ - margin && p.z < b.maxZ + margin) return true;
  }
  return false;
}

// ---- Explosion FX -----------------------------------------------------------
function _spawnExplosionFx(p, radius) {
  const fb = new THREE.Mesh(fbGeo, new THREE.MeshBasicMaterial({ color: 0xff7b00, transparent: true, opacity: 0.95, depthWrite: false }));
  fb.position.copy(p);
  scene.add(fb);
  const gy = getTerrainHeight(p.x, p.z);
  const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(p.x, Math.max(0.15, Math.min(p.y, gy + 0.15)), p.z);
  scene.add(ring);
  explosions.push({ fb, ring, age: 0, maxAge: 0.65, radius });
  // Fireball core + smoke cloud sprites
  for (let i = 0; i < 14; i++) {
    srPuff(p, new THREE.Vector3((Math.random() - 0.5) * 14, Math.random() * 9, (Math.random() - 0.5) * 14),
      i % 2 ? 0xff8a20 : 0xffe080, 1.35, 0.32 + Math.random() * 0.25, 0, 3.8, true);
  }
  for (let i = 0; i < 10; i++) {
    srPuff(p, new THREE.Vector3((Math.random() - 0.5) * 6, Math.random() * 5, (Math.random() - 0.5) * 6),
      0x3a3438, 1.5, 1.2 + Math.random() * 0.6, -0.6, 2.2, false);
  }
  // Ground scorch where the blast is near the terrain
  if (Math.abs(p.y - gy) < 1.5) srDecal(new THREE.Vector3(p.x, gy + 0.06, p.z), UP.clone(), 3.2);
  // Flash light burst lights the world
  srFlashLight.position.copy(p);
  srFlashLight.position.y += 1.2;
  srFlashLight.intensity = 8;
}

function _explodeFx(p, radius = 11) {
  const dist = camera.position.distanceTo(p);
  srExplosionSound(dist);
  _spawnExplosionFx(p, radius);
  spawnDebris(p.clone(), explosionDebrisMat, 6, 9, 2.4);
  // Launch nearby people as ragdolls
  const falloffBase = Math.max(2, radius);
  for (const pg of allPeople()) {
    if (pg.userData && pg.userData.rag) continue;
    const d = pg.position.distanceTo(p);
    if (d < radius) {
      const dir = pg.position.clone().sub(p);
      dir.y = 0;
      if (dir.lengthSq() < 1e-6) dir.set(Math.random() - 0.5, 0, Math.random() - 0.5);
      dir.normalize();
      const falloff = Math.max(0.15, 1 - d / falloffBase);
      const f = Math.min(9.5, falloff * 9.5);
      spawnRagdoll(pg, dir.x * f, 1.4 + falloff * 3.6, dir.z * f, 1, false, (Math.random() < 0.5 ? 1 : -1), pg.position.clone().add(UP.clone().multiplyScalar(0.6 + Math.random() * 0.9)).add(new THREE.Vector3((Math.random() - 0.5) * 0.5, 0, (Math.random() - 0.5) * 0.5)));
      spawnBloodBurst(pg.position.clone().add(UP.clone().multiplyScalar(1.0)), dir, Math.min(1.6, 0.7 + falloff * 0.9), 'torso');
      if (shared) { shared.hitCount = (shared.hitCount || 0) + 1; if (hitCountEl) hitCountEl.textContent = shared.hitCount; }
      srMarkHit(true);
    }
  }
  // Damage destructibles (capped at 9 m per spec)
  const destRadius = Math.min(radius, 9);
  for (const m of destructibles) {
    if (!m.visible) continue;
    m.getWorldPosition(_destPos);
    if (_destPos.distanceTo(p) <= destRadius) {
      m.userData.hp = (m.userData.hp || 1) - 2;
      if (m.userData.hp <= 0) {
        m.visible = false;
        spawnDebris(_destPos.clone(), m.material, 6, 9, 2.6);
      }
    }
  }
  if (shared) shared.recoilOffset = Math.max(shared.recoilOffset || 0, 0.15);
}

// Public copy used by vehicles, gas cans, etc. Radius feeds NPC/destructible damage.
export function createExplosion(pos, radius = 7.5) {
  _explodeFx(pos.clone ? pos.clone() : new THREE.Vector3().copy(pos), radius);
}

// ---- Debris (pre-fractured rubble, no cubes) -------------------------------
const rubbleGeos = [];
for (let gIdx = 0; gIdx < 12; gIdx++) {
  const base = gIdx % 3 === 0
    ? new THREE.DodecahedronGeometry(0.42, 0)
    : (gIdx % 3 === 1 ? new THREE.IcosahedronGeometry(0.4, 0) : new THREE.TetrahedronGeometry(0.5, 1));
  const posAttr = base.attributes.position;
  const offsets = {};
  for (let v = 0; v < posAttr.count; v++) {
    const vx = posAttr.getX(v), vy = posAttr.getY(v), vz = posAttr.getZ(v);
    const key = vx.toFixed(3) + '_' + vy.toFixed(3) + '_' + vz.toFixed(3);
    if (!offsets[key]) offsets[key] = [0.55 + Math.random() * 0.9, 0.45 + Math.random() * 0.95, 0.55 + Math.random() * 0.9];
    const s = offsets[key];
    posAttr.setXYZ(v, vx * s[0], vy * s[1], vz * s[2]);
  }
  base.computeVertexNormals();
  rubbleGeos.push(base);
}
const explosionDebrisMat = new THREE.MeshStandardMaterial({ color: 0x4b4237, roughness: 0.95, metalness: 0.02 });
const smokeMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 1.0, transparent: true, opacity: 0.72 });

export function spawnDebris(pos, mat, count = 8, power = 9, spread = 1.8) {
  for (let i = 0; i < count; i++) {
    const geo = rubbleGeos[Math.floor(Math.random() * rubbleGeos.length)];
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(0.6 + Math.random() * 1.4, 0.35 + Math.random() * 1.1, 0.6 + Math.random() * 1.4);
    m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    m.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * spread, Math.random() * 1.2, (Math.random() - 0.5) * spread));
    m.castShadow = true;
    scene.add(m);
    debrisList.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * power * 2.1, 3.5 + Math.random() * power, (Math.random() - 0.5) * power * 2.1),
      rot: new THREE.Vector3((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9),
      life: 5.5 + Math.random() * 2.5
    });
  }
}

function srReload() {
  const ci = gunIdxOf(currentWeapon);
  if (ci < 0) return;
  const w = SR_WP[ci], s = srSt[ci];
  if (srRL || s.a >= w[4] || !s.r) return;
  srRL = w[9];
  srClick(0, 900, 0.4);
  if (ci !== 2 && ci < 6) { srClick(srRL * 0.6, 1800, 0.35); srClick(srRL * 0.9, 3500, 0.35); }
  srUpdateHud();
}

// ---- Hit resolution helpers --------------------------------------------------
function _hitWorldFX(hitPt, hitNorm) {
  srDecal(hitPt, hitNorm, 0.18);
  srBurst('bandpass', 1800 + (Math.random() - 0.5) * 900, 0.06, 0.22);
  for (let si = 0; si < 4; si++) {
    srPuff(hitPt, hitNorm.clone().multiplyScalar(2.6).add(new THREE.Vector3((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3)),
      0xffd070, 0.09, 0.24, 9, 0, true);
  }
  srPuff(hitPt, hitNorm.clone().multiplyScalar(1.1), 0xb8aa98, 0.24, 0.55, -0.2, 1.0, false);
}
function _hitVehicleFX(v, hitPt, hitNorm) {
  srDecal(hitPt, hitNorm, 0.16, v.mesh);
  srBurst('bandpass', 2600 + (Math.random() - 0.5) * 900, 0.06, 0.28);
  for (let si = 0; si < 6; si++) {
    srPuff(hitPt, hitNorm.clone().multiplyScalar(3.4).add(new THREE.Vector3((Math.random() - 0.5) * 3.5, (Math.random() - 0.5) * 3.5, (Math.random() - 0.5) * 3.5)),
      0xffe070, 0.09, 0.24, 10, 0, true);
  }
  srMarkHit(false);
}
function _hitDestructibleFX(m, w) {
  m.userData.hp = (m.userData.hp || 1) - Math.max(1, Math.round(w[1] / 25));
  if (m.userData.hp <= 0) {
    m.visible = false;
    m.getWorldPosition(_destPos);
    spawnDebris(_destPos.clone(), m.material, 6, 9, 2.4);
    srMarkHit(true);
  } else {
    srMarkHit(false);
  }
}
function _hitPersonFX(pg, d, hitPt, hitDist, ci) {
  const relY = hitPt.y - pg.position.y;
  const cosY = Math.cos(pg.rotation.y), sinY = Math.sin(pg.rotation.y);
  const relSide = (hitPt.x - pg.position.x) * cosY - (hitPt.z - pg.position.z) * sinY;
  let hitNode = 1, zone = 'torso';
  if (relY > 1.42) { hitNode = 2; zone = 'head'; }
  else if (relY < 0.76) { hitNode = relSide < 0 ? 7 : 9; zone = 'limb'; }
  else if (Math.abs(relSide) > 0.19) { hitNode = relSide < 0 ? 3 : 5; zone = 'limb'; }
  // Tuned weapon momentum (0 Pistol, 1 Revolver, 2 Shotgun, 3 AK-47, 4 SMG)
  const wpK = [2.8, 5.2, 4.8 * Math.max(0.35, 1 - hitDist / 24), 3.9, 2.1][ci] || 2.8;
  const wpLift = [0.45, 0.85, 1.0, 0.65, 0.28][ci] || 0.45;
  const fxPower = [0.85, 1.35, 1.25, 1.05, 0.65][ci] || 0.85;
  const wasDown = !!pg.userData.rag;
  spawnRagdoll(pg, d.x * wpK, wpLift + (zone === 'head' ? 0.2 : 0), d.z * wpK, hitNode, false, 0, hitPt);
  spawnBloodBurst(hitPt, d, fxPower * (zone === 'head' ? 1.25 : 1.0), zone);
  srPlayBodyHit(zone, fxPower, hitDist);
  if (!wasDown && shared) { shared.hitCount = (shared.hitCount || 0) + 1; if (hitCountEl) hitCountEl.textContent = shared.hitCount; }
  srMarkHit(!wasDown || zone === 'head');
}

// ---- Fire --------------------------------------------------------------------
function srFire() {
  const ci = gunIdxOf(currentWeapon);
  if (ci < 0) return;
  ensureCombatAudio();
  const w = SR_WP[ci], s = srSt[ci];
  if (srRL && !(ci === 2 && s.a)) return;
  if (!s.a) { srClick(0, 4000, 0.35); srCD = 0.25; srReload(); return; }
  srRL = 0;
  s.a--;
  srCD = 60 / w[2];
  if (shared) shared.fireCooldown = Math.max(shared.fireCooldown || 0, 0.18);
  const now = performance.now();
  srShots = now - srLast < 250 ? srShots + 1 : 0;
  srLast = now;
  const look = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  const muzzle = camera.position.clone().addScaledVector(look, 0.85).add(new THREE.Vector3(0, -0.1, 0));
  const lp = w[12][0], dec = w[12][1], th = w[12][2], vol = w[12][3];
  if (ci < 6) {
    srBurst('highpass', 2500, 0.035, vol * 0.75);
    srBurst('lowpass', lp, dec, vol, 0, true);
    srTone(th * (1 + (Math.random() - 0.5) * 0.1), 35, 0.14, vol * 0.85);
    srFT = 0.05;
    srFlashLight.position.copy(muzzle);
    srFlashLight.intensity = 2.4;
    srPuff(muzzle, look.clone().multiplyScalar(1.4), 0xcccccc, 0.16, 0.42, -0.3, 0.7, false);
  } else {
    srBurst('bandpass', 600, 0.2, 0.4);
  }

  if (ci > 4) {
    // Projectile weapons: RPG rocket + frag grenade
    const isRocket = ci === 5;
    const o = new THREE.Mesh(srCyl, srMat(0x4d5c36));
    o.scale.set(0.13, 0.13, isRocket ? 0.45 : 0.15);
    o.position.copy(muzzle);
    o.lookAt(muzzle.clone().add(look));
    scene.add(o);
    const v = look.clone().multiplyScalar(isRocket ? 46 : 19);
    if (!isRocket) v.y += 4.2;
    projectiles.push({ mesh: o, rocket: isRocket, t: isRocket ? 3.5 : 2.2, v });
  } else {
    const sp = (w[6] + srBloom) * ((srADS && ci !== 2) ? 0.35 : 1);
    const maxRng = Math.min(140, w[11] * 2.4);
    const camPos = camera.position;
    const npcList = allPeople().filter(g => !(g.userData && g.userData.rag));
    for (let i = 0; i < w[10]; i++) {
      const d = look.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2 * sp, (Math.random() - 0.5) * 2 * sp, (Math.random() - 0.5) * 2 * sp)).normalize();
      let hitDist = maxRng, hitPt = null, hitNorm = new THREE.Vector3(0, 1, 0), hitType = 'none', hitObj = null;
      // 1) NPCs — vertical cylinder test + hit zones by relY / relSide
      for (let ni = 0; ni < npcList.length; ni++) {
        const pg = npcList[ni];
        const tx = pg.position.x - camPos.x, ty = (pg.position.y + 0.92) - camPos.y, tz = pg.position.z - camPos.z;
        const proj = tx * d.x + ty * d.y + tz * d.z;
        if (proj < 0.4 || proj >= hitDist) continue;
        const px0 = tx - d.x * proj, py0 = ty - d.y * proj, pz0 = tz - d.z * proj;
        if (px0 * px0 + pz0 * pz0 < 0.30 && Math.abs(py0) < 0.92) {
          hitDist = proj; hitType = 'ped'; hitObj = pg;
          hitPt = camPos.clone().addScaledVector(d, proj);
        }
      }
      // 2) Destructible props — sphere test
      for (let pi = 0; pi < destructibles.length; pi++) {
        const pr = destructibles[pi];
        if (!pr.visible) continue;
        pr.getWorldPosition(_destPos);
        const tx = _destPos.x - camPos.x, ty = _destPos.y - camPos.y, tz = _destPos.z - camPos.z;
        const proj = tx * d.x + ty * d.y + tz * d.z;
        if (proj < 0.4 || proj >= hitDist) continue;
        const px0 = tx - d.x * proj, py0 = ty - d.y * proj, pz0 = tz - d.z * proj;
        if (px0 * px0 + py0 * py0 + pz0 * pz0 < 0.62) {
          hitDist = proj; hitType = 'prop'; hitObj = pr;
          hitPt = camPos.clone().addScaledVector(d, proj);
        }
      }
      // 3) Vehicles — sphere test (radius by vType)
      for (const v of _vehicleList()) {
        if (!v.mesh || !v.mesh.visible) continue;
        const { rad, hCenter, halfH } = _vehicleSphere(v);
        const tx = v.mesh.position.x - camPos.x, ty = (v.mesh.position.y + hCenter) - camPos.y, tz = v.mesh.position.z - camPos.z;
        const proj = tx * d.x + ty * d.y + tz * d.z;
        if (proj < 0.5 || proj >= hitDist) continue;
        const px0 = tx - d.x * proj, py0 = ty - d.y * proj, pz0 = tz - d.z * proj;
        if (px0 * px0 + pz0 * pz0 < rad * rad * 0.72 && Math.abs(py0) < halfH) {
          hitDist = proj; hitType = 'veh'; hitObj = v;
          hitPt = camPos.clone().addScaledVector(d, proj);
          hitNorm.copy(hitPt).sub(v.mesh.position);
          hitNorm.y = 0.15;
          hitNorm.normalize();
        }
      }
      // 4) Terrain — analytic step-march (step grows st*0.035, min 0.45)
      for (let st = 1.2; st < hitDist; st += Math.max(0.45, st * 0.035)) {
        const rx = camPos.x + d.x * st, ry = camPos.y + d.y * st, rz = camPos.z + d.z * st;
        const gy = getTerrainHeight(rx, rz);
        if (ry <= gy + 0.04) {
          hitDist = st; hitType = 'world';
          hitPt = new THREE.Vector3(rx, gy + 0.04, rz);
          hitNorm.set(0, 1, 0);
          break;
        }
      }
      // 5) Buildings / walls — exact ray-vs-AABB slab test against solidBoxes
      for (let bi = 0; bi < solidBoxes.length; bi++) {
        const r = _rayBox(camPos.x, camPos.y, camPos.z, d.x, d.y, d.z, solidBoxes[bi], hitDist);
        if (r && r.t > 0.4) {
          hitDist = r.t; hitType = 'world';
          hitPt = camPos.clone().addScaledVector(d, r.t);
          hitNorm.copy(r.nm);
        }
      }
      // Tracer from muzzle to impact (or max range)
      srTracer(muzzle, hitPt || camPos.clone().addScaledVector(d, Math.min(95, maxRng)));
      if (hitType === 'ped' && hitObj) {
        _hitPersonFX(hitObj, d, hitPt, hitDist, ci);
      } else if (hitType === 'prop' && hitObj) {
        _hitDestructibleFX(hitObj, w);
      } else if (hitType === 'veh' && hitObj) {
        _hitVehicleFX(hitObj, hitPt, hitNorm);
      } else if (hitType === 'world' && hitPt) {
        _hitWorldFX(hitPt, hitNorm);
      }
    }
    // Shell ejection (revolver vents brass, cek skip index 1)
    if (ci !== 1) {
      const sh = new THREE.Mesh(srCyl, srMat(ci === 2 ? 0xaa2222 : 0xd6a84b));
      sh.scale.set(0.03, 0.03, 0.07);
      sh.position.copy(muzzle).addScaledVector(look, -0.25);
      scene.add(sh);
      const vel = new THREE.Vector3(2.2 + Math.random(), 2.1, (Math.random() - 0.5)).applyQuaternion(camera.quaternion);
      srFX.push({ o: sh, v: vel, life: 1.8, max: 1.8, grav: 12, shell: true });
    }
  }
  // Recoil -> player.pitch (fps.js derives the camera quaternion from pitch/yaw)
  const up = w[7] * (srADS ? 0.7 : 1);
  player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch + up));
  srRec += up;
  srBloom = Math.min(0.04, srBloom + w[7] * 0.2);
  srKick = Math.min(1.4, srKick + 0.4 + w[7] * 7);
  if (shared) shared.recoilOffset = Math.max(shared.recoilOffset || 0, 0.08 + w[7] * 1.2);
  if (ci === 2) { srClick(0.3, 1100, 0.35); srClick(0.48, 1700, 0.35); }
  if (!s.a) srReload();
  srUpdateHud();
}

// ---- Per-frame updates (projectiles / particles / explosions / debris) -------
function _updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const q = projectiles[i], p = q.mesh.position;
    q.t -= dt;
    if (!q.rocket) q.v.y -= 14 * dt;
    p.addScaledVector(q.v, dt);
    const gy = getTerrainHeight(p.x, p.z) + 0.1;
    let go = q.t <= 0;
    if (p.y < gy) {
      p.y = gy;
      if (q.rocket) go = true;
      else { srClick(0, 700, 0.28); q.v.y = Math.abs(q.v.y) * 0.45; q.v.x *= 0.6; q.v.z *= 0.6; }
    }
    if (!go) {
      if (q.rocket) {
        // Rockets detonate on contact with anything solid
        if (_pointInSolid(p, 0.45) || _pointInVehicles(p, 0.45) || _pointInPeople(p, 0.3) || _pointInDestructibles(p, 0.2)) go = true;
      } else {
        // Grenades only bounce (cek) — timer detonates
        if (_pointInSolid(p, 0.3) || _pointInVehicles(p, 0.3)) {
          srClick(0, 700, 0.28);
          q.v.x *= -0.5;
          q.v.z *= -0.5;
        }
      }
    }
    if (q.rocket) {
      srPuff(p, new THREE.Vector3((Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8),
        0xd5ccc4, 0.35, 0.65, 0, 1.4, false);
    }
    if (go) {
      if (q.mesh.parent) q.mesh.parent.remove(q.mesh);
      projectiles.splice(i, 1);
      _explodeFx(p.clone(), 11);
    }
  }
}

function _updateFX(dt) {
  for (let i = srFX.length - 1; i >= 0; i--) {
    const e = srFX[i], o = e.o;
    e.life -= dt;
    e.v.y -= (e.grav || 0) * dt;
    o.position.addScaledVector(e.v, dt);
    if (e.shell) {
      o.rotation.x += dt * 12;
      const gy = getTerrainHeight(o.position.x, o.position.z) + 0.03;
      if (o.position.y < gy) {
        o.position.y = gy;
        if (e.v.y < -1) srClick(0, 6500, 0.08);
        e.v.multiplyScalar(0.5);
        e.v.y = Math.abs(e.v.y) * 0.75;
      }
    } else {
      if (o.material) o.material.opacity = Math.max(0, e.life / e.max);
      if (e.grow) { o.scale.addScalar(e.grow * dt); e.v.multiplyScalar(Math.max(0, 1 - 2 * dt)); }
    }
    if (e.life <= 0) {
      if (o.parent) o.parent.remove(o);
      if (!e.shell && o.material && o.material.dispose) { try { o.material.dispose(); } catch (err) {} }
      srFX.splice(i, 1);
    }
  }
}

function _updateExplosions(dt) {
  for (let i = explosions.length - 1; i >= 0; i--) {
    const e = explosions[i];
    e.age += dt;
    const k = Math.min(1, e.age / e.maxAge);
    if (e.fb) {
      e.fb.scale.setScalar(1 + k * 6.2);
      if (e.fb.material) e.fb.material.opacity = 0.95 * (1 - k);
    }
    if (e.ring) {
      e.ring.scale.setScalar(1 + k * 9);
      if (e.ring.material) e.ring.material.opacity = 0.85 * (1 - k);
    }
    if (e.age >= e.maxAge) {
      for (const m of [e.fb, e.ring]) {
        if (!m) continue;
        if (m.parent) m.parent.remove(m);
        if (m.material && m.material.dispose) { try { m.material.dispose(); } catch (err) {} }
      }
      explosions.splice(i, 1);
    }
  }
}

function _updateDebris(dt) {
  for (let i = debrisList.length - 1; i >= 0; i--) {
    const d = debrisList[i], m = d.mesh;
    d.life -= dt;
    d.vel.y -= 18 * dt;
    m.position.addScaledVector(d.vel, dt);
    m.rotation.x += d.rot.x * dt; m.rotation.y += d.rot.y * dt; m.rotation.z += d.rot.z * dt;
    const gy = getTerrainHeight(m.position.x, m.position.z);
    if (m.position.y < gy + 0.15) {
      m.position.y = gy + 0.15;
      d.vel.y = Math.abs(d.vel.y) * 0.35;
      d.vel.x *= 0.6;
      d.vel.z *= 0.6;
    }
    if (d.life <= 0) {
      if (m.parent) m.parent.remove(m);
      debrisList.splice(i, 1);
    }
  }
}

const _vmTargetPos = new THREE.Vector3();
export function update(dt, now) {
  // Keep the VM camera aspect in sync with the main camera (cheap check).
  const asp = camera.aspect || 1;
  if (Math.abs(vmCam.aspect - asp) > 1e-4) {
    vmCam.aspect = asp;
    vmCam.updateProjectionMatrix();
  }
  const ci = gunIdxOf(currentWeapon);
  const gunSel = ci >= 0;
  const driving = drivingSafe();
  const gunActive = gunSel && isFPS && !driving;

  _updateProjectiles(dt);
  _updateFX(dt);
  _updateExplosions(dt);
  _updateDebris(dt);

  // Viewmodel visibility follows the gun selection (VM lives in vmScene)
  for (let j = 0; j < gunGroups.length; j++) gunGroups[j].visible = (j === ci);

  if (!gunActive) {
    srTrig = false;
    srADS = 0;
    if (_fovGun) {
      if (Math.abs(camera.fov - 62) > 0.01) {
        camera.fov = 62;
        camera.updateProjectionMatrix();
      }
      _fovGun = false;
    }
    srFlashLight.intensity *= Math.exp(-14 * dt);
    srFT -= dt;
    srFlashSprite.visible = false;
    const hud = srHudEl(); if (hud) hud.hidden = true;
    const cross = srCrossEl(); if (cross) cross.hidden = true;
    return;
  }

  // Fire timing — auto weapons (ak47, smg per table idx 3,4) fire while the
  // trigger is held; semi weapons fire once per click.
  srCD -= dt;
  if (srTrig && srCD <= 0 && (SR_WP[ci][3] || !srUsed)) { srUsed = true; srFire(); }

  // Reload timer — shotgun chambers 1 shell per 0.55 s, others mag reload after w[9] s
  if (srRL) {
    srRL -= dt;
    if (srRL <= 0) {
      const s = srSt[ci];
      const k = Math.min(ci === 2 ? 1 : SR_WP[ci][4] - s.a, s.r);
      s.a += k;
      s.r -= k;
      srRL = 0;
      if (ci === 2) {
        srClick(0, 1500, 0.32);
        if (s.a < SR_WP[2][4] && s.r > 0) srReload();
      }
      srUpdateHud();
    }
  }

  // Recoil recovery — ease pitch back like cek srRec
  if (performance.now() - srLast > 120) {
    const d = srRec * Math.min(1, dt * 7);
    player.pitch -= d * 0.75;
    srRec -= d;
  }

  const decay6 = Math.exp(-6 * dt), decay10 = Math.exp(-10 * dt), decay14 = Math.exp(-14 * dt), decay18 = Math.exp(-18 * dt);
  srBloom *= decay6;
  srKick *= decay10;
  srFlashLight.intensity *= decay14;

  if (keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD) srBob += dt * (keys.ShiftLeft ? 13 : 9);

  // ADS lerps fov toward 48 (62 default); deselecting guns restores fov 62.
  _fovGun = true;
  const tgtFov = srADS ? 48 : 62;
  if (Math.abs(camera.fov - tgtFov) > 0.1) {
    camera.fov += (tgtFov - camera.fov) * (1 - decay14);
    camera.updateProjectionMatrix();
  }

  // VM pose: hip / ADS / reload dip
  _vmTargetPos.set(
    srADS ? 0 : 0.20 + Math.cos(srBob) * 0.008,
    (srADS ? -0.12 : -0.20) + Math.sin(srBob * 2) * 0.006 - (srRL ? 0.15 : 0),
    -0.48 + srKick * 0.07
  );
  vmGuns.position.lerp(_vmTargetPos, 1 - decay18);
  vmGuns.rotation.x = srKick * 0.14 - (srRL ? 0.5 : 0);

  // Muzzle flash sprite
  srFT -= dt;
  srFlashSprite.visible = srFT > 0;
  srFlashSprite.position.set(0, 0.04, SR_WP[ci][13]);
  srFlashSprite.scale.setScalar(0.18 + Math.random() * 0.14);

  // HUD
  srUpdateHud();
}

// Second render pass after the main render (called by animation.js).
// cek_open-world.html sets R.autoClear=false globally and clears once per frame;
// the shared renderer here keeps autoClear=true for the main pass, so the
// viewmodel pass must not clear color or it erases the whole campus and
// leaves only the sky canvas visible behind the transparent viewmodel.
export function renderViewmodel() {
  if (!isFPS || drivingSafe()) return;
  if (currentWeapon === 'scanner') return;
  const prevAutoClear = renderer.autoClear;
  renderer.autoClear = false;
  renderer.clearDepth();
  renderer.render(vmScene, vmCam);
  renderer.autoClear = prevAutoClear;
}

// ---- Input ----------------------------------------------------------------
const _uiGuard = e => {
  const t = e.target;
  return !!(t && t.closest && t.closest('button, a, input, select, textarea, label, #spec-panel, #hud-dock, #top-right-toolbar, #top-left-overlay, #puppy-lab'));
};
_hmrOn(window, 'mousedown', e => {
  if (!isFPS || !pointerLocked || fpsMouseFree || drivingSafe()) return;
  if (_uiGuard(e)) return;
  if (e.button === 0) {
    if (currentWeapon === 'scanner') {
      if (window.__vivariumScanner && typeof window.__vivariumScanner.fire === 'function') window.__vivariumScanner.fire();
      return;
    }
    srTrig = true;
    srUsed = false;
  } else if (e.button === 2) {
    srADS = 1;
  }
});
_hmrOn(window, 'mouseup', e => {
  if (e.button === 0) srTrig = false;
  if (e.button === 2) srADS = 0;
});
_hmrOn(window, 'contextmenu', e => {
  if (isFPS) e.preventDefault();
});
_hmrOn(document, 'pointerlockchange', () => {
  if (!pointerLocked) { srTrig = false; srADS = 0; }
});
_hmrOn(window, 'keydown', e => {
  if (e.code.indexOf('Digit') === 0) {
    const n = parseInt(e.code.slice(5), 10);
    if (n >= 1 && n <= 8) selectWeapon(SLOT_ORDER[n - 1]);
    return;
  }
  if (e.code === 'KeyR' && !e.repeat && isFPS && gunIdxOf(currentWeapon) >= 0) srReload();
});
_hmrOn(window, 'wheel', e => {
  if (!isFPS) return;
  if (document.body.classList.contains('puppy-lab-open')) return;
  if (typeof window.__fpsMouseFree !== 'undefined' && window.__fpsMouseFree) {
    const t = e.target;
    if (t && t.closest && t.closest('#spec-scroll, .pl-scroll, #puppy-lab, #spec-panel, #hud-dock, textarea, select')) return;
  }
  const cur = SLOT_ORDER.indexOf(currentWeapon);
  const dir = e.deltaY > 0 ? 1 : (e.deltaY < 0 ? -1 : 0);
  if (!dir) return;
  e.preventDefault();
  selectWeapon(SLOT_ORDER[(cur + dir + SLOT_ORDER.length) % SLOT_ORDER.length]);
}, { passive: false });

const resetBtn = document.getElementById('btn-reset-campus');
if (resetBtn) _hmrOn(resetBtn, 'click', () => {
  for (const m of destructibles) {
    m.visible = true;
    m.userData.hp = m.userData.maxHp || 1;
  }
  // Clear world decals (vehicle children too), debris, projectiles, particles, fireballs
  for (const d of _srDecals.splice(0)) { if (d.parent) d.parent.remove(d); }
  for (const d of debrisList.splice(0)) { if (d.mesh && d.mesh.parent) d.mesh.parent.remove(d.mesh); }
  for (const pr of projectiles.splice(0)) { if (pr.mesh && pr.mesh.parent) pr.mesh.parent.remove(pr.mesh); }
  for (const e of explosions.splice(0)) {
    for (const m of [e.fb, e.ring]) {
      if (!m) continue;
      if (m.parent) m.parent.remove(m);
      if (m.material && m.material.dispose) { try { m.material.dispose(); } catch (err) {} }
    }
  }
  for (const e of srFX.splice(0)) {
    if (e.o && e.o.parent) e.o.parent.remove(e.o);
    if (!e.shell && e.o && e.o.material && e.o.material.dispose) { try { e.o.material.dispose(); } catch (err) {} }
  }
  if (shared) { shared.hitCount = 0; }
  if (hitCountEl) hitCountEl.textContent = '0';
});

// ============================================================================
// 12. HIGH-CONTRAST PHOTOREALISTIC LIGHTING PRESETS
// ============================================================================
export const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x4a3b2c, 0.30);
scene.add(hemiLight);

export const sunLight = new THREE.DirectionalLight(0xfff3d6, 2.35);
sunLight.position.set(52, 34, 28);
sunLight.target.position.set(0, 0, 0);
sunLight.target.updateMatrixWorld();
scene.add(sunLight.target);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 520;
const sd = 130;
sunLight.shadow.camera.left = -sd; sunLight.shadow.camera.right = sd;
sunLight.shadow.camera.top = sd; sunLight.shadow.camera.bottom = -sd;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.02;
scene.add(sunLight);

export const porticoFill = new THREE.PointLight(0xffcf96, 0, 18, 1.5);
porticoFill.position.set(-19, 8.2, 0.4);
scene.add(porticoFill);
export const stairFill = new THREE.PointLight(0xffe2bd, 0.5, 16, 1.5);
stairFill.position.set(-6.5, 8.2, 0.4);
scene.add(stairFill);

// Lighting presets now drive the cek time-of-day model (timeOfDay.js);
// vivarium.js applies the derived sun / hemisphere / sky / fog state per frame.
export function applyLighting(key, snap = false) {
  setTodPreset(key);
  if (snap) { const p = PRESETS[key]; if (p) snapHour(p.hour); }
  renderer.toneMappingExposure = 0.95;
  window.__setMood?.(key);
  window.__skyMood?.(key);
}
// Restore the time-of-day saved before a reload instead of forcing a fixed
// time. When an exact clock was saved, timeOfDay.js restores it at module
// init - leave it untouched here, only re-apply the exposure/mood. Otherwise
// snap straight to the preset's hour so the game never opens with a visible
// time-of-day jump.
const _bootPreset = (() => { try { return window.sessionStorage.getItem('campus.hmr.lighting.preset'); } catch (err) { return null; } })();
const _hmrTod = (() => { try { return window.sessionStorage.getItem('campus.hmr.tod'); } catch (err) { return null; } })();
if (_hmrTod) {
  renderer.toneMappingExposure = 0.95;
  if (_bootPreset) { window.__setMood?.(_bootPreset); window.__skyMood?.(_bootPreset); }
} else {
  applyLighting(_bootPreset || 'morning', true);
}

// Tear down this module's instance (listeners, module-spawned meshes/lights/weapon rig).
function _disposeWeapons() {
  _hmrOffAll();
  // Particles (sprites / shells / tracers)
  for (const e of smokePuffs.splice(0)) {
    if (e.o && e.o.parent) e.o.parent.remove(e.o);
    if (!e.shell && e.o && e.o.material && e.o.material.dispose) { try { e.o.material.dispose(); } catch (err) {} }
  }
  // Projectiles (rockets / grenades — shared geo/material, remove only)
  for (const pr of projectiles.splice(0)) {
    if (pr.mesh && pr.mesh.parent) pr.mesh.parent.remove(pr.mesh);
  }
  // Explosions (fireballs / rings — unique materials)
  for (const e of explosions.splice(0)) {
    for (const m of [e.fb, e.ring]) {
      if (!m) continue;
      if (m.parent) m.parent.remove(m);
      if (m.material && m.material.dispose) { try { m.material.dispose(); } catch (err) {} }
    }
  }
  // Debris
  for (const d of debrisList.splice(0)) {
    if (d.mesh && d.mesh.parent) d.mesh.parent.remove(d.mesh);
    try { disposeObject3D(d.mesh); } catch (err) {}
  }
  // Decals (world + vehicle-attached)
  for (const d of _srDecals.splice(0)) { if (d.parent) d.parent.remove(d); }
  try { if (srHoleMat.map) srHoleMat.map.dispose(); } catch (err) {}
  try { srHoleMat.dispose(); } catch (err) {}
  try { _srPlane.dispose(); } catch (err) {}
  // Viewmodel scene — dispose every child (guns, hands, lights, flash sprite)
  try {
    for (const child of [...vmScene.children]) {
      vmScene.remove(child);
      disposeObject3D(child);
    }
  } catch (err) {}
  // Flash light lives in the main scene
  try { if (srFlashLight && srFlashLight.parent) srFlashLight.parent.remove(srFlashLight); } catch (err) {}
  // Shared VM resources
  try { srDot.dispose(); } catch (err) {}
  try { srGeo.dispose(); } catch (err) {}
  try { srCyl.dispose(); } catch (err) {}
  try { fbGeo.dispose(); } catch (err) {}
  try { ringGeo.dispose(); } catch (err) {}
  for (const k in srMats) { try { srMats[k].dispose(); } catch (err) {} }
  for (const g of rubbleGeos) { try { g.dispose(); } catch (err) {} }
  try { explosionDebrisMat.dispose(); } catch (err) {}
  try { smokeMat.dispose(); } catch (err) {}
  // weaponRig is parented to the camera (kept alive) — remove & dispose the rig only.
  try { if (weaponRig && weaponRig.parent) weaponRig.parent.remove(weaponRig); } catch (err) {}
  try { disposeObject3D(weaponRig); } catch (err) {}
  for (const l of [hemiLight, sunLight, sunLight.target, porticoFill, stairFill]) {
    try { if (l && l.parent) l.parent.remove(l); } catch (err) {}
  }
  // Restore the default FPS fov
  try {
    if (Math.abs(camera.fov - 62) > 0.01) {
      camera.fov = 62;
      camera.updateProjectionMatrix();
    }
  } catch (err) {}
  // Hide the gun HUD
  for (const id of ['sr-hud', 'sr-cross']) {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  }
  const mark = srMarkEl();
  if (mark) mark.style.opacity = '0';
  // NOTE: npcs is owned by npcs.js — do NOT splice it here.
}

registerHmrModule('Weapons', {
  hemiLight, sunLight, porticoFill, stairFill, weaponRig, npcs,
  projectiles, explosions, smokePuffs, debrisList, hitCountEl,
  createExplosion, spawnDebris, update, renderViewmodel,
  dispose: _disposeWeapons, sharedUniforms: null
});
