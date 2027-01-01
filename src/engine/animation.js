// Main animation loop, adaptive DPR performance guard and resize handling.
// Extracted from the original single-file campus application.

// Static import only of the core bootstrap (renderer.js): edits there
// intentionally propagate to a full reload, with camera and lighting state
// preserved via sessionStorage (see renderer.js). Every engine/world collaborator
// is resolved fresh each frame through window.__campus* so HMR of those modules
// never leaves the loop bound to a disposed module instance.
import { _baseDPR, camera, container, orbitControls, renderer, scene } from './renderer.js';
import { saveHmrPatch } from './hmrState.js';

const _state = () => (typeof window !== 'undefined' ? window.__campusState : null);
const _weapons = () => (typeof window !== 'undefined' ? window.__campusWeapons : null);
const _fps = () => (typeof window !== 'undefined' ? window.__campusFPS : null);
const _grass = () => (typeof window !== 'undefined' ? window.__campusGrass : null);
const _vivarium = () => (typeof window !== 'undefined' ? window.__campusVivarium : null);
const _openWorld = () => (typeof window !== 'undefined' ? window.__campusOpenWorld : null);
const _gameplay = () => (typeof window !== 'undefined' ? window.__campusGameplay : null);
const _npcs = () => (typeof window !== 'undefined' ? window.__campusNPCs : null);
const _ragdoll = () => (typeof window !== 'undefined' ? window.__campusRagdoll : null);
const _labels = () => (typeof window !== 'undefined' ? window.__campusLabels : null);
const _weatherSky = () => (typeof window !== 'undefined' ? window.__campusWeatherSky : null);

    // ============================================================================
    // 15. ANIMATION LOOP (CLOUDS, NPCs, PROJECTILES, FPS & ORBIT)
    // ============================================================================
    function onWindowResize() {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      const ws = _weatherSky();
      if (ws && typeof ws.resizeSky === 'function') { try { ws.resizeSky(); } catch (err) {} }
    }
    window.addEventListener('resize', onWindowResize);
    window.__campusLoop = window.__campusLoop || {};
    window.__campusLoop.onResize = onWindowResize;

    let lastTime = performance.now();

    // Adaptive render scale: trim the drawing buffer when rolling average frame
    // time drifts past ~21.5 ms (under ~47 fps) and restore it once frames sit
    // under ~17 ms for several windows. The 0.6 floor lets the guard actually
    // reach its ~21.5 ms target on weaker GPUs; hysteresis avoids pumping.
    let _perfAccum = 0, _perfFrames = 0, _perfCooldown = 0, _perfGood = 0;

    function _perfApplyScale(scale) {
      const st = _state();
      const _perf = st && st._perf;
      if (!_perf) return;
      _perf.scale = scale;
      _perf.dpr = _baseDPR * scale;
      renderer.setPixelRatio(_perf.dpr);
    }
    function _perfSample(rawMs) {
      const st = _state();
      const _perf = st && st._perf;
      if (!_perf) return;
      if (typeof _perf.scale !== 'number' || !Number.isFinite(_perf.scale)) _perf.scale = 1;
      if (typeof _perf.dpr !== 'number' || !Number.isFinite(_perf.dpr)) _perf.dpr = _baseDPR;
      if (document.hidden || rawMs <= 0 || rawMs > 250) { _perfAccum = 0; _perfFrames = 0; return; }
      _perfAccum += rawMs; _perfFrames++;
      if (_perfCooldown > 0) _perfCooldown--;
      if (_perfFrames < 45) return;
      const avg = _perfAccum / _perfFrames;
      _perf.avgMs = +avg.toFixed(2); _perf.fps = +(1000 / avg).toFixed(1); _perf.windows++;
      _perfAccum = 0; _perfFrames = 0;
      if (_perfCooldown > 0) return;
      if (avg > 21.5 && _perf.scale > 0.61) {
        _perfGood = 0;
        _perfApplyScale(Math.max(0.6, _perf.scale * 0.9));
        _perf.reductions++; _perfCooldown = 3;
      } else if (avg < 17 && _perf.scale < 0.999) {
        if (++_perfGood >= 4) {
          _perfApplyScale(Math.min(1, _perf.scale + 0.07));
          _perf.restores++; _perfGood = 0; _perfCooldown = 3;
        }
      } else if (avg >= 17) _perfGood = 0;
    }

    // Seed the debug handle and the adaptive-scale baseline, whichever
    // state.js instance wins the eval order.
    try {
      const st = _state();
      if (st && st._perf) {
        st._perf.dpr = _baseDPR;
        if (typeof st._perf.scale !== 'number' || !Number.isFinite(st._perf.scale)) st._perf.scale = 1;
      }
      window.__vivariumPerf = st && st._perf;
    } catch (err) {}

    // A failing module update must never take the render loop down with it:
    // log it (throttled to 2s) and keep animating so the canvas never freezes.
    let _safeFrameLogAt = 0;
    function _safeFrame(label, fn) {
      try { fn(); } catch (err) {
        const t = performance.now();
        if (t - _safeFrameLogAt > 2000) { console.error('[CampusLoop]', label, err); _safeFrameLogAt = t; }
      }
    }

    let _shadowFrame = 0;

    function animate(now) {
      window.__campusLoop = window.__campusLoop || {};
      window.__campusLoop.rafId = requestAnimationFrame(animate);
      const _rawMs = now - lastTime;
      // Guard against a negative first delta (rAF timestamps can predate
      // performance.now() captured during module boot) and non-finite values.
      const dt = Number.isFinite(_rawMs) ? Math.max(0, Math.min(0.05, _rawMs / 1000)) : 0;
      lastTime = now;
      _perfSample(_rawMs);

      // Resolve all collaborators fresh every frame (HMR-safe).
      const st = _state();
      const shared = st && st.shared;
      const weapons = _weapons();
      const weaponRig = weapons ? weapons.weaponRig : null;
      const npcsM = _npcs();
      const ragM = _ragdoll();
      const fps = _fps();
      const isFPS = !!(fps && fps.isFPS);
      const keys = fps ? fps.keys : null;
      const player = fps ? fps.player : null;
      const updateFPS = fps ? fps.updateFPS : null;
      const updateFly = fps ? fps.updateFly : null;
      // Detailed NPCs (walking peds/students + idle clusters) & ragdoll physics —
      // each module owns its update; resolved fresh for HMR safety.
      _safeFrame('npcs', () => { if (npcsM && typeof npcsM.update === 'function') npcsM.update(dt, now); });
      _safeFrame('ragdolls', () => { if (ragM && typeof ragM.update === 'function') ragM.update(dt); });
      // cek combat system: fire logic, rockets/grenades, particles, decals, hit count.
      _safeFrame('weapons', () => { if (weapons && typeof weapons.update === 'function') weapons.update(dt, now); });

      // Weapon recoil & walk bobbing
      if (shared) {
        if (shared.fireCooldown > 0) shared.fireCooldown = Math.max(0, shared.fireCooldown - dt);
        shared.recoilOffset = Math.max(0, shared.recoilOffset - dt * 0.45);
        if (isFPS && weaponRig) {
          const moving = keys && (keys['KeyW'] || keys['KeyS'] || keys['KeyA'] || keys['KeyD']);
          const bob = moving ? Math.sin(now * 0.011) * 0.016 : Math.sin(now * 0.002) * 0.003;
          weaponRig.position.set(0, bob, shared.recoilOffset);
        }
      }

      if (isFPS) {
        _safeFrame('fps', () => { if (updateFPS) updateFPS(dt); });
      } else {
        if (shared && shared.camAnim) {
          shared.camAnim.t = Math.min(1, shared.camAnim.t + 0.045);
          const ease = 1 - Math.pow(1 - shared.camAnim.t, 3);
          camera.position.lerpVectors(shared.camAnim.sPos, shared.camAnim.ePos, ease);
          orbitControls.target.lerpVectors(shared.camAnim.sTgt, shared.camAnim.eTgt, ease);
          if (shared.camAnim.t >= 1) shared.camAnim = null;
        }
        // Cek free-flight camera owns the view while WASD/QE flying; otherwise
        // fall through to the original orbit controls.
        _safeFrame('fly/orbit', () => {
          if (typeof updateFly === 'function' && updateFly(dt)) {
            /* fly camera owns the frame */
          } else {
            orbitControls.update();
          }
        });
      }

      const viv = _vivarium();
      _safeFrame('vivarium', () => { if (viv && typeof viv.update === 'function') viv.update(dt, now); });
      const ow = _openWorld();
      _safeFrame('openWorld', () => { if (ow && typeof ow.update === 'function') ow.update(dt, now * 0.001); });
      const gp = _gameplay();
      _safeFrame('gameplay', () => { if (gp && typeof gp.update === 'function') gp.update(dt, now); });
      const lb = _labels();
      _safeFrame('labels', () => { if (lb && typeof lb.update === 'function') lb.update(); });
      const ws = _weatherSky();
      // The AWX sky canvas is hidden and skyClouds owns the visible sky; only
      // drive the AWX path when it actually initialized (never in this build).
      _safeFrame('weatherSky', () => {
        const aw = (typeof window !== 'undefined') && window.__allWeather;
        if (aw && aw.ready && ws && typeof ws.renderWeatherSky === 'function') ws.renderWeatherSky();
      });
      // Sky pre-pass BEFORE the main scene render (was nested in onBeforeRender
      // mid-pass). Must run before the composite mesh samples the RT.
      _safeFrame('skyprerender', () => {
        const sc = ws && ws.skyClouds;
        if (sc && typeof sc.preRenderSky === 'function') sc.preRenderSky(renderer, camera);
      });

      // ---- Procedural lawn grass -------------------------------------------
      // Refresh the per-frame uniforms (time, focus/player) and cull/draw the
      // cell meshes around the viewer. In FPS mode grass follows the player,
      // otherwise it follows the orbit target — matching the original loop.
      const grass = _grass();
      if (grass && grass.uniforms) {
        grass.uniforms.uTime.value = now * 0.001;
        if (isFPS && player) {
          grass.uniforms.uFocus.value.set(camera.position.x, 0, camera.position.z);
          grass.uniforms.uPlayer.value.set(player.pos.x, player.pos.z, 1.55);
        } else {
          grass.uniforms.uFocus.value.set(orbitControls.target.x, 0, orbitControls.target.z);
          grass.uniforms.uPlayer.value.set(0, 0, 0.001);
        }
        _safeFrame('grass', () => { if (typeof grass.update === 'function') grass.update(0); });
      }

      // Refresh the shadow depth map every 2nd frame (the map is marked for
      // shader re-upload via renderer.shadowMap.autoUpdate=false in renderer.js).
      if ((_shadowFrame++ & 1) === 0) renderer.shadowMap.needsUpdate = true;

      _safeFrame('render', () => renderer.render(scene, camera));
      // 1P gun viewmodel second pass (cek: clearDepth + render viewmodel scene).
      const gunW = _weapons();
      _safeFrame('viewmodel', () => { if (gunW && typeof gunW.renderViewmodel === 'function') gunW.renderViewmodel(); });
    }

    export function startCampusLoop() {
      window.__campusLoop = window.__campusLoop || {};
      window.__campusLoop.onResize = onWindowResize;
      // Cancel any previous loop first so HMR can never stack RAF chains.
      if (window.__campusLoop.rafId) {
        try { cancelAnimationFrame(window.__campusLoop.rafId); } catch (err) {}
        window.__campusLoop.rafId = null;
      }
      // Never double-register the resize handler.
      try { window.removeEventListener('resize', onWindowResize); } catch (err) {}
      window.addEventListener('resize', onWindowResize);
      lastTime = performance.now();
      animate(performance.now());
    }

    // ========================================================================
    // 15b. HMR LIFECYCLE — cancel the old loop & drop listeners before this
    // module re-evaluates; restart the loop once the fresh instance loads.
    // Engine/world dependency edits propagate through HMR with fresh window
    // handles read per frame (see above); this file re-imports only itself.
    // Core bootstrap edits (renderer.js / index.js / App.jsx) intentionally
    // propagate to a full reload, with camera and lighting state preserved
    // via sessionStorage (see renderer.js).
    // ========================================================================
    if (import.meta.hot) {
      import.meta.hot.dispose(() => {
        const loop = window.__campusLoop;
        if (loop && loop.rafId) { try { cancelAnimationFrame(loop.rafId); } catch (err) {} loop.rafId = null; }
        if (loop && loop.onResize) { try { window.removeEventListener('resize', loop.onResize); } catch (err) {} loop.onResize = null; }
        // Backstop the camera-state snapshot (renderer.js does the same).
        try {
          saveHmrPatch({ camera: { pos: camera.position.toArray(), quat: [camera.quaternion.x, camera.quaternion.y, camera.quaternion.z, camera.quaternion.w], target: orbitControls.target.toArray() } });
        } catch (err) {}
      });
      import.meta.hot.accept(() => { startCampusLoop(); });
    }
