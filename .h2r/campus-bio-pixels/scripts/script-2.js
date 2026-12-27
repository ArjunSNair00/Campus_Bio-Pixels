// inline <script>
// =========================================================================
    // 1. RENDERER, SCENE, CAMERA & CONTROLS
    // =========================================================================
    const container = document.getElementById('canvas-container');
    const scene = new THREE.Scene();

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    // Cap DPR a little below 2× so high-DPI displays stay smooth; the loop
    // trims/restores it adaptively when frames run long (see animate()).
    const _baseDPR = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(_baseDPR);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(48, container.clientWidth / container.clientHeight, 0.2, 600);
    camera.position.set(-46, 44, 66);

    const orbitControls = new THREE.OrbitControls(camera, renderer.domElement);
    orbitControls.enableDamping = true;
    orbitControls.dampingFactor = 0.06;
    orbitControls.target.set(0, 2, 2);
    orbitControls.minDistance = 4;
    orbitControls.maxDistance = 175;
    orbitControls.maxPolarAngle = Math.PI / 2 - 0.02;

    // =========================================================================
    // 2. AllWeatherJS sky and campus reflection probe
    // =========================================================================
    const skyUniforms = {
      topColor: { value: new THREE.Color(0x1b62cf) },
      horizonColor: { value: new THREE.Color(0xa8d8f5) },
      sunDir: { value: new THREE.Vector3(0.48, 0.42, 0.30).normalize() },
      sunColor: { value: new THREE.Color(0xfff2d0) },
      sunIntensity: { value: 1.0 }
    };

    // The campus uses Three r128; isolate the sky's modern WebGL2 renderer.
    const climate = AWX.createWeather({ preset:'fair', hour:8.6, latitude:9.05, day:236,
      seed:2885, timeScale:0, transition:1.6, cloudscape:{ bearing:345, spacing:540,
        development:.34, streets:.62, shelf:.42, cirrus:.26, ripples:.36, stratus:.16 } });
    const atmosphere = window.__allWeather = { ready:false, frames:0, state:climate.state };
    const skyCanvas = document.getElementById('aw-sky');
    let skyRenderer, weatherSky, skyScene, skyCamera;
    function resizeSky() {
      if (!skyRenderer) return;
      skyRenderer.setSize(Math.max(1,container.clientWidth), Math.max(1,container.clientHeight), false);
    }
    async function initWeatherSky() {
      try {
        skyRenderer = new AWX.WebGLRenderer({canvas:skyCanvas, antialias:false});
        if (!skyRenderer.extensions.has('EXT_color_buffer_float')) throw new Error('Floating-point render targets unavailable');
        skyRenderer.toneMapping = AWX.ACESFilmicToneMapping;
        skyRenderer.toneMappingExposure = .846;
        resizeSky();
        skyScene = new AWX.Scene();
        skyCamera = new AWX.PerspectiveCamera(camera.fov,camera.aspect,.2,4000);
        const fields = await AWX.prepareSky({worker:false});
        weatherSky = await AWX.createWeatherSky({ scene:skyScene, camera:skyCamera, renderer:skyRenderer, fields, quality:'medium' });
        atmosphere.ready = true;
      } catch (error) {
        skyRenderer?.dispose(); skyRenderer = null; skyCanvas.hidden = true;
        console.warn('Using climate-coloured sky fallback:',error);
      }
    }
    function renderWeatherSky() {
      if (!weatherSky || scene.background) return;
      camera.updateWorldMatrix(true,false);
      camera.matrixWorld.decompose(skyCamera.position,skyCamera.quaternion,skyCamera.scale);
      if (skyCamera.aspect !== camera.aspect || skyCamera.fov !== camera.fov || skyCamera.zoom !== camera.zoom) {
        skyCamera.aspect = camera.aspect; skyCamera.fov = camera.fov; skyCamera.zoom = camera.zoom;
        skyCamera.updateProjectionMatrix();
      }
      skyCamera.updateMatrixWorld();
      weatherSky.update(climate.state, _perf.scale < .9 ? 'low' : 'medium');
      skyRenderer.render(skyScene,skyCamera); atmosphere.frames++;
    }
    requestAnimationFrame(initWeatherSky);
    const pmrem = new THREE.PMREMGenerator(renderer);
    let currentEnvRT = null;
    function rebuildEnvMap(topHex, horizHex, groundHex) {
      const envScene = new THREE.Scene();
      // Vertex-coloured sky dome -> smooth gradient probe for rough & glossy PBR.
      const geo = new THREE.SphereGeometry(40, 32, 20);
      const pos = geo.attributes.position;
      const cols = new Float32Array(pos.count * 3);
      const cTop = new THREE.Color(topHex), cHor = new THREE.Color(horizHex), cGnd = new THREE.Color(groundHex);
      const tc = new THREE.Color();
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const len = Math.hypot(x, y, z) || 1;
        const dy = y / len;
        if (dy >= 0) tc.copy(cHor).lerp(cTop, Math.pow(dy, 0.5));
        else {
          const t = Math.min(1, -dy / 0.35); const s = t * t * (3 - 2 * t);
          tc.copy(cHor).multiplyScalar(0.62).lerp(cGnd, s);
        }
        cols[i * 3] = tc.r; cols[i * 3 + 1] = tc.g; cols[i * 3 + 2] = tc.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      envScene.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
      // Sun hotspot so glass / water / roof get a crisp reflection.
      const sd = skyUniforms.sunDir.value.clone();
      const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 8), new THREE.MeshBasicMaterial({ color: skyUniforms.sunColor.value.clone().multiplyScalar(4.0) }));
      sunMesh.position.copy(sd).multiplyScalar(34);
      envScene.add(sunMesh);
      if (currentEnvRT) currentEnvRT.dispose();
      currentEnvRT = pmrem.fromScene(envScene, 0.04);
      scene.environment = currentEnvRT.texture;
      geo.dispose(); sunMesh.geometry.dispose();
      envScene.traverse(o => { if (o.material) o.material.dispose(); });
    }

    // =========================================================================
    // 3. HIGH-DETAIL PROCEDURAL PBR TEXTURES (COLOR + BUMP)
    // =========================================================================
    function _texNoise(grid, seed) {
      const g = new Float32Array(grid * grid);
      let sd = seed >>> 0;
      const rand = () => { sd = (sd + 0x6D2B79F5) >>> 0; let t = Math.imul(sd ^ (sd >>> 15), sd | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      for (let i = 0; i < g.length; i++) g[i] = rand();
      return (u, v) => {
        const x = u * grid, y = v * grid;
        const x0 = Math.floor(x), y0 = Math.floor(y);
        let tx = x - x0, ty = y - y0;
        tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
        const i0 = ((x0 % grid) + grid) % grid, i1 = (i0 + 1) % grid;
        const j0 = ((y0 % grid) + grid) % grid, j1 = (j0 + 1) % grid;
        const a = g[j0 * grid + i0], b0 = g[j0 * grid + i1], c0 = g[j1 * grid + i0], d0 = g[j1 * grid + i1];
        const top = a + (b0 - a) * tx, bot = c0 + (d0 - c0) * tx;
        return top + (bot - top) * ty;
      };
    }
    function _sealCanvasTex(canvas, repeatX, repeatY, srgb = true) {
      const t = new THREE.CanvasTexture(canvas);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      if (srgb) t.encoding = THREE.sRGBEncoding;
      t.repeat.set(repeatX, repeatY);
      t.anisotropy = 8;
      return t;
    }

    // ---- Stucco / plaster: multi-scale mottling, rain streaks, hairline cracks
    function createPlasterTex(hex, variance = 20) {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = b.height = S;
      const bCtx = b.getContext('2d');
      const col = new THREE.Color(hex);
      const r0 = col.r * 255, g0 = col.g * 255, b0 = col.b * 255;
      const nLow = _texNoise(5, 1103), nMid = _texNoise(17, 2207), nFine = _texNoise(79, 3319);
      const img = ctx.createImageData(S, S), bmp = bCtx.createImageData(S, S);
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const u = x / S, v = y / S, i = (y * S + x) * 4;
          const low = nLow(u, v), mid = nMid(u, v), fine = nFine(u, v);
          const mott = (low - 0.5) * 0.72 + (mid - 0.5) * 0.42 + (fine - 0.5) * 0.20;
          const grain = (Math.random() - 0.5) * variance * 0.42;
          const warm = (low - 0.5) * 7;
          img.data[i] = Math.min(255, Math.max(0, r0 + mott * 34 + grain + warm));
          img.data[i + 1] = Math.min(255, Math.max(0, g0 + mott * 31 + grain * 0.86 + warm * 0.4));
          img.data[i + 2] = Math.min(255, Math.max(0, b0 + mott * 27 + grain * 0.8 - warm * 0.5));
          img.data[i + 3] = 255;
          const bv = Math.min(255, Math.max(0, 128 + mott * 80 + (fine - 0.5) * 46 + (Math.random() - 0.5) * 18));
          bmp.data[i] = bmp.data[i + 1] = bmp.data[i + 2] = bv; bmp.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0); bCtx.putImageData(bmp, 0, 0);
      // soft vertical rain/weather streaks (kept away from tile edges so it repeats cleanly)
      for (let st = 0; st < 42; st++) {
        const x = 18 + Math.random() * (S - 44), y = 10 + Math.random() * (S - 190);
        const w = 2 + Math.random() * 9, len = 55 + Math.random() * 140;
        const gr = ctx.createLinearGradient(x, y, x, y + len);
        const dark = Math.random() < 0.72;
        gr.addColorStop(0, dark ? 'rgba(64,52,38,0)' : 'rgba(255,250,240,0)');
        gr.addColorStop(0.18, dark ? 'rgba(64,52,38,0.085)' : 'rgba(255,250,240,0.10)');
        gr.addColorStop(1, dark ? 'rgba(64,52,38,0)' : 'rgba(255,250,240,0)');
        ctx.fillStyle = gr; ctx.fillRect(x, y, w, len);
        const gb = bCtx.createLinearGradient(x, y, x, y + len);
        gb.addColorStop(0, 'rgba(70,70,70,0)'); gb.addColorStop(0.2, 'rgba(70,70,70,0.22)'); gb.addColorStop(1, 'rgba(70,70,70,0)');
        bCtx.fillStyle = gb; bCtx.fillRect(x, y, w, len);
      }
      // pitting / small chips
      for (let k = 0; k < 130; k++) {
        const x = 10 + Math.random() * (S - 20), y = 10 + Math.random() * (S - 20), r = 0.6 + Math.random() * 1.8;
        ctx.fillStyle = 'rgba(78,64,48,' + (0.06 + Math.random() * 0.09).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
      // hairline cracks
      ctx.lineWidth = 0.8; ctx.lineCap = 'round';
      for (let cr = 0; cr < 4; cr++) {
        let x = 30 + Math.random() * (S - 60), y = 20 + Math.random() * 80;
        ctx.strokeStyle = 'rgba(66,54,42,0.16)'; ctx.beginPath(); ctx.moveTo(x, y);
        for (let k = 0; k < 28; k++) { x += (Math.random() - 0.5) * 22; y += 5 + Math.random() * 11; ctx.lineTo(x, y); }
        ctx.stroke();
      }
      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(3, 2); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(3, 2); bumpMap.anisotropy = 4;
      return { map, bumpMap };
    }

    // ---- Barrel clay roof tiles: convex highlights, overlap shadows, moss
    function createClayTileTex(rx = 8, ry = 4) {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = b.height = S;
      const bCtx = b.getContext('2d');
      const cols = 14, rows = 18, cw = S / cols, rh = S / rows;
      ctx.fillStyle = '#3a1a10'; ctx.fillRect(0, 0, S, S);
      bCtx.fillStyle = '#181818'; bCtx.fillRect(0, 0, S, S);
      for (let r = 0; r < rows; r++) {
        for (let cl = 0; cl < cols; cl++) {
          const x = cl * cw, y = r * rh, d = (Math.random() - 0.5) * 26;
          const hueShift = Math.random();
          const R = 164 + d + hueShift * 20, G = 82 + d * 0.62 + hueShift * 10, B = 50 + d * 0.45;
          const gr = ctx.createLinearGradient(x, y, x + cw, y);
          gr.addColorStop(0, 'rgb(' + Math.round(R * 0.46) + ',' + Math.round(G * 0.44) + ',' + Math.round(B * 0.42) + ')');
          gr.addColorStop(0.30, 'rgb(' + Math.round(R * 1.04) + ',' + Math.round(G * 1.02) + ',' + Math.round(B) + ')');
          gr.addColorStop(0.52, 'rgb(' + Math.round(R * 1.16) + ',' + Math.round(G * 1.1) + ',' + Math.round(B * 1.05) + ')');
          gr.addColorStop(0.80, 'rgb(' + Math.round(R * 0.78) + ',' + Math.round(G * 0.74) + ',' + Math.round(B * 0.70) + ')');
          gr.addColorStop(1, 'rgb(' + Math.round(R * 0.42) + ',' + Math.round(G * 0.40) + ',' + Math.round(B * 0.38) + ')');
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.moveTo(x, y + rh);
          ctx.lineTo(x, y + rh * 0.35);
          ctx.quadraticCurveTo(x + cw * 0.5, y - rh * 0.38, x + cw, y + rh * 0.35);
          ctx.lineTo(x + cw, y + rh);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(24,9,4,0.55)';
          ctx.fillRect(x, y + rh - 3.2, cw, 3.2);
          // stray lichen / weathering spots on some tiles
          if (Math.random() < 0.16) {
            ctx.fillStyle = Math.random() < 0.5 ? 'rgba(82,92,52,0.35)' : 'rgba(226,196,150,0.25)';
            ctx.beginPath(); ctx.ellipse(x + cw * (0.25 + Math.random() * 0.5), y + rh * (0.45 + Math.random() * 0.4), 2 + Math.random() * 3, 1.2 + Math.random() * 2, Math.random() * 3, 0, 6.283); ctx.fill();
          }
          const bg = bCtx.createLinearGradient(x, y, x + cw, y);
          bg.addColorStop(0, '#1c1c1c'); bg.addColorStop(0.45, '#f2f2f2'); bg.addColorStop(0.75, '#b8b8b8'); bg.addColorStop(1, '#151515');
          bCtx.fillStyle = bg;
          bCtx.beginPath();
          bCtx.moveTo(x, y + rh); bCtx.lineTo(x, y + rh * 0.35);
          bCtx.quadraticCurveTo(x + cw * 0.5, y - rh * 0.38, x + cw, y + rh * 0.35);
          bCtx.lineTo(x + cw, y + rh); bCtx.closePath(); bCtx.fill();
          bCtx.fillStyle = '#0c0c0c'; bCtx.fillRect(x, y + rh - 4, cw, 4);
        }
      }
      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(rx, ry); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(rx, ry); bumpMap.anisotropy = 4;
      return { map, bumpMap };
    }

    // ---- Stone block pavers with bevelled edges, joints and fine aggregate
    function createPaverTex() {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = b.height = S;
      const bCtx = b.getContext('2d');
      ctx.fillStyle = '#3c3731'; ctx.fillRect(0, 0, S, S);
      bCtx.fillStyle = '#101010'; bCtx.fillRect(0, 0, S, S);
      const bw = 64, bh = 32, cols = S / bw;
      for (let r = 0; r < S / bh; r++) {
        for (let cl = 0; cl < cols; cl++) {
          const x = cl * bw - (r % 2 ? bw / 2 : 0), y = r * bh;
          const v = Math.round((Math.random() - 0.5) * 30);
          const warm = Math.random() * 16;
          const base = [166 + v + warm, 132 + v * 0.8 + warm * 0.5, 108 + v * 0.62 + warm * 0.25];
          const gx = x + 2, gy = y + 2, gw = bw - 4, gh = bh - 4;
          const gr = ctx.createLinearGradient(gx, gy, gx + gw, gy + gh);
          gr.addColorStop(0, 'rgb(' + Math.round(base[0] * 1.13) + ',' + Math.round(base[1] * 1.12) + ',' + Math.round(base[2] * 1.10) + ')');
          gr.addColorStop(0.45, 'rgb(' + base.map(n => Math.round(n * 0.98)).join(',') + ')');
          gr.addColorStop(1, 'rgb(' + Math.round(base[0] * 0.80) + ',' + Math.round(base[1] * 0.79) + ',' + Math.round(base[2] * 0.78) + ')');
          ctx.fillStyle = gr; ctx.fillRect(gx, gy, gw, gh);
          // aggregate speckles
          for (let k = 0; k < 14; k++) {
            const px = gx + Math.random() * gw, py = gy + Math.random() * gh;
            const lightDot = Math.random() < 0.5;
            ctx.fillStyle = lightDot ? 'rgba(245,235,220,0.16)' : 'rgba(40,34,28,0.15)';
            ctx.fillRect(px, py, 1 + Math.random() * 2, 1 + Math.random() * 2);
          }
          // bevel highlight top & left
          ctx.fillStyle = 'rgba(255,246,232,0.22)'; ctx.fillRect(gx, gy, gw, 1.6); ctx.fillRect(gx, gy, 1.6, gh);
          const bgr = bCtx.createLinearGradient(gx, gy, gx + gw, gy + gh);
          bgr.addColorStop(0, '#e8e8e8'); bgr.addColorStop(0.5, '#c4c4c4'); bgr.addColorStop(1, '#8a8a8a');
          bCtx.fillStyle = bgr; bCtx.fillRect(gx, gy, gw, gh);
        }
      }
      // subtle dirt/moss in joints
      for (let k = 0; k < 40; k++) {
        const x = Math.random() * S, y = Math.random() * S;
        ctx.fillStyle = 'rgba(52,66,34,' + (0.08 + Math.random() * 0.12).toFixed(3) + ')';
        ctx.beginPath(); ctx.ellipse(x, y, 3 + Math.random() * 7, 1.5 + Math.random() * 2.5, Math.random() * 3, 0, 6.283); ctx.fill();
      }
      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(8, 8); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(8, 8); bumpMap.anisotropy = 4;
      return { map, bumpMap };
    }

    function createGrassTex(rx = 28, ry = 28) {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = b.height = S;
      const bCtx = b.getContext('2d');
      // Seamless low-frequency mottling from periodic value noise.
      function periodicField(grid, seed) {
        const g = new Float32Array(grid * grid);
        let s = seed >>> 0;
        const rand = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
        for (let i = 0; i < g.length; i++) g[i] = rand();
        return (u, v) => {
          const x = u * grid, y = v * grid;
          const x0 = Math.floor(x), y0 = Math.floor(y);
          let tx = x - x0, ty = y - y0;
          tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
          const i0 = ((x0 % grid) + grid) % grid, i1 = (i0 + 1) % grid;
          const j0 = ((y0 % grid) + grid) % grid, j1 = (j0 + 1) % grid;
          const a = g[j0 * grid + i0], b0 = g[j0 * grid + i1], c0 = g[j1 * grid + i0], d0 = g[j1 * grid + i1];
          const top = a + (b0 - a) * tx, bot = c0 + (d0 - c0) * tx;
          return top + (bot - top) * ty;
        };
      }
      const n1 = periodicField(7, 7101), n2 = periodicField(19, 1907), n3 = periodicField(47, 4711);
      const mapImg = ctx.createImageData(S, S), bumpImg = bCtx.createImageData(S, S);
      const dm = mapImg.data, db = bumpImg.data;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const u = x / S, v = y / S;
          const low = n1(u, v), mid = n2(u, v), fine = n3(u, v);
          const f = low * 0.55 + mid * 0.3 + fine * 0.15;
          const idx = (y * S + x) * 4;
          // Deep tropical lawn base with warm/cool clumps and fine grain.
          dm[idx] = Math.round(32 + f * 26 + fine * 7);
          dm[idx + 1] = Math.round(78 + f * 46 + low * 12);
          dm[idx + 2] = Math.round(27 + f * 20 + (1 - low) * 6);
          dm[idx + 3] = 255;
          const bv = Math.round(90 + f * 74 + (fine - 0.5) * 44);
          db[idx] = bv; db[idx + 1] = bv; db[idx + 2] = bv; db[idx + 3] = 255;
        }
      }
      ctx.putImageData(mapImg, 0, 0); bCtx.putImageData(bumpImg, 0, 0);
      // Thousands of curved blades, each wrapped across the borders so the tile is seamless.
      let seed = 0x9e3779b9;
      const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      for (let i = 0; i < 5200; i++) {
        const x = rand() * S, y = rand() * S;
        const len = 5 + rand() * 13;
        const ang = -Math.PI / 2 + (rand() - 0.5) * 2.1;
        const bend = (rand() - 0.5) * len * 0.8;
        const w = 0.9 + rand() * 1.5;
        const lush = rand(), light = 0.72 + rand() * 0.36;
        const rCol = Math.round((26 + lush * 44 + rand() * 10) * light);
        const gCol = Math.round((70 + lush * 68 + rand() * 18) * light);
        const bCol = Math.round((22 + lush * 28 + rand() * 8) * light);
        ctx.strokeStyle = `rgba(${rCol},${gCol},${bCol},${(0.55 + rand() * 0.35).toFixed(2)})`;
        ctx.lineWidth = w; ctx.lineCap = 'round';
        const bTone = 110 + Math.round(rand() * 110);
        bCtx.strokeStyle = `rgba(${bTone},${bTone},${bTone},0.8)`;
        bCtx.lineWidth = w; bCtx.lineCap = 'round';
        const dx1 = Math.cos(ang) * len + bend, dy1 = Math.sin(ang) * len;
        const cx = Math.cos(ang) * len * 0.5 + bend * 0.25, cy = Math.sin(ang) * len * 0.5;
        for (let ox = -S; ox <= S; ox += S) {
          for (let oy = -S; oy <= S; oy += S) {
            const px = x + ox, py = y + oy;
            if (px < -32 || px > S + 32 || py < -32 || py > S + 32) continue;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + cx, py + cy, px + dx1, py + dy1); ctx.stroke();
            bCtx.beginPath(); bCtx.moveTo(px, py); bCtx.quadraticCurveTo(px + cx, py + cy, px + dx1, py + dy1); bCtx.stroke();
          }
        }
      }
      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(rx, ry);
      map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(rx, ry);
      bumpMap.anisotropy = 4;
      return { map, bumpMap };
    }

    // ---- Asphalt: aggregate, faint wheel-track wear, sealed cracks, oil stains
    function createAsphaltTex() {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = b.height = S;
      const bCtx = b.getContext('2d');
      const nLow = _texNoise(6, 5501), nMid = _texNoise(23, 6101);
      const img = ctx.createImageData(S, S), bmp = bCtx.createImageData(S, S);
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const u = x / S, v = y / S, i = (y * S + x) * 4;
          const low = nLow(u, v), mid = nMid(u, v);
          const track = Math.exp(-Math.pow((u - 0.29) / 0.075, 2)) + Math.exp(-Math.pow((u - 0.71) / 0.075, 2));
          const base = 38 + (low - 0.5) * 16 + (mid - 0.5) * 10 - track * 7;
          const g = (Math.random() - 0.5) * 12;
          img.data[i] = Math.max(0, Math.min(255, base + g - 1));
          img.data[i + 1] = Math.max(0, Math.min(255, base + 1 + g));
          img.data[i + 2] = Math.max(0, Math.min(255, base + 4 + g * 1.05));
          img.data[i + 3] = 255;
          const bv = Math.max(0, Math.min(255, 118 + (Math.random() - 0.5) * 110 + (mid - 0.5) * 36 - track * 10));
          bmp.data[i] = bmp.data[i + 1] = bmp.data[i + 2] = bv; bmp.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0); bCtx.putImageData(bmp, 0, 0);
      // exposed aggregate flecks
      for (let k = 0; k < 2600; k++) {
        const x = Math.random() * S, y = Math.random() * S, s = 0.7 + Math.random() * 1.8;
        const light = Math.random() < 0.55;
        ctx.fillStyle = light ? 'rgba(150,146,138,' + (0.10 + Math.random() * 0.20).toFixed(2) + ')' : 'rgba(12,12,14,' + (0.18 + Math.random() * 0.25).toFixed(2) + ')';
        ctx.fillRect(x, y, s, s);
      }
      // sealed hairline cracks
      ctx.lineCap = 'round';
      for (let cr = 0; cr < 3; cr++) {
        let x = 30 + Math.random() * (S - 60), y = 10;
        ctx.strokeStyle = 'rgba(10,10,12,0.45)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y);
        while (y < S - 10) { x += (Math.random() - 0.5) * 26; y += 14 + Math.random() * 26; ctx.lineTo(x, y); }
        ctx.stroke();
      }
      // oil drip blotches
      for (let k = 0; k < 3; k++) {
        const x = 60 + Math.random() * (S - 120), y = 60 + Math.random() * (S - 120), r = 22 + Math.random() * 32;
        const gr = ctx.createRadialGradient(x, y, 2, x, y, r);
        gr.addColorStop(0, 'rgba(8,8,10,0.22)'); gr.addColorStop(1, 'rgba(8,8,10,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(1, 1); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(1, 1); bumpMap.anisotropy = 4;
      return { map, bumpMap };
    }

    // ---- Window glazing: sky-reflecting glass, panes & frame + night glow map
    function createWindowTex() {
      const S = 256;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const e = document.createElement('canvas'); e.width = e.height = S;
      const eCtx = e.getContext('2d');
      // glass base
      const gr = ctx.createLinearGradient(0, 0, 0, S);
      gr.addColorStop(0, '#7d9bb2'); gr.addColorStop(0.32, '#456275'); gr.addColorStop(0.68, '#22343f'); gr.addColorStop(1, '#131e26');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, S, S);
      // mullions 2 x 2 panes
      ctx.fillStyle = '#26221f';
      ctx.fillRect(0, 0, S, 15); ctx.fillRect(0, S - 15, S, 15); ctx.fillRect(0, 0, 15, S); ctx.fillRect(S - 15, 0, 15, S);
      ctx.fillRect(S / 2 - 5, 0, 10, S); ctx.fillRect(0, S / 2 - 5, S, 10);
      // frame bevel light catch
      ctx.fillStyle = 'rgba(255,235,205,0.16)';
      ctx.fillRect(15, 15, S - 30, 2); ctx.fillRect(15, 15, 2, S - 30);
      ctx.fillRect(S / 2 + 5, 15, 2, S - 30);
      // reflection diagonals & faint blinds per pane
      for (let p = 0; p < 4; p++) {
        const px = (p % 2) * S / 2 + 15, py = Math.floor(p / 2) * S / 2 + 15, pw = S / 2 - 25, ph = S / 2 - 20;
        ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
        const dg = ctx.createLinearGradient(px, py, px + pw, py + ph);
        dg.addColorStop(0.0, 'rgba(210,235,250,0.0)'); dg.addColorStop(0.34, 'rgba(210,235,250,0.26)');
        dg.addColorStop(0.46, 'rgba(210,235,250,0.08)'); dg.addColorStop(0.6, 'rgba(255,255,255,0.16)'); dg.addColorStop(0.72, 'rgba(255,255,255,0)');
        ctx.fillStyle = dg; ctx.fillRect(px, py, pw, ph);
        // blinds / interior slats
        if (p === 1 || p === 2) {
          ctx.strokeStyle = 'rgba(20,24,28,0.22)'; ctx.lineWidth = 1;
          for (let b = 6; b < ph; b += 6) { ctx.beginPath(); ctx.moveTo(px, py + b); ctx.lineTo(px + pw, py + b); ctx.stroke(); }
        }
        // lower interior darkening
        const lg = ctx.createLinearGradient(px, py + ph * 0.55, px, py + ph);
        lg.addColorStop(0, 'rgba(6,10,14,0)'); lg.addColorStop(1, 'rgba(6,10,14,0.45)');
        ctx.fillStyle = lg; ctx.fillRect(px, py + ph * 0.55, pw, ph * 0.45);
        // grime in corners
        const cg = ctx.createRadialGradient(px + pw * 0.5, py + ph * 0.5, ph * 0.2, px + pw * 0.5, py + ph * 0.5, ph * (0.75 + (p % 2) * 0.2));
        cg.addColorStop(0, 'rgba(40,46,42,0)'); cg.addColorStop(1, 'rgba(40,46,42,0.20)');
        ctx.fillStyle = cg; ctx.fillRect(px, py, pw, ph);
        ctx.restore();
      }
      // emissive map: warm lit panes (some dark), frames stay black
      eCtx.fillStyle = '#000'; eCtx.fillRect(0, 0, S, S);
      const lit = [1, 1, 0, 1]; // deterministic: 3 of 4 panes lit, one dark room
      for (let p = 0; p < 4; p++) {
        if (!lit[p]) continue;
        const px = (p % 2) * S / 2 + 15, py = Math.floor(p / 2) * S / 2 + 15, pw = S / 2 - 25, ph = S / 2 - 20;
        const eg = eCtx.createLinearGradient(px, py, px, py + ph);
        const warmA = p === 2 ? '#ffb867' : (p === 1 ? '#ffd9a1' : '#ffe2b5');
        const warmB = p === 2 ? '#e08b3a' : (p === 1 ? '#f0b56a' : '#e9ad63');
        eg.addColorStop(0, warmA); eg.addColorStop(0.55, warmB); eg.addColorStop(1, '#8a5426');
        eCtx.fillStyle = eg; eCtx.fillRect(px, py, pw, ph);
        // soft dark curtain/blinds silhouette in the glow
        eCtx.fillStyle = 'rgba(52,28,10,0.42)';
        eCtx.fillRect(px, py, pw * 0.16, ph); eCtx.fillRect(px + pw * 0.86, py, pw * 0.14, ph);
        eCtx.fillStyle = 'rgba(64,34,12,0.28)'; eCtx.fillRect(px, py + ph * 0.62, pw, ph * 0.38);
      }
      // keep frames dark in emissive
      eCtx.fillStyle = '#000';
      eCtx.fillRect(0, 0, S, 15); eCtx.fillRect(0, S - 15, S, 15); eCtx.fillRect(0, 0, 15, S); eCtx.fillRect(S - 15, 0, 15, S);
      eCtx.fillRect(S / 2 - 5, 0, 10, S); eCtx.fillRect(0, S / 2 - 5, S, 10);
      const map = new THREE.CanvasTexture(c);
      map.encoding = THREE.sRGBEncoding; map.anisotropy = 4;
      const emissiveMap = new THREE.CanvasTexture(e);
      emissiveMap.encoding = THREE.sRGBEncoding;
      return { map, emissiveMap };
    }

    // ---- Dark timber / varnished wood with grain, knots and plank joints
    function createWoodTex() {
      const S = 256;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = c.height = S;
      const bCtx = b.getContext('2d');
      ctx.fillStyle = '#3d2416'; ctx.fillRect(0, 0, S, S);
      bCtx.fillStyle = '#909090'; bCtx.fillRect(0, 0, S, S);
      for (let k = 0; k < 190; k++) {
        const x = Math.random() * S, w = 0.7 + Math.random() * 2.6, dark = Math.random() < 0.6;
        const col = dark ? 'rgba(22,11,5,' + (0.12 + Math.random() * 0.24).toFixed(2) + ')' : 'rgba(140,92,52,' + (0.10 + Math.random() * 0.22).toFixed(2) + ')';
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
        let px = x; ctx.moveTo(px, 0);
        for (let y = 0; y <= S; y += 16) { px = x + Math.sin(y * 0.045 + k * 1.7) * (2 + Math.random() * 5); ctx.lineTo(px, y); }
        ctx.stroke();
        bCtx.strokeStyle = dark ? 'rgba(40,40,40,0.5)' : 'rgba(220,220,220,0.4)'; bCtx.lineWidth = w; bCtx.beginPath();
        px = x; bCtx.moveTo(px, 0);
        for (let y = 0; y <= S; y += 16) { px = x + Math.sin(y * 0.045 + k * 1.7) * (2 + Math.random() * 5); bCtx.lineTo(px, y); }
        bCtx.stroke();
      }
      for (let kn = 0; kn < 4; kn++) {
        const x = 30 + Math.random() * (S - 60), y = 30 + Math.random() * (S - 60);
        for (let r = 12; r > 1; r -= 2.4) {
          ctx.strokeStyle = 'rgba(22,10,4,0.5)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.ellipse(x, y, r * 0.62, r * 1.3, 0.2, 0, 6.283); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(18,8,3,0.75)'; ctx.beginPath(); ctx.ellipse(x, y, 3, 5, 0.2, 0, 6.283); ctx.fill();
      }
      // plank joints vertically
      for (let x = 0; x < S; x += 64) {
        ctx.fillStyle = 'rgba(12,7,4,0.72)'; ctx.fillRect(x, 0, 2.5, S);
        ctx.fillStyle = 'rgba(130,88,52,0.22)'; ctx.fillRect(x + 2.5, 0, 1.5, S);
        bCtx.fillStyle = '#1c1c1c'; bCtx.fillRect(x, 0, 2.5, S);
      }
      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(1, 1); map.anisotropy = 4;
      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(1, 1);
      return { map, bumpMap };
    }

    // ---- Standing-seam zinc/aluminium roof sheet with weathering
    function createMetalRoofTex() {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = c.height = S;
      const bCtx = b.getContext('2d');
      const nLow = _texNoise(6, 8101), nMid = _texNoise(29, 8209);
      const img = ctx.createImageData(S, S), bmp = bCtx.createImageData(S, S);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const u = x / S, v = y / S, i = (y * S + x) * 4;
        const low = nLow(u, v), mid = nMid(u, v);
        const seam = Math.abs(((u * 8) % 1) - 0.5);
        const rib = seam > 0.47 ? 0.62 : (seam > 0.40 ? 1.12 : 1.0);
        const base = (204 + (low - 0.5) * 26 + (mid - 0.5) * 16) * rib;
        img.data[i] = Math.max(0, Math.min(255, base - 2)); img.data[i + 1] = Math.max(0, Math.min(255, base + 1));
        img.data[i + 2] = Math.max(0, Math.min(255, base + 3)); img.data[i + 3] = 255;
        const bv = Math.max(0, Math.min(255, rib > 1.05 ? 245 : (rib < 0.8 ? 95 : 140 + (mid - 0.5) * 28)));
        bmp.data[i] = bmp.data[i + 1] = bmp.data[i + 2] = bv; bmp.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0); bCtx.putImageData(bmp, 0, 0);
      // grime streaks and rust speckles near seams
      for (let k = 0; k < 34; k++) {
        const x = Math.random() * S, y = Math.random() * S * 0.7, len = 60 + Math.random() * 150;
        const gr = ctx.createLinearGradient(x, y, x, y + len);
        gr.addColorStop(0, 'rgba(96,88,72,0.16)'); gr.addColorStop(1, 'rgba(96,88,72,0)');
        ctx.fillStyle = gr; ctx.fillRect(x, y, 2 + Math.random() * 5, len);
      }
      for (let k = 0; k < 60; k++) {
        ctx.fillStyle = 'rgba(128,74,38,' + (0.12 + Math.random() * 0.25).toFixed(2) + ')';
        ctx.fillRect(Math.random() * S, Math.random() * S, 1 + Math.random() * 2.5, 1 + Math.random() * 2.5);
      }
      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(0.22, 0.22); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(0.22, 0.22); bumpMap.anisotropy = 4;
      return { map, bumpMap };
    }

    // ---- Weathered board-formed concrete / stone plinths
    function createConcreteTex() {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = c.height = S;
      const bCtx = b.getContext('2d');
      const nLow = _texNoise(5, 9103), nMid = _texNoise(19, 9209), nFine = _texNoise(67, 9311);
      const img = ctx.createImageData(S, S), bmp = bCtx.createImageData(S, S);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const u = x / S, v = y / S, i = (y * S + x) * 4;
        const low = nLow(u, v), mid = nMid(u, v), fine = nFine(u, v);
        const mott = (low - 0.5) * 0.7 + (mid - 0.5) * 0.42 + (fine - 0.5) * 0.26;
        const base = 186 + mott * 36 + (Math.random() - 0.5) * 11;
        img.data[i] = Math.max(0, Math.min(255, base + 4)); img.data[i + 1] = Math.max(0, Math.min(255, base)); img.data[i + 2] = Math.max(0, Math.min(255, base - 6)); img.data[i + 3] = 255;
        const bv = Math.max(0, Math.min(255, 128 + mott * 84 + (Math.random() - 0.5) * 34));
        bmp.data[i] = bmp.data[i + 1] = bmp.data[i + 2] = bv; bmp.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0); bCtx.putImageData(bmp, 0, 0);
      for (let k = 0; k < 280; k++) {
        const r = 0.7 + Math.random() * 2.2;
        ctx.fillStyle = 'rgba(66,58,48,' + (0.08 + Math.random() * 0.16).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(Math.random() * S, Math.random() * S, r, 0, 6.283); ctx.fill();
      }
      for (let k = 0; k < 9; k++) {
        const x = Math.random() * S;
        const gr = ctx.createLinearGradient(0, 0, 0, S);
        gr.addColorStop(0, 'rgba(62,54,42,0.10)'); gr.addColorStop(0.6, 'rgba(62,54,42,0.03)'); gr.addColorStop(1, 'rgba(62,54,42,0)');
        ctx.fillStyle = gr; ctx.fillRect(x, 0, 4 + Math.random() * 20, S);
      }
      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(2, 2); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(2, 2);
      return { map, bumpMap };
    }

    // ---- Tree bark: fibrous ridges, lichen bloom
    function createBarkTex() {
      const W = 256, H = 512;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = W; b.height = H;
      const bCtx = b.getContext('2d');
      ctx.fillStyle = '#6a4a34'; ctx.fillRect(0, 0, W, H);
      bCtx.fillStyle = '#808080'; bCtx.fillRect(0, 0, W, H);
      const nLow = _texNoise(4, 1201), nMid = _texNoise(13, 1303);
      for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
        const n = (nLow(x / W, y / H) - 0.5) * 30 + (nMid(x / W, y / H) - 0.5) * 20;
        ctx.fillStyle = 'rgba(' + Math.round(n + 110) + ',' + Math.round(n + 82) + ',' + Math.round(n + 60) + ',0.14)';
        ctx.fillRect(x, y, 2, 2);
      }
      for (let k = 0; k < 150; k++) {
        const x = Math.random() * W, w = 1.2 + Math.random() * 5, dark = Math.random() < 0.58;
        const amp = 3 + Math.random() * 9, ph = Math.random() * 6.28, fr = 0.012 + Math.random() * 0.02;
        ctx.strokeStyle = dark ? 'rgba(30,19,12,' + (0.35 + Math.random() * 0.35).toFixed(2) + ')' : 'rgba(168,136,104,' + (0.20 + Math.random() * 0.28).toFixed(2) + ')';
        ctx.lineWidth = w; ctx.beginPath();
        for (let y = 0; y <= H; y += 16) {
          const px = x + Math.sin(y * fr + ph) * amp;
          if (y === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
        }
        ctx.stroke();
        bCtx.strokeStyle = dark ? 'rgba(20,20,20,0.6)' : 'rgba(235,235,235,0.5)';
        bCtx.lineWidth = w; bCtx.beginPath();
        for (let y = 0; y <= H; y += 16) {
          const px = x + Math.sin(y * fr + ph) * amp;
          if (y === 0) bCtx.moveTo(px, y); else bCtx.lineTo(px, y);
        }
        bCtx.stroke();
      }
      // lichen / moss patches
      for (let k = 0; k < 26; k++) {
        const x = Math.random() * W, y = Math.random() * H, r = 6 + Math.random() * 18;
        const gr = ctx.createRadialGradient(x, y, 1, x, y, r);
        const green = Math.random() < 0.6;
        gr.addColorStop(0, green ? 'rgba(108,126,84,0.34)' : 'rgba(196,192,170,0.28)');
        gr.addColorStop(1, green ? 'rgba(108,126,84,0)' : 'rgba(196,192,170,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(2, 2); map.anisotropy = 4;
      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(2, 2);
      return { map, bumpMap };
    }

    // ---- Leafy canopy texture: dappled foliage clumps for tree crowns
    function createFoliageTex() {
      const S = 512;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = c.height = S;
      const bCtx = b.getContext('2d');
      const nLow = _texNoise(5, 1411), nMid = _texNoise(17, 1511), nFine = _texNoise(53, 1613);
      const img = ctx.createImageData(S, S), bmp = bCtx.createImageData(S, S);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const u = x / S, v = y / S, i = (y * S + x) * 4;
        const low = nLow(u, v), mid = nMid(u, v), fine = nFine(u, v);
        const f = low * 0.42 + mid * 0.36 + fine * 0.22;
        const sh = 0.62 + f * 0.62; // 0.62..1.24
        img.data[i] = Math.max(0, Math.min(255, 190 * sh));
        img.data[i + 1] = Math.max(0, Math.min(255, 206 * sh));
        img.data[i + 2] = Math.max(0, Math.min(255, 172 * sh)); img.data[i + 3] = 255;
        const bv = Math.max(0, Math.min(255, 70 + f * 150 + (fine - 0.5) * 60));
        bmp.data[i] = bmp.data[i + 1] = bmp.data[i + 2] = bv; bmp.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0); bCtx.putImageData(bmp, 0, 0);
      // thousands of small leaf daubs (wrapped for seamless tiling)
      let sd = 0x1f3d5b79;
      const rand = () => { sd = (sd + 0x6D2B79F5) >>> 0; let t = Math.imul(sd ^ (sd >>> 15), sd | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      for (let k = 0; k < 3600; k++) {
        const x = rand() * S, y = rand() * S, a = rand() * 6.283, l = 3 + rand() * 7, w = 1.3 + rand() * 2.6;
        const light = rand() < 0.46;
        ctx.fillStyle = light ? 'rgba(236,244,208,' + (0.20 + rand() * 0.34).toFixed(2) + ')' : 'rgba(44,58,34,' + (0.20 + rand() * 0.34).toFixed(2) + ')';
        bCtx.fillStyle = light ? 'rgba(238,238,238,0.5)' : 'rgba(26,26,26,0.5)';
        for (let ox = -S; ox <= S; ox += S) for (let oy = -S; oy <= S; oy += S) {
          const px = x + ox, py = y + oy;
          if (px < -14 || px > S + 14 || py < -14 || py > S + 14) continue;
          ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, l, w, 0, 0, 6.283); ctx.fill(); ctx.restore();
          bCtx.save(); bCtx.translate(px, py); bCtx.rotate(a); bCtx.beginPath(); bCtx.ellipse(0, 0, l, w, 0, 0, 6.283); bCtx.fill(); bCtx.restore();
        }
      }
      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(2, 2); map.anisotropy = 4;
      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(2, 2);
      return { map, bumpMap };
    }

    // ---- Cattail reed stalk: green culm with brown velvety seed head near tip
    function createReedTex() {
      const W = 32, H = 256;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      const gr = ctx.createLinearGradient(0, 0, W, 0);
      gr.addColorStop(0, '#335a19'); gr.addColorStop(0.45, '#7fae43'); gr.addColorStop(0.62, '#6c9a36'); gr.addColorStop(1, '#2c4d16');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      for (let k = 0; k < 26; k++) {
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(20,44,10,0.18)' : 'rgba(190,225,130,0.14)';
        ctx.fillRect(Math.random() * W, 68 + Math.random() * (H - 74), 1 + Math.random() * 2, 20 + Math.random() * 70);
      }
      // brown cattail head occupying the top ~26%
      const hg = ctx.createLinearGradient(0, 4, W, 4);
      hg.addColorStop(0, '#3d2412'); hg.addColorStop(0.42, '#8a5a2f'); hg.addColorStop(0.62, '#6f4522'); hg.addColorStop(1, '#2f1b0d');
      ctx.fillStyle = hg; ctx.fillRect(3, 8, W - 6, 60);
      for (let k = 0; k < 140; k++) {
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(30,16,6,0.35)' : 'rgba(190,140,84,0.28)';
        ctx.fillRect(3 + Math.random() * (W - 6), 8 + Math.random() * 60, 1.4, 1.4);
      }
      // pale spike above head
      ctx.fillStyle = '#b59a62'; ctx.fillRect(W / 2 - 1.5, 0, 3, 9);
      const t = new THREE.CanvasTexture(c);
      t.encoding = THREE.sRGBEncoding; t.anisotropy = 2;
      return { map: t };
    }

    // ---- Bamboo culm: 4 nodes per tile, glossy green internodes, waxy rings
    function createBambooTex() {
      const W = 128, H = 512;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = W; b.height = H;
      const bCtx = b.getContext('2d');
      // cylindrical lighting gradient across the culm
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0.0, '#34521c'); g.addColorStop(0.18, '#5b8a2e'); g.addColorStop(0.42, '#8fba4e');
      g.addColorStop(0.60, '#6a9a38'); g.addColorStop(0.84, '#446d22'); g.addColorStop(1.0, '#2b4416');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const bg = bCtx.createLinearGradient(0, 0, W, 0);
      bg.addColorStop(0, '#3a3a3a'); bg.addColorStop(0.45, '#e8e8e8'); bg.addColorStop(0.62, '#bcbcbc'); bg.addColorStop(1, '#303030');
      bCtx.fillStyle = bg; bCtx.fillRect(0, 0, W, H);
      // vertical grain & subtle mottling
      for (let k = 0; k < 90; k++) {
        const x = Math.random() * W, w = 0.7 + Math.random() * 2;
        ctx.fillStyle = Math.random() < 0.55 ? 'rgba(26,50,14,0.18)' : 'rgba(200,228,140,0.14)';
        ctx.fillRect(x, 0, w, H);
        bCtx.fillStyle = Math.random() < 0.5 ? 'rgba(30,30,30,0.28)' : 'rgba(238,238,238,0.22)';
        bCtx.fillRect(x, 0, w, H);
      }
      for (let k = 0; k < 26; k++) {
        const x = 8 + Math.random() * (W - 16), y = Math.random() * H, r = 2 + Math.random() * 5;
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(48,62,24,0.16)' : 'rgba(196,204,150,0.13)';
        ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, Math.random() * 3, 0, 6.283); ctx.fill();
      }
      // nodes: dark ring, pale waxy band below it, raised lip shadow above
      for (let n = 0; n < 4; n++) {
        const y = 64 + n * 128;
        ctx.fillStyle = 'rgba(28,40,14,0.85)'; ctx.fillRect(0, y - 3, W, 6);
        ctx.fillStyle = 'rgba(224,232,196,0.82)'; ctx.fillRect(0, y + 3, W, 7);
        ctx.fillStyle = 'rgba(150,170,100,0.30)'; ctx.fillRect(0, y + 10, W, 4);
        ctx.fillStyle = 'rgba(255,255,235,0.22)'; ctx.fillRect(0, y - 4, W, 1.6);
        bCtx.fillStyle = '#181818'; bCtx.fillRect(0, y - 3, W, 6);
        bCtx.fillStyle = '#bdbdbd'; bCtx.fillRect(0, y + 3, W, 7);
        bCtx.fillStyle = '#f4f4f4'; bCtx.fillRect(0, y - 4, W, 1.6);
      }
      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.anisotropy = 4;
      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
      return { map, bumpMap };
    }

    // ---- Mown sports turf with mower stripes & wear
    function createTurfTex() {
      const S = 256;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = c.height = S;
      const bCtx = b.getContext('2d');
      const stripes = 8, sw = S / stripes;
      for (let i = 0; i < stripes; i++) {
        const light = i % 2 === 0;
        const gr = ctx.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
        gr.addColorStop(0, light ? '#3c7e2f' : '#2d6a25'); gr.addColorStop(0.5, light ? '#478f38' : '#35782b'); gr.addColorStop(1, light ? '#3c7e2f' : '#2d6a25');
        ctx.fillStyle = gr; ctx.fillRect(i * sw, 0, sw, S);
      }
      const img = ctx.getImageData(0, 0, S, S), bmp = bCtx.createImageData(S, S);
      for (let i = 0; i < S * S; i++) {
        const k = i * 4, n = (Math.random() - 0.5) * 18;
        img.data[k] = Math.max(0, Math.min(255, img.data[k] + n * 0.7));
        img.data[k + 1] = Math.max(0, Math.min(255, img.data[k + 1] + n));
        img.data[k + 2] = Math.max(0, Math.min(255, img.data[k + 2] + n * 0.5));
        const bv = Math.max(0, Math.min(255, 128 + (Math.random() - 0.5) * 150));
        bmp.data[k] = bmp.data[k + 1] = bmp.data[k + 2] = bv; bmp.data[k + 3] = 255;
      }
      ctx.putImageData(img, 0, 0); bCtx.putImageData(bmp, 0, 0);
      // worn goalmouth / centre patches
      for (let k = 0; k < 14; k++) {
        const x = Math.random() * S, y = Math.random() * S, r = 8 + Math.random() * 22;
        const gr = ctx.createRadialGradient(x, y, 1, x, y, r);
        gr.addColorStop(0, 'rgba(124,108,66,0.30)'); gr.addColorStop(1, 'rgba(124,108,66,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(1, 1); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(1, 1);
      return { map, bumpMap };
    }

    // ---- Terracotta clay court surface with brushed sand texture
    function createCourtTex() {
      const S = 256;
      const c = document.createElement('canvas'); c.width = c.height = S;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas'); b.width = c.height = S;
      const bCtx = b.getContext('2d');
      const nLow = _texNoise(6, 1801), nMid = _texNoise(23, 1811);
      const img = ctx.createImageData(S, S), bmp = bCtx.createImageData(S, S);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const u = x / S, v = y / S, i = (y * S + x) * 4;
        const low = nLow(u, v), mid = nMid(u, v), br = Math.sin((v * 90 + Math.sin(u * 11) * 1.5)) * 3;
        const m = (low - 0.5) * 26 + (mid - 0.5) * 16 + br + (Math.random() - 0.5) * 10;
        img.data[i] = Math.max(0, Math.min(255, 178 + m)); img.data[i + 1] = Math.max(0, Math.min(255, 92 + m * 0.55));
        img.data[i + 2] = Math.max(0, Math.min(255, 64 + m * 0.42)); img.data[i + 3] = 255;
        const bv = Math.max(0, Math.min(255, 128 + (Math.random() - 0.5) * 110 + br * 2));
        bmp.data[i] = bmp.data[i + 1] = bmp.data[i + 2] = bv; bmp.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0); bCtx.putImageData(bmp, 0, 0);
      for (let k = 0; k < 20; k++) {
        const x = Math.random() * S, y = Math.random() * S, r = 10 + Math.random() * 26;
        const gr = ctx.createRadialGradient(x, y, 1, x, y, r);
        gr.addColorStop(0, Math.random() < 0.5 ? 'rgba(224,176,140,0.22)' : 'rgba(96,46,30,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.repeat.set(2, 1); map.anisotropy = 8;
      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(2, 1);
      return { map, bumpMap };
    }


    function createSignboardTex(lines, sizes) {
      const w = 1024, h = 256, c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#1e3a8a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      lines.forEach((ln, i) => {
        ctx.font = `bold ${sizes[i]}px "Inter", Arial, sans-serif`;
        ctx.fillText(ln, w / 2, ((i + 1) / (lines.length + 1)) * h);
      });
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
      return t;
    }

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
    const grassTex = createGrassTex(32, 30);
    const concreteTex = createConcreteTex();
    const woodTex = createWoodTex();
    const metalRoofTex = createMetalRoofTex();
    const windowTex = createWindowTex();
    const barkTex = createBarkTex();
    const foliageTex = createFoliageTex();
    const reedTex = createReedTex();
    const bambooTex = createBambooTex();
    const turfTex = createTurfTex();
    const courtTex = createCourtTex();
    turfTex.map.repeat.set(2, 1); turfTex.bumpMap.repeat.set(2, 1);
    courtTex.map.repeat.set(2, 2); courtTex.bumpMap.repeat.set(2, 2);
    // Compound wall reuses the weathered concrete tiling with a wide repeat.
    const wallConcMap = concreteTex.map.clone(); wallConcMap.needsUpdate = true; wallConcMap.repeat.set(26, 1.4);
    const wallConcBump = concreteTex.bumpMap.clone(); wallConcBump.needsUpdate = true; wallConcBump.repeat.set(26, 1.4);

    const matWall = new THREE.MeshStandardMaterial({ map: plasterA.map, bumpMap: plasterA.bumpMap, bumpScale: 0.06, roughness: 0.9, metalness: 0.02 });
    const matPavWall = new THREE.MeshStandardMaterial({ map: plasterPav.map, bumpMap: plasterPav.bumpMap, bumpScale: 0.055, roughness: 0.88, metalness: 0.02 });
    const matCol = new THREE.MeshStandardMaterial({ map: plasterPav.map, bumpMap: plasterPav.bumpMap, bumpScale: 0.035, color: 0xfbf1e2, roughness: 0.8, metalness: 0.02 });
    const matOrangePlinth = new THREE.MeshStandardMaterial({ color: 0xc96a28, roughness: 0.8, metalness: 0.04 });
    const matWhiteTrim = new THREE.MeshStandardMaterial({ map: plasterPav.map, bumpMap: plasterPav.bumpMap, bumpScale: 0.022, color: 0xf4f1ea, roughness: 0.62, metalness: 0.04 });
    const matMetalRoof = new THREE.MeshStandardMaterial({ map: metalRoofTex.map, bumpMap: metalRoofTex.bumpMap, bumpScale: 0.05, color: 0xd6dde2, roughness: 0.4, metalness: 0.45 });
    const flatRoofMap = metalRoofTex.map.clone(); flatRoofMap.needsUpdate = true; flatRoofMap.repeat.set(4.5, 1.15);
    const flatRoofBump = metalRoofTex.bumpMap.clone(); flatRoofBump.needsUpdate = true; flatRoofBump.repeat.set(4.5, 1.15);
    const matFlatRoof = new THREE.MeshStandardMaterial({ map: flatRoofMap, bumpMap: flatRoofBump, bumpScale: 0.06, color: 0xaeb6ba, roughness: 0.52, metalness: 0.38 });
    const matClayRoof = new THREE.MeshStandardMaterial({ map: tileMain.map, bumpMap: tileMain.bumpMap, bumpScale: 0.2, roughness: 0.78, metalness: 0.04, side: THREE.DoubleSide });
    const matAwningRoof = new THREE.MeshStandardMaterial({ map: tileAwning.map, bumpMap: tileAwning.bumpMap, bumpScale: 0.16, roughness: 0.76, metalness: 0.04, side: THREE.DoubleSide });
    const matCupolaRoof = new THREE.MeshStandardMaterial({ map: tileCupola.map, bumpMap: tileCupola.bumpMap, bumpScale: 0.16, roughness: 0.78, metalness: 0.04, side: THREE.DoubleSide });
    const matDarkWood = new THREE.MeshStandardMaterial({ map: woodTex.map, bumpMap: woodTex.bumpMap, bumpScale: 0.04, color: 0xd9ad84, roughness: 0.48, metalness: 0.04 });
    const matGlass = new THREE.MeshStandardMaterial({ map: windowTex.map, emissiveMap: windowTex.emissiveMap, emissive: 0xffdca8, emissiveIntensity: 0.03, roughness: 0.16, metalness: 0.35, envMapIntensity: 1.15 });
    const matRecessed = new THREE.MeshStandardMaterial({ color: 0x201b18, roughness: 0.94, metalness: 0.02 });
    const matConcrete = new THREE.MeshStandardMaterial({ map: concreteTex.map, bumpMap: concreteTex.bumpMap, bumpScale: 0.07, color: 0xe2d3c0, roughness: 0.92, metalness: 0.02 });
    const matPaver = new THREE.MeshStandardMaterial({ map: paverTex.map, bumpMap: paverTex.bumpMap, bumpScale: 0.1, roughness: 0.86, metalness: 0.02 });
    const matAsphalt = new THREE.MeshStandardMaterial({ map: asphaltTex.map, bumpMap: asphaltTex.bumpMap, bumpScale: 0.08, roughness: 0.82, metalness: 0.02 });
    const matPole = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.6 });
    const matWater = new THREE.MeshStandardMaterial({ color: 0x123f46, roughness: 0.05, metalness: 0.85, transparent: true, opacity: 0.92 });
    const matTurf = new THREE.MeshStandardMaterial({ map: turfTex.map, bumpMap: turfTex.bumpMap, bumpScale: 0.05, color: 0x7f9a68, roughness: 0.95, metalness: 0.0, envMapIntensity: 0.35 });
    const matCourt = new THREE.MeshStandardMaterial({ map: courtTex.map, bumpMap: courtTex.bumpMap, bumpScale: 0.05, roughness: 0.9, metalness: 0.0 });

    // =========================================================================
    // 5. GEOMETRY HELPERS & COLLISION / WALKABLE ZONES
    // =========================================================================
    const solidBoxes = [];
    const walkableZones = [];

    function registerSolid(cx, cy, cz, w, h, d) {
      solidBoxes.push({
        minX: cx - w / 2, maxX: cx + w / 2,
        minY: cy - h / 2, maxY: cy + h / 2,
        minZ: cz - d / 2, maxZ: cz + d / 2
      });
    }

    const destructibles = [];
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
    const campus = new THREE.Group();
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

    const streetLampLights = [];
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
    const AX = -5, AZ = -32;
    blockA.position.set(AX, 0, AZ);
    campus.add(blockA);

    const wingW = 36, wingD = 9, floorH = 3.55, totalH = floorH * 3;
    addBox(blockA, wingW + 0.6, 0.36, wingD + 0.5, 0, 0.18, -5.5, matConcrete);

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
    const pondWater = new THREE.Mesh(new THREE.CircleGeometry(8.5, 32), matWater);
    pondWater.rotation.x = -Math.PI / 2; pondWater.position.set(-48, 0.06, 44);
    pondWater.scale.set(1.15, 0.85, 1); campus.add(pondWater);
    [[-46, 43], [-50, 45], [-47, 46], [-45, 41]].forEach(([px, pz]) => {
      const pad = new THREE.Mesh(new THREE.CircleGeometry(0.45, 14), new THREE.MeshStandardMaterial({ color: 0x2d7020 }));
      pad.rotation.x = -Math.PI / 2; pad.position.set(px, 0.08, pz); campus.add(pad);
    });

    const swampWater = new THREE.Mesh(new THREE.CircleGeometry(17, 36), matWater);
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
    const treeKeepouts = [];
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

    // =========================================================================
    // 11. REALISTIC 3D GUNS (RPG-7, RIFLE, PISTOL), AUDIO & PROCEDURAL DESTRUCTION
    // =========================================================================
    const npcs = [];
    const projectiles = [];
    const explosions = [];
    const debrisList = [];
    let hitCount = 0;
    const hitCountEl = document.getElementById('hit-count');
    const weaponNameEl = document.getElementById('weapon-name');

    // Web Audio Synthesizer for realistic gunshots & RPG explosions
    let audioCtx = null;
    let soundMuted = false;
    function ensureAudio() {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        try {
          const p = audioCtx.resume();
          if (p && typeof p.then === 'function') {
            p.then(() => { if (typeof puppyUpdateAmbientAudio === 'function') puppyUpdateAmbientAudio(); }).catch(() => {});
          }
        } catch (err) {}
      }
    }

    function playSound(type) {
      if (soundMuted) return;
      ensureAudio();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const bufSize = audioCtx.sampleRate * (type === 'explosion' ? 0.9 : 0.25);
      const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

      const noise = audioCtx.createBufferSource();
      noise.buffer = buf;
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();

      if (type === 'rpg') {
        filter.type = 'bandpass'; filter.frequency.setValueAtTime(320, now);
        gain.gain.setValueAtTime(0.45, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.24);
      } else if (type === 'explosion') {
        filter.type = 'lowpass'; filter.frequency.setValueAtTime(220, now);
        filter.frequency.exponentialRampToValueAtTime(45, now + 0.85);
        gain.gain.setValueAtTime(0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.88);
      } else if (type === 'rifle') {
        filter.type = 'highpass'; filter.frequency.setValueAtTime(600, now);
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
      } else {
        filter.type = 'bandpass'; filter.frequency.setValueAtTime(900, now);
        gain.gain.setValueAtTime(0.28, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);
      }
      noise.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
      noise.start(now);
    }

    // Build First-Person Weapon Viewmodels attached to Camera
    const weaponRig = new THREE.Group();
    camera.add(weaponRig);
    scene.add(camera);
    weaponRig.visible = false;

    const matGunMetal = new THREE.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.35, metalness: 0.85 });
    const matGunOlive = new THREE.MeshStandardMaterial({ color: 0x3f4d36, roughness: 0.55, metalness: 0.35 });
    const matGunWood = new THREE.MeshStandardMaterial({ color: 0x6b3a1e, roughness: 0.6, metalness: 0.05 });
    const matWarhead = new THREE.MeshStandardMaterial({ color: 0x2f4528, roughness: 0.45, metalness: 0.5 });

    // 1. RPG-7 Model
    const rpgModel = new THREE.Group();
    const rpgTube = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.92, 16), matGunOlive);
    rpgTube.rotation.x = Math.PI / 2; rpgModel.add(rpgTube);
    const rpgWood = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.34, 16), matGunWood);
    rpgWood.rotation.x = Math.PI / 2; rpgWood.position.z = 0.08; rpgModel.add(rpgWood);
    const rpgCone = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.068, 0.18, 16), matGunMetal);
    rpgCone.rotation.x = Math.PI / 2; rpgCone.position.z = 0.52; rpgModel.add(rpgCone);
    const rpgGrip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.13, 0.05), matGunWood);
    rpgGrip.position.set(0, -0.09, -0.14); rpgGrip.rotation.x = 0.25; rpgModel.add(rpgGrip);
    const rpgScope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 12), matGunMetal);
    rpgScope.rotation.x = Math.PI / 2; rpgScope.position.set(-0.045, 0.065, -0.05); rpgModel.add(rpgScope);
    // Loaded PG-7V Warhead
    const rpgRocketHead = new THREE.Group();
    rpgRocketHead.position.set(0, 0, -0.54);
    const coneFront = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.18, 16), matWarhead);
    coneFront.rotation.x = -Math.PI / 2; coneFront.position.z = -0.11; rpgRocketHead.add(coneFront);
    const coneBack = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.025, 0.12, 16), matWarhead);
    coneBack.rotation.x = Math.PI / 2; coneBack.position.z = 0.04; rpgRocketHead.add(coneBack);
    rpgModel.add(rpgRocketHead);
    rpgModel.position.set(0.26, -0.22, -0.45);
    weaponRig.add(rpgModel);

    // 2. Assault Rifle Model
    const rifleModel = new THREE.Group();
    const rBody = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.08, 0.42), matGunMetal);
    rifleModel.add(rBody);
    const rBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.38, 12), matGunMetal);
    rBarrel.rotation.x = Math.PI / 2; rBarrel.position.set(0, 0.015, -0.38); rifleModel.add(rBarrel);
    const rHandguard = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.22), matGunWood);
    rHandguard.position.set(0, -0.005, -0.26); rifleModel.add(rHandguard);
    const rMag = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.18, 0.065), matGunMetal);
    rMag.position.set(0, -0.12, -0.06); rMag.rotation.x = -0.22; rifleModel.add(rMag);
    const rGrip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.12, 0.045), matGunWood);
    rGrip.position.set(0, -0.09, 0.11); rGrip.rotation.x = 0.28; rifleModel.add(rGrip);
    const rOptic = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.04, 0.09), matGunMetal);
    rOptic.position.set(0, 0.06, 0.02); rifleModel.add(rOptic);
    rifleModel.position.set(0.24, -0.22, -0.42);
    rifleModel.visible = false;
    weaponRig.add(rifleModel);

    // 3. Tactical Pistol Model
    const pistolModel = new THREE.Group();
    const pSlide = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.052, 0.24), matGunMetal);
    pistolModel.add(pSlide);
    const pGrip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.12, 0.05), matGunMetal);
    pGrip.position.set(0, -0.075, 0.07); pGrip.rotation.x = 0.22; pistolModel.add(pGrip);
    pistolModel.position.set(0.22, -0.22, -0.38);
    pistolModel.visible = false;
    weaponRig.add(pistolModel);

    let currentWeapon = 'scanner';
    let recoilOffset = 0;
    let fireCooldown = 0;

    function selectWeapon(w) {
      currentWeapon = w;
      rpgModel.visible = w === 'rpg';
      rifleModel.visible = w === 'rifle';
      pistolModel.visible = w === 'pistol';
      weaponNameEl.textContent = w === 'rpg' ? 'RPG-7' : (w === 'rifle' ? 'Assault Rifle' : (w === 'pistol' ? 'Tactical Pistol' : 'Bio-Scanner'));
      document.querySelectorAll('.wpn-btn').forEach(b => b.classList.toggle('btn-active', b.dataset.wpn === w));
      if (window.__vivariumScanner) window.__vivariumScanner.onSelect(w);
    }

    document.querySelectorAll('.wpn-btn').forEach(b => b.addEventListener('click', () => selectWeapon(b.dataset.wpn)));
    document.getElementById('btn-mute').addEventListener('click', e => {
      soundMuted = !soundMuted;
      e.target.textContent = `Sound: ${soundMuted ? 'Off' : 'On'}`;
    });

    // Spawn Patrolling Campus NPCs
    const shirtColors = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0x8b5cf6];
    function spawnNPC(x, z, patrolRadius = 6) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const matShirt = new THREE.MeshStandardMaterial({ color: shirtColors[Math.floor(Math.random() * shirtColors.length)], roughness: 0.7 });
      const matSkin = new THREE.MeshStandardMaterial({ color: 0xc68642, roughness: 0.7 });
      const matPants = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });

      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.65, 0.26), matShirt);
      torso.position.set(0, 1.1, 0); torso.castShadow = true; g.add(torso);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), matSkin);
      head.position.set(0, 1.62, 0); head.castShadow = true; g.add(head);
      const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.18), matPants); l1.position.set(-0.12, 0.42, 0); g.add(l1);
      const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.18), matPants); l2.position.set(0.12, 0.42, 0); g.add(l2);

      campus.add(g);
      npcs.push({ mesh: g, homeX: x, homeZ: z, radius: patrolRadius, angle: Math.random() * Math.PI * 2, speed: 0.6 + Math.random() * 0.6, respawnTimer: 0 });
    }
    [[-5, -14, 5], [-12, 6, 6], [6, 8, 7], [16, -2, 6], [-34, 18, 5], [40, -10, 6], [-36, -26, 4], [14, 21, 5], [-18, 32, 6], [34, -22, 5]].forEach(([nx, nz, r]) => spawnNPC(nx, nz, r));

    // Pre-generate jagged, randomly-fractured rubble & slab geometries (no cubes!)
    const rubbleGeos = [];
    for (let gIdx = 0; gIdx < 12; gIdx++) {
      const base = gIdx % 3 === 0
        ? new THREE.DodecahedronGeometry(0.42, 0)
        : (gIdx % 3 === 1 ? new THREE.IcosahedronGeometry(0.4, 0) : new THREE.TetrahedronGeometry(0.5, 1));
      const posAttr = base.attributes.position;
      const offsets = {};
      for (let v = 0; v < posAttr.count; v++) {
        const vx = posAttr.getX(v), vy = posAttr.getY(v), vz = posAttr.getZ(v);
        const key = `${vx.toFixed(3)}_${vy.toFixed(3)}_${vz.toFixed(3)}`;
        if (!offsets[key]) {
          offsets[key] = [0.55 + Math.random() * 0.9, 0.45 + Math.random() * 0.95, 0.55 + Math.random() * 0.9];
        }
        const [sx, sy, sz] = offsets[key];
        posAttr.setXYZ(v, vx * sx, vy * sy, vz * sz);
      }
      base.computeVertexNormals();
      rubbleGeos.push(base);
    }

    const smokeMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 1.0, transparent: true, opacity: 0.72 });
    const smokePuffs = [];

    function spawnDebris(pos, mat, count = 8, power = 9, spread = 1.8) {
      for (let i = 0; i < count; i++) {
        const geo = rubbleGeos[Math.floor(Math.random() * rubbleGeos.length)];
        const m = new THREE.Mesh(geo, mat);
        m.scale.set(
          0.6 + Math.random() * 1.4,
          0.35 + Math.random() * 1.1,
          0.6 + Math.random() * 1.4
        );
        m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        m.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * spread, Math.random() * 1.2, (Math.random() - 0.5) * spread));
        m.castShadow = true;
        scene.add(m);
        debrisList.push({
          mesh: m,
          vel: new THREE.Vector3((Math.random() - 0.5) * power * 2.1, 3.5 + Math.random() * power, (Math.random() - 0.5) * power * 2.1),
          rot: new THREE.Vector3((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9),
          life: 5.5 + Math.random() * 2.5
        });
      }
    }

    function spawnDustCloud(pos, count = 6) {
      for (let i = 0; i < count; i++) {
        const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + Math.random() * 0.9, 1), smokeMat.clone());
        s.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 3, Math.random() * 1.5, (Math.random() - 0.5) * 3));
        scene.add(s);
        smokePuffs.push({
          mesh: s,
          vel: new THREE.Vector3((Math.random() - 0.5) * 3, 2.2 + Math.random() * 2.8, (Math.random() - 0.5) * 3),
          age: 0, maxAge: 1.8 + Math.random() * 0.9
        });
      }
    }

    const tmpBox = new THREE.Box3();
    const tmpCenter = new THREE.Vector3();
    function createExplosion(pos, radius = 7.5) {
      playSound('explosion');
      const fb = new THREE.Mesh(
        new THREE.SphereGeometry(0.9, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xff7b00, transparent: true, opacity: 0.95 })
      );
      fb.position.copy(pos);
      scene.add(fb);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.5, 1.3, 24),
        new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(pos.x, Math.max(0.15, pos.y), pos.z);
      scene.add(ring);
      explosions.push({ fb, ring, age: 0, maxAge: 0.65, radius });
      spawnDustCloud(pos, 7);

      // Damage NPCs in blast radius
      for (const n of npcs) {
        if (n.respawnTimer > 0) continue;
        if (n.mesh.position.distanceTo(pos) < radius) {
          n.mesh.visible = false;
          n.respawnTimer = 4.0;
          hitCount++;
          hitCountEl.textContent = hitCount;
          spawnDebris(n.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), matOrangePlinth, 6, 8);
        }
      }

      // Use Box3.distanceToPoint so wide roofs, balconies, awnings & signboards shatter reliably!
      for (const m of destructibles) {
        if (!m.visible) continue;
        tmpBox.setFromObject(m);
        if (tmpBox.distanceToPoint(pos) <= radius) {
          m.userData.hp -= 2;
          if (m.userData.hp <= 0) {
            m.visible = false;
            tmpBox.getCenter(tmpCenter);
            const spawnPt = tmpCenter.clone().lerp(pos, 0.45);
            spawnDebris(spawnPt, m.material, 6, 10, 2.8);
          }
        }
      }
    }

    document.getElementById('btn-reset-campus').addEventListener('click', () => {
      for (const m of destructibles) {
        m.visible = true;
        m.userData.hp = m.userData.maxHp || 1;
      }
      for (const d of debrisList) scene.remove(d.mesh);
      debrisList.length = 0;
    });

    function fireWeapon() {
      if (fireCooldown > 0) return;
      if (currentWeapon === 'scanner') {
        if (window.__vivariumScanner) window.__vivariumScanner.fire();
        return;
      }
      const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
      const startPos = camera.position.clone().addScaledVector(dir, 0.9);

      if (currentWeapon === 'rpg') {
        fireCooldown = 0.85;
        recoilOffset = 0.18;
        rpgRocketHead.visible = false;
        setTimeout(() => { rpgRocketHead.visible = true; }, 750);
        playSound('rpg');

        const rocket = new THREE.Group();
        const rBody = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 10), matWarhead);
        rBody.rotation.x = Math.PI / 2; rocket.add(rBody);
        const rFlame = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
        rFlame.position.z = 0.25; rocket.add(rFlame);
        rocket.position.copy(startPos);
        rocket.lookAt(startPos.clone().add(dir));
        scene.add(rocket);
        projectiles.push({ mesh: rocket, dir: dir.clone(), speed: 38, type: 'rpg', life: 4.0 });
      } else {
        fireCooldown = currentWeapon === 'rifle' ? 0.13 : 0.28;
        recoilOffset = currentWeapon === 'rifle' ? 0.06 : 0.08;
        playSound(currentWeapon);

        const tracer = new THREE.Mesh(
          new THREE.SphereGeometry(0.07, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        tracer.position.copy(startPos);
        scene.add(tracer);
        projectiles.push({ mesh: tracer, dir: dir.clone(), speed: 95, type: currentWeapon, life: 1.5 });
      }
    }

    window.addEventListener('mousedown', e => {
      if (!isFPS || !pointerLocked || fpsMouseFree || e.button !== 0) return;
      // An unlocked mouse belongs to the UI: never fire (or release the scanner
      // dossier) when the click lands on a control such as Open Puppy Lab.
      const t = e.target;
      if (t && t.closest && t.closest('button, a, input, select, textarea, label, #spec-panel, #hud-dock, #top-right-toolbar, #top-left-overlay, #puppy-lab')) return;
      fireWeapon();
    });
    window.addEventListener('keydown', e => {
      if (e.code === 'Digit1') selectWeapon('scanner');
      if (e.code === 'Digit2') selectWeapon('rpg');
      if (e.code === 'Digit3') selectWeapon('rifle');
      if (e.code === 'Digit4') selectWeapon('pistol');
      if (e.code === 'KeyR' && isFPS) document.getElementById('btn-reset-campus').click();
    });
    // Mouse wheel cycles FPS weapons (Bio-Scanner -> RPG-7 -> Rifle -> Pistol).
    window.addEventListener('wheel', e => {
      if (!isFPS) return;
      if (document.body.classList.contains('puppy-lab-open')) return;
      if (typeof window.__fpsMouseFree !== 'undefined' && window.__fpsMouseFree) {
        const t = e.target;
        if (t && t.closest && t.closest('#spec-scroll, .pl-scroll, #puppy-lab, #spec-panel, #hud-dock, textarea, select')) return;
      }
      const order = ['scanner', 'rpg', 'rifle', 'pistol'];
      const cur = order.indexOf(currentWeapon);
      const dir = e.deltaY > 0 ? 1 : (e.deltaY < 0 ? -1 : 0);
      if (!dir) return;
      e.preventDefault();
      selectWeapon(order[(cur + dir + order.length) % order.length]);
    }, { passive: false });

    // =========================================================================
    // 12. HIGH-CONTRAST PHOTOREALISTIC LIGHTING PRESETS
    // =========================================================================
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x4a3b2c, 0.42);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff3d6, 1.65);
    sunLight.position.set(52, 34, 28);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 190;
    const sd = 76;
    sunLight.shadow.camera.left = -sd; sunLight.shadow.camera.right = sd;
    sunLight.shadow.camera.top = sd; sunLight.shadow.camera.bottom = -sd;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.03;
    scene.add(sunLight);

    const porticoFill = new THREE.PointLight(0xffcf96, 0, 18, 1.5);
    porticoFill.position.set(AX, 3.3, AZ + 4.5);
    scene.add(porticoFill);
    const stairFill = new THREE.PointLight(0xffe2bd, 0.5, 16, 1.5);
    stairFill.position.set(AX, 5.2, AZ - 6.0);
    scene.add(stairFill);

    const lightPresets = {
      // Crisp Kerala-summer sunlight: saturated azure zenith, humid pale horizon,
      // warm golden key with a restrained green bounce so whites keep detail.
      morning: {
        top: 0x1657c4, horizon: 0xa9d4f2, fog: 0xb9d4e4,
        sunCol: 0xfff0d2, sunInt: 2.55, sunPos: [48, 38, 26],
        hemiSky: 0xa9d4ff, hemiGnd: 0x4f5f36, hemiInt: 0.4,
        lampInt: 0, exp: 0.93
      },
      golden: {
        top: 0x2a3d8f, horizon: 0xffb86e, fog: 0xe0a880,
        sunCol: 0xffa452, sunInt: 2.25, sunPos: [62, 15, 28],
        hemiSky: 0xffd9a8, hemiGnd: 0x4a3b22, hemiInt: 0.4,
        lampInt: 0.9, exp: 0.97
      },
      overcast: {
        top: 0x54677c, horizon: 0xc3d0db, fog: 0xc0ccd6,
        sunCol: 0xf3f6fa, sunInt: 1.0, sunPos: [20, 56, 20],
        hemiSky: 0xdfe7f0, hemiGnd: 0x52606e, hemiInt: 0.82,
        lampInt: 0.2, exp: 0.9
      },
      night: {
        top: 0x020617, horizon: 0x0f172a, fog: 0x0b1120,
        sunCol: 0x93c5fd, sunInt: 0.28, sunPos: [-30, 48, 30],
        hemiSky: 0x223250, hemiGnd: 0x0a0f1a, hemiInt: 0.26,
        lampInt: 2.2, exp: 1.04
      }
    };

    function applyLighting(key) {
      const p = lightPresets[key];
      skyUniforms.topColor.value.setHex(p.top);
      skyUniforms.horizonColor.value.setHex(p.horizon);
      skyUniforms.sunDir.value.set(...p.sunPos).normalize();
      skyUniforms.sunIntensity.value = key === 'night' ? 0.15 : (key === 'overcast' ? 0.55 : 1.0);
      skyUniforms.sunColor.value.setHex(p.sunCol);

      scene.fog = new THREE.FogExp2(p.fog, key === 'overcast' ? 0.0031 : 0.0019);
      sunLight.color.setHex(p.sunCol);
      sunLight.intensity = p.sunInt;
      sunLight.position.set(...p.sunPos);
      hemiLight.color.setHex(p.hemiSky);
      hemiLight.groundColor.setHex(p.hemiGnd);
      hemiLight.intensity = p.hemiInt;
      renderer.toneMappingExposure = p.exp;

      matGlass.emissiveIntensity = key === 'night' ? 1.35 : (key === 'golden' ? 0.3 : (key === 'overcast' ? 0.16 : 0.03));

      porticoFill.intensity = p.lampInt;
      streetLampLights.forEach(l => l.intensity = p.lampInt * 1.2);
    }
    applyLighting('morning');

    // =========================================================================
    // 13. SMOOTH SLIDING FPS PLAYER CONTROLLER
    // =========================================================================
    let isFPS = false;
    let pointerLocked = false;
    let fpsMouseFree = false;
    let wasPointerLockedInFPS = false;
    let wasFullscreenInFPS = false;
    let exitingFPS = false;
    let fpsEnterGuardUntil = 0;
    let fpsRetryTimer = 0;
    let mouseLookIgnoreEvents = 0;
    let mouseLookWarmupUntil = 0;
    window.__fpsMouseFree = false;
    window.__vivariumScannerFocused = false;

    const player = {
      pos: new THREE.Vector3(-5, 1.65, 8),
      velY: 0,
      yaw: 0, // facing North (-Z) straight toward Block A!
      pitch: 0,
      eyeHeight: 1.65,
      onGround: true
    };
    const keys = {};

    const btnModeToggle = document.getElementById('btn-mode-toggle');
    const crosshair = document.getElementById('crosshair');
    const modeHint = document.getElementById('mode-hint');
    const fpsStats = document.getElementById('fps-stats');
    const floorNameEl = document.getElementById('floor-name');
    const fpsLogMouseEl = document.getElementById('fps-log-mouse');

    function resetMouseLookGuard() {
      mouseLookIgnoreEvents = 2;
      mouseLookWarmupUntil = performance.now() + 90;
    }

    function syncFPSLogMouse() {
      if (!fpsLogMouseEl) return;
      if (fpsMouseFree) {
        fpsLogMouseEl.classList.add('is-unlocked');
        fpsLogMouseEl.innerHTML = '<span>Mouse free · Click scene to re-capture</span><kbd>F</kbd>';
      } else if (!pointerLocked) {
        fpsLogMouseEl.classList.add('is-unlocked');
        fpsLogMouseEl.innerHTML = '<span>Auto-capture armed · Click scene or press F</span><kbd>F</kbd>';
      } else {
        fpsLogMouseEl.classList.remove('is-unlocked');
        fpsLogMouseEl.innerHTML = '<span>Mouse captured · Unlock for UI</span><kbd>F</kbd>';
      }
    }

    function scheduleFPSLockRetry(delay = 90) {
      if (fpsRetryTimer) return;
      fpsRetryTimer = setTimeout(() => {
        fpsRetryTimer = 0;
        if (!isFPS || fpsMouseFree || pointerLocked) return;
        if (document.body.classList.contains('puppy-lab-open')) return;
        requestFPSPointerLock();
      }, delay);
    }

    function requestFPSPointerLock() {
      const el = renderer.domElement;
      if (!el || typeof el.requestPointerLock !== 'function') return;
      if (document.pointerLockElement === el) return;
      resetMouseLookGuard();
      try {
        // Plain, synchronous request inside the user gesture is the most reliable
        // across browsers (options such as unadjustedMovement can reject and lose
        // the transient activation before a fallback can run).
        const res = el.requestPointerLock();
        if (res && typeof res.catch === 'function') res.catch(() => { syncFPSLogMouse(); });
      } catch (err) {}
    }

    function requestFPSFullscreen() {
      const root = document.documentElement;
      if (!root || document.fullscreenElement) return;
      const fn = root.requestFullscreen || root.webkitRequestFullscreen;
      if (typeof fn !== 'function') return;
      try {
        const res = fn.call(root);
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch (err) {}
    }

    function exitFPSFullscreen() {
      if (!document.fullscreenElement) return;
      const fn = document.exitFullscreen || document.webkitExitFullscreen;
      if (typeof fn !== 'function') return;
      try {
        const res = fn.call(document);
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch (err) {}
    }

    function setFPSMode(enable) {
      if (!enable && exitingFPS) return;
      if (!enable) exitingFPS = true;
      try {
        isFPS = enable;
        orbitControls.enabled = !enable;
        document.body.classList.toggle('fps-mode', enable);
        btnModeToggle.textContent = enable ? 'Exit FPS' : 'Enter FPS';
        crosshair.style.display = enable && pointerLocked ? 'block' : 'none';
        fpsStats.classList.toggle('hidden', !enable);
        weaponRig.visible = enable;
        modeHint.textContent = enable
          ? 'FPS: WASD move · Shift sprint · Space jump · Click fire · Wheel / 1–4 weapons · F free mouse · Esc exit'
          : 'Drag to orbit · Scroll to zoom · Right-drag to pan · Wheel cycles weapons in FPS';
        if (enable) {
          fpsMouseFree = false;
          window.__fpsMouseFree = false;
          wasPointerLockedInFPS = false;
          wasFullscreenInFPS = !!document.fullscreenElement;
          fpsEnterGuardUntil = performance.now() + 1200;
          resetMouseLookGuard();
          camera.position.copy(player.pos);
          updateFPSCameraOrientation();
          syncFPSLogMouse();
        } else {
          fpsMouseFree = false;
          window.__fpsMouseFree = false;
          wasPointerLockedInFPS = false;
          wasFullscreenInFPS = false;
          fpsEnterGuardUntil = 0;
          if (fpsRetryTimer) { clearTimeout(fpsRetryTimer); fpsRetryTimer = 0; }
          for (const k in keys) keys[k] = false;
          if (window.__vivariumScanner && typeof window.__vivariumScanner.release === 'function') {
            window.__vivariumScanner.release();
          }
          if (document.pointerLockElement) {
            try { document.exitPointerLock(); } catch (err) {}
          }
          exitFPSFullscreen();
          syncFPSLogMouse();
        }
      } finally {
        exitingFPS = false;
      }
    }

    btnModeToggle.addEventListener('click', () => {
      if (!isFPS) {
        // Entering FPS must behave like pressing F: capture the pointer immediately
        // inside the click gesture, then enter FPS and request fullscreen.
        requestFPSPointerLock();
        setFPSMode(true);
        requestFPSFullscreen();
      } else {
        setFPSMode(false);
      }
    });

    document.addEventListener('pointerlockchange', () => {
      const wasLocked = pointerLocked;
      pointerLocked = document.pointerLockElement === renderer.domElement;
      if (pointerLocked) {
        resetMouseLookGuard();
        if (isFPS) {
          wasPointerLockedInFPS = true;
          fpsMouseFree = false;
          window.__fpsMouseFree = false;
          fpsEnterGuardUntil = 0;
        }
      }
      if (isFPS) {
        crosshair.style.display = pointerLocked ? 'block' : 'none';
        syncFPSLogMouse();
        // If pointer lock was dropped without pressing F, treat it as Esc -> exit FPS mode completely.
        if (wasLocked && !pointerLocked && wasPointerLockedInFPS && !fpsMouseFree && !exitingFPS) {
          if (performance.now() < fpsEnterGuardUntil) {
            // The browser may drop the lock while switching into fullscreen; retry
            // before treating it as an Esc exit.
            wasPointerLockedInFPS = false;
            scheduleFPSLockRetry(60);
          } else {
            setFPSMode(false);
          }
        }
      }
    });
    document.addEventListener('pointerlockerror', () => {
      if (!isFPS || pointerLocked || fpsMouseFree) return;
      syncFPSLogMouse();
      scheduleFPSLockRetry(140);
    });
    document.addEventListener('pointerdown', e => {
      if (!isFPS || fpsMouseFree || pointerLocked || e.button !== 0) return;
      const t = e.target;
      if (t && t.closest && t.closest('button, a, input, select, textarea, label, #spec-panel, #puppy-lab, #hud-dock, #top-left-overlay, #hud-top-right, #spec-scroll, .pl-scroll')) return;
      // Auto-F behaviour: any click on the scene recaptures the mouse.
      requestFPSPointerLock();
      syncFPSLogMouse();
    }, true);

    document.addEventListener('fullscreenchange', () => {
      const inFS = !!document.fullscreenElement;
      resetMouseLookGuard();
      if (inFS && isFPS) {
        wasFullscreenInFPS = true;
        if (!pointerLocked && !fpsMouseFree) scheduleFPSLockRetry(60);
      } else if (!inFS && isFPS && wasFullscreenInFPS && !exitingFPS) {
        setFPSMode(false);
      }
    });

    window.addEventListener('resize', () => {
      if (isFPS && pointerLocked) resetMouseLookGuard();
    });

    window.addEventListener('keydown', e => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (typeof puppyLabIsOpen === 'function' && puppyLabIsOpen()) return;
      if (!isFPS) return;
      if (e.code === 'KeyF' && !e.repeat) {
        e.preventDefault();
        if (pointerLocked) {
          fpsMouseFree = true;
          window.__fpsMouseFree = true;
          try { document.exitPointerLock(); } catch (err) {}
          syncFPSLogMouse();
        } else {
          fpsMouseFree = false;
          window.__fpsMouseFree = false;
          requestFPSPointerLock();
          syncFPSLogMouse();
        }
      } else if (e.code === 'Escape') {
        e.preventDefault();
        setFPSMode(false);
      }
    });

    document.addEventListener('mousemove', e => {
      if (!isFPS || !pointerLocked || fpsMouseFree) return;
      if (window.__vivariumScannerFocused) return;
      if (mouseLookIgnoreEvents > 0) {
        mouseLookIgnoreEvents--;
        return;
      }
      if (performance.now() < mouseLookWarmupUntil) return;
      const dx = e.movementX;
      const dy = e.movementY;
      if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
      // Reject synthetic Chromium/Windows pointer-lock warp spikes.
      if (Math.abs(dx) > 220 || Math.abs(dy) > 220) return;
      const cdx = Math.max(-120, Math.min(120, dx));
      const cdy = Math.max(-120, Math.min(120, dy));
      player.yaw -= cdx * 0.0022;
      if (player.yaw > Math.PI) player.yaw -= Math.PI * 2;
      else if (player.yaw < -Math.PI) player.yaw += Math.PI * 2;
      player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch - cdy * 0.0022));
      updateFPSCameraOrientation();
    });

    function updateFPSCameraOrientation() {
      camera.quaternion.setFromEuler(new THREE.Euler(player.pitch, player.yaw, 0, 'YXZ'));
    }

    window.addEventListener('keydown', e => { keys[e.code] = true; });
    window.addEventListener('keyup', e => { keys[e.code] = false; });

    function getSupportHeight(x, z, footY) {
      let bestY = 0;
      let label = 'Campus Grounds';
      for (const zZone of walkableZones) {
        if (x >= zZone.minX && x <= zZone.maxX && z >= zZone.minZ && z <= zZone.maxZ) {
          const zy = zZone.getY(x, z);
          if (zy <= footY + 0.85 && zy >= bestY) {
            bestY = zy;
            label = zZone.name;
          }
        }
      }
      return { y: bestY, label };
    }

    // Smooth circle-vs-AABB push-out collision (no snagging!)
    function resolveHorizontalCollisions(pos, footY) {
      const r = 0.42;
      for (const b of solidBoxes) {
        if (footY + 1.5 <= b.minY || footY + 0.35 >= b.maxY) continue;
        const closestX = Math.max(b.minX, Math.min(pos.x, b.maxX));
        const closestZ = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
        const dx = pos.x - closestX;
        const dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < r * r) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const push = r - dist;
            pos.x += (dx / dist) * push;
            pos.z += (dz / dist) * push;
          } else {
            pos.z = b.maxZ + r;
          }
        }
      }
      pos.x = Math.max(-81, Math.min(81, pos.x));
      pos.z = Math.max(-58, Math.min(66, pos.z));
    }

    function updateFPS(dt) {
      const speed = (keys['ShiftLeft'] || keys['ShiftRight']) ? 13.0 : 6.5;
      const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
      const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
      const move = new THREE.Vector3();

      if (keys['KeyW'] || keys['ArrowUp']) move.add(forward);
      if (keys['KeyS'] || keys['ArrowDown']) move.sub(forward);
      if (keys['KeyD'] || keys['ArrowRight']) move.add(right);
      if (keys['KeyA'] || keys['ArrowLeft']) move.sub(right);
      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(speed * dt);
        player.pos.x += move.x;
        player.pos.z += move.z;
      }

      const footY = player.pos.y - player.eyeHeight;
      resolveHorizontalCollisions(player.pos, footY);

      const sup = getSupportHeight(player.pos.x, player.pos.z, footY);
      floorNameEl.textContent = sup.label;

      if (keys['Space'] && player.onGround) {
        player.velY = 6.5;
        player.onGround = false;
      }
      player.velY -= 18.0 * dt;
      player.pos.y += player.velY * dt;

      const targetCamY = sup.y + player.eyeHeight;
      if (player.pos.y <= targetCamY) {
        player.pos.y = targetCamY;
        player.velY = 0;
        player.onGround = true;
      } else {
        player.onGround = false;
      }
      camera.position.copy(player.pos);
    }

    // =========================================================================
    // 14. FLOATING LABELS & TELEPORT PRESETS
    // =========================================================================
    const labelData = [
      { text: 'Main Avenue (Block A · CS)', pos: new THREE.Vector3(-5, 13.5, -30), color: '#f59e0b' },
      { text: 'Central Stairs', pos: new THREE.Vector3(-5, 5.2, -37), color: '#38bdf8' },
      { text: 'Canteen', pos: new THREE.Vector3(-37, 6.2, -35), color: '#a3e635' },
      { text: 'College Ground', pos: new THREE.Vector3(-48, 3.2, -10), color: '#4ade80' },
      { text: 'D Block', pos: new THREE.Vector3(-48, 8.8, 18), color: '#facc15' },
      { text: 'Chemistry Lab', pos: new THREE.Vector3(-25, 4.8, 8), color: '#2dd4bf' },
      { text: 'Pond', pos: new THREE.Vector3(-48, 2.2, 44), color: '#38bdf8' },
      { text: 'Football Ground', pos: new THREE.Vector3(16, 3.0, -2), color: '#4ade80' },
      { text: 'Volleyball Court', pos: new THREE.Vector3(14, 3.2, 21), color: '#fb7185' },
      { text: 'Bamboo Grove', pos: new THREE.Vector3(21, 11.0, -32), color: '#a3e635' },
      { text: 'C Block', pos: new THREE.Vector3(44, 8.8, -22), color: '#facc15' },
      { text: 'B Block', pos: new THREE.Vector3(57, 8.8, -22), color: '#facc15' },
      { text: 'Green Swamp', pos: new THREE.Vector3(32, 2.5, 42), color: '#34d399' },
      { text: 'Cloud Forest Biome', pos: new THREE.Vector3(6.6, 3.4, 42.4), color: '#6ee7b7' },
      { text: 'Campus Puppy', pos: new THREE.Vector3(23.2, 2.9, -23.35), color: '#fde68a' }
    ];

    const labelsLayer = document.getElementById('labels-layer');
    let showLabels = true;
    const labelEls = labelData.map(item => {
      const el = document.createElement('div');
      el.className = 'absolute -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full text-[10px] font-semibold text-white whitespace-nowrap shadow-md transition-opacity';
      el.style.background = 'rgba(10, 15, 28, 0.78)';
      el.style.border = `1px solid ${item.color}`;
      el.style.fontFamily = `'ISOCPEUR'`;
      el.textContent = item.text;
      labelsLayer.appendChild(el);
      return { el, pos: item.pos };
    });

    function updateLabels() {
      labelsLayer.style.display = showLabels ? 'block' : 'none';
      if (!showLabels) return;
      const w = container.clientWidth, h = container.clientHeight;
      labelEls.forEach(({ el, pos }) => {
        const p = pos.clone().project(camera);
        if (p.z > 1) { el.style.opacity = '0'; return; }
        el.style.opacity = '1';
        el.style.left = `${(p.x * 0.5 + 0.5) * w}px`;
        el.style.top = `${(-p.y * 0.5 + 0.5) * h}px`;
      });
    }

    const locations = {
      overview: { orbit: [-46, 44, 66], target: [0, 2, 2], fps: [-5, 1.65, 22], yaw: 0 },
      blockA:   { orbit: [-5, 10, 4],   target: [-5, 5, -30], fps: [-5, 2.1, -18], yaw: 0 },
      stairs:   { orbit: [-5, 8, -26],  target: [-5, 4, -38], fps: [-5, 2.1, -34], yaw: 0 },
      canteen:  { orbit: [-24, 10, -22], target: [-37, 2.5, -35], fps: [-28, 1.65, -28], yaw: 0.7 },
      dblock:   { orbit: [-22, 16, 26], target: [-44, 4, 18], fps: [-33, 1.65, 18], yaw: 1.57 },
      bcblock:  { orbit: [32, 16, -2],  target: [50, 4, -22], fps: [32, 1.65, -22], yaw: -1.57 },
      sports:   { orbit: [-10, 22, 28], target: [14, 1, 8], fps: [-2, 1.65, 10], yaw: -1.1 },
      wetland:  { orbit: [-10, 22, 68], target: [10, 1, 42], fps: [-22, 1.65, 42], yaw: 1.5 }
    };

    let camAnim = null;
    document.querySelectorAll('.loc-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.loc-btn').forEach(b => b.classList.remove('btn-active'));
        btn.classList.add('btn-active');
        const loc = locations[btn.dataset.loc];
        if (!loc) return;
        if (isFPS) {
          player.pos.set(...loc.fps);
          player.yaw = loc.yaw;
          player.pitch = 0;
          player.velY = 0;
          camera.position.copy(player.pos);
          updateFPSCameraOrientation();
        } else {
          camAnim = {
            sPos: camera.position.clone(), ePos: new THREE.Vector3(...loc.orbit),
            sTgt: orbitControls.target.clone(), eTgt: new THREE.Vector3(...loc.target), t: 0
          };
        }
      });
    });

    document.querySelectorAll('.light-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.light-btn').forEach(b => b.classList.remove('btn-active'));
        btn.classList.add('btn-active');
        applyLighting(btn.dataset.light);
      });
    });

    let autoRotate = false;
    const btnAuto = document.getElementById('btn-autorotate');
    btnAuto.addEventListener('click', () => {
      autoRotate = !autoRotate;
      orbitControls.autoRotate = autoRotate;
      orbitControls.autoRotateSpeed = 0.55;
      btnAuto.textContent = `Auto-Orbit: ${autoRotate ? 'On' : 'Off'}`;
      btnAuto.classList.toggle('btn-active', autoRotate);
    });

    const btnLabels = document.getElementById('btn-labels');
    btnLabels.addEventListener('click', () => {
      showLabels = !showLabels;
      btnLabels.textContent = `Labels: ${showLabels ? 'On' : 'Off'}`;
      btnLabels.classList.toggle('btn-active', showLabels);
    });

    const hudDock = document.getElementById('hud-dock');
    const toggleHudBtn = document.getElementById('toggle-hud-btn');
    let hudOn = true;
    toggleHudBtn.addEventListener('click', () => {
      hudOn = !hudOn;
      hudDock.style.opacity = hudOn ? '1' : '0';
      hudDock.style.pointerEvents = hudOn ? 'auto' : 'none';
      toggleHudBtn.textContent = hudOn ? 'Hide UI' : 'Show UI';
    });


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

    const grassUniforms = {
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
    let updateProceduralGrass = null;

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


// =========================================================================
// 14b. CLOUD FOREST VIVARIUM — GREEN SWAMP BIOME (west shore meadow)
// -------------------------------------------------------------------------
// The biome below is adapted from "Cloud Forest — Vivarium Nº 12"
//   https://github.com/RWitzner/cloud-forest-vivarium
//   MIT License · Copyright (c) 2026 Robin Witzner · three.js authors (MIT)
// Procedural foliage & vein atlas, bromeliad phyllotaxis (golden angle),
// morpho wing pattern outline & palette, dart-frog / isopod / leaf-cutter
// ant inhabitants, pool-water & weather ideas and the compressed day/rain
// climate cycle are re-implemented here for this page's three.js r128
// build, concentrated on the west shore of the Green Swamp.
// =========================================================================
const vivariumUpdate = (() => {
  'use strict';
  const TAU = Math.PI * 2, GOLDEN = 2.399963229728653, DEG = Math.PI / 180;
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const clampN = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const rng32 = seed => {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const rnd = rng32(0x0c10d512);
  const rr = (a, b) => a + (b - a) * rnd();
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  // Hex (sRGB) -> linear RGB triple, used for vertex colours / custom blending.
  const C = hex => {
    const c = new THREE.Color(hex), f = v => Math.pow(v, 2.2);
    return [f(c.r), f(c.g), f(c.b)];
  };
  const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const mul3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];

  // -----------------------------------------------------------------------
  // Zone: west shore of the Green Swamp + the grass wedge to the main road
  // -----------------------------------------------------------------------
  const ZONE = { cz: 42, rz: 14.45, cx: 32, rx: 23.8 };
  function shoreX(z) {
    const dz = (z - ZONE.cz) / ZONE.rz;
    if (Math.abs(dz) >= 1) return ZONE.cx;
    return ZONE.cx - ZONE.rx * Math.sqrt(1 - dz * dz);
  }
  function zoneW(x, z) {
    const dx = (x - 10.6) / 10.9, dz = (z - 42.4) / 10.4;
    const e = 1 - dx * dx - dz * dz;
    return e > 0 ? e : 0;
  }
  function sampleLand(margin = 0.7, bias = 0.9) {
    for (let i = 0; i < 80; i++) {
      const z = rr(31.6, 53.4), maxX = shoreX(z) - margin;
      if (maxX < 0.9) continue;
      const x = 0.5 + (maxX - 0.5) * Math.pow(rnd(), bias);
      if (zoneW(x, z) > 0.08) return [x, z];
    }
    return [3.5, 42];
  }

  // -----------------------------------------------------------------------
  // Procedural textures (vein atlas, bark, morpho wings, glows, mist, moon)
  // -----------------------------------------------------------------------
  function makeCanvas(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); draw(g, w, h); return c;
  }
  function canvasTexture(c, opts = {}) {
    const t = new THREE.CanvasTexture(c);
    if (opts.srgb !== false) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    if (opts.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  // Broad-leaf vein atlas: pale background (tinted by vertex colour), midrib,
  // branching lateral veins and a fine reticulate mesh.
  const broadTex = canvasTexture(makeCanvas(512, 512, (g, w, h) => {
    const bg = g.createLinearGradient(0, h, 0, 0);
    bg.addColorStop(0, '#f2f6ee'); bg.addColorStop(0.55, '#e6efe4'); bg.addColorStop(1, '#dbe8d8');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(48,84,44,0.055)';
      const r = rr(1, 5);
      g.beginPath(); g.ellipse(rr(0, w), rr(0, h), r * rr(0.7, 1.7), r, rr(0, 3), 0, TAU); g.fill();
    }
    // secondary lateral veins
    g.lineCap = 'round';
    for (let k = 0; k < 15; k++) {
      const y0 = 496 - k * 34, side = [-1, 1];
      for (const sd of side) {
        g.strokeStyle = 'rgba(70,104,62,0.34)'; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(256, y0);
        g.quadraticCurveTo(256 + sd * 110, y0 - 12, 256 + sd * 250, y0 - 66 - (k % 3) * 6);
        g.stroke();
        g.strokeStyle = 'rgba(66,100,58,0.22)'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(256 + sd * 86, y0 - 8);
        g.quadraticCurveTo(256 + sd * 150, y0 + 8, 256 + sd * 226, y0 - 40);
        g.stroke();
      }
    }
    for (let k = 0; k < 46; k++) {
      const x0 = rr(20, 492), y0 = rr(20, 492);
      g.strokeStyle = 'rgba(62,96,58,0.16)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + rr(-14, 14), y0 - 18, x0 + rr(-22, 22), y0 - rr(24, 44)); g.stroke();
    }
    // midrib
    const mr = g.createLinearGradient(0, h, 0, 0);
    mr.addColorStop(0, 'rgba(78,110,64,0.72)'); mr.addColorStop(0.7, 'rgba(96,128,78,0.5)'); mr.addColorStop(1, 'rgba(130,160,110,0.22)');
    g.strokeStyle = mr; g.lineWidth = 13; g.beginPath(); g.moveTo(256, 512); g.lineTo(256, 6); g.stroke();
    g.strokeStyle = 'rgba(232,244,220,0.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(256, 506); g.lineTo(256, 28); g.stroke();
    // darken margins slightly
    const eg = g.createLinearGradient(0, 0, w, 0);
    eg.addColorStop(0, 'rgba(18,48,26,0.34)'); eg.addColorStop(0.16, 'rgba(18,48,26,0)');
    eg.addColorStop(0.84, 'rgba(18,48,26,0)'); eg.addColorStop(1, 'rgba(18,48,26,0.34)');
    g.fillStyle = eg; g.fillRect(0, 0, w, h);
  }));

  // Parallel-vein atlas for ferns, sedges, reeds, bromeliad straps & grass.
  const strapTex = canvasTexture(makeCanvas(256, 512, (g, w, h) => {
    const bg = g.createLinearGradient(0, h, 0, 0);
    bg.addColorStop(0, '#eef4e6'); bg.addColorStop(0.6, '#e4eedc'); bg.addColorStop(1, '#d8e6d0');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let x = 6; x < w; x += 11) {
      g.strokeStyle = rnd() > 0.5 ? 'rgba(64,100,56,0.32)' : 'rgba(255,255,255,0.28)';
      g.lineWidth = rr(1, 2.2);
      g.beginPath(); g.moveTo(x + rr(-2, 2), 0); g.quadraticCurveTo(x + rr(-5, 5), h * 0.5, x + rr(-3, 3), h); g.stroke();
    }
    g.strokeStyle = 'rgba(88,122,74,0.5)'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    const eg = g.createLinearGradient(0, 0, w, 0);
    eg.addColorStop(0, 'rgba(16,46,24,0.36)'); eg.addColorStop(0.2, 'rgba(16,46,24,0)');
    eg.addColorStop(0.8, 'rgba(16,46,24,0)'); eg.addColorStop(1, 'rgba(16,46,24,0.36)');
    g.fillStyle = eg; g.fillRect(0, 0, w, h);
  }));

  // Bark: vertical furrows & lichen flecks for cloud-forest trunks.
  const barkTex = canvasTexture(makeCanvas(256, 256, (g, w, h) => {
    g.fillStyle = '#5a4433'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const x = rr(0, w), wd = rr(1, 6), y0 = rr(-20, h);
      g.strokeStyle = rnd() > 0.45 ? 'rgba(28,18,12,' + rr(0.15, 0.5).toFixed(2) + ')' : 'rgba(150,120,88,' + rr(0.08, 0.3).toFixed(2) + ')';
      g.lineWidth = wd; g.beginPath(); g.moveTo(x, y0);
      g.bezierCurveTo(x + rr(-9, 9), y0 + 60, x + rr(-9, 9), y0 + 130, x + rr(-12, 12), y0 + 220); g.stroke();
    }
    for (let i = 0; i < 46; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(112,140,84,0.22)' : 'rgba(180,190,160,0.13)';
      g.beginPath(); g.ellipse(rr(0, w), rr(0, h), rr(3, 12), rr(4, 18), rr(0, 3), 0, TAU); g.fill();
    }
  }), { repeat: true });
  barkTex.repeat.set(1, 2.2);

  // Morpho wing outlines, ported from vivarium src/life/morpho/wings.ts
  function wingPerimeter(start, arcs) {
    const edge = []; let [x, y] = start;
    for (const [a, b, c, d, e, f, n] of arcs) {
      for (let i = 0; i < n; i++) {
        const t = i / n, s = 1 - t;
        edge.push([s * s * s * x + 3 * s * t * (s * a + t * c) + t * t * t * e, s * s * s * y + 3 * s * t * (s * b + t * d) + t * t * t * f]);
      }
      x = e; y = f;
    }
    return edge;
  }
  const FOREWING = wingPerimeter([9, 203], [
    [91, 116, 199, 37, 339, 13, 24], [379, 6, 425, 3, 439, 9, 10], [451, 13, 452, 22, 450, 35, 7],
    [448, 44, 443, 48, 442, 59, 5], [431, 72, 434, 81, 427, 92, 5], [413, 105, 416, 119, 407, 129, 5],
    [392, 142, 395, 155, 385, 166, 5], [369, 176, 375, 191, 362, 201, 5], [347, 207, 351, 223, 337, 231, 5],
    [324, 236, 326, 249, 313, 255, 5], [296, 261, 296, 269, 281, 270, 5], [218, 268, 155, 255, 92, 244, 10],
    [55, 237, 36, 233, 10, 230, 6], [7, 220, 7, 211, 9, 203, 3]
  ]);
  const HINDWING = wingPerimeter([12, 223], [
    [100, 185, 212, 173, 277, 207, 18], [309, 224, 341, 271, 336, 297, 9], [327, 309, 340, 326, 323, 341, 6],
    [310, 349, 318, 365, 295, 380, 6], [275, 384, 285, 400, 257, 413, 6], [237, 414, 238, 432, 210, 437, 6],
    [189, 433, 189, 453, 155, 451, 7], [138, 445, 131, 464, 101, 455, 8], [86, 446, 76, 454, 58, 445, 7],
    [43, 437, 51, 426, 38, 418, 6], [34, 402, 23, 403, 23, 382, 6], [19, 325, 22, 269, 12, 240, 10],
    [10, 233, 10, 229, 12, 223, 3]
  ]);
  const WING_SCALE = 512 / 474;
  function traceWing(g) {
    g.beginPath();
    for (const poly of [FOREWING, HINDWING]) {
      g.moveTo(poly[0][0], poly[0][1]);
      for (let i = 1; i < poly.length; i++) g.lineTo(poly[i][0], poly[i][1]);
      g.closePath();
    }
  }
  function wingCanvas(dorsal) {
    return makeCanvas(512, 512, (g, w, h) => {
      g.save(); g.translate(3, 3); g.scale(WING_SCALE, WING_SCALE);
      traceWing(g); g.clip();
      if (dorsal) {
        // Iridescent blue gradient sampled from the vivarium's dorsal pattern.
        const blue = g.createRadialGradient(9, 220, 6, 9, 220, 425);
        blue.addColorStop(0, '#121629'); blue.addColorStop(0.15, '#11265f'); blue.addColorStop(0.34, '#0e449d');
        blue.addColorStop(0.54, '#057adf'); blue.addColorStop(0.72, '#229ce9'); blue.addColorStop(0.88, '#0c54be');
        blue.addColorStop(1, '#2f3270');
        g.fillStyle = blue; g.fillRect(0, 0, 500, 500);
        // dark outer margins & apex
        const apex = g.createRadialGradient(432, 58, 8, 420, 62, 130);
        apex.addColorStop(0, 'rgba(9,12,22,0.97)'); apex.addColorStop(0.62, 'rgba(12,16,30,0.82)'); apex.addColorStop(1, 'rgba(12,16,30,0)');
        g.fillStyle = apex; g.fillRect(180, 0, 320, 260);
        g.fillStyle = 'rgba(9,12,22,0.82)';
        g.beginPath(); g.ellipse(84, 440, 70, 54, 0.5, 0, TAU); g.fill();
        g.fillRect(0, 0, 0, 0);
        // shimmering band
        g.fillStyle = 'rgba(118,214,255,0.20)';
        g.beginPath(); g.moveTo(60, 205); g.quadraticCurveTo(180, 120, 290, 62); g.quadraticCurveTo(180, 122, 84, 214); g.closePath(); g.fill();
        // veins
        g.strokeStyle = 'rgba(6,14,34,0.5)'; g.lineCap = 'round';
        for (const d of ['M9 207 Q195 15 428 7', 'M10 211 Q124 117 204 82 Q283 45 379 7', 'M75 162 C128 128 165 114 206 103 Q247 92 305 31',
          'M180 110 C226 103 236 94 269 72 Q324 37 437 10', 'M9 218 Q145 185 214 169', 'M227 114 Q287 114 326 108 Q370 98 428 93',
          'M172 178 Q305 184 362 202', 'M10 228 Q173 254 281 270', 'M14 226 C118 198 268 205 336 291', 'M180 288 Q232 311 296 381',
          'M157 314 Q201 339 257 414', 'M136 331 Q174 365 211 438', 'M103 311 Q139 376 157 452', 'M49 270 Q98 350 102 456', 'M16 240 Q55 305 58 446']) {
          g.lineWidth = 2.4; g.stroke(new Path2D(d));
        }
        // white marginal & submarginal flecks along the forewing edge
        g.fillStyle = 'rgba(225,240,255,0.86)';
        for (const [x, y, rx, ry, rot] of [[396, 26, 11, 4, -0.5], [431, 44, 9, 3.5, -0.2], [424, 66, 8, 3.5, 0.5], [408, 92, 8, 3.5, 0.7],
          [388, 122, 7, 3, 0.8], [368, 154, 6, 2.7, 0.9], [345, 186, 6, 2.6, 1.0], [318, 222, 5, 2.4, 1.05], [282, 252, 5, 2.4, 0.3], [246, 256, 5, 2.2, 0.1]]) {
          g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill();
        }
        g.fillStyle = 'rgba(160,220,255,0.5)';
        for (const [x, y, rx, ry, rot] of [[370, 60, 7, 3, -0.5], [392, 84, 6, 2.6, 0.3], [352, 108, 6, 2.4, 0.6], [328, 140, 5, 2.2, 0.7], [300, 172, 5, 2.2, 0.8]]) {
          g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill();
        }
        // hindwing eyespots & dark cell spot
        g.fillStyle = 'rgba(7,10,20,0.72)';
        g.beginPath(); g.ellipse(208, 332, 26, 20, 0.3, 0, TAU); g.fill();
        g.fillStyle = 'rgba(70,150,235,0.85)'; g.beginPath(); g.ellipse(208, 332, 12, 9, 0.3, 0, TAU); g.fill();
      } else {
        // Ventral crypt: bark-brown striations with concentric eyespots.
        const tan = g.createLinearGradient(0, 40, 500, 470);
        tan.addColorStop(0, '#2a1c14'); tan.addColorStop(0.35, '#6b4a2e'); tan.addColorStop(0.6, '#8e6a44');
        tan.addColorStop(0.82, '#5e4128'); tan.addColorStop(1, '#2d1f16');
        g.fillStyle = tan; g.fillRect(0, 0, 500, 500);
        for (let i = 0; i < 60; i++) {
          g.strokeStyle = 'rgba(30,20,12,0.34)'; g.lineWidth = 1.4;
          g.beginPath(); g.moveTo(0, rr(0, 500)); g.bezierCurveTo(rr(100, 200), rr(0, 500), rr(250, 380), rr(0, 500), 500, rr(0, 500)); g.stroke();
        }
        const eye = (x, y, r) => {
          for (const [k, col] of [[1.5, '#231710'], [1.22, '#c9a675'], [0.95, '#3a2416'], [0.62, '#15100c'], [0.36, '#7fb6ff'], [0.16, '#e9f4ff']]) {
            g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r * k, r * k * 0.86, 0.2, 0, TAU); g.fill();
          }
        };
        eye(392, 86, 44); eye(318, 190, 26); eye(226, 338, 42);
        g.strokeStyle = 'rgba(20,14,10,0.85)'; g.lineWidth = 9; traceWing(g); g.stroke();
      }
      g.restore();
    });
  }
  const wingDorsalTex = canvasTexture(wingCanvas(true));
  const wingVentralTex = canvasTexture(wingCanvas(false));
  wingDorsalTex.anisotropy = 8; wingVentralTex.anisotropy = 8;

  // Soft radial glow / mist / moon sprites
  const glowTex = canvasTexture(makeCanvas(128, 128, (g, w, h) => {
    const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.25, 'rgba(255,255,255,0.72)');
    rg.addColorStop(0.6, 'rgba(255,255,255,0.2)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
  }));
  const mistTex = canvasTexture(makeCanvas(256, 128, (g, w, h) => {
    for (let i = 0; i < 26; i++) {
      const x = rr(40, w - 40), y = rr(42, h - 36), r = rr(28, 62);
      const rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, 'rgba(255,255,255,0.16)'); rg.addColorStop(0.6, 'rgba(255,255,255,0.06)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
    }
  }));

  // -----------------------------------------------------------------------
  // Merged foliage plots + wind-bound PBR materials
  // -----------------------------------------------------------------------
  function newPlot() { return { pos: [], uv: [], col: [], sway: [], idx: [], count: 0 }; }
  const plotBroad = newPlot();   // calathea, philodendron, arrowhead, orchids, pads
  const plotStrap = newPlot();   // ferns, bromeliad straps, grasses, reeds
  const plotCanopy = newPlot();  // tree crowns, lianas, saplings

  // Adds one curved, folded leaf blade (3 vertices across, seg+1 rings along).
  function addBlade(plot, o) {
    const seg = o.seg || 5, yaw = o.yaw || 0, rise = o.rise ?? 0.9, fall = o.fall ?? 0.8;
    const roll = o.roll || 0, fold = o.fold ?? 0.22, curve = o.curve || 1.5;
    const cA = o.colA, cB = o.colB, basePow = o.basePow ?? 0.72;
    const dxh = Math.sin(yaw), dzh = Math.cos(yaw);
    const sx = Math.cos(yaw), sz = -Math.sin(yaw), sr = Math.sin(roll), cr = Math.cos(roll);
    const step = o.len / seg; let px = o.x, py = o.y, pz = o.z;
    const base = plot.count, swayK = o.sway ?? 1;
    for (let i = 0; i <= seg; i++) {
      const s = i / seg;
      if (i > 0) {
        const am = rise - fall * Math.pow((i - 0.5) / seg, curve);
        px += dxh * Math.cos(am) * step; pz += dzh * Math.cos(am) * step; py += Math.sin(am) * step;
      }
      const ang = rise - fall * Math.pow(s, curve), ca = Math.cos(ang), sa = Math.sin(ang);
      const w = o.wid * 0.5 * Math.sin(Math.pow(s, basePow) * Math.PI) * (o.tipScale ?? 1);
      const lx = sx * cr, ly = sr, lz = sz * cr;
      const nx = -dxh * sa, ny = ca, nz = -dzh * sa, lift = fold * w;
      const t = o.twist ? Math.sin(s * 3.1) * o.twist : 0;
      const tS = sr + t, tC = Math.sqrt(Math.max(0.05, 1 - tS * tS));
      const lx2 = sx * tC, ly2 = tS, lz2 = sz * tC;
      const cr_ = lerp(cA[0], cB[0], s), cg_ = lerp(cA[1], cB[1], s), cb_ = lerp(cA[2], cB[2], s);
      const verts = [
        [px - lx2 * w * cr + nx * lift, py - ly2 * w * cr + ny * lift, pz - lz2 * w * cr + nz * lift, 0.04, 0.84],
        [px, py, pz, 0.5, 1.08],
        [px + lx2 * w * cr - nx * lift, py + ly2 * w * cr - ny * lift, pz + lz2 * w * cr - nz * lift, 0.96, 0.84]
      ];
      for (const v of verts) {
        plot.pos.push(v[0], v[1], v[2]);
        plot.uv.push(v[3], s);
        plot.col.push(clamp01(cr_ * v[4]), clamp01(cg_ * v[4]), clamp01(cb_ * v[4]));
        plot.sway.push(s * swayK);
      }
      if (i < seg) {
        const a = base + i * 3, b = a + 3;
        plot.idx.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1);
      }
    }
    plot.count += (seg + 1) * 3;
  }

  // Point & pitch along a blade's centreline (used to hang fern pinnae, etc.)
  function bladePoint(x, y, z, yaw, rise, fall, len, s) {
    const dxh = Math.sin(yaw), dzh = Math.cos(yaw);
    let px = x, py = y, pz = z; const seg = 8, step = len * s / seg;
    for (let i = 1; i <= seg; i++) {
      const am = rise - fall * Math.pow((i - 0.5) / seg, 1.5);
      px += dxh * Math.cos(am) * step; pz += dzh * Math.cos(am) * step; py += Math.sin(am) * step;
    }
    return [px, py, pz, rise - fall * Math.pow(s, 1.5)];
  }

  function foliageMaterial(map, roughness, key) {
    const uniforms = { uTime: { value: 0 }, uWind: { value: 0.55 } };
    const mat = new THREE.MeshStandardMaterial({
      map, vertexColors: true, roughness, metalness: 0.0, side: THREE.DoubleSide, color: 0xffffff
    });
    mat.onBeforeCompile = shader => {
      shader.uniforms.uTime = uniforms.uTime; shader.uniforms.uWind = uniforms.uWind;
      shader.vertexShader = 'attribute float sway;\nuniform float uTime;\nuniform float uWind;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', [
          '#include <begin_vertex>',
          'float vPh = position.x * 0.63 + position.z * 0.81;',
          'float vSw = sway * uWind;',
          'transformed.x += (sin(uTime * 1.35 + vPh + position.y * 0.45) * 0.085 + sin(uTime * 3.1 + vPh * 2.7 + position.y) * 0.02) * vSw;',
          'transformed.z += (cos(uTime * 1.12 + vPh * 1.31 + position.y * 0.5) * 0.065 + sin(uTime * 2.6 + vPh * 1.9) * 0.016) * vSw;',
          'transformed.y += sin(uTime * 1.7 + vPh * 1.7) * 0.02 * vSw;'
        ].join('\n'));
    };
    mat.customProgramCacheKey = () => 'vivFoliage-' + key;
    return { mat, uniforms };
  }
  const broadFoliage = foliageMaterial(broadTex, 0.56, 'broad');
  const strapFoliage = foliageMaterial(strapTex, 0.62, 'strap');
  const canopyFoliage = foliageMaterial(broadTex, 0.48, 'canopy');

  function finalizePlot(plot, foliage, opts = {}) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(plot.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(plot.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(plot.col, 3));
    g.setAttribute('sway', new THREE.Float32BufferAttribute(plot.sway, 1));
    g.setIndex(plot.idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, foliage.mat);
    m.castShadow = !!opts.castShadow; m.receiveShadow = true;
    m.name = opts.name || 'vivFoliage';
    return m;
  }

  // Generic accumulator for non-indexed low-poly props (rocks, mushrooms, ...)
  class GeoAcc {
    constructor() { this.pos = []; this.col = []; }
    add(geo, color, matrix) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      if (matrix) g.applyMatrix4(matrix);
      const p = g.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) {
        this.pos.push(p[i], p[i + 1], p[i + 2]);
        const shade = 0.86 + 0.28 * rnd();
        this.col.push(color[0] * shade, color[1] * shade, color[2] * shade);
      }
      g.dispose();
    }
    mesh(mat, name) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.name = name || 'vivProps'; m.receiveShadow = true; m.castShadow = true;
      return m;
    }
  }
  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v3 = new THREE.Vector3(), _s3 = new THREE.Vector3();
  function xform(px, py, pz, rx, ry, rz, sx, sy, sz) {
    _e.set(rx, ry, rz); _q.setFromEuler(_e);
    return _m4.compose(_v3.set(px, py, pz), _q, _s3.set(sx, sy ?? sx, sz ?? sx));
  }

  // -----------------------------------------------------------------------
  // Botanical builders (shapes & colour ranges follow the vivarium botany)
  // -----------------------------------------------------------------------
  const GREEN = {
    deep: C(0x17512a), mid: C(0x2b7a36), fresh: C(0x4f9f42), lime: C(0x8fc24a), gold: C(0xb7c954),
    dark: C(0x0f3a22), blue: C(0x1b5e3c), olive: C(0x5c7a2a), pale: C(0x74b86a), blush: C(0xc8451e), rose: C(0xd45a6a)
  };

  function addFern(x, z, scale = 1, nF = 6, yBase = 0) {
    const colA = mix3(GREEN.deep, GREEN.mid, rr(0.2, 0.8)), colB = mix3(GREEN.fresh, GREEN.lime, rr(0.1, 0.7));
    for (let f = 0; f < nF; f++) {
      const yaw = f * GOLDEN + rr(-0.35, 0.35) + rr(0, 1);
      const rise = rr(1.0, 1.34), fall = rr(1.62, 2.14), len = rr(0.95, 1.55) * scale;
      const bx = x + Math.cos(yaw) * 0.05, bz = z + Math.sin(yaw) * 0.05, by = yBase + 0.04;
      addBlade(plotStrap, { x: bx, y: by, z: bz, len: len * 0.98, wid: 0.05 * scale, yaw, rise, fall, curve: 1.5, seg: 7, fold: 0.5, colA: mul3(colA, 0.85), colB: colB, sway: 1.25 });
      const pairs = 13;
      for (let k = 0; k < pairs; k++) {
        const s = 0.14 + (k / pairs) * 0.82;
        const p = bladePoint(bx, by, bz, yaw, rise, fall, len, s);
        const prof = Math.sin(Math.pow(s, 0.68) * Math.PI) * (1 - 0.18 * s);
        const plen = len * 0.32 * prof + 0.05;
        for (const sd of [-1, 1]) {
          const pyaw = yaw + sd * rr(1.05, 1.35);
          addBlade(plotStrap, {
            x: p[0], y: p[1], z: p[2], len: plen, wid: 0.085 * scale * prof + 0.03, yaw: pyaw,
            rise: p[3] + rr(-0.15, 0.2), fall: rr(0.32, 0.62), curve: 1.5, seg: 3,
            colA: mix3(colA, GREEN.fresh, 0.35 + 0.3 * s), colB: mix3(colB, GREEN.lime, 0.25 + 0.5 * rnd()), sway: 1.35
          });
        }
      }
    }
  }

  function addCalathea(x, z, scale = 1, nL = 4) {
    const dark = mix3(GREEN.deep, GREEN.blue, rr(0.2, 0.6)), light = mix3(GREEN.fresh, GREEN.pale, rr(0.05, 0.4));
    for (let i = 0; i < nL; i++) {
      const yaw = i * GOLDEN + rr(-0.4, 0.4), stemLen = rr(0.24, 0.58) * scale;
      const rise = rr(1.1, 1.38), fall = rr(0.42, 0.95);
      const p = bladePoint(x, 0.02, z, yaw, rise, fall, stemLen, 1);
      addBlade(plotStrap, { x, y: 0.02, z, len: stemLen, wid: 0.05 * scale, yaw, rise, fall, seg: 3, curve: 1.3, fold: 0.15, colA: mul3(dark, 0.8), colB: mix3(dark, light, 0.45), sway: 0.8 });
      const lLen = rr(0.55, 0.86) * scale, lWid = lLen * rr(0.5, 0.62);
      addBlade(plotBroad, {
        x: p[0], y: p[1], z: p[2], len: lLen, wid: lWid, yaw: yaw + rr(-0.3, 0.3),
        rise: rr(0.28, 0.72), fall: rr(0.72, 1.16), curve: 1.6, seg: 6, fold: rr(0.18, 0.34), basePow: 0.66,
        roll: rr(-0.16, 0.16), twist: rr(-0.12, 0.12), colA: dark, colB: light, sway: 1.05
      });
    }
  }

  // Heart-leaf philodendron / arrowhead clumps
  function addArrowhead(x, z, scale = 1, nL = 3, tall = false) {
    for (let i = 0; i < nL; i++) {
      const yaw = i * GOLDEN + rr(-0.5, 0.5), petLen = rr(0.42, 1.05) * scale * (tall ? 1.25 : 1);
      const rise = rr(1.12, 1.42), fall = rr(0.4, 0.95);
      const p = bladePoint(x, 0.02, z, yaw, rise, fall, petLen, 1);
      const cStem = mix3(GREEN.mid, GREEN.fresh, rr(0.1, 0.5));
      addBlade(plotBroad, { x, y: 0.02, z, len: petLen, wid: 0.06 * scale, yaw, rise, fall, seg: 4, curve: 1.3, fold: 0.2, colA: mul3(GREEN.deep, 0.85), colB: cStem, sway: 0.75, basePow: 0.5 });
      const lLen = rr(0.52, 0.88) * scale, lWid = lLen * rr(0.78, 0.98);
      const cA = mix3(GREEN.deep, GREEN.mid, rr(0.2, 0.7)), cB = mix3(GREEN.mid, GREEN.fresh, rr(0.25, 0.85));
      addBlade(plotBroad, {
        x: p[0], y: p[1], z: p[2], len: lLen, wid: lWid, yaw: yaw + rr(-0.4, 0.4),
        rise: rr(0.2, 0.6), fall: rr(0.92, 1.3), curve: 1.65, seg: 6, fold: rr(0.16, 0.3),
        basePow: 0.52, roll: rr(-0.14, 0.14), colA: cA, colB: cB, sway: 1.15
      });
    }
  }

  // Philodendron / heart-leaf vine: small glossy leaves on a wandering stem
  function addHeartLeaf(x, z, scale = 1, nL = 5, y = 0, spread = 0.5) {
    const cA = mix3(GREEN.deep, GREEN.blue, rr(0.1, 0.5)), cB = mix3(GREEN.mid, GREEN.fresh, rr(0.2, 0.8));
    for (let i = 0; i < nL; i++) {
      const yaw = i * GOLDEN + rr(-0.6, 0.6), petLen = rr(0.12, 0.3) * scale + y * 0.8;
      const ox = x + rr(-spread, spread) * 0.4, oz = z + rr(-spread, spread) * 0.4;
      const p = [ox + Math.sin(yaw) * Math.cos(yaw * 0.3) * 0.2, y + rr(0.08, 0.5) * scale, oz + Math.cos(yaw * 0.3) * 0.2];
      const lLen = rr(0.24, 0.4) * scale, lWid = lLen * rr(0.62, 0.8);
      addBlade(plotBroad, {
        x: p[0], y: p[1], z: p[2], len: lLen, wid: lWid, yaw, rise: rr(0.05, 0.75), fall: rr(0.7, 1.15),
        curve: 1.6, seg: 4, fold: rr(0.12, 0.26), basePow: 0.56, roll: rr(-0.2, 0.2),
        colA: cA, colB: mix3(cB, GREEN.lime, rr(0, 0.3)), sway: 1.3
      });
    }
  }

  // Imbricated rosette around a deep rain cup (phyllotaxis from epiphytes.ts).
  function addBromeliad(x, z, y = 0, scale = 1, tilt = 0, yawBase = 0) {
    const count = 13 + Math.floor(rnd() * 3);
    const shade = mix3(GREEN.deep, GREEN.mid, rnd()), blush = mix3(GREEN.blush, C(0xa9181d), rnd());
    const red = rr(0.52, 0.8);
    const up = [Math.sin(tilt) * Math.cos(yawBase), Math.cos(tilt), Math.sin(tilt) * Math.sin(yawBase)];
    for (let i = 0; i < count; i++) {
      const age = i / (count - 1);
      const len = (i === 2 ? 1 : rr(0.72, 0.92) * (1 - 0.55 * Math.pow(age, 2.2))) * scale * 0.9;
      const yaw = GOLDEN * i + rr(-0.2, 0.2) + yawBase;
      const rise = (0.9 + age * 0.52 + rr(-0.18, 0.14)) + tilt;
      const fall = rr(-1.6, -1.16) + 2.2 * Math.pow(age, 1.3);
      const base = mul3(shade, 0.7 + 0.55 * age);
      const warm = mix3(base, blush, clamp01((age - red + 0.17) * 4));
      const tip = mix3(base, blush, clamp01((age - red) * 5.2));
      addBlade(plotStrap, {
        x: x + Math.sin(yaw) * 0.04 * (1 - age), y: y + Math.max(0, up[1] - 1) * 0.15, z: z + Math.cos(yaw) * 0.04 * (1 - age),
        len, wid: (0.105 + 0.045 * age) * scale, yaw, rise, fall, curve: 1.75, seg: 6, fold: 0.34,
        roll: rr(-0.18, 0.18), twist: rr(-0.1, 0.1), basePow: 0.5, colA: warm, colB: tip, sway: 0.75
      });
    }
  }

  function addOrchid(x, z, scale = 1) {
    // dark leathery leaves
    const nL = 4 + Math.floor(rnd() * 2);
    for (let i = 0; i < nL; i++) {
      const yaw = i * GOLDEN + rr(-0.4, 0.4);
      addBlade(plotBroad, {
        x, y: 0.03, z, len: rr(0.34, 0.52) * scale, wid: 0.13 * scale, yaw, rise: rr(0.2, 0.55), fall: rr(0.85, 1.2),
        seg: 4, curve: 1.6, fold: 0.28, colA: C(0x14502a), colB: mix3(C(0x2c7a3c), GREEN.olive, rr(0, 0.4)), sway: 0.7
      });
    }
    // arching flower spike with blossoms
    const spikes = 1 + (rnd() > 0.55 ? 1 : 0);
    for (let s = 0; s < spikes; s++) {
      const yaw = rr(0, TAU), rise = rr(1.25, 1.48), fall = rr(0.45, 0.8), len = rr(0.62, 0.95) * scale;
      addBlade(plotStrap, { x, y: 0.03, z, len, wid: 0.035 * scale, yaw, rise, fall, seg: 5, curve: 1.5, fold: 0.1, colA: C(0x2a6a34), colB: C(0x6a9a4a), sway: 0.95 });
      const pink = rnd() > 0.35;
      const cA = pink ? C(0xd956a6) : C(0xe7b43c), cB = pink ? C(0xfde5f2) : C(0xfff0c2);
      for (let k = 0; k < 5; k++) {
        const t = 0.42 + k * 0.12;
        const p = bladePoint(x, 0.03, z, yaw, rise, fall, len, t);
        for (let pt = 0; pt < 5; pt++) {
          const pyaw = yaw + pt * TAU / 5 + rr(-0.2, 0.2);
          addBlade(plotBroad, {
            x: p[0], y: p[1], z: p[2], len: 0.14 * scale, wid: 0.085 * scale, yaw: pyaw,
            rise: rr(-0.15, 0.35), fall: rr(0.35, 0.6), seg: 2, curve: 1.5, fold: 0.3,
            colA: cA, colB: cB, sway: 1.5
          });
        }
        addBlade(plotBroad, { x: p[0], y: p[1] + 0.01, z: p[2], len: 0.07 * scale, wid: 0.06 * scale, yaw: yaw + 0.4, rise: 0.6, fall: 0.9, seg: 2, colA: C(0xf3c53d), colB: C(0xfff2a8), sway: 1.5 });
      }
    }
  }

  function addGrass(x, z, scale = 1, n = 12, colTint = 0) {
    for (let i = 0; i < n; i++) {
      const yaw = rr(0, TAU), cA = mix3(C(0x2f6e22), C(0x4a8a2c), rnd()), cB = mix3(C(0x7fb24a), GREEN.gold, rnd() * 0.6 + colTint);
      addBlade(plotStrap, {
        x: x + rr(-0.1, 0.1), y: 0.02, z: z + rr(-0.1, 0.1), len: rr(0.32, 0.78) * scale, wid: rr(0.032, 0.055) * scale,
        yaw, rise: rr(1.1, 1.5), fall: rr(0.95, 1.75), curve: 1.7, seg: 4, fold: 0.4,
        colA: cA, colB: cB, sway: 1.5
      });
    }
  }

  function addReeds(x, z, scale = 1, n = 14, y = 0.04) {
    for (let i = 0; i < n; i++) {
      const yaw = rr(0, TAU), cA = C(0x3c6e28), cB = mix3(C(0x8fae4e), GREEN.gold, rnd() * 0.5);
      addBlade(plotStrap, {
        x: x + rr(-0.22, 0.22), y, z: z + rr(-0.22, 0.22), len: rr(1.15, 2.25) * scale, wid: rr(0.05, 0.085) * scale,
        yaw, rise: rr(1.32, 1.5), fall: rr(0.35, 1.05), curve: 1.8, seg: 6, fold: 0.42,
        colA: cA, colB: cB, sway: 1.5
      });
    }
  }

  // Round lily pad with a radial notch (notched CircleGeometry) merged flat.
  function addPad(x, z, r, y = 0.075, tint = 0) {
    const segs = 11, cA = mix3(C(0x1c5e33), C(0x2f7f3f), rnd()), cB = mix3(C(0x3f9549), GREEN.lime, 0.15 + 0.45 * rnd() + tint);
    const base = plotBroad.count, notch = rr(0.2, 0.38), rot = rr(0, TAU), tiltX = rr(-0.04, 0.04), tiltZ = rr(-0.04, 0.04);
    plotBroad.pos.push(x + tiltX * r * 0.5, y + 0.01, z + tiltZ * r * 0.5);
    plotBroad.uv.push(0.5, 0.5); plotBroad.col.push(cA[0] * 1.05, cA[1] * 1.05, cA[2] * 1.05); plotBroad.sway.push(0.02);
    for (let i = 0; i < segs + 1; i++) {
      const a = rot + notch * 0.5 + (i / segs) * (TAU - notch);
      const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      plotBroad.pos.push(px, y + (Math.cos(a - rot) * tiltX + Math.sin(a - rot) * tiltZ) * r, pz);
      plotBroad.uv.push(0.5 + Math.cos(a) * 0.45, 0.5 + Math.sin(a) * 0.45);
      plotBroad.col.push(cB[0], cB[1], cB[2]); plotBroad.sway.push(0.05);
    }
    for (let i = 0; i < segs; i++) plotBroad.idx.push(base, base + 1 + i, base + 2 + i);
    plotBroad.count += segs + 2;
  }

  function addLotus(x, z, y = 0.1, s = 1) {
    // outer & inner whorl of petals (pink-white as in the vivarium pool)
    for (let ring = 0; ring < 2; ring++) {
      const n = ring === 0 ? 10 : 7;
      for (let i = 0; i < n; i++) {
        const yaw = (i / n) * TAU + ring * 0.33 + rr(-0.1, 0.1);
        const cA = ring === 0 ? C(0xe67ab5) : C(0xf7a8d2), cB = ring === 0 ? C(0xfbe3ef) : C(0xfff6fa);
        addBlade(plotBroad, {
          x: x + Math.sin(yaw) * 0.025, y: y + 0.02, z: z + Math.cos(yaw) * 0.025,
          len: (ring === 0 ? 0.24 : 0.17) * s, wid: (ring === 0 ? 0.13 : 0.095) * s, yaw,
          rise: ring === 0 ? rr(0.5, 0.72) : rr(0.95, 1.2), fall: ring === 0 ? rr(0.75, 0.98) : rr(0.3, 0.55),
          seg: 3, curve: 1.7, fold: 0.36, basePow: 0.6, colA: cA, colB: cB, sway: 0.4
        });
      }
    }
    // golden seed receptacle
    addBlade(plotBroad, { x, y: y + 0.02, z, len: 0.09 * s, wid: 0.09 * s, yaw: 0, rise: 1.5, fall: 0.2, seg: 2, fold: 0.6, basePow: 0.5, colA: C(0xf3c23c), colB: C(0xffe37a), sway: 0.3 });
  }

  // -----------------------------------------------------------------------
  // Specimen catalogue: scientific profiles for every flora, fauna and
  // microhabitat in the Cloud Forest Biome, plus the pickable registry.
  // Adapted from cloud-forest-vivarium (MIT) — profiles written for the
  // campus Green Swamp context.
  // -----------------------------------------------------------------------
  const SPECIMENS = [];
  const SPECIES = {
    // ---- Flora ----------------------------------------------------------
    tree: {
      kind: 'FLORA', group: 'Canopy tree', common: 'Java plum (Jamun)', sci: 'Syzygium cumini', family: 'Myrtaceae',
      status: 'Least Concern', tone: 'ok', native: 'Indian subcontinent & Southeast Asia', size: '8–20 m tall, crown 6–12 m wide',
      habitat: 'Laterite plateau edges, swamp margins and moist deciduous groves',
      roleLabel: 'Ecological role', role: 'Canopy shade, fruit for birds and bats, leaf litter for the detritus food web',
      behavior: 'Evergreen; cauliflorous flower clusters are bat- and insect-pollinated; purple fruit ripens through the monsoon.',
      fact: 'The trunk is hollow and buttressed — a natural planter for moss, bromeliads and liana roots.',
      desc: 'A broad-crowned evergreen that anchors the west-bank grove. Its limbs are draped with lianas, epiphytic bromeliads and moss, and its crown casts the dappled shade the understory depends on.'
    },
    wildbanana: {
      kind: 'FLORA', group: 'Understory herb', common: 'Cliff banana', sci: 'Ensete superbum', family: 'Musaceae',
      status: 'Native · Western Ghats', tone: 'ok', native: 'Western Ghats and Konkan, India', size: '2–4 m tall, leaves 1–1.5 m',
      habitat: 'Rocky laterite slopes, moist forest clearings and stream banks',
      roleLabel: 'Ecological role', role: 'Fast-growing shelter for frogs and insects; its rain-filled leaf sheaths trap water',
      behavior: 'Monocarpic — flowers once, then dies back after setting seed.',
      fact: 'Unlike cultivated bananas it is not stoloniferous: it grows from a swollen base wedged into rock crevices.',
      desc: 'A wild, rock-loving banana with a thick pseudostem and paddle-shaped leaves that shred in the wind and funnel monsoon rain to the roots.'
    },
    fern: {
      kind: 'FLORA', group: 'Fern', common: 'Tuberous sword fern', sci: 'Nephrolepis cordifolia', family: 'Nephrolepidaceae',
      status: 'Native · Common', tone: 'ok', native: 'Tropical Asia to Polynesia', size: 'Fronds 0.5–1.2 m long, arching',
      habitat: 'Shaded banks, tree bases and mossy rocks',
      roleLabel: 'Ecological role', role: 'Dense ground cover that holds soil moisture and shelters small frogs',
      behavior: 'Spreads by scaly stolons and tubers; fertile fronds carry rows of round spore cases under each pinna.',
      fact: 'A single arching frond can bear more than fifty pairs of pinnae, each lined with two rows of spores.',
      desc: 'Feathery sword-shaped fronds arch over the bank. Older fronds turn bronze and collapse into the leaf litter, building the sponge-like humus layer.'
    },
    calathea: {
      kind: 'FLORA', group: 'Prayer plant', common: 'Pampano', sci: 'Calathea lutea', family: 'Marantaceae',
      status: 'Cultivated exotic', tone: 'info', native: 'Tropical America', size: '1–2.5 m tall',
      habitat: 'Humid shade and wet ditches',
      roleLabel: 'Ecological role', role: 'Broad leaves shed heavy rain and provide shelter for tree frogs',
      behavior: 'Leaves fold upward at night — a nyctinastic movement powered by swollen pulvini at the leaf stalk.',
      fact: 'The pale underside of each leaf reflects light and is often mistaken for an exotic flower.',
      desc: 'A clump-forming ginger relative with large paddle-shaped leaves, silver-green beneath and pleated above, each creased by a strong midrib.'
    },
    arrowhead: {
      kind: 'FLORA', group: 'Aroid', common: 'Giant taro', sci: 'Alocasia macrorrhizos', family: 'Araceae',
      status: 'Naturalised · Common', tone: 'info', native: 'Southeast Asia & Malesia', size: '1–2 m tall, leaves to 1.2 m',
      habitat: 'Swamp margins, roadside ditches and seepages',
      roleLabel: 'Ecological role', role: 'Shades the water edge; its leaf axils hold rain for insects',
      behavior: 'Produces a pale spathe and spadix; corms offset into dense clumps.',
      fact: 'Its sap contains needle-shaped calcium oxalate crystals that irritate skin — handle it with care.',
      desc: 'Arrowhead-shaped leaves on long fleshy stalks give the swamp edge its lush tropical silhouette. Droplets roll off its waxy cuticle into the shallows below.'
    },
    heartleaf: {
      kind: 'FLORA', group: 'Aroid climber', common: 'Heart-leaf philodendron', sci: 'Philodendron hederaceum', family: 'Araceae',
      status: 'Cultivated exotic', tone: 'info', native: 'Central America & the Caribbean', size: 'Vines 1–4 m long',
      habitat: 'Humid understory, tree bases and fallen logs',
      roleLabel: 'Ecological role', role: 'Low trailing cover that hides the forest floor and shelters invertebrates',
      behavior: 'Climbs by aerial roots; leaves hang from long petioles and track low light.',
      fact: 'The leaf surface turns glossy when turgid — the first visible sign of water stress is a dull, matte sheen.',
      desc: 'A trailing aroid with glossy heart-shaped leaves that shingle along logs and tree bases, thriving in the deep shade of the grove.'
    },
    bromeliad: {
      kind: 'FLORA', group: 'Epiphyte', common: 'Silver vase bromeliad', sci: 'Aechmea fasciata', family: 'Bromeliaceae',
      status: 'Cultivated exotic', tone: 'info', native: 'Atlantic Forest, Brazil', size: 'Rosette 0.4–0.8 m, flower spike to 1 m',
      habitat: 'Epiphytic on trunks and limbs, on rocks and the fallen log',
      roleLabel: 'Ecological role', role: 'Its leaf tank holds a miniature aquatic ecosystem for insects, tadpoles and microbes',
      behavior: 'Leaves are arranged in a tight spiral rosette (golden-angle phyllotaxis) around a central reservoir.',
      fact: 'The silver sheen comes from tiny peltate scales that absorb water and dissolved nutrients straight from rain.',
      desc: 'Stiff strap-shaped leaves form an urn that stores rainwater — a phytotelma. The inner leaves blush rose-pink around a powdery flower spike.'
    },
    orchid: {
      kind: 'FLORA', group: 'Orchid', common: 'Dendrobium orchid', sci: 'Dendrobium ovatum', family: 'Orchidaceae',
      status: 'Native · Western Ghats', tone: 'ok', native: 'Western Ghats, India', size: '0.3–0.6 m, flowers 1–2 cm',
      habitat: 'Epiphytic on mossy bark and warm humid shade',
      roleLabel: 'Ecological role', role: 'Nectar and pollen for small bees; a humidity indicator of undisturbed shade',
      behavior: 'Pseudobulbs store water between monsoons; flowers appear in dense clusters along the cane.',
      fact: 'Orchid seeds are dust-fine and have no food store — they must partner with a mycorrhizal fungus to germinate.',
      desc: 'Clusters of small pink-and-gold blossoms rise on slender stems from swollen canes. Roots grip the bark and absorb moisture straight from the humid air.'
    },
    grass: {
      kind: 'FLORA', group: 'Grass', common: 'Vetiver', sci: 'Chrysopogon zizanioides', family: 'Poaceae',
      status: 'Native · Planted', tone: 'ok', native: 'Indian subcontinent', size: '0.5–1.5 m tuft',
      habitat: 'Damp grassland, field bunds and swamp banks',
      roleLabel: 'Ecological role', role: 'Bank stabiliser — dense roots bind soil and filter runoff before it reaches the swamp',
      behavior: 'Drought-tolerant C4 grass; non-invasive sterile cultivars spread only by clumping.',
      fact: 'Its aromatic roots can reach 2–3 m deep, which is why it is planted along eroding banks across the tropics.',
      desc: 'Stiff upright tufts of narrow leaves crowd the bank between the grove and the lawn, their roots knitting the soil together.'
    },
    reed: {
      kind: 'FLORA', group: 'Emergent aquatic', common: 'Narrow-leaved cattail', sci: 'Typha angustifolia', family: 'Typhaceae',
      status: 'Native · Common', tone: 'ok', native: 'Cosmopolitan in temperate and tropical wetlands', size: '1–2 m tall',
      habitat: 'Shallow water and saturated swamp margins',
      roleLabel: 'Ecological role', role: 'Roots oxygenate and filter the water; stems shelter fish fry, dragonflies and water birds',
      behavior: 'Rhizomes spread sideways to form dense stands; wind-pollinated flower spikes ripen into velvety brown seed heads.',
      fact: 'One cattail seed head can release more than 200,000 wind-blown seeds.',
      desc: 'Tall reed blades and brown poker-shaped seed heads line the water’s edge, softening the boundary between bank and swamp.'
    },
    pad: {
      kind: 'FLORA', group: 'Water lily', common: 'Blue water lily', sci: 'Nymphaea nouchali', family: 'Nymphaeaceae',
      status: 'Native · Common', tone: 'ok', native: 'South and Southeast Asia', size: 'Pads 10–30 cm across',
      habitat: 'Still, shallow freshwater up to 1 m deep',
      roleLabel: 'Ecological role', role: 'Pads shade the shallows and give butterflies and dragonflies basking platforms',
      behavior: 'Flowers open in the morning and close by afternoon; pads are buoyed by spongy air channels.',
      fact: 'The notched, floating pad is a masterclass in air-filled buoyancy — its underside is purple with anthocyanin.',
      desc: 'Floating circular pads, each slit by a V-shaped notch, dot the swamp surface. The pads’ shade keeps the water cool beneath them.'
    },
    lotus: {
      kind: 'FLORA', group: 'Water lotus', common: 'Sacred lotus', sci: 'Nelumbo nucifera', family: 'Nelumbonaceae',
      status: 'Native · Cultivated', tone: 'ok', native: 'Asia, from India to China', size: 'Flowers 10–25 cm, leaves raised 0.5–1.5 m',
      habitat: 'Sunlit ponds and slow shallow water',
      roleLabel: 'Ecological role', role: 'Nectar source for bees; seeds feed water birds',
      behavior: 'Flowers are thermogenic — they warm themselves a few degrees above air temperature to attract pollinators.',
      fact: 'Lotus leaves are superhydrophobic: rain beads into spheres and rolls off, carrying dust away — the lotus effect.',
      desc: 'Pink-tipped petals cup a golden seed pod above the pads, an unmistakable emblem of still freshwater across Asia.'
    },
    moss: {
      kind: 'FLORA', group: 'Bryophyte', common: 'Cushion moss', sci: 'Leucobryum sp.', family: 'Dicranaceae',
      status: 'Native', tone: 'ok', native: 'Pantropical', size: 'Cushions 2–10 cm thick',
      habitat: 'Damp soil, logs, rocks and tree roots',
      roleLabel: 'Ecological role', role: 'Sponge-like water store that keeps the grove floor humid and buffers heavy rain',
      behavior: 'No true roots or vascular tissue — absorbs water and nutrients directly through its leaves.',
      fact: 'Dry moss turns crisp and pale, then greens and expands within minutes of the first rain.',
      desc: 'Velvety green cushions blanket stones, roots and the fallen log, holding in moisture like a living sponge.'
    },
    waxcap: {
      kind: 'FLORA', group: 'Fungus', common: 'Scarlet waxcap', sci: 'Hygrocybe coccinea', family: 'Hygrophoraceae',
      status: 'Native · Saprotroph', tone: 'ok', native: 'Widespread in tropical and temperate regions', size: 'Cap 2–5 cm, stem 3–7 cm',
      habitat: 'Damp litter and mossy grassland',
      roleLabel: 'Ecological role', role: 'Decomposer — breaks down leaf litter and recycles nutrients to the soil',
      behavior: 'Fruiting bodies appear fresh after monsoon showers; caps are waxy and vivid scarlet to orange.',
      fact: 'Waxcaps are sensitive to soil disturbance and nutrient enrichment, so they are indicators of healthy, undisturbed ground.',
      desc: 'Scarlet caps glow against the dark litter, each flecked with pale scales and carried on a slender pale stem.'
    },
    pinwheel: {
      kind: 'FLORA', group: 'Fungus', common: 'Blood-red webcap', sci: 'Cortinarius sanguineus', family: 'Cortinariaceae',
      status: 'Native · Saprotroph', tone: 'ok', native: 'Pantropical & temperate forest litter', size: 'Cap 1–4 cm',
      habitat: 'Decaying wood and leaf litter in deep shade',
      roleLabel: 'Ecological role', role: 'Decomposer of cellulose and lignin; its mycelium binds litter into soil',
      behavior: 'Forms ectomycorrhizal-like partnerships with nearby roots; fruiting bodies follow warm rain.',
      fact: 'Its deep blood-red pigment, sanguinarine-like anthraquinones, does not fade when the cap dries.',
      desc: 'Clusters of small dark-crimson caps emerge from the humus, recycling the grove’s fallen leaves back into soil.'
    },
    bolete: {
      kind: 'FLORA', group: 'Fungus', common: 'Black bolete', sci: 'Phlebopus portentosus', family: 'Boletinellaceae',
      status: 'Native · Edible', tone: 'ok', native: 'South and Southeast Asia', size: 'Cap 5–15 cm, stem stout',
      habitat: 'Soil and buried roots near trees and logs',
      roleLabel: 'Ecological role', role: 'Mycorrhizal partner of canopy roots; moves water and minerals to the trees',
      behavior: 'Forms large tan-brown caps after monsoon rain; pores under the cap replace gills.',
      fact: 'It is one of the few boletes cultivated in captivity, and is prized as food across mainland Southeast Asia.',
      desc: 'A stout tan-capped mushroom that rises beside the log and tree roots, its spongy pore layer hidden under the cap.'
    },
    log: {
      kind: 'HABITAT', group: 'Nurse log', common: 'Fallen canopy log', sci: 'decaying hardwood', family: 'Microhabitat',
      status: 'Nurse log', tone: 'info', native: 'Grove floor (Green Swamp west bank)', size: '~4.7 m long, 0.4 m diameter',
      habitat: 'Shaded, humid ground at the bank–swamp boundary',
      roleLabel: 'Ecological role', role: 'Nurse log: moss, ferns, bromeliads, fungi, woodlice, ants and frogs all live on or in it',
      behavior: 'Slowly decomposed by fungi and isopods; holds moisture through dry spells and softens rain impact.',
      fact: 'A single fallen tree can host more species during its decomposition than the standing tree did while alive.',
      desc: 'A mossy, fungi-crusted trunk lying half in the shade and half toward the shallows. It is the busiest address in the grove — dart frogs perch on it while woodlice and ants work its surface.'
    },
    fig: {
      kind: 'FLORA', group: 'Fruit', common: 'Fallen fig', sci: 'Ficus sp.', family: 'Moraceae',
      status: 'Native · Food cache', tone: 'ok', native: 'Pantropical', size: 'Fruit ~3–4 cm across',
      habitat: 'Grove floor near ant trails',
      roleLabel: 'Ecological role', role: 'Sugar-rich food drop that fuels the leaf-cutter ant column and fruit flies',
      behavior: 'Soft fig fruit ferments quickly on the humid floor, attracting ants, butterflies and beetles.',
      fact: 'Figs are keystone fruits: on cloud-forest floors they supply food when little else is ripe.',
      desc: 'A squashed, split fig lies beside the ant trail. Its pale flesh is already being carved up by leaf-cutter workers.'
    },

    // ---- Fauna ----------------------------------------------------------
    morpho: {
      kind: 'FAUNA', group: 'Butterfly', common: 'Blue morpho', sci: 'Morpho peleides', family: 'Nymphalidae',
      status: 'Least Concern', tone: 'ok', native: 'Central America and northern South America', size: 'Wingspan 12–15 cm (grove morphs slightly larger)',
      habitat: 'Forest understory, clearings and edges near water',
      roleLabel: 'Diet', role: 'Nectar, rotting fruit and tree sap; caterpillars eat Fabaceae leaves',
      behavior: 'Erratic, bouncing flight with gliding pauses. Wings are electric blue above and eyespotted brown below; roosts under leaves at night.',
      fact: 'The blue is structural colour — microscopic ridges on wing scales scatter blue light; there is no blue pigment at all.',
      desc: 'A flash of electric blue in the dappled grove. When it lands and folds its wings it vanishes into a brown leaf-like underside ringed with eyespots.'
    },
    frogBlue: {
      kind: 'FAUNA', group: 'Poison dart frog', common: 'Blue poison dart frog', sci: 'Dendrobates tinctorius "Azureus"', family: 'Dendrobatidae',
      status: 'Least Concern', tone: 'ok', native: 'Sipaliwini savanna, southern Suriname (Azureus morph of D. tinctorius)',
      size: 'Adult 3–4.5 cm (displayed enlarged)', habitat: 'Humid leaf litter, log surfaces and epiphyte axils',
      roleLabel: 'Diet', role: 'Ants, termites, mites and tiny beetles',
      behavior: 'Diurnal and territorial; sits alert, pulses its throat, and flicks a sticky tongue in milliseconds. Carries tadpoles to water held in bromeliads.',
      fact: 'Its potent skin alkaloids are sequestered from its diet of ants and mites — captive-bred frogs fed other food are not toxic.',
      desc: 'A bead-bright azure frog with black spotting and golden eyes. One of the most attentive parents in the grove: it moves its tadpoles piggyback to bromeliad tanks.'
    },
    frogYellow: {
      kind: 'FAUNA', group: 'Poison dart frog', common: 'Yellow-banded poison frog', sci: 'Dendrobates leucomelas', family: 'Dendrobatidae',
      status: 'Least Concern', tone: 'ok', native: 'Orinoco basin — Venezuela, Guyana, northern Brazil',
      size: 'Adult 3–4 cm (displayed enlarged)', habitat: 'Humid forest floor, roots and fallen logs',
      roleLabel: 'Diet', role: 'Ants, termites and small arthropods',
      behavior: 'Bold and diurnal. Calls in short trills from under cover; hops in quick bursts and freezes when disturbed.',
      fact: 'The black bands break up its outline against dappled light — disruptive camouflage on top of warning colouration.',
      desc: 'A canary-yellow frog crossed by bold black bands and blotches. Its bright pattern advertises distastefulness to predators; its throat pulses steadily as it breathes.'
    },
    ant: {
      kind: 'FAUNA', group: 'Leaf-cutter ant', common: 'Leaf-cutter ant (worker)', sci: 'Atta cephalotes', family: 'Formicidae',
      status: 'Least Concern', tone: 'ok', native: 'Neotropical forests',
      size: 'Worker 4–12 mm (enlarged for visibility)', habitat: 'Grove floor, trails and leaf litter',
      roleLabel: 'Diet', role: 'Does not eat leaves — feeds cut foliage to a symbiotic fungus and eats the fungus',
      behavior: 'Runs in pheromone-marked columns; larger workers carry leaf fragments, smaller ones ride them as guards.',
      fact: 'The colony functions as a superorganism: its fungus garden digests cellulose the ants cannot, and the ants tend it like a crop.',
      desc: 'A rust-coloured column of workers streams between a fallen fig and the log, each carrying a small green leaf fragment held like a pennant.'
    },
    woodlouse: {
      kind: 'FAUNA', group: 'Isopod (pill bug)', common: 'Common pill woodlouse', sci: 'Armadillidium vulgare', family: 'Armadillidiidae',
      status: 'Not Evaluated', tone: 'info', native: 'Mediterranean; introduced worldwide', size: '8–15 mm long',
      habitat: 'Damp rotting wood, moss and leaf litter',
      roleLabel: 'Diet', role: 'Detritivore — shreds decaying wood and leaves, speeding decomposition',
      behavior: 'Congregates in moist crevices; rolls into a tight ball when disturbed or when the air dries.',
      fact: 'Woodlice are crustaceans, more closely related to crabs and shrimp than to insects, and breathe through gill-like pleopods.',
      desc: 'Armoured grey-violet segments trundle along the mossy log. Their chewing opens up rotting wood for fungi and bacteria, keeping the nutrient cycle moving.'
    },
    puppy: {
      kind: 'FAUNA', group: 'Domestic dog · Indie mix twin', common: 'Campus puppy', sci: 'Canis lupus familiaris', family: 'Canidae',
      status: 'Hand-built look-alike · ink & cream twin', tone: 'ok',
      native: 'Indian native dog (Indie) or mix — Indian subcontinent; this pup lives on the Bamboo Grove lawn',
      size: '0.62 m tall at the head in the 3D twin · 26 joints · 220,378 triangles · expected adult 12–20 kg, 45–60 cm tall',
      habitat: 'Open grass between the Bamboo Grove and the main road; rests in leaf litter on packed dirt',
      roleLabel: 'Diet', role: 'Omnivore — puppy food, kibble and canteen rice, plus biscuits and the occasional scrap from students',
      behavior: 'Age 5–8 weeks (visual guess): mouthy, curious and quick to bond. The 3D twin trots the lawn verge, pauses to sniff and look around, and breaks into Happy (tail-wagging paw prance) when focused. Its four seamless rig loops are Idle (breathing, ear and tail drift), Walk (diagonal trot), Happy (rapid tail wag) and LookAround (head turn with body counter-sway).',
      fact: 'Updated from the custom Blender puppy: a 26-joint skeleton (with a hinged jaw) moves 220,378 triangles, with 128k dark and 36k cream fur strands across five looping clips including a jaw-opening Bark. The twin is a hand-built look-alike, not a 3D scan.',
      desc: 'A short-coated black pup with a cream chest bib, white muzzle, chin, chest and hind-toe markings, folded ears and a tail that curls up. He patrols the lawn below the Bamboo Grove; his Bio-Scanner twin brings the coat to life as it trots, looks around and wags.',
      photo: true,
      photoCap: 'Real pup reference photo · the 3D twin is a hand-built look-alike, not a 3D scan. Click the photo to open the Puppy Lab.',
      profile: [
        ['Age (visual guess)', '5–8 weeks'],
        ['Likely type', 'Indian native dog (Indie) or mix'],
        ['Coat', 'Short, black'],
        ['White markings', 'Muzzle, chin, chest, hind toes'],
        ['Ears and tail', 'Folded ears, tail curls up']
      ],
      careTitle: 'Care for this age',
      care: [
        { h: 'Vet visit', p: 'Ask a vet about deworming and the first combined vaccine (usually at 6–8 weeks, with boosters to 16 weeks) and rabies vaccine (usually at 12 weeks).' },
        { h: 'Bite or scratch first aid', p: 'If he bites or scratches someone, wash the wound with soap and running water for 15 minutes and see a doctor the same day about rabies shots.', urgent: true }
      ],
      disclaimer: 'This is a hand-built look-alike, not a 3D scan. Vitals and growth are textbook-style estimates, not readings from him, and can’t show whether he is healthy.',
      labFacts: [
        ['Common name', 'Campus puppy (twin)'],
        ['Scientific name', 'Canis lupus familiaris'],
        ['Family / order', 'Canidae · Carnivora · Mammalia'],
        ['Likely type', 'Indian native dog (Indie) or mix'],
        ['Age now (guess)', '5–8 weeks'],
        ['Coat', 'Short, black'],
        ['White markings', 'Muzzle, chin, chest, hind toes'],
        ['Ears and tail', 'Folded ears, tail curls up'],
        ['Diet', 'Omnivore — puppy food, kibble, rice, biscuits'],
        ['Adult size', 'Medium: 12–20 kg, 45–60 cm tall'],
        ['Lifespan', '10–13 years'],
        ['Native range', 'Indian subcontinent (Indie dogs), mixed breed worldwide']
      ],
      labCareHeading: 'Care for this age',
      twinNote: 'Twin disclaimer: this is a hand-built look-alike, not a 3D scan. Vitals and growth are textbook-style estimates, not readings from him, and can’t show whether he is healthy.'
    }
  };

  function registerSpec(key, x, y, z, opts = {}) {
    const data = SPECIES[key];
    if (!data) return null;
    const spec = {
      id: SPECIMENS.length + 1, key, data,
      pos: new THREE.Vector3(x, y, z),
      radius: opts.radius || 0.5, viewSize: opts.viewSize || 2,
      getPos: null, mover: false, label: data.common
    };
    if (opts.spheres && opts.spheres.length) spec.spheres = opts.spheres;
    SPECIMENS.push(spec); return spec;
  }
  const _moverPos = new THREE.Vector3();
  function registerMover(key, getPos, opts = {}) {
    const data = SPECIES[key];
    if (!data) return null;
    const spec = {
      id: SPECIMENS.length + 1, key, data,
      pos: new THREE.Vector3(), radius: opts.radius || 0.4, viewSize: opts.viewSize || 1.8,
      getPos, mover: true, label: data.common
    };
    SPECIMENS.push(spec);
    spec.pos.copy(getPos());
    return spec;
  }

  // -----------------------------------------------------------------------
  // Ground litter decals, fallen log, rocks, moss, fungi & cloud-forest trees
  // -----------------------------------------------------------------------
  function splotchTexture(baseRgb, accentRgb) {
    return canvasTexture(makeCanvas(256, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      // irregular blob path
      const pts = [];
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU, r = 96 + rr(-20, 22);
        pts.push([128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.94]);
      }
      g.beginPath(); g.moveTo((pts[0][0] + pts[13][0]) / 2, (pts[0][1] + pts[13][1]) / 2);
      for (let i = 0; i < 14; i++) {
        const a = pts[i], b = pts[(i + 1) % 14];
        g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      }
      g.closePath(); g.clip();
      const rg = g.createRadialGradient(128, 128, 10, 128, 128, 130);
      rg.addColorStop(0, 'rgba(' + baseRgb + ',0.92)'); rg.addColorStop(0.62, 'rgba(' + baseRgb + ',0.72)'); rg.addColorStop(1, 'rgba(' + baseRgb + ',0.0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
      // speckles: leaf scraps, pebbles, moss flecks
      for (let i = 0; i < 130; i++) {
        const r = rr(3, 11), x = rr(20, 236), y = rr(20, 236);
        g.fillStyle = 'rgba(' + (rnd() > 0.45 ? accentRgb : baseRgb) + ',' + rr(0.25, 0.6).toFixed(2) + ')';
        g.beginPath(); g.ellipse(x, y, r, r * rr(0.35, 0.8), rr(0, TAU), 0, TAU); g.fill();
      }
      const dark = g.createRadialGradient(128, 128, 50, 128, 128, 150);
      dark.addColorStop(0, 'rgba(0,0,0,0)'); dark.addColorStop(1, 'rgba(0,0,0,0.4)');
      g.fillStyle = dark; g.fillRect(0, 0, w, h);
    }));
  }
  const decalMats = [
    new THREE.MeshStandardMaterial({ map: splotchTexture('42,30,17', '92,62,30'), transparent: true, depthWrite: false, roughness: 1, metalness: 0 }),
    new THREE.MeshStandardMaterial({ map: splotchTexture('30,48,20', '70,104,40'), transparent: true, depthWrite: false, roughness: 1, metalness: 0 }),
    new THREE.MeshStandardMaterial({ map: splotchTexture('54,38,20', '128,86,34'), transparent: true, depthWrite: false, roughness: 1, metalness: 0 })
  ];
  const decalPlane = new THREE.PlaneGeometry(1, 1);
  function addDecal(x, z, size, matIdx) {
    const m = new THREE.Mesh(decalPlane, decalMats[matIdx % 3]);
    m.rotation.x = -Math.PI / 2; m.rotation.z = rr(0, TAU);
    m.position.set(x, 0.028 + rnd() * 0.012, z);
    m.scale.set(size * rr(0.85, 1.3), size, 1);
    m.renderOrder = 1; m.receiveShadow = true;
    campus.add(m);
  }

  const accWood = new GeoAcc(), accRock = new GeoAcc(), accMoss = new GeoAcc(), accCap = new GeoAcc(), accStem = new GeoAcc();
  const _up = new THREE.Vector3(0, 1, 0), _dir = new THREE.Vector3();
  function cylBetween(acc, ax, ay, az, bx, by, bz, r0, r1, color, radial = 7) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, len = Math.hypot(dx, dy, dz);
    _dir.set(dx / len, dy / len, dz / len); _q.setFromUnitVectors(_up, _dir);
    _m4.compose(_v3.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2), _q, _s3.set(1, 1, 1));
    acc.add(new THREE.CylinderGeometry(r1, r0, len, radial, 1), color, _m4);
  }
  function addMoss(x, y, z, rx, ry, rz, hex) {
    accMoss.add(new THREE.IcosahedronGeometry(1, 1), C(hex), xform(x, y, z, rr(-0.25, 0.25), rr(0, TAU), rr(-0.25, 0.25), rx, ry, rz));
  }
  function addShroom(x, z, y, kind) {
    const n = 1 + Math.floor(rnd() * 4);
    const capCol = kind === 0 ? C(0xc94a1c) : kind === 1 ? C(0xb4301f) : C(0xc79a5a);
    const stemCol = C(0xe9dfc6);
    for (let i = 0; i < n; i++) {
      const sx = x + rr(-0.22, 0.22), sz = z + rr(-0.22, 0.22), r = rr(0.055, 0.13), hgt = rr(0.12, 0.3);
      accStem.add(new THREE.CylinderGeometry(r * 0.24, r * 0.34, hgt, 6), stemCol, xform(sx, y + hgt / 2, sz, rr(-0.2, 0.2), 0, rr(-0.2, 0.2), 1, 1, 1));
      accCap.add(new THREE.SphereGeometry(r, 8, 5, 0, TAU, 0, Math.PI * 0.56), capCol, xform(sx + rr(-0.02, 0.02), y + hgt, sz, rr(-0.18, 0.18), rr(0, TAU), rr(-0.18, 0.18), 1, 0.62, 1));
      if (kind === 0 && rnd() > 0.35) {
        // pale warts on the fly-agaric style caps
        for (let w = 0; w < 3; w++) accCap.add(new THREE.SphereGeometry(r * 0.13, 4, 3), C(0xf1e6cf), xform(sx + rr(-r * 0.5, r * 0.5), y + hgt + r * 0.36, sz + rr(-r * 0.5, r * 0.5), 0, 0, 0, 1, 0.6, 1));
      }
    }
  }

  // ---- Cloud-forest canopy trees -----------------------------------------
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.94, metalness: 0.0 });
  const crownMats = [0x123a1b, 0x184a22, 0x1f5626].map(hex => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.88, metalness: 0.0 }));
  const icoGeo = new THREE.IcosahedronGeometry(1, 1);

  function addCloudTree(x, z, o) {
    const g = new THREE.Group(); g.position.set(x, 0, z); campus.add(g);
    const h = o.h, r0 = o.r0 || 0.46, R = o.R, lean = rr(-0.5, 0.5), leanZ = rr(-0.4, 0.4);
    // buttressed, gently leaning trunk in two tapered sections
    const seg1H = h * 0.52, seg2H = h * 0.52;
    const s1 = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 0.8, r0 * 1.45, seg1H, 9, 1), barkMat);
    s1.position.set(lean * 0.18, seg1H / 2, leanZ * 0.18); s1.rotation.z = -lean * 0.14; s1.rotation.x = leanZ * 0.14;
    const s2 = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 0.42, r0 * 0.8, seg2H, 9, 1), barkMat);
    s2.position.set(lean * 0.62, h * 0.72, leanZ * 0.62); s2.rotation.z = -lean * 0.3; s2.rotation.x = leanZ * 0.3;
    [s1, s2].forEach(m => { m.castShadow = true; m.receiveShadow = true; g.add(m); });
    // buttress roots
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 + rr(-0.3, 0.3), len = rr(0.9, 1.5) * r0 * 2.4;
      const root = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 0.2, r0 * 0.5, len, 5), barkMat);
      root.position.set(Math.cos(a) * len * 0.42, 0.28, Math.sin(a) * len * 0.42);
      root.quaternion.setFromUnitVectors(_up, _dir.set(Math.cos(a), 0.55, Math.sin(a)).normalize());
      root.castShadow = true; g.add(root);
    }
    // spreading limbs
    const topX = lean * 0.9, topZ = leanZ * 0.9, topY = h * 0.86;
    const branchEnds = [];
    const nb = 5;
    for (let i = 0; i < nb; i++) {
      const a = i * TAU / nb + rr(-0.35, 0.35), bl = R * rr(0.55, 0.85), riseY = rr(0.2, 1.0);
      const sx = topX * 0.7, sy = topY - rr(0.1, 1.2), sz = topZ * 0.7;
      const mx = sx + Math.cos(a) * bl * 0.55, my = sy + riseY * 0.55, mz = sz + Math.sin(a) * bl * 0.55;
      const ex = sx + Math.cos(a) * bl * 1.05, ey = sy + riseY, ez = sz + Math.sin(a) * bl * 1.05;
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(sx, sy, sz), new THREE.Vector3(mx, my, mz), new THREE.Vector3(ex, ey, ez));
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 7, r0 * rr(0.2, 0.3), 5, false), barkMat);
      tube.castShadow = true; g.add(tube);
      branchEnds.push([ex, ey, ez]);
    }
    // dense crown core blobs (cast dappled shadow) + leaf shell
    const cy = h;
    for (let i = 0; i < 8; i++) {
      const a = rr(0, TAU), rad = R * rr(0.15, 0.62);
      const blob = new THREE.Mesh(icoGeo, crownMats[i % 3]);
      blob.position.set(topX + Math.cos(a) * rad, cy + rr(-1.1, 1.3), topZ + Math.sin(a) * rad);
      blob.scale.set(R * rr(0.30, 0.44), R * rr(0.2, 0.29), R * rr(0.30, 0.44));
      blob.rotation.set(rr(0, TAU), rr(0, TAU), rr(0, TAU));
      blob.castShadow = true; blob.receiveShadow = true; g.add(blob);
    }
    const leaves = o.leaves || 620, lscale = o.leafScale || 1;
    for (let i = 0; i < leaves; i++) {
      const ux = rr(-1, 1), uy = rr(-0.5, 1), uz = rr(-1, 1), ul = Math.hypot(ux, uy, uz) || 1;
      const nx = ux / ul, ny = uy / ul, nz = uz / ul, rad = R * rr(0.58, 1.08);
      const lx = x + topX + nx * rad, ly = cy + ny * rad * 0.64, lz = z + topZ + nz * rad;
      if (ly < cy - R * 0.5) continue;
      const len = rr(0.44, 0.74) * lscale, tone = rnd();
      const cA = mix3(C(0x0c3118), C(0x1c5726), rnd()), cB = tone > 0.92 ? mix3(C(0x7ea63a), C(0xb2c050), rnd()) : mix3(C(0x2c7a32), C(0x62a642), rnd());
      addBlade(plotCanopy, {
        x: lx, y: ly, z: lz, len, wid: len * rr(0.46, 0.64), yaw: Math.atan2(nx, nz) + rr(-1.15, 1.15),
        rise: Math.asin(clampN(ny, -0.7, 1)) * 0.6 + rr(-0.05, 0.55), fall: rr(0.35, 0.95), seg: 4, curve: 1.6,
        fold: rr(0.16, 0.32), roll: rr(-0.35, 0.35), basePow: 0.68, colA: cA, colB: cB, sway: rr(1.3, 2.1)
      });
    }
    // hanging lianas with small leaves
    for (let l = 0; l < 2; l++) {
      const be = branchEnds[(l * 2 + 1) % branchEnds.length];
      const L = rr(2.2, 3.8), sway = rr(-0.35, 0.35);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(be[0] * 0.86, be[1], be[2] * 0.86),
        new THREE.Vector3(be[0] * 0.92 + sway * 0.3, be[1] - L * 0.45, be[2] * 0.92 + sway * 0.3),
        new THREE.Vector3(be[0] * 0.98 + sway, Math.max(1.1, be[1] - L), be[2] * 0.98 + sway)
      ]);
      const vine = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.028, 4, false), barkMat);
      g.add(vine);
      // leaf pairs along the liana, in world coordinates
      for (let k = 1; k <= 11; k++) {
        const p = curve.getPoint(k / 12), off = rr(0, TAU);
        for (const sd of [-1, 1]) {
          addBlade(plotCanopy, {
            x: x + p.x, y: p.y, z: z + p.z, len: rr(0.22, 0.34), wid: rr(0.12, 0.17), yaw: off + sd * 1.2 + rr(-0.3, 0.3),
            rise: rr(-0.2, 0.4), fall: rr(0.4, 0.8), seg: 3, fold: 0.25, colA: C(0x1b5528), colB: mix3(C(0x479640), C(0x86bb4a), rnd()), sway: 1.9
          });
        }
      }
    }
    // epiphytes: bromeliads & moss on the trunk and in limb forks
    for (let e = 0; e < 2; e++) {
      const a = rr(0, TAU), yy = h * rr(0.42, 0.7);
      addBromeliad(x + topX * 0.2 + Math.cos(a) * r0 * 0.8, z + topZ * 0.2 + Math.sin(a) * r0 * 0.8, yy, rr(0.55, 0.75), rr(0.5, 0.95), a);
    }
    addMoss(x + r0 * 0.5, 0.42, z + r0 * 0.4, 0.55, 0.28, 0.48, 0x2e5423);
    addMoss(x - r0 * 0.5, 0.38, z + r0 * 0.2, 0.5, 0.25, 0.55, 0x3a6428);
    return g;
  }

  // Slender understory tree / banana-like plant for the mid tier.
  function addUnderstory(x, z, h, nLeaves, leafLen, leafWid, colDeep, colLight) {
    const g = new THREE.Group(); g.position.set(x, 0, z); campus.add(g);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, h, 6), barkMat);
    stem.position.y = h / 2; stem.rotation.z = rr(-0.08, 0.08); stem.castShadow = true; g.add(stem);
    for (let i = 0; i < nLeaves; i++) {
      const yaw = i * GOLDEN + rr(-0.3, 0.3), rise = rr(0.75, 1.32), fall = rr(0.85, 1.35);
      const len = rr(0.75, 1.15) * leafLen * (i < 2 ? 0.72 : 1);
      addBlade(plotCanopy, {
        x, y: h - rr(0, 0.25), z, len, wid: leafWid * (i < 2 ? 0.8 : 1), yaw, rise, fall, seg: 7, curve: 1.7,
        fold: rr(0.14, 0.26), basePow: 0.62, roll: rr(-0.14, 0.14), colA: colDeep, colB: colLight, sway: 1.5
      });
    }
    return g;
  }

  // ---- Assemble the vivarium grove -----------------------------------------
  // 1. Litter / moss / soil patches through the grove and along the bank.
  for (let i = 0; i < 34; i++) {
    const [x, z] = sampleLand(0.4, 0.8);
    addDecal(x, z, rr(2.2, 4.4), i % 3);
  }
  for (let i = 0; i < 12; i++) {
    const z = rr(33, 52.5), x = shoreX(z) - rr(0.6, 3.2);
    addDecal(x, z, rr(1.6, 2.8), rnd() > 0.4 ? 1 : 0);
  }

  // 2. Landmark cloud-forest canopy trees, kept clear of the viewing corridor.
  const TREES = [
    { x: 6.2, z: 35.9, h: 9.2, R: 3.3, r0: 0.46, leaves: 640 },
    { x: 1.9, z: 39.6, h: 8.4, R: 3.0, r0: 0.42, leaves: 560 },
    { x: 4.4, z: 47.4, h: 10.1, R: 3.7, r0: 0.52, leaves: 720 },
    { x: 9.5, z: 51.2, h: 8.8, R: 3.2, r0: 0.44, leaves: 600 },
    { x: 11.6, z: 33.1, h: 9.6, R: 3.4, r0: 0.46, leaves: 620 },
    { x: 1.3, z: 51.0, h: 8.9, R: 3.3, r0: 0.44, leaves: 580 }
  ];
  TREES.forEach(t => {
    addCloudTree(t.x, t.z, t);
    registerSpec('tree', t.x, t.h * 0.5, t.z, {
      radius: Math.max(2.2, t.R * 0.92), viewSize: 9.0,
      spheres: [{ x: t.x, y: t.h * 0.58, z: t.z, r: Math.max(2.2, t.R * 0.95) }, { x: t.x, y: 1.5, z: t.z, r: 1.05 }]
    });
  });

  // 3. Mid-tier banana / trumpet plants & saplings.
  const UPPER = [
    [10.2, 36.8, 2.9, 7, 1.22, 0.46], [5.8, 39.0, 2.5, 6, 1.1, 0.42], [8.6, 49.4, 3.1, 7, 1.25, 0.46],
    [2.9, 43.6, 2.4, 6, 1.0, 0.4], [12.2, 45.8, 2.6, 6, 1.08, 0.42], [7.0, 32.8, 2.6, 6, 1.05, 0.42],
    [0.9, 46.4, 2.2, 5, 0.95, 0.38], [9.9, 44.0, 2.0, 6, 0.72, 0.34], [13.0, 40.2, 2.3, 6, 0.8, 0.36]
  ];
  UPPER.forEach(([x, z, h, n, ll, lw], i) => {
    const deep = mix3(C(0x144524), C(0x1e5e2c), rnd()), light = mix3(C(0x3f8f3c), C(0x74b24c), rnd());
    addUnderstory(x, z, h, n, ll, lw, deep, light);
    registerSpec('wildbanana', x, h * 0.55, z, { radius: 1.0, viewSize: 3.6, spheres: [{ x, y: h * 0.62, z, r: 1.3 }, { x, y: 0.55, z, r: 0.75 }] });
  });

  // 4. Understory layers: ferns, calathea, arrowhead, heart-leaf, bromeliads.
  for (let i = 0; i < 22; i++) {
    const [x, z] = sampleLand(0.9, 0.85);
    addFern(x, z, rr(0.8, 1.3), 6 + Math.floor(rnd() * 3));
    registerSpec('fern', x, 0.42, z, { radius: 0.62, viewSize: 1.7 });
  }
  for (let i = 0; i < 30; i++) {
    const [x, z] = sampleLand(0.8, 0.85);
    addCalathea(x, z, rr(0.85, 1.35), 4 + Math.floor(rnd() * 2));
    registerSpec('calathea', x, 0.62, z, { radius: 0.62, viewSize: 1.9 });
  }
  for (let i = 0; i < 26; i++) {
    const [x, z] = sampleLand(0.6, 0.8);
    addArrowhead(x, z, rr(0.85, 1.3), 3 + (rnd() > 0.5 ? 1 : 0), rnd() > 0.55);
    registerSpec('arrowhead', x, 0.62, z, { radius: 0.68, viewSize: 2.0 });
  }
  for (let i = 0; i < 36; i++) {
    const [x, z] = sampleLand(0.45, 0.9);
    addHeartLeaf(x, z, rr(0.9, 1.35), 4 + Math.floor(rnd() * 3), 0, 0.45);
    registerSpec('heartleaf', x, 0.34, z, { radius: 0.55, viewSize: 1.6 });
  }
  for (let i = 0; i < 13; i++) {
    const [x, z] = sampleLand(0.7, 0.85);
    addBromeliad(x, z, 0.02, rr(0.85, 1.2));
    registerSpec('bromeliad', x, 0.34, z, { radius: 0.46, viewSize: 1.45 });
  }
  for (let i = 0; i < 9; i++) {
    const [x, z] = sampleLand(1.0, 0.9);
    addOrchid(x, z, rr(0.85, 1.15));
    registerSpec('orchid', x, 0.5, z, { radius: 0.42, viewSize: 1.4 });
  }
  for (let i = 0; i < 52; i++) {
    const [x, z] = sampleLand(0.35, 0.95);
    addGrass(x, z, rr(0.75, 1.3), 9 + Math.floor(rnd() * 5), rnd() * 0.25);
    registerSpec('grass', x, 0.38, z, { radius: 0.45, viewSize: 1.4 });
  }

  // 5. Fallen mossy log on the bank, reaching into the shallows (hero prop).
  const LOG_A = [5.0, 43.3], LOG_B = [9.7, 45.2], LOG_R = 0.4;
  (function buildLog() {
    const steps = 4, woodDark = mix3(C(0x3a281a), C(0x543a24), rnd()), woodLite = C(0x6a4a2c);
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps, t1 = (i + 1) / steps + 0.06;
      const ax = lerp(LOG_A[0], LOG_B[0], t0), az = lerp(LOG_A[1], LOG_B[1], t0);
      const bx = lerp(LOG_A[0], LOG_B[0], t1), bz = lerp(LOG_A[1], LOG_B[1], t1);
      const rA = LOG_R * (1.04 - 0.12 * i), rB = LOG_R * (1.04 - 0.12 * (i + 1));
      cylBetween(accWood, ax, 0.34 + 0.03 * i, az, bx, 0.33, bz, rA, rB, mix3(woodDark, woodLite, rr(0.1, 0.5)), 9);
    }
    // broken branch stub & root flare
    cylBetween(accWood, 6.6, 0.55, 44.0, 7.1, 0.95, 43.5, 0.11, 0.06, woodDark, 6);
    // moss blanket & little epiphytes on top of the log
    for (let i = 0; i < 16; i++) {
      const t = rr(0.04, 0.9), ox = lerp(LOG_A[0], LOG_B[0], t), oz = lerp(LOG_A[1], LOG_B[1], t);
      addMoss(ox + rr(-0.12, 0.12), 0.6 + rr(-0.08, 0.08), oz + rr(-0.12, 0.12), rr(0.2, 0.36), rr(0.07, 0.12), rr(0.2, 0.34), pick([0x2f5a24, 0x3f6f2a, 0x264d20, 0x547f34]));
    }
    // shelf fungi on the log flank
    for (const [t, sd] of [[0.3, 1], [0.45, -1], [0.62, 1], [0.22, -1]]) {
      const ox = lerp(LOG_A[0], LOG_B[0], t), oz = lerp(LOG_A[1], LOG_B[1], t);
      const nx = (LOG_B[1] - LOG_A[1]), nz = -(LOG_B[0] - LOG_A[0]), nl = Math.hypot(nx, nz);
      accCap.add(new THREE.SphereGeometry(0.16, 7, 4, 0, TAU, 0, Math.PI * 0.5), pick([C(0xd27a2e), C(0xb95f24), C(0xe0933a)]),
        xform(ox + (nx / nl) * sd * 0.34, 0.42 + rr(-0.05, 0.08), oz + (nz / nl) * sd * 0.34, 0, Math.atan2(nx * sd, nz * sd), Math.PI * 0.48, 1, 0.45, 0.9));
    }
    // epiphytes on the log
    addBromeliad(6.1, 43.75, 0.62, 0.62, 0.35, 0.6);
    addFern(7.9, 44.7, 0.55, 5, 0.62);
    addOrchid(8.5, 43.9, 0.8);
    const log = accWood.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 }), 'vivFallenLog');
    campus.add(log);
  })();

  // 5b. Register the fallen log as a pickable microhabitat.
  registerSpec('log', (LOG_A[0] + LOG_B[0]) / 2, 0.42, (LOG_A[1] + LOG_B[1]) / 2, {
    radius: 1.1, viewSize: 4.4,
    spheres: [{ x: LOG_A[0] + 0.4, y: 0.45, z: LOG_A[1] + 0.16, r: 1.0 }, { x: (LOG_A[0] + LOG_B[0]) / 2, y: 0.45, z: (LOG_A[1] + LOG_B[1]) / 2, r: 1.15 }, { x: LOG_B[0] - 0.4, y: 0.45, z: LOG_B[1] - 0.16, r: 1.0 }]
  });

  // 6. Rocks & moss boulders along the bank, with small ferns.
  const ROCKS = [[9.2, 40.4, 0.55], [10.6, 47.6, 0.7], [11.6, 37.4, 0.6], [6.6, 41.2, 0.42], [13.2, 43.6, 0.64], [8.9, 38.1, 0.45], [4.0, 48.9, 0.5]];
  ROCKS.forEach(([x, z, s], i) => {
    const rockCol = mix3(C(0x5a5448), C(0x7a705e), rnd());
    for (let k = 0; k < 3; k++) {
      accRock.add(new THREE.DodecahedronGeometry(s * rr(0.55, 0.95), 0), mix3(rockCol, C(0x4b4a3c), rnd() * 0.4),
        xform(x + rr(-0.3, 0.3) * s, s * rr(0.2, 0.42), z + rr(-0.3, 0.3) * s, rr(0, 3), rr(0, 3), rr(0, 3), 1, rr(0.6, 0.9), 1));
    }
    addMoss(x + rr(-0.15, 0.15), s * 0.66, z + rr(-0.15, 0.15), s * rr(0.6, 0.85), s * rr(0.2, 0.3), s * rr(0.55, 0.8), pick([0x2f5a24, 0x3f6f2a, 0x547f34]));
    if (i % 2 === 0) addFern(x - 0.2, z + 0.2, 0.5, 5, s * 0.58);
  });

  // 7. Moss mounds, extra moss carpets and fungi clusters.
  for (let i = 0; i < 46; i++) {
    const [x, z] = sampleLand(0.15, 0.9);
    addMoss(x, 0.04, z, rr(0.3, 0.8), rr(0.1, 0.3), rr(0.3, 0.75), pick([0x2f5a24, 0x3b6a28, 0x486f2c, 0x264d20, 0x55823a]));
  }
  for (let i = 0; i < 16; i++) {
    const z = rr(33, 52.5), x = shoreX(z) - rr(0.1, 1.3);
    addMoss(x, 0.03, z, rr(0.45, 0.95), rr(0.12, 0.26), rr(0.4, 0.85), pick([0x2c5622, 0x3f6f2a, 0x547f34, 0x234a1f]));
  }
  const SHROOMS = [[6.9, 43.0, 0], [4.5, 44.9, 0], [2.6, 47.8, 2], [3.1, 36.4, 1], [8.8, 39.4, 0], [5.2, 37.6, 2], [12.6, 41.8, 1], [7.6, 50.6, 0],
    [1.6, 42.2, 2], [10.4, 34.6, 1], [4.2, 46.1, 0], [11.9, 48.8, 2], [0.6, 49.4, 1], [9.0, 44.0, 2]];
  SHROOMS.forEach(([x, z, k]) => {
    addShroom(x, z, 0.04, k);
    registerSpec(k === 0 ? 'waxcap' : k === 1 ? 'pinwheel' : 'bolete', x, 0.24, z, { radius: 0.32, viewSize: 1.15 });
  });

  // 8. Water-edge belt: reeds, lily pads, lotus blossoms and duckweed.
  for (let i = 0; i < 18; i++) {
    const z = rr(33.2, 52.2);
    const rx = shoreX(z) + rr(-0.45, 0.55);
    addReeds(rx, z, rr(0.8, 1.12), 11 + Math.floor(rnd() * 6), 0.04);
    registerSpec('reed', rx, 0.82, z, { radius: 0.5, viewSize: 1.7 });
  }
  for (let i = 0; i < 8; i++) {
    const z = rr(34, 51), x = shoreX(z) - rr(0.3, 0.9);
    addArrowhead(x, z, rr(1.05, 1.45), 3 + (rnd() > 0.5 ? 1 : 0), true);
    registerSpec('arrowhead', x, 0.8, z, { radius: 0.68, viewSize: 2.0 });
  }
  const lotusSpots = [];
  for (let c = 0; c < 16; c++) {
    const z0 = rr(34.6, 50.4), x0 = shoreX(z0) + rr(0.7, 4.4);
    const n = 2 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) {
      const z = clampN(z0 + rr(-0.9, 0.9), 33.6, 51.6), x = Math.min(shoreX(z) + 5.4, Math.max(shoreX(z) + 0.35, x0 + rr(-1.0, 1.0)));
      addPad(x, z, rr(0.28, 0.6));
    }
    registerSpec('pad', x0, 0.12, z0, { radius: 0.8, viewSize: 1.7 });
    if (c < 7) lotusSpots.push([x0 + rr(-0.4, 0.4), z0 + rr(-0.4, 0.3)]);
  }
  lotusSpots.forEach(([x, z]) => {
    addLotus(x, z, 0.09, rr(0.9, 1.25));
    registerSpec('lotus', x, 0.2, z, { radius: 0.42, viewSize: 1.25 });
  });
  for (let i = 0; i < 110; i++) {
    const z = rr(33.4, 52.2), x = shoreX(z) + rr(0.25, 5.2);
    addPad(x, z, rr(0.045, 0.11), 0.07 + rnd() * 0.005, 0.15);
  }

  // 9. Finalize merged foliage meshes (3 draw calls for thousands of leaves).
  const broadMesh = finalizePlot(plotBroad, broadFoliage, { name: 'vivBroadleaf', castShadow: false });
  const strapMesh = finalizePlot(plotStrap, strapFoliage, { name: 'vivFernsStrap', castShadow: false });
  const canopyMesh = finalizePlot(plotCanopy, canopyFoliage, { name: 'vivCanopy', castShadow: false });
  campus.add(broadMesh, strapMesh, canopyMesh);

  // 10. Props: log & rocks (lit standard, vertex-coloured), moss, fungi.
  const propMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0.0 });
  const rocksMesh = accRock.mesh(propMat, 'vivRocks'); campus.add(rocksMesh);
  const mossMesh = accMoss.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0.0 }), 'vivMoss'); campus.add(mossMesh);
  const capMesh = accCap.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.0 }), 'vivFungiCaps'); campus.add(capMesh);
  const stemMesh = accStem.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0.0 }), 'vivFungiStems'); campus.add(stemMesh);

  // -----------------------------------------------------------------------
  // Pool water: animated cloud-forest swamp shader (replaces matWater on the
  // swamp only). Wave packets, fresnel sky sheen, sun glitter & rain ripples
  // follow the vivarium's pool.ts ideas in a compact r128 ShaderMaterial.
  // -----------------------------------------------------------------------
  const waterUniforms = {
    uTime: { value: 0 }, uRain: { value: 0 }, uDay: { value: 1 }, uAmbient: { value: 1 },
    uSunDir: { value: new THREE.Vector3(0.5, 0.6, 0.3) },
    uSunColor: { value: new THREE.Color(0xfff3d6) },
    uTop: { value: new THREE.Color(0x1d4ed8) }, uHorizon: { value: new THREE.Color(0x93c5fd) },
    uDeep: { value: new THREE.Color(0x041c17) }, uShallow: { value: new THREE.Color(0x16483a) }
  };
  const waterVert = [
    'varying vec3 vWorld;',
    'void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }'
  ].join('\n');
  const waterFrag = [
    'precision highp float;',
    'uniform float uTime, uRain, uDay, uAmbient, uCanopy;',
    'uniform vec3 uSunDir, uSunColor, uTop, uHorizon, uDeep, uShallow;',
    'uniform vec2 uCenter, uRadii;',
    'varying vec3 vWorld;',
    'float h12(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'vec3 h32(vec2 p){ return fract(sin(vec3(dot(p, vec2(127.1,311.7)), dot(p, vec2(269.5,183.3)), dot(p, vec2(419.2,371.9)))) * 43758.5453); }',
    // Expanding raindrop wave packets on a jittered grid (pool.ts).
    'vec3 rainPacket(vec2 st, float speed){',
    '  vec2 id = floor(st); vec3 c = h32(id);',
    '  float clock = uTime * speed * (0.67 + 0.75 * c.x) + c.z;',
    '  vec3 h = h32(id + vec2(1.751, 2.127) * mod(floor(clock), 769.0));',
    '  vec2 off = fract(st) - 0.5 - (h.xy - 0.5) * 0.284;',
    '  float d = length(off); float t = fract(clock);',
    '  float x = d - sqrt(t) * 0.393;',
    '  float spread = (1.0 - smoothstep(0.15, 0.80, t)) * (1.0 - smoothstep(0.29, 0.357, d));',
    '  float n = sin(x * (83.0 + h.y * 28.0)) * exp(-491.0 * x * x) * spread * (0.29 + 0.79 * h.z);',
    '  float bead = (1.0 - smoothstep(0.0, 0.048, d)) * (1.0 - smoothstep(0.02, 0.16, t));',
    '  return vec3(n * off / max(0.001, d), bead);',
    '}',
    'void main(){',
    '  vec2 p = vWorld.xz; float t = uTime;',
    '  vec3 V = normalize(cameraPosition - vWorld);',
    '  vec2 sl = vec2(0.0);',
    '  sl += vec2(0.90, 0.50) * 0.034 * cos(dot(p, vec2(0.90, 0.50)) + t * 0.85);',
    '  sl += vec2(-0.40, 1.00) * 0.026 * cos(dot(p, vec2(-0.40, 1.00)) * 1.6 + t * 1.22);',
    '  sl += vec2(0.80, -0.60) * 0.022 * cos(dot(p, vec2(0.80, -0.60)) * 2.7 + t * 1.9);',
    '  sl += vec2(1.00, 0.90) * 0.017 * cos(dot(p, vec2(1.00, 0.90)) * 4.3 - t * 2.4);',
    '  sl += vec2(-0.70, 0.80) * 0.011 * cos(dot(p, vec2(-0.70, 0.80)) * 7.1 + t * 3.1 + sin(p.x * 0.7) * 1.2);',
    '  sl += vec2(0.30, 1.00) * 0.008 * cos(dot(p, vec2(0.30, 1.00)) * 11.0 + t * 4.2 + sin(p.y * 0.9 + t) * 1.4);',
    '  vec3 rp = rainPacket(p * 0.85, 1.0) + rainPacket(p * 1.37 + 13.7, 1.25) + rainPacket(p * 0.57 + 7.3, 0.82);',
    '  sl += rp.xy * uRain * 0.7;',
    '  vec3 N = normalize(vec3(-sl.x, 1.0, -sl.y));',
    '  vec2 e = vec2((p.x - uCenter.x) / uRadii.x, (p.y - uCenter.y) / uRadii.y);',
    '  float er = length(e);',
    '  vec3 R = reflect(-V, N);',
    '  vec3 sky = mix(uHorizon, uTop, pow(clamp(R.y, 0.0, 1.0), 0.52)) * 0.78;',
    // canopy shade reflecting on the western half of the swamp
    '  float leafShade = smoothstep(0.15, 0.95, (13.0 - p.x) / 12.0) * (0.55 + 0.45 * sin(p.x * 0.8 + p.y * 0.6 + sin(p.y * 1.7) * 1.3)) * uCanopy;',
    '  vec3 canopyRefl = mix(vec3(0.09, 0.22, 0.11), vec3(0.03, 0.10, 0.07), 0.5 + 0.5 * sin(p.y * 1.3 + t * 0.2)) * (0.35 + 0.65 * uAmbient);',
    '  sky = mix(sky, canopyRefl, clamp(leafShade, 0.0, 1.0) * 0.52);',
    '  float fres = 0.03 + 0.78 * pow(1.0 - max(dot(N, V), 0.0), 4.6);',
    '  float deepMix = smoothstep(0.10, 0.86, 1.0 - er);',
    '  vec3 body = mix(uShallow, uDeep, deepMix);',
    '  body *= (0.36 + 0.52 * uAmbient);',
    '  float caust = pow(abs(sin(p.x * 1.35 + t * 0.7 + sin(p.y * 1.15 - t * 0.5) * 1.5) * sin(p.y * 1.45 - t * 0.6 + sin(p.x * 0.95 + t * 0.4) * 1.4)), 6.0);',
    '  body += uShallow * caust * 0.20 * uDay * (1.0 - deepMix * 0.6);',
    '  vec3 col = mix(body, sky, clamp(fres * 0.86 + 0.04, 0.0, 0.82));',
    '  vec3 L = normalize(uSunDir);',
    '  float sd = max(dot(R, L), 0.0);',
    '  col += uSunColor * (pow(sd, 240.0) * 2.4 + pow(sd, 42.0) * 0.24) * uDay;',
    '  col += vec3(0.80, 0.90, 0.96) * rp.z * uRain * 0.30 * (0.35 + 0.65 * uDay);',
    '  float rim = smoothstep(0.955, 1.0, er);',
    '  col = mix(col, uShallow * (0.28 + 0.42 * uDay), rim * 0.45);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');
  function makeWaterMaterial(cx, cz, rx, rz, canopy) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({}, waterUniforms, {
        uCenter: { value: new THREE.Vector2(cx, cz) },
        uRadii: { value: new THREE.Vector2(rx, rz) },
        uCanopy: { value: canopy }
      }),
      vertexShader: waterVert,
      fragmentShader: waterFrag
    });
  }
  const vivWater = makeWaterMaterial(32, 42, 23.8, 14.45, 1.0);
  swampWater.material = vivWater;
  swampWater.receiveShadow = false;
  // The lily pond shares the same wave/sky shader with its own basin bounds.
  const vivPond = makeWaterMaterial(-48, 44, 9.775, 7.225, 0.0);
  pondWater.material = vivPond;
  pondWater.receiveShadow = false;

  // -----------------------------------------------------------------------
  // Wildlife: morpho butterflies, dart frogs, woodlice & leaf-cutter ants
  // -----------------------------------------------------------------------
  const vivGroup = new THREE.Group(); vivGroup.name = 'CloudForestVivarium'; campus.add(vivGroup);

  // Merges primitive parts by material into a single smooth-shaded mesh so
  // hundreds of small creature parts cost only a few draw calls.
  class Merger {
    constructor() { this.pos = []; this.nor = []; }
    add(geo, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      _e.set(rx, ry, rz); _q.setFromEuler(_e);
      _m4.compose(_v3.set(x, y, z), _q, _s3.set(sx, sy, sz));
      g.applyMatrix4(_m4);
      const p = g.attributes.position.array, n = g.attributes.normal ? g.attributes.normal.array : null;
      for (let i = 0; i < p.length; i++) { this.pos.push(p[i]); if (n) this.nor.push(n[i]); }
      g.dispose();
      return this;
    }
    mesh(mat, parent) {
      if (!this.pos.length) return null;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
      if (this.nor.length === this.pos.length) g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
      else g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); parent.add(m); return m;
    }
  }
  const sphHi = new THREE.SphereGeometry(1, 10, 8);
  const sphLo = new THREE.SphereGeometry(1, 7, 5);
  const cylLo = new THREE.CylinderGeometry(1, 1, 1, 6);

  // ---- Morpho butterflies (iridescent blue dorsal, cryptic brown ventral) --
  const wingGeo = new THREE.PlaneGeometry(1, 1, 2, 2);
  wingGeo.translate(0.5, 0, 0); wingGeo.rotateX(-Math.PI / 2);
  const wingTopMat = new THREE.MeshStandardMaterial({
    map: wingDorsalTex, alphaTest: 0.45, side: THREE.FrontSide, roughness: 0.34, metalness: 0.3,
    emissive: 0x0a2a66, emissiveIntensity: 0.3, envMapIntensity: 1.3
  });
  const wingBotMat = new THREE.MeshStandardMaterial({
    map: wingVentralTex, alphaTest: 0.45, side: THREE.BackSide, roughness: 0.78, metalness: 0.0
  });
  const morphoBodyMat = new THREE.MeshStandardMaterial({ color: 0x241a18, roughness: 0.5, metalness: 0.15 });
  const morphoAbdomenMat = new THREE.MeshStandardMaterial({ color: 0x3d2a22, roughness: 0.55 });
  const morphoEyeMat = new THREE.MeshStandardMaterial({ color: 0x0c0c10, roughness: 0.25 });

  const PERCHES = [];
  lotusSpots.forEach(([x, z]) => PERCHES.push([x, 0.22, z]));
  PERCHES.push([6.2, 0.8, 43.9], [8.9, 0.82, 44.9], [9.3, 0.8, 40.4], [10.6, 0.98, 47.6], [11.6, 0.88, 37.4]);

  const ROOSTS = TREES.map((t, i) => [t.x + Math.cos(i * 2.1 + 0.6) * (t.r0 + 0.45), t.h * 0.5 + (i % 3) * 0.45, t.z + Math.sin(i * 2.1 + 0.6) * (t.r0 + 0.45)]);
  const morphos = [];
  function makeMorpho(cx, cz, idx) {
    const root = new THREE.Group(); vivGroup.add(root);
    const span = rr(0.86, 1.08), s = span / 2;
    root.scale.setScalar(s);
    const pivR = new THREE.Group(), pivL = new THREE.Group();
    pivL.scale.x = -1;
    pivR.add(new THREE.Mesh(wingGeo, wingTopMat), new THREE.Mesh(wingGeo, wingBotMat));
    pivL.add(new THREE.Mesh(wingGeo, wingTopMat), new THREE.Mesh(wingGeo, wingBotMat));
    root.add(pivR, pivL);
    // body (local units; scaled by s)
    const body = new THREE.Group(); root.add(body);
    const bDark = new Merger(), bAbd = new Merger(), bEye = new Merger();
    bDark.add(sphLo, 0, 0, 0.03, 0.085, 0.08, 0.115).add(sphLo, 0, 0, 0.15, 0.07, 0.068, 0.07);
    bAbd.add(sphLo, 0, 0, -0.2, 0.063, 0.06, 0.238);
    for (const sd of [-1, 1]) {
      bEye.add(sphLo, sd * 0.052, 0.012, 0.175, 0.036, 0.036, 0.036);
      bDark.add(cylLo, sd * 0.07, 0.07, 0.29, 0.008, 0.24, 0.008, 1.05, 0, sd * -0.45);
    }
    bDark.mesh(morphoBodyMat, body); bAbd.mesh(morphoAbdomenMat, body); bEye.mesh(morphoEyeMat, body);
    const m = {
      root, pivR, pivL, body, span, idx,
      pos: new THREE.Vector3(cx, rr(2.2, 3.8), cz),
      yaw: rr(0, TAU), pitch: 0, roll: 0,
      center: [cx, cz], rad: rr(2.3, 3.6), seed: rr(0, 100),
      state: 'fly', timer: rr(1, 7), flap: 0, flapPhase: rr(0, 10), glide: rr(-1.2, 1.5),
      perch: null, roost: null, arrived: false, speed: rr(1.7, 2.5), height: rr(2.2, 3.7)
    };
    // roost on the sheltered underside of the nearest crown, tucked beside its trunk
    let rbest = ROOSTS[0], rbd = 1e9;
    for (const rs of ROOSTS) { const d = (rs[0] - cx) * (rs[0] - cx) + (rs[2] - cz) * (rs[2] - cz); if (d < rbd) { rbd = d; rbest = rs; } }
    m.roost = new THREE.Vector3(rbest[0] + rr(-0.3, 0.3), rbest[1] + rr(-0.3, 0.3), rbest[2] + rr(-0.3, 0.3));
    root.position.copy(m.pos);
    morphos.push(m);
    registerMover('morpho', () => _moverPos.copy(m.pos), { radius: 0.5, viewSize: 1.45 });
  }
  const MORPHO_HOMES = [[7.6, 41.6], [9.0, 44.6], [6.2, 38.8], [10.4, 46.6], [4.2, 42.8], [8.0, 48.6], [11.0, 40.8], [4.8, 46.0], [7.2, 36.4], [9.8, 43.2]];
  MORPHO_HOMES.forEach(([x, z], i) => makeMorpho(x, z, i));

  const _roost = new THREE.Vector3(), _perchV = new THREE.Vector3();
  function updateMorphos(dt, time, night, rain) {
    for (const m of morphos) {
      const p = m.pos;
      if (night > 0.55) {
        if (m.state !== 'roost') { m.state = 'roost'; m.timer = 0; }
      } else if (m.state === 'roost') {
        m.state = 'fly'; m.timer = rr(1, 4); m.glide = rr(0.5, 2);
      }
      if (m.state === 'fly') {
        m.timer -= dt; m.glide -= dt;
        if (m.glide < -9) m.glide = rr(0.6, 2.2);
        if (m.timer <= 0) {
          if (m.glide < -1.6 && rain < 0.4 && rnd() < 0.55) {
            // land on the nearest perch
            let best = null, bd = 64;
            for (const q of PERCHES) {
              const d = (q[0] - p.x) * (q[0] - p.x) + (q[2] - p.z) * (q[2] - p.z);
              if (d < bd) { bd = d; best = q; }
            }
            if (best) { m.state = 'perch'; m.perch = new THREE.Vector3(best[0], best[1], best[2]); m.timer = rr(2.6, 6.0); m.glide = rr(0.5, 1.5); }
            else m.timer = rr(1.8, 4.2);
          } else m.timer = rr(2.2, 5.2);
        }
        // wander heading, gently pulled back toward its home clearing
        const dxc = m.center[0] - p.x, dzc = m.center[1] - p.z, far = Math.hypot(dxc, dzc) > m.rad;
        const toC = Math.atan2(dxc, dzc);
        const dyaw = Math.atan2(Math.sin(toC - m.yaw), Math.cos(toC - m.yaw));
        m.yaw += dyaw * Math.min(1, dt * (far ? 1.9 : 0.35)) + Math.sin(time * 0.9 + m.seed) * dt * 1.1 + Math.sin(time * 2.3 + m.seed * 2.7) * dt * 0.4;
        const ty = m.height + Math.sin(time * 0.55 + m.seed * 1.3) * 0.85;
        p.x += Math.sin(m.yaw) * m.speed * dt;
        p.z += Math.cos(m.yaw) * m.speed * dt;
        p.y += (ty - p.y) * Math.min(1, dt * 1.3);
        const maxX = shoreX(p.z) + 2.2, minX = 0.4;
        if (p.x > maxX) { p.x = maxX; m.yaw += dt * 2.4; }
        if (p.x < minX) { p.x = minX; m.yaw -= dt * 2.4; }
        if (p.z < 32.6) { p.z = 32.6; m.yaw += dt * 2.2; }
        if (p.z > 53.0) { p.z = 53.0; m.yaw -= dt * 2.2; }
        // wing beat with gliding pauses
        const flapping = m.glide > -1.6 || rain > 0.35;
        const freq = flapping ? (rain > 0.35 ? 14 : 11.5) : 2.2;
        m.flapPhase += dt * freq * TAU * 0.5;
        const target = flapping ? 0.15 + (0.5 + 0.5 * Math.sin(m.flapPhase)) * 1.15 : 0.2 + Math.sin(m.flapPhase) * 0.1;
        m.flap += (target - m.flap) * Math.min(1, dt * 16);
        m.pitch = lerp(m.pitch, clampN((ty - p.y) * 0.45, -0.35, 0.35) + (flapping ? -0.1 : 0.04), Math.min(1, dt * 4));
        m.roll = Math.sin(time * 1.3 + m.seed) * 0.12;
      } else if (m.state === 'perch' && m.perch) {
        _perchV.copy(m.perch); _perchV.y += 0.07;
        const dx = _perchV.x - p.x, dy = _perchV.y - p.y, dz = _perchV.z - p.z, dist = Math.hypot(dx, dy, dz);
        if (!m.arrived) {
          const step = Math.min(dist, (0.5 + dist * 3.2) * dt);
          p.x += dx / Math.max(dist, 1e-4) * step; p.y += dy / Math.max(dist, 1e-4) * step; p.z += dz / Math.max(dist, 1e-4) * step;
          const wantYaw = Math.atan2(dx, dz), dyaw = Math.atan2(Math.sin(wantYaw - m.yaw), Math.cos(wantYaw - m.yaw));
          m.yaw += dyaw * Math.min(1, dt * 6);
          m.flapPhase += dt * 4.4 * TAU;
          m.flap = 0.55 + 0.5 * Math.sin(m.flapPhase);
          m.pitch = lerp(m.pitch, 0.28, Math.min(1, dt * 5));
          if (dist < 0.03) { m.arrived = true; m.timer = rr(3, 6.5) / (1 + rain * 0.6); }
        } else {
          m.timer -= dt;
          m.flap = lerp(m.flap, 1.22 + Math.sin(time * 1.5 + m.seed) * 0.16, Math.min(1, dt * 4));
          m.pitch = lerp(m.pitch, -0.42, Math.min(1, dt * 4));
          if (m.timer <= 0 || rain > 0.5) { m.state = 'fly'; m.arrived = false; m.timer = rr(3, 7); m.height = rr(2.0, 3.8); }
        }
        m.roll = 0;
      } else if (m.state === 'roost' && m.roost) {
        _roost.copy(m.roost);
        const dx = _roost.x - p.x, dy = _roost.y - p.y, dz = _roost.z - p.z, dist = Math.hypot(dx, dy, dz);
        if (dist > 0.05) {
          const step = Math.min(dist, (0.6 + dist * 2.4) * dt);
          p.x += dx / dist * step; p.y += dy / dist * step; p.z += dz / dist * step;
          m.flapPhase += dt * 9 * TAU;
          m.flap = 0.75 + 0.3 * Math.sin(m.flapPhase);
          m.pitch = lerp(m.pitch, 0.15, Math.min(1, dt * 4));
        } else {
          // wings folded over the back: cryptic brown underside outward
          m.flap = lerp(m.flap, 1.46 + Math.sin(time * 0.8 + m.seed) * 0.04, Math.min(1, dt * 3));
          m.pitch = lerp(m.pitch, -1.15, Math.min(1, dt * 3));
        }
        m.roll = 0;
      }
      m.pivR.rotation.z = m.flap; m.pivL.rotation.z = -m.flap;
      m.root.rotation.set(m.pitch, m.yaw, m.roll, 'YXZ');
      m.root.position.copy(p);
    }
  }

  // ---- Dart frogs (azureus blue & yellow-banded morphs) -------------------
  const frogBlue = new THREE.MeshStandardMaterial({ color: 0x0b55e6, roughness: 0.34, metalness: 0.1, emissive: 0x04246e, emissiveIntensity: 0.42 });
  const frogBlueDark = new THREE.MeshStandardMaterial({ color: 0x0a3bb0, roughness: 0.4, metalness: 0.08, emissive: 0x03184c, emissiveIntensity: 0.34 });
  const frogYellow = new THREE.MeshStandardMaterial({ color: 0xf2c41b, roughness: 0.4, metalness: 0.04, emissive: 0x4a3a00, emissiveIntensity: 0.34 });
  const frogYellowLight = new THREE.MeshStandardMaterial({ color: 0xffe066, roughness: 0.42, metalness: 0.02, emissive: 0x3a2c00, emissiveIntensity: 0.3 });
  const frogBlack = new THREE.MeshStandardMaterial({ color: 0x0c0e14, roughness: 0.36, metalness: 0.1 });
  const frogThroat = new THREE.MeshStandardMaterial({ color: 0x9fc4ff, roughness: 0.45, emissive: 0x1c3a88, emissiveIntensity: 0.25 });
  const frogThroatY = new THREE.MeshStandardMaterial({ color: 0xfff0b0, roughness: 0.45, emissive: 0x554400, emissiveIntensity: 0.2 });
  const frogEye = new THREE.MeshStandardMaterial({ color: 0x08080a, roughness: 0.15, metalness: 0.2 });
  const frogEyeRing = new THREE.MeshStandardMaterial({ color: 0xc9a23a, roughness: 0.4 });
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xd85a7a, roughness: 0.4 });
  const throatBall = new THREE.SphereGeometry(1, 10, 7);

  const frogs = [];
  function makeFrog(x, z, y, kind, scale, hopR, logT) {
    const root = new THREE.Group(); vivGroup.add(root);
    const rig = new THREE.Group(); root.add(rig); rig.scale.setScalar(scale);
    const main = kind === 0 ? frogBlue : frogYellow, dark = kind === 0 ? frogBlueDark : frogYellow, light = kind === 0 ? frogYellow : frogYellowLight;
    const M = { main: new Merger(), dark: new Merger(), light: new Merger(), black: new Merger(), eye: new Merger(), ring: new Merger() };
    // body & head
    M.main.add(sphHi, 0, 0.17, -0.02, 0.155, 0.125, 0.21).add(sphHi, 0, 0.18, 0.17, 0.13, 0.105, 0.125);
    // golden eye rings, black eyes, nostrils
    for (const sd of [-1, 1]) {
      M.ring.add(sphLo, sd * 0.095, 0.245, 0.195, 0.056, 0.06, 0.056).add(sphLo, sd * 0.043, 0.275, 0.165, 0.014, 0.014, 0.012);
      M.eye.add(sphLo, sd * 0.103, 0.262, 0.205, 0.042, 0.045, 0.042);
      M.dark.add(cylLo, sd * 0.125, 0.08, 0.15, 0.026, 0.17, 0.026, 0.55, 0, sd * 0.34);
      M.main.add(sphLo, sd * 0.165, 0.022, 0.215, 0.04, 0.022, 0.06);
      M.dark.add(sphLo, sd * 0.125, 0.115, -0.085, 0.06, 0.07, 0.135, 0.2, sd * 0.52, 0);
      M.main.add(sphLo, sd * 0.185, 0.055, -0.155, 0.048, 0.042, 0.15, 0.1, sd * -0.62, 0);
      M.dark.add(sphLo, sd * 0.235, 0.022, -0.04, 0.042, 0.02, 0.075, 0, sd * 0.5, 0);
      M.light.add(sphLo, sd * 0.14, 0.16, -0.06, 0.035, 0.03, 0.08, 0.2, sd * 0.52, 0);
    }
    if (kind === 0) {
      // black maculae over the blue skin + bright yellow dorsolateral patches
      for (const [px, py, pz, rx, ry, rz] of [[0.06, 0.283, 0.02, 0.05, 0.024, 0.06], [-0.07, 0.278, -0.07, 0.045, 0.022, 0.055], [0.085, 0.262, 0.09, 0.036, 0.022, 0.045],
        [-0.06, 0.27, 0.12, 0.03, 0.02, 0.04], [0.02, 0.27, -0.13, 0.05, 0.02, 0.035], [-0.1, 0.25, -0.01, 0.03, 0.02, 0.04], [0.03, 0.285, 0.1, 0.028, 0.018, 0.032]]) {
        M.black.add(sphLo, px, py, pz, rx, ry, rz);
      }
      for (const [px, py, pz, rx, ry, rz] of [[0.11, 0.196, 0.12, 0.022, 0.036, 0.07], [-0.11, 0.196, 0.12, 0.022, 0.036, 0.07], [0.095, 0.225, 0.03, 0.018, 0.03, 0.055], [-0.095, 0.225, 0.03, 0.018, 0.03, 0.055]]) {
        M.light.add(sphLo, px, py, pz, rx, ry, rz);
      }
    } else {
      // black bands across the yellow back, limbs and flanks
      for (const [px, py, pz, rx, ry, rz, ryy] of [[0, 0.285, -0.03, 0.064, 0.022, 0.155, 0], [0.075, 0.262, 0.09, 0.03, 0.022, 0.06, 0.3], [-0.075, 0.262, 0.09, 0.03, 0.022, 0.06, -0.3],
        [0.03, 0.282, 0.16, 0.03, 0.018, 0.04, 0], [-0.045, 0.268, -0.15, 0.04, 0.02, 0.045, 0.4], [0.125, 0.13, -0.09, 0.034, 0.05, 0.06, 0.4], [-0.125, 0.13, -0.09, 0.034, 0.05, 0.06, -0.4]]) {
        M.black.add(sphLo, px, py, pz, rx, ry, rz, 0, ryy, 0);
      }
      M.main.add(sphLo, 0, 0.055, -0.03, 0.115, 0.055, 0.16);
    }
    M.main.mesh(main, rig); M.dark.mesh(dark, rig); M.light.mesh(light, rig); M.black.mesh(frogBlack, rig); M.eye.mesh(frogEye, rig); M.ring.mesh(frogEyeRing, rig);
    // flexible throat sac & tongue (animated separately)
    const throat = new THREE.Mesh(throatBall, kind === 0 ? frogThroat : frogThroatY);
    throat.position.set(0, 0.135, 0.24); rig.add(throat);
    const tongue = new THREE.Mesh(cylLo, tongueMat);
    tongue.scale.set(0.018, 0.3, 0.018); tongue.position.set(0, 0.14, 0.42); tongue.rotation.x = Math.PI / 2; tongue.visible = false; rig.add(tongue);

    const f = {
      root, rig, kind, scale, tongue, throat,
      x, z, y, homeX: x, homeZ: z, hopR, logT: logT ?? null, mode: logT === undefined ? 'ground' : 'log',
      tx: x, tz: z, ty: y, sx: x, sy: y, sz: z, hopT: 1, hopDur: 0.5, hopH: 0.2, state: 'sit', timer: rr(0.6, 3.2),
      yaw: rr(-0.6, 0.6), breath: rr(0, 6), strike: 0, strikeCd: rr(2.5, 6.5), squash: 0
    };
    root.position.set(x, y, z);
    frogs.push(f);
    registerMover(kind === 0 ? 'frogBlue' : 'frogYellow', () => _moverPos.set(f.root.position.x, f.root.position.y + 0.2 * f.scale, f.root.position.z), { radius: 0.26, viewSize: 0.95 });
  }
  makeFrog(6.35, 43.86, 0.72, 0, 0.92, 0, 0.26);
  makeFrog(7.55, 44.28, 0.72, 1, 0.86, 0, 0.48);
  makeFrog(8.65, 44.74, 0.70, 0, 0.9, 0, 0.70);
  makeFrog(8.2, 41.6, 0.03, 0, 0.96, 1.1);
  makeFrog(5.2, 41.9, 0.03, 1, 0.9, 1.0);
  makeFrog(9.4, 47.2, 0.03, 0, 0.98, 1.2);
  makeFrog(3.4, 45.6, 0.03, 1, 0.86, 0.9);

  function updateFrogs(dt, time, night, rain) {
    const LA = [LOG_A[0], LOG_A[1]], LB = [LOG_B[0], LOG_B[1]];
    const ld = Math.hypot(LB[0] - LA[0], LB[1] - LA[1]), lux = (LB[0] - LA[0]) / ld, luz = (LB[1] - LA[1]) / ld;
    for (const f of frogs) {
      const pulse = 1 + 0.24 * Math.sin(time * (5.2 + (f.kind ? 0.6 : 0)) + f.breath);
      f.throat.scale.set(0.085 * pulse, 0.06 * pulse, 0.07 * pulse);
      if (f.strike > 0) {
        f.strike -= dt;
        const k = Math.sin(clamp01(1 - f.strike / 0.16) * Math.PI);
        f.tongue.visible = true; f.tongue.position.z = 0.3 + k * 0.26; f.tongue.scale.y = 0.12 + k * 0.34;
      } else f.tongue.visible = false;
      if (f.hopT < 1) {
        f.hopT = Math.min(1, f.hopT + dt / f.hopDur);
        const u = f.hopT, e = u * u * (3 - 2 * u);
        let x = lerp(f.sx, f.tx, e), z = lerp(f.sz, f.tz, e);
        const y = lerp(f.sy, f.ty, e) + Math.sin(u * Math.PI) * f.hopH;
        if (f.mode === 'log') {
          const t = clamp01(((x - LA[0]) * lux + (z - LA[1]) * luz) / ld);
          x = LA[0] + lux * ld * t; z = LA[1] + luz * ld * t;
        }
        f.x = x; f.z = z; f.y = y;
        const stretch = Math.sin(u * Math.PI);
        f.rig.scale.set(f.scale * (1 - 0.08 * stretch), f.scale * (1 + 0.16 * stretch), f.scale * (1 + 0.07 * stretch));
        f.rig.rotation.x = -Math.cos(u * Math.PI) * 0.32;
        if (u >= 1) { f.hopT = 1; f.state = 'sit'; f.timer = rr(1.2, 3.8) * (1 + 0.6 * night); f.rig.scale.setScalar(f.scale); f.rig.rotation.x = 0; f.squash = 0.16; }
      } else {
        if (f.squash > 0) f.squash = Math.max(0, f.squash - dt * 0.9);
        const sq = f.squash;
        f.rig.scale.set(f.scale * (1 + sq * 0.5), f.scale * (1 - sq * 0.7), f.scale * (1 + sq * 0.2));
        f.timer -= dt * (1 - 0.55 * night);
        f.strikeCd -= dt * (1 - 0.5 * night);
        if (f.strikeCd <= 0) { f.strike = 0.16; f.strikeCd = rr(3.5, 8.5); }
        if (f.timer <= 0) {
          let tx, tz, ty = 0.03;
          if (f.mode === 'log') {
            const t = clampN(f.logT + rr(-0.07, 0.07), 0.1, 0.9);
            tx = LA[0] + lux * ld * t; tz = LA[1] + luz * ld * t; ty = 0.70; f.logT = t;
          } else {
            const ang = rr(0, TAU), r = rr(0.35, f.hopR);
            tx = f.homeX + Math.cos(ang) * r; tz = f.homeZ + Math.sin(ang) * r;
            if (tz > 30 && tz < 55) tx = Math.min(tx, shoreX(tz) - 0.35);
            tx = clampN(tx, 0.6, 30); tz = clampN(tz, 32, 53);
            if ((tx - f.x) * (tx - f.x) + (tz - f.z) * (tz - f.z) < 0.04) tz += 0.22;
          }
          f.sx = f.x; f.sz = f.z; f.sy = f.y; f.tx = tx; f.tz = tz; f.ty = ty;
          f.hopDur = rr(0.34, 0.52); f.hopH = rr(0.14, 0.26) * (f.mode === 'log' ? 0.7 : 1); f.hopT = 0;
          f.yaw = Math.atan2(tx - f.x, tz - f.z);
        }
      }
      f.root.position.set(f.x, f.y, f.z);
      const cur = f.root.rotation.y, d = Math.atan2(Math.sin(f.yaw - cur), Math.cos(f.yaw - cur));
      f.root.rotation.y = cur + d * Math.min(1, dt * 8);
    }
  }

  // ---- Leaf-cutter ant column & woodlice on the fallen log ----------------
  const trailPts = [
    new THREE.Vector3(4.25, 0.035, 42.3), new THREE.Vector3(5.0, 0.04, 42.75), new THREE.Vector3(5.6, 0.05, 43.4),
    new THREE.Vector3(6.6, 0.06, 42.9), new THREE.Vector3(7.4, 0.07, 42.1), new THREE.Vector3(8.35, 0.06, 42.65),
    new THREE.Vector3(7.9, 0.06, 43.55), new THREE.Vector3(6.9, 0.05, 43.25), new THREE.Vector3(5.85, 0.04, 42.45),
    new THREE.Vector3(4.9, 0.04, 42.0), new THREE.Vector3(4.15, 0.04, 41.85)
  ];
  const antTrail = new THREE.CatmullRomCurve3(trailPts, true, 'catmullrom', 0.4);
  const antBodyMat = new THREE.MeshStandardMaterial({ color: 0x4a2210, roughness: 0.42, metalness: 0.12 });
  const antDarkMat = new THREE.MeshStandardMaterial({ color: 0x27120a, roughness: 0.48 });
  const leafBitMat = new THREE.MeshStandardMaterial({ color: 0x5aa53a, roughness: 0.6, side: THREE.DoubleSide });
  const ants = [];
  const ANT_N = 26;
  for (let i = 0; i < ANT_N; i++) {
    const g = new THREE.Group(); vivGroup.add(g);
    const sc = rr(0.82, 1.08) * 1.25;
    const Mb = new Merger(), Md = new Merger();
    Md.add(sphLo, 0, 0.035, 0.06, 0.024, 0.02, 0.026).add(sphLo, 0, 0.038, -0.04, 0.03, 0.026, 0.042);
    Mb.add(sphLo, 0, 0.036, 0.02, 0.022, 0.02, 0.032);
    for (const sd of [-1, 1]) {
      Md.add(cylLo, sd * 0.03, 0.024, 0.025, 0.005, 0.06, 0.005, 0, 0, sd * 0.9)
        .add(cylLo, sd * 0.03, 0.024, -0.01, 0.005, 0.06, 0.005, 0, 0, sd * -0.9)
        .add(cylLo, sd * 0.03, 0.024, -0.04, 0.005, 0.06, 0.005, 0, 0, sd * 0.9)
        .add(cylLo, sd * 0.022, 0.06, 0.08, 0.003, 0.07, 0.003, 1.0, 0, sd * -0.4);
    }
    Mb.mesh(antBodyMat, g); Md.mesh(antDarkMat, g);
    g.scale.setScalar(sc);
    const carries = i % 3 === 0;
    let bit = null;
    if (carries) {
      bit = new THREE.Mesh(sphLo, leafBitMat);
      bit.scale.set(0.045, 0.008, 0.036); bit.position.set(0, 0.115, 0.085); bit.rotation.z = 0.4; g.add(bit);
    }
    const a = { g, bit, u: i / ANT_N + rr(-0.01, 0.01), speed: rr(0.024, 0.034), lane: rr(-0.09, 0.09), seed: rr(0, 9) };
    ants.push(a);
    registerMover('ant', () => _moverPos.set(a.g.position.x, a.g.position.y + 0.055, a.g.position.z), { radius: 0.14, viewSize: 0.72 });
  }
  // food cache at the trail: fallen fig-like fruit + leaf fragments
  (function foodCache() {
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0xb44a2a, roughness: 0.55 }));
    fruit.scale.set(1.2, 0.78, 1.1); fruit.position.set(7.55, 0.1, 42.15); fruit.rotation.y = 0.5; fruit.castShadow = true; campus.add(fruit);
    const cut = new THREE.Mesh(new THREE.CircleGeometry(0.1, 12), new THREE.MeshStandardMaterial({ color: 0xf0c66a, roughness: 0.6, side: THREE.DoubleSide }));
    cut.rotation.x = -Math.PI / 2; cut.position.set(7.55, 0.225, 42.15); campus.add(cut);
    const frag = new GeoAcc();
    for (let i = 0; i < 14; i++) {
      const a = rr(0, TAU), r = rr(0.16, 0.55), lx = 7.55 + Math.cos(a) * r, lz = 42.15 + Math.sin(a) * r;
      frag.add(sphLo, C(pick([0x5b8a2e, 0x8a7a2c, 0x6a5a24, 0x4a7a2c])), xform(lx, 0.06, lz, 0, rr(0, TAU), 0, rr(0.05, 0.09), 0.008, rr(0.035, 0.06)));
    }
    campus.add(frag.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), 'vivLeafLitterBits'));
  })();

  function updateAnts(dt, time, night, rain) {
    const slow = Math.max(0.18, 1 - rain * 0.55) * Math.max(0.35, 1 - night * 0.6);
    for (const a of ants) {
      a.u = (a.u + a.speed * slow * dt) % 1;
      const p = antTrail.getPointAt(a.u), tg = antTrail.getTangentAt(a.u);
      const nx = -tg.z, nz = tg.x, wob = Math.sin(time * 3.2 + a.seed) * 0.035;
      a.g.position.set(p.x + nx * (a.lane + wob), 0.045 + Math.abs(Math.sin(time * 6 + a.seed)) * 0.006, p.z + nz * (a.lane + wob));
      a.g.rotation.y = Math.atan2(tg.x, tg.z);
      if (a.bit) a.bit.rotation.z = 0.35 + Math.sin(time * 9 + a.seed) * 0.12;
    }
  }

  const isopodMat = new THREE.MeshStandardMaterial({ color: 0x6c647c, roughness: 0.36, metalness: 0.18 });
  const isopodDark = new THREE.MeshStandardMaterial({ color: 0x4d475c, roughness: 0.4, metalness: 0.12 });
  const woodlice = [];
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Group(); vivGroup.add(g);
    const Ma = new Merger(), Md = new Merger();
    for (let k = 0; k < 6; k++) {
      const z = 0.09 - k * 0.036, f = Math.sin((k + 0.7) / 6.8 * Math.PI);
      const w = 0.058 * f + 0.018, h = 0.034 * f + 0.012;
      (k % 2 ? Ma : Md).add(sphLo, 0, 0.03 + (k === 0 ? -0.006 : 0), z, w, h, 0.03);
    }
    for (let k = 0; k < 7; k++) for (const sd of [-1, 1]) {
      Md.add(cylLo, sd * 0.052, 0.008, 0.065 - k * 0.026, 0.005, 0.035, 0.005, 0, 0, sd * 0.9);
    }
    Ma.mesh(isopodMat, g); Md.mesh(isopodDark, g);
    g.scale.setScalar(rr(0.95, 1.2) * 0.82);
    const wl = { g, t: rr(0.12, 0.85), dir: rnd() > 0.5 ? 1 : -1, speed: rr(0.016, 0.03), side: rr(-0.13, 0.13), seed: rr(0, 9), drift: rr(0, 6) };
    woodlice.push(wl);
    registerMover('woodlouse', () => _moverPos.set(wl.g.position.x, wl.g.position.y + 0.03, wl.g.position.z), { radius: 0.17, viewSize: 0.72 });
  }
  function updateWoodlice(dt, time, night, rain) {
    const LA = [LOG_A[0], LOG_A[1]], LB = [LOG_B[0], LOG_B[1]];
    const ld = Math.hypot(LB[0] - LA[0], LB[1] - LA[1]), lux = (LB[0] - LA[0]) / ld, luz = (LB[1] - LA[1]) / ld, lnx = -luz, lnz = lux;
    const slow = Math.max(0.15, 1 - rain * 0.5) * Math.max(0.35, 1 - night * 0.5);
    for (const w of woodlice) {
      w.t += w.dir * w.speed * slow * dt;
      if (w.t > 0.86) { w.t = 0.86; w.dir = -1; }
      if (w.t < 0.12) { w.t = 0.12; w.dir = 1; }
      const side = w.side + Math.sin(time * 0.5 + w.drift) * 0.08;
      const x = LA[0] + lux * ld * w.t + lnx * side, z = LA[1] + luz * ld * w.t + lnz * side;
      const hgt = 0.34 + Math.sqrt(Math.max(0.02, 0.4 * 0.4 - side * side * 0.9)) * 0.95;
      w.g.position.set(x, hgt - 0.005, z);
      w.g.rotation.set(0, Math.atan2(lux * w.dir, luz * w.dir) + (side < 0 ? 0.15 : -0.15), -side * 0.9);
    }
  }
  // -----------------------------------------------------------------------
  // Campus puppy — updated custom Blender model and grounded animation set.
  // -----------------------------------------------------------------------
  // The 0.62 m twin uses a 26-joint skeleton (with a hinged jaw) and ~220k triangles.
  // Five authored clips (Idle / Walk / Happy / LookAround / Bark) keep the feet grounded;
  // Bark opens the real sculpted mouth (lips, slit, cavity, tongue & teeth).
  // The Draco-compressed export and decoder are external files under assets/.
  // Only the real rig is shown normally; a dark-coated, cream-bibbed low-poly
  // pup is kept strictly as an emergency fallback if the GLB cannot be loaded.
  const PUPPY_SCALE = 1.32;
  const PUPPY_HOME = { x: 23.2, z: -23.35 }; // red-circled lawn: north verge of the branch road, below the Bamboo Grove
  const PUPPY_WAYPOINTS = [
    [23.2, -23.35], [21.4, -22.55], [19.7, -23.2], [20.8, -24.15], [23.0, -24.4], [25.3, -23.7], [25.9, -22.6], [24.6, -22.35]
  ];

  const puppyRoot = new THREE.Group();
  puppyRoot.name = 'CampusPuppy';
  puppyRoot.scale.setScalar(PUPPY_SCALE);
  puppyRoot.position.set(PUPPY_HOME.x, 0.02, PUPPY_HOME.z);
  puppyRoot.visible = false; // revealed when the real rig is decoded (or the emergency fallback is needed)
  scene.add(puppyRoot);

  // ---- Emergency low-poly stand-in (only if the GLB cannot be decoded) -----
  // Modelled on the original: charcoal-black fluffy coat, cream chest bib,
  // white sock tips, floppy ears, dark muzzle and a cream-tipped tail.
  const puppyFallback = new THREE.Group();
  puppyFallback.name = 'PuppyFallback';
  puppyFallback.visible = false;
  puppyRoot.add(puppyFallback);
  const puppyFallbackBody = new THREE.Group();
  puppyFallback.add(puppyFallbackBody);
  const puppyTailPivot = new THREE.Group();
  puppyTailPivot.position.set(-0.225, 0.375, 0);
  puppyFallback.add(puppyTailPivot);

  (function buildPuppyFallback() {
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x1d1917, roughness: 0.92 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xf4ecdc, roughness: 0.86 });
    const noseMat = new THREE.MeshStandardMaterial({ color: 0x0d0a09, roughness: 0.22, metalness: 0.05 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.2 });
    const coat = new Merger(), cream = new Merger(), nose = new Merger(), eye = new Merger();
    // compact torso, haunches and big round head
    coat.add(sphHi, 0, 0.31, 0, 0.23, 0.155, 0.145)
        .add(sphHi, -0.13, 0.315, 0, 0.155, 0.15, 0.145)
        .add(sphHi, 0.29, 0.475, 0, 0.135, 0.125, 0.125)
        .add(sphHi, 0.392, 0.432, 0, 0.082, 0.058, 0.064);
    // cream bib: chest + throat, sitting proud of the dark torso
    cream.add(sphHi, 0.135, 0.305, 0, 0.128, 0.15, 0.132)
         .add(sphHi, 0.205, 0.4, 0, 0.102, 0.095, 0.112);
    // floppy ears
    coat.add(sphLo, 0.255, 0.455, 0.122, 0.044, 0.098, 0.05, 0.2, 0, -0.24)
        .add(sphLo, 0.255, 0.455, -0.122, 0.044, 0.098, 0.05, -0.2, 0, 0.24);
    // stocky legs + white paw tips
    for (const sx of [0.15, -0.15]) for (const sz of [0.078, -0.078]) {
      coat.add(cylLo, sx, 0.125, sz, 0.04, 0.24, 0.04);
      cream.add(sphLo, sx + 0.014, 0.034, sz, 0.052, 0.034, 0.048);
    }
    // eyes and wet nose
    eye.add(sphLo, 0.384, 0.505, 0.06, 0.019, 0.021, 0.014).add(sphLo, 0.384, 0.505, -0.06, 0.019, 0.021, 0.014);
    nose.add(sphLo, 0.468, 0.448, 0, 0.029, 0.025, 0.031);
    coat.mesh(coatMat, puppyFallbackBody).castShadow = true;
    cream.mesh(creamMat, puppyFallbackBody).castShadow = true;
    nose.mesh(noseMat, puppyFallbackBody).castShadow = true;
    eye.mesh(eyeMat, puppyFallbackBody);
    // tail on its own pivot so it can wag; dark with a cream tip
    const mt = new Merger().add(sphLo, -0.005, 0.035, 0, 0.034, 0.052, 0.034, 0, 0, 0.22)
      .add(sphLo, -0.02, 0.095, 0, 0.03, 0.048, 0.03, 0, 0, 0.34)
      .add(sphLo, -0.046, 0.142, 0, 0.026, 0.04, 0.026, 0, 0, 0.46);
    mt.mesh(coatMat, puppyTailPivot).castShadow = true;
    new Merger().add(sphLo, -0.075, 0.176, 0, 0.024, 0.03, 0.024).mesh(creamMat, puppyTailPivot);
  })();

  registerMover('puppy', () => _moverPos.set(puppyRoot.position.x, puppyRoot.position.y + 0.34 * PUPPY_SCALE, puppyRoot.position.z), { radius: 0.5, viewSize: 1.45 });

  // ---- Rig + behaviour state machine --------------------------------------
  const puppy = { state: 'idle', timer: 1.8, wp: 0, heading: -Math.PI / 2, celebrateT: 0, clip: '', speed: 0.44, barkLeft: 0 };
  const puppyActions = Object.create(null);
  const puppyStats = { bones: 0, tris: 0 };
  let puppyMixer = null;
  let puppyUsingGlb = false;
  let puppyFallbackShown = false;

  function puppyShowFallback() {
    if (puppyUsingGlb) return;
    puppyFallbackShown = true;
    puppyFallback.visible = true;
    puppyRoot.visible = true;
  }

  function puppyPlay(name, fade) {
    if (!puppyMixer || !puppyActions[name]) { puppy.clip = name; return; }
    // Let an in-flight Bark clip finish its three yaps before another loop takes over.
    if (puppy.clip === 'Bark' && name !== 'Bark' && puppy.barkLeft > 0.05) return;
    if (puppy.clip === name && puppyActions[name].isRunning()) return;
    const next = puppyActions[name];
    const prev = puppy.clip && puppyActions[puppy.clip] !== next ? puppyActions[puppy.clip] : null;
    const f = fade === undefined ? 0.28 : fade;
    next.reset();
    next.setEffectiveTimeScale(1);
    next.setEffectiveWeight(1);
    if (prev && f > 0) { next.play(); next.crossFadeFrom(prev, f, false); }
    else { if (prev) prev.stop(); next.play(); }
    puppy.clip = name;
  }

  // Real Blender-authored Bark clip: jaw, lower lip, tongue, teeth, cavity, head & tail.
  const PUPPY_BARK_SECONDS = 2.58;
  function puppyStartBarkClip() {
    if (!puppyMixer || !puppyActions.Bark) return false;
    if (puppy.clip === 'Bark' && puppyActions.Bark.isRunning()) {
      puppyActions.Bark.reset().play(); // restart in sync with the re-triggered call audio
    } else {
      puppyPlay('Bark', 0.08);
    }
    puppy.barkLeft = PUPPY_BARK_SECONDS;
    return true;
  }

  // Called by focusSpecimen() when the puppy is focused / scanned.
  // -------------------------------------------------------------------------
  // Optional nature ambience: procedural Web Audio soundscape (no samples).
  // Day birds & cicadas, night crickets/frogs/owls, monsoon rain, leaf drips
  // and thunder follow the vivarium time of day and weather. The generic dog
  // call is a deliberate interaction, never a claim about this puppy's voice.
  // -------------------------------------------------------------------------
  // Procedural nature ambience engine (inline port of AmbientAudio.js).
  // Scoped IIFE keeps the engine's helper names (TAU, rnd, ...) isolated.
  const AmbientAudioEngine = (() => {
    // Procedural nature ambience (Web Audio, no samples, no dependencies).
    const TAU = Math.PI * 2;
    const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const hump = (t, d) => (t < 0 || t > d ? 0 : Math.sin(Math.PI * t / d) ** 2);

    const WEATHER = {
      clear:   { rain: 0,    wind: 0.15, storm: 0 },
      breezy:  { rain: 0,    wind: 0.55, storm: 0 },
      drizzle: { rain: 0.25, wind: 0.2,  storm: 0 },
      rain:    { rain: 0.6,  wind: 0.35, storm: 0.1 },
      storm:   { rain: 1,    wind: 0.85, storm: 1 }
    };

    class AmbientAudio {
      constructor({ context, destination, volume = 0.8, time = 12, temperature = 24,
                    dayLength = 0, autoWeather = false, onLightning } = {}) {
        this.ctx = context || new AudioContext();
        this.destination = destination || this.ctx.destination;
        this.state = { time, temperature, rain: 0, wind: 0.15, storm: 0, wetness: 0 };
        this.target = { ...WEATHER.clear };
        Object.assign(this, { volume, dayLength, autoWeather, onLightning, fade: 6 });
        this.center = { x: 0, y: 0, z: 0 };
      }

      async start() {
        await this.ctx.resume();
        if (this.timer) return;
        if (!this.master) this._build();
        this.last = this.ctx.currentTime;
        this.master.gain.setTargetAtTime(this.volume, this.last, 0.5);
        this.timer = setInterval(() => this._tick(), 100);
      }
      stop() {
        clearInterval(this.timer); this.timer = null;
        this.master?.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
      }
      setTime(h) { this.state.time = ((h % 24) + 24) % 24; }
      setWeather(w, seconds = 8) { this.fade = seconds; Object.assign(this.target, typeof w === 'string' ? WEATHER[w] : w); }
      setVolume(v) { this.volume = v; this.master?.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1); }
      // Pass the player position (e.g. camera.position) so wildlife stays around them.
      setCenter(p) {
        this.center = { x: p.x, y: p.y, z: p.z };
        this.voices?.forEach(v => this._place(v));
      }

      _node(type, props = {}, to) {
        const n = this.ctx['create' + type]();
        for (const [k, v] of Object.entries(props)) {
          if (n[k] instanceof AudioParam) n[k].value = v; else n[k] = v;
        }
        if (to) n.connect(to);
        return n;
      }
      _buffer(seconds, channels, fill) {
        const sr = this.ctx.sampleRate, b = this.ctx.createBuffer(channels, Math.ceil(seconds * sr), sr);
        for (let c = 0; c < channels; c++) fill(b.getChannelData(c), sr, c);
        return b;
      }
      _noise(color) {
        return this._buffer(9, 2, (d, sr) => {
          const n = d.length, f = sr >> 1, x = new Float32Array(n + f);
          let a = 0, b = 0, c = 0;
          for (let i = 0; i < x.length; i++) {
            const w = rnd(1, -1);
            if (color === 'brown') { a = (a + 0.02 * w) / 1.02; x[i] = a * 3.5; }
            else {
              a = 0.99765 * a + w * 0.099; b = 0.963 * b + w * 0.2965; c = 0.57 * c + w * 1.0527;
              x[i] = (a + b + c + w * 0.1848) * 0.12;
            }
          }
          for (let i = 0; i < n; i++) d[i] = x[i];
          for (let i = 0; i < f; i++) d[i] = x[i] * Math.sqrt(i / f) + x[n + i] * Math.sqrt(1 - i / f); // seamless loop
        });
      }
      // Thousands of individual raindrop impacts, rendered once and looped.
      _drops(perSecond) {
        return this._buffer(7, 2, (d, sr) => {
          for (let k = 0; k < perSecond * 7; k++) {
            const at = rnd(d.length) | 0, amp = 0.04 + Math.random() ** 5 * 0.7;
            const tau = rnd(0.0022, 0.0003) * sr, w = TAU * rnd(6500, 900) / sr, tone = rnd(0.8);
            for (let i = 0; i < tau * 5; i++)
              d[(at + i) % d.length] += amp * Math.exp(-i / tau) * (tone * Math.sin(w * i) + (1 - tone) * rnd(1, -1));
          }
        });
      }
      _loop(buffer, filters, to, rate = 1) {
        const gain = this._node('Gain', { gain: 0 }, to);
        let head = gain;
        for (const [type, frequency, Q = 0.7] of [...filters].reverse())
          head = this._node('BiquadFilter', { type, frequency, Q }, head);
        const src = this._node('BufferSource', { buffer, loop: true, playbackRate: rate }, head);
        src.start(0, rnd(buffer.duration));
        return { gain: gain.gain, freq: head.frequency };
      }

      // One animal syllable or phrase. f(t) returns the sample at time t.
      _call(dur, f) {
        return this._buffer(dur, 1, (d, sr) => { for (let i = 0; i < d.length; i++) d[i] = f(i / sr, 1 / sr); });
      }
      _whistle(notes, harmonic = 0.08) { // notes: [start, length, fromHz, toHz, vibratoHz]
        let ph = 0;
        return this._call(Math.max(...notes.map(n => n[0] + n[1])), (t, dt) => {
          const n = notes.find(n => t >= n[0] && t < n[0] + n[1]);
          if (!n) return 0;
          const [s, len, a, b, vib = 0] = n, u = (t - s) / len;
          ph += TAU * dt * (a + (b - a) * u + Math.sin(TAU * 28 * t) * vib);
          return hump(t - s, len) * (Math.sin(ph) + harmonic * Math.sin(2 * ph));
        });
      }
      _chirp(f) { // field cricket: 3 to 4 wing strokes
        const pulses = rnd(5, 3) | 0;
        return this._call(pulses * 0.033, t => hump(t % 0.033, 0.019) * (Math.sin(TAU * f * t) + 0.12 * Math.sin(TAU * 2 * f * t)));
      }

      _build() {
        const ctx = this.ctx;
        this.master = this._node('Gain', { gain: 0 }, this.destination);
        const bus = this.bus = this._node('DynamicsCompressor', { threshold: -16, ratio: 3, release: 0.4 }, this.master);
        // Open-air reverb: a soft, dark, decaying tail
        const verb = this._node('Convolver', {
          buffer: this._buffer(2.2, 2, d => { let l = 0; for (let i = 0; i < d.length; i++) { l += (rnd(1, -1) - l) * 0.25; d[i] = l * (1 - i / d.length) ** 3.5; } })
        }, bus);
        this.send = this._node('Gain', { gain: 0.35 }, verb);

        const pink = this._noise('pink'), brown = this._noise('brown');
        this.brown = brown;
        this.bed = {
          air:    this._loop(brown, [['lowpass', 350]], bus),
          wind:   this._loop(pink, [['bandpass', 500, 0.9]], bus),
          leaves: this._loop(pink, [['highpass', 2200], ['lowpass', 7500]], bus, 1.13),
          wash:   this._loop(pink, [['highpass', 500], ['lowpass', 7000]], bus, 0.91),
          roar:   this._loop(brown, [['lowpass', 900]], bus, 1.2),
          light:  this._loop(this._drops(90), [['highpass', 600]], bus),
          heavy:  this._loop(this._drops(1400), [['highpass', 900], ['lowpass', 9000]], bus),
          chorus: this._loop(this._buffer(11, 2, (d, sr) => { // distant cricket field
            for (let c = 0; c < 14; c++) {
              const chirp = this._chirp(rnd(5000, 4000)).getChannelData(0), n = Math.round(11 * rnd(2.4, 1.6));
              const amp = rnd(0.12, 0.03), off = rnd(d.length);
              for (let k = 0; k < n; k++) {
                const at = (off + k * d.length / n + rnd(0.02) * sr) | 0;
                for (let i = 0; i < chirp.length; i++) d[(at + i) % d.length] += chirp[i] * amp;
              }
            }
          }), [['lowpass', 6500]], bus)
        };

        const many = (n, make) => Array.from({ length: n }, make);
        const bird = (lo, hi, count, len, gap, vib) => many(5, () => {
          const base = rnd(hi, lo);
          return this._whistle(many(rnd(count + 2, count) | 0, (_, i) =>
            [i * (len + gap), len * rnd(1, 0.7), base * rnd(1.25, 0.85), base * rnd(1.2, 0.8), vib]));
        });
        const frog = f => many(3, () => this._call(0.42, t => {
          const e = hump(t, 0.16) + hump(t - 0.22, 0.2);
          return e * (0.5 + 0.5 * Math.sin(TAU * 75 * t)) ** 3 * (Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * f * 2.3 * t));
        }));
        const owl = [this._whistle([[0, 0.45, 390, 370], [0.8, 0.18, 370, 370], [1.05, 0.18, 380, 370], [1.35, 0.6, 390, 340]], 0.2)];
        const trill = [this._call(3, t => hump(t, 3) ** 0.4 * hump(t % 0.022, 0.015) * Math.sin(TAU * 2900 * t))];
        let hp = 0;
        const cicada = [this._call(7, t => {
          const w = rnd(1, -1), n = w - hp; hp = w;
          return hump(t, 7) * (0.55 + 0.45 * Math.sin(TAU * 190 * t)) * (0.5 * Math.sin(TAU * 5200 * t) + 0.3 * Math.sin(TAU * 6900 * t) + 0.25 * n);
        })];

        // [buffers, activity key, gain, min gap, max gap, how many]
        const species = [
          [bird(2000, 3200, 3, 0.22, 0.09, 40), 'birds', 0.16, 3, 11, 2],
          [bird(3800, 5500, 4, 0.07, 0.05, 0), 'birds', 0.09, 2, 9, 2],
          [bird(2600, 3800, 7, 0.05, 0.02, 250), 'birds', 0.08, 6, 18, 1],
          [[this._whistle([[0, 0.3, 500, 540], [0.45, 0.7, 580, 470]], 0.15)], 'birds', 0.14, 7, 20, 1],
          [cicada, 'cicada', 0.05, 2, 14, 3],
          [[this._chirp(4400)], 'cricket', 0.12, 0, 0, 3],
          [[this._chirp(4900)], 'cricket', 0.08, 0, 0, 2],
          [trill, 'cricket', 0.035, 1, 8, 2],
          [frog(520), 'frog', 0.13, 0.5, 5, 2],
          [frog(950), 'frog', 0.07, 0.3, 3, 2],
          [owl, 'owl', 0.2, 14, 40, 1]
        ];
        this.voices = species.flatMap(([buffers, key, gain, min, max, n]) => many(n, () => {
          const pan = this._node('Panner', { panningModel: 'HRTF', refDistance: 8, rolloffFactor: 0.6 });
          const air = this._node('BiquadFilter', { type: 'lowpass', frequency: rnd(12000, 4000) }, pan);
          pan.connect(this.bus); pan.connect(this.send);
          const angle = rnd(TAU), r = rnd(20, 4);
          const v = { buffers, key, gain, min, max, pan, input: air, rate: rnd(1.05, 0.95),
            offset: [Math.cos(angle) * r, rnd(6, -1), Math.sin(angle) * r], next: ctx.currentTime + rnd(4) };
          this._place(v);
          return v;
        }));
        this.nextDrip = this.nextThunder = 0;
      }

      _place(v) {
        ['X', 'Y', 'Z'].forEach((a, i) => v.pan['position' + a].value = this.center[a.toLowerCase()] + v.offset[i]);
      }
      _play(buffer, to, when, gain, rate = 1) {
        const g = this._node('Gain', { gain }, to);
        const src = this._node('BufferSource', { buffer, playbackRate: rate }, g);
        src.onended = () => g.disconnect();
        src.start(when);
      }

      activity() {
        const { time: h, rain, temperature, wetness } = this.state;
        const day = smooth(5, 7, h) * (1 - smooth(17.5, 19.5, h));
        const night = 1 - day, dry = 1 - smooth(0.05, 0.5, rain), warm = smooth(8, 18, temperature);
        const dawn = Math.exp(-(((h - 6.5) / 1.2) ** 2));
        return {
          day, night,
          birds: clamp(day * 0.55 + dawn) * dry,
          cicada: smooth(9, 12, h) * (1 - smooth(16, 18.5, h)) * smooth(20, 28, temperature) * dry,
          cricket: night * warm * dry,
          frog: night * warm * clamp(0.25 + wetness) * (1 - smooth(0.7, 1, rain)),
          owl: clamp(smooth(19.5, 21, h) + 1 - smooth(3.5, 5, h)) * dry
        };
      }

      thunder(distance = rnd(2500, 200)) {
        this.onLightning?.({ distance });
        const t = this.ctx.currentTime + distance / 343, near = 1 - clamp(distance / 2500), len = rnd(9, 5);
        const g = this._node('Gain', { gain: 0 }, this.bus);
        const lp = this._node('BiquadFilter', { type: 'lowpass', frequency: 150 + near * near * 5000 }, g);
        const src = this._node('BufferSource', { buffer: this.brown, loop: true, playbackRate: rnd(1, 0.7) }, lp);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.7 + near * 1.8, t + 0.02 + (1 - near) * 0.6);
        for (let s = 0.7; s < len - 1; s += rnd(0.9, 0.25))
          g.gain.linearRampToValueAtTime(rnd(1.4, 0.2) * (1 - s / len), t + s);
        g.gain.linearRampToValueAtTime(0, t + len);
        lp.frequency.setTargetAtTime(110, t + 0.1, 0.7);
        src.onended = () => g.disconnect();
        src.start(t, rnd(5)); src.stop(t + len);
      }

      _tick() {
        const now = this.ctx.currentTime, dt = Math.min(now - this.last, 1), s = this.state;
        this.last = now;
        if (this.dayLength) this.setTime(s.time + dt * 24 / this.dayLength);
        if (this.autoWeather && now > (this.nextWeather || 0)) {
          const keys = Object.keys(WEATHER);
          this.setWeather(keys[rnd(keys.length) | 0], 20);
          this.nextWeather = now + rnd(120, 50);
        }
        const k = 1 - Math.exp(-3 * dt / Math.max(this.fade, 0.1));
        for (const p of ['rain', 'wind', 'storm']) s[p] += (this.target[p] - s[p]) * k;
        s.wetness += (s.rain - s.wetness) * dt / (s.rain > s.wetness ? 10 : 90);

        const a = this.activity(), { rain: r, wind } = s;
        if (Math.random() < dt * 0.5) this.gust = rnd(1.6, 0.35);
        const gust = wind * (this.gust || 1);
        const set = (name, v, tc = 0.3) => this.bed[name].gain.setTargetAtTime(v, now, tc);
        set('air', 0.035);
        set('wind', gust ** 1.5 * 0.55, 1.2);
        this.bed.wind.freq.setTargetAtTime(250 + gust * 550, now, 1.5);
        set('leaves', 0.006 + gust ** 2 * 0.13, 0.8);
        set('wash', r ** 1.6 * 0.5);
        set('roar', r ** 3 * 0.45);
        set('light', smooth(0, 0.2, r) * (1 - r * 0.5) * 0.6);
        set('heavy', smooth(0.15, 0.9, r) * 0.55);
        set('chorus', a.cricket * 0.3 * (1 - wind * 0.4), 2);

        const horizon = now + 1.2; // schedule ahead so throttled tabs stay smooth
        const fahrenheit = (s.temperature - a.night * 3 - r * 3) * 1.8 + 32;
        const chirpPeriod = clamp(14 / Math.max(fahrenheit - 40, 4), 0.35, 3); // Dolbear's law
        for (const v of this.voices) {
          v.next = Math.max(v.next, now);
          while (v.next < horizon) {
            const buf = v.buffers[rnd(v.buffers.length) | 0];
            const on = Math.random() < a[v.key];
            if (on) this._play(buf, v.input, v.next, v.gain * rnd(1.1, 0.8), v.rate * rnd(1.01, 0.99));
            const cricketChirp = v.key === 'cricket' && !v.max;
            v.next += cricketChirp
              ? chirpPeriod * v.rate * rnd(1.05, 0.95) + (Math.random() < 0.02 ? rnd(6, 2) : 0)
              : buf.duration + rnd(v.max, v.min);
          }
        }
        // Close drips: during rain, and from leaves for a while afterwards
        const drips = s.wetness * 5;
        if (now > this.nextDrip) {
          if (drips > 0.1) {
            const f = rnd(2200, 700);
            const pan = this._node('StereoPanner', { pan: rnd(1, -1) }, this.bus);
            this._play(this._whistle([[0, rnd(0.05, 0.02), f, f * 1.7]], 0), pan, now + 0.05, rnd(0.09, 0.015));
            setTimeout(() => pan.disconnect(), 500);
          }
          this.nextDrip = now - Math.log(Math.random()) / Math.max(drips, 0.2);
        }
        if (now > this.nextThunder) {
          if (this.nextThunder && s.storm > 0.5) this.thunder();
          this.nextThunder = now + rnd(28, 9);
        }
      }
    }
    return { AmbientAudio, WEATHER };
  })();

  let puppyAudioEnabled = true, puppyAudioReady = false, puppyAudioLevel = 0.42;
  let puppyDogAudio = null, puppyLastDogAt = 0;
  let puppySoundEngine = null, puppySoundLastVol = -1, puppySoundStarting = false;
  let puppySoundTarget = { rain: 0, wind: 0.15, storm: 0 };
  let puppySoundLastClimate = -10, puppySoundLastRain = -1;
  let lightningFlash = 0, lightningFlashStart = 0, lightningFlashEl = null;
  const _soundCamDir = new THREE.Vector3();
  const _soundUp = new THREE.Vector3();

  function puppyAudioSource(id) {
    return id === 'dog-call-b64' ? 'assets/audio/dog-call.mp3' : '';
  }

  function puppyEnsureAudio() {
    if (puppyAudioReady) return !!puppyDogAudio;
    const dog = puppyAudioSource('dog-call-b64');
    if (!dog || typeof Audio === 'undefined') return false;
    puppyDogAudio = new Audio(dog);
    puppyDogAudio.preload = 'none';
    puppyDogAudio.volume = 0.62 * puppyAudioLevel;
    puppyAudioReady = true;
    return true;
  }

  function puppyOnLightning(info) {
    const d = info && isFinite(info.distance) ? info.distance : 600;
    const near = Math.max(0.15, 1 - Math.min(1, d / 2200));
    lightningFlash = Math.min(1, 0.45 + near * 0.8);
    lightningFlashStart = performance.now();
  }

  // Map the vivarium's clock/weather to the engine's climate state. Guarded
  // because the audio UI can initialize before the later climate declarations.
  function puppyEngineTime() {
    try {
      const h = cycle.on ? cycle.time : (activePreset === 'golden' ? 17.2 : activePreset === 'overcast' ? 13.5 : activePreset === 'night' ? 22.5 : 9.0);
      return ((h % 24) + 24) % 24;
    } catch (err) { return 9.0; }
  }
  function puppyEngineTemp(rainOverride) {
    try {
      const night = weather.night || 0, rain = isFinite(rainOverride) ? rainOverride : (weather.rain || 0);
      return 29.5 - night * 5.5 - rain * 3.0;
    } catch (err) { return 29.0; }
  }

  function puppyEnsureEngine() {
    if (puppySoundEngine) return puppySoundEngine;
    if (typeof ensureAudio === 'function') ensureAudio();
    if (!audioCtx || !AmbientAudioEngine || !AmbientAudioEngine.AmbientAudio) return null;
    try {
      puppySoundEngine = new AmbientAudioEngine.AmbientAudio({
        context: audioCtx,
        destination: audioCtx.destination,
        volume: 0,
        time: puppyEngineTime(),
        temperature: puppyEngineTemp(),
        dayLength: 0,
        autoWeather: false,
        onLightning: puppyOnLightning
      });
      puppySoundEngine.setWeather(puppySoundTarget, 2.0);
      if (audioCtx && !audioCtx.__campusAmbientWatched) {
        audioCtx.__campusAmbientWatched = true;
        audioCtx.addEventListener('statechange', () => {
          if (audioCtx.state === 'running' && puppyAudioEnabled) puppyUpdateAmbientAudio();
        });
      }
    } catch (err) {
      puppySoundEngine = null;
    }
    return puppySoundEngine;
  }

  function puppySyncEngineClimate(timeSec, rain) {
    const eng = puppySoundEngine;
    if (!eng) return;
    if (timeSec - puppySoundLastClimate < 0.2 && Math.abs(rain - puppySoundLastRain) < 0.015) return;
    puppySoundLastClimate = timeSec;
    puppySoundLastRain = rain;
    eng.setTime(puppyEngineTime());
    eng.state.temperature = puppyEngineTemp(rain);
    const target = {
      rain: rain,
      wind: Math.max(0.12, Math.min(0.95, 0.15 + 0.55 * rain + 0.07 * Math.sin(timeSec * 0.23) + 0.04 * Math.sin(timeSec * 0.71))),
      storm: Math.max(0, Math.min(1, (rain - 0.5) * 2.2))
    };
    puppySoundTarget = target;
    const prevRain = eng.target.rain || 0, prevStorm = eng.target.storm || 0, prevWind = eng.target.wind || 0;
    if (Math.abs(target.rain - prevRain) > 0.04 || Math.abs(target.storm - prevStorm) > 0.06 || Math.abs(target.wind - prevWind) > 0.08) {
      eng.setWeather(target, target.rain > prevRain ? 1.6 : 3.2);
    }
  }

  function puppySoundListenerPos() {
    if (typeof isFPS !== 'undefined' && isFPS && typeof player !== 'undefined' && player.pos) return player.pos;
    return camera.position;
  }

  function puppySyncListener(engine) {
    const ctx = engine && engine.ctx ? engine.ctx : audioCtx;
    if (!ctx || typeof camera === 'undefined') return;
    const p = puppySoundListenerPos();
    camera.getWorldDirection(_soundCamDir);
    if (camera.up) _soundUp.copy(camera.up); else _soundUp.set(0, 1, 0);
    const listener = ctx.listener;
    if (listener) {
      try {
        if (listener.positionX) {
          listener.positionX.value = p.x;
          listener.positionY.value = p.y;
          listener.positionZ.value = p.z;
          listener.forwardX.value = _soundCamDir.x;
          listener.forwardY.value = _soundCamDir.y;
          listener.forwardZ.value = _soundCamDir.z;
          listener.upX.value = _soundUp.x;
          listener.upY.value = _soundUp.y;
          listener.upZ.value = _soundUp.z;
        } else if (typeof listener.setPosition === 'function') {
          listener.setPosition(p.x, p.y, p.z);
          if (typeof listener.setOrientation === 'function') {
            listener.setOrientation(_soundCamDir.x, _soundCamDir.y, _soundCamDir.z, _soundUp.x, _soundUp.y, _soundUp.z);
          }
        }
      } catch (err) {}
    }
    engine.setCenter({ x: p.x, y: p.y, z: p.z });
  }

  function puppyUpdateAmbientAudio() {
    // Lightning overlay decays even when ambience is muted/off.
    const flashEl = lightningFlashEl || (lightningFlashEl = document.getElementById('lightning-flash'));
    if (flashEl) {
      if (lightningFlash > 0.004) {
        const age = Math.max(0, (performance.now() - lightningFlashStart) * 0.001);
        const pulse = age < 0.7 ? Math.max(0, 1 - age / 0.7) * (0.5 + 0.5 * Math.abs(Math.sin(age * 42))) : 0;
        flashEl.style.opacity = Math.min(1, lightningFlash * pulse).toFixed(3);
        if (age >= 0.7) { lightningFlash = 0; flashEl.style.opacity = '0'; }
      } else if (flashEl.style.opacity && flashEl.style.opacity !== '0') {
        flashEl.style.opacity = '0';
      }
    }
    const engine = puppySoundEngine;
    if (!puppyAudioEnabled) {
      if (engine && engine.timer) engine.stop();
      if (puppyDogAudio && !puppyDogAudio.paused) puppyDogAudio.pause();
      return;
    }
    if (!puppyEnsureAudio()) return;
    const eng = puppyEnsureEngine();
    if (!eng) return;
    puppySyncListener(eng);
    const muted = (typeof document !== 'undefined' && document.hidden) || (typeof puppyLabOpen !== 'undefined' && puppyLabOpen);
    const vol = muted ? 0 : Math.max(0, Math.min(1, puppyAudioLevel));
    if (Math.abs(vol - puppySoundLastVol) > 0.002) {
      puppySoundLastVol = vol;
      eng.setVolume(vol);
    }
    if (!eng.timer && !muted && !puppySoundStarting) {
      const ctx = eng.ctx || audioCtx;
      // Browsers suspend a new AudioContext until a user gesture. Wait until the
      // context is actually running before calling start(): start() awaits
      // ctx.resume(), and parking it while suspended used to wedge the startup
      // flag until some unrelated action (like a scanner beep) resumed audio.
      if (!ctx || ctx.state !== 'running') return;
      puppySoundStarting = true;
      Promise.resolve(eng.start()).catch(() => {}).finally(() => {
        puppySoundStarting = false;
        if (!eng.timer && puppyAudioEnabled && !document.hidden) puppyUpdateAmbientAudio();
      });
    }
  }

  function puppySyncAudioUI() {
    const on = puppyAudioEnabled;
    const text = 'Nature audio: ' + (on ? 'On' : 'Off');
    ['btn-nature-sound', 'pl-sound-toggle'].forEach(id => {
      const b = document.getElementById(id);
      if (!b) return;
      b.textContent = text;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('btn-active', on);
    });
    const range = document.getElementById('pl-audio-volume');
    if (range && document.activeElement !== range) range.value = String(puppyAudioLevel);
    const hint = document.getElementById('pl-audio-status');
    if (hint) hint.textContent = on
      ? 'Procedural campus ambience active · day birds, night insects, rain & thunder, plus dog call on demand.'
      : 'Optional sounds · off until you enable them.';
  }

  function puppySetAudioEnabled(on, quiet) {
    puppyAudioEnabled = !!on;
    puppySoundLastVol = -1;
    if (puppyAudioEnabled) {
      // Called from click handlers: resume the shared context inside that gesture
      // so enabling the ambience starts playing immediately.
      if (typeof ensureAudio === 'function') ensureAudio();
      puppyEnsureAudio();
    }
    puppySyncAudioUI();
    puppyUpdateAmbientAudio();
    if (!puppyAudioEnabled && puppySoundEngine && puppySoundEngine.timer) puppySoundEngine.stop();
    if (!quiet) {
      const text = puppyAudioEnabled ? 'Procedural nature ambience on' : 'Nature audio off';
      if (puppyLabOpen) puppyLabToast(text);
      else if (typeof showToast === 'function') showToast(text, 'ok');
    }
    return puppyAudioEnabled;
  }

  function puppyPlayDogCall(enableFromGesture) {
    if (!puppyAudioEnabled && enableFromGesture) puppySetAudioEnabled(true, true);
    if (!puppyAudioEnabled || !puppyEnsureAudio()) return false;
    const now = Date.now();
    if (now - puppyLastDogAt < 1600) return false;
    puppyLastDogAt = now;
    puppyDogAudio.volume = 0.62 * puppyAudioLevel;
    try { puppyDogAudio.currentTime = 0; } catch (err) {}
    puppyDogAudio.play().catch(() => {});
    if (puppyProc) puppyProc.bark();
    return true;
  }

  // Dark forest-paper is the default; a single persisted switch keeps both field surfaces in sync.
  let puppyFieldLight = false;
  function puppySetFieldTheme(light, persist) {
    puppyFieldLight = !!light;
    document.body.classList.toggle('field-theme-light', puppyFieldLight);
    const label = 'Field: ' + (puppyFieldLight ? 'Light' : 'Dark');
    ['btn-field-theme', 'pl-theme-toggle'].forEach(id => {
      const b = document.getElementById(id);
      if (!b) return;
      b.textContent = label;
      b.setAttribute('aria-pressed', puppyFieldLight ? 'true' : 'false');
      b.setAttribute('aria-label', 'Field theme is ' + (puppyFieldLight ? 'light' : 'dark') + '; activate to switch');
      b.classList.toggle('btn-active', puppyFieldLight);
    });
    if (persist) { try { localStorage.setItem('campusFieldTheme.v1', puppyFieldLight ? 'light' : 'dark'); } catch (err) {} }
    return puppyFieldLight;
  }

  function puppyInitFieldTheme() {
    let light = false;
    try { light = localStorage.getItem('campusFieldTheme.v1') === 'light'; } catch (err) {}
    puppySetFieldTheme(light, false);
    ['btn-field-theme', 'pl-theme-toggle'].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.addEventListener('click', () => puppySetFieldTheme(!puppyFieldLight, true));
    });
  }

  window.__vivariumFieldTheme = {
    set: light => puppySetFieldTheme(!!light, true),
    state: () => ({ theme: puppyFieldLight ? 'light' : 'dark', light: puppyFieldLight, persisted: (localStorage.getItem('campusFieldTheme.v1') || 'dark') })
  };

  function puppyInitSoundscape() {
    const main = document.getElementById('btn-nature-sound');
    if (main) main.addEventListener('click', () => puppySetAudioEnabled(!puppyAudioEnabled));
    const lab = document.getElementById('pl-sound-toggle');
    if (lab) lab.addEventListener('click', () => puppySetAudioEnabled(!puppyAudioEnabled));
    const pup = document.getElementById('pl-pup-audio');
    if (pup) pup.addEventListener('click', () => {
      if (puppyPlayDogCall(true)) puppyLabToast('Dog call · sourced field recording, not this pup’s voice');
    });
    const volume = document.getElementById('pl-audio-volume');
    if (volume) volume.addEventListener('input', () => {
      puppyAudioLevel = Math.max(0, Math.min(1, Number(volume.value) || 0));
      if (puppyDogAudio) puppyDogAudio.volume = 0.62 * puppyAudioLevel;
      puppySoundLastVol = -1;
      puppyUpdateAmbientAudio();
    });
    document.querySelectorAll('.loc-btn').forEach(b => b.addEventListener('click', () => setTimeout(puppyUpdateAmbientAudio, 0)));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && puppyDogAudio && !puppyDogAudio.paused) puppyDogAudio.pause();
      puppySoundLastVol = -1;
      puppyUpdateAmbientAudio();
    });
    // Browsers only let audio start after a gesture: the very first interaction
    // anywhere resumes the shared AudioContext and starts the nature soundscape.
    const puppyUnlockAmbientAudio = () => {
      if (!puppyAudioEnabled) return;
      if (typeof ensureAudio === 'function') ensureAudio();
      const ctx = (puppySoundEngine && puppySoundEngine.ctx) || audioCtx;
      if (ctx && ctx.state === 'suspended') {
        try {
          const p = ctx.resume();
          if (p && typeof p.then === 'function') p.then(() => puppyUpdateAmbientAudio()).catch(() => {});
        } catch (err) {}
      }
      puppyUpdateAmbientAudio();
    };
    ['pointerdown', 'pointerup', 'keydown', 'click', 'touchstart'].forEach(ev => window.addEventListener(ev, puppyUnlockAmbientAudio, { capture: true, passive: true }));
    // If another feature (scanner beep, weapon, dog call) resumes the context,
    // the state change itself starts the ambience too.
    const puppyWatchAudioCtx = () => {
      if (!audioCtx || audioCtx.__campusAmbientWatched) return;
      audioCtx.__campusAmbientWatched = true;
      audioCtx.addEventListener('statechange', () => {
        if (audioCtx.state === 'running' && puppyAudioEnabled) puppyUpdateAmbientAudio();
      });
    };
    puppyWatchAudioCtx();
    puppySyncAudioUI();
    puppyUpdateAmbientAudio();
  }

  window.__vivariumSoundscape = {
    enable: on => puppySetAudioEnabled(on),
    playPuppy: () => puppyPlayDogCall(true),
    update: puppyUpdateAmbientAudio,
    state: () => {
      const eng = puppySoundEngine;
      const ctx = eng ? eng.ctx : audioCtx;
      const es = eng ? eng.state : null;
      return {
        enabled: puppyAudioEnabled,
        ready: puppyAudioReady,
        level: puppyAudioLevel,
        volume: eng ? eng.volume : 0,
        engineBuilt: !!(eng && eng.master),
        running: !!(eng && eng.timer),
        context: ctx ? ctx.state : 'none',
        engine: es ? {
          time: Number(es.time.toFixed(2)),
          temperature: Number(es.temperature.toFixed(1)),
          rain: Number(es.rain.toFixed(2)),
          wind: Number(es.wind.toFixed(2)),
          storm: Number(es.storm.toFixed(2)),
          wetness: Number(es.wetness.toFixed(2))
        } : null,
        activity: eng ? eng.activity() : null,
        target: eng ? { rain: eng.target.rain, wind: eng.target.wind, storm: eng.target.storm } : null,
        dog: {
          paused: puppyDogAudio ? puppyDogAudio.paused : true,
          time: puppyDogAudio ? Number(puppyDogAudio.currentTime.toFixed(2)) : 0
        },
        lightning: Number(lightningFlash.toFixed(2))
      };
    }
  };

  // ---- Procedural life layer on the rigged GLB ----------------------------
  // The GLB clips overwrite every bone on each mixer.update(), so blink / gaze
  // / tail / whisker accents are applied *after* puppyMixer.update(). Face
  // overlays live in the same face space as Dog_Nose (+X forward, +Y up,
  // +Z dog-right). The mouth itself (lips, slit, cavity, tongue, teeth, jaw and
  // the Bark clip that opens it) is authored in Blender inside assets/models/puppy.glb.
  const puppyProc = (function () {
    const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
    const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _q4 = new THREE.Quaternion();
    const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
    const _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _m3 = new THREE.Matrix4();
    const rand = (a, b) => a + Math.random() * (b - a);

    const P = {
      ready: false, scene: null, head: null, pelvis: null, lidL: null, lidR: null, tail: [],
      eyes: [], faceRoot: null, whiskers: [], nose: null, jaw: null,
      force: { blink: null, yaw: null, pitch: null, bark: null, tailAmp: null, tailSpeed: null },
      fwdW: new THREE.Vector3(0, 0, 1), eyeMid: new THREE.Vector3(0.33, 0.542, 0),
      blink: 0, blinkT: 1.7, blinkPhase: -1, blinkDur: 0.15, blinkQueue: 0,
      gazeYaw: 0, gazePitch: 0, tYaw: 0, tPitch: 0, nextSaccade: 0.8,
      barkT: -1, barkEnv: 0, barkPulse: 0,
      tailPhase: 0, tailAmp: 0, tailSpeed: 0,
      time: 0, blinkAngle: 0.94, blinkSignL: 1, blinkSignR: 1
    };

    // Three short bursts matching the recorded dog-call envelope (~2.6 s).
    function barkEnvelope(t) {
      if (t < 0 || t > 2.7) return 0;
      const g = (c, w) => Math.exp(-((t - c) * (t - c)) / (2 * w * w));
      return Math.min(1, 1.0 * g(0.26, 0.062) + 0.96 * g(1.30, 0.075) + 0.92 * g(2.0, 0.068));
    }

    function faceMatrixAround(pivot, quat, scale, out) {
      if (quat) {
        out.makeRotationFromQuaternion(quat);
        _v3.copy(pivot).applyQuaternion(quat);
        out.setPosition(pivot.x - _v3.x, pivot.y - _v3.y, pivot.z - _v3.z);
      } else {
        const sx = scale.x, sy = scale.y, sz = scale.z;
        out.makeScale(sx, sy, sz);
        out.setPosition(pivot.x - sx * pivot.x, pivot.y - sy * pivot.y, pivot.z - sz * pivot.z);
      }
      return out;
    }

    function init(gltfScene) {
      try {
        P.scene = gltfScene;
        P.head = gltfScene.getObjectByName('head');
        P.pelvis = gltfScene.getObjectByName('pelvis');
        P.lidL = gltfScene.getObjectByName('lidL');
        P.lidR = gltfScene.getObjectByName('lidR');
        P.tail = ['tail1', 'tail2', 'tail3'].map(n => gltfScene.getObjectByName(n)).filter(Boolean);
        const nose = gltfScene.getObjectByName('Dog_Nose');
        if (!P.head || !nose || P.tail.length < 3) { P.ready = false; return false; }
        const L0 = new THREE.Matrix4().compose(nose.position, nose.quaternion, nose.scale);
        const L0inv = L0.clone().invert();

        // Eye centres: real eyeball mesh origins converted into face coords.
        const eyeDefs = [
          ['Dog_Iris_L', 'Dog_Cornea_L', 'Dog_Eyeball_L'],
          ['Dog_Iris_R', 'Dog_Cornea_R', 'Dog_Eyeball_R']
        ];
        let nCenters = 0;
        for (const def of eyeDefs) {
          const iris = gltfScene.getObjectByName(def[0]), cornea = gltfScene.getObjectByName(def[1]), ball = gltfScene.getObjectByName(def[2]);
          if (!iris || !cornea || !ball) continue;
          const c = ball.position.clone().applyMatrix4(L0inv);
          P.eyeMid.add(c); nCenters++;
          for (const mesh of [iris, cornea]) {
            const base = new THREE.Matrix4().compose(mesh.position, mesh.quaternion, mesh.scale);
            mesh.matrixAutoUpdate = false;
            mesh.matrix.copy(base);
            mesh.matrixWorldNeedsUpdate = true;
            P.eyes.push({ mesh, base, center: c });
          }
        }
        if (nCenters) P.eyeMid.multiplyScalar(1 / nCenters);

        // Face overlay group: same local transform as Dog_Nose on the head bone.
        const faceRoot = new THREE.Group();
        faceRoot.name = 'PuppyFaceOverlay';
        faceRoot.position.copy(nose.position); faceRoot.quaternion.copy(nose.quaternion); faceRoot.scale.copy(nose.scale);
        P.head.add(faceRoot);
        P.faceRoot = faceRoot;

        // Nose sniff overlay (the sculpted mouth, philtrum and jaw live in the GLB).
        const noseBase = L0.clone();
        nose.matrixAutoUpdate = false; nose.matrix.copy(noseBase);
        P.nose = { mesh: nose, base: noseBase };

        gltfScene.traverse(o => {
          if (!o.isMesh || !/^Dog_Whisker_/.test(o.name)) return;
          const base = new THREE.Matrix4().compose(o.position, o.quaternion, o.scale);
          o.matrixAutoUpdate = false; o.matrix.copy(base);
          const side = /_L_/.test(o.name) ? -1 : 1;
          P.whiskers.push({ mesh: o, base, pivot: new THREE.Vector3(0.402, 0.466, side * 0.03), side, phase: Math.random() * 6.283 });
        });

        P.ready = true;
        return true;
      } catch (err) {
        console.warn('[CampusPuppy] procedural face layer skipped:', err);
        P.ready = false;
        return false;
      }
    }

    function apply(dt, time, lab) {
      if (!P.ready) return;
      P.time = time;
      const step = dt > 0.1 ? 0.1 : dt;
      const bdt = dt > 0 ? Math.min(dt, 0.3) : 0; // keep bark lip-sync to the audio clock
      // Refresh bone/overlay world matrices once so spine/tail axes are current.
      puppyRoot.updateMatrixWorld(true);

      // ---- bark envelope ------------------------------------------------
      let env = 0;
      if (P.barkT >= 0) {
        P.barkT += bdt;
        if (P.barkT > 2.72) { P.barkT = -1; P.barkEnv = 0; P.barkPulse = 0; }
        else {
          const target = barkEnvelope(P.barkT);
          P.barkEnv += (target - P.barkEnv) * Math.min(1, step * 26);
          env = P.barkEnv;
          P.barkPulse = 0.5 + 0.5 * Math.sin(P.barkT * 26);
        }
      }
      if (P.force.bark != null) { env = Math.max(0, Math.min(1, P.force.bark)); P.barkEnv = env; }

      // ---- gaze targets: saccades, occasional glance at viewer ----------
      if (P.force.yaw == null || P.force.pitch == null) {
        P.nextSaccade -= step;
        if (P.nextSaccade <= 0) {
          P.nextSaccade = rand(0.55, 2.5);
          let set = false;
          if (camera && Math.random() < (lab ? 0.52 : 0.3)) {
            _v1.copy(camera.position).applyMatrix4(_m1.copy(P.faceRoot.matrixWorld).invert());
            const dx = _v1.x - P.eyeMid.x, dy = _v1.y - P.eyeMid.y, dz = _v1.z - P.eyeMid.z;
            const dist = _v1.length();
            if (dist < 16 && dx > 0.02) {
              P.tYaw = Math.max(-0.46, Math.min(0.46, Math.atan2(-dz, dx) * 0.85));
              P.tPitch = Math.max(-0.26, Math.min(0.3, Math.atan2(dy, Math.hypot(dx, dz)) * 0.8));
              set = true;
            }
          }
          if (!set) {
            const r = Math.random();
            P.tYaw = rand(-0.4, 0.4);
            P.tPitch = r < 0.24 ? rand(-0.26, -0.1) : rand(-0.16, 0.26);
          }
        }
        const k = 1 - Math.exp(-step * 15);
        P.gazeYaw += (P.tYaw - P.gazeYaw) * k;
        P.gazePitch += (P.tPitch - P.gazePitch) * k;
      } else { P.gazeYaw = P.force.yaw; P.gazePitch = P.force.pitch; P.tYaw = P.gazeYaw; P.tPitch = P.gazePitch; }
      let gy = P.force.yaw != null ? P.force.yaw : P.gazeYaw + Math.sin(time * 2.3) * 0.012 + Math.sin(time * 5.1) * 0.006;
      let gp = P.force.pitch != null ? P.force.pitch : P.gazePitch + Math.sin(time * 1.7 + 0.6) * 0.008;
      _q1.setFromAxisAngle(AY, gy).multiply(_q2.setFromAxisAngle(AZ, gp));
      if (P.eyes.length) {
        for (const e of P.eyes) {
          faceMatrixAround(e.center, _q1, null, _m1);
          e.mesh.matrix.multiplyMatrices(e.base, _m1);
          e.mesh.matrixWorldNeedsUpdate = true;
        }
      }

      // ---- blink ---------------------------------------------------------
      if (P.force.blink != null) {
        P.blink += (P.force.blink - P.blink) * Math.min(1, step * 30);
      } else {
        P.blink += (0 - P.blink) * Math.min(1, step * 20);
        if (P.blinkPhase < 0) {
          P.blinkT -= step;
          if (P.blinkT <= 0) {
            P.blinkPhase = 0; P.blinkDur = rand(0.13, 0.18);
            P.blinkQueue = Math.random() < 0.28 ? 1 : 0;
          }
        }
        if (P.blinkPhase >= 0) {
          P.blinkPhase += step / P.blinkDur;
          if (P.blinkPhase >= 1) {
            if (P.blinkQueue > 0) { P.blinkQueue--; P.blinkPhase = 0; P.blinkDur = rand(0.12, 0.16); }
            else { P.blinkPhase = -1; P.blink = 0; P.blinkT = rand(2.2, 5.6); }
          }
          if (P.blinkPhase >= 0) P.blink = Math.min(1, Math.sin(Math.PI * Math.min(1, P.blinkPhase)) * 1.42);
        }
      }
      if (P.lidL) { const a = P.blink * P.blinkAngle * P.blinkSignL; if (a) P.lidL.quaternion.multiply(_q1.setFromAxisAngle(AX, a)); }
      if (P.lidR) { const a = P.blink * P.blinkAngle * P.blinkSignR; if (a) P.lidR.quaternion.multiply(_q1.setFromAxisAngle(AX, a)); }

      // ---- dog forward axis (horizontal head-pelvis direction) -----------
      _v1.setFromMatrixPosition(P.head.matrixWorld).sub(_v2.setFromMatrixPosition(P.pelvis.matrixWorld));
      _v1.y = 0;
      if (_v1.lengthSq() > 1e-6) P.fwdW.copy(_v1).normalize(); else P.fwdW.set(0, 0, 1);

      // ---- tail wag around the spine axis, chain phase lag ---------------
      if (P.tail.length) {
        const happy = lab ? (puppyLab.clip === 'Happy') : (puppy.state === 'celebrate' || puppy.clip === 'Happy');
        const walking = !lab && puppy.state === 'walk';
        let amp = happy ? 0.62 : walking ? 0.36 : 0.27;
        let speed = happy ? 12.0 : walking ? 7.2 : 3.8;
        if (P.force.tailAmp != null) amp = P.force.tailAmp;
        if (P.force.tailSpeed != null) speed = P.force.tailSpeed;
        P.tailAmp = amp; P.tailSpeed = speed;
        P.tailPhase += step * speed;
        if (P.tailPhase > 6283) P.tailPhase -= 6283;
        P.tail[0].parent.getWorldQuaternion(_q2);
        for (let i = 0; i < P.tail.length; i++) {
          const bone = P.tail[i];
          const ph = P.tailPhase - i * 0.62;
          const ang = amp * (0.55 + 0.22 * i) * (Math.sin(ph) + 0.22 * Math.sin(ph * 0.5 + 1.1 - i * 0.4));
          _q3.setFromAxisAngle(P.fwdW, ang);
          _q4.copy(_q2).invert().multiply(_q3).multiply(_q2);
          bone.quaternion.premultiply(_q4);
          _q2.multiply(bone.quaternion);
        }
      }

      // ---- whisker flare + tiny nose sniff while the Bark clip plays -----
      const open = env;
      if (P.whiskers.length) {
        for (const w of P.whiskers) {
          const ang = open * (0.16 + 0.05 * Math.sin(time * 36 + w.phase)) + 0.018 * Math.sin(time * 1.9 + w.phase);
          _q1.setFromAxisAngle(AZ, ang);
          faceMatrixAround(w.pivot, _q1, null, _m1);
          w.mesh.matrix.multiplyMatrices(w.base, _m1);
          w.mesh.matrixWorldNeedsUpdate = true;
        }
      }
      if (P.nose) {
        _m1.makeTranslation(0.0012 * open + 0.0007 * open * Math.sin(time * 40) + 0.00025 * Math.sin(time * 2.2), 0, 0);
        P.nose.mesh.matrix.multiplyMatrices(P.nose.base, _m1);
        P.nose.mesh.matrixWorldNeedsUpdate = true;
      }
    }

    function bark() {
      P.barkT = 0; P.barkEnv = 0; P.barkPulse = 0;
      // Play the real Blender-authored Bark clip (jaw, lower lip, cavity, tongue, teeth, head & tail).
      if (typeof puppyStartBarkClip === 'function') puppyStartBarkClip();
      return true;
    }

    function force(o) {
      if (!o) return Object.assign({}, P.force);
      for (const k of Object.keys(P.force)) if (k in o) P.force[k] = o[k] == null ? null : Number(o[k]);
      return Object.assign({}, P.force);
    }

    function state() {
      const jaw = P.jaw || (P.scene && (P.jaw = P.scene.getObjectByName('jaw')));
      return {
        ready: P.ready, blink: +P.blink.toFixed(3), gazeYaw: +(P.force.yaw != null ? P.force.yaw : P.gazeYaw).toFixed(3), gazePitch: +(P.force.pitch != null ? P.force.pitch : P.gazePitch).toFixed(3),
        barkT: +P.barkT.toFixed(3), barkEnv: +P.barkEnv.toFixed(3),
        mouthOpen: !!(puppyMixer && puppy.clip === 'Bark'),
        jawQuat: jaw ? jaw.quaternion.toArray().map(n => +n.toFixed(4)) : null,
        tailAmp: +P.tailAmp.toFixed(3), tailSpeed: +P.tailSpeed.toFixed(2), tailPhase: +P.tailPhase.toFixed(2),
        force: Object.assign({}, P.force)
      };
    }

    function refs() {
      const out = { eyes: P.eyes.map(e => { P.head.getWorldPosition(_v1); return { center: e.center.toArray().map(n => +n.toFixed(4)), visible: e.mesh.visible }; }) };
      const jaw = P.jaw || (P.scene && (P.jaw = P.scene.getObjectByName('jaw')));
      if (jaw) {
        jaw.updateWorldMatrix(true, false);
        out.jawWorld = new THREE.Vector3().setFromMatrixPosition(jaw.matrixWorld).toArray().map(n => +n.toFixed(4));
        out.jawQuat = jaw.quaternion.toArray().map(n => +n.toFixed(4));
      }
      if (P.tail.length) {
        const b = P.tail[P.tail.length - 1];
        out.tailTipWorld = new THREE.Vector3().setFromMatrixPosition(b.matrixWorld).toArray().map(n => +n.toFixed(4));
      }
      return out;
    }

    return { init, apply, bark, force, state, refs, _P: P };
  })();

  function puppyCelebrate() {
    if (puppyLabOpen) return;
    const barked = puppyPlayDogCall(false);
    puppy.state = 'celebrate';
    puppy.celebrateT = 4.8;
    if (!barked) puppyPlay('Happy', 0.22); // muted: keep the cheerful greeting loop
  }

  function updatePuppy(dt, time) {
    puppyUpdateAmbientAudio();
    const step = dt > 0.1 ? 0.1 : dt; // don't teleport after tab switches
    if (puppy.barkLeft > 0) {
      puppy.barkLeft -= step;
      if (puppy.barkLeft <= 0) {
        puppy.barkLeft = 0;
        if (puppy.clip === 'Bark') {
          if (puppyLabOpen) puppyPlay(puppyLab.clip || 'Idle', 0.25);
          else if (puppy.state === 'celebrate') puppyPlay('Happy', 0.25);
          else puppyPlay(puppy.state === 'walk' ? 'Walk' : 'Idle', 0.25);
        }
      }
    }
    if (puppyLabOpen && typeof isFPS !== 'undefined' && isFPS) puppyCloseLab();
    if (puppyLabOpen) {
      // Isolated Puppy Lab: stay planted on the pedestal while the viewer orbits.
      puppy.state = 'lab';
      puppyRoot.position.y = 0.02;
      puppyRoot.rotation.y = puppy.heading;
      if (puppyFallbackShown) {
        const happy = puppy.clip === 'Happy';
        puppyTailPivot.rotation.y = Math.sin(time * (happy ? 15 : 3.4)) * (happy ? 0.85 : 0.55);
        puppyFallbackBody.position.y = Math.sin(time * 2.1) * 0.004;
      }
      if (puppyMixer) {
        if (puppyActions.Walk) puppyActions.Walk.setEffectiveTimeScale(puppy.clip === 'Walk' ? 1.0 : 1.35);
        puppyMixer.update(step);
      }
      puppyProc.apply(step, time, true);
      return;
    }
    let trotting = false;
    if (puppy.state === 'celebrate') {
      puppy.celebrateT -= step;
      if (puppy.celebrateT <= 0) {
        puppy.state = 'idle';
        puppy.timer = rr(2.0, 4.2);
        puppyPlay(rnd() < 0.65 ? 'LookAround' : 'Idle', 0.3);
      }
    } else if (puppy.state === 'idle') {
      puppy.timer -= step;
      if (puppy.timer <= 0) {
        puppy.wp = (puppy.wp + 1 + (rnd() < 0.18 ? 1 : 0)) % PUPPY_WAYPOINTS.length;
        puppy.state = 'walk';
        puppyPlay('Walk', 0.28);
      }
    } else if (puppy.state === 'walk') {
      trotting = true;
      const wp = PUPPY_WAYPOINTS[puppy.wp];
      const dx = wp[0] - puppyRoot.position.x, dz = wp[1] - puppyRoot.position.z;
      const d = Math.hypot(dx, dz);
      const move = puppy.speed * step;
      if (d <= move + 0.02) {
        puppyRoot.position.x = wp[0]; puppyRoot.position.z = wp[1];
        puppy.state = 'idle';
        puppy.timer = rr(2.2, 5.8);
        const r = rnd();
        puppyPlay(r < 0.5 ? 'Idle' : r < 0.82 ? 'LookAround' : 'Happy', 0.28);
      } else {
        puppyRoot.position.x += dx / d * move;
        puppyRoot.position.z += dz / d * move;
        // The rig faces +X: rotation.y = atan2(-dz, dx) turns +X onto (dx, dz).
        puppy.heading = lerpAngle(puppy.heading, Math.atan2(-dz, dx), Math.min(1, step * 5.5));
      }
    }
    puppyRoot.position.y = 0.02;
    puppyRoot.rotation.y = puppy.heading;

    if (puppyFallbackShown) {
      const happy = puppy.state === 'celebrate' || puppy.clip === 'Happy';
      const wagSpeed = happy ? 15 : (trotting ? 9 : 3.4);
      puppyTailPivot.rotation.y = Math.sin(time * wagSpeed) * (happy ? 0.85 : 0.55);
      puppyFallbackBody.position.y = trotting ? Math.abs(Math.sin(time * 11)) * 0.02 : Math.sin(time * 2.1) * 0.004;
      puppyFallbackBody.rotation.x = trotting ? Math.sin(time * 11) * 0.03 : 0;
    }
    if (puppyMixer) {
      if (puppyActions.Walk) puppyActions.Walk.setEffectiveTimeScale(1.35);
      puppyMixer.update(step);
    }
    puppyProc.apply(step, time, false);
  }

  // ---- Rigged dog.glb from assets/models/puppy.glb --------------------------
  function onPuppyGlbLoaded(gltf) {
    try {
      const boneSet = new Set();
      let tris = 0;
      gltf.scene.traverse(o => {
        if (!o.isMesh) return;
        o.frustumCulled = false; // skinned meshes move outside their bind-pose bounds
        const fur = /FurWeb/i.test(o.name);
        o.castShadow = !fur;     // the 2.6M-triangle fur strands skip the 2048px shadow pass
        o.receiveShadow = false;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) { if (m && 'envMapIntensity' in m) m.envMapIntensity = 0.85; }
        if (o.isSkinnedMesh && o.skeleton) o.skeleton.bones.forEach(b => boneSet.add(b));
        const g = o.geometry;
        if (g) tris += Math.floor((g.index ? g.index.count : g.attributes.position.count) / 3);
      });
      puppyStats.bones = boneSet.size; puppyStats.tris = tris;
      puppyRoot.add(gltf.scene);
      puppyFallback.visible = false;
      puppyFallbackShown = false;
      puppyRoot.visible = true;
      puppyProc.init(gltf.scene);

      puppyMixer = new THREE.AnimationMixer(gltf.scene);
      for (const clip of gltf.animations) {
        const action = puppyMixer.clipAction(clip);
        action.setLoop(THREE.LoopRepeat, Infinity);
        action.clampWhenFinished = false;
        puppyActions[clip.name] = action;
      }
      puppyUsingGlb = true;
      puppy.clip = '';
      puppyPlay(puppyLabOpen ? (puppyLab.clip || 'Idle') : (puppy.state === 'celebrate' ? 'Happy' : (puppy.state === 'walk' ? 'Walk' : 'Idle')), 0);
      if (typeof puppyFillLabRig === 'function') puppyFillLabRig();
      if (window.console && console.info) console.info('[CampusPuppy] rigged puppy ready — ' + puppyStats.bones + ' joints, ' + tris + ' tris, clips: ' + Object.keys(puppyActions).join(', '));
    } catch (err) {
      console.warn('[CampusPuppy] could not attach the rigged puppy; showing the low-poly fallback.', err);
      puppyShowFallback();
    }
  }

  let puppyLoadStarted = false;
  function startPuppyGlbLoad() {
    if (puppyLoadStarted) return;
    puppyLoadStarted = true;
    if (!THREE.GLTFLoader || !THREE.DRACOLoader) {
      console.warn('[CampusPuppy] GLTF/DRACO loaders unavailable — showing the low-poly fallback.');
      puppyShowFallback();
      return;
    }
    try {
      const draco = new THREE.DRACOLoader();
      draco.setDecoderPath('assets/draco/');
      const loader = new THREE.GLTFLoader();
      loader.setDRACOLoader(draco);
      loader.load('assets/models/puppy.glb', gltf => onPuppyGlbLoaded(gltf), undefined, err => {
        console.warn('[CampusPuppy] GLB load failed — showing the low-poly fallback.', err);
        puppyShowFallback();
      });
    } catch (err) {
      console.warn('[CampusPuppy] GLB setup failed — showing the low-poly fallback.', err);
      puppyShowFallback();
    }
  }

  // =======================================================================
  // Puppy Lab — isolated, detailed & focused view + dossier reference/care
  // =======================================================================
  // The dossier gets the real pup reference photo, the photo-based profile
  // and the age-specific care card. "Open Puppy Lab" hides every other scene
  // object and the whole campus HUD, lights the pup on a pedestal inside a
  // studio backdrop, and shows reference photo, scientific details, care,
  // measurements twin (age/weight growth estimate) and rig telemetry.
  let puppyLabOpen = false;
  let puppyPhotoSrc = '';
  let puppyLabDomReady = false;
  const puppyLab = { saved: null, hidden: null, view: 'hero', spin: false, clip: 'Idle', age: null, weight: null };
  const PUPPY_GROWTH = [[4, 0.16], [6, 0.26], [8, 0.36], [10, 0.43], [12, 0.50], [16, 0.64], [20, 0.74], [26, 0.83], [36, 0.93], [52, 1.0], [78, 1.0]];
  const PUPPY_ADULT_TYPICAL = [12, 20]; // kg — typical medium-sized adult dog

  function puppyLabIsOpen() { return puppyLabOpen; }
  function escHtml(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function puppyGrowthFraction(weeks) {
    if (!isFinite(weeks) || weeks <= 0) return null;
    if (weeks <= PUPPY_GROWTH[0][0]) return PUPPY_GROWTH[0][1];
    for (let i = 1; i < PUPPY_GROWTH.length; i++) {
      const a = PUPPY_GROWTH[i - 1], b = PUPPY_GROWTH[i];
      if (weeks <= b[0]) return a[1] + (b[1] - a[1]) * (weeks - a[0]) / (b[0] - a[0]);
    }
    return 1;
  }

  // ---- Reference photo (assets/images) -----------------------------------
  function puppyLoadPhoto() {
    if (puppyPhotoSrc) return true;
    const a = document.getElementById('spec-photo'), b = document.getElementById('puppy-lab-photo');
    const existing = a && a.getAttribute('src');
    if (!existing) return false;
    puppyPhotoSrc = existing;
    if (b && b.getAttribute('src') !== existing) b.src = existing;
    return true;
  }

  // ---- Dossier extras (shown only for species with data.photo) ------------
  function puppyFillDossierExtras(spec) {
    const d = spec && spec.data;
    const isPup = !!(d && d.photo);
    const btn = document.getElementById('spec-lab-btn');
    const photoWrap = document.getElementById('spec-photo-wrap');
    const profileWrap = document.getElementById('spec-profile-wrap');
    const careWrap = document.getElementById('spec-care-wrap');
    if (btn) btn.style.display = isPup ? 'flex' : 'none';
    if (photoWrap) photoWrap.classList.toggle('hidden', !isPup);
    if (profileWrap) profileWrap.classList.toggle('hidden', !isPup);
    if (careWrap) careWrap.classList.toggle('hidden', !isPup);
    if (!isPup) return;
    puppyLoadPhoto();
    const cap = document.getElementById('spec-photo-cap'); if (cap) cap.textContent = d.photoCap || '';
    if (profileWrap) profileWrap.innerHTML =
      '<section class="field-profile"><h3 class="field-subhead">Profile from photos</h3>' +
        '<dl>' + (d.profile || []).map(r => '<dt>' + escHtml(r[0]) + '</dt><dd>' + escHtml(r[1]) + '</dd>').join('') + '</dl></section>';
    if (careWrap) careWrap.innerHTML =
      '<section class="field-care"><h3 class="field-subhead">' + escHtml(d.careTitle || 'Care for this age') + '</h3>' +
        (d.care || []).map(c => '<p class="field-care-item' + (c.urgent ? ' urgent' : '') + '"><strong>' + escHtml(c.h) + ':</strong> ' + escHtml(c.p) + '</p>').join('') +
        (d.disclaimer ? '<p class="field-disclaimer">' + escHtml(d.disclaimer) + '</p>' : '') +
      '</section>';
  }

  // ---- Lab panel content ---------------------------------------------------
  function puppyFillLabRig() {
    const rigEl = document.getElementById('pl-rig');
    if (!rigEl) return;
    const st = (window.__vivariumPuppy && window.__vivariumPuppy.ready) ? window.__vivariumPuppy.stats : { bones: 26, tris: 220378, clips: ['Bark', 'Happy', 'Idle', 'LookAround', 'Walk'] };
    const rows = [
      ['Source', 'Campus custom Blender build'],
      ['Rig', st.bones + ' joints · skinned'],
      ['Geometry', st.tris.toLocaleString('en-US') + ' triangles'],
      ['Clips', (st.clips && st.clips.length ? st.clips.join(' · ') : 'Idle · Walk · Happy · LookAround · Bark')],
      ['Model height', '0.62 m at the head · faces +X'],
      ['Coat', 'Ink fur + cream chest bib & socks']
    ];
    rigEl.innerHTML = rows.map(r => '<dt>' + escHtml(r[0]) + '</dt><dd>' + escHtml(r[1]) + '</dd>').join('');
  }

  function puppyBuildLabDom() {
    const d = SPECIES.puppy || {};
    puppyLoadPhoto();
    const profileEl = document.getElementById('pl-profile');
    if (profileEl) profileEl.innerHTML = (d.profile || []).map(r => '<dt>' + escHtml(r[0]) + '</dt><dd>' + escHtml(r[1]) + '</dd>').join('');
    const careEl = document.getElementById('pl-care');
    if (careEl) careEl.innerHTML = (d.care || []).map(c => '<div class="pl-care-item' + (c.urgent ? ' urgent' : '') + '"><div class="h">' + escHtml(c.h) + '</div><div class="p">' + escHtml(c.p) + '</div></div>').join('');
    const factsEl = document.getElementById('pl-facts');
    if (factsEl) factsEl.innerHTML = (d.labFacts || []).map(r => '<dt>' + escHtml(r[0]) + '</dt><dd>' + escHtml(r[1]) + '</dd>').join('');
    const disc = document.getElementById('pl-disclaimer'); if (disc) disc.textContent = d.disclaimer || '';
    const note = document.getElementById('pl-twin-note'); if (note) note.textContent = d.twinNote || d.disclaimer || '';
    puppyFillLabRig();
  }

  function puppyLabToast(msg) {
    const t = document.getElementById('pl-toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(puppyLabToast._t);
    puppyLabToast._t = setTimeout(() => t.classList.remove('show'), 1700);
  }

  // ---- Measurements twin: age (weeks) + weight (kg) → growth estimate ------
  function puppyUpdateMeasureUI(persist) {
    const age = puppyLab.age, weight = puppyLab.weight;
    const hasAge = age != null && isFinite(age), hasWt = weight != null && isFinite(weight);
    const f = hasAge ? puppyGrowthFraction(age) : null;
    const expMin = f != null ? PUPPY_ADULT_TYPICAL[0] * f : null;
    const expMax = f != null ? PUPPY_ADULT_TYPICAL[1] * f : null;
    const adultEst = hasAge && hasWt ? weight / f : null;
    let status = 'Not measured yet: the twin assumes a typical medium-sized dog.';
    let statusCls = '';
    if (hasAge && hasWt) {
      const rel = adultEst < PUPPY_ADULT_TYPICAL[0] * 0.92 ? 'lighter than' : adultEst > PUPPY_ADULT_TYPICAL[1] * 1.08 ? 'heavier than' : 'within';
      status = 'Twin updated · ' + age + ' weeks, ' + weight + ' kg → adult ≈ ' + adultEst.toFixed(1) + ' kg (' + rel + ' the typical 12–20 kg medium range).';
      statusCls = ' ok';
    } else if (hasAge) {
      status = 'Twin updated · at ' + age + ' weeks a typical medium pup weighs ≈ ' + expMin.toFixed(1) + '–' + expMax.toFixed(1) + ' kg. Add his weight to estimate adult size.';
      statusCls = ' ok';
    } else if (hasWt) {
      status = 'Weight saved · add his age in weeks to estimate adult size from the growth curve.';
      statusCls = ' ok';
    }
    const cell = (k, v, s) => '<div class="pl-twin-cell"><div class="k">' + k + '</div><div class="v">' + v + '</div><div class="s">' + s + '</div></div>';
    const ageCell = cell('Twin age', hasAge ? age + ' wk' : 'Not set', hasAge ? '≈ ' + Math.round(f * 100) + '% of adult weight' : 'visual guess 5–8 wk');
    const wtCell = cell('Twin weight', hasWt ? weight + ' kg' : 'Not measured', hasWt ? 'your measurement' : 'typical adult 12–20 kg');
    const adultCell = cell('Estimated adult', adultEst != null ? '≈ ' + adultEst.toFixed(1) + ' kg' : '12–20 kg', adultEst != null ? (adultEst < PUPPY_ADULT_TYPICAL[0] ? 'lighter than typical medium' : adultEst > PUPPY_ADULT_TYPICAL[1] ? 'heavier than typical medium' : 'typical medium adult range') : 'typical medium dog');
    const typCell = cell('Typical at this age', hasAge ? expMin.toFixed(1) + '–' + expMax.toFixed(1) + ' kg' : '—', hasAge ? 'textbook growth curve' : 'set an age to see');
    const pct = f != null ? Math.round(f * 100) : 0;
    const bar = '<div class="pl-twin-bar"><i style="width:' + pct + '%"></i></div><div class="pl-twin-bar-wrap">' +
      (f != null ? 'Growth curve · ≈ ' + pct + '% of adult weight at ' + age + ' weeks' : 'Growth curve · set an age to place the twin on the curve') + '</div>';
    const card = document.getElementById('pl-twin-card'); if (card) card.innerHTML = ageCell + wtCell + adultCell + typCell + bar;
    const stEl = document.getElementById('pl-measure-status');
    if (stEl) { stEl.textContent = status; stEl.className = 'pl-note pl-status' + statusCls; }
    const ai = document.getElementById('pl-age'), wi = document.getElementById('pl-weight');
    if (ai && document.activeElement !== ai) ai.value = hasAge ? String(age) : '';
    if (wi && document.activeElement !== wi) wi.value = hasWt ? String(weight) : '';
    if (persist) {
      try { localStorage.setItem('campusPuppyLab.v1', JSON.stringify({ age: puppyLab.age, weight: puppyLab.weight })); } catch (err) {}
    }
  }

  function puppyApplyMeasurements(ageRaw, weightRaw) {
    const ageStr = ageRaw == null ? '' : String(ageRaw).trim();
    const wtStr = weightRaw == null ? '' : String(weightRaw).trim();
    const age = ageStr === '' ? null : Number(ageStr);
    const wt = wtStr === '' ? null : Number(wtStr);
    const badAge = ageStr !== '' && (!isFinite(age) || age < 1 || age > 104);
    const badWt = wtStr !== '' && (!isFinite(wt) || wt < 0.1 || wt > 80);
    const stEl = document.getElementById('pl-measure-status');
    if (badAge || badWt) {
      if (stEl) { stEl.textContent = 'Check the inputs — age in weeks (1–104) and weight in kg (0.1–80).'; stEl.className = 'pl-note pl-status bad'; }
      return false;
    }
    puppyLab.age = age == null ? null : Math.round(age * 10) / 10;
    puppyLab.weight = wt == null ? null : Math.round(wt * 100) / 100;
    puppyUpdateMeasureUI(true);
    return true;
  }

  // ---- Isolated lab scene: studio backdrop, pedestal, lights ---------------
  let labGroup = null;
  const _labV = new THREE.Vector3();

  function puppyEnsureLabScene() {
    if (labGroup) return;
    labGroup = new THREE.Group();
    labGroup.name = 'PuppyLabStage';
    labGroup.visible = false;
    scene.add(labGroup);

    // Inside-out sphere carrying a painted studio gradient (seen from inside only).
    const bc = document.createElement('canvas'); bc.width = 1024; bc.height = 512;
    const bg = bc.getContext('2d');
    const gg = bg.createLinearGradient(0, 0, 0, 512);
    gg.addColorStop(0, '#ebe7da'); gg.addColorStop(0.42, '#dfdccf'); gg.addColorStop(0.64, '#d5d2c6'); gg.addColorStop(1, '#c8c7bb');
    bg.fillStyle = gg; bg.fillRect(0, 0, 1024, 512);
    const rg = bg.createRadialGradient(512, 252, 20, 512, 252, 430);
    rg.addColorStop(0, 'rgba(255,255,250,0.62)'); rg.addColorStop(0.4, 'rgba(247,244,232,0.24)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    bg.fillStyle = rg; bg.fillRect(0, 0, 1024, 512);
    bg.strokeStyle = 'rgba(75,91,71,0.035)'; bg.lineWidth = 1;
    for (let x = 0; x <= 1024; x += 64) { bg.beginPath(); bg.moveTo(x + 0.5, 0); bg.lineTo(x + 0.5, 512); bg.stroke(); }
    for (let y = 0; y <= 512; y += 64) { bg.beginPath(); bg.moveTo(0, y + 0.5); bg.lineTo(1024, y + 0.5); bg.stroke(); }
    const btex = new THREE.CanvasTexture(bc); btex.encoding = THREE.sRGBEncoding;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(26, 48, 24), new THREE.MeshBasicMaterial({ map: btex, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
    dome.name = 'LabBackdrop'; labGroup.add(dome);

    // Dark stage floor that catches the pedestal's contact shadow.
    const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: 0xd1cdbf, roughness: 0.92, metalness: 0.02 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.135; floor.receiveShadow = true; labGroup.add(floor);

    // Presentation pedestal (top at y ≈ 0, so the pup's feet at y = 0.02 rest on it).
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.16, 0.13, 72), new THREE.MeshStandardMaterial({ color: 0x294536, roughness: 0.68, metalness: 0.12 }));
    ped.position.y = -0.065; ped.castShadow = true; ped.receiveShadow = true; labGroup.add(ped);
    const pedTop = new THREE.Mesh(new THREE.CircleGeometry(1.06, 72), new THREE.MeshStandardMaterial({ color: 0x435a43, roughness: 0.72, metalness: 0.08 }));
    pedTop.rotation.x = -Math.PI / 2; pedTop.position.y = 0.0005; pedTop.receiveShadow = true; labGroup.add(pedTop);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.012, 8, 96), new THREE.MeshBasicMaterial({ color: 0xb17a43, toneMapped: false }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.006; labGroup.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.80, 0.006, 6, 84), new THREE.MeshBasicMaterial({ color: 0xc29a61, transparent: true, opacity: 0.40, toneMapped: false }));
    ring2.rotation.x = Math.PI / 2; ring2.position.y = 0.008; labGroup.add(ring2);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2, major = i % 6 === 0;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.006, major ? 0.14 : 0.07), new THREE.MeshBasicMaterial({ color: major ? 0xe4c18c : 0xb17a43, transparent: true, opacity: major ? 0.85 : 0.45, toneMapped: false }));
      tick.position.set(Math.sin(a) * 0.945, 0.007, Math.cos(a) * 0.945); tick.rotation.y = a; labGroup.add(tick);
    }

    // Studio lights (children of labGroup, so they only exist while the lab is shown).
    labGroup.add(new THREE.HemisphereLight(0xfaf3df, 0x4b5848, 0.55));
    const key = new THREE.DirectionalLight(0xfff4e2, 1.55);
    key.position.set(2.4, 4.4, 3.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.5; key.shadow.camera.far = 12;
    key.shadow.camera.left = -1.7; key.shadow.camera.right = 1.7; key.shadow.camera.top = 1.7; key.shadow.camera.bottom = -1.7;
    key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
    labGroup.add(key); labGroup.add(key.target);
    const fill = new THREE.DirectionalLight(0xf1e7d0, 0.52); fill.position.set(-3.0, 2.2, 2.2); labGroup.add(fill); labGroup.add(fill.target);
    const rim = new THREE.DirectionalLight(0xa8b28b, 0.68); rim.position.set(-1.4, 2.6, -3.2); labGroup.add(rim); labGroup.add(rim.target);
  }

  function puppyLabSyncClipButtons() {
    const labEl = document.getElementById('puppy-lab');
    if (labEl) labEl.querySelectorAll('.pl-clip-btn').forEach(b => b.classList.toggle('btn-active', b.dataset.plClip === puppyLab.clip));
  }

  function puppySetLabView(name, silent) {
    const view = (name === 'front' || name === 'side' || name === 'top' || name === 'hero') ? name : 'hero';
    puppyLab.view = view;
    if (!puppyLabOpen) return view;
    const x = puppyRoot.position.x, z = puppyRoot.position.z;
    let px = x + 1.0, py = 0.68, pz = z + 1.38;
    if (view === 'front') { px = x; py = 0.52; pz = z + 1.85; }
    else if (view === 'side') { px = x + 1.9; py = 0.5; pz = z + 0.1; }
    else if (view === 'top') { px = x + 0.05; py = 2.55; pz = z + 0.72; }
    camera.position.set(px, py, pz);
    orbitControls.target.set(x, 0.42, z);
    orbitControls.update();
    const labEl = document.getElementById('puppy-lab');
    if (labEl) labEl.querySelectorAll('.pl-view-btn').forEach(b => b.classList.toggle('btn-active', b.dataset.plView === view));
    if (!silent && view !== 'hero') puppyLabToast('View · ' + view.charAt(0).toUpperCase() + view.slice(1));
    return view;
  }

  function puppySetLabClip(name, silent) {
    if (['Idle', 'Walk', 'Happy', 'LookAround', 'Bark'].indexOf(name) < 0) return false;
    puppyLab.clip = name;
    if (!puppyLabOpen) return true;
    if (name === 'Happy' || name === 'Bark') puppyPlayDogCall(false); // Bark also plays the sourced call when audio is on
    puppyPlay(name, 0.2);
    puppy.state = 'lab';
    puppyLabSyncClipButtons();
    if (!silent) { const blurb = { Idle: 'Idle · breathing, ear & tail drift', Walk: 'Walk · diagonal trot in place', Happy: 'Happy · tail-wag & paw-prance loop', LookAround: 'LookAround · head turn & body sway', Bark: 'Bark · jaw-opening woofs (real lip, tongue, cavity & teeth)' }; puppyLabToast(blurb[name] || name); }
    return true;
  }

  function puppySetLabSpin(on, silent) {
    puppyLab.spin = !!on;
    if (puppyLabOpen) { orbitControls.autoRotate = puppyLab.spin; orbitControls.autoRotateSpeed = 1.05; }
    const el = document.getElementById('pl-spin-btn');
    if (el) { el.textContent = 'Turntable: ' + (puppyLab.spin ? 'On' : 'Off'); el.classList.toggle('btn-active', puppyLab.spin); }
    if (!silent && puppyLabOpen) puppyLabToast(puppyLab.spin ? 'Turntable on — camera orbits the puppy' : 'Turntable off');
    return puppyLab.spin;
  }

  function puppyLabSyncResponsive() {
    const labEl = document.getElementById('puppy-lab');
    if (!labEl) return;
    const tiny = window.matchMedia && window.matchMedia('(max-width: 420px) and (max-height: 640px)').matches;
    if (!tiny) { labEl.classList.remove('pl-mobile-profile', 'pl-mobile-details'); return; }
    if (!labEl.classList.contains('pl-mobile-profile') && !labEl.classList.contains('pl-mobile-details')) labEl.classList.add('pl-mobile-profile');
    labEl.querySelectorAll('.pl-mobile-tab').forEach(b => b.classList.toggle('btn-active', (labEl.classList.contains('pl-mobile-profile') && b.dataset.plTab === 'profile') || (labEl.classList.contains('pl-mobile-details') && b.dataset.plTab === 'details')));
  }

  function puppyOpenLab() {
    if (puppyLabOpen) return true;
    if (!puppyRoot.visible) return false;
    if (!puppyLabDomReady) puppyInitLabDom();
    const labEl = document.getElementById('puppy-lab');
    if (!labEl) return false;
    // Visiting the lab from FPS leaves FPS first so the lab owns the orbit
    // camera and free cursor (no stale pointer lock, weapon rig or HUD state).
    if (typeof isFPS !== 'undefined' && isFPS && typeof setFPSMode === 'function') setFPSMode(false);
    if (typeof releaseFocus === 'function') releaseFocus();
    puppyEnsureLabScene();
    puppyFillLabRig();
    const x = puppyRoot.position.x, z = puppyRoot.position.z;
    puppyLabOpen = true;
    if (typeof puppyUpdateAmbientAudio === 'function') puppyUpdateAmbientAudio();
    puppyLab.saved = {
      cam: camera.position.clone(), tgt: orbitControls.target.clone(),
      minD: orbitControls.minDistance, maxD: orbitControls.maxDistance,
      enablePan: orbitControls.enablePan, autoRotate: orbitControls.autoRotate, autoRotateSpeed: orbitControls.autoRotateSpeed,
      heading: puppy.heading, state: puppy.state, timer: puppy.timer
    };
    if (typeof camAnim !== 'undefined') camAnim = null;
    labGroup.position.set(x, 0, z);
    labGroup.visible = true;
    // Isolate: hide every other scene child (campus, sky, clouds, lights, etc.).
    puppyLab.hidden = [];
    for (let i = 0; i < scene.children.length; i++) {
      const child = scene.children[i];
      if (child === puppyRoot || child === labGroup || child === camera) continue;
      if (child.visible) { puppyLab.hidden.push(child); child.visible = false; }
    }
    puppyLab.savedBg = scene.background; puppyLab.savedFog = scene.fog;
    scene.background = new THREE.Color(0xe4e0d4); scene.fog = null;
    if (typeof weaponRig !== 'undefined') { puppyLab.saved.weapon = weaponRig.visible; weaponRig.visible = false; }
    document.body.classList.add('puppy-lab-open');
    labEl.classList.remove('hidden');
    puppyLabSyncResponsive();
    puppy.state = 'lab';
    puppy.heading = -Math.PI / 2; // face +Z so the front view sees his face
    puppyRoot.position.y = 0.02;
    puppyRoot.rotation.y = puppy.heading;
    puppyPlay(puppyLab.clip || 'Idle', 0.18);
    orbitControls.minDistance = 0.72; orbitControls.maxDistance = 4.6; orbitControls.enablePan = false;
    orbitControls.autoRotate = !!puppyLab.spin; orbitControls.autoRotateSpeed = 1.05;
    puppyLabSyncClipButtons();
    const spinEl = document.getElementById('pl-spin-btn');
    if (spinEl) { spinEl.textContent = 'Turntable: ' + (puppyLab.spin ? 'On' : 'Off'); spinEl.classList.toggle('btn-active', !!puppyLab.spin); }
    puppySetLabView(puppyLab.view || 'hero', true);
    renderer.domElement.style.cursor = 'grab';
    return true;
  }

  function puppyCloseLab() {
    if (!puppyLabOpen) return false;
    puppyLabOpen = false;
    if (typeof puppyUpdateAmbientAudio === 'function') puppyUpdateAmbientAudio();
    const labEl = document.getElementById('puppy-lab'); if (labEl) labEl.classList.add('hidden');
    document.body.classList.remove('puppy-lab-open');
    if (puppyLab.hidden) { for (let i = 0; i < puppyLab.hidden.length; i++) puppyLab.hidden[i].visible = true; puppyLab.hidden = null; }
    if (labGroup) labGroup.visible = false;
    scene.background = puppyLab.savedBg; scene.fog = puppyLab.savedFog;
    const s = puppyLab.saved; puppyLab.saved = null;
    if (s) {
      if (typeof weaponRig !== 'undefined' && typeof s.weapon === 'boolean') weaponRig.visible = s.weapon;
      camera.position.copy(s.cam); orbitControls.target.copy(s.tgt);
      orbitControls.minDistance = s.minD; orbitControls.maxDistance = s.maxD; orbitControls.enablePan = s.enablePan;
      orbitControls.autoRotate = s.autoRotate; orbitControls.autoRotateSpeed = s.autoRotateSpeed;
      orbitControls.update();
      puppy.heading = s.heading;
    }
    puppy.state = 'idle'; puppy.timer = 1.6;
    puppyPlay('Idle', 0.25);
    renderer.domElement.style.cursor = '';
    return true;
  }

  function puppyInitLabDom() {
    if (puppyLabDomReady) return;
    puppyLabDomReady = true;
    puppyInitFieldTheme();
    puppyInitSoundscape();
    window.addEventListener('resize', puppyLabSyncResponsive);
    try {
      const raw = localStorage.getItem('campusPuppyLab.v1');
      if (raw) {
        const s = JSON.parse(raw);
        if (s && typeof s.age === 'number' && isFinite(s.age)) puppyLab.age = s.age;
        if (s && typeof s.weight === 'number' && isFinite(s.weight)) puppyLab.weight = s.weight;
      }
    } catch (err) {}
    puppyBuildLabDom();
    puppyUpdateMeasureUI(false);
    const tryOpenLab = () => {
      if (puppyOpenLab()) return;
      if (typeof showToast === 'function') showToast('PUPPY LAB · model is still loading', 'warn');
    };
    const labBtn = document.getElementById('spec-lab-btn');
    if (labBtn) labBtn.addEventListener('click', e => { e.preventDefault(); tryOpenLab(); });
    const photo = document.getElementById('spec-photo');
    if (photo) {
      photo.addEventListener('click', e => { e.preventDefault(); tryOpenLab(); });
      photo.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tryOpenLab(); } });
    }
    const labEl = document.getElementById('puppy-lab');
    if (labEl) {
      const closeBtn = document.getElementById('pl-close'); if (closeBtn) closeBtn.addEventListener('click', () => puppyCloseLab());
      labEl.querySelectorAll('.pl-mobile-tab').forEach(b => b.addEventListener('click', () => {
        const profile = b.dataset.plTab === 'profile';
        labEl.classList.toggle('pl-mobile-profile', profile);
        labEl.classList.toggle('pl-mobile-details', !profile);
        labEl.querySelectorAll('.pl-mobile-tab').forEach(t => t.classList.toggle('btn-active', t.dataset.plTab === b.dataset.plTab));
      }));
      labEl.querySelectorAll('.pl-view-btn').forEach(b => b.addEventListener('click', () => puppySetLabView(b.dataset.plView)));
      labEl.querySelectorAll('.pl-clip-btn').forEach(b => b.addEventListener('click', () => puppySetLabClip(b.dataset.plClip)));
      const spinBtn = document.getElementById('pl-spin-btn'); if (spinBtn) spinBtn.addEventListener('click', () => puppySetLabSpin(!puppyLab.spin));
      const updateBtn = document.getElementById('pl-update');
      const doUpdate = () => {
        const ai = document.getElementById('pl-age'), wi = document.getElementById('pl-weight');
        if (puppyApplyMeasurements(ai ? ai.value : '', wi ? wi.value : '')) {
          const ok = document.getElementById('pl-measure-status');
          if (ok && puppyLab.age != null && puppyLab.weight != null) puppyLabToast('Twin updated · growth estimate recalculated');
        }
      };
      if (updateBtn) updateBtn.addEventListener('click', doUpdate);
      ['pl-age', 'pl-weight'].forEach(id => {
        const inp = document.getElementById(id);
        if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); doUpdate(); } });
      });
    }
  }

  // Escape closes the lab before the dossier/scanner Escape handler sees it.
  window.addEventListener('keydown', e => {
    if (puppyLabOpen && (e.code === 'Escape' || e.key === 'Escape')) {
      e.preventDefault(); e.stopImmediatePropagation();
      puppyCloseLab();
    }
  }, true);

  window.__vivariumPuppyLab = {
    open: puppyOpenLab, close: puppyCloseLab, isOpen: puppyLabIsOpen,
    setView: name => puppySetLabView(name), setClip: name => puppySetLabClip(name, true), setSpin: on => puppySetLabSpin(on, true),
    applyMeasurements: (age, weight) => puppyApplyMeasurements(age, weight),
    estimate: function (age, wt) {
      const f = puppyGrowthFraction(age);
      if (f == null) return null;
      return { fraction: +f.toFixed(3), min: +(PUPPY_ADULT_TYPICAL[0] * f).toFixed(2), max: +(PUPPY_ADULT_TYPICAL[1] * f).toFixed(2), adult: wt > 0 ? +(wt / f).toFixed(2) : null };
    },
    state: function () {
      return {
        open: puppyLabOpen, view: puppyLab.view, spin: puppyLab.spin, clip: puppyLab.clip, puppyClip: puppy.clip, puppyState: puppy.state,
        isolated: puppyLab.hidden ? puppyLab.hidden.length : 0, fog: scene.fog !== null,
        bg: scene.background && scene.background.isColor ? scene.background.getHexString() : (scene.background ? scene.background.type : null),
        photoReady: !!puppyPhotoSrc, age: puppyLab.age, weight: puppyLab.weight,
        bodyClass: document.body.classList.contains('puppy-lab-open'),
        camera: camera.position.toArray().map(v => +v.toFixed(2)), target: orbitControls.target.toArray().map(v => +v.toFixed(2))
      };
    }
  };

  // Debug / test handle.
  window.__vivariumPuppy = {
    root: puppyRoot, celebrate: puppyCelebrate, play: puppyPlay,
    get ready() { return puppyUsingGlb; },
    get fallback() { return puppyFallbackShown; },
    get visible() { return puppyRoot.visible; },
    get state() { return puppy.state; },
    get clip() { return puppy.clip; },
    get stats() { return { bones: puppyStats.bones, tris: puppyStats.tris, clips: Object.keys(puppyActions) }; },
    get pos() { return { x: +puppyRoot.position.x.toFixed(3), y: +puppyRoot.position.y.toFixed(3), z: +puppyRoot.position.z.toFixed(3) }; },
    proc: {
      state: () => puppyProc.state(),
      refs: () => puppyProc.refs(),
      bark: () => puppyProc.bark(),
      force: o => puppyProc.force(o)
    }
  };

  // Puppy assets are external files, so start loading as soon as the DOM is parsed.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { puppyInitLabDom(); setTimeout(startPuppyGlbLoad, 60); }, { once: true });
  } else {
    puppyInitLabDom();
    setTimeout(startPuppyGlbLoad, 60);
  }

  // -----------------------------------------------------------------------
  // Atmosphere: drifting spores, fireflies, monsoon rain, falling leaves,
  // low mist, throughfall light shafts, moon & stars
  // -----------------------------------------------------------------------
  // ---- Luminous spores / pollen motes (Points, additive) ------------------
  const SPORE_N = 430;
  const sporeGeo = new THREE.BufferGeometry();
  {
    const pa = new Float32Array(SPORE_N * 3), sa = new Float32Array(SPORE_N * 3);
    for (let i = 0; i < SPORE_N; i++) {
      const z = rr(32.4, 53.6), maxX = Math.min(26, shoreX(z) + 4.4);
      pa[i * 3] = rr(1.0, maxX); pa[i * 3 + 1] = rr(0.35, 7.8); pa[i * 3 + 2] = z;
      sa[i * 3] = rr(0, 100); sa[i * 3 + 1] = rr(0, 100); sa[i * 3 + 2] = rr(0.45, 1.5);
    }
    sporeGeo.setAttribute('position', new THREE.BufferAttribute(pa, 3));
    sporeGeo.setAttribute('aSeed', new THREE.BufferAttribute(sa, 3));
  }
  const sporeUniforms = { uTime: { value: 0 }, uAmt: { value: 0.6 }, uColor: { value: new THREE.Color(0xffe7ae) } };
  const spores = new THREE.Points(sporeGeo, new THREE.ShaderMaterial({
    uniforms: sporeUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: [
      'attribute vec3 aSeed; uniform float uTime; varying float vA;',
      'void main(){',
      '  float t = uTime * (0.18 + aSeed.z * 0.12) + aSeed.x;',
      '  vec3 pos = position + vec3(sin(t * 1.3) * 0.85 + sin(t * 0.37 + aSeed.y) * 0.7, sin(t * 0.9 + aSeed.y) * 0.55, cos(t * 1.1) * 0.85 + cos(t * 0.31 + aSeed.x) * 0.6);',
      '  pos.y += sin(uTime * 0.25 + aSeed.x * 0.3) * 0.35;',
      '  vec4 mv = modelViewMatrix * vec4(pos, 1.0);',
      '  float tw = 0.55 + 0.45 * sin(uTime * (0.9 + aSeed.z) + aSeed.y);',
      '  float beam = exp(-0.22 * abs(pos.x - 8.0 - 3.2 * sin(pos.z * 0.21 + 0.5)));',
      '  vA = (0.28 + 0.72 * beam) * (0.35 + 0.65 * tw) * aSeed.z;',
      '  gl_PointSize = clamp((46.0 + 52.0 * aSeed.z) / max(2.0, -mv.z), 1.2, 12.0);',
      '  gl_Position = projectionMatrix * mv;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform float uAmt; uniform vec3 uColor; varying float vA;',
      'void main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; float d = 1.0 - smoothstep(0.0, 1.0, dot(p, p)); gl_FragColor = vec4(uColor, d * d * vA * uAmt); }'
    ].join('\n')
  }));
  spores.frustumCulled = false; spores.renderOrder = 7; vivGroup.add(spores);

  // ---- Fireflies (dusk / night) ------------------------------------------
  const FIRE_N = 96;
  const fireGeo = new THREE.BufferGeometry();
  {
    const pa = new Float32Array(FIRE_N * 3), sa = new Float32Array(FIRE_N * 3);
    for (let i = 0; i < FIRE_N; i++) {
      const z = rr(32.6, 53.2);
      pa[i * 3] = rr(0.8, Math.min(25, shoreX(z) + 3.6)); pa[i * 3 + 1] = rr(0.3, 2.7); pa[i * 3 + 2] = z;
      sa[i * 3] = rr(0, 100); sa[i * 3 + 1] = rr(0.3, 1.15); sa[i * 3 + 2] = rr(0.22, 0.62);
    }
    fireGeo.setAttribute('position', new THREE.BufferAttribute(pa, 3));
    fireGeo.setAttribute('aSeed', new THREE.BufferAttribute(sa, 3));
  }
  const fireUniforms = { uTime: { value: 0 }, uFire: { value: 0 } };
  const fireflies = new THREE.Points(fireGeo, new THREE.ShaderMaterial({
    uniforms: fireUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: [
      'attribute vec3 aSeed; uniform float uTime, uFire; varying float vA;',
      'void main(){',
      '  float t = uTime * aSeed.z + aSeed.x;',
      '  vec3 pos = position + vec3(sin(t) * aSeed.y, sin(t * 0.83 + aSeed.x) * 0.35, cos(t * 0.9 + aSeed.x * 1.3) * aSeed.y);',
      '  vec4 mv = modelViewMatrix * vec4(pos, 1.0);',
      '  float pulse = pow(max(0.0, sin(uTime * (1.5 + aSeed.z * 1.6) + aSeed.x * 6.0)), 3.0);',
      '  vA = (0.22 + 1.15 * pulse) * uFire;',
      '  gl_PointSize = clamp(330.0 / max(2.0, -mv.z) * (0.6 + 0.7 * aSeed.y), 2.0, 38.0);',
      '  gl_Position = projectionMatrix * mv;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'varying float vA;',
      'void main(){',
      '  vec2 p = gl_PointCoord * 2.0 - 1.0; float d = length(p);',
      '  float core = 1.0 - smoothstep(0.0, 0.34, d);',
      '  float halo = 1.0 - smoothstep(0.0, 1.0, d);',
      '  vec3 col = vec3(0.92, 1.0, 0.58) * core + vec3(0.42, 0.86, 0.24) * halo * 0.55;',
      '  gl_FragColor = vec4(col * vA, (core + halo * 0.5) * vA);',
      '}'
    ].join('\n')
  }));
  fireflies.frustumCulled = false; fireflies.renderOrder = 8; vivGroup.add(fireflies);

  // ---- Monsoon rain streaks (campus-wide + camera-local GPU-wrapped quads) --
  // A dense local rain volume follows the viewer, while a wider layer covers the
  // whole campus (X -88..92, Z -62..72) so every location sits under the shower.
  const RAIN_LOCAL = 3200;
  const RAIN_WORLD = 6200;
  const RAIN_N = RAIN_LOCAL + RAIN_WORLD;
  const rainGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(RAIN_N * 4 * 3), base = new Float32Array(RAIN_N * 4 * 3), rndA = new Float32Array(RAIN_N * 4 * 3);
    const corner = new Float32Array(RAIN_N * 4 * 2), local = new Float32Array(RAIN_N * 4 * 1), idx = [];
    const corners = [[-1, 0], [1, 0], [-1, 1], [1, 1]];
    for (let i = 0; i < RAIN_N; i++) {
      const isLocal = i < RAIN_LOCAL;
      const bx = isLocal ? rr(-30, 30) : rr(-88, 92);
      const bz = isLocal ? rr(-30, 30) : rr(-62, 72);
      const by = rnd(), sp = rr(0.75, 1.35), ln = rr(0.55, 1.35), al = isLocal ? rr(0.45, 1.0) : rr(0.28, 0.78);
      for (let k = 0; k < 4; k++) {
        const v = i * 4 + k;
        corner[v * 2] = corners[k][0]; corner[v * 2 + 1] = corners[k][1];
        base[v * 3] = bx; base[v * 3 + 1] = by; base[v * 3 + 2] = bz;
        rndA[v * 3] = sp; rndA[v * 3 + 1] = ln; rndA[v * 3 + 2] = al;
        local[v] = isLocal ? 1.0 : 0.0;
      }
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    rainGeo.setAttribute('aBase', new THREE.BufferAttribute(base, 3));
    rainGeo.setAttribute('aRand', new THREE.BufferAttribute(rndA, 3));
    rainGeo.setAttribute('corner', new THREE.BufferAttribute(corner, 2));
    rainGeo.setAttribute('aLocal', new THREE.BufferAttribute(local, 1));
    rainGeo.setIndex(idx);
  }
  const rainUniforms = { uTime: { value: 0 }, uRain: { value: 0 }, uWind: { value: new THREE.Vector2(0.32, 0.1) }, uCenter: { value: new THREE.Vector3() } };
  const rainMesh = new THREE.Mesh(rainGeo, new THREE.ShaderMaterial({
    uniforms: rainUniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    vertexShader: [
      'attribute vec3 aBase; attribute vec3 aRand; attribute vec2 corner; attribute float aLocal;',
      'uniform float uTime, uRain; uniform vec2 uWind; uniform vec3 uCenter; varying vec2 vC; varying float vA;',
      'void main(){',
      '  float H = 24.0;',
      '  float fall = mod(aBase.y * H + uTime * aRand.x * 13.5, H);',
      '  float y = H - fall;',
      '  float x, z;',
      '  if (aLocal > 0.5) {',
      '    x = uCenter.x + mod(aBase.x + uWind.x * fall - uCenter.x + 30.0, 60.0) - 30.0;',
      '    z = uCenter.z + mod(aBase.z + uWind.y * fall - uCenter.z + 30.0, 60.0) - 30.0;',
      '  } else {',
      '    x = aBase.x + uWind.x * (H - y);',
      '    z = aBase.z + uWind.y * (H - y);',
      '  }',
      '  vec4 mv = modelViewMatrix * vec4(x, y, z, 1.0);',
      '  mv.x += corner.x * 0.016;',
      '  mv.y += (corner.y - 0.5) * aRand.y * 1.15;',
      '  vC = corner;',
      '  float localFade = 1.0 - smoothstep(21.0, 29.5, length(vec2(x - uCenter.x, z - uCenter.z)));',
      '  float env = smoothstep(0.0, 1.2, y) * (1.0 - smoothstep(H - 2.2, H, y));',
      '  vA = aRand.z * env * mix(1.0, localFade, aLocal) * uRain;',
      '  gl_Position = projectionMatrix * mv;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'varying vec2 vC; varying float vA;',
      'void main(){',
      '  float ax = 1.0 - vC.x * vC.x;',
      '  float ay = smoothstep(0.0, 0.25, vC.y) * (1.0 - smoothstep(0.65, 1.0, vC.y));',
      '  gl_FragColor = vec4(0.80, 0.88, 0.96, ax * ay * vA * 0.42);',
      '}'
    ].join('\n')
  }));
  rainMesh.frustumCulled = false; rainMesh.renderOrder = 9; rainMesh.visible = false; vivGroup.add(rainMesh);
  window.__vivariumRain = { mesh: rainMesh, uniforms: rainUniforms, count: RAIN_N, localCount: RAIN_LOCAL, worldCount: RAIN_WORLD, bounds: { minX: -88, maxX: 92, minZ: -62, maxZ: 72, height: 24 } };

  // ---- Drifting low mist cards --------------------------------------------
  const mistSprites = [];
  const mistMatCache = [];
  for (let i = 0; i < 12; i++) {
    const mat = new THREE.SpriteMaterial({ map: mistTex, transparent: true, depthWrite: false, opacity: 0.0, color: 0xe8f1f4, fog: false });
    mistMatCache.push(mat);
    const sp = new THREE.Sprite(mat);
    const z = rr(34.5, 51.5), x = shoreX(z) + rr(-1.0, 4.2), y = rr(0.55, 1.7), sx = rr(5.5, 9.5), sy = rr(1.7, 3.0);
    sp.position.set(x, y, z); sp.scale.set(sx, sy, 1); sp.renderOrder = 6; vivGroup.add(sp);
    mistSprites.push({ sp, mat, x0: x, z, y, speed: rr(0.12, 0.38), seed: rr(0, 9), base: rr(0.07, 0.14) });
  }

  // ---- Throughfall light shafts (slanted additive beams) ------------------
  const SHAFT_DEFS = [
    [7.2, 41.4, 3.1, 9.2], [9.0, 44.6, 2.4, 8.8], [5.0, 38.8, 2.1, 9.4], [10.6, 46.2, 2.7, 8.6],
    [3.8, 43.6, 2.0, 9.0], [8.2, 48.6, 2.5, 8.4], [11.0, 39.8, 2.2, 9.0], [6.2, 45.6, 1.8, 8.2]
  ];
  const shaftUniforms = { uTime: { value: 0 }, uIntensity: { value: 0.0 }, uColor: { value: new THREE.Color(0xffe3ad) } };
  const shaftMat = new THREE.ShaderMaterial({
    uniforms: shaftUniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: [
      'uniform float uTime, uIntensity; uniform vec3 uColor; varying vec2 vUv;',
      'void main(){',
      '  float x = abs(vUv.x - 0.5) * 2.0;',
      '  float edge = pow(max(0.0, 1.0 - x), 3.0);',
      '  float vfade = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.68, 1.0, vUv.y));',
      '  float streak = 0.7 + 0.3 * sin(vUv.x * 23.0 + vUv.y * 6.0 - uTime * 0.8) * sin(vUv.x * 9.0 - vUv.y * 13.0 + uTime * 0.55);',
      '  float a = edge * vfade * (0.55 + 0.45 * uIntensity) * min(1.6, uIntensity * 1.5) * streak;',
      '  gl_FragColor = vec4(uColor, a);',
      '}'
    ].join('\n')
  });
  const shafts = SHAFT_DEFS.map(([x, z, w, h], i) => {
    const grp = new THREE.Group(); grp.position.set(x, 0.06, z); vivGroup.add(grp);
    const tilt = new THREE.Group(); grp.add(tilt);
    const g1 = new THREE.PlaneGeometry(w, h); g1.translate(0, h / 2, 0);
    const g2 = g1.clone(); g2.rotateY(Math.PI / 2);
    const m1 = new THREE.Mesh(g1, shaftMat), m2 = new THREE.Mesh(g2, shaftMat);
    m1.renderOrder = 6; m2.renderOrder = 6; tilt.add(m1, m2);
    return { grp, tilt, phase: i * 0.7, az: 0, tiltA: 0 };
  });

  // ---- Falling / drifting leaves (abscission) ------------------------------
  function makeFallingLeafGeo(colA, colB) {
    const p = newPlot();
    addBlade(p, { x: 0, y: 0, z: 0, len: 1, wid: 0.56, yaw: 0, rise: 0.12, fall: 0.55, seg: 6, curve: 1.6, fold: 0.26, basePow: 0.62, colA, colB, sway: 0.2 });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(p.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(p.col, 3));
    g.setIndex(p.idx); g.computeVertexNormals();
    return g;
  }
  const fallingGeo = [
    makeFallingLeafGeo(C(0x4f9a3e), C(0x9fc04a)),
    makeFallingLeafGeo(C(0xb98a2a), C(0xe0c25a)),
    makeFallingLeafGeo(C(0x8a4a22), C(0xc27a3a))
  ];
  const fallingMat = new THREE.MeshStandardMaterial({ map: broadTex, vertexColors: true, side: THREE.DoubleSide, roughness: 0.62, metalness: 0.0 });
  const fallingLeaves = [];
  for (let i = 0; i < 15; i++) {
    const mesh = new THREE.Mesh(fallingGeo[i % 3], fallingMat);
    mesh.castShadow = false; vivGroup.add(mesh);
    fallingLeaves.push({ mesh, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, state: 'wait', t: rr(0, 9), rot: [rr(0, 6), rr(0, 6), rr(0, 6)], spin: [rr(-2, 2), rr(-2.5, 2.5), rr(-2, 2)], size: rr(0.24, 0.4), seed: rr(0, 9), restT: 0 });
  }
  function resetFallingLeaf(l) {
    const z = rr(33.5, 52.2), x = rr(1.5, shoreX(z) + 2.6);
    l.x = x; l.z = z; l.y = rr(6.4, 9.6); l.vy = rr(0.4, 0.7); l.state = 'fall'; l.t = 0; l.restT = 0;
    l.seed = rr(0, 9); l.mesh.scale.setScalar(l.size);
  }
  function updateFallingLeaves(dt, time, windK) {
    for (const l of fallingLeaves) {
      if (l.state === 'wait') {
        l.t -= dt;
        l.mesh.visible = false;
        if (l.t <= 0) { resetFallingLeaf(l); l.mesh.visible = true; }
        continue;
      }
      if (l.state === 'fall') {
        l.t += dt;
        const sway = Math.sin(l.t * 2.4 + l.seed);
        l.x += (Math.sin(l.t * 1.3 + l.seed) * 0.65 + 0.25 * windK) * dt;
        l.z += Math.cos(l.t * 1.05 + l.seed) * 0.5 * dt;
        l.y -= l.vy * (1 - 0.25 * Math.abs(sway)) * dt;
        l.rot[0] += l.spin[0] * dt; l.rot[1] += l.spin[1] * dt; l.rot[2] += l.spin[2] * dt;
        const ground = l.x > shoreX(l.z) + 0.2 ? 0.085 : 0.07;
        if (l.y <= ground) {
          l.y = ground + (l.x > shoreX(l.z) ? 0.005 : 0.012);
          l.state = 'rest'; l.restT = rr(4.5, 8.5);
          if (l.x > shoreX(l.z)) { l.rot[0] = 0; l.rot[1] += 0.6; l.rot[2] = 0.06; }
          else { l.rot[0] = rr(-0.15, 0.15); l.rot[1] += 0.4; l.rot[2] = rr(-0.15, 0.15); }
        }
      } else {
        l.restT -= dt;
        if (l.x > shoreX(l.z)) { l.z += 0.045 * dt; l.x += 0.02 * dt; l.rot[1] += 0.04 * dt; }
        if (l.restT <= 0) { l.state = 'wait'; l.t = rr(0.5, 4); l.mesh.visible = false; }
      }
      l.mesh.position.set(l.x, l.y, l.z);
      l.mesh.rotation.set(l.rot[0], l.rot[1], l.rot[2]);
    }
  }

  // -----------------------------------------------------------------------
  // Compressed climate cycle (one exhibit minute ≈ 0.11 s → ~165 s / day)
  // and weather state. Follows vivarium cycles.ts: day/gold/azimuth/rain.
  // -----------------------------------------------------------------------
  const hhmm = h => { const m = Math.floor((h % 24) * 60 + 0.5); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const _qs = new URLSearchParams(location.search);
  const _qt = parseFloat(_qs.get('vivt'));
  const _q0 = isFinite(_qt) ? ((_qt % 24) + 24) % 24 : 6.05;
  const cycle = { on: false, time: _q0, startTime: _q0, daySeconds: 165, shower: 0, prevTime: _q0 };
  const weather = { rainManual: false, rain: 0, amb: 1, gold: 0.28, night: 0, showerBoost: 0 };
  let activePreset = 'morning';
  const climateLooks = { morning:['fair',8.6], golden:['fair',17.55], overcast:['cloudy',13.4], night:['clear',22.3] };
  const rainHorCol = new THREE.Color(0xa9b4c2), _cA = new THREE.Color();
  let previousConditions = '', probeTime = -Infinity, probeHour = -24, probeRain = -1, probeClouds = -1;

  // ---- Cycle & weather UI hooks --------------------------------------------
  const btnCycle = document.getElementById('btn-vivarium-cycle');
  const btnRain = document.getElementById('btn-vivarium-rain');
  let lastCycleLabel = '';
  function setCycle(on, skipApply) {
    if (on === cycle.on) return;
    cycle.on = on;
    if (on) {
      cycle.time = cycle.startTime; cycle.prevTime = cycle.time; cycle.shower = 0;
      btnCycle.classList.add('btn-active');
      document.querySelectorAll('.light-btn').forEach(b => b.classList.remove('btn-active'));
      lastCycleLabel = '';
    } else {
      btnCycle.classList.remove('btn-active');
      btnCycle.textContent = 'Vivarium Cycle: Off';
      if (!skipApply) {
        applyLighting(activePreset);
        document.querySelectorAll('.light-btn').forEach(b => b.classList.toggle('btn-active', b.dataset.light === activePreset));
      }
    }
  }
  btnCycle.addEventListener('click', () => setCycle(!cycle.on));
  btnRain.addEventListener('click', () => {
    weather.rainManual = !weather.rainManual;
    btnRain.textContent = 'Monsoon Rain: ' + (weather.rainManual ? 'On' : 'Off');
    btnRain.classList.toggle('btn-active', weather.rainManual);
  });
  document.querySelectorAll('.light-btn').forEach(btn => btn.addEventListener('click', () => {
    activePreset = btn.dataset.light;
    if (cycle.on) setCycle(false, true);
  }));

  // ---- Per-frame vivarium update -------------------------------------------
  let lastNow = 0, uiAccum = 0;
  function update(dt, now) {
    const time = now * 0.001;
    dt = Math.min(dt, 0.06);

    // 1. Clock & shower schedule
    if (cycle.on) {
      cycle.prevTime = cycle.time;
      cycle.time = (cycle.time + dt * 24 / cycle.daySeconds) % 24;
      if (cycle.prevTime < 15.2 && cycle.time >= 15.2 && cycle.shower <= 0) cycle.shower = 9.0;
      if (cycle.shower > 0) { cycle.shower = Math.max(0, cycle.shower - dt); }
    }
    const [dryPreset, presetHour] = climateLooks[cycle.on ? 'morning' : activePreset];
    const conditions = weather.rainManual || (cycle.on && cycle.shower > 0) ? 'rain' : dryPreset;
    if (conditions !== previousConditions) {
      climate.set(conditions); previousConditions = conditions;
    }
    const hour = cycle.on ? cycle.time : presetHour;
    if (Math.abs(hour - climate.state.hour) > .00001) climate.setHour(hour);
    const state = climate.update(dt,camera.position);
    const rain = weather.rain = state.rain;
    weather.gold = state.sunset; weather.night = state.night;
    weather.amb = clamp01(state.ambient * 1.85);
    const direction = state.night > .5 ? state.moon : state.sun;
    const u = skyUniforms;
    u.sunDir.value.copy(direction); u.sunColor.value.copy(state.tint).lerp(_cA.setHex(0x93c5fd),state.night);
    u.horizonColor.value.copy(state.horizon).convertLinearToSRGB();
    u.topColor.value.copy(state.horizon).multiplyScalar(.42).convertLinearToSRGB();
    u.sunIntensity.value = state.sunlight + .12 * state.moonlight;
    sunLight.position.copy(direction).multiplyScalar(80); sunLight.color.copy(u.sunColor.value);
    sunLight.intensity = 3.65 * state.sunlight + .28 * state.moonlight;
    hemiLight.color.copy(u.horizonColor.value); hemiLight.intensity = .24 + state.ambient;
    porticoFill.intensity = 2.2 * state.night + .8 * state.sunset;
    streetLampLights.forEach(l => l.intensity = porticoFill.intensity * 1.2);
    if (scene.fog) { scene.fog.color.copy(u.horizonColor.value); scene.fog.density = .0018 + .008 * state.fog + .0014 * rain; }
    waterUniforms.uTop.value.copy(u.topColor.value); waterUniforms.uHorizon.value.copy(u.horizonColor.value);
    waterUniforms.uSunDir.value.copy(direction); waterUniforms.uSunColor.value.copy(u.sunColor.value);
    if (!puppyLabOpen && now - probeTime > 1800 && (Math.abs(hour-probeHour) > .35 || Math.abs(rain-probeRain) > .12 || Math.abs(state.clouds-probeClouds) > .08)) {
      rebuildEnvMap(u.topColor.value.getHex(),u.horizonColor.value.getHex(),hemiLight.groundColor.getHex());
      container.style.background = 'linear-gradient(#'+u.topColor.value.getHexString()+',#'+u.horizonColor.value.getHexString()+')';
      probeHour = hour; probeTime = now; probeRain = rain; probeClouds = state.clouds;
    }
    const amb = weather.amb, gold = weather.gold, night = weather.night;
    matGlass.emissiveIntensity = 0.03 + night * 1.32 + gold * 0.26;
    waterUniforms.uTime.value = time; waterUniforms.uRain.value = rain;
    waterUniforms.uDay.value = clamp01(amb); waterUniforms.uAmbient.value = clamp01(amb) * (1 - 0.1 * rain);

    // 5. Atmosphere systems
    const windK = 0.55 + 0.5 * rain + 0.2 * Math.sin(time * 0.23) + 0.1 * Math.sin(time * 0.71);
    broadFoliage.uniforms.uTime.value = time; broadFoliage.uniforms.uWind.value = windK;
    strapFoliage.uniforms.uTime.value = time; strapFoliage.uniforms.uWind.value = windK * 1.15;
    canopyFoliage.uniforms.uTime.value = time; canopyFoliage.uniforms.uWind.value = windK * 1.1;
    grassUniforms.uTime.value = time; grassUniforms.uWind.value = clamp01(windK * 0.95);
    grassUniforms.uSunDir.value.copy(sunLight.position).normalize();
    grassUniforms.uSunCol.value.copy(sunLight.color).multiplyScalar(sunLight.intensity);
    grassUniforms.uHemiSky.value.copy(hemiLight.color).multiplyScalar(hemiLight.intensity);
    grassUniforms.uHemiGnd.value.copy(hemiLight.groundColor).multiplyScalar(hemiLight.intensity);
    if (scene.fog) {
      grassUniforms.uFogColor.value.copy(scene.fog.color);
      grassUniforms.uFogDensity.value = scene.fog.density || 0.0;
    }
    grassUniforms.uExposure.value = renderer.toneMappingExposure;
    if (isFPS) {
      grassUniforms.uFocus.value.set(camera.position.x, 0, camera.position.z);
      grassUniforms.uPlayer.value.set(player.pos.x, player.pos.z, 1.55);
    } else {
      grassUniforms.uFocus.value.set(orbitControls.target.x, 0, orbitControls.target.z);
      grassUniforms.uPlayer.value.set(0, 0, 0.001);
    }
    if (puppyRoot) grassUniforms.uPuppy.value.set(puppyRoot.position.x, puppyRoot.position.z, 0.95);
    const grassSunShadow = sunLight.shadow;
    if (grassSunShadow && grassSunShadow.map) {
      grassUniforms.uShadowMap.value = grassSunShadow.map.texture;
      grassUniforms.uShadowMatrix.value.copy(grassSunShadow.matrix);
      grassUniforms.uShadowSize.value.set(grassSunShadow.mapSize.x, grassSunShadow.mapSize.y);
      grassUniforms.uShadowBias.value = grassSunShadow.bias;
      grassUniforms.uShadowOn.value = 1;
    } else {
      grassUniforms.uShadowOn.value = 0;
    }
    if (updateProceduralGrass) updateProceduralGrass();

    sporeUniforms.uTime.value = time;
    sporeUniforms.uAmt.value = (0.28 + 0.5 * clamp01(amb)) * (1 - 0.35 * rain) * (1 - 0.45 * night);
    spores.visible = sporeUniforms.uAmt.value > 0.02;

    fireUniforms.uTime.value = time;
    fireUniforms.uFire.value = clamp01(night * (0.55 + 0.45 * (1 - rain * 0.55)));
    fireflies.visible = fireUniforms.uFire.value > 0.015;

    const rainListenerPos = (typeof isFPS !== 'undefined' && isFPS && typeof player !== 'undefined' && player.pos) ? player.pos : camera.position;
    rainUniforms.uTime.value = time; rainUniforms.uRain.value = rain;
    rainUniforms.uCenter.value.set(rainListenerPos.x, 0, rainListenerPos.z);
    rainUniforms.uWind.value.set(0.18 * windK, 0.06 * windK);
    rainMesh.visible = rain > 0.01;

    // mist cards thicken with rain & at dawn/dusk
    const mistAmt = 0.35 + 0.55 * rain + 0.45 * gold * clamp01(amb * 1.4) + 0.18 * night;
    for (const ms of mistSprites) {
      ms.mat.opacity = ms.base * mistAmt;
      ms.sp.position.x = ms.x0 + Math.sin(time * ms.speed + ms.seed) * 1.8;
      ms.sp.position.y = ms.y + Math.sin(time * 0.2 + ms.seed) * 0.12;
      ms.mat.rotation = Math.sin(time * 0.05 + ms.seed) * 0.15;
      const isDayMix = cycle.on ? clamp01(amb * 1.2) : (activePreset === 'night' ? 0.08 : 0.9);
      ms.mat.color.copy(skyUniforms.horizonColor.value).lerp(rainHorCol, 0.35 + 0.3 * rain).lerp(_cA.setRGB(0.95, 0.97, 1.0), 0.25 * isDayMix);
    }

    // throughfall shafts lean along the sun and shimmer
    const sunDir = skyUniforms.sunDir.value;
    const hlen = Math.hypot(sunDir.x, sunDir.z) || 0.001;
    const azTarget = Math.atan2(-sunDir.z, sunDir.x);
    const tiltTarget = clampN(Math.atan2(hlen, Math.max(0.16, sunDir.y)) * 0.72, 0.06, 0.72);
    for (const s of shafts) {
      s.az = lerpAngle(s.az, azTarget, Math.min(1, dt * 0.6));
      s.tiltA = lerp(s.tiltA, tiltTarget, Math.min(1, dt * 0.6));
      s.grp.rotation.y = s.az; s.tilt.rotation.z = -s.tiltA;
    }
    const lightLevel = clamp01(amb);
    const shaftI = clamp01(lightLevel * 1.1) * (0.15 + 0.36 * gold) * (1 - 0.88 * rain) * (1 - night) * (0.86 + 0.14 * Math.sin(time * 0.6));
    shaftUniforms.uTime.value = time;
    shaftUniforms.uIntensity.value = shaftI;
    shaftUniforms.uColor.value.copy(skyUniforms.sunColor.value).lerp(_cA.setRGB(1.0, 0.86, 0.6), 0.45);
    for (const s of shafts) s.tilt.visible = shaftI > 0.01;

    // 6. Inhabitants
    updateMorphos(dt, time, night, rain);
    updateFrogs(dt, time, night, rain);
    updateAnts(dt, time, night, rain);
    updateWoodlice(dt, time, night, rain);
    puppySyncEngineClimate(time, rain);
    updatePuppy(dt, time);
    updateFallingLeaves(dt, time, windK);

    // 7. UI clock (throttled)
    if (cycle.on) {
      uiAccum += dt;
      if (uiAccum > 0.12) {
        uiAccum = 0;
        const label = 'Vivarium Cycle · ' + hhmm(cycle.time) + (cycle.shower > 0 ? ' · Shower' : (rain > 0.35 ? ' · Rain' : ''));
        if (label !== lastCycleLabel) { lastCycleLabel = label; btnCycle.textContent = label; }
      }
    }

    // 8. Specimen research lock, camera follow & bio-scanner overlay
    updateSpecimenFocus(dt, time);
  }
  function lerpAngle(a, b, t) {
    const d = Math.atan2(Math.sin(b - a), Math.cos(b - a));
    return a + d * t;
  }

  // (The IIFE returns update at the end of vsec5.js.)
  // -----------------------------------------------------------------------
  // 16. SPECIMEN RESEARCH LOCK, CAMERA FOLLOW & FPS BIO-SCANNER
  // -----------------------------------------------------------------------
  // Clicking (orbit) or scanning with the [1] Bio-Scanner (FPS) locks the
  // camera onto any flora / fauna / microhabitat in the Cloud Forest Biome,
  // follows it live and opens a scientific dossier overlay. Patterns follow
  // cloud-forest-vivarium (MIT) — camera tracking + field-guide profiles are
  // written for this campus page.
  // -----------------------------------------------------------------------
  const SCAN_RANGE = 64;
  const scanPanel = document.getElementById('spec-panel');
  const scanEls = {
    scroll: document.getElementById('spec-scroll'), close: document.getElementById('spec-close'),
    live: document.getElementById('spec-live'), dotPing: document.getElementById('spec-dot-ping'),
    kind: document.getElementById('spec-kind'), group: document.getElementById('spec-group'),
    status: document.getElementById('spec-status'), id: document.getElementById('spec-id'),
    common: document.getElementById('spec-common'), sci: document.getElementById('spec-sci'), family: document.getElementById('spec-family'),
    progress: document.getElementById('spec-progress'), desc: document.getElementById('spec-desc'),
    native: document.getElementById('spec-native'), size: document.getElementById('spec-size'), habitat: document.getElementById('spec-habitat'),
    roleLabel: document.getElementById('spec-role-label'), role: document.getElementById('spec-role'), behavior: document.getElementById('spec-behavior'),
    fact: document.getElementById('spec-fact'), telemetry: document.getElementById('spec-telemetry'), hint: document.getElementById('spec-hint')
  };
  const scanReticle = document.getElementById('scan-reticle');
  const scanReticleTag = document.getElementById('scan-reticle-tag');
  const scanTip = document.getElementById('scan-tip');
  const scanTipAction = document.getElementById('scan-tip-action');
  const scanTipName = document.getElementById('scan-tip-name');
  const scanTipMeta = document.getElementById('scan-tip-meta');
  const scanToast = document.getElementById('scan-toast');
  const baseMinDistance = orbitControls.minDistance;

  let focus = null, scanAnim = 0, scanFailT = 0, toastT = 0, screenDirty = true, screenAcc = 0;
  let telemetryAcc = 0, hoverSpec = null, hoverScanMode = false, hoverRelease = false, hoverActive = false;
  let pdId = -1, pdX = 0, pdY = 0;
  const hoverNdc = { x: 0, y: 0 }, hoverClient = { x: 0, y: 0 };
  const _live = new THREE.Vector3(), _delta = new THREE.Vector3(), _desired = new THREE.Vector3(), _probe = new THREE.Vector3();
  const _mv = new THREE.Vector3(), _clip = new THREE.Vector3(), _fwd = new THREE.Vector3();

  const KIND_STYLE = {
    FLORA: 'background:rgba(52,211,153,.18);color:#a7f3d0;border:1px solid rgba(110,231,183,.42);',
    FAUNA: 'background:rgba(56,189,248,.18);color:#bae6fd;border:1px solid rgba(125,211,252,.45);',
    HABITAT: 'background:rgba(251,191,36,.18);color:#fde68a;border:1px solid rgba(252,211,77,.42);'
  };
  const TONE_STYLE = {
    ok: 'background:rgba(52,211,153,.16);color:#a7f3d0;border:1px solid rgba(110,231,183,.36);',
    info: 'background:rgba(56,189,248,.16);color:#bae6fd;border:1px solid rgba(125,211,252,.38);',
    warn: 'background:rgba(251,191,36,.18);color:#fde68a;border:1px solid rgba(252,211,77,.4);'
  };

  // ---- Bio-Scanner first-person viewmodel & its live data screen --------
  const scanCanvas = document.createElement('canvas');
  scanCanvas.width = 640; scanCanvas.height = 360;
  const scanCtx = scanCanvas.getContext('2d');
  const scanTex = new THREE.CanvasTexture(scanCanvas);
  scanTex.encoding = THREE.sRGBEncoding;
  scanTex.minFilter = THREE.LinearFilter; scanTex.magFilter = THREE.LinearFilter; scanTex.generateMipmaps = false;

  const scannerModel = new THREE.Group();
  const scannerRingParts = [];
  (function buildScannerModel() {
    const TAU = Math.PI * 2;
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Close-up studio cubemap: a controlled lighting environment for the instrument only,
    // so the bright campus sky PMREM never washes the metal out to flat grey.
    function makeWeaponEnvMap() {
      const faces = [];
      for (let f = 0; f < 6; f++) {
        const c = document.createElement('canvas'); c.width = c.height = 64;
        const g = c.getContext('2d');
        const bases = [
          ['#2a404b', '#080f14'], ['#425866', '#0b1318'], ['#e8f6fc', '#566b75'],
          ['#3b2b1d', '#070606'], ['#1c3540', '#060b0e'], ['#274a58', '#060b10']
        ];
        const grd = g.createLinearGradient(0, 0, 0, 64);
        grd.addColorStop(0, bases[f][0]); grd.addColorStop(1, bases[f][1]);
        g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
        const soft = (x, y, r, inner) => {
          const rg = g.createRadialGradient(x, y, 1, x, y, r);
          rg.addColorStop(0, inner); rg.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
        };
        if (f === 0) { soft(14, 22, 22, 'rgba(196,238,255,0.92)'); soft(46, 44, 15, 'rgba(90,220,235,0.55)'); }
        else if (f === 1) { soft(30, 20, 28, 'rgba(255,244,226,0.90)'); soft(52, 48, 16, 'rgba(160,210,240,0.55)'); }
        else if (f === 2) { soft(32, 26, 34, 'rgba(244,252,255,0.98)'); soft(14, 46, 18, 'rgba(184,224,255,0.6)'); }
        else if (f === 3) { soft(38, 46, 24, 'rgba(170,118,74,0.55)'); }
        else if (f === 4) { soft(13, 34, 12, 'rgba(118,246,255,0.78)'); soft(49, 13, 13, 'rgba(255,204,148,0.58)'); }
        else { soft(40, 20, 20, 'rgba(246,253,255,0.88)'); soft(12, 42, 13, 'rgba(112,232,255,0.68)'); }
        faces.push(c);
      }
      const tex = new THREE.CubeTexture(faces);
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      return tex;
    }
    const weaponEnvMap = makeWeaponEnvMap();

    // Procedural micro-surface bakes (brushed alloy / carbon-filled polymer / stippled rubber)
    function makeNoiseBump(kind) {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d');
      if (kind === 'brush') {
        g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128);
        for (let y = 0; y < 128; y++) {
          const v = 108 + Math.floor(Math.random() * 40);
          g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
          g.fillRect(0, y, 128, 1);
        }
        g.globalAlpha = 0.35;
        for (let i = 0; i < 90; i++) {
          const y = Math.floor(Math.random() * 128), v = 150 + Math.floor(Math.random() * 90);
          g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
          g.fillRect(Math.random() * 128, y, 20 + Math.random() * 80, 1);
        }
        g.globalAlpha = 1;
      } else if (kind === 'grain') {
        const im = g.createImageData(128, 128);
        for (let i = 0; i < im.data.length; i += 4) {
          const v = 96 + Math.random() * 64;
          im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255;
        }
        g.putImageData(im, 0, 0);
      } else {
        g.fillStyle = '#7c7c7c'; g.fillRect(0, 0, 128, 128);
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          const cx = x * 8 + ((y & 1) ? 4 : 0), cy = y * 8;
          const rg = g.createRadialGradient(cx, cy, 0.5, cx, cy, 4.6);
          rg.addColorStop(0, '#d8d8d8'); rg.addColorStop(1, 'rgba(124,124,124,0)');
          g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, 4.6, 0, TAU); g.fill();
        }
      }
      const t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.encoding = THREE.LinearEncoding;
      t.anisotropy = maxAniso;
      const rep = kind === 'brush' ? 3 : 5;
      t.repeat.set(rep, rep);
      return t;
    }
    const bumpBrush = makeNoiseBump('brush');
    const bumpGrain = makeNoiseBump('grain');
    const bumpRubber = makeNoiseBump('stipple');

    // Palette: graphite anodised alloy, brushed titanium, machined steel, copper inlays,
    // carbon-filled polymer, stippled rubber, clear-coated lens glass and live OLED.
    const mAnod = new THREE.MeshStandardMaterial({ color: 0x1a252c, metalness: 0.88, roughness: 0.30, bumpMap: bumpBrush, bumpScale: 0.006, envMap: weaponEnvMap, envMapIntensity: 1.35 });
    const mTitan = new THREE.MeshStandardMaterial({ color: 0x4c5b65, metalness: 0.95, roughness: 0.25, bumpMap: bumpBrush, bumpScale: 0.004, envMap: weaponEnvMap, envMapIntensity: 1.5 });
    const mSteel = new THREE.MeshStandardMaterial({ color: 0xa8b6bd, metalness: 1.0, roughness: 0.20, envMap: weaponEnvMap, envMapIntensity: 1.5 });
    const mCopper = new THREE.MeshStandardMaterial({ color: 0xc9834f, metalness: 1.0, roughness: 0.24, envMap: weaponEnvMap, envMapIntensity: 1.55 });
    const mPolymer = new THREE.MeshStandardMaterial({ color: 0x11171b, metalness: 0.12, roughness: 0.56, bumpMap: bumpGrain, bumpScale: 0.025, envMap: weaponEnvMap, envMapIntensity: 0.85 });
    const mRubber = new THREE.MeshStandardMaterial({ color: 0x0b0e10, metalness: 0.0, roughness: 0.88, bumpMap: bumpRubber, bumpScale: 0.055, envMap: weaponEnvMap, envMapIntensity: 0.5 });
    const mMatte = new THREE.MeshStandardMaterial({ color: 0x04070a, metalness: 0.0, roughness: 0.7, envMap: weaponEnvMap, envMapIntensity: 0.32 });
    const mLens = new THREE.MeshPhysicalMaterial({ color: 0x6bb9d2, metalness: 0.0, roughness: 0.035, clearcoat: 1.0, clearcoatRoughness: 0.025, transparent: true, opacity: 0.28, envMap: weaponEnvMap, envMapIntensity: 1.8, depthWrite: false });
    const mScreenGlass = new THREE.MeshPhysicalMaterial({ color: 0x9ad7e8, metalness: 0.0, roughness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.03, transparent: true, opacity: 0.06, envMap: weaponEnvMap, envMapIntensity: 1.1, depthWrite: false });
    const mScanBtn = new THREE.MeshStandardMaterial({ color: 0x0c2020, emissive: 0x2ee6d2, emissiveIntensity: 0.85, metalness: 0.35, roughness: 0.28, envMap: weaponEnvMap, envMapIntensity: 0.8 });
    const mModeBtn = new THREE.MeshStandardMaterial({ color: 0x24170b, emissive: 0xff9f3d, emissiveIntensity: 0.7, metalness: 0.35, roughness: 0.3, envMap: weaponEnvMap, envMapIntensity: 0.8 });
    const mGlow = new THREE.MeshBasicMaterial({ color: 0x86fff0, toneMapped: false, fog: false });
    const mGlowDim = new THREE.MeshBasicMaterial({ color: 0x27d6c7, toneMapped: false, fog: false });
    const mAmber = new THREE.MeshBasicMaterial({ color: 0xffb45a, toneMapped: false, fog: false });
    const mSensorBlue = new THREE.MeshBasicMaterial({ color: 0x7cdcff, toneMapped: false, fog: false });
    const mIris = new THREE.MeshBasicMaterial({ color: 0x07272d, toneMapped: false, fog: false });

    // Procedural emissive / decal textures
    function makeIrisTex() {
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(128, 128, 2, 128, 128, 128);
      grd.addColorStop(0.0, '#f6fffe'); grd.addColorStop(0.08, '#b9fff7'); grd.addColorStop(0.2, '#3ad9d4');
      grd.addColorStop(0.42, '#0f7d87'); grd.addColorStop(0.68, '#07343f'); grd.addColorStop(0.9, '#03131a'); grd.addColorStop(1.0, '#01070a');
      g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(190,255,248,0.24)'; g.lineWidth = 2;
      for (const r of [42, 66, 90, 112]) { g.beginPath(); g.arc(128, 128, r, 0, TAU); g.stroke(); }
      g.strokeStyle = 'rgba(160,255,244,0.15)'; g.lineWidth = 1;
      for (let i = 0; i < 36; i++) {
        const a = i / 36 * TAU;
        g.beginPath(); g.moveTo(128 + Math.cos(a) * 52, 128 + Math.sin(a) * 52);
        g.lineTo(128 + Math.cos(a) * 126, 128 + Math.sin(a) * 126); g.stroke();
      }
      g.strokeStyle = 'rgba(0,8,12,0.45)'; g.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU;
        g.beginPath(); g.arc(128 + Math.cos(a + 0.4) * 30, 128 + Math.sin(a + 0.4) * 30, 34, a + 1.0, a + 2.6); g.stroke();
      }
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = maxAniso; return t;
    }
    const irisTex = makeIrisTex();

    function makeHaloTex() {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, 'rgba(190,255,248,0.95)'); grd.addColorStop(0.22, 'rgba(86,242,228,0.55)');
      grd.addColorStop(0.55, 'rgba(38,190,185,0.16)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
    }
    const haloMap = makeHaloTex();

    function decalPlane(text, width, height, o) {
      o = o || {};
      const c = document.createElement('canvas'); c.width = o.cw || 512; c.height = o.ch || 64;
      const g = c.getContext('2d');
      g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = o.color || 'rgba(214,236,231,0.92)';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      let fs = o.size || 34;
      const family = o.font || "'Consolas', 'SFMono-Regular', monospace";
      const weight = o.weight || 700;
      g.font = weight + ' ' + fs + 'px ' + family;
      while (g.measureText(text).width > c.width * 0.92 && fs > 10) { fs -= 2; g.font = weight + ' ' + fs + 'px ' + family; }
      g.fillText(text, c.width / 2, c.height / 2 + (o.dy || 0));
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
      t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.anisotropy = maxAniso;
      const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false });
      return new THREE.Mesh(new THREE.PlaneGeometry(width, height), m);
    }

    // Geometry helpers ------------------------------------------------------
    function roundedShape(w, h, r) {
      const s = new THREE.Shape();
      const x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      return s;
    }
    function roundedMesh(w, h, depth, r, mat, bevel) {
      const geo = new THREE.ExtrudeGeometry(roundedShape(w, h, r), { depth: depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 8, steps: 1 });
      geo.translate(0, 0, -depth / 2);
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, mat);
    }
    function roundedFrameMesh(ow, oh, orad, iw, ih, irad, depth, mat, bevel) {
      const shape = roundedShape(ow, oh, orad);
      shape.holes.push(roundedShape(iw, ih, irad));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 8, steps: 1 });
      geo.translate(0, 0, -depth / 2);
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, mat);
    }
    function knurlShape(teeth, rIn, rOut) {
      const sh = new THREE.Shape();
      const n = teeth * 4;
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU;
        const r = (i % 4 === 0 || i % 4 === 1) ? rOut : rIn;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
      }
      sh.closePath();
      return sh;
    }
    function addBolt(parent, x, y, z, axis, r) {
      r = r || 0.0046;
      const grp = new THREE.Group();
      const head = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.9, 6), mSteel);
      const socket = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.44, r * 0.44, r * 0.2, 6), mMatte);
      socket.position.y = r * 0.42;
      grp.add(head); grp.add(socket);
      grp.position.set(x, y, z);
      if (axis === 'z') grp.rotation.x = Math.PI / 2;
      else if (axis === 'x') grp.rotation.z = -Math.PI / 2;
      else if (axis === '-x') grp.rotation.z = Math.PI / 2;
      parent.add(grp);
      return grp;
    }

    // 1. Chassis, top deck and side rails ------------------------------------
    scannerModel.add(roundedMesh(0.214, 0.072, 0.302, 0.030, mAnod, 0.009));

    const belly = roundedMesh(0.156, 0.216, 0.018, 0.022, mPolymer, 0.005);
    belly.rotation.x = -Math.PI / 2; belly.position.set(0, -0.041, 0.006);
    scannerModel.add(belly);

    const topPlate = roundedMesh(0.170, 0.252, 0.012, 0.020, mTitan, 0.0035);
    topPlate.rotation.x = -Math.PI / 2; topPlate.position.set(0, 0.0455, -0.008);
    scannerModel.add(topPlate);

    for (const sx of [-1, 1]) {
      const rail = roundedMesh(0.014, 0.050, 0.236, 0.007, mRubber, 0.003);
      rail.position.set(sx * 0.113, -0.005, -0.010);
      scannerModel.add(rail);
      const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.0026, 0.0034, 0.200), mCopper);
      inlay.position.set(sx * 0.1158, 0.0268, -0.006);
      scannerModel.add(inlay);
      for (const bz of [-0.088, 0.0, 0.088]) addBolt(scannerModel, sx * 0.1225, 0.001, bz, sx > 0 ? 'x' : '-x', 0.0052);
    }

    const frontPlate = roundedMesh(0.176, 0.050, 0.012, 0.020, mTitan, 0.003);
    frontPlate.position.set(0, 0.0, -0.160); scannerModel.add(frontPlate);
    const rearPlate = roundedMesh(0.188, 0.054, 0.012, 0.018, mTitan, 0.003);
    rearPlate.position.set(0, 0.0, 0.160); scannerModel.add(rearPlate);

    // 2. Rear status/charging panel ------------------------------------------
    const rearInset = roundedMesh(0.156, 0.042, 0.006, 0.012, mPolymer, 0.002);
    rearInset.position.set(0, -0.002, 0.171); scannerModel.add(rearInset);
    const rearMetalRing = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0042, 12, 36), mCopper);
    rearMetalRing.position.set(-0.050, 0.001, 0.1765); scannerModel.add(rearMetalRing);
    const rearLens = new THREE.Mesh(new THREE.CircleGeometry(0.0155, 32), mIris);
    rearLens.position.set(-0.050, 0.001, 0.1772); scannerModel.add(rearLens);
    const rearRing = new THREE.Mesh(new THREE.TorusGeometry(0.0125, 0.0025, 8, 28), mGlow);
    rearRing.position.set(-0.050, 0.001, 0.1780); rearRing.userData.baseScale = 1;
    scannerModel.add(rearRing); scannerRingParts.push(rearRing);
    const rearCore = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 16, 10), mGlow);
    rearCore.position.set(-0.050, 0.001, 0.1785); rearCore.userData.baseScale = 1;
    scannerModel.add(rearCore); scannerRingParts.push(rearCore);
    for (let i = 0; i < 4; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.0065, i === 3 ? 0.015 : 0.022, 0.004), i === 3 ? mAmber : (i === 0 ? mGlowDim : mGlow));
      bar.position.set(0.026 + i * 0.015, 0.0, 0.1765); scannerModel.add(bar);
    }
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) addBolt(scannerModel, sx * 0.066, sy * 0.014, 0.1758, 'z', 0.0042);

    // 3. Top deck: etched branding, knurled mode dial, scan/mode keys, vents, bolts
    const brand = decalPlane('AERIS  ·  BIO-SCANNER  MK.IV', 0.066, 0.0062, { cw: 640, ch: 60, size: 31, weight: 600, font: "'Inter', system-ui, sans-serif", color: 'rgba(228,243,238,0.92)' });
    brand.rotation.x = -Math.PI / 2; brand.position.set(-0.040, 0.0560, -0.123);
    scannerModel.add(brand);

    const dialBase = new THREE.Mesh(new THREE.TorusGeometry(0.0275, 0.0022, 10, 40), mCopper);
    dialBase.rotation.x = Math.PI / 2; dialBase.position.set(-0.050, 0.0564, -0.080);
    scannerModel.add(dialBase);
    const dialGeo = new THREE.ExtrudeGeometry(knurlShape(24, 0.0222, 0.0258), { depth: 0.014, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0010, bevelSegments: 1, steps: 1 });
    dialGeo.translate(0, 0, -0.007);
    const dialKnob = new THREE.Mesh(dialGeo, mAnod);
    dialKnob.rotation.x = -Math.PI / 2; dialKnob.position.set(-0.050, 0.0672, -0.080);
    scannerModel.add(dialKnob);
    const dialCap = new THREE.Mesh(new THREE.CylinderGeometry(0.0168, 0.0176, 0.0032, 36), mCopper);
    dialCap.position.set(-0.050, 0.0746, -0.080); scannerModel.add(dialCap);
    const dialInset = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0105, 0.0012, 32), mAnod);
    dialInset.position.set(-0.050, 0.0766, -0.080); scannerModel.add(dialInset);
    const dialMark = new THREE.Mesh(new THREE.BoxGeometry(0.0024, 0.0016, 0.011), mGlow);
    dialMark.position.set(-0.050, 0.0770, -0.0865); scannerModel.add(dialMark);

    const scanCollar = new THREE.Mesh(new THREE.TorusGeometry(0.0125, 0.0020, 10, 36), mSteel);
    scanCollar.rotation.x = Math.PI / 2; scanCollar.position.set(0.021, 0.0568, -0.066);
    scannerModel.add(scanCollar);
    const scanBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.0104, 0.0108, 0.0075, 32), mScanBtn);
    scanBtn.position.set(0.021, 0.0608, -0.066); scannerModel.add(scanBtn);
    const scanIcon = new THREE.Mesh(new THREE.TorusGeometry(0.0048, 0.0010, 8, 24), mGlow);
    scanIcon.rotation.x = Math.PI / 2; scanIcon.position.set(0.021, 0.0649, -0.066);
    scannerModel.add(scanIcon);

    const modeCollar = new THREE.Mesh(new THREE.TorusGeometry(0.0090, 0.0016, 8, 32), mSteel);
    modeCollar.rotation.x = Math.PI / 2; modeCollar.position.set(0.060, 0.0566, -0.066);
    scannerModel.add(modeCollar);
    const modeBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.0074, 0.0078, 0.0065, 28), mModeBtn);
    modeBtn.position.set(0.060, 0.0602, -0.066); scannerModel.add(modeBtn);

    const lblScan = decalPlane('SCAN', 0.022, 0.0055, { cw: 256, ch: 64, size: 44, weight: 700 });
    lblScan.rotation.x = -Math.PI / 2; lblScan.position.set(0.021, 0.0558, -0.0878); scannerModel.add(lblScan);
    const lblMode = decalPlane('MODE', 0.022, 0.0055, { cw: 256, ch: 64, size: 44, weight: 700 });
    lblMode.rotation.x = -Math.PI / 2; lblMode.position.set(0.060, 0.0558, -0.0878); scannerModel.add(lblMode);

    for (let i = 0; i < 3; i++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.0018, 0.0042), mMatte);
      vent.position.set(0.056, 0.0557, -0.108 - i * 0.0072); scannerModel.add(vent);
    }
    for (const sx of [-1, 1]) for (const sz of [-0.126, 0.108]) addBolt(scannerModel, sx * 0.081, 0.0554, sz, 'y', 0.0034);
    addBolt(scannerModel, 0.081, 0.0554, -0.014, 'y', 0.0034);
    addBolt(scannerModel, -0.081, 0.0554, -0.014, 'y', 0.0034);

    // 4. Angled OLED display pod --------------------------------------------
    const pod = new THREE.Group();
    pod.position.set(0, 0.066, 0.028);
    pod.rotation.set(-0.88, -0.17, 0);
    scannerModel.add(pod);

    const podBack = roundedMesh(0.184, 0.110, 0.028, 0.020, mPolymer, 0.004);
    podBack.position.set(0, 0, -0.017); pod.add(podBack);
    const podFrame = roundedFrameMesh(0.194, 0.122, 0.018, 0.171, 0.0985, 0.011, 0.014, mAnod, 0.003);
    pod.add(podFrame);
    const podTrim = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.0036, 0.004), mCopper);
    podTrim.position.set(0, -0.0642, 0.004); pod.add(podTrim);
    const scannerScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.166, 0.0934), new THREE.MeshBasicMaterial({ map: scanTex, toneMapped: false, fog: false }));
    scannerScreen.position.set(0, 0, 0.0094); scannerScreen.renderOrder = 1; pod.add(scannerScreen);
    const screenGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.1705, 0.0980), mScreenGlass);
    screenGlass.position.set(0, 0, 0.0106); screenGlass.renderOrder = 2; pod.add(screenGlass);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) addBolt(pod, sx * 0.086, sy * 0.0515, 0.0090, 'z', 0.0032);

    // 5. Pistol grip with ribbed overmould, trigger & guard ------------------
    const gripGroup = new THREE.Group();
    gripGroup.position.set(0.004, -0.035, 0.064);
    gripGroup.rotation.x = -0.30;
    scannerModel.add(gripGroup);

    const grip = roundedMesh(0.058, 0.162, 0.064, 0.022, mRubber, 0.008);
    grip.position.set(0, -0.076, 0.012); gripGroup.add(grip);
    for (let i = 0; i < 5; i++) {
      const rib = roundedMesh(0.073, 0.011, 0.078, 0.0045, mPolymer, 0.0025);
      rib.position.set(0, -0.031 - i * 0.026, 0.012); gripGroup.add(rib);
    }
    const heel = roundedMesh(0.060, 0.070, 0.008, 0.012, mTitan, 0.003);
    heel.rotation.x = -Math.PI / 2; heel.position.set(0, -0.166, 0.012); gripGroup.add(heel);
    addBolt(gripGroup, 0.0365, -0.018, 0.012, 'x', 0.0038);
    addBolt(gripGroup, -0.0365, -0.018, 0.012, '-x', 0.0038);

    const guardCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.004, -0.040, 0.030),
      new THREE.Vector3(0.004, -0.068, -0.006),
      new THREE.Vector3(0.004, -0.102, -0.002),
      new THREE.Vector3(0.004, -0.112, 0.030),
      new THREE.Vector3(0.004, -0.100, 0.056)
    ], false, 'centripetal');
    scannerModel.add(new THREE.Mesh(new THREE.TubeGeometry(guardCurve, 28, 0.0052, 10, false), mTitan));
    const trigCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.004, -0.044, 0.034),
      new THREE.Vector3(0.004, -0.064, 0.027),
      new THREE.Vector3(0.004, -0.083, 0.031)
    ], false, 'centripetal');
    scannerModel.add(new THREE.Mesh(new THREE.TubeGeometry(trigCurve, 14, 0.0048, 10, false), mCopper));

    // 6. Forward optical head: tapered collar, bezel, emitters & lens --------
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.064, 0.054, 44, 1), mAnod);
    collar.rotation.x = Math.PI / 2; collar.position.set(0, 0.003, -0.180); scannerModel.add(collar);
    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.0648, 0.0046, 12, 56), mCopper);
    collarRing.position.set(0, 0.003, -0.2045); scannerModel.add(collarRing);
    const collarGroove = new THREE.Mesh(new THREE.TorusGeometry(0.0688, 0.0022, 8, 56), mTitan);
    collarGroove.position.set(0, 0.003, -0.186); scannerModel.add(collarGroove);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0615, 0.0655, 0.042, 44, 1), mAnod);
    barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.003, -0.2245); scannerModel.add(barrel);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.0555, 0.0072, 16, 72), mTitan);
    bezel.position.set(0, 0.003, -0.2448); scannerModel.add(bezel);
    const gasket = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.0032, 10, 56), mRubber);
    gasket.position.set(0, 0.003, -0.2495); scannerModel.add(gasket);

    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.0385, 56), new THREE.MeshBasicMaterial({ map: irisTex, toneMapped: false, fog: false }));
    iris.position.set(0, 0.003, -0.2460); scannerModel.add(iris);

    const emitterRing = new THREE.Mesh(new THREE.TorusGeometry(0.0305, 0.0028, 10, 56), mGlow);
    emitterRing.position.set(0, 0.003, -0.2490); emitterRing.userData.baseScale = 1;
    scannerModel.add(emitterRing); scannerRingParts.push(emitterRing);
    const emitterInner = new THREE.Mesh(new THREE.TorusGeometry(0.0180, 0.0018, 10, 48), mGlowDim);
    emitterInner.position.set(0, 0.003, -0.2505); emitterInner.userData.baseScale = 1;
    scannerModel.add(emitterInner); scannerRingParts.push(emitterInner);

    const coreGlow = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 20, 14), mGlow);
    coreGlow.position.set(0, 0.003, -0.2515); coreGlow.userData.baseScale = 1;
    scannerModel.add(coreGlow); scannerRingParts.push(coreGlow);

    const lensDome = new THREE.Mesh(new THREE.SphereGeometry(0.037, 40, 24), mLens);
    lensDome.scale.set(1, 1, 0.50); lensDome.position.set(0, 0.003, -0.2465); lensDome.renderOrder = 3;
    scannerModel.add(lensDome);

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloMap, color: 0xffffff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, toneMapped: false, fog: false }));
    halo.position.set(0, 0.003, -0.268);
    halo.scale.set(0.105, 0.105, 1);
    halo.renderOrder = 4;
    halo.userData.baseScale = 0.105;
    scannerModel.add(halo); scannerRingParts.push(halo);
    scannerModel.userData.haloMat = halo.material;

    // 7. Top sensor bridge with twin rangefinder optics ----------------------
    const bridge = roundedMesh(0.088, 0.056, 0.018, 0.008, mTitan, 0.003);
    bridge.rotation.x = -Math.PI / 2; bridge.position.set(0, 0.074, -0.190);
    scannerModel.add(bridge);
    const bridgeDecal = decalPlane('LiDAR · 940nm', 0.050, 0.0060, { cw: 384, ch: 56, size: 34, weight: 700, color: 'rgba(210,232,226,0.82)' });
    bridgeDecal.rotation.x = -Math.PI / 2; bridgeDecal.position.set(0, 0.0863, -0.186);
    scannerModel.add(bridgeDecal);
    for (const sx of [-1, 1]) {
      const podBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0115, 0.024, 28), mAnod);
      podBarrel.rotation.x = Math.PI / 2; podBarrel.position.set(sx * 0.025, 0.074, -0.218); scannerModel.add(podBarrel);
      const podLip = new THREE.Mesh(new THREE.TorusGeometry(0.0092, 0.0016, 8, 32), mCopper);
      podLip.position.set(sx * 0.025, 0.074, -0.2302); scannerModel.add(podLip);
      const podLens = new THREE.Mesh(new THREE.CircleGeometry(0.0064, 28), sx < 0 ? mSensorBlue : mAmber);
      podLens.rotation.y = Math.PI; podLens.position.set(sx * 0.025, 0.074, -0.2306); scannerModel.add(podLens);
    }

    scannerModel.position.set(0.268, -0.156, -0.60);
    scannerModel.rotation.set(0.05, 0.32, -0.03);
    scannerModel.scale.setScalar(0.68);
    scannerModel.visible = true;
    weaponRig.add(scannerModel);
  })();

  function wrapCanvasText(g, text, maxW, maxLines) {
    const words = text.split(' '), lines = []; let cur = '';
    for (let i = 0; i < words.length; i++) {
      const test = cur ? cur + ' ' + words[i] : words[i];
      if (g.measureText(test).width > maxW && cur) {
        lines.push(cur); cur = words[i];
        if (lines.length >= maxLines) { cur = ''; break; }
      } else cur = test;
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    return lines;
  }
  function fitCanvasText(g, text, maxW) {
    if (g.measureText(text).width <= maxW) return text;
    while (text.length > 4 && g.measureText(text + '…').width > maxW) text = text.slice(0, -1);
    return text + '…';
  }
  function scanRoundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }
  function drawScannerScreen(time, liveDist) {
    const g = scanCtx, W = 640, H = 360, T = time || 0;
    const cyan = '#7ff7e6', cyanDim = '#42b8ad', amber = '#ffc36b', red = '#ff9494', white = '#effffb', muted = '#7da29c';
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1; g.shadowBlur = 0; g.shadowColor = 'transparent'; g.lineCap = 'butt'; g.setLineDash([]);

    // deep instrument-glass backdrop
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#051d19'); bg.addColorStop(0.55, '#03120f'); bg.addColorStop(1, '#020b0b');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const bloom = g.createRadialGradient(W * 0.2, H * 0.24, 10, W * 0.2, H * 0.24, W * 0.72);
    bloom.addColorStop(0, 'rgba(36,205,180,0.20)'); bloom.addColorStop(0.6, 'rgba(18,100,96,0.08)'); bloom.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = bloom; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(110,231,200,0.055)'; g.lineWidth = 1;
    for (let x = 20; x < W; x += 32) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
    for (let y = 20; y < H; y += 32) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
    const sweepY = ((T * 46) % (H + 120)) - 60;
    const road = g.createLinearGradient(0, sweepY - 44, 0, sweepY + 12);
    road.addColorStop(0, 'rgba(110,231,190,0)'); road.addColorStop(1, 'rgba(110,231,190,0.07)');
    g.fillStyle = road; g.fillRect(0, sweepY - 44, W, 56);

    // header: reticle brand mark + live status pill
    g.strokeStyle = cyan; g.lineWidth = 2.4;
    g.beginPath(); g.arc(31, 31, 11, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(31, 31, 5, 0, Math.PI * 2); g.stroke();
    g.fillStyle = cyan; g.beginPath(); g.arc(31, 31, 2, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(31, 11); g.lineTo(31, 17); g.moveTo(31, 45); g.lineTo(31, 51);
    g.moveTo(11, 31); g.lineTo(17, 31); g.moveTo(45, 31); g.lineTo(51, 31); g.stroke();
    g.textBaseline = 'middle'; g.textAlign = 'left';
    g.fillStyle = white; g.font = "800 21px 'Inter', system-ui, sans-serif";
    g.fillText('BIO-SCANNER', 60, 25);
    g.fillStyle = cyan; g.font = "700 15px 'Consolas', monospace";
    g.fillText('MK.IV', 221, 26);
    g.fillStyle = muted; g.font = "600 12px 'Consolas', monospace";
    g.fillText('AERIS FIELD SPECTROMETRY', 60, 43);

    let status = 'STANDBY', statusCol = cyanDim, analyzing = false;
    if (focus) {
      if (focus.scanT < 1) { status = 'ANALYZING ' + Math.round(focus.scanT * 100) + '%'; statusCol = amber; analyzing = true; }
      else { status = focus.mode === 'fps' ? 'TRACKING LIVE' : 'LOCKED'; statusCol = cyan; }
    } else if (scanFailT > 0) { status = 'NO MATCH'; statusCol = red; }
    else if (scanAnim > 0.05) { status = 'SCANNING'; statusCol = amber; }
    g.font = "700 16px 'Consolas', monospace";
    const stW = g.measureText(status).width + 44, stX = W - 22 - stW, stY = 17;
    g.fillStyle = 'rgba(8,34,32,0.72)'; g.strokeStyle = statusCol + '88'; g.lineWidth = 1.5;
    scanRoundRect(g, stX, stY, stW, 29, 15); g.fill(); g.stroke();
    const blink = analyzing ? (0.55 + 0.45 * Math.abs(Math.sin(T * 5))) : (focus ? 0.72 + 0.28 * Math.abs(Math.sin(T * 2.4)) : 1);
    g.globalAlpha = blink; g.fillStyle = statusCol; g.beginPath(); g.arc(stX + 15, stY + 14.5, 4.2, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    g.fillStyle = statusCol; g.textAlign = 'left'; g.fillText(status, stX + 27, stY + 15.5);
    g.strokeStyle = 'rgba(127,247,230,0.28)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(22, 58.5); g.lineTo(W - 22, 58.5); g.stroke();

    if (focus) {
      const d = focus.spec.data;
      // specimen card panel
      g.fillStyle = 'rgba(10,36,34,0.62)'; g.strokeStyle = 'rgba(127,247,230,0.16)'; g.lineWidth = 1.2;
      scanRoundRect(g, 22, 68, 596, 236, 12); g.fill(); g.stroke();
      g.fillStyle = statusCol; scanRoundRect(g, 22, 86, 4, 62, 2); g.fill();

      // taxonomy chips + ID
      g.font = "700 15px 'Consolas', monospace"; g.textAlign = 'left';
      const chip1 = (d.kind || 'SPECIMEN').toUpperCase(), chip2 = (d.group || '').toUpperCase();
      g.fillStyle = 'rgba(127,247,230,0.15)'; g.strokeStyle = 'rgba(127,247,230,0.45)'; g.lineWidth = 1.2;
      let cx = 40; const cy = 78;
      const w1 = g.measureText(chip1).width + 22;
      scanRoundRect(g, cx, cy, w1, 25, 6); g.fill(); g.stroke(); g.fillStyle = cyan; g.fillText(chip1, cx + 11, cy + 13.5);
      cx += w1 + 8;
      if (chip2) {
        const w2 = Math.min(214, g.measureText(chip2).width + 22);
        scanRoundRect(g, cx, cy, w2, 25, 6); g.fill(); g.stroke(); g.fillStyle = cyan;
        g.fillText(fitCanvasText(g, chip2, w2 - 22), cx + 11, cy + 13.5);
      }
      g.textAlign = 'right'; g.fillStyle = muted; g.font = "700 14px 'Consolas', monospace";
      g.fillText('ID #' + ('00' + focus.spec.id).slice(-3), 600, 91);
      g.textAlign = 'left';

      // common name: fit up to two balanced lines inside the left column
      let fs = 38, lines;
      do {
        g.font = "800 " + fs + "px 'Inter', system-ui, sans-serif";
        lines = wrapCanvasText(g, d.common, 344, 2);
        if (lines.length < 2) break;
        if (g.measureText(lines[0]).width <= 344 && g.measureText(lines[1]).width <= 344) break;
        fs -= 2;
      } while (fs > 22);
      g.fillStyle = white;
      let ly = 128;
      for (const ln of lines) { g.fillText(ln, 40, ly); ly += fs + 3; }
      const sciY = lines.length === 1 ? 178 : 128 + fs + 3 + 26;
      g.fillStyle = cyan; g.font = "italic 700 21px 'Inter', system-ui, sans-serif";
      g.fillText(fitCanvasText(g, d.sci, 344), 40, sciY);
      g.fillStyle = muted; g.font = "600 14px 'Consolas', monospace";
      g.fillText(fitCanvasText(g, (d.family || 'CAMPUS SPECIMEN').toUpperCase(), 344), 40, sciY + 27);

      // analysis progress
      const prog = Math.max(0.02, focus.scanT);
      g.fillStyle = muted; g.font = "700 13px 'Consolas', monospace";
      g.fillText(focus.locked ? 'ANALYSIS COMPLETE' : 'ANALYZING SPECIMEN', 40, 262);
      g.textAlign = 'right'; g.fillStyle = statusCol; g.fillText(Math.round(prog * 100) + '%', 388, 262); g.textAlign = 'left';
      g.fillStyle = 'rgba(255,255,255,0.09)'; scanRoundRect(g, 40, 272, 348, 8, 4); g.fill();
      g.fillStyle = focus.locked ? cyan : amber; scanRoundRect(g, 40, 272, Math.max(8, 348 * prog), 8, 4); g.fill();

      // right-hand tracking aperture
      const rx = 508, ry = 158, rr = 58;
      g.fillStyle = 'rgba(4,22,22,0.78)'; g.beginPath(); g.arc(rx, ry, rr + 9, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(127,247,230,0.22)'; g.lineWidth = 1.5;
      g.beginPath(); g.arc(rx, ry, rr, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(127,247,230,0.12)';
      g.beginPath(); g.arc(rx, ry, rr * 0.66, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(rx, ry, rr * 0.33, 0, Math.PI * 2); g.stroke();
      g.setLineDash([4, 6]); g.beginPath(); g.arc(rx, ry, rr + 5, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      g.strokeStyle = 'rgba(127,247,230,0.24)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(rx - rr - 7, ry); g.lineTo(rx - rr + 8, ry); g.moveTo(rx + rr - 8, ry); g.lineTo(rx + rr + 7, ry);
      g.moveTo(rx, ry - rr - 7); g.lineTo(rx, ry - rr + 8); g.moveTo(rx, ry + rr - 8); g.lineTo(rx, ry + rr + 7); g.stroke();
      g.strokeStyle = statusCol + 'cc'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.arc(rx, ry, rr - 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog); g.stroke(); g.lineCap = 'butt';
      if (!focus.locked) {
        const sa = T * 2.4;
        g.strokeStyle = 'rgba(255,195,107,0.55)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.cos(sa) * (rr - 9), ry + Math.sin(sa) * (rr - 9)); g.stroke();
        g.font = "800 40px 'Consolas', monospace"; g.textAlign = 'center'; g.fillStyle = amber;
        g.fillText(Math.round(focus.scanT * 100) + '%', rx, ry - 2);
        g.font = "700 12px 'Consolas', monospace"; g.fillText('ANALYZING', rx, ry + 31);
      } else {
        const pr = 22 + 2 * Math.sin(T * 4.5);
        g.strokeStyle = cyan; g.lineWidth = 3.5; g.beginPath(); g.arc(rx, ry, pr, 0, Math.PI * 2); g.stroke();
        g.fillStyle = cyan; g.beginPath(); g.arc(rx, ry, 17, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#04201d'; g.beginPath(); g.arc(rx, ry, 11, 0, Math.PI * 2); g.fill();
        g.fillStyle = cyan; g.beginPath(); g.arc(rx, ry, 6.5, 0, Math.PI * 2); g.fill();
        g.font = "800 22px 'Consolas', monospace"; g.textAlign = 'center'; g.fillStyle = cyan;
        g.fillText('LOCKED', rx, 262);
      }
      g.textAlign = 'left';
      // footer strip
      g.fillStyle = 'rgba(6,26,24,0.85)'; g.fillRect(0, 316, W, 44);
      g.strokeStyle = 'rgba(127,247,230,0.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 316.5); g.lineTo(W, 316.5); g.stroke();
      g.font = "700 15px 'Consolas', monospace"; g.fillStyle = cyan;
      const distTxt = (liveDist && liveDist > 0) ? ('RANGE ' + liveDist.toFixed(liveDist < 10 ? 1 : 0) + ' m') : 'RANGE TRACKING';
      g.fillText(distTxt + '  ·  ' + (focus.spec.mover ? 'MOVING' : 'STATIONARY'), 24, 339);
      g.textAlign = 'right'; g.fillStyle = muted; g.fillText('BIO-SCANNER // [1] ACTIVE', W - 24, 339); g.textAlign = 'left';
    } else {
      // idle / scanning / no-match state
      g.fillStyle = scanFailT > 0 ? red : amber; g.font = "700 15px 'Consolas', monospace";
      g.fillText(scanFailT > 0 ? '● SIGNAL LOST' : '● OPTICAL BIO-SENSOR ONLINE', 26, 86);
      g.fillStyle = scanFailT > 0 ? '#ffd6d6' : white; g.font = "800 36px 'Inter', system-ui, sans-serif";
      g.fillText(scanFailT > 0 ? 'NO SPECIMEN' : 'AIM · CLICK · SCAN', 24, 134);
      g.fillStyle = muted; g.font = "500 18px 'Inter', system-ui, sans-serif";
      g.fillText(scanFailT > 0 ? 'Centre a plant or animal in the reticle, then click.' : 'Lock onto flora, fauna or a microhabitat.', 26, 172);
      g.fillText(scanFailT > 0 ? 'Nothing to analyse at this bearing.' : 'Click the locked specimen again to release.', 26, 196);

      // live spectral channel
      g.fillStyle = 'rgba(10,36,34,0.58)'; g.strokeStyle = 'rgba(127,247,230,0.16)'; g.lineWidth = 1.2;
      scanRoundRect(g, 24, 222, 402, 76, 8); g.fill(); g.stroke();
      g.fillStyle = muted; g.font = "700 11px 'Consolas', monospace";
      g.fillText('LIVE SPECTRAL CHANNEL · 940 nm', 36, 238);
      for (let i = 0; i < 44; i++) {
        const ph = i * 0.55;
        const amp = 0.36 + 0.30 * Math.sin(T * 2.3 + ph * 1.7) + 0.20 * Math.sin(T * 4.1 + ph * 0.6) + 0.14 * Math.sin(ph * 2.2);
        const bh = Math.max(3, Math.min(42, 6 + amp * 26 + (i % 7 === 0 ? 7 : 0)));
        const gr = g.createLinearGradient(0, 286 - bh, 0, 287);
        gr.addColorStop(0, i % 9 === 4 ? amber : cyan); gr.addColorStop(1, 'rgba(46,160,148,0.22)');
        g.fillStyle = gr; g.fillRect(36 + i * 8.4, 287 - bh, 4.2, bh);
      }

      // passive sweep aperture
      const rx = 528, ry = 148, rr = 52;
      g.fillStyle = 'rgba(4,22,22,0.72)'; g.beginPath(); g.arc(rx, ry, rr + 8, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(127,247,230,0.22)'; g.lineWidth = 1.5;
      for (const r of [rr, rr * 0.66, rr * 0.33]) { g.beginPath(); g.arc(rx, ry, r, 0, Math.PI * 2); g.stroke(); }
      g.strokeStyle = 'rgba(127,247,230,0.14)';
      g.beginPath(); g.moveTo(rx - rr, ry); g.lineTo(rx + rr, ry); g.moveTo(rx, ry - rr); g.lineTo(rx, ry + rr); g.stroke();
      const a = T * 1.9;
      for (let k = 0; k < 5; k++) {
        g.strokeStyle = 'rgba(127,247,230,' + (0.05 + k * 0.055).toFixed(3) + ')'; g.lineWidth = 5 - k * 0.6;
        g.beginPath(); g.arc(rx, ry, rr - 4, a - (k + 1) * 0.10, a - k * 0.10); g.stroke();
      }
      g.strokeStyle = 'rgba(127,247,230,0.7)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.cos(a) * (rr - 3), ry + Math.sin(a) * (rr - 3)); g.stroke();
      const blips = [[0.26, 0.9], [0.6, 0.72], [0.82, 0.45]];
      for (const [ang, rad] of blips) {
        const bx = rx + Math.cos(ang) * rr * rad, by = ry + Math.sin(ang) * rr * rad;
        g.fillStyle = amber; g.beginPath(); g.arc(bx, by, 3, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(255,195,107,0.42)'; g.lineWidth = 1.5; g.beginPath(); g.arc(bx, by, 6.5, 0, Math.PI * 2); g.stroke();
      }
      g.fillStyle = muted; g.font = "700 11px 'Consolas', monospace"; g.textAlign = 'center';
      g.fillText('PASSIVE SWEEP', rx, 224); g.textAlign = 'left';

      // footer
      g.fillStyle = 'rgba(6,26,24,0.85)'; g.fillRect(0, 316, W, 44);
      g.strokeStyle = 'rgba(127,247,230,0.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 316.5); g.lineTo(W, 316.5); g.stroke();
      g.font = "700 15px 'Consolas', monospace"; g.fillStyle = cyan;
      g.fillText('● READY  ·  RANGE 64 m  ·  WIDE', 24, 339);
      g.textAlign = 'right'; g.fillStyle = muted; g.fillText('BAT 92%  ·  [1] ACTIVE', W - 24, 339); g.textAlign = 'left';
    }
    // viewfinder corner brackets
    g.strokeStyle = 'rgba(127,247,230,0.5)'; g.lineWidth = 2;
    const c0 = 9, c1 = 22, c2 = W - 9, c3 = W - 22, c4 = H - 9, c5 = H - 22;
    g.beginPath();
    g.moveTo(c0, c1); g.lineTo(c0, c0); g.lineTo(c1, c0);
    g.moveTo(c3, c0); g.lineTo(c2, c0); g.lineTo(c2, c1);
    g.moveTo(c0, c5); g.lineTo(c0, c4); g.lineTo(c1, c4);
    g.moveTo(c3, c4); g.lineTo(c2, c4); g.lineTo(c2, c5);
    g.stroke();
    scanTex.needsUpdate = true;
  }
  drawScannerScreen(0);


  // ---- WebAudio feedback for the bio-scanner -----------------------------
  function scannerBeep(kind) {
    if (soundMuted) return;
    try { ensureAudio(); } catch (err) { return; }
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    g.gain.setValueAtTime(0.0001, t0);
    if (kind === 'lock') {
      o.type = 'sine'; o.frequency.setValueAtTime(880, t0); o.frequency.setValueAtTime(1318.5, t0 + 0.075);
      g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
      o.start(t0); o.stop(t0 + 0.28);
    } else if (kind === 'miss') {
      o.type = 'sawtooth'; o.frequency.setValueAtTime(260, t0); o.frequency.exponentialRampToValueAtTime(110, t0 + 0.18);
      g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
      o.start(t0); o.stop(t0 + 0.24);
    } else {
      o.type = 'triangle'; o.frequency.setValueAtTime(540, t0); o.frequency.exponentialRampToValueAtTime(980, t0 + 0.16);
      g.gain.exponentialRampToValueAtTime(0.09, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
      o.start(t0); o.stop(t0 + 0.22);
    }
  }

  // ---- Projected-sphere specimen picking ---------------------------------
  function specLivePos(spec, out) {
    return spec.getPos ? out.copy(spec.getPos()) : out.copy(spec.pos);
  }
  function pickSpecimen(nx, ny, padPx) {
    const w = container.clientWidth || window.innerWidth, h = container.clientHeight || window.innerHeight;
    const fovK = (h * 0.5) / Math.tan(camera.fov * 0.5 * (Math.PI / 180));
    camera.updateMatrixWorld();
    const px = (nx * 0.5 + 0.5) * w, py = (-ny * 0.5 + 0.5) * h;
    let best = null, bestScore = 1e9, bestDist = 0;
    for (let i = 0; i < SPECIMENS.length; i++) {
      const spec = SPECIMENS[i];
      specLivePos(spec, _probe);
      _mv.copy(_probe).applyMatrix4(camera.matrixWorldInverse);
      const dist = _mv.length();
      if (_mv.z > -0.2 || dist < 0.05) continue;
      _clip.copy(_probe).project(camera);
      if (_clip.x < -1.25 || _clip.x > 1.25 || _clip.y < -1.25 || _clip.y > 1.25) continue;
      const sx = (_clip.x * 0.5 + 0.5) * w, sy = (-_clip.y * 0.5 + 0.5) * h;
      let rpx = (spec.radius / dist) * fovK;
      if (rpx < padPx) rpx = padPx;
      if (rpx > 300) rpx = 300;
      const dx = px - sx, dy = py - sy, d2 = dx * dx + dy * dy;
      if (d2 > rpx * rpx) continue;
      // Fauna (movers) get a small bias so fluttering wings & hopping frogs are easier to catch.
      const score = Math.sqrt(d2) / rpx + dist * 0.0025 - (spec.mover ? 0.12 : 0);
      if (score < bestScore) { bestScore = score; best = spec; bestDist = dist; }
    }
    return best ? { spec: best, dist: bestDist } : null;
  }

  // ---- Dossier panel ------------------------------------------------------
  function fillSpecPanel(spec) {
    const d = spec.data;
    scanEls.kind.textContent = d.kind; scanEls.kind.setAttribute('style', KIND_STYLE[d.kind] || KIND_STYLE.FLORA);
    scanEls.group.textContent = d.group;
    scanEls.status.textContent = d.status; scanEls.status.setAttribute('style', TONE_STYLE[d.tone] || TONE_STYLE.ok);
    scanEls.id.textContent = 'SPECIMEN #' + String(spec.id).padStart(3, '0');
    scanEls.common.textContent = d.common;
    scanEls.sci.textContent = d.sci;
    scanEls.family.textContent = d.family;
    scanEls.desc.textContent = d.desc;
    scanEls.native.textContent = d.native;
    scanEls.size.textContent = d.size;
    scanEls.habitat.textContent = d.habitat;
    scanEls.roleLabel.textContent = d.roleLabel || 'Ecological role';
    scanEls.role.textContent = d.role;
    scanEls.behavior.textContent = d.behavior;
    scanEls.fact.textContent = d.fact;
    if (typeof puppyFillDossierExtras === 'function') puppyFillDossierExtras(spec);
    scanEls.hint.textContent = focus.mode === 'fps' ? 'F unlocks mouse for dossier · WASD walks lock · Click again or [1–4] releases · Esc exits FPS' : 'Drag to orbit · Scroll to zoom · Click again or Esc releases';
    scanEls.live.textContent = 'BIO-SCANNER · ANALYZING 0%';
    scanEls.progress.style.width = '0%';
    scanEls.telemetry.textContent = '';
    scanEls.scroll.scrollTop = 0;
  }
  function showToast(msg, tone) {
    scanToast.textContent = msg;
    scanToast.style.borderColor = tone === 'warn' ? 'rgba(252,211,77,.55)' : (tone === 'ok' ? 'rgba(110,231,183,.55)' : 'rgba(255,255,255,.22)');
    scanToast.style.color = tone === 'warn' ? '#fde68a' : (tone === 'ok' ? '#a7f3d0' : '#e2e8f0');
    scanToast.classList.remove('hidden');
    scanToast.classList.remove('toast-in'); void scanToast.offsetWidth; scanToast.classList.add('toast-in');
    toastT = 2.4;
  }

  function computeOrbitOffset(spec, live, from) {
    const d = clampN(spec.viewSize * 1.55, 2.3, 17);
    let dx = from.x - live.x, dz = from.z - live.z, hl = Math.hypot(dx, dz);
    if (hl < 0.05) { dx = 0.55; dz = 1; hl = Math.hypot(dx, dz); }
    const elev = clampN(0.34 + spec.radius * 0.05, 0.34, 0.56);
    const horiz = Math.sqrt(Math.max(0.1, 1 - Math.sin(elev) * Math.sin(elev)));
    return new THREE.Vector3(dx / hl * horiz * d, Math.sin(elev) * d, dz / hl * horiz * d);
  }

  function focusSpecimen(spec, mode) {
    if (!spec) return;
    if (spec.key === 'puppy') puppyCelebrate();
    const live = specLivePos(spec, _live);
    if (mode === 'orbit' && camAnim) camAnim = null;
    const next = {
      spec: spec, mode: mode, t: 0, dur: mode === 'orbit' ? 0.95 : 0.45, scanT: 0, locked: false,
      lastPos: live.clone(), oStartPos: camera.position.clone(), oStartTgt: orbitControls.target.clone(), oOffset: null
    };
    if (mode === 'orbit') {
      next.oOffset = computeOrbitOffset(spec, live, camera.position);
      const d = next.oOffset.length();
      orbitControls.minDistance = Math.min(baseMinDistance, Math.max(0.65, d * 0.42));
    } else {
      orbitControls.minDistance = baseMinDistance;
    }
    focus = next;
    window.__vivariumScannerFocused = (next.mode === 'fps');
    scanFailT = 0;
    scanReticle.dataset.state = 'scanning';
    scanReticleTag.textContent = 'ANALYZING 0%';
    scanReticle.classList.remove('hidden');
    scanReticle.style.opacity = '1';
    scanPanel.classList.remove('hidden');
    scanPanel.classList.remove('spec-in'); void scanPanel.offsetWidth; scanPanel.classList.add('spec-in');
    fillSpecPanel(spec);
    screenDirty = true;
    hoverSpec = null;
    scanTip.classList.add('hidden');
    scannerBeep('scan');
  }

  function releaseFocus() {
    if (!focus) return;
    if (focus.mode === 'orbit') orbitControls.minDistance = baseMinDistance;
    focus = null;
    window.__vivariumScannerFocused = false;
    scanPanel.classList.add('hidden');
    scanReticle.classList.add('hidden');
    scanFailT = 0; screenDirty = true;
    renderer.domElement.style.cursor = '';
  }

  function onScanComplete() {
    if (!focus) return;
    focus.locked = true;
    scanEls.live.textContent = focus.mode === 'fps' ? 'BIO-SCANNER · TRACKING LIVE' : 'BIO-SCANNER · TARGET LOCKED';
    scanEls.progress.style.width = '100%';
    scanReticle.dataset.state = 'locked';
    scanReticleTag.textContent = '';
    scannerBeep('lock');
    screenDirty = true;
    if (focus.mode === 'fps') showToast('LOCKED · ' + focus.spec.label, 'ok');
  }

  function scannerMiss(msg) {
    if (focus && focus.mode === 'fps') {
      focus = null; window.__vivariumScannerFocused = false; scanPanel.classList.add('hidden'); scanReticle.classList.add('hidden');
    }
    scanFailT = 1.3; screenDirty = true;
    scannerBeep('miss');
    showToast(msg, 'warn');
  }
  // Called from the patched fireWeapon() when the Bio-Scanner is equipped.
  function scannerFire() {
    if (fireCooldown > 0) return;
    fireCooldown = 0.42; recoilOffset = 0.05; scanAnim = 1;
    // Clicking again while scanner-locked releases the lock (switch targets by releasing first).
    if (focus && focus.mode === 'fps') {
      const unlocked = focus.spec.label;
      releaseFocus();
      scanFailT = 0; screenDirty = true;
      scannerBeep('scan');
      showToast('LOCK RELEASED · ' + unlocked, 'ok');
      return;
    }
    const hit = pickSpecimen(0, 0, 30);
    if (!hit) { scannerMiss('No flora or fauna under the reticle — centre a target and click'); return; }
    if (hit.dist > SCAN_RANGE) { scannerMiss('Target is ' + hit.dist.toFixed(0) + ' m away — Bio-Scanner range is ' + SCAN_RANGE + ' m'); return; }
    scanFailT = 0;
    focusSpecimen(hit.spec, 'fps');
  }

  // ---- Per-frame focus follow, reticle, tooltip & scanner screen ---------
  function updateSpecimenFocus(dt, time) {
    if (scanAnim > 0) scanAnim = Math.max(0, scanAnim - dt * 2.6);
    if (scanFailT > 0) { scanFailT = Math.max(0, scanFailT - dt); if (scanFailT === 0) screenDirty = true; }
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) scanToast.classList.add('hidden'); }

    // Puppy Lab is an isolated view: no specimen picking, tooltips or reticles over it.
    if (typeof puppyLabIsOpen === 'function' && puppyLabIsOpen()) {
      if (focus) releaseFocus();
      if (!scanTip.classList.contains('hidden')) scanTip.classList.add('hidden');
      hoverSpec = null;
      if (renderer.domElement.style.cursor) renderer.domElement.style.cursor = '';
      return;
    }

    if (focus) {
      if (focus.mode === 'orbit' && isFPS) releaseFocus();
      else if (focus.mode === 'fps' && !isFPS) releaseFocus();
    }
    let live = null;
    if (focus) {
      const spec = focus.spec;
      live = specLivePos(spec, _live);
      if (focus.scanT < 1) {
        focus.scanT = Math.min(1, focus.scanT + dt / 0.6);
        const pct = Math.round(focus.scanT * 100);
        scanEls.progress.style.width = pct + '%';
        scanEls.live.textContent = 'BIO-SCANNER · ANALYZING ' + pct + '%';
        scanReticleTag.textContent = 'ANALYZING ' + pct + '%';
        screenDirty = true;
        if (focus.scanT >= 1) onScanComplete();
      }
      if (focus.mode === 'orbit') {
        if (focus.t < 1) {
          focus.t = Math.min(1, focus.t + dt / focus.dur);
          const e = 1 - Math.pow(1 - focus.t, 3);
          _desired.copy(live).add(focus.oOffset);
          camera.position.lerpVectors(focus.oStartPos, _desired, e);
          orbitControls.target.lerpVectors(focus.oStartTgt, live, e);
        } else {
          _delta.copy(live).sub(focus.lastPos);
          camera.position.add(_delta);
          orbitControls.target.copy(live);
        }
        camera.lookAt(orbitControls.target);
      } else {
        // FPS scanner aim-lock: steer yaw/pitch onto the live specimen
        _fwd.copy(live).sub(camera.position);
        const len = _fwd.length();
        if (len > 95) { showToast('Target out of tracking range', 'warn'); releaseFocus(); }
        else {
          _fwd.multiplyScalar(1 / Math.max(0.001, len));
          const yawT = Math.atan2(-_fwd.x, -_fwd.z);
          const pitchT = clampN(Math.asin(clampN(_fwd.y, -1, 1)), -1.42, 1.42);
          focus.t = Math.min(1, focus.t + dt / focus.dur);
          const k = 1 - Math.exp(-dt * lerp(8, 36, focus.t));
          player.yaw = lerpAngle(player.yaw, yawT, k);
          player.pitch = lerp(player.pitch, pitchT, k);
          updateFPSCameraOrientation();
        }
      }
      if (focus) focus.lastPos.copy(live);
    }

    // Reticle brackets + telemetry
    if (focus) {
      const spec = focus.spec;
      const w = container.clientWidth || window.innerWidth, h = container.clientHeight || window.innerHeight;
      camera.updateMatrixWorld();
      _mv.copy(live).applyMatrix4(camera.matrixWorldInverse);
      const dist = _mv.length();
      _clip.copy(live).project(camera);
      const onScreen = _mv.z < -0.05 && _clip.x > -1.08 && _clip.x < 1.08 && _clip.y > -1.08 && _clip.y < 1.08;
      if (onScreen) {
        const fovK = (h * 0.5) / Math.tan(camera.fov * 0.5 * (Math.PI / 180));
        let rpx = (spec.radius / Math.max(0.25, dist)) * fovK;
        rpx = clampN(rpx, 30, Math.min(w, h) * 0.42);
        scanReticle.style.width = (rpx * 2).toFixed(1) + 'px';
        scanReticle.style.height = (rpx * 2).toFixed(1) + 'px';
        scanReticle.style.left = ((_clip.x * 0.5 + 0.5) * w).toFixed(1) + 'px';
        scanReticle.style.top = ((-_clip.y * 0.5 + 0.5) * h).toFixed(1) + 'px';
        if (scanReticle.classList.contains('hidden')) scanReticle.classList.remove('hidden');
        scanReticle.style.opacity = '1';
      } else {
        scanReticle.style.opacity = '0';
      }
      telemetryAcc += dt;
      if (telemetryAcc > 0.12) {
        telemetryAcc = 0;
        scanEls.telemetry.textContent = 'RANGE ' + dist.toFixed(dist < 10 ? 1 : 0) + ' m · ' + (spec.mover ? 'MOVING' : 'STATIONARY');
      }
    }

    // Scanner viewmodel pulse + screen
    if (scannerModel.visible) {
      const pulse = 1 + 0.15 * scanAnim + 0.032 * Math.sin(time * 8.5);
      for (let i = 0; i < scannerRingParts.length; i++) {
        const part = scannerRingParts[i];
        part.scale.setScalar(pulse * (part.userData.baseScale || 1));
      }
      const haloMat = scannerModel.userData.haloMat;
      if (haloMat) haloMat.opacity = 0.46 + 0.07 * Math.sin(time * 2.1) + 0.28 * scanAnim;
      screenAcc += dt;
      if (screenDirty || screenAcc > 0.085) {
        screenAcc = 0; screenDirty = false;
        drawScannerScreen(time, live ? live.distanceTo(camera.position) : 0);
      }
    }

    // Aim / hover preview + tooltip
    let cand = null, candScan = false, candRelease = false;
    if (isFPS) {
      if (currentWeapon === 'scanner' && pointerLocked) {
        const hit = pickSpecimen(0, 0, 30);
        if (hit && hit.dist <= SCAN_RANGE) {
          cand = hit.spec; candScan = true;
          candRelease = !!(focus && focus.mode === 'fps' && focus.spec === hit.spec);
          // While locked onto a different specimen, don't preview overlapping targets.
          if (focus && focus.mode === 'fps' && !candRelease) cand = null;
        }
      }
    } else if (hoverActive && pdId < 0) {
      const hit = pickSpecimen(hoverNdc.x, hoverNdc.y, 15);
      if (hit) {
        cand = hit.spec;
        // Hovering the already-focused specimen offers the click-again unlock.
        candRelease = !!(focus && focus.mode === 'orbit' && focus.spec === hit.spec);
      }
    }
    if (cand !== hoverSpec || candScan !== hoverScanMode || candRelease !== hoverRelease) {
      hoverSpec = cand; hoverScanMode = candScan; hoverRelease = candRelease;
      if (cand) {
        scanTipAction.textContent = candRelease ? 'CLICK TO RELEASE' : (candScan ? 'CLICK TO SCAN' : 'CLICK TO FOCUS');
        scanTipName.textContent = cand.label;
        scanTipMeta.textContent = cand.data.kind + ' · ' + cand.data.group + ' · ' + cand.data.sci;
        scanTip.classList.remove('hidden');
      } else scanTip.classList.add('hidden');
    }
    if (cand) {
      if (candScan) {
        const w = container.clientWidth || window.innerWidth, h = container.clientHeight || window.innerHeight;
        scanTip.style.left = (w * 0.5 + 34) + 'px'; scanTip.style.top = (h * 0.5 + 26) + 'px';
      } else {
        let tx = hoverClient.x + 16, ty = hoverClient.y + 18;
        const w = container.clientWidth || window.innerWidth, h = container.clientHeight || window.innerHeight;
        if (tx > w - 260) tx = Math.max(8, hoverClient.x - 256);
        if (ty > h - 76) ty = hoverClient.y - 62;
        scanTip.style.left = tx + 'px'; scanTip.style.top = ty + 'px';
      }
    }
    if (!isFPS) {
      const want = cand ? 'pointer' : '';
      if (renderer.domElement.style.cursor !== want) renderer.domElement.style.cursor = want;
    }
  }

  // ---- Input wiring -------------------------------------------------------
  function onWeaponSelect(w) {
    scannerModel.visible = (w === 'scanner');
    screenDirty = true;
    if (focus && focus.mode === 'fps' && w !== 'scanner') releaseFocus();
  }

  renderer.domElement.addEventListener('pointerdown', e => {
    if (puppyLabIsOpen() || isFPS || (e.pointerType === 'mouse' && e.button !== 0)) return;
    pdId = e.pointerId; pdX = e.clientX; pdY = e.clientY;
  });
  renderer.domElement.addEventListener('pointerup', e => {
    if (puppyLabIsOpen()) { pdId = -1; return; }
    if (pdId !== e.pointerId) return;
    pdId = -1;
    if (isFPS || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (Math.hypot(e.clientX - pdX, e.clientY - pdY) > 7) return; // dragged, not clicked
    const r = renderer.domElement.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = -((e.clientY - r.top) / r.height) * 2 + 1;
    const hit = pickSpecimen(nx, ny, 16);
    if (hit) {
      // Clicking the locked specimen again releases the camera lock.
      if (focus && focus.mode === 'orbit' && focus.spec === hit.spec) { releaseFocus(); return; }
      scanAnim = 1; screenDirty = true; focusSpecimen(hit.spec, 'orbit');
    }
  });
  renderer.domElement.addEventListener('pointercancel', e => { if (pdId === e.pointerId) pdId = -1; });
  renderer.domElement.addEventListener('pointermove', e => {
    if (puppyLabIsOpen()) return;
    const r = renderer.domElement.getBoundingClientRect();
    hoverActive = true;
    hoverClient.x = e.clientX - r.left; hoverClient.y = e.clientY - r.top;
    hoverNdc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    hoverNdc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  });
  renderer.domElement.addEventListener('pointerleave', () => { if (!puppyLabIsOpen()) hoverActive = false; });

  window.addEventListener('keydown', e => {
    if (puppyLabIsOpen()) return;
    if (e.code === 'Digit1') selectWeapon('scanner');
    else if (e.code === 'Escape' && !isFPS) releaseFocus();
  });
  document.addEventListener('pointerlockchange', () => {
    if (!pointerLocked && focus && focus.mode === 'fps' && !window.__fpsMouseFree) releaseFocus();
  });
  orbitControls.addEventListener('start', () => {
    if (focus && focus.mode === 'orbit' && focus.t < 1) focus.t = 1;
  });
  const btnModeToggleEl = document.getElementById('btn-mode-toggle');
  if (btnModeToggleEl) btnModeToggleEl.addEventListener('click', () => releaseFocus());
  document.querySelectorAll('.loc-btn').forEach(b => b.addEventListener('click', () => releaseFocus()));
  scanEls.close.addEventListener('click', () => releaseFocus());

  // Debug / test handle for the specimen registry and scanner state.
  window.__vivariumScanner = {
    fire: scannerFire, onSelect: onWeaponSelect, specimens: SPECIMENS,
    focusSpecimen: focusSpecimen, release: releaseFocus, pick: pickSpecimen,
    state: function () {
      return {
        focus: focus ? { id: focus.spec.id, key: focus.spec.key, label: focus.spec.label, mode: focus.mode, scanT: focus.scanT, locked: !!focus.locked } : null,
        weapon: currentWeapon, hover: hoverSpec ? hoverSpec.label : null, failT: scanFailT
      };
    }
  };
  // Bio-Scanner is the default equipped FPS tool: sync the viewmodel, HUD pill and label.
  selectWeapon('scanner');

  return update;
})();

    // =========================================================================
    // 15. ANIMATION LOOP (CLOUDS, NPCs, PROJECTILES, FPS & ORBIT)
    // =========================================================================
    window.addEventListener('resize', () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      resizeSky();
    });

    let lastTime = performance.now();
    const _frameRaycaster = new THREE.Raycaster();
    // Adaptive render scale: trim the drawing buffer when rolling average frame
    // time drifts past ~21.5 ms (under ~47 fps) and restore it once frames sit
    // comfortably under ~14.5 ms for several windows. Hysteresis avoids pumping.
    const _perf = { avgMs: 16.7, fps: 60, scale: 1, dpr: _baseDPR, reductions: 0, restores: 0, windows: 0 };
    let _perfAccum = 0, _perfFrames = 0, _perfCooldown = 0, _perfGood = 0;
    window.__vivariumPerf = _perf;
    function _perfApplyScale(scale) {
      _perf.scale = scale;
      _perf.dpr = _baseDPR * scale;
      renderer.setPixelRatio(_perf.dpr);
    }
    function _perfSample(rawMs) {
      if (document.hidden || rawMs <= 0 || rawMs > 250) { _perfAccum = 0; _perfFrames = 0; return; }
      _perfAccum += rawMs; _perfFrames++;
      if (_perfCooldown > 0) _perfCooldown--;
      if (_perfFrames < 45) return;
      const avg = _perfAccum / _perfFrames;
      _perf.avgMs = +avg.toFixed(2); _perf.fps = +(1000 / avg).toFixed(1); _perf.windows++;
      _perfAccum = 0; _perfFrames = 0;
      if (_perfCooldown > 0) return;
      if (avg > 21.5 && _perf.scale > 0.56) {
        _perfGood = 0;
        _perfApplyScale(Math.max(0.55, _perf.scale * 0.86));
        _perf.reductions++; _perfCooldown = 3;
      } else if (avg < 14.5 && _perf.scale < 0.999) {
        if (++_perfGood >= 4) {
          _perfApplyScale(Math.min(1, _perf.scale + 0.07));
          _perf.restores++; _perfGood = 0; _perfCooldown = 3;
        }
      } else if (avg >= 14.5) _perfGood = 0;
    }
    function animate(now) {
      requestAnimationFrame(animate);
      const _rawMs = now - lastTime;
      const dt = Math.min(0.05, _rawMs / 1000);
      lastTime = now;
      _perfSample(_rawMs);


      // Patrol NPCs
      npcs.forEach(n => {
        if (n.respawnTimer > 0) {
          n.respawnTimer -= dt;
          if (n.respawnTimer <= 0) n.mesh.visible = true;
          return;
        }
        n.angle += n.speed * dt * 0.45;
        const nx = n.homeX + Math.cos(n.angle) * n.radius;
        const nz = n.homeZ + Math.sin(n.angle) * n.radius;
        n.mesh.lookAt(nx, 0, nz);
        n.mesh.position.set(nx, 0, nz);
      });

      // Weapon recoil & walk bobbing
      if (fireCooldown > 0) fireCooldown = Math.max(0, fireCooldown - dt);
      recoilOffset = Math.max(0, recoilOffset - dt * 0.45);
      if (isFPS) {
        const moving = keys['KeyW'] || keys['KeyS'] || keys['KeyA'] || keys['KeyD'];
        const bob = moving ? Math.sin(now * 0.011) * 0.016 : Math.sin(now * 0.002) * 0.003;
        weaponRig.position.set(0, bob, recoilOffset);
      }

      // Raycast & Update Projectiles (RPG & Bullets) - skipped entirely when idle
      if (projectiles.length) {
      const visibleTargets = destructibles.filter(m => m.visible);
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        const step = p.speed * dt;
        _frameRaycaster.set(p.mesh.position, p.dir);
        _frameRaycaster.far = step + 0.4;

        let impacted = false;
        let impactPos = null;

        // Check ground impact
        if (p.mesh.position.y + p.dir.y * step <= 0.1) {
          impacted = true;
          impactPos = p.mesh.position.clone();
          impactPos.y = 0.1;
        }

        // Check building/destructible impact
        if (!impacted) {
          const hits = _frameRaycaster.intersectObjects(visibleTargets, false);
          if (hits.length > 0) {
            impacted = true;
            impactPos = hits[0].point;
            if (p.type !== 'rpg') {
              const hitMesh = hits[0].object;
              hitMesh.userData.hp -= 1;
              spawnDebris(impactPos, hitMesh.material, 3, 5);
              if (hitMesh.userData.hp <= 0) {
                hitMesh.visible = false;
                spawnDebris(impactPos, hitMesh.material, 6, 8);
              }
            }
          }
        }

        // Check NPC direct hit
        if (!impacted) {
          for (const n of npcs) {
            if (n.respawnTimer > 0) continue;
            const dx = p.mesh.position.x - n.mesh.position.x;
            const dz = p.mesh.position.z - n.mesh.position.z;
            const dy = p.mesh.position.y - 1.0;
            if (dx * dx + dz * dz < 0.55 && Math.abs(dy) < 0.95) {
              impacted = true;
              impactPos = p.mesh.position.clone();
              if (p.type !== 'rpg') {
                n.mesh.visible = false;
                n.respawnTimer = 4.0;
                hitCount++;
                hitCountEl.textContent = hitCount;
              }
              break;
            }
          }
        }

        if (impacted) {
          if (p.type === 'rpg') createExplosion(impactPos, 7.2);
          scene.remove(p.mesh);
          projectiles.splice(i, 1);
          continue;
        }

        p.mesh.position.addScaledVector(p.dir, step);
        p.life -= dt;
        if (p.life <= 0) {
          scene.remove(p.mesh);
          projectiles.splice(i, 1);
        }
      }
      }

      // Animate Explosions
      for (let i = explosions.length - 1; i >= 0; i--) {
        const ex = explosions[i];
        ex.age += dt;
        const k = ex.age / ex.maxAge;
        ex.fb.scale.setScalar(1 + k * ex.radius * 0.9);
        ex.fb.material.opacity = Math.max(0, 1 - k);
        ex.ring.scale.setScalar(1 + k * ex.radius * 1.4);
        ex.ring.material.opacity = Math.max(0, 0.85 * (1 - k));
        if (ex.age >= ex.maxAge) {
          scene.remove(ex.fb); scene.remove(ex.ring);
          explosions.splice(i, 1);
        }
      }

      // Animate Dust / Smoke Clouds
      for (let i = smokePuffs.length - 1; i >= 0; i--) {
        const sp = smokePuffs[i];
        sp.age += dt;
        const k = sp.age / sp.maxAge;
        sp.mesh.position.addScaledVector(sp.vel, dt);
        sp.mesh.scale.setScalar(1 + k * 2.6);
        sp.mesh.material.opacity = Math.max(0, 0.65 * (1 - k));
        if (sp.age >= sp.maxAge) {
          scene.remove(sp.mesh);
          smokePuffs.splice(i, 1);
        }
      }

      // Animate Physics Debris
      for (let i = debrisList.length - 1; i >= 0; i--) {
        const d = debrisList[i];
        d.vel.y -= 20 * dt;
        d.mesh.position.addScaledVector(d.vel, dt);
        d.mesh.rotation.x += d.rot.x * dt;
        d.mesh.rotation.y += d.rot.y * dt;
        if (d.mesh.position.y < 0.2) {
          d.mesh.position.y = 0.2;
          d.vel.y *= -0.35;
          d.vel.x *= 0.7; d.vel.z *= 0.7;
        }
        d.life -= dt;
        if (d.life <= 0) {
          scene.remove(d.mesh);
          debrisList.splice(i, 1);
        }
      }

      if (isFPS) {
        updateFPS(dt);
      } else {
        if (camAnim) {
          camAnim.t = Math.min(1, camAnim.t + 0.045);
          const ease = 1 - Math.pow(1 - camAnim.t, 3);
          camera.position.lerpVectors(camAnim.sPos, camAnim.ePos, ease);
          orbitControls.target.lerpVectors(camAnim.sTgt, camAnim.eTgt, ease);
          if (camAnim.t >= 1) camAnim = null;
        }
        orbitControls.update();
      }
      vivariumUpdate(dt, now);
      updateLabels();
      renderWeatherSky();
      renderer.render(scene, camera);
    }

    window.onload = () => animate(performance.now());
