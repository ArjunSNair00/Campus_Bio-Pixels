// Kerala auto-rickshaw: Blender-authored GLB with a procedural placeholder.
// createKeralaAuto() returns a THREE.Group synchronously (the game spawns
// vehicles at module scope). On the first call it kicks off an async load of
// /assets/models/kerala_auto_rikshaw.glb via the global THREE.GLTFLoader /
// THREE.DRACOLoader (same pattern as vivarium.js). Until the GLB arrives every
// group shows a procedural autoGeo() placeholder; once loaded, each pending
// group's placeholder is swapped for a fresh clone of the GLB scene.
import './compat.js';
import { autoGeo, addContactShadow, _attachDriver } from './models.js';

const THREE = globalThis.THREE;

// 3D GLB rickshaw is disabled for now — createKeralaAuto() always returns the
// procedural autoGeo() model. Flip this to true to restore the Blender GLB.
const USE_GLB_AUTO = false;

const AUTO_W = 1.42, AUTO_H = 1.48, AUTO_L = 2.65;
const AUTO_PAINT = [0.90, 0.70, 0.05];

let _glbScene = null;      // cached gltf.scene once loaded
let _loadStarted = false;
const _pending = [];       // groups created before the GLB arrived

function _placeholder(grp) {
  const ph = autoGeo(AUTO_PAINT, AUTO_W, AUTO_H, AUTO_L);
  grp.userData.placeholder = ph;
  grp.add(ph);
}

function _removePlaceholder(grp) {
  const ph = grp.userData.placeholder;
  if (!ph) return;
  grp.remove(ph);
  ph.traverse(o => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); // materials left alone (shared/cached)
  grp.userData.placeholder = null;
  grp.userData.steerWheel = null;
  grp.userData.steerMode = null;
  grp.userData.driver = null;
  grp.userData.driverHead = null;
}

function _attachGlb(grp) {
  const clone = _glbScene.clone(true);
  clone.updateMatrixWorld(true);
  let handlebar = null;
  const seatPos = { x: -0.1, y: 0.715, z: 0 }; // driver_seat / driver_pedestal from the GLB
  clone.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) { if (m && 'envMapIntensity' in m) m.envMapIntensity = 0.85; }
    }
    if (o.name === 'handlebar') handlebar = o;
    else if (o.name === 'driver_seat') { seatPos.x = o.position.x; seatPos.y = o.position.y; seatPos.z = o.position.z; }
  });
  addContactShadow(grp, AUTO_W * 1.28, AUTO_L * 1.22, 0.045);
  grp.add(clone);
  grp.userData.vType = 'auto';
  if (handlebar) {
    grp.userData.steerWheel = handlebar;
    grp.userData.steerMode = 'bar';
    // GLB handlebar grips sit at z = +/-0.235, grips y ~= 1.152; seat from driver_seat node.
    _attachDriver(grp, seatPos.x, seatPos.y, seatPos.z, handlebar, 0.235, true);
  } else {
    console.warn('[KeralaAuto] GLB handlebar node not found - driver not attached.');
  }
}

function _onGlbLoaded(gltf) {
  _glbScene = gltf.scene;
  const pending = _pending.splice(0, _pending.length);
  for (const grp of pending) {
    _removePlaceholder(grp);
    _attachGlb(grp);
  }
  if (typeof console !== 'undefined' && console.info) console.info('[KeralaAuto] GLB ready - swapped ' + pending.length + ' vehicle(s).');
}

function _startLoad() {
  if (_loadStarted) return;
  _loadStarted = true;
  if (!THREE.GLTFLoader || !THREE.DRACOLoader) {
    console.warn('[KeralaAuto] GLTF/DRACO loaders unavailable - keeping the procedural auto.');
    return;
  }
  try {
    const draco = new THREE.DRACOLoader();
    draco.setDecoderPath('/assets/draco/');
    const loader = new THREE.GLTFLoader();
    loader.setDRACOLoader(draco);
    loader.load('/assets/models/kerala_auto_rikshaw.glb', _onGlbLoaded, undefined, err => {
      console.warn('[KeralaAuto] GLB load failed - keeping the procedural auto.', err);
    });
  } catch (err) {
    console.warn('[KeralaAuto] GLB setup failed - keeping the procedural auto.', err);
  }
}

export function createKeralaAuto() {
  const grp = new THREE.Group();
  grp.userData.vType = 'auto';
  if (USE_GLB_AUTO && _glbScene) {
    _attachGlb(grp);
  } else {
    _placeholder(grp);
    if (USE_GLB_AUTO) {
      _pending.push(grp);
      _startLoad();
    }
  }
  return grp;
}
