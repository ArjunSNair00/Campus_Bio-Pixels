// Metallic scrape/grind loop for vehicles rubbing walls or bodywork dragging
// on the ground. One shared Web Audio context per gameplay instance, created
// lazily from the vehicle-entry key gesture.
export class ScrapeAudioFX {
  constructor() {
    this.ctx = null;
    this.ready = false;
    this.muted = false;
    this.active = 0;
    this._n = null;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      const ctx = (this.ctx = new AC({ latencyHint: 'interactive' }));
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

      const src = ctx.createBufferSource();
      src.buffer = buf; src.loop = true;

      // Bright metallic band (the "scratch" body of the sound).
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 380;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2300; bp.Q.value = 1.25;
      const g = ctx.createGain(); g.gain.value = 0;

      // Low rumble layer (panel/body grinding).
      const bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.value = 600; bp2.Q.value = 0.9;
      const g2 = ctx.createGain(); g2.gain.value = 0;

      // Amplitude flutter so it reads as a rough scrape rather than plain hiss.
      const lfo = ctx.createOscillator(); lfo.type = 'sawtooth'; lfo.frequency.value = 27;
      const lfoAmt = ctx.createGain(); lfoAmt.gain.value = 0;
      lfo.connect(lfoAmt); lfoAmt.connect(g.gain);

      src.connect(hp); hp.connect(bp); bp.connect(g); g.connect(ctx.destination);
      src.connect(bp2); bp2.connect(g2); g2.connect(ctx.destination);
      src.start(); lfo.start();

      this._n = { ctx, src, hp, bp, g, bp2, g2, lfo, lfoAmt };
      this.ready = true;
      return true;
    } catch (err) {
      this.ctx = null; this.ready = false; this._n = null;
      return false;
    }
  }

  setScrape(power) {
    const p = Math.max(0, Math.min(1, power || 0));
    this.active = p;
    if (!this.ready || !this._n) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    const t = this.ctx.currentTime;
    const n = this._n;
    // Kept intentionally gentle: this sits alongside engine/tyre audio.
    const target = this.muted ? 0 : p * (0.014 + p * 0.07);
    n.g.gain.setTargetAtTime(target, t, 0.035);
    n.g2.gain.setTargetAtTime(target * 0.4, t, 0.05);
    n.lfoAmt.gain.setTargetAtTime(target * 0.28, t, 0.05);
    n.lfo.frequency.setTargetAtTime(20 + p * 26, t, 0.06);
    n.bp.frequency.setTargetAtTime(1500 + p * 2700 + (Math.random() - 0.5) * 500, t, 0.045);
    n.bp2.frequency.setTargetAtTime(480 + p * 420, t, 0.06);
  }

  stop() { this.setScrape(0); }
  setMuted(m) { this.muted = !!m; if (this.muted) this.stop(); }

  dispose() {
    this.ready = false; this.active = 0;
    try {
      if (this._n) {
        try { this._n.src.stop(); } catch (_) {}
        try { this._n.lfo.stop(); } catch (_) {}
        try { this._n.g.gain.value = 0; } catch (_) {}
      }
      if (this.ctx) this.ctx.close().catch(() => {});
    } catch (_) {}
    this._n = null; this.ctx = null;
  }
}
