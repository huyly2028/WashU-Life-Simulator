// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useEffect, useRef, useState } from 'react';
import { NPCS } from '../data/npcs.js';
import { asset } from '../assets.js';
import useFocusTrap from '../hooks/useFocusTrap.js';
import EffectChips from './EffectChips.jsx';
import Portrait from './Portrait.jsx';
import '../styles/Modal.css';
import '../styles/DialogueModal.css';

/**
 * One exchange: the NPC's line and 2 to 5 responses. Effects stay hidden
 * until the player picks; then the reply, the revealed stat changes and the
 * portrait's new expression appear, and Continue closes it. Used for NPC
 * encounters and surprise events alike (events show an icon instead of a
 * portrait: `encounter.npc` is null and `encounter.icon` names the icon).
 * Today-only specials use it too, with `encounter.kicker` (a small line
 * above the text naming the event).
 *
 * Props:
 *   encounter      { npc, icon, line, choices: [{ text, reply, effects }] }
 *   expressionFor  (choice | null) => 'neutral' | 'happy' | 'upset'
 *   effectsFor     (choice index) => the stat changes it actually made
 *                  (gains to a high stat are smaller; see selectors.diminish)
 *   onChoose       called with the choice index as soon as it's picked
 *                  (the game applies it right away)
 *   onDone         Continue pressed
 */
export default function DialogueModal({ encounter, expressionFor, effectsFor, onChoose, onDone }) {
  const ref = useRef(null);
  const [picked, setPicked] = useState(null); // choice index
  const choice = picked === null ? null : encounter.choices[picked];
  // No Escape: a response has to be picked.
  useFocusTrap(ref, { restoreFocus: false });

  const pick = (i) => {
    if (picked !== null) return;
    setPicked(i);
    onChoose(i);
  };

  // Number keys 1 to 5 pick a response; after that, focus goes to Continue.
  const continueRef = useRef(null);
  useEffect(() => {
    if (picked !== null) {
      continueRef.current?.focus({ preventScroll: true });
      return;
    }
    const onKey = (e) => {
      const n = Number(e.key);
      if (n >= 1 && n <= encounter.choices.length) {
        e.preventDefault();
        pick(n - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const npc = encounter.npc ? NPCS[encounter.npc] : null;

  return (
    <div className="modal-backdrop">
      <div
        className="modal dialogue panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={npc ? 'dialogue-speaker' : 'dialogue-line'}
        aria-describedby={npc ? 'dialogue-line' : undefined}
        ref={ref}
      >
        <div className="dialogue__speaker-col">
          {npc ? (
            <Portrait npcId={encounter.npc} expression={expressionFor(choice)} />
          ) : (
            <div className="dialogue__icon" aria-hidden="true">
              <img src={asset(`icons/${encounter.icon}.png`)} alt="" width="64" height="64" />
            </div>
          )}
          {npc && (
            <p id="dialogue-speaker" className="dialogue__name">
              {npc.name}
            </p>
          )}
        </div>

        <div className="dialogue__body">
          {encounter.kicker && <p className="dialogue__kicker">{encounter.kicker}</p>}
          <p id="dialogue-line" className="dialogue__line">
            {encounter.line}
          </p>

          {choice === null ? (
            <ol className="dialogue__choices">
              {encounter.choices.map((c, i) => (
                <li key={i}>
                  <button type="button" className="dialogue__choice" onClick={() => pick(i)} data-autofocus={i === 0 || undefined}>
                    <span className="dialogue__key" aria-hidden="true">
                      {i + 1}
                    </span>
                    {c.text}
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <div className="dialogue__result" aria-live="polite">
              <p className="dialogue__you">
                <span className="visually-hidden">You: </span>
                {choice.text}
              </p>
              <p className="dialogue__reply">{choice.reply}</p>
              <EffectChips effects={effectsFor ? effectsFor(picked) : choice.effects} />
              <div className="modal__actions">
                <button type="button" className="pixel-button" onClick={onDone} ref={continueRef}>
                  Continue
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
