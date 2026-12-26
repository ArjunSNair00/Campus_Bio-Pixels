# Puppy asset provenance

- `dog.glb` is the updated custom Blender export from `puppy_final.blend`, built with `scripts/07_web_asset.py`; the authored animation cycles are in `scripts/06_anim.py`. The web export embeds Draco compression and four clips (Idle, Walk, Happy, LookAround). The Blender source project lives in the user's local `blender-dog` workspace and is not a runtime dependency.
- `reference.jpg` is the real puppy photograph supplied by the user. It is the photographic reference, not a render of the 3D twin.
- The 3D twin is hand-built and is not a scan. Model scale/shape, vitals, growth curve and health are not measurements of the real dog.