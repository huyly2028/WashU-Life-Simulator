import { useEffect, useReducer, useState } from 'react';
import { gameReducer, createInitialState } from './state/gameReducer.js';
import { isBuildingInteractive, locationActions } from './state/selectors.js';
import { BUILDINGS } from './data/mapLayout.js';
import CampusMap from './components/CampusMap.jsx';
import StatBars from './components/StatBars.jsx';
import LocationPanel from './components/LocationPanel.jsx';
import './styles/App.css';

export default function App() {
  // The whole game lives in one reducer. createInitialState is passed as
  // the lazy initializer so it only runs once.
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);

  // Transient UI (not game state, never saved): which location panel is open.
  const [openLocation, setOpenLocation] = useState(null);

  const interactiveIds = BUILDINGS.filter((b) => isBuildingInteractive(state, b)).map((b) => b.id);

  const handleArrive = (locationId) => {
    if (locationId !== state.location) dispatch({ type: 'TRAVEL', location: locationId });
    setOpenLocation(locationId);
  };

  const closePanel = () => {
    const id = openLocation;
    setOpenLocation(null);
    // Hand focus back to the building that opened the panel.
    document.querySelector(`.building[data-location="${id}"]`)?.focus({ preventScroll: true });
  };

  // Escape closes the location panel.
  useEffect(() => {
    if (!openLocation) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closePanel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="game">
      <h1 className="visually-hidden">Freshman Year at WashU</h1>
      <CampusMap
        location={state.location}
        interactiveIds={interactiveIds}
        onWalkStart={() => setOpenLocation(null)}
        onArrive={handleArrive}
      />

      {/* HUD floats over the map; pointer events pass through the gaps. */}
      <div className="hud">
        <section className="panel hud__card" aria-label="Your stats">
          <StatBars stats={state.stats} />
        </section>
      </div>

      {openLocation && (
        <LocationPanel
          locationId={openLocation}
          actions={locationActions(state, openLocation)}
          onChoose={() => {}}
          onClose={closePanel}
        />
      )}
    </div>
  );
}
