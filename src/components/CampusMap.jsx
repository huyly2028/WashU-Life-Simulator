// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BUILDINGS, FILLER_BUILDINGS, SCENERY, MAP_WIDTH, MAP_HEIGHT } from '../data/mapLayout.js';
import { asset } from '../assets.js';
import { NPCS } from '../data/npcs.js';
import { centeredOn, clampCamera, easeToward } from '../game/camera.js';
import { createAutoWalk, sampleAutoWalk } from '../game/autoWalk.js';
import {
  directionFromKeys,
  facingFor,
  moveWithCollision,
  nearestTarget,
  DOOR_RANGE,
  TALK_RANGE,
  RUN_MULTIPLIER,
  WALK_SPEED,
} from '../game/movement.js';
import { isEnterKey, isNativeControl, isTextField, moveDirectionOf } from '../game/controls.js';
import { canMove, groundY } from '../game/collision.js';
import { routeFrom } from '../game/route.js';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js';
import GroundCanvas from './GroundCanvas.jsx';
import PlayerToken, { FRAME_H, paintPlayer } from './PlayerToken.jsx';
import NpcToken, { NpcOverhead, npcFacing } from './NpcToken.jsx';
import AmbientStudents from './AmbientStudents.jsx';
import { MiniPortrait } from './Portrait.jsx';
import '../styles/CampusMap.css';

// Whole-number map scale: 2x normally, 3x on very wide screens. Never fractional.
const pickScale = () => (window.innerWidth > 2400 ? 3 : 2);

function useMapScale() {
  const [scale, setScale] = useState(pickScale);
  useEffect(() => {
    const onResize = () => setScale(pickScale());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return scale;
}

const doorOf = (locationId) => BUILDINGS.find((b) => b.location === locationId).door;

// The point the camera centers on: the middle of the player's body.
const focusOf = (p) => ({ x: p.x, y: p.y - FRAME_H / 2 });

const WALK_CYCLE = [0, 1, 0, 2]; // sheet columns: stand, walk A, stand, B
const FRAME_MS = 125; // 8 fps

// NPCs looking around: mostly toward the camera.
const IDLE_FACINGS = ['down', 'down', 'left', 'right'];
const BARK_MS = 3200; // how long a speech bubble stays up
const UNLOCK_MS = 1600; // the pop-and-sparkle when a building unlocks
const PING_MS = 2000; // the pulsing marker after a Today item is clicked
// The forest shown past the map's edge (CampusMap.css .map-surround).
const SURROUND_STYLE = {
  '--surround-tree': `url(${asset('scenery/tree.png')})`,
  '--surround-fall': `url(${asset('scenery/tree_fall.png')})`,
  '--surround-grass': `url(${asset('tiles/grass.png')})`,
};

const ARROW_HALF = 20; // edge arrows are 40px across (screen px)
const ARROW_MARGIN = 10; // gap between an arrow and the screen edge

// Lamp posts, for their evening glow.
const LAMPS = SCENERY.filter((s) => s.sprite === 'lamp');

// A press that moves farther than this (screen px) is a drag, not a click.
const DRAG_THRESHOLD = 5;

/** One non-interactive sprite (scenery, filler, or a locked building). */
function Sprite({ folder, item, scale: s }) {
  return (
    <img
      className="map-sprite"
      src={asset(`${folder}/${item.sprite}.png`)}
      alt=""
      draggable="false"
      width={item.w * s}
      height={item.h * s}
      style={{ left: item.x * s, top: (item.bottom - item.h) * s, zIndex: groundY(item) }}
    />
  );
}

/**
 * A location the player can visit: a real <button> wrapping its sprite.
 * Hover/focus styling lives in CampusMap.css; the name tag is drawn in a
 * separate top layer so trees in front of the building can't cover it.
 */
function BuildingButton({ building: b, scale: s, onActivate, onHover }) {
  return (
    <button
      type="button"
      className="building"
      aria-label={b.name}
      data-location={b.location}
      style={{ left: b.x * s, top: (b.bottom - b.h) * s, width: b.w * s, height: b.h * s, zIndex: groundY(b) }}
      onClick={() => onActivate(b.location)}
      onPointerEnter={() => onHover(b.id, false)}
      onPointerLeave={() => onHover(null, false)}
      onFocus={(e) => onHover(b.id, true, e.currentTarget.matches(':focus-visible'))}
      onBlur={() => onHover(null, true)}
    >
      <img src={asset(`buildings/${b.sprite}.png`)} alt="" draggable="false" width={b.w * s} height={b.h * s} />
    </button>
  );
}

/**
 * The campus: ground, sorted sprites, the player and the camera.
 *
 * Everything that moves every frame (the player and the camera) lives in
 * refs and is advanced by ONE requestAnimationFrame loop, which writes the
 * results straight to the DOM. React only re-renders for things that change
 * rarely (scale, hover labels, which buildings are clickable).
 *
 * Props:
 *   location         the last building the player entered (a location id)
 *   spawnKey         changes when the player should reappear at that
 *                    location's door facing down (a new day, a restart)
 *   interactiveIds   building ids that are clickable right now
 *   controlsEnabled  false while a panel, modal, menu or card is open: the
 *                    keyboard does nothing on the map and the door prompt hides
 *   insets           screen px covered by UI on each side (see game/camera.js)
 *   npcs             NPCs standing on the map: [{ npcId, location, x, y,
 *                    side, waiting }] (game/npcPlacement.js)
 *   markedLocations  location ids whose building shows a "!" (something
 *                    waits inside with no one standing outside)
 *   starLocation     location id whose building shows a ★ (today's special
 *                    is there and not done yet), or null
 *   bark             { npcId, text, key }: a line to show over that NPC
 *   facingNpc        npc id to turn toward the player (their dialogue is open)
 *   crowd            how many ambient students are out (game/crowd.js
 *                    crowdSize); a new crowd each day (spawnKey)
 *   slot             'morning' | 'afternoon' | 'evening': the map's lighting
 *   focusRequest     { key, x, y, walk }: pan the camera to (x, y) in map px
 *                    and pulse a marker there; `walk` (optional, touch) is
 *                    { kind: 'enter', location } or { kind: 'talk', npcId }
 *   edgeTargets      [{ key, x, y, npcId }]: things to point at with an arrow
 *                    at the screen edge while they're off screen (the NPC's
 *                    mini portrait, or "!" without an npcId)
 *   coverRef         ref to a panel over the top-left of the map that doesn't
 *                    span the whole side (the Today list): the camera keeps
 *                    what it follows out from under it, and arrows step
 *                    around it
 *   onWalkStart      called when the player sets off for another building
 *   onEnter          called with a location id when the player enters a
 *                    building (E/Enter/Space at its door, a click on the
 *                    building they're standing at, or the end of an auto-walk)
 *   onTalk           called with an npc id when the player talks to an NPC
 *                    (E/Enter/Space beside them, or a click/tap on them)
 */
export default function CampusMap({
  location,
  spawnKey,
  interactiveIds,
  controlsEnabled = true,
  insets,
  npcs = [],
  markedLocations = [],
  starLocation = null,
  bark = null,
  facingNpc = null,
  crowd = 0,
  slot = 'morning',
  focusRequest = null,
  edgeTargets = [],
  coverRef = null,
  onWalkStart,
  onEnter,
  onTalk,
}) {
  const scale = useMapScale();
  const reducedMotion = usePrefersReducedMotion();
  const viewportRef = useRef(null);
  const worldRef = useRef(null);
  const playerElRef = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  // Track the viewport size so the camera can center and clamp.
  useLayoutEffect(() => {
    const el = viewportRef.current;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const worldW = MAP_WIDTH * scale;
  const worldH = MAP_HEIGHT * scale;

  // ---- Per-frame state (refs, never React state) -------------------------
  // player: feet position in map px (floats; painted rounded), facing, frame.
  const playerRef = useRef(null);
  if (!playerRef.current) playerRef.current = { ...doorOf(location), dir: 'down', frame: 0, anim: 0 };
  const camRef = useRef({ x: 0, y: 0 }); // exact (float) camera position
  const autoRef = useRef(null); // the click-to-travel walk in progress
  const freeCamRef = useRef(false); // true after a drag: camera stays put
  const lookRef = useRef(null); // a map point to look at instead of the player
  const snapCamRef = useRef(true); // jump (don't ease) on the next frame
  const heldRef = useRef(new Set()); // movement keys held down ('up', 'left', ...)
  const runRef = useRef(false); // Shift held
  const nearRef = useRef(null); // what E would act on: { kind: 'door' | 'npc', ... } or null
  const npcElsRef = useRef(new Map()); // npc id -> their button element
  const npcFaceRef = useRef({}); // npc id -> { dir, next }: idle facing and when to turn next
  const arrowElsRef = useRef(new Map()); // edge target key -> its arrow element

  // The prompt ("E Enter Olin Library" / "E Talk to Poppy") re-renders only
  // when the nearest door or NPC changes, not every frame.
  const [nearKey, setNearKey] = useState(null);

  // Latest props and sizes for the loop and stable handlers.
  const latest = useRef();
  latest.current = {
    location,
    controlsEnabled,
    interactive: BUILDINGS.filter((b) => interactiveIds.includes(b.id)),
    npcs,
    facingNpc,
    edgeTargets,
    coverRef,
    onWalkStart,
    onEnter,
    onTalk,
    reducedMotion,
    view: { scale, w: size.w, h: size.h, worldW, worldH, insets },
  };

  // Snap the camera after anything that changes pixel positions wholesale.
  useLayoutEffect(() => {
    snapCamRef.current = true;
  }, [scale, size.w, size.h, insets.top]);

  // A new day (or a restart): back at the door of the current location,
  // facing down.
  const firstSpawn = useRef(true);
  useLayoutEffect(() => {
    if (firstSpawn.current) {
      firstSpawn.current = false;
      return;
    }
    autoRef.current = null;
    playerRef.current = { ...doorOf(location), dir: 'down', frame: 0, anim: 0 };
    freeCamRef.current = false;
    lookRef.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spawnKey]);

  // ---- The loop ----------------------------------------------------------
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let painted = { x: NaN, y: NaN };

    const frame = (now) => {
      const dt = Math.min(50, now - last); // a background tab shouldn't teleport anyone
      last = now;
      const L = latest.current;
      const p = playerRef.current;

      // 1. Move the player. Any movement key cancels a click-to-travel
      //    walk; the player just stops where they are and takes over.
      if (autoRef.current && heldRef.current.size) autoRef.current = null;
      const walk = autoRef.current;
      if (walk) {
        walk.elapsed += dt;
        const at = sampleAutoWalk(walk);
        p.x = at.x;
        p.y = at.y;
        if (at.dir) p.dir = at.dir;
        p.anim += dt;
        p.frame = at.done ? 0 : WALK_CYCLE[Math.floor(p.anim / FRAME_MS) % WALK_CYCLE.length];
        if (at.done) {
          autoRef.current = null;
          p.anim = 0;
          if (walk.target.kind === 'talk') L.onTalk?.(walk.target.npcId);
          else L.onEnter?.(walk.target.location);
        }
      } else {
        const dir = directionFromKeys(heldRef.current);
        if (dir.x || dir.y) {
          const speed = WALK_SPEED * (runRef.current ? RUN_MULTIPLIER : 1);
          moveWithCollision(p, dir, (speed * dt) / 1000, canMove);
          p.dir = facingFor(dir, p.dir);
          p.anim += dt;
          p.frame = WALK_CYCLE[Math.floor(p.anim / FRAME_MS) % WALK_CYCLE.length];
          // Moving brings the camera back to the player after a drag or a
          // keyboard look at a building.
          freeCamRef.current = false;
          lookRef.current = null;
        } else if (p.anim) {
          p.anim = 0;
          p.frame = 0; // stand frame, still facing the last direction
        }
      }

      // What the player is standing at: a door or an NPC, the nearer wins.
      // Locked buildings (the Chapter House before joining) aren't in
      // L.interactive, so they never get a prompt.
      const near = autoRef.current || !L.controlsEnabled ? null : nearestTarget(p, L.interactive, L.npcs);
      nearRef.current = near;
      const key = near && (near.kind === 'door' ? `door:${near.building.id}` : `npc:${near.npc.npcId}`);
      setNearKey(key); // React skips the re-render when it's unchanged

      // NPCs face the player while their prompt shows (or their dialogue is
      // open); otherwise they look around now and then.
      for (const n of L.npcs) {
        const el = npcElsRef.current.get(n.npcId);
        if (!el) continue;
        const face = (npcFaceRef.current[n.npcId] ??= { dir: 'down', next: now + 2000 + Math.random() * 4000 });
        let dir;
        if (key === `npc:${n.npcId}` || L.facingNpc === n.npcId) {
          const dx = p.x - n.x;
          const dy = p.y - n.y;
          dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
        } else {
          if (!L.reducedMotion && now > face.next) {
            face.dir = IDLE_FACINGS[Math.floor(Math.random() * IDLE_FACINGS.length)];
            face.next = now + 3000 + Math.random() * 3000;
          }
          dir = face.dir;
        }
        const bp = npcFacing(dir, L.view.scale);
        if (el.style.backgroundPosition !== bp) el.style.backgroundPosition = bp;
      }

      // 2. Move the camera: centered on the player (or on whatever the
      //    keyboard focused), trailing a little, clamped to the map.
      L.view.cover = coverRect(L.coverRef?.current, viewportRef.current);
      if (L.view.w) {
        const cam = camRef.current;
        if (!freeCamRef.current) {
          const target = centeredOn(lookRef.current ?? focusOf(p), L.view);
          if (snapCamRef.current || L.reducedMotion) {
            cam.x = target.x;
            cam.y = target.y;
          } else {
            easeToward(cam, target, dt);
          }
        } else {
          Object.assign(cam, clampCamera(cam.x, cam.y, L.view));
        }
        snapCamRef.current = false;

        // 3. Paint (only what changed).
        const x = Math.round(cam.x);
        const y = Math.round(cam.y);
        if (x !== painted.x || y !== painted.y) {
          worldRef.current.style.transform = `translate(${-x}px, ${-y}px)`;
          painted = { x, y };
        }
      }
      if (playerElRef.current) paintPlayer(playerElRef.current, p, L.view.scale);

      // 4. Edge arrows toward off-screen targets.
      if (L.edgeTargets.length && L.view.w) paintEdgeArrows(L, camRef.current, arrowElsRef.current);

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  // ---- Keyboard ----------------------------------------------------------
  // Held movement keys are tracked here; the loop reads them every frame.
  useEffect(() => {
    const held = heldRef.current;
    const onKeyDown = (e) => {
      runRef.current = e.shiftKey;
      // A panel, modal or menu has the keyboard, or the player is typing.
      if (!latest.current.controlsEnabled || isTextField(e.target)) return;
      // During play the arrows and Space mustn't scroll the page. (Space on
      // a focused button still presses it.)
      if (e.key.startsWith('Arrow') || (e.key === ' ' && !isNativeControl(e.target))) e.preventDefault();
      const near = nearRef.current;
      if (isEnterKey(e) && near && !autoRef.current && !e.repeat) {
        // Enter/Space on a focused button should press that button instead.
        if (e.code === 'KeyE' || !isNativeControl(e.target)) {
          e.preventDefault();
          if (near.kind === 'npc') latest.current.onTalk?.(near.npc.npcId);
          else latest.current.onEnter?.(near.building.location);
          return;
        }
      }
      const dir = moveDirectionOf(e);
      if (!dir || e.metaKey || e.ctrlKey || e.altKey) return;
      held.add(dir);
      // Walking off drops focus from a building button (it gets focus back
      // when its panel closes) or a Today item, so Enter at the next door
      // enters that door instead of pressing the old button.
      if (document.activeElement?.matches('.building, .npc, .today__item, .today__header')) document.activeElement.blur();
    };
    const onKeyUp = (e) => {
      runRef.current = e.shiftKey;
      const dir = moveDirectionOf(e);
      if (dir) held.delete(dir);
    };
    // Keys released while the window is in the background never send keyup.
    const clear = () => held.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clear);
    };
  }, []);

  // Opening a panel or modal drops any keys being held, so the player
  // doesn't keep walking behind it (its keyup would be ignored).
  useEffect(() => {
    if (!controlsEnabled) heldRef.current.clear();
  }, [controlsEnabled]);

  // ---- Buildings ---------------------------------------------------------
  // Name tag for the hovered or focused building. Focus wins over hover so
  // keyboard users always see where they are.
  const [hover, setHover] = useState({ pointer: null, focus: null });
  const labelId = hover.focus ?? hover.pointer;
  const labelBuilding = labelId && BUILDINGS.find((b) => b.id === labelId);

  // Whether the last input was the Tab key. Only Tabbing to a building
  // pans the camera to it: the game also moves focus by itself (to Your
  // Room when a day starts, back to a building when its panel closes), and
  // browsers disagree on whether that counts as :focus-visible.
  const tabbedRef = useRef(false);
  useEffect(() => {
    const onKey = (e) => (tabbedRef.current = e.key === 'Tab');
    const onPointer = () => (tabbedRef.current = false);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onPointer, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onPointer, true);
    };
  }, []);

  const handleHover = useCallback((id, isFocus, fromKeyboard = false) => {
    setHover((h) => (isFocus ? { ...h, focus: id } : { ...h, pointer: id }));
    // Tabbing to a building that's off screen brings it into view. (Mouse
    // and touch clicks also focus the button; those shouldn't move the map.)
    if (fromKeyboard && tabbedRef.current && id) {
      const b = BUILDINGS.find((x) => x.id === id);
      lookRef.current = { x: b.x + b.w / 2, y: b.bottom - b.h / 2 };
      freeCamRef.current = false;
    } else if (isFocus && !id) {
      lookRef.current = null;
    }
  }, []);

  // Walk a route, then enter or talk (see createAutoWalk's target).
  const walkTo = useCallback((route, target) => {
    const L = latest.current;
    L.onWalkStart?.();
    setHover((h) => ({ ...h, pointer: null })); // the map is about to move under the cursor
    freeCamRef.current = false;
    lookRef.current = null;
    const walk = createAutoWalk(route, target);
    if (L.reducedMotion || route.length < 2) {
      // Reduced motion: no walk, just appear at the end of it.
      walk.elapsed = walk.duration;
      const at = sampleAutoWalk(walk);
      Object.assign(playerRef.current, { x: at.x, y: at.y, frame: 0 }, at.dir && { dir: at.dir });
      if (target.kind === 'talk') L.onTalk?.(target.npcId);
      else L.onEnter?.(target.location);
      return;
    }
    autoRef.current = walk;
  }, []);

  // Clicking a building: enter it if we're there, otherwise walk to it.
  const handleActivate = useCallback(
    (locationId) => {
      if (autoRef.current) return;
      // Standing at its door already: go straight in.
      const door = doorOf(locationId);
      const p = playerRef.current;
      if (Math.hypot(door.x - p.x, door.y - p.y) <= DOOR_RANGE) {
        latest.current.onEnter?.(locationId);
        return;
      }
      walkTo(routeFrom(p, locationId), { kind: 'enter', location: locationId });
    },
    [walkTo],
  );

  // Clicking an NPC: talk if we're beside them, otherwise walk to their
  // building's door along the paths, then a few steps past them.
  const handleActivateNpc = useCallback(
    (npcId) => {
      if (autoRef.current) return;
      const n = latest.current.npcs.find((x) => x.npcId === npcId);
      if (!n) return;
      const p = playerRef.current;
      if (Math.hypot(n.x - p.x, n.y - p.y) <= TALK_RANGE) {
        latest.current.onTalk?.(npcId);
        return;
      }
      // Stop on their far side from the door, so the talk prompt (not the
      // door's) is the nearer one afterwards.
      const route = [...routeFrom(p, n.location), { x: n.x + n.side * 12, y: n.y }];
      walkTo(route, { kind: 'talk', npcId });
    },
    [walkTo],
  );

  // Clicking anywhere during a walk skips to the end. The click that
  // skipped is swallowed so it doesn't also land on whatever was under the
  // pointer.
  useEffect(() => {
    let swallowClick = false;
    const skip = () => {
      if (autoRef.current) autoRef.current.elapsed = autoRef.current.duration;
    };
    const onPointerDown = (e) => {
      if (!autoRef.current) return;
      e.stopPropagation();
      swallowClick = true;
      skip();
    };
    const onClick = (e) => {
      if (!swallowClick && !autoRef.current) return;
      e.stopPropagation();
      e.preventDefault();
      swallowClick = false;
      skip();
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('click', onClick, true);
    };
  }, []);

  // ---- Today list: pan to a place, pulse a marker, walk there on touch ----
  const [ping, setPing] = useState(null);
  useEffect(() => {
    if (!focusRequest) return;
    const { x, y, walk } = focusRequest;
    if (walk) {
      if (walk.kind === 'talk') handleActivateNpc(walk.npcId);
      else handleActivate(walk.location);
    } else {
      lookRef.current = { x, y };
      freeCamRef.current = false;
    }
    setPing({ x, y, key: focusRequest.key });
    const t = setTimeout(() => setPing(null), PING_MS);
    return () => clearTimeout(t);
    // Only when a new request comes in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRequest?.key]);

  // ---- Drag (mouse or touch) to look around ------------------------------
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);
  const [dragging, setDragging] = useState(false);

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    dragRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, moved: false };
  };
  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > DRAG_THRESHOLD) {
      d.moved = true;
      setDragging(true);
      // Capture so the drag keeps working if the pointer leaves the map.
      viewportRef.current.setPointerCapture(e.pointerId);
    }
    if (d.moved) {
      // The camera stays where the drag leaves it until the player moves.
      freeCamRef.current = true;
      lookRef.current = null;
      const cam = camRef.current;
      Object.assign(cam, clampCamera(cam.x - (e.clientX - d.x), cam.y - (e.clientY - d.y), latest.current.view));
    }
    d.x = e.clientX;
    d.y = e.clientY;
  };
  const onPointerUp = (e) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    if (d.moved) {
      // The browser fires a click right after this pointerup; swallow it so
      // a drag that ends over a building doesn't open it.
      suppressClickRef.current = true;
      setTimeout(() => (suppressClickRef.current = false), 0);
      setDragging(false);
    }
    dragRef.current = null;
  };
  const onClickCapture = (e) => {
    if (suppressClickRef.current) {
      e.stopPropagation();
      e.preventDefault();
      suppressClickRef.current = false;
    }
  };

  // Focusing an off-screen button makes the browser scroll the overflow
  // container. The camera moves the map with a transform instead, so undo
  // any scroll the browser does.
  const onScroll = (e) => {
    e.currentTarget.scrollLeft = 0;
    e.currentTarget.scrollTop = 0;
  };

  // Everything that never moves is built once per scale. Returning the same
  // element tree lets React skip it entirely when the map re-renders.
  const staticLayer = useMemo(
    () => (
      <>
        {SCENERY.filter((s) => s.sprite !== 'track').map((item, i) => (
          <Sprite key={`s${i}`} folder="scenery" item={item} scale={scale} />
        ))}
        {FILLER_BUILDINGS.map((item, i) => (
          <Sprite key={`f${i}`} folder="buildings" item={item} scale={scale} />
        ))}
        {BUILDINGS.map((b) =>
          interactiveIds.includes(b.id) ? (
            <BuildingButton key={b.id} building={b} scale={scale} onActivate={handleActivate} onHover={handleHover} />
          ) : (
            <Sprite key={b.id} folder="buildings" item={b} scale={scale} />
          ),
        )}
      </>
    ),
    // interactiveIds is compared by content so a new array with the same ids
    // doesn't rebuild the layer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scale, interactiveIds.join(','), handleActivate, handleHover],
  );

  // What the prompt points at, from nearKey ("door:olin" / "npc:poppy").
  const [nearKind, nearId] = nearKey ? nearKey.split(':') : [null, null];
  const nearBuilding = nearKind === 'door' ? BUILDINGS.find((b) => b.id === nearId) : null;
  const nearNpc = nearKind === 'npc' ? npcs.find((n) => n.npcId === nearId) : null;

  // Highlight what the player is standing at, with the same outline as
  // hover. (A class toggled on the element, so the memoized building layer
  // doesn't rebuild.)
  useEffect(() => {
    if (!nearKey) return;
    const selector =
      nearKind === 'door'
        ? `.building[data-location="${BUILDINGS.find((b) => b.id === nearId).location}"]`
        : `.npc[data-npc="${nearId}"]`;
    const el = worldRef.current.querySelector(selector);
    el?.classList.add('is-near');
    return () => el?.classList.remove('is-near');
  }, [nearKey, nearKind, nearId, staticLayer, npcs]);

  // A building that becomes clickable mid-game (the Chapter House, after
  // accepting a bid) pops and sparkles once.
  const prevInteractive = useRef(null);
  const [unlockedId, setUnlockedId] = useState(null);
  useEffect(() => {
    const prev = prevInteractive.current;
    prevInteractive.current = interactiveIds;
    const added = prev && interactiveIds.find((id) => !prev.includes(id));
    if (!added) return;
    setUnlockedId(added);
    const t = setTimeout(() => setUnlockedId(null), UNLOCK_MS);
    return () => clearTimeout(t);
    // Compared by content, like the building layer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactiveIds.join(',')]);
  useEffect(() => {
    if (!unlockedId) return;
    const loc = BUILDINGS.find((b) => b.id === unlockedId).location;
    const el = worldRef.current.querySelector(`.building[data-location="${loc}"]`);
    el?.classList.add('is-unlocked');
    return () => el?.classList.remove('is-unlocked');
  }, [unlockedId, staticLayer]);

  // A bark shows for a few seconds.
  const [shownBark, setShownBark] = useState(null);
  useEffect(() => {
    if (!bark) return;
    setShownBark(bark);
    const t = setTimeout(() => setShownBark((b) => (b === bark ? null : b)), BARK_MS);
    return () => clearTimeout(t);
  }, [bark]);

  const cam = camRef.current;
  return (
    <div
      className={`map-viewport${dragging ? ' is-dragging' : ''}`}
      ref={viewportRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClickCapture={onClickCapture}
      onScroll={onScroll}
    >
      <div
        className="map-world"
        ref={worldRef}
        style={{
          width: worldW,
          height: worldH,
          transform: `translate(${-Math.round(cam.x)}px, ${-Math.round(cam.y)}px)`,
          '--s': `${scale}px`, // one map pixel, for hover outlines and lifts
        }}
      >
        {/* Past the map's edge: a dimmed forest (it moves with the map). */}
        <div className="map-surround" aria-hidden="true" style={SURROUND_STYLE} />
        <GroundCanvas scale={scale} />
        {staticLayer}
        {npcs.map((n) => (
          <NpcToken
            key={n.npcId}
            npcId={n.npcId}
            x={n.x}
            y={n.y}
            scale={scale}
            onActivate={handleActivateNpc}
            ref={(el) => (el ? npcElsRef.current.set(n.npcId, el) : npcElsRef.current.delete(n.npcId))}
          />
        ))}
        {markedLocations.map((loc) => {
          const b = BUILDINGS.find((x) => x.location === loc);
          return (
            <span
              key={loc}
              className="map-alert"
              aria-hidden="true"
              style={{ left: (b.x + b.w / 2) * scale, top: (b.bottom - b.h + 6) * scale }}
            >
              !
            </span>
          );
        })}
        {starLocation &&
          (() => {
            const b = BUILDINGS.find((x) => x.location === starLocation);
            // Beside the "!" if the building has one too.
            const dx = markedLocations.includes(starLocation) ? 11 : 0;
            return (
              <span
                className="map-alert map-star"
                aria-hidden="true"
                style={{ left: (b.x + b.w / 2 + dx) * scale, top: (b.bottom - b.h + 6) * scale }}
              >
                ★
              </span>
            );
          })()}
        <AmbientStudents count={crowd} crowdKey={spawnKey} scale={scale} reducedMotion={reducedMotion} />
        <PlayerToken player={playerRef.current} scale={scale} ref={playerElRef} />
        {/* Time-of-day lighting over everything on the ground (not the
            bubbles, prompts and markers drawn after it): none in the
            Morning, warm gold in the Afternoon, dusky blue in the Evening
            with the lamp posts glowing. Fades between slots in CSS. */}
        <div className={`map-tint map-tint--afternoon${slot === 'afternoon' ? ' is-on' : ''}`} aria-hidden="true" />
        <div className={`map-tint map-tint--evening${slot === 'evening' ? ' is-on' : ''}`} aria-hidden="true" />
        <div className={`lamp-lights${slot === 'evening' ? ' is-on' : ''}`} aria-hidden="true">
          {LAMPS.map((l, i) => (
            <span key={i} className="lamp-light" style={{ left: (l.x + l.w / 2) * scale, top: (l.bottom - l.h) * scale }} />
          ))}
        </div>
        {npcs.map((n) => (
          <NpcOverhead
            key={n.npcId}
            x={n.x}
            y={n.y}
            waiting={n.waiting}
            bark={shownBark?.npcId === n.npcId ? shownBark : null}
            scale={scale}
          />
        ))}
        {ping && (
          <span key={ping.key} className="map-ping" aria-hidden="true" style={{ left: ping.x * scale, top: ping.y * scale }} />
        )}
        {nearBuilding && (
          // Also a button, so touch players can tap it to go in.
          <button
            type="button"
            className="door-prompt"
            tabIndex={-1}
            // Above the head of a player pressed right up against the wall
            // (feet at the wall's base + 4, sprite 24 tall), so it never
            // covers them.
            style={{ left: nearBuilding.door.x * scale, top: (groundY(nearBuilding) - 21) * scale }}
            onClick={() => latest.current.onEnter?.(nearBuilding.location)}
          >
            <kbd className="door-prompt__key">E</kbd> Enter {nearBuilding.name}
          </button>
        )}
        {/* Hidden while that NPC's speech bubble is up, which sits in the same spot. */}
        {nearNpc && shownBark?.npcId !== nearNpc.npcId && (
          <button
            type="button"
            className="door-prompt"
            tabIndex={-1}
            style={{ left: nearNpc.x * scale, top: (nearNpc.y - FRAME_H - 4) * scale }}
            onClick={() => latest.current.onTalk?.(nearNpc.npcId)}
          >
            <kbd className="door-prompt__key">E</kbd> Talk to {NPCS[nearNpc.npcId].name}
          </button>
        )}
        {labelBuilding && labelBuilding !== nearBuilding && (
          <div
            className="building-label"
            aria-hidden="true"
            style={{ left: (labelBuilding.x + labelBuilding.w / 2) * scale, top: (labelBuilding.bottom - labelBuilding.h - 4) * scale }}
          >
            {labelBuilding.name}
          </div>
        )}
      </div>
      {/* Arrows at the screen edge toward off-screen talks and obligations.
          Positioned by the loop; hidden until it places them. */}
      <div className="edge-arrows" aria-hidden="true">
        {edgeTargets.map((t) => (
          <div
            key={t.key}
            className="edge-arrow"
            ref={(el) => (el ? arrowElsRef.current.set(t.key, el) : arrowElsRef.current.delete(t.key))}
          >
            <span className="edge-arrow__tip" />
            {t.npcId ? <MiniPortrait npcId={t.npcId} /> : <span className="edge-arrow__alert">!</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

// A covering panel's box in viewport px, or null.
function coverRect(el, viewportEl) {
  if (!el || !viewportEl) return null;
  const a = el.getBoundingClientRect();
  const v = viewportEl.getBoundingClientRect();
  return { left: a.left - v.left, top: a.top - v.top, right: a.right - v.left, bottom: a.bottom - v.top };
}

/**
 * Places each edge arrow (screen px, relative to the viewport). A target
 * inside the visible area (the viewport minus the HUD insets) hides its
 * arrow. Otherwise the arrow sits where the line from the middle of the
 * visible area to the target crosses its edge, its tip turned toward the
 * target, and nudged along the edge if it would land under the Today panel.
 */
function paintEdgeArrows(L, cam, els) {
  const { scale: s, w, h, insets } = L.view;
  const inset = ARROW_HALF + ARROW_MARGIN;
  const box = { l: insets.left, t: insets.top, r: w - insets.right, b: h - insets.bottom };
  const edge = { l: box.l + inset, t: box.t + inset, r: box.r - inset, b: box.b - inset };
  const c = { x: (edge.l + edge.r) / 2, y: (edge.t + edge.b) / 2 };

  const cover = L.view.cover;
  const avoid = cover && { l: cover.left - inset, t: cover.top - inset, r: cover.right + inset, b: cover.bottom + inset };

  const placed = []; // arrows already placed this frame, to keep them apart
  for (const t of L.edgeTargets) {
    const el = els.get(t.key);
    if (!el) continue;
    const tx = t.x * s - cam.x;
    const ty = t.y * s - cam.y;
    if (tx >= box.l && tx <= box.r && ty >= box.t && ty <= box.b) {
      if (el.style.display !== 'none') el.style.display = 'none';
      continue;
    }
    const dx = tx - c.x;
    const dy = ty - c.y;
    const k = Math.min(
      dx > 0 ? (edge.r - c.x) / dx : dx < 0 ? (edge.l - c.x) / dx : Infinity,
      dy > 0 ? (edge.b - c.y) / dy : dy < 0 ? (edge.t - c.y) / dy : Infinity,
    );
    let x = c.x + dx * k;
    let y = c.y + dy * k;
    if (avoid && x > avoid.l && x < avoid.r && y > avoid.t && y < avoid.b) {
      // On the left edge: slide down below the panel; on the top edge: slide
      // right of it.
      if (x - edge.l < y - edge.t) y = Math.min(edge.b, avoid.b);
      else x = Math.min(edge.r, avoid.r);
    }
    // Two targets in the same direction (two NPCs at one door): step the
    // later arrow along its edge until they don't overlap.
    const onSide = x <= edge.l + 0.5 || x >= edge.r - 0.5;
    for (let tries = 0; tries < 6 && placed.some((p) => Math.abs(p.x - x) < 2 * ARROW_HALF + 4 && Math.abs(p.y - y) < 2 * ARROW_HALF + 4); tries++) {
      if (onSide) y = y + 2 * ARROW_HALF + 4 > edge.b ? y - 2 * ARROW_HALF - 4 : y + 2 * ARROW_HALF + 4;
      else x = x + 2 * ARROW_HALF + 4 > edge.r ? x - 2 * ARROW_HALF - 4 : x + 2 * ARROW_HALF + 4;
    }
    placed.push({ x, y });
    const angle = Math.atan2(ty - y, tx - x);
    el.style.display = '';
    el.style.transform = `translate(${Math.round(x - ARROW_HALF)}px, ${Math.round(y - ARROW_HALF)}px)`;
    el.style.setProperty('--angle', `${angle}rad`);
  }
}
