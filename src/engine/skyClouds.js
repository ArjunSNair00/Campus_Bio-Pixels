// One sky for everything: gradient, sun, high wisps and ray-marched cumulus from
// fly-through height to the horizon. All campus objects must stay below BASE.
export const SKY = { base: 36, top: 150, density: 0.3, windX: 7.0, windZ: 2.5, resolution: 0.5 };
const MOODS = {
  morning:  { zenith: 0x2c69bd, lit: 0xfff6e9, shade: 0x7f93b8, cover: 0.46, glow: 0.05, stars: 0 },
  golden:   { zenith: 0x55548c, lit: 0xffbe5c, shade: 0x8f5357, cover: 0.45, glow: 0.5,  stars: 0 },
  overcast: { zenith: 0x7f8ea3, lit: 0xdbe2ea, shade: 0x68768a, cover: 0.66, glow: 0.0,  stars: 0 },
  night:    { zenith: 0x040a1c, lit: 0x3f5076, shade: 0x0c1324, cover: 0.42, glow: 0.03, stars: 1 }
};

// Tileable 3D noise. R = Perlin-Worley (cloud body), G = Worley (cauliflower edges).
function makeNoise(THREE) {
  const N = 64, n = N * N * N;
  let seed = 2885;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const lattice = (f, k) => Float32Array.from({ length: f * f * f * k }, rnd);
  const grid = {};
  [4, 8, 16, 32].forEach(f => { grid[f] = { p: lattice(f, 3), v: lattice(f, 1) }; });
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
    return 1 - Math.min(1, Math.sqrt(m));
  };
  const value = (f, x, y, z) => {
    const px = x * f, py = y * f, pz = z * f, ix = px | 0, iy = py | 0, iz = pz | 0, v = grid[f].v;
    const s = t => t * t * (3 - 2 * t), L = (a, b, t) => a + (b - a) * t;
    const u = s(px - ix), w = s(py - iy), q = s(pz - iz), g = (a, b, c) => v[at(f, ix + a, iy + b, iz + c)];
    return L(L(L(g(0,0,0), g(1,0,0), u), L(g(0,1,0), g(1,1,0), u), w),
             L(L(g(0,0,1), g(1,0,1), u), L(g(0,1,1), g(1,1,1), u), w), q);
  };
  const R = new Float32Array(n), G = new Float32Array(n);
  for (let i = 0, z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
    const a = x / N, b = y / N, c = z / N, w8 = worley(8, a, b, c), w16 = worley(16, a, b, c);
    const wf = worley(4, a, b, c) * 0.625 + w8 * 0.25 + w16 * 0.125;
    const pf = value(4, a, b, c) * 0.57 + value(8, a, b, c) * 0.29 + value(16, a, b, c) * 0.14;
    R[i] = wf + pf * (1 - wf);
    G[i] = w8 * 0.625 + w16 * 0.25 + worley(32, a, b, c) * 0.125;
  }
  const data = new Uint8Array(n * 4);
  [R, G].forEach((src, ch) => {
    let lo = 1e9, hi = -1e9;
    for (const v of src) { if (v < lo) lo = v; if (v > hi) hi = v; }
    for (let i = 0; i < n; i++) data[i * 4 + ch] = 255 * (src[i] - lo) / (hi - lo);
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
  uniform mat4 uInvProj, uCamWorld;
  uniform vec3 uCam, sunDir, uLit, uShade, uHorizon, uZenith;
  uniform float uTime, uCover, uDensity, uBase, uTop, uSteps, uGlow, uStars;
  uniform vec2 uWind;
  varying vec2 vNdc;
  vec3 ray() {
    vec4 v = uInvProj * vec4(vNdc, 1.0, 1.0);
    return normalize((uCamWorld * vec4(v.xyz / v.w, 0.0)).xyz);
  }`;

const SKY_FRAG = COMMON + `
  void main() {
    vec3 d = ray();
    float y = max(d.y, 0.0), s = max(dot(d, sunDir), 0.0);
    vec3 col = mix(uHorizon, uZenith, pow(min(y * 1.6, 1.0), 0.6));
    col += uLit * (pow(s, 1500.0) * 1.5 + pow(s, 40.0) * 0.18) + uLit * pow(s, 3.0) * uGlow * (1.0 - y);
    if (d.y > 0.02) {
      vec2 p = (uCam.xz + d.xz * (600.0 / (d.y + 0.08)) + uWind * uTime * 3.0) * 0.0011;
      float patchy = smoothstep(0.45, 0.8, texture(uNoise, vec3(p * 0.23, 0.31)).r);
      float puff = texture(uNoise, vec3(p, 0.71)).r * 0.65 + texture(uNoise, vec3(p * 3.1, 0.13)).g * 0.35;
      float wisp = smoothstep(0.4, 0.8, puff) * patchy * smoothstep(0.02, 0.25, d.y);
      col = mix(col, mix(uShade, uLit, 0.8), wisp * 0.7);
      vec3 cell = floor(d * 260.0);
      col += uStars * (1.0 - wisp) * step(0.9975, fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453)) * 0.8;
    }
    gl_FragColor = vec4(col, 1.0);
  }`;

const MARCH_FRAG = COMMON + `
  float remap(float v, float lo) { return clamp((v - lo) / max(1.0 - lo, 0.001), 0.0, 1.0); }
  float density(vec3 p, bool fine) {
    float h = (p.y - uBase) / (uTop - uBase);
    if (h <= 0.0 || h >= 1.0) return 0.0;
    vec3 q = p + vec3(uWind.x, 0.0, uWind.y) * uTime;
    float weather = texture(uNoise, vec3(q.xz * 0.0017, 0.47)).r;
    float away = smoothstep(120.0, 320.0, length(p.xz));
    float height = mix(0.24, 1.0, smoothstep(0.42, 0.82, weather) * away);
    float hr = h / height;
    if (hr >= 1.0) return 0.0;
    float profile = smoothstep(0.0, 0.14, hr) * (1.0 - smoothstep(0.45, 1.0, hr));
    float cover = uCover + (weather - 0.5) * 0.45 - (1.0 - away) * 0.06;
    float d = remap(texture(uNoise, q * 0.0085).r * mix(0.72, 1.0, profile), 1.0 - cover) * profile;
    if (d <= 0.0) return 0.0;
    if (fine) d = remap(d, (1.0 - texture(uNoise, q * 0.037 - vec3(0.0, uTime * 0.012, 0.0)).g) * 0.34);
    return min(d * 3.0, 1.0) * uDensity;
  }
  void main() {
    vec3 ro = uCam, rd = ray();
    float ry = abs(rd.y) < 0.0005 ? 0.0005 : rd.y;
    float a = (uBase - ro.y) / ry, b = (uTop - ro.y) / ry;
    float tNear = max(min(a, b), 0.0), tFar = min(max(a, b), 1600.0);
    gl_FragColor = vec4(0.0);
    if (tFar <= tNear) return;
    float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    float mu = dot(rd, sunDir), phase = 0.36 / pow(1.36 - 1.2 * mu, 1.5);
    float t = tNear + jitter * max(1.6, tNear * 0.012), trans = 1.0, dist = 0.0, weight = 0.0;
    vec3 col = vec3(0.0);
    for (int i = 0; i < 128; i++) {
      if (float(i) >= uSteps || t > tFar || trans < 0.02) break;
      float stepLen = max(1.6, t * 0.016);
      vec3 p = ro + rd * t;
      float d = density(p, true);
      if (d > 0.002) {
        float od = 0.0, reach = 2.0, along = 0.0;
        for (int j = 0; j < 5; j++) {
          along += reach;
          od += density(p + sunDir * along, j < 2) * reach;
          reach *= 1.6;
        }
        float light = max(exp(-od * 0.55), exp(-od * 0.14) * 0.5);
        float h = clamp((p.y - uBase) / 50.0, 0.0, 1.0);
        vec3 c = uShade * (0.78 + 0.4 * h) + uLit * light * (0.42 + 0.3 * min(phase, 2.0));
        float op = 1.0 - exp(-d * stepLen);
        col += trans * op * c;
        dist += trans * op * t;
        weight += trans * op;
        trans *= 1.0 - op;
        t += stepLen;
      } else t += stepLen * 1.7;
    }
    if (weight <= 0.0) return;
    float alpha = 1.0 - trans;
    col = min(col / alpha, vec3(1.0));
    dist /= weight;
    col = mix(col, uHorizon, 1.0 - exp(-dist * 0.0014));
    alpha *= 1.0 - smoothstep(800.0, 1600.0, dist);
    // Seen from above, keep a soft window over the college.
    if (rd.y < -0.02) {
      vec2 hit = ro.xz + rd.xz * ((8.0 - ro.y) / rd.y);
      float window = 1.0 - smoothstep(70.0, 130.0, length(hit));
      alpha *= 1.0 - 0.6 * window * smoothstep(uBase + 4.0, uBase + 30.0, ro.y);
    }
    gl_FragColor = vec4(col * alpha, alpha);
  }`;

const COMPOSITE_FRAG = `
  uniform sampler2D uMap;
  uniform mat4 uInvProj, uCamWorld;
  uniform vec3 uCam;
  uniform float uBase;
  varying vec2 vNdc;
  void main() {
    vec4 v = uInvProj * vec4(vNdc, 1.0, 1.0);
    float dirY = (uCamWorld * vec4(v.xyz / v.w, 0.0)).y;
    // All geometry is below the cloud base: looking down from above, clouds are in front.
    gl_FragDepth = (uCam.y > uBase && dirY < 0.0) ? 0.0 : 0.999999;
    gl_FragColor = texture2D(uMap, vNdc * 0.5 + 0.5);
  }`;

export function createSkyClouds(THREE, scene, sky, perf) {
  const uniforms = {
    uNoise: { value: makeNoise(THREE) }, uInvProj: { value: new THREE.Matrix4() },
    uCamWorld: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() },
    sunDir: sky.sunDir, uLit: { value: new THREE.Color() }, uShade: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color(0xb9d4e4) }, uZenith: { value: new THREE.Color() },
    uTime: { value: 0 }, uCover: { value: 0.5 }, uDensity: { value: SKY.density },
    uBase: { value: SKY.base }, uTop: { value: SKY.top }, uSteps: { value: 96 },
    uGlow: { value: 0 }, uStars: { value: 0 }, uWind: { value: new THREE.Vector2(SKY.windX, SKY.windZ) }
  };
  let mood = MOODS.morning;
  // horizon.js also writes uLit/uShade, so keep separate copies for this sky.
  const own = { uLit: { value: new THREE.Color() }, uShade: { value: new THREE.Color() } };
  const shared = { ...uniforms, ...own };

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
  const offScene = new THREE.Scene(), offCamera = new THREE.Camera();
  offScene.add(fullscreen(MARCH_FRAG, shared, { blending: THREE.NoBlending, depthTest: false }));

  const background = fullscreen(SKY_FRAG.replace('void main() {\n    vec3 d', 'void main() {\n    gl_FragDepth = 0.999999;\n    vec3 d'), shared, { transparent: true });
  background.renderOrder = -0.5;
  const composite = fullscreen(COMPOSITE_FRAG, {
    uMap: { value: target.texture }, uInvProj: uniforms.uInvProj, uCamWorld: uniforms.uCamWorld,
    uCam: uniforms.uCam, uBase: uniforms.uBase
  }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  composite.renderOrder = 10;
  scene.add(background, composite);

  const size = new THREE.Vector2(), clear = new THREE.Color();
  background.onBeforeRender = (renderer, s, camera) => {
    uniforms.uInvProj.value.copy(camera.projectionMatrixInverse);
    uniforms.uCamWorld.value.copy(camera.matrixWorld);
    camera.getWorldPosition(uniforms.uCam.value);
    uniforms.uTime.value = performance.now() * 0.001;
    if (s.fog) uniforms.uHorizon.value.copy(s.fog.color);
    own.uLit.value.setHex(mood.lit);
    own.uShade.value.setHex(mood.shade);

    const slow = perf && perf.scale < 0.9;
    uniforms.uSteps.value = slow ? 64 : 96;
    renderer.getDrawingBufferSize(size).multiplyScalar(slow ? SKY.resolution * 0.75 : SKY.resolution).floor();
    if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
    const previous = renderer.getRenderTarget(), alpha = renderer.getClearAlpha();
    renderer.getClearColor(clear);
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(target);
    renderer.render(offScene, offCamera);
    renderer.setRenderTarget(previous);
    renderer.setClearColor(clear, alpha);
  };

  window.__skyMood = key => {
    mood = MOODS[key] || MOODS.morning;
    uniforms.uZenith.value.setHex(mood.zenith);
    uniforms.uCover.value = mood.cover;
    uniforms.uGlow.value = mood.glow;
    uniforms.uStars.value = mood.stars;
  };
  window.__skyMood('morning');
  // Console tuning, e.g. __sky.uCover.value = 0.55
  window.__sky = uniforms;
  return uniforms;
}