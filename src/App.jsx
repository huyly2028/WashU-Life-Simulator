import { useReducer } from 'react';
import { gameReducer, createInitialState } from './state/gameReducer.js';
import StatBars from './components/StatBars.jsx';
import './styles/App.css';

export default function App() {
  // The whole game lives in one reducer. createInitialState is passed as
  // the lazy initializer so it only runs once.
  const [state] = useReducer(gameReducer, undefined, createInitialState);

  return (
    <div className="app">
      <header className="app__header">
        <p className="wordmark">
          <span className="wordmark__small">Freshman Year</span>
          <span className="wordmark__big">at WashU</span>
        </p>
      </header>

      <main className="app__main">
        <section className="panel card hud" aria-labelledby="hud-title">
          <h2 id="hud-title" className="card__title">
            How you're doing
          </h2>
          <StatBars stats={state.stats} />
        </section>

        <section className="panel card map-placeholder" aria-label="Campus map">
          <p>[Campus map goes here]</p>
        </section>
      </main>
    </div>
  );
}
