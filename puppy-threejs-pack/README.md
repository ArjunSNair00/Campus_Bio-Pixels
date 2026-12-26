# Puppy — Three.js pack

A rigged, animated 3D puppy (`dog.glb`) plus a tiny controller (`puppy.js`), Draco decoder, offline Three.js copy and demo page. Drop the folder into any Three.js project and play four looping animations.

![preview](./preview.png)

## What's inside

```
puppy-threejs-pack/
├─ dog.glb          Animated, skinned GLB (11.2 MB, Draco, 23 joints, 4 clips, 2.8M tris)
├─ puppy.js         ES module: Puppy loader + clip controller + info/presets
├─ draco/           Draco decoder files (so the GLB needs no CDN)
├─ demo.html        Minimal working example (double-click after serving over HTTP)
├─ vendor/three/    Three.js 0.188.0 build + GLTFLoader/DRACOLoader/OrbitControls/RoomEnvironment (demo only)
├─ preview.png      Screenshot of the demo scene
└─ package.json     Optional npm-style metadata (type: module, peer dep three >= 0.170)
```

## Run the demo first

```powershell
cd puppy-threejs-pack
python -m http.server 8000
# open http://localhost:8000/demo.html
```

Click the clip pills (Idle / Walk / Happy / LookAround), switch cameras (hero / portrait / profile / front), pause, change speed. The demo is fully offline — it maps `three` and `three/addons/` to `./vendor/three/` via an import map.

## Use it in your own project

### Option A — plain ES modules + import map (no build step)

Copy `dog.glb`, `puppy.js` and `draco/` into your project, then map Three.js in your HTML:

```html
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.188.0/examples/jsm/"
  }
}
</script>
<script type="module">
  import * as THREE from 'three';
  import { Puppy, PUPPY_CAMERA_PRESETS } from './puppy.js';

  // ...create your renderer, scene and camera (OrbitControls optional)...
  const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.04, 30);
  camera.position.fromArray(PUPPY_CAMERA_PRESETS.hero.position);
  camera.lookAt(...PUPPY_CAMERA_PRESETS.hero.target);

  const puppy = await Puppy.load({ scene });     // adds to scene, starts 'Idle'
  const clock = new THREE.Clock();

  renderer.setAnimationLoop(() => {
    puppy.update(clock.getDelta());              // advance the mixer every frame
    renderer.render(scene, camera);
  });

  puppy.play('Walk');                            // crossfade (0.28 s) to another clip
</script>
```

By default `Puppy.load` fetches `./dog.glb` and the decoder from `./draco/` **relative to `puppy.js`**, so keep those three together.

### Option B — bundler project (Vite, webpack, Rollup, Next, etc.)

```bash
npm install three        # >= 0.170, tested with 0.188
# copy this folder into e.g. src/puppy/ (or npm install ./puppy-threejs-pack)
```

```js
import * as THREE from 'three';
import { Puppy } from './puppy/puppy.js';

const puppy = await Puppy.load({
  scene,
  // Bundlers may not emit the draco/ folder automatically. Either copy draco/ into your public/ folder:
  dracoPath: '/draco/',
  // or use the hosted decoder:
  // dracoPath: 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/',
});
```

If your bundler does emit assets next to `puppy.js`, the defaults work unchanged. For Vite, copying `dog.glb` and `draco/` into `public/` and passing `url: '/dog.glb', dracoPath: '/draco/'` is the simplest setup.

### Option C — you already have a GLB with GLTFLoader

You don't need `puppy.js`; just load `dog.glb` with a `DRACOLoader` and use `AnimationMixer`:

```js
const draco = new DRACOLoader().setDecoderPath('/draco/');
const loader = new GLTFLoader().setDRACOLoader(draco);
const gltf = await loader.loadAsync('/dog.glb');
scene.add(gltf.scene);
gltf.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });

const mixer = new THREE.AnimationMixer(gltf.scene);
const actions = Object.fromEntries(gltf.animations.map((c) => [c.name, mixer.clipAction(c)]));
actions.Idle.play();

// render loop: mixer.update(dt)
```

`frustumCulled = false` matters on skinned meshes (body + fur) so they don't pop out when animated bones leave the bind-pose bounding sphere.

## What you get in the model

| | |
| --- | --- |
| File size | 11.2 MB (GLB with Draco compression) |
| Scale | 0.62 m tall, feet on **y = 0**, origin at the centre of the paws' footprint |
| Orientation | Y-up, facing **+X** (nose points toward +X) |
| Rig | 23 joints: root, pelvis, spine, chest, neck, head, ear.L/R, front_upper/lower/paw .L/R, hind_upper/lower/paw .L/R, tail1–3 |
| Geometry | ~2.8M triangles: body, 118k skinned dark fur strands, 27k white strands, rigid face parts (eyes, lids, nose, mouth) |
| Materials | PBR + clearcoat/specular/sheen extensions, embedded iris texture, vertex-colour coat markings |
| Animation | 4 looping clips, 69 channels each |

### Clips

| Name | Duration | Loop | Description |
| --- | --- | --- | --- |
| `Idle` | 4.0 s | seamless | Breathing, subtle weight shift, ear and tail drift, slow head motion |
| `Walk` | 1.0 s | seamless | Diagonal trot cycle, body roll, head bob, tail sway, ear bounce |
| `Happy` | 2.0 s | seamless | Rapid tail wag, alternating paw prance, bouncy body |
| `LookAround` | 3.5 s | seamless | Head/neck turn with body counter-sway |

All four are exported from Blender as separate glTF animations, so `gltf.animations` contains them by name.

## API — `puppy.js`

```js
import { Puppy, PUPPY_CLIPS, PUPPY_INFO, PUPPY_CAMERA_PRESETS, loadPuppy } from './puppy.js';
```

### `await Puppy.load(options)`

| Option | Default | Meaning |
| --- | --- | --- |
| `scene` | `null` | If given, the puppy root is added to it automatically |
| `url` | `./dog.glb` next to `puppy.js` | GLB URL |
| `dracoPath` | `./draco/` next to `puppy.js` | Folder containing `draco_decoder.js`, `draco_decoder.wasm`, `draco_wasm_wrapper.js` |
| `shadows` | `true` | Sets `castShadow` on all meshes |
| `receiveShadow` | `false` | Sets `receiveShadow` on all meshes |
| `envMapIntensity` | `1` | Scales environment reflections on all materials |
| `onProgress` | – | `({ loaded, total, progress }) => {}` |
| `clip` | `'Idle'` | Initial clip (falls back to the first available) |
| `autoplay` | `true` | Start playing immediately |
| `fade` | `0.28` | Default crossfade duration in seconds |

### Instance

| Member | Description |
| --- | --- |
| `puppy.object` | The `THREE.Group` root (move/rotate/scale this to place the dog) |
| `puppy.mixer` | Underlying `AnimationMixer` |
| `puppy.actions` | Map `{ Idle, Walk, Happy, LookAround } → { action, clip }` |
| `puppy.clipNames` | Array of available clip names in a stable order |
| `puppy.currentClip` | Name of the active clip (or `null`) |
| `puppy.bones` / `puppy.triangles` | Counts read from the loaded asset |
| `puppy.play(name, { fade, restart })` | Crossfade to a clip; unpauses. Returns `false` if the clip doesn't exist |
| `puppy.pause()` / `puppy.resume()` / `puppy.setPaused(bool)` | Freeze / unfreeze at the current time |
| `puppy.setSpeed(x)` | Global playback speed (e.g. `1.5`) |
| `puppy.update(dt)` | **Call every frame** with seconds since the last frame |
| `puppy.duration(name)` | Clip length in seconds |
| `puppy.hasClip(name)` | Boolean |
| `puppy.addTo(scene)` | Add the root to a scene later |
| `puppy.dispose()` | Remove from scene and free geometries, materials, textures and mixer bindings |

### Camera presets

`PUPPY_CAMERA_PRESETS` gives tuned `position` / `target` pairs (metres) for a **30° vertical FOV** camera looking at a puppy placed at the origin:

```js
const preset = PUPPY_CAMERA_PRESETS.portrait;   // hero | portrait | profile | front
camera.position.fromArray(preset.position);
controls.target.fromArray(preset.target);
controls.update();
```

## Making it look like the preview

The demo uses this setup (copy it from `demo.html`):

- `renderer.toneMapping = THREE.ACESFilmicToneMapping`, exposure ~1.04, sRGB output.
- A **RoomEnvironment** environment map via `PMREMGenerator` at `scene.environmentIntensity = 0.55` — gives the eyes, nose and coat their soft reflections.
- Warm key `DirectionalLight` (`0xffe2c0`, 2.25) with shadows, cool rim light from behind (`0xa9c4ff`, 1.75), a small warm fill and a hemisphere light for ambient.
- Camera near plane `0.04` (you'll get very close for the portrait framing) and `frustumCulled = false` on skinned meshes (already handled by `Puppy.load`).
- A dark warm backdrop makes the dark coat read; on a white page use a darker ground or vignette.

## Performance notes

- ~2.8M triangles are mostly the two skinned fur meshes. This is comfortable on a desktop GPU, but heavy for low-end mobiles; lower `renderer.setPixelRatio` or render the dog at a smaller canvas region if needed.
- Keep **one** puppy per GLB load; use `SkeletonUtils.clone` if you truly need multiple instances (the same `AnimationMixer` can drive cloned roots only with separate clips).
- Shadows: a single shadow-casting light with a tight shadow camera (as in the demo) is enough and much cheaper than many lights.
- `puppy.update(dt)` must be called every frame, even while paused (it just does nothing when `timeScale` is 0).

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `Failed to fetch dynamically imported module` / CORS errors, nothing loads | Serve over HTTP (`python -m http.server`), not `file://`. ES modules and `fetch` are blocked on `file://`. |
| `No DRACOLoader instance provided` | Use `Puppy.load` (it wires Draco) or call `loader.setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/'))` yourself. |
| `DRACOLoader: Unexpected geometry type` or 404 on `draco_decoder.wasm` | `dracoPath` points to the wrong folder. It must contain `draco_decoder.js`, `draco_decoder.wasm` and `draco_wasm_wrapper.js` (all three are in `draco/`). |
| Model loads but doesn't move | Call `puppy.update(dt)` in your animation loop, and make sure the page is actually loading `dog.glb` (not a stale copy). |
| Dog disappears when it moves | Set `frustumCulled = false` on skinned meshes — `Puppy.load` already does this. |
| Textures/materials look too shiny or too flat | Adjust `scene.environmentIntensity`, `envMapIntensity` option, or lighting; see "Making it look like the preview". |
| `Unknown extension KHR_materials_sheen` warnings | Harmless on older Three.js; upgrade to `three >= 0.170` for full material support. |

## Provenance

`dog.glb` is the web-optimised export of the Blender puppy project: sculpted/generated base mesh, procedural curve fur baked to skinned strand meshes, carved eye sockets with textured irises, sculpted nose, procedural 23-bone rig, and four authored actions. The full Cycles source scene, render script pipeline and high-resolution renders live alongside the parent project (`puppy_final.blend`, `renders/`, `scripts/`).
