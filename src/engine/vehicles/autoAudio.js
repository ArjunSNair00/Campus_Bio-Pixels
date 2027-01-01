// Web Audio synthesizer for the Kerala 3-wheeler auto-rickshaw.
// Zero samples, zero dependencies. Follows the busAudio.js architecture.
//
// The engine is a train of individual "bangs", not a continuous oscillator.
// update() schedules each firing slightly ahead of time, and every bang also
// kicks the exhaust rasp and the body rattle, so all three stay in step.
const _aaClamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const _aaRnd = (a, b) => a + Math.random() * (b - a);
const _AA_LOOKAHEAD = 0.12; // seconds of firings queued ahead (covers frame drops)

class AutoAudio {
  // Pass { context } so extra (traffic) autos share one AudioContext
  constructor({ context = null } = {}) {
    this._sharedCtx = context;
    this.view = 'exterior'; // 'exterior' | 'interior' | 'passby'
    this.dopplerAmount = 1.5; // 1 = real physics, higher = more dramatic
    this._dop = 1;
    this._handbrakeWas = false;
    this._catchAt = -10; // when the starting engine fires
    this._startNodes = [];
    this.ctx = null;
    this.ready = false;
    this.active = false;
    this.muted = false;
    this.strokeMode = '4stroke'; // '4stroke' (matches the reference clip) | '2stroke'
    this.masterVol = 0.85;

    this._rpmSmooth = 1100;
    this._nextFire = 0;
    this._crackleAcc = 0;
    this._horn = null;
    this._noiseBuf = null;
    this._bangs = [];
    this._buses = {};
    this._modules = {};
  }

  init() {
    if (this.ready) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC && !this._sharedCtx) return false;
    const ctx = (this.ctx = this._sharedCtx || new AC());

    const len = ctx.sampleRate * 2;
    this._noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = this._noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    // A few slightly different bangs, so no two neighbours sound identical
    this._bangs = [0, 1, 2, 3].map(() => this._renderBang());

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.knee.value = 10;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.12;

    const master = ctx.createGain();
    master.gain.value = 0;

    const engineBus = ctx.createGain();
    engineBus.gain.value = 0.72;
    const rattleBus = ctx.createGain();
    rattleBus.gain.value = 0.75;
    const fxBus = ctx.createGain();
    fxBus.gain.value = 0.9;

    // buses -> camera tone (bass, cabin, muffling) -> position -> limiter
    const bass = this._filter('lowshelf', 140, 0.7, 1);
    const cabin = this._filter('peaking', 190, 1.2, 0);
    const tone = this._filter('lowpass', 14000, 0.5);
    const air = this._filter('lowpass', 20000, 0.5);
    const dist = this._gain(1.41); // 1.41 makes up the panner's centre loss
    const pan = ctx.createStereoPanner();

    engineBus.connect(bass);
    rattleBus.connect(bass);
    fxBus.connect(bass);
    bass.connect(cabin);
    cabin.connect(tone);
    tone.connect(air);
    air.connect(dist);
    dist.connect(pan);
    pan.connect(limiter);
    limiter.connect(master);
    master.connect(ctx.destination);
    this._buses = { master, limiter, engineBus, rattleBus, fxBus, bass, cabin, tone, air, dist, pan };

    this._buildCombustionModule();
    this._buildExhaustModule();
    this._buildRattleModule();
    this._buildDrivetrainTireModule();
    this._buildSkidBrakeModule();

    // anchor the per-bang gates so their automation always has a starting value
    for (const m of [this._modules.exhaust, this._modules.rattle]) {
      m.gate.gain.setValueAtTime(0.3, ctx.currentTime);
    }

    this.ready = true;
    this._applyView();
    this._applyMaster(0.06); // honour setActive() calls made before init()
    return true;
  }

  setStrokeMode(mode) {
    this.strokeMode = mode === '2stroke' ? '2stroke' : '4stroke';
  }

  setActive(on) {
    this.active = !!on;
    if (!this.ready) return;
    this._applyMaster(0.06);
    if (!this.active && this._horn) this.setHorn(false);
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.ready) this._applyMaster(0.05);
  }

  _applyMaster(tc) {
    const target = this.active && !this.muted ? this.masterVol : 0;
    this._buses.master.gain.setTargetAtTime(target, this.ctx.currentTime, tc);
  }

  /* ---------- DSP helpers ---------- */

  // One firing, modelled on the reference clip: ringing resonances (mostly
  // 160-450 Hz), a 4 ms crack, and a softer tail that fills part of the gap
  _renderBang() {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * 0.14);
    const buf = this.ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    // [frequency Hz, level, decay seconds]
    const modes = [
      [62, 0.42, 0.04], [95, 0.6, 0.038], [128, 0.45, 0.034], [165, 0.45, 0.03], [232, 0.5, 0.028], [328, 1.0, 0.034], [400, 0.5, 0.024],
      [452, 0.6, 0.024], [540, 0.4, 0.02], [694, 0.6, 0.016], [972, 0.55, 0.014],
      [1055, 0.45, 0.014], [1232, 0.25, 0.012],
    ].map(([f, a, tau]) => [f * _aaRnd(0.97, 1.03), a * _aaRnd(0.8, 1.2), tau, _aaRnd(0, 6.283)]);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const attack = Math.min(1, t / 0.0008);
      const fade = Math.min(1, (len - i) / (sr * 0.015));
      let v = 0;
      for (const [f, a, tau, ph] of modes) {
        v += a * Math.sin(2 * Math.PI * f * t + ph) * Math.exp(-t / tau);
      }
      const noise = Math.random() * 2 - 1;
      v += noise * (0.5 * Math.exp(-t / 0.004) + 0.18 * Math.exp(-t / 0.07));
      d[i] = attack * fade * v * 0.25;
    }
    return buf;
  }

  _noiseLoop() {
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuf;
    src.loop = true;
    src.start(0, Math.random() * 1.9); // random offset decorrelates the layers
    return src;
  }

  _filter(type, freq, Q, gain = 0) {
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = Q;
    f.gain.value = gain;
    return f;
  }

  _gain(value) {
    const g = this.ctx.createGain();
    g.gain.value = value;
    return g;
  }

  _driveCurve(amount) {
    const n = 512;
    const curve = new Float32Array(n);
    const k = 1 + amount * 12;
    const tk = Math.tanh(k);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      curve[i] = Math.tanh(k * x) / tk;
    }
    return curve;
  }

  /* ---------- modules ---------- */

  _buildCombustionModule() {
    const input = this._gain(1);
    const shaper = this.ctx.createWaveShaper();
    shaper.curve = this._driveCurve(0.08); // mild: heavy drive smears the gaps
    shaper.oversample = '2x';
    const hp = this._filter('highpass', 35, 0.7); // only removes inaudible rumble
    const lp = this._filter('lowpass', 2000, 0.6);
    const out = this._gain(0);

    input.connect(shaper);
    shaper.connect(hp);
    hp.connect(lp);
    lp.connect(out);
    out.connect(this._buses.engineBus);

    this._modules.combustion = { input, lp, out };
  }

  // Breathy exhaust noise: a low floor that swells with each bang
  _buildExhaustModule() {
    const noise = this._noiseLoop();
    const bp = this._filter('bandpass', 1100, 0.9);
    const gate = this._gain(0.3);
    const out = this._gain(0);
    noise.connect(bp);
    bp.connect(gate);
    gate.connect(out);
    out.connect(this._buses.engineBus);
    this._modules.exhaust = { noise, bp, gate, out };
  }

  // Tappets and tin body, using the ringing bands found in the clip
  _buildRattleModule() {
    const noise = this._noiseLoop();
    const gate = this._gain(0.3);
    const out = this._gain(0);
    for (const [f, Q] of [[1935, 10], [2270, 12], [3300, 5]]) {
      const bp = this._filter('bandpass', f, Q);
      noise.connect(bp);
      bp.connect(gate);
    }
    gate.connect(out);
    out.connect(this._buses.rattleBus);
    this._modules.rattle = { noise, gate, out };
  }

  _buildDrivetrainTireModule() {
    const ctx = this.ctx;

    // Gear whine tied to wheel speed
    const whineOsc = ctx.createOscillator();
    whineOsc.type = 'triangle';
    whineOsc.frequency.value = 220;
    const whineBp = this._filter('bandpass', 880, 3.2);
    const whineGain = this._gain(0);
    whineOsc.connect(whineBp);
    whineBp.connect(whineGain);
    whineGain.connect(this._buses.fxBus);
    whineOsc.start();

    const tireNoise = this._noiseLoop();
    const tireLp = this._filter('lowpass', 320, 0.8);
    const tireGain = this._gain(0);
    tireNoise.connect(tireLp);
    tireLp.connect(tireGain);
    tireGain.connect(this._buses.fxBus);

    this._modules.drivetrain = { whineOsc, whineBp, whineGain, tireLp, tireGain, tireNoise };
  }

  /* ---------- firing scheduler ---------- */

  _scheduleFiring(fFire, throttle) {
    const now = this.ctx.currentTime;
    // After a stall or hidden tab, restart from now instead of bursting to catch up
    if (this._nextFire < now) this._nextFire = now + 0.005;

    const loose = 1 - _aaClamp(throttle * 1.5 + (fFire - 12) / 40, 0, 1); // 1 = lazy idle
    const level = Math.min(1, Math.sqrt(16 / fFire)); // bangs overlap at high revs

    while (this._nextFire < now + _AA_LOOKAHEAD) {
      const t = this._nextFire;
      // A 2-stroke at light load misfires now and then: the "putt.. pt-putt"
      const weak = this.strokeMode === '2stroke' && Math.random() < 0.16 * loose;
      const hit = (weak ? 0.3 : 1) * _aaRnd(1 - 0.3 * loose, 1);

      this._fireBang(t, hit * level, throttle);

      const ex = this._modules.exhaust.gate.gain;
      ex.setTargetAtTime(hit * level, t, 0.001);
      ex.setTargetAtTime(0.4, t + 0.007, 0.05);

      const rt = this._modules.rattle.gate.gain;
      rt.setTargetAtTime(0.4 + hit * 0.6, t + 0.004, 0.002); // panels answer late
      rt.setTargetAtTime(0.4, t + 0.012, 0.04);

      const jitter = 0.02 + 0.08 * loose;
      this._nextFire += (1 / fFire) * _aaRnd(1 - jitter, 1 + jitter);
    }
  }

  _fireBang(t, amp, throttle) {
    const src = this.ctx.createBufferSource();
    src.buffer = this._bangs[Math.floor(Math.random() * this._bangs.length)];
    src.playbackRate.value = (_aaRnd(0.97, 1.03) + throttle * 0.05) * this._dop;
    const g = this._gain(amp);
    src.connect(g);
    g.connect(this._modules.combustion.input);
    src.start(t);
    src.onended = () => {
      src.disconnect();
      g.disconnect();
    };
  }

  /* ---------- camera and position ---------- */

  setView(view) {
    this.view = ['interior', 'passby'].includes(view) ? view : 'exterior';
    if (this.ready) this._applyView();
  }

  _applyView() {
    const v = {
      // behind the auto: exhaust forward, open and clear
      exterior: { engine: 0.72, rattle: 0.6, fx: 0.9, bass: 1, cabin: 0, tone: 14000 },
      // driver's seat: boomy, engine behind you, tin and glass all around
      interior: { engine: 0.55, rattle: 1.25, fx: 0.85, bass: 5, cabin: 3.5, tone: 8000 },
      // roadside: mostly exhaust, body rattle gets lost
      passby: { engine: 0.85, rattle: 0.3, fx: 0.85, bass: 0, cabin: 0, tone: 11000 },
    }[this.view];
    const b = this._buses;
    const set = (param, value) => param.setTargetAtTime(value, this.ctx.currentTime, 0.1);
    set(b.engineBus.gain, v.engine);
    set(b.rattleBus.gain, v.rattle);
    set(b.fxBus.gain, v.fx);
    set(b.bass.gain, v.bass);
    set(b.cabin.gain, v.cabin);
    set(b.tone.frequency, v.tone);
  }

  // rel = auto as seen by the listener, metres and m/s: x = right, z = ahead,
  // vx / vz = how fast that offset is changing
  _updatePosition(rel) {
    const b = this._buses;
    const now = this.ctx.currentTime;
    let level = 1, cutoff = 20000, side = 0, dop = 1;
    if (this.view === 'passby' && rel) {
      const { x = 0, z = 0, vx = 0, vz = 0 } = rel;
      const d = Math.max(1, Math.hypot(x, z));
      const closing = _aaClamp(-(x * vx + z * vz) / d, -60, 60);
      level = 6 / Math.max(6, d); // full volume within 6 m
      cutoff = _aaClamp(14000 * Math.pow(8 / Math.max(8, d), 0.8), 900, 14000);
      side = _aaClamp(x / Math.max(d, 4), -1, 1) * 0.9;
      dop = Math.pow(343 / (343 - closing), this.dopplerAmount); // pitch up, then down
    }
    this._dop = dop;
    b.dist.gain.setTargetAtTime(1.41 * level, now, 0.05);
    b.air.frequency.setTargetAtTime(cutoff, now, 0.05);
    b.pan.pan.setTargetAtTime(side, now, 0.05);
    if (this._horn) this._horn.oscs.forEach((o) => o.detune.setTargetAtTime(1200 * Math.log2(dop), now, 0.05));
  }

  /* ---------- brakes, skids, drifting ---------- */

  _buildSkidBrakeModule() {
    const ctx = this.ctx;
    const noise = this._noiseLoop();
    const layer = (type, freq, Q) => {
      const filter = this._filter(type, freq, Q);
      const gain = this._gain(0);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this._buses.fxBus);
      return { filter, gain };
    };
    const scrub = layer('bandpass', 900, 0.8); // rubber dragging on tar
    const squealA = layer('bandpass', 820, 28); // noise through a sharp filter "sings"
    const squealB = layer('bandpass', 1240, 24);
    const shoe = layer('bandpass', 1900, 2); // brake shoes rubbing in the drum
    const wind = layer('lowpass', 600, 0.5);

    const wobble = ctx.createOscillator();
    wobble.frequency.value = 7;
    const depthA = this._gain(35);
    const depthB = this._gain(55);
    wobble.connect(depthA);
    wobble.connect(depthB);
    depthA.connect(squealA.filter.frequency);
    depthB.connect(squealB.filter.frequency);
    wobble.start();

    const creak = this._gain(0); // dry drum squeak just before stopping
    const creakOscs = [2380, 2425].map((f) => {
      const o = ctx.createOscillator();
      o.frequency.value = f;
      o.connect(creak);
      o.start();
      return o;
    });
    creak.connect(this._buses.fxBus);

    this._modules.skid = { noise, scrub, squealA, squealB, shoe, wind, wobble, creak, creakOscs };
  }

  _updateSkidBrake(tel, speed) {
    const m = this._modules.skid;
    const now = this.ctx.currentTime;
    const set = (param, value, tc = 0.05) => param.setTargetAtTime(value, now, tc);
    const brake = _aaClamp(tel.brake ?? 0, 0, 1);
    const handbrake = !!tel.handbrake;
    const slip = _aaClamp(tel.slip ?? 0, 0, 1);
    const moving = Math.min(1, speed / 6);

    const airMul = tel.airborne ? 0 : 1;
    const lock = handbrake ? moving : _aaClamp((brake - 0.8) / 0.2, 0, 1) * _aaClamp((speed - 3) / 6, 0, 1);
    // slip arrives normalised: 0 in normal cornering, > 0 only once actually sliding
    const drift = slip * moving;
    const skid = Math.max(lock, drift) * airMul;

    // brake = metallic drum scrape (shoe + creak), no rubber song while grip holds;
    // skid  = rubber scrub + singing squeals
    set(m.scrub.gain.gain, skid * 0.4);
    set(m.scrub.filter.frequency, 500 + speed * 45);
    set(m.squealA.gain.gain, skid * (0.5 + drift * 1.6));
    set(m.squealB.gain.gain, drift * 1.5 + lock * 0.5);
    // sideways sliding sings higher; a locked wheel growls lower
    set(m.squealA.filter.frequency, (680 + drift * 260 + speed * 8) * this._dop, 0.08);
    set(m.squealB.filter.frequency, (1050 + drift * 350 + speed * 10) * this._dop, 0.08);
    set(m.wobble.frequency, 5 + speed * 0.4);

    set(m.shoe.gain.gain, brake * moving * 0.22);
    const nearStop = speed > 0.3 && speed < 4 ? Math.sin((Math.PI * (speed - 0.3)) / 3.7) : 0;
    set(m.creak.gain, brake > 0.15 ? nearStop * brake * 0.035 : 0, 0.03);
    m.creakOscs.forEach((o, i) => set(o.frequency, (2380 + i * 45 - speed * 25) * this._dop));

    set(m.wind.gain.gain, this.view === 'interior' ? Math.pow(Math.min(1, speed / 16), 2) * 0.22 : 0, 0.2);

    if (handbrake !== this._handbrakeWas) {
      this._handbrakeWas = handbrake;
      if (handbrake) for (let i = 0; i < 5; i++) this._click(now + i * 0.045, 2100, 0.22, 0.015);
      else this._click(now, 320, 0.4, 0.07);
    }
  }

  // Short filtered noise hit: ratchet teeth, lever thunk, crash
  _click(t, freq, level, decay, Q = 4) {
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuf;
    const bp = this._filter('bandpass', freq, Q);
    const g = this._gain(0);
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    src.connect(bp);
    bp.connect(g);
    g.connect(this._buses.fxBus);
    src.start(t, Math.random());
    src.stop(t + decay + 0.01);
    src.onended = () => {
      src.disconnect();
      bp.disconnect();
      g.disconnect();
    };
    return src;
  }

  /* ---------- starting and stopping ---------- */

  // An unfired compression stroke, or the first heavy fire
  _thud(t, level, rate = 0.8) {
    const src = this.ctx.createBufferSource();
    src.buffer = this._bangs[0];
    src.playbackRate.value = rate;
    const g = this._gain(level);
    src.connect(g);
    g.connect(this._buses.fxBus);
    src.start(t);
    src.onended = () => {
      src.disconnect();
      g.disconnect();
    };
    return src;
  }

  _starterMotor(from, to) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, from);
    osc.frequency.linearRampToValueAtTime(190, to);
    const bp = this._filter('bandpass', 900, 1.5);
    const g = this._gain(0);
    g.gain.setValueAtTime(0, from);
    // the motor strains on every compression stroke
    for (let t = from; t < to; t += 0.15) {
      g.gain.setTargetAtTime(0.16, t, 0.02);
      g.gain.setTargetAtTime(0.05, t + 0.09, 0.02);
    }
    g.gain.setTargetAtTime(0, to, 0.03);
    osc.connect(bp);
    bp.connect(g);
    g.connect(this._buses.fxBus);
    osc.start(from);
    osc.stop(to + 0.2);
    osc.onended = () => {
      osc.disconnect();
      bp.disconnect();
      g.disconnect();
    };
    return osc;
  }

  // 'lever': first pull fails, second catches. 'electric': self-start.
  // Returns seconds until the engine fires.
  triggerStart(type = 'lever') {
    if (!this.ready || !this.active) return 0;
    this._cancelStart();
    const t0 = this.ctx.currentTime + 0.02;
    const add = (node) => this._startNodes.push(node);
    const click = (at, ...args) => add(this._click(t0 + at, ...args));
    const thud = (at, level, rate) => add(this._thud(t0 + at, level, rate));
    let catchIn;

    if (type === 'electric') {
      catchIn = 1.2;
      click(0, 500, 0.5, 0.05); // solenoid
      add(this._starterMotor(t0 + 0.07, t0 + catchIn));
      for (let at = 0.16; at < catchIn - 0.08; at += 0.15) {
        thud(at, 0.4, 0.75);
        click(at + 0.03, 1900, 0.12, 0.04, 8);
      }
    } else {
      catchIn = 1.75;
      const pull = (at, gaps) => {
        for (let i = 0; i < 7; i++) click(at + i * 0.032, 1500 + i * 120, 0.3, 0.018);
        let when = at + 0.12;
        gaps.forEach((gap, i) => {
          thud(when, 0.6 - i * 0.07, 0.78 - i * 0.04);
          click(when + 0.02, 450, 0.35, 0.07, 6);
          when += gap;
        });
      };
      pull(0, [0.15, 0.19, 0.25, 0.3]); // dies away
      click(0.98, 260, 0.6, 0.09); // lever drops back
      pull(1.28, [0.14, 0.12, 0.11]); // picks up speed
    }

    thud(catchIn, 1.3, 0.95);
    for (let i = 0; i < 4; i++) click(catchIn + i * 0.06, _aaRnd(1500, 3000), 0.35, 0.05, 8);
    this._catchAt = t0 + catchIn;
    this._nextFire = this._catchAt;
    return catchIn;
  }

  _cancelStart() {
    this._startNodes.forEach((n) => { try { n.stop(); } catch (_) {} });
    this._startNodes = [];
    this._catchAt = -10;
  }

  // Engine shudders to a halt. Send engineOn: false from the same moment.
  triggerStop() {
    if (!this.ready || !this.active) return;
    this._cancelStart();
    let t = this.ctx.currentTime + 0.05;
    [0.12, 0.15, 0.2, 0.28].forEach((gap, i) => {
      this._thud(t, 0.6 - i * 0.12, 0.85 - i * 0.07);
      t += gap;
    });
    this._click(t, 320, 0.4, 0.12, 6); // last shake of the body
  }

  // Bumps and collisions, strength 0..1: a low body thud plus clattering tin
  triggerImpact(strength = 0.5) {
    if (!this.ready || !this.active) return;
    const t = this.ctx.currentTime;
    const a = _aaClamp(strength, 0, 1);
    this._click(t, 90, 2.5 * a, 0.2, 1.5);
    this._click(t, 450, 1.4 * a, 0.14);
    for (let i = 0; i < 4; i++) this._click(t + 0.03 + Math.random() * 0.16, _aaRnd(1200, 3200), 0.7 * a, 0.05, 8);
  }

  /* ---------- per-frame telemetry update ---------- */

  update(tel, dt = 0.016) {
    if (!this.ready || !this.active) return;
    const now = this.ctx.currentTime;

    const cranking = now < this._catchAt;
    const sinceCatch = now - this._catchAt;
    let targetRpm = tel.rpm ?? 1100;
    // rev flare right after it catches, then settles to idle
    if (sinceCatch >= 0 && sinceCatch < 2) {
      targetRpm = Math.max(targetRpm, 1100 + 1600 * Math.exp(-sinceCatch / 0.45));
    }
    // Mid-air the engine unloads: a pinned throttle flares revs toward the
    // redline (physics rpm tracks ground speed and stays flat off the ground).
    const airborne = !!tel.airborne;
    this._airRev = this._airRev || 0;
    const airTarget = airborne ? Math.min(1, Math.max(0, tel.throttle ?? 0)) : 0;
    this._airRev += (airTarget - this._airRev) * Math.min(1, dt * 2.6);
    const redlineA = tel.redline ?? 4500;
    targetRpm = Math.min(redlineA, targetRpm + this._airRev * Math.max(0, redlineA - targetRpm) * 0.6);
    this._rpmSmooth += (targetRpm - this._rpmSmooth) * Math.min(1, dt * 16);
    const rpm = this._rpmSmooth;
    const throttle = _aaClamp(tel.throttle ?? 0, 0, 1);
    const speed = Math.abs(tel.speed ?? 0);
    const roughness = _aaClamp(tel.roughness ?? 0.25, 0, 1);
    const engineOn = tel.engineOn !== false && !cranking;

    const isTwoStroke = this.strokeMode === '2stroke';
    // Calibrated to the clip: about 10 thumps/s at idle, about 28 when pulling.
    // (A textbook 4-stroke would be rpm / 120.)
    const fFire = Math.max(6, rpm / (isTwoStroke ? 60 : 110));

    this._updatePosition(tel.relative);
    this._updateSkidBrake(tel, speed);
    if (engineOn) this._scheduleFiring(fFire * this._dop, throttle);

    // 1. Combustion: throttle opens up the tone and adds level
    const c = this._modules.combustion;
    c.lp.frequency.setTargetAtTime(800 + rpm * 0.6 + throttle * 2500, now, 0.04);
    c.out.gain.setTargetAtTime(engineOn ? 0.4 : 0, now, 0.035);

    // 2. Exhaust noise and decel pops
    const ex = this._modules.exhaust;
    ex.bp.frequency.setTargetAtTime(950 + rpm * 0.08 + throttle * 300, now, 0.04);
    ex.out.gain.setTargetAtTime(engineOn ? 0.11 + throttle * 0.05 : 0, now, 0.04);

    if (engineOn && throttle < 0.12 && rpm > 2500) {
      this._crackleAcc += dt * (rpm / 1200) * (isTwoStroke ? 1.3 : 0.7);
      while (this._crackleAcc > 1) {
        this._crackleAcc -= 1;
        if (Math.random() < 0.55) this.triggerExhaustPop(_aaRnd(0.08, 0.22));
      }
    } else {
      this._crackleAcc = 0;
    }

    // 3. Tappets and body rattle: brighter when moving or on rough road
    const r = this._modules.rattle;
    const road = airborne ? 0 : roughness * Math.min(1, speed / 4);
    const moving = Math.min(1, speed / 5);
    r.out.gain.setTargetAtTime(
      engineOn ? 0.08 + moving * 0.35 + road * 0.25 : road * 0.2, now, 0.08
    );

    // 4. Gear whine and tyres
    const d = this._modules.drivetrain;
    const speedNorm = _aaClamp(speed / 16, 0, 1);
    d.whineOsc.frequency.setTargetAtTime((160 + speed * 46) * this._dop, now, 0.05);
    d.whineBp.frequency.setTargetAtTime((640 + speed * 95) * this._dop, now, 0.05);
    d.whineGain.gain.setTargetAtTime(speedNorm * 0.05, now, 0.06);
    d.tireLp.frequency.setTargetAtTime(240 + speed * 38 + roughness * 420, now, 0.08);
    d.tireGain.gain.setTargetAtTime(airborne ? 0 : speedNorm * (0.08 + roughness * 0.14), now, 0.08);
  }

  /* ---------- one-shots and horn ---------- */

  triggerExhaustPop(intensity = 0.15) {
    if (!this.ready || !this.active) return;
    const t0 = this.ctx.currentTime;
    const src = this._noiseLoop();
    const bp = this._filter('bandpass', _aaRnd(420, 880), 2.4);
    const g = this._gain(0.0001);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(intensity, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.075);
    src.connect(bp);
    bp.connect(g);
    g.connect(this._buses.engineBus);
    src.stop(t0 + 0.09);
    src.onended = () => {
      src.disconnect();
      bp.disconnect();
      g.disconnect();
    };
  }

  triggerShiftClunk() {
    if (!this.ready || !this.active) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, t0);
    osc.frequency.exponentialRampToValueAtTime(68, t0 + 0.065);
    const g = this._gain(0.0001);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
    osc.connect(g);
    g.connect(this._buses.rattleBus);
    osc.start(t0);
    osc.stop(t0 + 0.09);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
  }

  // Thin, nasal single-disc "peeep"
  setHorn(on) {
    if (!this.ready) return;
    const ctx = this.ctx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const t0 = ctx.currentTime;
    if (on) {
      if (this._horn) return;
      const g = this._gain(0);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.18, t0 + 0.012);
      g.connect(this._buses.fxBus);
      const bp = this._filter('bandpass', 1750, 1.6);
      bp.connect(g);
      const oscs = [520, 527].map((f) => { // close pair gives a buzzy beat
        const o = ctx.createOscillator();
        o.type = 'square';
        o.frequency.setValueAtTime(f * 0.96, t0);
        o.frequency.linearRampToValueAtTime(f, t0 + 0.04);
        o.connect(bp);
        o.start(t0);
        return o;
      });
      this._horn = { g, bp, oscs };
    } else {
      const H = this._horn;
      if (!H) return;
      this._horn = null;
      H.g.gain.cancelScheduledValues(t0);
      H.g.gain.setTargetAtTime(0, t0, 0.015);
      H.oscs[0].onended = () => {
        H.oscs.forEach((o) => o.disconnect());
        H.bp.disconnect();
        H.g.disconnect();
      };
      H.oscs.forEach((o) => o.stop(t0 + 0.1));
    }
  }

  // Stops every loop, oscillator and gain this instance created, then
  // disconnects its bus graph. Never closes a shared AudioContext (traffic
  // voices share the main one); a non-shared context is closed.
  dispose() {
    if (!this.ctx) return; // never initialised (or already disposed)
    const ctx = this.ctx;
    try { this.setActive(false); } catch (_) {}
    try { this.setHorn(false); } catch (_) {}
    this._cancelStart();
    const kill = (v, depth = 0) => {
      if (!v || depth > 4) return;
      if (typeof v.stop === 'function') { try { v.stop(); } catch (_) {} }
      if (Array.isArray(v)) { v.forEach((x) => kill(x, depth + 1)); return; }
      if (typeof v === 'object') {
        for (const key of Object.keys(v)) kill(v[key], depth + 1);
      }
      if (typeof v.disconnect === 'function') { try { v.disconnect(); } catch (_) {} }
    };
    for (const m of Object.values(this._modules)) kill(m);
    for (const b of Object.values(this._buses)) kill(b);
    this._modules = {};
    this._buses = {};
    this._bangs = [];
    this._horn = null;
    this.ready = false;
    this.active = false;
    this.ctx = null;
    if (!this._sharedCtx) { try { ctx.close(); } catch (_) {} }
    this._sharedCtx = null;
  }
}

export const autoAudio = new AutoAudio();
export { AutoAudio };