// Shared cek-rate distance fog for the built-in MeshStandardMaterials that remain
// in the world (vehicles, road shoulder, landmark metals, pond, signboards).
// The cek custom-shader pipeline fades with 1 - exp(-d * 0.0009 * exp(-h*0.012));
// built-in materials only get the weak FogExp2, so before this they stayed fully
// saturated at any camera distance and popped through the haze.
// The uVivFogColor uniform holds a reference to scene.fog.color, which vivarium
// mutates in place per frame, so the haze tint and strength track the time of day.
import { scene } from './renderer.js';

const _fogUniform = { value: null };
const ensureFogUniform = () => {
  if (!_fogUniform.value) _fogUniform.value = scene.fog ? scene.fog.color : new THREE.Color(0xcfd8dc);
  return _fogUniform;
};

function patchMaterial(m, fu) {
  if (!m || m.userData.vivFogApplied || !m.isMeshStandardMaterial) return;
  m.userData.vivFogApplied = true;
  const prevCompile = m.onBeforeCompile;
  m.onBeforeCompile = shader => {
    if (prevCompile) prevCompile(shader);
    shader.uniforms.uVivFogColor = fu;
    shader.vertexShader = 'varying vec3 vVivWorldPos;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n  vVivWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
    );
    shader.fragmentShader = 'uniform vec3 uVivFogColor;\nvarying vec3 vVivWorldPos;\n' + shader.fragmentShader.replace(
      '#include <fog_fragment>',
      [
        '#include <fog_fragment>',
        '{',
        // Under ~1 m the blend factor is < 0.1 % — skip the exp for close fragments.
        '  float vivD = length(vVivWorldPos - cameraPosition);',
        '  if (vivD > 1.0) {',
        '    float vivF = 1.0 - exp(-vivD * 0.0009 * exp(-max(vVivWorldPos.y, 0.0) * 0.012));',
        '    gl_FragColor.rgb = mix(gl_FragColor.rgb, uVivFogColor, clamp(vivF, 0.0, 1.0));',
        '  }',
        '}'
      ].join('\n')
    );
  };
  const prevKey = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => 'default';
  m.customProgramCacheKey = () => 'vivFog|' + prevKey();
  m.needsUpdate = true;
}

export function injectDistanceFogMaterial(m) {
  patchMaterial(m, ensureFogUniform());
}

export function injectDistanceFog(...roots) {
  const fu = ensureFogUniform();
  for (const root of roots) {
    if (!root) continue;
    root.traverse(o => {
      if (!o.isMesh && !o.isLine && !o.isPoints) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) patchMaterial(m, fu);
    });
  }
}

if (typeof window !== 'undefined') window.__campusDistanceFog = { injectDistanceFog, injectDistanceFogMaterial, dispose() {} };
