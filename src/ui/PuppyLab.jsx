// Puppy Lab: isolated studio view of the rigged campus puppy.
// Static structure lives in React; the engine fills live telemetry, care,
// measurement and profile fields by element id and toggles state classes.
const CLIPS = ['Idle', 'Walk', 'Happy', 'LookAround', 'Bark'];
const VIEWS = [
  { id: 'hero', label: '3/4 View', active: true, title: 'Three-quarter hero view' },
  { id: 'front', label: 'Front', title: 'Face-on front view' },
  { id: 'side', label: 'Side', title: 'Side profile' },
  { id: 'top', label: 'Top', title: 'Top-down view' },
];

export default function PuppyLab() {
  return (
    <section id="puppy-lab" className="hidden" aria-label="Puppy Lab — isolated detailed view">
      <div className="pl-top">
        <div className="pl-brand">
          <div className="pl-logo" aria-label="Specimen 318">318</div>
          <div>
            <h1 className="pl-title">
              Puppy Lab <span>Campus puppy · Canis lupus familiaris · specimen 318</span>
            </h1>
          </div>
        </div>
        <div className="pl-viewbar" role="group" aria-label="Camera views">
          <button className="pl-btn pl-mobile-tab btn-active" type="button" data-pl-tab="profile">Photo &amp; profile</button>
          <button className="pl-btn pl-mobile-tab" type="button" data-pl-tab="details">Measurements &amp; care</button>
          {VIEWS.map(v => (
            <button
              key={v.id}
              className={v.active ? 'pl-btn pl-view-btn btn-active' : 'pl-btn pl-view-btn'}
              type="button"
              data-pl-view={v.id}
              title={v.title}
            >
              {v.label}
            </button>
          ))}
          <button className="pl-btn" id="pl-spin-btn" type="button" title="Slow turntable orbit around the puppy">
            Turntable: Off
          </button>
          <button
            className="pl-btn btn-active"
            id="pl-sound-toggle"
            type="button"
            aria-pressed="true"
            title="Procedural campus ambience: day birds, night insects & frogs, rain and thunder"
          >
            Nature audio: On
          </button>
          <button
            className="pl-btn"
            id="pl-theme-toggle"
            type="button"
            aria-pressed="false"
            title="Switch the field sheets between dark and light"
          >
            Field: Dark
          </button>
          <label className="pl-volume" htmlFor="pl-audio-volume">
            Level <input id="pl-audio-volume" type="range" min="0" max="1" step="0.01" defaultValue="0.42" aria-label="Nature audio volume" />
          </label>
          <button className="pl-btn" id="pl-pup-audio" type="button" title="Play a sourced dog bark; this is not a recording of this individual">
            Hear pup call
          </button>
        </div>
        <button id="pl-close" className="pl-exit" title="Return to campus (Esc)">Return to campus</button>
      </div>

      <aside className="pl-panel pl-left" aria-label="Reference photo and profile from photos">
        <div className="pl-scroll">
          <h2 className="pl-section-head"><span className="pl-chip">PHOTO RECORD</span> Profile from photos</h2>
          <figure className="pl-photo-wrap">
            <img
              id="puppy-lab-photo"
              src="/assets/images/puppy-reference.jpg"
              alt="Reference photo of the real campus puppy lying in leaf litter"
            />
            <figcaption id="pl-photo-cap">
              The real pup, photographed lying in leaf litter · the 3D twin is a hand-built look-alike, not a 3D scan.
            </figcaption>
          </figure>
          <dl id="pl-profile" className="pl-kv" />
          <p id="pl-disclaimer" className="pl-note" />
        </div>
      </aside>

      <aside className="pl-panel pl-right" aria-label="Twin measurements, care and scientific details">
        <div className="pl-scroll">
          <h2 className="pl-section-head"><span className="pl-chip pl-chip-amber">MEASURE</span> Update the twin with real measurements</h2>
          <div className="pl-measure">
            <label htmlFor="pl-age">Age now (weeks)</label>
            <input id="pl-age" type="number" inputMode="decimal" min="1" max="104" step="0.5" placeholder="e.g. 7" />
            <label htmlFor="pl-weight">Weight (kg)</label>
            <input id="pl-weight" type="number" inputMode="decimal" min="0.1" max="80" step="0.05" placeholder="e.g. 4.2" />
            <button id="pl-update" className="pl-primary" type="button">Update twin</button>
          </div>
          <p id="pl-measure-status" className="pl-note pl-status">
            Not measured yet: the twin assumes a typical medium-sized dog.
          </p>
          <div id="pl-twin-card" className="pl-twin-card" />

          <h2 className="pl-section-head pl-mt"><span className="pl-chip pl-chip-rose">CARE</span> Care for this age</h2>
          <div id="pl-care" className="pl-care" />

          <h2 className="pl-section-head pl-mt"><span className="pl-chip pl-chip-sky">IDENTIFICATION</span> Scientific details</h2>
          <dl id="pl-facts" className="pl-kv" />

          <h2 className="pl-section-head pl-mt"><span className="pl-chip">MODEL</span> 3D twin telemetry</h2>
          <dl id="pl-rig" className="pl-kv pl-kv-mono" />
          <p id="pl-twin-note" className="pl-note" />
          <p id="pl-audio-status" className="pl-note" aria-live="polite">
            Procedural campus ambience active · day birds, night insects, rain &amp; thunder, plus dog call on demand.
          </p>
          <p className="pl-audio-credit">
            Procedural ambience synthesized in-browser (Web Audio, no samples). Dog call:{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Barking_of_a_dog.ogg" target="_blank" rel="noopener">
              Amada44 · CC BY-SA 3.0
            </a>. Generic recording, not this puppy.
          </p>
        </div>
      </aside>

      <div className="pl-dock">
        <div className="pl-clipbar" role="group" aria-label="Puppy animation clips">
          <span className="pl-dock-label">Pose / clip</span>
          {CLIPS.map((clip, i) => (
            <button
              key={clip}
              className={i === 0 ? 'pl-btn pl-clip-btn btn-active' : 'pl-btn pl-clip-btn'}
              data-pl-clip={clip}
              type="button"
            >
              {clip}
            </button>
          ))}
        </div>
        <div className="pl-hint">Drag to turn · Scroll to zoom · Only the puppy and its stage are rendered</div>
      </div>
      <div id="pl-toast" className="pl-toast" />
    </section>
  );
}
