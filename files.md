# Campus Bio-Pixels — File Inventory

> Project root: `C:\Arjun\Campus_Bio-Pixels`
> Excluded from this document: `cek_open-world.html` (per request), `node_modules/`, `dist/`, `.codegraph/`, `.agents/`, `.git/` (build artifacts, dependency folders, and version-control internals).

---

## Project file tree

```
Campus_Bio-Pixels/
├── index.html
├── README.md
├── DESIGN.md
├── PRODUCT.md
├── MODEL_SOURCES.md
├── package.json
├── package-lock.json
├── vite.config.js
├── scripts/
│   └── check-undef.mjs
├── fix-clouds.ps1
├── fix-sky.ps1
├── AmbientAudio.js
├── skills-lock.json
├── .gitignore
├── .chatbot-slice.md
├── .impeccable/
│   ├── design.json
│   └── surfaces/
│       └── specimen-field-notes.md
├── .migration/
│   ├── analyze_legacy.mjs
│   ├── audit_globals.mjs
│   ├── fix_urls.mjs
│   ├── legacy-main.js
│   ├── patch_engine.mjs
│   └── splitter.mjs
├── .h2r/
│   └── campus-bio-pixels/
│       ├── behavior.md
│       ├── outline.txt
│       ├── plan.json
│       ├── report.json
│       └── scripts/
│           ├── script-1.js
│           └── script-2.js
├── public/
│   ├── assets/
│   │   ├── audio/
│   │   │   └── dog-call.mp3
│   │   ├── draco/
│   │   │   ├── draco_decoder.js
│   │   │   ├── draco_decoder.wasm
│   │   │   └── draco_wasm_wrapper.js
│   │   ├── fonts/
│   │   │   ├── literata-italic.woff2
│   │   │   ├── literata-roman.woff2
│   │   │   └── source-sans-3.woff2
│   │   ├── images/
│   │   │   └── puppy-reference.jpg
│   │   └── models/
│   │       └── puppy.glb
│   └── vendor/
│       ├── allweather.bundle.js
│       ├── ALLWEATHERJS-LICENSE.txt
│       ├── three/
│       │   ├── DRACOLoader.js
│       │   ├── GLTFLoader.js
│       │   ├── OrbitControls.js
│       │   ├── THREE-LICENSE.txt
│       │   └── three.min.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── hooks/          (empty directory)
│   ├── styles/
│   │   ├── base.css
│   │   ├── dossier.css
│   │   ├── hud.css
│   │   ├── puppyLab.css
│   │   └── responsive-fixes.css
│   ├── ui/
│   │   ├── BottomDock.jsx
│   │   ├── BrandOverlay.jsx
│   │   ├── LabelsLayer.jsx
│   │   ├── PuppyLab.jsx
│   │   ├── ScannerOverlay.jsx
│   │   ├── SpecimenDossier.jsx
│   │   └── TopRightHud.jsx
│   ├── engine/
│   │   ├── index.js
│   │   ├── animation.js
│   │   ├── renderer.js
│   │   ├── weatherSky.js
│   │   ├── textures.js
│   │   ├── materials.js
│   │   ├── world.js
│   │   ├── weapons.js
│   │   ├── fps.js
│   │   ├── labels.js
│   │   ├── grass.js
│   │   ├── vivarium.js
│   │   ├── gameplay.js
│   │   ├── openWorld.js
│   │   ├── openWorldTextures.js
│   │   ├── cekShader.js
│   │   ├── state.js
│   │   ├── timeOfDay.js
│   │   ├── skyClouds.js
│   │   ├── worldGrass.js
│   │   ├── worldTrees.js
│   │   ├── worldWater.js
│   │   ├── worldData.js
│   │   ├── audio/
│   │   │   └── ambientAudio.js
│   │   └── puppy/
│   │       └── puppyProc.js
│   └── world/
│       └── layout.js
└── test/               (standalone demos, not part of the main app)
    ├── CE Karunagappally, Kollam (17).html
    ├── kerala-drive.html
    ├── vehicle-audio.js
    ├── vehicle-headlight.js
    └── vehicle-physics.js
```

---

## `src/` — application source

### Entry points

| File | Purpose |
|------|---------|
| `src/main.jsx` | React entry point. Renders `<App />` into `#root` and imports all CSS stylesheets (`base.css`, `hud.css`, `dossier.css`, `puppyLab.css`, `responsive-fixes.css`). |
| `src/App.jsx` | Root component. Mounts all UI overlays (`ScannerOverlay`, `BrandOverlay`, `TopRightHud`, `BottomDock`, `SpecimenDossier`, `PuppyLab`, `LabelsLayer`) and lazily imports `./engine/index.js` to start the Three.js campus engine after the DOM mounts. Exposes the canvas (`#campus-canvas`) and sky canvas (`#aw-sky`) that the imperative engine reads by element ID. |

### Engine (`src/engine/`)

| File | Purpose |
|------|---------|
| `src/engine/index.js` | Engine entry point. Imports all engine modules in the original evaluation order (renderer → sky → textures → materials → world → weapons → fps → labels → grass → audio/puppy → vivarium), starts the animation loop, and exports `startCampusEngine()`. Also exposes `window.__campusEngine` for debugging. |
| `src/engine/renderer.js` | Three.js renderer, scene, perspective camera, and orbit controls. Exports `container`, `scene`, `camera`, `orbitControls`, `renderer`, `_baseDPR`. The renderer is attached to the React-mounted `<canvas id="campus-canvas">`. |
| `src/engine/animation.js` | Main render loop. Runs an adaptive DPR performance guard (trims/restores the drawing buffer based on frame time), handles window resize, and each frame advances weather sky, weapons, FPS player, labels, grass, vivarium, open world, and gameplay. |
| `src/engine/weatherSky.js` | AllWeatherJS sky bridge. Creates the weather climate (fair preset, Kollam latitude), runs a separate WebGL2 sky renderer on the `<canvas id="aw-sky">`, and updates exposure/fog each frame. |
| `src/engine/textures.js` | Procedural canvas PBR textures (no image files): plaster/stucco, grass, bark, foliage, bamboo, reed, turf, court, wood, metal roof, window, asphalt, concrete, clay tile, paver, signboard. All noise-generated. |
| `src/engine/materials.js` | Shared PBR materials built from the procedural textures (walls, roofs, glass, grass, bark, foliage, concrete, paver, etc.), using `cekMat` from `cekShader.js`. Exports named materials such as `matWall`, `matClayRoof`, `matGlass`, `grassTex`, `barkTex`, `foliageTex`, etc. |
| `src/engine/world.js` | Campus geometry on the cek open-world layout: Block A (admin/library E-shape with portico, cupola, central staircase, verandas), B/C/D blocks, canteen, chemistry lab, guard house, roads, pond, swamp, street lamps. Exports `solidBoxes`, `walkableZones`, `destructibles`, `campus` group, `AX`, `AZ`. |
| `src/engine/weapons.js` | FPS weapon system: bio-scanner, RPG-7, rifle, pistol viewmodels; procedural gunshot/explosion audio via Web Audio; NPCs, projectiles, explosions, debris; lighting presets per time-of-day; hit counter. |
| `src/engine/fps.js` | First-person player controller: pointer lock, WASD movement, collisions against `solidBoxes`/`walkableZones`, fullscreen, free-fly camera mode, enter/exit FPS transitions. Exports `player`, `keys`, `isFPS`, `pointerLocked`, `fly`. |
| `src/engine/labels.js` | Floating HTML labels for campus landmarks (A Block, Canteen, Chem Lab, Vivarium, Campus Puppy, Gate, Guard House, etc.) with teleport presets; projected from 3D positions to screen each frame. |
| `src/engine/grass.js` | Grass/foliage shader uniforms (time, wind, rain, night, sun, fog, player/puppy focus). Initializes `worldGrass.js` and `worldTrees.js`. Exports `grassUniforms` and `updateProceduralGrass`. |
| `src/engine/vivarium.js` | Cloud-forest vivarium biome (adapted from Robin Witzner's Cloud Forest vivarium, MIT): green swamp pool, procedural foliage, bromeliads, day/rain cycle. Also owns puppy state, bio-scanner, and specimen dossier logic; ties together time-of-day, weather sky, ambient audio, and puppy proc. |
| `src/engine/gameplay.js` | Open-world gameplay ported from cek: drivable vehicles (procedural car meshes), traffic, minimap and full map UI. |
| `src/engine/openWorld.js` | Open-world exterior: terrain, water, roads, landmarks, outer houses, vegetation — ported from cek_open-world.html to Three r128. Batches static geometry per material into few draw calls. Exports `openWorld` group and `worldWaterUniforms`. |
| `src/engine/openWorldTextures.js` | Procedural canvas textures + shared materials for the open-world exterior (ground, roads, buildings, water). |
| `src/engine/cekShader.js` | Shared cek GLSL palette: sky-view LUT lookup, height fog, ACES-like finish, directional + sky ambient light. Generates `CEK_PLAN` (zone/road boolean predicates) from `world/layout.js` for use in grass/tree/water shaders. Exports `cekUniforms`, `CEK_NOISE`, `CEK_PLAN`, `CEK_COMMON`, `CEK_GROUND`. |
| `src/engine/state.js` | Shared mutable engine state (`shared`: hit count, recoil, fire cooldown, driving; `_perf`: FPS/DPR adaptive-render stats) to avoid import cycles between engine modules. |
| `src/engine/timeOfDay.js` | Cek time-of-day model: solar elevation/azimuth, extinction-tinted sun color, golden-hour weighting, sky palette, fog, presets (morning/afternoon/golden/overcast/night), `MOON_DIR`. Exports `tod`, `PRESETS`, and update helpers. |
| `src/engine/skyClouds.js` | One sky for everything: baked Rayleigh + Mie + ozone sky LUT, sun/moon discs, stars, ray-marched Perlin-Worley cumulus cloud deck high above terrain. |
| `src/engine/worldGrass.js` | Open-world procedural grass: camera-wrapped instanced LOD rings (dense near, mid meadow, coarse far), tapered blades, organic scattering over baked terrain height and grass masks. |
| `src/engine/worldTrees.js` | Trees ported from cek: coconut palms (high/low LOD) and broad-leaved trees with alpha leaf-cluster cards, wind sway, leaf backlight, solid per-instance LOD switch at distance. |
| `src/engine/worldWater.js` | Open-world water shader: animated waves, fresnel sky reflection, depth absorption, shore foam, sun glitter; driven by sky/fog state. Exports `worldWaterUniforms`. |
| `src/engine/worldData.js` | Baked world height + grass-allowance map (512×512 image data): R channel encodes signed terrain height, G channel encodes where grass is allowed. Shared by water shader and grass layers. |

### Engine sub-modules

| File | Purpose |
|------|---------|
| `src/engine/puppy/puppyProc.js` | Procedural "life layer" on the rigged puppy GLB: blink, gaze saccades, tail wag, whiskers — applied after the GLB animation mixer updates. Exports `puppyProc`. |
| `src/engine/audio/ambientAudio.js` | Procedural Web Audio nature ambience engine (no samples): day birds/cicadas, night crickets/frogs/owls, rain, thunder, leaf drips; follows vivarium time-of-day and weather. Exports `AmbientAudioEngine`. |

### World layout

| File | Purpose |
|------|---------|
| `src/world/layout.js` | Single source of truth for open-world geography and campus layout. Coordinates, footprints, and terrain follow cek_open-world.html (Kollam, Kerala: College of Engineering Karunagappally) with x east, z south, metres. Exports `WORLD_SIZE`, `CAMPUS_Y`, `B` (buildings), `RD` (outer roads), `DR` (compound roads), `Z` (zones), `GATE`, `SPAWN`, `CHEM_LAB`, `POND_SMALL`, `PARKING_SHED`, `VIVARIUM`, `PUPPY`, `PUPPY_ZONE`, and terrain helpers (`getTerrainHeight`, `inBuilding`, `inChemLab`, `inZone`, `isBlocked`, `rnd`, `segd`, etc.). |

### Styles (`src/styles/`)

| File | Purpose |
|------|---------|
| `src/styles/base.css` | Base/global styles for the field-journal reading surfaces. |
| `src/styles/dossier.css` | Styles for the Bio-Scanner specimen dossier panel. |
| `src/styles/hud.css` | Styles for the campus HUD (top-right toolbar, bottom dock, brand overlay). |
| `src/styles/puppyLab.css` | Styles for the Puppy Lab studio view. |
| `src/styles/responsive-fixes.css` | Responsive/layout fixes for phone and tablet widths. |

### UI components (`src/ui/`)

| File | Purpose |
|------|---------|
| `src/ui/BottomDock.jsx` | Bottom control dock: location teleport buttons (Campus Map, Main Avenue, Central Stairs, Canteen, D Block & Chem Lab, B & C Blocks, Grounds & Courts, Pond & Swamp), lighting presets, climate switches. |
| `src/ui/BrandOverlay.jsx` | Top-left brand block ("TinkerHub · CE Karunagappally · Campus 3D"), FPS entry toggle ("Enter FPS"), mode hint text, FPS stats (floor name, hits, weapon). |
| `src/ui/LabelsLayer.jsx` | Empty container `<div id="labels-layer">` populated by the engine's label projector. |
| `src/ui/PuppyLab.jsx` | Puppy Lab studio: photo & profile tab, measurements & care tab (age/weight inputs, measurement twin, growth estimate, care guidance, identification, model telemetry), camera views (3/4, front, side, top), turntable, audio controls. |
| `src/ui/ScannerOverlay.jsx` | Bio-scanner overlays: crosshair, lightning flash, scan reticle ("TRACKING"), scan tip ("CLICK TO FOCUS"). |
| `src/ui/SpecimenDossier.jsx` | Field-journal specimen dossier: kind, ID, common/scientific names, family, progress bar, Open Puppy Lab action, description, photo/profile, habitat/ecology ruled details, field observation, telemetry. |
| `src/ui/TopRightHud.jsx` | Top-right toolbar: weapon buttons (Bio-Scanner, RPG-7, rifle, pistol), spawn bike, open map, rebuild campus, sound toggles, scan toast, FPS key log. |

### Other

| File | Purpose |
|------|---------|
| `src/hooks/` | Empty directory (no files). |

---

## `public/` — static assets (served alongside `index.html`)

### Audio

| File | Purpose |
|------|---------|
| `public/assets/audio/dog-call.mp3` | Generic dog bark audio. Credited in `DESIGN.md`/`MODEL_SOURCES.md` as not being a recording of this puppy; used by the procedural ambience engine. |

### Draco decoder (for loading `puppy.glb`)

| File | Purpose |
|------|---------|
| `public/assets/draco/draco_decoder.js` | Draco WebAssembly decoder JS glue. |
| `public/assets/draco/draco_decoder.wasm` | Draco decoder WASM binary. |
| `public/assets/draco/draco_wasm_wrapper.js` | Draco wasm wrapper module. |

### Fonts (self-hosted)

| File | Purpose |
|------|---------|
| `public/assets/fonts/literata-roman.woff2` | Literata roman font — used for specimen names and display headings in the field-journal design system. |
| `public/assets/fonts/literata-italic.woff2` | Literata italic font. |
| `public/assets/fonts/source-sans-3.woff2` | Source Sans 3 font — used for body text, labels, and field data. |

### Images

| File | Purpose |
|------|---------|
| `public/assets/images/puppy-reference.jpg` | Real photograph of the campus puppy (black pup with white muzzle/chin/chest and white toe markings). This is the photographic reference only, not a render of the 3D twin. |

### 3D models

| File | Purpose |
|------|---------|
| `public/assets/models/puppy.glb` | Draco-compressed rigged puppy model (26-joint rig, 5 animation clips: Idle, Walk, Happy, LookAround, Bark). Hand-built in Blender, not a scan of the real dog. |

### Vendored libraries

| File | Purpose |
|------|---------|
| `public/vendor/allweather.bundle.js` | Vendored AllWeatherJS sky/weather bundle used by `weatherSky.js`. |
| `public/vendor/ALLWEATHERJS-LICENSE.txt` | AllWeatherJS license file. |
| `public/vendor/three/three.min.js` | Vendored Three.js r128 (core 3D engine). |
| `public/vendor/three/OrbitControls.js` | Vendored OrbitControls (camera orbit/pan/zoom). |
| `public/vendor/three/GLTFLoader.js` | Vendored GLTFLoader (loads `puppy.glb`). |
| `public/vendor/three/DRACOLoader.js` | Vendored DRACOLoader (decodes Draco-compressed GLB). |
| `public/vendor/three/THREE-LICENSE.txt` | Three.js license file. |

---

## What each top-level file is

| File | Purpose |
|------|---------|
| `index.html` | Main entry point. Loads vendored Three.js r128 + AllWeatherJS sky, then boots the React app via `/src/main.jsx`. |
| `README.md` | Project readme: "Campus Bio Pixels" — an explorable 3D campus of College of Engineering Karunagappally for documenting flora/fauna; includes running instructions (serve over HTTP, open `index.html`). |
| `DESIGN.md` | Design system spec: "Field Notes" theme — colors, typography (Literata + Source Sans 3), component specs for the specimen dossier and Puppy Lab. |
| `PRODUCT.md` | Product doc: purpose, audience, capabilities to preserve, platform constraints, brand evidence (TinkerHub CE Karunagappally; puppy is a look-alike, not a scan). |
| `MODEL_SOURCES.md` | Provenance of the puppy asset: `puppy.glb` is a hand-built Blender export, `puppy-reference.jpg` is the real photo reference, draco decoder files included. |
| `package.json` | npm manifest: React 19 + React DOM, Vite 8 dev/build toolchain, plus acorn/eslint-scope used by the checker. `npm test` / `npm run check` run the undefined-globals static check. |
| `scripts/check-undef.mjs` | Static checker (acorn + eslint-scope): parses every tracked `src/**/*.js` module and reports references to undeclared variables against a browser/engine allowlist (THREE, AWX, Path2D, ...). Run via `npm test`. |
| `package-lock.json` | Dependency lockfile. |
| `vite.config.js` | Vite config: React plugin, dev server on port 5173, build output to `dist/`, only `index.html` scanned for dependency pre-bundling. |
| `fix-clouds.ps1` | PowerShell migration script: adds a low fly-through cumulus cloud deck (`cloudDeck.js`) and tunes sky/lighting. Creates `src/engine/cloudDeck.js` (not yet present on disk). |
| `fix-sky.ps1` | PowerShell migration script: adds `horizon.js` (haze dome, distant hills, tree clumps, ground skirt, per-preset color moods) and golden-hour tweaks. Creates `src/engine/horizon.js` (not yet present on disk). |
| `AmbientAudio.js` | Root-level file (declared as `main` in `package.json`); the original ambient-audio module before it was ported into `src/engine/audio/ambientAudio.js`. Nothing in `src/` or `index.html` imports it. |
| `skills-lock.json` | Pins the installed `html-to-react` agent skill version/digest. |
| `.gitignore` | Git ignore rules. |
| `.chatbot-slice.md` | Context-slice instructions for an external AI chatbot editing the environment/map (roads, buildings, wall only); not project source. |
| `.impeccable/` | Design-system artifacts (`design.json`, `surfaces/specimen-field-notes.md`); not referenced by the app at runtime. |
| `.migration/` | One-off migration tooling that split the legacy single-file app into `src/engine/` modules (`splitter.mjs`, `patch_engine.mjs`, `audit_globals.mjs`, `analyze_legacy.mjs`, `fix_urls.mjs`, `legacy-main.js`). |
| `.h2r/campus-bio-pixels/` | html-to-react conversion project files (`plan.json`, `outline.txt`, `report.json`, `behavior.md`, `scripts/`); not referenced by the app at runtime. |
| `test/` | Standalone demos that load Three.js from a CDN and are unrelated to the main `index.html` campus app (`CE Karunagappally, Kollam (17).html`, `kerala-drive.html`, `vehicle-audio.js`, `vehicle-headlight.js`, `vehicle-physics.js`). |
