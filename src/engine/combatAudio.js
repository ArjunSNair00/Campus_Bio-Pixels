// Shared synthesized combat audio for the cek_open-world weapon / NPC /
// ragdoll ports. One AudioContext, one white-noise buffer, a compressor bus
// and a convolver reverb tail (0.65 s exponential IR) so gunfire and body
// hits sit in the same acoustic space as the rest of the campus ambience.
// Everything is procedurally synthesized - no audio assets.

let _ctx = null;
let _noiseBuf = null;
let _out = null;   // DynamicsCompressor -> destination
let _verb = null;  // ConvolverNode -> _out (wet)

export let audioCtx = null;   // live binding re-exported by weapons.js for vivarium.js
export let soundMuted = false;

export function setCombatAudioMuted(v) { soundMuted = !!v; }

export function ensureCombatAudio() {
  if (_ctx) {
    if (_ctx.state === 'suspended') _ctx.resume().catch(() => {});
    return _ctx;
  }
  const AC = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
  if (!AC) return null;
  _ctx = new AC();
  audioCtx = _ctx;
  _out = _ctx.createDynamicsCompressor();
  _out.connect(_ctx.destination);
  // 1 s white-noise buffer shared by every percussive voice.
  _noiseBuf = _ctx.createBuffer(1, _ctx.sampleRate, _ctx.sampleRate);
  const nd = _noiseBuf.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  // Short exponential-decay stereo IR for the reverb tail.
  const ir = _ctx.createBuffer(2, Math.floor(_ctx.sampleRate * 0.65), _ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const id = ir.getChannelData(c);
    for (let i = 0; i < id.length; i++) id[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / id.length, 3);
  }
  _verb = _ctx.createConvolver();
  _verb.buffer = ir;
  const vg = _ctx.createGain(); vg.gain.value = 0.18;
  _verb.connect(vg); vg.connect(_out);
  if (_ctx.state === 'suspended') _ctx.resume().catch(() => {});
  return _ctx;
}

// Unlock / resume on any gesture, mirroring cek's unlockSFX().
function _unlock() { ensureCombatAudio(); }
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', _unlock);
  window.addEventListener('keydown', _unlock);
}

function _env(vol, t, dur) {
  const g = _ctx.createGain();
  g.gain.setValueAtTime(Math.max(0.002, vol), t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  g.connect(_out);
  return g;
}

// Filtered noise burst. type: biquad filter type; freq sweeps toward 15% when lowpass.
export function srBurst(type, freq, dur, vol, delay = 0, wet = false) {
  if (soundMuted) return;
  const ctx = ensureCombatAudio(); if (!ctx || !_noiseBuf) return;
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = _env(vol, t, dur);
  s.buffer = _noiseBuf; s.playbackRate.value = 1 + (Math.random() - 0.5) * 0.14;
  f.type = type; f.frequency.setValueAtTime(freq, t);
  if (type === 'lowpass') f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.15), t + dur);
  s.connect(f); f.connect(g); if (wet && _verb) g.connect(_verb);
  s.start(t, Math.random() * 0.8, dur);
}

// Pitched sweep tone (a -> b Hz, exponential).
export function srTone(a, b, dur, vol) {
  if (soundMuted) return;
  const ctx = ensureCombatAudio(); if (!ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, b), t + dur);
  o.connect(_env(vol, t, dur)); o.start(t); o.stop(t + dur + 0.02);
}

// Short mechanical click (foley: slide rack, hammer, empty mag, shell drop).
export const srClick = (d = 0, f = 2500, v = 0.42) => srBurst('bandpass', f, 0.045, v, d, false);

// Low body / impact thud (ragdoll spawn, UI confirm, reloads).
export function srThud(vol = 0.25, freq = 110) {
  if (soundMuted) return;
  const ctx = ensureCombatAudio(); if (!ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.18);
  g.gain.setValueAtTime(Math.min(0.5, vol), t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.23);
}

// Dynamic body-hit voice: varies by hit zone, weapon power, distance and pitch.
export function srPlayBodyHit(zone = 'torso', power = 1.0, dist = 10) {
  if (soundMuted) return;
  const ctx = ensureCombatAudio(); if (!ctx) return;
  const atten = Math.max(0.28, Math.min(1.0, 1.0 - dist / 80));
  const rndP = 0.88 + Math.random() * 0.24;
  const p = Math.min(1.5, Math.max(0.5, power));
  // Layered low thump (weighty body impact)
  srTone((zone === 'head' ? 165 : 125) * rndP, 36 * rndP, 0.085 + p * 0.035, 0.28 * p * atten);
  // Brief wet organic slap / snap (higher crunch frequency for headshots)
  const snapFreq = (zone === 'head' ? 1850 : zone === 'limb' ? 980 : 740) * rndP;
  srBurst('bandpass', snapFreq, zone === 'head' ? 0.055 : 0.065, 0.24 * p * atten, 0, false);
  if (zone === 'head') srBurst('highpass', 2600 * rndP, 0.04, 0.16 * atten, 0.008, false);
}

// Vehicle-to-pedestrian impact: scales with speed & vehicle mass.
export function sfxVehicleBodyHit(speed, massMul = 1.0) {
  if (soundMuted) return;
  const ctx = ensureCombatAudio(); if (!ctx) return;
  const t = ctx.currentTime;
  const spdK = Math.min(1.0, Math.max(0.18, speed / 16));
  const mK = Math.min(1.45, Math.max(0.55, massMul));
  const rndP = 0.90 + Math.random() * 0.22;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime((135 / Math.sqrt(mK) + spdK * 32) * rndP, t);
  o.frequency.exponentialRampToValueAtTime(28 * rndP, t + 0.12 + spdK * 0.14);
  g.gain.setValueAtTime(Math.min(0.55, 0.14 + spdK * 0.32 * mK), t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.16 + spdK * 0.16);
  o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.34);
  if (speed > 4.0 && _noiseBuf) {
    const s = ctx.createBufferSource(); s.buffer = _noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass';
    f.frequency.setValueAtTime((420 + spdK * 680) * rndP, t); f.Q.value = 2.1;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(Math.min(0.38, spdK * 0.24 * mK), t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.11 + spdK * 0.10);
    s.connect(f); f.connect(ng); ng.connect(ctx.destination); s.start(t); s.stop(t + 0.25);
  }
}

// Rocket / grenade detonation: lowpass boom with reverb tail + crack + sub sweep.
export function srExplosionSound(dist = 10) {
  const near = Math.max(0.15, 1 - dist / 95);
  srBurst('lowpass', 900, 1.6, 1.35 * near, 0, true);
  srBurst('highpass', 1600, 0.09, 0.9 * near, 0, false);
  srTone(95, 25, 0.75, 1.15 * near);
}

// Soft ragdoll body landing thump (throttled by caller).
export function srBodyLand(strength = 1) {
  srThud(Math.min(0.4, 0.10 + strength * 0.22), 95 + Math.random() * 50);
}
