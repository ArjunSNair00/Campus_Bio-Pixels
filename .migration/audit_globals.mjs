import fs from 'node:fs';
import path from 'node:path';
import * as acorn from 'acorn';
import * as eslintScope from 'eslint-scope';
import * as visKeys from 'eslint-visitor-keys';

const ENGINE = 'C:/Arjun/Campus_Bio-Pixels/src/engine';
const KNOWN_GLOBALS = new Set([
  'window','document','navigator','console','performance','requestAnimationFrame','cancelAnimationFrame',
  'setTimeout','clearTimeout','setInterval','clearInterval','AudioContext','webkitAudioContext',
  'Math','Number','String','Boolean','Object','Array','Map','Set','WeakMap','WeakSet','Date','RegExp','Error','TypeError','RangeError',
  'JSON','Promise','Symbol','Float32Array','Float64Array','Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','ArrayBuffer','DataView',
  'parseInt','parseFloat','isNaN','isFinite','encodeURIComponent','decodeURIComponent','atob','btoa',
  'URL','Blob','Image','Audio','HTMLElement','Node','Event','CustomEvent','KeyboardEvent','MouseEvent','WheelEvent',
  'localStorage','sessionStorage','fetch','AbortController','ResizeObserver','MutationObserver','IntersectionObserver',
  'globalThis','self','undefined','NaN','Infinity',
  'THREE','AWX','devicePixelRatio','innerWidth','innerHeight','location','history','screen','crypto','URLSearchParams'
]);

function walkFiles(dir) {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walkFiles(p));
    else if (e.name.endsWith('.js')) out.push(p);
  }
  return out;
}

for (const f of walkFiles(ENGINE)) {
  const src = fs.readFileSync(f, 'utf8');
  const ast = acorn.parse(src, { ecmaVersion: 2022, sourceType: 'module', locations: true });
  const sm = eslintScope.analyze(ast, {
    ecmaVersion: 2022,
    sourceType: 'module',
    childVisitorKeys: visKeys.KEYS,
    fallback: 'iteration',
    ignoreEval: true,
  });
  const missing = new Map();
  for (const ref of sm.globalScope.through) {
    const nm = ref.identifier.name;
    if (KNOWN_GLOBALS.has(nm)) continue;
    const ln = ref.identifier.loc ? ref.identifier.loc.start.line : '?';
    if (!missing.has(nm)) missing.set(nm, []);
    missing.get(nm).push(ln);
  }
  if (missing.size) {
    console.log(path.relative(ENGINE, f), '=>', [...missing].map(([k, lines]) => k + '@' + lines.slice(0,4).join(',')).join(' | '));
  }
}
