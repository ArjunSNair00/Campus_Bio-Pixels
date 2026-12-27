import fs from 'node:fs';
const f='C:/Arjun/Campus_Bio-Pixels/src/engine/vivarium.js';
let s=fs.readFileSync(f,'utf8');
s=s.replace("'assets/audio/dog-call.mp3'","'/assets/audio/dog-call.mp3'");
s=s.replace("'assets/draco/'","'/assets/draco/'");
s=s.replace("'assets/models/puppy.glb'","'/assets/models/puppy.glb'");
fs.writeFileSync(f,s);
console.log([...s.matchAll(/['"]\/assets\/[^'"]+['"]/g)].map(m=>m[0]));
