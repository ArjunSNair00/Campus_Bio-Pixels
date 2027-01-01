// First-person player controller, collisions, pointer lock and fullscreen.
// Extracted from the original single-file campus application.

import { camera, orbitControls, renderer, scene } from './renderer.js';
import { shared } from './state.js';
import { weaponRig } from './weapons.js';
import { solidBoxes, walkableZones } from './world.js';
import { SPAWN, getTerrainHeight, inBuilding, inChemLab } from '../world/layout.js';
import { recycleHmrModule, registerHmrModule, disposeObject3D } from './hmrState.js';

recycleHmrModule('FPS');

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
    // 13. SMOOTH SLIDING FPS PLAYER CONTROLLER
    // =========================================================================
    export let isFPS = false;
    export let pointerLocked = false;
    export let fpsMouseFree = false;
    let wasPointerLockedInFPS = false;
    let wasFullscreenInFPS = false;
    let exitingFPS = false;
    let fpsEnterGuardUntil = 0;
    let fpsRetryTimer = 0;
    let mouseLookIgnoreEvents = 0;
    let mouseLookWarmupUntil = 0;
    window.__fpsMouseFree = false;
    window.__vivariumScannerFocused = false;

    export const player = {
      pos: new THREE.Vector3(SPAWN.x, getTerrainHeight(SPAWN.x, SPAWN.z) + 1.65, SPAWN.z),
      velY: 0,
      yaw: SPAWN.yaw,
      pitch: 0,
      eyeHeight: 1.65,
      onGround: true
    };
    export const keys = {};

    // ---------------------------------------------------------------------
    // Cek-style free-flight camera (non-FPS mode): WASD horizontal along yaw,
    // Q/E down/up, Shift boost (90 vs 30 m/s), drag to look. Entering FPS
    // drops the player at this camera position, facing the camera's yaw.
    // ---------------------------------------------------------------------
    export const fly = { active: false, yaw: 0, pitch: 0, drag: false, lastX: 0, lastY: 0 };
    const _flyDir = new THREE.Vector3();
    function _flyAnglesFromCamera() {
      camera.getWorldDirection(_flyDir);
      fly.yaw = Math.atan2(_flyDir.z, _flyDir.x);
      fly.pitch = Math.max(-1.2, Math.min(1.0, Math.asin(Math.max(-1, Math.min(1, _flyDir.y)))));
    }
    function _applyFlyCamera() {
      const cp = Math.cos(fly.pitch);
      camera.lookAt(
        camera.position.x + Math.cos(fly.yaw) * cp,
        camera.position.y + Math.sin(fly.pitch),
        camera.position.z + Math.sin(fly.yaw) * cp
      );
    }
    export function setFlyActive(enable, preserveAngles = false) {
      if (enable) {
        if (!preserveAngles) _flyAnglesFromCamera();
        fly.active = true;
        fly.drag = false;
        if (!isFPS) orbitControls.enabled = false;
        _applyFlyCamera();
      } else {
        fly.active = false;
        fly.drag = false;
        // Keep the current view when returning to orbit controls.
        if (camera.position.lengthSq() > 0) {
          camera.getWorldDirection(_flyDir);
          orbitControls.target.set(
            camera.position.x + _flyDir.x * 24,
            camera.position.y + _flyDir.y * 24,
            camera.position.z + _flyDir.z * 24
          );
        }
        if (!isFPS) orbitControls.enabled = true;
      }
    }
    if (typeof window !== 'undefined') window.__campusFly = fly;
    export function stopFly() {
      if (fly.active) setFlyActive(false);
    }
    function _flyKeysDown() {
      return keys['KeyW'] || keys['KeyA'] || keys['KeyS'] || keys['KeyD'] || keys['KeyQ'] || keys['KeyE'];
    }
    function _flyInputAllowed(e) {
      const t = e && e.target;
      const tag = t && t.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return false;
      if (document.body.classList.contains('puppy-lab-open')) return false;
      if (window.__vivariumScannerFocused) return false;
      const fm = document.getElementById('ow-fullmap');
      if (fm && !fm.hidden) return false;
      return true;
    }
    // Returns true while the fly camera owns the view (so orbit.update is skipped).
    export function updateFly(dt) {
      if (isFPS || shared.driving) return false;
      if (shared.camAnim) {
        fly.active = false;
        fly.drag = false;
        orbitControls.enabled = true;
        return false;
      }
      if (!fly.active) {
        if (!(_flyKeysDown() && _flyInputAllowed({ target: document.activeElement }))) return false;
        setFlyActive(true);
      }
      if (!isFinite(dt) || dt <= 0) return true;
      dt = Math.min(dt, 0.1);
      const s = dt * ((keys['ShiftLeft'] || keys['ShiftRight']) ? 90 : 30);
      const fwd = (keys['KeyW'] ? 1 : 0) - (keys['KeyS'] ? 1 : 0);
      const strafe = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
      const lift = (keys['KeyE'] ? 1 : 0) - (keys['KeyQ'] ? 1 : 0);
      if (fwd || strafe || lift) {
        const c = Math.cos(fly.yaw), sn = Math.sin(fly.yaw);
        camera.position.x = Math.max(-750, Math.min(750, camera.position.x + (c * fwd - sn * strafe) * s));
        camera.position.z = Math.max(-750, Math.min(750, camera.position.z + (sn * fwd + c * strafe) * s));
        camera.position.y += lift * s;
      }
      camera.position.x = Math.max(-750, Math.min(750, camera.position.x));
      camera.position.z = Math.max(-750, Math.min(750, camera.position.z));
      camera.position.y = Math.max(camera.position.y, getTerrainHeight(camera.position.x, camera.position.z) + 2.5, 1.5);
      _applyFlyCamera();
      return true;
    }
    export function attachFlyControls(dom) {
      if (!dom) return;
      _hmrOn(dom, 'pointerdown', e => {
        if (isFPS || !fly.active || e.button !== 0) return;
        fly.drag = true;
        fly.lastX = e.clientX;
        fly.lastY = e.clientY;
        try { dom.setPointerCapture(e.pointerId); } catch (err) {}
      });
      _hmrOn(dom, 'pointermove', e => {
        if (isFPS || !fly.active || !fly.drag) return;
        const dx = e.clientX - fly.lastX, dy = e.clientY - fly.lastY;
        fly.lastX = e.clientX; fly.lastY = e.clientY;
        fly.yaw -= dx * 0.004;
        fly.pitch = Math.max(-1.2, Math.min(1.0, fly.pitch + dy * 0.003));
        _applyFlyCamera();
      });
      const endDrag = e => {
        if (!fly.drag) return;
        fly.drag = false;
        try { if (e && e.pointerId !== undefined) dom.releasePointerCapture(e.pointerId); } catch (err) {}
      };
      _hmrOn(dom, 'pointerup', endDrag);
      _hmrOn(dom, 'pointercancel', endDrag);
    }
    _hmrOn(window, 'keydown', e => {
      if (e.code === 'Escape' && !isFPS && fly.active) {
        e.preventDefault();
        setFlyActive(false);
        return;
      }
      if (!isFPS && !fly.active && !shared.driving && /^(KeyW|KeyA|KeyS|KeyD|KeyQ|KeyE)$/.test(e.code)) {
        if (!_flyInputAllowed(e)) return;
        setFlyActive(true);
      }
    });

    attachFlyControls(renderer.domElement);

    const btnModeToggle = document.getElementById('btn-mode-toggle');
    const crosshair = document.getElementById('crosshair');
    const modeHint = document.getElementById('mode-hint');
    const fpsStats = document.getElementById('fps-stats');
    const floorNameEl = document.getElementById('floor-name');
    const fpsLogMouseEl = document.getElementById('fps-log-mouse');

    function resetMouseLookGuard() {
      mouseLookIgnoreEvents = 2;
      mouseLookWarmupUntil = performance.now() + 90;
    }

    function syncFPSLogMouse() {
      if (!fpsLogMouseEl) return;
      if (fpsMouseFree) {
        fpsLogMouseEl.classList.add('is-unlocked');
        fpsLogMouseEl.innerHTML = '<span>Mouse free · Click scene to re-capture</span><kbd>F</kbd>';
      } else if (!pointerLocked) {
        fpsLogMouseEl.classList.add('is-unlocked');
        fpsLogMouseEl.innerHTML = '<span>Auto-capture armed · Click scene or press F</span><kbd>F</kbd>';
      } else {
        fpsLogMouseEl.classList.remove('is-unlocked');
        fpsLogMouseEl.innerHTML = '<span>Mouse captured · Unlock for UI</span><kbd>F</kbd>';
      }
    }

    let fpsRetryCount = 0;
    const FPS_MAX_RETRIES = 8;
    function scheduleFPSLockRetry(delay = 90) {
      if (fpsRetryTimer) return;
      if (fpsRetryCount >= FPS_MAX_RETRIES) {
        // Stop retrying to prevent storm; user can press F to re-enable.
        fpsRetryTimer = 0;
        fpsRetryCount = 0;
        syncFPSLogMouse();
        return;
      }
      fpsRetryCount++;
      fpsRetryTimer = setTimeout(() => {
        fpsRetryTimer = 0;
        if (!isFPS || fpsMouseFree || pointerLocked) { fpsRetryCount = 0; return; }
        if (document.body.classList.contains('puppy-lab-open')) { fpsRetryCount = 0; return; }
        requestFPSPointerLock();
      }, delay);
    }

    function requestFPSPointerLock() {
      const el = renderer.domElement;
      if (!el || typeof el.requestPointerLock !== 'function') return;
      if (document.pointerLockElement === el) return;
      resetMouseLookGuard();
      try {
        // Plain, synchronous request inside the user gesture is the most reliable
        // across browsers (options such as unadjustedMovement can reject and lose
        // the transient activation before a fallback can run).
        const res = el.requestPointerLock();
        if (res && typeof res.catch === 'function') res.catch(() => { syncFPSLogMouse(); });
      } catch (err) {}
    }

    // Find the nearest open ground outside building footprints so entering FPS
    // while flying over a roof never drops the player inside solid geometry.
    function findDropSpot(x, z) {
      const blocked = (px, pz) => !!inBuilding(px, pz, 0.75) || inChemLab(px, pz, 0.75);
      if (!blocked(x, z)) return [x, z];
      for (let r = 1; r <= 48; r += 0.75) {
        const steps = Math.max(12, Math.ceil(r * 2.2));
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
          if (!blocked(px, pz)) return [px, pz];
        }
      }
      return [x, z];
    }

    export function setFPSMode(enable) {
      if (!enable && exitingFPS) return;
      if (!enable) exitingFPS = true;
      try {
        isFPS = enable;
        orbitControls.enabled = !enable;
        document.body.classList.toggle('fps-mode', enable);
        btnModeToggle.textContent = enable ? 'Exit FPS' : 'Enter FPS';
        crosshair.style.display = enable && pointerLocked ? 'block' : 'none';
        fpsStats.classList.toggle('hidden', !enable);
        weaponRig.visible = enable;
        modeHint.textContent = enable
          ? 'FPS: WASD move · Shift sprint · Space jump · Click fire · Wheel / 1–4 weapons · B bike · F free mouse · Esc exit'
          : 'Drag to orbit · Scroll to zoom · Right-drag to pan · Wheel cycles weapons in FPS';
        if (enable) {
          fpsMouseFree = false;
          window.__fpsMouseFree = false;
          wasPointerLockedInFPS = false;
          wasFullscreenInFPS = !!document.fullscreenElement;
          fpsEnterGuardUntil = performance.now() + 1200;
          resetMouseLookGuard();
          // Drop the player where the camera is (flew, orbited or teleported),
          // face the camera's horizontal yaw and land on the local ground/support.
          camera.getWorldDirection(_flyDir);
          const dropYaw = Math.atan2(-_flyDir.x, -_flyDir.z);
          const [dropX, dropZ] = findDropSpot(camera.position.x, camera.position.z);
          const rawGround = getTerrainHeight(dropX, dropZ);
          const support = getSupportHeight(dropX, dropZ, Math.max(rawGround, 1.2) + 0.5);
          const baseY = Math.max(support.y, 1.2);
          fly.active = false;
          fly.drag = false;
          player.pos.set(dropX, baseY + player.eyeHeight, dropZ);
          player.velY = 0;
          player.onGround = true;
          player.yaw = dropYaw;
          player.pitch = 0;
          camera.position.copy(player.pos);
          updateFPSCameraOrientation();
          syncFPSLogMouse();
        } else {
          if (bike.mounted) {
            bike.mounted = false;
            bike.speed = 0;
            if (bike.mesh) bike.mesh.visible = false;
            bikeStopEngine();
            document.body.classList.remove('bike-mounted');
            syncBikeButton();
          }
          fpsMouseFree = false;
          window.__fpsMouseFree = false;
          wasPointerLockedInFPS = false;
          wasFullscreenInFPS = false;
          fpsEnterGuardUntil = 0;
          if (fpsRetryTimer) { clearTimeout(fpsRetryTimer); fpsRetryTimer = 0; }
          for (const k in keys) keys[k] = false;
          if (window.__vivariumScanner && typeof window.__vivariumScanner.release === 'function') {
            window.__vivariumScanner.release();
          }
          if (document.pointerLockElement) {
            try { document.exitPointerLock(); } catch (err) {}
          }
          syncFPSLogMouse();
          // Leaving FPS returns to cek-style flight just above the player,
          // keeping the facing direction (cek: p.y += 10; back to flying).
          camera.position.set(player.pos.x, Math.max(player.pos.y + 10, getTerrainHeight(player.pos.x, player.pos.z) + 2.5), player.pos.z);
          const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
          fly.yaw = Math.atan2(fz, fx);
          fly.pitch = Math.max(-1.2, Math.min(1.0, player.pitch));
          fly.active = true;
          fly.drag = false;
          orbitControls.enabled = false;
          _applyFlyCamera();
        }
      } finally {
        exitingFPS = false;
      }
    }

    _hmrOn(btnModeToggle, 'click', () => {
      if (!isFPS) {
        // Entering FPS captures the pointer inside the click gesture. Never
        // auto-request fullscreen; fullscreen is manual (F11 / browser UI).
        requestFPSPointerLock();
        setFPSMode(true);
      } else {
        setFPSMode(false);
      }
    });

    _hmrOn(document, 'pointerlockchange', () => {
      const wasLocked = pointerLocked;
      pointerLocked = document.pointerLockElement === renderer.domElement;
      if (pointerLocked) {
        resetMouseLookGuard();
        if (isFPS) {
          wasPointerLockedInFPS = true;
          fpsMouseFree = false;
          window.__fpsMouseFree = false;
          fpsEnterGuardUntil = 0;
          fpsRetryCount = 0; // reset retry count on successful lock
        }
      }
      if (isFPS) {
        crosshair.style.display = pointerLocked ? 'block' : 'none';
        syncFPSLogMouse();
        // If pointer lock was dropped without pressing F, treat it as Esc -> exit FPS mode completely.
        if (wasLocked && !pointerLocked && wasPointerLockedInFPS && !fpsMouseFree && !exitingFPS) {
          if (performance.now() < fpsEnterGuardUntil) {
            // The browser may drop the lock while switching into fullscreen; retry
            // before treating it as an Esc exit.
            wasPointerLockedInFPS = false;
            scheduleFPSLockRetry(60);
          } else {
            setFPSMode(false);
          }
        }
      }
    });
    _hmrOn(document, 'pointerlockerror', () => {
      if (!isFPS || pointerLocked || fpsMouseFree) return;
      syncFPSLogMouse();
      scheduleFPSLockRetry(200);
    });
    _hmrOn(document, 'pointerdown', e => {
      if (!isFPS || fpsMouseFree || pointerLocked || e.button !== 0) return;
      const t = e.target;
      if (t && t.closest && t.closest('button, a, input, select, textarea, label, #spec-panel, #puppy-lab, #hud-dock, #top-left-overlay, #hud-top-right, #spec-scroll, .pl-scroll')) return;
      // Auto-F behaviour: any click on the scene recaptures the mouse.
      requestFPSPointerLock();
      syncFPSLogMouse();
    }, true);

    _hmrOn(document, 'fullscreenchange', () => {
      const inFS = !!document.fullscreenElement;
      resetMouseLookGuard();
      // Fullscreen is manual (F11): toggling it must never enter/exit FPS mode.
      // Entering fullscreen can drop pointer lock, so just retry the lock.
      if (inFS && isFPS) {
        wasFullscreenInFPS = true;
        if (!pointerLocked && !fpsMouseFree && fpsRetryCount < FPS_MAX_RETRIES) {
          scheduleFPSLockRetry(150);
        }
      }
    });

    _hmrOn(window, 'resize', () => {
      if (isFPS && pointerLocked) resetMouseLookGuard();
    });

    _hmrOn(window, 'keydown', e => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (typeof puppyLabIsOpen === 'function' && puppyLabIsOpen()) return;
      if (!isFPS) return;
      if (e.code === 'KeyF' && !e.repeat) {
        e.preventDefault();
        if (pointerLocked) {
          fpsMouseFree = true;
          window.__fpsMouseFree = true;
          try { document.exitPointerLock(); } catch (err) {}
          syncFPSLogMouse();
        } else {
          fpsMouseFree = false;
          window.__fpsMouseFree = false;
          requestFPSPointerLock();
          syncFPSLogMouse();
        }
      } else if (e.code === 'Escape') {
        e.preventDefault();
        setFPSMode(false);
      }
    });

    _hmrOn(document, 'mousemove', e => {
      if (!isFPS || !pointerLocked || fpsMouseFree) return;
      if (shared.driving) return;
      if (window.__vivariumScannerFocused) return;
      if (mouseLookIgnoreEvents > 0) {
        mouseLookIgnoreEvents--;
        return;
      }
      if (performance.now() < mouseLookWarmupUntil) return;
      const dx = e.movementX;
      const dy = e.movementY;
      if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
      // Reject synthetic Chromium/Windows pointer-lock warp spikes.
      if (Math.abs(dx) > 220 || Math.abs(dy) > 220) return;
      const cdx = Math.max(-120, Math.min(120, dx));
      const cdy = Math.max(-120, Math.min(120, dy));
      player.yaw -= cdx * 0.0022;
      if (player.yaw > Math.PI) player.yaw -= Math.PI * 2;
      else if (player.yaw < -Math.PI) player.yaw += Math.PI * 2;
      player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch - cdy * 0.0022));
      updateFPSCameraOrientation();
    });

    export function updateFPSCameraOrientation() {
      camera.quaternion.setFromEuler(new THREE.Euler(player.pitch, player.yaw, 0, 'YXZ'));
    }

    _hmrOn(window, 'keydown', e => { keys[e.code] = true; });
    _hmrOn(window, 'keyup', e => { keys[e.code] = false; });

    export function getSupportHeight(x, z, footY) {
      let bestY = getTerrainHeight(x, z);
      let label = 'Campus Grounds';
      for (const zZone of walkableZones) {
        if (x >= zZone.minX && x <= zZone.maxX && z >= zZone.minZ && z <= zZone.maxZ) {
          const zy = zZone.getY(x, z);
          if (zy <= footY + 0.85 && zy >= bestY) {
            bestY = zy;
            label = zZone.name;
          }
        }
      }
      return { y: bestY, label };
    }

    // Smooth circle-vs-AABB push-out collision (no snagging!)
    function resolveHorizontalCollisions(pos, footY) {
      const r = 0.42;
      for (const b of solidBoxes) {
        if (footY + 1.5 <= b.minY || footY + 0.35 >= b.maxY) continue;
        const closestX = Math.max(b.minX, Math.min(pos.x, b.maxX));
        const closestZ = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
        const dx = pos.x - closestX;
        const dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < r * r) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const push = r - dist;
            pos.x += (dx / dist) * push;
            pos.z += (dz / dist) * push;
          } else {
            pos.z = b.maxZ + r;
          }
        }
      }
      // Allow player to roam beyond campus walls; only solidBoxes collision applies.
    }

    // Release the mouse for in-game UI (map overlay) without leaving FPS mode.
    export function releasePointerForUI() {
      if (!isFPS) return;
      fpsMouseFree = true;
      window.__fpsMouseFree = true;
      try { if (document.pointerLockElement) document.exitPointerLock(); } catch (err) {}
      syncFPSLogMouse();
    }
    export function capturePointerForUI() {
      if (!isFPS) return;
      fpsMouseFree = false;
      window.__fpsMouseFree = false;
      requestFPSPointerLock();
      syncFPSLogMouse();
    }

    export function updateFPS(dt) {
      // Vehicle chase-camera driving takes over movement/camera.
      if (shared.driving) return;
      // Clamp dt to prevent physics explosions after tab switches / sleep
      if (!isFinite(dt) || dt <= 0) dt = 0.016;
      else if (dt > 0.1) dt = 0.1;

      try {
        const speed = (keys['ShiftLeft'] || keys['ShiftRight']) ? 13.0 : 6.5;
        const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
        const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
        const move = new THREE.Vector3();

        if (keys['KeyW'] || keys['ArrowUp']) move.add(forward);
        if (keys['KeyS'] || keys['ArrowDown']) move.sub(forward);
        if (keys['KeyD'] || keys['ArrowRight']) move.add(right);
        if (keys['KeyA'] || keys['ArrowLeft']) move.sub(right);
        const bikeActive = bike && bike.mounted && bike.speed !== 0;
        if (!bikeActive && move.lengthSq() > 0) {
          move.normalize().multiplyScalar(speed * dt);
          player.pos.x += move.x;
          player.pos.z += move.z;
        }

        const footY = player.pos.y - player.eyeHeight;
        resolveHorizontalCollisions(player.pos, footY);

        const sup = getSupportHeight(player.pos.x, player.pos.z, footY);
        floorNameEl.textContent = sup.label;

        if (keys['Space'] && player.onGround) {
          player.velY = 6.5;
          player.onGround = false;
        }
        player.velY -= 18.0 * dt;
        player.pos.y += player.velY * dt;

        const targetCamY = sup.y + player.eyeHeight;
        if (player.pos.y <= targetCamY) {
          player.pos.y = targetCamY;
          player.velY = 0;
          player.onGround = true;
        } else {
          player.onGround = false;
        }
        if (!bike.mounted) {
          camera.position.copy(player.pos);
        }

        updateBike(dt);
      } catch (err) {
        // Never let an exception in updateFPS kill the requestAnimationFrame loop
        console.error('[CampusFPS] updateFPS error:', err);
      }
    }


    // =========================================================================
    // 14. CAMPUS BIKE - ridable bike with procedural engine audio
    // ============================================================
    export const bike = {
      mesh: null,
      mounted: false,
      speed: 0,
      maxSpeed: 16,
      accel: 6,
      friction: 2,
      turnSpeed: 2.5,
      yaw: 0,
      pos: new THREE.Vector3(player.pos.x, 0, player.pos.z),
      engineOsc: null,
      engineGain: null,
      engineNoise: null,
      engineNoiseGain: null,
      engineStarted: false,
      audioCtx: null
    };

    function buildBikeMesh() {
      const g = new THREE.Group();
      g.name = 'CampusBike';

      // ---- Wheels ----
      const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.1, 16);
      wheelGeo.rotateZ(Math.PI / 2);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9, metalness: 0.1 });

      const wheelFL = new THREE.Mesh(wheelGeo, wheelMat);
      wheelFL.position.set(0.42, 0.32, -0.55);
      const wheelFR = new THREE.Mesh(wheelGeo, wheelMat);
      wheelFR.position.set(-0.42, 0.32, -0.55);
      const wheelBL = new THREE.Mesh(wheelGeo, wheelMat);
      wheelBL.position.set(0.42, 0.32, 0.75);
      const wheelBR = new THREE.Mesh(wheelGeo, wheelMat);
      wheelBR.position.set(-0.42, 0.32, 0.75);
      [wheelFL, wheelFR, wheelBL, wheelBR].forEach(w => { w.castShadow = true; g.add(w); });

      // ---- Frame ----
      const frameGeo = new THREE.BoxGeometry(0.14, 0.08, 1.1);
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.7, metalness: 0.2 });
      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.set(0, 0.4, 0.1);
      frame.castShadow = true;
      g.add(frame);

      // ---- Seat ----
      const seatGeo = new THREE.BoxGeometry(0.3, 0.04, 0.22);
      const seatMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9 });
      const seat = new THREE.Mesh(seatGeo, seatMat);
      seat.position.set(0, 0.5, -0.05);
      seat.castShadow = true;
      g.add(seat);

      // ---- Handlebars ----
      const barGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8);
      const barMat = new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.5 });
      const bars = new THREE.Mesh(barGeo, barMat);
      bars.position.set(0, 0.62, -0.62);
      bars.rotation.z = Math.PI / 2;
      bars.castShadow = true;
      g.add(bars);

      const barPostGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.22, 8);
      const barPost = new THREE.Mesh(barPostGeo, barMat);
      barPost.position.set(0, 0.51, -0.62);
      barPost.castShadow = true;
      g.add(barPost);

      // ---- Fenders ----
      const fenderGeo = new THREE.BoxGeometry(0.5, 0.05, 0.35);
      const fenderMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.7 });
      const fenderF = new THREE.Mesh(fenderGeo, fenderMat);
      fenderF.position.set(0, 0.52, -0.62);
      fenderF.castShadow = true;
      g.add(fenderF);
      const fenderB = new THREE.Mesh(fenderGeo, fenderMat);
      fenderB.position.set(0, 0.52, 0.82);
      fenderB.castShadow = true;
      g.add(fenderB);

      g.visible = false;
      scene.add(bike.mesh = g);
      return g;
    }

    // ---- Procedural engine audio (Web Audio oscillators, no samples) ----
    function bikeEnsureAudio() {
      if (bike.audioCtx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      bike.audioCtx = new AC();
    }

    function bikeStartEngine() {
      if (!bike.audioCtx) bikeEnsureAudio();
      if (!bike.audioCtx) return;
      if (bike.audioCtx.state === 'suspended') {
        bike.audioCtx.resume().catch(() => {});
      }

      const osc = bike.audioCtx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(55, bike.audioCtx.currentTime);

      const gain = bike.audioCtx.createGain();
      gain.gain.setValueAtTime(0.0, bike.audioCtx.currentTime);

      osc.connect(gain);
      gain.connect(bike.audioCtx.destination);
      osc.start();

      const bufferSize = bike.audioCtx.sampleRate * 2;
      const noiseBuffer = bike.audioCtx.createBuffer(1, bufferSize, bike.audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

      const noiseSrc = bike.audioCtx.createBufferSource();
      noiseSrc.buffer = noiseBuffer;
      noiseSrc.loop = true;
      const noiseGain = bike.audioCtx.createGain();
      noiseGain.gain.setValueAtTime(0.0, bike.audioCtx.currentTime);
      noiseSrc.connect(noiseGain);
      noiseGain.connect(bike.audioCtx.destination);
      noiseSrc.start();

      bike.engineOsc = osc;
      bike.engineGain = gain;
      bike.engineNoise = noiseSrc;
      bike.engineNoiseGain = noiseGain;
      bike.engineStarted = true;
    }

    function bikeStopEngine() {
      if (!bike.engineStarted) return;
      try {
        if (bike.engineOsc) { bike.engineOsc.stop(); bike.engineOsc.disconnect(); }
        if (bike.engineNoise) { bike.engineNoise.stop(); bike.engineNoise.disconnect(); }
      } catch (e) {}
      bike.engineOsc = null;
      bike.engineGain = null;
      bike.engineNoise = null;
      bike.engineNoiseGain = null;
      bike.engineStarted = false;
    }

    function bikeUpdateEngine(speedFactor) {
      if (!bike.engineStarted) return;
      const now = bike.audioCtx.currentTime;
      const targetFreq = 55 + speedFactor * 170;
      bike.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.1);
      const targetVol = 0.06 + speedFactor * 0.14;
      bike.engineGain.gain.setTargetAtTime(targetVol, now, 0.1);
      bike.engineNoiseGain.gain.setTargetAtTime(targetVol * 0.5, now, 0.1);
    }

    function ensureBikeMesh() {
      if (!bike.mesh) buildBikeMesh();
      return bike.mesh;
    }

    function syncBikeButton() {
      const btn = document.getElementById('btn-spawn-bike');
      if (!btn) return;
      btn.textContent = bike.mounted ? 'Dismount Bike' : 'Spawn Bike';
      btn.classList.toggle('btn-active', bike.mounted);
      btn.setAttribute('aria-pressed', bike.mounted ? 'true' : 'false');
    }

    function showBikeToast(msg, tone = 'ok') {
      const el = document.getElementById('scan-toast');
      if (!el) return;
      el.textContent = msg;
      el.style.borderColor = tone === 'warn' ? 'rgba(252,211,77,.55)' : 'rgba(110,231,183,.55)';
      el.style.color = tone === 'warn' ? '#fde68a' : '#a7f3d0';
      el.classList.remove('hidden');
      el.classList.remove('toast-in');
      void el.offsetWidth;
      el.classList.add('toast-in');
      clearTimeout(showBikeToast._timer);
      showBikeToast._timer = setTimeout(() => el.classList.add('hidden'), 2600);
    }

    export function spawnBike() {
      if (!isFPS) setFPSMode(true);
      const mesh = ensureBikeMesh();
      const footY = player.pos.y - player.eyeHeight;
      const sup = getSupportHeight(player.pos.x, player.pos.z, footY);
      bike.mounted = true;
      bike.pos.set(player.pos.x, sup.y, player.pos.z);
      bike.yaw = player.yaw;
      bike.speed = 0;
      mesh.visible = true;
      mesh.position.copy(bike.pos);
      mesh.rotation.y = bike.yaw;
      player.pos.set(bike.pos.x, bike.pos.y + player.eyeHeight, bike.pos.z);
      bikeStartEngine();
      document.body.classList.add('bike-mounted');
      syncBikeButton();
      showBikeToast('BIKE SPAWNED · WASD ride · Shift sprint · B dismount', 'ok');
    }

    export function dismountBike() {
      if (!bike.mounted) return;
      bike.mounted = false;
      bike.speed = 0;
      if (bike.mesh) bike.mesh.visible = false;
      bikeStopEngine();
      document.body.classList.remove('bike-mounted');
      player.pos.set(bike.pos.x, bike.pos.y + player.eyeHeight, bike.pos.z);
      player.yaw = bike.yaw;
      player.velY = 0;
      updateFPSCameraOrientation();
      syncBikeButton();
      showBikeToast('BIKE DISMOUNTED', 'ok');
    }

    export function toggleBike() {
      if (shared.driving) return;
      if (bike.mounted) dismountBike();
      else spawnBike();
    }

    // ---- Mount/dismount key 'B' ----
    _hmrOn(window, 'keydown', e => {
      if (e.code !== 'KeyB' || e.repeat) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.body.classList.contains('puppy-lab-open')) return;
      toggleBike();
    });

    const btnSpawnBike = document.getElementById('btn-spawn-bike');
    if (btnSpawnBike) {
      _hmrOn(btnSpawnBike, 'click', toggleBike);
      syncBikeButton();
    }

    // ---- Bike movement update ----
    export function updateBike(dt) {
      ensureBikeMesh();

      if (bike.mounted) {
        const moving = keys['KeyW'] || keys['KeyS'] || keys['KeyA'] || keys['KeyD'];
        const sprint = keys['ShiftLeft'] || keys['ShiftRight'];
        const accel = sprint ? bike.accel * 1.6 : bike.accel;
        const maxS = sprint ? bike.maxSpeed * 1.4 : bike.maxSpeed;

        if (moving) {
          if (keys['KeyW']) bike.speed = Math.min(bike.speed + accel * dt, maxS);
          if (keys['KeyS']) bike.speed = Math.max(bike.speed - accel * dt, -maxS * 0.4);
          if (keys['KeyA']) bike.yaw += bike.turnSpeed * dt * Math.max(0.2, Math.abs(bike.speed) / maxS);
          if (keys['KeyD']) bike.yaw -= bike.turnSpeed * dt * Math.max(0.2, Math.abs(bike.speed) / maxS);
        } else {
          if (bike.speed > 0) bike.speed = Math.max(0, bike.speed - bike.friction * dt);
          if (bike.speed < 0) bike.speed = Math.min(0, bike.speed + bike.friction * dt);
        }

        const forward = new THREE.Vector3(-Math.sin(bike.yaw), 0, -Math.cos(bike.yaw));
        bike.pos.x += forward.x * bike.speed * dt;
        bike.pos.z += forward.z * bike.speed * dt;

        // Bike collision with solid objects (walls, buildings)
        const br = 0.5;
        for (const b of solidBoxes) {
          if (0.35 <= b.minY || 0.7 >= b.maxY) continue;
          const closestX = Math.max(b.minX, Math.min(bike.pos.x, b.maxX));
          const closestZ = Math.max(b.minZ, Math.min(bike.pos.z, b.maxZ));
          const dx = bike.pos.x - closestX;
          const dz = bike.pos.z - closestZ;
          const distSq = dx * dx + dz * dz;
          if (distSq < br * br) {
            const dist = Math.sqrt(distSq);
            if (dist > 0.0001) {
              const push = br - dist;
              bike.pos.x += (dx / dist) * push;
              bike.pos.z += (dz / dist) * push;
            } else {
              bike.pos.z = b.maxZ + br;
            }
          }
        }

        // Follow the ground/support height (plazas, portico, ramps, grounds).
        const bikeSupport = getSupportHeight(bike.pos.x, bike.pos.z, bike.pos.y);
        bike.pos.y = bikeSupport.y;

        bike.mesh.position.copy(bike.pos);
        bike.mesh.rotation.y = bike.yaw;

        const wheelSpin = bike.speed * dt * 14;
        bike.mesh.traverse((o) => {
          if (o.geometry && o.geometry.type === 'CylinderGeometry' && o.material.color.getHex() === 0x111111) {
            o.rotation.x += wheelSpin;
          }
        });

        bikeUpdateEngine(Math.abs(bike.speed) / bike.maxSpeed);

        // Chase camera: sit behind the bike and look ahead along its heading.
        const camOffset = new THREE.Vector3(Math.sin(bike.yaw) * 3.2, 1.7, Math.cos(bike.yaw) * 3.2);
        camera.position.copy(bike.pos).add(camOffset);
        camera.lookAt(
          bike.pos.x - Math.sin(bike.yaw) * 4,
          bike.pos.y + 0.6,
          bike.pos.z - Math.cos(bike.yaw) * 4
        );

        player.pos.set(bike.pos.x, bike.pos.y + player.eyeHeight, bike.pos.z);
        player.yaw = bike.yaw;
      } else {
        if (bike.engineStarted) bikeStopEngine();
        if (bike.mesh) bike.mesh.visible = false;
      }
    }

    // =========================================================================
    // HMR lifecycle: tear down this module instance before re-evaluation.
    // =========================================================================
    function _disposeFPS() {
      // Stash whether FPS (and the bike) were up so the re-imported instance
      // can resume them instead of leaving the page stranded in a mixed state
      // where the DOM reads FPS but no module thinks it is — that state
      // swallowed the E key and hid the vehicle-entry prompt entirely.
      try { window.__campusFPSWasActive = !!isFPS; } catch (err) {}
      try { window.__campusFPSBikeMounted = !!(bike && bike.mounted); } catch (err) {}
      _hmrOffAll();
      try { if (fpsRetryTimer) { clearTimeout(fpsRetryTimer); fpsRetryTimer = 0; } } catch (err) {}
      try { clearTimeout(showBikeToast._timer); } catch (err) {}
      try { if (bike) bike.mounted = false; bike.speed = 0; } catch (err) {}
      try { bikeStopEngine(); } catch (err) {}
      try { if (bike.audioCtx) { if (typeof bike.audioCtx.close === 'function') bike.audioCtx.close(); bike.audioCtx = null; } } catch (err) {}
      try {
        if (bike && bike.mesh) {
          if (bike.mesh.parent) bike.mesh.parent.remove(bike.mesh);
          disposeObject3D(bike.mesh);
          bike.mesh = null;
        }
      } catch (err) {}
      // Reset the FPS DOM/HUD to its non-FPS baseline. The freshly imported
      // module owns a fresh isFPS=false, so the DOM must agree with it,
      // otherwise body.fps-mode outlives this instance and the new module
      // can never show the vehicle prompt or react to E.
      try { document.body.classList.remove('fps-mode', 'bike-mounted'); } catch (err) {}
      try { if (btnModeToggle) btnModeToggle.textContent = 'Enter FPS'; } catch (err) {}
      try { if (crosshair) crosshair.style.display = 'none'; } catch (err) {}
      try { if (fpsStats) fpsStats.classList.add('hidden'); } catch (err) {}
      try { if (weaponRig) weaponRig.visible = false; } catch (err) {}
      try { if (modeHint) modeHint.textContent = 'Drag to orbit · Scroll to zoom · Right-drag to pan · Wheel cycles weapons in FPS'; } catch (err) {}
      for (const k in keys) keys[k] = false;
      fpsMouseFree = false;
      window.__fpsMouseFree = false;
      try { if (document.pointerLockElement) document.exitPointerLock(); } catch (err) {}
      try { syncFPSLogMouse(); } catch (err) {}
      try { syncBikeButton(); } catch (err) {}
    }
    registerHmrModule('FPS', {
      get isFPS() { return isFPS; }, player, keys, fly,
      updateFPS, updateFly, updateBike, setFPSMode, toggleBike, spawnBike, dismountBike,
      getSupportHeight, dispose: _disposeFPS, sharedUniforms: null,
    });

    // HMR / live-edit resume (module-scoped; survives only this evaluation):
    // if the previous instance was in FPS mode when torn down, re-enter it now
    // that this instance is fully wired. Position
    // and facing survive because the camera is shared (renderer.js is not
    // re-imported) and entering FPS re-derives them from it. Pointer lock
    // cannot be restored without a gesture, so the user re-captures with one
    // click (the auto-capture pointerdown handler or F).
    try {
      if (window.__campusFPSWasActive) {
        const wasMounted = !!window.__campusFPSBikeMounted;
        window.__campusFPSWasActive = false;
        window.__campusFPSBikeMounted = false;
        setFPSMode(true);
        if (wasMounted) {
          try { spawnBike(); } catch (err) { console.warn('[Campus HMR] Could not resume bike:', err); }
        }
        console.info('[Campus HMR] FPS mode resumed after module reload');
      }
    } catch (err) {
      console.warn('[Campus HMR] Could not resume FPS mode; reset to non-FPS baseline:', err);
      try {
        document.body.classList.remove('fps-mode', 'bike-mounted');
        if (btnModeToggle) btnModeToggle.textContent = 'Enter FPS';
        if (crosshair) crosshair.style.display = 'none';
        if (fpsStats) fpsStats.classList.add('hidden');
        if (weaponRig) weaponRig.visible = false;
      } catch (err2) {}
    }
