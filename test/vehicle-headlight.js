/**
 * Vehicle lighting system.
 *
 * HeadlightSystem  — pure logic, no rendering dependency. Produces a state object.
 * ThreeHeadlightRig — optional Three.js adapter (pass THREE in, no import needed).
 */

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export const LIGHT_MODES = ['off', 'parking', 'dipped', 'main'];

export const LIGHT_PRESETS = {
  bike: {
    headY: 1.0,
    headZ: 0.8,
    headSpread: 0.3,
    tailY: 0.86,
    tailZ: -0.95,
    tailWidth: 0.16,
    spots: 1,
    range: 70,
    angle: 0.5,
  },
  hatch: {
    headY: 0.72,
    headZ: 2.0,
    headSpread: 0.62,
    tailY: 0.8,
    tailZ: -2.02,
    tailWidth: 1.5,
    spots: 2,
    range: 80,
    angle: 0.52,
  },
  sedan: {
    headY: 0.72,
    headZ: 2.32,
    headSpread: 0.62,
    tailY: 0.8,
    tailZ: -2.37,
    tailWidth: 1.5,
    spots: 2,
    range: 85,
    angle: 0.5,
  },
  bus: {
    headY: 1.05,
    headZ: 5.09,
    headSpread: 0.95,
    tailY: 1.1,
    tailZ: -5.16,
    tailWidth: 0.3,
    spots: 2,
    range: 90,
    angle: 0.55,
  },
};

export class HeadlightSystem {
  constructor(options = {}) {
    this.mode = options.mode ?? 'dipped';
    this.auto = options.auto ?? true;
    this.autoThreshold = options.autoThreshold ?? 0.35; // ambient 0..1
    this.intensity = options.intensity ?? 0.85; // user dimmer 0..1
    this.fogLights = false;
    this.hazard = false;
    this.indicatorLeft = false;
    this.indicatorRight = false;
    this.blinkHz = options.blinkHz ?? 1.5;
    this.damageFlicker = options.damageFlicker ?? true;

    this._blinkPhase = 0;
    this._blinkOn = false;
    this._flickerL = 1;
    this._flickerR = 1;
    this._flickerTimer = 0;
    this._deadLamp = null;
    this._smoothHead = 0;
    this._smoothTail = 0;

    this.state = {
      headlight: 0,
      mainBeam: 0,
      parking: 0,
      tail: 0,
      brake: 0,
      reverse: 0,
      fog: 0,
      left: 0,
      right: 0,
      flickerL: 1,
      flickerR: 1,
      beamPitch: 0,
      beamYaw: 0,
    };
  }

  setMode(mode) {
    if (!LIGHT_MODES.includes(mode)) return;
    this.mode = mode;
    this.auto = false;
  }

  cycleMode() {
    const i = LIGHT_MODES.indexOf(this.mode);
    this.setMode(LIGHT_MODES[(i + 1) % LIGHT_MODES.length]);
    return this.mode;
  }

  setAuto(on) {
    this.auto = on;
  }
  setIntensity(v) {
    this.intensity = clamp(v, 0, 1);
  }
  toggleFog() {
    this.fogLights = !this.fogLights;
    return this.fogLights;
  }
  toggleHazard() {
    this.hazard = !this.hazard;
    if (this.hazard) {
      this.indicatorLeft = this.indicatorRight = false;
    }
    return this.hazard;
  }

  indicate(dir) {
    this.hazard = false;
    this.indicatorLeft = dir === 'left';
    this.indicatorRight = dir === 'right';
  }
  clearIndicators() {
    this.indicatorLeft = this.indicatorRight = this.hazard = false;
  }

  /**
   * @param dt seconds
   * @param t  telemetry from VehiclePhysics.getTelemetry()
   * @param env { ambient: 0..1, rain: 0..1 }
   */
  update(dt, t, env = {}) {
    const ambient = env.ambient ?? 1;
    const rain = env.rain ?? 0;
    const s = this.state;

    /* --- auto headlights --- */
    let effectiveMode = this.mode;
    if (this.auto) {
      effectiveMode = ambient < this.autoThreshold || rain > 0.5 ? 'dipped' : 'off';
    }

    const dim = this.intensity;
    let headTarget = 0,
      mainTarget = 0,
      parkTarget = 0;
    if (effectiveMode === 'parking') {
      parkTarget = 0.5 * dim;
    } else if (effectiveMode === 'dipped') {
      headTarget = 1.0 * dim;
      parkTarget = 0.5 * dim;
    } else if (effectiveMode === 'main') {
      headTarget = 1.0 * dim;
      mainTarget = 1.0 * dim;
      parkTarget = 0.5 * dim;
    }

    /* --- damage: flicker + one permanently dead lamp above 70% --- */
    const dmg = t.damage ?? 0;
    if (this.damageFlicker && dmg > 55) {
      this._flickerTimer -= dt;
      if (this._flickerTimer <= 0) {
        this._flickerTimer = 0.05 + Math.random() * 0.25;
        const severity = clamp((dmg - 55) / 45, 0, 1);
        this._flickerL = Math.random() < severity * 0.5 ? Math.random() * 0.4 : 1;
        this._flickerR = Math.random() < severity * 0.3 ? Math.random() * 0.5 : 1;
      }
      if (dmg > 70 && !this._deadLamp) this._deadLamp = Math.random() < 0.5 ? 'L' : 'R';
    } else {
      this._flickerL = this._flickerR = 1;
    }
    if (dmg <= 60) this._deadLamp = null;
    s.flickerL = this._deadLamp === 'L' ? 0 : this._flickerL;
    s.flickerR = this._deadLamp === 'R' ? 0 : this._flickerR;

    /* --- smoothing (filament warm-up / fade) --- */
    const rise = 1 - Math.exp(-9 * dt);
    const fall = 1 - Math.exp(-6 * dt);
    this._smoothHead +=
      (headTarget - this._smoothHead) * (headTarget > this._smoothHead ? rise : fall);
    s.headlight = this._smoothHead;
    s.mainBeam += (mainTarget - s.mainBeam) * rise;
    s.parking += (parkTarget - s.parking) * rise;
    s.fog += ((this.fogLights ? 0.8 * dim : 0) - s.fog) * rise;

    /* --- tail / brake / reverse --- */
    const tailTarget = Math.max(s.parking > 0.05 ? 0.55 : 0, s.headlight > 0.05 ? 0.55 : 0);
    this._smoothTail += (tailTarget - this._smoothTail) * rise;
    s.tail = this._smoothTail;
    s.brake = clamp((t.brake ?? 0) * 1.0 + (t.handbrake ? 0.6 : 0), 0, 1);
    s.reverse = t.reversing ? 1 : 0;

    /* --- indicators --- */
    this._blinkPhase += dt * this.blinkHz;
    if (this._blinkPhase >= 1) {
      this._blinkPhase -= 1;
      this._blinkOn = !this._blinkOn;
    }
    const blink = this._blinkOn ? 1 : 0;
    const wantL = this.hazard || this.indicatorLeft;
    const wantR = this.hazard || this.indicatorRight;
    s.left = wantL ? blink : 0;
    s.right = wantR ? blink : 0;

    /* --- beam aim: dip under braking, sway into the turn --- */
    const accel = t.accel ?? 0;
    s.beamPitch = clamp(accel * 0.004, -0.05, 0.05);
    s.beamYaw = clamp((t.steer ?? 0) * 0.35, -0.25, 0.25);

    return s;
  }
}

/**
 * Optional Three.js adapter.
 *
 * const rig = new ThreeHeadlightRig(THREE, carGroup, { preset: 'hatch' });
 * rig.apply(lightSystem.update(dt, telemetry, env), telemetry);
 */
export class ThreeHeadlightRig {
  constructor(THREE, parent, options = {}) {
    this.THREE = THREE;
    this.parent = parent;
    this.cfg = { ...LIGHT_PRESETS[options.preset ?? 'hatch'], ...options };
    this._build();
  }

  _emissive(color, base = 0) {
    return new this.THREE.MeshStandardMaterial({
      color: 0x101418,
      emissive: new this.THREE.Color(color),
      emissiveIntensity: base,
      roughness: 0.3,
      metalness: 0.2,
    });
  }

  _build() {
    const T = this.THREE,
      c = this.cfg,
      g = this.parent;

    this.matHeadL = this._emissive(0xcfe8ff);
    this.matHeadR = this._emissive(0xcfe8ff);
    this.matTail = this._emissive(0xff1a1a, 0.4);
    this.matBrake = this._emissive(0xff2222, 0);
    this.matReverse = this._emissive(0xffffff, 0);
    this.matIndL = this._emissive(0xffa000, 0);
    this.matIndR = this._emissive(0xffa000, 0);
    this.matFog = this._emissive(0xffd9a0, 0);

    const lensGeo = new T.BoxGeometry(0.36, 0.11, 0.08);
    const addLens = (mat, x, y, z) => {
      const m = new T.Mesh(lensGeo, mat);
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };

    if (c.spots === 1) {
      addLens(this.matHeadL, 0, c.headY, c.headZ);
    } else {
      addLens(this.matHeadL, -c.headSpread, c.headY, c.headZ);
      addLens(this.matHeadR, c.headSpread, c.headY, c.headZ);
    }

    const tailGeo = new T.BoxGeometry(c.tailWidth, 0.09, 0.06);
    this.tailMesh = new T.Mesh(tailGeo, this.matTail);
    this.tailMesh.position.set(0, c.tailY, c.tailZ);
    g.add(this.tailMesh);

    const brakeGeo = new T.BoxGeometry(c.tailWidth * 0.9, 0.05, 0.05);
    this.brakeMesh = new T.Mesh(brakeGeo, this.matBrake);
    this.brakeMesh.position.set(0, c.tailY + 0.09, c.tailZ);
    g.add(this.brakeMesh);

    const revGeo = new T.BoxGeometry(0.28, 0.06, 0.05);
    this.revMesh = new T.Mesh(revGeo, this.matReverse);
    this.revMesh.position.set(0, c.tailY - 0.1, c.tailZ);
    g.add(this.revMesh);

    const indGeo = new T.BoxGeometry(0.2, 0.1, 0.06);
    [
      [-1, this.matIndL],
      [1, this.matIndR],
    ].forEach(([side, mat]) => {
      const front = new T.Mesh(indGeo, mat);
      front.position.set(side * (c.headSpread + 0.28), c.headY, c.headZ);
      g.add(front);
      const rear = new T.Mesh(indGeo, mat);
      rear.position.set(side * (c.tailWidth * 0.5 + 0.15), c.tailY, c.tailZ);
      g.add(rear);
    });

    const fogGeo = new T.BoxGeometry(0.22, 0.08, 0.06);
    [[-1], [1]].forEach(([side]) => {
      const m = new T.Mesh(fogGeo, this.matFog);
      m.position.set(side * (c.headSpread * 0.7), c.headY - 0.28, c.headZ);
      g.add(m);
    });

    /* spotlights */
    this.spots = [];
    const offsets = c.spots === 1 ? [0] : [-c.headSpread, c.headSpread];
    offsets.forEach((x, i) => {
      const spot = new T.SpotLight(0xeaf4ff, 0, c.range, c.angle, 0.5, 1.5);
      spot.position.set(x, c.headY, c.headZ);
      const target = new T.Object3D();
      target.position.set(x * 2.2, 0, c.headZ + 32);
      g.add(spot, target);
      spot.target = target;
      this.spots.push({ spot, target, baseX: x, index: i });
    });

    this.glow = new T.PointLight(0xff3322, 0, 5, 2);
    this.glow.position.set(0, c.tailY, c.tailZ - 0.2);
    g.add(this.glow);
  }

  apply(s, t = {}) {
    const dip = 0.3,
      peak = 2.4;
    this.matHeadL.emissiveIntensity = dip + s.headlight * peak * s.flickerL;
    this.matHeadR.emissiveIntensity = dip + s.headlight * peak * s.flickerR;
    this.matTail.emissiveIntensity = 0.15 + s.tail * 1.6;
    this.matBrake.emissiveIntensity = s.brake * 3.6;
    this.matReverse.emissiveIntensity = s.reverse * 1.8;
    this.matIndL.emissiveIntensity = s.left * 2.6;
    this.matIndR.emissiveIntensity = s.right * 2.6;
    this.matFog.emissiveIntensity = s.fog * 2.0;

    this.spots.forEach(({ spot, target, baseX, index }) => {
      const flick = index === 0 ? s.flickerL : s.flickerR;
      const beam = s.headlight + s.mainBeam * 0.9;
      spot.intensity = beam * 150 * flick;
      spot.distance = this.cfg.range * (1 + s.mainBeam * 0.6);
      spot.angle = this.cfg.angle * (1 - s.mainBeam * 0.22);
      target.position.set(
        baseX * 2.2 + s.beamYaw * 22,
        s.beamPitch * 30,
        this.cfg.headZ + 32 + s.mainBeam * 22
      );
    });

    this.glow.intensity = s.brake * 6 + s.tail * 1.2;
  }

  setPreset(preset) {
    const c = { ...LIGHT_PRESETS[preset] };
    Object.assign(this.cfg, c);
    this.spots.forEach(({ spot, target, baseX }) => {
      spot.position.set(baseX, c.headY, c.headZ);
      target.position.set(baseX * 2.2, 0, c.headZ + 32);
      spot.distance = c.range;
      spot.angle = c.angle;
    });
    this.tailMesh.position.set(0, c.tailY, c.tailZ);
    this.brakeMesh.position.set(0, c.tailY + 0.09, c.tailZ);
    this.revMesh.position.set(0, c.tailY - 0.1, c.tailZ);
  }

  dispose() {
    const kill = o => {
      if (o.parent) o.parent.remove(o);
    };
    this.spots.forEach(({ spot, target }) => {
      kill(spot);
      kill(target);
      spot.dispose?.();
    });
    kill(this.glow);
    [
      this.matHeadL,
      this.matHeadR,
      this.matTail,
      this.matBrake,
      this.matReverse,
      this.matIndL,
      this.matIndR,
      this.matFog,
    ].forEach(m => m.dispose());
  }
}
