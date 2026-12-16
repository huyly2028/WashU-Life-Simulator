// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useCallback, useRef, useState } from 'react';

/**
 * Measures an element's border-box size and keeps it current.
 * Returns [ref, { width, height }]. The ref is a callback ref, so it also
 * works for elements that mount and unmount (size resets to 0 when gone).
 */
export default function useElementSize() {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const observerRef = useRef(null);

  const ref = useCallback((el) => {
    observerRef.current?.disconnect();
    observerRef.current = null;
    if (!el) {
      setSize({ width: 0, height: 0 });
      return;
    }
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      setSize((s) => (s.width === width && s.height === height ? s : { width, height }));
    };
    measure();
    observerRef.current = new ResizeObserver(measure);
    observerRef.current.observe(el);
  }, []);

  return [ref, size];
}
