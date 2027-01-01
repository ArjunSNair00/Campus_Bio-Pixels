// Kerala vehicles. +X forward, +Y up, +Z right (RHD). Cabins are hollow for first person.
import './compat.js';
import {
  addContactShadow,
  _addPart as P,
  _makePaintMat as paintMat,
  _attachDriver,
} from './models.js';
const THREE = globalThis.THREE,
  PI = Math.PI;

const std = (color, roughness = 0.8, metalness = 0.05, o = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
const rubber = std(0x151619, 0.9),
  dark = std(0x1c2027),
  seat = std(0x2b2e36, 0.95),
  chrome = std(0xdfe5ea, 0.2, 0.9),
  lamp = std(0xfffaf0, 0.1, 0, { emissive: 0xfff2d2, emissiveIntensity: 1.8 }),
  tail = std(0x550808, 0.3, 0, { emissive: 0xff1f1f, emissiveIntensity: 1.2 }),
  amber = std(0x663800, 0.3, 0, { emissive: 0xff9900, emissiveIntensity: 0.8 }),
  glass = new THREE.MeshBasicMaterial({
    color: 0xbfd8e6,
    transparent: true,
    opacity: 0.06,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

const box = (g, sx, sy, sz, m, x, y, z, rz = 0) =>
  P(g, new THREE.BoxGeometry(sx, sy, sz), m, x, y, z, 0, 0, rz);
function tube(g, a, b, r, m) {
  const A = new THREE.Vector3(...a),
    d = new THREE.Vector3(...b).sub(A),
    len = d.length();
  const c = P(g, new THREE.CylinderGeometry(r, r, len, 8), m, 0, 0, 0);
  c.position.copy(A).addScaledVector(d, 0.5);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return c;
}
function quad(g, a, b, c, d, m = glass) {
  const q = new THREE.BufferGeometry();
  q.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)
  );
  q.computeVertexNormals();
  const o = P(g, q, m, 0, 0, 0, 0, 0, 0, false);
  return o;
}
function extrude(g, shape, depth, m, z = 0) {
  const e = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 12 });
  e.translate(0, 0, -depth / 2);
  return P(g, e, m, 0, 0, z);
}
const poly = (g, pts, depth, m, z = 0) =>
  extrude(g, new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), depth, m, z);
// Side panel from x0 to x1 with wheel arches cut out; top = points listed front to rear
function side(g, x0, x1, yb, top, arches, r, z, m, t = 0.06) {
  const s = new THREE.Shape();
  s.moveTo(x0, yb);
  for (const c of arches)
    if (c > x0 && c < x1) {
      s.lineTo(c - r, yb);
      s.absarc(c, yb, r, PI, 0, true);
    }
  s.lineTo(x1, yb);
  for (const p of top) s.lineTo(...p);
  extrude(g, s, t, m, z);
}
function label(g, text, w, h, x, y, z, ry, bg = '#fff', fg = '#111') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = Math.round((1024 * h) / w);
  const k = c.getContext('2d');
  k.fillStyle = bg;
  k.fillRect(0, 0, c.width, c.height);
  k.fillStyle = fg;
  k.textAlign = 'center';
  k.textBaseline = 'middle';
  k.font = `bold ${c.height * 0.65}px "Noto Sans Malayalam",sans-serif`;
  k.fillText(text, 512, c.height / 2, 990);
  P(
    g,
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }),
    x,
    y,
    z,
    0,
    ry,
    0,
    false
  );
}
// Speedometer dial facing the driver
function dial(g, r, x, y, z) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const k = c.getContext('2d');
  k.fillStyle = '#090b0e';
  k.fillRect(0, 0, 128, 128);
  k.strokeStyle = '#eee';
  k.lineWidth = 3;
  for (let i = 0; i <= 12; i++) {
    const a = PI * (0.75 + i * 0.125);
    k.beginPath();
    k.moveTo(64 + 46 * Math.cos(a), 64 + 46 * Math.sin(a));
    k.lineTo(64 + 58 * Math.cos(a), 64 + 58 * Math.sin(a));
    k.stroke();
  }
  k.strokeStyle = '#f33';
  k.beginPath();
  k.moveTo(64, 64);
  k.lineTo(28, 80);
  k.stroke();
  k.fillStyle = '#eee';
  k.textAlign = 'center';
  k.fillText('km/h', 64, 98);
  P(
    g,
    new THREE.CircleGeometry(r, 20),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }),
    x,
    y,
    z,
    0,
    -PI / 2,
    0,
    false
  );
}
function driver(g, x, y, z, s, r, isBar) {
  const n = s.children.length;
  _attachDriver(g, x, y, z, s, r, isBar);
  const arms = new THREE.Group(),
    d = g.userData.driver;
  for (const m of s.children.slice(n)) arms.add(m);
  Object.defineProperty(arms, 'visible', { get: () => d.visible, set() {} });
  s.add(arms);
}
function wheel(g, r, wd, x, z, spokes = 6, m = chrome) {
  const w = new THREE.Group();
  w.position.set(x, r, z);
  g.add(w);
  const t = wd * 0.35;
  P(w, new THREE.TorusGeometry(r - t, t, 10, 24), rubber, 0, 0, 0);
  P(w, new THREE.TorusGeometry(r - t * 2, 0.015, 6, 24), chrome, 0, 0, 0);
  for (let i = 0; i < spokes; i++)
    P(
      w,
      new THREE.BoxGeometry(spokes > 8 ? 0.008 : r * 0.14, (r - t * 2) * 2, wd * 0.3),
      m,
      0,
      0,
      0,
      0,
      0,
      (i * PI) / spokes
    );
  P(w, new THREE.CylinderGeometry(r * 0.18, r * 0.18, wd * 0.8, 10), dark, 0, 0, 0, PI / 2);
}
function steering(g, x, y, z, R, tilt) {
  const s = new THREE.Group();
  s.position.set(x, y, z);
  s.rotation.z = tilt;
  g.add(s);
  P(s, new THREE.TorusGeometry(R, R * 0.11, 10, 32), dark, 0, 0, 0, 0, PI / 2);
  box(s, 0.035, R * 0.5, R * 0.6, dark, 0, -0.01, 0);
  box(s, 0.02, 0.035, R * 1.9, seat, 0, 0, 0);
  box(s, 0.02, R, 0.04, seat, 0, -R / 2, 0);
  tube(g, [x, y, z], [x + 0.25, y - 0.14, z], 0.03, dark); // column
  for (const d of [-1, 1])
    tube(g, [x + 0.08, y - 0.04, z], [x + 0.05, y, z + d * R * 0.9], 0.012, dark); // stalks
  g.userData.steerWheel = s;
  g.userData.steerMode = 'wheel';
  return s;
}
function bar(g, x, y, half, mirrors = true) {
  const s = new THREE.Group();
  s.position.set(x, y, 0);
  g.add(s);
  tube(s, [0, 0, -half], [0, 0, half], 0.018, chrome);
  for (const d of [-1, 1]) {
    tube(s, [0, 0, d * (half - 0.09)], [0, 0, d * (half + 0.06)], 0.028, rubber);
    tube(s, [0.05, 0, d * (half - 0.1)], [0.07, 0, d * (half + 0.03)], 0.009, chrome); // levers
    if (!mirrors) continue;
    tube(s, [0, 0, d * 0.22], [0.04, 0.17, d * (half + 0.02)], 0.008, dark);
    box(s, 0.03, 0.08, 0.13, chrome, 0.04, 0.19, d * (half + 0.04));
  }
  box(s, 0.09, 0.06, 0.16, dark, 0.07, 0.02, 0);
  dial(s, 0.045, 0.02, 0.04, 0);
  g.userData.steerWheel = s;
  g.userData.steerMode = 'bar';
  return s;
}

// White sedan
function carGeo(body = [0.85, 0.86, 0.88], w = 1.7, h = 1.51, l = 4.3) {
  const g = new THREE.Group(),
    paint = paintMat(body),
    a = l / 2,
    hw = w / 2,
    r = Math.max(h, 1.51) - 0.04;
  addContactShadow(g, w * 1.25, l * 1.2, 0.045);
  for (const s of [-1, 1]) {
    side(
      g,
      -a,
      a,
      0.3,
      [
        [a, 0.7],
        [a - 0.18, 0.82],
        [0.75, 0.93],
        [-1.55, 1],
        [-a + 0.05, 1.02],
        [-a, 0.85],
      ],
      [-1.2, 1.38],
      0.37,
      s * (hw - 0.05),
      paint,
      0.1
    );
    box(g, 1.9, 0.34, 0.03, dark, -0.25, 0.72, s * (hw - 0.11));
    const b = s * (hw - 0.03),
      t = s * (hw - 0.15);
    quad(g, [0.75, 0.93, b], [0.22, r, t], [-0.45, r, t], [-0.45, 0.95, b]);
    quad(g, [-0.45, 0.95, b], [-0.45, r, t], [-1, r, t], [-1.45, 0.99, b]);
    tube(g, [0.75, 0.93, b], [0.22, r, t], 0.035, paint);
    tube(g, [-0.45, 0.95, b], [-0.45, r, t], 0.035, dark);
    tube(g, [0.22, r, t], [-1, r, t], 0.035, paint);
    tube(g, [-1, r, t], [-1.53, 0.98, b], 0.07, paint);
    box(g, 0.13, 0.12, 0.22, paint, 0.62, 1.02, s * (hw + 0.11));
    for (const x of [0.05, -0.75]) box(g, 0.15, 0.03, 0.02, chrome, x, 0.86, s * (hw + 0.005));
    box(g, 0.22, 0.12, 0.38, lamp, a - 0.12, 0.72, s * 0.56, 0.35);
    box(g, 0.06, 0.24, 0.2, tail, -a, 0.82, s * (hw - 0.13));
    P(g, new THREE.SphereGeometry(0.05, 10, 8), lamp, a + 0.02, 0.43, s * 0.64);
    for (const x of [1.38, -1.2]) wheel(g, 0.31, 0.2, x, s * (hw - 0.1), 8);
    box(g, 0.46, 0.13, 0.46, seat, -0.15, 0.5, s * 0.36);
    box(g, 0.13, 0.6, 0.44, seat, -0.46, 0.81, s * 0.36, 0.16);
    box(g, 0.09, 0.17, 0.24, seat, -0.52, 1.19, s * 0.36);
    tube(g, [0.72, 0.95, s * 0.05], [0.6, 1.07, s * 0.55], 0.009, dark);
  }
  box(g, 2.3, 0.08, w - 0.18, dark, -0.4, 0.33, 0);
  box(g, 0.46, 0.15, w - 0.18, seat, -0.98, 0.52, 0);
  box(g, 0.14, 0.52, w - 0.18, seat, -1.25, 0.8, 0, 0.18);
  box(g, 0.28, 0.04, w - 0.2, dark, -1.42, 0.97, 0);
  poly(
    g,
    [
      [0.75, 0.93],
      [a - 0.18, 0.82],
      [a, 0.7],
      [a, 0.66],
      [a - 0.18, 0.78],
      [0.75, 0.89],
    ],
    w - 0.08,
    paint
  );
  poly(
    g,
    [
      [-1.55, 0.99],
      [-a + 0.05, 1.02],
      [-a, 0.86],
      [-a + 0.06, 0.86],
      [-a + 0.09, 0.97],
      [-1.55, 0.95],
    ],
    w - 0.08,
    paint
  );
  box(g, 0.18, 0.4, w, paint, a - 0.06, 0.48, 0);
  box(g, 0.05, 0.17, w * 0.55, dark, a + 0.04, 0.43, 0);
  box(g, 0.05, 0.1, 0.48, dark, a + 0.01, 0.64, 0);
  box(g, 0.05, 0.035, 0.52, chrome, a + 0.02, 0.71, 0);
  box(g, 0.14, 0.58, w, paint, -a + 0.05, 0.63, 0);
  quad(
    g,
    [0.75, 0.93, -hw + 0.04],
    [0.75, 0.93, hw - 0.04],
    [0.22, r, hw - 0.15],
    [0.22, r, -hw + 0.15]
  );
  quad(
    g,
    [-1.55, 0.99, -hw + 0.05],
    [-1.55, 0.99, hw - 0.05],
    [-1, r, hw - 0.15],
    [-1, r, -hw + 0.15]
  );
  box(g, 1.24, 0.05, w - 0.27, paint, -0.39, r + 0.02, 0);
  poly(
    g,
    [
      [0.42, 0.78],
      [0.46, 0.92],
      [0.75, 0.93],
      [0.75, 0.6],
      [0.52, 0.6],
    ],
    w - 0.16,
    dark
  );
  box(g, 0.12, 0.05, 0.34, dark, 0.45, 0.985, 0.34);
  for (const z of [0.27, 0.41]) dial(g, 0.05, 0.435, 0.925, z);
  label(g, 'FM 91.9  ♪', 0.24, 0.13, 0.415, 0.86, 0, -PI / 2, '#0a1830', '#8fd0ff');
  for (const z of [-0.66, -0.18, 0.18, 0.66]) box(g, 0.02, 0.05, 0.12, chrome, 0.44, 0.87, z);
  tube(g, [0.25, 0.4, 0], [0.18, 0.68, 0], 0.018, chrome);
  P(g, new THREE.SphereGeometry(0.04, 10, 8), dark, 0.18, 0.7, 0);
  box(g, 0.03, 0.07, 0.22, dark, 0.24, r - 0.1, 0);
  label(g, 'KL 07 CD 4521', 0.5, 0.12, a + 0.07, 0.55, 0, PI / 2);
  label(g, 'KL 07 CD 4521', 0.5, 0.12, -a - 0.03, 0.68, 0, -PI / 2);
  const s = steering(g, 0.14, 0.87, 0.34, 0.17, 0.28);
  driver(g, -0.22, 0.52, 0.34, s, 0.165, false);
  return g;
}

// Buses: a yellow colour gives the college bus, anything else the KSRTC bus
function busGeo(body, w, h, l) {
  return coach(!!body && body[0] > 0.5 && body[1] > 0.4 && body[2] < 0.35, w, h, l);
}
function collegeBusGeo(w, h, l) {
  return coach(true, w, h, l);
}
function coach(college, w = 2.45, h = 2.5, l = 9.8) {
  const g = new THREE.Group(),
    a = l / 2,
    hw = w / 2,
    roof = 0.55 + h;
  const low = paintMat(college ? [0.93, 0.55, 0.005] : [0.55, 0.015, 0.015]),
    up = college ? low : paintMat([0.85, 0.66, 0.22]);
  addContactShadow(g, w * 1.22, l * 1.14, 0.05);
  const arches = [-l * 0.31, l * 0.32];
  for (const [x0, x1, s] of [
    [-a, a, 1],
    [-a, 3.85, -1],
    [4.6, a, -1],
  ]) {
    side(
      g,
      x0,
      x1,
      0.6,
      [
        [x1, 1.75],
        [x0, 1.75],
      ],
      arches,
      0.6,
      s * (hw - 0.03),
      low
    );
    if (!college) box(g, x1 - x0, 0.12, 0.02, up, (x0 + x1) / 2, 1.66, s * (hw + 0.01));
  }
  for (const s of [-1, 1]) {
    const z = s * (hw - 0.03),
      ry = s > 0 ? 0 : PI;
    box(g, l, 0.35, 0.07, up, 0, roof - 0.17, z);
    for (let x = -a + 0.05; x <= a; x += 1.08)
      box(g, 0.07, roof - 2.05, 0.08, up, x, (roof + 1.75) / 2 - 0.17, z);
    if (college) {
      quad(g, [-a, 1.76, z], [a - 1, 1.76, z], [a - 1, roof - 0.35, z], [-a, roof - 0.35, z]);
      tube(g, [-a, 2.35, z], [a - 1, 2.35, z], 0.015, dark);
      label(
        g,
        'COLLEGE OF ENGINEERING KARUNAGAPPALLY',
        6.4,
        0.36,
        -0.2,
        1.45,
        s * (hw + 0.025),
        ry,
        '#f7c400',
        '#0a2a9c'
      );
    } else {
      const x0 = -4.6,
        c = new THREE.Shape();
      c.moveTo(x0, 0.65);
      c.lineTo(-3.66, 0.65);
      c.absarc(-3.04, 0.6, 0.62, PI, 0, true);
      c.lineTo(-1.6, 0.65);
      c.quadraticCurveTo(-1.2, 1.55, 2.6, 1.72);
      c.lineTo(0.2, 1.72);
      c.quadraticCurveTo(-3.8, 1.7, x0, 0.65);
      extrude(g, c, 0.02, up, s * (hw + 0.012));
      for (const y of [1.9, 2.02]) tube(g, [-a, y, z], [s < 0 ? 3.85 : a - 1, y, z], 0.018, up);
      label(g, 'കെ.എസ്.ആർ.ടി.സി', 1.6, 0.24, 2, 1.25, s * (hw + 0.025), ry, '#8c0a0a', '#ffe9a0');
      for (const q of [0.75, 0.98])
        P(g, new THREE.SphereGeometry(0.095, 12, 8), lamp, a + 0.04, 1.08, s * q);
    }
    if (college) box(g, 0.12, 0.2, 0.4, lamp, a + 0.03, 1.05, s * 0.9);
    box(g, 0.08, 0.24, 0.28, tail, -a - 0.03, 1.1, s * 0.9);
    tube(g, [a, 2.5, s * (hw - 0.05)], [a + 0.35, 2.35, s * (hw + 0.25)], 0.022, dark);
    box(g, 0.07, 0.42, 0.22, dark, a + 0.35, 2.15, s * (hw + 0.25));
    for (const x of arches) wheel(g, 0.52, 0.32, x, s * (hw - 0.2), 8);
    tube(g, [3.4, roof - 0.3, s * 0.35], [-4.4, roof - 0.3, s * 0.35], 0.016, chrome);
    tube(g, [a + 0.06, 1.8, s * 0.1], [a + 0.07, 2.2, s * 0.8], 0.012, dark);
  }
  for (const x of [4.22])
    for (let i = 0; i < 2; i++)
      box(g, 0.6, 0.06, 0.35, dark, x, 0.65 + i * 0.25, -hw + 0.2 + i * 0.35);
  box(g, 8.2, 0.08, w - 0.08, dark, -0.75, 1.15, 0);
  box(g, 1.55, 0.08, 1.6, dark, 4.1, 1.15, 0.4);
  for (let x = 2.5; x > -3.5; x -= 0.82)
    for (const [z, wd] of [
      [-0.72, 0.75],
      [0.62, 0.95],
    ]) {
      box(g, 0.4, 0.1, wd, seat, x, 1.6, z);
      box(g, 0.09, 0.62, wd, seat, x - 0.22, 1.92, z, 0.1);
    }
  box(g, l + 0.05, 0.14, w + 0.04, up, 0, roof + 0.06, 0);
  box(g, l - 0.2, 0.08, w - 0.15, up, 0, roof + 0.16, 0);
  box(g, 0.08, 1.18, w, low, a, 1.19, 0);
  box(g, 0.1, college ? 0.08 : 0.26, w, up, a + 0.01, 1.64, 0);
  box(g, 0.08, 0.34, w, up, a, roof - 0.17, 0);
  box(g, 0.2, 0.3, w + 0.02, low, a + 0.04, 0.72, 0);
  if (college)
    for (const y of [1, 1.2])
      for (const z of [-0.3, 0.3]) box(g, 0.03, 0.14, 0.55, dark, a + 0.05, y, z);
  else for (let i = 0; i < 5; i++) box(g, 0.03, 0.045, 0.85, dark, a + 0.05, 0.95 + i * 0.1, 0);
  for (const z of [-hw + 0.04, hw - 0.04])
    box(g, 0.08, roof - 2.1, 0.07, up, a, (roof + 1.44) / 2, z);
  quad(
    g,
    [a, 1.78, -hw + 0.07],
    [a, 1.78, hw - 0.07],
    [a, roof - 0.34, hw - 0.07],
    [a, roof - 0.34, -hw + 0.07]
  );
  box(g, 0.08, 1.3, w, low, -a, 1.25, 0);
  box(g, 0.08, 0.55, w, up, -a, roof - 0.27, 0);
  quad(g, [-a, 1.9, -hw], [-a, 1.9, hw], [-a, roof - 0.55, hw], [-a, roof - 0.55, -hw]);
  if (college) {
    label(
      g,
      'COLLEGE OF ENGINEERING',
      w - 0.12,
      0.2,
      a + 0.06,
      roof - 0.44,
      0,
      PI / 2,
      '#0b0b0d',
      '#fff'
    );
    label(
      g,
      'KARUNAGAPPALLY  GOVT. OF KERALA',
      w - 0.12,
      0.13,
      a + 0.06,
      roof - 0.61,
      0,
      PI / 2,
      '#0b0b0d',
      '#fff'
    );
  } else {
    label(g, 'KSRTC', 0.95, 0.28, a + 0.06, roof - 0.49, 0.55, PI / 2, '#a80d0d', '#fff');
    label(g, 'കൊല്ലം', 0.75, 0.22, a + 0.06, roof - 0.49, -0.6, PI / 2);
  }
  const plate = college ? 'KL 23 Q 4071' : 'KL 15 A 2231';
  label(g, plate, 0.65, 0.15, a + 0.15, 0.72, 0, PI / 2, '#ffcc00');
  label(g, plate, 0.65, 0.15, -a - 0.06, 0.9, 0, -PI / 2, '#ffcc00');
  box(g, 0.34, 0.3, 1.1, dark, a - 0.24, 1.6, 0.64);
  for (const z of [0.55, 0.68, 0.81]) dial(g, 0.055, a - 0.415, 1.68, z);
  for (let i = 0; i < 4; i++)
    box(g, 0.02, 0.035, 0.035, i % 2 ? amber : chrome, a - 0.42, 1.57, 0.3 + i * 0.07);
  box(g, 1, 0.4, 0.7, dark, 4.25, 1.38, -0.05);
  tube(g, [4.1, 1.2, 0.35], [3.95, 1.85, 0.33], 0.022, chrome);
  P(g, new THREE.SphereGeometry(0.05, 10, 8), dark, 3.95, 1.87, 0.33);
  box(g, 0.46, 0.12, 0.5, seat, 3.82, 1.6, 0.68);
  box(g, 0.1, 0.65, 0.48, seat, 3.55, 1.95, 0.68, 0.08);
  tube(g, [3.35, 2.1, 0.2], [3.35, 2.1, hw], 0.02, chrome);
  const s = steering(g, a - 0.78, 1.72, 0.68, 0.26, 0.62);
  driver(g, a - 1.08, 1.62, 0.68, s, 0.245, false);
  return g;
}

// Black autorickshaw, yellow front frame. Colour argument is ignored.
function autoGeo() {
  const w = 1.3,
    h = 1.72,
    l = 2.63;
  const g = new THREE.Group(),
    paint = paintMat([0.008, 0.008, 0.01]),
    yel = paintMat([0.93, 0.58, 0.005]),
    hw = w / 2;
  const canvas = std(0x0e0f11, 0.95),
    white = std(0xd8d8d8, 0.6),
    brown = std(0x4a2c1d, 0.9),
    rust = std(0x5a3d2a, 0.8, 0.5);
  addContactShadow(g, w * 1.3, l * 1.2, 0.045);
  // front apron, cowl and twin headlamps
  poly(
    g,
    [
      [0.66, 0.45],
      [0.9, 0.5],
      [0.96, 0.88],
      [0.88, 0.94],
      [0.66, 0.94],
    ],
    0.9,
    paint
  );
  poly(
    g,
    [
      [0.66, 0.94],
      [0.92, 0.93],
      [0.86, 1.08],
      [0.66, 1.08],
    ],
    w - 0.08,
    yel
  );
  P(g, new THREE.TorusGeometry(0.25, 0.06, 8, 16, PI), paint, 0.98, 0.2, 0);
  wheel(g, 0.2, 0.12, 0.98, 0, 8);
  tube(g, [0.98, 0.2, 0], [0.86, 0.55, 0], 0.04, dark);
  for (let i = 0; i < 3; i++) box(g, 0.02, 0.018, 0.2, dark, 0.95, 0.6 + i * 0.05, 0);
  box(g, 1.9, 0.07, w - 0.1, rubber, -0.28, 0.38, 0);
  for (const s of [-1, 1]) {
    const z = s * (hw - 0.03);
    P(g, new THREE.SphereGeometry(0.075, 14, 10), lamp, 0.93, 0.76, s * 0.3);
    P(g, new THREE.TorusGeometry(0.083, 0.014, 8, 20), chrome, 0.975, 0.76, s * 0.3, 0, PI / 2);
    box(g, 0.04, 0.055, 0.17, amber, 0.9, 1, s * 0.47);
    poly(
      g,
      [
        [0.36, 0.3],
        [0.7, 0.34],
        [0.96, 0.52],
        [0.95, 0.94],
        [0.66, 1.08],
        [0.5, 0.72],
      ],
      0.06,
      paint,
      s * 0.5
    );
    poly(
      g,
      [
        [-0.4, 0.3],
        [0.45, 0.3],
        [0.45, 0.46],
        [-0.4, 0.46],
      ],
      0.05,
      paint,
      z
    );
    side(
      g,
      -1.31,
      -0.38,
      0.34,
      [
        [-0.38, 0.72],
        [-0.62, 0.98],
        [-1.31, 0.98],
      ],
      [-0.85],
      0.25,
      z,
      paint
    );
    box(g, 0.3, 0.38, 0.04, paint, -0.45, 0.58, z);
    wheel(g, 0.2, 0.13, -0.85, s * (hw - 0.07), 8);
    // windscreen frame, hood posts, round mirrors
    tube(g, [0.86, 1.07, s * 0.53], [0.72, 1.6, s * 0.55], 0.042, yel);
    tube(g, [-0.4, 0.75, z], [-0.4, h - 0.05, z], 0.022, dark);
    tube(g, [0.83, 1.18, s * 0.55], [0.82, 1.36, s * (hw + 0.08)], 0.012, dark);
    P(
      g,
      new THREE.CylinderGeometry(0.075, 0.075, 0.04, 18),
      canvas,
      0.82,
      1.4,
      s * (hw + 0.09),
      0,
      0,
      PI / 2
    );
    // rear canvas sides with small windows
    const c = new THREE.Shape(
      [
        [-1.3, 0.98],
        [-0.8, 0.98],
        [-0.7, 1.68],
        [-0.95, 1.7],
        [-1.3, 1.56],
      ].map(q => new THREE.Vector2(...q))
    );
    c.holes.push(
      new THREE.Path(
        [
          [-1.18, 1.16],
          [-1.18, 1.44],
          [-0.96, 1.44],
          [-0.96, 1.16],
        ].map(q => new THREE.Vector2(...q))
      )
    );
    extrude(g, c, 0.03, canvas, z);
    quad(g, [-1.18, 1.16, z], [-0.96, 1.16, z], [-0.96, 1.44, z], [-1.18, 1.44, z]);
    tube(g, [-1.31, 0.99, s * hw], [-0.8, 0.99, s * hw], 0.009, white);
    tube(g, [0.5, h - 0.07, s * hw], [-0.93, h - 0.05, s * hw], 0.009, white);
    // vertical tail lamps
    [
      [amber, 0.82],
      [white, 0.745],
      [tail, 0.67],
    ].forEach(([m, y]) => box(g, 0.04, 0.075, 0.09, m, -1.34, y, s * 0.5));
    for (let i = 0; i < 5; i++) box(g, 0.02, 0.028, 0.3, dark, -1.335, 0.55 + i * 0.065, s * 0.17);
  }
  // yellow top band, black hood
  poly(
    g,
    [
      [0.75, 1.57],
      [0.72, 1.68],
      [0.62, 1.68],
      [0.66, 1.57],
    ],
    w - 0.08,
    yel
  );
  poly(
    g,
    [
      [0.68, 1.68],
      [0.5, h],
      [-0.95, h + 0.02],
      [-1.31, h - 0.15],
      [-1.31, h - 0.2],
      [-0.93, h - 0.05],
      [0.5, h - 0.07],
      [0.64, 1.66],
    ],
    w,
    canvas
  );
  // back canvas with rear window
  const b = new THREE.Shape(
    [
      [-hw, 0.98],
      [hw, 0.98],
      [hw, 1.56],
      [-hw, 1.56],
    ].map(q => new THREE.Vector2(...q))
  );
  b.holes.push(
    new THREE.Path(
      [
        [-0.28, 1.14],
        [-0.28, 1.43],
        [0.28, 1.43],
        [0.28, 1.14],
      ].map(q => new THREE.Vector2(...q))
    )
  );
  const bm = extrude(g, b, 0.03, canvas);
  bm.rotation.y = PI / 2;
  bm.position.x = -1.3;
  quad(g, [-1.3, 1.14, -0.28], [-1.3, 1.14, 0.28], [-1.3, 1.43, 0.28], [-1.3, 1.43, -0.28]);
  // rear panel, yellow bands, exhaust
  box(g, 0.06, 0.5, w, paint, -1.29, 0.7, 0);
  box(g, 0.08, 0.11, w + 0.01, yel, -1.3, 0.94, 0);
  box(g, 0.1, 0.07, w + 0.04, yel, -1.32, 0.43, 0);
  tube(g, [-1.18, 0.25, -0.4], [-1.18, 0.25, 0.35], 0.07, rust);
  quad(g, [0.86, 1.08, -0.51], [0.86, 1.08, 0.51], [0.73, 1.58, 0.53], [0.73, 1.58, -0.53]);
  tube(g, [0.87, 1.1, 0.05], [0.77, 1.42, -0.22], 0.009, dark);
  // cab: brown seats, partition, fare meter
  box(g, 0.28, 0.12, 0.4, brown, -0.22, 0.7, 0);
  box(g, 0.08, 0.3, 0.4, brown, -0.38, 0.88, 0, 0.1);
  tube(g, [-0.46, 1.05, -hw], [-0.46, 1.05, hw], 0.022, chrome);
  box(g, 0.42, 0.14, w - 0.14, brown, -0.94, 0.66, 0);
  box(g, 0.1, 0.55, w - 0.14, brown, -1.17, 0.98, 0, 0.08);
  box(g, 0.12, 0.06, 0.9, dark, 0.66, 1.05, 0);
  box(g, 0.1, 0.13, 0.16, dark, 0.68, 1.15, -0.33);
  label(g, '\u20b9 30.00', 0.13, 0.07, 0.625, 1.16, -0.33, -PI / 2, '#111', '#f44');
  label(g, 'KL 07 AB 1234', 0.3, 0.09, 0.93, 0.99, 0, PI / 2, '#ffcc00');
  label(g, 'KL 07 AB 1234', 0.4, 0.1, -1.345, 0.94, 0, -PI / 2, '#ffcc00');
  const s = bar(g, 0.36, 0.98, 0.3, false);
  tube(g, [0.36, 0.98, 0], [0.7, 0.8, 0], 0.035, dark);
  driver(g, -0.2, 0.78, 0, s, 0.27, true);
  return g;
}

// Twin-cylinder cafe racer, red and silver
function bikeGeo(body = [0.6, 0.01, 0.015]) {
  const g = new THREE.Group(),
    red = paintMat(body),
    silver = paintMat([0.6, 0.62, 0.65]),
    black = std(0x0c0d0f, 0.35, 0.6);
  addContactShadow(g, 0.9, 2.2, 0.045);
  for (const x of [-0.68, 0.7]) {
    wheel(g, 0.31, 0.11, x, 0, 7, black);
    P(g, new THREE.TorusGeometry(0.12, 0.018, 8, 24), chrome, x, 0.31, -0.07);
  }
  for (const s of [-0.1, 0.1]) {
    tube(g, [0.7, 0.31, s], [0.6, 0.6, s], 0.026, chrome);
    tube(g, [0.6, 0.6, s], [0.47, 1, s], 0.042, black);
    tube(g, [-0.68, 0.31, s], [-0.1, 0.44, s], 0.03, black);
    tube(g, [-0.68, 0.33, s * 1.4], [-0.55, 0.74, s * 1.4], 0.035, chrome);
    tube(g, [0.38, 0.75, s], [0.4, 0.35, s], 0.022, black);
    tube(g, [0.4, 0.35, s], [-0.25, 0.32, s * 1.6], 0.022, black);
    tube(g, [-0.25, 0.32, s * 1.6], [-0.98, 0.45, s * 1.8], 0.05, black);
    box(g, 0.24, 0.2, 0.1, black, 0.06, 0.42, s * 0.9);
    box(g, 0.16, 0.22, 0.1, black, 0.2, 0.6, s * 0.8, -0.3);
    for (let i = 0; i < 4; i++)
      box(g, 0.19, 0.012, 0.12, chrome, 0.17 + i * 0.016, 0.54 + i * 0.045, s * 0.8, -0.3);
  }
  poly(
    g,
    [
      [-0.08, 0.73],
      [0.4, 0.75],
      [0.45, 0.9],
      [0.32, 0.97],
      [0.04, 0.92],
    ],
    0.27,
    red
  );
  poly(
    g,
    [
      [-0.07, 0.74],
      [0.14, 0.75],
      [0.18, 0.93],
      [0.05, 0.915],
    ],
    0.28,
    silver
  );
  box(g, 0.6, 0.09, 0.23, seat, -0.38, 0.76, 0);
  poly(
    g,
    [
      [-0.62, 0.8],
      [-0.9, 0.82],
      [-0.84, 0.9],
      [-0.68, 0.88],
    ],
    0.2,
    seat
  );
  box(g, 0.3, 0.18, 0.24, black, -0.22, 0.6, 0);
  box(g, 0.22, 0.04, 0.16, chrome, -0.93, 0.75, 0);
  box(g, 0.04, 0.07, 0.11, tail, -1.05, 0.74, 0);
  P(g, new THREE.SphereGeometry(0.1, 16, 12), chrome, 0.65, 0.92, 0);
  P(g, new THREE.SphereGeometry(0.075, 14, 10), lamp, 0.71, 0.92, 0);
  poly(
    g,
    [
      [0.64, 1.02],
      [0.72, 1],
      [0.66, 1.14],
      [0.61, 1.13],
    ],
    0.2,
    black
  );
  P(g, new THREE.TorusGeometry(0.34, 0.025, 6, 16, PI * 0.5), black, 0.7, 0.31, 0, 0, 0, PI * 0.25);
  label(g, 'KL 01 BK 7788', 0.2, 0.09, -1.07, 0.62, 0, -PI / 2);
  const s = bar(g, 0.48, 1, 0.33);
  driver(g, -0.22, 0.74, 0, s, 0.33, true);
  return g;
}

export { carGeo, busGeo, collegeBusGeo, autoGeo, bikeGeo };
