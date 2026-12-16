// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useEffect } from 'react';

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Keeps keyboard focus inside a modal while it's open: focuses the element
 * marked `data-autofocus` (or the first focusable one), wraps Tab and
 * Shift+Tab around the ends, and calls onEscape for the Escape key.
 * When the modal closes, focus goes back to where it was (if that element
 * still exists), unless restoreFocus is false because the caller will put
 * focus somewhere more useful.
 */
export default function useFocusTrap(ref, { onEscape, restoreFocus = true } = {}) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const previous = document.activeElement;
    const focusables = () => [...root.querySelectorAll(FOCUSABLE)];
    (root.querySelector('[data-autofocus]') ?? focusables()[0] ?? root).focus({ preventScroll: true });

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && onEscape) {
        e.stopPropagation();
        onEscape();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    root.addEventListener('keydown', onKeyDown);
    return () => {
      root.removeEventListener('keydown', onKeyDown);
      if (restoreFocus && previous?.isConnected) previous.focus({ preventScroll: true });
    };
    // Options are read once per open; a modal doesn't swap them mid-way.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}
