// Trees ported from cek_open-world.html: coconut palms (high/low LOD) and
// broad-leaved trees with alpha leaf-cluster cards, wind sway, subsurface
// leaf backlight and a solid per-instance high/low LOD switch at distance
// (no screen-door dither or far dissolve — far trees stay visible as low-poly).
import { scene, camera } from './renderer.js';
import { B, DR, HOUSES, LANDMARKS, RD, getTerrainHeight, inZone, rnd, segd } from '../world/layout.js';
import { TEX } from './openWorldTextures.js';
import { treeKeepouts } from './world.js';
import { CEK_COMMON, CEK_NOISE, cekUniforms, cekHeadlightUniforms } from './cekShader.js';
import { recycleHmrModule, disposeObject3D } from './hmrState.js';

const NOISE = `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
             mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm2(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * noise2(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    a *= 0.5;
  }
  return s;
}
`;

// ---------------------------------------------------------------------------
// Geometry (exact cek constructors, with 'leaf' classification attribute)
// ---------------------------------------------------------------------------
function shape(build) {
  const P = [], N = [], L = [];
  const tri = (a, b, c, l) => {
    for (const v of [a, b, c]) {
      P.push(v[0], v[1], v[2]);
      const n = new THREE.Vector3(l ? v[0] * 0.35 : v[0], l ? 1.25 : 0.08, l ? v[2] * 0.35 : v[2]).normalize();
      N.push(n.x, n.y, n.z);
      L.push(l);
    }
  };
  build(tri);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('leaf', new THREE.Float32BufferAttribute(L, 1));
  return g;
}

function shapeUV(build) {
  const P = [], N = [], L = [], UV = [];
  const triUV = (a, b, c, l, ua, ub, uc) => {
    const pts = [a, b, c], uvs = [ua, ub, uc];
    for (let i = 0; i < 3; i++) {
      const v = pts[i];
      P.push(v[0], v[1], v[2]);
      const n = new THREE.Vector3(l ? v[0] * 0.45 : v[0], l ? 1.15 : 0.08, l ? v[2] * 0.45 : v[2]).normalize();
      N.push(n.x, n.y, n.z);
      L.push(l);
      UV.push(uvs[i][0], uvs[i][1]);
    }
  };
  build(triUV);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('leaf', new THREE.Float32BufferAttribute(L, 1));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  return g;
}

const palm = (fr, seg) => shape(tri => {
  const ring = (y, i) => {
    const r = 0.3 - 0.012 * y, a = i * 1.2566;
    return [1.6 * Math.pow(y / 11, 2) + Math.cos(a) * r, y, Math.sin(a) * r];
  };
  for (let j = 0; j < seg; j++) for (let i = 0; i < 5; i++) {
    const a = j / seg * 11, b = (j + 1) / seg * 11;
    tri(ring(a, i), ring(b, i), ring(a, i + 1), 0);
    tri(ring(a, i + 1), ring(b, i), ring(b, i + 1), 0);
  }
  for (let f = 0; f < fr; f++) {
    const a = f / fr * 6.283, c = Math.cos(a), s = Math.sin(a), up = 1.4 + (f % 3) * 0.9;
    const at = (t, o, d) => [1.6 + c * 5.2 * t - s * o, 11 + up * t - 3.6 * t * t - d, s * 5.2 * t + c * o];
    for (let i = 0; i < seg * 2; i++) {
      const t = i / seg / 2, u = (i + 1) / seg / 2, w = 1.4 * Math.sin(3.1 * (t * 0.85 + 0.08));
      for (const q of [w, -w]) tri(at(t, 0, 0), at(u, q, 0.45), at(u, 0, 0), 1);
    }
  }
});

const broad = cards => shapeUV(triUV => {
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5, b = (i + 1) * Math.PI * 2 / 5;
    triUV([Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34], [Math.cos(b) * 0.16, 4.2, Math.sin(b) * 0.16], [Math.cos(b) * 0.34, 0, Math.sin(b) * 0.34], 0, [i / 5, 0], [(i + 1) / 5, 1], [(i + 1) / 5, 0]);
    triUV([Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34], [Math.cos(a) * 0.16, 4.2, Math.sin(a) * 0.16], [Math.cos(b) * 0.16, 4.2, Math.sin(b) * 0.16], 0, [i / 5, 0], [i / 5, 1], [(i + 1) / 5, 1]);
  }
  const centers = [[0, 5.6, 0, 3.2], [1.85, 4.6, 0.7, 2.45], [-1.65, 4.8, -0.95, 2.6], [0.4, 6.4, -0.8, 2.25], [-0.5, 4.2, 1.45, 2.2]];
  for (let ci = 0; ci < centers.length; ci++) {
    const [cx, cy, cz, r] = centers[ci];
    for (let k = 0; k < cards; k++) {
      const ang = (k / cards) * Math.PI + ci * 0.42;
      const tilt = k % 2 ? 0.32 : -0.28;
      const tx = Math.cos(ang) * r, tz = Math.sin(ang) * r;
      const ux = -Math.sin(ang) * tilt * r, uy = r * 0.85, uz = Math.cos(ang) * tilt * r;
      const p0 = [cx - tx - ux * 0.5, cy - uy * 0.45, cz - tz - uz * 0.5];
      const p1 = [cx + tx - ux * 0.5, cy - uy * 0.45, cz + tz - uz * 0.5];
      const p2 = [cx + tx + ux * 0.5, cy + uy * 0.55, cz + tz + uz * 0.5];
      const p3 = [cx - tx + ux * 0.5, cy + uy * 0.55, cz - tz - uz * 0.5];
      triUV(p0, p1, p2, 1, [0, 0], [1, 0], [1, 1]);
      triUV(p0, p2, p3, 1, [0, 0], [1, 1], [0, 1]);
    }
  }
});

// Low-LOD canopy: solid squashed icosahedra per crown center. The old far
// LOD used two opposed leaf-texture cards per center, which collapsed into
// one flat sheet from most view angles — these read as volumes instead.
const blobCanopy = () => shape(tri => {
  const centers = [[0, 5.6, 0, 3.2], [1.85, 4.6, 0.7, 2.45], [-1.65, 4.8, -0.95, 2.6], [0.4, 6.4, -0.8, 2.25], [-0.5, 4.2, 1.45, 2.2]];
  const ico = new THREE.IcosahedronGeometry(1, 0); // already non-indexed in r128
  const pos = ico.getAttribute('position');
  for (const [cx, cy, cz, r] of centers) {
    const rs = r * 0.74;
    for (let i = 0; i < pos.count; i += 3) {
      const p0 = [pos.getX(i) * rs, pos.getY(i) * rs * 0.8, pos.getZ(i) * rs];
      const p1 = [pos.getX(i + 1) * rs, pos.getY(i + 1) * rs * 0.8, pos.getZ(i + 1) * rs];
      const p2 = [pos.getX(i + 2) * rs, pos.getY(i + 2) * rs * 0.8, pos.getZ(i + 2) * rs];
      tri([cx + p0[0], cy + p0[1], cz + p0[2]], [cx + p1[0], cy + p1[1], cz + p1[2]], [cx + p2[0], cy + p2[1], cz + p2[2]], 1);
    }
  }
});

const SP = [[palm(11, 6), palm(6, 3)], [broad(3), blobCanopy()]];
const TREE_LOD_SWITCH = 112;        // center distance for LOD cross-fade
const TREE_LOD_FADE_RANGE = 24;     // distance over which to fade between LODs (half-range on each side)
const CHUNK_NEAR_VIS = 124;         // high-LOD chunk visibility radius (min chunk distance)
const CHUNK_FAR_VIS = 1150;         // low-LOD chunk visibility radius (solid to the haze)

// ---------------------------------------------------------------------------
// Materials (cek tree shader, wired to the shared grass lighting/fog state)
// ---------------------------------------------------------------------------
const treeVert = `
attribute float leaf;
uniform float uTime, uRain, uWind, uLodSwitch, uLodFadeRange, uIsLow;
varying vec3 vWorldPos, vNormalW, vLocalPos;
varying float vLeaf, vId, vDist, vLodAlpha;
varying vec2 vUv;
${CEK_NOISE}
void main() {
  vUv = uv;
  mat4 I = modelMatrix * instanceMatrix;
  vec4 w = I * vec4(position, 1.0);
  vec3 o = I[3].xyz;
  float sway = pow(max(0.0, position.y) / 10.0, 1.9) * (1.0 + uRain * 0.9) * (0.55 + uWind * 0.6);
  w.x += sin(uTime * 1.25 + o.x * 0.11 + o.z * 0.14) * 0.15 * sway;
  w.z += cos(uTime * 0.95 + o.x * 0.09 + o.z * 0.12) * 0.07 * sway;
  vWorldPos = w.xyz;
  vLocalPos = position;
  vLeaf = leaf;
  vId = hash(o.xz * 0.13);
  vNormalW = normalize(mat3(I) * normal);
  vDist = distance(o.xz, cameraPosition.xz);
  gl_Position = projectionMatrix * viewMatrix * w;

  // Smooth LOD cross-fade: compute alpha for this LOD
  // uIsLow = 1 for low-LOD mesh, 0 for high-LOD mesh
  float fadeCenter = uLodSwitch;
  float fadeRange = uLodFadeRange;
  float t = (vDist - (fadeCenter - fadeRange)) / (2.0 * fadeRange); // 0 to 1 across fade zone
  t = smoothstep(0.0, 1.0, t);
  vLodAlpha = uIsLow > 0.5 ? t : (1.0 - t);
}
`;

const treeFrag = `
uniform float uUseLeaf;
uniform sampler2D uLeafTex;
varying vec3 vWorldPos, vNormalW, vLocalPos;
varying float vLeaf, vId, vDist, vLodAlpha;
varying vec2 vUv;
${CEK_NOISE}
${CEK_COMMON}
void main() {
  float d1 = fbm(vLocalPos.xz * 2.8 + vLocalPos.y * 2.2 + vId * 11.0);
  float d2 = noise(vLocalPos.xz * 11.0 + vLocalPos.y * 9.0);
  vec3 bark = vec3(0.125, 0.094, 0.068) * (0.64 + 0.68 * noise(vec2(atan(vLocalPos.z, vLocalPos.x) * 7.0, vLocalPos.y * 2.4)));
  vec3 deepLeaf = mix(vec3(0.028, 0.062, 0.020), vec3(0.044, 0.076, 0.024), vId);
  vec3 warmLeaf = mix(vec3(0.092, 0.122, 0.034), vec3(0.132, 0.146, 0.042), vId);
  vec3 leafAlb = mix(deepLeaf, warmLeaf, clamp(d1 * 0.85 + d2 * 0.35 - 0.15, 0.0, 1.0));
  if (uUseLeaf > 0.5 && vLeaf > 0.5) {
    vec4 lt = texture2D(uLeafTex, vUv, -0.75);
    if (lt.a < 0.42) discard;
    leafAlb = mix(leafAlb, pow(max(lt.rgb, 0.0), vec3(2.2)) * 0.42, 0.58);
  }
  vec3 alb = mix(bark, leafAlb, vLeaf);
  vec3 n = normalize(vNormalW + vec3(d2 - 0.5, (d1 - 0.5) * 0.8, d2 - 0.5) * (vLeaf * 0.85 + 0.25));
  float ao = mix(0.58 + 0.42 * smoothstep(0.0, 3.0, vLocalPos.y), 0.42 + 0.58 * smoothstep(2.8, 9.5, vLocalPos.y), vLeaf);
  vec3 c = cekLight(alb, n, 1.0) * ao + cekHeadlight(alb, vWorldPos, n) * ao;
  vec3 vd = normalize(vWorldPos - cameraPosition);
  vec3 L = normalize(uCekSunDir);
  float viewSun = dot(vd, L);
  float directBack = pow(max(viewSun, 0.0), 3.5);
  float sideTrans = pow(max(viewSun * 0.55 + 0.45, 0.0), 2.2) * 0.45;
  float sunCatch = (directBack + sideTrans) * vLeaf * (1.0 - uCekNight) * (1.0 - uCekOvercast * 0.7);
  c += leafAlb * uCekSunCol * sunCatch * 0.90;
  vec3 finalColor = cekFinish(cekFog(c, vWorldPos));

  // Dithered LOD transition: discard fragments stochastically based on vLodAlpha
  // Both LODs render as opaque; transition is a screen-door pattern
  float dither = hash(vWorldPos.xz * 0.07 + vWorldPos.y * 0.03 + vId * 13.0);
  if (vLodAlpha < dither) discard;

  gl_FragColor = vec4(finalColor, 1.0);
}
`;
function makeTreeMat(shared, isLowLod, useAlphaCards) {
  const uniforms = {
    uTime: shared.uTime, uWind: shared.uWind, uRain: shared.uRain,
    uSunDir: shared.uSunDir, uSunCol: shared.uSunCol,
    uHemiSky: shared.uHemiSky, uHemiGnd: shared.uHemiGnd,
    uFogColor: shared.uFogColor, uFogDensity: shared.uFogDensity,
    uExposure: shared.uExposure, uNight: shared.uNight,
    uSky: cekUniforms.uSky,
    uCekSunDir: cekUniforms.uCekSunDir,
    uCekSunCol: cekUniforms.uCekSunCol,
    uCekNight: cekUniforms.uCekNight,
    uCekOvercast: cekUniforms.uCekOvercast,
    uHeadPos: cekHeadlightUniforms.uHeadPos,
    uHeadDir: cekHeadlightUniforms.uHeadDir,
    uHeadColor: cekHeadlightUniforms.uHeadColor,
    uHeadRange: cekHeadlightUniforms.uHeadRange,
    uHeadStrength: cekHeadlightUniforms.uHeadStrength,
    uHeadCosInner: cekHeadlightUniforms.uHeadCosInner,
    uHeadCosOuter: cekHeadlightUniforms.uHeadCosOuter,
    uTrafPos: cekHeadlightUniforms.uTrafPos,
    uTrafDir: cekHeadlightUniforms.uTrafDir,
    uTrafRange: cekHeadlightUniforms.uTrafRange,
    uTrafStrength: cekHeadlightUniforms.uTrafStrength,
    uTrafCosInner: cekHeadlightUniforms.uTrafCosInner,
    uTrafCosOuter: cekHeadlightUniforms.uTrafCosOuter,
    uLodSwitch: { value: TREE_LOD_SWITCH },
    uLodFadeRange: { value: TREE_LOD_FADE_RANGE },
    uIsLow: { value: isLowLod ? 1 : 0 }, uUseLeaf: { value: useAlphaCards ? 1 : 0 },
    uLeafTex: { value: TEX.leaf },
  };
  return new THREE.ShaderMaterial({
    uniforms, vertexShader: treeVert, fragmentShader: treeFrag,
    side: THREE.DoubleSide, transparent: false, depthTest: true, depthWrite: true, toneMapped: false,
  });
}

const chunks = [];
let treesGroup = null;
const _frustum = new THREE.Frustum();
const _projScreen = new THREE.Matrix4();
const _sphere = new THREE.Sphere();
const _center = new THREE.Vector3();

export function initWorldTrees(sharedUniforms) {
  // Tear down the previous instance before rebuilding.
  if (window.__campusWorldTrees && window.__campusWorldTrees.dispose) { try { window.__campusWorldTrees.dispose(); } catch (err) {} }
  const pmHigh = makeTreeMat(sharedUniforms, false, false);
  const pmLow = makeTreeMat(sharedUniforms, true, false);
  const pmLeafHigh = makeTreeMat(sharedUniforms, false, true);
  const pmLeafLow = makeTreeMat(sharedUniforms, true, false); // opaque low-poly crowns at range

  // Placement rules match cek plant(): one candidate per 8 m cell, jittered,
  // denser around campus, kept off roads, zones, buildings, landmarks, houses.
  const tall = (x, z, m) => B.some(b => Math.abs(x - b[1]) < b[3] / 2 + m && Math.abs(z - b[2]) < b[4] / 2 + m);
  const isOpen = (x, z) => RD.some(r => segd(x, z, r) < 8)
    || DR.some(r => segd(x, z, r) < 6)
    || ['ground', 'small', 'court', 'marsh'].some(k => inZone(x, z, k, 4))
    || inZone(x, z, 'yard', 5) || inZone(x, z, 'fore', 10)
    || (inZone(x, z, 'cleared') && rnd(x, z) < 0.9)
    || Math.hypot(x - LANDMARKS.lighthouse.x, z - LANDMARKS.lighthouse.z) < 14
    || Math.hypot(x - LANDMARKS.bank.x, z - LANDMARKS.bank.z) < 13
    || tall(x, z, 5)
    || HOUSES.some(h => Math.abs(x - h[0]) < h[2] / 2 + 3 && Math.abs(z - h[1]) < h[3] / 2 + 3);

  treesGroup = new THREE.Group();
  treesGroup.name = 'WorldTrees';
  scene.add(treesGroup);

  const d = new THREE.Object3D();
  let total = 0, palmCount = 0, broadCount = 0;

  for (let iz = 0; iz < 16; iz++) {
    for (let ix = 0; ix < 16; ix++) {
      const cx = ix * 100 - 750, cz = iz * 100 - 750;
      const list = [[], []];
      let minY = Infinity, maxY = -Infinity;
      for (let x = cx - 50; x < cx + 50; x += 8) {
        for (let z = cz - 50; z < cz + 50; z += 8) {
          const X = x + rnd(x, z) * 7, Z = z + rnd(z, x) * 7;
          const h = getTerrainHeight(X, Z);
          if (h < 1.9 || h > 95) continue;
          const near = Math.hypot(X + 90, Z) < 260;
          if (rnd(X, Z) > (near ? 0.85 : 0.65)) continue;
          if (isOpen(X, Z)) continue;
          const q = 0.7 + rnd(Z, X) * 0.6;
          d.position.set(X, h - 0.3, Z);
          d.scale.setScalar(q);
          d.rotation.set(0, rnd(Z, Z) * 6.3, 0);
          d.updateMatrix();
          const k = rnd(X, X) < (near ? 0.5 : 0.7) ? 0 : 1;
          list[k].push(d.matrix.clone());
          // Trunk keep-out circles feed the campus grass mask (cek trees now
          // cover the campus with the exact open-world placements).
          if (X > -280 && X < 41 && Z > -75 && Z < 141) {
            treeKeepouts.push({ x: X, z: Z, r: (k === 0 ? 0.42 : 0.54) * q + 0.12 });
          }
          if (h < minY) minY = h;
          if (h > maxY) maxY = h;
        }
      }
      const ch = { cx, cz, high: [], low: [] };
      const add = (mats, geo, mat, high) => {
        if (!mats.length) return;
        const m = new THREE.InstancedMesh(geo, mat, mats.length);
        for (let i = 0; i < mats.length; i++) m.setMatrixAt(i, mats[i]);
        m.count = mats.length;
        m.instanceMatrix.needsUpdate = true;
        m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false;
        m.name = (high ? 'TreeHigh_' : 'TreeLow_') + mats.length;
        treesGroup.add(m);
        (high ? ch.high : ch.low).push(m);
      };
      if (list[0].length) {
        add(list[0], SP[0][0], pmHigh, true);
        add(list[0], SP[0][1], pmLow, false);
        palmCount += list[0].length;
      }
      if (list[1].length) {
        add(list[1], SP[1][0], pmLeafHigh, true);
        add(list[1], SP[1][1], pmLeafLow, false);
        broadCount += list[1].length;
      }
      total += list[0].length + list[1].length;
      if (ch.high.length || ch.low.length) {
        const midY = (minY + maxY) / 2;
        const halfY = (maxY - minY) / 2 + 9;
        ch.sphere = new THREE.Sphere(new THREE.Vector3(cx, midY + 4, cz), Math.sqrt(50 * 50 + 50 * 50 + halfY * halfY));
        chunks.push(ch);
      }
    }
  }
  const dispose = () => {
    try { scene.remove(treesGroup); } catch (err) {}
    try { disposeObject3D(treesGroup); } catch (err) {}
  };
  window.__campusWorldTrees = { group: treesGroup, chunks: chunks.length, total, palms: palmCount, broads: broadCount, dispose, sharedUniforms };
}

export function updateWorldTrees() {
  if (!chunks.length) return;
  camera.updateMatrixWorld();
  _projScreen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  _frustum.setFromProjectionMatrix(_projScreen);
  const cam = camera.position;
  // Gate LODs to their fade windows: keeps the shader dithered cross-fade
  // correct while skipping the fully-discarded High-LOD past the switch range
  // (kills the wasted draw/overdraw cost of rendering high-poly trees at 1000m+).
  const farMaxD2 = CHUNK_FAR_VIS * CHUNK_FAR_VIS;
  for (const ch of chunks) {
    const inFrustum = _frustum.intersectsSphere(ch.sphere);
    if (!inFrustum) {
      for (const m of ch.high) m.visible = false;
      for (const m of ch.low) m.visible = false;
      continue;
    }
    const nx = Math.max(Math.abs(cam.x - ch.cx) - 50, 0);
    const nz = Math.max(Math.abs(cam.z - ch.cz) - 50, 0);
    const minD2 = nx * nx + nz * nz;
    // Farthest horizontal corner: low LOD only matters once any part of the
    // chunk is close enough to fade in.
    const fx = Math.abs(cam.x - ch.cx) + 50;
    const fz = Math.abs(cam.z - ch.cz) + 50;
    const maxD2 = fx * fx + fz * fz;
    // High LOD: only chunks inside the LOD cross-fade window (and a small margin).
    const nearMaxD = TREE_LOD_SWITCH + TREE_LOD_FADE_RANGE + 16;
    const highVisible = minD2 < nearMaxD * nearMaxD;
    // Low LOD: visible once the chunk's nearest corner enters the fade-in window.
    const lowMinD = Math.max(0, TREE_LOD_SWITCH - TREE_LOD_FADE_RANGE - 16);
    const lowVisible = maxD2 > lowMinD * lowMinD && minD2 < farMaxD2;
    for (const m of ch.high) m.visible = highVisible;
    for (const m of ch.low) m.visible = lowVisible;
  }
}
