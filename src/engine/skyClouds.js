// One sky for everything (ported from cek_open-world.html):
// baked Rayleigh + Mie + ozone sky lookup table, sun / moon discs, stars and
// high ray-marched Perlin-Worley cumulus clouds. The cloud deck sits well
// above terrain and the orbit camera so clouds never intersect hills/buildings.
import { MOON_DIR } from './timeOfDay.js';
import { disposeObject3D } from './hmrState.js';

export const SKY = { base: 1450, top: 4300, resolution: 0.75 };

// Tileable 3D noise. R = Perlin-Worley (cloud body), G = Worley (cauliflower edges).
function makeNoise(THREE) {
  const N = 64, n = N * N * N;
  let seed = 2885;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const lattice = (f, k) => Float32Array.from({ length: f * f * f * k }, rnd);
  const grid = {};
  [4, 5, 7, 8, 16].forEach(f => { grid[f] = { p: lattice(f, 3), v: lattice(f, 1) }; });
  const at = (f, x, y, z) => (((z + f) % f) * f + ((y + f) % f)) * f + ((x + f) % f);
  const worley = (f, x, y, z) => {
    const px = x * f, py = y * f, pz = z * f, ix = px | 0, iy = py | 0, iz = pz | 0, p = grid[f].p;
    let m = 9;
    for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
      const i = at(f, ix + a, iy + b, iz + c) * 3;
      const dx = ix + a + p[i] - px, dy = iy + b + p[i + 1] - py, dz = iz + c + p[i + 2] - pz;
      const d = dx * dx + dy * dy + dz * dz;
      if (d < m) m = d;
    }
    return 1 - Math.min(1, Math.sqrt(m) * 0.92);
  };
  const value = (f, x, y, z) => {
    const px = x * f, py = y * f, pz = z * f, ix = px | 0, iy = py | 0, iz = pz | 0, v = grid[f].v;
    const s = t => t * t * (3 - 2 * t), L = (a, b, t) => a + (b - a) * t;
    const u = s(px - ix), w = s(py - iy), q = s(pz - iz), g = (a, b, c) => v[at(f, ix + a, iy + b, iz + c)];
    return L(L(L(g(0,0,0), g(1,0,0), u), L(g(0,1,0), g(1,1,0), u), w),
             L(L(g(0,0,1), g(1,0,1), u), L(g(0,1,1), g(1,1,1), u), w), q);
  };
  // One texture tile spans 4 cek noise units, so lattice frequencies 4/8/16
  // match cek's gradNoise3(p), p*2.07, p*4.13 and worley 5/7 match p*1.35 /
  // p*1.8. Channel R = cek perlinWorley3 shape, G = erosionFbm3 detail.
  const R = new Float32Array(n), G = new Float32Array(n);
  const clamp01 = v => v < 0 ? 0 : (v > 1 ? 1 : v);
  for (let i = 0, z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
    const a = x / N, b = y / N, c = z / N;
    const pf1 = value(4, a, b, c) * 0.58 + value(8, a, b, c) * 0.28 + value(16, a, b, c) * 0.14;
    const w1 = worley(5, a, b, c);
    R[i] = clamp01(pf1 * 0.56 + w1 * 0.44);
    const pf2 = value(4, a, b, c) * 0.55 + value(8, a, b, c) * 0.30 + value(16, a, b, c) * 0.15;
    const w2 = worley(7, a, b, c);
    G[i] = clamp01(pf2 * 0.55 + w2 * 0.45);
  }
  // Cek's gradient-noise FBM has more contrast than value noise: expand
  // around the mean so cloud bodies separate cleanly from clear blue sky.
  for (let i = 0; i < n; i++) {
    R[i] = clamp01((R[i] - 0.50) * 1.55 + 0.50);
    G[i] = clamp01((G[i] - 0.50) * 1.35 + 0.50);
  }
  const data = new Uint8Array(n * 4);
  [R, G].forEach((src, ch) => {
    for (let i = 0; i < n; i++) data[i * 4 + ch] = Math.round(255 * src[i]);
  });
  const t = new THREE.DataTexture3D(data, N, N, N);
  t.format = THREE.RGBAFormat;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

const VERT = `varying vec2 vNdc;
  void main() { vNdc = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const COMMON = `
  precision highp sampler3D;
  uniform sampler3D uNoise;
  uniform sampler2D uSky;
  uniform mat4 uInvProj, uCamWorld;
  uniform vec3 uCam, sunDir, uSunSky, uSkySunColor, uMoonDir;
  uniform float uTime, uGold, uNight, uOvercast, uBase, uTop, uSteps, uCloudCover, uCloudDensity, uWindSpeed;
  varying vec2 vNdc;
  vec3 ray() {
    vec4 v = uInvProj * vec4(vNdc, 1.0, 1.0);
    return normalize((uCamWorld * vec4(v.xyz / v.w, 0.0)).xyz);
  }
  // Cek sky-view LUT (Rayleigh + Mie + ozone) mixed to grey in overcast.
  vec3 skyAt(vec3 d) {
    vec2 uv = vec2(atan(d.z, d.x) / 6.2832 + 0.5, 0.5 + 0.5 * sign(d.y) * sqrt(abs(d.y)));
    vec3 c = texture2D(uSky, uv).rgb;
    vec3 g = vec3(0.30, 0.33, 0.38) * (0.35 + 0.85 * max(d.y, 0.0)) * 1.5;
    return mix(c, g, clamp(uOvercast, 0.0, 1.0));
  }
  float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  // Cek filmic finish: ACES-like curve, 1.26 saturation, gamma.
  vec3 finish(vec3 c) {
    c *= 0.92;
    c = clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0);
    c = pow(max(c, 0.0), vec3(1.14));
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = clamp(mix(vec3(luma), c, 1.26), 0.0, 1.0);
    return pow(max(c, 0.0), vec3(0.4545));
  }`;

// Sky-view LUT bake: Rayleigh + Mie + ozone, after Hillaire (cek skyMat).
const BAKE_VERT = `varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const BAKE_FRAG = `
  uniform vec3 sunDir;
  varying vec2 vUv;
  const vec3 bR = vec3(5.8e-3, 13.6e-3, 33.1e-3), bO = vec3(0.65e-3, 1.88e-3, 0.085e-3);
  vec3 dens(float h) { return vec3(exp(-h / 8.0), exp(-h / 1.2), max(0.0, 1.0 - abs(h - 25.0) / 15.0)); }
  float top(vec3 o, vec3 d) { float b = dot(o, d); return -b + sqrt(b * b - dot(o, o) + 6420.0 * 6420.0); }
  void main() {
    float y = vUv.y * 2.0 - 1.0; y = sign(y) * y * y;
    float a = (vUv.x - 0.5) * 6.2832, c = sqrt(1.0 - y * y);
    vec3 d = vec3(cos(a) * c, max(y, 0.004), sin(a) * c), o = vec3(0.0, 6360.3, 0.0), od = vec3(0.0), L = vec3(0.0);
    float ds = top(o, d) / 32.0, mu = dot(d, sunDir), g = 0.76;
    float pr = 0.0597 * (1.0 + mu * mu), pm = 0.0796 * (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * mu, 1.5);
    for (int i = 0; i < 32; i++) {
      vec3 p = o + d * ds * (float(i) + 0.5), q = dens(length(p) - 6360.0) * ds; od += q;
      float ls = top(p, sunDir) / 8.0; vec3 ol = vec3(0.0);
      for (int j = 0; j < 8; j++) ol += dens(length(p + sunDir * ls * (float(j) + 0.5)) - 6360.0) * ls;
      vec3 tr = exp(-(bR * (od.x + ol.x) + 0.0044 * (od.y + ol.y) + bO * (od.z + ol.z)));
      L += tr * (bR * q.x * (pr + 0.03) + 0.004 * q.y * (pm + 0.03));
    }
    gl_FragColor = vec4(L * 18.0, 1.0);
  }`;

const SKY_FRAG = COMMON + `
  void main() {
    vec3 d = ray();
    vec3 c = skyAt(d);
    vec3 sd = normalize(sunDir);
    float mu = dot(d, sd);
    // Sun disc, moon disc and stars (cek dome).
    c += uSkySunColor * smoothstep(0.99985, 0.99993, mu) * 12.0 * (1.0 - uOvercast);
    c += vec3(0.88, 0.94, 1.0) * smoothstep(0.9994, 0.9997, dot(d, uMoonDir)) * 3.4 * uNight;
    if (uNight > 0.01 && d.y > 0.0) {
      vec3 cell = floor(d * 240.0);
      float st = smoothstep(0.9972, 1.0, hash21(cell.xz + cell.y * 31.0));
      c += vec3(0.82, 0.88, 1.0) * st * uNight * smoothstep(0.0, 0.15, d.y) * (0.65 + 0.35 * sin(uTime * 3.0 + st * 77.0));
    }
    gl_FragDepth = 0.999999;
    gl_FragColor = vec4(finish(c), 1.0);
  }`;

const MARCH_FRAG = COMMON + `
  float remap(float v, float lo, float hi, float nLo, float nHi) {
    return clamp(nLo + (v - lo) * (nHi - nLo) / max(0.0001, hi - lo), nLo, nHi);
  }
  float hgPhase(float mu, float g) {
    float g2 = g * g;
    return (1.0 - g2) / (4.0 * 3.14159265 * pow(max(1.0 + g2 - 2.0 * g * mu, 0.001), 1.5));
  }
  float dualHG(float mu) { return mix(hgPhase(mu, -0.25), hgPhase(mu, 0.72), 0.70); }
  // Cek cumulus density profile: flat base, billowy top, wind scroll, edge erosion.
  // Cloud slab & noise scale match cek_open-world.html in real metres (one
  // 64^3 noise tile = 4 cek noise units = ~9.5 km).
  float cloudDensity(vec3 p, float hF) {
    if (hF <= 0.0 || hF >= 1.0) return 0.0;
    float windT = uTime * uWindSpeed;
    vec3 wind = vec3(windT * 26.0, windT * 2.5, windT * 11.0);
    vec3 sp = (p + wind) * 0.000105;
    float baseGrad = smoothstep(0.0, 0.16, hF);
    float topGrad = 1.0 - smoothstep(0.45, 0.98, hF);
    float heightGrad = baseGrad * topGrad;
    if (heightGrad <= 0.001) return 0.0;
    float shapeTex = texture(uNoise, sp * vec3(1.0, 1.35, 1.0)).r;
    float cov = clamp(uCloudCover + uOvercast * 0.26, 0.15, 0.92);
    float shape = remap(shapeTex * heightGrad, 1.0 - cov, 1.0, 0.0, 1.0);
    if (shape <= 0.001) return 0.0;
    float detail = texture(uNoise, sp * 3.6 - vec3(windT * 0.005, 0.0, windT * 0.00375)).g;
    float erode = mix(detail, 1.0 - detail, clamp(hF * 3.0, 0.0, 1.0));
    float d = remap(shape, erode * 0.26, 1.0, 0.0, 1.0);
    return clamp(d * uCloudDensity * (1.0 + uOvercast * 0.55), 0.0, 1.0);
  }
  void main() {
    vec3 ro = uCam, rd = ray();
    float ry = abs(rd.y) < 0.0005 ? (rd.y < 0.0 ? -0.0005 : 0.0005) : rd.y;
    float ta = (uBase - ro.y) / ry;
    float tb = (uTop - ro.y) / ry;
    float tNear = max(min(ta, tb), 0.0);
    float tFar = max(ta, tb);
    gl_FragColor = vec4(0.0);
    if (tFar <= tNear + 1.0) return;
    // Cek clamps the march to 17 km in cloud-space.
    tFar = min(tFar, tNear + 17000.0);
    float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + fract(uTime * 0.6180339));
    vec3 sDir = normalize(sunDir);
    float mu = dot(rd, sDir);
    float phase = dualHG(mu);
    vec3 sunL = uSkySunColor * (1.0 - uOvercast * 0.68) * 2.75 * (1.0 - uNight * 0.86);
    vec3 zenithTint = mix(skyAt(vec3(0.0, 1.0, 0.0)), vec3(0.24, 0.28, 0.34), uOvercast);
    vec3 baseTint = mix(vec3(0.46, 0.54, 0.66), vec3(0.07, 0.09, 0.15), uNight) * (1.0 - uOvercast * 0.30);
    const int MAX_STEPS = 40;
    float baseStep = (tFar - tNear) / float(MAX_STEPS);
    float t = tNear + baseStep * jitter;
    float trans = 1.0, dist = 0.0, weight = 0.0;
    vec3 L = vec3(0.0);
    for (int i = 0; i < MAX_STEPS; i++) {
      if (t >= tFar || trans < 0.025) break;
      vec3 p = ro + rd * t;
      float hF = clamp((p.y - uBase) / (uTop - uBase), 0.0, 1.0);
      float dens = cloudDensity(p, hF);
      float curStep = dens > 0.006 ? baseStep * 0.95 : baseStep * 2.25;
      if (dens > 0.006) {
        float sunOD = 0.0;
        for (int j = 1; j <= 4; j++) {
          vec3 lp = p + sDir * (float(j) * 420.0);
          float lhF = clamp((lp.y - uBase) / (uTop - uBase), 0.0, 1.0);
          if (lhF > 0.0 && lhF < 1.0) sunOD += cloudDensity(lp, lhF) * 420.0;
        }
        float beer = exp(-sunOD * 0.00145);
        float powder = 1.0 - exp(-dens * 2.6);
        float litSun = beer * powder * (0.42 + 2.35 * phase);
        vec3 amb = mix(baseTint, zenithTint * 0.92, smoothstep(0.0, 0.85, hF));
        // Soft forward-scatter wrap + sky ambient keeps clouds bright white
        // against the blue sky with blue-grey shaded bases.
        vec3 scat = sunL * litSun + amb * (0.64 + 0.46 * hF);
        float sigmaE = dens * 0.00165;
        float stepTrans = exp(-sigmaE * curStep);
        float op = 1.0 - stepTrans;
        L += trans * op * scat;
        dist += trans * op * t;
        weight += trans * op;
        trans *= stepTrans;
      }
      t += curStep;
    }
    float alpha = 1.0 - trans;
    if (alpha <= 0.001 || weight <= 0.0001) return;
    vec3 cloudCol = L / max(alpha, 0.0001);
    dist /= weight;
    // Atmospheric distance + horizon fade (cek blend into horizon haze).
    float distFog = exp(-tNear * 0.000052);
    float horizFade = smoothstep(0.012, 0.22, rd.y) * distFog;
    float outA = alpha * horizFade;
    if (outA <= 0.001) return;
    gl_FragColor = vec4(finish(cloudCol * 1.25) * outA, outA);
  }`;

const COMPOSITE_FRAG = `
  uniform sampler2D uMap;
  varying vec2 vNdc;
  void main() {
    // Fixed far depth: the deck is above all geometry, so opaque depth (always
    // < 0.999999) covers it cleanly from any camera position.
    gl_FragDepth = 0.999999;
    gl_FragColor = texture2D(uMap, vNdc * 0.5 + 0.5);
  }`;

export function createSkyClouds(THREE, scene, sky, perf) {
  // Sky-view LUT (256x128 RGBA16F) baked whenever the geometric sun moves.
  const skyRT = new THREE.WebGLRenderTarget(256, 128, {
    type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat, depthBuffer: false, stencilBuffer: false,
  });
  skyRT.texture.wrapS = THREE.RepeatWrapping;

  const uniforms = {
    uNoise: { value: makeNoise(THREE) },
    uSky: { value: skyRT.texture },
    uInvProj: { value: new THREE.Matrix4() },
    uCamWorld: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() },
    sunDir: { value: new THREE.Vector3(0.4, 0.75, 0.3).normalize() },
    uSunSky: { value: new THREE.Vector3(0.4, 0.75, 0.3).normalize() },
    uSkySunColor: { value: new THREE.Vector3(1.0, 0.95, 0.86) },
    uMoonDir: { value: MOON_DIR.clone() },
    uTime: { value: 0 }, uGold: { value: 0 }, uNight: { value: 0 }, uOvercast: { value: 0 },
    uBase: { value: SKY.base }, uTop: { value: SKY.top }, uSteps: { value: 40 },
    uCloudCover: { value: 0.48 }, uCloudDensity: { value: 0.82 }, uWindSpeed: { value: 1 },
    uResolution: { value: SKY.resolution },
  };

  // Bake pass scene.
  const bakeUniforms = { sunDir: { value: uniforms.uSunSky.value } };
  const bakeMat = new THREE.ShaderMaterial({ uniforms: bakeUniforms, vertexShader: BAKE_VERT, fragmentShader: BAKE_FRAG, depthTest: false, depthWrite: false });
  const bakeScene = new THREE.Scene();
  bakeScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bakeMat));
  const bakeCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const bakedSun = new THREE.Vector3(1e9, 0, 0);
  let lastBake = -1e9;

  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const fullscreen = (fragmentShader, u, extra) => {
    const m = new THREE.Mesh(tri, new THREE.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: VERT, fragmentShader, depthWrite: false }, extra)));
    m.frustumCulled = false;
    m.raycast = () => {};
    m.userData.horizon = true;
    return m;
  };

  const target = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false });
  target.texture.minFilter = THREE.LinearFilter;
  target.texture.magFilter = THREE.LinearFilter;
  target.texture.generateMipmaps = false;
  const offScene = new THREE.Scene(), offCamera = new THREE.Camera();
  offScene.add(fullscreen(MARCH_FRAG, uniforms, { blending: THREE.NoBlending, depthTest: false }));

  const background = fullscreen(SKY_FRAG, uniforms, { transparent: true });
  background.renderOrder = -0.5;
  const composite = fullscreen(COMPOSITE_FRAG, { uMap: { value: target.texture } },
    { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  composite.renderOrder = 10;
  scene.add(background, composite);

  const size = new THREE.Vector2(), clear = new THREE.Color();
  // Pre-render step: runs once per frame BEFORE the main scene pass (called
  // from the animation loop) instead of nested inside onBeforeRender mid-pass.
  // Same output — the composite mesh just samples the RT in the main pass.
  uniforms.preRenderSky = function preRenderSky(renderer, camera) {
    // Keep this frame's camera matrices fresh — this runs before renderer.render,
    // which is normally what updates them.
    camera.updateMatrixWorld();
    uniforms.uInvProj.value.copy(camera.projectionMatrixInverse);
    uniforms.uCamWorld.value.copy(camera.matrixWorld);
    camera.getWorldPosition(uniforms.uCam.value);
    uniforms.uTime.value = performance.now() * 0.001;

    const previous = renderer.getRenderTarget(), alpha = renderer.getClearAlpha();
    renderer.getClearColor(clear);
    // Re-bake the sky LUT only when the sun moved a visible amount (hysteresis:
    // ~0.26 deg of arc, sub-texel for a 256x128 LUT) with a 250 ms floor,
    // instead of "any sun motion at up to 12.5 Hz".
    const sun = uniforms.uSunSky.value;
    const nowMs = performance.now();
    if (nowMs - lastBake > 250 && sun.distanceToSquared(bakedSun) > 2e-5) {
      bakedSun.copy(sun);
      lastBake = nowMs;
      renderer.setRenderTarget(skyRT);
      renderer.render(bakeScene, bakeCam);
    }

    const slow = perf && perf.scale < 0.9;
    renderer.getDrawingBufferSize(size).multiplyScalar(slow ? SKY.resolution * 0.85 : SKY.resolution).floor();
    if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(target);
    renderer.render(offScene, offCamera);
    renderer.setRenderTarget(previous);
    renderer.setClearColor(clear, alpha);
  };

  uniforms.dispose = function dispose() {
    try { scene.remove(background); } catch (err) {}
    try { scene.remove(composite); } catch (err) {}
    try { disposeObject3D(background); } catch (err) {}
    try { disposeObject3D(composite); } catch (err) {}
    try { disposeObject3D(offScene); } catch (err) {}
    try { tri.dispose(); } catch (err) {}
    try { if (uniforms.preRenderSky) delete uniforms.preRenderSky; } catch (err) {}
    try { skyRT.dispose(); } catch (err) {}
    try { target.dispose(); } catch (err) {}
    try { if (bakeMat) bakeMat.dispose(); } catch (err) {}
    try { if (bakeScene) disposeObject3D(bakeScene); } catch (err) {}
    try { if (uniforms.uNoise && uniforms.uNoise.value && uniforms.uNoise.value.dispose) uniforms.uNoise.value.dispose(); } catch (err) {}
  };

  // Kept for console/dev compatibility: vivarium drives the real sky state.
  window.__skyMood = () => {};
  window.__sky = uniforms;
  window.__skyRT = skyRT;
  return uniforms;
}
