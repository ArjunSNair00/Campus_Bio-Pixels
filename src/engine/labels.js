// Floating specimen labels and teleport camera presets.
// Extracted from the original single-file campus application.

import { camera, container, orbitControls } from './renderer.js';
import { isFPS, player, updateFPSCameraOrientation } from './fps.js';
import { applyLighting } from './weapons.js';
import { PUPPY, VIVARIUM } from '../world/layout.js';
import { recycleHmrModule, registerHmrModule } from './hmrState.js';
import { shared } from './state.js';

recycleHmrModule('Labels');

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

    // =========================================================================
    // 14. FLOATING LABELS & TELEPORT PRESETS
    // =========================================================================
    const labelData = [
      { text: 'A Block - Administration & Library', pos: new THREE.Vector3(-14, 17.5, 0), color: '#f59e0b' },
      { text: 'Main Portico', pos: new THREE.Vector3(-19, 8.4, 0.4), color: '#38bdf8' },
      { text: 'Canteen', pos: new THREE.Vector3(11.5, 10.5, -36.7), color: '#a3e635' },
      { text: 'Main Ground', pos: new THREE.Vector3(-66, 8.2, -96), color: '#4ade80' },
      { text: 'D Block', pos: new THREE.Vector3(-233.7, 12.5, -51.3), color: '#facc15' },
      { text: 'Chemistry Lab', pos: new THREE.Vector3(-216, 11.0, -18), color: '#2dd4bf' },
      { text: 'Parking Pond', pos: new THREE.Vector3(-247, 6.8, -21), color: '#38bdf8' },
      { text: 'Small Ground', pos: new THREE.Vector3(-59, 8.0, 77), color: '#4ade80' },
      { text: 'Volleyball Court', pos: new THREE.Vector3(4, 8.4, 82), color: '#fb7185' },
      { text: 'Bamboo Grove', pos: new THREE.Vector3(24, 15.5, -37), color: '#a3e635' },
      { text: 'C Block', pos: new THREE.Vector3(8.3, 12.8, 110.7), color: '#facc15' },
      { text: 'B Block', pos: new THREE.Vector3(-38, 12.8, 121.9), color: '#facc15' },
      { text: 'Cloud Forest Vivarium', pos: new THREE.Vector3(VIVARIUM.x, 8.2, VIVARIUM.z), color: '#6ee7b7' },
      { text: 'Campus Puppy', pos: new THREE.Vector3(PUPPY.x, 7.4, PUPPY.z), color: '#fde68a' },
      { text: 'Campus Gate', pos: new THREE.Vector3(-268.5, 11.5, 0.4), color: '#e2e8f0' },
      { text: 'Guard House', pos: new THREE.Vector3(-269.6, 9.8, 8.8), color: '#fda4af' }
    ];

    const labelsLayer = document.getElementById('labels-layer');
    let showLabels = false; // keep the open-world view clean by default
    const labelEls = labelData.map(item => {
      const el = document.createElement('div');
      el.className = 'campus-label';
      el.style.background = 'rgba(8, 12, 20, 0.34)';
      el.style.border = '1px solid rgba(255, 255, 255, 0.12)';
      el.style.color = item.color;
      el.style.fontFamily = `'ISOCPEUR'`;
      // Anchored at the compositor via transform (see updateLabels); keep the
      // layout position pinned so the static position never shifts the label.
      el.style.left = '0px';
      el.style.top = '0px';
      el.style.willChange = 'transform, opacity';
      el.textContent = item.text;
      labelsLayer.appendChild(el);
      return { el, pos: item.pos };
    });

    // Reused projection vector — labels update runs every frame.
    const _proj = new THREE.Vector3();
    export function updateLabels() {
      labelsLayer.style.display = showLabels ? 'block' : 'none';
      if (!showLabels) return;
      const w = container.clientWidth, h = container.clientHeight;
      for (const { el, pos } of labelEls) {
        const d = camera.position.distanceTo(pos);
        if (d > 230) { el.style.opacity = '0'; continue; }
        const fade = 1 - Math.min(1, Math.max(0, (d - 150) / 80));
        _proj.copy(pos).project(camera);
        if (_proj.z > 1) { el.style.opacity = '0'; continue; }
        el.style.opacity = String(0.82 * fade);
        // Compose with the CSS centering translate; keeps the label on the
        // compositor instead of triggering layout via left/top.
        el.style.transform = `translate(-50%, -50%) translate3d(${((_proj.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-_proj.y * 0.5 + 0.5) * h).toFixed(1)}px, 0)`;
      }
    }

    const locations = {
      overview: { orbit: [-62, 48, 78], target: [-10, 14, 0], fps: [-34, 6.65, 0.4], yaw: -Math.PI / 2 },
      blockA:   { orbit: [-46, 19, 10], target: [-12, 10, 0.4], fps: [-25, 6.65, 0.4], yaw: -Math.PI / 2 },
      stairs:   { orbit: [-216, 24, 16], target: [-216, 8, -18], fps: [-226, 6.65, -16], yaw: -1.2 },
      canteen:  { orbit: [-12, 14, -14], target: [11.5, 8.5, -36.7], fps: [0, 6.65, -28], yaw: -2.3 },
      dblock:   { orbit: [-200, 26, -8], target: [-234, 9, -49], fps: [-234, 6.65, -36], yaw: 0 },
      bcblock:  { orbit: [-22, 28, 150], target: [-14, 9, 114], fps: [-30, 6.65, 106], yaw: 0.4 },
      sports:   { orbit: [-40, 34, -12], target: [-62, 6, -100], fps: [-66, 6.65, -56], yaw: 0 },
      wetland:  { orbit: [VIVARIUM.x - 28, 22, VIVARIUM.z - 34], target: [VIVARIUM.x, 6, VIVARIUM.z - 4], fps: [VIVARIUM.x - 26, 6.65, VIVARIUM.z - 6], yaw: -1.3 }
    };
    document.querySelectorAll('.loc-btn').forEach(btn => {
      _hmrOn(btn, 'click', () => {
        document.querySelectorAll('.loc-btn').forEach(b => b.classList.remove('btn-active'));
        btn.classList.add('btn-active');
        const loc = locations[btn.dataset.loc];
        if (!loc) return;
        if (isFPS) {
          player.pos.set(...loc.fps);
          player.yaw = loc.yaw;
          player.pitch = 0;
          player.velY = 0;
          camera.position.copy(player.pos);
          updateFPSCameraOrientation();
        } else {
          shared.camAnim = {
            sPos: camera.position.clone(), ePos: new THREE.Vector3(...loc.orbit),
            sTgt: orbitControls.target.clone(), eTgt: new THREE.Vector3(...loc.target), t: 0
          };
        }
      });
    });

    document.querySelectorAll('.light-btn').forEach(btn => {
      _hmrOn(btn, 'click', () => {
        document.querySelectorAll('.light-btn').forEach(b => b.classList.remove('btn-active'));
        btn.classList.add('btn-active');
        applyLighting(btn.dataset.light);
      });
    });

    let autoRotate = false;
    const btnAuto = document.getElementById('btn-autorotate');
    _hmrOn(btnAuto, 'click', () => {
      autoRotate = !autoRotate;
      orbitControls.autoRotate = autoRotate;
      orbitControls.autoRotateSpeed = 0.55;
      btnAuto.textContent = `Auto-Orbit: ${autoRotate ? 'On' : 'Off'}`;
      btnAuto.classList.toggle('btn-active', autoRotate);
    });

    const btnLabels = document.getElementById('btn-labels');
    btnLabels.textContent = 'Labels: Off';
    btnLabels.classList.remove('btn-active');
    _hmrOn(btnLabels, 'click', () => {
      showLabels = !showLabels;
      btnLabels.textContent = `Labels: ${showLabels ? 'On' : 'Off'}`;
      btnLabels.classList.toggle('btn-active', showLabels);
    });

    const hudDock = document.getElementById('hud-dock');
    const toggleHudBtn = document.getElementById('toggle-hud-btn');
    let hudOn = true;
    _hmrOn(toggleHudBtn, 'click', () => {
      hudOn = !hudOn;
      hudDock.style.opacity = hudOn ? '1' : '0';
      hudDock.style.pointerEvents = hudOn ? 'auto' : 'none';
      toggleHudBtn.textContent = hudOn ? 'Hide UI' : 'Show UI';
    });

    // =========================================================================
    // HMR lifecycle: tear down this module instance before re-evaluation.
    // =========================================================================
    function _disposeLabels() {
      try {
        for (const { el } of labelEls) { try { el.remove(); } catch (err) {} }
        labelEls.length = 0;
      } catch (err) {}
      _hmrOffAll();
    }
    registerHmrModule('Labels', { update: updateLabels, dispose: _disposeLabels, sharedUniforms: null });
