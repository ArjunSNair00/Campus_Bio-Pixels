// 3D spatial traffic audio: HRTF panners, Doppler shift, distance air
// absorption and a pooled set of voices for nearby moving traffic vehicles.
// Ported from cek_open-world.html.
const THREE = globalThis.THREE;

class TrafficSpatialAudio {
  constructor(maxVoices = 6) {
    this.maxVoices = maxVoices;
    this.ctx = null;
    this.voices = [];
    this.muted = false;
    this.running = false;
    this._prevCamPos = new THREE.Vector3();
    this._camVel = new THREE.Vector3();
    this._hasCam = false;
    this._fwd = new THREE.Vector3();
    this._up = new THREE.Vector3(0, 1, 0);
    this._toCam = new THREE.Vector3();
    this._prevCarPos = new WeakMap();
    this._carVel = new WeakMap();
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.72;
    this.master.connect(this.ctx.destination);

    // Pre-build reusable tire/road whoosh white noise buffer
    const sr = this.ctx.sampleRate;
    const nb = this.ctx.createBuffer(1, sr * 2, sr);
    const d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    // Pre-allocate voice pool (real game engines virtualize far cars into a small active pool!)
    for (let i = 0; i < this.maxVoices; i++) {
      const panner = this.ctx.createPanner();
      panner.panningModel = 'HRTF';
      panner.distanceModel = 'inverse';
      panner.refDistance = 5.5;
      panner.maxDistance = 120;
      panner.rolloffFactor = 1.15;
      panner.connect(this.master);

      // Engine harmonic pair (saw + triangle) through distance air-absorption lowpass
      const engLP = this.ctx.createBiquadFilter();
      engLP.type = 'lowpass';
      engLP.frequency.value = 600;
      engLP.Q.value = 1.2;
      engLP.connect(panner);

      const engGain = this.ctx.createGain();
      engGain.gain.value = 0;
      engGain.connect(engLP);

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.value = 65;
      osc1.connect(engGain);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.value = 33;
      const o2g = this.ctx.createGain();
      o2g.gain.value = 0.65;
      osc2.connect(o2g);
      o2g.connect(engGain);

      // Tire / wind pass-by whoosh layer (peaks as vehicle whips past the ear!)
      const whoosh = this.ctx.createBufferSource();
      whoosh.buffer = nb;
      whoosh.loop = true;
      const wBP = this.ctx.createBiquadFilter();
      wBP.type = 'bandpass';
      wBP.frequency.value = 720;
      wBP.Q.value = 0.9;
      const wGain = this.ctx.createGain();
      wGain.gain.value = 0;
      whoosh.connect(wBP);
      wBP.connect(wGain);
      wGain.connect(panner);

      osc1.start(); osc2.start(); whoosh.start();
      this.voices.push({ panner, engLP, engGain, osc1, osc2, wBP, wGain });
    }
    this.running = true;
  }

  setMuted(m) {
    this.muted = m;
    if (this.running) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.72, this.ctx.currentTime, 0.05);
    }
  }

  update(dt, camera, carsList, playerMesh) {
    if (!this.running || this.muted || dt <= 0.0001) return;
    if (this.ctx.state === 'suspended') return;
    const now = this.ctx.currentTime;
    const safeDt = Math.max(0.004, dt);

    // 1. Sync Web Audio 3D AudioListener to Three.js camera position & orientation
    const cp = camera.position;
    if (!this._hasCam) { this._prevCamPos.copy(cp); this._hasCam = true; }
    this._camVel.subVectors(cp, this._prevCamPos).divideScalar(safeDt);
    this._prevCamPos.copy(cp);
    // Clamp camera velocity to avoid absurd Doppler jumps on teleports
    if (this._camVel.lengthSq() > 2500) this._camVel.set(0, 0, 0);

    camera.getWorldDirection(this._fwd);
    this._up.set(0, 1, 0).applyQuaternion(camera.quaternion).normalize();
    const L = this.ctx.listener;
    if (L.positionX) {
      L.positionX.setTargetAtTime(cp.x, now, 0.02);
      L.positionY.setTargetAtTime(cp.y, now, 0.02);
      L.positionZ.setTargetAtTime(cp.z, now, 0.02);
      L.forwardX.setTargetAtTime(this._fwd.x, now, 0.02);
      L.forwardY.setTargetAtTime(this._fwd.y, now, 0.02);
      L.forwardZ.setTargetAtTime(this._fwd.z, now, 0.02);
      L.upX.setTargetAtTime(this._up.x, now, 0.02);
      L.upY.setTargetAtTime(this._up.y, now, 0.02);
      L.upZ.setTargetAtTime(this._up.z, now, 0.02);
    } else if (L.setPosition) {
      L.setPosition(cp.x, cp.y, cp.z);
      L.setOrientation(this._fwd.x, this._fwd.y, this._fwd.z, this._up.x, this._up.y, this._up.z);
    }

    // 2. Estimate world velocity of each moving vehicle & pick top N nearest active vehicles
    const active = [];
    for (let i = 0; i < carsList.length; i++) {
      const c = carsList[i];
      if (!c.mesh || c.mesh === playerMesh) continue;
      const mp = c.mesh.position;
      let prev = this._prevCarPos.get(c.mesh);
      let vel = this._carVel.get(c.mesh);
      if (!prev) {
        prev = mp.clone(); vel = new THREE.Vector3();
        this._prevCarPos.set(c.mesh, prev); this._carVel.set(c.mesh, vel);
      }
      vel.subVectors(mp, prev).divideScalar(safeDt);
      prev.copy(mp);
      const spd = vel.length();
      if (spd < 0.8 && !c.rb?.knocked) {
        // Stationary but engine left running: voice it as a soft surround idle
        if (c.engineOn !== true) continue;
        const dist = mp.distanceTo(cp);
        if (dist > 95) continue;
        active.push({ c, dist, spd: 0, vel: new THREE.Vector3(), idle: true });
        continue;
      }
      const dist = mp.distanceTo(cp);
      if (dist > 95) continue;
      active.push({ c, dist, spd: Math.min(40, spd), vel });
    }
    active.sort((a, b) => a.dist - b.dist);

    // 3. Assign nearest vehicles to HRTF + Doppler + Air-Absorption voice pool
    const SOUND_SPEED = 343;
    for (let i = 0; i < this.voices.length; i++) {
      const v = this.voices[i];
      if (i >= active.length) {
        v.engGain.gain.setTargetAtTime(0, now, 0.08);
        v.wGain.gain.setTargetAtTime(0, now, 0.08);
        continue;
      }
      const { c, dist, spd, vel, idle } = active[i];
      const mp = c.mesh.position;
      const vt = c.vType || c.mesh.userData.vType || 'car';

      // Position panner in 3D space
      if (v.panner.positionX) {
        v.panner.positionX.setTargetAtTime(mp.x, now, 0.02);
        v.panner.positionY.setTargetAtTime(mp.y + 0.8, now, 0.02);
        v.panner.positionZ.setTargetAtTime(mp.z, now, 0.02);
      } else if (v.panner.setPosition) {
        v.panner.setPosition(mp.x, mp.y + 0.8, mp.z);
      }

      // Doppler shift: positive radial speed = approaching (pitch UP), negative = receding (pitch DOWN)
      this._toCam.subVectors(cp, mp);
      const dSafe = Math.max(1.5, dist);
      this._toCam.divideScalar(dSafe);
      const vApproach = Math.max(-45, Math.min(45, (vel.dot(this._toCam) - this._camVel.dot(this._toCam))));
      const doppler = Math.max(0.65, Math.min(1.55, SOUND_SPEED / (SOUND_SPEED - vApproach)));

      // Per-vehicle base acoustic timbre (bus = deep diesel, bike = zippy high pulse, auto = buzzy, car = smooth)
      const baseF = vt === 'bus' ? (58 + spd * 3.4)
                  : vt === 'bike' ? (92 + spd * 7.8)
                  : vt === 'auto' ? (78 + spd * 5.2)
                  : (62 + spd * 4.4);
      v.osc1.frequency.setTargetAtTime(baseF * doppler, now, 0.03);
      v.osc2.frequency.setTargetAtTime((vt === 'bus' ? baseF * 0.502 : baseF * 0.5) * doppler, now, 0.03);

      // Distance-based air absorption low-pass filter (distant cars lose treble first!)
      const airCut = Math.max(260, Math.min(vt === 'bus' ? 950 : 1850, (vt === 'bus' ? 950 : 1850) * Math.exp(-dist * 0.022)));
      v.engLP.frequency.setTargetAtTime(airCut, now, 0.05);

      const fade = Math.max(0, 1 - dist / 95);
      const volScale = vt === 'bus' ? 0.34 : vt === 'bike' ? 0.20 : 0.22;
      v.engGain.gain.setTargetAtTime(fade * volScale * (idle ? 0.22 : Math.min(1, 0.45 + spd / 16)), now, 0.05);

      // Pass-by tire/air whoosh (peaks sharply as vehicle passes close at speed!)
      const whooshVol = fade * fade * Math.min(1, spd / 14) * (vt === 'bus' ? 0.38 : 0.26);
      v.wBP.frequency.setTargetAtTime((480 + spd * 32) * doppler, now, 0.04);
      v.wGain.gain.setTargetAtTime(whooshVol, now, 0.05);
    }
  }
}



export { TrafficSpatialAudio };
