// Field-journal specimen dossier. The engine fills the live text nodes,
// progress bar and optional photo/profile/care blocks by element id.
export default function SpecimenDossier() {
  return (
    <aside
      id="spec-panel"
      className="field-dossier hidden"
      style={{ top: 250, fontFamily: "'Source Sans 3', sans-serif" }}
    >
      <div className="field-paper">
        <header className="field-masthead">
          <div className="field-masthead-group">
            <span className="field-live-dot" aria-hidden="true" />
            <span id="spec-live">BIO-SCANNER · ANALYZING</span>
          </div>
          <button id="spec-close" type="button" title="Release camera lock (Esc)">Release</button>
        </header>
        <div id="spec-scroll">
          <div className="field-meta">
            <span id="spec-kind">FLORA</span>
            <span id="spec-group" />
            <span id="spec-status" />
            <span id="spec-id" />
          </div>
          <h2 id="spec-common" />
          <p className="field-science">
            <span id="spec-sci" />
            <span className="field-family"> · <span id="spec-family" /></span>
          </p>
          <div id="spec-progress-track"><div id="spec-progress" style={{ width: '0%' }} /></div>
          <button
            id="spec-lab-btn"
            type="button"
            title="Open the Puppy Lab with photo, care and scientific details"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 3h6M10 3v6l-5.2 8.4A2.4 2.4 0 0 0 6.9 21h10.2a2.4 2.4 0 0 0 2.1-3.6L14 9V3M8 13h8M8 17h8" />
              <path d="M7.2 16h9.6" />
            </svg>
            <span>Open Puppy Lab</span>
          </button>
          <p id="spec-desc" />
          <figure id="spec-photo-wrap" className="hidden">
            <img
              id="spec-photo"
              src="/assets/images/puppy-reference.jpg"
              alt="Reference photo of the real campus puppy"
              tabIndex={0}
              role="button"
              aria-label="Open the Puppy Lab with the real puppy reference photo"
              title="Open Puppy Lab"
            />
            <figcaption id="spec-photo-cap" />
          </figure>
          <div id="spec-profile-wrap" className="hidden" />
          <dl className="field-details">
            <dt>Native range</dt><dd id="spec-native" />
            <dt>Size</dt><dd id="spec-size" />
            <dt>Habitat</dt><dd id="spec-habitat" />
            <dt id="spec-role-label">Ecological role</dt><dd id="spec-role" />
            <dt>Behavior</dt><dd id="spec-behavior" />
          </dl>
          <div id="spec-care-wrap" className="hidden" />
          <section className="field-observation" aria-labelledby="spec-observation-title">
            <h4 id="spec-observation-title">Field observation</h4>
            <p id="spec-fact" />
          </section>
          <footer className="field-foot">
            <span id="spec-telemetry" />
            <span id="spec-hint" />
          </footer>
        </div>
      </div>
    </aside>
  );
}
