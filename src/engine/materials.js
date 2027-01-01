// Shared PBR materials built from the procedural textures.
// Extracted from the original single-file campus application.

import { cekMat } from './cekShader.js';
import { createAsphaltTex, createBambooTex, createBarkTex, createClayTileTex, createConcreteTex, createCourtTex, createFoliageTex, createGrassTex, createMetalRoofTex, createPaverTex, createPlasterTex, createReedTex, createTurfTex, createWindowTex, createWoodTex } from './textures.js';
import { recycleHmrModule, registerHmrModule, disposeMaterials } from './hmrState.js';

recycleHmrModule('Materials');

    // =========================================================================
    // 4. SHARED PBR MATERIALS
    // =========================================================================
    const plasterA = createPlasterTex('#ecd4b8', 24);
    const plasterPav = createPlasterTex('#f0dcc0', 22);
    const tileMain = createClayTileTex(6, 3.5);
    const tileAwning = createClayTileTex(3, 1.2);
    const tileCupola = createClayTileTex(3, 1.5);
    const paverTex = createPaverTex();
    const asphaltTex = createAsphaltTex();
    export const grassTex = createGrassTex(32, 30);
    const concreteTex = createConcreteTex();
    const woodTex = createWoodTex();
    const metalRoofTex = createMetalRoofTex();
    const windowTex = createWindowTex();
    export const barkTex = createBarkTex();
    export const foliageTex = createFoliageTex();
    export const reedTex = createReedTex();
    export const bambooTex = createBambooTex();
    const turfTex = createTurfTex();
    const courtTex = createCourtTex();
    turfTex.map.repeat.set(2, 1); turfTex.bumpMap.repeat.set(2, 1);
    courtTex.map.repeat.set(2, 2); courtTex.bumpMap.repeat.set(2, 2);
    // Compound wall reuses the weathered concrete tiling with a wide repeat.
    export const wallConcMap = concreteTex.map.clone(); wallConcMap.needsUpdate = true; wallConcMap.repeat.set(26, 1.4);
    export const wallConcBump = concreteTex.bumpMap.clone(); wallConcBump.needsUpdate = true; wallConcBump.repeat.set(26, 1.4);

    export const matWall = cekMat({ map: plasterA.map });
    export const matPavWall = cekMat({ map: plasterPav.map });
    export const matCol = cekMat({ map: plasterPav.map, color: 0xfbf1e2 });
    export const matOrangePlinth = cekMat({ color: 0xc96a28 });
    export const matWhiteTrim = cekMat({ map: plasterPav.map, color: 0xf4f1ea });
    export const matMetalRoof = cekMat({ map: metalRoofTex.map, color: 0xa8b4bb });
    const flatRoofMap = metalRoofTex.map.clone(); flatRoofMap.needsUpdate = true; flatRoofMap.repeat.set(4.5, 1.15);
    const flatRoofBump = metalRoofTex.bumpMap.clone(); flatRoofBump.needsUpdate = true; flatRoofBump.repeat.set(4.5, 1.15);
    export const matFlatRoof = cekMat({ map: flatRoofMap, color: 0x7e8a90 });
    export const matClayRoof = cekMat({ map: tileMain.map, side: THREE.DoubleSide });
    export const matAwningRoof = cekMat({ map: tileAwning.map, side: THREE.DoubleSide });
    export const matCupolaRoof = cekMat({ map: tileCupola.map, side: THREE.DoubleSide });
    export const matDarkWood = cekMat({ map: woodTex.map, color: 0xd9ad84 });
    export const matGlass = cekMat({ map: windowTex.map, emissiveMap: windowTex.emissiveMap, emissiveIntensity: 0.03 });
    export const matRecessed = cekMat({ color: 0x201b18 });
    export const matConcrete = cekMat({ map: concreteTex.map, color: 0xe2d3c0 });
    export const matPaver = cekMat({ map: paverTex.map });
    export const matAsphalt = cekMat({ map: asphaltTex.map });
    export const matPole = cekMat({ color: 0xe2e8f0 });
    export const matWater = new THREE.MeshStandardMaterial({ color: 0x123f46, roughness: 0.05, metalness: 0.85, transparent: true, opacity: 0.92 });
    export const matTurf = cekMat({ map: turfTex.map, color: 0x7f9a68 });
    export const matCourt = cekMat({ map: courtTex.map });

    // ──────────────── HMR disposal ────────────────
    // Exported texture containers built by textures.js ({ map, bumpMap } / { map })
    // plus the wallConc* clones this module created. The container objects have no
    // dispose() of their own; their inner textures are tracked/disposed here (and are
    // also tracked by the Textures module — double dispose is harmless in three r128).
    function dispose() {
      const textures = [];
      const containers = [grassTex, barkTex, foliageTex, reedTex, bambooTex];
      for (const c of containers) {
        if (!c) continue;
        for (const k of Object.keys(c)) {
          try { const t = c[k]; if (t && t.isTexture) textures.push(t); } catch (err) {}
        }
      }
      for (const t of [wallConcMap, wallConcBump]) {
        try { if (t && t.isTexture) textures.push(t); } catch (err) {}
      }
      const materials = [
        matWall, matPavWall, matCol, matOrangePlinth, matWhiteTrim,
        matMetalRoof, matFlatRoof, matClayRoof, matAwningRoof, matCupolaRoof,
        matDarkWood, matGlass, matRecessed, matConcrete, matPaver, matAsphalt,
        matPole, matWater, matTurf, matCourt,
      ];
      try { disposeMaterials(materials.filter(m => m && typeof m.dispose === 'function')); } catch (err) {}
      const seen = new Set(textures);
      for (const t of seen) { try { t.dispose(); } catch (err) {} }
    }

    registerHmrModule('Materials', { dispose, sharedUniforms: null });
