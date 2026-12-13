import { useReducer } from 'react';
import { gameReducer, createInitialState } from './state/gameReducer.js';
import { isBuildingInteractive } from './state/selectors.js';
import { BUILDINGS } from './data/mapLayout.js';
import CampusMap from './components/CampusMap.jsx';
import StatBars from './components/StatBars.jsx';
import './styles/App.css';

export default function App() {
  // The whole game lives in one reducer. createInitialState is passed as
  // the lazy initializer so it only runs once.
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);

  const interactiveIds = BUILDINGS.filter((b) => isBuildingInteractive(state, b)).map((b) => b.id);

  const handleArrive = (locationId) => {
    if (locationId !== state.location) dispatch({ type: 'TRAVEL', location: locationId });
  };

  return (
    <div className="game">
      <h1 className="visually-hidden">Freshman Year at WashU</h1>
      <CampusMap location={state.location} interactiveIds={interactiveIds} onArrive={handleArrive} />

      {/* HUD floats over the map; pointer events pass through the gaps. */}
      <div className="hud">
        <section className="panel hud__card" aria-label="Your stats">
          <StatBars stats={state.stats} />
        </section>
      </div>
    </div>
  );
}
