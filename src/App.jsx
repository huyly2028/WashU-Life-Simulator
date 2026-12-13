import { useEffect, useReducer, useState } from 'react';
import { gameReducer, createInitialState } from './state/gameReducer.js';
import { currentDay, isBuildingInteractive, isDayOver, locationActions, sleepOutcome } from './state/selectors.js';
import { BUILDINGS } from './data/mapLayout.js';
import { ENCOUNTER_BY_ID, encountersAt, expressionAfter, expressionBefore, nextMorningEncounter } from './state/story.js';
import CampusMap from './components/CampusMap.jsx';
import StatBars from './components/StatBars.jsx';
import ClockHUD from './components/ClockHUD.jsx';
import LocationPanel from './components/LocationPanel.jsx';
import EndOfDay from './components/EndOfDay.jsx';
import YearOver from './components/YearOver.jsx';
import ControlsHint from './components/ControlsHint.jsx';
import DialogueModal from './components/DialogueModal.jsx';
import useElementSize from './hooks/useElementSize.js';
import './styles/App.css';

// Matches the CSS breakpoint where the panel becomes a bottom sheet.
const NARROW = '(max-width: 720px)';
const HUD_MARGIN = 12; // var(--space-3)

export default function App() {
  // The whole game lives in one reducer. createInitialState is passed as
  // the lazy initializer so it only runs once.
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);

  // Transient UI (not game state, never saved): which location panel is
  // open, and whether the player asked to end the day early.
  const [openLocation, setOpenLocation] = useState(null);
  const [endingEarly, setEndingEarly] = useState(false);
  // The first-day controls hint, until the player enters a building or closes it.
  const [hintDismissed, setHintDismissed] = useState(false);
  // The encounter on screen: { id, enter }. `enter` is the building to go
  // on into once it's done (null for start-of-day encounters).
  const [dialogue, setDialogue] = useState(null);

  // Tell the camera how much of the screen the HUD and the panel cover, so
  // the player and buildings are never hidden underneath them.
  const [hudRef, hudSize] = useElementSize();
  const [panelRef, panelSize] = useElementSize();
  const narrow = window.matchMedia(NARROW).matches;
  const insets = {
    top: hudSize.height ? hudSize.height + HUD_MARGIN : 0,
    right: !narrow && panelSize.width ? panelSize.width + HUD_MARGIN : 0,
    bottom: narrow ? panelSize.height : 0,
    left: 0,
  };

  const day = currentDay(state); // null after the last day of the year
  const dayOver = day !== null && isDayOver(state);
  const interactiveIds = BUILDINGS.filter((b) => isBuildingInteractive(state, b)).map((b) => b.id);

  // Start-of-day encounters open by themselves, one after another. Held in
  // `dialogue` once open, so the modal stays on its reply after the choice
  // takes it off the queue.
  const morning = day && !dialogue && !openLocation ? nextMorningEncounter(state) : null;
  useEffect(() => {
    if (morning) setDialogue({ id: morning.id, enter: null });
  }, [morning]);

  // Go on into a building: anything waiting there plays first (one at a
  // time), then the location panel opens.
  const goInto = (locationId) => {
    const waiting = encountersAt(state, locationId);
    if (waiting.length) {
      setDialogue({ id: waiting[0].id, enter: locationId });
      return;
    }
    if (interactiveIds.includes(BUILDINGS.find((b) => b.location === locationId)?.id)) setOpenLocation(locationId);
  };

  // Entering a building is the only time the player's location is written
  // to game state; walking around between buildings is map-only.
  const handleEnter = (locationId) => {
    if (locationId !== state.location) dispatch({ type: 'TRAVEL', location: locationId });
    setHintDismissed(true);
    goInto(locationId);
  };

  const handleDialogueChoose = (choice) => dispatch({ type: 'RESOLVE_ENCOUNTER', id: dialogue.id, choice });

  const handleDialogueDone = () => {
    const { enter } = dialogue;
    setDialogue(null);
    if (enter) goInto(enter);
  };

  const dialogueEncounter = dialogue && ENCOUNTER_BY_ID[dialogue.id];

  const closePanel = () => {
    const id = openLocation;
    setOpenLocation(null);
    // Hand focus back to the building that opened the panel.
    document.querySelector(`.building[data-location="${id}"]`)?.focus({ preventScroll: true });
  };

  // Doing an action closes the panel so the player sees the clock move and
  // the stat bars change, then picks where to go next.
  const handleChoose = (actionId) => {
    dispatch({ type: 'DO_ACTION', actionId });
    closePanel();
  };

  // Turning in early from the HUD: same card, but it can be cancelled.
  const handleCallItANight = () => {
    setOpenLocation(null);
    setEndingEarly(true);
  };

  const handleSleep = () => {
    dispatch({ type: 'END_DAY' });
    setEndingEarly(false);
    setOpenLocation(null);
    // The player wakes up in their room; put keyboard focus there too.
    requestAnimationFrame(() =>
      document.querySelector('.building[data-location="room"]')?.focus({ preventScroll: true }),
    );
  };

  const handleRestart = () => {
    dispatch({ type: 'RESET' });
    setEndingEarly(false);
    setOpenLocation(null);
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
        spawnKey={state.dayIndex}
        interactiveIds={interactiveIds}
        controlsEnabled={!openLocation && !dialogue && !dayOver && !endingEarly && day !== null}
        insets={insets}
        onWalkStart={() => setOpenLocation(null)}
        onEnter={handleEnter}
      />

      {/* HUD floats over the map; pointer events pass through the gaps. */}
      <div className="hud" ref={hudRef}>
        {day && (
          <ClockHUD day={day} dayIndex={state.dayIndex} hour={state.hour} actionsLeft={state.actionsLeft}>
            <button
              type="button"
              className="pixel-button pixel-button--quiet clock__end"
              onClick={handleCallItANight}
              disabled={dayOver}
            >
              Call it a night
            </button>
          </ClockHUD>
        )}
        <section className="panel hud__card" aria-label="Your stats">
          <StatBars stats={state.stats} />
        </section>
      </div>

      {state.dayIndex === 0 && !hintDismissed && !openLocation && (
        <ControlsHint onClose={() => setHintDismissed(true)} />
      )}

      {openLocation && (
        <LocationPanel
          key={openLocation}
          ref={panelRef}
          locationId={openLocation}
          actions={locationActions(state, openLocation)}
          onChoose={handleChoose}
          onClose={closePanel}
        />
      )}

      {dialogueEncounter && (
        <DialogueModal
          key={dialogue.id}
          encounter={dialogueEncounter}
          expressionFor={(choice) =>
            choice ? expressionAfter(dialogueEncounter, choice, state) : expressionBefore(dialogueEncounter, state)
          }
          onChoose={handleDialogueChoose}
          onDone={handleDialogueDone}
        />
      )}

      {(dayOver || endingEarly) && !dialogue && (
        <EndOfDay
          outcome={sleepOutcome(state)}
          dayIndex={state.dayIndex}
          early={!dayOver}
          onSleep={handleSleep}
          onCancel={() => setEndingEarly(false)}
        />
      )}

      {!day && <YearOver onRestart={handleRestart} />}
    </div>
  );
}
