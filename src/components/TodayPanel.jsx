// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { NPCS } from '../data/npcs.js';
import { LOCATIONS } from '../data/locations.js';
import { timePhrase } from '../data/slots.js';
import { MiniPortrait } from './Portrait.jsx';
import '../styles/TodayPanel.css';

const placeName = (id) => LOCATIONS[id]?.name ?? id;

/**
 * "Today": who wants to talk, required obligations and today's ★ special
 * (selectors.selectTodayList). Done items get a check and fade; talks
 * still to come later today, and a special that was missed, are greyed
 * out. Clicking an
 * item calls onSelect (App pans the map there, and walks there on touch).
 * The header collapses the list (J does too); while collapsed it shows how
 * many items are left.
 *
 * Props:
 *   list       selectTodayList(state)
 *   collapsed  whether only the header shows
 *   flash      show "All done for today ✓" in the header
 *   onToggle   collapse or expand
 *   onSelect   called with an item
 */
export default function TodayPanel({ list, collapsed, flash, onToggle, onSelect }) {
  return (
    <section className={`panel hud__card today${collapsed ? ' is-collapsed' : ''}`} aria-label="Today">
      <button type="button" className="today__header" aria-expanded={!collapsed} onClick={onToggle}>
        <span className={`today__title${flash ? ' is-flash' : ''}`} aria-live="polite">
          {flash ? 'All done for today ✓' : 'Today'}
        </span>
        {collapsed && list.remaining > 0 && (
          <span className="today__badge" aria-label={`${list.remaining} left`}>
            {list.remaining}
          </span>
        )}
        <kbd className="today__key" aria-hidden="true">
          J
        </kbd>
        <span className="today__chevron" aria-hidden="true" />
      </button>

      {!collapsed && (
        <ul className="today__list">
          {list.items.map((item) => (
            <li key={item.key}>
              <button
                type="button"
                className={`today__item${item.done ? ' is-done' : ''}${item.later || item.missed ? ' is-later' : ''}`}
                onClick={() => onSelect(item)}
              >
                <ItemIcon item={item} />
                <span className="today__text">
                  <span className="today__main">{mainText(item)}</span>
                  <span className="today__sub">{subText(item)}</span>
                </span>
                {item.done && (
                  <span className="today__check">
                    <span aria-hidden="true">✓</span>
                    <span className="visually-hidden">(done)</span>
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function mainText(item) {
  if (item.kind === 'person') return `${NPCS[item.npcId].name} wants to talk`;
  if (item.kind === 'obligation') return item.label;
  return `Today only: ${item.label}`;
}

function subText(item) {
  // Someone whose talk is later today (its time slot hasn't come yet).
  if (item.later) return `Later today · ${placeName(item.location)}`;
  // The label already says "(required)".
  if (item.kind === 'obligation') return placeName(item.location);
  if (item.kind === 'special') {
    if (item.missed) return `Missed · ${placeName(item.location)}`;
    return [placeName(item.location), !item.done && timePhrase(item.time)].filter(Boolean).join(' · ');
  }
  return placeName(item.location);
}

function ItemIcon({ item }) {
  if (item.kind === 'person') return <MiniPortrait npcId={item.npcId} />;
  if (item.kind === 'obligation') {
    return (
      <span className="today__icon today__icon--alert" aria-hidden="true">
        !
      </span>
    );
  }
  // Today's special: a gold star.
  return (
    <span className="today__icon today__icon--special" aria-hidden="true">
      ★
    </span>
  );
}
