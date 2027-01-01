// Procedural Web Audio nature ambience engine (AmbientAudio.js port).
// Extracted from the original single-file campus application.
  // -------------------------------------------------------------------------
  // Optional nature ambience: procedural Web Audio soundscape (no samples).
  // Day birds & cicadas, night crickets/frogs/owls, monsoon rain, leaf drips
  // and thunder follow the vivarium time of day and weather. The generic dog
  // call is a deliberate interaction, never a claim about this puppy's voice.
  // -------------------------------------------------------------------------
  // Procedural nature ambience engine (inline port of AmbientAudio.js).
  // Scoped IIFE keeps the engine's helper names (TAU, rnd, ...) isolated.
  export const AmbientAudioEngine = (() => {
    // Procedural nature ambience (Web Audio, no samples, no dependencies).
    const TAU = Math.PI * 2;
    const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const hump = (t, d) => (t < 0 || t > d ? 0 : Math.sin(Math.PI * t / d) ** 2);

    const WEATHER = {
      clear:   { rain: 0,    wind: 0.15, storm: 0 },
      breezy:  { rain: 0,    wind: 0.55, storm: 0 },
      drizzle: { rain: 0.25, wind: 0.2,  storm: 0 },
      rain:    { rain: 0.6,  wind: 0.35, storm: 0.1 },
      storm:   { rain: 1,    wind: 0.85, storm: 1 }
    };

    class AmbientAudio {
      constructor({ context, destination, volume = 0.8, time = 12, temperature = 24,
                    dayLength = 0, autoWeather = false, onLightning } = {}) {
        this.ctx = context || new AudioContext();
        this.destination = destination || this.ctx.destination;
        this.state = { time, temperature, rain: 0, wind: 0.15, storm: 0, wetness: 0 };
        this.target = { ...WEATHER.clear };
        Object.assign(this, { volume, dayLength, autoWeather, onLightning, fade: 6 });
        this.center = { x: 0, y: 0, z: 0 };
      }

      async start() {
        await this.ctx.resume();
        if (this.timer) return;
        if (!this.master) this._build();
        this.last = this.ctx.currentTime;
        this.master.gain.setTargetAtTime(this.volume, this.last, 0.5);
        this.timer = setInterval(() => this._tick(), 100);
      }
      stop() {
        clearInterval(this.timer); this.timer = null;
        this.master?.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
      }
      setTime(h) { this.state.time = ((h % 24) + 24) % 24; }
      setWeather(w, seconds = 8) { this.fade = seconds; Object.assign(this.target, typeof w === 'string' ? WEATHER[w] : w); }
      setVolume(v) { this.volume = v; this.master?.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1); }
      // Pass the player position (e.g. camera.position) so wildlife stays around them.
      setCenter(p) {
        this.center = { x: p.x, y: p.y, z: p.z };
        this.voices?.forEach(v => this._place(v));
      }

      _node(type, props = {}, to) {
        const n = this.ctx['create' + type]();
        for (const [k, v] of Object.entries(props)) {
          if (n[k] instanceof AudioParam) n[k].value = v; else n[k] = v;
        }
        if (to) n.connect(to);
        return n;
      }
      _buffer(seconds, channels, fill) {
        const sr = this.ctx.sampleRate, b = this.ctx.createBuffer(channels, Math.ceil(seconds * sr), sr);
        for (let c = 0; c < channels; c++) fill(b.getChannelData(c), sr, c);
        return b;
      }
      _noise(color) {
        return this._buffer(9, 2, (d, sr) => {
          const n = d.length, f = sr >> 1, x = new Float32Array(n + f);
          let a = 0, b = 0, c = 0;
          for (let i = 0; i < x.length; i++) {
            const w = rnd(1, -1);
            if (color === 'brown') { a = (a + 0.02 * w) / 1.02; x[i] = a * 3.5; }
            else {
              a = 0.99765 * a + w * 0.099; b = 0.963 * b + w * 0.2965; c = 0.57 * c + w * 1.0527;
              x[i] = (a + b + c + w * 0.1848) * 0.12;
            }
          }
          for (let i = 0; i < n; i++) d[i] = x[i];
          for (let i = 0; i < f; i++) d[i] = x[i] * Math.sqrt(i / f) + x[n + i] * Math.sqrt(1 - i / f); // seamless loop
        });
      }
      // Thousands of individual raindrop impacts, rendered once and looped.
      _drops(perSecond) {
        return this._buffer(7, 2, (d, sr) => {
          for (let k = 0; k < perSecond * 7; k++) {
            const at = rnd(d.length) | 0, amp = 0.04 + Math.random() ** 5 * 0.7;
            const tau = rnd(0.0022, 0.0003) * sr, w = TAU * rnd(6500, 900) / sr, tone = rnd(0.8);
            for (let i = 0; i < tau * 5; i++)
              d[(at + i) % d.length] += amp * Math.exp(-i / tau) * (tone * Math.sin(w * i) + (1 - tone) * rnd(1, -1));
          }
        });
      }
      _loop(buffer, filters, to, rate = 1) {
        const gain = this._node('Gain', { gain: 0 }, to);
        let head = gain;
        for (const [type, frequency, Q = 0.7] of [...filters].reverse())
          head = this._node('BiquadFilter', { type, frequency, Q }, head);
        const src = this._node('BufferSource', { buffer, loop: true, playbackRate: rate }, head);
        src.start(0, rnd(buffer.duration));
        return { gain: gain.gain, freq: head.frequency };
      }

      // One animal syllable or phrase. f(t) returns the sample at time t.
      _call(dur, f) {
        return this._buffer(dur, 1, (d, sr) => { for (let i = 0; i < d.length; i++) d[i] = f(i / sr, 1 / sr); });
      }
      _whistle(notes, harmonic = 0.08) { // notes: [start, length, fromHz, toHz, vibratoHz]
        let ph = 0;
        return this._call(Math.max(...notes.map(n => n[0] + n[1])), (t, dt) => {
          const n = notes.find(n => t >= n[0] && t < n[0] + n[1]);
          if (!n) return 0;
          const [s, len, a, b, vib = 0] = n, u = (t - s) / len;
          ph += TAU * dt * (a + (b - a) * u + Math.sin(TAU * 28 * t) * vib);
          return hump(t - s, len) * (Math.sin(ph) + harmonic * Math.sin(2 * ph));
        });
      }
      _chirp(f) { // field cricket: 3 to 4 wing strokes
        const pulses = rnd(5, 3) | 0;
        return this._call(pulses * 0.033, t => hump(t % 0.033, 0.019) * (Math.sin(TAU * f * t) + 0.12 * Math.sin(TAU * 2 * f * t)));
      }

      _build() {
        const ctx = this.ctx;
        this.master = this._node('Gain', { gain: 0 }, this.destination);
        const bus = this.bus = this._node('DynamicsCompressor', { threshold: -16, ratio: 3, release: 0.4 }, this.master);
        // Open-air reverb: a soft, dark, decaying tail
        const verb = this._node('Convolver', {
          buffer: this._buffer(2.2, 2, d => { let l = 0; for (let i = 0; i < d.length; i++) { l += (rnd(1, -1) - l) * 0.25; d[i] = l * (1 - i / d.length) ** 3.5; } })
        }, bus);
        this.send = this._node('Gain', { gain: 0.35 }, verb);

        const pink = this._noise('pink'), brown = this._noise('brown');
        this.brown = brown;
        this.bed = {
          air:    this._loop(brown, [['lowpass', 350]], bus),
          wind:   this._loop(pink, [['bandpass', 500, 0.9]], bus),
          leaves: this._loop(pink, [['highpass', 2200], ['lowpass', 7500]], bus, 1.13),
          wash:   this._loop(pink, [['highpass', 500], ['lowpass', 7000]], bus, 0.91),
          roar:   this._loop(brown, [['lowpass', 900]], bus, 1.2),
          light:  this._loop(this._drops(90), [['highpass', 600]], bus),
          heavy:  this._loop(this._drops(1400), [['highpass', 900], ['lowpass', 9000]], bus),
          chorus: this._loop(this._buffer(11, 2, (d, sr) => { // distant cricket field
            for (let c = 0; c < 14; c++) {
              const chirp = this._chirp(rnd(5000, 4000)).getChannelData(0), n = Math.round(11 * rnd(2.4, 1.6));
              const amp = rnd(0.12, 0.03), off = rnd(d.length);
              for (let k = 0; k < n; k++) {
                const at = (off + k * d.length / n + rnd(0.02) * sr) | 0;
                for (let i = 0; i < chirp.length; i++) d[(at + i) % d.length] += chirp[i] * amp;
              }
            }
          }), [['lowpass', 6500]], bus)
        };

        const many = (n, make) => Array.from({ length: n }, make);
        const bird = (lo, hi, count, len, gap, vib) => many(5, () => {
          const base = rnd(hi, lo);
          return this._whistle(many(rnd(count + 2, count) | 0, (_, i) =>
            [i * (len + gap), len * rnd(1, 0.7), base * rnd(1.25, 0.85), base * rnd(1.2, 0.8), vib]));
        });
        const frog = f => many(3, () => this._call(0.42, t => {
          const e = hump(t, 0.16) + hump(t - 0.22, 0.2);
          return e * (0.5 + 0.5 * Math.sin(TAU * 75 * t)) ** 3 * (Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * f * 2.3 * t));
        }));
        const owl = [this._whistle([[0, 0.45, 390, 370], [0.8, 0.18, 370, 370], [1.05, 0.18, 380, 370], [1.35, 0.6, 390, 340]], 0.2)];
        const trill = [this._call(3, t => hump(t, 3) ** 0.4 * hump(t % 0.022, 0.015) * Math.sin(TAU * 2900 * t))];
        let hp = 0;
        const cicada = [this._call(7, t => {
          const w = rnd(1, -1), n = w - hp; hp = w;
          return hump(t, 7) * (0.55 + 0.45 * Math.sin(TAU * 190 * t)) * (0.5 * Math.sin(TAU * 5200 * t) + 0.3 * Math.sin(TAU * 6900 * t) + 0.25 * n);
        })];

        // [buffers, activity key, gain, min gap, max gap, how many]
        const species = [
          [bird(2000, 3200, 3, 0.22, 0.09, 40), 'birds', 0.16, 3, 11, 2],
          [bird(3800, 5500, 4, 0.07, 0.05, 0), 'birds', 0.09, 2, 9, 2],
          [bird(2600, 3800, 7, 0.05, 0.02, 250), 'birds', 0.08, 6, 18, 1],
          [[this._whistle([[0, 0.3, 500, 540], [0.45, 0.7, 580, 470]], 0.15)], 'birds', 0.14, 7, 20, 1],
          [cicada, 'cicada', 0.05, 2, 14, 3],
          [[this._chirp(4400)], 'cricket', 0.12, 0, 0, 3],
          [[this._chirp(4900)], 'cricket', 0.08, 0, 0, 2],
          [trill, 'cricket', 0.035, 1, 8, 2],
          [frog(520), 'frog', 0.13, 0.5, 5, 2],
          [frog(950), 'frog', 0.07, 0.3, 3, 2],
          [owl, 'owl', 0.2, 14, 40, 1]
        ];
        this.voices = species.flatMap(([buffers, key, gain, min, max, n]) => many(n, () => {
          const pan = this._node('Panner', { panningModel: 'HRTF', refDistance: 8, rolloffFactor: 0.6 });
          const air = this._node('BiquadFilter', { type: 'lowpass', frequency: rnd(12000, 4000) }, pan);
          pan.connect(this.bus); pan.connect(this.send);
          const angle = rnd(TAU), r = rnd(20, 4);
          const v = { buffers, key, gain, min, max, pan, input: air, rate: rnd(1.05, 0.95),
            offset: [Math.cos(angle) * r, rnd(6, -1), Math.sin(angle) * r], next: ctx.currentTime + rnd(4) };
          this._place(v);
          return v;
        }));
        this.nextDrip = this.nextThunder = 0;
      }

      _place(v) {
        ['X', 'Y', 'Z'].forEach((a, i) => v.pan['position' + a].value = this.center[a.toLowerCase()] + v.offset[i]);
      }
      _play(buffer, to, when, gain, rate = 1) {
        const g = this._node('Gain', { gain }, to);
        const src = this._node('BufferSource', { buffer, playbackRate: rate }, g);
        src.onended = () => g.disconnect();
        src.start(when);
      }

      activity() {
        const { time: h, rain, temperature, wetness } = this.state;
        const day = smooth(5, 7, h) * (1 - smooth(17.5, 19.5, h));
        const night = 1 - day, dry = 1 - smooth(0.05, 0.5, rain), warm = smooth(8, 18, temperature);
        const dawn = Math.exp(-(((h - 6.5) / 1.2) ** 2));
        return {
          day, night,
          birds: clamp(day * 0.55 + dawn) * dry,
          cicada: smooth(9, 12, h) * (1 - smooth(16, 18.5, h)) * smooth(20, 28, temperature) * dry,
          cricket: night * warm * dry,
          frog: night * warm * clamp(0.25 + wetness) * (1 - smooth(0.7, 1, rain)),
          owl: clamp(smooth(19.5, 21, h) + 1 - smooth(3.5, 5, h)) * dry
        };
      }

      thunder(distance = rnd(2500, 200)) {
        this.onLightning?.({ distance });
        const t = this.ctx.currentTime + distance / 343, near = 1 - clamp(distance / 2500), len = rnd(9, 5);
        const g = this._node('Gain', { gain: 0 }, this.bus);
        const lp = this._node('BiquadFilter', { type: 'lowpass', frequency: 150 + near * near * 5000 }, g);
        const src = this._node('BufferSource', { buffer: this.brown, loop: true, playbackRate: rnd(1, 0.7) }, lp);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.7 + near * 1.8, t + 0.02 + (1 - near) * 0.6);
        for (let s = 0.7; s < len - 1; s += rnd(0.9, 0.25))
          g.gain.linearRampToValueAtTime(rnd(1.4, 0.2) * (1 - s / len), t + s);
        g.gain.linearRampToValueAtTime(0, t + len);
        lp.frequency.setTargetAtTime(110, t + 0.1, 0.7);
        src.onended = () => g.disconnect();
        src.start(t, rnd(5)); src.stop(t + len);
      }

      _tick() {
        const now = this.ctx.currentTime, dt = Math.min(now - this.last, 1), s = this.state;
        this.last = now;
        if (this.dayLength) this.setTime(s.time + dt * 24 / this.dayLength);
        if (this.autoWeather && now > (this.nextWeather || 0)) {
          const keys = Object.keys(WEATHER);
          this.setWeather(keys[rnd(keys.length) | 0], 20);
          this.nextWeather = now + rnd(120, 50);
        }
        const k = 1 - Math.exp(-3 * dt / Math.max(this.fade, 0.1));
        for (const p of ['rain', 'wind', 'storm']) s[p] += (this.target[p] - s[p]) * k;
        s.wetness += (s.rain - s.wetness) * dt / (s.rain > s.wetness ? 10 : 90);

        const a = this.activity(), { rain: r, wind } = s;
        if (Math.random() < dt * 0.5) this.gust = rnd(1.6, 0.35);
        const gust = wind * (this.gust || 1);
        const set = (name, v, tc = 0.3) => this.bed[name].gain.setTargetAtTime(v, now, tc);
        set('air', 0.035);
        set('wind', gust ** 1.5 * 0.55, 1.2);
        this.bed.wind.freq.setTargetAtTime(250 + gust * 550, now, 1.5);
        set('leaves', 0.006 + gust ** 2 * 0.13, 0.8);
        set('wash', r ** 1.6 * 0.5);
        set('roar', r ** 3 * 0.45);
        set('light', smooth(0, 0.2, r) * (1 - r * 0.5) * 0.6);
        set('heavy', smooth(0.15, 0.9, r) * 0.55);
        set('chorus', a.cricket * 0.3 * (1 - wind * 0.4), 2);

        const horizon = now + 1.2; // schedule ahead so throttled tabs stay smooth
        const fahrenheit = (s.temperature - a.night * 3 - r * 3) * 1.8 + 32;
        const chirpPeriod = clamp(14 / Math.max(fahrenheit - 40, 4), 0.35, 3); // Dolbear's law
        for (const v of this.voices) {
          v.next = Math.max(v.next, now);
          while (v.next < horizon) {
            const buf = v.buffers[rnd(v.buffers.length) | 0];
            const on = Math.random() < a[v.key];
            if (on) this._play(buf, v.input, v.next, v.gain * rnd(1.1, 0.8), v.rate * rnd(1.01, 0.99));
            const cricketChirp = v.key === 'cricket' && !v.max;
            v.next += cricketChirp
              ? chirpPeriod * v.rate * rnd(1.05, 0.95) + (Math.random() < 0.02 ? rnd(6, 2) : 0)
              : buf.duration + rnd(v.max, v.min);
          }
        }
        // Close drips: during rain, and from leaves for a while afterwards
        const drips = s.wetness * 5;
        if (now > this.nextDrip) {
          if (drips > 0.1) {
            const f = rnd(2200, 700);
            const pan = this._node('StereoPanner', { pan: rnd(1, -1) }, this.bus);
            this._play(this._whistle([[0, rnd(0.05, 0.02), f, f * 1.7]], 0), pan, now + 0.05, rnd(0.09, 0.015));
            setTimeout(() => pan.disconnect(), 500);
          }
          this.nextDrip = now - Math.log(Math.random()) / Math.max(drips, 0.2);
        }
        if (now > this.nextThunder) {
          if (this.nextThunder && s.storm > 0.5) this.thunder();
          this.nextThunder = now + rnd(28, 9);
        }
      }
    }
    return { AmbientAudio, WEATHER };
  })();

if (typeof window !== 'undefined') window.__campusAmbientAudio = { AmbientAudioEngine, dispose() {} };
