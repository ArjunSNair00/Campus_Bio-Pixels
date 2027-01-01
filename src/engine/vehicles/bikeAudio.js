// Royal Enfield engine (modelled on a Classic 500 recording) + horn + full FX
// (tire/brake-pad/handbrake squeal & scrub, wind, road rumble, gravel, overrun
// crackle, shift/impact/glass/bonk/bump/repair one-shots). No dependencies.
// Needs AudioWorklet (https or localhost). Call start() from a click/keypress.

// Engine: fires generated combustion beats at any rpm.
// Must stay self-contained: its source is copied into the worklet.
export function createBulletDSP(sr, banks) {
  const LOUD = 0.95;
  const MAX = 3800; // top of automatic revs; the recording reaches about 3300
  const IDLE = banks[0].rpm;
  let rpm = 500,
    phase = 0.999,
    index = 0;
  const voices = [];

  function fire(throttle) {
    // blend the two recorded rev ranges either side of the current rpm
    let hi = banks.findIndex(b => b.rpm >= rpm);
    if (hi < 0) hi = banks.length - 1;
    const lo = Math.max(0, hi - 1);
    let mix =
      hi === lo ? 1 : Math.log(rpm / banks[lo].rpm) / Math.log(banks[hi].rpm / banks[lo].rpm);
    mix = Math.min(1, Math.max(0, mix));
    // mostly play beats in order, sometimes jump, so it never loops audibly
    index = Math.random() < 0.12 ? Math.floor(Math.random() * 1000) : index + 1;
    for (const v of voices) v.ending = true;
    for (const [bank, weight] of [
      [banks[lo], 1 - mix],
      [banks[hi], mix],
    ]) {
      if (weight < 0.01) continue;
      voices.push({
        data: bank.grains[index % bank.grains.length],
        pos: 0,
        step: (bank.sr / sr) * Math.pow(rpm / bank.rpm, 0.2), // slight pitch rise
        gain: weight * (0.9 + 0.2 * throttle),
        fade: 1,
        fadeStep: 1 / (0.006 * sr),
        ending: false,
      });
    }
  }

  return function render(out, throttle, rpmOverride) {
    const target = rpmOverride > 0 ? rpmOverride : IDLE + throttle * (MAX - IDLE);
    for (let i = 0; i < out.length; i++) {
      const lag = rpmOverride > 0 ? 0.08 : target > rpm ? 0.35 : 0.9;
      rpm += (target - rpm) / (lag * sr);
      phase += rpm / 120 / sr;
      if (phase >= 1) {
        phase -= 1;
        fire(throttle);
      }

      let s = 0;
      for (let j = voices.length - 1; j >= 0; j--) {
        const v = voices[j],
          k = v.pos | 0,
          f = v.pos - k;
        if (v.ending) v.fade -= v.fadeStep;
        if (k + 1 >= v.data.length || v.fade <= 0) {
          voices.splice(j, 1);
          continue;
        }
        s += (v.data[k] + (v.data[k + 1] - v.data[k]) * f) * v.gain * v.fade;
        v.pos += v.step;
      }
      s *= LOUD;
      const a = Math.abs(s); // soft limit only the loudest peaks
      out[i] = a < 0.8 ? s : Math.sign(s) * (0.8 + 0.2 * Math.tanh((a - 0.8) / 0.2));
    }
  };
}

// Rebuild each beat from numbers: decaying tones plus bursts of filtered noise.
function buildBanks(model = MODEL) {
  const bands = [
    [800, 2000],
    [2000, 4000],
    [4000, 8000],
  ];
  return model.map(({ rpm, sr, ov, beats }) => ({
    rpm,
    sr,
    grains: beats.map(({ n, atoms, noise }) => {
      const out = new Float32Array(n);
      for (let i = 0; i < atoms.length; i += 5) {
        const [f, start, tau, a, b] = atoms.slice(i, i + 5);
        const w = (2 * Math.PI * f) / sr;
        for (let m = 0; start + m < n; m++) {
          const env = Math.exp(-m / tau) * Math.min(1, m / 32) * Math.min(1, (n - start - m) / ov);
          out[start + m] += (env * (a * Math.cos(w * m) + b * Math.sin(w * m))) / 1e4;
        }
      }
      bands.forEach(([lo, hi], k) => {
        const f = Math.sqrt(lo * hi),
          w = (2 * Math.PI * f) / sr;
        const al = (Math.sin(w) * (hi - lo)) / (2 * f);
        const x = new Float32Array(n);
        let x1 = 0,
          x2 = 0,
          y1 = 0,
          y2 = 0,
          power = 0;
        for (let i = 0; i < n; i++) {
          const v = Math.random() * 2 - 1;
          const y = (al * (v - x2) + 2 * Math.cos(w) * y1 - (1 - al) * y2) / (1 + al);
          x2 = x1;
          x1 = v;
          y2 = y1;
          y1 = y;
          x[i] = y;
          power += y * y;
        }
        const unit = 1 / Math.sqrt(power / n),
          env = noise[k];
        for (let i = 0; i < n; i++) {
          const p = Math.max(0, i / 256 - 0.5),
            j = Math.min(env.length - 1, p | 0);
          const e = env[j] + ((env[j + 1] ?? env[j]) - env[j]) * (p - j);
          out[i] += ((x[i] * unit * e) / 1e4) * Math.min(1, i / ov, (n - i) / ov);
        }
      });
      return out;
    }),
  }));
}

const workletSource = () => `
const make = (${createBulletDSP.toString()});
class BulletProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'throttle', defaultValue: 0, minValue: 0, maxValue: 1, automationRate: 'k-rate' },
      { name: 'rpm', defaultValue: 0, minValue: 0, maxValue: 7000, automationRate: 'k-rate' },
    ];
  }
  constructor(options) {
    super();
    this.render = make(sampleRate, options.processorOptions.banks);
    this.alive = true;
    this.port.onmessage = () => { this.alive = false; };
  }
  process(inputs, outputs, p) {
    this.render(outputs[0][0], p.throttle[0], p.rpm[0]);
    return this.alive;
  }
}
registerProcessor('bullet-engine', BulletProcessor);`;

const loaded = new WeakMap();
function loadWorklet(ctx) {
  if (!loaded.has(ctx)) {
    const url = URL.createObjectURL(new Blob([workletSource()], { type: 'text/javascript' }));
    const job = ctx.audioWorklet
      .addModule(url)
      .catch(e => {
        loaded.delete(ctx);
        throw e;
      })
      .finally(() => URL.revokeObjectURL(url));
    loaded.set(ctx, job);
  }
  return loaded.get(ctx);
}

export class BikeAudio {
  constructor({ context, destination, volume, volumes } = {}) {
    this.ownsContext = !context;
    this.ctx = context || new AudioContext();
    this._sharedCtx = context || null;
    this.volumes = { master: 0.8, engine: 0.8, fx: 0.9, ambience: 0, ...(volumes || {}) };
    if (volume !== undefined) this.volumes.master = volume;
    this.muted = false;
    this._active = true;
    this._dop = 1;
    this.preset = null;
    this.ready = false;
    this._fx = null;
    this._noiseBuf = null;
    this._locks = { squeal: 0, brake: 0, wind: 0 };
    this._crackleAcc = 0;
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volumes.master;
    // Passby/positioning stage: air-absorption lowpass + distance gain + pan.
    // Identity by default (level 1, 20 kHz, centre, 1x pitch).
    this.distLP = this.ctx.createBiquadFilter();
    this.distLP.type = 'lowpass';
    this.distLP.frequency.value = 20000;
    this.distLP.Q.value = 0.5;
    this.distGain = this.ctx.createGain();
    this.distGain.gain.value = 1;
    this.distPan = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    const out = destination || this.ctx.destination;
    this.master.connect(this.distLP);
    this.distLP.connect(this.distGain);
    if (this.distPan) {
      this.distGain.connect(this.distPan);
      this.distPan.connect(out);
    } else this.distGain.connect(out);
    this.throttle = 0;
    this.rpm = 0; // 0 = simulate revs from throttle
    this.engine = null;
    this.horn = null;
    this.wanted = false;
    this.starting = null;
    this._buildFx();
  }

  // ---- VehicleAudio-compatible surface ----------------------------------
  // gameplay.js drives every drivable type through the same vAudio() pipeline
  // (cars, buses, autos, bikes), so this class exposes the same calls as
  // VehicleAudio/CarAudio on top of the Bullet-engine worklet.

  async unlock(preset) {
    if (preset) this.preset = preset;
    await this.start();
    this.ready = true;
    return true;
  }

  // The Classic 500 is the only engine character: accept and store the preset
  // so callers can read it back (horn/kind checks) without special-casing bikes.
  setVehicle(preset) {
    if (preset) this.preset = preset;
    return this;
  }

  setVolumes(v) {
    Object.assign(this.volumes, v);
    if (this.master)
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volumes.master, this.ctx.currentTime, 0.05);
    if (this._fx) this._fx.bus.gain.setTargetAtTime(this.volumes.fx, this.ctx.currentTime, 0.05);
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.master)
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volumes.master, this.ctx.currentTime, 0.05);
  }

  // Fade just the engine path in/out (fx bus stays live for the horn).
  setActive(active) {
    this._active = !!active;
    if (this.engineGain)
      this.engineGain.gain.setTargetAtTime(this._active ? this.volumes.engine : 0, this.ctx.currentTime, 0.12);
  }

  // Traffic/passby positioning: level, air-absorption cutoff, stereo pan, doppler pitch
  setDistant(level = 1, cutoff = 20000, pan = 0, dop = 1) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.distGain.gain.setTargetAtTime(Math.max(0, Math.min(1, level)), now, 0.06);
    this.distLP.frequency.setTargetAtTime(Math.max(200, Math.min(20000, cutoff)), now, 0.06);
    if (this.distPan) this.distPan.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), now, 0.06);
    this._dop = Math.max(0.5, Math.min(2, dop));
  }

  // Cranking over then catching. The Classic 500 lumps when it fires; no separate
  // starter one-shot, so this just guarantees the engine is turning. Fires in ~0.85s.
  triggerStart() {
    this._active = true;
    this.start();
    return 0.85;
  }

  // Engine shudders to a halt
  triggerStop() {
    this.setThrottle(0);
    this.stop();
  }

  setHorn(on, _kind) {
    if (on) this.hornStart();
    else this.hornStop();
  }

  // Per-frame telemetry from VehicleHandling.getTelemetry(): rpm/throttle/engineOn/...
  update(t, dt) {
    if (!this.ready) return;
    t = t || {};
    const on = t.engineOn !== false;
    if (this.engineGain) {
      const g = this._active && on ? this.volumes.engine : 0;
      this.engineGain.gain.setTargetAtTime(g, this.ctx.currentTime, 0.1);
    }
    this._updateFx(t, dt || 0);
    if (!on) {
      this.setThrottle(0);
      return;
    }
    this.setThrottle(t.throttle || 0);
    // Mid-air the engine unloads: a pinned throttle revs toward the redline
    // on the audio side (physics rpm tracks ground speed and stays flat).
    const adt = Math.min(0.1, Math.max(0.001, dt || 0.016));
    this._airRev = this._airRev || 0;
    const airTarget = t.airborne ? Math.min(1, Math.max(0, t.throttle || 0)) : 0;
    this._airRev += (airTarget - this._airRev) * Math.min(1, adt * 3.0);
    const r0 = t.rpm || 0, redline = t.redline || 6500;
    const rpmEff = Math.min(redline, r0 + this._airRev * Math.max(0, redline - r0) * 0.6);
    this.setRPM(rpmEff * (this._dop || 1));
  }

  /** Feed physics.drainEvents() straight in. */
  handleEvents(events) {
    if (!this.ready || !this._fx) return;
    for (const ev of events || []) {
      switch (ev.type) {
        case 'shift':
          this.shift();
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
        // 'blowoff': no turbo on a Classic 500 — nothing to vent
      }
    }
  }

  start() {
    this.wanted = true;
    if (this.engine) return Promise.resolve();
    if (this.starting) return this.starting;
    this.starting = (async () => {
      await this.ctx.resume();
      await loadWorklet(this.ctx);
      if (!this.wanted) return;
      this.engine = new AudioWorkletNode(this.ctx, 'bullet-engine', {
        numberOfInputs: 0,
        outputChannelCount: [1],
        processorOptions: { banks: buildBanks() },
      });
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = this._active ? this.volumes.engine : 0;
      this.engine.connect(this.engineGain).connect(this.master);
      this.setThrottle(this.throttle);
      this.setRPM(this.rpm);
    })().finally(() => {
      this.starting = null;
    });
    return this.starting;
  }

  stop() {
    this.wanted = false;
    const node = this.engine,
      gain = this.engineGain;
    if (!node) return;
    this.engine = null;
    gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    setTimeout(() => {
      node.port.postMessage('stop');
      node.disconnect();
      gain.disconnect();
    }, 400);
  }

  setThrottle(value) {
    this.throttle = Math.min(1, Math.max(0, value || 0));
    if (this.engine) this.engine.parameters.get('throttle').value = this.throttle;
  }

  // Use this if your game already computes rpm (gears etc). 0 hands control back.
  setRPM(value) {
    this.rpm = Math.max(0, value || 0);
    if (this.engine) this.engine.parameters.get('rpm').value = this.rpm;
  }

  setVolume(value) {
    this.master.gain.setTargetAtTime(value, this.ctx.currentTime, 0.02);
  }

  hornStart() {
    if (this.horn) return;
    this.ctx.resume();
    const ctx = this.ctx,
      t = ctx.currentTime;
    const gain = ctx.createGain(),
      filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2400;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
    filter.connect(gain).connect(this.master);
    const oscs = [520, 1040].map(f => {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.value = f;
      o.connect(filter);
      return o;
    });
    const lfo = ctx.createOscillator(),
      depth = ctx.createGain();
    lfo.frequency.value = 14;
    depth.gain.value = 0.025;
    lfo.connect(depth).connect(gain.gain);
    oscs.push(lfo);
    oscs.forEach(o => o.start(t));
    this.horn = { oscs, gain };
  }

  hornStop() {
    if (!this.horn) return;
    const { oscs, gain } = this.horn,
      t = this.ctx.currentTime;
    this.horn = null;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setTargetAtTime(0, t, 0.02);
    oscs.forEach(o => o.stop(t + 0.15));
  }

  honk(ms = 350) {
    this.hornStart();
    const mine = this.horn;
    setTimeout(() => {
      if (this.horn === mine) this.hornStop();
    }, ms);
  }


  /* ---------- FX: tire/brake/handbrake, wind, impacts, crackle ---------- */

  _buildFx() {
    const ctx = this.ctx;
    if (this._fx) return;
    // 2s of white noise, shared by every noise-based voice
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this._noiseBuf = nb;

    const fxBus = ctx.createGain();
    fxBus.gain.value = this.volumes.fx;
    fxBus.connect(this.master);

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

    const F = (this._fx = { bus: fxBus });
    F.squeal = mk('bandpass', 1150, 8, fxBus);
    F.squealOsc = ctx.createOscillator();
    F.squealOsc.type = 'sine';
    F.squealOsc.frequency.value = 1240;
    F.squealOscGain = ctx.createGain();
    F.squealOscGain.gain.value = 0;
    F.vib = ctx.createOscillator();
    F.vib.frequency.value = 7;
    F.vibGain = ctx.createGain();
    F.vibGain.gain.value = 35;
    F.vib.connect(F.vibGain);
    F.vibGain.connect(F.squealOsc.frequency);
    F.squealOsc.connect(F.squealOscGain);
    F.squealOscGain.connect(fxBus);
    F.squealOsc.start();
    F.vib.start();

    F.pad = mk('bandpass', 2620, 18, fxBus);
    F.handScrub = mk('bandpass', 420, 2.2, fxBus);
    F.wind = mk('lowpass', 500, 0.7, fxBus);
    F.road = mk('lowpass', 130, 0.7, fxBus);
    F.gravel = mk('bandpass', 900, 0.8, fxBus);
  }

  _noiseLoop() {
    const s = this.ctx.createBufferSource();
    s.buffer = this._noiseBuf;
    s.loop = true;
    s.start();
    return s;
  }

  _updateFx(t, dt) {
    const F = this._fx;
    if (!F) return;
    const now = this.ctx.currentTime;
    const T = 0.05;
    const speed = Math.abs(t.speed || 0);
    const slip = t.slip || 0;
    const brake = t.brake || 0;
    const hb = !!t.handbrake;
    const rough = t.roughness ?? 0.15;

    const airborne = !!t.airborne;
    // tires — strongest in a real slide, muffled while the handbrake holds them
    if (now > this._locks.squeal) {
      const g = (airborne ? 0 : 1) * _vaClamp((slip - 2.2) / 9, 0, 1) * Math.min(1, speed / 5) * (hb ? 0.6 : 1);
      F.squeal.g.gain.setTargetAtTime(g * 0.6, now, 0.05);
      F.squealOscGain.gain.setTargetAtTime(g * 0.15, now, 0.05);
      F.squeal.f.frequency.setTargetAtTime(1000 + g * 450 + speed * 4, now, 0.1);
    }

    // brake pad squeal — strongest at low speed, high pedal
    if (now > this._locks.brake) {
      const g = (airborne ? 0 : 1) * brake * Math.max(0, 1 - speed / 22) * Math.min(1, speed / 3) * (1 - (hb ? 1 : 0) * 0.6);
      F.pad.g.gain.setTargetAtTime(g * 0.085, now, 0.08);
    }

    // handbrake rear-lock scrub
    F.handScrub.g.gain.setTargetAtTime(!airborne && hb ? Math.min(1, speed / 9) * 0.4 : 0, now, 0.05);
    F.handScrub.f.frequency.setTargetAtTime(340 + speed * 7, now, 0.12);

    // wind (no cab on a bike, so it bites a little harder than a car) & road
    if (now > this._locks.wind) {
      F.wind.g.gain.setTargetAtTime(Math.min(1, (speed / 70) ** 2) * 0.3, now, 0.12);
      F.wind.f.frequency.setTargetAtTime(400 + speed * 24, now, 0.12);
    }
    F.road.g.gain.setTargetAtTime(airborne ? 0 : Math.min(1, speed / 60) * 0.16 * (0.4 + rough), now, 0.12);
    F.gravel.g.gain.setTargetAtTime(
      !airborne && rough > 0.5 ? Math.min(1, speed / 22) * 0.3 * rough : 0,
      now,
      0.12
    );

    // overrun popping — the Classic 500 barks when you shut the throttle
    const on = t.engineOn !== false;
    const rpm = t.rpm || 0;
    const redline = t.redline || 6500;
    if (on && (t.throttle || 0) < 0.08 && rpm > redline * 0.45) {
      this._crackleAcc += dt * (rpm / 1000) * 0.9;
      while (this._crackleAcc > 1) {
        this._crackleAcc -= 1;
        if (Math.random() < 0.6) this.backfire(_vaRnd(0.1, 0.28));
      }
    } else this._crackleAcc = 0;
  }

  /* ---- one-shots ---- */

  _voiceBus(lifetime, bus) {
    const g = this.ctx.createGain();
    g.connect(bus || this._fx.bus);
    setTimeout(() => {
      try {
        g.disconnect();
      } catch (_) {}
    }, (lifetime + 0.4) * 1000);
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
    s.buffer = this._noiseBuf;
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

  shift() {
    if (!this.ready) return;
    const t0 = this.ctx.currentTime,
      v = this._voiceBus(0.5);
    this._noiseBurst(v, t0, 0.045, 'highpass', 1800, 1, 0.16);
    this._tone(v, t0, 'square', 190, 120, 0.06, 0.09);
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

  backfire(power = 0.2) {
    if (!this.ready) return;
    const t0 = this.ctx.currentTime,
      v = this._voiceBus(0.5);
    this._noiseBurst(v, t0, 0.07, 'lowpass', 900, 1, 0.5 * power);
    this._tone(v, t0, 'sine', 90, 55, 0.09, 0.3 * power);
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

  /* ---- demo overrides (for UI audition buttons) ---- */

  demoSqueal(dur = 2.2) {
    if (!this.ready || !this._fx) return;
    const n = this.ctx.currentTime,
      L = this._fx;
    this._locks.squeal = n + dur + 0.2;
    L.squeal.g.gain.setTargetAtTime(0.5, n, 0.1);
    L.squealOscGain.gain.setTargetAtTime(0.11, n, 0.1);
    L.squeal.g.gain.setTargetAtTime(0, n + dur * 0.8, 0.2);
    L.squealOscGain.gain.setTargetAtTime(0, n + dur * 0.8, 0.2);
  }

  demoPadSqueal(dur = 1.8) {
    if (!this.ready || !this._fx) return;
    const n = this.ctx.currentTime,
      L = this._fx;
    this._locks.brake = n + dur + 0.2;
    L.pad.g.gain.setTargetAtTime(0.13, n, 0.08);
    L.pad.g.gain.setTargetAtTime(0, n + dur * 0.78, 0.15);
  }

  demoWind(dur = 2.4) {
    if (!this.ready || !this._fx) return;
    const n = this.ctx.currentTime,
      L = this._fx;
    this._locks.wind = n + dur + 0.2;
    L.wind.g.gain.setTargetAtTime(0.4, n, 0.5);
    L.wind.f.frequency.setTargetAtTime(2600, n, 0.6);
    L.wind.g.gain.setTargetAtTime(0, n + dur * 0.75, 0.3);
  }

  dispose() {
    this.stop();
    this.hornStop();
    const F = this._fx;
    if (F) {
      for (const l of [F.squeal, F.pad, F.handScrub, F.wind, F.road, F.gravel]) {
        try { l.src.stop(); } catch (_) {}
        try { l.src.disconnect(); l.f.disconnect(); l.g.disconnect(); } catch (_) {}
      }
      for (const o of [F.squealOsc, F.vib]) {
        try { o.stop(); o.disconnect(); } catch (_) {}
      }
      try { F.squealOscGain.disconnect(); F.vibGain.disconnect(); F.bus.disconnect(); } catch (_) {}
      this._fx = null;
      this._noiseBuf = null;
    }
    try {
      if (this.distGain) this.distGain.disconnect();
      if (this.distLP) this.distLP.disconnect();
      if (this.distPan) this.distPan.disconnect();
      this.master.disconnect();
    } catch (_) {}
    this.ready = false;
    if (this.ownsContext) setTimeout(() => this.ctx.close(), 500);
  }
}

// Measured model: [Hz, start, decay, cos, sin] per tone, noise level per 8 ms
const _vaClamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const _vaRnd = (a, b) => a + Math.random() * (b - a);
const MODEL = [
  {
    rpm: 957,
    sr: 32000,
    ov: 192,
    beats: [
      {
        n: 4158,
        atoms: [
          108.0, 192, 320, 4715, 6204, 69.4, 816, 320, -3238, -3023, 58.8, 3408, 320, 1926, 1356,
          103.6, 1296, 128, -803, -5002, 57.2, 336, 128, -2819, -322, 158.4, 144, 128, 1297, 2630,
          123.1, 2928, 768, -194, -1415, 35.2, 1680, 48, 2432, 444, 35.2, 3312, 48, -822, -215,
          35.2, 576, 48, 2564, 1637, 146.3, 960, 768, -790, 791, 325.6, 2304, 768, 90, 1018, 35.2,
          816, 48, 2218, 190, 35.1, 3600, 128, -640, -612, 236.1, 1200, 320, 425, 994, 408.3, 528,
          1600, -332, 218, 35.2, 48, 48, -2045, -531, 89.4, 2544, 768, -537, -395, 35.1, 1920, 320,
          -494, -427, 413.7, 3264, 320, 758, -453, 739.1, 144, 128, 251, 1455, 35.2, 1296, 48, 1402,
          -573, 235.1, 624, 320, 367, -972, 142.3, 3648, 320, 356, 546, 80.6, 1440, 320, 797, 417,
          53.7, 528, 1600, 477, -262, 212.5, 3216, 768, 471, -96, 483.1, 0, 1600, 273, 10, 370.3,
          768, 320, 232, -581, 429.2, 2400, 320, 503, 71, 789.9, 2304, 768, 289, 252, 321.1, 1296,
          1600, 168, 220, 852.3, 1152, 768, 196, -235, 594.9, 192, 320, 53, 452, 295.3, 3792, 320,
          346, -175, 174.3, 3888, 320, 25, 596, 302.2, 2016, 768, 37, 318, 421.4, 144, 1600, -240,
          -145, 35.1, 3168, 48, -762, -1163, 853.0, 3840, 128, 687, -489, 741.7, 624, 1600, -19,
          -171, 197.1, 432, 768, 3, -168, 458.9, 2928, 48, -1504, -405, 113.5, 3504, 320, 334, 256,
          46.7, 1584, 320, -76, 62, 529.3, 1488, 1600, 96, -128, 286.3, 3936, 128, -209, -278,
          923.5, 1728, 768, -213, 14, 255.7, 96, 320, -339, -173, 783.0, 1248, 768, -166, 157,
          117.6, 3936, 320, 66, -340, 35.1, 2784, 128, 98, 546, 703.1, 3504, 128, 510, -344, 35.1,
          3936, 320, 301, 432, 186.1, 3888, 320, -120, 633, 680.3, 1344, 768, 35, 208, 904.3, 480,
          320, 74, 288, 394.3, 2208, 128, 181, 512, 150.4, 2400, 320, -102, 361, 561.2, 3216, 48,
          -504, 641, 35.1, 1008, 128, 240, -256, 723.9, 2544, 768, -167, -19, 334.1, 528, 320, 161,
          141, 466.5, 1008, 1600, -30, -112, 830.9, 2016, 128, 8, -435, 89.7, 3888, 320, -145, -624,
          35.1, 1488, 48, 495, 333, 562.3, 1056, 320, 179, -109, 35.2, 2016, 48, 906, -749, 458.3,
          3696, 128, -499, 43, 640.5, 1872, 768, -119, -31, 255.9, 2976, 768, 117, 29, 35.1, 864,
          128, 148, 1811, 890.6, 2976, 320, 166, -74, 1240.1, 1632, 768, 86, -80, 696.1, 96, 768,
          127, -14, 310.5, 2640, 768, -78, 16, 200.3, 3936, 320, -131, 135, 1257.6, 192, 768, 112,
          -70, 1075.9, 1104, 320, -127, 81, 1561.4, 3504, 320, 65, -194, 80.3, 3936, 320, -228, 22,
          211.6, 3936, 320, -251, 55, 941.9, 2064, 1600, -16, 81, 287.8, 384, 48, -19, -884, 832.4,
          1632, 48, -539, 318, 209.8, 2208, 768, 90, -65, 107.0, 3936, 320, -61, -302, 499.4, 480,
          768, 7, 102, 1303.2, 3264, 128, 113, -203, 295.0, 1680, 48, -375, 800, 230.7, 3936, 320,
          -351, -145, 610.0, 1440, 768, -75, -55, 108.6, 3936, 320, -42, -312, 1462.2, 96, 1600,
          -32, 41, 35.1, 3888, 320, -413, 149, 53.6, 144, 1600, 732, -87, 977.0, 624, 1600, -18,
          -47, 137.8, 3936, 320, 268, -250, 384.6, 1968, 768, -22, 44, 220.3, 624, 320, -2, 191,
          903.3, 2352, 320, 1, 128, 1253.9, 2880, 128, 187, -38, 68.1, 3312, 768, -1303, -166,
          610.4, 3024, 320, 61, 132, 676.0, 0, 48, -72, -485, 1654.4, 720, 1600, 49, -28, 275.9,
          3936, 320, -132, -360, 164.3, 3888, 320, 171, 529, 1163.9, 3792, 128, -191, 117, 1045.9,
          2112, 768, -43, -56, 1289.5, 624, 768, -28, 53, 537.7, 3360, 320, 79, -104, 35.1, 3936,
          320, 301, 432, 1120.8, 3312, 320, 3, -122, 176.8, 3936, 320, 160, 127, 304.8, 3936, 320,
          -56, -72, 170.6, 192, 320, 288, 15, 1301.5, 2160, 768, -53, -47, 424.4, 0, 768, 122, -4,
          125.5, 2160, 1600, -69, -49, 35.2, 2688, 48, 539, -552, 194.8, 3936, 320, -64, 156,
          1208.3, 1008, 768, -61, 38, 648.9, 3456, 320, 121, 36, 802.4, 960, 128, -150, -65, 1632.8,
          1392, 320, -84, 54, 1659.2, 2688, 768, 52, 3, 876.7, 144, 128, -124, -125, 264.7, 2640,
          1600, 17, 86, 804.9, 2880, 768, 50, 47, 1435.9, 1200, 320, 82, -32, 1527.4, 480, 48, -332,
          -127, 1827.9, 3168, 768, -42, -46, 349.1, 2400, 48, 221, 329, 2000.1, 3408, 128, -3, -137,
          946.9, 672, 768, 42, -47, 953.5, 3408, 320, -11, -81, 571.6, 2160, 320, 53, 76, 1970.4,
          1536, 320, 45, -64, 35.1, 3552, 768, -86, -139, 332.6, 3936, 320, -361, 426, 1273.9, 96,
          48, 265, 84, 197.7, 3936, 320, -100, 146, 80.7, 3888, 320, -334, -564, 1360.6, 1680, 768,
          42, 13, 124.0, 1632, 48, -114, 289, 609.0, 576, 320, -35, 82, 1629.5, 288, 128, 109, -99,
          600.0, 336, 48, -336, 302, 331.2, 3264, 768, 16, 31, 698.3, 2256, 320, 3, 61, 133.0, 1248,
          48, -14, -746, 1727.0, 3024, 768, 46, -9, 1555.0, 2976, 320, -32, -63, 35.1, 3936, 320,
          301, 432, 180.4, 3936, 320, 118, 145, 282.7, 3936, 320, -91, -321, 1909.4, 192, 768, -24,
          35, 203.0, 1440, 48, 108, -620,
        ],
        noise: [
          [35, 28, 38, 31, 27, 27, 24, 27, 35, 37, 47, 28, 33, 24, 38, 40, 23],
          [34, 23, 21, 24, 24, 20, 19, 20, 21, 20, 28, 25, 25, 27, 22, 21, 6],
          [14, 18, 19, 21, 18, 18, 12, 13, 15, 13, 16, 16, 17, 13, 15, 16, 4],
        ],
      },
      {
        n: 4220,
        atoms: [
          126.3, 288, 320, -203, 4092, 49.8, 1488, 48, 7967, -1897, 93.9, 1344, 48, -4240, -3012,
          35.2, 816, 48, 4431, -620, 73.0, 1728, 768, -514, -1046, 66.5, 48, 768, -640, -1005,
          308.7, 1776, 1600, -809, 43, 196.5, 240, 320, -345, 1459, 131.2, 1200, 128, 677, 1507,
          389.5, 2208, 1600, -318, 533, 350.2, 1248, 320, -178, 1122, 58.4, 3792, 320, 751, 570,
          302.4, 720, 320, 829, -493, 35.2, 3504, 48, -1332, -454, 390.5, 144, 768, 534, -102,
          283.9, 432, 128, 1045, -946, 153.3, 1632, 1600, 160, -341, 35.2, 672, 48, -775, -450,
          296.9, 2928, 768, 383, 242, 54.8, 1056, 768, -4, -375, 117.7, 3120, 768, 20, 320, 764.5,
          960, 1600, 78, -253, 817.3, 3888, 128, 955, -296, 164.7, 48, 320, 2, 600, 436.7, 1776,
          320, 440, 353, 293.4, 2592, 320, 321, -491, 735.4, 1728, 768, 300, -120, 82.5, 912, 48,
          -602, -1818, 577.6, 672, 768, -223, -185, 846.0, 192, 1600, 172, -95, 35.1, 480, 128, 215,
          -894, 876.1, 480, 1600, 34, 187, 362.4, 3696, 128, 393, 816, 484.0, 1440, 1600, -147,
          -118, 35.1, 240, 128, -415, -573, 35.2, 3984, 320, -706, -630, 671.0, 384, 128, 104, -585,
          843.3, 2352, 768, 178, 177, 227.2, 624, 1600, 89, -64, 696.6, 3456, 320, -366, -50, 198.3,
          1920, 1600, 48, 160, 508.7, 1728, 320, 125, -267, 84.1, 1728, 1600, -4, -90, 180.1, 3936,
          128, -615, -65, 1166.9, 2784, 320, 267, -89, 415.4, 3168, 768, -145, -60, 725.8, 48, 768,
          122, -132, 355.1, 2688, 320, -261, 134, 35.2, 3552, 48, 168, -347, 511.5, 1008, 320, 90,
          -208, 916.6, 1296, 1600, 14, -132, 857.1, 3120, 48, 785, 379, 429.5, 1296, 320, 103, 243,
          1423.1, 1440, 768, 128, 63, 781.4, 2496, 320, -194, -77, 805.4, 3648, 320, 146, -192,
          981.5, 768, 128, 320, 279, 35.2, 1008, 128, -208, 576, 1236.7, 576, 768, -148, 24, 165.9,
          2736, 768, 40, -125, 35.2, 2160, 48, 474, -431, 492.2, 48, 768, 29, -100, 483.4, 3744,
          320, -192, -136, 1008.9, 3456, 48, 32, 656, 609.0, 3024, 128, -156, -400, 1110.6, 1296,
          1600, 15, -91, 329.5, 672, 320, -160, -216, 1567.8, 672, 1600, 64, -24, 766.9, 96, 1600,
          -3, -90, 35.2, 192, 48, -42, -204, 545.4, 3360, 320, 17, -239, 956.3, 1584, 768, 93, 92,
          919.2, 3888, 128, -326, -217, 270.6, 1872, 768, 50, -50, 656.1, 1824, 768, 105, 53,
          1225.8, 2064, 320, 27, 158, 923.3, 192, 320, 140, 22, 587.4, 1200, 768, 58, 80, 1079.3,
          480, 1600, 14, 75, 35.2, 1632, 48, -376, -203, 685.1, 3216, 320, -87, 122, 538.6, 240,
          1600, 77, -32, 1248.9, 1344, 1600, 25, -56, 423.4, 3888, 320, 339, 262, 311.9, 2304, 768,
          -117, -14, 1504.7, 1632, 768, 51, 59, 990.0, 2256, 768, -78, 30, 866.9, 1488, 768, -79,
          36, 1550.0, 2640, 768, -29, 95, 139.1, 2448, 1600, 28, 57, 236.1, 1344, 48, -1, -826,
          1007.1, 3696, 320, 72, 105, 1264.4, 2976, 768, -80, 11, 422.3, 432, 128, -60, 125, 1185.7,
          480, 768, 25, 75, 1836.7, 2016, 320, -109, 19, 246.3, 3984, 320, -56, -513, 132.0, 3984,
          320, 137, 433, 820.1, 3936, 128, -219, -327, 35.0, 2256, 768, -8, 50, 669.3, 288, 768,
          -101, -30, 262.8, 3984, 320, 249, -265, 567.9, 1056, 1600, 45, -21, 802.3, 1920, 128, 13,
          196, 226.1, 144, 320, 171, 47, 1069.0, 0, 1600, -40, 5, 1232.1, 1104, 48, -336, 172,
          1670.0, 1152, 768, -56, -45, 1534.3, 3840, 128, 156, 170, 1614.3, 1920, 768, 59, -42,
          391.5, 3408, 768, -41, 27, 249.9, 3168, 48, 314, 227, 1092.8, 2928, 768, -31, -53, 620.1,
          1920, 768, -47, 45, 139.3, 672, 768, -231, -64, 1305.9, 624, 128, 3, -154, 1296.0, 1824,
          1600, 10, 36, 1240.6, 2448, 768, -1, 53, 76.8, 2832, 1600, -44, -61, 1895.9, 2352, 768,
          47, 16, 1679.7, 144, 768, 39, 35, 1227.6, 192, 320, -61, -64, 828.2, 2736, 768, -27, -9,
          290.1, 1680, 1600, -27, -40, 266.3, 864, 1600, -12, -19, 2016.9, 2976, 768, -5, 52, 143.7,
          3984, 320, -82, 547, 237.2, 3360, 768, -3, 11, 1052.6, 1296, 768, 21, 41, 1850.1, 3504,
          320, 45, 38, 499.0, 2400, 768, 54, -38, 1053.7, 3984, 128, 23, 165, 1945.7, 288, 320, -71,
          -11, 1138.2, 2112, 320, 59, -37, 1451.5, 1728, 768, 23, 38, 1483.1, 480, 768, -37, -6,
          888.1, 48, 1600, -24, 12, 868.4, 1680, 128, -179, -19, 320.8, 3888, 320, -357, -93, 117.8,
          1584, 1600, 16, -78, 180.7, 2448, 768, 38, 6, 35.1, 0, 48, -234, 526, 391.9, 912, 768,
          -44, -11, 1638.1, 3600, 320, 64, 50, 444.5, 3984, 320, 91, 350, 678.6, 3648, 320, 79, 35,
          987.4, 3264, 320, 48, -5, 1289.7, 3696, 320, -31, 62, 1365.9, 240, 320, -41, -45, 968.7,
          144, 768, 4, -30, 1551.6, 2112, 768, -39, 25, 305.8, 3984, 320, 57, 839, 522.4, 1296, 768,
          16, -35, 1814.5, 720, 1600, -23, -12, 205.3, 3936, 320, -217, -178, 2032.0, 1200, 768,
          -13, -33, 896.3, 2448, 1600, 8, -24, 1210.2, 1200, 1600, -7, -22, 638.1, 528, 768, 0, -26,
          1606.2, 3168, 320, -35, 52,
        ],
        noise: [
          [22, 23, 24, 29, 27, 26, 23, 21, 25, 16, 23, 24, 19, 16, 17, 24, 31],
          [17, 18, 25, 22, 21, 29, 17, 15, 26, 27, 17, 20, 16, 21, 20, 20, 12],
          [11, 17, 18, 18, 19, 19, 21, 21, 21, 18, 16, 19, 15, 12, 14, 13, 6],
        ],
      },
      {
        n: 4500,
        atoms: [
          63.4, 240, 1600, -3311, -2581, 171.2, 912, 320, -1072, -3319, 122.1, 1536, 320, -785,
          2883, 61.9, 2256, 1600, 377, 1095, 120.0, 240, 768, 1306, 501, 37.7, 48, 1600, 525, 411,
          375.8, 2112, 768, 907, -20, 35.2, 192, 48, -1933, 452, 233.3, 864, 320, -706, -1161,
          381.0, 4176, 128, -2066, 826, 35.2, 3984, 48, -2678, -269, 756.3, 1056, 128, -1744, 1207,
          304.0, 2304, 768, 576, -352, 35.1, 384, 48, 1714, -474, 35.2, 1392, 48, -1003, -1912,
          142.0, 1152, 48, 1717, 1603, 35.2, 1872, 48, -1837, -1096, 136.0, 2496, 320, 211, 801,
          452.7, 816, 1600, -327, 298, 125.6, 4272, 128, 69, 59, 35.2, 144, 48, 2836, -2799, 327.9,
          1680, 128, 771, 1049, 113.7, 480, 320, -127, 753, 45.5, 3840, 128, 499, 574, 756.6, 3120,
          768, -121, 476, 268.6, 1440, 1600, 126, -264, 182.5, 1824, 1600, 196, -114, 35.2, 3024,
          48, -1537, 89, 359.5, 1296, 128, 699, -931, 836.2, 528, 1600, -133, -192, 35.2, 960, 48,
          1008, -1658, 35.2, 1728, 128, -627, -6, 507.4, 864, 1600, 97, 167, 35.2, 48, 48, 1016,
          158, 35.1, 4272, 320, -21, 983, 324.3, 192, 320, 441, 7, 745.1, 4176, 128, -143, 831,
          394.6, 3168, 128, -236, -722, 740.5, 816, 320, -382, -253, 849.2, 2640, 768, 0, -299,
          35.1, 2352, 320, -101, -247, 208.6, 4272, 128, -102, 714, 462.0, 3552, 768, -228, 108,
          118.9, 1920, 1600, 49, 189, 540.4, 1440, 320, 407, -26, 723.4, 2064, 1600, 165, -47, 35.1,
          768, 128, 46, 756, 217.0, 2736, 320, -154, -339, 877.9, 2976, 768, -203, 16, 616.2, 2592,
          768, -60, 200, 989.5, 816, 48, 828, 608, 422.9, 912, 1600, -28, -148, 288.8, 3408, 768,
          -81, 160, 71.7, 3552, 768, 50, 86, 210.5, 1104, 1600, 126, -25, 35.2, 2928, 48, 392, 636,
          35.1, 432, 128, -34, -522, 596.9, 912, 320, 20, -281, 187.6, 3648, 768, -66, -196, 821.6,
          1392, 768, -156, -82, 533.5, 2640, 768, -78, 114, 701.6, 528, 128, -436, -32, 1230.2,
          3984, 128, 51, 394, 1592.4, 1056, 48, -174, 846, 958.4, 144, 128, -368, -221, 945.7, 3504,
          768, 141, 33, 4467.2, 1104, 128, 146, 296, 220.0, 2400, 320, -44, 184, 1235.8, 816, 1600,
          18, 88, 88.3, 1200, 320, 63, -295, 246.3, 2112, 48, -512, -556, 1079.2, 1008, 48, 642,
          -333, 487.5, 192, 128, 152, 343, 93.5, 4224, 320, -135, -36, 1230.5, 2640, 320, 174, 43,
          670.2, 3744, 320, -70, -187, 382.7, 4080, 48, 379, -596, 1108.3, 1296, 1600, -9, 93,
          250.0, 288, 768, 106, 103, 791.9, 1728, 128, -289, 142, 924.3, 2640, 768, -118, 10, 221.4,
          4272, 320, -206, 147, 94.5, 4272, 320, -621, -487, 1024.4, 3600, 768, -10, -109, 321.3,
          1392, 320, -47, -69, 1151.4, 3024, 320, -68, 162, 799.8, 0, 768, -53, 85, 397.2, 2208,
          768, 91, 84, 154.1, 2640, 1600, 44, -89, 1709.0, 816, 128, 174, -170, 4625.2, 1200, 128,
          -229, -41, 822.3, 4224, 128, -303, -77, 34.8, 3168, 768, 40, 120, 35.1, 192, 128, -456,
          361, 853.7, 2304, 128, -225, 148, 753.2, 3120, 320, 67, -238, 343.9, 336, 1600, 28, -70,
          1567.9, 3216, 128, 158, 177, 1857.6, 960, 320, 150, 20, 215.3, 4272, 320, -381, 335, 97.6,
          4272, 320, -522, -544, 620.1, 4272, 128, -612, 29, 4026.9, 1296, 48, -236, -499, 2031.7,
          1296, 1600, -52, -13, 849.1, 816, 768, -96, 1, 987.5, 1440, 1600, 34, -46, 245.9, 4272,
          320, 1213, 95, 108.1, 4272, 320, -136, -633, 564.2, 528, 1600, 27, 30, 1317.1, 1248, 48,
          -336, -141, 834.6, 3888, 320, -44, 120, 435.8, 1632, 1600, 52, -37, 2388.0, 1056, 48,
          -379, 215, 721.6, 3552, 128, -189, 179, 598.2, 3120, 768, 52, -82, 1173.4, 336, 320, -98,
          -91, 1301.0, 1920, 768, -81, 11, 618.4, 48, 768, 35, -72, 4763.0, 1296, 128, 96, -173,
          180.3, 3984, 320, -101, 1, 187.7, 1680, 320, -178, 39, 4988.3, 1056, 48, 125, 369, 1477.5,
          3552, 320, -5, 94, 1070.0, 2736, 1600, -50, -3, 674.0, 1152, 768, 71, -4, 584.9, 2064,
          320, 85, -19, 35.1, 4272, 320, -21, 983, 191.2, 4272, 320, -288, 1066, 4152.6, 1008, 128,
          -115, 146, 46.2, 1488, 320, -25, 81, 1155.5, 1584, 128, 183, -57, 923.3, 48, 768, 53, 32,
          900.1, 1632, 768, -50, -28, 1106.2, 576, 320, 76, 73, 378.3, 3408, 320, 72, -74, 1688.1,
          1728, 768, 49, 20, 1407.2, 2064, 320, -72, 53, 1832.1, 3120, 48, -315, -31, 2047.8, 720,
          320, -43, 84, 3336.6, 1296, 48, 88, -290, 500.2, 1296, 320, -186, 0, 1672.6, 4128, 48,
          257, -240, 661.2, 2640, 768, -36, 31, 2186.2, 768, 768, 45, 21, 1205.3, 3264, 768, -33,
          -40, 4988.3, 1248, 48, 78, 362, 4492.6, 1248, 48, 236, 404, 98.0, 4272, 320, -508, -551,
          128.0, 144, 1600, 67, -260, 1539.2, 816, 320, -103, -15, 1758.3, 1104, 320, -65, -48,
          1058.6, 4272, 128, 153, 194, 807.8, 4272, 128, -106, 325, 566.3, 3408, 768, -14, -58,
          219.8, 3552, 768, 40, 49, 1684.6, 144, 128, 16, -132, 74.9, 2976, 320, -166, 64, 2829.2,
          1008, 320, -52, -54, 1026.1, 720, 768, -8, 55, 1708.3, 3600, 320, -70, -32,
        ],
        noise: [
          [34, 33, 34, 27, 28, 30, 39, 24, 35, 48, 40, 36, 33, 32, 30, 33, 37, 32],
          [20, 24, 18, 27, 47, 48, 30, 27, 24, 18, 31, 25, 29, 30, 27, 28, 31, 12],
          [19, 16, 17, 38, 128, 146, 35, 30, 32, 18, 85, 41, 21, 15, 17, 16, 31, 14],
        ],
      },
      {
        n: 4131,
        atoms: [
          109.9, 144, 320, 2517, 6104, 69.7, 288, 1600, -888, -2283, 133.7, 576, 768, 349, -2355,
          83.2, 1248, 320, -792, -1738, 58.8, 144, 128, 650, -597, 35.2, 96, 48, 2898, 975, 47.0,
          1200, 768, 164, 616, 366.2, 912, 1600, 513, -130, 136.4, 2832, 768, 241, -618, 180.3, 624,
          48, 1155, 1730, 63.0, 1440, 128, 904, 455, 35.2, 2208, 48, -2336, 1118, 374.9, 1824, 128,
          -600, -1438, 393.7, 96, 48, -2098, -2765, 80.0, 144, 768, -850, -559, 142.6, 3120, 48,
          969, 1236, 94.7, 2400, 320, -188, -631, 798.5, 2640, 48, -2152, -1267, 35.1, 1296, 128,
          -634, -83, 187.6, 768, 768, -376, -149, 798.3, 960, 320, -181, 612, 352.6, 2160, 1600,
          -15, 283, 114.7, 3888, 128, -318, 552, 35.2, 3360, 48, -1571, 1339, 175.9, 1248, 48, 78,
          1123, 494.5, 336, 1600, -150, 145, 296.1, 1920, 768, -279, 207, 35.1, 432, 128, 860, -89,
          153.1, 1584, 48, -1335, -422, 438.6, 3408, 320, 466, -306, 388.9, 864, 320, -399, 215,
          222.3, 48, 48, -1079, -1347, 721.4, 3552, 320, -288, -331, 866.7, 2736, 320, 33, 343,
          816.7, 432, 320, 362, 59, 227.7, 2256, 768, 38, 322, 35.2, 240, 48, 356, 143, 35.2, 3024,
          48, 1067, -387, 850.0, 1248, 320, 237, -237, 682.8, 2400, 768, -37, -227, 35.1, 3792, 128,
          -42, -73, 1272.6, 2640, 320, 279, -106, 426.4, 912, 1600, -104, 74, 35.2, 2064, 48, 852,
          -116, 923.6, 96, 1600, -24, -139, 563.8, 2736, 320, 213, -102, 521.3, 768, 1600, 70, 121,
          254.8, 528, 320, 410, -187, 840.4, 3744, 128, -406, -75, 1220.1, 2832, 768, -89, 130,
          440.6, 3744, 128, -126, 379, 93.3, 1104, 320, -65, 153, 342.1, 1200, 1600, 64, 47, 35.2,
          1872, 48, 693, 4, 775.6, 96, 48, -346, 958, 684.3, 1776, 128, -468, 83, 135.4, 3552, 320,
          42, -154, 1758.2, 2640, 128, -170, -370, 884.0, 1584, 768, -91, -91, 606.8, 1104, 1600,
          -111, 20, 950.4, 2640, 768, -79, 102, 35.1, 2448, 128, 352, 220, 400.3, 2976, 320, -184,
          -119, 1280.8, 912, 320, 49, 191, 610.0, 480, 320, 51, -196, 222.2, 3888, 128, -607, 851,
          86.2, 3840, 320, -48, 312, 499.3, 2208, 320, -223, -42, 1542.7, 2592, 768, 125, 35, 431.3,
          144, 320, -177, -90, 1079.0, 2736, 320, -153, 114, 35.2, 2736, 48, -182, -380, 186.5,
          3696, 320, -98, -66, 35.1, 3888, 320, 32, -801, 457.7, 1632, 768, 68, 106, 631.7, 3168,
          320, -74, 199, 1039.0, 768, 128, -196, -211, 1464.9, 2832, 320, 60, -132, 235.5, 96, 1600,
          -99, -33, 2035.2, 2544, 320, 152, -68, 1011.8, 1344, 128, -250, -56, 474.7, 3264, 320,
          -78, -206, 124.4, 1920, 1600, 7, -63, 1162.7, 2544, 768, 15, 86, 356.0, 3888, 128, 491,
          597, 63.8, 1056, 48, -99, 269, 848.5, 2352, 48, -151, -348, 1605.1, 2880, 320, -61, -107,
          1564.7, 1248, 768, -16, -77, 226.4, 3216, 48, -274, -207, 734.8, 864, 320, 66, 127, 897.0,
          672, 1600, 20, 45, 1360.4, 2640, 768, 61, -47, 1227.6, 240, 1600, 15, -40, 35.2, 624, 48,
          1158, 428, 1657.8, 2064, 768, 64, -36, 152.1, 3888, 320, -772, -137, 2398.2, 3072, 320,
          97, -36, 798.3, 2784, 768, 4, 65, 138.5, 1728, 48, 178, 208, 864.5, 3408, 128, 3, 158,
          1261.0, 3792, 128, 162, -89, 1103.1, 3264, 768, 53, 53, 295.6, 0, 1600, 43, -111, 502.2,
          1344, 48, -122, 322, 323.4, 2640, 320, -106, 57, 1017.0, 1632, 1600, 4, -39, 1450.6, 240,
          1600, -15, 28, 966.8, 432, 1600, -25, -27, 629.8, 0, 320, -95, 105, 463.4, 3888, 320, -24,
          -167, 732.1, 3888, 128, -258, 194, 200.8, 1920, 768, -48, 32, 1265.7, 1824, 1600, 26, -22,
          1342.5, 48, 1600, 17, 28, 267.5, 1440, 1600, -3, -51, 35.1, 3888, 320, 31, -802, 35.1,
          816, 128, -195, 223, 35.1, 1392, 128, 217, -215, 763.3, 144, 1600, 19, 28, 575.7, 1728,
          768, 54, 15, 1878.5, 2880, 320, 65, 26, 1015.3, 3312, 768, -51, -18, 839.5, 1488, 768,
          -35, 30, 914.8, 0, 768, 10, -61, 636.4, 3744, 320, -22, -39, 1336.0, 1536, 768, -24, 44,
          437.4, 3072, 320, -6, -110, 704.0, 576, 1600, 30, -6, 540.6, 2736, 48, 76, -547, 1704.0,
          3504, 128, -105, 35, 1950.5, 3360, 128, 90, -72, 1757.8, 1536, 128, 112, 17, 35.1, 2112,
          320, -10, 24, 196.6, 3456, 320, -90, 136, 126.5, 3792, 320, -216, -222, 1296.5, 96, 1600,
          15, -21, 473.8, 96, 768, 20, -35, 186.9, 0, 768, -64, 44, 1979.1, 2640, 320, 57, 29,
          1139.9, 2064, 768, -19, -37, 1834.2, 2112, 768, -7, 32, 1518.3, 96, 768, -12, 43, 2308.4,
          2736, 320, 19, 54, 1383.0, 1392, 48, 220, 60, 1094.0, 96, 1600, -35, 8, 1075.4, 3168, 48,
          -40, -225, 78.4, 3024, 768, 40, -17, 1011.1, 672, 128, 75, 105, 937.0, 3888, 128, 136,
          109, 723.0, 2544, 128, 19, -54, 1732.7, 2016, 768, -17, 28, 327.1, 1872, 768, 27, -72,
          81.4, 240, 320, -52, -1289, 183.3, 3888, 320, 337, 20, 2028.9, 1728, 320, -4, 52, 1577.4,
          2256, 1600, 24, -13, 598.2, 1536, 320, -14, 25, 802.2, 1008, 768, -44, 43, 1827.6, 384,
          128, -63, -52,
        ],
        noise: [
          [18, 20, 24, 23, 26, 18, 24, 27, 17, 27, 17, 17, 18, 20, 25, 23, 14],
          [17, 22, 19, 18, 15, 12, 19, 14, 19, 16, 36, 29, 23, 18, 20, 13, 2],
          [9, 10, 8, 18, 9, 8, 9, 11, 12, 18, 26, 20, 19, 18, 16, 9, 2],
        ],
      },
      {
        n: 4261,
        atoms: [
          121.2, 192, 768, 683, 4894, 70.1, 864, 768, -2013, -2988, 35.2, 576, 48, 3626, 1242, 35.1,
          240, 128, -355, -3031, 129.9, 1248, 768, 1136, 530, 51.9, 2544, 768, -992, -503, 194.8,
          96, 128, -980, -2608, 35.1, 864, 128, 767, 604, 165.8, 432, 320, -286, -753, 144.9, 3264,
          768, -406, -407, 383.3, 1728, 128, -1225, 844, 359.1, 48, 768, 282, -467, 103.5, 1872,
          1600, -105, -332, 266.3, 3984, 128, 700, 289, 147.8, 1632, 1600, -94, 263, 279.1, 768,
          320, -183, 637, 107.5, 3984, 320, 942, -714, 35.1, 3456, 320, 385, 201, 35.2, 240, 48,
          958, -221, 196.9, 3648, 320, -157, -411, 383.2, 3312, 320, -425, 397, 476.5, 1296, 768,
          -313, 131, 70.1, 1200, 1600, 301, 40, 322.5, 2016, 768, -245, -252, 719.9, 1248, 128, 905,
          110, 214.2, 48, 320, 456, -443, 404.6, 1584, 128, -282, 701, 283.8, 2592, 48, -506, 1137,
          35.1, 480, 128, 317, 1226, 798.2, 1056, 1600, 105, 139, 434.9, 3552, 320, 371, 280, 35.1,
          3888, 320, 20, -546, 173.1, 4032, 128, -218, 306, 494.7, 2064, 320, 354, 121, 35.2, 2256,
          48, 438, 1182, 35.1, 1440, 128, -236, -359, 704.1, 1536, 48, -692, -986, 866.4, 864, 48,
          -1251, 287, 35.2, 816, 48, -483, -472, 35.1, 4032, 128, -182, 123, 616.6, 192, 768, -206,
          131, 287.8, 2736, 768, 29, 199, 514.2, 0, 1600, -38, 130, 848.6, 3744, 320, -215, 270,
          35.1, 3072, 128, -199, -203, 249.3, 1296, 1600, 125, -20, 732.0, 1056, 768, 112, 85,
          1274.2, 1104, 768, -109, -120, 446.3, 816, 1600, 96, -79, 931.4, 96, 768, 49, -139,
          1044.2, 1008, 128, 37, 445, 395.3, 2400, 768, 78, -162, 729.1, 3024, 768, -74, -125,
          328.1, 576, 768, 64, -106, 781.1, 96, 768, 22, -138, 243.4, 4032, 128, -387, -231, 969.5,
          1728, 768, 168, -25, 1536.7, 864, 320, -235, 45, 193.2, 240, 1600, 70, 87, 126.1, 1776,
          1600, 31, -76, 765.1, 2784, 320, 57, -169, 158.2, 3504, 320, -18, -107, 426.8, 48, 320,
          90, 190, 694.5, 0, 768, 60, -114, 662.6, 3312, 320, -178, -119, 35.2, 672, 48, 376, 490,
          1040.5, 2736, 768, 81, 50, 853.1, 2448, 768, 108, -59, 953.1, 624, 1600, 52, 64, 35.2,
          2736, 48, 433, -80, 267.7, 2976, 768, -112, -10, 359.3, 3504, 128, 100, -236, 35.2, 96,
          48, 153, -506, 387.2, 912, 768, -106, -25, 35.1, 1968, 128, 86, 130, 1572.8, 1872, 768,
          -2, 98, 665.6, 4032, 128, -417, 45, 623.0, 1920, 48, -88, 601, 1188.4, 816, 320, 122, 94,
          1211.2, 3072, 320, -12, 161, 1790.8, 864, 128, -237, 82, 207.8, 3168, 320, 16, 140, 741.7,
          576, 320, 31, -117, 84.2, 336, 48, -341, -83, 35.1, 1104, 48, -113, -10, 572.9, 1392, 128,
          146, -152, 112.9, 3696, 320, 251, 33, 591.3, 3408, 320, 8, -130, 372.5, 2832, 320, -24,
          -159, 740.3, 1728, 128, -128, 146, 228.2, 1392, 768, -33, -71, 936.8, 3216, 320, -84, -49,
          1243.9, 528, 1600, 27, -68, 734.7, 2544, 128, 195, 78, 1600.3, 672, 1600, 0, -49, 852.7,
          192, 1600, -47, 23, 544.8, 432, 320, 126, 28, 928.2, 432, 1600, 58, 7, 254.2, 4032, 320,
          -137, -566, 35.2, 2400, 48, 466, -752, 414.7, 3792, 320, -71, -96, 2515.5, 1008, 48, 375,
          -139, 1463.5, 1008, 1600, 37, 27, 1932.8, 912, 320, -15, -94, 1310.9, 1056, 1600, 44, 11,
          1123.0, 3360, 320, -1, -93, 2197.0, 1056, 768, 51, 29, 486.3, 2400, 768, 61, -16, 562.3,
          2976, 128, 186, 28, 798.3, 1008, 320, 59, 26, 1648.3, 144, 1600, -50, -9, 785.9, 3984,
          320, -88, 244, 1023.6, 0, 1600, -14, 37, 1400.7, 912, 768, 56, -7, 1693.2, 1392, 1600, 39,
          15, 1522.0, 3168, 320, -97, 5, 1226.5, 2640, 320, 85, 65, 1087.6, 2016, 320, -37, -72,
          1307.2, 144, 320, 52, -76, 134.1, 4032, 320, 524, 8, 274.6, 4032, 320, 170, -94, 1349.7,
          3696, 128, -91, 124, 1833.3, 1296, 768, 62, 11, 692.6, 3648, 320, 96, 9, 227.8, 576, 48,
          -638, 68, 89.8, 1296, 48, -112, 116, 998.2, 2304, 768, -49, 0, 1265.8, 1584, 128, 130,
          -27, 2060.8, 864, 1600, -6, 34, 272.5, 2016, 768, 21, -28, 164.4, 4032, 320, 60, 745,
          1092.6, 48, 768, -2, 43, 422.6, 1440, 320, -97, -22, 1901.7, 1536, 320, 64, 25, 4105.6,
          960, 48, 50, 261, 890.2, 2640, 768, -49, 13, 1920.1, 2976, 48, 59, -224, 286.7, 4032, 320,
          78, 269, 424.4, 4032, 320, 235, -100, 35.1, 3216, 128, -30, -72, 615.0, 144, 320, 79, -87,
          1492.8, 528, 1600, 22, 18, 4690.0, 912, 128, -47, 101, 1234.4, 816, 768, 56, 14, 533.9,
          1056, 128, -108, -72, 1614.3, 3840, 128, 23, 110, 1682.6, 576, 320, 68, -26, 156.8, 3840,
          320, 224, 127, 291.4, 4032, 320, -16, 392, 35.1, 2544, 128, 114, -30, 1253.8, 4032, 48,
          81, -206, 170.1, 4032, 320, -116, 793, 2021.7, 1920, 768, -28, -19, 2425.6, 1488, 128, 29,
          86, 386.6, 0, 320, -10, 96, 1804.5, 192, 1600, -22, -8, 1965.5, 3168, 768, -17, 32,
          2134.8, 864, 768, -30, 16, 515.4, 3792, 320, 12, 17, 1608.5, 1776, 320, 54, -7,
        ],
        noise: [
          [22, 21, 31, 22, 19, 24, 18, 30, 21, 29, 22, 34, 22, 23, 23, 23, 25],
          [15, 16, 16, 27, 27, 26, 26, 17, 17, 14, 16, 18, 16, 20, 13, 19, 9],
          [12, 12, 11, 45, 42, 31, 16, 18, 12, 11, 8, 8, 11, 11, 11, 11, 15],
        ],
      },
      {
        n: 4377,
        atoms: [
          105.9, 144, 320, 980, 6976, 69.6, 816, 768, -1526, -2798, 129.7, 1008, 768, 1874, 1373,
          73.6, 2496, 768, -1364, -1351, 37.6, 144, 320, -1250, -1801, 35.2, 528, 48, 4150, -125,
          121.2, 3888, 320, 399, -1021, 362.7, 2352, 768, -603, 810, 75.7, 1344, 768, -673, -532,
          111.6, 48, 320, -679, -1122, 223.7, 816, 320, 196, 1119, 149.0, 4176, 48, -431, -198,
          396.9, 816, 1600, -164, -433, 35.2, 3216, 48, -2458, 2326, 35.1, 1200, 48, 1681, 779,
          35.2, 2592, 48, 1547, -680, 329.3, 2112, 320, -838, 666, 399.1, 384, 320, -441, -679,
          35.1, 4128, 128, -147, 178, 166.6, 624, 1600, 32, -368, 141.4, 3600, 320, -227, 703,
          180.5, 96, 320, 105, 428, 336.4, 1200, 128, 199, 1100, 149.7, 2256, 320, -267, -571,
          405.3, 2976, 48, 607, -2044, 452.7, 48, 768, -360, -91, 849.6, 960, 1600, -178, 175, 38.1,
          1584, 768, -392, -64, 198.5, 3936, 320, -570, 294, 343.7, 3456, 768, -393, 120, 35.2, 336,
          48, -1091, -155, 510.5, 2064, 768, -289, 60, 480.6, 3888, 320, -377, -398, 841.4, 3072,
          128, -668, 400, 123.2, 4176, 128, -817, -558, 240.1, 960, 1600, -130, -108, 304.3, 240,
          320, -397, 90, 686.7, 1488, 768, -278, 4, 834.9, 432, 320, 140, -374, 515.3, 624, 768, 4,
          231, 676.6, 96, 768, -112, 223, 267.5, 1872, 768, -231, 80, 61.7, 2112, 768, -311, -55,
          35.2, 2064, 48, 469, -61, 625.5, 1584, 320, 233, 186, 35.1, 4176, 320, -124, 1129, 229.8,
          4032, 320, 427, 502, 528.4, 2976, 768, 29, 198, 732.9, 960, 768, -44, 179, 194.2, 528,
          1600, 77, 92, 97.8, 1296, 48, 624, -283, 467.9, 3264, 768, -181, -38, 873.5, 3408, 320,
          -160, -230, 920.3, 1056, 1600, -64, 75, 1538.9, 528, 1600, -46, 83, 428.7, 912, 128, -67,
          -384, 836.3, 720, 128, -215, 366, 460.7, 1296, 768, 155, -45, 131.1, 3552, 768, 65, 57,
          1148.5, 720, 768, 132, 71, 527.1, 2592, 128, 283, -1, 54.2, 480, 320, -26, -37, 302.8,
          2400, 320, 237, -193, 1031.8, 2784, 768, 51, 97, 270.7, 672, 768, 49, -158, 194.1, 4176,
          320, 191, -104, 590.8, 240, 320, -5, 206, 686.2, 3408, 768, 68, 117, 626.7, 1152, 128,
          112, 327, 1000.2, 96, 1600, 71, 28, 793.3, 1392, 768, 32, 103, 35.1, 4176, 320, -124,
          1129, 106.6, 960, 320, -3, 293, 398.9, 1584, 1600, -58, 31, 848.2, 4080, 128, 83, 379,
          717.4, 2112, 1600, -38, -67, 211.7, 1968, 1600, 74, -35, 296.8, 3984, 320, 20, 203, 878.7,
          1872, 768, 76, -69, 1352.4, 1200, 320, 18, -175, 35.2, 3456, 48, 143, 313, 362.2, 1920,
          768, -27, 249, 1027.9, 1680, 768, 47, 70, 1565.8, 3264, 768, 84, 52, 328.4, 3696, 320,
          -184, -72, 52.9, 384, 128, -451, 794, 189.1, 4128, 320, 365, 34, 829.2, 3552, 128, 236,
          103, 1194.5, 2496, 768, -44, 104, 1639.4, 192, 1600, 52, -17, 35.1, 2784, 128, -13, 195,
          1266.4, 576, 768, 78, 42, 1490.6, 1920, 768, -69, 49, 35.1, 2448, 128, -8, 578, 1725.0,
          2784, 320, 43, 122, 556.5, 1872, 320, -102, 112, 78.2, 3888, 320, -693, -103, 487.1, 0,
          320, 104, 103, 617.1, 2544, 768, 77, 45, 2039.2, 912, 1600, -22, 54, 963.0, 912, 320, 88,
          55, 214.5, 1200, 320, -218, -62, 283.6, 96, 320, -64, -143, 515.5, 3168, 768, 20, -111,
          835.0, 2688, 320, 67, 101, 439.5, 960, 1600, 72, 7, 35.2, 1632, 48, 357, 210, 938.1, 0,
          320, -36, -96, 1534.7, 384, 48, 270, 217, 1201.9, 1248, 768, 26, -62, 220.6, 4176, 320,
          -284, 143, 396.0, 4032, 320, 97, -235, 344.0, 3360, 128, 267, 89, 1894.3, 2640, 768, 47,
          -34, 336.5, 1056, 320, 8, -112, 2032.9, 576, 128, 41, 166, 893.8, 1584, 320, -127, -13,
          1265.1, 3312, 128, -182, 30, 297.8, 4128, 320, 302, 131, 145.9, 4176, 320, -341, -1180,
          35.1, 4176, 320, -124, 1129, 762.8, 480, 768, 32, -45, 1377.4, 2352, 768, -22, 47, 1108.4,
          3120, 320, -89, -36, 1172.4, 432, 320, 33, 87, 1570.8, 3072, 128, 147, 71, 638.1, 3744,
          320, -82, 86, 392.6, 480, 320, -80, -178, 634.4, 624, 768, -36, -53, 206.0, 4176, 320, 5,
          83, 381.8, 4176, 128, 92, -159, 1596.4, 3936, 320, -88, 1, 81.2, 0, 128, -60, -14, 1335.3,
          720, 320, 6, 87, 287.7, 1968, 320, 349, 84, 783.9, 2304, 768, -30, 26, 272.4, 3072, 768,
          64, -74, 2023.7, 2352, 320, -34, 64, 541.2, 192, 1600, 6, -16, 2469.8, 528, 48, 244, -9,
          1678.8, 1776, 320, 60, 30, 35.2, 3792, 48, 92, 87, 140.2, 1488, 1600, -9, 17, 1698.2,
          3552, 320, -10, -69, 604.4, 4176, 128, 172, -241, 1406.2, 192, 768, -30, 15, 1916.6, 1008,
          320, -40, 49, 1812.7, 2880, 768, 3, -40, 828.9, 1920, 320, -81, -1, 912.6, 1200, 320, 97,
          4, 357.8, 4176, 320, 174, 63, 219.4, 4176, 320, -261, 145, 1381.8, 3648, 320, -60, -4,
          1460.0, 2112, 768, -42, 0, 1491.8, 0, 1600, -21, -22, 1955.5, 432, 48, -93, 201, 2049.2,
          1776, 320, 11, -65, 1015.1, 3840, 320, 27, 48, 1576.1, 624, 320, 67, 23, 705.9, 144, 128,
          131, 23,
        ],
        noise: [
          [20, 30, 23, 18, 17, 35, 27, 27, 26, 30, 28, 29, 26, 33, 26, 24, 33, 11],
          [16, 28, 27, 25, 22, 24, 19, 26, 19, 17, 23, 23, 26, 24, 25, 24, 16, 1],
          [11, 20, 24, 16, 12, 14, 14, 15, 13, 11, 19, 20, 21, 16, 13, 12, 18, 0],
        ],
      },
      {
        n: 4122,
        atoms: [
          109.4, 144, 320, 5063, 4771, 69.7, 288, 1600, -1081, -1823, 112.2, 1152, 128, 2384, 4554,
          133.9, 480, 768, 1092, 1384, 489.5, 2832, 320, 1468, -1817, 63.5, 144, 128, -556, -2382,
          619.7, 3360, 48, 4050, 5559, 77.1, 1152, 1600, -127, -769, 358.3, 96, 320, -1554, -635,
          147.2, 3408, 320, 373, 1290, 334.9, 2448, 768, -983, -35, 499.2, 3600, 128, -609, -2428,
          35.1, 816, 128, -1087, -298, 54.0, 2688, 320, 789, 648, 165.5, 1824, 128, -964, 1929,
          717.3, 2784, 320, 1138, -247, 35.2, 96, 48, 988, 2795, 313.1, 1344, 1600, 100, 440, 380.0,
          1104, 768, -667, -270, 456.2, 2496, 320, 598, -824, 663.7, 1776, 768, -221, -514, 504.7,
          1296, 768, 150, 592, 147.2, 3888, 128, 1074, -273, 790.9, 3024, 768, 537, -59, 35.2, 384,
          48, 1242, 1722, 179.0, 192, 48, -2276, -922, 712.6, 240, 1600, -6, 361, 35.2, 1344, 48,
          -1528, -299, 1549.4, 1632, 768, -46, -462, 35.2, 2976, 48, -2249, 1784, 258.3, 3744, 128,
          -71, -1113, 281.1, 432, 768, 101, 444, 186.2, 2400, 768, 388, -173, 618.9, 2400, 768, 173,
          -397, 1205.5, 3120, 128, 1056, 579, 806.7, 1824, 768, -277, -379, 1542.2, 3744, 128, 538,
          -870, 943.7, 144, 320, -272, 584, 78.5, 2304, 1600, -205, -230, 561.5, 624, 768, -381,
          -145, 1256.3, 2832, 768, 292, -213, 154.8, 3264, 320, -309, 455, 711.8, 2640, 128, -414,
          -661, 382.8, 2016, 320, 62, -462, 35.1, 624, 128, 882, -456, 1338.2, 3552, 320, -300,
          -398, 203.2, 960, 768, 216, -247, 35.1, 3888, 128, -279, -360, 540.6, 2832, 768, 296,
          -166, 904.2, 3072, 768, 148, -295, 669.4, 912, 320, -490, -49, 830.3, 192, 768, 62, 330,
          35.2, 3648, 48, -773, -494, 1513.5, 1200, 768, 267, 29, 1622.6, 2304, 768, 270, 78, 968.4,
          2784, 128, 477, 636, 258.0, 2976, 768, 265, 34, 413.2, 2496, 768, 28, -222, 35.1, 1776,
          128, -253, -319, 1431.4, 96, 1600, 126, 35, 1428.6, 2928, 768, -27, -233, 665.1, 3216,
          768, 243, 135, 102.1, 0, 128, -444, -333, 1052.7, 3408, 320, 55, -286, 389.0, 1296, 320,
          181, -364, 1164.1, 1344, 320, -268, -240, 931.2, 1200, 1600, 150, -27, 1688.7, 2928, 320,
          188, -324, 773.6, 2160, 768, -253, 30, 142.1, 1488, 320, -40, 347, 225.3, 0, 1600, 6, 149,
          617.5, 48, 768, 9, -203, 1545.9, 816, 320, -110, -371, 1316.8, 3120, 128, -40, 496,
          1937.5, 3696, 128, -527, -330, 480.4, 1056, 320, -319, -68, 811.6, 624, 320, -6, 295,
          995.9, 3600, 320, 284, 35, 1322.8, 1296, 128, 486, -157, 1491.0, 288, 768, -80, -193,
          445.1, 336, 768, 80, -149, 1218.0, 2352, 320, 142, -239, 466.8, 3168, 768, -36, 190,
          845.5, 1200, 1600, 115, 45, 1538.6, 3552, 128, 194, 427, 214.7, 3888, 128, -1377, -887,
          1542.1, 1776, 48, -429, 551, 712.6, 1536, 320, -138, 260, 1801.6, 1488, 768, -17, 144,
          1757.5, 48, 768, -132, -17, 35.1, 2448, 128, -159, -191, 1015.9, 2976, 320, 15, 215,
          1225.7, 240, 48, 752, -337, 1013.8, 1824, 128, -13, 371, 330.3, 240, 1600, -73, -52,
          2020.0, 3072, 320, 124, 177, 920.1, 864, 48, 576, 440, 1306.5, 3888, 48, -776, -847,
          1583.2, 2640, 320, 188, 146, 555.1, 1728, 768, 118, -4, 1442.0, 1104, 48, 740, -258,
          929.0, 3888, 128, 53, -556, 1382.1, 96, 1600, 73, -62, 1295.2, 1920, 320, 92, 158, 99.0,
          2688, 768, -66, -24, 1785.8, 3264, 768, -126, -95, 741.6, 1008, 768, 75, -40, 1121.5,
          2832, 768, -129, 44, 1210.1, 3696, 128, 184, -237, 1633.8, 144, 768, 78, 99, 573.3, 192,
          768, 37, -131, 377.6, 192, 1600, 72, 80, 828.0, 48, 320, -81, -169, 1983.9, 1200, 320,
          134, 79, 971.1, 192, 1600, -6, -66, 604.8, 3408, 320, -155, -1, 269.3, 2304, 128, 324, 97,
          352.9, 2880, 768, -16, -100, 1698.5, 1632, 768, 90, 57, 35.1, 144, 48, 278, 107, 102.3,
          288, 768, -132, 42, 35.1, 1152, 320, -36, -111, 1153.7, 576, 128, -69, 264, 827.5, 2784,
          768, 38, -98, 742.5, 3744, 320, -126, 165, 1437.4, 1584, 320, -2, -168, 1936.8, 1968, 768,
          88, -36, 865.6, 2304, 48, 392, -507, 1757.4, 1824, 1600, 67, 3, 157.6, 3024, 768, 29, 48,
          521.7, 336, 768, -91, 25, 2187.2, 2160, 768, 98, 10, 1856.2, 2592, 320, -130, -32, 1661.6,
          528, 1600, 68, 0, 1214.5, 3408, 128, -64, 269, 341.5, 1488, 768, -80, 66, 1901.1, 576,
          768, 41, 69, 1145.6, 1200, 768, -57, 55, 693.6, 1488, 1600, 44, -45, 1361.9, 2448, 768,
          65, 42, 287.2, 3888, 320, 243, 377, 148.0, 3888, 320, 2316, 491, 265.8, 3840, 320, 86,
          262, 198.1, 816, 128, 97, 202, 1715.0, 1152, 320, 32, 121, 2132.0, 96, 768, 39, 57, 880.1,
          3120, 768, 48, -69, 1242.0, 1056, 768, -64, 48, 1072.9, 1536, 320, 115, -26, 1943.1, 3648,
          128, 244, 51, 1610.8, 1824, 1600, 34, -43, 505.0, 2496, 128, -112, -247, 389.2, 3456, 320,
          -50, -114, 1644.9, 3744, 320, -2, -77, 971.6, 2784, 768, -114, -17, 786.7, 1056, 1600, 46,
          27, 1048.7, 0, 320, -105, 25, 1727.0, 0, 768, 16, -66, 2132.1, 2496, 320, -76, 68, 1351.3,
          144, 768, 86, 12,
        ],
        noise: [
          [38, 54, 53, 56, 34, 38, 35, 40, 47, 42, 46, 43, 37, 40, 22, 84, 31],
          [26, 50, 39, 35, 41, 31, 28, 29, 32, 42, 34, 46, 47, 56, 51, 33, 3],
          [17, 23, 26, 23, 21, 26, 26, 22, 24, 37, 32, 37, 43, 39, 41, 33, 3],
        ],
      },
      {
        n: 4202,
        atoms: [
          109.2, 192, 320, 4959, 5193, 73.2, 816, 768, -871, -2998, 138.1, 1008, 768, 1923, 1113,
          35.2, 528, 48, 4768, 1674, 311.2, 144, 128, -3196, 1495, 59.1, 1824, 768, 502, 951, 35.1,
          240, 128, -1540, -593, 35.1, 48, 128, -1365, 73, 245.5, 288, 1600, -485, -66, 118.8, 1200,
          1600, 127, 374, 335.8, 1344, 768, -579, -306, 35.1, 1728, 128, -726, -832, 151.1, 3984,
          128, -116, 461, 416.4, 2352, 768, -567, 14, 99.0, 480, 320, 98, 1059, 373.0, 672, 768,
          359, -295, 386.1, 3264, 320, 344, 681, 213.1, 2832, 48, -1224, -1395, 35.1, 3984, 320, 33,
          -1007, 563.7, 480, 768, 146, -392, 391.3, 1632, 768, 397, -120, 244.6, 3888, 128, -891,
          612, 135.8, 2112, 320, 151, -554, 35.2, 384, 48, -1007, -306, 122.5, 3456, 320, 196, 417,
          260.9, 96, 128, -396, -1122, 358.1, 2688, 48, 226, 1641, 494.1, 3120, 48, 1300, -949,
          510.2, 3504, 128, 280, -733, 380.1, 432, 128, -139, 557, 723.9, 1296, 768, 246, 111, 35.2,
          2448, 48, 564, 816, 186.1, 528, 1600, 64, -210, 743.1, 144, 48, -337, 1200, 905.3, 3408,
          320, -340, -74, 83.6, 3216, 128, -376, -240, 35.2, 1104, 48, 278, 333, 242.6, 2304, 1600,
          -72, 123, 757.6, 960, 48, 1074, 14, 360.5, 1296, 768, 187, 24, 155.3, 3984, 320, -637,
          740, 678.8, 3600, 128, 483, -170, 35.1, 816, 128, -17, 364, 283.1, 3024, 768, -160, -19,
          35.1, 3984, 320, 33, -1007, 487.6, 2400, 128, -437, 27, 562.6, 1824, 768, 20, 169, 297.1,
          2064, 768, 162, -41, 763.3, 3264, 320, 15, -252, 852.3, 336, 1600, 111, 7, 209.8, 1536,
          128, -95, 149, 878.8, 2496, 320, 202, 103, 424.4, 912, 320, 225, 68, 661.9, 1008, 768,
          -50, 112, 786.6, 384, 1600, -63, -68, 974.2, 1344, 1600, 88, -20, 219.8, 3984, 128, 41,
          -106, 55.5, 2688, 320, -171, -218, 161.3, 3024, 768, 74, 21, 1267.6, 240, 320, -117, 135,
          872.8, 3792, 320, -55, 141, 491.1, 624, 128, -31, -326, 1469.2, 96, 768, -94, -26, 584.3,
          2688, 768, 89, 34, 301.3, 1152, 768, 128, -38, 225.2, 144, 768, 110, 142, 722.2, 3936,
          128, -1, -176, 939.8, 3120, 768, -56, -95, 851.9, 1824, 320, -46, -136, 35.1, 3648, 48,
          170, 89, 793.7, 48, 128, 58, -212, 731.4, 3024, 128, -180, -215, 855.9, 3552, 48, -491,
          188, 387.2, 1920, 768, 10, 74, 240.1, 2496, 48, -92, -112, 54.3, 1200, 768, 42, 141,
          929.6, 1200, 768, 23, 65, 846.8, 576, 320, 11, 123, 1616.9, 3504, 128, 57, 197, 35.2, 384,
          48, -1008, -306, 725.8, 2160, 320, -100, -114, 443.6, 96, 128, -153, 260, 1562.4, 816,
          768, -55, 49, 966.4, 3984, 128, -239, -316, 640.6, 672, 1600, 11, -65, 132.6, 624, 768,
          -73, -10, 1848.1, 3360, 128, -141, 123, 1155.4, 3360, 128, 100, 143, 1228.6, 1392, 128,
          66, -184, 1050.0, 576, 768, -29, -60, 224.0, 2736, 1600, -75, 37, 125.0, 3840, 320, 83,
          -90, 35.2, 2304, 48, 251, 103, 530.4, 48, 1600, 5, -28, 1386.6, 3504, 320, 66, -89,
          1412.6, 2400, 128, 52, -158, 355.4, 3216, 768, 14, -42, 1511.0, 960, 768, -60, 14, 35.1,
          3984, 320, 33, -1007, 242.4, 3984, 128, 81, 38, 775.6, 672, 768, 54, 22, 1018.8, 480, 48,
          -316, 34, 69.7, 3312, 128, -225, 140, 35.2, 48, 48, 108, -591, 1015.2, 1440, 1600, 37,
          -16, 685.8, 3984, 48, -527, -63, 1995.5, 3168, 128, 29, -140, 694.9, 192, 320, -81, -37,
          1818.9, 240, 48, -244, -176, 528.4, 2304, 768, 69, 13, 607.1, 1008, 768, -55, 20, 193.3,
          384, 1600, -32, 21, 158.0, 3936, 320, 30, 25, 1272.7, 1920, 768, -19, -37, 1062.6, 3888,
          48, 154, -266, 1400.5, 336, 1600, -28, 8, 422.1, 1488, 128, -95, 114, 1076.7, 912, 1600,
          14, 25, 1928.4, 336, 1600, -21, 22, 1213.0, 3696, 320, -55, -55, 1680.5, 3744, 320, -76,
          8, 507.6, 3792, 48, 230, -75, 35.1, 672, 320, 194, 227, 35.2, 2160, 48, -67, -496, 1626.0,
          1344, 768, -42, -5, 442.1, 1200, 48, -135, -221, 273.0, 192, 128, -129, -478, 440.2, 2064,
          1600, 26, -4, 35.1, 1632, 128, -163, 285, 1797.5, 2592, 768, 16, 41, 854.0, 2640, 768, 8,
          -31, 1215.6, 624, 320, -61, -19, 1586.7, 1824, 320, -69, 0, 263.4, 3936, 320, -104, 56,
          2025.0, 1824, 320, -6, 54, 1897.1, 672, 768, -32, -16, 1340.5, 3264, 320, -29, 60, 667.8,
          3168, 320, 16, 16, 586.0, 384, 320, -27, 102, 35.1, 2544, 128, -5, 303, 227.0, 1824, 320,
          -39, 24, 1051.6, 96, 320, 14, -53, 1141.8, 2160, 320, -50, 28, 751.8, 1440, 1600, -1, 36,
          137.7, 3984, 320, -134, 1151, 1342.2, 144, 320, 38, 33, 1446.1, 1152, 768, -34, 3, 910.5,
          3984, 128, 264, 454, 985.7, 1680, 1600, -17, -9, 1102.9, 2784, 1600, -26, -11, 1602.5,
          3024, 48, 10, 195, 40.6, 3696, 320, 89, -50, 2326.2, 192, 48, 164, -65, 1295.9, 1488, 320,
          -55, 14, 617.7, 1728, 48, -16, -217, 1494.1, 1872, 768, -30, 7, 2046.9, 288, 768, -18,
          -22, 630.5, 1200, 1600, -24, -13, 1646.3, 96, 768, 28, -3, 2235.4, 3744, 128, -76, 7,
        ],
        noise: [
          [15, 20, 18, 21, 21, 20, 16, 15, 12, 23, 23, 21, 23, 17, 25, 20, 31],
          [17, 14, 15, 15, 17, 18, 15, 14, 13, 18, 16, 15, 19, 18, 20, 18, 9],
          [12, 11, 11, 11, 11, 12, 11, 11, 13, 14, 11, 13, 13, 13, 17, 18, 7],
        ],
      },
    ],
  },
  {
    rpm: 2220,
    sr: 32000,
    ov: 192,
    beats: [
      {
        n: 1974,
        atoms: [
          92.0, 240, 320, 8319, 7725, 35.2, 144, 48, -13465, -1258, 77.7, 384, 768, -1729, -1473,
          234.4, 192, 128, -2326, 5752, 178.4, 720, 320, -188, -2045, 96.8, 48, 320, 1934, 1267,
          44.7, 1152, 320, -1157, -611, 442.7, 672, 128, 1791, 1498, 550.1, 192, 128, 2201, -1118,
          1020.1, 192, 48, 24, -3370, 357.0, 144, 128, 1372, 578, 41.0, 1488, 320, 495, 159, 35.1,
          768, 128, -18, 2060, 744.3, 48, 768, -532, 37, 222.2, 1728, 320, 428, 413, 35.1, 528, 128,
          1366, -402, 270.4, 912, 48, 288, -1793, 328.4, 1728, 320, 604, -74, 182.7, 1728, 320, 0,
          -276, 252.8, 1536, 320, -246, -392, 107.8, 1728, 320, 2, 604, 412.7, 0, 768, -408, 83,
          35.2, 240, 48, -62, 622, 882.9, 672, 320, 268, 416, 697.8, 336, 768, 46, 315, 1223.5, 144,
          128, -290, 763, 35.1, 1728, 320, -387, -751, 173.1, 1728, 320, -218, -269, 283.0, 1728,
          320, -328, 227, 157.2, 96, 1600, -46, -227, 35.1, 1056, 128, -42, 182, 833.8, 144, 320,
          224, -351, 158.9, 1728, 320, -483, -102, 74.6, 1680, 320, 97, 447, 272.6, 1008, 768, -146,
          53, 544.1, 48, 320, 246, -36, 341.3, 480, 768, 138, 129, 190.2, 1728, 320, 164, -218,
          39.7, 0, 128, -240, -1179, 393.1, 912, 768, 159, 167, 296.6, 1728, 320, -162, -40, 602.1,
          576, 768, -176, 65, 180.7, 1728, 320, -46, -282, 78.0, 1728, 320, 459, 23, 183.8, 1728,
          320, 24, -271, 1035.7, 288, 128, -284, 346, 1652.1, 720, 48, 931, 80, 2488.3, 144, 48,
          101, -1111, 1867.3, 144, 48, -13, -1309, 2706.0, 720, 48, -627, -799, 87.8, 1728, 320,
          390, 287, 514.6, 336, 768, 18, -164, 189.3, 1728, 320, 147, -227, 307.7, 1728, 320, 88,
          -169, 846.4, 48, 128, 190, -281, 214.5, 912, 1600, -102, 74, 926.8, 1728, 320, -1025,
          -843, 766.9, 1200, 768, 2, 172, 92.9, 1728, 320, 315, 404, 185.7, 1728, 320, 68, -259,
          79.1, 1728, 320, 457, 55, 176.0, 1728, 320, -154, -281, 274.4, 1680, 320, -67, -148,
          375.8, 1728, 320, 394, 485, 266.1, 1728, 320, -268, 567, 148.5, 1728, 320, -574, 99, 35.1,
          1728, 320, -386, -751, 166.8, 1728, 320, -351, -216, 35.2, 336, 48, 780, -586, 268.6,
          1728, 320, -295, 525, 302.5, 0, 768, 57, 217, 1437.7, 576, 128, -308, 120, 1113.4, 144,
          320, -219, -24, 4948.1, 96, 48, 225, 625, 1556.5, 960, 128, -16, 306, 438.6, 288, 768,
          -74, 120, 161.5, 1728, 320, -444, -145, 424.5, 1584, 320, 0, 229, 293.1, 1728, 320, -221,
          20, 2026.0, 720, 128, -35, 298, 184.2, 1728, 320, 35, -268, 73.9, 1680, 320, 111, 430,
          1037.9, 1680, 320, -62, -97, 896.9, 240, 1600, 70, 0, 123.4, 1248, 768, -79, 81, 35.2,
          864, 48, -187, -201, 492.8, 912, 320, 83, 117, 35.1, 1728, 320, -387, -751, 165.6, 1728,
          320, -373, -202, 273.2, 1728, 320, -328, 437, 387.9, 1728, 320, 158, 135, 2282.6, 96, 320,
          137, -35, 277.1, 1728, 320, -340, 356, 165.2, 1728, 320, -381, -197, 1446.7, 192, 128,
          256, 48, 886.6, 1728, 320, 1381, 526, 257.2, 1728, 320, -138, 682, 709.3, 1728, 320, 260,
          351, 403.9, 1728, 320, 201, -794, 4065.9, 720, 48, -438, -131,
        ],
        noise: [
          [63, 48, 61, 79, 63, 38, 42, 54],
          [52, 79, 32, 43, 36, 19, 18, 29],
          [145, 71, 36, 44, 29, 15, 14, 85],
        ],
      },
      {
        n: 1951,
        atoms: [
          90.6, 240, 320, 7365, 7946, 35.2, 144, 48, -8923, -1821, 229.6, 192, 128, -1910, 3064,
          56.3, 528, 320, 1446, 1828, 122.4, 48, 320, 1156, 1670, 35.1, 384, 128, -3246, 727, 817.1,
          192, 128, -2114, 561, 422.9, 144, 128, -939, 2146, 83.3, 624, 1600, 491, -37, 1654.2, 192,
          48, -1909, -2877, 1046.7, 96, 128, 600, -1560, 299.3, 576, 320, 578, -434, 177.7, 1728,
          320, -249, -402, 35.1, 240, 128, -1731, 1299, 304.4, 1728, 128, 49, -15, 134.0, 816, 768,
          358, -75, 355.8, 192, 1600, -154, -307, 180.9, 1728, 320, -187, -447, 88.8, 1536, 320, 40,
          -182, 672.2, 48, 768, -52, 233, 273.8, 1728, 320, 65, 381, 1166.9, 48, 320, 195, 427,
          55.5, 96, 128, 793, -1136, 411.5, 1104, 320, 348, -103, 513.7, 48, 320, 462, -59, 751.0,
          1728, 128, 310, 431, 135.5, 1296, 320, 133, 774, 821.6, 336, 320, -33, 203, 751.9, 1296,
          128, 218, 478, 342.0, 528, 768, -113, 70, 138.2, 1728, 320, -304, 511, 275.2, 1728, 320,
          42, 372, 887.8, 96, 320, -278, 209, 202.6, 144, 128, -1643, -3861, 393.8, 1728, 320, 304,
          172, 35.2, 1152, 48, -416, 749, 265.3, 1728, 320, 220, 402, 134.5, 1728, 320, -232, 581,
          453.3, 672, 768, 125, 129, 1084.0, 336, 48, -790, -618, 1516.1, 48, 768, 68, 107, 2057.2,
          192, 320, -73, 224, 920.6, 1728, 128, 106, -354, 54.6, 576, 320, 20, -294, 365.9, 1248,
          768, -11, 140, 256.3, 1728, 320, 381, 361, 714.5, 576, 320, 155, -119, 387.9, 1728, 320,
          376, 140, 66.2, 1632, 320, -481, 2, 1071.9, 1728, 128, -46, -428, 3890.5, 144, 128, 155,
          219, 586.3, 336, 768, -106, 28, 105.1, 1728, 320, 546, 665, 234.3, 1728, 320, 623, 27,
          151.8, 1680, 320, -302, -123, 901.5, 1728, 320, 269, -762, 728.7, 1728, 128, 766, 169,
          35.2, 1728, 320, 115, -709, 196.9, 1728, 320, 173, -530, 4969.8, 96, 128, -234, 137,
          1318.0, 48, 320, -92, -131, 1742.8, 240, 128, -288, -17, 302.9, 1728, 320, -205, -16,
          427.3, 1728, 320, -12, -130, 299.7, 1728, 320, -204, 40, 203.4, 1200, 768, 164, 62, 125.9,
          1728, 320, -26, 701, 1104.4, 1104, 768, -65, 53, 35.1, 96, 48, 213, 396, 806.3, 1584, 320,
          150, 67, 2399.2, 96, 128, 246, -1, 161.6, 192, 1600, -309, 6, 270.9, 1728, 320, 116, 395,
          396.9, 48, 1600, 32, -45, 877.0, 1008, 768, -66, -16, 4091.9, 96, 320, -29, -127, 35.1,
          1728, 320, 114, -709, 170.4, 1728, 320, -369, -268, 297.6, 1728, 320, -199, 76, 414.9,
          1728, 320, 44, 69, 291.1, 1728, 320, -163, 183, 182.1, 1728, 320, -161, -462, 1562.5, 480,
          128, -208, -55, 1008.0, 912, 768, 54, 24, 1178.0, 96, 768, 35, 59, 110.9, 1008, 768, -553,
          -27, 35.1, 1728, 320, 114, -709, 178.5, 1728, 320, -233, -415, 297.2, 1728, 320, -198, 83,
          186.3, 1728, 320, -71, -503, 687.7, 288, 1600, -29, -42, 3470.7, 96, 128, -72, -143,
          2636.8, 144, 128, -97, 153, 35.2, 0, 128, 375, -2008, 248.8, 624, 1600, -33, 112, 839.1,
          144, 768, 40, -51, 962.9, 1728, 320, -184, 657, 427.1, 1728, 320, -12, -128, 311.2, 1728,
          320, -171, -153, 184.1, 1728, 320, -119, -483,
        ],
        noise: [
          [52, 55, 35, 54, 29, 36, 40, 33],
          [50, 68, 26, 22, 16, 14, 19, 44],
          [83, 75, 24, 13, 11, 12, 11, 87],
        ],
      },
      {
        n: 1920,
        atoms: [
          92.8, 240, 320, 8755, 5670, 226.5, 144, 48, -6427, -14915, 79.5, 384, 768, -1611, -2063,
          484.9, 96, 128, 756, 3779, 185.4, 240, 48, 3043, -3302, 56.4, 1104, 320, -1107, -368,
          304.9, 144, 768, 842, -557, 190.2, 1680, 320, 118, -380, 35.2, 768, 48, 1844, 2741, 756.8,
          96, 128, 1547, -266, 163.1, 48, 48, 47, 3326, 310.2, 1632, 320, 1004, -293, 35.1, 192,
          320, 985, 974, 35.2, 1008, 48, 1323, -730, 165.2, 1680, 320, -273, -284, 569.2, 432, 48,
          329, -2115, 331.9, 816, 768, -347, -29, 240.6, 1584, 320, 501, -46, 35.1, 1392, 320, -891,
          1081, 1633.9, 144, 128, -899, -116, 35.2, 912, 48, 64, 240, 892.2, 48, 128, -652, 112,
          752.4, 1200, 320, 331, 292, 129.7, 1680, 320, -256, 304, 278.2, 1680, 320, -186, 77,
          1108.9, 144, 128, 270, -714, 491.1, 48, 768, 55, -251, 182.4, 1680, 320, -9, -400, 317.1,
          1680, 320, 38, -212, 913.2, 768, 128, -501, -131, 2187.9, 144, 48, -946, 537, 426.4, 720,
          768, 90, -147, 643.6, 1584, 128, 86, 446, 599.8, 192, 320, 364, 29, 240.7, 0, 1600, -159,
          -167, 843.3, 240, 768, 126, -5, 192.0, 1680, 320, 145, -370, 91.5, 1680, 320, 437, 237,
          1925.5, 240, 128, -320, 134, 796.4, 1680, 320, -70, 288, 185.2, 1680, 320, 38, -398,
          302.7, 1680, 320, -108, -171, 192.0, 1680, 320, 145, -370, 74.4, 1680, 320, 541, -125,
          175.8, 1680, 320, -118, -381, 620.8, 960, 128, -145, 399, 4988.3, 144, 48, 166, -893,
          115.9, 144, 1600, -215, -499, 957.9, 1680, 320, 410, -813, 288.2, 1680, 320, -192, -37,
          184.8, 1680, 320, 32, -398, 69.6, 1680, 320, 521, -233, 166.4, 336, 1600, 96, -80, 311.5,
          336, 1600, -177, -207, 1248.8, 48, 320, 34, 174, 1553.2, 432, 320, 50, 169, 393.9, 1344,
          768, 114, 92, 2449.3, 192, 128, -265, -111, 258.7, 1680, 320, -26, 240, 158.9, 1680, 320,
          -339, -194, 278.5, 1680, 320, -187, 73, 35.1, 1680, 320, -139, -643, 164.4, 1680, 320,
          -282, -274, 918.1, 576, 128, -142, 242, 35.1, 48, 128, -428, -911, 270.8, 1680, 320, -146,
          155, 366.9, 1680, 320, 112, 194, 801.7, 1488, 320, -121, -138, 241.4, 1680, 320, 195, 222,
          119.5, 1680, 320, -85, 406, 35.1, 1680, 320, -139, -643, 168.5, 1680, 320, -229, -323,
          855.7, 1104, 320, -157, -15, 275.4, 1680, 320, -175, 107, 2038.5, 96, 320, 143, -27,
          177.1, 1680, 320, -97, -387, 4970.1, 192, 128, 132, -175, 1052.2, 1536, 320, 32, -94,
          762.6, 0, 1600, -44, -13, 2679.1, 144, 128, 134, 157, 282.6, 1680, 320, -196, 26, 387.4,
          1680, 320, -128, 201, 499.0, 1680, 320, 111, -23, 379.5, 1680, 320, -33, 227, 256.5, 1680,
          320, 1, 248, 122.2, 1680, 320, -134, 387, 35.1, 1680, 320, -139, -643, 173.2, 1680, 320,
          -160, -364, 522.3, 0, 1600, -51, 13, 4761.4, 96, 48, 335, -222, 269.2, 1680, 320, -133,
          170, 369.6, 1680, 320, 84, 208, 35.2, 1056, 48, -314, -1414, 257.4, 1296, 768, -1, 217,
          35.1, 816, 48, 412, -268, 122.6, 1680, 320, -141, 384, 231.8, 1680, 320, 296, 136, 320.2,
          1536, 320, 20, 293, 888.7, 1680, 320, 535, 1267, 733.8, 1680, 128, -843, 96,
        ],
        noise: [
          [60, 55, 42, 37, 40, 46, 33, 39],
          [70, 64, 35, 17, 20, 12, 20, 49],
          [140, 52, 13, 15, 12, 13, 13, 57],
        ],
      },
      {
        n: 1907,
        atoms: [
          94.3, 240, 320, 9903, 5439, 35.2, 144, 48, -10394, 671, 235.4, 192, 128, 604, 5686, 74.2,
          384, 768, -1598, -1853, 35.2, 144, 128, -4532, 4602, 506.3, 96, 128, -386, 2247, 100.4,
          720, 768, 855, 182, 35.2, 48, 48, 1488, 802, 326.1, 528, 128, -734, 995, 186.8, 1584, 320,
          293, 37, 298.1, 1680, 128, -1, 271, 132.4, 1680, 320, -364, 410, 266.0, 1344, 768, 259,
          -234, 609.4, 192, 48, 1893, 759, 135.6, 624, 768, 333, 1026, 515.5, 0, 768, -254, -99,
          57.8, 144, 1600, -484, 203, 1585.0, 144, 128, -561, -542, 266.6, 1680, 320, 195, 377,
          407.1, 192, 768, -197, -226, 654.5, 1392, 320, 263, 278, 727.6, 336, 768, -103, -253,
          138.6, 1680, 320, -428, 350, 330.5, 1584, 320, -656, -8, 263.9, 0, 768, 202, -218, 35.1,
          1680, 320, -99, -248, 191.9, 1680, 320, -206, -266, 219.3, 1104, 768, 145, -105, 104.6,
          1680, 320, 15, 442, 2322.1, 96, 128, 547, -116, 448.9, 528, 768, 128, -72, 606.5, 0, 1600,
          113, -58, 35.1, 1056, 128, -68, -205, 248.7, 1680, 320, 306, 196, 917.9, 768, 320, -180,
          -187, 608.3, 1680, 128, 5, 339, 105.7, 1680, 320, 1, 449, 800.1, 1248, 128, 325, 246,
          181.3, 1584, 320, 345, 47, 293.6, 1680, 320, -69, 390, 35.1, 1680, 320, -99, -248, 173.8,
          1680, 320, -431, -122, 1065.0, 192, 128, -314, -254, 328.3, 720, 768, -112, 56, 281.5,
          1680, 320, 46, 426, 164.7, 192, 1600, 317, 23, 1505.7, 288, 320, 152, 71, 900.4, 432, 48,
          -267, 662, 396.6, 1680, 320, 642, 359, 275.0, 1680, 320, 113, 418, 590.0, 480, 768, 36,
          84, 67.5, 624, 768, -118, 52, 4830.8, 96, 128, 229, 250, 160.5, 1680, 320, -508, 54, 35.1,
          1680, 320, -99, -248, 182.7, 1680, 320, -332, -212, 1226.3, 48, 320, 175, 126, 298.1,
          1680, 320, -103, 360, 1983.5, 48, 320, -43, 157, 774.7, 576, 768, 105, 38, 2728.5, 96,
          128, -7, -270, 859.0, 1584, 320, 69, 195, 388.3, 912, 768, 11, 82, 184.9, 1680, 320, -304,
          -229, 291.9, 1680, 320, -54, 399, 421.0, 1680, 320, 434, 696, 997.4, 1632, 320, -23, -277,
          3858.4, 144, 128, 35, -232, 2428.5, 192, 128, 110, -221, 305.5, 1680, 320, -143, 297,
          177.2, 1680, 320, -396, -161, 674.5, 48, 320, 153, 132, 279.1, 1680, 320, 71, 426, 1074.3,
          1056, 320, -110, -24, 427.1, 1680, 320, 333, 729, 127.8, 1680, 320, -307, 444, 35.1, 1680,
          320, -99, -248, 168.0, 1680, 320, -476, -50, 295.2, 1680, 320, -82, 380, 188.9, 1680, 320,
          -249, -253, 35.2, 384, 48, 624, -1143, 688.6, 960, 320, 100, 76, 1584.6, 432, 320, -101,
          -51, 496.1, 1680, 320, 473, -710, 359.6, 1680, 320, 289, -84, 1313.9, 1680, 128, 179, 124,
          1089.0, 96, 48, -733, 137, 4672.2, 192, 48, 203, -359, 253.1, 1680, 320, 290, 250, 1811.5,
          240, 128, -71, -154, 414.3, 1296, 768, 101, 31, 881.0, 1104, 768, -62, -29, 144.9, 624,
          1600, 656, -540, 3500.2, 1632, 48, -106, 322, 383.2, 96, 128, -154, 512, 321.8, 1680, 320,
          -145, 122, 35.1, 1680, 320, -99, -248, 177.8, 1680, 320, -390, -167, 484.4, 1680, 320, 66,
          -422, 1249.9, 432, 768, -32, -46,
        ],
        noise: [
          [37, 27, 31, 39, 34, 39, 53, 60],
          [47, 56, 21, 42, 37, 28, 52, 55],
          [113, 56, 17, 19, 31, 28, 47, 54],
        ],
      },
      {
        n: 1887,
        atoms: [
          94.7, 240, 320, 8359, 6073, 35.2, 144, 48, -12752, 1193, 234.2, 192, 128, -579, 6308,
          80.8, 384, 768, -1351, -1302, 35.1, 192, 48, -3582, 1617, 132.8, 528, 768, 38, 1295,
          695.6, 240, 48, 892, 4599, 527.1, 96, 48, -31, 2404, 101.0, 864, 768, 383, -481, 215.4,
          48, 320, -663, 1075, 266.7, 1632, 320, -320, 10, 154.3, 1632, 320, -119, 333, 1549.8, 144,
          128, -751, 926, 810.6, 288, 128, 823, -714, 324.8, 96, 768, -636, 92, 266.2, 1632, 320,
          -317, 20, 35.1, 1344, 128, 157, -820, 137.0, 1680, 320, -46, 493, 317.2, 1680, 128, 40,
          57, 392.9, 240, 320, 169, -160, 35.1, 1200, 128, 555, -196, 204.0, 1296, 768, 292, 145,
          343.0, 624, 768, 103, -376, 2457.5, 144, 48, -404, -1162, 93.0, 48, 768, 692, -1018,
          1805.1, 144, 128, -157, -439, 817.8, 672, 320, -188, 241, 280.9, 528, 768, 215, 72,
          2089.7, 240, 48, -617, 688, 183.1, 1632, 320, 192, 25, 338.9, 1680, 320, -245, 32, 204.7,
          1680, 320, -258, -436, 1402.3, 96, 128, -110, -322, 703.6, 1344, 320, 114, 232, 404.4,
          1392, 320, -17, 231, 49.1, 1680, 320, 179, -436, 223.0, 1680, 320, 36, -529, 864.6, 1680,
          128, -621, 974, 328.3, 1680, 320, -175, 163, 165.3, 1680, 320, -426, 189, 1089.0, 192,
          320, -50, -188, 422.5, 816, 768, 9, 102, 291.2, 1680, 320, 306, 228, 148.6, 0, 1600, -82,
          113, 35.1, 240, 128, 1428, -451, 777.2, 1104, 320, 171, 65, 114.0, 1536, 320, -199, 5,
          35.1, 1680, 320, -44, -426, 188.0, 1680, 320, -435, -207, 545.2, 192, 128, 300, -231,
          454.9, 0, 768, 38, -33, 959.1, 864, 128, 278, -28, 1009.7, 1632, 128, -29, 296, 343.0,
          1680, 320, -257, -24, 474.4, 1680, 320, -264, 70, 324.6, 1680, 320, -138, 200, 191.4,
          1632, 320, 287, 47, 743.3, 480, 320, -97, 154, 4125.1, 336, 48, -548, 48, 4871.7, 96, 128,
          215, 17, 821.2, 1248, 768, 10, 73, 86.7, 1680, 320, 543, 11, 217.9, 1680, 320, -50, -522,
          345.1, 48, 768, -200, -386, 1656.7, 192, 128, 75, -226, 334.8, 1680, 320, -224, 87, 464.0,
          1680, 320, -87, 186, 1522.5, 432, 128, -194, -5, 2802.4, 96, 128, 37, -206, 119.4, 1680,
          320, 256, 457, 264.7, 1680, 320, 478, -109, 797.7, 1680, 128, 318, -514, 2550.0, 144, 320,
          46, -94, 1884.3, 96, 320, -106, 52, 724.6, 0, 320, -241, -100, 1039.4, 0, 768, -99, -15,
          119.8, 1680, 320, 250, 459, 35.1, 1680, 320, -44, -426, 193.4, 1680, 320, -392, -292,
          326.4, 1680, 320, -157, 182, 242.6, 1296, 768, 45, -38, 470.2, 720, 768, 44, 79, 1007.7,
          1680, 128, 540, -1, 408.1, 1680, 320, 350, -281, 281.0, 1680, 320, 411, 123, 134.3, 1680,
          320, 0, 500, 35.1, 1680, 320, -44, -426, 196.2, 1680, 320, -365, -332, 3642.2, 336, 128,
          -157, -14, 306.4, 336, 1600, 74, 38, 993.9, 192, 768, -39, -48, 620.2, 240, 768, -27, -20,
          2032.2, 144, 320, -49, 81, 3238.3, 96, 48, -269, -86, 114.7, 864, 768, -173, 94, 555.1,
          960, 768, 23, 19, 434.5, 1680, 320, 350, 67, 298.5, 1680, 320, 210, 274, 171.4, 1632, 320,
          38, 79, 1278.8, 0, 768, 18, 24,
        ],
        noise: [
          [65, 29, 40, 40, 40, 43, 28, 27],
          [32, 54, 30, 23, 18, 13, 21, 44],
          [104, 54, 23, 11, 13, 17, 22, 76],
        ],
      },
    ],
  },
  {
    rpm: 3136,
    sr: 32000,
    ov: 192,
    beats: [
      {
        n: 1456,
        atoms: [
          116.9, 144, 320, -3523, -5808, 58.3, 96, 768, 1465, 2165, 270.0, 144, 128, 5337, 1667,
          157.0, 720, 320, 468, 2036, 35.1, 1152, 128, 944, 1540, 791.8, 144, 128, 449, 2396, 35.2,
          1008, 48, -2976, 1879, 35.2, 288, 48, 2074, 118, 292.7, 624, 128, 389, -1550, 1119.0, 96,
          320, 470, 794, 468.5, 144, 768, -418, 163, 916.7, 96, 320, 592, -457, 186.7, 336, 320,
          -475, 657, 35.1, 192, 128, -1804, 320, 2035.8, 144, 128, -145, 902, 514.4, 624, 48, -776,
          -1470, 284.2, 1200, 128, -288, -153, 35.2, 816, 128, -523, 22, 653.1, 144, 128, -711, -47,
          297.6, 480, 48, -428, -1055, 2621.5, 144, 48, 1099, -357, 452.5, 768, 320, 236, -155,
          1149.3, 192, 320, -85, -309, 972.3, 288, 768, -107, 173, 1023.4, 432, 768, -173, -60,
          328.2, 720, 768, 245, -90, 1448.0, 144, 128, 249, 434, 234.1, 816, 320, 133, 400, 104.8,
          0, 128, 222, 210, 833.1, 240, 128, -101, 405, 1616.4, 96, 128, 117, 292, 615.1, 912, 320,
          -153, 62, 336.8, 1248, 320, -1037, -304, 195.1, 1200, 128, 195, 295, 1096.7, 1200, 320,
          -193, -78, 4703.6, 240, 48, -412, -341, 1536.8, 240, 320, -83, -111, 2246.6, 192, 128,
          170, 204, 1149.7, 912, 320, 91, 86, 979.6, 1248, 320, -215, 355, 816.5, 1248, 320, -832,
          718, 398.0, 48, 320, -39, 120, 3102.2, 192, 48, -20, -517, 270.8, 1008, 320, 69, 286,
          939.4, 1248, 320, 141, 218, 793.0, 624, 768, -55, -59, 1117.2, 1248, 320, 497, 32, 410.5,
          1248, 320, 856, 248, 269.2, 1248, 320, 327, 902, 760.5, 1248, 320, 220, -366, 927.9, 1248,
          320, 181, 47, 410.2, 1248, 320, 859, 239, 1282.1, 48, 320, 38, -116, 227.2, 576, 768, -68,
          -42, 1094.7, 240, 768, 34, 56, 323.9, 1200, 320, 446, -521, 4592.6, 144, 48, -137, 366,
          707.2, 48, 128, 61, -185, 1984.6, 240, 320, -99, 37, 3901.9, 240, 48, 353, 78, 844.2, 960,
          320, 80, 82, 52.7, 96, 768, -510, -92, 479.7, 1248, 320, -655, -703, 773.5, 1152, 320,
          -48, 51, 1511.0, 960, 320, 88, -63, 1046.6, 1200, 320, 400, 124, 1218.2, 1248, 128, -268,
          10, 211.2, 1248, 320, -857, -617, 354.0, 1200, 320, -20, 65, 2757.5, 96, 48, 5, 316,
          1455.6, 432, 320, -30, 85, 898.5, 1200, 320, -101, 300, 1035.0, 1248, 320, -135, 61,
          1787.5, 192, 768, 46, 4, 323.1, 0, 1600, 49, -3, 546.1, 0, 1600, 45, -23, 878.5, 1248,
          320, -547, -514, 420.9, 1152, 320, 24, 27, 757.1, 1248, 320, 165, -519, 667.7, 672, 320,
          -44, 23,
        ],
        noise: [
          [29, 32, 32, 36, 25, 33],
          [41, 43, 20, 22, 21, 30],
          [66, 77, 16, 16, 13, 12],
        ],
      },
      {
        n: 1473,
        atoms: [
          124.9, 192, 128, -8042, -3580, 81.4, 432, 128, -3043, -2810, 35.2, 1008, 48, -2944, -4059,
          35.1, 96, 128, 694, 1441, 169.1, 288, 768, -705, -607, 896.7, 144, 128, 2393, 1577, 522.4,
          96, 128, 2196, 911, 35.2, 912, 48, 1945, -1263, 198.0, 96, 128, -1853, 3040, 334.1, 816,
          320, 45, 1274, 35.1, 384, 128, -374, 486, 811.6, 144, 320, 745, -176, 1981.4, 192, 48,
          481, 2472, 91.4, 0, 768, 542, 98, 35.1, 1200, 128, -271, 104, 216.7, 768, 768, -638, 32,
          309.7, 48, 768, -227, 449, 485.4, 1056, 320, -444, 610, 124.8, 1104, 320, -2106, 320,
          649.1, 240, 128, -658, -245, 278.7, 1248, 320, -715, -5, 143.5, 1248, 320, -966, -501,
          35.1, 1248, 320, 356, 79, 424.4, 384, 768, 19, -170, 800.8, 864, 320, 33, 341, 1121.5,
          336, 128, 121, -623, 232.8, 1248, 320, 416, 628, 359.0, 1152, 320, 1230, 183, 35.2, 672,
          48, -33, 1755, 755.3, 96, 768, -145, -129, 1481.7, 240, 128, -239, 447, 35.1, 192, 128,
          -1744, 2737, 2036.0, 288, 320, 89, 262, 398.8, 1248, 320, -368, 871, 244.6, 1248, 320, 25,
          741, 927.5, 720, 768, 98, -165, 115.8, 1200, 320, -1040, -663, 2115.0, 96, 128, -41, 384,
          1067.8, 48, 320, -213, -50, 4589.2, 192, 128, -400, 52, 378.0, 720, 768, 325, 2, 289.3,
          1152, 320, 438, 312, 875.1, 192, 768, -5, 95, 2769.2, 144, 48, 742, 266, 969.1, 816, 768,
          59, -138, 505.1, 144, 48, -152, -564, 2411.0, 96, 320, 178, -46, 1039.7, 1104, 320, 45,
          -199, 180.5, 384, 768, -90, 144, 779.8, 432, 768, -114, -51, 929.6, 1200, 320, -734, -259,
          818.0, 1248, 320, -415, 140, 4817.9, 240, 128, -80, 267, 404.8, 1248, 320, -460, 640,
          265.6, 1248, 320, -589, 425, 118.6, 528, 768, -52, 216, 945.5, 1248, 320, -506, -593,
          1090.3, 1248, 320, -890, -710, 1227.1, 48, 768, 71, 60, 284.9, 0, 768, 124, -244, 405.8,
          1248, 320, -468, 595, 1879.3, 96, 320, 17, -111, 517.6, 240, 768, -41, 103, 979.8, 1248,
          320, 274, -940, 269.7, 1248, 320, -656, 302, 141.6, 1248, 320, -997, -438, 35.1, 1200,
          320, -92, 146, 1497.7, 576, 768, 5, -68, 874.0, 1152, 320, 143, -54, 1116.2, 1200, 320,
          187, 959, 1000.1, 1248, 320, 508, -551, 419.8, 0, 320, -136, -276, 752.2, 720, 768, 49,
          -54, 861.6, 1248, 320, 1316, -59, 1188.8, 1248, 320, -87, 676, 181.0, 1200, 320, 607, 98,
          308.6, 1248, 320, -30, -752, 438.5, 1248, 320, 931, -531, 3329.5, 240, 48, 19, -375,
          575.7, 240, 768, -61, 108,
        ],
        noise: [
          [53, 45, 56, 36, 26, 35],
          [43, 60, 27, 23, 26, 48],
          [63, 73, 22, 16, 16, 25],
        ],
      },
      {
        n: 1464,
        atoms: [
          123.4, 144, 320, 160, -7423, 307.4, 144, 48, 3203, 11648, 35.2, 1008, 48, -3035, -3527,
          35.2, 912, 48, 4790, -1151, 62.5, 192, 320, 1388, 1260, 35.2, 720, 48, 2123, 2818, 800.0,
          144, 320, -1610, 143, 155.5, 96, 48, -806, 3917, 914.8, 96, 128, 236, 2645, 164.9, 384,
          320, 1333, -866, 441.8, 864, 48, -2111, -2030, 1095.1, 192, 128, 1633, 634, 450.0, 144,
          128, 27, -1303, 326.5, 288, 768, 244, 246, 266.4, 1200, 320, -416, -1840, 189.8, 192, 48,
          -2318, -1832, 1256.6, 240, 48, -1759, 1079, 2528.3, 144, 128, -989, -339, 846.6, 144, 768,
          -225, 162, 178.7, 1248, 320, -663, -359, 331.2, 1248, 320, -548, -1, 234.3, 576, 768, 423,
          -215, 1874.3, 192, 128, -347, 801, 106.8, 1008, 320, 111, -780, 460.2, 48, 128, 117, 327,
          213.5, 1248, 320, 109, -722, 1455.3, 96, 320, -200, 271, 314.4, 1152, 320, 641, -82,
          670.6, 192, 128, 102, -716, 35.1, 480, 128, -557, 246, 413.6, 1248, 320, 553, 147, 786.5,
          48, 768, 242, 0, 228.7, 336, 128, 59, -364, 283.4, 720, 768, -334, -204, 2371.0, 240, 48,
          935, -524, 1003.0, 240, 768, -152, 78, 65.9, 0, 128, -58, 743, 712.4, 1104, 320, 192,
          -381, 129.4, 1248, 320, -156, 587, 280.0, 1248, 320, 291, 575, 1205.4, 48, 320, -68, -230,
          606.5, 624, 320, 193, -31, 401.5, 1248, 320, 583, -115, 971.7, 672, 768, 93, 81, 1098.6,
          1248, 320, -496, 1355, 938.1, 1248, 320, -1092, 408, 280.6, 1248, 320, 277, 581, 97.7,
          912, 320, 525, 487, 387.5, 384, 768, -69, 281, 451.1, 1056, 320, 176, -244, 1506.4, 1104,
          128, -268, -142, 1052.2, 768, 768, 66, -74, 169.1, 1248, 320, -733, -122, 298.8, 1248,
          320, -154, 595, 1120.0, 240, 320, 94, -137, 1919.9, 288, 128, -140, 291, 808.2, 1248, 128,
          107, -766, 204.7, 528, 768, -136, -249, 1169.9, 720, 768, 84, -7, 2551.1, 336, 128, 318,
          20, 413.8, 1248, 320, 551, 152, 2448.1, 96, 128, -119, -282, 286.6, 1248, 320, 136, 620,
          164.3, 1248, 320, -733, 3, 995.8, 1248, 320, 422, -394, 874.7, 480, 768, 2, 106, 35.1,
          1248, 320, -499, -846, 187.4, 1248, 320, -529, -541, 309.9, 1248, 320, -376, 457, 1298.9,
          48, 768, 102, 8, 194.4, 1248, 320, -381, -650, 1140.3, 1248, 320, 467, -702, 238.3, 864,
          768, -643, 45, 3644.7, 192, 48, -378, -260, 4946.4, 192, 128, -170, -127, 924.5, 960, 320,
          39, -133, 333.7, 1248, 320, -540, -60, 475.4, 1248, 320, -571, -495, 1550.4, 576, 320,
          -114, 48, 357.7, 1248, 320, -208, -494,
        ],
        noise: [
          [61, 66, 42, 35, 51, 39],
          [57, 45, 32, 27, 25, 78],
          [93, 70, 27, 13, 16, 34],
        ],
      },
      {
        n: 1410,
        atoms: [
          117.4, 144, 320, -5708, -4955, 57.2, 384, 768, -144, -2546, 266.0, 96, 128, -2517, 1929,
          169.9, 720, 320, 1071, 2493, 35.1, 144, 128, 1090, 2003, 64.5, 960, 128, -1785, -381,
          236.1, 528, 128, 334, 2031, 533.2, 96, 48, -81, 3039, 1102.8, 96, 128, 1521, -824, 796.1,
          96, 320, 105, 822, 82.5, 240, 768, -487, -98, 266.3, 96, 320, -1284, 1334, 35.2, 1152, 48,
          65, 74, 35.1, 864, 128, 955, -862, 347.3, 672, 768, -379, 265, 510.5, 240, 48, -996, 2047,
          268.6, 1200, 128, 611, 553, 747.0, 336, 320, 150, 415, 451.5, 1056, 48, -777, -553,
          1470.1, 240, 128, 534, 85, 35.2, 336, 48, -298, -305, 449.7, 96, 128, 1119, -143, 853.2,
          48, 768, 98, 158, 2148.3, 96, 128, -326, 436, 1280.4, 96, 128, -350, -19, 35.1, 0, 128,
          93, 312, 685.4, 480, 320, 136, 282, 394.0, 1200, 320, 1303, 15, 286.9, 1152, 320, -81, -4,
          965.9, 336, 768, -89, 100, 794.8, 624, 768, 12, -107, 168.5, 1200, 128, 64, 393, 2933.2,
          144, 48, 46, 665, 1544.4, 96, 768, 125, 64, 1030.3, 1152, 320, 583, 645, 1068.9, 528, 320,
          -128, 122, 908.3, 1200, 320, 829, -679, 102.7, 624, 768, 298, 38, 2026.1, 384, 48, 235,
          404, 322.7, 1200, 320, -525, 196, 455.1, 1200, 320, -209, 504, 130.6, 96, 128, 1167, -318,
          783.6, 1200, 320, 1172, -78, 506.3, 192, 768, -134, 75, 2219.0, 288, 128, -56, 247,
          1618.2, 144, 320, -46, -113, 881.1, 576, 768, 86, 41, 306.3, 1200, 320, -352, 787, 392.1,
          240, 768, -93, -32, 965.4, 1104, 320, 34, -6, 1133.4, 0, 768, -51, -36, 192.7, 1200, 320,
          -140, -505, 567.7, 864, 320, 47, -26, 1059.6, 1152, 320, -570, -417, 1343.8, 288, 320,
          103, -64, 4773.7, 336, 128, -207, -90, 918.6, 1200, 320, 724, -212, 4988.3, 144, 48, 341,
          -132, 382.2, 1200, 320, 1125, -376, 2923.5, 336, 48, 114, -354, 483.5, 1200, 320, -12,
          -830, 330.7, 1200, 320, -463, -103, 807.0, 1152, 320, -384, -408, 35.2, 528, 48, 1232,
          101, 177.9, 672, 768, 342, -116, 1268.0, 1056, 320, -122, 65, 2493.2, 144, 128, 151, -99,
          3302.4, 144, 320, 93, -10, 1971.4, 96, 320, 99, -45, 4899.2, 288, 48, -350, 81, 472.4,
          1200, 320, -298, -287, 329.1, 1200, 320, -483, -45, 191.8, 1200, 320, -173, -483, 39.2,
          1200, 128, 873, -364, 253.5, 1104, 320, 199, -225, 326.4, 48, 768, 19, 115, 4022.7, 240,
          128, -43, -138, 1090.2, 1200, 320, -82, 168, 956.9, 1200, 320, -1167, 479, 825.1, 1200,
          320, -799, -97,
        ],
        noise: [
          [28, 38, 37, 43, 38, 67],
          [24, 45, 29, 21, 23, 62],
          [87, 86, 33, 18, 14, 19],
        ],
      },
      {
        n: 1375,
        atoms: [
          117.5, 144, 320, -3362, -5650, 54.2, 96, 768, 1165, 2143, 271.1, 144, 128, 5418, 2225,
          66.3, 960, 128, -2291, -1940, 150.4, 576, 320, -43, -1846, 1086.3, 144, 128, -1429, -2019,
          35.2, 864, 48, 1493, 1285, 141.2, 192, 320, -258, -1416, 410.0, 192, 320, -632, -710,
          35.1, 1152, 128, -51, 543, 575.2, 192, 128, 428, -782, 217.2, 720, 320, -570, 438, 1615.4,
          144, 48, -1999, 400, 1137.4, 96, 320, -137, 494, 35.2, 384, 48, 1690, -697, 824.0, 48,
          768, 274, 63, 1017.3, 288, 320, 313, -271, 2627.3, 144, 128, -554, 144, 46.3, 48, 48, 859,
          -467, 2038.6, 96, 320, -107, -328, 197.4, 480, 128, 123, 257, 360.3, 1104, 128, -620,
          -203, 907.7, 432, 768, -65, -145, 35.1, 720, 128, -52, 1060, 3191.5, 144, 48, -366, 832,
          467.1, 96, 320, -208, -93, 755.6, 1104, 48, -1070, 69, 335.6, 624, 320, -89, -138, 1560.0,
          336, 128, 324, 74, 124.6, 192, 128, -607, 265, 35.2, 1056, 48, 351, 102, 539.6, 960, 320,
          -160, 144, 1066.3, 672, 320, 185, 37, 2262.1, 144, 128, 214, -292, 1247.1, 192, 128, -291,
          68, 4926.2, 144, 128, 174, 255, 3723.3, 144, 48, 64, 592, 479.2, 672, 320, 119, -54, 35.2,
          624, 48, -384, -38, 747.7, 96, 768, 75, -63, 2919.7, 144, 128, 261, -91, 960.0, 816, 320,
          -121, -23, 1960.8, 288, 128, 166, 167, 35.2, 432, 48, -821, -82, 655.7, 288, 768, -60, 62,
          2698.5, 96, 128, -208, 93, 35.2, 0, 48, 82, 326, 1135.4, 576, 320, -16, -101, 875.2, 96,
          768, 63, -41, 1697.0, 144, 48, 104, -393, 35.2, 912, 48, -68, 221, 253.5, 1152, 320, -591,
          -817, 2629.7, 240, 320, 64, 50, 511.2, 0, 320, -125, -81, 822.0, 912, 320, 48, -57,
          1242.9, 1104, 128, 113, -1, 125.5, 1152, 320, -465, -1188, 4158.6, 144, 128, 107, -83,
          3493.7, 288, 48, -189, -229, 35.1, 1152, 320, 172, 1295, 188.6, 1152, 320, 318, 367,
          322.0, 1152, 320, 127, 252, 1118.6, 0, 320, -71, 9, 205.0, 1152, 320, -195, 485, 2030.6,
          48, 768, 54, 13, 700.5, 96, 320, 87, 0, 4988.3, 288, 48, -163, -215, 1346.7, 336, 768, 47,
          8, 85.5, 1104, 320, -475, 536, 4710.3, 240, 128, 91, 70, 990.7, 1008, 320, 52, 68, 875.8,
          1152, 320, 188, 38, 1665.2, 576, 320, 36, -57, 1411.0, 912, 320, -58, -29, 1017.3, 1152,
          320, 58, -117, 3121.9, 192, 48, 150, 183, 195.7, 576, 768, -48, 25, 326.1, 1152, 320, -91,
          297, 423.1, 48, 1600, 66, 65, 2238.7, 336, 48, -221, 16,
        ],
        noise: [
          [22, 24, 26, 20, 28, 66],
          [19, 35, 20, 17, 19, 28],
          [90, 96, 23, 15, 23, 9],
        ],
      },
    ],
  },
];
