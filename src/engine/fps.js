// First-person player controller, collisions, pointer lock and fullscreen.
// Extracted from the original single-file campus application.

import { camera, orbitControls, renderer } from './renderer.js';
import { weaponRig } from './weapons.js';
import { solidBoxes, walkableZones } from './world.js';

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
      pos: new THREE.Vector3(-5, 1.65, 8),
      velY: 0,
      yaw: 0, // facing North (-Z) straight toward Block A!
      pitch: 0,
      eyeHeight: 1.65,
      onGround: true
    };
    export const keys = {};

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

    function scheduleFPSLockRetry(delay = 90) {
      if (fpsRetryTimer) return;
      fpsRetryTimer = setTimeout(() => {
        fpsRetryTimer = 0;
        if (!isFPS || fpsMouseFree || pointerLocked) return;
        if (document.body.classList.contains('puppy-lab-open')) return;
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

    function requestFPSFullscreen() {
      const root = document.documentElement;
      if (!root || document.fullscreenElement) return;
      const fn = root.requestFullscreen || root.webkitRequestFullscreen;
      if (typeof fn !== 'function') return;
      try {
        const res = fn.call(root);
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch (err) {}
    }

    function exitFPSFullscreen() {
      if (!document.fullscreenElement) return;
      const fn = document.exitFullscreen || document.webkitExitFullscreen;
      if (typeof fn !== 'function') return;
      try {
        const res = fn.call(document);
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch (err) {}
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
          ? 'FPS: WASD move · Shift sprint · Space jump · Click fire · Wheel / 1–4 weapons · F free mouse · Esc exit'
          : 'Drag to orbit · Scroll to zoom · Right-drag to pan · Wheel cycles weapons in FPS';
        if (enable) {
          fpsMouseFree = false;
          window.__fpsMouseFree = false;
          wasPointerLockedInFPS = false;
          wasFullscreenInFPS = !!document.fullscreenElement;
          fpsEnterGuardUntil = performance.now() + 1200;
          resetMouseLookGuard();
          camera.position.copy(player.pos);
          updateFPSCameraOrientation();
          syncFPSLogMouse();
        } else {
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
          exitFPSFullscreen();
          syncFPSLogMouse();
        }
      } finally {
        exitingFPS = false;
      }
    }

    btnModeToggle.addEventListener('click', () => {
      if (!isFPS) {
        // Entering FPS must behave like pressing F: capture the pointer immediately
        // inside the click gesture, then enter FPS and request fullscreen.
        requestFPSPointerLock();
        setFPSMode(true);
        requestFPSFullscreen();
      } else {
        setFPSMode(false);
      }
    });

    document.addEventListener('pointerlockchange', () => {
      const wasLocked = pointerLocked;
      pointerLocked = document.pointerLockElement === renderer.domElement;
      if (pointerLocked) {
        resetMouseLookGuard();
        if (isFPS) {
          wasPointerLockedInFPS = true;
          fpsMouseFree = false;
          window.__fpsMouseFree = false;
          fpsEnterGuardUntil = 0;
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
    document.addEventListener('pointerlockerror', () => {
      if (!isFPS || pointerLocked || fpsMouseFree) return;
      syncFPSLogMouse();
      scheduleFPSLockRetry(140);
    });
    document.addEventListener('pointerdown', e => {
      if (!isFPS || fpsMouseFree || pointerLocked || e.button !== 0) return;
      const t = e.target;
      if (t && t.closest && t.closest('button, a, input, select, textarea, label, #spec-panel, #puppy-lab, #hud-dock, #top-left-overlay, #hud-top-right, #spec-scroll, .pl-scroll')) return;
      // Auto-F behaviour: any click on the scene recaptures the mouse.
      requestFPSPointerLock();
      syncFPSLogMouse();
    }, true);

    document.addEventListener('fullscreenchange', () => {
      const inFS = !!document.fullscreenElement;
      resetMouseLookGuard();
      if (inFS && isFPS) {
        wasFullscreenInFPS = true;
        if (!pointerLocked && !fpsMouseFree) scheduleFPSLockRetry(60);
      } else if (!inFS && isFPS && wasFullscreenInFPS && !exitingFPS) {
        setFPSMode(false);
      }
    });

    window.addEventListener('resize', () => {
      if (isFPS && pointerLocked) resetMouseLookGuard();
    });

    window.addEventListener('keydown', e => {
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

    document.addEventListener('mousemove', e => {
      if (!isFPS || !pointerLocked || fpsMouseFree) return;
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

    window.addEventListener('keydown', e => { keys[e.code] = true; });
    window.addEventListener('keyup', e => { keys[e.code] = false; });

    export function getSupportHeight(x, z, footY) {
      let bestY = 0;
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
      pos.x = Math.max(-81, Math.min(81, pos.x));
      pos.z = Math.max(-58, Math.min(66, pos.z));
    }

    export function updateFPS(dt) {
      const speed = (keys['ShiftLeft'] || keys['ShiftRight']) ? 13.0 : 6.5;
      const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
      const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
      const move = new THREE.Vector3();

      if (keys['KeyW'] || keys['ArrowUp']) move.add(forward);
      if (keys['KeyS'] || keys['ArrowDown']) move.sub(forward);
      if (keys['KeyD'] || keys['ArrowRight']) move.add(right);
      if (keys['KeyA'] || keys['ArrowLeft']) move.sub(right);
      if (move.lengthSq() > 0) {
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
      camera.position.copy(player.pos);
    }

