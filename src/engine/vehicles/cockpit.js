// First-person vehicle cockpit rig (bike / auto / bus / car interiors with steering wheel + hands).
// Ported from cek_open-world.html.
const THREE = globalThis.THREE;

class VehicleCockpitRig {
  constructor(THREE, scene) {
    this.THREE = THREE;
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = 'VehicleCockpit';
    this.group.visible = false;
    this.scene.add(this.group);
    this.steerPivot = null;
    this.vType = null;
  }

  build(vType) {
    if (this.vType === vType && this.steerPivot) return;
    while (this.group.children.length) {
      const ch = this.group.children.pop();
      if (ch.geometry) ch.geometry.dispose();
    }
    this.vType = vType;
    const T = this.THREE, g = this.group;

    // Shared interior materials (Basic/Standard with soft shading so interior reads day & night)
    const dashMat = new T.MeshBasicMaterial({ color: 0x252d38 });
    const trimMat = new T.MeshBasicMaterial({ color: 0x3b4758 });
    const pillarMat = new T.MeshBasicMaterial({ color: 0x1d242e });
    const chromeMat = new T.MeshBasicMaterial({ color: 0xb8c2cc });
    const skinMat = new T.MeshBasicMaterial({ color: 0x9b6b49 });
    const sleeveMat = new T.MeshBasicMaterial({ color: 0x2b4b78 }); // CEK blue shirt sleeve!
    const glassMat = new T.MeshBasicMaterial({
      color: 0xaad8ff, transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide,
    });
    const glareMat = new T.MeshBasicMaterial({
      color: 0xeef6ff, transparent: true, opacity: 0.08, depthWrite: false, side: T.DoubleSide,
    });

    const addPart = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, parent = g) => {
      const m = new T.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      parent.add(m);
      return m;
    };

    // Steering pivot (+X forward, +Z right)
    const pivot = new T.Group();
    this.steerPivot = pivot;

    if (vType === 'bike') {
      // Motorcycle: painted fuel tank below, chrome clip-on handlebars, round analog gauges, rider arms & hands
      addPart(new T.BoxGeometry(0.62, 0.24, 0.42), new T.MeshBasicMaterial({ color: 0x991b1b }), 0.48, -0.44, 0.0);
      addPart(new T.BoxGeometry(0.48, 0.05, 0.18), trimMat, 0.48, -0.31, 0.0);
      // Round speedo/tach gauge cluster
      addPart(new T.CylinderGeometry(0.08, 0.08, 0.05, 16).rotateZ(Math.PI / 2), pillarMat, 0.68, -0.22, -0.07);
      addPart(new T.CylinderGeometry(0.068, 0.068, 0.055, 16).rotateZ(Math.PI / 2), new T.MeshBasicMaterial({ color: 0x0f172a }), 0.68, -0.22, -0.07);
      addPart(new T.BoxGeometry(0.02, 0.04, 0.008), new T.MeshBasicMaterial({ color: 0x38bdf8 }), 0.65, -0.21, -0.07);
      addPart(new T.CylinderGeometry(0.065, 0.065, 0.05, 16).rotateZ(Math.PI / 2), pillarMat, 0.68, -0.22, 0.08);
      // Small visor windscreen
      addPart(new T.PlaneGeometry(0.32, 0.24), glassMat, 0.78, -0.06, 0.0, 0, Math.PI / 2, 0.35);

      pivot.position.set(0.56, -0.35, 0.0);
      g.add(pivot);
      // Handlebar tube & rubber grips
      addPart(new T.CylinderGeometry(0.02, 0.02, 0.74, 10).rotateX(Math.PI / 2), chromeMat, 0, 0, 0, 0, 0, 0, pivot);
      addPart(new T.CylinderGeometry(0.028, 0.028, 0.15, 10).rotateX(Math.PI / 2), pillarMat, -0.02, 0, -0.34, 0, 0, 0, pivot);
      addPart(new T.CylinderGeometry(0.028, 0.028, 0.15, 10).rotateX(Math.PI / 2), pillarMat, -0.02, 0,  0.34, 0, 0, 0, pivot);
      // Side mirrors
      addPart(new T.BoxGeometry(0.03, 0.09, 0.14), chromeMat, 0.04, 0.14, -0.38, 0, 0.15, 0, pivot);
      addPart(new T.BoxGeometry(0.03, 0.09, 0.14), chromeMat, 0.04, 0.14,  0.38, 0, -0.15, 0, pivot);
      // Rider hands & forearms gripping handlebars
      [-1, 1].forEach(side => {
        addPart(new T.BoxGeometry(0.09, 0.08, 0.10), skinMat, -0.03, 0.02, side * 0.32, 0, 0, 0, pivot);
        addPart(new T.CylinderGeometry(0.042, 0.052, 0.42, 8).rotateZ(Math.PI / 2), sleeveMat, -0.22, -0.06, side * 0.33, 0, side * 0.12, -0.22, pivot);
      });
    } else if (vType === 'auto') {
      // Autorickshaw: curved green/black open cab, front glass panel, scooter handlebar + hands
      addPart(new T.BoxGeometry(0.32, 0.28, 1.18), new T.MeshBasicMaterial({ color: 0x163820 }), 0.72, -0.42, 0.0);
      addPart(new T.PlaneGeometry(1.16, 0.78), glassMat, 0.86, 0.12, 0.0, 0, Math.PI / 2, 0);
      // Left/Right canopy A-pillars & roof brow
      [-0.59, 0.59].forEach(z => addPart(new T.BoxGeometry(0.06, 0.92, 0.06), pillarMat, 0.84, 0.06, z));
      addPart(new T.BoxGeometry(0.18, 0.07, 1.26), pillarMat, 0.80, 0.50, 0.0);
      pivot.position.set(0.56, -0.31, 0.0);
      g.add(pivot);
      addPart(new T.CylinderGeometry(0.02, 0.02, 0.62, 10).rotateX(Math.PI / 2), chromeMat, 0, 0, 0, 0, 0, 0, pivot);
      [-1, 1].forEach(side => {
        addPart(new T.BoxGeometry(0.08, 0.07, 0.09), skinMat, -0.02, 0.01, side * 0.28, 0, 0, 0, pivot);
        addPart(new T.CylinderGeometry(0.04, 0.05, 0.38, 8).rotateZ(Math.PI / 2), sleeveMat, -0.20, -0.06, side * 0.29, 0, side * 0.10, -0.2, pivot);
      });
    } else if (vType === 'bus') {
      // Transit Bus: huge flat panoramic glass windshield, wide dashboard, big chunky horizontal steering wheel + hands
      addPart(new T.BoxGeometry(0.45, 0.38, 2.38), dashMat, 0.76, -0.46, -0.65);
      addPart(new T.BoxGeometry(0.32, 0.12, 0.42), trimMat, 0.66, -0.26, 0.0);
      // Translucent panoramic windshield glass + divider mullion (RHD)
      addPart(new T.PlaneGeometry(2.40, 1.15), glassMat, 0.96, 0.18, -0.65, 0, Math.PI / 2, 0);
      addPart(new T.PlaneGeometry(2.38, 0.14), glareMat, 0.95, 0.52, -0.65, 0, Math.PI / 2, 0);
      addPart(new T.BoxGeometry(0.08, 1.25, 0.07), pillarMat, 0.94, 0.18, -0.65); // center divider
      [-1.84, 0.54].forEach(z => addPart(new T.BoxGeometry(0.11, 1.30, 0.10), pillarMat, 0.92, 0.18, z));
      addPart(new T.BoxGeometry(0.30, 0.12, 2.48), pillarMat, 0.86, 0.74, -0.65); // roof brow
      // Giant bus steering wheel (angled flat)
      pivot.position.set(0.58, -0.34, 0.0);
      pivot.rotation.z = 0.62;
      g.add(pivot);
      addPart(new T.TorusGeometry(0.28, 0.026, 10, 28).rotateY(Math.PI / 2), pillarMat, 0, 0, 0, 0, 0, 0, pivot);
      addPart(new T.CylinderGeometry(0.07, 0.07, 0.05, 14).rotateZ(Math.PI / 2), trimMat, 0, 0, 0, 0, 0, 0, pivot);
      addPart(new T.BoxGeometry(0.03, 0.04, 0.54), trimMat, 0, -0.02, 0, 0, 0, 0, pivot);
      [-1, 1].forEach(side => {
        addPart(new T.BoxGeometry(0.09, 0.08, 0.10), skinMat, -0.01, 0.02, side * 0.27, 0, 0, 0, pivot);
        addPart(new T.CylinderGeometry(0.046, 0.056, 0.44, 8).rotateZ(Math.PI / 2), sleeveMat, -0.22, -0.05, side * 0.28, 0, side * 0.12, -0.18, pivot);
      });
    } else {
      // Car (Sedan/Hatchback): sculpted dashboard, instrument cluster, tinted glass windshield, A-pillars, steering wheel + hands!
      addPart(new T.BoxGeometry(0.46, 0.28, 1.56), dashMat, 0.72, -0.44, -0.34);
      // Instrument binnacle + glowing digital/analog cluster face
      addPart(new T.BoxGeometry(0.24, 0.13, 0.38), trimMat, 0.64, -0.27, 0.0);
      addPart(new T.PlaneGeometry(0.32, 0.09), new T.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.45 }), 0.515, -0.27, 0.0, 0, -Math.PI / 2, 0);
      // Center hood visible over the dash
      addPart(new T.BoxGeometry(0.88, 0.06, 1.48), new T.MeshBasicMaterial({ color: 0x1e293b }), 1.28, -0.46, -0.34);
      // Tinted glass windshield + soft diagonal glare band + wiper blade (RHD)
      addPart(new T.PlaneGeometry(1.54, 0.66), glassMat, 0.88, 0.10, -0.34, 0, Math.PI / 2, -0.28);
      addPart(new T.PlaneGeometry(1.50, 0.12), glareMat, 0.87, 0.28, -0.34, 0, Math.PI / 2, -0.28);
      addPart(new T.BoxGeometry(0.02, 0.025, 0.62), pillarMat, 0.90, -0.18, -0.12, 0.12, 0, 0);
      // Left & right A-pillars + roof header + rearview mirror (RHD)
      [-1.12, 0.44].forEach(z => addPart(new T.BoxGeometry(0.08, 0.78, 0.08), pillarMat, 0.82, 0.12, z, 0, 0, -0.28));
      addPart(new T.BoxGeometry(0.18, 0.08, 1.62), pillarMat, 0.72, 0.44, -0.34);
      addPart(new T.BoxGeometry(0.05, 0.065, 0.22), trimMat, 0.68, 0.31, -0.34); // rearview mirror

      // Rotating steering wheel with 3 spokes, chrome center badge & driver hands gripping at 9 & 3!
      pivot.position.set(0.52, -0.29, 0.0);
      pivot.rotation.z = 0.24;
      g.add(pivot);
      addPart(new T.TorusGeometry(0.19, 0.023, 12, 28).rotateY(Math.PI / 2), pillarMat, 0, 0, 0, 0, 0, 0, pivot);
      addPart(new T.CylinderGeometry(0.058, 0.058, 0.04, 14).rotateZ(Math.PI / 2), trimMat, 0, 0, 0, 0, 0, 0, pivot);
      addPart(new T.CylinderGeometry(0.022, 0.022, 0.045, 10).rotateZ(Math.PI / 2), chromeMat, 0, 0, 0, 0, 0, 0, pivot);
      // Spokes
      addPart(new T.BoxGeometry(0.025, 0.036, 0.34), trimMat, 0, -0.01, 0, 0, 0, 0, pivot);
      addPart(new T.BoxGeometry(0.025, 0.17, 0.04), trimMat, 0, -0.095, 0, 0, 0, 0, pivot);
      // Driver hands & arms gripping rim at 9 & 3 o'clock
      [-1, 1].forEach(side => {
        addPart(new T.BoxGeometry(0.085, 0.075, 0.085), skinMat, -0.015, 0.015, side * 0.185, 0, 0, 0, pivot);
        addPart(new T.CylinderGeometry(0.040, 0.048, 0.36, 8).rotateZ(Math.PI / 2), sleeveMat, -0.19, -0.05, side * 0.22, 0, side * 0.22, -0.18, pivot);
      });
    }
  }

  update(visible, vType, camPos, yaw, pitch, roll, steerAngle) {
    this.group.visible = visible;
    if (!visible) return;
    if (this.vType !== vType) this.build(vType);
    this.group.position.copy(camPos);
    this.group.rotation.order = 'YXZ';
    this.group.rotation.y = -yaw;
    this.group.rotation.z = pitch;
    this.group.rotation.x = roll;
    if (this.steerPivot) {
      if (vType === 'bike' || vType === 'auto') {
        this.steerPivot.rotation.y = steerAngle * 0.85;
      } else {
        this.steerPivot.rotation.x = steerAngle * 2.2; // realistic steering wheel rotation!
      }
    }
  }
}



export { VehicleCockpitRig };
