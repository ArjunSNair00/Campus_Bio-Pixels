# Run from the Campus_Bio-Pixels root:  powershell -ExecutionPolicy Bypass -File .\fix-clouds.ps1
$ErrorActionPreference = 'Stop'
$files = @{}
$crlf = @{}
$deck = 'src\engine\cloudDeck.js'
if (-not (Test-Path 'src\engine\weatherSky.js')) { throw 'Run this from the project root.' }
if (Test-Path $deck) { throw "$deck already exists - script was probably run already." }

# Edits are staged in memory and written only if every anchor matches.
function Edit-Src($path, $old, $new) {
  if (-not $files.ContainsKey($path)) {
    $raw = Get-Content -Path $path -Raw -Encoding UTF8
    $crlf[$path] = $raw.Contains("`r`n")
    $files[$path] = $raw.Replace("`r`n", "`n")
  }
  $old = $old.Replace("`r`n", "`n"); $new = $new.Replace("`r`n", "`n")
  if (-not $files[$path].Contains($old)) { throw "Anchor not found in $path : $old" }
  $files[$path] = $files[$path].Replace($old, $new)
}

Edit-Src 'src\engine\weatherSky.js' @'
import { _perf } from './state.js';
'@ @'
import { _perf } from './state.js';
import { createCloudDeck } from './cloudDeck.js';
'@

Edit-Src 'src\engine\weatherSky.js' @'
    const atmosphere = window.__allWeather = { ready:false, frames:0, state:climate.state };
'@ @'
    const atmosphere = window.__allWeather = { ready:false, frames:0, state:climate.state };
    atmosphere.setHour = h => climate.setHour(h);
'@

Edit-Src 'src\engine\weatherSky.js' @'
development:.34, streets:.62, shelf:.42, cirrus:.26, ripples:.36, stratus:.16
'@ @'
development:.2, streets:.62, shelf:.04, cirrus:.26, ripples:.36, stratus:.08
'@

Edit-Src 'src\engine\weatherSky.js' @'
skyRenderer.toneMappingExposure = .846;
'@ @'
skyRenderer.toneMappingExposure = .9;
'@

Edit-Src 'src\engine\weatherSky.js' @'
    requestAnimationFrame(initWeatherSky);
'@ @'
    requestAnimationFrame(initWeatherSky);
    createCloudDeck(THREE, scene, skyUniforms, _perf);
'@

Edit-Src 'src\engine\weapons.js' @'
      renderer.toneMappingExposure = p.exp;
'@ @'
      renderer.toneMappingExposure = p.exp;
      // Keep the background sky's sun in step with the chosen light preset.
      window.__allWeather?.setHour?.({ morning: 8.6, golden: 17.4, overcast: 11, night: 21 }[key] ?? 8.6);
'@

$code = @'
// Low, fly-through cumulus layer, drawn INSIDE the campus scene so buildings
// and clouds depth-test correctly (the AllWeather canvas sits behind everything).
// Rule: `base` must stay above the tallest campus object.
export const CLOUD_DECK = { base: 30, thickness: 18, half: 150, coverage: 0.46, density: 0.22 };

function noiseTexture(THREE) {
  const N = 256, r = new Uint8Array(N * N), data = new Uint8Array(N * N * 4);
  let s = 2885;
  for (let i = 0; i < r.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; r[i] = s >>> 24; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x;
    data[i * 4] = r[i];
    data[i * 4 + 1] = r[((y - 17 + N) % N) * N + ((x - 37 + N) % N)];
    data[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

const vertexShader = `
  varying vec3 vWorld;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;

const fragmentShader = `
  uniform sampler2D uNoise;
  uniform float uTime, uBase, uTop, uHalf, uCover, uDensity, uSteps, sunIntensity;
  uniform vec3 sunDir, sunColor, topColor, horizonColor;
  varying vec3 vWorld;

  float vnoise(vec3 x) {
    vec3 p = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    vec2 uv = p.xy + vec2(37.0, 17.0) * p.z + f.xy;
    vec2 gr = texture2D(uNoise, (uv + 0.5) / 256.0).gr;
    return mix(gr.x, gr.y, f.z);
  }
  float density(vec3 p) {
    float h = (p.y - uBase) / (uTop - uBase);
    if (h <= 0.0 || h >= 1.0) return 0.0;
    float edge = 1.0 - smoothstep(0.7, 1.0, length(p.xz) / uHalf);
    if (edge <= 0.0) return 0.0;
    vec3 q = p + vec3(uTime * 1.4, 0.0, uTime * 0.45);
    float shape = vnoise(q * 0.035) * 0.68 + vnoise(q * 0.083) * 0.32;
    float profile = smoothstep(0.0, 0.22, h) * (1.0 - smoothstep(0.4, 1.0, h));
    float d = shape - (1.0 - uCover) - (1.0 - profile) * 0.3;
    if (d <= -0.05) return 0.0;
    float detail = vnoise(q * 0.21) * 0.65 + vnoise(q * 0.53) * 0.35;
    d -= (1.0 - detail) * 0.14 - 0.06;
    return clamp(d * 6.0, 0.0, 1.0) * edge;
  }
  void main() {
    vec3 ro = cameraPosition;
    vec3 rd = vWorld - ro;
    float tFar = length(rd);
    rd /= tFar;
    vec3 inv = 1.0 / (rd + vec3(1e-5));
    vec3 mn = min((vec3(-uHalf, uBase, -uHalf) - ro) * inv, (vec3(uHalf, uTop, uHalf) - ro) * inv);
    float tNear = max(max(max(mn.x, mn.y), mn.z), 0.0);
    if (tFar <= tNear) discard;
    float stepLen = max(min(tFar - tNear, 200.0) / uSteps, 0.7);
    float t = tNear + stepLen * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    vec3 sun = sunColor * sunIntensity;
    float forward = pow(max(dot(rd, sunDir), 0.0), 8.0);
    vec3 col = vec3(0.0);
    float trans = 1.0;
    for (int i = 0; i < 48; i++) {
      if (float(i) >= uSteps || t > tFar || trans < 0.03) break;
      vec3 p = ro + rd * t;
      float d = density(p);
      if (d > 0.001) {
        float od = density(p + sunDir * 2.5) * 2.5 + density(p + sunDir * 7.0) * 4.5;
        float h = clamp((p.y - uBase) / (uTop - uBase), 0.0, 1.0);
        vec3 grey = vec3(dot(horizonColor, vec3(0.333)));
        vec3 ambient = mix(horizonColor, grey, 0.5) * mix(0.78, 1.0, h);
        vec3 c = ambient + sun * (0.3 * exp(-od * 0.4) + 0.2 * forward);
        float a = 1.0 - exp(-d * uDensity * stepLen);
        col += trans * a * c;
        trans *= 1.0 - a;
      }
      t += stepLen;
    }
    float alpha = 1.0 - trans;
    if (alpha < 0.005) discard;
    col /= alpha;
    col = mix(col, horizonColor, smoothstep(90.0, 260.0, tNear) * 0.5);
    // Looking down from above the layer: stay see-through so the college reads.
    alpha *= mix(0.95, 0.55, smoothstep(uTop, uTop + 20.0, ro.y));
    gl_FragColor = vec4(min(col, vec3(1.0)), alpha);
  }`;

export function createCloudDeck(THREE, scene, sky, perf) {
  const cfg = CLOUD_DECK;
  const uniforms = {
    uNoise: { value: noiseTexture(THREE) }, uTime: { value: 0 }, uSteps: { value: 40 },
    uBase: { value: cfg.base }, uTop: { value: cfg.base + cfg.thickness },
    uHalf: { value: cfg.half }, uCover: { value: cfg.coverage }, uDensity: { value: cfg.density },
    // Shared objects: applyLighting() updates these, so the clouds follow each preset.
    sunDir: sky.sunDir, sunColor: sky.sunColor, sunIntensity: sky.sunIntensity,
    topColor: sky.topColor, horizonColor: sky.horizonColor
  };
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(cfg.half * 2, 1, cfg.half * 2),
    new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader,
      side: THREE.BackSide, transparent: true, depthTest: true, depthWrite: false })
  );
  const setHeight = (base, thickness = cfg.thickness) => {
    uniforms.uBase.value = base;
    uniforms.uTop.value = base + thickness;
    mesh.scale.y = thickness;
    mesh.position.y = base + thickness / 2;
  };
  setHeight(cfg.base);
  mesh.name = 'cloudDeck';
  mesh.renderOrder = 10;
  mesh.raycast = () => {};           // scanner and weapons must pass through
  mesh.onBeforeRender = () => {
    uniforms.uTime.value = performance.now() * 0.001;
    uniforms.uSteps.value = perf && perf.scale < 0.9 ? 24 : 40;
  };
  scene.add(mesh);
  // Live tuning from the browser console, e.g. __clouds.setHeight(38)
  window.__clouds = { mesh, uniforms, setHeight };
  return mesh;
}
'@
New-Item -ItemType Directory -Force -Path (Split-Path $deck) | Out-Null
Set-Content -Path $deck -Value $code -NoNewline -Encoding UTF8
foreach ($path in $files.Keys) {
  $out = $files[$path]
  if ($crlf[$path]) { $out = $out.Replace("`n", "`r`n") }
  Set-Content -Path $path -Value $out -NoNewline -Encoding UTF8
}
Write-Host 'Done: low cloud deck added, sky and lighting tuned.'
