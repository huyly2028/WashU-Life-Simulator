// Lines for the end-of-day card, picked at random by bedtime
// (selectors.sleepOutcome(state).bedtime, in hours: 22 to 24).
//   early: bedtime 22 or earlier    normal: before 24    late: 24 (midnight)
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

export function windDownLine(bedtime, roll = Math.random()) {
  const tier = bedtime <= 22 ? 'early' : bedtime < 24 ? 'normal' : 'late';
  const lines = WIND_DOWN[tier];
  return lines[Math.floor(roll * lines.length) % lines.length];
}
