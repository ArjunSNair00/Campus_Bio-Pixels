// AllWeatherJS sky bridge, climate state and reflection probe.
// Extracted from the original single-file campus application.

import { camera, container, renderer, scene } from './renderer.js';
import { _perf } from './state.js';
import { createSkyClouds } from './skyClouds.js';
import { createHorizon } from './horizon.js';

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
      if (!weatherSky || scene.background) return;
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
    const skyClouds = createSkyClouds(THREE, scene, skyUniforms, _perf);
    createHorizon(THREE, scene, skyClouds);
    const pmrem = new THREE.PMREMGenerator(renderer);
    let currentEnvRT = null;
    export function rebuildEnvMap(topHex, horizHex, groundHex) {
      const envScene = new THREE.Scene();
      // Vertex-coloured sky dome -> smooth gradient probe for rough & glossy PBR.
      const geo = new THREE.SphereGeometry(40, 32, 20);
      const pos = geo.attributes.position;
      const cols = new Float32Array(pos.count * 3);
      const cTop = new THREE.Color(topHex), cHor = new THREE.Color(horizHex), cGnd = new THREE.Color(groundHex);
      const tc = new THREE.Color();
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
      geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      envScene.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
      // Sun hotspot so glass / water / roof get a crisp reflection.
      const sd = skyUniforms.sunDir.value.clone();
      const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 8), new THREE.MeshBasicMaterial({ color: skyUniforms.sunColor.value.clone().multiplyScalar(4.0) }));
      sunMesh.position.copy(sd).multiplyScalar(34);
      envScene.add(sunMesh);
      if (currentEnvRT) currentEnvRT.dispose();
      currentEnvRT = pmrem.fromScene(envScene, 0.04);
      scene.environment = currentEnvRT.texture;
      geo.dispose(); sunMesh.geometry.dispose();
      envScene.traverse(o => { if (o.material) o.material.dispose(); });
    }

