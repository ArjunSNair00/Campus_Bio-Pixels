// Small fixed overlays used by the bio-scanner and lightning system.
export default function ScannerOverlay() {
  return (
    <>
      <div id="crosshair" />
      <div id="lightning-flash" aria-hidden="true" />
      <div id="scan-reticle" className="scan-reticle hidden" data-state="scanning">
        <i /><i /><i /><i />
        <span id="scan-reticle-tag">TRACKING</span>
      </div>
      <div id="scan-tip" className="hidden">
        <span id="scan-tip-action">CLICK TO FOCUS</span>
        <span id="scan-tip-name" />
        <span id="scan-tip-meta" />
      </div>
    </>
  );
}
