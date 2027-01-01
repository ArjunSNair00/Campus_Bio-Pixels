// Shared HMR lifecycle helpers.
// Side-effect free and dependency-free so any engine module can import it.
// Used by renderer.js / animation.js / timeOfDay.js / vivarium.js and by the
// scene-building modules to tear down their previous instance on re-evaluation.

const STATE_KEY = 'campus.hmr.state';

export function loadHmrState() {
  try { return JSON.parse(window.sessionStorage.getItem(STATE_KEY) || 'null'); }
  catch { return null; }
}

// Merge a partial object into the persisted HMR state and return it.
export function saveHmrPatch(patch) {
  try {
    let cur = {};
    try { cur = JSON.parse(window.sessionStorage.getItem(STATE_KEY) || '{}') || {}; } catch {}
    const next = { ...cur, ...patch, savedAt: Date.now() };
    window.sessionStorage.setItem(STATE_KEY, JSON.stringify(next));
    return next;
  } catch { return null; }
}

// Save on hot-module dispose AND on browser unload (core-bootstrap edits force
// a full page reload, where import.meta.hot.dispose may never run).
// `name` dedupes the beforeunload listener across hot re-evaluations of the
// calling module so listeners don't accumulate on window.
const _savers = new Map();
export function installHmrSaver(save, name = 'saver') {
  const prev = _savers.get(name);
  if (prev) { try { window.removeEventListener('beforeunload', prev); } catch {} }
  _savers.set(name, save);
  window.addEventListener('beforeunload', save);
  if (import.meta.hot) import.meta.hot.dispose(save);
}

export function readHmrKey(key) {
  try { return window.sessionStorage.getItem(key); } catch { return null; }
}
export function writeHmrKey(key, value) {
  try {
    if (value == null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, String(value));
  } catch {}
}

const TEXTURE_SLOTS = ['map', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'aoMap', 'lightMap', 'displacementMap', 'specularMap'];

function collectTextureSlots(mat, sink) {
  if (!mat) return;
  for (const key of TEXTURE_SLOTS) {
    const t = mat[key];
    if (t && t.isTexture) sink.add(t);
  }
}

// Remove `root` from the scene graph is the caller's job. This disposes its
// geometries, materials and referenced textures. Three.js lazily re-creates
// GPU resources if a disposed texture/material is used again, so shared
// modules whose exports must survive (materials.js, textures.js) are handled
// by their own dispose instead.
export function disposeObject3D(root) {
  if (!root) return;
  const geometries = new Set(), materials = new Set(), textures = new Set();
  root.traverse(obj => {
    if (obj.geometry) geometries.add(obj.geometry);
    const m = obj.material;
    if (Array.isArray(m)) for (const mm of m) { materials.add(mm); collectTextureSlots(mm, textures); }
    else if (m) { materials.add(m); collectTextureSlots(m, textures); }
  });
  for (const t of textures) { try { t.dispose(); } catch {} }
  for (const m of materials) { try { m.dispose(); } catch {} }
  for (const g of geometries) { try { g.dispose(); } catch {} }
}

export function disposeMaterials(mats) {
  const textures = new Set();
  for (const m of mats) {
    if (!m) continue;
    collectTextureSlots(m, textures);
    try { m.dispose(); } catch {}
  }
  for (const t of textures) { try { t.dispose(); } catch {} }
}

// Register a "before creating anything, dispose the previous module instance"
// guard. Returns the previous handle (or null).
export function recycleHmrModule(name) {
  const key = '__campus' + name;
  const prev = typeof window !== 'undefined' ? window[key] : null;
  if (prev && typeof prev.dispose === 'function') {
    try { prev.dispose(); } catch (err) { console.warn('[Campus HMR] dispose of ' + key + ' failed:', err); }
  }
  return prev || null;
}

export function registerHmrModule(name, handle) {
  if (typeof window !== 'undefined') window['__campus' + name] = handle;
}
