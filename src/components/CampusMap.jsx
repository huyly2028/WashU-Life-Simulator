import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BUILDINGS, FILLER_BUILDINGS, SCENERY, MAP_WIDTH, MAP_HEIGHT } from '../data/mapLayout.js';
import { asset } from '../assets.js';
import { centeredOn, clampCamera, easeToward } from '../game/camera.js';
import { createAutoWalk, sampleAutoWalk } from '../game/autoWalk.js';
import {
  directionFromKeys,
  facingFor,
  moveWithCollision,
  nearestDoor,
  DOOR_RANGE,
  RUN_MULTIPLIER,
  WALK_SPEED,
} from '../game/movement.js';
import { isEnterKey, isNativeControl, isTextField, moveDirectionOf } from '../game/controls.js';
import { canMove, groundY } from '../game/collision.js';
import { routeFrom } from '../game/route.js';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js';
import GroundCanvas from './GroundCanvas.jsx';
import PlayerToken, { FRAME_H, paintPlayer } from './PlayerToken.jsx';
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
 *   onWalkStart      called when the player sets off for another building
 *   onEnter          called with a location id when the player enters a
 *                    building (E/Enter/Space at its door, a click on the
 *                    building they're standing at, or the end of an auto-walk)
 */
export default function CampusMap({
  location,
  spawnKey,
  interactiveIds,
  controlsEnabled = true,
  insets,
  onWalkStart,
  onEnter,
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
  const nearRef = useRef(null); // building whose door the player is at, or null

  // The door prompt ("E Enter Olin Library") re-renders only when the
  // nearest door changes, not every frame.
  const [nearId, setNearId] = useState(null);

  // Latest props and sizes for the loop and stable handlers.
  const latest = useRef();
  latest.current = {
    location,
    controlsEnabled,
    interactive: BUILDINGS.filter((b) => interactiveIds.includes(b.id)),
    onWalkStart,
    onEnter,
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
          L.onEnter?.(walk.location);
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

      // Which door (if any) the player is standing at. Locked buildings
      // (the Chapter House before joining) aren't in L.interactive, so they
      // never get a prompt.
      const near = autoRef.current || !L.controlsEnabled ? null : nearestDoor(p, L.interactive);
      if (near !== nearRef.current) {
        nearRef.current = near;
        setNearId(near?.id ?? null);
      }

      // 2. Move the camera: centered on the player (or on whatever the
      //    keyboard focused), trailing a little, clamped to the map.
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
      if (isEnterKey(e) && nearRef.current && !autoRef.current && !e.repeat) {
        // Enter/Space on a focused button should press that button instead.
        if (e.code === 'KeyE' || !isNativeControl(e.target)) {
          e.preventDefault();
          latest.current.onEnter?.(nearRef.current.location);
          return;
        }
      }
      const dir = moveDirectionOf(e);
      if (!dir || e.metaKey || e.ctrlKey || e.altKey) return;
      held.add(dir);
      // Walking off drops focus from a building button (it gets focus back
      // when its panel closes), so Enter at the next door enters that door
      // instead of pressing the old building's button.
      if (document.activeElement?.matches('.building')) document.activeElement.blur();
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

  const handleHover = useCallback((id, isFocus, fromKeyboard = false) => {
    setHover((h) => (isFocus ? { ...h, focus: id } : { ...h, pointer: id }));
    // Tabbing to a building that's off screen brings it into view. (Mouse
    // and touch clicks also focus the button; those shouldn't move the map.)
    if (fromKeyboard && id) {
      const b = BUILDINGS.find((x) => x.id === id);
      lookRef.current = { x: b.x + b.w / 2, y: b.bottom - b.h / 2 };
      freeCamRef.current = false;
    } else if (isFocus && !id) {
      lookRef.current = null;
    }
  }, []);

  // Clicking a building: enter it if we're there, otherwise walk to it.
  const handleActivate = useCallback((locationId) => {
    const L = latest.current;
    if (autoRef.current) return;
    // Standing at its door already: go straight in.
    const door = doorOf(locationId);
    const p = playerRef.current;
    if (Math.hypot(door.x - p.x, door.y - p.y) <= DOOR_RANGE) {
      L.onEnter?.(locationId);
      return;
    }
    L.onWalkStart?.();
    setHover((h) => ({ ...h, pointer: null })); // the map is about to move under the cursor
    freeCamRef.current = false;
    lookRef.current = null;
    const route = routeFrom(playerRef.current, locationId);
    if (L.reducedMotion || route.length < 2) {
      // Reduced motion: no walk, just appear at the door (the walk's end).
      const jump = createAutoWalk(route, locationId);
      jump.elapsed = jump.duration;
      const at = sampleAutoWalk(jump);
      Object.assign(playerRef.current, { x: at.x, y: at.y, frame: 0 }, at.dir && { dir: at.dir });
      L.onEnter?.(locationId);
      return;
    }
    autoRef.current = createAutoWalk(route, locationId);
  }, []);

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

  // Highlight the building whose door the player is at, with the same
  // outline as hover. (A class toggled on the button, so the memoized
  // building layer doesn't rebuild.)
  useEffect(() => {
    if (!nearId) return;
    const loc = BUILDINGS.find((b) => b.id === nearId).location;
    const el = worldRef.current.querySelector(`.building[data-location="${loc}"]`);
    el?.classList.add('is-near');
    return () => el?.classList.remove('is-near');
  }, [nearId, staticLayer]);

  const nearBuilding = nearId && BUILDINGS.find((b) => b.id === nearId);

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
        <GroundCanvas scale={scale} />
        {staticLayer}
        <PlayerToken player={playerRef.current} scale={scale} ref={playerElRef} />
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
    </div>
  );
}
