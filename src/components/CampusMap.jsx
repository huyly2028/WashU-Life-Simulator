import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BUILDINGS, FILLER_BUILDINGS, SCENERY, MAP_WIDTH, MAP_HEIGHT } from '../data/mapLayout.js';
import { asset } from '../assets.js';
import useCamera from '../hooks/useCamera.js';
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

export default function CampusMap({ location }) {
  const scale = useMapScale();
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

  const player = doorOf(location);
  const worldW = MAP_WIDTH * scale;
  const worldH = MAP_HEIGHT * scale;
  const camera = useCamera({ scale, view, worldW, worldH });

  // The point the camera centers on: the middle of the player's body.
  const playerFocus = { x: player.x, y: player.y - FRAME_H / 2 };

  // Center on the player at load, and again whenever the scale or the
  // viewport size changes (old pixel positions no longer line up).
  useLayoutEffect(() => {
    if (view.w) camera.jumpTo(playerFocus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale, view.w, view.h]);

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
        {BUILDINGS.map((b) => (
          <Sprite key={b.id} folder="buildings" item={b} scale={scale} />
        ))}
      </>
    ),
    [scale],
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
        style={{ width: worldW, height: worldH, transform: `translate(${-camera.cam.x}px, ${-camera.cam.y}px)` }}
      >
        <GroundCanvas scale={scale} />
        {staticLayer}
        <PlayerToken x={player.x} y={player.y} scale={scale} />
      </div>
    </div>
  );
}
