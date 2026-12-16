// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Phase 4: actions that only exist for club members and chapter members.
// Same fields as actions in locations.js, plus `club` (only for members of that
// club) or `greek` ("member", or "frat"/"sorority" for track-specific actions),
// and `obligation: true` for the required event on obligation days (marked in
// the location panel, listed in the Today list, skipping it lowers standing).
// Each takes one time slot like any action; `late: true` marks a late night.
// Numbers are first-pass; tune in Phase 6. Text is final.

export const CLUB_ACTIONS = {
  duc: [
    { id: 'business-meeting', club: 'business', label: 'Business Club meeting',
      effects: { smarts: 5, mental: 3, energy: -10 }, standing: 1,
      text: 'Preston is presenting a slide titled "Synergy." Nobody knows what it means.',
      result: 'You networked. You have three new LinkedIn connections and a headache.' },
    { id: 'premed-meeting', club: 'premed', label: 'Pre-Med Club meeting',
      effects: { smarts: 8, energy: -11, mental: -3 }, standing: 1,
      text: "MCAT flashcards, Hannah's color-coded binder, and one very emotional orgo vent session.",
      result: 'Hannah gives you a gold star sticker. You pretend not to care. You care a lot.' },
    { id: 'humanities-meeting', club: 'humanities', label: 'Humanities Club meeting',
      effects: { mental: 8, smarts: 2, energy: -8 }, standing: 1,
      text: "Today's debate: is a cereal a soup? Felix has prepared a handout.",
      result: 'The debate is unresolved. Felix calls it "a triumph of discourse."' },
    { id: 'engineering-meeting', club: 'engineering', label: 'Engineering Club meeting',
      effects: { smarts: 7, energy: -7, mental: -2 }, standing: 1,
      text: 'Quinn is soldering. Kevin the robot is twitching. Nobody is talking. It is perfect.',
      result: 'Kevin moved forward six inches. Quinn nodded at you. Huge day.' },
  ],
  // Obligation-day versions: same club, required that day.
  ducObligations: [
    { id: 'business-obligation', club: 'business', obligation: true, label: 'Business Club: case competition prep (required)',
      effects: { smarts: 7, energy: -14, mental: -3 }, standing: 2,
      text: 'Preston has booked a room for three hours and brought a laser pointer.',
      result: 'The deck is done. Preston said "acceptable." That might be a first.' },
    { id: 'premed-obligation', club: 'premed', obligation: true, label: 'Pre-Med Club: hospital volunteer shift (required)',
      effects: { mental: 5, smarts: 4, energy: -14 }, standing: 2,
      text: 'Scrubs on. Hannah has a clipboard. The nurses are already waving at you.',
      result: 'You helped real people today. You feel exhausted in the best way.' },
    { id: 'humanities-obligation', club: 'humanities', obligation: true, label: 'Humanities Club: art museum trip (required)',
      effects: { mental: 9, smarts: 3, energy: -11 }, standing: 2,
      text: 'A field trip to the Saint Louis Art Museum. Felix is already emotional about the Monet.',
      result: "You stood in front of a painting for ten minutes. Felix watched you do it and cried." },
    { id: 'engineering-obligation', club: 'engineering', obligation: true, late: true, label: 'Engineering Club: robot build night (required)',
      effects: { smarts: 9, energy: -16, physical: -3 }, standing: 2,
      text: 'Competition is coming. Kevin needs a new arm. Quinn needs you.',
      result: "It's 1 AM. Kevin has an arm. Quinn said \"thank you\" out loud." },
  ],
  sumers: [
    { id: 'lift-with-brody', greek: 'frat', label: 'Lift with Brody',
      effects: { physical: 12, mental: 3, energy: -14 }, standing: 1,
      text: 'Brody has a whiteboard. On it: "LEG DAY." Underneath, smaller: "also arms."',
      result: 'Brody spotted you on every set and yelled "LIGHT WEIGHT" at a weight that was not light.' },
  ],
  chapter: [
    { id: 'chapter-meeting', greek: 'member', obligation: true, label: 'Chapter meeting (required)',
      effects: { mental: 3, energy: -8, smarts: -3 }, standing: 2,
      text: 'Everyone in the living room. Someone is reading the minutes. Nobody is listening to the minutes.',
      result: 'You voted on a philanthropy event and a new couch. The couch won.' },
    { id: 'house-hangout', greek: 'member', label: 'Hang out at the house',
      effects: { mental: 10, energy: -10, smarts: -5 }, standing: 1,
      text: 'The couch, the TV, and whoever is around. Someone is always around.',
      result: "Three hours, one movie, two pizzas, and an inside joke you'll still be making at graduation." },
    { id: 'philanthropy', greek: 'member', label: 'Philanthropy event',
      effects: { mental: 8, physical: 2, energy: -12 }, standing: 2,
      text: "A charity 5K on Mudd Field. You're running. Your big is cheering louder than anyone.",
      result: 'You raised money for a good cause and got a free T-shirt. Everybody wins.' },
    { id: 'chapter-photoshoot', greek: 'sorority', label: 'Chapter photoshoot with Madison',
      effects: { mental: 5, energy: -9 }, standing: 1,
      text: 'Madison has a ring light, three outfits, and a schedule laminated in pink.',
      result: 'Forty-seven photos later, she picks the first one. It was always going to be the first one.' },
  ],
};
