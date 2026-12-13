import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BUILDINGS, FILLER_BUILDINGS, SCENERY, MAP_WIDTH, MAP_HEIGHT } from '../data/mapLayout.js';
import { asset } from '../assets.js';
import useCamera from '../hooks/useCamera.js';
import useWalk from '../hooks/useWalk.js';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js';
import GroundCanvas from './GroundCanvas.jsx';
import PlayerToken, { FRAME_H } from './PlayerToken.jsx';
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
      style={{ left: item.x * s, top: (item.bottom - item.h) * s, zIndex: item.bottom }}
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
      style={{ left: b.x * s, top: (b.bottom - b.h) * s, width: b.w * s, height: b.h * s, zIndex: b.bottom }}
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
 * Props:
 *   location         where the player is (a location id)
 *   interactiveIds   building ids that are clickable right now
 *   insets           screen px covered by UI on each side (see useCamera)
 *   onWalkStart      called when the player sets off for another building
 *   onArrive         called with a location id when the player reaches a
 *                    building (immediately if they're already there)
 */
export default function CampusMap({ location, interactiveIds, insets, onWalkStart, onArrive }) {
  const scale = useMapScale();
  const reducedMotion = usePrefersReducedMotion();
  const viewportRef = useRef(null);
  const [view, setView] = useState({ w: 0, h: 0 });

  // Track the viewport size so the camera can center and clamp.
  useLayoutEffect(() => {
    const el = viewportRef.current;
    const measure = () => setView({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const worldW = MAP_WIDTH * scale;
  const worldH = MAP_HEIGHT * scale;
  const camera = useCamera({ scale, view, worldW, worldH, insets, reducedMotion });
  const walk = useWalk({ reducedMotion });

  // While walking the player is wherever the animation says; otherwise
  // they stand at the door of their current location.
  const player = walk.walkPos ?? doorOf(location);
  // The point the camera centers on: the middle of the player's body.
  const focusOf = (p) => ({ x: p.x, y: p.y - FRAME_H / 2 });
  const playerFocus = focusOf(player);

  // Center on the player at load, and again whenever the scale or the
  // viewport size changes (old pixel positions no longer line up).
  useLayoutEffect(() => {
    if (view.w) camera.jumpTo(playerFocus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale, view.w, view.h, insets.top]);

  // When a panel opens or closes, re-center the player in the space left.
  useEffect(() => {
    if (view.w && !walk.isWalking()) camera.glideTo(playerFocus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [insets.right, insets.bottom]);

  // When the location changes (arriving, or waking up back in your room),
  // ease the camera over to the player. After a walk the camera is already
  // following, so this just settles it.
  const firstLocation = useRef(true);
  useEffect(() => {
    if (firstLocation.current) {
      firstLocation.current = false;
      return;
    }
    camera.glideTo(playerFocus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  // ---- Buildings ---------------------------------------------------------
  // Name tag for the hovered or focused building. Focus wins over hover so
  // keyboard users always see where they are.
  const [hover, setHover] = useState({ pointer: null, focus: null });
  const labelId = hover.focus ?? hover.pointer;
  const labelBuilding = labelId && BUILDINGS.find((b) => b.id === labelId);

  // Handlers read the latest props through a ref so they never change
  // identity, which keeps the memoized building layer from re-rendering.
  const latest = useRef();
  latest.current = { location, onWalkStart, onArrive, walk, camera };

  const handleHover = useCallback(
    (id, isFocus, fromKeyboard = false) => {
      setHover((h) => (isFocus ? { ...h, focus: id } : { ...h, pointer: id }));
      // Tabbing to a building that's off screen brings it into view. (Mouse
      // and touch clicks also focus the button; those shouldn't move the map.)
      if (fromKeyboard && id) {
        const b = BUILDINGS.find((x) => x.id === id);
        camera.glideTo({ x: b.x + b.w / 2, y: b.bottom - b.h / 2 });
      }
    },
    [camera.glideTo], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Clicking a building: open it if we're there, otherwise walk to it.
  const handleActivate = useCallback((locationId) => {
    const { location: here, onWalkStart: started, onArrive: arrived, walk: w, camera: cam } = latest.current;
    if (w.isWalking()) return;
    if (locationId === here) {
      arrived?.(locationId);
      return;
    }
    started?.();
    setHover((h) => ({ ...h, pointer: null })); // the map is about to move under the cursor
    w.start(here, locationId, (to) => {
      cam.stopFollow();
      arrived?.(to);
    });
    // Follow the walker (reads the newest position every frame).
    if (w.isWalking()) cam.follow(() => focusOf(w.posRef.current ?? doorOf(locationId)));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Clicking anywhere (or pressing Enter/Space on a button) during a walk
  // skips to the end. The click that skipped is swallowed so it doesn't
  // also land on whatever was under the pointer.
  useEffect(() => {
    let swallowClick = false;
    const onPointerDown = (e) => {
      if (!latest.current.walk.isWalking()) return;
      e.stopPropagation();
      swallowClick = true;
      latest.current.walk.skip();
    };
    const onClick = (e) => {
      const w = latest.current.walk;
      if (!swallowClick && !w.isWalking()) return;
      e.stopPropagation();
      e.preventDefault();
      swallowClick = false;
      if (w.isWalking()) w.skip();
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('click', onClick, true);
    };
  }, []);

  // ---- Drag (mouse or touch) to pan --------------------------------------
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
    if (d.moved) camera.panBy(e.clientX - d.x, e.clientY - d.y);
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
  // element tree lets React skip it entirely when the player re-renders.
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
        style={{
          width: worldW,
          height: worldH,
          transform: `translate(${-camera.cam.x}px, ${-camera.cam.y}px)`,
          '--s': `${scale}px`, // one map pixel, for hover outlines and lifts
        }}
      >
        <GroundCanvas scale={scale} />
        {staticLayer}
        <PlayerToken x={player.x} y={player.y} dir={walk.pose.dir} frame={walk.pose.frame} scale={scale} />
        {labelBuilding && (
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
