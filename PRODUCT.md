# Product

## Purpose and audience
Campus Bio-Pixels is an interactive browser-based 3D campus explorer for students and visitors learning to identify campus flora and fauna and understand their habitats. The primary job is to inspect a specimen, quickly grasp what it is and where it lives, then explore its biological details. The Puppy Lab adds a focused reference-and-measurement view for the campus puppy.

## Distinctive mechanism
A walkable, orbitable 3D campus connects living campus locations to clickable specimens, Bio-Scanner dossiers, and focused specimen views.

## Capabilities to preserve
- Orbit and FPS exploration, specimen hover/pick/focus/release, scanner and weapons, labels, NPCs, location/lighting presets, rebuild, auto-orbit, HUD toggle, and vivarium day/rain cycle.
- The self-contained campus page embeds its supporting 3D assets and runs with classic Three.js r128.
- Specimen dossiers must keep taxonomy, habitat, ecological role, behavior, fact, and description content. The Puppy Lab keeps photo-based profile, age-specific care, estimate disclaimers, measurement twin, and reference photo.
- Animations must keep specimen behavior readable and grounded; accessibility and responsive controls are required.

## Platform and constraints
- Web, desktop and mobile browsers; the primary artifact is a single self-contained campus_3d.html, reproducibly built by node qa/build-campus.mjs from the original page and qa/vsec*.js sources.
- Preserve the existing 3D campus, Bio-Scanner workflows, routes, and public-facing content unless a change is directly needed for this request.
- Use permissively licensed audio and include source/license credit in the project; audio must not autoplay before a user gesture and must be independently controllable.

## Brand and evidence
- Campus context is TinkerHub CE Karunagappally.
- The dog’s visual reference is the real black pup with white muzzle/chin/chest and white toe markings; the 3D asset is a look-alike, not a scan.
- Dog age, weight, growth, vitals, and care remain estimates or vet-directed guidance, never presented as measured health data.
