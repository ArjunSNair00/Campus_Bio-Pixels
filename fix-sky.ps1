# Run from the Campus_Bio-Pixels root:  powershell -ExecutionPolicy Bypass -File .\fix-sky.ps1
$ErrorActionPreference = 'Stop'
$files = @{}
$crlf = @{}
$new = 'src\engine\horizon.js'
if (-not (Test-Path 'src\engine\cloudDeck.js')) { throw 'Run from the project root, after fix-clouds.ps1.' }
if (Test-Path $new) { throw "$new already exists - script was probably run already." }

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

Edit-Src 'src\engine\renderer.js' @'
container.clientWidth / container.clientHeight, 0.2, 600);
'@ @'
container.clientWidth / container.clientHeight, 0.2, 4000);
'@

Edit-Src 'src\engine\cloudDeck.js' @'
coverage: 0.46, density: 0.22
'@ @'
coverage: 0.44, density: 0.42
'@

Edit-Src 'src\engine\cloudDeck.js' @'
uniform vec3 sunDir, sunColor, topColor, horizonColor;
'@ @'
uniform vec3 sunDir, sunColor, topColor, horizonColor;
  uniform vec3 uLit, uShade;
'@

Edit-Src 'src\engine\cloudDeck.js' @'
vec3 q = p + vec3(uTime * 1.4, 0.0, uTime * 0.45);
'@ @'
vec3 q = p + vec3(uTime * 7.0, 0.0, uTime * 2.4);
'@

Edit-Src 'src\engine\cloudDeck.js' @'
float detail = vnoise(q * 0.21) * 0.65 + vnoise(q * 0.53) * 0.35;
'@ @'
vec3 churn = vec3(0.0, uTime * 0.25, 0.0);
    float detail = vnoise(q * 0.21 - churn) * 0.65 + vnoise(q * 0.53 - churn * 2.0) * 0.35;
'@

Edit-Src 'src\engine\cloudDeck.js' @'
return clamp(d * 6.0, 0.0, 1.0) * edge;
'@ @'
return clamp(d * 9.0, 0.0, 1.0) * edge;
'@

Edit-Src 'src\engine\cloudDeck.js' @'
vec3 grey = vec3(dot(horizonColor, vec3(0.333)));
'@ @'
float lit = clamp(exp(-od * 0.3) * 0.75 + h * 0.55, 0.0, 1.0);
'@

Edit-Src 'src\engine\cloudDeck.js' @'
vec3 ambient = mix(horizonColor, grey, 0.5) * mix(0.78, 1.0, h);
'@ @'
vec3 body = mix(uShade, uLit, lit);
'@

Edit-Src 'src\engine\cloudDeck.js' @'
vec3 c = ambient + sun * (0.3 * exp(-od * 0.4) + 0.2 * forward);
'@ @'
vec3 c = body + sun * 0.16 * forward;
'@

Edit-Src 'src\engine\cloudDeck.js' @'
smoothstep(90.0, 260.0, tNear) * 0.5);
'@ @'
smoothstep(130.0, 300.0, tNear) * 0.25);
'@

Edit-Src 'src\engine\cloudDeck.js' @'
alpha *= mix(0.95, 0.55, smoothstep(uTop, uTop + 20.0, ro.y));
'@ @'
float overCampus = 0.0;
    if (rd.y < -0.02) overCampus = 1.0 - smoothstep(75.0, 125.0, length(ro.xz - rd.xz * ((ro.y - 6.0) / rd.y)));
    alpha *= 1.0 - 0.62 * overCampus * smoothstep(uBase + 6.0, uTop + 4.0, ro.y);
'@

Edit-Src 'src\engine\cloudDeck.js' @'
uNoise: { value: noiseTexture(THREE) }, uTime: { value: 0 }, uSteps: { value: 40 },
'@ @'
uNoise: { value: noiseTexture(THREE) }, uTime: { value: 0 }, uSteps: { value: 40 },
    uLit: { value: new THREE.Color(0xffffff) }, uShade: { value: new THREE.Color(0xaac4ea) },
'@

Edit-Src 'src\engine\weatherSky.js' @'
import { createCloudDeck } from './cloudDeck.js';
'@ @'
import { createCloudDeck } from './cloudDeck.js';
import { createHorizon } from './horizon.js';
'@

Edit-Src 'src\engine\weatherSky.js' @'
createCloudDeck(THREE, scene, skyUniforms, _perf);
'@ @'
const cloudDeck = createCloudDeck(THREE, scene, skyUniforms, _perf);
    createHorizon(THREE, scene, cloudDeck.material.uniforms);
'@

Edit-Src 'src\engine\weatherSky.js' @'
atmosphere.setHour = h => climate.setHour(h);
'@ @'
atmosphere.setHour = h => climate.setHour(h);
    climate.set?.({ speed: 26 }, { immediate: true }); // faster high clouds
    let lastSimTime, lastFrame = performance.now();
'@

Edit-Src 'src\engine\weatherSky.js' @'
skyRenderer.toneMappingExposure = .9;
'@ @'
skyRenderer.toneMappingExposure = 1.02;
'@

Edit-Src 'src\engine\weatherSky.js' @'
weatherSky.update(climate.state, _perf.scale < .9 ? 'low' : 'medium');
'@ @'
// Advance the weather only if nothing else did since the last frame.
      const now = performance.now();
      if (climate.state.time === lastSimTime) climate.update?.(Math.min(0.1, (now - lastFrame) / 1000));
      lastSimTime = climate.state.time; lastFrame = now;
      weatherSky.update(climate.state, _perf.scale < .9 ? 'low' : 'medium');
'@

Edit-Src 'src\engine\weapons.js' @'
top: 0x2a3d8f, horizon: 0xffb86e, fog: 0xe0a880,
'@ @'
top: 0x4a4a86, horizon: 0xffab33, fog: 0xf0a24a,
'@

Edit-Src 'src\engine\weapons.js' @'
sunCol: 0xffa452, sunInt: 2.25, sunPos: [62, 15, 28],
'@ @'
sunCol: 0xff9418, sunInt: 3.1, sunPos: [62, 14, 28],
'@

Edit-Src 'src\engine\weapons.js' @'
hemiSky: 0xffd9a8, hemiGnd: 0x4a3b22, hemiInt: 0.4,
'@ @'
hemiSky: 0xffbe55, hemiGnd: 0x6b4210, hemiInt: 0.55,
'@

Edit-Src 'src\engine\weapons.js' @'
lampInt: 0.9, exp: 0.97
'@ @'
lampInt: 0.9, exp: 1.02
'@

Edit-Src 'src\engine\weapons.js' @'
scene.fog = new THREE.FogExp2(p.fog, key === 'overcast' ? 0.0031 : 0.0019);
'@ @'
scene.fog = new THREE.FogExp2(p.fog, key === 'overcast' ? 0.0031 : (key === 'golden' ? 0.0026 : 0.0019));
'@

Edit-Src 'src\engine\weapons.js' @'
window.__allWeather?.setHour?.({ morning: 8.6, golden: 17.4, overcast: 11, night: 21 }[key] ?? 8.6);
'@ @'
window.__allWeather?.setHour?.({ morning: 8.6, golden: 17.75, overcast: 11, night: 21 }[key] ?? 8.6);
      window.__setMood?.(key);
'@

$code = @'
// Countryside, hills and horizon haze so the campus no longer floats in a void.
// Colour moods per light preset live here: tweak MOODS to taste.
const MOODS = {
  morning:  { lit: 0xffffff, shade: 0xaac4ea, rise: 0.14, glow: 0xffffff, amt: 0.0, filter: '' },
  golden:   { lit: 0xffd566, shade: 0xc96a38, rise: 0.5, glow: 0xffbc28, amt: 0.85,
              filter: 'sepia(.55) saturate(1.9) hue-rotate(-12deg) brightness(1.04)' },
  overcast: { lit: 0xeef2f7, shade: 0x93a2b5, rise: 0.22, glow: 0xffffff, amt: 0.0, filter: '' },
  night:    { lit: 0x3d4f76, shade: 0x111a30, rise: 0.12, glow: 0x39496b, amt: 0.3, filter: '' }
};

export function createHorizon(THREE, scene, clouds) {
  let seed = 1975;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const add = m => { m.userData.horizon = true; m.raycast = () => {}; scene.add(m); return m; };

  // Haze dome: blends ground into sky using the live fog colour.
  const u = { uColor: { value: new THREE.Color(0xb9d4e4) }, uGlow: { value: new THREE.Color() },
    uSun: clouds.sunDir, uRise: { value: 0.14 }, uAmt: { value: 0 } };
  const dome = add(new THREE.Mesh(new THREE.SphereGeometry(2500, 32, 24), new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vDir;
      void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uColor, uGlow, uSun; uniform float uRise, uAmt; varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float a = pow(1.0 - clamp(d.y / uRise, 0.0, 1.0), 2.2);
        if (a < 0.003) discard;
        float toSun = pow(max(dot(normalize(d.xz + 1e-5), normalize(uSun.xz)), 0.0), 3.0);
        float g = uAmt * smoothstep(0.0, 0.04, d.y) * (0.35 + 0.65 * toSun);
        gl_FragColor = vec4(mix(uColor, uGlow, g), a);
      }`
  })));
  dome.renderOrder = -1;
  dome.frustumCulled = false;

  // Tree clumps outside the campus wall (one draw call).
  const COUNT = 3200, dummy = new THREE.Object3D(), tint = new THREE.Color();
  const trees = add(new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial(), COUNT));
  let cx = 0, cz = 0;
  for (let i = 0; i < COUNT; i++) {
    if (i % 16 === 0) do {
      const a = rnd() * Math.PI * 2, r = 135 + rnd() * rnd() * 480;
      cx = Math.cos(a) * r; cz = Math.sin(a) * r;
    } while (Math.max(Math.abs(cx), Math.abs(cz)) < 135);
    const s = 2.2 + rnd() * 2.8;
    dummy.position.set(cx + (rnd() - 0.5) * 30, s * 0.8, cz + (rnd() - 0.5) * 30);
    dummy.scale.set(s, s * (0.8 + rnd() * 0.6), s);
    dummy.updateMatrix();
    trees.setMatrixAt(i, dummy.matrix);
    trees.setColorAt(i, tint.setHSL(0.27 + rnd() * 0.05, 0.55, 0.07 + rnd() * 0.07));
  }
  trees.frustumCulled = false;

  // Low distant hills.
  const SEG = 160, pts = [], idx = [];
  for (let i = 0; i <= SEG; i++) {
    const a = (i % SEG) / SEG * Math.PI * 2;
    const h = 24 + 34 * Math.max(0, 0.4 + 0.5 * Math.sin(a * 3 + 1) + 0.3 * Math.sin(a * 7)) + 6 * Math.sin(a * 19);
    for (const [r, y] of [[600, 0], [740, h], [900, 0]]) pts.push(Math.cos(a) * r, y, Math.sin(a) * r);
    if (i < SEG) for (const o of [i * 3, i * 3 + 1]) idx.push(o, o + 3, o + 1, o + 1, o + 3, o + 4);
  }
  const hillGeo = new THREE.BufferGeometry();
  hillGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  hillGeo.setIndex(idx);
  hillGeo.computeVertexNormals();
  const hills = add(new THREE.Mesh(hillGeo, new THREE.MeshLambertMaterial({ color: 0x16361c, side: THREE.DoubleSide })));

  // Ground skirt: continue the campus ground (same material) out to the horizon.
  const fallback = new THREE.MeshLambertMaterial({ color: 0x1f4a1c });
  let ground = null, skirt = null, tiles = false, wait = 0, tries = 0;
  const bounds = o => {
    o.updateWorldMatrix(true, false);
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    return new THREE.Box3().copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
  };
  const findGround = () => {
    let best = null, area = 150 * 150;
    const size = new THREE.Vector3();
    scene.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || o.userData.horizon || o.name === 'cloudDeck') return;
      if (!/Plane|Box/.test(o.geometry.type)) return;
      bounds(o).getSize(size);
      if (size.y < 3 && size.x * size.z > area) { best = o; area = size.x * size.z; }
    });
    return best;
  };
  const trace = (path, list) => { list.forEach(([x, y], i) => i ? path.lineTo(x, y) : path.moveTo(x, y)); return path; };
  const buildSkirt = () => {
    const { min, max } = ground ? bounds(ground) : { min: new THREE.Vector3(-90, -0.6, -90), max: new THREE.Vector3(90, -0.6, 90) };
    const R = 2200, e = 0.5;
    const shape = trace(new THREE.Shape(), [[-R, -R], [R, -R], [R, R], [-R, R]]);
    if (ground) shape.holes.push(trace(new THREE.Path(),
      [[min.x + e, -max.z + e], [min.x + e, -min.z - e], [max.x - e, -min.z - e], [max.x - e, -max.z + e]]));
    const geo = new THREE.ShapeGeometry(shape), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - min.x) / (max.x - min.x), (p.getY(i) + max.z) / (max.z - min.z));
    const m = ground && ground.material;
    tiles = !!m && !Array.isArray(m) && !m.vertexColors && (!m.map || m.map.wrapS === THREE.RepeatWrapping);
    if (skirt) { scene.remove(skirt); skirt.geometry.dispose(); }
    skirt = add(new THREE.Mesh(geo, tiles ? m : fallback));
    skirt.rotation.x = -Math.PI / 2;
    skirt.position.y = max.y - (ground ? 0.05 : 0);
    trees.position.y = max.y;
    hills.position.y = max.y - 0.5;
  };

  dome.onBeforeRender = (renderer, s, camera) => {
    camera.getWorldPosition(dome.position);
    dome.updateMatrixWorld();
    if (s.fog) u.uColor.value.copy(s.fog.color);
    if (ground && ground.parent) { if (tiles) skirt.material = ground.material; return; }
    if (wait-- > 0 || (!ground && tries > 10)) return;
    wait = 30; tries++;
    ground = findGround();
    if (ground || tries > 10) buildSkirt();
  };

  window.__setMood = key => {
    const m = MOODS[key] || MOODS.morning;
    clouds.uLit.value.setHex(m.lit);
    clouds.uShade.value.setHex(m.shade);
    u.uGlow.value.setHex(m.glow);
    u.uRise.value = m.rise;
    u.uAmt.value = m.amt;
    const sky = document.getElementById('aw-sky');
    if (sky) sky.style.filter = m.filter;
  };
  window.__setMood('morning');
}
'@
New-Item -ItemType Directory -Force -Path (Split-Path $new) | Out-Null
Set-Content -Path $new -Value $code -NoNewline -Encoding UTF8
foreach ($path in $files.Keys) {
  $out = $files[$path]
  if ($crlf[$path]) { $out = $out.Replace("`n", "`r`n") }
  Set-Content -Path $path -Value $out -NoNewline -Encoding UTF8
}
Write-Host 'Done: sky, horizon, clouds and golden hour updated.'
