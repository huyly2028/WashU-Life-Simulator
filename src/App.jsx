import { useReducer } from 'react';
import { gameReducer, createInitialState } from './state/gameReducer.js';
import CampusMap from './components/CampusMap.jsx';
import StatBars from './components/StatBars.jsx';
import './styles/App.css';

export default function App() {
  // The whole game lives in one reducer. createInitialState is passed as
  // the lazy initializer so it only runs once.
  const [state] = useReducer(gameReducer, undefined, createInitialState);

  return (
    <div className="game">
      <h1 className="visually-hidden">Freshman Year at WashU</h1>
      <CampusMap location={state.location} />

      {/* HUD floats over the map; pointer events pass through the gaps. */}
      <div className="hud">
        <section className="panel hud__card" aria-label="Your stats">
          <StatBars stats={state.stats} />
        </section>
      </div>
    </div>
  );
}
