// Procedural car / truck audio — petrol & diesel inline-4 / smooth six /
// diesel I6 / V8 / V10 / V12 firing cycles, car and truck horns.
// All machinery lives in vehicleAudioBase.js; this module only ships the
// car-specific engine characters, horn set and defaults.
import { VehicleAudio } from './vehicleAudioBase.js';

const ENGINE_CHARS = {
  i4: {
    decay: 0.46,
    harm: [1.0, 0.70, 0.48, 0.38, 0.26, 0.18],
    attack: 0.0022,
    alt: 1.0,
    drive: 1.35,
    fund: 82,       // balanced car tone
  },
  smooth: {
    decay: 0.42,
    harm: [1, 0.55, 0.32, 0.2, 0.12, 0.07],
    attack: 0.0024,
    alt: 1.0,
    drive: 1.1,
  },
  diesel: {
    decay: 0.55,
    harm: [1.4, 0.95, 0.72, 0.58, 0.40, 0.28],
    attack: 0.0006,
    alt: 0.82,
    drive: 2.6,
    fund: 44,       // deep booming heavy diesel I6 bus!
    tuning: {
      pitchMul: 0.52,
      subGain: 0.44,
      subMul: 0.28,
      lpBase: 185,
      lpRpm: 0.22,
      lpThr: 950,
      outBase: 0.78,
      outLoad: 0.45,
      turboBase: 1100,
      minFire: 10,
      attackNoise: 0.3,
      shaperDrive: 0.75,
      clatter: true,
      crackle: false,
    },
  },
  v8: { decay: 0.42, harm: [1, 0.85, 0.35, 0.5, 0.2, 0.12], attack: 0.002, alt: 0.8, drive: 1.5 },
  v10: { decay: 0.33, harm: [1, 0.6, 0.3, 0.18, 0.1, 0.06], attack: 0.002, alt: 0.85, drive: 1.4 },
  v12: {
    decay: 0.27,
    harm: [1, 0.45, 0.22, 0.12, 0.07, 0.04],
    attack: 0.0022,
    alt: 1.0,
    drive: 1.2,
  },
};

// Four-wheel horns: passenger cars and the truck/bus dual-trumpet.
const HORNS = {
  auto: { freqs: [460, 580], type: 'square', lp: 2100, peak: 0.16, trem: 18, attack: 0.015 },
  hatch: { freqs: [400, 505], type: 'sawtooth', lp: 1900, peak: 0.17, trem: 5, attack: 0.02 },
  sedan: { freqs: [370, 466, 554], type: 'sawtooth', lp: 1700, peak: 0.18, trem: 5, attack: 0.02 },
  bus: {
    freqs: [155, 207, 261],
    type: 'sawtooth',
    lp: 1250,
    peak: 0.28,
    trem: 4,
    attack: 0.07,
    breath: true,
  },
};

class CarAudio extends VehicleAudio {}
CarAudio.ENGINE_CHARS = ENGINE_CHARS;
CarAudio.DEFAULT_CHAR = 'i4';
CarAudio.HORNS = HORNS;
CarAudio.DEFAULT_HORN = 'hatch';

export { CarAudio };
