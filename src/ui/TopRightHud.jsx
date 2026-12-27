// Top-right toolbar (weapons + campus tools), scan toast and FPS key log.
const WEAPONS = [
  { id: 'scanner', label: '[1] Bio-Scanner', active: true, title: 'Bio-Scanner: aim, click and lock on to flora & fauna for scientific details' },
  { id: 'rpg', label: '[2] RPG-7' },
  { id: 'rifle', label: '[3] Rifle' },
  { id: 'pistol', label: '[4] Pistol' },
];

export default function TopRightHud() {
  return (
    <div id="hud-top-right">
      <div id="top-right-toolbar" role="toolbar" aria-label="Campus tools and FPS weapons">
        {WEAPONS.map(w => (
          <button
            key={w.id}
            data-wpn={w.id}
            type="button"
            className={w.active ? 'wpn-btn btn-active' : 'wpn-btn'}
            title={w.title}
          >
            {w.label}
          </button>
        ))}
        <button id="btn-reset-campus" type="button" title="Rebuild the campus">Rebuild</button>
        <button id="btn-mute" type="button" title="Weapon sound effects">Sound: On</button>
        <button
          id="btn-nature-sound"
          type="button"
          aria-pressed="true"
          className="btn-active"
          title="Procedural campus ambience: day birds, night insects & frogs, rain and thunder"
        >
          Nature audio: On
        </button>
        <button
          id="btn-field-theme"
          type="button"
          aria-pressed="false"
          title="Switch the field-note surfaces between dark and light themes"
        >
          Field: Dark
        </button>
        <button id="btn-labels" type="button" className="btn-active" title="Toggle floating specimen labels">
          Labels: On
        </button>
        <button id="toggle-hud-btn" type="button" title="Hide or show the bottom dock">Hide UI</button>
      </div>
      <div id="scan-toast" className="hidden" />
      <div id="fps-log" aria-live="polite">
        <div className="fps-log-line">
          <span>Move / Sprint / Jump</span><kbd>WASD</kbd><kbd>Shift</kbd><kbd>Space</kbd>
        </div>
        <div className="fps-log-line">
          <span>Fire / Scan</span><kbd>Click</kbd><span>Weapons</span><kbd>Wheel</kbd><kbd>1–4</kbd>
        </div>
        <div className="fps-log-line" id="fps-log-mouse">
          <span>Unlock mouse for UI</span><kbd>F</kbd>
        </div>
        <div className="fps-log-line"><span>Exit FPS mode</span><kbd>Esc</kbd></div>
      </div>
    </div>
  );
}
