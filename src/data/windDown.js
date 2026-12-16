// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Lines for the end-of-day card, picked at random by the kind of night
// (selectors.sleepOutcome(state).night): "early" (ended the day with time
// slots left), "normal", or "late" (the day's last action was a late one).
export const WIND_DOWN = {
  early: [
    "An early night. Future you is already grateful.",
    "In bed before ten. Is this what being an adult feels like?",
    "Lights out early. The whole floor is still awake. You don't care.",
  ],
  normal: [
    "You brush your teeth, set three alarms, and call it a day.",
    "The South 40 goes quiet. So do you.",
    "Another day done. You're getting the hang of this.",
    "You scroll for exactly one minute. It's twenty-five.",
  ],
  late: [
    "It's past midnight. Sleep is more of a suggestion at this point.",
    "You get into bed, and your brain decides now is the time to replay every conversation from today.",
    "Lights out way too late. Tomorrow's alarm is going to feel personal.",
  ],
};

export function windDownLine(night, roll = Math.random()) {
  const lines = WIND_DOWN[night] ?? WIND_DOWN.normal;
  return lines[Math.floor(roll * lines.length) % lines.length];
}
