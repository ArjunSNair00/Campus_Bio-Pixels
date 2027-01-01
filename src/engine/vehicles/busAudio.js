// Procedural KSRTC diesel bus audio engine
// Inline-6 combustion + firing pulse, injector clatter, exhaust resonance,
// turbo spool/whoosh + lift-off puff, gearbox whine, cabin/window rattle,
// pneumatic air-brake hiss + compressor sneeze, reverse piezo beeper,
// and dual-trumpet brass air horn.
const THREE = globalThis.THREE;

class BusAudioEngine {
  constructor({ context = null } = {}) {
    this._sharedCtx = context; // pass { context } so traffic buses share one AudioContext
    this.ctx = null;
    this.running = false;
    this.muted = false;
    this.turboBoost = 0;
    this.prevThrottle = 0;
    this.wasBraking = false;
    this._beepTimer = 0;
    this._purgeTimer = 8;
    this._lastHornTime = 0;
    this.engineOn = true;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC && !this._sharedCtx) return;
    const ctx = (this.ctx = this._sharedCtx || new AC());

    // Master Compressor (prevents horn + rev clipping)
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -12;
    this.compressor.knee.value = 14;
    this.compressor.ratio.value = 4.5;
    this.compressor.attack.value = 0.004;
    this.compressor.release.value = 0.12;
    this.compressor.connect(this.ctx.destination);

    // FX-bypass bus for start/stop one-shots (audible even with the engine silenced)
    this.fxDirect = this.ctx.createGain();
    this.fxDirect.gain.value = 0.9;
    this.fxDirect.connect(this.compressor);

    // Master gain
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;
    this.masterGain.connect(this.compressor);

    // Separate exterior vs. interior cabin routing
    // Exterior sounds (exhaust, turbo, horn, air hiss) get muffled inside the cab
    this.exteriorBus = this.ctx.createBiquadFilter();
    this.exteriorBus.type = 'lowpass';
    this.exteriorBus.frequency.value = 16000;
    this.exteriorBus.Q.value = 0.7;
    // Passby/positioning stage: air-absorption lowpass + distance gain + pan.
    // Identity by default, so the driven bus is completely unaffected.
    this.airLP = this.ctx.createBiquadFilter();
    this.airLP.type = 'lowpass';
    this.airLP.frequency.value = 20000;
    this.airLP.Q.value = 0.5;
    this.distGain = this.ctx.createGain();
    this.distGain.gain.value = 1;
    this.distPan = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    this._dop = 1; // doppler pitch multiplier, fed by setDistant()
    this.exteriorBus.connect(this.airLP);

    // Cabin bus (rattle, floorboard thrum, gearbox whine) stays clearer inside
    this.cabinBus = this.ctx.createGain();
    this.cabinBus.gain.value = 1.0;
    this.cabinBus.connect(this.airLP);
    this.airLP.connect(this.distGain);
    if (this.distPan) { this.distGain.connect(this.distPan); this.distPan.connect(this.masterGain); }
    else this.distGain.connect(this.masterGain);

    // Shared noise buffers
    this.noiseBuffer = this._createWhiteNoiseBuffer(2.5);
    this.pinkNoiseBuffer = this._createPinkNoiseBuffer(2.5);

    // ------------------------------------------------------------------
    // 1. DIESEL COMBUSTION + CYCLIC FIRING PULSE (the "chug-chug-chug")
    // ------------------------------------------------------------------
    this.subOsc = this.ctx.createOscillator(); // 1x firing fundamental (deep thump)
    this.osc1 = this.ctx.createOscillator(); // 2x primary body (sawtooth)
    this.osc2 = this.ctx.createOscillator(); // 1.007x slightly uneven lope (sawtooth)
    this.osc3 = this.ctx.createOscillator(); // 3x diesel bark (triangle)

    this.subOsc.type = 'sine';
    this.osc1.type = 'sawtooth';
    this.osc2.type = 'sawtooth';
    this.osc3.type = 'triangle';

    // Mixer gains so the fundamental doesn't overpower the growl on small speakers
    const subMix = this.ctx.createGain();
    subMix.gain.value = 0.55;
    const o1Mix = this.ctx.createGain();
    o1Mix.gain.value = 0.4;
    const o2Mix = this.ctx.createGain();
    o2Mix.gain.value = 0.35;
    const o3Mix = this.ctx.createGain();
    o3Mix.gain.value = 0.25;

    this.shaper = this.ctx.createWaveShaper();
    this.shaper.curve = this._makeDistortionCurve(11);
    this.shaper.oversample = '2x';

    // Main diesel lowpass
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 210;
    this.engineFilter.Q.value = 1.5;

    // Hollow Ashok Leyland exhaust muffler resonance
    this.exhaustRes = this.ctx.createBiquadFilter();
    this.exhaustRes.type = 'peaking';
    this.exhaustRes.frequency.value = 175;
    this.exhaustRes.Q.value = 2.4;
    this.exhaustRes.gain.value = 7;

    // Pulsing gain node driven by firing-rate LFO
    this.enginePulseGain = this.ctx.createGain();
    this.enginePulseGain.gain.value = 0.72;

    this.firingLfo = this.ctx.createOscillator();
    this.firingLfo.type = 'sine';
    this.firingLfo.frequency.value = 30;
    this.firingLfoDepth = this.ctx.createGain();
    this.firingLfoDepth.gain.value = 0.16;

    // Sub-order idle lope (gives an old commercial bus that uneven heartbeat)
    this.lopeLfo = this.ctx.createOscillator();
    this.lopeLfo.type = 'sine';
    this.lopeLfo.frequency.value = 5.5;
    this.lopeLfoDepth = this.ctx.createGain();
    this.lopeLfoDepth.gain.value = 0.08;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0.45;

    this.subOsc.connect(subMix);
    this.osc1.connect(o1Mix);
    this.osc2.connect(o2Mix);
    this.osc3.connect(o3Mix);
    subMix.connect(this.engineFilter);
    o1Mix.connect(this.shaper);
    o2Mix.connect(this.shaper);
    o3Mix.connect(this.shaper);
    this.shaper.connect(this.engineFilter);
    this.engineFilter.connect(this.exhaustRes);
    this.exhaustRes.connect(this.enginePulseGain);
    this.enginePulseGain.connect(this.engineGain);
    this.engineGain.connect(this.exteriorBus);

    this.firingLfo.connect(this.firingLfoDepth);
    this.firingLfoDepth.connect(this.enginePulseGain.gain);
    this.lopeLfo.connect(this.lopeLfoDepth);
    this.lopeLfoDepth.connect(this.enginePulseGain.gain);

    // ------------------------------------------------------------------
    // 2. DIESEL INJECTOR CLATTER (mechanical tick-tack at idle/low RPM)
    // ------------------------------------------------------------------
    this.clatterSource = this.ctx.createBufferSource();
    this.clatterSource.buffer = this.noiseBuffer;
    this.clatterSource.loop = true;

    this.clatterFilter = this.ctx.createBiquadFilter();
    this.clatterFilter.type = 'bandpass';
    this.clatterFilter.frequency.value = 1450;
    this.clatterFilter.Q.value = 2.8;

    this.clatterGate = this.ctx.createGain();
    this.clatterGate.gain.value = 0.05;

    this.clatterLfoDepth = this.ctx.createGain();
    this.clatterLfoDepth.gain.value = 0.045;

    this.clatterSource.connect(this.clatterFilter);
    this.clatterFilter.connect(this.clatterGate);
    this.clatterGate.connect(this.exteriorBus);
    this.firingLfo.connect(this.clatterLfoDepth);
    this.clatterLfoDepth.connect(this.clatterGate.gain);

    // ------------------------------------------------------------------
    // 3. EXHAUST AIR / THROATY ROAR (pink noise sculpted by load & RPM)
    // ------------------------------------------------------------------
    this.exhaustNoise = this.ctx.createBufferSource();
    this.exhaustNoise.buffer = this.pinkNoiseBuffer;
    this.exhaustNoise.loop = true;

    this.exhaustNoiseFilter = this.ctx.createBiquadFilter();
    this.exhaustNoiseFilter.type = 'bandpass';
    this.exhaustNoiseFilter.frequency.value = 340;
    this.exhaustNoiseFilter.Q.value = 1.1;

    this.exhaustNoiseGain = this.ctx.createGain();
    this.exhaustNoiseGain.gain.value = 0.06;

    this.exhaustNoise.connect(this.exhaustNoiseFilter);
    this.exhaustNoiseFilter.connect(this.exhaustNoiseGain);
    this.exhaustNoiseGain.connect(this.exteriorBus);

    // ------------------------------------------------------------------
    // 4. TURBOCHARGER SPOOL WHINE + PRESSURIZED AIR WHOOSH
    // ------------------------------------------------------------------
    this.turboOsc = this.ctx.createOscillator();
    this.turboOsc.type = 'sine';
    this.turboGain = this.ctx.createGain();
    this.turboGain.gain.value = 0;

    this.turboNoise = this.ctx.createBufferSource();
    this.turboNoise.buffer = this.noiseBuffer;
    this.turboNoise.loop = true;
    this.turboNoiseFilter = this.ctx.createBiquadFilter();
    this.turboNoiseFilter.type = 'bandpass';
    this.turboNoiseFilter.frequency.value = 2400;
    this.turboNoiseFilter.Q.value = 4.0;
    this.turboNoiseGain = this.ctx.createGain();
    this.turboNoiseGain.gain.value = 0;

    this.turboOsc.connect(this.turboGain);
    this.turboGain.connect(this.exteriorBus);
    this.turboNoise.connect(this.turboNoiseFilter);
    this.turboNoiseFilter.connect(this.turboNoiseGain);
    this.turboNoiseGain.connect(this.exteriorBus);

    // ------------------------------------------------------------------
    // 5. GEARBOX / AXLE WHINE (tracks road speed)
    // ------------------------------------------------------------------
    this.gearOsc = this.ctx.createOscillator();
    this.gearOsc.type = 'triangle';
    this.gearFilter = this.ctx.createBiquadFilter();
    this.gearFilter.type = 'bandpass';
    this.gearFilter.frequency.value = 420;
    this.gearFilter.Q.value = 3.2;
    this.gearGain = this.ctx.createGain();
    this.gearGain.gain.value = 0;

    this.gearOsc.connect(this.gearFilter);
    this.gearFilter.connect(this.gearGain);
    this.gearGain.connect(this.cabinBus);

    // ------------------------------------------------------------------
    // 6. CHASSIS, FLOORBOARD & WINDOW RATTLE (peaks at idle & rough speed)
    // ------------------------------------------------------------------
    this.rattleSource = this.ctx.createBufferSource();
    this.rattleSource.buffer = this.noiseBuffer;
    this.rattleSource.loop = true;

    this.rattleFilter = this.ctx.createBiquadFilter();
    this.rattleFilter.type = 'bandpass';
    this.rattleFilter.frequency.value = 145;
    this.rattleFilter.Q.value = 2.4;

    this.rattleGain = this.ctx.createGain();
    this.rattleGain.gain.value = 0.05;

    // Higher-frequency bus window-pane buzz
    this.windowBuzzFilter = this.ctx.createBiquadFilter();
    this.windowBuzzFilter.type = 'bandpass';
    this.windowBuzzFilter.frequency.value = 780;
    this.windowBuzzFilter.Q.value = 6.0;
    this.windowBuzzGain = this.ctx.createGain();
    this.windowBuzzGain.gain.value = 0.015;

    this.rattleSource.connect(this.rattleFilter);
    this.rattleFilter.connect(this.rattleGain);
    this.rattleGain.connect(this.cabinBus);

    this.rattleSource.connect(this.windowBuzzFilter);
    this.windowBuzzFilter.connect(this.windowBuzzGain);
    this.windowBuzzGain.connect(this.cabinBus);

    // Start continuous nodes
    this.subOsc.start();
    this.osc1.start();
    this.osc2.start();
    this.osc3.start();
    this.firingLfo.start();
    this.lopeLfo.start();
    this.clatterSource.start();
    this.exhaustNoise.start();
    this.turboOsc.start();
    this.turboNoise.start();
    this.gearOsc.start();
    this.rattleSource.start();

    this.running = true;
  }

  // Traffic/passby positioning: level, air-absorption cutoff, stereo pan, doppler pitch
  setDistant(level = 1, cutoff = 20000, pan = 0, dop = 1) {
    if (!this.running || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.distGain.gain.setTargetAtTime(Math.max(0, Math.min(1, level)), now, 0.06);
    this.airLP.frequency.setTargetAtTime(Math.max(200, Math.min(20000, cutoff)), now, 0.06);
    if (this.distPan) this.distPan.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), now, 0.06);
    this._dop = Math.max(0.5, Math.min(2, dop));
  }

  setMuted(m) {
    this.muted = m;
    if (this.running && m) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  // Diesel starter cranking then catching. Returns seconds until the engine fires.
  triggerStart() {
    this.init();
    if (!this.ctx) return 0;
    const t0 = this.ctx.currentTime + 0.03;
    this.setMuted(false);
    this.engineOn = true;
    this.setActive(true);
    // starter motor whine
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(64, t0);
    osc.frequency.linearRampToValueAtTime(158, t0 + 1.05);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 620; bp.Q.value = 1.6;
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0, t0);
    sg.gain.setTargetAtTime(0.34, t0, 0.02);
    // struggling on each compression stroke
    for (let t = t0 + 0.05; t < t0 + 1.0; t += 0.17) {
      sg.gain.setTargetAtTime(0.4, t, 0.018);
      sg.gain.setTargetAtTime(0.13, t + 0.1, 0.03);
    }
    sg.gain.setTargetAtTime(0, t0 + 1.05, 0.05);
    osc.connect(bp); bp.connect(sg); sg.connect(this.fxDirect);
    osc.start(t0); osc.stop(t0 + 1.25);
    osc.onended = () => { osc.disconnect(); bp.disconnect(); sg.disconnect(); };
    // three piston bangs as it catches, then a disappointed purge sneeze
    const bang = (at, lvl, rate) => {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.playbackRate.value = rate;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 320;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(lvl, t0 + at);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + at + 0.34);
      src.connect(lp); lp.connect(g); g.connect(this.fxDirect);
      src.start(t0 + at); src.stop(t0 + at + 0.4);
      src.onended = () => { src.disconnect(); lp.disconnect(); g.disconnect(); };
    };
    bang(1.06, 1.0, 0.62); bang(1.22, 0.72, 0.72); bang(1.4, 0.5, 0.8);
    this._purgeTimer = 1.5; // force an air purge sob shortly after it catches
    return 1.35;
  }

  // Engine winds down with a couple of dying thrums and a sad air leak
  triggerStop() {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + 0.03;
    this.engineOn = false;
    const thud = (at, lvl, f0, f1, dur) => {
      const o = this.ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, t0 + at);
      o.frequency.exponentialRampToValueAtTime(f1, t0 + at + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(lvl, t0 + at);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + at + dur + 0.05);
      o.connect(g); g.connect(this.fxDirect);
      o.start(t0 + at); o.stop(t0 + at + dur + 0.1);
      o.onended = () => { o.disconnect(); g.disconnect(); };
    };
    thud(0, 0.5, 62, 48, 0.22);
    thud(0.2, 0.34, 52, 38, 0.24);
    thud(0.43, 0.2, 42, 28, 0.3);
    this.triggerAirHiss(0.5, 0.2); // reservoir leaks down
  }

  setActive(active) {
    if (!this.running) return;
    if (this._offTimer) {
      clearTimeout(this._offTimer);
      this._offTimer = null;
    }
    if (active && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    const tgt = active && !this.muted ? 0.56 : 0;
    this.masterGain.gain.setTargetAtTime(tgt, this.ctx.currentTime, 0.06);
  }

  // Call every frame:
  // rpm (600-2400), throttle (0-1), speed (m/s), isBraking (bool),
  // isInterior (bool), isReversing (bool), dt (seconds), airborne (wheels off the ground)
  update(rpm, throttle, speed, isBraking, isInterior = false, isReversing = false, dt = 0.016, airborne = false) {
    const airMul = airborne ? 0 : 1;
    if (!this.running || this.muted) return;
    const now = this.ctx.currentTime;
    const safeDt = Math.min(Math.max(dt, 0.001), 0.1);
    const r = Math.max(580, Math.min(2500, rpm));
    const thr = Math.max(0, Math.min(1, throttle));
    const spd = Math.max(0, speed);

    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    // Engine silenced (ignition off): fade the combustion path, keep air/purge life
    const engTgt = this.engineOn === false ? 0 : 0.56;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : engTgt, now, 0.09);

    // Inline-6 4-stroke firing frequency: (RPM / 60) * 3 firings per rev
    const dop = this._dop || 1;
    const firingFreq = ((r / 60) * 3) * dop; // 29 Hz @ 580 RPM -> 125 Hz @ 2500 RPM
    const revNorm = Math.max(0, (r - 600) / 1800);
    const idleFactor = Math.max(0, 1 - (r - 600) / 650);

    this.subOsc.frequency.setTargetAtTime(firingFreq, now, 0.025);
    this.osc1.frequency.setTargetAtTime(firingFreq * 2.0, now, 0.025);
    this.osc2.frequency.setTargetAtTime(firingFreq * 1.007, now, 0.025);
    this.osc3.frequency.setTargetAtTime(firingFreq * 3.0, now, 0.025);

    // Firing pulse & idle lope
    this.firingLfo.frequency.setTargetAtTime(firingFreq, now, 0.025); // already doppler-scaled above
    this.firingLfoDepth.gain.setTargetAtTime(0.11 + idleFactor * 0.14 + thr * 0.06, now, 0.04);
    this.lopeLfo.frequency.setTargetAtTime(4.8 + revNorm * 4.5, now, 0.05);
    this.lopeLfoDepth.gain.setTargetAtTime(0.015 + idleFactor * 0.09, now, 0.05);

    // Decel / exhaust-brake burble when coasting at higher RPM
    const isDecel = thr < 0.08 && r > 1150;

    // Filter opens wide under heavy throttle (signature diesel bark)
    const cutoff = 165 + (r - 600) * 0.21 + thr * 340 + (isDecel ? 70 : 0);
    this.engineFilter.frequency.setTargetAtTime(cutoff, now, 0.035);
    this.exhaustRes.frequency.setTargetAtTime(150 + revNorm * 65, now, 0.05);
    this.engineGain.gain.setTargetAtTime(0.34 + thr * 0.28 + (isDecel ? 0.08 : 0), now, 0.045);

    // Diesel injector clatter (strongest at idle & light throttle)
    this.clatterFilter.frequency.setTargetAtTime(1350 + revNorm * 650, now, 0.05);
    const clatterBase = 0.012 + idleFactor * 0.055 + thr * 0.018;
    this.clatterGate.gain.setTargetAtTime(clatterBase, now, 0.04);
    this.clatterLfoDepth.gain.setTargetAtTime(clatterBase * 0.85, now, 0.04);

    // Exhaust air roar
    this.exhaustNoiseFilter.frequency.setTargetAtTime(260 + revNorm * 380 + thr * 220, now, 0.04);
    this.exhaustNoiseGain.gain.setTargetAtTime(0.04 + thr * 0.14 + revNorm * 0.06, now, 0.05);

    // Interior vs exterior acoustic balance
    // Inside cab: exterior gets muffled, rattle & gearbox whine become slightly clearer
    this.exteriorBus.frequency.setTargetAtTime(isInterior ? 740 : 16000, now, 0.09);
    this.cabinBus.gain.setTargetAtTime(isInterior ? 1.15 : 0.72, now, 0.09);

    // Turbocharger spool lag + lift-off wastegate puff
    const targetBoost = thr * Math.max(0, (r - 800) / 1600);
    const spoolRate = targetBoost > this.turboBoost ? 0.045 : 0.09;
    this.turboBoost += (targetBoost - this.turboBoost) * spoolRate;

    if (this.prevThrottle - thr > 0.35 && this.turboBoost > 0.32) {
      this._triggerTurboPuff(this.turboBoost);
    }
    this.prevThrottle = thr;

    this.turboOsc.frequency.setTargetAtTime((1150 + this.turboBoost * 2400) * dop, now, 0.07);
    this.turboGain.gain.setTargetAtTime(this.turboBoost * 0.016, now, 0.07);
    this.turboNoiseFilter.frequency.setTargetAtTime(1800 + this.turboBoost * 2200, now, 0.07);
    this.turboNoiseGain.gain.setTargetAtTime(this.turboBoost * 0.045, now, 0.07);

    // Gearbox whine (tracks road speed — silent with wheels in the air)
    const gearFreq = (260 + Math.min(spd, 28) * 24) * dop;
    this.gearOsc.frequency.setTargetAtTime(gearFreq, now, 0.06);
    this.gearFilter.frequency.setTargetAtTime(gearFreq * 1.1, now, 0.06);
    this.gearGain.gain.setTargetAtTime(
      Math.min(0.032, spd * 0.0016) * (isInterior ? 1.0 : 0.4) * airMul,
      now,
      0.08
    );

    // Chassis thrum & window-pane buzz (classic KSRTC rattle)
    this.rattleFilter.frequency.setTargetAtTime(125 + thr * 95 + spd * 1.2, now, 0.06);
    this.rattleGain.gain.setTargetAtTime(
      0.025 + idleFactor * 0.075 + airMul * Math.min(0.055, spd * 0.0028),
      now,
      0.07
    );
    this.windowBuzzGain.gain.setTargetAtTime(
      idleFactor * 0.026 + (airMul && spd > 6 ? 0.012 : 0.003),
      now,
      0.09
    );

    // Pneumatic air-brake release hiss when coming off brakes
    if (this.wasBraking && !isBraking && spd < 12) {
      this.triggerAirHiss(0.42, 0.3);
    }
    this.wasBraking = isBraking;

    // Periodic air compressor governor purge ("psshht!") while idling/stopped
    if (spd < 1.0 && !isBraking) {
      this._purgeTimer -= safeDt;
      if (this._purgeTimer <= 0) {
        this._purgeTimer = 14 + Math.random() * 14;
        this.triggerAirHiss(0.28, 0.2);
      }
    }

    // Reverse piezo beeper (0.38s on, 0.42s off)
    if (isReversing) {
      this._beepTimer += safeDt;
      if (this._beepTimer >= 0.8) {
        this._beepTimer = 0;
        this._triggerBeep();
      }
    } else {
      this._beepTimer = 0.72;
    }
  }

  _triggerTurboPuff(boost) {
    if (!this.running || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2900, now);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 0.26);
    filter.Q.value = 3.5;

    const g = this.ctx.createGain();
    const vol = Math.min(0.11, boost * 0.1);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.exteriorBus);
    src.start(now);
    src.stop(now + 0.3);
  }

  _triggerBeep() {
    if (!this.running || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    // Slightly nasal piezo tone (more authentic than a pure sine)
    osc.type = 'square';
    osc.frequency.setValueAtTime(1180, now);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.Q.value = 2.6;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.012);
    g.gain.setValueAtTime(0.085, now + 0.34);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.exteriorBus);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  triggerAirHiss(duration = 0.42, volume = 0.3, dest = null) {
    if (!this.running || this.muted) return;
    const now = this.ctx.currentTime;

    // 1. Short mechanical relay-valve "clack"
    const clackOsc = this.ctx.createOscillator();
    const clackGain = this.ctx.createGain();
    clackOsc.type = 'triangle';
    clackOsc.frequency.setValueAtTime(240, now);
    clackOsc.frequency.exponentialRampToValueAtTime(85, now + 0.035);
    clackGain.gain.setValueAtTime(volume * 0.45, now);
    clackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    clackOsc.connect(clackGain);
    clackGain.connect(dest || this.exteriorBus);
    clackOsc.start(now);
    clackOsc.stop(now + 0.045);

    // 2. High-pressure air discharge hiss
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3800, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + duration);
    filter.Q.value = 2.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.setValueAtTime(volume * 0.72, now + duration * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest || this.exteriorBus);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  // Dual-trumpet brass air horn (classic Indian highway bus major-third chord)
  triggerHorn(duration = 0.55) {
    if (!this.ctx) this.init();
    if (!this.running || this.muted) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});

    const now = this.ctx.currentTime;
    if (now - this._lastHornTime < 0.08) return; // debounce rapid double-fires
    this._lastHornTime = now;

    this.masterGain.gain.setTargetAtTime(0.6, now, 0.02);

    const hornBus = this.ctx.createBiquadFilter();
    hornBus.type = 'lowpass';
    hornBus.frequency.setValueAtTime(1600, now);
    hornBus.frequency.linearRampToValueAtTime(2200, now + 0.06);
    hornBus.Q.value = 2.1;

    const hornEnv = this.ctx.createGain();
    hornEnv.gain.setValueAtTime(0.001, now);
    hornEnv.gain.linearRampToValueAtTime(0.36, now + 0.03);
    hornEnv.gain.setValueAtTime(0.34, now + Math.max(0.08, duration - 0.08));
    hornEnv.gain.exponentialRampToValueAtTime(0.001, now + duration + 0.04);

    hornBus.connect(hornEnv);
    hornEnv.connect(this.exteriorBus);

    // Two air-horn trumpets (slightly detuned saw pairs for brassy thickness)
    const trumpets = [293.66, 369.99]; // D4 + F#4 classic highway bus pair
    trumpets.forEach(baseFreq => {
      [-2.2, 2.2].forEach(detune => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        // Slight upward pitch scoop as air pressure fills the horn
        osc.frequency.setValueAtTime(baseFreq * 0.96, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.045);
        osc.detune.value = detune;

        const g = this.ctx.createGain();
        g.gain.value = 0.28;
        osc.connect(g);
        g.connect(hornBus);
        osc.start(now);
        osc.stop(now + duration + 0.05);
      });
    });

    // Subtle compressed-air chiff on attack
    const air = this.ctx.createBufferSource();
    air.buffer = this.noiseBuffer;
    const airFilter = this.ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.frequency.value = 2200;
    airFilter.Q.value = 1.8;
    const airGain = this.ctx.createGain();
    airGain.gain.setValueAtTime(0.001, now);
    airGain.gain.linearRampToValueAtTime(0.08, now + 0.015);
    airGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    air.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(this.exteriorBus);
    air.start(now);
    air.stop(now + 0.12);
  }

  // Stops every loop and oscillator and severs the graph from the destination.
  // A shared AudioContext (traffic voices) is left open.
  dispose() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    try { this.setActive(false); } catch (_) {}
    const stop = (n) => { try { if (n) n.stop(); } catch (_) {} };
    [this.subOsc, this.osc1, this.osc2, this.osc3, this.firingLfo, this.lopeLfo,
     this.clatterSource, this.exhaustNoise, this.turboOsc, this.turboNoise,
     this.gearOsc, this.rattleSource].forEach(stop);
    try { this.distGain && this.distGain.disconnect(); } catch (_) {}
    try { this.masterGain.disconnect(); } catch (_) {}
    this.running = false;
    this.ctx = null;
    if (!this._sharedCtx) { try { ctx.close(); } catch (_) {} }
    this._sharedCtx = null;
  }

  _makeDistortionCurve(amount) {
    const n = 44100;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; ++i) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  _createWhiteNoiseBuffer(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  _createPinkNoiseBuffer(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    return buf;
  }
}

export { BusAudioEngine };
