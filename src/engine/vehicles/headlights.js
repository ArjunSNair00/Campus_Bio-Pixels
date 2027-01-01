// Vehicle headlights: pure-logic HeadlightSystem + ThreeHeadlightRig adapter.
// Ported from cek_open-world.html. Convention: +X forward, +Y up, +Z right.
const THREE = globalThis.THREE;

const _hlClamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const LIGHT_MODES = ['off', 'parking', 'dipped', 'main'];

// Offsets in vehicle local space: +X = forward, +Y = up, +Z = right
const LIGHT_PRESETS = {
  bike: { headX: 0.96, headY: 0.94, headSpread: 0.0,  tailX: -0.98, tailY: 0.80, tailWidth: 0.18, spots: 1, range: 72, angle: 0.46 },
  auto: { headX: 1.18, headY: 0.78, headSpread: 0.0,  tailX: -1.16, tailY: 0.68, tailWidth: 1.10, spots: 1, range: 64, angle: 0.50 },
  car:  { headX: 2.02, headY: 0.76, headSpread: 0.62, tailX: -2.02, tailY: 0.76, tailWidth: 1.38, spots: 2, range: 92, angle: 0.50 },
  bus:  { headX: 4.86, headY: 1.08, headSpread: 0.90, tailX: -4.86, tailY: 1.10, tailWidth: 1.85, spots: 2, range: 105, angle: 0.54 },
};

class HeadlightSystem {
  constructor(options = {}) {
    this.mode = options.mode ?? 'dipped';
    this.auto = options.auto ?? true;
    this.autoThreshold = options.autoThreshold ?? 0.35;
    this.intensity = options.intensity ?? 0.96;
    this.hazard = false;
    this.indicatorLeft = false;
    this.indicatorRight = false;
    this.blinkHz = options.blinkHz ?? 1.5;
    this._blinkPhase = 0; this._blinkOn = false;
    this._smoothHead = 0; this._smoothTail = 0;
    this.state = {
      headlight: 0, mainBeam: 0, parking: 0, tail: 0, brake: 0, reverse: 0,
      left: 0, right: 0, flickerL: 1, flickerR: 1, beamPitch: 0, beamYaw: 0,
      effectiveMode: 'off',
    };
  }
  setMode(mode) { if (!LIGHT_MODES.includes(mode)) return; this.mode = mode; this.auto = false; }
  cycleMode() {
    const base = this.auto ? this.state.effectiveMode : this.mode;
    this.setMode(LIGHT_MODES[(LIGHT_MODES.indexOf(base) + 1) % LIGHT_MODES.length]);
    return this.mode;
  }
  toggleHazard() {
    this.hazard = !this.hazard;
    if (this.hazard) { this.indicatorLeft = this.indicatorRight = false; this._blinkOn = true; this._blinkPhase = 0; }
    return this.hazard;
  }
  // side: 'left' | 'right'. Mutually exclusive per side; turning one on cancels
  // the hazard (and the opposite side), like a real stalk.
  toggleIndicator(side) {
    const key = side === 'left' ? 'indicatorLeft' : 'indicatorRight';
    const other = side === 'left' ? 'indicatorRight' : 'indicatorLeft';
    const on = !this[key];
    this[key] = on;
    if (on) { this[other] = false; this.hazard = false; this._blinkOn = true; this._blinkPhase = 0; } // instant first flash
    return on;
  }
  update(dt, t, env = {}) {
    const ambient = env.ambient ?? 1, rain = env.rain ?? 0, s = this.state;
    let eff = this.mode;
    if (this.auto) eff = (ambient < this.autoThreshold || rain > 0.40) ? 'dipped' : 'off';
    s.effectiveMode = eff;
    const dim = this.intensity;
    let ht = 0, mt = 0, pt = 0;
    if (eff === 'parking') pt = 0.55 * dim;
    else if (eff === 'dipped') { ht = dim; pt = 0.55 * dim; }
    else if (eff === 'main') { ht = dim; mt = dim; pt = 0.55 * dim; }
    const rise = 1 - Math.exp(-10 * dt), fall = 1 - Math.exp(-7 * dt);
    this._smoothHead += (ht - this._smoothHead) * (ht > this._smoothHead ? rise : fall);
    s.headlight = this._smoothHead;
    s.mainBeam += (mt - s.mainBeam) * rise;
    s.parking += (pt - s.parking) * rise;
    const tt = Math.max(s.parking > 0.05 ? 0.55 : 0, s.headlight > 0.05 ? 0.55 : 0);
    this._smoothTail += (tt - this._smoothTail) * rise;
    s.tail = this._smoothTail;
    s.brake = _hlClamp((t.brake ?? 0) + (t.handbrake ? 0.72 : 0), 0, 1);
    s.reverse = t.reversing ? 1 : 0;
    this._blinkPhase += dt * this.blinkHz;
    if (this._blinkPhase >= 1) { this._blinkPhase -= 1; this._blinkOn = !this._blinkOn; }
    const b = this._blinkOn ? 1 : 0;
    s.left = (this.hazard || this.indicatorLeft) ? b : 0;
    s.right = (this.hazard || this.indicatorRight) ? b : 0;
    s.beamPitch = _hlClamp((t.accel ?? 0) * 0.004, -0.05, 0.05);
    s.beamYaw = _hlClamp((t.steer ?? 0) * 0.35, -0.25, 0.25);
    return s;
  }
}

class ThreeHeadlightRig {
  constructor(THREE, parent, options = {}) {
    this.THREE = THREE;
    this.group = new THREE.Group();
    this.group.name = 'HeadlightRig';
    // Attached to scene so beams/cones stay 100% visible when car shell is hidden in 1st-person!
    (options.scene || parent).add(this.group);
    // fake: lights-on look (emissive lenses, halos, volumetric cones) without the
    // real SpotLights/point light - used for parked & passing traffic vehicles
    this.fake = !!options.fake;
    this.cfg = { ...LIGHT_PRESETS[options.preset ?? 'car'], ...options };
    this._cookieTex = this._makeIESCookieTexture();
    this._groundBeamTex = this._makeRoadCutoffTexture();
    this._haloTex = this._makeHaloTexture();
    this._build();
  }

  // Procedural IES / Cookie projection texture (asymmetric hot-spot + horizontal low-beam cutoff)
  _makeIESCookieTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
    const wide = g.createRadialGradient(128, 146, 12, 128, 146, 118);
    wide.addColorStop(0, 'rgba(255,250,235,1.0)');
    wide.addColorStop(0.45, 'rgba(230,242,255,0.62)');
    wide.addColorStop(0.85, 'rgba(180,205,255,0.14)');
    wide.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = wide; g.fillRect(0, 0, 256, 256);
    const core = g.createRadialGradient(138, 134, 4, 138, 134, 46);
    core.addColorStop(0, 'rgba(255,255,250,1.0)');
    core.addColorStop(1, 'rgba(255,250,230,0)');
    g.fillStyle = core; g.fillRect(0, 0, 256, 256);
    const cut = g.createLinearGradient(0, 74, 0, 120);
    cut.addColorStop(0, 'rgba(0,0,0,1)');
    cut.addColorStop(0.7, 'rgba(0,0,0,0.4)');
    cut.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = cut; g.fillRect(0, 0, 256, 120);
    return new this.THREE.CanvasTexture(c);
  }

  // Terrain-projected dual-beam cutoff texture (for custom-shader asphalt roads!)
  _makeRoadCutoffTexture() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 512, 0);
    gr.addColorStop(0.0, 'rgba(255,252,235,0.95)');
    gr.addColorStop(0.18, 'rgba(255,248,220,0.72)');
    gr.addColorStop(0.50, 'rgba(225,238,255,0.34)');
    gr.addColorStop(0.84, 'rgba(195,220,255,0.10)');
    gr.addColorStop(1.0, 'rgba(180,210,255,0.0)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(0, 112); g.lineTo(512, 10); g.lineTo(512, 246); g.lineTo(0, 144); g.closePath();
    g.fill();
    // Vertical feather + central hot spot
    const vm = g.createLinearGradient(0, 0, 0, 256);
    vm.addColorStop(0.0, 'rgba(0,0,0,0)');
    vm.addColorStop(0.22, 'rgba(0,0,0,1)');
    vm.addColorStop(0.50, 'rgba(0,0,0,1)');
    vm.addColorStop(0.78, 'rgba(0,0,0,1)');
    vm.addColorStop(1.0, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = vm; g.fillRect(0, 0, 512, 256);
    return new this.THREE.CanvasTexture(c);
  }

  _makeHaloTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,252,235,1)');
    gr.addColorStop(0.32, 'rgba(235,246,255,0.58)');
    gr.addColorStop(1, 'rgba(220,238,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new this.THREE.CanvasTexture(c);
  }

  // Volumetric light shaft shader: Fresnel soft edges, axial falloff anchored at
  // the lamp, and streaked dust/humidity noise drifting down the beam so the
  // shaft reads as a solid volume of lit air. uTime animates the streaks,
  // uRain densifies them (headlights visibly "cut through" rain/fog).
  _makeVolumetricMat(colorHex = 0xeaf4ff, len = 22) {
    const T = this.THREE;
    return new T.ShaderMaterial({
      uniforms: {
        uColor: { value: new T.Color(colorHex) },
        uOpacity: { value: 0.0 },
        uTime: { value: 0 },
        uRain: { value: 0 },
        uLen: { value: len },
      },
      vertexShader: `
        varying vec3 vN, vV, vPos;
        void main(){
          vPos = position;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uColor; uniform float uOpacity, uTime, uRain, uLen;
        varying vec3 vN, vV, vPos;
        float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y); }
        float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 3; i++){ s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; } return s; }
        void main(){
          float fres = pow(abs(dot(vN, vV)), 1.5);
          // Axial falloff: brightest at the lens, dissolving into the dark down-range.
          float axial = clamp(vPos.x / uLen, 0.0, 1.0);
          float along = pow(1.0 - axial, 1.55) * smoothstep(0.0, 0.035, axial);
          // Streaked dust sheets sliding down the beam + fine mottle.
          float streak = fbm(vec2(vPos.y * 0.85 + vPos.z * 1.25, vPos.x * 0.30 - uTime * 0.85));
          streak = 0.55 + 0.95 * streak;
          float mottle = noise(vec2(vPos.z * 1.9 + vPos.y * 1.6, vPos.x * 1.45 - uTime * 2.3));
          streak *= 0.70 + 0.58 * mottle;
          float a = fres * along * streak * uOpacity * (1.0 + uRain * 0.85);
          gl_FragColor = vec4(uColor * a, a);
        }`,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
    });
  }

  _emissive(color, base = 0) {
    return new this.THREE.MeshStandardMaterial({
      color: 0x101418, emissive: new this.THREE.Color(color), emissiveIntensity: base, roughness: 0.25, metalness: 0.15,
    });
  }

  _build() {
    const T = this.THREE, c = this.cfg, g = this.group;
    this.matHeadL = this._emissive(0xd8eeff);
    this.matHeadR = this._emissive(0xd8eeff);
    this.matTail = this._emissive(0xff1a1a, 0.2);
    this.matBrake = this._emissive(0xff2222, 0);
    this.matReverse = this._emissive(0xffffff, 0);

    const lensGeo = c.spots === 1 ? new T.CylinderGeometry(0.11, 0.11, 0.08, 12).rotateZ(Math.PI / 2) : new T.BoxGeometry(0.10, 0.14, 0.34);
    const haloMat = new T.SpriteMaterial({ map: this._haloTex, color: 0xfff6e0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    const gBeamMat = new T.MeshBasicMaterial({ map: this._groundBeamTex, color: 0xfff4d4, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });

    this.halos = []; this.groundBeams = []; this.volCones = []; this.volCores = []; this.spots = [];
    // Amber turn-signal lenses (shared per side, front + rear)
    this.matIndL = this._emissive(0xffa923, 0.12);
    this.matIndR = this._emissive(0xffa923, 0.12);

    const offsets = c.spots === 1 ? [0] : [-c.headSpread, c.headSpread];
    offsets.forEach((zOff, i) => {
      // 1. Emissive lens housing
      const m = new T.Mesh(lensGeo, i === 0 ? this.matHeadL : this.matHeadR);
      m.position.set(c.headX, c.headY, zOff); g.add(m);

      // 2. Lens flare glow sprite
      const sp = new T.Sprite(haloMat.clone());
      sp.position.set(c.headX + 0.14, c.headY, zOff); sp.scale.set(1.35, 1.35, 1);
      g.add(sp); this.halos.push(sp);

      // 3. Real Three.js SpotLight with procedural IES/cookie projection map (non-shadow for 60+ FPS)
      if (!this.fake) {
        const spot = new T.SpotLight(0xf2f7ff, 0, c.range, c.angle, 0.58, 1.3);
        spot.map = this._cookieTex;
        spot.position.set(c.headX + 0.08, c.headY, zOff);
        const target = new T.Object3D(); target.position.set(c.headX + 34, -0.3, zOff * 1.3);
        g.add(spot, target); spot.target = target;
        this.spots.push({ spot, target, baseZ: zOff, index: i });
      }

      // 4. 3D Volumetric light shaft, two nested shells (outer soft haze +
      // bright inner core) with dust-streaked noise, angled down toward the road.
      const cLen = c.spots === 1 ? 20 : 26;
      const cRad = c.spots === 1 ? 2.9 : 4.2;
      const coneGeo = new T.ConeGeometry(cRad, cLen, 20, 1, true);
      // Orient tip at origin, opening along +X
      coneGeo.translate(0, -cLen / 2, 0);
      coneGeo.rotateZ(Math.PI / 2);
      const volMat = this._makeVolumetricMat(0xeaf3ff, cLen);
      const volMesh = new T.Mesh(coneGeo, volMat);
      volMesh.position.set(c.headX + 0.10, c.headY - 0.03, zOff);
      volMesh.rotation.z = -0.055; // angled slightly down toward road
      g.add(volMesh);
      this.volCones.push(volMesh);

      const iLen = cLen * 0.88, iRad = cRad * 0.52;
      const coreGeo = new T.ConeGeometry(iRad, iLen, 14, 1, true);
      coreGeo.translate(0, -iLen / 2, 0);
      coreGeo.rotateZ(Math.PI / 2);
      const coreMat = this._makeVolumetricMat(0xf6fbff, iLen);
      const coreMesh = new T.Mesh(coreGeo, coreMat);
      coreMesh.position.set(c.headX + 0.10, c.headY - 0.03, zOff);
      coreMesh.rotation.z = -0.055;
      g.add(coreMesh);
      this.volCores.push(coreMesh);

      // 5. Road-conforming IES ground projection pool (lights up custom-shader terrain!)
      const bLen = c.spots === 1 ? 30 : 40, bWid = c.spots === 1 ? 10.5 : 15;
      const bGeo = new T.PlaneGeometry(bLen, bWid).rotateX(-Math.PI / 2);
      bGeo.translate(bLen / 2, 0, 0);
      const bMesh = new T.Mesh(bGeo, gBeamMat.clone());
      bMesh.position.set(c.headX + 0.25, 0.20, zOff * 0.85);
      g.add(bMesh); this.groundBeams.push(bMesh);
    });

    // Turn-signal lenses: thin amber strips, outboard of the lamps front and rear
    const fOff = c.spots === 1 ? (c.preset === 'bike' ? 0.36 : 0.56) : c.headSpread + 0.40;
    const rOff = c.tailWidth * 0.5;
    const indGeoF = new T.BoxGeometry(0.07, 0.09, 0.2);
    const indGeoR = new T.BoxGeometry(0.07, 0.08, 0.2);
    for (const s of [-1, 1]) {
      const mat = s === 1 ? this.matIndR : this.matIndL; // +Z = right side
      const fMesh = new T.Mesh(indGeoF, mat);
      fMesh.position.set(c.headX + 0.02, c.headY + 0.02, s * fOff); g.add(fMesh);
      const rMesh = new T.Mesh(indGeoR, mat);
      rMesh.position.set(c.tailX - 0.005, c.tailY + 0.17, s * rOff); g.add(rMesh);
    }

    // Tail / brake / reverse bars + rear glow pool
    const tailGeo = new T.BoxGeometry(0.08, 0.12, c.tailWidth);
    this.tailMesh = new T.Mesh(tailGeo, this.matTail); this.tailMesh.position.set(c.tailX, c.tailY, 0); g.add(this.tailMesh);
    const brakeGeo = new T.BoxGeometry(0.09, 0.07, Math.max(0.14, c.tailWidth * 0.92));
    this.brakeMesh = new T.Mesh(brakeGeo, this.matBrake); this.brakeMesh.position.set(c.tailX - 0.01, c.tailY + 0.10, 0); g.add(this.brakeMesh);
    const revGeo = new T.BoxGeometry(0.08, 0.07, 0.24);
    this.revMesh = new T.Mesh(revGeo, this.matReverse); this.revMesh.position.set(c.tailX - 0.01, c.tailY - 0.10, 0); g.add(this.revMesh);

    const redGlowMat = new T.MeshBasicMaterial({ map: this._haloTex, color: 0xff2620, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    this.rearPool = new T.Mesh(new T.PlaneGeometry(c.spots === 1 ? 3.2 : 5.8, c.spots === 1 ? 2.8 : 5.0).rotateX(-Math.PI / 2), redGlowMat);
    this.rearPool.position.set(c.tailX - 1.2, 0.16, 0); g.add(this.rearPool);
    this.glow = this.fake ? null : new T.PointLight(0xff3322, 0, 5, 2);
    if (this.glow) { this.glow.position.set(c.tailX - 0.35, c.tailY, 0); g.add(this.glow); }
  }

  apply(s, envNight = 0, envRain = 0, dt = 1 / 60) {
    this._elapsed = (this._elapsed || 0) + dt;
    const dip = 0.22, peak = 3.0;
    const vis = Math.min(1, 0.34 + envNight * 0.66 + envRain * 0.38);
    this.matHeadL.emissiveIntensity = dip + s.headlight * peak;
    this.matHeadR.emissiveIntensity = dip + s.headlight * peak;
    this.matTail.emissiveIntensity = 0.12 + s.tail * 1.9;
    this.matBrake.emissiveIntensity = s.brake * 3.8;
    this.matIndL.emissiveIntensity = 0.12 + s.left * 2.9;
    this.matIndR.emissiveIntensity = 0.12 + s.right * 2.9;
    this.matReverse.emissiveIntensity = s.reverse * 2.0;

    const beamStrength = s.headlight + s.mainBeam * 0.85;
    const beamZero = beamStrength <= 0.001;
    for (const { spot, target, baseZ } of this.spots) {
      spot.intensity = this.fake ? 0 : beamStrength * 2.1;
      spot.distance = this.cfg.range * (1 + s.mainBeam * 0.55);
      spot.angle = this.cfg.angle * (1 - s.mainBeam * 0.18);
      target.position.set(this.cfg.headX + 34 + s.mainBeam * 22, -0.3 + s.beamPitch * 28, baseZ * 1.3 - s.beamYaw * 18);
    }
    // Skip the volumetric loops once the beam is fully dark — their opacity
    // would be rewritten to 0 every frame otherwise.
    if (!(beamZero && this._beamWasZero)) {
      for (const cone of this.volCones) {
        const lenScale = 1 + s.mainBeam * 0.42;
        cone.scale.set(lenScale, 1 + s.mainBeam * 0.25, 1 + s.mainBeam * 0.25);
        cone.rotation.y = -s.beamYaw * 0.55;
        cone.material.uniforms.uTime.value = this._elapsed;
        cone.material.uniforms.uRain.value = envRain;
        cone.material.uniforms.uOpacity.value = Math.min(0.22, beamStrength * (0.115 + envRain * 0.07) * vis);
      }
      for (const core of this.volCores) {
        const lenScale = 1 + s.mainBeam * 0.46;
        core.scale.set(lenScale, 1 + s.mainBeam * 0.22, 1 + s.mainBeam * 0.22);
        core.rotation.y = -s.beamYaw * 0.55;
        core.material.uniforms.uTime.value = this._elapsed;
        core.material.uniforms.uRain.value = envRain;
        core.material.uniforms.uOpacity.value = Math.min(0.3, beamStrength * (0.17 + envRain * 0.09) * vis);
      }
      for (const bm of this.groundBeams) {
        bm.scale.set(1 + s.mainBeam * 0.48, 1, 1 + s.mainBeam * 0.15);
        bm.rotation.y = -s.beamYaw * 0.55;
        bm.material.opacity = Math.min(0.4, beamStrength * 0.32 * vis);
      }
    }
    this._beamWasZero = beamZero;
    for (const sp of this.halos) {
      const sc = 0.9 + beamStrength * 0.85;
      sp.scale.set(sc, sc, 1);
      sp.material.opacity = Math.min(0.72, beamStrength * 0.66 * vis + s.parking * 0.22);
    }
    this.rearPool.material.opacity = Math.min(0.48, (s.brake * 0.42 + s.tail * 0.16) * vis);
    if (this.glow) this.glow.intensity = s.brake * 4.2 + s.tail * 1.1;
  }

  dispose() {
    if (this.group.parent) this.group.parent.remove(this.group);
    this.spots.forEach(({ spot }) => spot.dispose?.());
    this.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    this._cookieTex.dispose(); this._groundBeamTex.dispose(); this._haloTex.dispose();
  }
}


export { LIGHT_MODES, LIGHT_PRESETS, HeadlightSystem, ThreeHeadlightRig };
