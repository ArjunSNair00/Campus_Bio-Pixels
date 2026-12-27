// Engine entry: force the original evaluation order (renderer -> sky ->
// textures -> materials -> world -> weapons -> FPS -> labels -> grass ->
// audio/puppy helpers -> vivarium) before starting the animation loop.
import './renderer.js';
import './weatherSky.js';
import './textures.js';
import './materials.js';
import './world.js';
import './weapons.js';
import './fps.js';
import './labels.js';
import './grass.js';
import './audio/ambientAudio.js';
import './puppy/puppyProc.js';
import './vivarium.js';
import { startCampusLoop } from './animation.js';
import { camera, container, orbitControls, renderer, scene } from './renderer.js';

// Debug / smoke-test handle for the imperative engine (mirrors the other
// window.__vivarium* hooks the app already exposes).
if (typeof window !== 'undefined') {
  window.__campusEngine = { renderer, scene, camera, orbitControls, container };
}

export function startCampusEngine() {
  startCampusLoop();
  return {
    // The campus currently lives for the lifetime of the page. Kept as a
    // handle so the React effect can report readiness / future teardown.
    ready: true,
  };
}
