// Engine entry: force the original evaluation order (renderer -> sky ->
// textures -> materials -> world -> combat audio/NPCs/ragdoll -> weapons ->
// FPS -> labels -> grass -> audio/puppy helpers -> vivarium) before starting
// the animation loop.
import './renderer.js';
import './weatherSky.js';
import './textures.js';
import './materials.js';
import './world.js';
import './combatAudio.js';
import './npcs.js';
import './ragdoll.js';
import './weapons.js';
import './fps.js';
import './labels.js';
import './grass.js';
import './audio/ambientAudio.js';
import './puppy/puppyProc.js';
import './vivarium.js';
import { startCampusLoop } from './animation.js';
import './gameplay.js';
import { camera, container, orbitControls, renderer, scene } from './renderer.js';

// Debug / smoke-test handle for the imperative engine (mirrors the other
// window.__vivarium* hooks the app already exposes).
if (typeof window !== 'undefined') {
  window.__campusEngine = { renderer, scene, camera, orbitControls, container };
}


// =======================================================================
// HMR boundary: editing ANY engine / world / shader module re-imports the
// invalidated chain fresh (each module's module-scope recycle hook disposes
// the previous instance, rebuilds and re-registers its window.__campus*
// handle). The render loop resolves collaborators through those handles every
// frame, so no restart is needed and nothing is ever bound stale. This accept
// stops propagation at the engine entry — the React shell is untouched.
// renderer.js is deliberately NOT accepted: core-bootstrap edits fall through
// to a full reload, with camera/time-of-day/lighting restored via
// sessionStorage (see renderer.js). index.js itself is likewise unaccepted.
// =======================================================================
if (import.meta.hot) {
  // This file's own edits: reload clean — camera/lighting restore from sessionStorage.
  import.meta.hot.accept(() => { try { window.location.reload(); } catch (e) {} });
}

if (import.meta.hot) {
  import.meta.hot.accept([
    './weatherSky.js', './textures.js', './materials.js', './world.js',
    './combatAudio.js', './npcs.js', './ragdoll.js',
    './weapons.js', './fps.js', './labels.js', './grass.js',
    './audio/ambientAudio.js', './puppy/puppyProc.js',
    './vivarium.js', './gameplay.js', './openWorld.js',
    './state.js', './timeOfDay.js', './cekShader.js',
    './openWorldTextures.js', './worldData.js',
    './worldGrass.js', './worldTrees.js', './worldWater.js',
    './distanceFog.js', './skyClouds.js', './hmrState.js',
    '../world/layout.js',
    './vehicles/compat.js', './vehicles/models.js', './vehicles/headlights.js',
    './vehicles/cockpit.js', './vehicles/camera.js',
    './vehicles/vehicleAudioBase.js', './vehicles/carAudio.js', './vehicles/bikeAudio.js',
    './vehicles/busAudio.js', './vehicles/autoAudio.js', './vehicles/spatialAudio.js',
    './vehicles/handling.js', './vehicles/trafficPhysics.js',
  ], () => { /* modules re-register fresh handles on window; the loop reads them per frame */ });
}

export function startCampusEngine() {
  // Pre-compile main-scene materials (shaders/PBR programs) once up front so
  // the first rendered frames don't hitch on shader compilation. Runs after all
  // module side-effect imports (materials/geometries exist) and before the loop
  // starts; failures are non-fatal.
  try { renderer.compile(scene, camera); } catch (err) { console.warn('[Campus] renderer.compile failed', err); }
  startCampusLoop();
  return {
    // The campus currently lives for the lifetime of the page. Kept as a
    // handle so the React effect can report readiness / future teardown.
    ready: true,
  };
}
