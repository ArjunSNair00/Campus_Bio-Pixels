// Three r128 compatibility shim for the ported vehicle system.
// r128 predates THREE.CapsuleGeometry (used by the driver models and ragdolls).
const THREE = globalThis.THREE;

if (THREE && !THREE.CapsuleGeometry) {
  class CapsuleGeometry extends THREE.LatheGeometry {
    constructor(radius = 1, length = 1, capSegments = 4, radialSegments = 8) {
      const r = Math.max(0.0001, radius);
      const half = Math.max(0, length) * 0.5;
      const caps = Math.max(1, Math.floor(capSegments));
      const pts = [];
      for (let i = 0; i <= caps; i++) {
        const a = -Math.PI / 2 + (i / caps) * (Math.PI / 2);
        pts.push(new THREE.Vector2(Math.max(0.0001, Math.cos(a) * r), -half + Math.sin(a) * r));
      }
      for (let i = 0; i <= caps; i++) {
        const a = (i / caps) * (Math.PI / 2);
        pts.push(new THREE.Vector2(Math.max(0.0001, Math.cos(a) * r), half + Math.sin(a) * r));
      }
      super(pts, Math.max(3, Math.floor(radialSegments)));
      this.type = 'CapsuleGeometry';
    }
  }
  THREE.CapsuleGeometry = CapsuleGeometry;
}

export default THREE;
