// Top-right toolbar (weapons + campus tools), scan toast and FPS key log.
const WEAPONS = [
  { id: 'scanner', label: '[1] Bio-Scanner', active: true, title: 'Bio-Scanner: aim, click and lock on to flora & fauna for scientific details' },
  { id: 'pistol', label: '[2] Pistol', title: 'Pistol: 34 dmg, semi-auto, 15-round mag' },
  { id: 'revolver', label: '[3] Revolver', title: 'Revolver: 70 dmg hand cannon, slow but brutal' },
  { id: 'shotgun', label: '[4] Shotgun', title: 'Shotgun: 9-pellet spread, 8-round tube' },
  { id: 'ak47', label: '[5] AK-47', title: 'AK-47: 33 dmg full-auto, 30-round mag' },
  { id: 'smg', label: '[6] SMG', title: 'SMG: 21 dmg, 900 rpm, 32-round mag' },
  { id: 'rpg', label: '[7] RPG', title: 'RPG-7: 220 dmg rocket, area damage' },
  { id: 'grenade', label: '[8] Grenade', title: 'Frag grenade: lobbed explosive, 180 dmg' },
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
        <button
          id="btn-spawn-bike"
          type="button"
          aria-pressed="false"
          title="Spawn the campus bike and mount it (B)"
        >
          Spawn Bike
        </button>
        <button id="btn-open-map" type="button" title="Open the open-world map and set a waypoint (M)">Map (M)</button>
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
        <button id="btn-labels" type="button" title="Toggle floating specimen labels">
          Labels: Off
        </button>
        <button id="toggle-hud-btn" type="button" title="Hide or show the bottom dock">Hide UI</button>
      </div>
      <div id="scan-toast" className="hidden" />
      <div id="fps-log" aria-live="polite">
        <div className="fps-log-line">
          <span>Move / Sprint / Jump</span><kbd>WASD</kbd><kbd>Shift</kbd><kbd>Space</kbd>
        </div>
        <div className="fps-log-line">
          <span>Fire / Scan</span><kbd>Click</kbd><span>Weapons</span><kbd>Wheel</kbd><kbd>1-8</kbd>
        </div>
        <div className="fps-log-line">
          <span>Reload / Aim</span><kbd>R</kbd><kbd>RMB</kbd>
        </div>
        <div className="fps-log-line">
          <span>Spawn / ride bike</span><kbd>B</kbd>
        </div>
        <div className="fps-log-line">
          <span>Drive nearest vehicle / exit</span><kbd>E</kbd>
        </div>
        <div className="fps-log-line">
          <span>World map &amp; waypoint</span><kbd>M</kbd>
        </div>
        <div className="fps-log-line" id="fps-log-mouse">
          <span>Unlock mouse for UI</span><kbd>F</kbd>
        </div>
        <div className="fps-log-line"><span>Exit FPS mode</span><kbd>Esc</kbd></div>
      </div>
    </div>
  );
}
