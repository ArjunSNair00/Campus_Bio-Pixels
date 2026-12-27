
import fs from 'node:fs';
import path from 'node:path';
import * as acorn from 'acorn';
import * as eslintScope from 'eslint-scope';
import * as visKeys from 'eslint-visitor-keys';

const legacy = fs.readFileSync("C:/Users/arath/AppData/Local/Temp/opencode/campus-react/index.legacy.html",'utf8').split('\n');
const OUT = '../src/engine';
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(OUT + '/audio', { recursive: true });
fs.mkdirSync(OUT + '/puppy', { recursive: true });

function slice(a, b) { return legacy.slice(a - 1, b).join('\n'); } // 1-based inclusive original index.html lines
const specs = [
  { name: 'renderer.js', lines: slice(775, 804), desc: 'Renderer, scene, camera and orbit controls.' },
  { name: 'weatherSky.js', lines: slice(805, 891), desc: 'AllWeatherJS sky bridge, climate state and reflection probe.' },
  { name: 'textures.js', lines: slice(892, 1655), desc: 'Procedural canvas PBR textures (colour + bump).' },
  { name: 'materials.js', lines: slice(1656, 1705), desc: 'Shared PBR materials built from the procedural textures.' },
  { name: 'world.js', lines: slice(1706, 2484), desc: 'Campus geometry: ground, roads, buildings, pond, swamp and trees.' },
  { name: 'weapons.js', lines: slice(2485, 2920), desc: 'FPS weapon viewmodels, audio, NPCs, destruction and lighting presets.' },
  { name: 'fps.js', lines: slice(2921, 3265), desc: 'First-person player controller, collisions, pointer lock and fullscreen.' },
  { name: 'labels.js', lines: slice(3266, 3382), desc: 'Floating specimen labels and teleport camera presets.' },
  { name: 'grass.js', lines: slice(3383, 4042), desc: 'Quick_Grass-style instanced procedural lawn with per-cell LOD.' },
  { name: 'audio/ambientAudio.js', lines: slice(5917, 6220), desc: 'Procedural Web Audio nature ambience engine (AmbientAudio.js port).' },
  { name: 'puppy/puppyProc.js', lines: slice(6565, 6843), desc: 'Procedural life layer (blink, gaze, tail, whiskers) on the rigged puppy GLB.' },
  { name: 'vivarium.js', lines: [slice(4043, 5916), slice(6221, 6564), slice(6844, 9034)].join('\n'), desc: 'Cloud-forest vivarium, puppy state, Puppy Lab, bio-scanner and specimen dossiers.' },
  { name: 'animation.js', lines: slice(9036, 9250).replace("    window.onload = () => animate(performance.now());", "    export function startCampusLoop() {\n      animate(performance.now());\n    }"), desc: 'Main animation loop, adaptive DPR performance guard and resize handling.' },
];

function patNames(p, out = []) {
  if (!p) return out;
  if (p.type === 'Identifier') out.push(p.name);
  else if (p.type === 'ObjectPattern') for (const pr of p.properties) patNames(pr.type === 'RestElement' ? pr.argument : pr.value, out);
  else if (p.type === 'ArrayPattern') for (const el of p.elements) patNames(el, out);
  else if (p.type === 'AssignmentPattern') patNames(p.left, out);
  else if (p.type === 'RestElement') patNames(p.argument, out);
  return out;
}
function parse(src) {
  return acorn.parse(src, { ecmaVersion: 2022, sourceType: 'module', locations: true, ranges: true, allowAwaitOutsideFunction: false });
}
// First pass: parse, collect top-level declarations.
const info = {};
for (const s of specs) {
  let ast;
  try { ast = parse(s.lines); } catch (e) { console.error('PARSE FAIL', s.name, e.message); process.exit(1); }
  const decls = new Map(); // name -> statement node
  for (const n of ast.body) {
    if (n.type === 'ExportNamedDeclaration') continue;
    let names = [];
    if (n.type === 'VariableDeclaration') for (const d of n.declarations) patNames(d.id, names);
    else if (n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') names = n.id ? [n.id.name] : [];
    for (const nm of names) {
      if (decls.has(nm)) console.warn('DUP DECL', s.name, nm, 'lines', decls.get(nm).loc.start.line, n.loc.start.line);
      decls.set(nm, n);
    }
  }
  info[s.name] = { ...s, ast, decls, file: OUT + '/' + s.name };
}
const owner = new Map();
for (const [name, it] of Object.entries(info)) for (const d of it.decls.keys()) {
  if (owner.has(d)) console.warn('GLOBAL NAME COLLISION', d, owner.get(d), '<->', name);
  owner.set(d, name);
}
// Analyze free references for each module and which are writes.
for (const [name, it] of Object.entries(info)) {
  const ast = it.ast;
  const sm = eslintScope.analyze(ast, { ecmaVersion: 2022, sourceType: 'module', childVisitorKeys: visKeys.KEYS, fallback: 'iteration', ignoreEval: true });
  const free = new Map();
  for (const ref of sm.globalScope.through) {
    const nm = ref.identifier.name;
    const target = owner.get(nm);
    if (!target || target === name) continue;
    const rec = free.get(nm) || { target, writes: 0, reads: 0 };
    if (ref.isWrite()) rec.writes++; else rec.reads++;
    free.set(nm, rec);
  }
  it.free = free;
  const writes = [...free].filter(([, v]) => v.writes);
  if (writes.length) console.warn('FREE WRITES (cannot import)', name, writes.map(([k, v]) => k + '->' + v.target + ':' + v.writes).join(', '));
}
// Build import graph and write files.
const incoming = new Map(); // module -> Set(imported names)
for (const it of Object.values(info)) for (const [nm, rec] of it.free) {
  if (!incoming.has(rec.target)) incoming.set(rec.target, new Set());
  incoming.get(rec.target).add(nm);
}
for (const s of specs) {
  const it = info[s.name];
  const rel = s.name.includes('/') ? s.name.split('/').map(() => '..').join('/') : '.';
  const imports = new Map();
  for (const [nm, rec] of it.free) {
    const from = rec.target;
    let p = path.posix.relative(path.posix.dirname(s.name), from);
    if (!p.startsWith('.')) p = './' + p;
    if (!imports.has(p)) imports.set(p, []);
    imports.get(p).push(nm);
  }
  let lines = s.lines;
  // export declarations that are imported elsewhere
  const ex = incoming.get(s.name) || new Set();
  const exportLines = new Set();
  for (const [nm, node] of it.decls) if (ex.has(nm)) exportLines.add(node.loc.start.line); // line inside chunk
  if (exportLines.size) {
    const arr = lines.split('\n');
    for (const ln of exportLines) {
      const idx = ln - 1;
      if (/^\s*(const|let|var|function|async function|class)\b/.test(arr[idx])) arr[idx] = arr[idx].replace(/^(\s*)/, '$1export ');
      else console.warn('CANNOT EXPORT LINE', s.name, ln, arr[idx].slice(0, 80));
    }
    lines = arr.join('\n');
  }
  const header = ['// ' + s.desc, '// Extracted from the original single-file campus application.'];
  const impLines = [];
  if (imports.size) header.push('');
  for (const [from, names] of imports) impLines.push('import { ' + [...new Set(names)].sort().join(', ') + " } from '" + from + "';");
  // Insert imports after leading comment block? ES imports can be anywhere at top level, but keep first for clarity.
  const body = (impLines.length ? impLines.join('\n') + '\n\n' : '') + lines;
  fs.writeFileSync(it.file, header.join('\n') + '\n' + body + '\n');
}
console.log('\n=== MODULE GRAPH ===');
for (const [name, it] of Object.entries(info)) {
  const imps = new Map();
  for (const [nm, rec] of it.free) { const arr = imps.get(rec.target) || []; arr.push(nm); imps.set(rec.target, arr); }
  console.log(name, '->', [...imps].map(([k, v]) => k + '(' + v.sort().join(',') + ')').join(' | ') || '(none)');
}
