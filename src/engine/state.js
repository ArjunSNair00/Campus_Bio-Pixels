// Shared mutable engine state.
// Kept in one module so the imperative Three.js code can share live flags
// across the animation loop, HUD engine and vivarium without export cycles.

export const shared = {
  camAnim: null,
  hitCount: 0,
  recoilOffset: 0,
  fireCooldown: 0,
  driving: false,
};

export const _perf = {
  avgMs: 16.7,
  fps: 60,
  scale: 1,
  dpr: 1,
  reductions: 0,
  restores: 0,
  windows: 0,
};

if (typeof window !== 'undefined') {
  window.__campusState = { shared, _perf, dispose() { shared.camAnim = null; shared.driving = false; } };
}
