
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import * as acorn from 'acorn';
import { analyze } from 'eslint-scope';


const files = execSync('git ls-files "src/**/*.js"', { encoding: 'utf8' }).trim().split(/\r?\n/).filter(f => { try { readFileSync(f); return true; } catch { return false; } });

// Browser/GAME globals the app relies on (vendored three.js exposes THREE).
const allow = new Set([
  'THREE','document','window','navigator','performance','console','localStorage','sessionStorage',
  'requestAnimationFrame','cancelAnimationFrame','setTimeout','clearTimeout','setInterval','clearInterval',
  'fetch','AudioContext','webkitAudioContext','XMLHttpRequest','WebSocket','Image','Blob','FileReader',
  'URL','URLSearchParams','FormData','Headers','Request','Response','MutationObserver','ResizeObserver',
  'IntersectionObserver','customElements','location','history','screen','alert','confirm','prompt',
  'getComputedStyle','matchMedia','crypto','indexedDB','caches','self','globalThis','queueMicrotask',
  'structuredClone','atob','btoa','escape','unescape','event','OffscreenCanvas','Worker','Audio','Option',
  'HTMLElement','Node','DOMParser','File','FileList','DataTransfer','ClipboardEvent','KeyboardEvent','MouseEvent',
  'PointerEvent','TouchEvent','WheelEvent','FocusEvent','InputEvent','CustomEvent','Event',
  'Path2D','AWX','speechSynthesis','SpeechSynthesisUtterance','webkitSpeechRecognition','SpeechRecognition',
  'AllWeather','DRACOLoader','GLTFLoader','OrbitControls','THREE_DEVTOOLS','requestIdleCallback','cancelIdleCallback',
  'process','module','require','__dirname','__filename','Buffer','queueMicrotask','close','open','print','focus','blur','scrollTo',
  // JS builtins
  'Number','Math','Object','Array','String','Boolean','Symbol','BigInt','Map','Set','WeakMap','WeakSet','Promise','Date','RegExp','Error','TypeError','RangeError','SyntaxError','ReferenceError','EvalError','URIError','AggregateError','Infinity','NaN','undefined','isFinite','isNaN','parseInt','parseFloat','ArrayBuffer','Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float16Array','Float32Array','Float64Array','DataView','Intl','JSON','Reflect','Proxy','WeakRef','FinalizationRegistry','AudioParam','AudioBuffer','AudioBufferSourceNode','GainNode','BiquadFilterNode','ConvolverNode','DynamicsCompressorNode','OscillatorNode','AnalyserNode','StereoPannerNode','MediaStream','AudioWorkletNode','ConstantSourceNode','DelayNode','WaveShaperNode','IIRFilterNode','ChannelSplitterNode','ChannelMergerNode','PannerNode','MediaElementAudioSourceNode','IIFE','globalThis','queueMicrotask','AbortController','AbortSignal','TextEncoder','TextDecoder','EventTarget','MessageChannel','BroadcastChannel','CustomEvent','visualViewport','puppyLabIsOpen',
]);

let problems = 0;
for (const file of files) {
  const src = readFileSync(file, 'utf8');
  let ast;
  try {
    ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true, ranges: true, locations: true });
  } catch (e) {
    console.log('PARSE FAIL', file, e.message);
    continue;
  }
  const scopeManager = analyze(ast, { ecmaVersion: 2022, sourceType: 'module', optimistic: false, ignoreEval: true });
  const reported = new Set();
  for (const ref of scopeManager.globalScope.through) {
    const name = ref.identifier.name;
    if (allow.has(name)) continue;
    if (reported.has(name)) continue;
    reported.add(name);
    problems++;
    console.log(file + ':' + ref.identifier.loc.start.line + '  undefined -> ' + name);
  }
}
console.log('---');
console.log('potential undefined globals:', problems);



