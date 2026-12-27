// Countryside, hills and horizon haze so the campus no longer floats in a void.
// Colour moods per light preset live here: tweak MOODS to taste.
const MOODS = {
  morning:  { lit: 0xffffff, shade: 0xaac4ea, rise: 0.14, glow: 0xffffff, amt: 0.0, filter: '' },
  golden:   { lit: 0xffd566, shade: 0xc96a38, rise: 0.5, glow: 0xffbc28, amt: 0.85,
              filter: 'sepia(.55) saturate(1.9) hue-rotate(-12deg) brightness(1.04)' },
  overcast: { lit: 0xeef2f7, shade: 0x93a2b5, rise: 0.22, glow: 0xffffff, amt: 0.0, filter: '' },
  night:    { lit: 0x3d4f76, shade: 0x111a30, rise: 0.12, glow: 0x39496b, amt: 0.3, filter: '' }
};

export function createHorizon(THREE, scene, clouds) {
  let seed = 1975;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const add = m => { m.userData.horizon = true; m.raycast = () => {}; scene.add(m); return m; };

  // Haze dome: blends ground into sky using the live fog colour.
  const u = { uColor: { value: new THREE.Color(0xb9d4e4) }, uGlow: { value: new THREE.Color() },
    uSun: clouds.sunDir, uRise: { value: 0.14 }, uAmt: { value: 0 } };
  const dome = add(new THREE.Mesh(new THREE.SphereGeometry(2500, 32, 24), new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vDir;
      void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uColor, uGlow, uSun; uniform float uRise, uAmt; varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float a = pow(1.0 - clamp(d.y / uRise, 0.0, 1.0), 2.2);
        if (a < 0.003) discard;
        float toSun = pow(max(dot(normalize(d.xz + 1e-5), normalize(uSun.xz)), 0.0), 3.0);
        float g = uAmt * smoothstep(0.0, 0.04, d.y) * (0.35 + 0.65 * toSun);
        gl_FragColor = vec4(mix(uColor, uGlow, g), a);
      }`
  })));
  dome.renderOrder = -1;
  dome.frustumCulled = false;

  // Tree clumps outside the campus wall (one draw call).
  const COUNT = 3200, dummy = new THREE.Object3D(), tint = new THREE.Color();
  const trees = add(new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial(), COUNT));
  let cx = 0, cz = 0;
  for (let i = 0; i < COUNT; i++) {
    if (i % 16 === 0) do {
      const a = rnd() * Math.PI * 2, r = 135 + rnd() * rnd() * 480;
      cx = Math.cos(a) * r; cz = Math.sin(a) * r;
    } while (Math.max(Math.abs(cx), Math.abs(cz)) < 135);
    const s = 2.2 + rnd() * 2.8;
    dummy.position.set(cx + (rnd() - 0.5) * 30, s * 0.8, cz + (rnd() - 0.5) * 30);
    dummy.scale.set(s, s * (0.8 + rnd() * 0.6), s);
    dummy.updateMatrix();
    trees.setMatrixAt(i, dummy.matrix);
    trees.setColorAt(i, tint.setHSL(0.27 + rnd() * 0.05, 0.55, 0.07 + rnd() * 0.07));
  }
  trees.frustumCulled = false;

  // Low distant hills.
  const SEG = 160, pts = [], idx = [];
  for (let i = 0; i <= SEG; i++) {
    const a = (i % SEG) / SEG * Math.PI * 2;
    const h = 0.4 * (24 + 34 * Math.max(0, 0.4 + 0.5 * Math.sin(a * 3 + 1) + 0.3 * Math.sin(a * 7)) + 6 * Math.sin(a * 19));
    for (const [r, y] of [[600, 0], [740, h], [900, 0]]) pts.push(Math.cos(a) * r, y, Math.sin(a) * r);
    if (i < SEG) for (const o of [i * 3, i * 3 + 1]) idx.push(o, o + 3, o + 1, o + 1, o + 3, o + 4);
  }
  const hillGeo = new THREE.BufferGeometry();
  hillGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  hillGeo.setIndex(idx);
  hillGeo.computeVertexNormals();
  const hills = add(new THREE.Mesh(hillGeo, new THREE.MeshLambertMaterial({ color: 0x16361c, side: THREE.DoubleSide })));

  // Ground skirt: continue the campus ground (same material) out to the horizon.
  const fallback = new THREE.MeshLambertMaterial({ color: 0x1f4a1c });
  let ground = null, skirt = null, tiles = false, wait = 0, tries = 0;
  const bounds = o => {
    o.updateWorldMatrix(true, false);
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    return new THREE.Box3().copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
  };
  const findGround = () => {
    let best = null, area = 150 * 150;
    const size = new THREE.Vector3();
    scene.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || o.userData.horizon || o.name === 'cloudDeck') return;
      if (!/Plane|Box/.test(o.geometry.type)) return;
      bounds(o).getSize(size);
      if (size.y < 3 && size.x * size.z > area) { best = o; area = size.x * size.z; }
    });
    return best;
  };
  const trace = (path, list) => { list.forEach(([x, y], i) => i ? path.lineTo(x, y) : path.moveTo(x, y)); return path; };
  const buildSkirt = () => {
    const { min, max } = ground ? bounds(ground) : { min: new THREE.Vector3(-90, -0.6, -90), max: new THREE.Vector3(90, -0.6, 90) };
    const R = 2200, e = 0.5;
    const shape = trace(new THREE.Shape(), [[-R, -R], [R, -R], [R, R], [-R, R]]);
    if (ground) shape.holes.push(trace(new THREE.Path(),
      [[min.x + e, -max.z + e], [min.x + e, -min.z - e], [max.x - e, -min.z - e], [max.x - e, -max.z + e]]));
    const geo = new THREE.ShapeGeometry(shape), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - min.x) / (max.x - min.x), (p.getY(i) + max.z) / (max.z - min.z));
    const m = ground && ground.material;
    tiles = !!m && !Array.isArray(m) && !m.vertexColors && (!m.map || m.map.wrapS === THREE.RepeatWrapping);
    if (skirt) { scene.remove(skirt); skirt.geometry.dispose(); }
    skirt = add(new THREE.Mesh(geo, tiles ? m : fallback));
    skirt.rotation.x = -Math.PI / 2;
    skirt.position.y = max.y - (ground ? 0.05 : 0);
    trees.position.y = max.y;
    hills.position.y = max.y - 0.5;
  };

  dome.onBeforeRender = (renderer, s, camera) => {
    camera.getWorldPosition(dome.position);
    dome.updateMatrixWorld();
    if (s.fog) u.uColor.value.copy(s.fog.color);
    if (ground && ground.parent) { if (tiles) skirt.material = ground.material; return; }
    if (wait-- > 0 || (!ground && tries > 10)) return;
    wait = 30; tries++;
    ground = findGround();
    if (ground || tries > 10) buildSkirt();
  };

  window.__setMood = key => {
    const m = MOODS[key] || MOODS.morning;
    clouds.uLit.value.setHex(m.lit);
    clouds.uShade.value.setHex(m.shade);
    u.uGlow.value.setHex(m.glow);
    u.uRise.value = m.rise;
    u.uAmt.value = m.amt;
    const sky = document.getElementById('aw-sky');
    if (sky) sky.style.filter = m.filter;
  };
  window.__setMood('morning');
}