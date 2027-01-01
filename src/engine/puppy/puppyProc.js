// Procedural life layer (blink, gaze, tail, whiskers) on the rigged puppy GLB.
// Extracted from the original single-file campus application.

import { camera } from '../renderer.js';

  // ---- Procedural life layer on the rigged GLB ----------------------------
  // The GLB clips overwrite every bone on each mixer.update(), so blink / gaze
  // / tail / whisker accents are applied *after* puppyMixer.update(). Face
  // overlays live in the same face space as Dog_Nose (+X forward, +Y up,
  // +Z dog-right). The mouth itself (lips, slit, cavity, tongue, teeth, jaw and
  // the Bark clip that opens it) is authored in Blender inside assets/models/puppy.glb.
  export const puppyProc = (function () {
    const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
    const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _q4 = new THREE.Quaternion();
    const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
    const _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _m3 = new THREE.Matrix4();
    const rand = (a, b) => a + Math.random() * (b - a);

    const P = {
      ready: false, scene: null, head: null, pelvis: null, lidL: null, lidR: null, tail: [],
      eyes: [], faceRoot: null, whiskers: [], nose: null, jaw: null,
      force: { blink: null, yaw: null, pitch: null, bark: null, tailAmp: null, tailSpeed: null },
      fwdW: new THREE.Vector3(0, 0, 1), eyeMid: new THREE.Vector3(0.33, 0.542, 0),
      blink: 0, blinkT: 1.7, blinkPhase: -1, blinkDur: 0.15, blinkQueue: 0,
      gazeYaw: 0, gazePitch: 0, tYaw: 0, tPitch: 0, nextSaccade: 0.8,
      barkT: -1, barkEnv: 0, barkPulse: 0,
      tailPhase: 0, tailAmp: 0, tailSpeed: 0,
      time: 0, blinkAngle: 0.94, blinkSignL: 1, blinkSignR: 1
    };

    // Three short bursts matching the recorded dog-call envelope (~2.6 s).
    function barkEnvelope(t) {
      if (t < 0 || t > 2.7) return 0;
      const g = (c, w) => Math.exp(-((t - c) * (t - c)) / (2 * w * w));
      return Math.min(1, 1.0 * g(0.26, 0.062) + 0.96 * g(1.30, 0.075) + 0.92 * g(2.0, 0.068));
    }

    function faceMatrixAround(pivot, quat, scale, out) {
      if (quat) {
        out.makeRotationFromQuaternion(quat);
        _v3.copy(pivot).applyQuaternion(quat);
        out.setPosition(pivot.x - _v3.x, pivot.y - _v3.y, pivot.z - _v3.z);
      } else {
        const sx = scale.x, sy = scale.y, sz = scale.z;
        out.makeScale(sx, sy, sz);
        out.setPosition(pivot.x - sx * pivot.x, pivot.y - sy * pivot.y, pivot.z - sz * pivot.z);
      }
      return out;
    }

    function init(gltfScene) {
      try {
        P.scene = gltfScene;
        P.head = gltfScene.getObjectByName('head');
        P.pelvis = gltfScene.getObjectByName('pelvis');
        P.lidL = gltfScene.getObjectByName('lidL');
        P.lidR = gltfScene.getObjectByName('lidR');
        P.tail = ['tail1', 'tail2', 'tail3'].map(n => gltfScene.getObjectByName(n)).filter(Boolean);
        const nose = gltfScene.getObjectByName('Dog_Nose');
        if (!P.head || !nose || P.tail.length < 3) { P.ready = false; return false; }
        const L0 = new THREE.Matrix4().compose(nose.position, nose.quaternion, nose.scale);
        const L0inv = L0.clone().invert();

        // Eye centres: real eyeball mesh origins converted into face coords.
        const eyeDefs = [
          ['Dog_Iris_L', 'Dog_Cornea_L', 'Dog_Eyeball_L'],
          ['Dog_Iris_R', 'Dog_Cornea_R', 'Dog_Eyeball_R']
        ];
        let nCenters = 0;
        for (const def of eyeDefs) {
          const iris = gltfScene.getObjectByName(def[0]), cornea = gltfScene.getObjectByName(def[1]), ball = gltfScene.getObjectByName(def[2]);
          if (!iris || !cornea || !ball) continue;
          const c = ball.position.clone().applyMatrix4(L0inv);
          P.eyeMid.add(c); nCenters++;
          for (const mesh of [iris, cornea]) {
            const base = new THREE.Matrix4().compose(mesh.position, mesh.quaternion, mesh.scale);
            mesh.matrixAutoUpdate = false;
            mesh.matrix.copy(base);
            mesh.matrixWorldNeedsUpdate = true;
            P.eyes.push({ mesh, base, center: c });
          }
        }
        if (nCenters) P.eyeMid.multiplyScalar(1 / nCenters);

        // Face overlay group: same local transform as Dog_Nose on the head bone.
        const faceRoot = new THREE.Group();
        faceRoot.name = 'PuppyFaceOverlay';
        faceRoot.position.copy(nose.position); faceRoot.quaternion.copy(nose.quaternion); faceRoot.scale.copy(nose.scale);
        P.head.add(faceRoot);
        P.faceRoot = faceRoot;

        // Nose sniff overlay (the sculpted mouth, philtrum and jaw live in the GLB).
        const noseBase = L0.clone();
        nose.matrixAutoUpdate = false; nose.matrix.copy(noseBase);
        P.nose = { mesh: nose, base: noseBase };

        gltfScene.traverse(o => {
          if (!o.isMesh || !/^Dog_Whisker_/.test(o.name)) return;
          const base = new THREE.Matrix4().compose(o.position, o.quaternion, o.scale);
          o.matrixAutoUpdate = false; o.matrix.copy(base);
          const side = /_L_/.test(o.name) ? -1 : 1;
          P.whiskers.push({ mesh: o, base, pivot: new THREE.Vector3(0.402, 0.466, side * 0.03), side, phase: Math.random() * 6.283 });
        });

        P.ready = true;
        return true;
      } catch (err) {
        console.warn('[CampusPuppy] procedural face layer skipped:', err);
        P.ready = false;
        return false;
      }
    }

    function apply(dt, time, lab) {
      if (!P.ready) return;
      const ctx = P.ctx;
      if (!ctx) return; // wired by the campus engine once the rigged puppy is present
      P.time = time;
      const step = dt > 0.1 ? 0.1 : dt;
      const bdt = dt > 0 ? Math.min(dt, 0.3) : 0; // keep bark lip-sync to the audio clock
      // Refresh bone/overlay world matrices once so spine/tail axes are current.
      ctx.puppyRoot.updateMatrixWorld(true);

      // ---- bark envelope ------------------------------------------------
      let env = 0;
      if (P.barkT >= 0) {
        P.barkT += bdt;
        if (P.barkT > 2.72) { P.barkT = -1; P.barkEnv = 0; P.barkPulse = 0; }
        else {
          const target = barkEnvelope(P.barkT);
          P.barkEnv += (target - P.barkEnv) * Math.min(1, step * 26);
          env = P.barkEnv;
          P.barkPulse = 0.5 + 0.5 * Math.sin(P.barkT * 26);
        }
      }
      if (P.force.bark != null) { env = Math.max(0, Math.min(1, P.force.bark)); P.barkEnv = env; }

      // ---- jaw / mouth movement synced to the bark envelope ---------------
      // Let the Blender-authored Bark clip drive jaw/lips/tongue/teeth directly
      // whenever it is active; only apply procedural jaw rotation as a fallback
      // so we never lock or overwrite the authored Bark animation.
      const barkClipActive = !!(ctx.puppy && ctx.puppy.clip === 'Bark' && ctx.puppyMixer);
      let jaw = P.jaw;
      if (!jaw && P.scene) {
        jaw = P.scene.getObjectByName('jaw') || null;
        if (!jaw) {
          P.scene.traverse((obj) => {
            if (!jaw && obj.name && /jaw|mouth/i.test(obj.name)) {
              jaw = obj;
            }
          });
        }
        P.jaw = jaw;
      }
      if (jaw && !barkClipActive) {
        if (!P.jawRestQ) P.jawRestQ = jaw.quaternion.clone();
        const openAngle = env > 0.01 ? env * 0.38 : 0;
        if (openAngle > 0) {
          _q1.setFromAxisAngle(AX, openAngle);
          jaw.quaternion.copy(P.jawRestQ).multiply(_q1);
          P.jawWasOpen = true;
          jaw.updateWorldMatrix(true, false);
        } else if (P.jawWasOpen) {
          jaw.quaternion.copy(P.jawRestQ);
          P.jawWasOpen = false;
          jaw.updateWorldMatrix(true, false);
        }
      }

      // ---- gaze targets: saccades, occasional glance at viewer ----------
      if (P.force.yaw == null || P.force.pitch == null) {
        P.nextSaccade -= step;
        if (P.nextSaccade <= 0) {
          P.nextSaccade = rand(0.55, 2.5);
          let set = false;
          if (camera && Math.random() < (lab ? 0.52 : 0.3)) {
            _v1.copy(camera.position).applyMatrix4(_m1.copy(P.faceRoot.matrixWorld).invert());
            const dx = _v1.x - P.eyeMid.x, dy = _v1.y - P.eyeMid.y, dz = _v1.z - P.eyeMid.z;
            const dist = _v1.length();
            if (dist < 16 && dx > 0.02) {
              P.tYaw = Math.max(-0.46, Math.min(0.46, Math.atan2(-dz, dx) * 0.85));
              P.tPitch = Math.max(-0.26, Math.min(0.3, Math.atan2(dy, Math.hypot(dx, dz)) * 0.8));
              set = true;
            }
          }
          if (!set) {
            const r = Math.random();
            P.tYaw = rand(-0.4, 0.4);
            P.tPitch = r < 0.24 ? rand(-0.26, -0.1) : rand(-0.16, 0.26);
          }
        }
        const k = 1 - Math.exp(-step * 15);
        P.gazeYaw += (P.tYaw - P.gazeYaw) * k;
        P.gazePitch += (P.tPitch - P.gazePitch) * k;
      } else { P.gazeYaw = P.force.yaw; P.gazePitch = P.force.pitch; P.tYaw = P.gazeYaw; P.tPitch = P.gazePitch; }
      let gy = P.force.yaw != null ? P.force.yaw : P.gazeYaw + Math.sin(time * 2.3) * 0.012 + Math.sin(time * 5.1) * 0.006;
      let gp = P.force.pitch != null ? P.force.pitch : P.gazePitch + Math.sin(time * 1.7 + 0.6) * 0.008;
      _q1.setFromAxisAngle(AY, gy).multiply(_q2.setFromAxisAngle(AZ, gp));
      if (P.eyes.length) {
        for (const e of P.eyes) {
          faceMatrixAround(e.center, _q1, null, _m1);
          e.mesh.matrix.multiplyMatrices(e.base, _m1);
          e.mesh.matrixWorldNeedsUpdate = true;
        }
      }

      // ---- blink ---------------------------------------------------------
      if (P.force.blink != null) {
        P.blink += (P.force.blink - P.blink) * Math.min(1, step * 30);
      } else {
        P.blink += (0 - P.blink) * Math.min(1, step * 20);
        if (P.blinkPhase < 0) {
          P.blinkT -= step;
          if (P.blinkT <= 0) {
            P.blinkPhase = 0; P.blinkDur = rand(0.13, 0.18);
            P.blinkQueue = Math.random() < 0.28 ? 1 : 0;
          }
        }
        if (P.blinkPhase >= 0) {
          P.blinkPhase += step / P.blinkDur;
          if (P.blinkPhase >= 1) {
            if (P.blinkQueue > 0) { P.blinkQueue--; P.blinkPhase = 0; P.blinkDur = rand(0.12, 0.16); }
            else { P.blinkPhase = -1; P.blink = 0; P.blinkT = rand(2.2, 5.6); }
          }
          if (P.blinkPhase >= 0) P.blink = Math.min(1, Math.sin(Math.PI * Math.min(1, P.blinkPhase)) * 1.42);
        }
      }
      if (P.lidL) { const a = P.blink * P.blinkAngle * P.blinkSignL; if (a) P.lidL.quaternion.multiply(_q1.setFromAxisAngle(AX, a)); }
      if (P.lidR) { const a = P.blink * P.blinkAngle * P.blinkSignR; if (a) P.lidR.quaternion.multiply(_q1.setFromAxisAngle(AX, a)); }

      // ---- dog forward axis (horizontal head-pelvis direction) -----------
      _v1.setFromMatrixPosition(P.head.matrixWorld).sub(_v2.setFromMatrixPosition(P.pelvis.matrixWorld));
      _v1.y = 0;
      if (_v1.lengthSq() > 1e-6) P.fwdW.copy(_v1).normalize(); else P.fwdW.set(0, 0, 1);

      // ---- tail wag around the spine axis, chain phase lag ---------------
      if (P.tail.length) {
        const happy = lab ? (ctx.puppyLab.clip === 'Happy') : (ctx.puppy.state === 'celebrate' || ctx.puppy.clip === 'Happy');
        const walking = !lab && ctx.puppy.state === 'walk';
        let amp = happy ? 0.62 : walking ? 0.36 : 0.27;
        let speed = happy ? 12.0 : walking ? 7.2 : 3.8;
        if (P.force.tailAmp != null) amp = P.force.tailAmp;
        if (P.force.tailSpeed != null) speed = P.force.tailSpeed;
        P.tailAmp = amp; P.tailSpeed = speed;
        P.tailPhase += step * speed;
        if (P.tailPhase > 6283) P.tailPhase -= 6283;
        P.tail[0].parent.getWorldQuaternion(_q2);
        for (let i = 0; i < P.tail.length; i++) {
          const bone = P.tail[i];
          const ph = P.tailPhase - i * 0.62;
          const ang = amp * (0.55 + 0.22 * i) * (Math.sin(ph) + 0.22 * Math.sin(ph * 0.5 + 1.1 - i * 0.4));
          _q3.setFromAxisAngle(P.fwdW, ang);
          _q4.copy(_q2).invert().multiply(_q3).multiply(_q2);
          bone.quaternion.premultiply(_q4);
          _q2.multiply(bone.quaternion);
        }
      }

      // ---- whisker flare + tiny nose sniff while the Bark clip plays -----
      const open = env;
      if (P.whiskers.length) {
        for (const w of P.whiskers) {
          const ang = open * (0.16 + 0.05 * Math.sin(time * 36 + w.phase)) + 0.018 * Math.sin(time * 1.9 + w.phase);
          _q1.setFromAxisAngle(AZ, ang);
          faceMatrixAround(w.pivot, _q1, null, _m1);
          w.mesh.matrix.multiplyMatrices(w.base, _m1);
          w.mesh.matrixWorldNeedsUpdate = true;
        }
      }
      if (P.nose) {
        _m1.makeTranslation(0.0012 * open + 0.0007 * open * Math.sin(time * 40) + 0.00025 * Math.sin(time * 2.2), 0, 0);
        P.nose.mesh.matrix.multiplyMatrices(P.nose.base, _m1);
        P.nose.mesh.matrixWorldNeedsUpdate = true;
      }
    }

    function bark() {
      P.barkT = 0; P.barkEnv = 0; P.barkPulse = 0;
      const ctx = P.ctx;
      // Play the real Blender-authored Bark clip (jaw, lower lip, cavity, tongue, teeth, head & tail).
      if (ctx && typeof ctx.puppyStartBarkClip === 'function') ctx.puppyStartBarkClip();
      return true;
    }

    function force(o) {
      if (!o) return Object.assign({}, P.force);
      for (const k of Object.keys(P.force)) if (k in o) P.force[k] = o[k] == null ? null : Number(o[k]);
      return Object.assign({}, P.force);
    }

    function state() {
      const ctx = P.ctx;
      const jaw = P.jaw || (P.scene && (P.jaw = P.scene.getObjectByName('jaw')));
      return {
        ready: P.ready, blink: +P.blink.toFixed(3), gazeYaw: +(P.force.yaw != null ? P.force.yaw : P.gazeYaw).toFixed(3), gazePitch: +(P.force.pitch != null ? P.force.pitch : P.gazePitch).toFixed(3),
        barkT: +P.barkT.toFixed(3), barkEnv: +P.barkEnv.toFixed(3),
        mouthOpen: !!(ctx && ctx.puppyMixer && (ctx.puppy.clip === 'Bark' || P.barkEnv > 0.05)),
        jawQuat: jaw ? jaw.quaternion.toArray().map(n => +n.toFixed(4)) : null,
        tailAmp: +P.tailAmp.toFixed(3), tailSpeed: +P.tailSpeed.toFixed(2), tailPhase: +P.tailPhase.toFixed(2),
        force: Object.assign({}, P.force)
      };
    }

    function refs() {
      const out = { eyes: P.eyes.map(e => { P.head.getWorldPosition(_v1); return { center: e.center.toArray().map(n => +n.toFixed(4)), visible: e.mesh.visible }; }) };
      const jaw = P.jaw || (P.scene && (P.jaw = P.scene.getObjectByName('jaw')));
      if (jaw) {
        jaw.updateWorldMatrix(true, false);
        out.jawWorld = new THREE.Vector3().setFromMatrixPosition(jaw.matrixWorld).toArray().map(n => +n.toFixed(4));
        out.jawQuat = jaw.quaternion.toArray().map(n => +n.toFixed(4));
      }
      if (P.tail.length) {
        const b = P.tail[P.tail.length - 1];
        out.tailTipWorld = new THREE.Vector3().setFromMatrixPosition(b.matrixWorld).toArray().map(n => +n.toFixed(4));
      }
      return out;
    }

    return { init, apply, bark, force, state, refs, _P: P };
  })();

if (typeof window !== 'undefined') window.__campusPuppyProc = { puppyProc, dispose() {} };
