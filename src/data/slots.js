// The three time slots of every day. Each action takes exactly one, so a day
// is three actions: Morning -> Afternoon -> Evening. state.slot counts the
// slots used (0..3; 3 means the day is over).
export const SLOTS = ['morning', 'afternoon', 'evening'];

export const SLOT_LABELS = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' };
