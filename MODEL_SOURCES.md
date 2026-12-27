# Puppy asset provenance

- `assets/models/puppy.glb` is the updated custom Blender export from `puppy_final.blend`, built with `scripts/07_web_asset.py`; the authored animation cycles are in `scripts/06_anim.py`. The web export uses Draco compression and ships five clips (Idle, Walk, Happy, LookAround, Bark) with a 26-joint rig. The Blender source project lives in the user's local `blender-dog` workspace and is not a runtime dependency.
- `assets/draco/` holds the matching Draco decoder files (`draco_wasm_wrapper.js`, `draco_decoder.wasm`, `draco_decoder.js`), also present in `puppy-threejs-pack/draco/`. `puppy-threejs-pack/dog.glb` is the earlier 23-joint, four-clip pack export and is not loaded by the campus page.
- `assets/images/puppy-reference.jpg` is the real puppy photograph supplied by the user. It is the photographic reference, not a render of the 3D twin.
- The 3D twin is hand-built and is not a scan. Model scale/shape, vitals, growth curve and health are not measurements of the real dog.
