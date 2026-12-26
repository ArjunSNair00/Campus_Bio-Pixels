import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

/**
 * Rigged + animated puppy for Three.js.
 *
 * Requirements in your project:
 *   - three >= 0.170 (tested with 0.188.0)
 *   - an import map (or bundler) that resolves "three" and "three/addons/"
 *
 * Quick start:
 *   import { Puppy, PUPPY_CAMERA_PRESETS } from './puppy.js';
 *   const puppy = await Puppy.load({ scene });
 *   // in your render loop:
 *   puppy.update(dt);
 */

/** Clip metadata. All clips loop seamlessly. */
export const PUPPY_CLIPS = [
  { name: 'Idle', duration: 4.0, description: 'Breathing, subtle weight shift, ear and tail drift.' },
  { name: 'Walk', duration: 1.0, description: 'Diagonal trot cycle.' },
  { name: 'Happy', duration: 2.0, description: 'Tail wag, paw prance, bouncy body.' },
  { name: 'LookAround', duration: 3.5, description: 'Head and neck turn with body counter-sway.' },
];

/**
 * Camera framings tuned for this model (metres, Y-up).
 * position/target are [x, y, z] in the puppy's local space (puppy at origin, feet on y = 0).
 * Works best with a 30-degree vertical FOV and OrbitControls.
 */
export const PUPPY_CAMERA_PRESETS = {
  hero: { position: [1.44, 0.74, 1.19], target: [0.02, 0.3, 0.0] },
  portrait: { position: [0.86, 0.575, 0.36], target: [0.285, 0.512, 0.0] },
  profile: { position: [0.03, 0.45, 1.78], target: [0.0, 0.31, 0.0] },
  front: { position: [1.92, 0.46, 0.0], target: [0.0, 0.3, 0.0] },
};

/** Handy facts about the asset. */
export const PUPPY_INFO = {
  height: 0.62,          // metres, feet at y = 0
  upAxis: '+Y',
  forwardAxis: '+X',     // the puppy looks down +X
  bones: 23,
  triangles: 2805858,
  sizeMB: 10.6,
};

const CLIP_ALIASES = {
  idle: 'Idle',
  walk: 'Walk',
  happy: 'Happy',
  lookaround: 'LookAround',
  wag: 'Happy',
};

const DEFAULT_URL = new URL('./dog.glb', import.meta.url).href;
const DEFAULT_DRACO = new URL('./draco/', import.meta.url).href;

function canonicalClipName(name) {
  const clean = String(name || '').replace(/[^a-z0-9]/gi, '').toLowerCase();
  return CLIP_ALIASES[clean] || name;
}

export class Puppy {
  /**
   * Load the puppy and return a controller bound to it.
   *
   * @param {object} options
   * @param {THREE.Scene} [options.scene]              Add the puppy to this scene automatically.
   * @param {string} [options.url]                     URL of dog.glb (defaults to the copy next to puppy.js).
   * @param {string} [options.dracoPath]               Folder containing the Draco decoder (defaults to ./draco/ next to puppy.js).
   * @param {boolean} [options.shadows=true]           Enable castShadow on every mesh.
   * @param {boolean} [options.receiveShadow=false]    Enable receiveShadow on every mesh.
   * @param {number} [options.envMapIntensity=1]       Multiplier for environment reflections on all materials.
   * @param {function} [options.onProgress]            Progress callback ({ loaded, total, progress }).
   * @param {string} [options.clip]                    Clip to start with (default: 'Idle', or the first available).
   * @param {boolean} [options.autoplay=true]          Start the default clip immediately.
   * @param {number} [options.fade=0.28]               Default crossfade time in seconds.
   * @returns {Promise<Puppy>}
   */
  static async load(options = {}) {
    const {
      url = DEFAULT_URL,
      dracoPath = DEFAULT_DRACO,
      onProgress,
    } = options;

    const draco = new DRACOLoader();
    draco.setDecoderPath(dracoPath.endsWith('/') ? dracoPath : dracoPath + '/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);

    const gltf = await loader.loadAsync(url, onProgress || undefined);
    return new Puppy(gltf, options);
  }

  constructor(gltf, options = {}) {
    const {
      scene = null,
      shadows = true,
      receiveShadow = false,
      envMapIntensity = 1.0,
      clip = null,
      autoplay = true,
      fade = 0.28,
    } = options;

    this.gltf = gltf;
    this.object = gltf.scene;
    this.object.name = 'Puppy';
    this.object.position.set(0, 0, 0);

    this.fade = fade;
    this.speed = 1;
    this.paused = false;
    this.currentClip = null;

    const boneSet = new Set();
    let triangles = 0;

    this.object.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = shadows;
      obj.receiveShadow = receiveShadow;
      // Skinned meshes with animated bones can be wrongly culled by their bind-pose bounds.
      obj.frustumCulled = false;

      if (obj.isSkinnedMesh) {
        obj.skeleton.bones.forEach((b) => boneSet.add(b));
      }
      const geo = obj.geometry;
      if (geo) {
        const count = geo.index ? geo.index.count : geo.attributes.position.count;
        triangles += Math.floor(count / 3);
      }
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of materials) {
        if (mat && 'envMapIntensity' in mat) mat.envMapIntensity = envMapIntensity;
      }
    });

    this.bones = boneSet.size;
    this.triangles = triangles;

    this.mixer = new THREE.AnimationMixer(this.object);
    this.actions = Object.create(null);

    for (const gltfClip of gltf.animations) {
      const name = canonicalClipName(gltfClip.name);
      if (this.actions[name]) continue;
      const action = this.mixer.clipAction(gltfClip);
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.clampWhenFinished = false;
      action.enabled = true;
      this.actions[name] = { action, clip: gltfClip };
    }

    // Stable, documented order first, then any unknown clips from a custom GLB.
    const known = PUPPY_CLIPS.map((c) => c.name).filter((n) => this.actions[n]);
    const extra = Object.keys(this.actions).filter((n) => !known.includes(n));
    this.clipNames = [...known, ...extra];

    if (scene) scene.add(this.object);

    if (autoplay && this.clipNames.length) {
      const first = clip && this.hasClip(clip) ? canonicalClipName(clip) : this.clipNames[0];
      this.play(first, { fade: 0 });
    }
  }

  /** True if the loaded GLB contains this clip. */
  hasClip(name) {
    return Boolean(this.actions[canonicalClipName(name)]);
  }

  /** Currently playing clip name, or null. */
  get clip() {
    return this.currentClip;
  }

  /** Duration in seconds of a clip (or 0 if missing). */
  duration(name) {
    const entry = this.actions[canonicalClipName(name)];
    return entry ? entry.clip.duration : 0;
  }

  /**
   * Crossfade to a clip. Unpauses playback.
   * @param {string} name  'Idle' | 'Walk' | 'Happy' | 'LookAround'
   * @param {{ fade?: number, restart?: boolean }} [opts]
   * @returns {boolean} true if the clip existed and started.
   */
  play(name, { fade = this.fade, restart = false } = {}) {
    const key = canonicalClipName(name);
    const entry = this.actions[key];
    if (!entry) return false;

    this.paused = false;
    this.mixer.timeScale = this.speed;

    if (this.currentClip === key && entry.action.isRunning() && !restart) return true;

    const prev = this.currentClip ? this.actions[this.currentClip] : null;
    if (prev && prev !== entry) {
      if (fade > 0) prev.action.fadeOut(fade);
      else prev.action.stop();
    }

    entry.action.reset();
    entry.action.setEffectiveTimeScale(1);
    entry.action.setEffectiveWeight(1);
    entry.action.enabled = true;
    if (fade > 0) entry.action.fadeIn(fade);
    entry.action.play();

    this.currentClip = key;
    return true;
  }

  /** Pause without losing clip time. */
  pause() {
    this.paused = true;
    this.mixer.timeScale = 0;
  }

  /** Resume the current clip. */
  resume() {
    this.paused = false;
    this.mixer.timeScale = this.speed;
  }

  /** @param {boolean} value */
  setPaused(value) {
    if (value) this.pause();
    else this.resume();
  }

  /** Global playback speed (1 = normal). */
  setSpeed(value) {
    this.speed = Math.max(0, Number(value) || 0);
    this.mixer.timeScale = this.paused ? 0 : this.speed;
  }

  /** Call once per frame. @param {number} dt seconds since the last frame. */
  update(dt) {
    this.mixer.update(dt);
  }

  /** Add the puppy root to a scene (if you did not pass scene to Puppy.load). */
  addTo(scene) {
    scene.add(this.object);
    return this;
  }

  /** Remove from the scene and free GPU resources. */
  dispose() {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.object);
    if (this.object.parent) this.object.parent.remove(this.object);
    this.object.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
      for (const mat of mats) {
        for (const value of Object.values(mat)) {
          if (value && value.isTexture) value.dispose();
        }
        mat.dispose();
      }
    });
    this.actions = Object.create(null);
    this.clipNames = [];
    this.currentClip = null;
  }
}

/** Convenience wrapper: load a puppy and return it. */
export function loadPuppy(options) {
  return Puppy.load(options);
}

export default Puppy;
