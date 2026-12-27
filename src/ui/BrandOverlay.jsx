// Compact top-left brand block and FPS entry control.
// IDs and state classes are the contract used by the imperative engine.
export default function BrandOverlay() {
  return (
    <>
      <div id="top-left-overlay">
        <div className="ui-brand-row">
          <span className="ui-brand-logo">TinkerHub</span>
          <span className="ui-brand-sub">CE Karunagappally · Campus 3D</span>
          <button id="btn-mode-toggle" type="button">Enter FPS</button>
        </div>
        <p id="mode-hint">
          Drag to orbit · Scroll to zoom · Right-drag to pan · Wheel cycles weapons in FPS
        </p>
        <div id="fps-stats" className="hidden">
          <span id="floor-name">Ground Level</span>
          <span>Hits: <b id="hit-count">0</b></span>
          <span>Weapon: <b id="weapon-name">Bio-Scanner</b></span>
        </div>
      </div>
    </>
  );
}
