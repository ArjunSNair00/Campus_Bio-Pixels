// AllWeatherJS sky bridge, climate state and reflection probe.
// Extracted from the original single-file campus application.

import { camera, container, renderer, scene } from './renderer.js';
import { _perf } from './state.js';
import { createSkyClouds } from './skyClouds.js';
import './openWorld.js';
import { recycleHmrModule, registerHmrModule } from './hmrState.js';

// Tear down the previous module instance BEFORE anything is created below.
recycleHmrModule('WeatherSky');

    // =========================================================================
    // 2. AllWeatherJS sky and campus reflection probe
    // =========================================================================
    export const skyUniforms = {
      topColor: { value: new THREE.Color(0x1b62cf) },
      horizonColor: { value: new THREE.Color(0xa8d8f5) },
      sunDir: { value: new THREE.Vector3(0.48, 0.42, 0.30).normalize() },
      sunColor: { value: new THREE.Color(0xfff2d0) },
      sunIntensity: { value: 1.0 }
    };

    // The campus uses Three r128; isolate the sky's modern WebGL2 renderer.
    export const climate = AWX.createWeather({ preset:'fair', hour:8.6, latitude:9.05, day:236,
      seed:2885, timeScale:0, transition:1.6, cloudscape:{ bearing:345, spacing:540,
        development:.2, streets:.62, shelf:.04, cirrus:.26, ripples:.36, stratus:.08 } });
    const atmosphere = window.__allWeather = { ready:false, frames:0, state:climate.state };
    atmosphere.setHour = h => climate.setHour(h);
    climate.set?.({ speed: 26 }, { immediate: true }); // faster high clouds
    let lastSimTime, lastFrame = performance.now();
    const skyCanvas = document.getElementById('aw-sky');
    let skyRenderer, weatherSky, skyScene, skyCamera;
    export function resizeSky() {
      if (!skyRenderer) return;
      skyRenderer.setSize(Math.max(1,container.clientWidth), Math.max(1,container.clientHeight), false);
    }
    async function initWeatherSky() {
      try {
        skyRenderer = new AWX.WebGLRenderer({canvas:skyCanvas, antialias:false});
        if (!skyRenderer.extensions.has('EXT_color_buffer_float')) throw new Error('Floating-point render targets unavailable');
        skyRenderer.toneMapping = AWX.ACESFilmicToneMapping;
        skyRenderer.toneMappingExposure = 1.02;
        resizeSky();
        skyScene = new AWX.Scene();
        skyCamera = new AWX.PerspectiveCamera(camera.fov,camera.aspect,.2,4000);
        const fields = await AWX.prepareSky({worker:false});
        weatherSky = await AWX.createWeatherSky({ scene:skyScene, camera:skyCamera, renderer:skyRenderer, fields, quality:'medium' });
        atmosphere.ready = true;
        // Exposed for debugging and headless smoke tests.
        atmosphere.renderer = skyRenderer;
        atmosphere.sky = weatherSky;
      } catch (error) {
        skyRenderer?.dispose(); skyRenderer = null; skyCanvas.hidden = true;
        console.warn('Using climate-coloured sky fallback:',error);
      }
    }
    export function renderWeatherSky() {
      // The AWX sky canvas is hidden: skyClouds.js owns the visible sky now.
      if (!weatherSky || scene.background || skyCanvas.hidden) return;
      camera.updateWorldMatrix(true,false);
      camera.matrixWorld.decompose(skyCamera.position,skyCamera.quaternion,skyCamera.scale);
      if (skyCamera.aspect !== camera.aspect || skyCamera.fov !== camera.fov || skyCamera.zoom !== camera.zoom) {
        skyCamera.aspect = camera.aspect; skyCamera.fov = camera.fov; skyCamera.zoom = camera.zoom;
        skyCamera.updateProjectionMatrix();
      }
      skyCamera.updateMatrixWorld();
      // Advance the weather only if nothing else did since the last frame.
      const now = performance.now();
      if (climate.state.time === lastSimTime) climate.update?.(Math.min(0.1, (now - lastFrame) / 1000));
      lastSimTime = climate.state.time; lastFrame = now;
      weatherSky.update(climate.state, _perf.scale < .9 ? 'low' : 'medium');
      skyRenderer.render(skyScene,skyCamera); atmosphere.frames++;
    }
    skyCanvas.hidden = true; // AllWeather sky replaced by skyClouds.js
    export const skyClouds = createSkyClouds(THREE, scene, skyUniforms, _perf);
    const pmrem = new THREE.PMREMGenerator(renderer);
    let currentEnvRT = null;
    // Module-scope disposer so the previous HMR instance can be torn down.
    function _disposeWeatherSky() {
      try { if (skyClouds && skyClouds.dispose) skyClouds.dispose(); } catch (err) {}
      try { if (currentEnvRT) currentEnvRT.dispose(); } catch (err) {}
      try { if (pmrem && pmrem.dispose) pmrem.dispose(); } catch (err) {}
      try { if (skyRenderer) skyRenderer.dispose(); } catch (err) {}
      skyRenderer = null;
      currentEnvRT = null;
      try {
        if (_envScene) {
          _envScene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
          _envScene = null; _envGeo = null; _envColAttr = null; _envSunMesh = null;
        }
      } catch (err) {}
      try { scene.environment = null; } catch (err) {}
    }

    // Cached probe scene: env maps rebuild roughly twice a second while the
    // time-of-day cycles, so the dome geometry/materials/color buffer persist
    // and only the color attribute + sun transform are rewritten in place.
    let _envScene = null, _envGeo = null, _envColAttr = null, _envSunMesh = null;
    const _envDir = new THREE.Vector3(), _envTc = new THREE.Color(), _envGnd = new THREE.Color(0x33261a);
    export function rebuildEnvMap(groundColor) {
      if (!_envScene) {
        _envScene = new THREE.Scene();
        _envGeo = new THREE.SphereGeometry(40, 32, 20);
        const pos = _envGeo.attributes.position;
        _envColAttr = new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3);
        _envGeo.setAttribute('color', _envColAttr);
        _envScene.add(new THREE.Mesh(_envGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
        _envSunMesh = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        _envScene.add(_envSunMesh);
      }
      // Vertex-coloured sky dome -> smooth gradient probe for rough & glossy PBR.
      // Colours are linear (skyUniforms / timeOfDay state), matching PMREM space.
      const pos = _envGeo.attributes.position;
      const cols = _envColAttr.array;
      const cTop = skyUniforms.topColor.value, cHor = skyUniforms.horizonColor.value;
      const cGnd = groundColor && groundColor.isColor ? groundColor : _envGnd;
      const tc = _envTc;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const len = Math.hypot(x, y, z) || 1;
        const dy = y / len;
        if (dy >= 0) tc.copy(cHor).lerp(cTop, Math.pow(dy, 0.5));
        else {
          const t = Math.min(1, -dy / 0.35); const s = t * t * (3 - 2 * t);
          tc.copy(cHor).multiplyScalar(0.62).lerp(cGnd, s);
        }
        cols[i * 3] = tc.r; cols[i * 3 + 1] = tc.g; cols[i * 3 + 2] = tc.b;
      }
      _envColAttr.needsUpdate = true;
      // Sun hotspot so glass / water / roof get a crisp reflection.
      const sd = _envDir.copy(skyUniforms.sunDir.value);
      sd.y = Math.max(sd.y, 0.08);
      sd.normalize();
      _envSunMesh.position.copy(sd).multiplyScalar(34);
      _envSunMesh.material.color.copy(skyUniforms.sunColor.value).multiplyScalar(4.0);
      if (currentEnvRT) currentEnvRT.dispose();
      currentEnvRT = pmrem.fromScene(_envScene, 0.04);
      scene.environment = currentEnvRT.texture;
    }

    registerHmrModule('WeatherSky', { skyUniforms, climate, renderWeatherSky, resizeSky, skyClouds, dispose: _disposeWeatherSky, sharedUniforms: skyUniforms });
