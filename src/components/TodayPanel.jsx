import { NPCS } from '../data/npcs.js';
import { LOCATIONS } from '../data/locations.js';
import { STATS } from '../data/stats.js';
import { asset } from '../assets.js';
import { formatDelta } from './EffectChips.jsx';
import { MiniPortrait } from './Portrait.jsx';
import '../styles/TodayPanel.css';

const statLabel = (id) => STATS.find((s) => s.id === id)?.label ?? id;
const placeName = (id) => LOCATIONS[id]?.name ?? id;

/**
 * "Today": who wants to talk, required obligations and the daily goal
 * (selectors.selectTodayList). Done items get a check and fade; talks
 * still to come later today are greyed out with when. Clicking an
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
                className={`today__item${item.done ? ' is-done' : ''}${item.later ? ' is-later' : ''}`}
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
  return item.text;
}

function subText(item) {
  // Someone whose talk is later today (its time slot hasn't come yet).
  if (item.later) return `Later today · ${placeName(item.location)}`;
  // The label already says "(required)".
  if (item.kind === 'obligation') return placeName(item.location);
  if (item.kind === 'goal') {
    const reward = Object.entries(item.reward)
      .map(([stat, v]) => `${formatDelta(v)} ${statLabel(stat)}`)
      .join(', ');
    return `Any action there · ${reward}`;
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
  // Goal: the icon of the stat it rewards, at 2x.
  const stat = Object.keys(item.reward)[0];
  return (
    <span className="today__icon" aria-hidden="true">
      <img src={asset(`icons/${stat}.png`)} alt="" width="32" height="32" />
    </span>
  );
}
