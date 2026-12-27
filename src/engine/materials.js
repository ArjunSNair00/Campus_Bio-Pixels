// Shared PBR materials built from the procedural textures.
// Extracted from the original single-file campus application.

import { createAsphaltTex, createBambooTex, createBarkTex, createClayTileTex, createConcreteTex, createCourtTex, createFoliageTex, createGrassTex, createMetalRoofTex, createPaverTex, createPlasterTex, createReedTex, createTurfTex, createWindowTex, createWoodTex } from './textures.js';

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

    export const matWall = new THREE.MeshStandardMaterial({ map: plasterA.map, bumpMap: plasterA.bumpMap, bumpScale: 0.06, roughness: 0.9, metalness: 0.02 });
    export const matPavWall = new THREE.MeshStandardMaterial({ map: plasterPav.map, bumpMap: plasterPav.bumpMap, bumpScale: 0.055, roughness: 0.88, metalness: 0.02 });
    export const matCol = new THREE.MeshStandardMaterial({ map: plasterPav.map, bumpMap: plasterPav.bumpMap, bumpScale: 0.035, color: 0xfbf1e2, roughness: 0.8, metalness: 0.02 });
    export const matOrangePlinth = new THREE.MeshStandardMaterial({ color: 0xc96a28, roughness: 0.8, metalness: 0.04 });
    export const matWhiteTrim = new THREE.MeshStandardMaterial({ map: plasterPav.map, bumpMap: plasterPav.bumpMap, bumpScale: 0.022, color: 0xf4f1ea, roughness: 0.62, metalness: 0.04 });
    export const matMetalRoof = new THREE.MeshStandardMaterial({ map: metalRoofTex.map, bumpMap: metalRoofTex.bumpMap, bumpScale: 0.05, color: 0xd6dde2, roughness: 0.4, metalness: 0.45 });
    const flatRoofMap = metalRoofTex.map.clone(); flatRoofMap.needsUpdate = true; flatRoofMap.repeat.set(4.5, 1.15);
    const flatRoofBump = metalRoofTex.bumpMap.clone(); flatRoofBump.needsUpdate = true; flatRoofBump.repeat.set(4.5, 1.15);
    export const matFlatRoof = new THREE.MeshStandardMaterial({ map: flatRoofMap, bumpMap: flatRoofBump, bumpScale: 0.06, color: 0xaeb6ba, roughness: 0.52, metalness: 0.38 });
    export const matClayRoof = new THREE.MeshStandardMaterial({ map: tileMain.map, bumpMap: tileMain.bumpMap, bumpScale: 0.2, roughness: 0.78, metalness: 0.04, side: THREE.DoubleSide });
    export const matAwningRoof = new THREE.MeshStandardMaterial({ map: tileAwning.map, bumpMap: tileAwning.bumpMap, bumpScale: 0.16, roughness: 0.76, metalness: 0.04, side: THREE.DoubleSide });
    export const matCupolaRoof = new THREE.MeshStandardMaterial({ map: tileCupola.map, bumpMap: tileCupola.bumpMap, bumpScale: 0.16, roughness: 0.78, metalness: 0.04, side: THREE.DoubleSide });
    export const matDarkWood = new THREE.MeshStandardMaterial({ map: woodTex.map, bumpMap: woodTex.bumpMap, bumpScale: 0.04, color: 0xd9ad84, roughness: 0.48, metalness: 0.04 });
    export const matGlass = new THREE.MeshStandardMaterial({ map: windowTex.map, emissiveMap: windowTex.emissiveMap, emissive: 0xffdca8, emissiveIntensity: 0.03, roughness: 0.16, metalness: 0.35, envMapIntensity: 1.15 });
    export const matRecessed = new THREE.MeshStandardMaterial({ color: 0x201b18, roughness: 0.94, metalness: 0.02 });
    export const matConcrete = new THREE.MeshStandardMaterial({ map: concreteTex.map, bumpMap: concreteTex.bumpMap, bumpScale: 0.07, color: 0xe2d3c0, roughness: 0.92, metalness: 0.02 });
    export const matPaver = new THREE.MeshStandardMaterial({ map: paverTex.map, bumpMap: paverTex.bumpMap, bumpScale: 0.1, roughness: 0.86, metalness: 0.02 });
    export const matAsphalt = new THREE.MeshStandardMaterial({ map: asphaltTex.map, bumpMap: asphaltTex.bumpMap, bumpScale: 0.08, roughness: 0.82, metalness: 0.02 });
    export const matPole = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.6 });
    export const matWater = new THREE.MeshStandardMaterial({ color: 0x123f46, roughness: 0.05, metalness: 0.85, transparent: true, opacity: 0.92 });
    export const matTurf = new THREE.MeshStandardMaterial({ map: turfTex.map, bumpMap: turfTex.bumpMap, bumpScale: 0.05, color: 0x7f9a68, roughness: 0.95, metalness: 0.0, envMapIntensity: 0.35 });
    export const matCourt = new THREE.MeshStandardMaterial({ map: courtTex.map, bumpMap: courtTex.bumpMap, bumpScale: 0.05, roughness: 0.9, metalness: 0.0 });

