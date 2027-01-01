// Bottom control dock: teleport locations, lighting presets and climate switches.
const LOCATIONS = [
  { id: 'overview', label: 'Campus Map', active: true },
  { id: 'blockA', label: 'Main Avenue (A)' },
  { id: 'stairs', label: 'Central Stairs' },
  { id: 'canteen', label: 'Canteen' },
  { id: 'dblock', label: 'D Block & Chem Lab' },
  { id: 'bcblock', label: 'B & C Blocks' },
  { id: 'sports', label: 'Grounds & Courts' },
  { id: 'wetland', label: 'Pond & Swamp' },
];

const LIGHTS = [
  { id: 'morning', label: 'Kerala Sun', active: true },
  { id: 'golden', label: 'Golden Hour' },
  { id: 'overcast', label: 'Monsoon Mist' },
  { id: 'night', label: 'Night (Lit)' },
];

export default function BottomDock() {
  return (
    <div id="hud-dock">
      <div className="dock-row dock-locations">
        <span className="dock-label">Location</span>
        <div className="dock-group">
          {LOCATIONS.map(loc => (
            <button
              key={loc.id}
              data-loc={loc.id}
              type="button"
              className={loc.active ? 'loc-btn btn-active' : 'loc-btn'}
            >
              {loc.label}
            </button>
          ))}
        </div>
      </div>
      <div className="dock-row dock-secondary">
        <div className="dock-group">
          <span className="dock-label">Light</span>
          {LIGHTS.map(light => (
            <button
              key={light.id}
              data-light={light.id}
              type="button"
              className={light.active ? 'light-btn btn-active' : 'light-btn'}
            >
              {light.label}
            </button>
          ))}
        </div>
        <div className="dock-group dock-time-group">
          <span className="dock-label">Time</span>
          <input id="tod" type="range" min="0" max="24" step="0.02" defaultValue="7.5" aria-label="Time of day" title="Time of day (0-24h)" />
          <span id="tod-clock">07:30</span>
        </div>
        <div className="dock-group">
          <button id="btn-vivarium-rain" type="button" title="Monsoon shower across the whole campus">
            Monsoon Rain: Off
          </button>
          <button id="btn-vivarium-cycle" type="button" title="Compressed 24h campus climate cycle">
            Vivarium Cycle: Off
          </button>
          <button id="btn-autorotate" type="button" title="Slowly orbit the camera">
            Auto-Orbit: Off
          </button>
        </div>
      </div>
    </div>
  );
}
