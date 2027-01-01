# Asset provenance

## Terrain / water textures (added 2027-01)

- `public/assets/textures/terrain/ground_diff.jpg` + `ground_nor.jpg` — Poly Haven "Leafy Grass", CC0 (https://polyhaven.com/a/leafy_grass)
- `public/assets/textures/terrain/sand_diff.jpg` + `sand_nor.jpg` — Poly Haven "Coast Sand 01", CC0 (https://polyhaven.com/a/coast_sand_01)
- `public/assets/textures/terrain/soil_diff.jpg` + `soil_nor.jpg` — Poly Haven "Brown Mud 03", CC0 (https://polyhaven.com/a/brown_mud_03)
- `public/assets/textures/terrain/water_nor.jpg` — three.js `examples/textures/waternormals.jpg`, three.js MIT license (https://github.com/mrdoob/three.js)

All downloaded at 1k JPG from the Poly Haven CDN (https://api.polyhaven.com) / the three.js dev branch.

# Puppy asset provenance

- `assets/models/puppy.glb` is the updated custom Blender export from `puppy_final.blend`, built with `scripts/07_web_asset.py`; the authored animation cycles are in `scripts/06_anim.py`. The web export uses Draco compression and ships five clips (Idle, Walk, Happy, LookAround, Bark) with a 26-joint rig. The Blender source project lives in the user's local `blender-dog` workspace and is not a runtime dependency.
- `assets/draco/` holds the matching Draco decoder files (`draco_wasm_wrapper.js`, `draco_decoder.wasm`, `draco_decoder.js`), also present in `puppy-threejs-pack/draco/`. `puppy-threejs-pack/dog.glb` is the earlier 23-joint, four-clip pack export and is not loaded by the campus page.
- `assets/images/puppy-reference.jpg` is the real puppy photograph supplied by the user. It is the photographic reference, not a render of the 3D twin.
- The 3D twin is hand-built and is not a scan. Model scale/shape, vitals, growth curve and health are not measurements of the real dog.
