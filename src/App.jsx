import { useEffect, useRef } from 'react';
import LabelsLayer from './ui/LabelsLayer.jsx';
import BrandOverlay from './ui/BrandOverlay.jsx';
import TopRightHud from './ui/TopRightHud.jsx';
import BottomDock from './ui/BottomDock.jsx';
import ScannerOverlay from './ui/ScannerOverlay.jsx';
import SpecimenDossier from './ui/SpecimenDossier.jsx';
import PuppyLab from './ui/PuppyLab.jsx';

// React owns the page structure. The Three.js campus is an imperative engine
// mounted once after the DOM exists (it reads the same element ids the original
// single-file page used), loaded in its own chunk to keep the first paint light.
export default function App() {
  const bootedRef = useRef(false);

  useEffect(() => {
    if (bootedRef.current) return undefined;
    bootedRef.current = true;
    let cancelled = false;
    let handle = null;

    import('./engine/index.js')
      .then(({ startCampusEngine }) => {
        if (cancelled) return;
        handle = startCampusEngine();
      })
      .catch(err => {
        console.error('[Campus] engine failed to start', err);
      });

    return () => {
      cancelled = true;
      if (handle && typeof handle.dispose === 'function') handle.dispose();
    };
  }, []);

  return (
    <div id="canvas-container">
      <canvas id="aw-sky" aria-hidden="true" />
      <canvas id="campus-canvas" aria-label="3D College of Engineering Karunagappally campus" />
      <ScannerOverlay />
      <BrandOverlay />
      <TopRightHud />
      <BottomDock />
      <SpecimenDossier />
      <PuppyLab />
      <LabelsLayer />
    </div>
  );
}
