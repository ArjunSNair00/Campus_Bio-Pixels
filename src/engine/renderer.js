// Renderer, scene, camera and orbit controls.
// Extracted from the original single-file campus application.
    // =========================================================================
    // 1. RENDERER, SCENE, CAMERA & CONTROLS
    // =========================================================================
    export const container = document.getElementById('canvas-container');
    export const scene = new THREE.Scene();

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
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;

    export const camera = new THREE.PerspectiveCamera(48, container.clientWidth / container.clientHeight, 0.2, 4000);
    camera.position.set(-46, 44, 66);

    export const orbitControls = new THREE.OrbitControls(camera, renderer.domElement);
    orbitControls.enableDamping = true;
    orbitControls.dampingFactor = 0.06;
    orbitControls.target.set(0, 2, 2);
    orbitControls.minDistance = 4;
    orbitControls.maxDistance = 175;
    orbitControls.maxPolarAngle = Math.PI / 2 - 0.02;

