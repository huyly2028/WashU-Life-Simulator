import { useEffect, useReducer, useRef, useState } from 'react';
import { gameReducer } from './state/gameReducer.js';
import { createStartState } from './state/debugStart.js';
import { currentDay, isBuildingInteractive, isDayOver, locationActions, sleepOutcome } from './state/selectors.js';
import { BUILDINGS } from './data/mapLayout.js';
import {
  ENCOUNTER_BY_ID,
  encountersAt,
  expressionAfter,
  expressionBefore,
  nextMorningEncounter,
  npcsAround,
  npcWaitsOutside,
  pickBark,
  waitingEncounters,
} from './state/story.js';
import { NPCS } from './data/npcs.js';
import { EVENT_BY_ID, rollSurpriseEvent } from './state/events.js';
import { SURPRISE_EVENT_CHANCE } from './data/rules.js';
import { describeWeather, fetchYearWeather } from './api/weather.js';
import { placeNpcs } from './game/npcPlacement.js';
import { crowdSize } from './game/crowd.js';
import CampusMap from './components/CampusMap.jsx';
import StatBars from './components/StatBars.jsx';
import ClockHUD from './components/ClockHUD.jsx';
import LocationPanel from './components/LocationPanel.jsx';
import EndOfDay from './components/EndOfDay.jsx';
import Ending from './components/Ending.jsx';
import ControlsHint from './components/ControlsHint.jsx';
import DialogueModal from './components/DialogueModal.jsx';
import ActionResult from './components/ActionResult.jsx';
import DayTransition from './components/DayTransition.jsx';
import useElementSize from './hooks/useElementSize.js';
import './styles/App.css';

// Matches the CSS breakpoint where the panel becomes a bottom sheet.
const NARROW = '(max-width: 720px)';
const HUD_MARGIN = 12; // var(--space-3)

export default function App() {
  // The whole game lives in one reducer. The lazy initializer runs once; it's
  // a normal new year unless the URL asks to start partway through (testing
  // shortcut, see state/debugStart.js).
  const [state, dispatch] = useReducer(gameReducer, undefined, () => createStartState());

  // Transient UI (not game state, never saved): which location panel is
  // open, and whether the player asked to end the day early.
  const [openLocation, setOpenLocation] = useState(null);
  const [endingEarly, setEndingEarly] = useState(false);
  // The first-day controls hint, until the player enters a building or closes it.
  const [hintDismissed, setHintDismissed] = useState(false);
  // The encounter on screen: { id, enter, npc }. `enter` is the building to
  // go on into once it's done (null for start-of-day encounters and talks).
  // A surprise event is { event: id, location } instead.
  const [dialogue, setDialogue] = useState(null);
  // NPCs who've had their talk today stay where they were to chat (barks).
  const [chatted, setChatted] = useState({ dayIndex: -1, people: [] });
  // One or two NPCs idling near home today, picked at random each morning.
  const [idle, setIdle] = useState({ dayIndex: -1, ids: [] });
  // The latest bark, and each NPC's last line so they don't repeat it.
  const [bark, setBark] = useState(null);
  const lastBarks = useRef({});
  // The card after an action with a result line (ActionResult).
  const [actionResult, setActionResult] = useState(null);
  useEffect(() => {
    if (!actionResult) return;
    const t = setTimeout(() => setActionResult(null), 5000);
    return () => clearTimeout(t);
  }, [actionResult]);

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

  // Real St. Louis weather for the whole year, fetched once. Not game state
  // (never saved; refetched on load). null while loading; until it arrives,
  // or if it fails, every day is neutral.
  const [weatherByDate, setWeatherByDate] = useState(null);
  useEffect(() => {
    const ctrl = new AbortController();
    fetchYearWeather(ctrl.signal).then(setWeatherByDate);
    return () => ctrl.abort();
  }, []);

  const day = currentDay(state); // null after the last day of the year
  const weather = describeWeather(day && weatherByDate?.[day.date]);
  // The day transition card shows once at the start of each day (including
  // the first, and after loading). Not saved.
  const [cardSeenFor, setCardSeenFor] = useState(-1);
  const showDayCard = day !== null && cardSeenFor !== state.dayIndex;
  const dayOver = day !== null && isDayOver(state);
  const interactiveIds = BUILDINGS.filter((b) => isBuildingInteractive(state, b)).map((b) => b.id);

  // Start-of-day encounters open by themselves, one after another. Held in
  // `dialogue` once open, so the modal stays on its reply after the choice
  // takes it off the queue.
  const morning = day && !showDayCard && !dialogue && !openLocation ? nextMorningEncounter(state) : null;
  useEffect(() => {
    if (morning) setDialogue({ id: morning.id, enter: null });
  }, [morning]);

  // ---- NPCs on the map ----------------------------------------------------
  const waiting = day ? waitingEncounters(state) : [];

  // Each morning, pick one or two NPCs to idle near home (not saved; purely
  // for life on the map). Random, so it happens here, not in the reducer.
  useEffect(() => {
    const busy = new Set(waitingEncounters(state).map((e) => e.npc));
    const pool = npcsAround(state).filter((id) => !busy.has(id));
    const count = Math.min(pool.length, 1 + Math.floor(Math.random() * 2));
    const ids = [];
    while (ids.length < count) {
      const id = pool[Math.floor(Math.random() * pool.length)];
      if (!ids.includes(id)) ids.push(id);
    }
    setIdle({ dayIndex: state.dayIndex, ids });
    // Only when the day changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.dayIndex]);

  const around = new Set(npcsAround(state));
  const npcsOnMap = day
    ? placeNpcs([
        // Someone with an encounter waits beside that building's door with a "!".
        ...waiting.filter(npcWaitsOutside).map((e) => ({ npcId: e.npc, location: e.location, waiting: true })),
        // After their talk they stay there for the day.
        ...(chatted.dayIndex === state.dayIndex ? chatted.people : []).map((c) => ({ ...c, waiting: false })),
        // And one or two others hang around home.
        ...(idle.dayIndex === state.dayIndex ? idle.ids : [])
          .filter((id) => around.has(id))
          .map((id) => ({ npcId: id, location: NPCS[id].home, waiting: false })),
      ])
    : [];
  // Buildings with something waiting inside and nobody outside get the "!".
  const markedLocations = [...new Set(waiting.filter((e) => !npcWaitsOutside(e)).map((e) => e.location))];

  // Start an encounter. An NPC whose talk it is stays put for the rest of
  // the day.
  const openEncounter = (encounter, enter) => {
    setDialogue({ id: encounter.id, enter, npc: encounter.npc });
    if (encounter.npc && encounter.location) {
      setChatted((c) => ({
        dayIndex: state.dayIndex,
        people: [
          ...(c.dayIndex === state.dayIndex ? c.people.filter((p) => p.npcId !== encounter.npc) : []),
          { npcId: encounter.npc, location: encounter.location },
        ],
      }));
    }
  };

  // Talking to an NPC: their waiting encounter if they have one ("!"),
  // otherwise a one-line bark (no modal, no state change).
  const handleTalk = (npcId) => {
    setHintDismissed(true);
    const encounter = waiting.find((e) => e.npc === npcId && npcWaitsOutside(e));
    if (encounter) {
      openEncounter(encounter, null);
      return;
    }
    const text = pickBark(state, npcId, lastBarks.current[npcId], Math.random());
    lastBarks.current[npcId] = text;
    setBark({ npcId, text, key: Date.now() });
  };

  // Go on into a building: anything waiting there plays first (one at a
  // time, including an NPC still waiting outside), then the panel opens.
  const goInto = (locationId) => {
    const here = encountersAt(state, locationId);
    if (here.length) {
      openEncounter(here[0], locationId);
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

  const handleDialogueChoose = (choice) =>
    dispatch(
      dialogue.event
        ? { type: 'RESOLVE_EVENT', id: dialogue.event, location: dialogue.location, weather: dialogue.weather, choice }
        : { type: 'RESOLVE_ENCOUNTER', id: dialogue.id, choice },
    );

  const handleDialogueDone = () => {
    const { enter } = dialogue;
    setDialogue(null);
    if (enter) goInto(enter);
  };

  const dialogueEncounter = dialogue && (dialogue.event ? EVENT_BY_ID[dialogue.event] : ENCOUNTER_BY_ID[dialogue.id]);

  const closePanel = () => {
    const id = openLocation;
    setOpenLocation(null);
    // Hand focus back to the building that opened the panel.
    document.querySelector(`.building[data-location="${id}"]`)?.focus({ preventScroll: true });
  };

  // Doing an action closes the panel so the player sees the clock move and
  // the stat bars change, then picks where to go next.
  // After the action, maybe a surprise event (rolled here, since the
  // reducer never uses randomness).
  const handleChoose = (actionId) => {
    const action = locationActions(state, openLocation, weather).find((a) => a.id === actionId);
    dispatch({ type: 'DO_ACTION', actionId, weather });
    closePanel();
    if (action?.result || action?.notes.length) {
      setActionResult({ key: Date.now(), label: action.label, text: action.result, notes: action.notes, effects: action.effects });
    }
    const event = rollSurpriseEvent(state, openLocation, weather, SURPRISE_EVENT_CHANCE, Math.random(), Math.random());
    if (event) setDialogue({ event: event.id, location: openLocation, weather });
  };

  // Turning in early from the HUD: same card, but it can be cancelled.
  const handleCallItANight = () => {
    setOpenLocation(null);
    setEndingEarly(true);
  };

  const handleSleep = () => {
    // Tomorrow's random-pool encounter is rolled here and passed in.
    dispatch({ type: 'END_DAY', rolls: { randomChance: Math.random(), randomPick: Math.random() } });
    setEndingEarly(false);
    setOpenLocation(null);
  };

  // Closing the day card starts the day. The player wakes up in their room;
  // put keyboard focus there too.
  const handleStartDay = () => {
    setCardSeenFor(state.dayIndex);
    requestAnimationFrame(() =>
      document.querySelector('.building[data-location="room"]')?.focus({ preventScroll: true }),
    );
  };

  const handleRestart = () => {
    dispatch({ type: 'RESET' });
    setCardSeenFor(-1);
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
        controlsEnabled={!openLocation && !dialogue && !dayOver && !endingEarly && !showDayCard && day !== null}
        insets={insets}
        npcs={npcsOnMap}
        markedLocations={markedLocations}
        bark={bark}
        facingNpc={dialogue?.npc ?? null}
        crowd={day ? crowdSize({ dayIndex: state.dayIndex, dayId: day.id, hour: state.hour, snow: weather.snow }) : 0}
        onWalkStart={() => setOpenLocation(null)}
        onEnter={handleEnter}
        onTalk={handleTalk}
      />

      {/* HUD floats over the map; pointer events pass through the gaps. */}
      <div className="hud" ref={hudRef}>
        {day && (
          <ClockHUD
            day={day}
            dayIndex={state.dayIndex}
            hour={state.hour}
            actionsLeft={state.actionsLeft}
            weather={weather}
          >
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

      {state.dayIndex === 0 && !hintDismissed && !openLocation && !showDayCard && (
        <ControlsHint onClose={() => setHintDismissed(true)} />
      )}

      {openLocation && (
        <LocationPanel
          key={openLocation}
          ref={panelRef}
          locationId={openLocation}
          actions={locationActions(state, openLocation, weather)}
          onChoose={handleChoose}
          onClose={closePanel}
        />
      )}

      <ActionResult result={actionResult} />

      {dialogueEncounter && (
        <DialogueModal
          key={dialogue.event ?? dialogue.id}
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

      {showDayCard && (
        <DayTransition
          key={state.dayIndex}
          day={day}
          dayIndex={state.dayIndex}
          weather={weatherByDate === null ? null : weather}
          onStart={handleStartDay}
        />
      )}

      {!day && <Ending state={state} onRestart={handleRestart} />}
    </div>
  );
}
