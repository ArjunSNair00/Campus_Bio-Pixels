// Vehicle models (cars, buses, autos, motorcycles + seated drivers).
// Ported from cek_open-world.html. Convention: +X forward, +Y up, +Z right.
import './compat.js';

const THREE = globalThis.THREE;

// Grounded soft radial-gradient contact shadow texture (used under vehicles & building foundations)
const _contactShadowTex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 18, 128, 128, 122);
  gr.addColorStop(0, 'rgba(0,0,0,0.68)');
  gr.addColorStop(0.55, 'rgba(0,0,0,0.34)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
})();
function addContactShadow(parent, w, l, y = 0.05) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(l, w).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: _contactShadowTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  m.position.y = y;
  parent.add(m);
  return m;
}

// Sharp, high-FPS Vehicle Builders (NO transmission pass, distinct dark reflective glass panes, A/B/C pillars, matte rubber tires)
const _vMatRubber = new THREE.MeshPhysicalMaterial({
  color: 0x18191d,
  roughness: 0.85,
  metalness: 0.04,
  clearcoat: 0.0,
  envMapIntensity: 0.3,
});
const _vMatAlloy = new THREE.MeshStandardMaterial({
  color: 0xc9d0d9,
  roughness: 0.22,
  metalness: 0.9,
  envMapIntensity: 1.35,
});
const _vMatChrome = new THREE.MeshStandardMaterial({
  color: 0xe8edf2,
  roughness: 0.12,
  metalness: 0.95,
  envMapIntensity: 1.5,
});
const _vMatDarkTrim = new THREE.MeshPhysicalMaterial({
  color: 0x1b1f25,
  roughness: 0.85,
  metalness: 0.06,
  clearcoat: 0.0,
  envMapIntensity: 0.35,
});
const _vMatPillar = new THREE.MeshStandardMaterial({
  color: 0x11151b,
  roughness: 0.42,
  metalness: 0.3,
  envMapIntensity: 0.6,
});
const _vMatInterior = new THREE.MeshStandardMaterial({
  color: 0x22252c,
  roughness: 0.92,
  metalness: 0.02,
  envMapIntensity: 0.2,
});
// Ultra-transparent reflective tinted automotive glass (NO transmission pass, crystal clear view into cabin & out in 1P!)
const _vMatGlass = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  roughness: 0.04,
  metalness: 0.0,
  clearcoat: 1.0,
  clearcoatRoughness: 0.04,
  envMapIntensity: 0.85,
  transparent: true,
  opacity: 0.07,
  depthWrite: false,
  side: THREE.DoubleSide,
});
const _vMatHeadHousing = new THREE.MeshStandardMaterial({
  color: 0x101318,
  roughness: 0.2,
  metalness: 0.88,
  envMapIntensity: 1.2,
});
const _vMatHeadlight = new THREE.MeshStandardMaterial({
  color: 0xfffaf0,
  emissive: 0xfff2d2,
  emissiveIntensity: 2.2,
  roughness: 0.1,
  metalness: 0.05,
});
const _vMatHeadLens = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  roughness: 0.04,
  metalness: 0.05,
  clearcoat: 1.0,
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
});
const _vMatTaillight = new THREE.MeshStandardMaterial({
  color: 0x440606,
  emissive: 0xff1f1f,
  emissiveIntensity: 1.7,
  roughness: 0.2,
  metalness: 0.1,
});
const _vMatIndicator = new THREE.MeshStandardMaterial({
  color: 0x553300,
  emissive: 0xff9900,
  emissiveIntensity: 0.9,
  roughness: 0.25,
});
const _vMatSkin = new THREE.MeshStandardMaterial({
  color: 0x8d5f3f,
  roughness: 0.78,
  metalness: 0.02,
});
const _vMatShirt = new THREE.MeshStandardMaterial({
  color: 0x3b6ea5,
  roughness: 0.85,
  metalness: 0.02,
});
const _vMatHair = new THREE.MeshStandardMaterial({
  color: 0x171310,
  roughness: 0.9,
  metalness: 0.02,
});
const _vMatPants = new THREE.MeshStandardMaterial({
  color: 0x1d222b,
  roughness: 0.88,
  metalness: 0.02,
});

// Reusable driver torso + head + arms/hands attached directly to steering wheel/handlebars!
function _attachDriver(grp, seatX, seatY, seatZ, wheelPivot, gripRad, isHandlebar = false) {
  const drv = new THREE.Group();
  drv.visible = false; // visible only while player drives this vehicle
  // Seated torso & legs
  _addPart(
    drv,
    new THREE.CapsuleGeometry(0.145, 0.3, 4, 8).scale(0.82, 1.0, 1.12),
    _vMatShirt,
    seatX,
    seatY + 0.34,
    seatZ,
    0,
    0,
    0.08,
    false
  );
  _addPart(
    drv,
    new THREE.CapsuleGeometry(0.068, 0.3, 4, 8).rotateZ(Math.PI / 2),
    _vMatPants,
    seatX + 0.2,
    seatY + 0.08,
    seatZ - 0.09,
    0,
    0,
    0,
    false
  );
  _addPart(
    drv,
    new THREE.CapsuleGeometry(0.068, 0.3, 4, 8).rotateZ(Math.PI / 2),
    _vMatPants,
    seatX + 0.2,
    seatY + 0.08,
    seatZ + 0.09,
    0,
    0,
    0,
    false
  );
  // Head (hidden ONLY in 1st-person so it never clips the camera!)
  const headGrp = new THREE.Group();
  headGrp.position.set(seatX + 0.02, seatY + 0.64, seatZ);
  _addPart(
    headGrp,
    new THREE.CapsuleGeometry(0.095, 0.06, 5, 10),
    _vMatSkin,
    0,
    0,
    0,
    0,
    0,
    0,
    false
  );
  _addPart(
    headGrp,
    new THREE.SphereGeometry(0.105, 10, 8).scale(1.0, 0.85, 1.0),
    _vMatHair,
    -0.01,
    0.055,
    0,
    0,
    0,
    0,
    false
  );
  drv.add(headGrp);
  // Arms & hands gripping the steering wheel / handlebars so they rotate together in real time!
  [-1, 1].forEach(side => {
    const hz = side * gripRad;
    // Hands attached to rotating wheelPivot so they track steering input!
    _addPart(
      wheelPivot,
      new THREE.SphereGeometry(0.048, 8, 6),
      _vMatSkin,
      isHandlebar ? -0.02 : 0.0,
      0.02,
      hz,
      0,
      0,
      0,
      false
    );
    // Forearm/upper arm connecting shoulder to grip
    _addPart(
      wheelPivot,
      new THREE.CapsuleGeometry(0.04, 0.34, 4, 8).rotateZ(Math.PI / 2),
      _vMatShirt,
      isHandlebar ? -0.19 : -0.17,
      -0.06,
      hz * 0.92,
      0,
      side * 0.16,
      -0.18,
      false
    );
  });
  grp.add(drv);
  grp.userData.driver = drv;
  grp.userData.driverHead = headGrp;
}

const _vehPaintMats = [];
function _makePaintMat(rgb) {
  const col = new THREE.Color(rgb[0], rgb[1], rgb[2]);
  const m = new THREE.MeshPhysicalMaterial({
    color: col,
    metalness: 0.72,
    roughness: 0.28,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.15,
  });
  _vehPaintMats.push(m);
  return m;
}
function _addRecessedHeadlight(grp, x, y, z, w = 0.34, h = 0.12) {
  _addPart(
    grp,
    new THREE.BoxGeometry(0.08, h + 0.02, w + 0.02),
    _vMatHeadHousing,
    x - 0.01,
    y,
    z,
    0,
    0,
    0,
    false
  );
  _addPart(
    grp,
    new THREE.SphereGeometry(Math.min(h, w) * 0.38, 8, 6),
    _vMatHeadlight,
    x + 0.01,
    y,
    z,
    0,
    0,
    0,
    false
  );
  _addPart(grp, new THREE.BoxGeometry(0.025, h, w), _vMatHeadLens, x + 0.04, y, z, 0, 0, 0, false);
}
function _makeAlloyWheel(radius, width, spokes = 5) {
  const g = new THREE.Group();
  const tireM = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width, 22).rotateX(Math.PI / 2),
    _vMatRubber
  );
  tireM.castShadow = true;
  tireM.receiveShadow = true;
  g.add(tireM);
  // Recessed rim barrel
  const rimR = radius * 0.68;
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(rimR, rimR, width + 0.012, 18).rotateX(Math.PI / 2),
    _vMatDarkTrim
  );
  g.add(rim);
  // Outer polished lip
  const lip = new THREE.Mesh(new THREE.TorusGeometry(rimR, radius * 0.06, 8, 20), _vMatAlloy);
  lip.position.z = width * 0.48;
  g.add(lip);
  const lip2 = lip.clone();
  lip2.position.z = -width * 0.48;
  g.add(lip2);
  // Multi-spoke alloy spokes
  for (let i = 0; i < spokes; i++) {
    const a = (i * Math.PI * 2) / spokes;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.08, rimR * 1.75, 0.04), _vMatAlloy);
    sp.position.set(0, 0, width * 0.44);
    sp.rotation.z = a;
    g.add(sp);
    const sp2 = sp.clone();
    sp2.position.z = -width * 0.44;
    g.add(sp2);
  }
  // Center hub cap
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.18, radius * 0.18, width + 0.04, 12).rotateX(Math.PI / 2),
    _vMatChrome
  );
  g.add(hub);
  return g;
}
function _addPart(grp, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, cast = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = cast;
  m.receiveShadow = true;
  grp.add(m);
  return m;
}

function carGeo(body, w = 1.78, h = 1.34, l = 4.22) {
  const grp = new THREE.Group();
  const paint = _makePaintMat(body);
  const halfL = l * 0.5,
    halfW = w * 0.5;
  const lowerH = 0.52,
    beltY = 0.34 + lowerH; // 0.86

  // Grounded soft contact shadow directly beneath the car
  addContactShadow(grp, w * 1.28, l * 1.22, 0.045);

  // Crisp painted lower body slab + sculpted hood & trunk deck
  _addPart(grp, new THREE.BoxGeometry(l, lowerH, w), paint, 0, 0.34 + lowerH * 0.5, 0);
  _addPart(
    grp,
    new THREE.BoxGeometry(l * 0.3, 0.06, w * 0.92),
    paint,
    halfL * 0.64,
    beltY + 0.02,
    0,
    0,
    0,
    -0.04
  );
  _addPart(
    grp,
    new THREE.BoxGeometry(l * 0.2, 0.05, w * 0.92),
    paint,
    -halfL * 0.76,
    beltY + 0.02,
    0,
    0,
    0,
    0.02
  );

  // Distinct front & rear bumpers + side skirts
  _addPart(grp, new THREE.BoxGeometry(0.18, 0.22, w + 0.04), paint, halfL + 0.04, 0.39, 0);
  _addPart(grp, new THREE.BoxGeometry(0.16, 0.12, w * 0.96), _vMatDarkTrim, halfL + 0.05, 0.29, 0);
  _addPart(grp, new THREE.BoxGeometry(0.18, 0.22, w + 0.04), paint, -halfL - 0.04, 0.4, 0);
  _addPart(grp, new THREE.BoxGeometry(0.16, 0.1, w * 0.96), _vMatDarkTrim, -halfL - 0.05, 0.3, 0);
  _addPart(grp, new THREE.BoxGeometry(l * 0.58, 0.09, w + 0.02), _vMatDarkTrim, 0, 0.29, 0);

  // Open see-through interior cabin (dashboard, bucket seats, rear bench, center console) + crisp painted roof panel
  const cabL = l * 0.5,
    cabH = 0.46,
    cabX = -0.16;
  // Proper sculpted RHD dashboard + instrument binnacle + steering wheel + driver
  _addPart(
    grp,
    new THREE.BoxGeometry(0.36, 0.22, w * 0.78),
    _vMatInterior,
    cabX + cabL * 0.31,
    beltY - 0.04,
    0,
    0,
    0,
    0,
    false
  );
  _addPart(
    grp,
    new THREE.BoxGeometry(0.18, 0.1, 0.34),
    _vMatDarkTrim,
    cabX + cabL * 0.2,
    beltY + 0.08,
    0.34,
    0,
    0,
    0,
    false
  );
  const _cWh = new THREE.Group();
  _cWh.position.set(cabX + cabL * 0.14, beltY + 0.01, 0.34);
  _cWh.rotation.z = 0.28;
  _addPart(
    _cWh,
    new THREE.TorusGeometry(0.17, 0.021, 10, 24).rotateY(Math.PI / 2),
    _vMatPillar,
    0,
    0,
    0,
    0,
    0,
    0,
    false
  );
  _addPart(
    _cWh,
    new THREE.CylinderGeometry(0.052, 0.052, 0.036, 12).rotateZ(Math.PI / 2),
    _vMatDarkTrim,
    0,
    0,
    0,
    0,
    0,
    0,
    false
  );
  _addPart(
    _cWh,
    new THREE.BoxGeometry(0.022, 0.032, 0.31),
    _vMatAlloy,
    0,
    -0.01,
    0,
    0,
    0,
    0,
    false
  );
  _addPart(
    _cWh,
    new THREE.BoxGeometry(0.022, 0.15, 0.036),
    _vMatAlloy,
    0,
    -0.085,
    0,
    0,
    0,
    0,
    false
  );
  grp.add(_cWh);
  grp.userData.steerWheel = _cWh;
  grp.userData.steerMode = 'wheel';
  _attachDriver(grp, cabX - 0.06, 0.52, 0.34, _cWh, 0.165, false);
  _addPart(
    grp,
    new THREE.BoxGeometry(cabL * 0.52, 0.08, 0.18),
    _vMatInterior,
    cabX - 0.02,
    0.52,
    0,
    0,
    0,
    0,
    false
  );
  for (const szi of [-w * 0.2, w * 0.2]) {
    _addPart(
      grp,
      new THREE.BoxGeometry(0.36, 0.12, 0.34),
      _vMatInterior,
      cabX + 0.12,
      0.52,
      szi,
      0,
      0,
      0,
      false
    );
    _addPart(
      grp,
      new THREE.BoxGeometry(0.1, 0.34, 0.32),
      _vMatInterior,
      cabX - 0.02,
      0.7,
      szi,
      0,
      0,
      0.16,
      false
    );
  }
  _addPart(
    grp,
    new THREE.BoxGeometry(0.34, 0.12, w * 0.7),
    _vMatInterior,
    cabX - 0.52,
    0.52,
    0,
    0,
    0,
    0,
    false
  );
  _addPart(
    grp,
    new THREE.BoxGeometry(0.1, 0.32, w * 0.7),
    _vMatInterior,
    cabX - 0.66,
    0.68,
    0,
    0,
    0,
    0.14,
    false
  );
  _addPart(
    grp,
    new THREE.BoxGeometry(cabL * 0.92, 0.06, w * 0.88),
    paint,
    cabX,
    beltY + cabH + 0.01,
    0
  );

  // Recessed dark-tinted glossy glass panes (color: 0x0d131a, metalness: 0.9, roughness: 0.08)
  // Sloped front windshield
  _addPart(
    grp,
    new THREE.BoxGeometry(0.05, cabH * 1.16, w * 0.8),
    _vMatGlass,
    cabX + cabL * 0.54,
    beltY + cabH * 0.47,
    0,
    0,
    0,
    0.52,
    false
  );
  // Sloped rear window
  _addPart(
    grp,
    new THREE.BoxGeometry(0.05, cabH * 1.12, w * 0.78),
    _vMatGlass,
    cabX - cabL * 0.53,
    beltY + cabH * 0.47,
    0,
    0,
    0,
    -0.48,
    false
  );
  // Separate front & rear side window panes + distinct A/B/C pillars + door seam lines
  for (const sz of [-1, 1]) {
    const wz = sz * (w * 0.435);
    // Side glass panes
    _addPart(
      grp,
      new THREE.BoxGeometry(cabL * 0.41, cabH * 0.82, 0.03),
      _vMatGlass,
      cabX + cabL * 0.2,
      beltY + cabH * 0.47,
      wz,
      0,
      0,
      0,
      false
    );
    _addPart(
      grp,
      new THREE.BoxGeometry(cabL * 0.36, cabH * 0.82, 0.03),
      _vMatGlass,
      cabX - cabL * 0.22,
      beltY + cabH * 0.47,
      wz,
      0,
      0,
      0,
      false
    );
    // A-pillar (front sloped)
    _addPart(
      grp,
      new THREE.BoxGeometry(0.085, cabH * 1.18, 0.075),
      _vMatPillar,
      cabX + cabL * 0.53,
      beltY + cabH * 0.48,
      wz,
      0,
      0,
      0.52
    );
    // B-pillar (center vertical)
    _addPart(
      grp,
      new THREE.BoxGeometry(0.095, cabH * 0.98, 0.075),
      _vMatPillar,
      cabX - 0.02,
      beltY + cabH * 0.48,
      wz
    );
    // C-pillar (rear sloped)
    _addPart(
      grp,
      new THREE.BoxGeometry(0.11, cabH * 1.14, 0.08),
      _vMatPillar,
      cabX - cabL * 0.52,
      beltY + cabH * 0.48,
      wz,
      0,
      0,
      -0.48
    );
    // Crisp door seam lines on side body panels
    _addPart(
      grp,
      new THREE.BoxGeometry(0.02, lowerH * 0.86, 0.015),
      _vMatPillar,
      cabX + cabL * 0.44,
      0.34 + lowerH * 0.5,
      sz * (halfW + 0.004),
      0,
      0,
      0,
      false
    );
    _addPart(
      grp,
      new THREE.BoxGeometry(0.02, lowerH * 0.86, 0.015),
      _vMatPillar,
      cabX - 0.02,
      0.34 + lowerH * 0.5,
      sz * (halfW + 0.004),
      0,
      0,
      0,
      false
    );
    _addPart(
      grp,
      new THREE.BoxGeometry(0.02, lowerH * 0.82, 0.015),
      _vMatPillar,
      cabX - cabL * 0.45,
      0.34 + lowerH * 0.5,
      sz * (halfW + 0.004),
      0,
      0,
      0,
      false
    );
    // Side mirrors & chrome door handles
    _addPart(
      grp,
      new THREE.BoxGeometry(0.14, 0.1, 0.18),
      _vMatPillar,
      cabX + cabL * 0.4,
      beltY + 0.06,
      sz * (halfW + 0.08)
    );
    _addPart(
      grp,
      new THREE.BoxGeometry(0.16, 0.032, 0.04),
      _vMatChrome,
      cabX + 0.12,
      beltY - 0.12,
      sz * (halfW + 0.02)
    );
    _addPart(
      grp,
      new THREE.BoxGeometry(0.16, 0.032, 0.04),
      _vMatChrome,
      cabX - 0.56,
      beltY - 0.12,
      sz * (halfW + 0.02)
    );
    // Recessed 3-part headlights (housing + emissive bulb core + clear lens) & taillights
    _addRecessedHeadlight(grp, halfL + 0.02, 0.68, sz * w * 0.32, 0.34, 0.12);
    _addPart(
      grp,
      new THREE.BoxGeometry(0.08, 0.12, 0.36),
      _vMatTaillight,
      -halfL - 0.03,
      0.68,
      sz * w * 0.32,
      0,
      0,
      0,
      false
    );
    // Recessed dark wheel wells + matte-black rubber tires with metallic rims
    for (const wx of [l * 0.31, -l * 0.3]) {
      _addPart(
        grp,
        new THREE.CylinderGeometry(0.41, 0.41, 0.28, 16).rotateX(Math.PI / 2),
        _vMatPillar,
        wx,
        0.38,
        sz * (halfW - 0.11),
        0,
        0,
        0,
        false
      );
      const wh = _makeAlloyWheel(0.37, 0.24, 6);
      wh.position.set(wx, 0.37, sz * (halfW - 0.01));
      grp.add(wh);
    }
  }
  // Dark front grille mesh + chrome horizontal emblem bar
  _addPart(grp, new THREE.BoxGeometry(0.06, 0.2, w * 0.46), _vMatPillar, halfL + 0.035, 0.62, 0);
  _addPart(grp, new THREE.BoxGeometry(0.075, 0.032, w * 0.44), _vMatChrome, halfL + 0.04, 0.64, 0);
  return grp;
}

function busGeo(body, w = 2.45, h = 2.5, l = 9.8, stripe = [0.88, 0.86, 0.82]) {
  const grp = new THREE.Group();
  addContactShadow(grp, w * 1.22, l * 1.14, 0.05);
  const paint = _makePaintMat(body);
  const stripeMat = _makePaintMat(stripe);
  const lH = h * 0.46,
    wH = h * 0.38;
  _addPart(grp, new THREE.BoxGeometry(l, lH, w), paint, 0, 0.55 + lH * 0.5, 0);
  _addPart(grp, new THREE.BoxGeometry(l + 0.04, 0.24, w + 0.03), stripeMat, 0, 0.55 + lH, 0);
  _addPart(grp, new THREE.BoxGeometry(l, 0.28, w), paint, 0, 0.55 + h - 0.14, 0);
  _addPart(grp, new THREE.BoxGeometry(l + 0.18, 0.28, w + 0.05), _vMatDarkTrim, 0, 0.56, 0);
  // Roof trim & AC units
  _addPart(
    grp,
    new THREE.BoxGeometry(l * 0.95, 0.12, w * 0.94),
    _vMatChrome,
    0,
    0.55 + h + 0.06,
    0
  );
  _addPart(
    grp,
    new THREE.BoxGeometry(l * 0.2, 0.24, w * 0.56),
    _vMatChrome,
    l * 0.16,
    0.55 + h + 0.18,
    0
  );
  _addPart(
    grp,
    new THREE.BoxGeometry(l * 0.18, 0.22, w * 0.52),
    _vMatChrome,
    -l * 0.18,
    0.55 + h + 0.16,
    0
  );
  // Tinted panoramic windshield & side windows with dark interior seats
  _addPart(
    grp,
    new THREE.BoxGeometry(0.1, h * 0.42, w * 0.9),
    _vMatGlass,
    l * 0.5 + 0.01,
    0.55 + h * 0.66,
    0,
    0,
    0,
    0,
    false
  );
  _addPart(
    grp,
    new THREE.BoxGeometry(l * 0.9, wH, w + 0.02),
    _vMatGlass,
    0,
    0.55 + lH + wH * 0.56,
    0,
    0,
    0,
    0,
    false
  );
  _addPart(
    grp,
    new THREE.BoxGeometry(l * 0.86, 0.18, w * 0.82),
    _vMatInterior,
    0,
    1.25,
    0,
    0,
    0,
    0,
    false
  );
  for (let x = -l * 0.36; x <= l * 0.36; x += 1.15) {
    _addPart(
      grp,
      new THREE.BoxGeometry(0.1, wH + 0.05, w + 0.06),
      paint,
      x,
      0.55 + lH + wH * 0.56,
      0
    );
    _addPart(
      grp,
      new THREE.BoxGeometry(0.45, 0.55, w * 0.32),
      _vMatInterior,
      x,
      1.55,
      -w * 0.26,
      0,
      0,
      0,
      false
    );
    _addPart(
      grp,
      new THREE.BoxGeometry(0.45, 0.55, w * 0.32),
      _vMatInterior,
      x,
      1.55,
      w * 0.26,
      0,
      0,
      0,
      false
    );
  }
  // Destination board raised high above windshield so it never blocks driver's 1P view!
  _addPart(
    grp,
    new THREE.BoxGeometry(0.12, 0.2, w * 0.62),
    _vMatDarkTrim,
    l * 0.5 + 0.02,
    0.55 + h - 0.08,
    0
  );
  // Proper RHD Bus dashboard + large angled steering wheel + driver
  _addPart(
    grp,
    new THREE.BoxGeometry(0.46, 0.34, w * 0.86),
    _vMatInterior,
    l * 0.5 - 0.42,
    1.56,
    0,
    0,
    0,
    0,
    false
  );
  _addPart(
    grp,
    new THREE.BoxGeometry(0.24, 0.12, 0.42),
    _vMatDarkTrim,
    l * 0.5 - 0.54,
    1.74,
    0.68,
    0,
    0,
    0,
    false
  );
  const _bWh = new THREE.Group();
  _bWh.position.set(l * 0.5 - 0.78, 1.72, 0.68);
  _bWh.rotation.z = 0.62;
  _addPart(
    _bWh,
    new THREE.TorusGeometry(0.26, 0.026, 10, 26).rotateY(Math.PI / 2),
    _vMatPillar,
    0,
    0,
    0,
    0,
    0,
    0,
    false
  );
  _addPart(
    _bWh,
    new THREE.CylinderGeometry(0.065, 0.065, 0.048, 12).rotateZ(Math.PI / 2),
    _vMatDarkTrim,
    0,
    0,
    0,
    0,
    0,
    0,
    false
  );
  _addPart(_bWh, new THREE.BoxGeometry(0.028, 0.04, 0.5), _vMatAlloy, 0, -0.02, 0, 0, 0, 0, false);
  _addPart(
    _bWh,
    new THREE.BoxGeometry(0.028, 0.24, 0.045),
    _vMatAlloy,
    0,
    -0.12,
    0,
    0,
    0,
    0,
    false
  );
  grp.add(_bWh);
  grp.userData.steerWheel = _bWh;
  grp.userData.steerMode = 'wheel';
  _attachDriver(grp, l * 0.5 - 1.08, 1.62, 0.68, _bWh, 0.245, false);
  for (const sz of [-1, 1]) {
    _addPart(
      grp,
      new THREE.BoxGeometry(0.1, 0.22, 0.4),
      _vMatHeadlight,
      l * 0.5 + 0.03,
      0.55 + h * 0.2,
      sz * w * 0.34,
      0,
      0,
      0,
      false
    );
    _addPart(
      grp,
      new THREE.BoxGeometry(0.1, 0.24, 0.34),
      _vMatTaillight,
      -l * 0.5 - 0.03,
      0.55 + h * 0.22,
      sz * w * 0.36,
      0,
      0,
      0,
      false
    );
    _addPart(
      grp,
      new THREE.BoxGeometry(0.26, 0.38, 0.12),
      _vMatDarkTrim,
      l * 0.5 + 0.08,
      0.55 + h * 0.62,
      sz * (w * 0.53)
    );
    for (const wx of [l * 0.32, -l * 0.31]) {
      const wh = _makeAlloyWheel(0.52, 0.34, 6);
      wh.position.set(wx, 0.52, sz * (w * 0.5 - 0.02));
      grp.add(wh);
    }
  }
  return grp;
}

function autoGeo(body = [0.9, 0.7, 0.05], w = 1.42, h = 1.48, l = 2.65) {
  const grp = new THREE.Group();
  addContactShadow(grp, w * 1.28, l * 1.22, 0.045);
  const paint = _makePaintMat(body);
  const canopy = new THREE.MeshStandardMaterial({
    color: 0x16241b,
    roughness: 0.86,
    metalness: 0.05,
  });
  _addPart(grp, new THREE.BoxGeometry(l * 0.72, h * 0.42, w), paint, -l * 0.12, 0.3 + h * 0.21, 0);
  _addPart(
    grp,
    new THREE.BoxGeometry(l * 0.42, h * 0.28, w * 0.76),
    paint,
    l * 0.22,
    0.3 + h * 0.14,
    0
  );
  _addPart(
    grp,
    new THREE.BoxGeometry(l * 0.78, h * 0.12, w * 0.96),
    canopy,
    -l * 0.04,
    0.3 + h * 0.94,
    0
  );
  _addPart(
    grp,
    new THREE.BoxGeometry(l * 0.34, h * 0.52, w * 0.92),
    canopy,
    -l * 0.32,
    0.3 + h * 0.66,
    0
  );
  _addPart(
    grp,
    new THREE.BoxGeometry(0.06, h * 0.56, w * 0.84),
    _vMatGlass,
    l * 0.3,
    0.3 + h * 0.64,
    0,
    0,
    0,
    0,
    false
  );
  _addPart(
    grp,
    new THREE.BoxGeometry(0.45, 0.22, w * 0.72),
    _vMatInterior,
    -l * 0.18,
    0.68,
    0,
    0,
    0,
    0,
    false
  );
  const _aWh = new THREE.Group();
  _aWh.position.set(0.36, 0.98, 0);
  _addPart(
    _aWh,
    new THREE.CylinderGeometry(0.02, 0.02, 0.6, 8).rotateX(Math.PI / 2),
    _vMatChrome,
    0,
    0,
    0,
    0,
    0,
    0,
    false
  );
  _addPart(
    _aWh,
    new THREE.CylinderGeometry(0.028, 0.028, 0.14, 8).rotateX(Math.PI / 2),
    _vMatPillar,
    0,
    0,
    -0.28,
    0,
    0,
    0,
    false
  );
  _addPart(
    _aWh,
    new THREE.CylinderGeometry(0.028, 0.028, 0.14, 8).rotateX(Math.PI / 2),
    _vMatPillar,
    0,
    0,
    0.28,
    0,
    0,
    0,
    false
  );
  grp.add(_aWh);
  grp.userData.steerWheel = _aWh;
  grp.userData.steerMode = 'bar';
  _attachDriver(grp, -0.2, 0.78, 0, _aWh, 0.27, true);
  for (const sz of [-1, 1]) {
    _addPart(
      grp,
      new THREE.CylinderGeometry(0.032, 0.032, h * 0.55, 6),
      _vMatDarkTrim,
      l * 0.28,
      0.3 + h * 0.64,
      sz * w * 0.42
    );
    _addPart(
      grp,
      new THREE.CylinderGeometry(0.032, 0.032, h * 0.55, 6),
      _vMatDarkTrim,
      -l * 0.02,
      0.3 + h * 0.64,
      sz * w * 0.44
    );
    const wh = _makeAlloyWheel(0.28, 0.18, 4);
    wh.position.set(-l * 0.28, 0.28, sz * w * 0.46);
    grp.add(wh);
    _addPart(
      grp,
      new THREE.BoxGeometry(0.08, 0.1, 0.18),
      _vMatTaillight,
      -l * 0.49,
      0.58,
      sz * w * 0.36,
      0,
      0,
      0,
      false
    );
  }
  const fwh = _makeAlloyWheel(0.28, 0.18, 4);
  fwh.position.set(l * 0.36, 0.28, 0);
  grp.add(fwh);
  _addPart(
    grp,
    new THREE.CylinderGeometry(0.1, 0.1, 0.12, 12).rotateZ(Math.PI / 2),
    _vMatHeadlight,
    l * 0.44,
    0.3 + h * 0.34,
    0,
    0,
    0,
    0,
    false
  );
  return grp;
}

function bikeGeo(body = [0.78, 0.1, 0.08]) {
  const grp = new THREE.Group();
  addContactShadow(grp, 0.9, 2.3, 0.045);
  const paint = _makePaintMat(body);
  const rw = _makeAlloyWheel(0.31, 0.14, 5);
  rw.position.set(-0.72, 0.31, 0);
  grp.add(rw);
  const fw = _makeAlloyWheel(0.31, 0.12, 5);
  fw.position.set(0.72, 0.31, 0);
  grp.add(fw);
  _addPart(grp, new THREE.BoxGeometry(0.55, 0.08, 0.24), _vMatDarkTrim, -0.44, 0.36, 0);
  _addPart(grp, new THREE.BoxGeometry(0.52, 0.36, 0.3), _vMatAlloy, 0.02, 0.44, 0);
  _addPart(grp, new THREE.BoxGeometry(0.28, 0.2, 0.34), _vMatDarkTrim, 0.08, 0.56, 0);
  _addPart(
    grp,
    new THREE.CylinderGeometry(0.045, 0.055, 0.92, 10).rotateZ(Math.PI / 2),
    _vMatChrome,
    -0.38,
    0.3,
    0.2
  );
  _addPart(grp, new THREE.BoxGeometry(0.64, 0.28, 0.36), paint, 0.22, 0.82, 0);
  _addPart(grp, new THREE.BoxGeometry(0.68, 0.14, 0.28), _vMatInterior, -0.36, 0.72, 0);
  _addPart(grp, new THREE.BoxGeometry(0.42, 0.08, 0.2), paint, -0.82, 0.74, 0);
  _addPart(
    grp,
    new THREE.BoxGeometry(0.06, 0.1, 0.16),
    _vMatTaillight,
    -0.98,
    0.76,
    0,
    0,
    0,
    0,
    false
  );
  for (const sz of [-0.1, 0.1])
    _addPart(
      grp,
      new THREE.CylinderGeometry(0.032, 0.035, 0.76, 8),
      _vMatChrome,
      0.6,
      0.66,
      sz,
      0,
      0,
      0.28
    );
  _addPart(grp, new THREE.BoxGeometry(0.18, 0.16, 0.2), paint, 0.68, 0.96, 0);
  _addPart(
    grp,
    new THREE.CylinderGeometry(0.11, 0.11, 0.12, 12).rotateZ(Math.PI / 2),
    _vMatHeadlight,
    0.78,
    0.94,
    0,
    0,
    0,
    0,
    false
  );
  const _mWh = new THREE.Group();
  _mWh.position.set(0.48, 1.04, 0);
  _addPart(
    _mWh,
    new THREE.CylinderGeometry(0.022, 0.022, 0.76, 10).rotateX(Math.PI / 2),
    _vMatChrome,
    0,
    0,
    0,
    0,
    0,
    0,
    false
  );
  _addPart(
    _mWh,
    new THREE.CylinderGeometry(0.03, 0.03, 0.16, 8).rotateX(Math.PI / 2),
    _vMatPillar,
    -0.02,
    0,
    -0.35,
    0,
    0,
    0,
    false
  );
  _addPart(
    _mWh,
    new THREE.CylinderGeometry(0.03, 0.03, 0.16, 8).rotateX(Math.PI / 2),
    _vMatPillar,
    -0.02,
    0,
    0.35,
    0,
    0,
    0,
    false
  );
  // Analog speedo/tach gauge cluster mounted on handlebars
  _addPart(
    _mWh,
    new THREE.CylinderGeometry(0.065, 0.065, 0.04, 12).rotateZ(Math.PI / 2),
    _vMatDarkTrim,
    0.1,
    0.04,
    -0.06,
    0,
    0,
    -0.35,
    false
  );
  _addPart(
    _mWh,
    new THREE.CylinderGeometry(0.065, 0.065, 0.04, 12).rotateZ(Math.PI / 2),
    _vMatDarkTrim,
    0.1,
    0.04,
    0.06,
    0,
    0,
    -0.35,
    false
  );
  _addPart(
    _mWh,
    new THREE.BoxGeometry(0.05, 0.09, 0.13),
    _vMatChrome,
    0.04,
    0.15,
    -0.36,
    0,
    0.12,
    0,
    false
  );
  _addPart(
    _mWh,
    new THREE.BoxGeometry(0.05, 0.09, 0.13),
    _vMatChrome,
    0.04,
    0.15,
    0.36,
    0,
    -0.12,
    0,
    false
  );
  grp.add(_mWh);
  grp.userData.steerWheel = _mWh;
  grp.userData.steerMode = 'bar';
  _attachDriver(grp, -0.22, 0.74, 0, _mWh, 0.34, true);
  return grp;
}

export { addContactShadow, _attachDriver, _makePaintMat, _vehPaintMats, _addPart };
export { carGeo, busGeo, autoGeo, bikeGeo } from './keralaVehicles.js';
