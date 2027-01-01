// Shared base for the procedural car and bike audio engines.
// Zero samples, zero dependencies. Ported from cek_open-world.html.
//
// This module holds everything the two engine families share: the Web Audio
// graph (synthesized firing-cycle loop, sub-order crank, intake, diesel
// clatter, turbo, limiter, overrun crackle, tire/pad/handbrake squeal, wind,
// road, gravel, impacts/glass/horn) plus the lifecycle/update/event machinery.
//
// The vehicle-specific bits live in the subclasses:
//   carAudio.js   — CarAudio:  i4 / smooth / diesel / v8 / v10 / v12 petrol & diesel cycles,
//                   car + truck horns
//   bikeAudio.js  — BikeAudio: thumping single-cylinder thumper, bike horn
//
// Subclasses provide ENGINE_CHARS / HORNS tables and DEFAULT_CHAR / DEFAULT_HORN.

const _vaClamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const _vaRnd = (a, b) => a + Math.random() * (b - a);

/** Per-engine-character tuning. Missing fields fall back to DEFAULT_TUNING. */
const DEFAULT_TUNING = {
  pitchMul: 1.0,      // playbackRate multiplier on top of fFire / 50
  subGain: 0.18,      // crank sub-order oscillator level
  subMul: 0.5,        // sub frequency = fFire * subMul
  lpBase: 310,        // engine lowpass: base + rpm * lpRpm + throttle * lpThr
  lpRpm: 0.30,
  lpThr: 1550,
  outBase: 0.5,       // e.out gain base (+ outLoad * load)
  outLoad: 0.5,
  turboBase: 1500,    // turbo oscillator base frequency
  minFire: 12,        // fFire floor (diesel runs lower)
  attackNoise: 0.13,  // cycle-buffer attack transient level
  shaperDrive: 0.5,   // waveshaper curve amount
  clatter: false,     // diesel clatter layer allowed
  crackle: true,      // overrun crackle allowed
};

function _tuningOf(K) {
  return K._t || (K._t = { ...DEFAULT_TUNING, ...(K.tuning || {}) });
}

class VehicleAudio {
  constructor(options = {}) {
    this._sharedCtx = options.context || null; // pass { context } so traffic vehicles share one AudioContext
    this.ctx = null;
    this.ready = false;
    this.muted = false;
    this._dop = 1; // doppler pitch multiplier, fed by setDistant()
    this.volumes = { master: 0.85, engine: 0.8, fx: 0.9, ambience: 0.6, ...options.volumes };
    this.fftSize = options.fftSize ?? 512;
    this.preset = null;
    this._cycleCache = {};
    this._rpmSmooth = 800;
    this._crackleAcc = 0;
    this._horn = null;
    this._locks = { squeal: 0, brake: 0, wind: 0 };
  }

  /* ---------- lifecycle ---------- */

  /** Must be called from a user gesture (click / keydown / pointerdown). */
  async unlock(preset) {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      return this.ready;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC && !this._sharedCtx) return false;

    const ctx = (this.ctx = this._sharedCtx || new AC({ latencyHint: 'interactive' }));

    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.volumes.master;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 20;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.16;

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = this.fftSize;
    this.analyser.smoothingTimeConstant = 0.78;
    this.frequencyData = new Uint8Array(this.analyser.frequencyBinCount);

    this.master.connect(comp);
    comp.connect(this.analyser);
    // Passby/positioning stage: air-absorption lowpass + distance gain + pan.
    // Identity by default, so the driven car is completely unaffected.
    this.airLP = ctx.createBiquadFilter();
    this.airLP.type = 'lowpass';
    this.airLP.frequency.value = 20000;
    this.airLP.Q.value = 0.5;
    this.distGain = ctx.createGain();
    this.distGain.gain.value = 1;
    this.distPan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    this.analyser.connect(this.airLP);
    this.airLP.connect(this.distGain);
    if (this.distPan) { this.distGain.connect(this.distPan); this.distPan.connect(ctx.destination); }
    else this.distGain.connect(ctx.destination);

    this.engineBus = ctx.createGain();
    this.engineBus.gain.value = this.volumes.engine;
    this.fxBus = ctx.createGain();
    this.fxBus.gain.value = this.volumes.fx;
    this.ambBus = ctx.createGain();
    this.ambBus.gain.value = this.volumes.ambience;
    this.engineBus.connect(this.master);
    this.fxBus.connect(this.master);
    this.ambBus.connect(this.master);

    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.noiseBuffer = nb;

    this._buildEngine();
    this._buildContinuousLayers();
    if (preset) this.setVehicle(preset);

    this.ready = true;
    return true;
  }

  setVehicle(preset) {
    this.preset = preset;
    if (!this.ready) return;
    const e = this._engine;
    const old = e.cycle;
    const src = this.ctx.createBufferSource();
    src.buffer = this._cycleBuffer(preset.engineChar);
    src.loop = true;
    src.connect(e.cycleGain);
    src.start();
    e.cycle = src;
    try {
      old.stop(this.ctx.currentTime + 0.06);
      old.onended = () => old.disconnect();
    } catch (_) {}
    e.shaper.curve = this._driveCurve(this._tuningFor(preset.engineChar).shaperDrive);
    if (this._horn) this.setHorn(false);
  }

  setVolumes(v) {
    Object.assign(this.volumes, v);
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.muted ? 0 : this.volumes.master, t, 0.05);
    this.engineBus.gain.setTargetAtTime(this.volumes.engine, t, 0.05);
    this.fxBus.gain.setTargetAtTime(this.volumes.fx, t, 0.05);
    this.ambBus.gain.setTargetAtTime(this.volumes.ambience, t, 0.05);
  }

  // Silence or restore all continuous voices that should live inside the cab only.
  // (Used when the ridden vehicle is exited: the dedicated engine bus goes quiet so
  // the surround/passby system can voice the idling car instead.)
  setCabinSilent(silent) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this.ambBus.gain.setTargetAtTime(silent ? 0 : this.volumes.ambience, t, 0.1);
  }

  // Traffic/passby positioning: level, air-absorption cutoff, stereo pan, doppler pitch
  setDistant(level = 1, cutoff = 20000, pan = 0, dop = 1) {
    if (!this.ready || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.distGain.gain.setTargetAtTime(Math.max(0, Math.min(1, level)), now, 0.06);
    this.airLP.frequency.setTargetAtTime(Math.max(200, Math.min(20000, cutoff)), now, 0.06);
    if (this.distPan) this.distPan.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), now, 0.06);
    this._dop = Math.max(0.5, Math.min(2, dop));
  }

  setMuted(m) {
    this.muted = m;
    if (this.ready)
      this.master.gain.setTargetAtTime(m ? 0 : this.volumes.master, this.ctx.currentTime, 0.05);
  }

  // Fade just the engine path in/out (fx bus stays live for the crank/stop one-shots)
  setActive(active) {
    if (!this.ready) return;
    this.engineBus.gain.setTargetAtTime(active ? this.volumes.engine : 0, this.ctx.currentTime, 0.12);
  }

  // Cranking over then catching. Returns seconds until the engine fires.
  triggerStart() {
    if (!this.ready) return 0;
    const t0 = this.ctx.currentTime;
    this.starter();
    const v = this._voiceBus(1.4);
    this._tone(v, t0 + 0.52, 'sine', 52, 138, 0.42, 0.55); // catch thump
    this._noiseBurst(v, t0 + 0.52, 0.3, 'lowpass', 460, 1, 0.32);
    this._tone(v, t0 + 0.58, 'sawtooth', 60, 190, 0.34, 0.18); // revs flare as it catches
    return 0.85;
  }

  // Engine shudders to a halt
  triggerStop() {
    if (!this.ready) return;
    const t0 = this.ctx.currentTime;
    const v = this._voiceBus(1.3);
    [0, 0.17, 0.37, 0.62].forEach((at, i) => {
      this._tone(v, t0 + at, 'sine', 68 - i * 13, 42 - i * 8, 0.15, 0.42 - i * 0.1);
      this._noiseBurst(v, t0 + at, 0.11, 'lowpass', 380, 1, 0.26 - i * 0.06);
    });
    this._tone(v, t0 + 0.78, 'sine', 44, 30, 0.3, 0.1); // last dying shudder
  }

  suspend() {
    if (this.ctx && this.ctx.state === 'running') this.ctx.suspend();
  }
  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  getFrequencyData() {
    if (!this.ready) return null;
    this.analyser.getByteFrequencyData(this.frequencyData);
    return this.frequencyData;
  }

  // Stops every loop and oscillator and severs the graph from the destination.
  // A shared AudioContext (traffic voices) is left open.
  dispose() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    this.setHorn(false);
    const e = this._engine || {};
    const L = this._layers || {};
    [e.cycle, e.sub, e.turbo, e.turboVib, e.intake, e.clatter,
     L.squealOsc, L.vib,
     L.squeal && L.squeal.src, L.pad && L.pad.src, L.handScrub && L.handScrub.src,
     L.wind && L.wind.src, L.road && L.road.src, L.gravel && L.gravel.src]
      .forEach((n) => { try { if (n) n.stop(); } catch (_) {} });
    try { if (this.distGain) this.distGain.disconnect(); } catch (_) {}
    try { this.master.disconnect(); } catch (_) {}
    this.ready = false;
    this.ctx = null;
    if (!this._sharedCtx) { try { ctx.close(); } catch (_) {} }
    this._sharedCtx = null;
  }

  /* ---------- synthesis primitives ---------- */

  _cycleBuffer(char) {
    if (this._cycleCache[char]) return this._cycleCache[char];
    const ctx = this.ctx,
      sr = ctx.sampleRate;
    const baseF = 50,
      spacing = 1 / baseF,
      pulses = 4;
    const n = Math.floor(spacing * pulses * sr);
    const buf = ctx.createBuffer(1, n, sr);
    const d = buf.getChannelData(0);
    const chars = this.constructor.ENGINE_CHARS;
    const K = chars[char] || chars[this.constructor.DEFAULT_CHAR];
    const TUN = _tuningOf(K);

    for (let i = 0; i < n; i++) {
      const t = i / sr;
      let s = 0;
      for (let p = -1; p < pulses; p++) {
        const tp = t - p * spacing;
        if (tp < 0) continue;
        const alt = ((p % 2) + 2) % 2 ? K.alt : 1;
        const env = Math.exp(-tp / (spacing * K.decay));
        let w = 0;
        for (let k = 0; k < K.harm.length; k++) {
          w += K.harm[k] * Math.sin(2 * Math.PI * (k + 1) * (K.fund || 82) * tp);
        }
        s += alt * env * w * 0.25;
        if (tp < K.attack) {
          s += (Math.random() * 2 - 1) * TUN.attackNoise * (1 - tp / K.attack);
        }
      }
      d[i] = Math.tanh(s * K.drive);
    }
    this._cycleCache[char] = buf;
    return buf;
  }

  _tuningFor(char) {
    const chars = this.constructor.ENGINE_CHARS;
    const K = chars[char] || chars[this.constructor.DEFAULT_CHAR];
    return _tuningOf(K);
  }

  _driveCurve(amount) {
    const n = 1024,
      c = new Float32Array(n);
    const k = 1 + amount * 14,
      tk = Math.tanh(k);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      c[i] = Math.tanh(k * x) / tk;
    }
    return c;
  }

  _noiseLoop() {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noiseBuffer;
    s.loop = true;
    s.start();
    return s;
  }

  _voiceBus(lifetime, bus = this.fxBus) {
    const g = this.ctx.createGain();
    g.connect(bus);
    setTimeout(
      () => {
        try {
          g.disconnect();
        } catch (_) {}
      },
      (lifetime + 0.4) * 1000
    );
    return g;
  }

  _tone(dest, t0, type, f0, f1, dur, peak) {
    const ctx = this.ctx;
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(20, f0), t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }

  _noiseBurst(dest, t0, dur, filterType, freq, q, peak, freqEnd) {
    const ctx = this.ctx;
    const s = ctx.createBufferSource();
    s.buffer = this.noiseBuffer;
    s.loop = true;
    s.playbackRate.value = _vaRnd(0.9, 1.1);
    const f = ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.setValueAtTime(freq, t0);
    f.Q.value = q;
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f);
    f.connect(g);
    g.connect(dest);
    s.start(t0, Math.random());
    s.stop(t0 + dur + 0.05);
    s.onended = () => {
      s.disconnect();
      f.disconnect();
      g.disconnect();
    };
  }

  /* ---------- graph construction ---------- */

  _buildEngine() {
    const ctx = this.ctx,
      e = (this._engine = {});

    e.cycle = ctx.createBufferSource();
    e.cycle.buffer = this._cycleBuffer(this.constructor.DEFAULT_CHAR);
    e.cycle.loop = true;
    e.cycleGain = ctx.createGain();
    e.cycleGain.gain.value = 0.9;

    e.sub = ctx.createOscillator();
    e.sub.type = 'sawtooth';
    e.sub.frequency.value = 30;
    e.subGain = ctx.createGain();
    e.subGain.gain.value = 0.24;
    e.subLP = ctx.createBiquadFilter();
    e.subLP.type = 'lowpass';
    e.subLP.frequency.value = 220;

    e.mix = ctx.createGain();
    e.shaper = ctx.createWaveShaper();
    e.shaper.curve = this._driveCurve(0.5);
    e.shaper.oversample = '2x';
    e.lp = ctx.createBiquadFilter();
    e.lp.type = 'lowpass';
    e.lp.frequency.value = 800;
    e.lp.Q.value = 0.8;
    e.out = ctx.createGain();
    e.out.gain.value = 0;

    e.cycle.connect(e.cycleGain);
    e.cycleGain.connect(e.mix);
    e.sub.connect(e.subGain);
    e.subGain.connect(e.subLP);
    e.subLP.connect(e.mix);
    e.mix.connect(e.shaper);
    e.shaper.connect(e.lp);
    e.lp.connect(e.out);
    e.out.connect(this.engineBus);

    e.intake = this._noiseLoop();
    e.intakeBP = ctx.createBiquadFilter();
    e.intakeBP.type = 'bandpass';
    e.intakeBP.Q.value = 1.2;
    e.intakeGain = ctx.createGain();
    e.intakeGain.gain.value = 0;
    e.intake.connect(e.intakeBP);
    e.intakeBP.connect(e.intakeGain);
    e.intakeGain.connect(this.engineBus);

    e.clatter = this._noiseLoop();
    e.clatterBP = ctx.createBiquadFilter();
    e.clatterBP.type = 'bandpass';
    e.clatterBP.frequency.value = 1700;
    e.clatterBP.Q.value = 2.5;
    e.clatterGain = ctx.createGain();
    e.clatterGain.gain.value = 0;
    e.clatter.connect(e.clatterBP);
    e.clatterBP.connect(e.clatterGain);
    e.clatterGain.connect(this.engineBus);

    e.turbo = ctx.createOscillator();
    e.turbo.type = 'triangle';
    e.turbo.frequency.value = 1800;
    e.turboGain = ctx.createGain();
    e.turboGain.gain.value = 0;
    e.turboVib = ctx.createOscillator();
    e.turboVib.frequency.value = 6;
    e.turboVibGain = ctx.createGain();
    e.turboVibGain.gain.value = 25;
    e.turboVib.connect(e.turboVibGain);
    e.turboVibGain.connect(e.turbo.frequency);
    e.turbo.connect(e.turboGain);
    e.turboGain.connect(this.engineBus);

    e.cycle.start();
    e.sub.start();
    e.turbo.start();
    e.turboVib.start();
  }

  _buildContinuousLayers() {
    const ctx = this.ctx,
      L = (this._layers = {});
    const mk = (type, freq, q, bus) => {
      const src = this._noiseLoop();
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = 0;
      src.connect(f);
      f.connect(g);
      g.connect(bus);
      return { src, f, g };
    };

    L.squeal = mk('bandpass', 1150, 8, this.fxBus);
    L.squealOsc = ctx.createOscillator();
    L.squealOsc.type = 'sine';
    L.squealOsc.frequency.value = 1240;
    L.squealOscGain = ctx.createGain();
    L.squealOscGain.gain.value = 0;
    L.vib = ctx.createOscillator();
    L.vib.frequency.value = 7;
    L.vibGain = ctx.createGain();
    L.vibGain.gain.value = 35;
    L.vib.connect(L.vibGain);
    L.vibGain.connect(L.squealOsc.frequency);
    L.squealOsc.connect(L.squealOscGain);
    L.squealOscGain.connect(this.fxBus);
    L.squealOsc.start();
    L.vib.start();

    L.pad = mk('bandpass', 2620, 18, this.fxBus);
    L.handScrub = mk('bandpass', 420, 2.2, this.fxBus);
    L.wind = mk('lowpass', 500, 0.7, this.fxBus);
    L.road = mk('lowpass', 130, 0.7, this.fxBus);
    L.gravel = mk('bandpass', 900, 0.8, this.fxBus);
  }

  /* ---------- per-frame update ---------- */

  update(t, dt) {
    if (!this.ready) return;
    const ctx = this.ctx,
      now = ctx.currentTime;
    const e = this._engine,
      L = this._layers;
    const p = this.preset || t;
    const T = 0.05;

    // Airborne: the engine unloads, so a pinned throttle revs toward the redline
    // on the audio side (physics rpm tracks ground speed and stays flat mid-air).
    const airborne = !!t.airborne;
    this._airRev = this._airRev || 0;
    const airTarget = airborne ? Math.min(1, Math.max(0, t.throttle || 0)) : 0;
    this._airRev += (airTarget - this._airRev) * Math.min(1, dt * 3.0);
    this._rpmSmooth += (t.rpm - this._rpmSmooth) * Math.min(1, dt * 14);
    const rpm = this._rpmSmooth;
    const redline = p.redline ?? t.redline;
    const rpmEff = Math.min(redline, rpm + this._airRev * Math.max(0, redline - rpm) * 0.6);
    const cyl = p.cylinders ?? t.cylinders;
    const char = p.engineChar ?? t.engineChar;
    const TN = this._tuningFor(char);
    const dop = this._dop || 1;
    const fFire = Math.max(TN.minFire, ((rpmEff / 60) * cyl) / 2) * dop;
    const load = t.throttle * 0.7 + t.boost * 0.3;

    /* engine */
    const misfire = t.damage > 40 && Math.random() < (dt * (t.damage - 40)) / 22 ? 0.25 : 1;
    const powerLoss = 1 - _vaClamp((t.damage - 55) / 100, 0, 0.5);
    let gate = 1;
    if (rpm > redline - 110) gate = Math.floor(now * 26) % 2 ? 0.25 : 1;

    const pitchMul = TN.pitchMul;
    e.cycle.playbackRate.setTargetAtTime(Math.max(0.28, Math.min(22, (fFire / 50) * pitchMul)), now, 0.035);
    e.subGain.gain.setTargetAtTime(TN.subGain, now, 0.08);
    e.sub.frequency.setTargetAtTime(Math.max(14, fFire * TN.subMul), now, T);
    e.lp.frequency.setTargetAtTime(TN.lpBase + rpmEff * TN.lpRpm + t.throttle * TN.lpThr, now, T);
    e.out.gain.setTargetAtTime(
      t.engineOn ? (TN.outBase + TN.outLoad * load) * gate * misfire * powerLoss : 0,
      now,
      0.03
    );

    e.intakeBP.frequency.setTargetAtTime(500 + rpmEff * 0.5, now, T);
    e.intakeGain.gain.setTargetAtTime(
      t.engineOn ? t.throttle * 0.13 * (0.3 + (0.7 * rpm) / redline) : 0,
      now,
      T
    );

    e.clatterGain.gain.setTargetAtTime(
      t.engineOn && TN.clatter ? 0.16 + load * 0.22 : 0,
      now,
      0.06
    );

    e.turbo.frequency.setTargetAtTime(
      (TN.turboBase + t.boost * 3400 + rpm * 0.07) * dop,
      now,
      T
    );
    e.turboGain.gain.setTargetAtTime(
      t.engineOn ? t.boost * (0.35 + t.throttle * 0.65) * 0.05 : 0,
      now,
      T
    );

    /* overrun crackle */
    if (t.engineOn && t.throttle < 0.08 && rpm > redline * 0.45 && TN.crackle) {
      this._crackleAcc += dt * (rpm / 1000) * 0.9;
      while (this._crackleAcc > 1) {
        this._crackleAcc -= 1;
        if (Math.random() < 0.6) this.backfire(_vaRnd(0.1, 0.28));
      }
    } else this._crackleAcc = 0;

    /* tires */
    if (now > this._locks.squeal) {
      const g =
        (airborne ? 0 : 1) *
        _vaClamp((t.slip - 2.2) / 9, 0, 1) * Math.min(1, t.speed / 5) * (t.handbrake ? 0.6 : 1);
      L.squeal.g.gain.setTargetAtTime(g * 0.62, now, 0.05);
      L.squealOscGain.gain.setTargetAtTime(g * 0.16, now, 0.05);
      L.squeal.f.frequency.setTargetAtTime(1000 + g * 450 + t.speed * 4, now, 0.1);
    }

    /* brake pad squeal — strongest at low speed, high pedal */
    if (now > this._locks.brake) {
      const g =
        (airborne ? 0 : 1) *
        t.brake *
        Math.max(0, 1 - t.speed / 22) *
        Math.min(1, t.speed / 3) *
        (1 - t.handbrake * 0.6);
      L.pad.g.gain.setTargetAtTime(g * 0.085, now, 0.08);
    }

    /* handbrake rear-lock scrub */
    L.handScrub.g.gain.setTargetAtTime(!airborne && t.handbrake ? Math.min(1, t.speed / 9) * 0.45 : 0, now, 0.05);
    L.handScrub.f.frequency.setTargetAtTime(340 + t.speed * 7, now, 0.12);

    /* wind & road */
    if (now > this._locks.wind) {
      L.wind.g.gain.setTargetAtTime(Math.min(1, (t.speed / 70) ** 2) * 0.26, now, 0.12);
      L.wind.f.frequency.setTargetAtTime(400 + t.speed * 24, now, 0.12);
    }
    L.road.g.gain.setTargetAtTime(
      airborne ? 0 : Math.min(1, t.speed / 60) * 0.16 * (0.4 + t.roughness),
      now,
      0.12
    );
    L.gravel.g.gain.setTargetAtTime(
      !airborne && t.roughness > 0.5 ? Math.min(1, t.speed / 22) * 0.3 * t.roughness : 0,
      now,
      0.12
    );
  }

  /** Feed physics.drainEvents() straight in. */
  handleEvents(events) {
    if (!this.ready) return;
    for (const ev of events) {
      switch (ev.type) {
        case 'shift':
          this.shift();
          break;
        case 'blowoff':
          this.blowOff(ev.boost);
          break;
        case 'start':
          this.starter();
          break;
        case 'handbrake':
          this.handbrake(ev.engaged, ev.air);
          break;
        case 'impact':
          this.impact(ev.power, true);
          break;
        case 'repair':
          this.repair();
          break;
      }
    }
  }

  /* ---------- one-shots ---------- */

  starter() {
    if (!this.ready) return;
    const t0 = this.ctx.currentTime,
      v = this._voiceBus(1);
    this._tone(v, t0, 'sawtooth', 70, 175, 0.45, 0.15);
    this._noiseBurst(v, t0, 0.42, 'bandpass', 320, 2, 0.11);
  }

  shift() {
    if (!this.ready) return;
    const t0 = this.ctx.currentTime,
      v = this._voiceBus(0.5);
    this._noiseBurst(v, t0, 0.045, 'highpass', 1800, 1, 0.16);
    this._tone(v, t0, 'square', 190, 120, 0.06, 0.09);
  }

  blowOff(boost = 0.6) {
    if (!this.ready) return;
    const v = this._voiceBus(0.7);
    this._noiseBurst(
      v,
      this.ctx.currentTime,
      0.3,
      'bandpass',
      4200,
      2.5,
      0.3 * Math.min(1, boost),
      1300
    );
  }

  backfire(power = 0.2) {
    if (!this.ready) return;
    const t0 = this.ctx.currentTime,
      v = this._voiceBus(0.5);
    this._noiseBurst(v, t0, 0.07, 'lowpass', 900, 1, 0.5 * power);
    this._tone(v, t0, 'sine', 90, 55, 0.09, 0.3 * power);
  }

  handbrake(engaged, air = false) {
    if (!this.ready) return;
    const t0 = this.ctx.currentTime,
      v = this._voiceBus(1.4);
    if (engaged) {
      for (let i = 0; i < 5; i++) {
        const tt = t0 + i * 0.036;
        this._noiseBurst(v, tt, 0.02, 'highpass', 2600, 1, 0.2);
        this._tone(v, tt, 'square', 1400, 900, 0.02, 0.05);
      }
      this._tone(v, t0 + 0.02, 'sawtooth', 180, 90, 0.22, 0.05);
    } else {
      this._noiseBurst(v, t0, 0.05, 'highpass', 1500, 1, 0.16);
      this._tone(v, t0, 'square', 220, 140, 0.07, 0.08);
    }
    if (air)
      this._noiseBurst(
        v,
        t0 + (engaged ? 0.1 : 0.02),
        engaged ? 0.5 : 0.75,
        'highpass',
        5200,
        0.8,
        engaged ? 0.16 : 0.3,
        1400
      );
  }

  airRelease() {
    if (!this.ready) return;
    const v = this._voiceBus(1.2);
    this._noiseBurst(v, this.ctx.currentTime, 0.7, 'highpass', 5000, 0.8, 0.26, 1200);
  }

  bump(power = 0.6) {
    if (!this.ready) return;
    const t0 = this.ctx.currentTime,
      v = this._voiceBus(0.7);
    this._tone(v, t0, 'sine', 110, 48, 0.18, 0.5 * power);
    this._noiseBurst(v, t0, 0.1, 'lowpass', 600, 1, 0.28 * power);
    this._tone(v, t0 + 0.02, 'triangle', 260, 180, 0.1, 0.06 * power);
  }

  impact(power = 0.7, withGlass = true) {
    if (!this.ready) return;
    power = _vaClamp(power, 0.08, 1.2);
    const ctx = this.ctx,
      t0 = ctx.currentTime,
      v = this._voiceBus(2);

    this._tone(v, t0, 'sine', 140, 42, 0.22, 0.9 * power);
    this._noiseBurst(v, t0, 0.14, 'lowpass', 380, 0.7, 0.7 * power);

    const base = _vaRnd(160, 320);
    [1, 2.76, 5.4, 8.93].forEach((ratio, i) => {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = base * ratio * _vaRnd(0.99, 1.01);
      const dec = _vaRnd(0.4, 1.1);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime((0.13 * power) / (i * 0.6 + 1), t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dec);
      o.connect(g);
      g.connect(v);
      o.start(t0);
      o.stop(t0 + dec + 0.05);
      o.onended = () => {
        o.disconnect();
        g.disconnect();
      };
    });

    for (let i = 0; i < 3; i++) {
      this._noiseBurst(
        v,
        t0 + Math.random() * 0.08,
        0.06,
        'bandpass',
        _vaRnd(700, 1900),
        3,
        0.22 * power
      );
    }
    if (withGlass && power > 0.6) this.glass(power * 0.85, t0 + 0.03, v);
  }

  glass(power = 0.8, t0 = null, dest = null) {
    if (!this.ready) return;
    const ctx = this.ctx;
    t0 = t0 ?? ctx.currentTime;
    const v = dest || this._voiceBus(1.2);
    for (let i = 0; i < 12; i++) {
      const tt = t0 + Math.random() * 0.18,
        dec = _vaRnd(0.12, 0.32);
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = _vaRnd(2400, 7200);
      g.gain.setValueAtTime(0.0001, tt);
      g.gain.linearRampToValueAtTime(0.05 * power, tt + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, tt + dec);
      o.connect(g);
      g.connect(v);
      o.start(tt);
      o.stop(tt + dec + 0.05);
      o.onended = () => {
        o.disconnect();
        g.disconnect();
      };
    }
  }

  bonk(power = 0.8) {
    if (!this.ready) return;
    const ctx = this.ctx,
      t0 = ctx.currentTime,
      v = this._voiceBus(0.6);
    const base = _vaRnd(220, 280);
    [1, 2.13, 3.41].forEach((r, i) => {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = base * r;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime((0.22 * power) / (i + 1), t0 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
      o.connect(g);
      g.connect(v);
      o.start(t0);
      o.stop(t0 + 0.25);
      o.onended = () => {
        o.disconnect();
        g.disconnect();
      };
    });
    this._noiseBurst(v, t0, 0.05, 'highpass', 900, 1, 0.15 * power);
  }

  repair() {
    if (!this.ready) return;
    const t0 = this.ctx.currentTime,
      v = this._voiceBus(1.6);
    for (let i = 0; i < 7; i++) {
      this._noiseBurst(v, t0 + i * 0.09, 0.03, 'bandpass', _vaRnd(1800, 3600), 4, 0.13);
    }
    this._tone(v, t0 + 0.7, 'sine', 660, 990, 0.3, 0.09);
    this._tone(v, t0 + 0.78, 'sine', 990, 1320, 0.32, 0.06);
  }

  /* ---------- sustained horn ---------- */

  setHorn(on, kind = null) {
    if (!this.ready) return;
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    const horns = this.constructor.HORNS;
    const key = kind || this.preset?.horn || this.constructor.DEFAULT_HORN;
    if (on) {
      if (this._horn) return;
      const ctx = this.ctx,
        t0 = ctx.currentTime;
      const cfg = horns[key] || horns[this.constructor.DEFAULT_HORN];

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.connect(this.fxBus);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = cfg.lp;
      lp.connect(g);

      const nodes = [];
      cfg.freqs.forEach((f, i) => {
        const o = ctx.createOscillator();
        o.type = cfg.type;
        o.frequency.value = f;
        const og = ctx.createGain();
        og.gain.value = 1 / (i + 1.2);
        o.connect(og);
        og.connect(lp);
        o.start(t0);
        nodes.push({ src: o, gain: og });
      });

      if (cfg.breath) {
        const n = this._noiseLoop();
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 900;
        bp.Q.value = 1.2;
        const ng = ctx.createGain();
        ng.gain.value = 0.1;
        n.connect(bp);
        bp.connect(ng);
        ng.connect(lp);
        nodes.push({ src: n, gain: ng, extra: [bp] });
      }

      const trem = ctx.createOscillator();
      trem.frequency.value = cfg.trem;
      const tg = ctx.createGain();
      tg.gain.value = cfg.peak * 0.18;
      trem.connect(tg);
      tg.connect(g.gain);
      trem.start(t0);

      g.gain.linearRampToValueAtTime(cfg.peak, t0 + cfg.attack);
      this._horn = { g, lp, nodes, trem, tg, air: key === 'bus' };
    } else {
      const H = this._horn;
      if (!H) return;
      this._horn = null;
      const ctx = this.ctx,
        t0 = ctx.currentTime;
      H.g.gain.cancelScheduledValues(t0);
      H.g.gain.setValueAtTime(H.g.gain.value, t0);
      H.g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
      H.nodes.forEach(n => {
        try {
          n.src.stop(t0 + 0.14);
        } catch (_) {}
        n.src.onended = () => {
          try {
            n.src.disconnect();
            n.gain.disconnect();
            (n.extra || []).forEach(x => x.disconnect());
          } catch (_) {}
        };
      });
      try {
        H.trem.stop(t0 + 0.14);
        H.trem.onended = () => {
          H.trem.disconnect();
          H.tg.disconnect();
        };
      } catch (_) {}
      if (H.air) {
        const v = this._voiceBus(0.8);
        this._noiseBurst(v, t0 + 0.03, 0.35, 'highpass', 4200, 0.8, 0.14, 1500);
      }
      setTimeout(() => {
        try {
          H.g.disconnect();
          H.lp.disconnect();
        } catch (_) {}
      }, 400);
    }
  }

  /* ---------- demo overrides (for UI audition buttons) ---------- */

  demoSqueal(dur = 2.2) {
    if (!this.ready) return;
    const n = this.ctx.currentTime,
      L = this._layers;
    this._locks.squeal = n + dur + 0.2;
    L.squeal.g.gain.setTargetAtTime(0.5, n, 0.1);
    L.squealOscGain.gain.setTargetAtTime(0.11, n, 0.1);
    L.squeal.g.gain.setTargetAtTime(0, n + dur * 0.8, 0.2);
    L.squealOscGain.gain.setTargetAtTime(0, n + dur * 0.8, 0.2);
  }

  demoPadSqueal(dur = 1.8) {
    if (!this.ready) return;
    const n = this.ctx.currentTime,
      L = this._layers;
    this._locks.brake = n + dur + 0.2;
    L.pad.g.gain.setTargetAtTime(0.13, n, 0.08);
    L.pad.g.gain.setTargetAtTime(0, n + dur * 0.78, 0.15);
  }

  demoWind(dur = 2.4) {
    if (!this.ready) return;
    const n = this.ctx.currentTime,
      L = this._layers;
    this._locks.wind = n + dur + 0.2;
    L.wind.g.gain.setTargetAtTime(0.4, n, 0.5);
    L.wind.f.frequency.setTargetAtTime(2600, n, 0.6);
    L.wind.g.gain.setTargetAtTime(0, n + dur * 0.75, 0.3);
  }
}



export { VehicleAudio };
