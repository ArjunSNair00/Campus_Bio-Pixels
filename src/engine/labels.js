// Floating specimen labels and teleport camera presets.
// Extracted from the original single-file campus application.

import { camera, container, orbitControls } from './renderer.js';
import { isFPS, player, updateFPSCameraOrientation } from './fps.js';
import { applyLighting } from './weapons.js';

    // =========================================================================
    // 14. FLOATING LABELS & TELEPORT PRESETS
    // =========================================================================
    const labelData = [
      { text: 'Main Avenue (Block A · CS)', pos: new THREE.Vector3(-5, 13.5, -30), color: '#f59e0b' },
      { text: 'Central Stairs', pos: new THREE.Vector3(-5, 5.2, -37), color: '#38bdf8' },
      { text: 'Canteen', pos: new THREE.Vector3(-37, 6.2, -35), color: '#a3e635' },
      { text: 'College Ground', pos: new THREE.Vector3(-48, 3.2, -10), color: '#4ade80' },
      { text: 'D Block', pos: new THREE.Vector3(-48, 8.8, 18), color: '#facc15' },
      { text: 'Chemistry Lab', pos: new THREE.Vector3(-25, 4.8, 8), color: '#2dd4bf' },
      { text: 'Pond', pos: new THREE.Vector3(-48, 2.2, 44), color: '#38bdf8' },
      { text: 'Football Ground', pos: new THREE.Vector3(16, 3.0, -2), color: '#4ade80' },
      { text: 'Volleyball Court', pos: new THREE.Vector3(14, 3.2, 21), color: '#fb7185' },
      { text: 'Bamboo Grove', pos: new THREE.Vector3(21, 11.0, -32), color: '#a3e635' },
      { text: 'C Block', pos: new THREE.Vector3(44, 8.8, -22), color: '#facc15' },
      { text: 'B Block', pos: new THREE.Vector3(57, 8.8, -22), color: '#facc15' },
      { text: 'Green Swamp', pos: new THREE.Vector3(32, 2.5, 42), color: '#34d399' },
      { text: 'Cloud Forest Biome', pos: new THREE.Vector3(6.6, 3.4, 42.4), color: '#6ee7b7' },
      { text: 'Campus Puppy', pos: new THREE.Vector3(23.2, 2.9, -23.35), color: '#fde68a' }
    ];

    const labelsLayer = document.getElementById('labels-layer');
    let showLabels = true;
    const labelEls = labelData.map(item => {
      const el = document.createElement('div');
      el.className = 'campus-label';
      el.style.background = 'rgba(10, 15, 28, 0.78)';
      el.style.border = `1px solid ${item.color}`;
      el.style.fontFamily = `'ISOCPEUR'`;
      el.textContent = item.text;
      labelsLayer.appendChild(el);
      return { el, pos: item.pos };
    });

    export function updateLabels() {
      labelsLayer.style.display = showLabels ? 'block' : 'none';
      if (!showLabels) return;
      const w = container.clientWidth, h = container.clientHeight;
      labelEls.forEach(({ el, pos }) => {
        const p = pos.clone().project(camera);
        if (p.z > 1) { el.style.opacity = '0'; return; }
        el.style.opacity = '1';
        el.style.left = `${(p.x * 0.5 + 0.5) * w}px`;
        el.style.top = `${(-p.y * 0.5 + 0.5) * h}px`;
      });
    }

    const locations = {
      overview: { orbit: [-46, 44, 66], target: [0, 2, 2], fps: [-5, 1.65, 22], yaw: 0 },
      blockA:   { orbit: [-5, 10, 4],   target: [-5, 5, -30], fps: [-5, 2.1, -18], yaw: 0 },
      stairs:   { orbit: [-5, 8, -26],  target: [-5, 4, -38], fps: [-5, 2.1, -34], yaw: 0 },
      canteen:  { orbit: [-24, 10, -22], target: [-37, 2.5, -35], fps: [-28, 1.65, -28], yaw: 0.7 },
      dblock:   { orbit: [-22, 16, 26], target: [-44, 4, 18], fps: [-33, 1.65, 18], yaw: 1.57 },
      bcblock:  { orbit: [32, 16, -2],  target: [50, 4, -22], fps: [32, 1.65, -22], yaw: -1.57 },
      sports:   { orbit: [-10, 22, 28], target: [14, 1, 8], fps: [-2, 1.65, 10], yaw: -1.1 },
      wetland:  { orbit: [-10, 22, 68], target: [10, 1, 42], fps: [-22, 1.65, 42], yaw: 1.5 }
    };
    document.querySelectorAll('.loc-btn').forEach(btn => {
      btn.addEventListener('click', () => {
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
      btn.addEventListener('click', () => {
        document.querySelectorAll('.light-btn').forEach(b => b.classList.remove('btn-active'));
        btn.classList.add('btn-active');
        applyLighting(btn.dataset.light);
      });
    });

    let autoRotate = false;
    const btnAuto = document.getElementById('btn-autorotate');
    btnAuto.addEventListener('click', () => {
      autoRotate = !autoRotate;
      orbitControls.autoRotate = autoRotate;
      orbitControls.autoRotateSpeed = 0.55;
      btnAuto.textContent = `Auto-Orbit: ${autoRotate ? 'On' : 'Off'}`;
      btnAuto.classList.toggle('btn-active', autoRotate);
    });

    const btnLabels = document.getElementById('btn-labels');
    btnLabels.addEventListener('click', () => {
      showLabels = !showLabels;
      btnLabels.textContent = `Labels: ${showLabels ? 'On' : 'Off'}`;
      btnLabels.classList.toggle('btn-active', showLabels);
    });

    const hudDock = document.getElementById('hud-dock');
    const toggleHudBtn = document.getElementById('toggle-hud-btn');
    let hudOn = true;
    toggleHudBtn.addEventListener('click', () => {
      hudOn = !hudOn;
      hudDock.style.opacity = hudOn ? '1' : '0';
      hudDock.style.pointerEvents = hudOn ? 'auto' : 'none';
      toggleHudBtn.textContent = hudOn ? 'Hide UI' : 'Show UI';
    });


