# Campus Bio Pixels <br>



<img width="50%" alt="finalll" src="https://github.com/user-attachments/assets/d6c90824-a945-49fa-84e6-0978f0f7c5ce" /><br><br>

***WE WALK THIS CAMPUS EVERY DAY.
HOW MUCH OF IT HAVE WE REALLY SEEN?***

What if you could document the Flora and Fauna in your campus by taking pictures of them?\
What if the pictures you took could be transformed into 3D automatically?\
And see them get simulated in 2D/3D and assigned to their correct location in your campus.\
What if you could research on it?

> A Month Of Discovery,\
> Beyond The Building,\
> A World is Waiting To be Discovered

Update: This is right now just a basic prototype of the 3d view of the campus, testing out first-person mode\
Plan for future: 2D and 3D navigatable Atlas for Flora and Fauna in the campus

<img width="100%" alt="chrome_67OCoELwMx" src="https://github.com/user-attachments/assets/3ee19e3e-1ff7-48a5-bce0-b40ca6e04481" />

## Combat & NPCs (cek_open-world port)

First-person mode ships a full combat sandbox ported from the standalone `cek_open-world.html`:

- **8 weapon slots** — press 1 for the Bio-Scanner (flora/fauna research tool, unchanged), 2-8 for Pistol / Revolver / Shotgun / AK-47 / SMG / RPG-7 / Grenade, with a dedicated 1P viewmodel scene, reload (R), aim-down-sights (RMB), wheel cycling, and fully synthesized gunfire (filtered noise + convolver reverb, per-weapon signatures).
- **108 NPCs** — articulated vertex-colored peds & CE Karunagappally students (mundu/kurta/school uniforms, lanyards, backpacks) patrolling footpaths and idling in dense clusters.
- **Ragdoll physics** — an 11-body Verlet solver with anatomical impulses per hit zone; vehicle impact launches (drive through anyone), blood-feedback FX and zone/distance-aware body-hit audio.
- Gun damage against buildings/props, bullet-hole decals, rockets & grenades, muzzle flash, brass ejection and shell clinks — all procedural, no audio assets.

`src/engine/combatAudio.js`, `npcs.js`, `ragdoll.js` and `weapons.js` own these systems; the bio-scanner and vivarium are untouched.

## Running locally

The app uses a Vite + React toolchain (ES modules, `npm`-managed dependencies). It will not boot from a static file server:

```sh
npm install       # once
npm run dev       # dev server with HMR (http://localhost:5173)
npm run build     # production bundle to dist/
npm run preview   # serve the production build locally
npm test          # dependency-free static check for undefined globals (scripts/check-undef.mjs)
```

Static assets live in `public/`: the puppy reference photo, Draco-compressed `puppy.glb` and Draco decoders, fonts, the bark audio, and the vendored Three.js r128 + AllWeatherJS sky (served from `/vendor/` and `/assets/`).
