// Main animation loop, adaptive DPR performance guard and resize handling.
// Extracted from the original single-file campus application.

import { _baseDPR, camera, container, orbitControls, renderer, scene } from './renderer.js';
import { _perf, shared } from './state.js';
import { renderWeatherSky, resizeSky } from './weatherSky.js';
import { createExplosion, debrisList, explosions, hitCountEl, npcs, projectiles, smokePuffs, spawnDebris, weaponRig } from './weapons.js';
import { isFPS, keys, updateFPS } from './fps.js';
import { destructibles } from './world.js';
import { updateLabels } from './labels.js';
import { vivariumUpdate } from './vivarium.js';

    // =========================================================================
    // 15. ANIMATION LOOP (CLOUDS, NPCs, PROJECTILES, FPS & ORBIT)
    // =========================================================================
    window.addEventListener('resize', () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      resizeSky();
    });

    let lastTime = performance.now();
    const _frameRaycaster = new THREE.Raycaster();
    // Adaptive render scale: trim the drawing buffer when rolling average frame
    // time drifts past ~21.5 ms (under ~47 fps) and restore it once frames sit
    // comfortably under ~14.5 ms for several windows. Hysteresis avoids pumping.
    _perf.dpr = _baseDPR;
    let _perfAccum = 0, _perfFrames = 0, _perfCooldown = 0, _perfGood = 0;
    window.__vivariumPerf = _perf;
    function _perfApplyScale(scale) {
      _perf.scale = scale;
      _perf.dpr = _baseDPR * scale;
      renderer.setPixelRatio(_perf.dpr);
    }
    function _perfSample(rawMs) {
      if (document.hidden || rawMs <= 0 || rawMs > 250) { _perfAccum = 0; _perfFrames = 0; return; }
      _perfAccum += rawMs; _perfFrames++;
      if (_perfCooldown > 0) _perfCooldown--;
      if (_perfFrames < 45) return;
      const avg = _perfAccum / _perfFrames;
      _perf.avgMs = +avg.toFixed(2); _perf.fps = +(1000 / avg).toFixed(1); _perf.windows++;
      _perfAccum = 0; _perfFrames = 0;
      if (_perfCooldown > 0) return;
      if (avg > 21.5 && _perf.scale > 0.56) {
        _perfGood = 0;
        _perfApplyScale(Math.max(0.55, _perf.scale * 0.86));
        _perf.reductions++; _perfCooldown = 3;
      } else if (avg < 14.5 && _perf.scale < 0.999) {
        if (++_perfGood >= 4) {
          _perfApplyScale(Math.min(1, _perf.scale + 0.07));
          _perf.restores++; _perfGood = 0; _perfCooldown = 3;
        }
      } else if (avg >= 14.5) _perfGood = 0;
    }
    function animate(now) {
      requestAnimationFrame(animate);
      const _rawMs = now - lastTime;
      // Guard against a negative first delta (rAF timestamps can predate
      // performance.now() captured during module boot) and non-finite values.
      const dt = Number.isFinite(_rawMs) ? Math.max(0, Math.min(0.05, _rawMs / 1000)) : 0;
      lastTime = now;
      _perfSample(_rawMs);


      // Patrol NPCs
      npcs.forEach(n => {
        if (n.respawnTimer > 0) {
          n.respawnTimer -= dt;
          if (n.respawnTimer <= 0) n.mesh.visible = true;
          return;
        }
        n.angle += n.speed * dt * 0.45;
        const nx = n.homeX + Math.cos(n.angle) * n.radius;
        const nz = n.homeZ + Math.sin(n.angle) * n.radius;
        n.mesh.lookAt(nx, 0, nz);
        n.mesh.position.set(nx, 0, nz);
      });

      // Weapon recoil & walk bobbing
      if (shared.fireCooldown > 0) shared.fireCooldown = Math.max(0, shared.fireCooldown - dt);
      shared.recoilOffset = Math.max(0, shared.recoilOffset - dt * 0.45);
      if (isFPS) {
        const moving = keys['KeyW'] || keys['KeyS'] || keys['KeyA'] || keys['KeyD'];
        const bob = moving ? Math.sin(now * 0.011) * 0.016 : Math.sin(now * 0.002) * 0.003;
        weaponRig.position.set(0, bob, shared.recoilOffset);
      }

      // Raycast & Update Projectiles (RPG & Bullets) - skipped entirely when idle
      if (projectiles.length) {
      const visibleTargets = destructibles.filter(m => m.visible);
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        const step = p.speed * dt;
        _frameRaycaster.set(p.mesh.position, p.dir);
        _frameRaycaster.far = step + 0.4;

        let impacted = false;
        let impactPos = null;

        // Check ground impact
        if (p.mesh.position.y + p.dir.y * step <= 0.1) {
          impacted = true;
          impactPos = p.mesh.position.clone();
          impactPos.y = 0.1;
        }

        // Check building/destructible impact
        if (!impacted) {
          const hits = _frameRaycaster.intersectObjects(visibleTargets, false);
          if (hits.length > 0) {
            impacted = true;
            impactPos = hits[0].point;
            if (p.type !== 'rpg') {
              const hitMesh = hits[0].object;
              hitMesh.userData.hp -= 1;
              spawnDebris(impactPos, hitMesh.material, 3, 5);
              if (hitMesh.userData.hp <= 0) {
                hitMesh.visible = false;
                spawnDebris(impactPos, hitMesh.material, 6, 8);
              }
            }
          }
        }

        // Check NPC direct hit
        if (!impacted) {
          for (const n of npcs) {
            if (n.respawnTimer > 0) continue;
            const dx = p.mesh.position.x - n.mesh.position.x;
            const dz = p.mesh.position.z - n.mesh.position.z;
            const dy = p.mesh.position.y - 1.0;
            if (dx * dx + dz * dz < 0.55 && Math.abs(dy) < 0.95) {
              impacted = true;
              impactPos = p.mesh.position.clone();
              if (p.type !== 'rpg') {
                n.mesh.visible = false;
                n.respawnTimer = 4.0;
                shared.hitCount++;
                hitCountEl.textContent = shared.hitCount;
              }
              break;
            }
          }
        }

        if (impacted) {
          if (p.type === 'rpg') createExplosion(impactPos, 7.2);
          scene.remove(p.mesh);
          projectiles.splice(i, 1);
          continue;
        }

        p.mesh.position.addScaledVector(p.dir, step);
        p.life -= dt;
        if (p.life <= 0) {
          scene.remove(p.mesh);
          projectiles.splice(i, 1);
        }
      }
      }

      // Animate Explosions
      for (let i = explosions.length - 1; i >= 0; i--) {
        const ex = explosions[i];
        ex.age += dt;
        const k = ex.age / ex.maxAge;
        ex.fb.scale.setScalar(1 + k * ex.radius * 0.9);
        ex.fb.material.opacity = Math.max(0, 1 - k);
        ex.ring.scale.setScalar(1 + k * ex.radius * 1.4);
        ex.ring.material.opacity = Math.max(0, 0.85 * (1 - k));
        if (ex.age >= ex.maxAge) {
          scene.remove(ex.fb); scene.remove(ex.ring);
          explosions.splice(i, 1);
        }
      }

      // Animate Dust / Smoke Clouds
      for (let i = smokePuffs.length - 1; i >= 0; i--) {
        const sp = smokePuffs[i];
        sp.age += dt;
        const k = sp.age / sp.maxAge;
        sp.mesh.position.addScaledVector(sp.vel, dt);
        sp.mesh.scale.setScalar(1 + k * 2.6);
        sp.mesh.material.opacity = Math.max(0, 0.65 * (1 - k));
        if (sp.age >= sp.maxAge) {
          scene.remove(sp.mesh);
          smokePuffs.splice(i, 1);
        }
      }

      // Animate Physics Debris
      for (let i = debrisList.length - 1; i >= 0; i--) {
        const d = debrisList[i];
        d.vel.y -= 20 * dt;
        d.mesh.position.addScaledVector(d.vel, dt);
        d.mesh.rotation.x += d.rot.x * dt;
        d.mesh.rotation.y += d.rot.y * dt;
        if (d.mesh.position.y < 0.2) {
          d.mesh.position.y = 0.2;
          d.vel.y *= -0.35;
          d.vel.x *= 0.7; d.vel.z *= 0.7;
        }
        d.life -= dt;
        if (d.life <= 0) {
          scene.remove(d.mesh);
          debrisList.splice(i, 1);
        }
      }

      if (isFPS) {
        updateFPS(dt);
      } else {
        if (shared.camAnim) {
          shared.camAnim.t = Math.min(1, shared.camAnim.t + 0.045);
          const ease = 1 - Math.pow(1 - shared.camAnim.t, 3);
          camera.position.lerpVectors(shared.camAnim.sPos, shared.camAnim.ePos, ease);
          orbitControls.target.lerpVectors(shared.camAnim.sTgt, shared.camAnim.eTgt, ease);
          if (shared.camAnim.t >= 1) shared.camAnim = null;
        }
        orbitControls.update();
      }
      vivariumUpdate(dt, now);
      updateLabels();
      renderWeatherSky();
      renderer.render(scene, camera);
    }

    export function startCampusLoop() {
      animate(performance.now());
    }
