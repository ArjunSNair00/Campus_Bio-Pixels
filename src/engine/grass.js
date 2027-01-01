// Shared grass / foliage uniforms and cek-style world grass init.
// Keeps campus (high-res mask) and open-world grass + trees synchronized.
import { CAMPUS_Y, PUPPY } from '../world/layout.js';
import { initWorldGrass } from './worldGrass.js';
import { initWorldTrees } from './worldTrees.js';
import { recycleHmrModule, registerHmrModule, disposeObject3D } from './hmrState.js';

// Tear down the previous module instance BEFORE anything is created below.
recycleHmrModule('Grass');

// If Three.js is bundled via ES modules rather than global `window.THREE`, uncomment:
// import * as THREE from 'three';

const _grassWhiteTex = new THREE.DataTexture(
  new Uint8Array([255, 255, 255, 255]),
  1,
  1,
  THREE.RGBAFormat
);
_grassWhiteTex.minFilter = THREE.NearestFilter;
_grassWhiteTex.magFilter = THREE.NearestFilter;
_grassWhiteTex.generateMipmaps = false;
_grassWhiteTex.needsUpdate = true;

export const grassUniforms = {
  // Animation & environment
  uTime: { value: 0 },
  uWind: { value: 0.8 },
  uRain: { value: 0 },
  uFrame: { value: 0 },
  uNight: { value: 0 },

  // Lighting & atmosphere
  uSunDir: { value: new THREE.Vector3(0.52, 0.69, 0.28).normalize() },
  uSunCol: { value: new THREE.Color(0xfff1cd).multiplyScalar(2.0) },
  uHemiSky: { value: new THREE.Color(0xcfe9ff).multiplyScalar(0.62) },
  uHemiGnd: { value: new THREE.Color(0x5a7440).multiplyScalar(0.62) },
  uFogColor: { value: new THREE.Color(0xc4e6f8) },
  uFogDensity: { value: 0.00058 },
  uExposure: { value: 0.95 },

  // Spatial anchors (keep uFocus for compatibility; use uCamPos for LOD distance)
  uFocus: { value: new THREE.Vector3(0, 0, 2) },
  uCamPos: { value: new THREE.Vector3(0, 5, 10) },
  uPuppy: { value: new THREE.Vector3(PUPPY.x, PUPPY.z, 0.95) },
  uPlayer: { value: new THREE.Vector3(0, 0, 0.001) },

  // Shadow receiving
  uShadowMap: { value: _grassWhiteTex },
  uShadowMatrix: { value: new THREE.Matrix4() },
  uShadowSize: { value: new THREE.Vector2(2048, 2048) },
  uShadowBias: { value: -0.00045 },
  uShadowOn: { value: 0 },

  // Height & LOD tuning (safe defaults for worldGrass.js to consume)
  uRootY: { value: CAMPUS_Y + 0.028 },
  uLodNear: { value: 28 },
  uLodMid: { value: 75 },
  uLodFar: { value: 180 },
  uLodFadeWidth: { value: 18 },
};

let _initialized = false;
let _worldGrassUpdater = null;

/**
 * Per-frame uniform update. Pass deltas and any changed references;
 * avoids allocations inside the animation loop.
 */
export function updateGrassUniforms(
  dt = 0,
  { cameraPos, focusPos, playerPos, puppyPos, wind, rain, night } = {}
) {
  grassUniforms.uTime.value += dt;
  grassUniforms.uFrame.value = (grassUniforms.uFrame.value + 1) % 65536;

  if (cameraPos) grassUniforms.uCamPos.value.copy(cameraPos);
  if (focusPos) grassUniforms.uFocus.value.copy(focusPos);
  if (playerPos) grassUniforms.uPlayer.value.copy(playerPos);
  if (puppyPos) grassUniforms.uPuppy.value.copy(puppyPos);
  if (wind !== undefined) grassUniforms.uWind.value = wind;
  if (rain !== undefined) grassUniforms.uRain.value = rain;
  if (night !== undefined) grassUniforms.uNight.value = night;

  if (typeof _worldGrassUpdater === 'function') {
    _worldGrassUpdater(dt, grassUniforms);
  }
}

export const updateProceduralGrass = updateGrassUniforms;

// Module-scope disposer so the previous HMR instance can be torn down.
function _disposeGrass() {
  try { if (window.__campusWorldTrees && window.__campusWorldTrees.dispose) window.__campusWorldTrees.dispose(); } catch (err) {}
  try { if (window.__campusWorldGrass && window.__campusWorldGrass.dispose) window.__campusWorldGrass.dispose(); } catch (err) {}
  _worldGrassUpdater = null;
  _initialized = false;
  try { _grassWhiteTex.dispose(); } catch (err) {}
}

export function initGrassSystem() {
  // Guard against partial re-init from a caller: tear down any live instance first.
  if (window.__campusWorldGrass && window.__campusWorldGrass.dispose) { try { window.__campusWorldGrass.dispose(); } catch (err) {} }
  if (window.__campusWorldTrees && window.__campusWorldTrees.dispose) { try { window.__campusWorldTrees.dispose(); } catch (err) {} }
  if (_initialized) return grassUniforms;
  _initialized = true;

  initWorldTrees(grassUniforms); // also registers campus tree keep-outs
  const maybeUpdater = initWorldGrass(grassUniforms);
  if (typeof maybeUpdater === 'function') {
    _worldGrassUpdater = maybeUpdater;
  }

  if (typeof window !== 'undefined') {
    registerHmrModule('Grass', {
      retired: true,
      uniforms: grassUniforms,
      update: updateGrassUniforms,
      message: 'Campus lawn now uses the cek open-world grass system (worldGrass.js)',
      sharedUniforms: grassUniforms,
      dispose: _disposeGrass,
    });
  }

  return grassUniforms;
}

initGrassSystem();
