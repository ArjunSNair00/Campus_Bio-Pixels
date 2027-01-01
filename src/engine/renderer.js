// Renderer, scene, camera and orbit controls.
// Extracted from the original single-file campus application.
import { loadHmrState, saveHmrPatch, installHmrSaver } from './hmrState.js';
    // =========================================================================
    // 1. RENDERER, SCENE, CAMERA & CONTROLS
    // =========================================================================
    export const container = document.getElementById('canvas-container');
    export const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xa8d8f5, 0.00055);

    export const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('campus-canvas'),
  alpha: true,
  antialias: true,
  powerPreference: 'high-performance',
});
    // Cap DPR a little below 2× so high-DPI displays stay smooth; the loop
    // trims/restores it adaptively when frames run long (see animate()).
    export const _baseDPR = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(_baseDPR);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // Shadow map is redrawn on a cadence from animation.js (every 2nd frame)
    // instead of unconditionally every frame; the scene is ~95% static so most
    // frames reuse the cached depth map.
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;

    export const camera = new THREE.PerspectiveCamera(48, container.clientWidth / container.clientHeight, 0.25, 5200);
    camera.position.set(-62, 48, 78);

    export const orbitControls = new THREE.OrbitControls(camera, renderer.domElement);
    orbitControls.enableDamping = true;
    orbitControls.dampingFactor = 0.06;
    orbitControls.target.set(-10, 14, 0);
    orbitControls.minDistance = 4;
    orbitControls.maxDistance = 280;
    orbitControls.maxPolarAngle = Math.PI / 2 - 0.02;

    // ---- HMR / reload safety net: restore the exact saved camera view ---
    const _savedView = loadHmrState()?.camera;
    if (_savedView) {
      try {
        if (Array.isArray(_savedView.quat) && _savedView.quat.length === 4) camera.quaternion.fromArray(_savedView.quat);
        if (Array.isArray(_savedView.pos) && _savedView.pos.length === 3) camera.position.fromArray(_savedView.pos);
        if (Array.isArray(_savedView.target) && _savedView.target.length === 3) orbitControls.target.fromArray(_savedView.target);
        console.info('[Campus HMR] Restored saved camera view from sessionStorage');
      } catch (err) { console.warn('[Campus HMR] Could not restore saved camera view', err); }
    }
    function saveViewState() {
      saveHmrPatch({ camera: { pos: camera.position.toArray(), quat: [camera.quaternion.x, camera.quaternion.y, camera.quaternion.z, camera.quaternion.w], target: orbitControls.target.toArray() } });
    }
    // Saves on import.meta.hot.dispose AND on beforeunload so even a full
    // page reload triggered by a core bootstrap edit restores the exact view.
    installHmrSaver(saveViewState, 'view');

// renderer.js is the core bootstrap: every engine module holds direct
// references to this renderer/scene/camera, so re-importing them in place
// would leave the world half-swapped. A core edit instead saves the view and
// reloads the page; boot restores camera/time-of-day/lighting from sessionStorage.
if (import.meta.hot) {
  import.meta.hot.accept(() => {
    try {
      saveHmrPatch({ camera: { pos: camera.position.toArray(), quat: [camera.quaternion.x, camera.quaternion.y, camera.quaternion.z, camera.quaternion.w], target: orbitControls.target.toArray() } });
    } catch (err) {}
    try { window.location.reload(); } catch (err) {}
  });
}
