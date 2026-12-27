// Campus geometry: ground, roads, buildings, pond, swamp and trees.
// Extracted from the original single-file campus application.

import { bambooTex, barkTex, foliageTex, grassTex, matAsphalt, matAwningRoof, matClayRoof, matCol, matConcrete, matCourt, matCupolaRoof, matDarkWood, matFlatRoof, matGlass, matMetalRoof, matOrangePlinth, matPavWall, matPaver, matPole, matRecessed, matTurf, matWall, matWater, matWhiteTrim, reedTex, wallConcBump, wallConcMap } from './materials.js';
import { scene } from './renderer.js';
import { createGrassTex, createSignboardTex } from './textures.js';

    // =========================================================================
    // 5. GEOMETRY HELPERS & COLLISION / WALKABLE ZONES
    // =========================================================================
    export const solidBoxes = [];
    export const walkableZones = [];

    function registerSolid(cx, cy, cz, w, h, d) {
      solidBoxes.push({
        minX: cx - w / 2, maxX: cx + w / 2,
        minY: cy - h / 2, maxY: cy + h / 2,
        minZ: cz - d / 2, maxZ: cz + d / 2
      });
    }

    export const destructibles = [];
    function markDestructible(mesh, hp = 1) {
      mesh.userData.destructible = true;
      mesh.userData.hp = hp;
      mesh.userData.maxHp = hp;
      destructibles.push(mesh);
      return mesh;
    }

    function addBox(parent, w, h, d, x, y, z, mat, cast = true, receive = true) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = cast; m.receiveShadow = receive;
      parent.add(m);
      if (parent !== campus || y > 0.25) markDestructible(m, w * h * d > 80 ? 2 : 1);
      return m;
    }

    // Scale a box/plane's 0..1 UVs to a real-world tiling density (su x sv).
    function scaleBoxUV(mesh, su, sv) {
      const uv = mesh.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
      uv.needsUpdate = true;
    }

    function addCol(parent, rt, rb, h, x, y, z, mat = matCol) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 18), mat);
      m.position.set(x, y, z);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      markDestructible(m, 1);
      return m;
    }

    function createAwning(w, d, dropY, mat = matAwningRoof) {
      const g = new THREE.Group();
      const len = Math.sqrt(d * d + dropY * dropY);
      const ang = Math.atan2(dropY, d);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, len), mat);
      slab.rotation.x = ang;
      slab.position.set(0, -dropY / 2, d / 2);
      slab.castShadow = true; slab.receiveShadow = true;
      g.add(slab); markDestructible(slab, 1);
      addBox(g, w + 0.04, 0.09, 0.06, 0, -dropY, d, matWhiteTrim);
      return g;
    }

    function createPavilionWindow(w = 1.85, h = 1.45) {
      const g = new THREE.Group();
      addBox(g, w, h, 0.14, 0, 0, 0, matDarkWood);
      addBox(g, w - 0.16, h - 0.16, 0.06, 0, 0, 0.02, matGlass, false, false);
      addBox(g, 0.07, h - 0.1, 0.16, -w / 6, 0, 0.01, matDarkWood);
      addBox(g, 0.07, h - 0.1, 0.16, w / 6, 0, 0.01, matDarkWood);
      const ch = createAwning(w + 0.4, 0.55, 0.22, matAwningRoof);
      ch.position.set(0, h / 2 + 0.22, 0.04);
      g.add(ch);
      [-w * 0.38, w * 0.38].forEach(bx => addBox(g, 0.08, 0.26, 0.36, bx, h / 2 + 0.02, 0.22, matWall));
      return g;
    }

    // =========================================================================
    // 6. CAMPUS GROUND, ALIGNED ROADS & COMPOUND WALL
    // =========================================================================
    export const campus = new THREE.Group();
    scene.add(campus);

    const grassTerrain = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 240),
      new THREE.MeshStandardMaterial({ color: 0x4b5638, map: grassTex.map, bumpMap: grassTex.bumpMap, bumpScale: 0.08, roughness: 0.95, metalness: 0.0 })
    );
    grassTerrain.rotation.x = -Math.PI / 2;
    grassTerrain.receiveShadow = true;
    campus.add(grassTerrain);

    // Perimeter Compound Wall (X: -84..+84, Z: -60..+68) with centered South Gate at X = -5
    const matCompoundWall = new THREE.MeshStandardMaterial({ map: wallConcMap, bumpMap: wallConcBump, bumpScale: 0.06, color: 0xf0e2d0, roughness: 0.9, metalness: 0.02 });
    addBox(campus, 168, 2.2, 0.45, 0, 1.1, -60, matCompoundWall);
    addBox(campus, 0.45, 2.2, 128, 84, 1.1, 4, matCompoundWall);
    addBox(campus, 0.45, 2.2, 128, -84, 1.1, 4, matCompoundWall);
    addBox(campus, 74, 2.2, 0.45, -47, 1.1, 68, matCompoundWall);
    addBox(campus, 84, 2.2, 0.45, 42, 1.1, 68, matCompoundWall);
    [-10, 0].forEach(gx => {
      addBox(campus, 1.1, 3.4, 1.1, gx, 1.7, 68, matWall);
      addBox(campus, 1.35, 0.3, 1.35, gx, 3.5, 68, matOrangePlinth);
    });

    function addRoadSegment(x1, z1, x2, z2, width = 7.0) {
      const dx = x2 - x1, dz = z2 - z1;
      const len = Math.sqrt(dx * dx + dz * dz);
      const ang = Math.atan2(dx, dz);
      const g = new THREE.Group();
      g.position.set((x1 + x2) / 2, 0.03, (z1 + z2) / 2);
      g.rotation.y = ang;
      const roadMesh = addBox(g, width, 0.06, len, 0, 0, 0, matAsphalt, false, true);
      scaleBoxUV(roadMesh, width / 4.2, len / 4.2);
      const curbL = addBox(g, 0.25, 0.12, len, -width / 2 - 0.12, 0.03, 0, matConcrete, false, true);
      scaleBoxUV(curbL, 0.55, len / 2.4);
      const curbR = addBox(g, 0.25, 0.12, len, width / 2 + 0.12, 0.03, 0, matConcrete, false, true);
      scaleBoxUV(curbR, 0.55, len / 2.4);
      for (let d = -len / 2 + 1.5; d < len / 2 - 1; d += 3.5) {
        addBox(g, 0.18, 0.07, 1.6, 0, 0.01, d, matWhiteTrim, false, false);
      }
      campus.add(g);
    }

    // Main Entrance Road: STRAIGHT North-South centered directly on Block A (X = -5)!
    addRoadSegment(-5, 68, -5, -18, 7.6);
    // Branch West to D Block & Canteen
    addRoadSegment(-5, -18, -36, -34, 5.4);
    addRoadSegment(-5, 18, -36, 20, 5.4);
    // Branch East to Football Ground, C Block & B Block
    addRoadSegment(-5, -18, 46, -18, 6.2);

    // Paver Courtyard in front of Block A
    const plazaA = new THREE.Mesh(new THREE.CircleGeometry(14, 32), matPaver);
    plazaA.rotation.x = -Math.PI / 2;
    plazaA.position.set(-5, 0.04, -20);
    plazaA.receiveShadow = true;
    campus.add(plazaA);

    export const streetLampLights = [];
    [[-9.5, 48], [-9.5, 24], [-9.5, 0], [14, -21.5], [34, -21.5]].forEach(([lx, lz]) => {
      addCol(campus, 0.06, 0.09, 5.2, lx, 2.6, lz, matPole);
      addBox(campus, 0.7, 0.12, 0.24, lx + 0.3, 5.2, lz, matPole);
      const sl = new THREE.PointLight(0xffdfb0, 0, 18, 1.8);
      sl.position.set(lx + 0.4, 4.9, lz);
      scene.add(sl);
      streetLampLights.push(sl);
    });

    // =========================================================================
    // 7. MAIN AVENUE (BLOCK A - CS) WITH WALKABLE CENTRAL STAIRCASE & FLOORS
    // =========================================================================
    const blockA = new THREE.Group();
    export const AX = -5, AZ = -32;
    blockA.position.set(AX, 0, AZ);
    campus.add(blockA);

    const wingW = 36, wingD = 9, floorH = 3.55, totalH = floorH * 3;
    addBox(blockA, wingW + 0.6, 0.36, wingD + 0.5, 0, 0.18, -5.5, matConcrete);
    // Foundation slab: block grass from rendering through Block A's floor.
    registerSolid(AX, 0.18, AZ - 5.5, wingW + 0.6, 0.36, wingD + 0.5);

    // Rear core split around Central Stairwell (X = -3.2..+3.2)
    addBox(blockA, 14.8, totalH, 6.8, -10.6, 0.36 + totalH / 2, -6.6, matWall);
    addBox(blockA, 14.8, totalH, 6.8, 10.6, 0.36 + totalH / 2, -6.6, matWall);
    addBox(blockA, 6.8, totalH, 0.4, 0, 0.36 + totalH / 2, -9.8, matWall);
    addBox(blockA, 0.28, totalH, 6.8, -3.2, 0.36 + totalH / 2, -6.6, matWall);
    addBox(blockA, 0.28, totalH, 6.8, 3.2, 0.36 + totalH / 2, -6.6, matWall);

    // Clean AABB collisions for Block A rear cores & stairwell back wall
    registerSolid(AX - 10.6, 5.5, AZ - 6.6, 14.8, 11, 6.8);
    registerSolid(AX + 10.6, 5.5, AZ - 6.6, 14.8, 11, 6.8);
    registerSolid(AX, 5.5, AZ - 9.8, 6.8, 11, 0.6);

    // Walkable Verandas on Ground, Floor 1, Floor 2
    [0.36, 0.36 + floorH, 0.36 + floorH * 2].forEach((fy, flIdx) => {
      addBox(blockA, wingW + 0.2, 0.24, 2.6, 0, fy - 0.12, -2.1, matWall);
      walkableZones.push({
        minX: AX - 17.6, maxX: AX + 17.6,
        minZ: AZ - 3.3, maxZ: AZ - 1.1,
        getY: () => fy,
        name: flIdx === 0 ? 'Block A · Ground Veranda' : `Block A · Floor ${flIdx} Veranda`
      });
      // Safety parapet collision on Floor 1 & Floor 2 front edge so player doesn't fall off
      if (flIdx > 0) {
        registerSolid(AX - 11.8, fy + 0.6, AZ - 1.0, 12.2, 1.2, 0.3);
        registerSolid(AX + 11.8, fy + 0.6, AZ - 1.0, 12.2, 1.2, 0.3);
        registerSolid(AX, fy + 0.6, AZ - 1.0, 11.4, 1.2, 0.3);
      }
    });
    addBox(blockA, wingW + 0.7, 0.2, 2.8, 0, 0.36 + totalH, -2.1, matWhiteTrim);

    [-18, -12, -6, 0, 6, 12, 18].forEach(cx => {
      addCol(blockA, 0.2, 0.22, totalH, cx, 0.36 + totalH / 2, -1.05);
      addBox(blockA, 0.54, 0.22, 0.54, cx, 0.45, -1.05, matOrangePlinth);
    });

    [-15, -9, -3, 3, 9, 15].forEach(bx => {
      if (Math.abs(bx) > 4) {
        addBox(blockA, 2.4, 1.5, 0.1, bx - 1.3, 0.36 + 1.8, -3.15, matGlass, false, false);
        addBox(blockA, 2.4, 1.5, 0.1, bx + 1.3, 0.36 + 1.8, -3.15, matGlass, false, false);
        addBox(blockA, 2.2, 1.4, 0.1, bx - 1.3, 0.36 + floorH + 1.9, -3.15, matGlass, false, false);
        addBox(blockA, 2.2, 1.4, 0.1, bx + 1.3, 0.36 + floorH + 1.9, -3.15, matGlass, false, false);
        addBox(blockA, 2.2, 1.2, 0.1, bx - 1.3, 0.36 + floorH * 2 + 2.1, -3.15, matGlass, false, false);
        addBox(blockA, 2.2, 1.2, 0.1, bx + 1.3, 0.36 + floorH * 2 + 2.1, -3.15, matGlass, false, false);
      }
    });

    [-15, -9, 9, 15].forEach(bx => {
      const r1 = 0.36 + floorH;
      addBox(blockA, 5.6, 0.38, 0.18, bx, r1 + 0.19, -1.05, matWall);
      addBox(blockA, 5.6, 0.18, 0.22, bx, r1 + 0.98, -1.05, matWall);
      for (let s = -2.4; s <= 2.4; s += 0.4) addBox(blockA, 0.16, 0.56, 0.14, bx + s, r1 + 0.62, -1.05, matWall);
      const r2 = 0.36 + floorH * 2;
      addBox(blockA, 5.6, 0.95, 0.18, bx, r2 + 0.48, -1.05, matWall);
      const gAw = createAwning(5.5, 0.85, 0.32); gAw.position.set(bx, 0.36 + 2.85, -1.0); blockA.add(gAw);
    });

    const rBaseY = 0.36 + totalH + 0.12, rPeakY = rBaseY + 2.1, rHalfD = 5.1;
    const gShape = new THREE.Shape();
    gShape.moveTo(-rHalfD, 0); gShape.lineTo(rHalfD, 0); gShape.lineTo(0, 2.1); gShape.closePath();
    const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: wingW + 1.2, bevelEnabled: false });
    gGeo.rotateY(Math.PI / 2);
    const gRoof = new THREE.Mesh(gGeo, matMetalRoof);
    gRoof.position.set(-(wingW + 1.2) / 2, rBaseY, -5.5);
    gRoof.castShadow = true; gRoof.receiveShadow = true;
    blockA.add(gRoof); markDestructible(gRoof, 2);
    addBox(blockA, wingW + 1.3, 0.18, 0.22, 0, rPeakY + 0.04, -5.5, matWhiteTrim);

    // Central Walkable Staircase (Ground -> Floor 1 -> Floor 2)
    function buildStairFlight(xCenter, zStart, zEnd, yStart, yEnd, steps = 10) {
      const dz = (zEnd - zStart) / steps;
      const dy = (yEnd - yStart) / steps;
      for (let i = 0; i < steps; i++) {
        const sy = yStart + dy * (i + 0.5);
        const sz = zStart + dz * (i + 0.5);
        addBox(blockA, 2.3, dy + 0.06, Math.abs(dz) + 0.04, xCenter, sy - 0.03, sz, matConcrete);
      }
      addBox(blockA, 0.08, 0.9, Math.abs(zEnd - zStart), xCenter - 1.1, (yStart + yEnd) / 2 + 0.45, (zStart + zEnd) / 2, matDarkWood);
      addBox(blockA, 0.08, 0.9, Math.abs(zEnd - zStart), xCenter + 1.1, (yStart + yEnd) / 2 + 0.45, (zStart + zEnd) / 2, matDarkWood);

      const minZ = Math.min(zStart, zEnd), maxZ = Math.max(zStart, zEnd);
      walkableZones.push({
        minX: AX + xCenter - 1.2, maxX: AX + xCenter + 1.2,
        minZ: AZ + minZ, maxZ: AZ + maxZ,
        getY: (wx, wz) => {
          const localZ = wz - AZ;
          const t = (localZ - zStart) / (zEnd - zStart);
          return yStart + Math.max(0, Math.min(1, t)) * (yEnd - yStart);
        },
        name: 'Block A · Central Staircase'
      });
    }

    buildStairFlight(-1.35, -3.3, -7.8, 0.36, 2.14, 10);
    addBox(blockA, 5.6, 0.22, 1.8, 0, 2.03, -8.7, matConcrete);
    walkableZones.push({ minX: AX - 2.8, maxX: AX + 2.8, minZ: AZ - 9.6, maxZ: AZ - 7.8, getY: () => 2.14, name: 'Block A · Stair Landing 1' });
    buildStairFlight(1.35, -7.8, -3.3, 2.14, 3.91, 10);

    buildStairFlight(-1.35, -3.3, -7.8, 3.91, 5.68, 10);
    addBox(blockA, 5.6, 0.22, 1.8, 0, 5.57, -8.7, matConcrete);
    walkableZones.push({ minX: AX - 2.8, maxX: AX + 2.8, minZ: AZ - 9.6, maxZ: AZ - 7.8, getY: () => 5.68, name: 'Block A · Stair Landing 2' });
    buildStairFlight(1.35, -7.8, -3.3, 5.68, 7.46, 10);

    // Projecting 2-story Portico
    const portico = new THREE.Group();
    blockA.add(portico);
    addBox(portico, 11.8, 0.45, 8.9, 0, 0.225, 3.25, matConcrete);
    walkableZones.push({ minX: AX - 5.9, maxX: AX + 5.9, minZ: AZ - 1.2, maxZ: AZ + 7.7, getY: () => 0.45, name: 'Block A · Main Portico' });

    addBox(portico, 11.4, 0.32, 8.5, 0, 3.85, 3.25, matPavWall);
    [-5.2, -1.73, 1.73, 5.2].forEach(cx => {
      addBox(portico, 0.72, 0.48, 0.72, cx, 0.68, 7.15, matOrangePlinth);
      addCol(portico, 0.22, 0.24, 3.05, cx, 2.38, 7.15);
    });
    [-5.2, 5.2].forEach(cx => {
      addBox(portico, 0.72, 0.48, 0.72, cx, 0.68, 3.1, matOrangePlinth);
      addCol(portico, 0.22, 0.24, 3.05, cx, 2.38, 3.1);
    });
    [-3.46, 0, 3.46].forEach(ax => {
      const aw = createAwning(3.05, 0.85, 0.34); aw.position.set(ax, 3.22, 7.18); portico.add(aw);
    });
    [-5.25, 5.25].forEach((sx, i) => {
      const saw = createAwning(3.4, 0.8, 0.32);
      saw.rotation.y = (i === 0 ? -1 : 1) * Math.PI / 2;
      saw.position.set(sx, 3.22, 5.12); portico.add(saw);
    });

    const signM = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.88, 0.08),
      new THREE.MeshStandardMaterial({ map: createSignboardTex(['COLLEGE OF ENGINEERING', 'KARUNAGAPPALLY', 'ADMINISTRATIVE (A) BLOCK'], [54, 42, 34]), roughness: 0.45 })
    );
    signM.position.set(-0.2, 3.92, 7.56); portico.add(signM); markDestructible(signM, 1);
    const signD = new THREE.Mesh(
      new THREE.BoxGeometry(3.15, 0.68, 0.08),
      new THREE.MeshStandardMaterial({ map: createSignboardTex(['BLOCK - A', 'DEPARTMENT OF COMPUTER SCIENCE'], [40, 38]), roughness: 0.45 })
    );
    signD.position.set(3.45, 3.82, 7.56); portico.add(signD); markDestructible(signD, 1);

    addBox(portico, 11.0, 3.65, 8.35, 0, 5.82, 3.18, matPavWall);
    [-3.45, 0, 3.45].forEach(wx => { const w = createPavilionWindow(1.85, 1.45); w.position.set(wx, 5.85, 7.36); portico.add(w); });
    [-5.52, 5.52].forEach((sx, i) => {
      [1.7, 5.0].forEach(wz => {
        const w = createPavilionWindow(1.75, 1.35);
        w.rotation.y = (i === 0 ? -1 : 1) * Math.PI / 2;
        w.position.set(sx, 5.85, wz); portico.add(w);
      });
    });

    const pRoof = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 9.2, 2.95, 4, 1).rotateY(Math.PI / 4).scale(1.02, 1, 0.82), matClayRoof);
    pRoof.position.set(0, 7.65 + 1.475, 3.25); pRoof.castShadow = true; pRoof.receiveShadow = true; portico.add(pRoof); markDestructible(pRoof, 2);
    addBox(portico, 13.1, 0.14, 10.5, 0, 7.62, 3.25, matWhiteTrim);

    const cupola = new THREE.Group(); cupola.position.set(0, 10.55, 3.25); portico.add(cupola);
    addBox(cupola, 3.2, 1.2, 2.7, 0, 0.6, 0, matRecessed);
    addBox(cupola, 3.5, 0.18, 3.0, 0, 0.08, 0, matPavWall);
    addBox(cupola, 3.6, 0.18, 3.1, 0, 1.2, 0, matPavWall);
    for (let lx = -1.4; lx <= 1.4; lx += 0.22) {
      addBox(cupola, 0.08, 0.96, 0.1, lx, 0.64, 1.38, matPavWall);
      addBox(cupola, 0.08, 0.96, 0.1, lx, 0.64, -1.38, matPavWall);
    }
    for (let lz = -1.15; lz <= 1.15; lz += 0.22) {
      addBox(cupola, 0.1, 0.96, 0.08, 1.62, 0.64, lz, matPavWall);
      addBox(cupola, 0.1, 0.96, 0.08, -1.62, 0.64, lz, matPavWall);
    }
    const cupR = new THREE.Mesh(new THREE.ConeGeometry(2.85, 1.15, 4).rotateY(Math.PI / 4).scale(1.05, 1, 0.88), matCupolaRoof);
    cupR.position.set(0, 1.82, 0); cupR.castShadow = true; cupola.add(cupR); markDestructible(cupR, 1);

    const lawn = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.4, 0.14, 32, 1, false, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ map: createGrassTex(4, 2).map, roughness: 0.92 }));
    lawn.scale.set(1.08, 1, 0.42); lawn.position.set(AX, 0.07, AZ + 7.7); lawn.receiveShadow = true; campus.add(lawn);
    addBox(campus, 0.65, 0.25, 0.65, AX, 0.14, AZ + 8.9, matWhiteTrim);
    addCol(campus, 0.04, 0.06, 7.6, AX, 4.0, AZ + 8.9, matPole);

    // =========================================================================
    // 8. OTHER CAMPUS BUILDINGS (B & C BLOCKS ROTATED 90° RIGHT NEXT TO EACH OTHER)
    // =========================================================================
    function createAcademicBlock(x, z, rotY, length, depth) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      campus.add(g);

      addBox(g, length + 0.6, 0.35, depth + 0.6, 0, 0.175, 0, matConcrete);
      addBox(g, length, 7.0, depth, 0, 3.85, 0, matWall);
      addBox(g, length + 0.4, 0.55, depth + 0.4, 0, 7.55, 0, matWhiteTrim);
      addBox(g, length - 0.6, 0.2, depth - 0.6, 0, 7.45, 0, matFlatRoof);

      const bays = Math.floor(length / 4.2);
      const startX = -((bays - 1) * 4.2) / 2;
      for (let i = 0; i < bays; i++) {
        const bx = startX + i * 4.2;
        addBox(g, 2.2, 1.4, 0.12, bx, 5.5, depth / 2 + 0.02, matGlass, false, false);
        addBox(g, 2.2, 1.5, 0.12, bx, 2.0, depth / 2 + 0.02, matGlass, false, false);
        const aw = createAwning(3.4, 0.85, 0.34, matAwningRoof);
        aw.position.set(bx, 3.45, depth / 2 + 0.02);
        g.add(aw);
      }

      const cos = Math.abs(Math.cos(rotY)), sin = Math.abs(Math.sin(rotY));
      registerSolid(x, 3.8, z, length * cos + depth * sin, 7.6, length * sin + depth * cos);
      return g;
    }

    // D Block (West, facing East toward main road)
    createAcademicBlock(-48, 18, Math.PI / 2, 32, 8.2);
    const dPlaza = new THREE.Mesh(new THREE.PlaneGeometry(11, 34), matPaver);
    scaleBoxUV(dPlaza, 1, 34 / 11);
    dPlaza.rotation.x = -Math.PI / 2;
    dPlaza.position.set(-39, 0.04, 18); dPlaza.receiveShadow = true; campus.add(dPlaza);

    // Chemistry Lab
    const chem = new THREE.Group();
    chem.position.set(-25, 0, 8);
    addBox(chem, 8.2, 0.3, 6.2, 0, 0.15, 0, matConcrete);
    addBox(chem, 7.6, 3.5, 5.6, 0, 2.0, 0, matWall);
    addBox(chem, 8.0, 0.4, 6.0, 0, 3.9, 0, matWhiteTrim);
    addBox(chem, 2.4, 1.4, 0.12, -1.6, 2.1, 2.82, matGlass, false, false);
    addBox(chem, 1.4, 2.2, 0.12, 1.8, 1.4, 2.82, matDarkWood);
    campus.add(chem);
    registerSolid(-25, 2.0, 8, 8.2, 4.0, 6.2);

    // C Block & B Block: Rotated 90° to the right (-Math.PI / 2) and placed right next to each other!
    createAcademicBlock(44, -22, -Math.PI / 2, 22, 7.5);
    createAcademicBlock(57, -22, -Math.PI / 2, 22, 7.5);

    // Canteen (NW)
    const canteen = new THREE.Group();
    canteen.position.set(-37, 0, -35);
    addBox(canteen, 10.5, 0.35, 9.5, 0, 0.175, 0, matConcrete);
    [[-4.5, -4], [0, -4], [4.5, -4], [-4.5, 4], [0, 4], [4.5, 4], [-4.5, 0], [4.5, 0]].forEach(([cx, cz]) => {
      addCol(canteen, 0.18, 0.2, 3.2, cx, 1.9, cz);
    });
    const cantRoof = new THREE.Mesh(new THREE.ConeGeometry(7.8, 2.6, 4).rotateY(Math.PI / 4).scale(1.05, 1, 0.95), matClayRoof);
    cantRoof.position.set(0, 4.7, 0); cantRoof.castShadow = true; canteen.add(cantRoof); markDestructible(cantRoof, 1);
    [[-2, -1.5], [2, -1.5], [-2, 1.5], [2, 1.5]].forEach(([tx, tz]) => {
      addBox(canteen, 1.6, 0.75, 0.9, tx, 0.72, tz, matDarkWood);
    });
    campus.add(canteen);
    walkableZones.push({ minX: -42.2, maxX: -31.8, minZ: -39.7, maxZ: -30.3, getY: () => 0.35, name: 'Campus Canteen' });

    // =========================================================================
    // 9. SPORTS GROUNDS
    // =========================================================================
    function createGoalPost(x, z, rotY) {
      const g = new THREE.Group();
      g.position.set(x, 0, z); g.rotation.y = rotY;
      addCol(g, 0.06, 0.06, 2.2, -2.2, 1.1, 0, matPole);
      addCol(g, 0.06, 0.06, 2.2, 2.2, 1.1, 0, matPole);
      addBox(g, 4.5, 0.1, 0.1, 0, 2.2, 0, matPole);
      campus.add(g);
    }

    const cg = new THREE.Group(); cg.position.set(-48, 0.03, -10);
    addBox(cg, 26, 0.04, 17, 0, 0, 0, matTurf, false, true);
    addBox(cg, 24, 0.05, 0.15, 0, 0.01, -7.5, matWhiteTrim, false, false);
    addBox(cg, 24, 0.05, 0.15, 0, 0.01, 7.5, matWhiteTrim, false, false);
    addBox(cg, 0.15, 0.05, 15, -12, 0.01, 0, matWhiteTrim, false, false);
    addBox(cg, 0.15, 0.05, 15, 12, 0.01, 0, matWhiteTrim, false, false);
    campus.add(cg);
    createGoalPost(-60, -10, Math.PI / 2);
    createGoalPost(-36, -10, Math.PI / 2);

    const fg = new THREE.Group(); fg.position.set(16, 0.03, -2);
    addBox(fg, 28, 0.04, 16, 0, 0, 0, matTurf, false, true);
    addBox(fg, 26, 0.05, 0.16, 0, 0.01, -7.2, matWhiteTrim, false, false);
    addBox(fg, 26, 0.05, 0.16, 0, 0.01, 7.2, matWhiteTrim, false, false);
    addBox(fg, 0.16, 0.05, 14.4, -13, 0.01, 0, matWhiteTrim, false, false);
    addBox(fg, 0.16, 0.05, 14.4, 13, 0.01, 0, matWhiteTrim, false, false);
    addBox(fg, 0.16, 0.05, 14.4, 0, 0.01, 0, matWhiteTrim, false, false);
    const cCirc = new THREE.Mesh(new THREE.RingGeometry(2.5, 2.68, 32), matWhiteTrim);
    cCirc.rotation.x = -Math.PI / 2; cCirc.position.y = 0.04; fg.add(cCirc);
    campus.add(fg);
    createGoalPost(3, -2, Math.PI / 2);
    createGoalPost(29, -2, Math.PI / 2);

    const vc = new THREE.Group(); vc.position.set(14, 0.04, 21);
    addBox(vc, 20, 0.06, 11, 0, 0, 0, matCourt, false, true);
    addBox(vc, 18, 0.07, 0.12, 0, 0.01, -4.5, matWhiteTrim, false, false);
    addBox(vc, 18, 0.07, 0.12, 0, 0.01, 4.5, matWhiteTrim, false, false);
    addBox(vc, 0.12, 0.07, 9, -9, 0.01, 0, matWhiteTrim, false, false);
    addBox(vc, 0.12, 0.07, 9, 9, 0.01, 0, matWhiteTrim, false, false);
    addCol(vc, 0.05, 0.05, 2.5, 0, 1.25, -4.8, matPole);
    addCol(vc, 0.05, 0.05, 2.5, 0, 1.25, 4.8, matPole);
    addBox(vc, 0.04, 0.95, 9.6, 0, 1.95, 0, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, wireframe: true }));
    campus.add(vc);

    // =========================================================================
    // 10. POND, SWAMP, BAMBOO & DENSE TROPICAL TREES (NO PINK TREES!)
    // =========================================================================
    export const pondWater = new THREE.Mesh(new THREE.CircleGeometry(8.5, 32), matWater);
    pondWater.rotation.x = -Math.PI / 2; pondWater.position.set(-48, 0.06, 44);
    pondWater.scale.set(1.15, 0.85, 1); campus.add(pondWater);
    [[-46, 43], [-50, 45], [-47, 46], [-45, 41]].forEach(([px, pz]) => {
      const pad = new THREE.Mesh(new THREE.CircleGeometry(0.45, 14), new THREE.MeshStandardMaterial({ color: 0x2d7020 }));
      pad.rotation.x = -Math.PI / 2; pad.position.set(px, 0.08, pz); campus.add(pad);
    });

    export const swampWater = new THREE.Mesh(new THREE.CircleGeometry(17, 36), matWater);
    swampWater.rotation.x = -Math.PI / 2; swampWater.position.set(32, 0.05, 42);
    swampWater.scale.set(1.4, 0.85, 1); campus.add(swampWater);
    // Swamp reeds: one instanced draw call (textured culms with cattail heads).
    {
      const matReed = new THREE.MeshStandardMaterial({ map: reedTex.map, roughness: 0.84, metalness: 0.0, color: 0xe2e9d4 });
      const NR = 80;
      const reedGeo = new THREE.CylinderGeometry(0.024, 0.052, 1, 5, 1, false);
      reedGeo.translate(0, 0.5, 0);
      const reedInst = new THREE.InstancedMesh(reedGeo, matReed, NR);
      const rm = new THREE.Matrix4(), rq = new THREE.Quaternion(), re = new THREE.Euler(), rp = new THREE.Vector3(), rs = new THREE.Vector3(), rc = new THREE.Color();
      for (let i = 0; i < NR; i++) {
        const ang = Math.random() * Math.PI * 2, rad = 4 + Math.random() * 14;
        const rx = 32 + Math.cos(ang) * rad * 1.3, rz = 42 + Math.sin(ang) * rad * 0.8;
        const h = 1.05 + Math.random() * 1.55, w = 0.85 + Math.random() * 0.55;
        rq.setFromEuler(re.set((Math.random() - 0.5) * 0.18, Math.random() * 6.28, (Math.random() - 0.5) * 0.18));
        rm.compose(rp.set(rx, 0.02, rz), rq, rs.set(w, h, w));
        reedInst.setMatrixAt(i, rm);
        rc.setHSL(0.25 + (Math.random() - 0.5) * 0.05, 0.3 + Math.random() * 0.14, 0.58 + Math.random() * 0.18);
        reedInst.setColorAt(i, rc);
      }
      reedInst.instanceMatrix.needsUpdate = true;
      if (reedInst.instanceColor) reedInst.instanceColor.needsUpdate = true;
      reedInst.castShadow = true; reedInst.receiveShadow = true;
      reedInst.frustumCulled = false;
      reedInst.name = 'SwampReeds';
      campus.add(reedInst);
    }

    // Bamboo grove: instanced waxy culms with textured nodes, raised node rings
    // and arching leaf sprays. All 48 culms + rings + leaves cost 3 draw calls.
    const bambooGroup = new THREE.Group();
    bambooGroup.name = 'BambooGrove';
    campus.add(bambooGroup);
    {
      const NB = 48;
      const culmGeo = new THREE.CylinderGeometry(0.58, 1.0, 1, 10, 1, true);
      culmGeo.translate(0, 0.5, 0);
      bambooTex.map.repeat.set(1, 2.3);
      bambooTex.bumpMap.repeat.set(1, 2.3);
      const culmMat = new THREE.MeshStandardMaterial({
        map: bambooTex.map, bumpMap: bambooTex.bumpMap, bumpScale: 0.06,
        roughness: 0.36, metalness: 0.0, envMapIntensity: 0.85, color: 0xffffff
      });
      const culmInst = new THREE.InstancedMesh(culmGeo, culmMat, NB);
      culmInst.castShadow = true; culmInst.receiveShadow = true; culmInst.frustumCulled = false;
      culmInst.name = 'BambooCulms';

      const ringGeo = new THREE.TorusGeometry(1, 0.085, 5, 12);
      ringGeo.rotateX(Math.PI / 2);
      const ringMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.0 });
      const ringList = [];

      const leafGeo = (() => {
        const SEG = 4;
        const pos = [], col = [], idx = [];
        for (let i = 0; i <= SEG; i++) {
          const t = i / SEG;
          const w = 0.5 * Math.pow(Math.sin(Math.min(1, t * 1.02 + 0.04) * Math.PI), 0.72) * (1.0 - 0.35 * t);
          const y = Math.sin(t * Math.PI * 0.62) * 0.34 - t * t * 0.58;
          const z = t;
          pos.push(-w, y, z, w, y, z);
          const sh = 0.45 + 0.75 * t;
          col.push(sh * 0.82, sh * 0.95, sh * 0.6, sh * 0.9, sh * 1.0, sh * 0.66);
          if (i < SEG) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        return g;
      })();
      const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.68, metalness: 0.0, side: THREE.DoubleSide, envMapIntensity: 0.5 });
      const leafPalette = [[0.13, 0.30, 0.06], [0.17, 0.36, 0.075], [0.22, 0.42, 0.09], [0.27, 0.47, 0.11], [0.11, 0.26, 0.055]];
      const leafMats = [], leafCols = [];
      let seed = 0x9e3779b9;
      const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
      const _bm = new THREE.Matrix4(), _bq = new THREE.Quaternion(), _be = new THREE.Euler(), _bp = new THREE.Vector3(), _bs = new THREE.Vector3();
      const _axis = new THREE.Vector3(), _c = new THREE.Color();
      for (let i = 0; i < NB; i++) {
        const bx = 17 + rnd() * 10, bz = -37 + rnd() * 11;
        const bh = 8 + rnd() * 6;
        const rBase = 0.075 + rnd() * 0.035;
        const leanZ = (rnd() - 0.5) * 0.13, leanX = (rnd() - 0.5) * 0.13;
        _bq.setFromEuler(_be.set(leanX, rnd() * 6.283, leanZ));
        _bm.compose(_bp.set(bx, 0, bz), _bq, _bs.set(rBase, bh, rBase));
        culmInst.setMatrixAt(i, _bm);
        _c.setHSL(0.225 + (rnd() - 0.5) * 0.05, 0.42 + rnd() * 0.16, 0.5 + rnd() * 0.28);
        culmInst.setColorAt(i, _c);
        _axis.set(0, 1, 0).applyQuaternion(_bq);
        // raised node rings every ~0.9 m
        const step = 0.85 + rnd() * 0.25;
        for (let h = step * 0.8; h < bh - 0.4; h += step) {
          const f = h / bh;
          const rr = rBase * (1.06 - 0.46 * f);
          _bm.compose(_bp.set(bx + _axis.x * h, Math.max(0.05, _axis.y * h), bz + _axis.z * h), _bq, _bs.set(rr, rr, rr));
          ringList.push(_bm.clone());
        }
        // arching leaf sprays over the upper half of each culm
        const leafStart = bh * (0.46 + rnd() * 0.1);
        const nLeaves = 26 + Math.floor(rnd() * 10);
        for (let k = 0; k < nLeaves; k++) {
          const h = leafStart + rnd() * (bh - leafStart + 0.2);
          const f = h / bh;
          const yaw = rnd() * 6.283;
          const up = rnd() < 0.28;
          const pitch = up ? (-0.12 - rnd() * 0.42) : (0.12 + rnd() * 0.8);
          _be.set(pitch, yaw, (rnd() - 0.5) * 0.7, 'YXZ');
          _bq.setFromEuler(_be);
          const ll = 0.62 + rnd() * 0.55 + (1 - f) * 0.12;
          const ww = 0.16 + rnd() * 0.07;
          _bm.compose(_bp.set(bx + _axis.x * h, _axis.y * h, bz + _axis.z * h), _bq, _bs.set(ww, ww, ll));
          leafMats.push(_bm.clone());
          leafCols.push(leafPalette[Math.floor(rnd() * leafPalette.length)]);
        }
      }
      culmInst.instanceMatrix.needsUpdate = true;
      if (culmInst.instanceColor) culmInst.instanceColor.needsUpdate = true;
      bambooGroup.add(culmInst);

      const ringInst = new THREE.InstancedMesh(ringGeo, ringMat, ringList.length);
      for (let i = 0; i < ringList.length; i++) {
        ringInst.setMatrixAt(i, ringList[i]);
        _c.setRGB(0.30 + rnd() * 0.12, 0.38 + rnd() * 0.12, 0.17 + rnd() * 0.08);
        ringInst.setColorAt(i, _c);
      }
      ringInst.instanceMatrix.needsUpdate = true;
      if (ringInst.instanceColor) ringInst.instanceColor.needsUpdate = true;
      ringInst.castShadow = false; ringInst.receiveShadow = false; ringInst.frustumCulled = false;
      ringInst.name = 'BambooNodes';
      bambooGroup.add(ringInst);

      const leafInst = new THREE.InstancedMesh(leafGeo, leafMat, leafMats.length);
      for (let i = 0; i < leafMats.length; i++) {
        leafInst.setMatrixAt(i, leafMats[i]);
        const lc = leafCols[i];
        _c.setRGB(lc[0], lc[1], lc[2]);
        leafInst.setColorAt(i, _c);
      }
      leafInst.instanceMatrix.needsUpdate = true;
      if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
      leafInst.castShadow = true; leafInst.receiveShadow = false; leafInst.frustumCulled = false;
      leafInst.name = 'BambooLeaves';
      bambooGroup.add(leafInst);
    }

    // Lush sunlit trees — smooth multi-lump canopies & curved coconut palms,
    // drawn with three instanced meshes instead of ~500 individual draw calls.
    const matBark = new THREE.MeshStandardMaterial({ map: barkTex.map, bumpMap: barkTex.bumpMap, bumpScale: 0.14, roughness: 0.94, metalness: 0.0 });
    const leafMats = [
      new THREE.MeshStandardMaterial({ color: 0x2c6e1f, roughness: 0.82 }),
      new THREE.MeshStandardMaterial({ color: 0x3a8426, roughness: 0.8 }),
      new THREE.MeshStandardMaterial({ color: 0x4b9830, roughness: 0.78 })
    ];
    export const treeKeepouts = [];
    const treeDefs = [], palmDefs = [];

    function addTree(tx, tz, s = 1) {
      treeDefs.push({ x: tx, z: tz, s, seed: Math.random() * 1e6 + 17 });
      treeKeepouts.push({ x: tx, z: tz, r: 0.54 * s + 0.12 });
    }

    function addPalm(tx, tz, s = 1) {
      palmDefs.push({ x: tx, z: tz, s, seed: Math.random() * 1e6 + 31 });
      treeKeepouts.push({ x: tx, z: tz, r: 0.42 * s + 0.1 });
    }

    // Dense tree ring & campus greenery (~60 mature trees + 8 palms)
    for (let x = -76; x <= 76; x += 13) {
      addTree(x + (Math.random() - 0.5) * 4, -52 + (Math.random() - 0.5) * 4, 1.2 + Math.random() * 0.4);
      if (Math.abs(x + 5) > 10) addTree(x + (Math.random() - 0.5) * 4, 60 + (Math.random() - 0.5) * 4, 1.15 + Math.random() * 0.35);
    }
    for (let z = -46; z <= 54; z += 13) {
      addTree(-74 + (Math.random() - 0.5) * 4, z, 1.2 + Math.random() * 0.35);
      addTree(74 + (Math.random() - 0.5) * 4, z, 1.2 + Math.random() * 0.35);
    }
    const extraTrees = [
      [8, -25, 1.05], [13, -24, 1.1], [-23, -28, 1.15], [-26, -18, 1.1],
      [-28, 28, 1.15], [-34, 42, 1.2], [-58, 36, 1.25], [-62, 16, 1.2],
      [-62, -26, 1.3], [-44, -46, 1.3], [-18, -46, 1.25], [32, -38, 1.25],
      [68, -32, 1.25], [68, 12, 1.3], [58, 28, 1.2], [52, 48, 1.35],
      [-14, 38, 1.15], [-20, 48, 1.1], [2, 12, 0.95], [34, 4, 1.1],
      [26, 16, 1.05], [46, 14, 1.15], [-16, 10, 1.0], [18, 34, 1.15]
    ];
    extraTrees.forEach(([tx, tz, ts]) => addTree(tx, tz, ts));
    [[10, -27], [15, -26], [-21, -24], [-40, 46], [18, 46], [56, -8], [-12, 42], [4, 42]].forEach(([px, pz]) => addPalm(px, pz, 1.05));

    (function buildCampusTrees() {
      const Y_AXIS = new THREE.Vector3(0, 1, 0), Z_AXIS = new THREE.Vector3(0, 0, 1);
      const trunkMats = [], blobs = [], frondData = [];
      const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _m = new THREE.Matrix4();

      // ---- broadleaf trees: trunk + flare + limbs + clustered canopy lumps
      const trunkPalette = [[0.085, 0.225, 0.036], [0.105, 0.265, 0.042], [0.13, 0.305, 0.048], [0.16, 0.34, 0.055], [0.205, 0.39, 0.065]];
      const sunPalette = [[0.23, 0.42, 0.072], [0.27, 0.46, 0.08], [0.30, 0.49, 0.09]];
      for (const td of treeDefs) {
        let seed = td.seed;
        const rand = () => { seed = (seed * 16807 + 12345) % 2147483647; return (seed & 0xfffff) / 0xfffff; };
        const s = td.s, x = td.x, z = td.z;
        const trunkH = (2.6 + rand() * 0.6) * s;
        _q.setFromEuler(_e.set((rand() - 0.5) * 0.08, rand() * 6.283, (rand() - 0.5) * 0.08));
        trunkMats.push(new THREE.Matrix4().compose(_p.set(x, 0, z), _q, _s.set(1.0 * s, trunkH + 0.25 * s, 1.0 * s)));
        _q.identity();
        trunkMats.push(new THREE.Matrix4().compose(_p.set(x, 0, z), _q, _s.set(1.65 * s, 0.55 * s, 1.65 * s)));
        for (let b = 0; b < 3; b++) {
          const a = rand() * 6.283, tilt = 0.5 + rand() * 0.42, len = (1.15 + rand() * 0.55) * s;
          const dir = new THREE.Vector3(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt));
          const qb = new THREE.Quaternion().setFromUnitVectors(Y_AXIS, dir);
          const baseY = (1.85 + rand() * 0.75) * s;
          trunkMats.push(new THREE.Matrix4().compose(new THREE.Vector3(x, baseY, z), qb, new THREE.Vector3(0.42 * s, len, 0.42 * s)));
        }
        const addBlob = (bx, by, bz, r, sx, sy, sz, tint) => {
          const qb = new THREE.Quaternion().setFromEuler(new THREE.Euler((rand() - 0.5) * 0.45, rand() * 6.283, (rand() - 0.5) * 0.45));
          blobs.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(bx, by, bz), qb, new THREE.Vector3(r * sx, r * sy, r * sz)), c: tint });
        };
        // main dome + ring of side lumps + low skirt + sun-kissed crown
        addBlob(x, 3.95 * s, z, 1.62 * s, 1.12, 0.88, 1.08, trunkPalette[2]);
        for (let i = 0; i < 5; i++) {
          const a = i / 5 * 6.283 + rand() * 0.65, rad = (1.15 + rand() * 0.35) * s;
          addBlob(x + Math.cos(a) * rad, (3.45 + rand() * 0.55) * s, z + Math.sin(a) * rad, (0.95 + rand() * 0.3) * s, 1.08, 0.86, 1.04, trunkPalette[Math.floor(rand() * trunkPalette.length)]);
        }
        addBlob(x + (rand() - 0.5) * 1.9 * s, 3.12 * s, z + (rand() - 0.5) * 1.9 * s, 0.92 * s, 1.06, 0.8, 1.0, trunkPalette[1]);
        for (let i = 0; i < 2; i++) {
          addBlob(x + (rand() - 0.5) * 1.5 * s, (4.75 + rand() * 0.35) * s, z + (rand() - 0.5) * 1.5 * s, (0.95 + rand() * 0.25) * s, 1.1, 0.82, 1.0, sunPalette[Math.floor(rand() * sunPalette.length)]);
        }
      }

      // ---- coconut palms: slim trunk + arched, serrated ribbon fronds -------
      const frondPos = [], frondCol = [], frondIdx = [];
      const FS = 8;
      for (let i = 0; i <= FS; i++) {
        const t = i / FS;
        const fx = t;
        const fy = 0.16 * Math.sin(t * Math.PI) - 0.44 * t * t;
        const ser = 0.72 + 0.28 * Math.abs(Math.sin(t * 24 + 0.4));
        const w = 0.14 * Math.pow(Math.sin(Math.min(1, t * 1.04) * Math.PI), 0.5) * ser;
        const zc = (i % 2 ? 0.018 : -0.018) * t;
        frondPos.push(fx, fy, zc - w, fx, fy, zc + w);
        const sh = 0.5 + 0.6 * t;
        frondCol.push(sh * 0.72, sh * 0.9, sh * 0.55, sh * 0.86, sh, sh * 0.62);
        if (i < FS) { const a = i * 2; frondIdx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
      }
      const frondGeo = new THREE.BufferGeometry();
      frondGeo.setAttribute('position', new THREE.Float32BufferAttribute(frondPos, 3));
      frondGeo.setAttribute('color', new THREE.Float32BufferAttribute(frondCol, 3));
      frondGeo.setIndex(frondIdx);
      frondGeo.computeVertexNormals();
      const frondMat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.8, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.5 });
      const FRONDS = 12;
      const palmPal = [[0.11, 0.26, 0.045], [0.14, 0.31, 0.05], [0.16, 0.35, 0.06], [0.19, 0.39, 0.07]];
      const qYaw = new THREE.Quaternion(), qPitch = new THREE.Quaternion();
      for (const pd of palmDefs) {
        let seed = pd.seed;
        const rand = () => { seed = (seed * 16807 + 12345) % 2147483647; return (seed & 0xfffff) / 0xfffff; };
        const s = pd.s, x = pd.x, z = pd.z, h = 6.1 * s;
        _q.identity();
        trunkMats.push(new THREE.Matrix4().compose(_p.set(x, 0, z), _q, _s.set(0.6 * s, h, 0.6 * s)));
        // crown knob
        trunkMats.push(new THREE.Matrix4().compose(_p.set(x, h - 0.25 * s, z), _q, _s.set(1.05 * s, 0.55 * s, 1.05 * s)));
        for (let f = 0; f < FRONDS; f++) {
          const dead = f >= FRONDS - 2;
          const a = (f / (FRONDS - 2)) * 6.283 + rand() * 0.35 + pd.x * 0.7;
          const pitch = dead ? -0.95 - rand() * 0.25 : -0.18 + rand() * 0.42;
          qYaw.setFromAxisAngle(Y_AXIS, a);
          qPitch.setFromAxisAngle(Z_AXIS, pitch);
          const q = qYaw.clone().multiply(qPitch);
          const len = (dead ? 1.9 : 2.55 + rand() * 0.55) * s;
          const m = new THREE.Matrix4().compose(new THREE.Vector3(x, h + (dead ? 0.05 : 0.12) * s, z), q, new THREE.Vector3(len, len, len * 1.15));
          const tint = dead ? [0.21, 0.15, 0.075] : (f === 0 ? [0.21, 0.41, 0.085] : palmPal[Math.floor(rand() * palmPal.length)]);
          frondData.push({ m, c: tint });
        }
      }

      // ---- bake instanced meshes (3 draw calls for all campus trees) --------
      const trunkGeo = new THREE.CylinderGeometry(0.16, 0.29, 1, 9, 1, false);
      trunkGeo.translate(0, 0.5, 0);
      const trunkInst = new THREE.InstancedMesh(trunkGeo, matBark, trunkMats.length);
      for (let i = 0; i < trunkMats.length; i++) trunkInst.setMatrixAt(i, trunkMats[i]);
      trunkInst.instanceMatrix.needsUpdate = true;
      trunkInst.castShadow = true; trunkInst.receiveShadow = true; trunkInst.frustumCulled = false;
      trunkInst.name = 'CampusTreeTrunks';
      campus.add(trunkInst);

      const blobGeo = new THREE.IcosahedronGeometry(1, 2);
      {
        const p = blobGeo.attributes.position;
        const col = new Float32Array(p.count * 3);
        for (let i = 0; i < p.count; i++) {
          const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
          const l = Math.hypot(vx, vy, vz) || 1;
          const nx = vx / l, ny = vy / l, nz = vz / l;
          const r = 1 + 0.13 * Math.sin(nx * 4.3 + ny * 2.9 + 1.2) * Math.sin(nz * 3.7 + 0.6) + 0.06 * Math.sin(ny * 6.1 + nx * 2.2 + nz * 1.7);
          p.setXYZ(i, nx * r, ny * r, nz * r);
          const shade = 0.62 + 0.46 * Math.max(0, ny * 0.5 + 0.5);
          col[i * 3] = shade; col[i * 3 + 1] = shade * 1.02; col[i * 3 + 2] = shade * 0.9;
        }
        p.needsUpdate = true;
        blobGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
        blobGeo.computeVertexNormals();
      }
      const blobMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: foliageTex.map, bumpMap: foliageTex.bumpMap, bumpScale: 0.24, vertexColors: true, roughness: 0.82, metalness: 0.0, envMapIntensity: 0.4 });
      const canopyInst = new THREE.InstancedMesh(blobGeo, blobMat, blobs.length);
      const tintCol = new THREE.Color();
      for (let i = 0; i < blobs.length; i++) {
        canopyInst.setMatrixAt(i, blobs[i].m);
        tintCol.setRGB(blobs[i].c[0], blobs[i].c[1], blobs[i].c[2]);
        canopyInst.setColorAt(i, tintCol);
      }
      canopyInst.instanceMatrix.needsUpdate = true;
      if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
      canopyInst.castShadow = true; canopyInst.receiveShadow = true; canopyInst.frustumCulled = false;
      canopyInst.name = 'CampusTreeCanopies';
      campus.add(canopyInst);

      const frondInst = new THREE.InstancedMesh(frondGeo, frondMat, frondData.length);
      for (let i = 0; i < frondData.length; i++) {
        frondInst.setMatrixAt(i, frondData[i].m);
        const c = frondData[i].c;
        tintCol.setRGB(c[0], c[1], c[2]);
        frondInst.setColorAt(i, tintCol);
      }
      frondInst.instanceMatrix.needsUpdate = true;
      if (frondInst.instanceColor) frondInst.instanceColor.needsUpdate = true;
      frondInst.castShadow = true; frondInst.receiveShadow = false; frondInst.frustumCulled = false;
      frondInst.name = 'CampusPalmFronds';
      campus.add(frondInst);
    })();

