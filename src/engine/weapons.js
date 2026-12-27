// FPS weapon viewmodels, audio, NPCs, destruction and lighting presets.
// Extracted from the original single-file campus application.

import { shared } from './state.js';
import { camera, renderer, scene } from './renderer.js';
import { AX, AZ, campus, destructibles, streetLampLights } from './world.js';
import { matGlass, matOrangePlinth } from './materials.js';
import { fpsMouseFree, isFPS, pointerLocked } from './fps.js';
import { skyUniforms } from './weatherSky.js';

    // =========================================================================
    // 11. REALISTIC 3D GUNS (RPG-7, RIFLE, PISTOL), AUDIO & PROCEDURAL DESTRUCTION
    // =========================================================================
    export const npcs = [];
    export const projectiles = [];
    export const explosions = [];
    export const debrisList = [];
    export const hitCountEl = document.getElementById('hit-count');
    const weaponNameEl = document.getElementById('weapon-name');

    // Web Audio Synthesizer for realistic gunshots & RPG explosions
    export let audioCtx = null;
    export let soundMuted = false;
    export function ensureAudio() {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        try {
          const p = audioCtx.resume();
          if (p && typeof p.then === 'function') {
            p.then(() => { if (typeof puppyUpdateAmbientAudio === 'function') puppyUpdateAmbientAudio(); }).catch(() => {});
          }
        } catch (err) {}
      }
    }

    function playSound(type) {
      if (soundMuted) return;
      ensureAudio();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const bufSize = audioCtx.sampleRate * (type === 'explosion' ? 0.9 : 0.25);
      const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

      const noise = audioCtx.createBufferSource();
      noise.buffer = buf;
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();

      if (type === 'rpg') {
        filter.type = 'bandpass'; filter.frequency.setValueAtTime(320, now);
        gain.gain.setValueAtTime(0.45, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.24);
      } else if (type === 'explosion') {
        filter.type = 'lowpass'; filter.frequency.setValueAtTime(220, now);
        filter.frequency.exponentialRampToValueAtTime(45, now + 0.85);
        gain.gain.setValueAtTime(0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.88);
      } else if (type === 'rifle') {
        filter.type = 'highpass'; filter.frequency.setValueAtTime(600, now);
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
      } else {
        filter.type = 'bandpass'; filter.frequency.setValueAtTime(900, now);
        gain.gain.setValueAtTime(0.28, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);
      }
      noise.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
      noise.start(now);
    }

    // Build First-Person Weapon Viewmodels attached to Camera
    export const weaponRig = new THREE.Group();
    camera.add(weaponRig);
    scene.add(camera);
    weaponRig.visible = false;

    const matGunMetal = new THREE.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.35, metalness: 0.85 });
    const matGunOlive = new THREE.MeshStandardMaterial({ color: 0x3f4d36, roughness: 0.55, metalness: 0.35 });
    const matGunWood = new THREE.MeshStandardMaterial({ color: 0x6b3a1e, roughness: 0.6, metalness: 0.05 });
    const matWarhead = new THREE.MeshStandardMaterial({ color: 0x2f4528, roughness: 0.45, metalness: 0.5 });

    // 1. RPG-7 Model
    const rpgModel = new THREE.Group();
    const rpgTube = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.92, 16), matGunOlive);
    rpgTube.rotation.x = Math.PI / 2; rpgModel.add(rpgTube);
    const rpgWood = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.34, 16), matGunWood);
    rpgWood.rotation.x = Math.PI / 2; rpgWood.position.z = 0.08; rpgModel.add(rpgWood);
    const rpgCone = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.068, 0.18, 16), matGunMetal);
    rpgCone.rotation.x = Math.PI / 2; rpgCone.position.z = 0.52; rpgModel.add(rpgCone);
    const rpgGrip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.13, 0.05), matGunWood);
    rpgGrip.position.set(0, -0.09, -0.14); rpgGrip.rotation.x = 0.25; rpgModel.add(rpgGrip);
    const rpgScope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 12), matGunMetal);
    rpgScope.rotation.x = Math.PI / 2; rpgScope.position.set(-0.045, 0.065, -0.05); rpgModel.add(rpgScope);
    // Loaded PG-7V Warhead
    const rpgRocketHead = new THREE.Group();
    rpgRocketHead.position.set(0, 0, -0.54);
    const coneFront = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.18, 16), matWarhead);
    coneFront.rotation.x = -Math.PI / 2; coneFront.position.z = -0.11; rpgRocketHead.add(coneFront);
    const coneBack = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.025, 0.12, 16), matWarhead);
    coneBack.rotation.x = Math.PI / 2; coneBack.position.z = 0.04; rpgRocketHead.add(coneBack);
    rpgModel.add(rpgRocketHead);
    rpgModel.position.set(0.26, -0.22, -0.45);
    weaponRig.add(rpgModel);

    // 2. Assault Rifle Model
    const rifleModel = new THREE.Group();
    const rBody = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.08, 0.42), matGunMetal);
    rifleModel.add(rBody);
    const rBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.38, 12), matGunMetal);
    rBarrel.rotation.x = Math.PI / 2; rBarrel.position.set(0, 0.015, -0.38); rifleModel.add(rBarrel);
    const rHandguard = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.22), matGunWood);
    rHandguard.position.set(0, -0.005, -0.26); rifleModel.add(rHandguard);
    const rMag = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.18, 0.065), matGunMetal);
    rMag.position.set(0, -0.12, -0.06); rMag.rotation.x = -0.22; rifleModel.add(rMag);
    const rGrip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.12, 0.045), matGunWood);
    rGrip.position.set(0, -0.09, 0.11); rGrip.rotation.x = 0.28; rifleModel.add(rGrip);
    const rOptic = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.04, 0.09), matGunMetal);
    rOptic.position.set(0, 0.06, 0.02); rifleModel.add(rOptic);
    rifleModel.position.set(0.24, -0.22, -0.42);
    rifleModel.visible = false;
    weaponRig.add(rifleModel);

    // 3. Tactical Pistol Model
    const pistolModel = new THREE.Group();
    const pSlide = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.052, 0.24), matGunMetal);
    pistolModel.add(pSlide);
    const pGrip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.12, 0.05), matGunMetal);
    pGrip.position.set(0, -0.075, 0.07); pGrip.rotation.x = 0.22; pistolModel.add(pGrip);
    pistolModel.position.set(0.22, -0.22, -0.38);
    pistolModel.visible = false;
    weaponRig.add(pistolModel);

    export let currentWeapon = 'scanner';

    export function selectWeapon(w) {
      currentWeapon = w;
      rpgModel.visible = w === 'rpg';
      rifleModel.visible = w === 'rifle';
      pistolModel.visible = w === 'pistol';
      weaponNameEl.textContent = w === 'rpg' ? 'RPG-7' : (w === 'rifle' ? 'Assault Rifle' : (w === 'pistol' ? 'Tactical Pistol' : 'Bio-Scanner'));
      document.querySelectorAll('.wpn-btn').forEach(b => b.classList.toggle('btn-active', b.dataset.wpn === w));
      if (window.__vivariumScanner) window.__vivariumScanner.onSelect(w);
    }

    document.querySelectorAll('.wpn-btn').forEach(b => b.addEventListener('click', () => selectWeapon(b.dataset.wpn)));
    document.getElementById('btn-mute').addEventListener('click', e => {
      soundMuted = !soundMuted;
      e.target.textContent = `Sound: ${soundMuted ? 'Off' : 'On'}`;
    });

    // Spawn Patrolling Campus NPCs
    const shirtColors = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0x8b5cf6];
    function spawnNPC(x, z, patrolRadius = 6) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const matShirt = new THREE.MeshStandardMaterial({ color: shirtColors[Math.floor(Math.random() * shirtColors.length)], roughness: 0.7 });
      const matSkin = new THREE.MeshStandardMaterial({ color: 0xc68642, roughness: 0.7 });
      const matPants = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });

      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.65, 0.26), matShirt);
      torso.position.set(0, 1.1, 0); torso.castShadow = true; g.add(torso);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), matSkin);
      head.position.set(0, 1.62, 0); head.castShadow = true; g.add(head);
      const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.18), matPants); l1.position.set(-0.12, 0.42, 0); g.add(l1);
      const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.18), matPants); l2.position.set(0.12, 0.42, 0); g.add(l2);

      campus.add(g);
      npcs.push({ mesh: g, homeX: x, homeZ: z, radius: patrolRadius, angle: Math.random() * Math.PI * 2, speed: 0.6 + Math.random() * 0.6, respawnTimer: 0 });
    }
    [[-5, -14, 5], [-12, 6, 6], [6, 8, 7], [16, -2, 6], [-34, 18, 5], [40, -10, 6], [-36, -26, 4], [14, 21, 5], [-18, 32, 6], [34, -22, 5]].forEach(([nx, nz, r]) => spawnNPC(nx, nz, r));

    // Pre-generate jagged, randomly-fractured rubble & slab geometries (no cubes!)
    const rubbleGeos = [];
    for (let gIdx = 0; gIdx < 12; gIdx++) {
      const base = gIdx % 3 === 0
        ? new THREE.DodecahedronGeometry(0.42, 0)
        : (gIdx % 3 === 1 ? new THREE.IcosahedronGeometry(0.4, 0) : new THREE.TetrahedronGeometry(0.5, 1));
      const posAttr = base.attributes.position;
      const offsets = {};
      for (let v = 0; v < posAttr.count; v++) {
        const vx = posAttr.getX(v), vy = posAttr.getY(v), vz = posAttr.getZ(v);
        const key = `${vx.toFixed(3)}_${vy.toFixed(3)}_${vz.toFixed(3)}`;
        if (!offsets[key]) {
          offsets[key] = [0.55 + Math.random() * 0.9, 0.45 + Math.random() * 0.95, 0.55 + Math.random() * 0.9];
        }
        const [sx, sy, sz] = offsets[key];
        posAttr.setXYZ(v, vx * sx, vy * sy, vz * sz);
      }
      base.computeVertexNormals();
      rubbleGeos.push(base);
    }

    const smokeMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 1.0, transparent: true, opacity: 0.72 });
    export const smokePuffs = [];

    export function spawnDebris(pos, mat, count = 8, power = 9, spread = 1.8) {
      for (let i = 0; i < count; i++) {
        const geo = rubbleGeos[Math.floor(Math.random() * rubbleGeos.length)];
        const m = new THREE.Mesh(geo, mat);
        m.scale.set(
          0.6 + Math.random() * 1.4,
          0.35 + Math.random() * 1.1,
          0.6 + Math.random() * 1.4
        );
        m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        m.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * spread, Math.random() * 1.2, (Math.random() - 0.5) * spread));
        m.castShadow = true;
        scene.add(m);
        debrisList.push({
          mesh: m,
          vel: new THREE.Vector3((Math.random() - 0.5) * power * 2.1, 3.5 + Math.random() * power, (Math.random() - 0.5) * power * 2.1),
          rot: new THREE.Vector3((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9),
          life: 5.5 + Math.random() * 2.5
        });
      }
    }

    function spawnDustCloud(pos, count = 6) {
      for (let i = 0; i < count; i++) {
        const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + Math.random() * 0.9, 1), smokeMat.clone());
        s.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 3, Math.random() * 1.5, (Math.random() - 0.5) * 3));
        scene.add(s);
        smokePuffs.push({
          mesh: s,
          vel: new THREE.Vector3((Math.random() - 0.5) * 3, 2.2 + Math.random() * 2.8, (Math.random() - 0.5) * 3),
          age: 0, maxAge: 1.8 + Math.random() * 0.9
        });
      }
    }

    const tmpBox = new THREE.Box3();
    const tmpCenter = new THREE.Vector3();
    export function createExplosion(pos, radius = 7.5) {
      playSound('explosion');
      const fb = new THREE.Mesh(
        new THREE.SphereGeometry(0.9, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xff7b00, transparent: true, opacity: 0.95 })
      );
      fb.position.copy(pos);
      scene.add(fb);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.5, 1.3, 24),
        new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(pos.x, Math.max(0.15, pos.y), pos.z);
      scene.add(ring);
      explosions.push({ fb, ring, age: 0, maxAge: 0.65, radius });
      spawnDustCloud(pos, 7);

      // Damage NPCs in blast radius
      for (const n of npcs) {
        if (n.respawnTimer > 0) continue;
        if (n.mesh.position.distanceTo(pos) < radius) {
          n.mesh.visible = false;
          n.respawnTimer = 4.0;
          shared.hitCount++;
          hitCountEl.textContent = shared.hitCount;
          spawnDebris(n.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), matOrangePlinth, 6, 8);
        }
      }

      // Use Box3.distanceToPoint so wide roofs, balconies, awnings & signboards shatter reliably!
      for (const m of destructibles) {
        if (!m.visible) continue;
        tmpBox.setFromObject(m);
        if (tmpBox.distanceToPoint(pos) <= radius) {
          m.userData.hp -= 2;
          if (m.userData.hp <= 0) {
            m.visible = false;
            tmpBox.getCenter(tmpCenter);
            const spawnPt = tmpCenter.clone().lerp(pos, 0.45);
            spawnDebris(spawnPt, m.material, 6, 10, 2.8);
          }
        }
      }
    }

    document.getElementById('btn-reset-campus').addEventListener('click', () => {
      for (const m of destructibles) {
        m.visible = true;
        m.userData.hp = m.userData.maxHp || 1;
      }
      for (const d of debrisList) scene.remove(d.mesh);
      debrisList.length = 0;
    });

    function fireWeapon() {
      if (shared.fireCooldown > 0) return;
      if (currentWeapon === 'scanner') {
        if (window.__vivariumScanner) window.__vivariumScanner.fire();
        return;
      }
      const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
      const startPos = camera.position.clone().addScaledVector(dir, 0.9);

      if (currentWeapon === 'rpg') {
        shared.fireCooldown = 0.85;
        shared.recoilOffset = 0.18;
        rpgRocketHead.visible = false;
        setTimeout(() => { rpgRocketHead.visible = true; }, 750);
        playSound('rpg');

        const rocket = new THREE.Group();
        const rBody = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 10), matWarhead);
        rBody.rotation.x = Math.PI / 2; rocket.add(rBody);
        const rFlame = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
        rFlame.position.z = 0.25; rocket.add(rFlame);
        rocket.position.copy(startPos);
        rocket.lookAt(startPos.clone().add(dir));
        scene.add(rocket);
        projectiles.push({ mesh: rocket, dir: dir.clone(), speed: 38, type: 'rpg', life: 4.0 });
      } else {
        shared.fireCooldown = currentWeapon === 'rifle' ? 0.13 : 0.28;
        shared.recoilOffset = currentWeapon === 'rifle' ? 0.06 : 0.08;
        playSound(currentWeapon);

        const tracer = new THREE.Mesh(
          new THREE.SphereGeometry(0.07, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        tracer.position.copy(startPos);
        scene.add(tracer);
        projectiles.push({ mesh: tracer, dir: dir.clone(), speed: 95, type: currentWeapon, life: 1.5 });
      }
    }

    window.addEventListener('mousedown', e => {
      if (!isFPS || !pointerLocked || fpsMouseFree || e.button !== 0) return;
      // An unlocked mouse belongs to the UI: never fire (or release the scanner
      // dossier) when the click lands on a control such as Open Puppy Lab.
      const t = e.target;
      if (t && t.closest && t.closest('button, a, input, select, textarea, label, #spec-panel, #hud-dock, #top-right-toolbar, #top-left-overlay, #puppy-lab')) return;
      fireWeapon();
    });
    window.addEventListener('keydown', e => {
      if (e.code === 'Digit1') selectWeapon('scanner');
      if (e.code === 'Digit2') selectWeapon('rpg');
      if (e.code === 'Digit3') selectWeapon('rifle');
      if (e.code === 'Digit4') selectWeapon('pistol');
      if (e.code === 'KeyR' && isFPS) document.getElementById('btn-reset-campus').click();
    });
    // Mouse wheel cycles FPS weapons (Bio-Scanner -> RPG-7 -> Rifle -> Pistol).
    window.addEventListener('wheel', e => {
      if (!isFPS) return;
      if (document.body.classList.contains('puppy-lab-open')) return;
      if (typeof window.__fpsMouseFree !== 'undefined' && window.__fpsMouseFree) {
        const t = e.target;
        if (t && t.closest && t.closest('#spec-scroll, .pl-scroll, #puppy-lab, #spec-panel, #hud-dock, textarea, select')) return;
      }
      const order = ['scanner', 'rpg', 'rifle', 'pistol'];
      const cur = order.indexOf(currentWeapon);
      const dir = e.deltaY > 0 ? 1 : (e.deltaY < 0 ? -1 : 0);
      if (!dir) return;
      e.preventDefault();
      selectWeapon(order[(cur + dir + order.length) % order.length]);
    }, { passive: false });

    // =========================================================================
    // 12. HIGH-CONTRAST PHOTOREALISTIC LIGHTING PRESETS
    // =========================================================================
    export const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x4a3b2c, 0.42);
    scene.add(hemiLight);

    export const sunLight = new THREE.DirectionalLight(0xfff3d6, 1.65);
    sunLight.position.set(52, 34, 28);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 190;
    const sd = 76;
    sunLight.shadow.camera.left = -sd; sunLight.shadow.camera.right = sd;
    sunLight.shadow.camera.top = sd; sunLight.shadow.camera.bottom = -sd;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.03;
    scene.add(sunLight);

    export const porticoFill = new THREE.PointLight(0xffcf96, 0, 18, 1.5);
    porticoFill.position.set(AX, 3.3, AZ + 4.5);
    scene.add(porticoFill);
    const stairFill = new THREE.PointLight(0xffe2bd, 0.5, 16, 1.5);
    stairFill.position.set(AX, 5.2, AZ - 6.0);
    scene.add(stairFill);

    const lightPresets = {
      // Crisp Kerala-summer sunlight: saturated azure zenith, humid pale horizon,
      // warm golden key with a restrained green bounce so whites keep detail.
      morning: {
        top: 0x1657c4, horizon: 0xa9d4f2, fog: 0xb9d4e4,
        sunCol: 0xfff0d2, sunInt: 2.55, sunPos: [48, 38, 26],
        hemiSky: 0xa9d4ff, hemiGnd: 0x4f5f36, hemiInt: 0.4,
        lampInt: 0, exp: 0.93
      },
      golden: {
        top: 0x4a4a86, horizon: 0xffab33, fog: 0xf0a24a,
        sunCol: 0xff9418, sunInt: 3.1, sunPos: [62, 14, 28],
        hemiSky: 0xffbe55, hemiGnd: 0x6b4210, hemiInt: 0.55,
        lampInt: 0.9, exp: 1.02
      },
      overcast: {
        top: 0x54677c, horizon: 0xc3d0db, fog: 0xc0ccd6,
        sunCol: 0xf3f6fa, sunInt: 1.0, sunPos: [20, 56, 20],
        hemiSky: 0xdfe7f0, hemiGnd: 0x52606e, hemiInt: 0.82,
        lampInt: 0.2, exp: 0.9
      },
      night: {
        top: 0x020617, horizon: 0x0f172a, fog: 0x0b1120,
        sunCol: 0x93c5fd, sunInt: 0.28, sunPos: [-30, 48, 30],
        hemiSky: 0x223250, hemiGnd: 0x0a0f1a, hemiInt: 0.26,
        lampInt: 2.2, exp: 1.04
      }
    };

    export function applyLighting(key) {
      const p = lightPresets[key];
      skyUniforms.topColor.value.setHex(p.top);
      skyUniforms.horizonColor.value.setHex(p.horizon);
      skyUniforms.sunDir.value.set(...p.sunPos).normalize();
      skyUniforms.sunIntensity.value = key === 'night' ? 0.15 : (key === 'overcast' ? 0.55 : 1.0);
      skyUniforms.sunColor.value.setHex(p.sunCol);

      scene.fog = new THREE.FogExp2(p.fog, key === 'overcast' ? 0.0031 : (key === 'golden' ? 0.0026 : 0.0019));
      sunLight.color.setHex(p.sunCol);
      sunLight.intensity = p.sunInt;
      sunLight.position.set(...p.sunPos);
      hemiLight.color.setHex(p.hemiSky);
      hemiLight.groundColor.setHex(p.hemiGnd);
      hemiLight.intensity = p.hemiInt;
      renderer.toneMappingExposure = p.exp;
      // Keep the background sky's sun in step with the chosen light preset.
      window.__allWeather?.setHour?.({ morning: 8.6, golden: 17.75, overcast: 11, night: 21 }[key] ?? 8.6);
      window.__setMood?.(key);
      window.__skyMood?.(key);

      matGlass.emissiveIntensity = key === 'night' ? 1.35 : (key === 'golden' ? 0.3 : (key === 'overcast' ? 0.16 : 0.03));

      porticoFill.intensity = p.lampInt;
      streetLampLights.forEach(l => l.intensity = p.lampInt * 1.2);
    }
    applyLighting('morning');

