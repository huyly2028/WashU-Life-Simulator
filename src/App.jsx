// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useEffect, useReducer, useRef, useState } from 'react';
import { gameReducer } from './state/gameReducer.js';
import { createStartState, hasDebugParams } from './state/debugStart.js';
import {
  decodeSaveCode,
  encodeSaveCode,
  readSave,
  saveSummary,
  storageAvailable,
  writeSave,
} from './state/save.js';
import {
  currentDay,
  currentSlot,
  diminish,
  isBuildingInteractive,
  isDayOver,
  locationActions,
  selectTodayList,
  sleepOutcome,
  specialAt,
  specialStatus,
  todaysSpecial,
} from './state/selectors.js';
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
  todaysEncounters,
  waitingEncounters,
} from './state/story.js';
import { NPCS } from './data/npcs.js';
import { obligationsToday, perksToday } from './state/orgs.js';
import { EVENT_BY_ID, rollSurpriseEvent } from './state/events.js';
import { SURPRISE_EVENT_CHANCE } from './data/rules.js';
import { describeWeather, fetchYearWeather } from './api/weather.js';
import { placeNpcs } from './game/npcPlacement.js';
import { crowdSize } from './game/crowd.js';
import { isTextField, isTouchOnly } from './game/controls.js';
import CampusMap from './components/CampusMap.jsx';
import StatBars from './components/StatBars.jsx';
import DayHUD from './components/DayHUD.jsx';
import LocationPanel from './components/LocationPanel.jsx';
import EndOfDay from './components/EndOfDay.jsx';
import Ending from './components/Ending.jsx';
import ControlsHint from './components/ControlsHint.jsx';
import DialogueModal from './components/DialogueModal.jsx';
import ActionResult from './components/ActionResult.jsx';
import DayTransition from './components/DayTransition.jsx';
import TodayPanel from './components/TodayPanel.jsx';
import FinalsGame from './components/FinalsGame.jsx';
import SemesterReport from './components/SemesterReport.jsx';
import TitleScreen from './components/TitleScreen.jsx';
import GameMenu from './components/GameMenu.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import './styles/GameMenu.css';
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

  // Which screen: the title (Continue / New Year) or the game. A testing URL
  // skips the title and starts playing right away.
  const [screen, setScreen] = useState(() => (hasDebugParams() ? 'game' : 'title'));
  const playing = screen === 'game';
  // What's saved (read again whenever the title screen comes back), and
  // whether this browser can save at all.
  const [saveInfo, setSaveInfo] = useState(() => readSave());
  const [storageOk] = useState(() => storageAvailable());
  // Bumped whenever a different game takes over (new year, continue, load
  // code), so the map puts the player back at the saved location's door.
  const [session, setSession] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmPlayAgain, setConfirmPlayAgain] = useState(false);

  // Transient UI (not game state, never saved): which location panel is
  // open, and whether the player asked to end the day early.
  const [openLocation, setOpenLocation] = useState(null);
  const [endingEarly, setEndingEarly] = useState(false);
  // The first-day controls hint, until the player enters a building or closes it.
  const [hintDismissed, setHintDismissed] = useState(false);
  // The encounter on screen: { id, enter, npc }. `enter` is the building to
  // go on into once it's done (null for start-of-day encounters and talks).
  // A surprise event is { event: id, location, weather, slot } instead
  // (where and in which time slot the action that rolled it happened), and
  // today's special is { special: true }.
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
  // the player and buildings are never hidden underneath them. On wide
  // screens: the day HUD along the top and the location panel on the
  // right (the Today list under it is handled by the map as a
  // `coverRef`). On phones the HUD spans the top and the panel is a bottom
  // sheet.
  const [hudRef, hudSize] = useElementSize();
  const [dayHudRef, dayHudSize] = useElementSize();
  const [panelRef, panelSize] = useElementSize();
  // The Today panel: the camera keeps the player out from under it and the
  // edge arrows step around it (wide screens only; on phones it's part of
  // the HUD across the top).
  const todayElRef = useRef(null);
  const narrow = window.matchMedia(NARROW).matches;
  const hudBottom = narrow ? hudSize.height : dayHudSize.height;
  const insets = {
    top: hudBottom ? hudBottom + HUD_MARGIN : 0,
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
    // An aborted request (unmount) resolves to {} too; don't let it count
    // as "offline".
    fetchYearWeather(ctrl.signal).then((w) => ctrl.signal.aborted || setWeatherByDate(w));
    return () => ctrl.abort();
  }, []);

  const day = currentDay(state); // null after the last day of the year
  const weather = describeWeather(day && weatherByDate?.[day.date]);
  // 'loading' until the request settles; 'offline' if it failed (an empty
  // result); 'ok' otherwise, even if this one date has no record.
  const weatherStatus = weatherByDate === null ? 'loading' : Object.keys(weatherByDate).length ? 'ok' : 'offline';
  // The day transition card shows once at the start of each day (including
  // the first, and after loading). Not saved.
  const [cardSeenFor, setCardSeenFor] = useState(-1);
  // After a semester's last day its report card comes first.
  const report = playing && state.reportPending ? state.semesters.find((r) => r.semester === state.reportPending) : null;
  const showDayCard = playing && day !== null && !report && cardSeenFor !== state.dayIndex;
  // Finals days: the exam opens right after the day card, before anything
  // else, until it's taken.
  const examDue = playing && Boolean(day?.exam) && !report && !showDayCard && !state.finals[day.semester];
  const dayOver = day !== null && !examDue && isDayOver(state);
  const interactiveIds = BUILDINGS.filter((b) => isBuildingInteractive(state, b)).map((b) => b.id);

  // Start-of-day encounters open by themselves, one after another. Held in
  // `dialogue` once open, so the modal stays on its reply after the choice
  // takes it off the queue.
  const morning =
    playing && day && !showDayCard && !examDue && !dialogue && !openLocation && !menuOpen ? nextMorningEncounter(state) : null;
  useEffect(() => {
    if (morning) setDialogue({ id: morning.id, enter: null });
  }, [morning]);

  // ---- NPCs on the map ----------------------------------------------------
  // Encounters whose time has come (their NPC waits with a "!"), and the
  // NPCs who have one today at all (some later in the day).
  const waiting = day ? waitingEncounters(state) : [];
  const talkingToday = new Set(day ? todaysEncounters(state).map((e) => e.npc) : []);

  // Each morning, pick one or two NPCs to idle near home (not saved; purely
  // for life on the map). Random, so it happens here, not in the reducer.
  useEffect(() => {
    const busy = new Set(todaysEncounters(state).map((e) => e.npc));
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
          .filter((id) => around.has(id) && !talkingToday.has(id))
          .map((id) => ({ npcId: id, location: NPCS[id].home, waiting: false })),
      ])
    : [];
  // Buildings with something waiting inside and nobody outside get the "!",
  // and so do buildings with a required club or chapter event not yet
  // attended today.
  const obligations = day ? obligationsToday(state) : [];
  const markedLocations = [
    ...new Set([
      ...waiting.filter((e) => !npcWaitsOutside(e)).map((e) => e.location),
      ...obligations.filter((o) => !o.done).map((o) => o.location),
    ]),
  ];

  // ---- Today list -----------------------------------------------------------
  // Derived from game state (selectTodayList). Hidden whenever something
  // covers the map: modals, the day card, the end-of-day card, the ending.
  const today = day ? selectTodayList(state) : null;
  const showToday =
    playing && Boolean(today) && !dialogue && !showDayCard && !examDue && !report && !dayOver && !endingEarly && !menuOpen;
  // Collapsed or not, remembered for this browser session only (phones
  // start collapsed so the map has room).
  const [todayCollapsed, setTodayCollapsed] = useState(() => {
    try {
      const saved = sessionStorage.getItem('washu-today-collapsed');
      if (saved !== null) return saved === '1';
    } catch {
      /* storage unavailable: just use the default */
    }
    return narrow;
  });
  const toggleToday = () =>
    setTodayCollapsed((c) => {
      try {
        sessionStorage.setItem('washu-today-collapsed', c ? '0' : '1');
      } catch {
        /* storage unavailable: still toggles for now */
      }
      return !c;
    });
  // J collapses and expands it while it's showing.
  useEffect(() => {
    if (!showToday) return;
    const onKey = (e) => {
      if (e.key.toLowerCase() !== 'j' || e.repeat || e.metaKey || e.ctrlKey || e.altKey || isTextField(e.target)) return;
      e.preventDefault();
      toggleToday();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  // "All done for today ✓" for a few seconds, once a day, when the player
  // can see it (the last item is often finished inside a dialogue).
  const [doneFlash, setDoneFlash] = useState({ dayIndex: -1, on: false });
  useEffect(() => {
    if (!showToday || !today.allDone || doneFlash.dayIndex === state.dayIndex) return;
    setDoneFlash({ dayIndex: state.dayIndex, on: true });
    const t = setTimeout(() => setDoneFlash((f) => ({ ...f, on: false })), 4000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showToday, today?.allDone, state.dayIndex]);

  // Where a Today item is on the map: the NPC standing outside, or the
  // building (its middle). `walk` is how to get there by auto-walk.
  const buildingCenter = (location) => {
    const b = BUILDINGS.find((x) => x.location === location);
    return { x: b.x + b.w / 2, y: b.bottom - b.h / 2 };
  };
  const placeOf = (item) => {
    const n = item.kind === 'person' && npcsOnMap.find((x) => x.npcId === item.npcId);
    if (n) return { x: n.x, y: n.y - 12, walk: { kind: 'talk', npcId: item.npcId } };
    return { ...buildingCenter(item.location), walk: { kind: 'enter', location: item.location } };
  };
  // Clicking an item pans there (and pulses a marker); on touch it also
  // walks there, unless the item is done.
  const [focusRequest, setFocusRequest] = useState(null);
  const handleTodaySelect = (item) => {
    const { x, y, walk } = placeOf(item);
    setFocusRequest({ key: Date.now(), x, y, walk: isTouchOnly() && !item.done ? walk : null });
  };
  // Arrows at the screen edge for unfinished talks (once their time has
  // come) and obligations.
  const edgeTargets = showToday
    ? today.items
        .filter((i) => !i.done && !i.later && i.kind !== 'special')
        .map((i) => ({ key: i.key, npcId: i.kind === 'person' ? i.npcId : null, ...placeOf(i) }))
    : [];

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

  // A choice applies at once; what it did to the stats (smaller gains to a
  // high stat) is worked out from the stats just before and kept for the
  // reveal.
  const handleDialogueChoose = (choice) => {
    const picked = dialogueEncounter?.choices[choice];
    setDialogue((d) => ({ ...d, shown: { [choice]: diminish(state.stats, picked?.effects) } }));
    dispatch(
      dialogue.special
        ? { type: 'DO_SPECIAL', choice }
        : dialogue.event
          ? { type: 'RESOLVE_EVENT', id: dialogue.event, location: dialogue.location, weather: dialogue.weather, slot: dialogue.slot, choice }
          : { type: 'RESOLVE_ENCOUNTER', id: dialogue.id, choice },
    );
  };

  const handleDialogueDone = () => {
    const { enter } = dialogue;
    setDialogue(null);
    if (enter) goInto(enter);
  };

  // What the dialogue modal shows. Today's special plays as a scene with its
  // icon, named in a small line on top.
  const special = todaysSpecial(state);
  const dialogueEncounter =
    dialogue &&
    (dialogue.special
      ? special && { npc: null, icon: special.icon, kicker: `★ Today only · ${special.label}`, line: special.line, choices: special.choices }
      : dialogue.event
        ? EVENT_BY_ID[dialogue.event]
        : ENCOUNTER_BY_ID[dialogue.id]);

  const closePanel = () => {
    const id = openLocation;
    setOpenLocation(null);
    // Hand focus back to the building that opened the panel.
    document.querySelector(`.building[data-location="${id}"]`)?.focus({ preventScroll: true });
  };

  // Doing an action closes the panel so the player sees the time slot move and
  // the stat bars change, then picks where to go next.
  // After the action, maybe a surprise event (rolled here, since the
  // reducer never uses randomness).
  const handleChoose = (actionId) => {
    const action = locationActions(state, openLocation, weather).find((a) => a.id === actionId);
    dispatch({ type: 'DO_ACTION', actionId, weather });
    closePanel();
    if (action && (action.result || action.notes.length)) {
      setActionResult({ key: Date.now(), label: action.label, text: action.result, notes: action.notes, effects: action.effects });
    }
    // The roll uses the slot the action was in (state is still from before it).
    const event = rollSurpriseEvent(state, openLocation, weather, state.slot, SURPRISE_EVENT_CHANCE, Math.random(), Math.random());
    if (event) setDialogue({ event: event.id, location: openLocation, weather, slot: state.slot });
  };

  // Today's special: its scene opens; the time slot and the choice's effects
  // are applied together once a response is picked (DO_SPECIAL).
  const handleSpecial = () => {
    closePanel();
    setDialogue({ special: true });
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

  // ---- Saving and screens -------------------------------------------------
  // Clears everything on screen when a different game takes over.
  const resetUi = () => {
    setOpenLocation(null);
    setEndingEarly(false);
    setDialogue(null);
    setActionResult(null);
    setBark(null);
    setMenuOpen(false);
    setConfirmPlayAgain(false);
    setCardSeenFor(-1);
    setHintDismissed(false);
    setSession((n) => n + 1);
  };

  // Autosave after every change to the game state. State only changes at
  // stable points (an action done, a choice made, a new day, an exam
  // finished), never mid-walk or while a choice is waiting, so reloading
  // can't reroll a choice. A brief "Saved ✓" shows each time.
  const lastSaved = useRef(null);
  const [savedAt, setSavedAt] = useState(0);
  const [saveFailed, setSaveFailed] = useState(false);
  const [saveNoteClosed, setSaveNoteClosed] = useState(false);
  useEffect(() => {
    if (!playing || lastSaved.current === state) return;
    lastSaved.current = state;
    if (writeSave(state)) setSavedAt(Date.now());
    else setSaveFailed(true);
  }, [state, playing]);

  const startNewYear = () => {
    dispatch({ type: 'RESET' });
    resetUi();
    setScreen('game');
  };
  const loadGame = (saved) => {
    lastSaved.current = saved; // just loaded from storage: no need to write it back
    dispatch({ type: 'LOAD', state: saved });
    resetUi();
    setScreen('game');
  };
  const handleSaveQuit = () => {
    if (lastSaved.current !== state) writeSave(state);
    lastSaved.current = state;
    resetUi();
    setSaveInfo(readSave());
    setScreen('title');
  };
  // A pasted transfer code: false if it isn't a valid save.
  const handleLoadCode = (text) => {
    const decoded = decodeSaveCode(text);
    if (!decoded) return false;
    loadGame(decoded.state);
    lastSaved.current = null; // write it here, so this browser has it too
    return true;
  };

  // Escape closes the location panel, or else opens the menu when nothing
  // else is on screen. (Modals handle their own Escape and stop it there.)
  const canOpenMenu =
    playing && day !== null && !dialogue && !showDayCard && !examDue && !report && !dayOver && !endingEarly && !menuOpen;
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape' || isTextField(e.target)) return;
      if (openLocation) closePanel();
      else if (canOpenMenu) setMenuOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="game">
      {playing && <h1 className="visually-hidden">Freshman Year at WashU</h1>}
      <CampusMap
        location={state.location}
        spawnKey={`${session}:${state.dayIndex}`}
        interactiveIds={interactiveIds}
        controlsEnabled={
          playing &&
          !openLocation &&
          !dialogue &&
          !dayOver &&
          !endingEarly &&
          !showDayCard &&
          !examDue &&
          !report &&
          !menuOpen &&
          day !== null
        }
        insets={insets}
        npcs={playing ? npcsOnMap : []}
        markedLocations={playing ? markedLocations : []}
        starLocation={playing && ['open', 'later'].includes(specialStatus(state)) ? special.location : null}
        bark={bark}
        facingNpc={dialogue?.npc ?? null}
        crowd={day ? crowdSize({ dayIndex: state.dayIndex, dayId: day.id, slot: currentSlot(state), snow: weather.snow }) : 0}
        slot={playing && day ? currentSlot(state) : 'morning'}
        focusRequest={focusRequest}
        edgeTargets={edgeTargets}
        coverRef={narrow ? null : todayElRef}
        onWalkStart={() => setOpenLocation(null)}
        onEnter={handleEnter}
        onTalk={handleTalk}
      />

      {screen === 'title' && (
        <TitleScreen
          saveStatus={saveInfo.status}
          summary={saveInfo.status === 'ok' ? saveSummary(saveInfo.save) : null}
          onContinue={() => loadGame(saveInfo.save.state)}
          onNewYear={startNewYear}
        />
      )}

      {/* The HUD floats over the map during the year (not on the ending). */}
      {playing && day && (
        <div className="hud" ref={hudRef}>
          <div className="hud__col">
            {day && (
              <div ref={dayHudRef} className="hud__day">
                {savedAt > 0 && (
                  <p key={savedAt} className="saved-indicator" role="status">
                    Saved ✓
                  </p>
                )}
                <DayHUD day={day} dayIndex={state.dayIndex} slot={state.slot} weather={weather} weatherStatus={weatherStatus}>
                  <div className="day-hud__buttons">
                    <button
                      type="button"
                      className="pixel-button pixel-button--quiet day-hud__end"
                      onClick={handleCallItANight}
                      disabled={dayOver || examDue}
                    >
                      Call it a night
                    </button>
                    <button
                      type="button"
                      className="pixel-button pixel-button--quiet day-hud__menu"
                      onClick={() => setMenuOpen(true)}
                      disabled={!canOpenMenu && !openLocation}
                      aria-haspopup="dialog"
                    >
                      Menu
                    </button>
                  </div>
                </DayHUD>
              </div>
            )}
            {showToday && (
              <div className="hud__today" ref={todayElRef}>
                <TodayPanel
                  list={today}
                  collapsed={todayCollapsed}
                  flash={doneFlash.on && doneFlash.dayIndex === state.dayIndex}
                  onToggle={toggleToday}
                  onSelect={handleTodaySelect}
                />
              </div>
            )}
          </div>
          <section className="panel hud__card hud__stats" aria-label="Your stats">
            <StatBars stats={state.stats} />
          </section>
        </div>
      )}

      {playing && state.dayIndex === 0 && !hintDismissed && !openLocation && !showDayCard && !menuOpen && !dialogue && !dayOver && !endingEarly && (
        <ControlsHint onClose={() => setHintDismissed(true)} />
      )}

      {playing && (!storageOk || saveFailed) && !saveNoteClosed && (
        <div className="save-warning panel" role="status">
          Saving unavailable: progress won&apos;t be kept if you leave.
          <button type="button" className="pixel-button pixel-button--icon" aria-label="Dismiss" onClick={() => setSaveNoteClosed(true)}>
            <span aria-hidden="true">✕</span>
          </button>
        </div>
      )}

      {openLocation && (
        <LocationPanel
          key={openLocation}
          ref={panelRef}
          locationId={openLocation}
          actions={locationActions(state, openLocation, weather)}
          special={specialAt(state, openLocation)}
          onChoose={handleChoose}
          onSpecial={handleSpecial}
          onClose={closePanel}
        />
      )}

      <ActionResult result={actionResult} />

      {dialogueEncounter && (
        <DialogueModal
          key={dialogue.special ? 'special' : (dialogue.event ?? dialogue.id)}
          encounter={dialogueEncounter}
          expressionFor={(choice) =>
            choice ? expressionAfter(dialogueEncounter, choice, state) : expressionBefore(dialogueEncounter, state)
          }
          effectsFor={(i) => dialogue.shown?.[i] ?? dialogueEncounter.choices[i].effects}
          onChoose={handleDialogueChoose}
          onDone={handleDialogueDone}
        />
      )}

      {(dayOver || endingEarly) && !dialogue && (
        <EndOfDay
          outcome={sleepOutcome(state)}
          dayIndex={state.dayIndex}
          missed={obligations.filter((o) => !o.done)}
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
          weather={weather}
          weatherStatus={weatherStatus}
          perks={perksToday(state)}
          onStart={handleStartDay}
        />
      )}

      {examDue && (
        <FinalsGame
          key={state.dayIndex}
          semester={day.semester}
          stats={state.stats}
          onDone={(score) => dispatch({ type: 'FINISH_FINAL', ...score })}
        />
      )}

      {report && <SemesterReport key={report.semester} report={report} onContinue={() => dispatch({ type: 'DISMISS_REPORT' })} />}

      {playing && !day && !report && <Ending state={state} onRestart={() => setConfirmPlayAgain(true)} />}

      {confirmPlayAgain && (
        <ConfirmDialog
          title="Start a new year?"
          text="This replaces your saved year. It can't be undone."
          confirmLabel="Start new year"
          onConfirm={startNewYear}
          onCancel={() => setConfirmPlayAgain(false)}
        />
      )}

      {menuOpen && (
        <GameMenu
          storageOk={storageOk && !saveFailed}
          testing={hasDebugParams()}
          getCode={() => encodeSaveCode(state)}
          onLoadCode={handleLoadCode}
          onResume={() => setMenuOpen(false)}
          onSaveQuit={handleSaveQuit}
          onRestart={startNewYear}
        />
      )}
    </div>
  );
}
