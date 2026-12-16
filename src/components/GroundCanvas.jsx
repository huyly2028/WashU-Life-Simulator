// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useEffect, useRef } from 'react';
import { GROUND, TILE, TILE_TYPES, MAP_WIDTH, MAP_HEIGHT, SCENERY } from '../data/mapLayout.js';
import { asset } from '../assets.js';

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

// The track is a flat decal: it is painted into the ground, under every sprite.
const DECALS = SCENERY.filter((s) => s.sprite === 'track');

/**
 * The bottom layer of the map: every ground tile plus flat decals, painted
 * once into a canvas at 1x (896x608). CSS then scales the canvas by the
 * whole-number map scale with `image-rendering: pixelated`, so tiles stay
 * crisp without redrawing on resize.
 */
export default function GroundCanvas({ scale }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const names = [...new Set(Object.values(TILE_TYPES))];
    Promise.all([
      ...names.map((n) => loadImage(asset(`tiles/${n}.png`)).then((img) => [n, img])),
      ...DECALS.map((d) => loadImage(asset(`scenery/${d.sprite}.png`)).then((img) => [d.sprite, img])),
    ])
      .then((pairs) => {
        if (cancelled) return;
        const images = Object.fromEntries(pairs);
        const ctx = canvasRef.current.getContext('2d');
        GROUND.forEach((row, r) => {
          [...row].forEach((ch, c) => {
            const img = images[TILE_TYPES[ch]];
            if (img) ctx.drawImage(img, c * TILE, r * TILE);
          });
        });
        for (const d of DECALS) ctx.drawImage(images[d.sprite], d.x, d.bottom - d.h);
      })
      .catch(() => {
        // A missing tile leaves the plain grass-colored background showing;
        // the game still works.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="map-ground"
      width={MAP_WIDTH}
      height={MAP_HEIGHT}
      style={{ width: MAP_WIDTH * scale, height: MAP_HEIGHT * scale }}
      aria-hidden="true"
    />
  );
}
