// Shared cek_open-world GLSL palette: sky-view LUT lookup, height fog,
// ACES-like finish and directional + sky ambient light. Terrain, grass, trees
// and water all include this so their colour, haze and exposure match cek.
import { BOUNDS, DR, RD, Z, getTerrainHeight } from '../world/layout.js';
import { recycleHmrModule, registerHmrModule } from './hmrState.js';

recycleHmrModule('CekShader');

const _white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
_white.needsUpdate = true;

// Baked terrain height texture (16-bit packed in RG) so cekMat can apply
// cek's ground-contact gAO: .78+.22*smoothstep(0, 1.5, wp.y - terr(wp.xz)).
const _TH_N = 128;
const _cekTerrainTex = (() => {
  const data = new Uint8Array(_TH_N * _TH_N * 4);
  const sx = BOUNDS.maxX - BOUNDS.minX, sz = BOUNDS.maxZ - BOUNDS.minZ;
  for (let iz = 0; iz < _TH_N; iz++) for (let ix = 0; ix < _TH_N; ix++) {
    const wx = BOUNDS.minX + (ix + 0.5) / _TH_N * sx;
    const wz = BOUNDS.minZ + (iz + 0.5) / _TH_N * sz;
    const h = getTerrainHeight(wx, wz);
    const v = Math.max(0, Math.min(65535, Math.round(((h + 12) / 180) * 65535)));
    const i = (iz * _TH_N + ix) * 4;
    data[i] = v >> 8; data[i + 1] = v & 255; data[i + 2] = 0; data[i + 3] = 255;
  }
  const t = new THREE.DataTexture(data, _TH_N, _TH_N, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

// Shared directional-shadow uniforms for the cek custom-shader pipeline.
// vivarium.js syncs these per frame from sunLight.shadow (three r128 packs the
// shadow-map depth as RGBA, so sampling needs the matching unpack).
export const cekShadowUniforms = {
  uShadowMap: { value: _white },
  uShadowMatrix: { value: new THREE.Matrix4() },
  uShadowSize: { value: new THREE.Vector2(2048, 2048) },
  uShadowBias: { value: -0.0005 },
  uShadowNormalBias: { value: 0.35 },
  uShadowOn: { value: 0 },
};

export const CEK_SHADOW = `
uniform sampler2D uShadowMap;
uniform mat4 uShadowMatrix;
uniform vec2 uShadowSize;
uniform float uShadowBias, uShadowNormalBias, uShadowOn;
float unpackRGBAToDepthC(vec4 v) {
  return dot(v, vec4(0.99609 / 16777216.0, 0.99609 / 65536.0, 0.99609 / 256.0, 0.99609));
}
float cekShadowFactor(vec3 wp, vec3 n) {
  if (uShadowOn < 0.5) return 1.0;
  vec4 sc = uShadowMatrix * vec4(wp + n * uShadowNormalBias, 1.0);
  sc.xyz /= sc.w;
  if (sc.x < 0.0 || sc.x > 1.0 || sc.y < 0.0 || sc.y > 1.0 || sc.z > 1.0) return 1.0;
  sc.z += uShadowBias;
  vec2 texel = 1.0 / uShadowSize;
  float sum = 0.0;
  for (int j = -1; j <= 1; j++)
    for (int i = -1; i <= 1; i++)
      sum += step(sc.z, unpackRGBAToDepthC(texture2D(uShadowMap, sc.xy + vec2(i, j) * texel)));
  return 0.24 + 0.76 * (sum / 9.0);
}
`;

export const cekUniforms = {
  uSky: { value: _white },
  uCekSunDir: { value: new THREE.Vector3(0.4, 0.7, 0.3).normalize() },
  uCekSunCol: { value: new THREE.Vector3(5.3, 5.0, 4.4) },
  uCekNight: { value: 0 },
  uCekOvercast: { value: 0 },
};

// Shared headlight uniforms for the cek custom-shader pipeline. The player's
// ThreeHeadlightRig writes these per frame (gameplay.js); every cek-lit surface
// (terrain, grass, trees, water, buildings/roads/props via cekMat) reads them,
// so a dipped/main beam washes the world instead of only lighting standard
// materials. uHeadStrength 0 = lights off (early-out in the shader).
// uTraf* carries up to two traffic-vehicle beams (nearest lit vehicles, written
// per frame by gameplay.js) so other vehicles' headlights wash the same world.
export const cekHeadlightUniforms = {
  uHeadPos: { value: new THREE.Vector3(0, -100, 0) },
  uHeadDir: { value: new THREE.Vector3(1, 0, 0) },
  uHeadColor: { value: new THREE.Vector3(1.0, 0.93, 0.82) },
  uHeadRange: { value: 70 },
  uHeadStrength: { value: 0 },
  uHeadCosInner: { value: Math.cos(0.31) },
  uHeadCosOuter: { value: Math.cos(0.60) },
  uTrafPos: { value: [new THREE.Vector3(0, -100, 0), new THREE.Vector3(0, -100, 0)] },
  uTrafDir: { value: [new THREE.Vector3(1, 0, 0), new THREE.Vector3(1, 0, 0)] },
  uTrafRange: { value: [70, 70] },
  uTrafStrength: { value: [0, 0] },
  uTrafCosInner: { value: [Math.cos(0.31), Math.cos(0.31)] },
  uTrafCosOuter: { value: [Math.cos(0.60), Math.cos(0.60)] },
};

export const CEK_NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`;

const fmt = v => Number.isInteger(v) ? v.toFixed(1) : String(v);
const planLines = [
  'bool box(vec2 p,float x,float z,float a,float b){return abs(p.x-x)<a&&abs(p.y-z)<b;}',
  'float sd(vec2 p,vec2 a,vec2 b){vec2 u=b-a;return length(p-a-u*clamp(dot(p-a,u)/dot(u,u),0.,1.));}',
];
for (const [k, v] of Object.entries(Z)) {
  planLines.push('bool z_' + k + '(vec2 p){return box(p,' + v.map(fmt).join(',') + ');}');
}
// Rounded, feathered SDF soft masks (1 inside, 0 outside, ~1.6 m edge) for
// the natural biome zones, so their boundaries blend like the rest instead
// of cutting a rectangle out of the terrain.
for (const k of ['marsh', 'small', 'yard']) {
  const v = Z[k];
  planLines.push('float zs_' + k + '(vec2 p){vec2 d=abs(p-vec2(' + fmt(v[0]) + ',' + fmt(v[1]) + '))-vec2(' + fmt(v[2]) + ',' + fmt(v[3]) + ');float de=length(max(d,0.0))+min(max(d.x,d.y),0.0);return 1.0 - smoothstep(-1.6, 1.6, de);}');
}
for (const [n, segs, w] of [['road', RD, 5.0], ['drive', DR, 3.8]]) {
  const parts = segs.map(r => 'sd(p,vec2(' + fmt(r[0]) + ',' + fmt(r[1]) + '),vec2(' + fmt(r[2]) + ',' + fmt(r[3]) + '))<' + fmt(w));
  planLines.push('bool ' + n + '(vec2 p){return ' + parts.join('||') + ';}');
}
export const CEK_PLAN = planLines.join('\n') + '\n';

export const CEK_COMMON = `
uniform sampler2D uSky;
uniform vec3 uCekSunDir, uCekSunCol;
uniform float uCekNight, uCekOvercast;
vec3 skyAt(vec3 d){
 vec2 uv = vec2(atan(d.z, d.x) / 6.2831853 + 0.5, 0.5 + 0.5 * sign(d.y) * sqrt(abs(d.y)));
 vec3 c = texture2D(uSky, uv).rgb;
 vec3 g = vec3(0.30, 0.33, 0.38) * (0.35 + 0.85 * max(d.y, 0.0)) * 1.5;
 return mix(c, g, clamp(uCekOvercast, 0.0, 1.0));
}
vec3 cekFog(vec3 c, vec3 wp){
 vec3 v = wp - cameraPosition;
 float d = length(v);
 v /= d;
 float f = 1.0 - exp(-d * 0.00085 * exp(-max(wp.y, 0.0) * 0.012));
 return mix(c, skyAt(normalize(vec3(v.x, max(v.y, 0.03), v.z))), f);
}
vec3 cekFinish(vec3 c){
 c *= 0.92;
 c = clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0);
 c = pow(max(c, 0.0), vec3(1.14));
 float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
 c = clamp(mix(vec3(luma), c, 1.26), 0.0, 1.0);
 return pow(max(c, 0.0), vec3(0.4545));
}
vec3 cekLight(vec3 alb, vec3 n, float sh){
 float hemi = 0.5 + 0.5 * n.y;
 float ndl = max(dot(n, uCekSunDir), 0.0);
 float wrap = max((dot(n, uCekSunDir) + 0.18) / 1.18, 0.0);
 vec3 skyAmb = skyAt(vec3(0.0, 1.0, 0.0)) * 0.88;
 vec3 gndAmb = mix(vec3(0.11, 0.085, 0.055), vec3(0.025, 0.03, 0.042), uCekNight)
   * (0.35 + 0.65 * (1.0 - hemi)) * (1.0 - uCekOvercast * 0.32);
 vec3 amb = (mix(gndAmb, skyAmb, hemi) + vec3(0.04, 0.055, 0.10) * uCekNight * 0.55) * 0.72;
 vec3 fill = skyAt(normalize(vec3(-uCekSunDir.x, 0.36, -uCekSunDir.z))) * 0.12 * (1.0 - uCekNight);
 vec3 sunDirect = uCekSunCol * mix(wrap * 0.14, ndl, 0.90) * (0.26 + 0.74 * sh);
 return alb * (sunDirect + amb + fill);
}
// Headlight spot: cone x distance falloff only (no surface term), reused by
// the water shader for headlight glitter on waves.
uniform vec3 uHeadPos;
uniform vec3 uHeadDir;
uniform vec3 uHeadColor;
uniform float uHeadRange, uHeadStrength, uHeadCosInner, uHeadCosOuter;
uniform vec3 uTrafPos[2];
uniform vec3 uTrafDir[2];
uniform float uTrafRange[2], uTrafStrength[2], uTrafCosInner[2], uTrafCosOuter[2];
float cekHeadSpot(vec3 wp){
 vec3 toSurf = wp - uHeadPos;
 float dist = length(toSurf);
 if (dist >= uHeadRange) return 0.0;
 vec3 dir = toSurf / max(dist, 1e-4);
 float cosA = dot(dir, uHeadDir);
 float cone = smoothstep(uHeadCosOuter, uHeadCosInner, cosA);
 float att = 1.0 / (1.0 + dist * 0.055 + dist * dist * 0.0021);
 att *= 1.0 - smoothstep(uHeadRange * 0.55, uHeadRange, dist);
 return cone * att;
}
// Diffuse contribution of one dipped/main beam from a traffic vehicle (the
// player's own beam keeps its cekHeadSpot path above).
vec3 cekTrafficLight(vec3 alb, vec3 wp, vec3 n){
 vec3 acc = vec3(0.0);
 for (int i = 0; i < 2; i++) {
  if (uTrafStrength[i] <= 0.002) continue;
  vec3 toSurf = wp - uTrafPos[i];
  float dist = length(toSurf);
  if (dist >= uTrafRange[i]) continue;
  vec3 dir = toSurf / max(dist, 1e-4);
  float cosA = dot(dir, uTrafDir[i]);
  float cone = smoothstep(uTrafCosOuter[i], uTrafCosInner[i], cosA);
  float att = 1.0 / (1.0 + dist * 0.055 + dist * dist * 0.0021);
  att *= 1.0 - smoothstep(uTrafRange[i] * 0.55, uTrafRange[i], dist);
  float ndl = max(dot(n, -dir), 0.0);
  float wrap = max((dot(n, -dir) + 0.42) / 1.42, 0.0);
  float diff = mix(ndl, wrap, 0.62);
  acc += alb * uHeadColor * cone * att * diff * uTrafStrength[i];
 }
 return acc;
}
vec3 cekHeadlight(vec3 alb, vec3 wp, vec3 n){
 vec3 acc = vec3(0.0);
 if (uHeadStrength > 0.002) {
  vec3 toSurf = wp - uHeadPos;
  float dist = length(toSurf);
  if (dist < uHeadRange) {
   vec3 dir = toSurf / max(dist, 1e-4);
   float ndl = max(dot(n, -dir), 0.0);
   float wrap = max((dot(n, -dir) + 0.42) / 1.42, 0.0);
   float diff = mix(ndl, wrap, 0.62);
   acc = alb * uHeadColor * cekHeadSpot(wp) * diff * uHeadStrength;
  }
 }
 return acc + cekTrafficLight(alb, wp, n);
}
`;

// cek ground() palette and pattern (linear RGB), now driven by real CC0
// PBR textures (Poly Haven: leafy_grass / coast_sand_01 / brown_mud_03) so the
// terrain carries true albedo detail + tangent-space normal maps, while the
// cek zone masks still decide WHERE grass, soil and sand appear.
export const CEK_GROUND = `
uniform sampler2D uTexGround, uTexSand, uTexSoil;
uniform sampler2D uNrmGround, uNrmSand, uNrmSoil;
vec3 srgb2lin3(vec3 c){ return pow(c, vec3(2.2)); }
// Multi-octave edge jitter so zone boundaries fray into a mottled transition
// instead of drawing a line on the ground (beach edge, soil patches, road
// shoulders). Three scales: macro wobble (fbm 0.055), meso clumps (fbm 0.31)
// and fine interleaving (~0.75 m value noise), so adjacent pixels on the
// boundary differ and the line dissolves into speckle.
float edgeNoise(vec2 p){
 return fbm(p * 0.31 + 4.2) * 0.42 + fbm(p * 0.055 + 8.9) * 0.24 + noise(p * 1.35 + 6.7) * 0.34;
}
float soilWeight(vec2 p){
 float dn = (edgeNoise(p) - 0.5) * 0.60;
 float w = smoothstep(0.46, 0.85, fbm(p * 0.022 + 9.0) + dn);
 if (z_ground(p)) {
   w = max(w, smoothstep(0.40, 0.80, fbm(p * 0.035) + 0.2 * exp(-length(p - vec2(-55.0, -105.0)) * 0.04) + dn * 0.8));
   w = max(w, 1.0 - smoothstep(1.3, 2.6, sd(p, vec2(-100.0, -140.0), vec2(-32.0, -60.0))));
 }
 if (drive(p)) w = max(w, 0.55 + (edgeNoise(p * 1.7 + 13.0) - 0.5) * 0.62);
 return clamp(w, 0.0, 1.0);
}
float sandWeight(vec2 p, float h){
 float dn = (edgeNoise(p * 1.3 + 21.0) - 0.5) * 0.85;
 float w = 1.0 - smoothstep(-0.15, 2.2, h + dn);
 float zy = max(zs_small(p), zs_yard(p));
 if (zy > 0.01) w = max(w, zy * (0.55 + (edgeNoise(p * 1.9 + 3.7) - 0.5) * 0.45));
 if (drive(p)) w = max(w, 0.35 + (edgeNoise(p * 2.3 + 6.1) - 0.5) * 0.45);
 return clamp(w, 0.0, 1.0);
}
vec3 cekGround(vec2 p, float h, vec3 n){
 float v = fbm(p * 0.045), d = fbm(p * 0.7), peb = noise(p * 3.8);
 float grain = noise(p * 12.7 + 3.1), mott = noise(p * 1.6 + 7.3);
 vec3 gTex = srgb2lin3(texture2D(uTexGround, p / 3.4).rgb);
 vec3 sTex = srgb2lin3(texture2D(uTexSand,   p / 2.6).rgb);
 vec3 soTex = srgb2lin3(texture2D(uTexSoil,  p / 2.3).rgb);
 float gTexL = 0.35 + 1.75 * dot(gTex, vec3(0.2126, 0.7152, 0.0722));
 // base: grass — cek olive→ochre hue kept, texture drives the detail
 vec3 olive = vec3(0.058, 0.085, 0.032);
 vec3 ochre = vec3(0.148, 0.134, 0.054);
 vec3 c = mix(olive, ochre, smoothstep(0.25, 0.82, v)) * (0.78 + 0.44 * d + 0.08 * peb) * gTexL;
 // soil: real laterite/mud clod texture
 vec3 soilAlb = soTex * (0.82 + 0.36 * d + 0.12 * peb) * 1.75;
 c = mix(c, soilAlb, soilWeight(p));
 // crop-field band fades in/out with the same jittered-h dither so it never draws an edge
 float fieldH = h + (edgeNoise(p * 0.8 + 31.0) - 0.5) * 0.5;
 float fieldW = smoothstep(1.02, 1.48, fieldH) * (1.0 - smoothstep(1.45, 2.02, fieldH));
 if (fieldW > 0.01) {
   vec2 g = abs(fract(p / 24.0) - 0.5);
   vec3 field = mix(gTex * 0.30 * (0.8 + 0.35 * d), soilAlb * 0.78, smoothstep(0.45, 0.49, max(g.x, g.y)));
   c = mix(c, field, 0.85 * fieldW);
 }
 // sand: real beach sand (also campus dune yards)
 vec3 sandAlb = sTex * (0.85 + 0.3 * d + 0.1 * peb);
 c = mix(c, sandAlb, sandWeight(p, h));
 float mw = zs_marsh(p);
 if (mw > 0.01) c = mix(c, gTex * vec3(0.16, 0.30, 0.10) * (0.7 + 0.6 * v), mw);
 if (z_court(p)) c = (abs(abs(p.x - 4.0) - 6.5) < 0.15 || abs(abs(p.y - 82.0) - 3.0) < 0.15) ? vec3(0.68) : vec3(0.05, 0.15, 0.11);
 if (z_fore(p)) {
   vec2 g = floor(p / 1.1);
   vec3 fore = (mod(g.x + g.y, 2.0) < 0.5 ? vec3(0.26, 0.12, 0.08) : vec3(0.14, 0.14, 0.12)) * (0.88 + 0.24 * d);
   fore *= 0.55 + 1.6 * dot(soTex, vec3(0.2126, 0.7152, 0.0722));
   if (fract(p.y / 5.5) < 0.09) fore = vec3(0.28, 0.26, 0.22);
   c = fore;
 }
 if (road(p)) c = vec3(0.086, 0.094, 0.108) * (0.86 + 0.28 * d + 0.08 * peb);
 c *= 0.88 + 0.24 * mott;
 c *= 0.90 + 0.20 * grain;
 return c;
}
// Planar-projected tangent-space normal from the same cover weights.
// Fades with distance and on steep slopes (geometric normal dominates there).
vec3 cekGroundNormal(vec2 p, float h, vec3 n){
 vec3 gN = texture2D(uNrmGround, p / 3.4).rgb * 2.0 - 1.0;
 vec3 sN = texture2D(uNrmSand,   p / 2.6).rgb * 2.0 - 1.0;
 vec3 soN = texture2D(uNrmSoil,  p / 2.3).rgb * 2.0 - 1.0;
 vec3 tn = mix(gN, soN, soilWeight(p));
 tn = mix(tn, sN, sandWeight(p, h));
 float fade = exp(-length(p - cameraPosition.xz) * 0.008);
 float str = 1.75 * (0.38 + 0.62 * fade) * clamp(n.y, 0.0, 1.0);
 return normalize(n + vec3(tn.x, 0.0, tn.y) * str);
}
`;

// Cek-lit textured material for buildings, roofs, roads, pavers and props.
// Built-in PBR materials run through scene lights / ACES / FogExp2, which
// drifted from the cek terrain/grass/fog pipeline (pale washout in daylight,
// dark mismatched facades at dusk). This runs the same light + fog + finish
// as the rest of the environment, and supports instancing for batched houses.
export function cekMat(opts = {}) {
  const { map = null, color = 0xffffff, emissiveMap = null, emissiveIntensity = 0, side = THREE.FrontSide, transparent = false, normalMap = null, normalScale = 1 } = opts;
  const c = color && color.isColor ? color.clone() : new THREE.Color(color);
  const uvMat = new THREE.Matrix3();
  if (map) { map.updateMatrix(); uvMat.copy(map.matrix); }
  const emMat = new THREE.Matrix3();
  if (emissiveMap) { emissiveMap.updateMatrix(); emMat.copy(emissiveMap.matrix); }
  const uniforms = Object.assign({}, cekUniforms, cekShadowUniforms, cekHeadlightUniforms, {
    uMap: { value: map || _white },
    uCekTerrainH: { value: _cekTerrainTex },
    uHasMap: { value: map ? 1 : 0 },
    uColor: { value: c },
    uMapMat: { value: uvMat },
    uEm: { value: emissiveMap || _white },
    uHasEm: { value: emissiveMap ? 1 : 0 },
    uEmS: { value: emissiveIntensity },
    uEmMat: { value: emMat },
    uNrmMap: { value: normalMap || _white },
    uHasNrmMap: { value: normalMap ? 1 : 0 },
    uNrmS: { value: normalScale }
  });
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side,
    transparent,
    toneMapped: false,
    extensions: { derivatives: true },
    vertexShader: [
      'uniform mat3 uMapMat;',
      'varying vec3 vWorld;',
      'varying vec3 vNormal;',
      'varying vec2 vUv;',
      'varying vec2 vRawUv;',
      'void main(){',
      '  vec4 local = vec4(position, 1.0);',
      '  vec3 nrm = normal;',
      '  #ifdef USE_INSTANCING',
      '    local = instanceMatrix * local;',
      '    nrm = mat3(instanceMatrix) * nrm;',
      '  #endif',
      '  vec4 wp = modelMatrix * local;',
      '  vWorld = wp.xyz;',
      '  vRawUv = uv;',
      '  vUv = (uMapMat * vec3(uv, 1.0)).xy;',
      '  vec3 vn = normalize(normalMatrix * nrm);',
      '  vNormal = normalize((vec4(vn, 0.0) * viewMatrix).xyz);',
      '  gl_Position = projectionMatrix * viewMatrix * wp;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'precision highp float;',
      CEK_COMMON,
      CEK_SHADOW,
      'uniform sampler2D uMap, uEm;',
      'uniform sampler2D uCekTerrainH;',
      'uniform sampler2D uNrmMap;',
      'uniform float uHasMap, uHasEm, uEmS, uHasNrmMap, uNrmS;',
      'uniform vec3 uColor;',
      'uniform mat3 uEmMat;',
      'varying vec3 vWorld;',
      'varying vec3 vNormal;',
      'varying vec2 vUv;',
      'varying vec2 vRawUv;',
      'float cekTerrainY(vec2 p){',
      '  vec2 uv = clamp((p - vec2(' + BOUNDS.minX.toFixed(1) + ', ' + BOUNDS.minZ.toFixed(1) + ')) / vec2(' + (BOUNDS.maxX - BOUNDS.minX).toFixed(1) + ', ' + (BOUNDS.maxZ - BOUNDS.minZ).toFixed(1) + '), vec2(0.0), vec2(0.999));',
      '  vec2 b = floor(texture2D(uCekTerrainH, uv).rg * 255.0 + 0.5);',
      '  return -12.0 + ((b.x * 256.0 + b.y) / 65535.0) * 180.0;',
      '}',
      'void main(){',
      '  vec3 n = normalize(vNormal);',
      '  if (!gl_FrontFacing) n = -n;',
      // Albedo-derived tangent-space normal maps (Sobel on luminance of the
      // source canvas, see normalFromCanvas in openWorldTextures.js).
      // Cotangent-frame TBN from screen-space derivatives of world pos / uv.
      '  if (uHasNrmMap > 0.5) {',
      '    vec2 duv1 = dFdx(vUv), duv2 = dFdy(vUv);',
      '    vec3 dp1 = dFdx(vWorld), dp2 = dFdy(vWorld);',
      '    float det = duv1.x * duv2.y - duv2.x * duv1.y;',
      '    float invDet = abs(det) > 1e-8 ? 1.0 / det : 0.0;',
      '    vec3 T = (dp2 * duv1.y - dp1 * duv2.y) * invDet;',
      '    vec3 B = (dp1 * duv2.x - dp2 * duv1.x) * invDet;',
      '    float tl = length(T), bl = length(B);',
      '    T = tl > 1e-5 ? T / tl : vec3(1.0, 0.0, 0.0);',
      '    B = bl > 1e-5 ? B / bl : vec3(0.0, 0.0, 1.0);',
      // re-orthogonalize against the geometric normal
      '    T = normalize(T - n * dot(T, n));',
      '    B = normalize(B - n * dot(B, n));',
      '    vec3 nm = texture2D(uNrmMap, vUv).rgb * 2.0 - 1.0;',
      '    nm.xy *= uNrmS;',
      '    n = normalize(T * nm.x + B * nm.y + n * nm.z);',
      '  }',
      '  vec3 alb = uColor;',
      '  if (uHasMap > 0.5) alb = pow(texture2D(uMap, vUv).rgb, vec3(2.2)) * 1.12 * uColor;',
      '  vec3 c = cekLight(alb, n, cekShadowFactor(vWorld, n)) + cekHeadlight(alb, vWorld, n);',
      // cek makeTexMat bakes a ground-contact ambient occlusion on walls (ground-hugging
      // surfaces keep their calibrated brightness; roofs are unaffected either way)
      '  float gAO = 0.78 + 0.22 * smoothstep(0.0, 1.5, vWorld.y - cekTerrainY(vWorld.xz));',
      '  c *= mix(1.0, gAO, 1.0 - smoothstep(0.55, 0.92, abs(n.y)));',
      '  if (uHasEm > 0.5) {',
      '    vec2 euv = (uEmMat * vec3(vRawUv, 1.0)).xy;',
      '    vec3 em = pow(texture2D(uEm, euv).rgb, vec3(2.2));',
      '    c += em * uEmS * uCekNight;',
      '    vec3 vd = normalize(vWorld - cameraPosition);',
      '    float fres = pow(1.0 - max(dot(-vd, n), 0.0), 4.0);',
      '    c += skyAt(reflect(vd, n)) * (0.10 + 0.18 * fres) * (1.0 - uCekNight) * 0.7;',
      '  }',
      '  gl_FragColor = vec4(cekFinish(cekFog(c, vWorld)), 1.0);',
      '}'
    ].join('\n')
  });
  mat.userData.cek = true;
  Object.defineProperty(mat, 'emissiveIntensity', {
    configurable: true,
    get() { return uniforms.uEmS.value; },
    set(v) { uniforms.uEmS.value = v; }
  });
  if (typeof window !== 'undefined') (window.__campusCekMats = window.__campusCekMats || []).push(mat);
  return mat;
}

// Dispose every cekMat-created material produced so far (shared factory
// used by materials.js / openWorldTextures.js / openWorld.js / vivarium.js).
window.__campusCekShader = window.__campusCekShader || {};
window.__campusCekShader.dispose = function dispose() {
  const list = window.__campusCekMats || [];
  for (const m of list) { try { m.dispose(); } catch (err) {} }
  list.length = 0;
  try { _white.dispose(); } catch (err) {}
  try { _cekTerrainTex.dispose(); } catch (err) {}
};
window.__campusCekShader.cekUniforms = cekUniforms;
window.__campusCekShader.cekShadowUniforms = cekShadowUniforms;
