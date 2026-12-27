// Quick_Grass-style instanced procedural lawn with per-cell LOD.
// Extracted from the original single-file campus application.

import { campus, solidBoxes, treeKeepouts } from './world.js';
import { camera } from './renderer.js';

    // =========================================================================
    // 10b. PROCEDURAL LAWN GRASS - Quick_Grass-style blade fields
    // -------------------------------------------------------------------------
    // Technique adapted from Quick_Grass by SimonDev (MIT, see
    // Quick_Grass-main/LICENSE), itself based on the GDC talk on Ghost of
    // Tsushima's procedural grass. Grass blades are instanced per 20 m cell;
    // every blade's placement, curve, wind sway, LOD blend, colour and
    // sun-backscatter shading are computed in the vertex/fragment shaders.
    // Cells near the focus render 6-segment curved blades, distant cells render
    // single-quad blades, and cells are frustum/distance culled via a mesh pool.
    // A baked campus lawn mask keeps grass off roads, buildings, courts, water
    // and tree trunks; a uniform clears a soft radius around the puppy.
    // =========================================================================
    const GRASS_CELL = 10;            // metres per grass patch cell
    const GRASS_GRID = 70;            // high-LOD blades per cell side (jittered grid)
    const BLADES_PER_CELL = GRASS_GRID * GRASS_GRID; // 4900 blades/cell (~49/m2)
    const GRASS_LOW_GRID = 36;        // distant cells use fewer, cheaper blades
    const LOW_BLADES_PER_CELL = GRASS_LOW_GRID * GRASS_LOW_GRID; // 1296/cell (~13/m2)
    const GRASS_SEGMENTS_HIGH = 6;
    const GRASS_SEGMENTS_LOW = 1;
    const GRASS_LOD_DIST = 13;
    const GRASS_MAX_DIST = 82;
    const GRASS_HEIGHT = 0.58;
    const GRASS_WIDTH = 0.035;

    const _grassWhiteTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
    _grassWhiteTex.needsUpdate = true;

    export const grassUniforms = {
      uTime: { value: 0 },
      uWind: { value: 0.8 },
      uSunDir: { value: new THREE.Vector3(0.52, 0.69, 0.28).normalize() },
      uSunCol: { value: new THREE.Color(0xfff1cd).multiplyScalar(2.0) },
      uHemiSky: { value: new THREE.Color(0xcfe9ff).multiplyScalar(0.62) },
      uHemiGnd: { value: new THREE.Color(0x5a7440).multiplyScalar(0.62) },
      uFogColor: { value: new THREE.Color(0xc4e6f8) },
      uFogDensity: { value: 0.0024 },
      uExposure: { value: 1.0 },
      uFocus: { value: new THREE.Vector3(0, 0, 2) },
      uPuppy: { value: new THREE.Vector3(23.2, -23.35, 1.0) },
      uPlayer: { value: new THREE.Vector3(0, 0, 0.001) },
      uMaskTex: { value: _grassWhiteTex },
      uMaskMin: { value: new THREE.Vector2(-86, -62) },
      uMaskSize: { value: new THREE.Vector2(172, 132) },
      uLodDist: { value: GRASS_LOD_DIST },
      uMaxDist: { value: GRASS_MAX_DIST },
      uPatchSize: { value: GRASS_CELL },
      uHeight: { value: GRASS_HEIGHT },
      uWidth: { value: GRASS_WIDTH },
      uRootY: { value: 0.028 },
      uShadowMap: { value: _grassWhiteTex },
      uShadowMatrix: { value: new THREE.Matrix4() },
      uShadowSize: { value: new THREE.Vector2(2048, 2048) },
      uShadowBias: { value: -0.00045 },
      uShadowOn: { value: 0 }
    };

    let proceduralGrass = null;
    export let updateProceduralGrass = null;

    (function buildProceduralGrass() {
      const segDist = (x, z, x1, z1, x2, z2) => {
        const dx = x2 - x1, dz = z2 - z1;
        const l2 = dx * dx + dz * dz || 1;
        const t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / l2));
        return Math.hypot(x - (x1 + dx * t), z - (z1 + dz * t));
      };
      const ROAD_SEGS = [
        [-5, 68, -5, -18, 4.75],
        [-5, -18, -36, -34, 3.6],
        [-5, 18, -36, 20, 3.6],
        [-5, -18, 46, -18, 4.0]
      ];
      const RECTS = [
        [-44.7, -33.3, 0.7, 35.3],        // D Block paver plaza
        [-29.8, -20.2, 4.2, 11.8],        // Chemistry Lab pad
        [-42.9, -31.1, -40.4, -29.6],     // Canteen pad
        [-61.5, -34.5, -19.0, -1.0],      // College football ground
        [1.5, 30.5, -10.5, 6.5],          // Football ground
        [3.5, 24.5, 15.0, 27.0],          // Volleyball court
        [16.0, 28.5, -38.5, -25.0]        // Bamboo grove floor
      ];
      const ELLIPSES = [
        [-5, -20, 14.9, 14.9],            // Block A paver plaza
        [-5, -24.3, 6.4, 2.9],            // Block A lawn
        [-48, 44, 11.0, 8.4],             // Pond + banks
        [32, 42, 25.0, 15.5]              // Green Swamp + shore
      ];
      const blocked = (x, z) => {
        if (x < -82 || x > 82 || z < -58 || z > 66) return true;
        for (const [x1, z1, x2, z2, hw] of ROAD_SEGS) if (segDist(x, z, x1, z1, x2, z2) < hw + 0.35) return true;
        for (const [x0, x1, z0, z1] of RECTS) if (x > x0 && x < x1 && z > z0 && z < z1) return true;
        for (const [cx, cz, rx, rz] of ELLIPSES) {
          const ex = (x - cx) / rx, ez = (z - cz) / rz;
          if (ex * ex + ez * ez < 1) return true;
        }
        for (const b of solidBoxes) if (x > b.minX - 0.55 && x < b.maxX + 0.55 && z > b.minZ - 0.55 && z < b.maxZ + 0.55) return true;
        for (const t of treeKeepouts) {
          const dx = x - t.x, dz = z - t.z, rr = t.r + 0.22;
          if (dx * dx + dz * dz < rr * rr) return true;
        }
        return false;
      };

      // ---- bake the lawn-allow mask (RGBA8, linear filtered) ---------------
      // 2 samples per metre over the walled campus; 1 = grass allowed.
      const MASK_MIN_X = -86, MASK_MIN_Z = -62, MASK_W = 172, MASK_H = 132;
      const MASK_PX_W = 344, MASK_PX_H = 264;
      const maskData = new Uint8Array(MASK_PX_W * MASK_PX_H * 4);
      let maskAllowed = 0;
      for (let iz = 0; iz < MASK_PX_H; iz++) {
        const z = MASK_MIN_Z + (iz + 0.5) / MASK_PX_H * MASK_H;
        for (let ix = 0; ix < MASK_PX_W; ix++) {
          const x = MASK_MIN_X + (ix + 0.5) / MASK_PX_W * MASK_W;
          const ok = !blocked(x, z);
          if (ok) maskAllowed++;
          const v = ok ? 255 : 0;
          const k = (iz * MASK_PX_W + ix) * 4;
          maskData[k] = v; maskData[k + 1] = v; maskData[k + 2] = v; maskData[k + 3] = 255;
        }
      }
      const maskTex = new THREE.DataTexture(maskData, MASK_PX_W, MASK_PX_H, THREE.RGBAFormat);
      maskTex.minFilter = THREE.LinearFilter;
      maskTex.magFilter = THREE.LinearFilter;
      maskTex.wrapS = THREE.ClampToEdgeWrapping;
      maskTex.wrapT = THREE.ClampToEdgeWrapping;
      maskTex.generateMipmaps = false;
      maskTex.flipY = false;
      maskTex.needsUpdate = true;
      grassUniforms.uMaskTex.value = maskTex;
      grassUniforms.uMaskMin.value.set(MASK_MIN_X, MASK_MIN_Z);
      grassUniforms.uMaskSize.value.set(MASK_W, MASK_H);

      // ---- deterministic blade offsets: one jittered grid point per blade ---
      const rnd = (() => {
        let seed = 0x9e3779b9;
        return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
      })();
      function makeOffsets(grid) {
        const arr = new Float32Array(grid * grid * 3);
        let oi = 0;
        for (let gz = 0; gz < grid; gz++) {
          for (let gx = 0; gx < grid; gx++) {
            arr[oi++] = ((gx + rnd()) / grid - 0.5) * GRASS_CELL;
            arr[oi++] = 0;
            arr[oi++] = ((gz + rnd()) / grid - 0.5) * GRASS_CELL;
          }
        }
        return arr;
      }
      const offsetsHigh = makeOffsets(GRASS_GRID);
      // Low-LOD blades are a subset of the high-LOD blade positions (same cell
      // transform in the shader), so swapping detail level never shifts a blade.
      const isLowBlade = new Uint8Array(BLADES_PER_CELL);
      const lowPick = [];
      for (let k = 0; k < GRASS_LOW_GRID; k++) {
        lowPick.push(Math.min(GRASS_GRID - 1, Math.floor((k + 0.5) * GRASS_GRID / GRASS_LOW_GRID)));
      }
      const offsetsLow = new Float32Array(LOW_BLADES_PER_CELL * 3);
      let lowOi = 0;
      for (let lz = 0; lz < GRASS_LOW_GRID; lz++) {
        for (let lx = 0; lx < GRASS_LOW_GRID; lx++) {
          const hi = (lowPick[lz] * GRASS_GRID + lowPick[lx]) * 3;
          offsetsLow[lowOi++] = offsetsHigh[hi];
          offsetsLow[lowOi++] = offsetsHigh[hi + 1];
          offsetsLow[lowOi++] = offsetsHigh[hi + 2];
          isLowBlade[lowPick[lz] * GRASS_GRID + lowPick[lx]] = 1;
        }
      }
      // Per-blade drop threshold for the crossfade band. The low-LOD subset
      // never drops (2.0); every other high blade shrinks away at its own fade.
      function makeDropThresholds(highMesh) {
        if (!highMesh) return new Float32Array(LOW_BLADES_PER_CELL).fill(2.0);
        const drops = new Float32Array(BLADES_PER_CELL).fill(2.0);
        const extra = [];
        for (let i = 0; i < BLADES_PER_CELL; i++) if (!isLowBlade[i]) extra.push(i);
        let seed = 0x51ed270b;
        const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
        for (let i = extra.length - 1; i > 0; i--) {
          const j = Math.floor(rand() * (i + 1));
          const t = extra[i]; extra[i] = extra[j]; extra[j] = t;
        }
        for (let k = 0; k < extra.length; k++) drops[extra[k]] = 0.13 + (k / extra.length) * 0.78;
        return drops;
      }
      const dropHigh = makeDropThresholds(true);
      const dropLow = makeDropThresholds(false);

      function makeBladeGeometry(segments, offsets, drops, bladeCount, singleSheet) {
        const vertsPerSide = (segments + 1) * 2;
        const totalVerts = singleSheet ? vertsPerSide : vertsPerSide * 2;
        const indices = [];
        for (let i = 0; i < segments; i++) {
          const vi = i * 2;
          indices.push(vi + 0, vi + 1, vi + 2, vi + 2, vi + 1, vi + 3);
          if (!singleSheet) {
            const fi = vertsPerSide + vi;
            indices.push(fi + 2, fi + 1, fi + 0, fi + 3, fi + 1, fi + 2);
          }
        }
        const vertIndex = new Float32Array(totalVerts);
        for (let i = 0; i < totalVerts; i++) vertIndex[i] = i;
        const geo = new THREE.InstancedBufferGeometry();
        geo.instanceCount = bladeCount;
        geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
        geo.setAttribute('aDrop', new THREE.InstancedBufferAttribute(drops, 1));
        geo.setAttribute('vertIndex', new THREE.BufferAttribute(vertIndex, 1));
        geo.setIndex(indices);
        geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), GRASS_CELL * 0.75);
        return geo;
      }

      const grassVertexShader = [
        'attribute vec3 aOffset;',
        'attribute float aDrop;',
        'attribute float vertIndex;',
        'uniform float uCellFade;',
        'uniform float uTime;',
        'uniform float uWind;',
        'uniform float uSegments;',
        'uniform float uPatchSize;',
        'uniform float uHeight;',
        'uniform float uWidth;',
        'uniform float uLodDist;',
        'uniform float uMaxDist;',
        'uniform float uRootY;',
        'uniform vec3 uFocus;',
        'uniform vec3 uPuppy;',
        'uniform vec3 uPlayer;',
        'uniform sampler2D uMaskTex;',
        'uniform vec2 uMaskMin;',
        'uniform vec2 uMaskSize;',
        'varying vec3 vGrassColor;',
        'varying vec3 vNormalW;',
        'varying vec3 vNormal2W;',
        'varying vec4 vGrassInfo;',
        'varying vec3 vWorldPos;',
        '',
        'const float G_PI = 3.14159265359;',
        'float saturate(float x) { return clamp(x, 0.0, 1.0); }',
        'float remap(float v, float inMin, float inMax, float outMin, float outMax) {',
        '  return mix(outMin, outMax, (v - inMin) / (inMax - inMin));',
        '}',
        'float easeIn(float x, float t) { return pow(max(x, 0.0), t); }',
        'float easeOut(float x, float t) { return 1.0 - pow(max(1.0 - x, 0.0), t); }',
        'float gHash12(vec2 p) {',
        '  vec3 p3 = fract(vec3(p.xyx) * 0.1031);',
        '  p3 += dot(p3, p3.yzx + 33.33);',
        '  return fract((p3.x + p3.y) * p3.z);',
        '}',
        'vec2 gHash22(vec2 p) {',
        '  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));',
        '  p3 += dot(p3, p3.yzx + 33.33);',
        '  return fract((p3.xx + p3.yz) * p3.zy);',
        '}',
        'float noise12(vec2 p) {',
        '  vec2 i = floor(p); vec2 f = fract(p);',
        '  vec2 u = f * f * (3.0 - 2.0 * f);',
        '  float a = gHash12(i);',
        '  float b = gHash12(i + vec2(1.0, 0.0));',
        '  float c = gHash12(i + vec2(0.0, 1.0));',
        '  float d = gHash12(i + vec2(1.0, 1.0));',
        '  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y) * 2.0 - 1.0;',
        '}',
        'mat3 rotateX(float theta) {',
        '  float c = cos(theta), s = sin(theta);',
        '  return mat3(vec3(1.0, 0.0, 0.0), vec3(0.0, c, -s), vec3(0.0, s, c));',
        '}',
        'mat3 rotateY(float theta) {',
        '  float c = cos(theta), s = sin(theta);',
        '  return mat3(vec3(c, 0.0, s), vec3(0.0, 1.0, 0.0), vec3(-s, 0.0, c));',
        '}',
        'mat3 rotateAxis(vec3 axis, float angle) {',
        '  axis = normalize(axis);',
        '  float s = sin(angle), c = cos(angle), oc = 1.0 - c;',
        '  return mat3(',
        '    oc * axis.x * axis.x + c,          oc * axis.x * axis.y - axis.z * s,  oc * axis.z * axis.x + axis.y * s,',
        '    oc * axis.x * axis.y + axis.z * s, oc * axis.y * axis.y + c,           oc * axis.y * axis.z - axis.x * s,',
        '    oc * axis.z * axis.x - axis.y * s, oc * axis.y * axis.z + axis.x * s,  oc * axis.z * axis.z + c',
        '  );',
        '}',
        '',
        'void main() {',
        '  // Cell-local offset, decorrelated per cell by a 90-degree turn + wrap shift.',
        '  vec3 cellOrigin = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;',
        '  vec2 cellHash = gHash22(floor(cellOrigin.xz / uPatchSize + 0.5) + 0.37);',
        '  float rotA = floor(cellHash.x * 4.0) * 1.5707963;',
        '  float cr = cos(rotA), sr = sin(rotA);',
        '  mat2 rotCell = mat2(cr, -sr, sr, cr);',
        '  vec2 local = rotCell * aOffset.xz;',
        '  vec2 shift = (cellHash.yx - 0.5) * uPatchSize;',
        '  local = mod(local + shift + uPatchSize * 0.5, uPatchSize) - uPatchSize * 0.5;',
        '  vec2 bladeXZ = cellOrigin.xz + local;',
        '',
        '  // Lawn allow-mask: roads, pads, courts, water, buildings and trunks are 0.',
        '  vec2 muv = (bladeXZ - uMaskMin) / uMaskSize;',
        '  float inMask = step(0.0, muv.x) * step(muv.x, 1.0) * step(0.0, muv.y) * step(muv.y, 1.0);',
        '  float maskV = texture2D(uMaskTex, clamp(muv, 0.0, 1.0)).r * inMask;',
        '',
        '  // Per-blade hash attributes (orientation, shade, height, lean).',
        '  vec2 hA = gHash22(bladeXZ * 0.731 + 13.17);',
        '  vec2 hB = gHash22(bladeXZ * 1.137 + 71.9);',
        '  float patchN = noise12(bladeXZ * 0.085) * 0.5 + 0.5;',
        '  float randomAngle = hA.x * 6.2831853;',
        '  float randomShade = mix(0.68, 1.15, hA.y);',
        '  float randomLean = mix(0.18, 0.68, hB.y);',
        '',
        '  // Distance LOD around the focus (orbit target or FPS camera).',
        '  float focusDist = distance(uFocus.xz, bladeXZ);',
        '  float highLODOut = smoothstep(uLodDist * 0.45, uLodDist * 0.95, focusDist);',
        '  float farFade = smoothstep(uMaxDist - 16.0, uMaxDist - 1.0, focusDist);',
        '  float keepPuppy = smoothstep(uPuppy.z * 0.22, uPuppy.z, distance(bladeXZ, uPuppy.xy));',
        '  float maskGrow = smoothstep(0.18, 0.66, maskV);',
        '  // Crossfade LOD: non-subset high blades shrink away one by one, so the',
        '  // hand-off to the low-LOD subset stays aligned and never pops.',
        '  float dropKeep = 1.0 - smoothstep(aDrop - 0.11, aDrop, uCellFade);',
        '  float randomHeight = mix(0.72, 1.40, hB.x) * (0.80 + 0.40 * patchN) * maskGrow * keepPuppy * (1.0 - farFade) * dropKeep;',
        '',
        '  // Blade vertex layout: front + back sets, 2 verts per height level.',
        '  float GRASS_SEGMENTS = uSegments;',
        '  float GRASS_VERTICES = (uSegments + 1.0) * 2.0;',
        '  float vertID = mod(vertIndex, GRASS_VERTICES);',
        '  float zSide = -(floor(vertIndex / GRASS_VERTICES) * 2.0 - 1.0);',
        '  float xSide = mod(vertID, 2.0);',
        '  float heightPercent = (vertID - xSide) / (GRASS_SEGMENTS * 2.0);',
        '',
        '  float grassTotalHeight = uHeight * randomHeight;',
        '  float grassTotalWidthHigh = easeOut(1.0 - heightPercent, 2.0);',
        '  float grassTotalWidthLow = 1.0 - heightPercent;',
        '  float randomWidth = maskGrow * keepPuppy * dropKeep;',
        '  float grassTotalWidth = uWidth * mix(grassTotalWidthHigh, grassTotalWidthLow, highLODOut) * randomWidth;',
        '  float gx = (xSide - 0.5) * grassTotalWidth;',
        '  float gy = heightPercent * grassTotalHeight;',
        '',
        '  // Wind: travelling noise field + lean animation from Quick_Grass.',
        '  float windDir = noise12(bladeXZ * 0.05 + vec2(0.05 * uTime));',
        '  float windNoiseSample = noise12(bladeXZ * 0.25 + vec2(uTime));',
        '  float windLeanAngle = remap(windNoiseSample, -1.0, 1.0, 0.25, 1.0);',
        '  windLeanAngle = easeIn(windLeanAngle, 2.0) * 1.25 * uWind;',
        '  vec3 windAxis = vec3(cos(windDir), 0.0, sin(windDir));',
        '  windLeanAngle *= heightPercent;',
        '  float leanAnimation = noise12(vec2(uTime * 0.35) + bladeXZ * 137.423) * 0.1 * uWind;',
        '  randomLean += leanAnimation;',
        '',
        '  float easedHeight = mix(easeIn(heightPercent, 1.75), 1.0, highLODOut);',
        '  float curveAmount = -randomLean * easedHeight;',
        '',
        '  float ncurve1 = -randomLean * easedHeight;',
        '  vec3 n1 = rotateX(ncurve1) * vec3(0.0, heightPercent + 0.01, 0.0);',
        '  float ncurve2 = -randomLean * easedHeight * 0.9;',
        '  vec3 n2 = rotateX(ncurve2) * vec3(0.0, (heightPercent + 0.01) * 0.9, 0.0);',
        '  vec3 ncurve = normalize(n1 - n2);',
        '',
        '  // Bend nearby blades away from the puppy and (in FPS) the player.',
        '  vec2 dPuppy = bladeXZ - uPuppy.xy;',
        '  float lPuppy = length(dPuppy);',
        '  vec2 awayPuppy = dPuppy / max(lPuppy, 1e-4);',
        '  float bendPuppy = (1.0 - smoothstep(0.80, 1.75, lPuppy)) * 0.66;',
        '  vec2 dPlayer = bladeXZ - uPlayer.xy;',
        '  float lPlayer = length(dPlayer);',
        '  vec2 awayPlayer = dPlayer / max(lPlayer, 1e-4);',
        '  float bendPlayer = uPlayer.z > 0.05 ? (1.0 - smoothstep(uPlayer.z * 0.35, uPlayer.z, lPlayer)) * 0.62 : 0.0;',
        '  vec3 pushAxisPuppy = vec3(awayPuppy.y, 0.0, -awayPuppy.x);',
        '  vec3 pushAxisPlayer = vec3(awayPlayer.y, 0.0, -awayPlayer.x);',
        '  mat3 grassMat = rotateAxis(pushAxisPlayer, bendPlayer * heightPercent) * rotateAxis(pushAxisPuppy, bendPuppy * heightPercent) * rotateAxis(windAxis, windLeanAngle) * rotateY(randomAngle);',
        '  vec3 grassFaceNormal = grassMat * vec3(0.0, 0.0, 1.0);',
        '  vec3 grassVertexNormal = vec3(0.0, -ncurve.z, ncurve.y);',
        '  vec3 grassVertexNormal1 = grassMat * (rotateY(G_PI * 0.3 * zSide) * grassVertexNormal);',
        '  vec3 grassVertexNormal2 = grassMat * (rotateY(G_PI * -0.3 * zSide) * grassVertexNormal);',
        '  grassVertexNormal1 *= zSide;',
        '  grassVertexNormal2 *= zSide;',
        '',
        '  vec3 grassVertexPosition = rotateX(curveAmount) * vec3(gx, gy, 0.0);',
        '  grassVertexPosition = grassMat * grassVertexPosition;',
        '  grassVertexPosition += vec3(local.x, 0.0, local.y);',
        '  grassVertexPosition.y += uRootY;',
        '',
        '  vec4 mvPosition = modelViewMatrix * vec4(grassVertexPosition, 1.0);',
        '  vec3 worldPosition = (modelMatrix * vec4(grassVertexPosition, 1.0)).xyz;',
        '  vec3 bladeRoot = vec3(bladeXZ.x, uRootY, bladeXZ.y);',
        '',
        '  // Edge-on blade thickening in view space (Quick_Grass hack).',
        '  vec3 viewDir = normalize(cameraPosition - bladeRoot);',
        '  vec3 viewDirXZ = normalize(vec3(viewDir.x, 0.0, viewDir.z));',
        '  vec3 faceXZ = normalize(vec3(grassFaceNormal.x, 0.0, grassFaceNormal.z));',
        '  float viewDotNormal = saturate(dot(grassFaceNormal, viewDirXZ));',
        '  float thicken = easeOut(1.0 - viewDotNormal, 4.0) * smoothstep(0.0, 0.2, viewDotNormal);',
        '  mvPosition.x += thicken * (xSide - 0.5) * grassTotalWidth * 0.5 * zSide;',
        '  gl_Position = projectionMatrix * mvPosition;',
        '',
        '  // Blade colour: dark base to sunlit yellow-green tip.',
        '  vec3 b1 = vec3(0.014, 0.068, 0.008);',
        '  vec3 b2 = vec3(0.028, 0.120, 0.014);',
        '  vec3 t1 = vec3(0.20, 0.55, 0.075);',
        '  vec3 t2 = vec3(0.52, 0.78, 0.17);',
        '  vec3 gold = vec3(0.98, 0.80, 0.24);',
        '  vec2 hC = gHash22(bladeXZ * 0.517 + 7.3);',
        '  vec3 baseColour = mix(b1, b2, hC.x);',
        '  float goldMix = clamp(0.10 + 0.30 * patchN * hC.y + 0.10 * (hA.x - 0.5), 0.0, 0.55);',
        '  vec3 tipColour = mix(mix(t1, t2, hC.y), gold, goldMix);',
        '  vec3 patchShade = vec3(mix(0.86, 1.10, patchN));',
        '  vec3 highLODColour = mix(baseColour, tipColour, easeIn(heightPercent, 3.0)) * randomShade * patchShade;',
        '  vec3 lowLODColour = mix(baseColour, tipColour, easeIn(heightPercent, 2.4)) * randomShade * patchShade * 1.12;',
        '  vGrassColor = mix(highLODColour, lowLODColour, highLODOut);',
        '',
        '  float skyFade = (1.0 - highLODOut) * 0.25;',
        '  vec3 normal1 = normalize(mix(vec3(0.0, 1.0, 0.0), grassVertexNormal1, skyFade));',
        '  vec3 normal2 = normalize(mix(vec3(0.0, 1.0, 0.0), grassVertexNormal2, skyFade));',
        '  mat3 nm = mat3(modelMatrix);',
        '  vNormalW = normalize(nm * normal1);',
        '  vNormal2W = normalize(nm * normal2);',
        '  vGrassInfo = vec4(heightPercent, highLODOut, xSide, 0.0);',
        '  vWorldPos = worldPosition;',
        '}'
      ].join('\n');

      const grassFragmentShader = [
        'uniform vec3 uSunDir;',
        'uniform vec3 uSunCol;',
        'uniform vec3 uHemiSky;',
        'uniform vec3 uHemiGnd;',
        'uniform vec3 uFogColor;',
        'uniform float uFogDensity;',
        'uniform float uExposure;',
        'uniform sampler2D uShadowMap;',
        'uniform mat4 uShadowMatrix;',
        'uniform vec2 uShadowSize;',
        'uniform float uShadowBias;',
        'uniform float uShadowOn;',
        'varying vec3 vGrassColor;',
        'varying vec3 vNormalW;',
        'varying vec3 vNormal2W;',
        'varying vec4 vGrassInfo;',
        'varying vec3 vWorldPos;',
        '',
        'float saturate(float x) { return clamp(x, 0.0, 1.0); }',
        'float unpackDepth(vec4 v) {',
        '  return dot(v, vec4(1.0 / 16777216.0, 1.0 / 65536.0, 1.0 / 256.0, 1.0)) * (255.0 / 256.0);',
        '}',
        'float grassShadow(vec3 wp) {',
        '  if (uShadowOn < 0.5) return 1.0;',
        '  vec4 sc = uShadowMatrix * vec4(wp, 1.0);',
        '  sc.xyz /= sc.w;',
        '  if (sc.x < 0.0 || sc.x > 1.0 || sc.y < 0.0 || sc.y > 1.0 || sc.z > 1.0) return 1.0;',
        '  float d = unpackDepth(texture2D(uShadowMap, sc.xy));',
        '  return step(sc.z + uShadowBias, d);',
        '}',
        'vec3 ACESFilmic(vec3 color) {',
        '  const mat3 ACESInputMat = mat3(',
        '    vec3(0.59719, 0.07600, 0.02840),',
        '    vec3(0.35458, 0.90834, 0.13383),',
        '    vec3(0.04823, 0.01566, 0.83777)',
        '  );',
        '  const mat3 ACESOutputMat = mat3(',
        '    vec3(1.60475, -0.10208, -0.00327),',
        '    vec3(-0.53108, 1.10813, -0.07276),',
        '    vec3(-0.07367, -0.00605, 1.07602)',
        '  );',
        '  color *= uExposure / 0.6;',
        '  color = ACESInputMat * color;',
        '  vec3 a = color * (color + 0.0245786) - 0.000090537;',
        '  vec3 b = color * (0.983729 * color + 0.4329510) + 0.238081;',
        '  color = ACESOutputMat * (a / b);',
        '  return clamp(color, 0.0, 1.0);',
        '}',
        'vec3 linearToSRGB(vec3 c) {',
        '  return mix(pow(c, vec3(0.41666)) * 1.055 - vec3(0.055), c * 12.92, step(c, vec3(0.0031308)));',
        '}',
        '',
        'void main() {',
        '  float heightPercent = vGrassInfo.x;',
        '  float highLODOut = vGrassInfo.y;',
        '  float xSide = vGrassInfo.z;',
        '  vec3 N = normalize(mix(vNormalW, vNormal2W, xSide));',
        '  vec3 L = normalize(uSunDir);',
        '  vec3 V = normalize(cameraPosition - vWorldPos);',
        '',
        '  float ao = mix(0.24, 1.0, pow(heightPercent, 1.55));',
        '  vec3 albedo = vGrassColor * ao;',
        '',
        '  // Wrapped diffuse + translucent backscatter, after Quick_Grass.',
        '  float wrap = 0.5;',
        '  float dotNL = saturate((dot(N, L) + wrap) / (1.0 + wrap));',
        '  float backLight = saturate((dot(V, -L) + wrap) / (1.0 + wrap));',
        '  float scatter = pow(backLight, 1.15) * 0.72 * mix(0.45, 1.25, heightPercent);',
        '  float shadow = grassShadow(vWorldPos);',
        '  const float INV_PI = 0.3183099;',
        '  vec3 direct = uSunCol * (dotNL + scatter) * albedo * INV_PI * shadow * 1.35;',
        '  float hemiW = N.y * 0.5 + 0.5;',
        '  vec3 ambient = mix(uHemiGnd, uHemiSky, hemiW) * albedo * (INV_PI * 1.45);',
        '  vec3 tipGlow = uSunCol * albedo * vec3(0.10, 0.085, 0.028) * pow(heightPercent, 2.6) * (0.35 + 0.65 * shadow);',
        '  vec3 col = direct + ambient + tipGlow;',
        '',
        '  float fogDist = length(cameraPosition - vWorldPos);',
        '  float fogF = 1.0 - exp(-uFogDensity * uFogDensity * fogDist * fogDist);',
        '  col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));',
        '  col = ACESFilmic(col);',
        '  gl_FragColor = vec4(linearToSRGB(col), 1.0);',
        '}'
      ].join('\n');

      const geoHigh = makeBladeGeometry(GRASS_SEGMENTS_HIGH, offsetsHigh, dropHigh, BLADES_PER_CELL, false);
      const geoLow = makeBladeGeometry(GRASS_SEGMENTS_LOW, offsetsLow, dropLow, LOW_BLADES_PER_CELL, true);
      const matHigh = new THREE.ShaderMaterial({
        uniforms: Object.assign({ uSegments: { value: GRASS_SEGMENTS_HIGH }, uCellFade: { value: 0 } }, grassUniforms),
        vertexShader: grassVertexShader,
        fragmentShader: grassFragmentShader,
        side: THREE.FrontSide,
        depthTest: true,
        depthWrite: true,
        toneMapped: false
      });
      const matLow = new THREE.ShaderMaterial({
        uniforms: Object.assign({ uSegments: { value: GRASS_SEGMENTS_LOW }, uCellFade: { value: 0 } }, grassUniforms),
        vertexShader: grassVertexShader,
        fragmentShader: grassFragmentShader,
        side: THREE.DoubleSide,
        depthTest: true,
        depthWrite: true,
        toneMapped: false
      });

      const grassGroup = new THREE.Group();
      grassGroup.name = 'ProceduralLawnGrass';
      campus.add(grassGroup);
      proceduralGrass = grassGroup;

      // ---- per-cell mesh pool, frustum + distance culled every frame --------
      const cellPool = new Map();
      const activeMeshes = new Set();
      const _frustum = new THREE.Frustum();
      const _projScreen = new THREE.Matrix4();
      const _cellBox = new THREE.Box3();
      const _active = [];
      const grassStats = { cells: 0, high: 0, low: 0, blend: 0, blades: 0, tris: 0 };
      const GRASS_LOD_BAND = 5.2;                     // metres of smooth high<->low crossfade
      const GRASS_LOD_INNER = GRASS_LOD_DIST - GRASS_LOD_BAND * 0.5;
      const GRASS_LOD_OUTER = GRASS_LOD_DIST + GRASS_LOD_BAND * 0.5;

      function getCellMeshes(key) {
        let rec = cellPool.get(key);
        if (!rec) {
          const high = new THREE.Mesh(geoHigh, matHigh);
          high.name = 'GrassCellH_' + key;
          high.castShadow = false; high.receiveShadow = false; high.frustumCulled = false;
          high.visible = false;
          high.onBeforeRender = function () {
            matHigh.uniforms.uCellFade.value = high.userData.lodFade || 0;
            matHigh.uniformsNeedUpdate = true;
          };
          const low = new THREE.Mesh(geoLow, matLow);
          low.name = 'GrassCellL_' + key;
          low.castShadow = false; low.receiveShadow = false; low.frustumCulled = false;
          low.visible = false;
          grassGroup.add(high); grassGroup.add(low);
          rec = { high, low };
          cellPool.set(key, rec);
        }
        return rec;
      }

      updateProceduralGrass = function () {
        if (typeof puppyLabOpen !== 'undefined' && puppyLabOpen) {
          if (activeMeshes.size) { activeMeshes.forEach(m => { m.visible = false; }); activeMeshes.clear(); }
          grassStats.cells = 0; grassStats.high = 0; grassStats.low = 0; grassStats.blend = 0; grassStats.blades = 0; grassStats.tris = 0;
          return;
        }
        const focus = grassUniforms.uFocus.value;
        const maxD = GRASS_MAX_DIST, maxD2 = maxD * maxD;
        camera.updateMatrixWorld();
        _projScreen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        _frustum.setFromProjectionMatrix(_projScreen);
        const R = Math.ceil(maxD / GRASS_CELL) + 1;
        const baseGX = Math.round(focus.x / GRASS_CELL);
        const baseGZ = Math.round(focus.z / GRASS_CELL);
        let visibleCount = 0, highCount = 0, lowCount = 0, blendCount = 0;
        _active.length = 0;
        const half = GRASS_CELL * 0.5;
        for (let dz = -R; dz <= R; dz++) {
          const gz = baseGZ + dz, cz = gz * GRASS_CELL;
          const zGap = Math.max(Math.abs(focus.z - cz) - half, 0);
          if (zGap > maxD) continue;
          for (let dx = -R; dx <= R; dx++) {
            const gx = baseGX + dx, cx = gx * GRASS_CELL;
            const xGap = Math.max(Math.abs(focus.x - cx) - half, 0);
            if (xGap * xGap + zGap * zGap > maxD2) continue;
            _cellBox.min.set(cx - half, -0.1, cz - half);
            _cellBox.max.set(cx + half, 2.6, cz + half);
            if (!_frustum.intersectsBox(_cellBox)) continue;
            // Nearest-point distance from focus to the cell rect: stable across
            // the whole cell, unlike centre distance (which caused ring pops).
            const gap = Math.hypot(xGap, zGap);
            const key = gx + ',' + gz;
            const rec = getCellMeshes(key);
            let drawHigh = false, drawLow = false, highFade = 0;
            if (gap <= GRASS_LOD_INNER) {
              drawHigh = true;
            } else if (gap >= GRASS_LOD_OUTER) {
              drawLow = true;
            } else {
              // Crossfade band: low subset is already present (coincident with
              // its high twins) while the extra high blades shrink away.
              highFade = (gap - GRASS_LOD_INNER) / (GRASS_LOD_OUTER - GRASS_LOD_INNER);
              highFade = highFade * highFade * (3 - 2 * highFade);
              drawHigh = highFade < 0.999;
              drawLow = true;
            }
            rec.high.position.set(cx, 0, cz);
            rec.low.position.set(cx, 0, cz);
            if (drawHigh) {
              rec.high.userData.lodFade = highFade;
              rec.high.visible = true;
              _active.push(rec.high);
              highCount++;
              if (drawLow) blendCount++;
            } else {
              rec.high.visible = false;
            }
            if (drawLow) {
              rec.low.visible = true;
              _active.push(rec.low);
              lowCount++;
            } else {
              rec.low.visible = false;
            }
            visibleCount++;
          }
        }
        for (const m of activeMeshes) {
          if (_active.indexOf(m) < 0) m.visible = false;
        }
        activeMeshes.clear();
        for (const m of _active) activeMeshes.add(m);
        grassStats.cells = visibleCount;
        grassStats.high = highCount;
        grassStats.low = lowCount;
        grassStats.blend = blendCount;
        grassStats.blades = highCount * BLADES_PER_CELL + lowCount * LOW_BLADES_PER_CELL;
        grassStats.tris = highCount * BLADES_PER_CELL * (GRASS_SEGMENTS_HIGH * 4) + lowCount * LOW_BLADES_PER_CELL * (GRASS_SEGMENTS_LOW * 2);
      };

      window.__campusGrass = {
        mesh: grassGroup,
        uniforms: grassUniforms,
        count: BLADES_PER_CELL,
        grid: GRASS_GRID,
        lowCount: LOW_BLADES_PER_CELL,
        lowGrid: GRASS_LOW_GRID,
        cell: GRASS_CELL,
        lodDist: GRASS_LOD_DIST,
        lodBand: GRASS_LOD_BAND,
        maxDist: GRASS_MAX_DIST,
        stats: grassStats,
        maskTexture: maskTex,
        maskAllowed,
        blocks: { roads: ROAD_SEGS.length, rects: RECTS.length, ellipses: ELLIPSES.length, trees: treeKeepouts.length }
      };
    })();


