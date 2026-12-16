// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useEffect, useRef, useState } from 'react';
import { asset } from '../assets.js';
import { createCrowd, stepStudent } from '../game/crowd.js';
import { FRAME_W, FRAME_H, paintPlayer, playerStyle } from './PlayerToken.jsx';

const sheetUrl = (n) => asset(`students/student_${String(n).padStart(2, '0')}.png`);

/**
 * The wandering students (game/crowd.js). Decorative only: aria-hidden, no
 * pointer events, never focusable, never game state. A new crowd is made
 * each day (`crowdKey`); when `count` changes during the day (fewer after
 * 8 PM) the extra people leave and the rest carry on. All of them move in ONE
 * requestAnimationFrame loop that writes positions straight to the DOM,
 * stops while the tab is hidden, and doesn't run at all with reduced motion
 * (they just stand where they start).
 */
export default function AmbientStudents({ count, crowdKey, scale, reducedMotion }) {
  const [crowd, setCrowd] = useState(() => createCrowd(count));
  const dayRef = useRef(crowdKey);
  useEffect(() => {
    const newDay = dayRef.current !== crowdKey;
    dayRef.current = crowdKey;
    setCrowd((c) => (newDay || count > c.length ? createCrowd(count) : c.length === count ? c : c.slice(0, count)));
  }, [count, crowdKey]);

  const elsRef = useRef([]);
  const scaleRef = useRef(scale);
  scaleRef.current = scale;

  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;
    let last = 0;
    const frame = (now) => {
      const dt = last ? Math.min(50, now - last) : 0;
      last = now;
      crowd.forEach((st, i) => {
        stepStudent(st, dt);
        const el = elsRef.current[i];
        if (el) paintPlayer(el, st, scaleRef.current);
      });
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);
    start();
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [crowd, reducedMotion]);

  return crowd.map((st, i) => (
    <div
      key={`${crowdKey}-${st.id}`}
      className="student"
      aria-hidden="true"
      ref={(el) => (elsRef.current[i] = el)}
      style={{
        width: FRAME_W * scale,
        height: FRAME_H * scale,
        backgroundImage: `url(${sheetUrl(st.sheet)})`,
        backgroundSize: `${48 * scale}px ${96 * scale}px`,
        ...playerStyle(st, scale),
      }}
    />
  ));
}
