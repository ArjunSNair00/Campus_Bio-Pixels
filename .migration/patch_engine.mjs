
import fs from 'node:fs';
const DIR = 'C:/Arjun/Campus_Bio-Pixels/src/engine/';
const read = f => fs.readFileSync(DIR + f, 'utf8');
const write = (f, s) => fs.writeFileSync(DIR + f, s);

// renderer.js — use React-mounted <canvas id="campus-canvas"> instead of appending one.
{
  let s = read('renderer.js');
  s = s.replace("export const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });",
    "export const renderer = new THREE.WebGLRenderer({\n  canvas: document.getElementById('campus-canvas'),\n  alpha: true,\n  antialias: true,\n  powerPreference: 'high-performance',\n});");
  s = s.replace(/\n\s*container\.appendChild\(renderer\.domElement\);/, '');
  write('renderer.js', s);
}

// weatherSky.js — perf object from state, avoiding animation import cycle.
{
  let s = read('weatherSky.js');
  s = s.replace("import { _perf } from './animation.js';", "import { _perf } from './state.js';");
  write('weatherSky.js', s);
}

// labels.js — shared.camAnim.
{
  let s = read('labels.js');
  s = s.replace("import { renderer", "import { shared } from './state.js';\nimport { renderer");
  s = s.replace(/\n\s*export let camAnim = null;/, '');
  s = s.replace(/\bcamAnim\b/g, 'shared.camAnim');
  write('labels.js', s);
}

// weapons.js
{
  let s = read('weapons.js');
  s = s.replace("import { camera, renderer, scene } from './renderer.js';", "import { shared } from './state.js';\nimport { camera, renderer, scene } from './renderer.js';");
  s = s.replace(/\n\s*export let hitCount = 0;/, '');
  s = s.replace(/\n\s*export let recoilOffset = 0;\n\s*export let fireCooldown = 0;/, '');
  s = s.replace(/\bhitCount\b/g, 'shared.hitCount');
  s = s.replace(/\brecoilOffset\b/g, 'shared.recoilOffset');
  s = s.replace(/\bfireCooldown\b/g, 'shared.fireCooldown');
  write('weapons.js', s);
}

// animation.js
{
  let s = read('animation.js');
  s = s.replace("import { _baseDPR, camera, container, orbitControls, renderer, scene } from './renderer.js';",
    "import { _baseDPR, camera, container, orbitControls, renderer, scene } from './renderer.js';\nimport { _perf, shared } from './state.js';");
  s = s.replace("import { createExplosion, debrisList, explosions, fireCooldown, hitCount, hitCountEl, npcs, projectiles, recoilOffset, smokePuffs, spawnDebris, weaponRig } from './weapons.js';",
    "import { createExplosion, debrisList, explosions, hitCountEl, npcs, projectiles, smokePuffs, spawnDebris, weaponRig } from './weapons.js';");
  s = s.replace("import { camAnim, updateLabels } from './labels.js';", "import { updateLabels } from './labels.js';");
  s = s.replace("    export const _perf = { avgMs: 16.7, fps: 60, scale: 1, dpr: _baseDPR, reductions: 0, restores: 0, windows: 0 };",
    "    _perf.dpr = _baseDPR;");
  s = s.replace(/\bhitCount\b/g, 'shared.hitCount');
  s = s.replace(/\brecoilOffset\b/g, 'shared.recoilOffset');
  s = s.replace(/\bfireCooldown\b/g, 'shared.fireCooldown');
  s = s.replace(/\bcamAnim\b/g, 'shared.camAnim');
  write('animation.js', s);
}

// vivarium.js
{
  let s = read('vivarium.js');
  s = s.replace("import { campus, pondWater, streetLampLights, swampWater } from './world.js';",
    "import { shared } from './state.js';\nimport { campus, pondWater, streetLampLights, swampWater } from './world.js';");
  s = s.replace("import { applyLighting, audioCtx, currentWeapon, ensureAudio, fireCooldown, hemiLight, porticoFill, recoilOffset, selectWeapon, soundMuted, sunLight, weaponRig } from './weapons.js';",
    "import { applyLighting, audioCtx, currentWeapon, ensureAudio, hemiLight, porticoFill, selectWeapon, soundMuted, sunLight, weaponRig } from './weapons.js';");
  s = s.replace("import { camAnim } from './labels.js';\n", "");
  s = s.replace(/\bfireCooldown\b/g, 'shared.fireCooldown');
  s = s.replace(/\brecoilOffset\b/g, 'shared.recoilOffset');
  s = s.replace(/\bcamAnim\b/g, 'shared.camAnim');
  write('vivarium.js', s);
}
console.log('patched engine modules');
