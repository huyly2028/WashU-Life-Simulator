import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BUILDINGS, FILLER_BUILDINGS, SCENERY, MAP_WIDTH, MAP_HEIGHT } from '../data/mapLayout.js';
import { asset } from '../assets.js';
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

  // Camera: top-left corner of the visible area, in screen px. Centered on
  // the player, clamped so the map edge never pulls inside the viewport.
  const clampAxis = (v, viewSize, worldSize) =>
    worldSize <= viewSize ? (worldSize - viewSize) / 2 : Math.min(Math.max(v, 0), worldSize - viewSize);
  const camX = Math.round(clampAxis(player.x * scale - view.w / 2, view.w, worldW));
  const camY = Math.round(clampAxis((player.y - FRAME_H / 2) * scale - view.h / 2, view.h, worldH));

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
    <div className="map-viewport" ref={viewportRef}>
      <div
        className="map-world"
        style={{ width: worldW, height: worldH, transform: `translate(${-camX}px, ${-camY}px)` }}
      >
        <GroundCanvas scale={scale} />
        {staticLayer}
        <PlayerToken x={player.x} y={player.y} scale={scale} />
      </div>
    </div>
  );
}
