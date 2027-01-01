// Open-world water: cek-style animated waves, fresnel sky reflection,
// depth absorption, shore foam and sun glitter, driven by our sky/fog state.
import { WORLD_DATA } from './worldData.js';
import { CEK_COMMON, cekUniforms, cekHeadlightUniforms } from './cekShader.js';
import { TEX_REAL } from './openWorldTextures.js';

export const worldWaterUniforms = {
  uTime: { value: 0 },
  uRain: { value: 0 },
  uSunDir: { value: new THREE.Vector3(0.48, 0.42, 0.30).normalize() },
  uSunCol: { value: new THREE.Color(0xfff2d0).multiplyScalar(3.65) },
  uSkyTop: { value: new THREE.Color(0x1b62cf) },
  uSkyHorizon: { value: new THREE.Color(0xa8d8f5) },
  uFogColor: { value: new THREE.Color(0xa8d8f5) },
  uFogDensity: { value: 0.00055 },
  uExposure: { value: 0.92 },
  uData: { value: WORLD_DATA.tex },
  uNrmWater: { value: TEX_REAL.waterNor },
  uDataMin: { value: new THREE.Vector2(WORLD_DATA.minX, WORLD_DATA.minZ) },
  uDataSize: { value: new THREE.Vector2(WORLD_DATA.sizeX, WORLD_DATA.sizeZ) },
  uHMax: { value: WORLD_DATA.hMax },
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
};

const waterVert = `
varying vec3 vWorld;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const waterFrag = `
uniform float uTime, uRain, uFogDensity, uExposure, uHMax;
uniform vec3 uSunDir, uSunCol, uSkyTop, uSkyHorizon, uFogColor;
uniform sampler2D uData;
uniform sampler2D uNrmWater;
uniform vec2 uDataMin, uDataSize;
varying vec3 vWorld;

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
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * noise2(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    a *= 0.5;
  }
  return s;
}
float wv(vec2 p) {
  float fine = fbm(p * 1.35 - uTime * vec2(0.31, 0.17));
  float fd = exp(-length(p - cameraPosition.xz) * 0.0016);
  return fbm(p * 0.11 + uTime * vec2(0.09, 0.05)) + 0.5 * fbm(p * 0.43 - uTime * vec2(0.12, 0.20)) + fine * 0.22 * fd;
}
float heightAt(vec2 w) {
  vec2 uv = clamp((w - uDataMin) / uDataSize, vec2(0.0), vec2(1.0));
  float sr = texture2D(uData, uv).r * 2.0 - 1.0;
  return sign(sr) * sr * sr * uHMax;
}
${CEK_COMMON}
void main() {
  vec3 v = vWorld - cameraPosition;
  float dist = length(v);
  v /= dist;

  // Animated wave normal from two fbm layers, damped with distance.
  float e = 0.4;
  float h = wv(vWorld.xz);
  float amp = 0.55 * exp(-dist * 0.003) * (1.0 + uRain * 0.6);
  vec3 n = normalize(vec3((h - wv(vWorld.xz + vec2(e, 0.0))) * amp,
                          e,
                          (h - wv(vWorld.xz + vec2(0.0, e))) * amp));
  // Real tileable water normal map: two pans at different scales/speeds,
  // faded with distance (fog does the rest).
  float wfade = exp(-dist * 0.0016);
  vec2 wuv1 = vWorld.xz * 0.055 + uTime * vec2(0.021, 0.013);
  vec2 wuv2 = vWorld.xz * 0.021 - uTime * vec2(0.013, 0.019);
  vec3 wn1 = texture2D(uNrmWater, wuv1).rgb * 2.0 - 1.0;
  vec3 wn2 = texture2D(uNrmWater, wuv2).rgb * 2.0 - 1.0;
  vec2 wxy = (wn1.xy * 0.95 + wn2.xy * 0.75) * (0.45 + uRain * 0.35) * (0.35 + 0.65 * wfade);
  n = normalize(vec3(n.x + wxy.x * 1.45, n.y, n.z + wxy.y * 1.45));
  vec3 r = reflect(v, n);
  r.y = abs(r.y);
  vec3 refl = skyAt(r);

  // Depth from the baked terrain height + absorption (cek water model).
  float terrainH = heightAt(vWorld.xz);
  float depth = max(0.0, 0.02 - terrainH);
  vec2 duv = (vWorld.xz - uDataMin) / uDataSize;
  if (duv.x < 0.0 || duv.x > 1.0 || duv.y < 0.0 || duv.y > 1.0) depth = max(depth, 6.0);
  float F = 0.02 + 0.98 * pow(1.0 - max(dot(-v, n), 0.0), 5.0);
  float sh = 1.0;
  vec3 body = vec3(0.004, 0.045, 0.05) * (uCekSunCol * 0.5 * sh + 0.5)
            + vec3(0.03, 0.10, 0.08) * exp(-depth * 0.5) * sh;
  float a = 1.0 - exp(-depth * 0.55);
  vec3 sunR = normalize(uCekSunDir);
  float nd = max(dot(r, sunR), 0.0);
  vec3 c = mix(body, refl, F) + uCekSunCol * (pow(nd, 600.0) * 8.0 + pow(nd, 140.0) * 1.35) * sh;
  // Headlight glitter: a hot streak on the wave facets pointing at the beam source.
  vec3 hV = normalize(uHeadPos - vWorld);
  float hSpec = pow(max(dot(r, hV), 0.0), 210.0);
  c += uHeadColor * hSpec * cekHeadSpot(vWorld) * uHeadStrength * 2.6;
  float foam = smoothstep(0.9, 0.0, depth)
             * smoothstep(0.45, 0.75, fbm(vWorld.xz * 1.3 + uTime * 0.3) + 0.2 * sin(depth * 9.0 - uTime * 2.0));
  c = mix(c, (uCekSunCol * sh + 0.4) * 0.6, foam);
  float alpha = clamp(max(max(a, F), foam) * smoothstep(0.0, 0.08, depth), 0.0, 1.0);
  c = cekFinish(cekFog(c, vWorld));
  gl_FragColor = vec4(c, alpha);
}
`;

export function createWorldWaterMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: worldWaterUniforms,
    vertexShader: waterVert,
    fragmentShader: waterFrag,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    toneMapped: false,
  });
}

if (typeof window !== 'undefined') window.__campusWorldWater = { worldWaterUniforms, createWorldWaterMaterial, dispose() {} };
