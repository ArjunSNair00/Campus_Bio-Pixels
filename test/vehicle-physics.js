/**
 * Arcade vehicle physics — zero dependencies.
 *
 * CONVENTION (matches Three.js):
 *   heading = object.rotation.y
 *   forward = (sin h, 0, cos h)
 *   steer > 0  -> turns RIGHT on screen (yaw rate is negated internally)
 *
 * Units: metres, seconds, kg, Newtons, RPM.
 */

export const SURFACES = {
  tarmac: { grip: 1.0, roll: 1.0, roughness: 0.1 },
  wet: { grip: 0.74, roll: 1.15, roughness: 0.25 },
  dirt: { grip: 0.68, roll: 2.1, roughness: 0.85 },
  gravel: { grip: 0.6, roll: 2.4, roughness: 1.0 },
  sand: { grip: 0.48, roll: 3.2, roughness: 0.95 },
  grass: { grip: 0.55, roll: 2.6, roughness: 0.7 },
};

export const VEHICLE_PRESETS = {
  bike: {
    id: 'bike',
    label: 'Motorcycle 350',
    mass: 210,
    wheelRadius: 0.31,
    wheelbase: 1.42,
    trackWidth: 0.0,
    gears: [3.0, 2.0, 1.5, 1.2, 1.0, 0.85],
    finalDrive: 3.2,
    idleRpm: 1150,
    redline: 7200,
    peakTorque: 48,
    maxPower: 22000,
    drag: 0.3,
    rollingResistance: 16,
    grip: 1.14,
    maxSteer: 0.52,
    brakeForce: 5600,
    collisionRadius: 0.85,
    speedLimit: 44,
    cylinders: 1,
    engineChar: 'thump',
    turbo: 0,
    airBrakes: false,
    horn: 'bike',
    shiftTime: 0.28,
    lean: true,
  },
  hatch: {
    id: 'hatch',
    label: 'Hatchback 1.2 Turbo',
    mass: 1150,
    wheelRadius: 0.32,
    wheelbase: 2.55,
    trackWidth: 1.6,
    gears: [3.4, 2.1, 1.45, 1.1, 0.88],
    finalDrive: 3.9,
    idleRpm: 820,
    redline: 6800,
    peakTorque: 240,
    maxPower: 72000,
    drag: 0.55,
    rollingResistance: 130,
    grip: 1.0,
    maxSteer: 0.52,
    brakeForce: 11500,
    collisionRadius: 1.65,
    speedLimit: 52,
    cylinders: 4,
    engineChar: 'i4',
    turbo: 0.55,
    airBrakes: false,
    horn: 'hatch',
    shiftTime: 0.45,
    lean: false,
  },
  sedan: {
    id: 'sedan',
    label: 'Sedan 1.5',
    mass: 1400,
    wheelRadius: 0.33,
    wheelbase: 2.75,
    trackWidth: 1.64,
    gears: [3.3, 2.05, 1.45, 1.12, 0.9, 0.74],
    finalDrive: 3.7,
    idleRpm: 740,
    redline: 6600,
    peakTorque: 290,
    maxPower: 100000,
    drag: 0.52,
    rollingResistance: 140,
    grip: 1.05,
    maxSteer: 0.5,
    brakeForce: 12500,
    collisionRadius: 1.8,
    speedLimit: 56,
    cylinders: 4,
    engineChar: 'smooth',
    turbo: 0.15,
    airBrakes: false,
    horn: 'sedan',
    shiftTime: 0.45,
    lean: false,
  },
  bus: {
    id: 'bus',
    label: 'Bus — Diesel I6',
    mass: 9000,
    wheelRadius: 0.5,
    wheelbase: 5.4,
    trackWidth: 2.24,
    gears: [5.0, 3.2, 2.1, 1.5, 1.1, 0.85],
    finalDrive: 4.3,
    idleRpm: 620,
    redline: 2600,
    peakTorque: 380,
    maxPower: 160000,
    drag: 2.6,
    rollingResistance: 420,
    grip: 0.86,
    maxSteer: 0.44,
    brakeForce: 42000,
    collisionRadius: 3.1,
    speedLimit: 25,
    cylinders: 6,
    engineChar: 'diesel',
    turbo: 0.7,
    airBrakes: true,
    horn: 'bus',
    shiftTime: 0.75,
    lean: false,
  },
};

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export class VehiclePhysics {
  constructor(preset = 'hatch', options = {}) {
    this.preset =
      typeof preset === 'string'
        ? { ...VEHICLE_PRESETS[preset] }
        : { ...VEHICLE_PRESETS.hatch, ...preset };

    this.substeps = options.substeps ?? 2;
    this.autoGearbox = options.autoGearbox ?? true;
    this.gravity = options.gravity ?? 9.81;

    this.input = { throttle: 0, brake: 0, steer: 0, handbrake: false };
    this.surface = SURFACES[options.surface ?? 'tarmac'];
    this.surfaceName = options.surface ?? 'tarmac';

    this.events = [];
    this.reset();
  }

  reset() {
    const p = this.preset;
    this.x = 0;
    this.z = 0;
    this.heading = 0;
    this.vx = 0;
    this.vz = 0;
    this.forwardSpeed = 0;
    this.lateralSpeed = 0;
    this.speed = 0;
    this.rpm = p.idleRpm;
    this.gear = 0;
    this.throttle = 0;
    this.brake = 0;
    this.steerAngle = 0;
    this.handbrake = false;
    this.boost = 0;
    this.slip = 0;
    this.wheelSpin = 0;
    this.accel = 0;
    this.yawRate = 0;
    this.lean = 0;
    this.engineOn = true;
    this.damage = 0;
    this.brakeHeat = 0;
    this.starterFlare = 0;
    this.shiftCooldown = 0;
    this.shiftAnim = 0;
    this.impactCooldown = 0;
    this.gearLabel = 'N';
    this.events.length = 0;
  }

  /* ---------- configuration ---------- */

  setVehicle(preset) {
    const keep = { x: this.x, z: this.z, heading: this.heading, damage: this.damage };
    this.preset =
      typeof preset === 'string' ? { ...VEHICLE_PRESETS[preset] } : { ...this.preset, ...preset };
    this.reset();
    Object.assign(this, keep);
    this.rpm = this.preset.idleRpm;
  }

  setSurface(name) {
    if (!SURFACES[name] || name === this.surfaceName) return;
    this.surfaceName = name;
    this.surface = SURFACES[name];
    this._emit('surface', { name });
  }

  setInput(input) {
    Object.assign(this.input, input);
  }

  setEngine(on) {
    if (on === this.engineOn) return;
    this.engineOn = on;
    if (on) {
      this.starterFlare = this.preset.redline * 0.2;
      this._emit('start', {});
    } else this._emit('stop', {});
  }

  setHandbrake(on) {
    if (on === this.handbrake) return;
    this.handbrake = on;
    this._emit('handbrake', { engaged: on, air: this.preset.airBrakes });
  }

  teleport(x, z, heading = this.heading) {
    this.x = x;
    this.z = z;
    this.heading = heading;
    this.vx = this.vz = this.forwardSpeed = this.lateralSpeed = this.speed = 0;
    this.gear = 0;
    this.slip = 0;
    this.boost = 0;
  }

  /* ---------- damage & collisions ---------- */

  addDamage(amount) {
    this.damage = clamp(this.damage + amount, 0, 100);
  }

  repair() {
    this.damage = 0;
    this._emit('repair', {});
  }

  /**
   * Resolve a collision against a static or dynamic object.
   * nx,nz = surface normal pointing FROM the obstacle TOWARD the vehicle.
   */
  applyImpulse({ nx, nz, closingSpeed, penetration = 0, restitution = 0.35, damageScale = 30 }) {
    const nLen = Math.hypot(nx, nz) || 1;
    nx /= nLen;
    nz /= nLen;

    if (penetration > 0) {
      this.x += nx * penetration;
      this.z += nz * penetration;
    }

    const dot = this.vx * nx + this.vz * nz;
    if (dot < 0) {
      this.vx -= (1 + restitution) * dot * nx;
      this.vz -= (1 + restitution) * dot * nz;
    }

    if (this.impactCooldown > 0 || closingSpeed < 2) return null;
    this.impactCooldown = 0.18;

    const power = clamp(closingSpeed / 24, 0.1, 1);
    this.addDamage(power * damageScale);
    const ev = { type: 'impact', power, nx, nz, closingSpeed };
    this.events.push(ev);
    return ev;
  }

  /* ---------- helpers ---------- */

  get forward() {
    return { x: Math.sin(this.heading), z: Math.cos(this.heading) };
  }
  get right() {
    return { x: Math.cos(this.heading), z: -Math.sin(this.heading) };
  }

  _emit(type, data) {
    this.events.push({ type, ...data });
  }
  drainEvents() {
    const e = this.events;
    this.events = [];
    return e;
  }

  _torque(rpm) {
    const p = this.preset;
    const t = clamp(rpm / p.redline / 0.85, 0, 1);
    return p.peakTorque * (0.5 + 0.5 * Math.sin(Math.PI * t)) * (1 + 0.7 * this.boost);
  }

  /* ---------- main step ---------- */

  step(dt) {
    dt = clamp(dt, 0, 0.05);
    if (dt <= 0) return;
    const n = this.substeps;
    for (let i = 0; i < n; i++) this._substep(dt / n);
  }

  _substep(dt) {
    const p = this.preset,
      surf = this.surface;

    /* --- input smoothing --- */
    const targetThrottle = this.engineOn ? clamp(this.input.throttle, 0, 1) : 0;
    this.throttle += (targetThrottle - this.throttle) * Math.min(1, dt * 7);
    this.brake += (clamp(this.input.brake, 0, 1) - this.brake) * Math.min(1, dt * 9);

    const steerInput = clamp(this.input.steer, -1, 1);
    const speedFade = 1 - Math.min(1, this.speed / 48) * 0.62;
    const damagePull = this.damage > 70 ? 0.035 : 0;
    const steerTarget = steerInput * p.maxSteer * speedFade + damagePull;
    const steerRate = steerInput === 0 ? 9 : 6;
    this.steerAngle += (steerTarget - this.steerAngle) * Math.min(1, dt * steerRate);

    if (this.input.handbrake !== this.handbrake) this.setHandbrake(this.input.handbrake);

    /* --- decompose velocity --- */
    const fx = Math.sin(this.heading),
      fz = Math.cos(this.heading);
    const rx = Math.cos(this.heading),
      rz = -Math.sin(this.heading);
    let vF = this.vx * fx + this.vz * fz;
    let vL = this.vx * rx + this.vz * rz;

    /* --- engine speed & gearbox --- */
    const ratio = p.gears[this.gear];
    const wheelRpm = (Math.abs(vF) / (2 * Math.PI * p.wheelRadius)) * ratio * p.finalDrive * 60;
    const clutch = Math.max(0, 1 - Math.abs(vF) / 8);
    let rpm = Math.max(wheelRpm, p.idleRpm + this.throttle * p.redline * 0.42 * clutch);
    if (this.throttle > 0.85 && this.gear === 0 && Math.abs(vF) < 9) {
      rpm = Math.max(rpm, p.idleRpm + p.redline * 0.45 * this.throttle);
    }
    if (this.starterFlare > 0) {
      rpm = Math.max(rpm, p.idleRpm + this.starterFlare);
      this.starterFlare = Math.max(0, this.starterFlare - dt * p.redline * 0.35);
    }
    rpm = Math.min(rpm, p.redline + 100);

    this.shiftCooldown -= dt;
    if (this.autoGearbox && vF > -0.3 && this.shiftCooldown <= 0) {
      if (rpm > p.redline * 0.93 && this.gear < p.gears.length - 1) {
        const boostBefore = this.boost;
        this.gear++;
        this.shiftCooldown = p.shiftTime;
        this.shiftAnim = p.shiftTime;
        this.boost *= 0.55;
        this._emit('shift', { up: true, gear: this.gear });
        if (boostBefore > 0.3) this._emit('blowoff', { boost: boostBefore });
      } else if (rpm < p.redline * 0.42 && this.gear > 0) {
        this.gear--;
        this.shiftCooldown = p.shiftTime;
        this.shiftAnim = p.shiftTime * 0.9;
        this._emit('shift', { up: false, gear: this.gear });
      }
    }
    this.shiftAnim = Math.max(0, this.shiftAnim - dt);
    this.rpm = rpm;

    /* --- turbo --- */
    const spool = clamp((rpm - p.redline * 0.3) / (p.redline * 0.4), 0, 1);
    const boostTarget = p.turbo * spool * (0.25 + 0.75 * this.throttle) * (this.engineOn ? 1 : 0);
    this.boost +=
      (boostTarget - this.boost) * Math.min(1, dt * (boostTarget > this.boost ? 2.4 : 4));

    /* --- longitudinal forces --- */
    const powerMul = 1 - clamp((this.damage - 40) / 120, 0, 0.55);
    const atLimiter = Math.abs(vF) > p.speedLimit;
    let F = 0;

    if (vF < -0.3) {
      if (this.throttle > 0.05) F += p.brakeForce * 0.7 * this.throttle;
      if (this.brake > 0.05 && vF > -9) F -= p.brakeForce * 0.35 * this.brake;
    } else {
      if (this.throttle > 0.05 && this.engineOn && !atLimiter) {
        let drive =
          ((this._torque(rpm) * ratio * p.finalDrive) / p.wheelRadius) * this.throttle * powerMul;
        drive = Math.min(drive, p.maxPower / Math.max(3, Math.abs(vF)));
        const traction = p.mass * this.gravity * p.grip * surf.grip * 0.9;
        if (drive > traction) {
          this.wheelSpin += 2.5;
          drive = traction;
        }
        F += drive;
      }
      if (this.brake > 0.05) {
        if (vF > 0.6) F -= p.brakeForce * this.brake;
        else if (vF > -9) F -= p.brakeForce * 0.35 * this.brake;
      }
    }

    F -= p.drag * vF * Math.abs(vF);
    F -= p.rollingResistance * surf.roll * Math.sign(vF) * Math.min(1, Math.abs(vF));
    if (this.handbrake) F -= p.brakeForce * 0.42 * Math.sign(vF) * Math.min(1, Math.abs(vF));

    const prevVF = vF;
    vF += (F / p.mass) * dt;
    if (Math.abs(vF) < 0.15 && this.throttle < 0.05 && this.brake > 0.3) vF = 0;
    this.accel = (vF - prevVF) / dt;

    /* --- lateral grip / drift --- */
    const gripKill =
      p.grip *
      surf.grip *
      (this.handbrake ? 0.2 : 1) *
      (1 - Math.min(Math.abs(vL) / 18, 0.5) * 0.4);
    vL *= Math.exp(-gripKill * 7 * dt);

    /* --- yaw (negated: +steer = right turn in Three.js screen space) --- */
    this.yawRate = -(vF / p.wheelbase) * Math.tan(this.steerAngle) * (this.handbrake ? 1.35 : 1);
    this.heading += this.yawRate * dt;

    /* --- slip metric for audio / skid marks --- */
    let slip = Math.abs(vL);
    if (this.throttle > 0.8 && Math.abs(vF) < 9 && rpm > p.redline * 0.55)
      slip += (rpm / p.redline) * 4;
    if (this.brake > 0.85 && this.speed > 12) slip += 1.6;
    if (this.handbrake && this.speed > 6) slip += 2.4;
    slip += this.wheelSpin;
    this.wheelSpin = Math.max(0, this.wheelSpin - dt * 6);
    this.slip += (slip - this.slip) * Math.min(1, dt * 8);

    /* --- recompose with NEW heading (this is what produces drift) --- */
    const nfx = Math.sin(this.heading),
      nfz = Math.cos(this.heading);
    const nrx = Math.cos(this.heading),
      nrz = -Math.sin(this.heading);
    this.vx = nfx * vF + nrx * vL;
    this.vz = nfz * vF + nrz * vL;
    this.x += this.vx * dt;
    this.z += this.vz * dt;

    this.forwardSpeed = vF;
    this.lateralSpeed = vL;
    this.speed = Math.hypot(this.vx, this.vz);
    this.gearLabel =
      vF < -0.3 ? 'R' : this.speed < 0.5 && this.throttle < 0.05 ? 'N' : String(this.gear + 1);

    /* --- bike lean --- */
    if (p.lean) {
      const leanTarget = clamp(this.steerAngle * Math.min(1, this.speed / 12) * 2.2, -0.6, 0.6);
      this.lean += (leanTarget - this.lean) * Math.min(1, dt * 6);
    }

    /* --- timers & thermal --- */
    this.impactCooldown -= dt;
    this.brakeHeat = clamp(this.brakeHeat + this.brake * this.speed * dt * 0.02 - dt * 0.1, 0, 1.4);
  }

  /** Everything the audio / light systems need, in one flat object. */
  getTelemetry() {
    const p = this.preset;
    return {
      vehicleId: p.id,
      cylinders: p.cylinders,
      engineChar: p.engineChar,
      redline: p.redline,
      idleRpm: p.idleRpm,
      airBrakes: p.airBrakes,
      horn: p.horn,
      rpm: this.rpm,
      gear: this.gear,
      gearLabel: this.gearLabel,
      throttle: this.throttle,
      brake: this.brake,
      steer: this.steerAngle,
      handbrake: this.handbrake,
      engineOn: this.engineOn,
      boost: this.boost,
      slip: this.slip,
      speed: this.speed,
      forwardSpeed: this.forwardSpeed,
      lateralSpeed: this.lateralSpeed,
      accel: this.accel,
      yawRate: this.yawRate,
      lean: this.lean,
      brakeHeat: this.brakeHeat,
      damage: this.damage,
      surface: this.surfaceName,
      roughness: this.surface.roughness,
      reversing: this.forwardSpeed < -0.3,
      x: this.x,
      z: this.z,
      heading: this.heading,
    };
  }
}
