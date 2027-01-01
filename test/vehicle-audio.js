/**
 * Procedural vehicle audio — Web Audio API, zero samples, zero dependencies.
 *
 * Engine   : synthesized firing-cycle loop, rate = f_fire / 50
 *            f_fire = RPM/60 * cylinders/2   (four-stroke)
 * Layers   : crank sub-order, intake, diesel clatter, turbo, limiter, overrun
 * FX       : tire squeal, pad squeal, handbrake ratchet + scrub, air vent,
 *            wind, road rumble, gravel, impacts (modal metal + glass), horn
 */

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (a, b) => a + Math.random() * (b - a);

const ENGINE_CHARS = {
  thump: {
    decay: 0.85,
    harm: [1, 0.5, 0.28, 0.16, 0.09, 0.05],
    attack: 0.0016,
    alt: 0.72,
    drive: 1.6,
  },
  i4: { decay: 0.5, harm: [1, 0.72, 0.5, 0.42, 0.3, 0.22], attack: 0.002, alt: 1.0, drive: 1.4 },
  smooth: {
    decay: 0.42,
    harm: [1, 0.55, 0.32, 0.2, 0.12, 0.07],
    attack: 0.0024,
    alt: 1.0,
    drive: 1.1,
  },
  diesel: {
    decay: 0.36,
    harm: [1, 0.9, 0.62, 0.5, 0.34, 0.24],
    attack: 0.0009,
    alt: 0.9,
    drive: 2.0,
  },
  v8: { decay: 0.42, harm: [1, 0.85, 0.35, 0.5, 0.2, 0.12], attack: 0.002, alt: 0.8, drive: 1.5 },
  v10: { decay: 0.33, harm: [1, 0.6, 0.3, 0.18, 0.1, 0.06], attack: 0.002, alt: 0.85, drive: 1.4 },
  v12: {
    decay: 0.27,
    harm: [1, 0.45, 0.22, 0.12, 0.07, 0.04],
    attack: 0.0022,
    alt: 1.0,
    drive: 1.2,
  },
};

const HORNS = {
  bike: { freqs: [430, 861], type: 'square', lp: 2200, peak: 0.13, trem: 12, attack: 0.02 },
  hatch: { freqs: [400, 505], type: 'sawtooth', lp: 1900, peak: 0.17, trem: 5, attack: 0.02 },
  sedan: { freqs: [370, 466, 554], type: 'sawtooth', lp: 1700, peak: 0.16, trem: 5, attack: 0.02 },
  bus: {
    freqs: [165, 220, 277],
    type: 'sawtooth',
    lp: 1250,
    peak: 0.26,
    trem: 4,
    attack: 0.07,
    breath: true,
  },
};

export class VehicleAudio {
  constructor(options = {}) {
    this.ctx = null;
    this.ready = false;
    this.muted = false;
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
    if (!AC) return false;

    const ctx = (this.ctx = new AC({ latencyHint: 'interactive' }));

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
    this.analyser.connect(ctx.destination);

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
    e.shaper.curve = this._driveCurve(preset.engineChar === 'diesel' ? 0.75 : 0.5);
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

  setMuted(m) {
    this.muted = m;
    if (this.ready)
      this.master.gain.setTargetAtTime(m ? 0 : this.volumes.master, this.ctx.currentTime, 0.05);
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

  dispose() {
    if (!this.ctx) return;
    this.setHorn(false);
    try {
      this.ctx.close();
    } catch (_) {}
    this.ctx = null;
    this.ready = false;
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
    const K = ENGINE_CHARS[char] || ENGINE_CHARS.i4;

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
          w += K.harm[k] * Math.sin(2 * Math.PI * (k + 1) * 82 * tp);
        }
        s += alt * env * w * 0.25;
        if (tp < K.attack) {
          s += (Math.random() * 2 - 1) * (char === 'diesel' ? 0.3 : 0.13) * (1 - tp / K.attack);
        }
      }
      d[i] = Math.tanh(s * K.drive);
    }
    this._cycleCache[char] = buf;
    return buf;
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
    s.playbackRate.value = rnd(0.9, 1.1);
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
    e.cycle.buffer = this._cycleBuffer('i4');
    e.cycle.loop = true;
    e.cycleGain = ctx.createGain();
    e.cycleGain.gain.value = 0.9;

    e.sub = ctx.createOscillator();
    e.sub.type = 'sawtooth';
    e.sub.frequency.value = 30;
    e.subGain = ctx.createGain();
    e.subGain.gain.value = 0.18;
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

    this._rpmSmooth += (t.rpm - this._rpmSmooth) * Math.min(1, dt * 14);
    const rpm = this._rpmSmooth;
    const redline = p.redline ?? t.redline;
    const cyl = p.cylinders ?? t.cylinders;
    const char = p.engineChar ?? t.engineChar;
    const fFire = Math.max(14, ((rpm / 60) * cyl) / 2);
    const load = t.throttle * 0.7 + t.boost * 0.3;

    /* engine */
    const misfire = t.damage > 40 && Math.random() < (dt * (t.damage - 40)) / 22 ? 0.25 : 1;
    const powerLoss = 1 - clamp((t.damage - 55) / 100, 0, 0.5);
    let gate = 1;
    if (rpm > redline - 110) gate = Math.floor(now * 26) % 2 ? 0.25 : 1;

    e.cycle.playbackRate.setTargetAtTime(Math.min(22, fFire / 50), now, 0.04);
    e.sub.frequency.setTargetAtTime(Math.max(18, fFire * 0.5), now, T);
    e.lp.frequency.setTargetAtTime(
      (char === 'diesel' ? 260 : 340) + rpm * 0.3 + t.throttle * 1700,
      now,
      T
    );
    e.out.gain.setTargetAtTime(
      t.engineOn ? (0.5 + 0.5 * load) * gate * misfire * powerLoss : 0,
      now,
      0.03
    );

    e.intakeBP.frequency.setTargetAtTime(500 + rpm * 0.5, now, T);
    e.intakeGain.gain.setTargetAtTime(
      t.engineOn ? t.throttle * 0.13 * (0.3 + (0.7 * rpm) / redline) : 0,
      now,
      T
    );

    e.clatterGain.gain.setTargetAtTime(
      t.engineOn && char === 'diesel' ? 0.05 + load * 0.11 : 0,
      now,
      0.06
    );

    e.turbo.frequency.setTargetAtTime(
      (char === 'diesel' ? 1100 : 1500) + t.boost * 3400 + rpm * 0.07,
      now,
      T
    );
    e.turboGain.gain.setTargetAtTime(
      t.engineOn ? t.boost * (0.35 + t.throttle * 0.65) * 0.05 : 0,
      now,
      T
    );

    /* overrun crackle */
    if (t.engineOn && t.throttle < 0.08 && rpm > redline * 0.45 && char !== 'diesel') {
      this._crackleAcc += dt * (rpm / 1000) * 0.9;
      while (this._crackleAcc > 1) {
        this._crackleAcc -= 1;
        if (Math.random() < 0.6) this.backfire(rnd(0.1, 0.28));
      }
    } else this._crackleAcc = 0;

    /* tires */
    if (now > this._locks.squeal) {
      const g =
        clamp((t.slip - 2.2) / 9, 0, 1) * Math.min(1, t.speed / 5) * (t.handbrake ? 0.6 : 1);
      L.squeal.g.gain.setTargetAtTime(g * 0.5, now, 0.09);
      L.squealOscGain.gain.setTargetAtTime(g * 0.1, now, 0.09);
      L.squeal.f.frequency.setTargetAtTime(1000 + g * 450 + t.speed * 4, now, 0.1);
    }

    /* brake pad squeal — strongest at low speed, high pedal */
    if (now > this._locks.brake) {
      const g =
        t.brake *
        Math.max(0, 1 - t.speed / 22) *
        Math.min(1, t.speed / 3) *
        (1 - t.handbrake * 0.6);
      L.pad.g.gain.setTargetAtTime(g * 0.085, now, 0.08);
    }

    /* handbrake rear-lock scrub */
    L.handScrub.g.gain.setTargetAtTime(t.handbrake ? Math.min(1, t.speed / 16) * 0.3 : 0, now, 0.1);
    L.handScrub.f.frequency.setTargetAtTime(340 + t.speed * 7, now, 0.12);

    /* wind & road */
    if (now > this._locks.wind) {
      L.wind.g.gain.setTargetAtTime(Math.min(1, (t.speed / 70) ** 2) * 0.26, now, 0.12);
      L.wind.f.frequency.setTargetAtTime(400 + t.speed * 24, now, 0.12);
    }
    L.road.g.gain.setTargetAtTime(
      Math.min(1, t.speed / 60) * 0.16 * (0.4 + t.roughness),
      now,
      0.12
    );
    L.gravel.g.gain.setTargetAtTime(
      t.roughness > 0.5 ? Math.min(1, t.speed / 22) * 0.3 * t.roughness : 0,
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
    power = clamp(power, 0.08, 1.2);
    const ctx = this.ctx,
      t0 = ctx.currentTime,
      v = this._voiceBus(2);

    this._tone(v, t0, 'sine', 140, 42, 0.22, 0.9 * power);
    this._noiseBurst(v, t0, 0.14, 'lowpass', 380, 0.7, 0.7 * power);

    const base = rnd(160, 320);
    [1, 2.76, 5.4, 8.93].forEach((ratio, i) => {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = base * ratio * rnd(0.99, 1.01);
      const dec = rnd(0.4, 1.1);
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
        rnd(700, 1900),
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
        dec = rnd(0.12, 0.32);
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = rnd(2400, 7200);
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
    const base = rnd(220, 280);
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
      this._noiseBurst(v, t0 + i * 0.09, 0.03, 'bandpass', rnd(1800, 3600), 4, 0.13);
    }
    this._tone(v, t0 + 0.7, 'sine', 660, 990, 0.3, 0.09);
    this._tone(v, t0 + 0.78, 'sine', 990, 1320, 0.32, 0.06);
  }

  /* ---------- sustained horn ---------- */

  setHorn(on, kind = null) {
    if (!this.ready) return;
    const key = kind || this.preset?.horn || 'hatch';
    if (on) {
      if (this._horn) return;
      const ctx = this.ctx,
        t0 = ctx.currentTime;
      const cfg = HORNS[key] || HORNS.hatch;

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
