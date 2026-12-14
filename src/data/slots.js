// The three time slots of every day. Each action takes exactly one, so a day
// is three actions: Morning -> Afternoon -> Evening. state.slot counts the
// slots used (0..3; 3 means the day is over).
export const SLOTS = ['morning', 'afternoon', 'evening'];

export const SLOT_LABELS = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' };

// Story text and actions can carry `time`: a slot name or a list of them
// ("morning", ["afternoon", "evening"]). No time means any slot.
const asList = (time) => (Array.isArray(time) ? time : [time]);

// Whether something with `time` fits slot index `slot` (state.slot).
export const fitsSlot = (time, slot) => !time || asList(time).includes(SLOTS[slot]);

// The first slot index something with `time` can happen in (0 if any).
export const opensAt = (time) => (time ? Math.min(...asList(time).map((t) => SLOTS.indexOf(t))) : 0);

// "this afternoon" / "this evening": when something opens later today.
export const laterToday = (time) => (opensAt(time) === 0 ? 'this morning' : `this ${SLOTS[opensAt(time)]}`);
