WashU Freshman Year: Project Guide for Claude Code
Context

This is my final project for a web development course. It's a browser game where the player lives through a freshman year at Washington University in St. Louis. It is graded holistically by the instructor on four things:

Originality: must not feel generic or AI-generated
Visual design: must look polished; the last 10% of detail matters most
Interactivity: clicks, hovers, panels, modals, animations
API usage: must call at least one external API in a way that matters

Due: Wednesday, December 16, 11:59 PM CT. Scope every decision around that deadline. Ship a smaller game that is polished over a bigger one that is rough.

How to work with me
Work one phase at a time (see Phases below). Stop at the end of each phase, summarize what you built and how it works, and wait for me before starting the next.
Commit small and often with clear messages (e.g. Add stat bars with animated fill), at least after every working feature. The instructor reviews commit history.
Explain non-obvious code briefly so I understand and can modify it myself.
Don't add libraries beyond those listed without asking.
If something in this file conflicts with a good design decision, tell me rather than silently deviating.
Writing content: All dialogue, events, one-liners, epilogues, endings, and day text are written and live in src/data/encounters.js, npcs.js, surpriseEvents.js, and endings.js (see "Dialogue data"). Use the text exactly as written; don't rewrite or "improve" it. Balance numbers (effects, thresholds) may be tuned in Phase 6. If a system needs text that isn't there, use an obviously fake placeholder like "[TODO: …]" and tell me.
Tech stack
Vite + React (JavaScript, not TypeScript)
Plain CSS with CSS custom properties. No Bootstrap, no Tailwind, no component libraries.
Game state in a single useReducer with a pure reducer
Deploy to GitHub Pages via a GitHub Actions workflow
Set base: '/<repo-name>/' in vite.config.js
Reference public assets with import.meta.env.BASE_URL
No client-side router needed; the game is screen-based state, not URLs
Game design
Premise

The player is a new WashU freshman. The year is compressed into about 24 key days across two semesters. Each day the player makes up to 3 choices by traveling to buildings on a pixel-art campus map. Along the way they meet a recurring cast of characters, can join a club and Greek life, and deal with surprise events.

Stats (each 0 to 100, start around 60)
Smarts
Energy
Mental Health
Physical Health
Time
No clock and no hours. Each day has three time slots: Morning → Afternoon → Evening. Every action takes exactly one slot, so every day has exactly 3 actions. After the third action the day ends (the end-of-day card appears). Remove hours from all action data and any time math.
Traveling between buildings takes no time. Encounters, barks, and surprise events don't use a slot either.
The player can also end the day early from the HUD ("Call it a night"), with slots left.
Late nights: some actions are marked late: true (going to a party, late-night food, cramming). If the day's last action was a late one, it's a late night: sleep restores less Energy. Ending the day early with slots left is an early night: sleep restores a little more. Otherwise it's a normal night.
After the day ends, sleep restores Energy (normal / early night / late night amounts live in rules.js).
End-of-day card: shows the kind of night ("Early night" / "Day over" / "Late night"), one line from windDownLine(night) in src/data/windDown.js (night is "early", "normal", or "late"; roll once per card), the overnight stat changes up front, and tomorrow's name and date.
A small nightly drain applies to every stat so idling has a cost.
Stat interactions (keep these in the reducer and data, not scattered in components)
Energy < 20: study actions give half Smarts.
Mental Health < 25: triggers a burnout event.
Physical Health < 25: triggers a "you got sick" event that costs a day's actions.
Clamp all stats to 0 to 100.
Locations (7 base, plus 1 unlockable)
id	Name	Role
room	Your Room (South 40)	Sleep in, rest, call home, nap
olin	Olin Library	Study, group project, cram
bd	Bear's Den	Meals, late-night food
village	The Village	Hang out, parties, floor events
sumers	Sumers Rec Center	Workout, intramurals
mudd	Mudd Field / Brookings Quad	Walk, club fair, campus events
duc	The DUC (Danforth University Center)	Club meetings and club events. Also open to everyone: study in Tisch Commons, hang out, browse club flyers
chapter	Chapter House	Always on the map as a normal, non-clickable building; becomes clickable after joining a Greek org

Each location has 3 to 4 actions. Some actions only appear on certain days (e.g. "Go to WILD" only on WILD day) or only for members of a club.

Movement: walk with WASD / arrow keys
The player walks the campus freely with WASD or the arrow keys (diagonals allowed, normalized so they aren't faster). Speed about 64 map px per second (4 tiles/s). Holding Shift runs at about 1.6× (optional).
Each day starts with the player at the door of Your Room, facing down. Traveling still takes no time.
The sprite faces the last direction moved (left/right win over up/down on diagonals), plays the walk cycle while moving, and shows the stand frame when stopped. Round positions to whole map pixels so it doesn't shimmer.
Collision (all in map pixels, from mapLayout.js): the player's feet are a small box (about 8×4 at the sprite's bottom center). They can't overlap:
building footprints: the bottom ~20 px of every building and filler sprite (so the player can walk behind roofs and towers, which is correct for the 3/4 view, but not through walls),
tree and pine trunks (a ~6×4 box at the bottom center), lamp posts, benches, flower beds,
the map edges. Grass, paths, plazas, fields, the track, and roads are all walkable. Resolve X and Y movement separately so the player slides along walls instead of sticking.
Entering a building: when the player's feet are within about 14 map px of a location's door (BUILDINGS[].door), show a small pixel prompt above the door ("E Enter Olin Library") and highlight the building. Pressing E, Enter, or Space enters it: any waiting encounter plays first, then the location panel opens. Walking away hides the prompt. The Chapter House door does nothing (no prompt) until the player has joined.
Mouse and touch (keep this): clicking or tapping a building still makes the player auto-walk there along findRoute() from data/mapPaths.js (snap to the nearest path node first), then enter. This is the mobile control scheme and an accessibility fallback, so a grader without a keyboard can play. Any movement key cancels an auto-walk.
Movement keys are ignored while a panel, modal, menu, transition card, or the finals game is open, and while focus is in a text field (the save code box). Call preventDefault on the arrow keys and Space during play so the page doesn't scroll.
Use one requestAnimationFrame loop with the position in a ref; only commit the player's location to game state when they enter a building. The camera follows the player every frame.
Show a one-time controls hint on the first day ("WASD / arrow keys to move · E to enter · or click a building"), and keep the same text in the in-game menu.
With prefers-reduced-motion, auto-walk (click/tap) jumps straight to the door; keyboard walking stays as is.
Saving stores the location id, not the pixel position; on load the player appears at that location's door.
Two kinds of choices

Actions (planned). Chosen from a location panel. Each uses one of the day's 3 time slots. Effects are shown up front (e.g. +10 Smarts, −8 Energy) so the player can plan.

Encounters (reactive). NPC conversations (you walk up to a character and press E to talk) and surprise events that happen to the player. They do not use one of the 3 actions. They show 2 or 3 responses, and effects stay hidden until the player chooses, then are revealed with the NPC's reply.

NPCs: recurring cast

Each has a portrait sheet (see Art assets), a home location, and a hidden relationship score (−10 to +10) that changes what they say, unlocks things, and decides their epilogue line. Luke, Poppy and Huy are based on my real friends (with their OK). All names, lines, and stats live in data/npcs.js and data/encounters.js. Keep every name in data/npcs.js only (never hard-code a name in a component). Choosing the right responses makes them love you; the wrong ones make them hate you.

id	Name	Who	Found at	Start
roommate	Huy	Your roommate (they/them). Weird, anti-social international student who barely talks to you.	Your Room	−2
ra	Jordan	Your RA. Carefree, not strict about rules, only cares that the fun is safe.	Your Room, the Village	0
luke	Luke	Friend. BUCS major (business + CS), nerdy gamer, lazy, always eating. Romance option.	The Village, Bear's Den	0
poppy	Poppy	Friend. Pre-med, runner, goofy, diligent, supportive. Romance option.	Sumers, Olin	0
professor	Prof. Hargrove	Strict, mean, visibly hates his life.	Olin (office hours)	0

Plus one leader per club and one Greek big (see Clubs and Greek life).

Arcs (thresholds are checked by requires on encounters; tune in Phase 6):

Huy (roommate, they/them): starts cold with one-word answers. Respecting their space early raises the score more than forcing small talk. At ≥ 3 (no earlier than First Midterm) they offer to study together, which unlocks a "Study with Huy" action in Your Room (more Smarts than studying alone and a smaller Mental Health cost). Action text: label "Study with Huy", description "Huy points at the chair. You sit. Gerald supervises.", result line "Three hours of silence, one shared snack, and somehow you understand everything now." At ≥ 7 in spring they open up (food from home, inside jokes). Epilogue: rooming together next year. At ≤ −5 in spring they request a room change. Use they/them in all text. Don't base any jokes on their nationality or accent; their weirdness is their personality.
Jordan (RA): move-in welcome, a noise-complaint choice at the Village, a Halloween "be safe" check, a finals-week check-in. High: suggests you apply to be an RA. Low: writes you up once (Mental Health hit).
Luke: late-night Bear's Den runs and gaming at the Village (big Mental Health, costs Energy and Smarts). Helping him cram raises the score.
Poppy: morning runs (Physical Health) and Olin study sessions. If Mental Health drops below 35 and she's at ≥ 3, she shows up with a supportive check-in that restores some Mental Health (once per semester).
Prof. Hargrove: office hours at Olin. His score shifts each semester's GPA: ≥ 5 → +0.1, ≤ −5 → −0.1. High epilogue: a recommendation letter that just says "Adequate."
Romance
Luke and Poppy are both romance options. Only one at a time, and only once.
On Valentine's Day, if either is at ≥ 7, the higher one asks you out at their home location (tie: whoever's score rose most recently). Accept → state.romance = id. Decline → their score −2 and you stay friends; no second chance this year.
Dating adds 2 to 3 short date encounters later in spring (e.g. a late-night Bear's Den run, a run in Forest Park, Thurtene together) and a small Mental Health bonus at the start of each spring day. It also gets its own epilogue line.
Keep it wholesome: hand-holding and cute moments only, nothing explicit.
Characters on the map

The campus should feel lived in. Two kinds of people appear on the map besides the player. Both use the same sprite-sheet animation as the player and are sorted by their feet's y together with everything else.

Named NPCs: walk up and talk (data/npcs.js gets a sprite field, e.g. sprite: "friend_m" → npcs/friend_m.png):

Where they stand: when an NPC has an encounter waiting today, they stand just beside that encounter's building door (offset about 20 map px left or right of the door so they don't block it), facing down, with a bouncing "!" bubble over their head. This replaces the building "!" marker for NPC encounters (club and chapter obligations still mark the building). Otherwise, one or two NPCs (never more) idle near their home location with no bubble, chosen at random each day.
Talking: when the player's feet are within about 16 map px of an NPC, show the same pixel prompt used at doors: "E Talk to Poppy". Only one prompt shows at a time; if a door and an NPC are both in range, the nearer one wins. Pressing E, Enter, or Space:
NPC has a "!" → the encounter plays in the dialogue modal (portrait, line, 2 or 3 choices, reply, revealed effects, expression change). It does not use a daily action. The "!" disappears and the NPC stays to chat (barks only) for the rest of the day.
No "!" → a bark: one short line in a small speech bubble over their head (no modal, no choices, no stat change), picked from barks by their current relationship tier, and their sprite turns to face the player. Barks are unlimited and never change state.
Nobody's story gets skipped: if the player enters a building while that building's "!" NPC is still waiting outside, the encounter plays first (as if they'd talked), then the location panel opens.
Mouse and touch: NPCs with a talk option are real <button>s with aria-label="Talk to Poppy". Clicking or tapping one auto-walks the player next to them (nearest path node, then a straight line) and starts the talk. Keyboard Tab order: buildings, then NPCs.
NPCs face the player while a prompt is showing; otherwise idle (mostly the stand frame, turning to face a random direction every few seconds). They don't block movement (no collision).
Club leaders only appear once you're in their club, and your big only once you've joined; Huy is never outside on the day they've requested a room change.
Turn the NPC to face the player when the dialogue opens, and play the encounter's portrait expression change in the modal as specified.

Barks (one-liners) are written in data/npcs.js under each NPC's barks, by tier: low / neutral / high by relationship, plus dating for the romance partner; club leaders and bigs use their standing tiers (see "Dialogue data" for the thresholds). Pick a random line from the current tier, avoiding the same line twice in a row.

Ambient students (students/student_01 … student_12):

Purely decorative: pointer-events: none, aria-hidden="true", never focusable, never part of the game state, and never saved.
About 10 to 14 at once during the day. They wander the path network in mapPaths.js: start at a random node, walk an edge to a random neighboring node at a slow walk (about 24 map px per second, much slower than the player), sometimes pause for 1 to 3 seconds facing down, then pick another neighbor (avoid immediately turning back). A few stand still near benches on the clock plaza and around Mudd Field instead of walking.
Density follows the time slot and calendar: about half as many in the Evening, very few on break days (Fall Break, Thanksgiving, Spring Break), and more on event days (Club Fair, Thurtene, WILD). On real snow days, show only a few.
Pick each student's sheet at random (repeats are fine but avoid two identical ones next to each other).
Drive all of them from one requestAnimationFrame loop with positions in refs (not React state per frame), and pause the loop when the tab is hidden. With prefers-reduced-motion, place them standing still and don't animate.
Today list (objectives)

A small "Today" panel under the HUD tells the player what's going on, so nobody misses a conversation by wandering around. It's derived from game state with a selector (selectTodayList); nothing new is stored except whether today's special is done.

It shows up to three kinds of items, in this order:

People who want to talk: one line per NPC with a "!" today, with a tiny portrait, e.g. "Poppy wants to talk · Sumers". Morning (start-of-day) encounters never appear here, since they've already played. Don't reveal anything about the conversation itself.
Obligations: club or chapter events that are required today, e.g. "Business Club meeting · The DUC (required)". Skipping one still lowers standing, as specified.
Today only (★): the day's special from DAY_SPECIALS in endings.js (e.g. "★ Today only: Day trip to the Gateway Arch · Your Room"), with the time it's available if it has one ("this evening"). It's completed by doing that special.

Behavior:

Finished items get a check mark and fade to 50% opacity (they stay listed for the day). The "!" item is done once that encounter is resolved; an obligation once it's attended; the special once it's done.
Clicking an item pans the camera to the place and pulses a small marker on it for 2 seconds; on touch devices, tapping it also starts the auto-walk there.
Off-screen arrows: for every unfinished person or obligation that's outside the viewport, show a small arrow at the edge of the screen pointing toward it (with the NPC's mini portrait, or a "!" for obligations). Arrows hide when the target is on screen.
The panel can be collapsed by clicking its header or pressing J; remember the collapsed state for the session only. It's hidden during modals, the finals game, transition cards, and the ending.
When everything on the list is done, the header briefly shows "All done for today ✓".
The Today list item count also shows as a small badge on the header while collapsed.
Today-only specials

Every calendar day has one special: a one-time campus or St. Louis event, so every day has a highlight even for a player with no club, no chapter, and no romance (Fall Break, Spring Break, Thurtene, and the last day would otherwise feel like filler). They're written in DAY_SPECIALS in endings.js, one per day in calendar order.

Fields: day, location, label, line, choices (same shape as encounter choices), icon, optional time (slot or list of slots; absent = any slot) and late: true.
It appears at the top of that location's panel as a highlighted action with a ★ and a "Today only" badge, only on its day and only during its time. If its time hasn't come yet, show it disabled with "Available this evening" (or "this afternoon").
Choosing it uses one time slot, like any action (and counts as a late night if late). Then its scene plays in the dialogue modal with the icon instead of a portrait. The chosen option's effects are applied and revealed like an encounter's.
It can be done once. Afterward it disappears from the panel and is checked off in the Today list.
Give the special's location a small ★ marker on the map (not the bouncing "!", which is for people and obligations) until it's done.
Time of day for conversations, events, and actions

All story text is tagged with when it makes sense, so nobody talks about 1 AM noise complaints first thing in the morning:

Encounters may have time ("morning", "afternoon", "evening", or a list). Start-of-day encounters are always "morning". An NPC with a timed encounter only shows up with their "!" once that slot arrives and stays until the day ends. Before that, the Today list shows them greyed out with "later today". Entering their building early doesn't trigger it. If the day ends first, the encounter is missed, same as never talking to them.
Surprise events may have filters.time. The roll after an action uses the slot that action was in.
Actions in locations.js get the same optional time field. Set these: sleep-in → morning; nap → afternoon; late-night (late-night food) → evening; party → evening. Hide actions outside their slots (don't show them disabled; it would clutter the panel).
Encounters
Each encounter is a single exchange: NPC line, 2 or 3 player responses, one-line reply, effects revealed. No branching dialogue trees.
NPC encounters are started by talking to the NPC (walk up and press E, or click/tap them). A scheduled encounter has a calendar day and a location; that day, its NPC stands beside that location's door with a "!". If the player enters that building first, the encounter plays before the location panel opens.
Start-of-day encounters (location: null, e.g. the RA's move-in welcome) open by themselves when the day begins, after the day transition card, with no walking needed.
Random-pool NPC encounters (day: null, no trigger) are rolled at the start of a day, outside the reducer: about a 35% chance on a normal day and 100% on days with no scheduled encounters for the player (e.g. Fall Break, Spring Break). Pick one whose requires match and that hasn't happened yet this playthrough (each happens at most once); that NPC gets the "!" at the encounter's location for the day.
Encounters can require a relationship range (e.g. roommate only offers to room together next year if relationship ≥ 5) or club membership.
Scheduled encounters (with a day) always appear when their requires match; several NPCs can have a "!" on the same day. Random-pool NPC encounters: max one per day. Barks don't count.
Every response should have a tradeoff. Avoid one obviously right answer.
Target: about 3 to 5 encounters per NPC.

Encounter data shape:

js
{
  id: "roommate-light",
  npc: "roommate",
  location: "room",            // or null for start of day
  day: "first-midterm",        // calendar day id, or null for random pool
  requires: { relationship: { roommate: [-10, 10] } }, // optional
  line: "Can you turn the light off? Some of us sleep before 3 AM.",
  choices: [
    { text: "Sorry, I'll go study at Olin.", effects: { energy: -5 },
      relationship: { roommate: +2 }, reply: "Thanks. Seriously." },
    { text: "I've got a midterm tomorrow.", effects: { mental: -3 },
      relationship: { roommate: -2 }, reply: "...Fine." },
  ],
}
Dialogue data (written; drop-in files)

The four data files are provided and contain the real game text. Implement these fields:

Calendar day ids used everywhere (data/calendar.js must use exactly these ids): move-in, first-day, club-fair, labor-day, regular-fall, first-midterm, fall-break, halloween, second-midterm, thanksgiving, last-day-classes, fall-finals, last-final, spring-first-day, recruitment-1, recruitment-2, bid-day, valentines, spring-midterm, spring-break, thurtene, wild, spring-finals, last-day.

NPC ids: roommate (Huy), ra (Jordan), luke, poppy, professor, lead_business, lead_premed, lead_humanities, lead_engineering, big_frat, big_sorority. Each entry in npcs.js has name, pronouns, portrait, sprite, home, start (starting relationship), barks, epilogue, and for leaders/bigs club or greek.

Encounter fields (encounters.js): id, npc (null = no portrait, show icon instead), day (null = not on the calendar), location (null = opens by itself at the start of the day), line, choices, optional requires, trigger, oncePer, icon, note (a developer note, never shown).

requires keys, all must match: relationship: {npc: [min, max]}, standing: {club: [min, max]} (greek for the chapter), romance (null = not dating anyone, or an npc id), greekTrack ("frat", "sorority", "none", or a list), greekMember: true, impression: [min, max], flag (name of a flag that must be set).
Choice fields: text, reply, effects (stats), relationship (deltas), plus optional standing: {club: delta}, impression (delta), unlock (action id, e.g. studyWithHuy), setFlag, setRomance (npc id), joinClub (club id), setGreekTrack, joinGreek: true, note.
Club Fair has 5 choices; the dialogue modal must fit 5.
Bid Day: brody-bid / madison-bid need impression ≥ 4; otherwise no-bid plays.
Valentine's: at most one of luke-valentines / poppy-valentines plays: if both qualify, the higher relationship asks (tie: whoever's score rose most recently).
Huy's room change: the "try again" choice cancels the move only if Huy's score ends above −5; otherwise set huyMovedOut (Huy stops appearing; "Study with Huy" goes away).
poppy-checkin has trigger: "lowMental" and oncePer: "semester": at the start of a day, if Mental Health < 35 and Poppy ≥ 3, it opens by itself (once per semester).
Club leaders and bigs use standing instead of relationship: their portrait expression, barks, and epilogue use standing tiers (low ≤ 3, neutral 4–6, high ≥ 7).

Barks (npcs.js): tiers low (≤ −4), neutral (−3 to 3), high (≥ 4), plus dating for the current romance partner. Club leaders and bigs: by standing tiers above.

Epilogues (npcs.js epilogue): pick the first key that applies, in this order: a matching flag (roomTogether, movedOut→huyMovedOut, raRec, profRec, declinedBid, noBid), then dating (if romance is this NPC), then declined (flags lukeDeclined / poppyDeclined), then the tier high / neutral / low. Skip club leaders you never joined and the big for a track you didn't rush (a big you rushed but didn't get a bid from uses noBid). Epilogue tiers use the bark thresholds (low ≤ −4, high ≥ 4; standing low ≤ 3, high ≥ 7).

Surprise events (surpriseEvents.js): id, icon (stat or weather icon), line, choices (same choice shape), optional filters: location (id or list), semester ("fall"/"spring"), weather. Weather filters use that day's real Open-Meteo data:

snow: snowfall_sum > 0 or a snow weather_code (71–77, 85, 86)
rain: precipitation_sum ≥ 5 mm and not snow
warmClear: max temp ≥ 65 °F, precipitation_sum < 1 mm, weather_code ≤ 3
freezing: max temp ≤ 25 °F parents-weekend also needs Huy not moved out.

Endings and day text (endings.js): ENDINGS has the title and text for deans-list, social-legend, burnout, joined-everything, balanced. DAY_FLAVOR has the transition-card line for every calendar day id. DAY_SPECIALS has one Today-only special per day (see "Today-only specials"). DAY_GOALS no longer exists; remove any code that used it.

Surprise events

Random events that keep each playthrough different. Shown in the same dialogue modal as encounters (with an icon instead of a portrait).

After each action, roll a chance (about 20%) to draw an event from the pool. Never more than one surprise event per day.
Each event fires at most once per playthrough.
Events can be filtered by location, semester, stats, weather, or club membership.
Mix of good, bad, and weird. Examples: 3 AM fire alarm in the dorm (−Energy), free food at a campus event (+Energy), lost student ID, roommate's parents visit, catching a cold going around the floor, a professor cancels class, finding a perfect study spot.
Weather-triggered events use the real weather data: a real snow day cancels classes, a real heavy rain day soaks you on the walk, a real warm spring day fills Mudd Field.
Target: about 15 to 20 surprise events.
Clubs (fall)
On the Club Fair day, a scheduled encounter at Mudd Field lets the player join one club or none.
Club options (each leader's personality drives their lines):
id	Club	Leader	Personality	Stat lean
business	Business club	Preston (lead_business)	Snarky, haughty	Smarts and Mental Health, costs Energy (networking)
premed	Pre-med club	Hannah (lead_premed)	Really nice and supportive, unless you're not pulling your weight: at standing ≤ 3 her lines turn stern	Big Smarts, costs Energy
humanities	Humanities club	Felix (lead_humanities)	Really nice, nerdy about books, art, and culture	Big Mental Health, small Smarts
engineering	Engineering club	Quinn (lead_engineering)	Geeky, anti-social, brilliant	Smarts, low Energy cost
The leader's portrait expression follows your standing: happy at ≥ 7, upset at ≤ 3, neutral otherwise.
Each club gives:
A club meeting action at the DUC (all clubs meet there).
Obligation days: certain calendar days have a required club event at the DUC, shown as a marked action (and a "!" marker on the DUC). Attending uses one of the 3 actions. Skipping lowers standing.
One club NPC (captain or leader) with 2 to 3 encounters.
A standing score (0 to 10, starting at 5). Attending and good choices raise it; skipping lowers it. High standing unlocks a perk (a small daily stat bonus, and a special late-year event like a performance or tournament). Standing at 0 gets you a warning, then removed from the club.
Greek life (spring)
On Recruitment Day 1 the player chooses to rush a fraternity or a sorority (or skip Greek life). The player character has no set gender, so this is purely the player's choice.
Recruitment is a short storyline across 2 or 3 spring calendar days, each with an encounter that changes a hidden impression score.
Your big depends on that choice:
Fraternity: Brody (big_frat). Super bro-like, loves working out, going out, and meeting new people, and cares about you in a bro way. Adds a "Lift with Brody" action at Sumers (Physical Health).
Sorority: Madison (big_sorority). Over-the-top nice and thrilled to talk to you, but cares a little too much about how she looks. Adds a "Chapter photoshoot" action (Mental Health up or down depending on your choices).
Both use the same Chapter House building and a fictional chapter name (no real Greek letters or organizations).
At the end the player either receives a bid (accept or decline) or doesn't, which is its own story moment.
Joining makes the Chapter House clickable. It has been on the map all along as a normal building; on joining, play a short highlight animation (a pop and sparkle) and give it hover/focus states. Joining also adds one Greek NPC (your big), chapter actions, obligation days, and standing, using the same systems as clubs.
The player can be in one club and one Greek org at the same time. Conflicting obligations on the same day are intentional.
Keep it light and tasteful: chapter meetings, formals, philanthropy, mixers, bonding. No hazing and no heavy drinking content.
Mini-game: Finals

One mini-game, used for the fall and spring final exams.

A short timed quiz: 5 multiple choice questions pulled from Open Trivia DB (see API section).
Current stats change the difficulty: higher Energy means more time per question; higher Smarts eliminates one wrong answer on some questions.
The score feeds directly into that semester's GPA.
Keyboard-playable (1 to 4 keys) and mouse-playable.
Must be skippable: a "Just take the exam" button auto-resolves the score from Smarts, so a grader is never stuck.
If I'm behind schedule, this is cut before polish, and finals auto-resolve from Smarts.
Calendar (key days, approx. 2025 to 2026 academic year)

Fall: Move-In, First Day of Classes, Club Fair, Labor Day, a regular week day, First Midterm, Fall Break, Halloween, Second Midterm, Thanksgiving Break, Last Day of Classes, Fall Finals (mini-game), Last Final. Spring: First Day of Spring, Recruitment Day 1, Recruitment Day 2, Bid Day, Valentine's Day, Spring Midterm, Spring Break, Thurtene, WILD, Spring Finals (mini-game), Last Day of Freshman Year.

Each calendar day in data/calendar.js has an id, a display name, a semester, and a concrete ISO date within 2025-08-15 to 2026-05-20 (pick realistic dates), which is used to look up that day's real weather.

Between days, show a short transition card (date, short flavor text, real weather).

Semester reports

After the last fall day and the last spring day, show a report card: GPA computed from average Smarts over the semester and the finals score, plus stat summaries, club standing, and a short narrative line.

Saving progress (required)

A full year takes 10 to 15 minutes, so players (and the grader) must be able to leave and come back.

Autosave to localStorage under one versioned key (e.g. washu-sim-save-v1) at every stable point: after an action finishes, after an encounter or event is resolved, after a day transition, and after the finals mini-game. Never save mid-walk or while a modal is waiting for a choice. Saving after a choice means reloading can't be used to reroll it.
Save only the game state from the reducer (stats, day index, current time slot / actions used, location, relationships, romance, Greek choice, memberships and standing, fired event ids, semester history, finals scores). Don't save transient UI (walk animation, open panels, camera position) or the weather data (refetch it on load; the fallback still applies).
Shape: { version: 1, savedAt: ISO string, state }. Write a loadGame() that validates the version and basic shape; if it is missing, from another version, or corrupt, ignore it without crashing (and offer to start fresh).
Wrap every localStorage call in try/catch (private browsing and some embeds throw). If storage is unavailable, the game still plays; show a small "Saving unavailable" note once.
Title screen: Continue (shown only when a save exists, with a short summary such as "Fall: First Midterm, Day 6 · saved 2 min ago") and New Year. Starting a new year over an existing save asks for confirmation first.
In-game menu (pixel-style button in the HUD, also opened with Escape when no modal is open): Save & quit to title, Restart year (with confirmation), and a small "Saved ✓" indicator that briefly appears in the HUD after each autosave.
Transfer code so progress can move between browsers or devices with no account: the menu has "Copy save code" (the save JSON, base64 encoded, copied to the clipboard) and "Load save code" (a paste box that validates it before loading). No server, no login.
Reaching an ending clears nothing automatically; Play Again starts a new year (with the same overwrite confirmation).
Put all of this in src/state/save.js (serialize, deserialize/validate, read, write, clear, encode/decode transfer code), called from an effect in App.jsx. The reducer stays pure.
Endings (based on final stats, relationships, and memberships)
Dean's List (high Smarts)
Social Legend (high Mental Health, low Smarts)
Burnout (any stat bottomed out)
Joined Everything, Slept Never (in a club and Greek life, low Energy)
Balanced and Thriving (all stats reasonably high)

Which ending: check in this order and take the first match (thresholds live in rules.js for Phase 6 tuning): Burnout (any stat ≤ 10) → Joined Everything, Slept Never (in a club and a chapter, Energy < 40) → Balanced and Thriving (every stat ≥ 60) → Dean's List (Smarts ≥ 80) → Social Legend (Mental Health ≥ 70 and Smarts < 60) → otherwise whichever of Smarts or Mental Health is higher picks Dean's List or Social Legend.

The ending screen shows a stat recap, plus one epilogue line per NPC based on their relationship score (e.g. rooming together next year, drifted apart), a romance line if dating, and one line per club or chapter. Each NPC line shows their small portrait (the happy or upset frame, by score). Play Again button.

External APIs
Open-Meteo historical weather (primary)
Endpoint: https://archive-api.open-meteo.com/v1/archive
WashU coordinates: latitude=38.6488, longitude=-90.3108
Fetch the whole academic year in one request (e.g. 2025-08-15 to 2026-05-20), daily temperature_2m_max,precipitation_sum,snowfall_sum,weather_code, timezone=America/Chicago, temperature_unit=fahrenheit.
Cache the result in state; look up each in-game day by date.
Weather affects gameplay:
Rain or snow: outdoor actions (Mudd Field, outdoor club practices) cost extra Energy and give less benefit.
Warm and clear: Mudd Field gives bonus Mental Health.
Drives weather-triggered surprise events.
Show the day's real weather in the HUD and in the day transition card, with a short note that it's real St. Louis weather.
Must have a fallback: if the fetch fails or a date is missing, use neutral weather and the game still works.
Open Trivia DB (finals mini-game)
Endpoint: https://opentdb.com/api.php?amount=5&type=multiple&category=<id>
Use academic categories (e.g. 17 Science & Nature, 18 Computers, 19 Mathematics, 22 Geography, 23 History).
Responses are HTML-entity encoded; decode before displaying.
Check response_code (non-zero means failure). The API rate-limits to about one request per 5 seconds; fetch once per exam.
Fallback: a small local question bank in data/fallbackQuestions.js if the request fails.
Visual design direction
Distinctive, cohesive look: pixel art (3/4 top-down, like Stardew Valley), warm and slightly playful, not corporate. The art is already drawn; see Art assets below. Don't redraw or restyle it, and don't add art from other sources without asking.
Palette from WashU-like colors: deep red (around #a51417), forest green (around #2b5f3a), warm cream background, charcoal text (around #2a1c1e, the same as the sprites' outline). Define everything as CSS variables in one place. Pull UI accent colors from the sprites so UI and art match.
Do not use the official WashU logo, seal, or trademarks. Original art and wordmark only.
Pixel rendering rules:
Everything is drawn on a 16px tile grid. Scale the whole map by one whole-number factor (2× by default; 3× only if the viewport is wider than about 2400px). Never scale by fractions, and never scale individual sprites differently.
image-rendering: pixelated on every sprite and on the map canvas/container.
Position everything in map pixels × scale, rounded to integers.
Campus map: already laid out in src/data/mapLayout.js and src/data/mapPaths.js (generated; see the comments at the top of each). Don't redesign the layout; render it.
The map is 56×38 tiles (896×608 map px), north up, modeled on the real Danforth campus: Forest Park Pkwy along the top; the Village and Fraternity Row (Chapter House plus filler houses) in the northwest; Sumers and the track in the west; Mudd Field; Olin in the center with the DUC south of it facing Forsyth; Brookings Hall and its quad with a brick walk in the east; Forsyth Blvd across the middle with a crosswalk; the South 40 below (Your Room and Bear's Den on the clock plaza, with filler dorms); Wallace Dr and a wooded neighborhood to the southeast; Wydown Blvd along the bottom.
Render the GROUND tile grid (one character per tile, see TILE_TYPES) as the bottom layer: a <canvas> drawn once is best. The track in SCENERY is a flat decal drawn right above the ground. Then draw SCENERY, FILLER_BUILDINGS, BUILDINGS and the player as absolutely positioned elements sorted by bottom so lower things overlap higher things. Re-sort the player as it walks.
FILLER_BUILDINGS are decorative: no hover, no click, not focusable.
The Chapter House (interactiveWhen: "greekMember") is always drawn. Until the player joins, treat it exactly like a filler (no hover, no click, not focusable, no marker). After joining it becomes a normal location button.
Camera: at 2× the map (1792×1216) is bigger than the screen, so the map sits in a viewport with overflow: hidden and is moved with a CSS transform. The camera keeps the player centered (smoothly, with a little lag) and clamps to the map edges. Optional: click-drag (or touch-drag) to look around, snapping back to the player as soon as they move; a drag must not count as a building click. Optional polish: a "Campus view" toggle that shows the whole map at 1×.
STREET_LABELS are optional small pixel-font road names.
Each building is a real <button> wrapping its sprite with an aria-label. Hover and focus: the sprite lifts 1 map pixel, gets a 1px light outline (e.g. filter: drop-shadow in steps), and a pixel-styled name label appears above it. Cursor is a pointer.
A small bouncing marker (e.g. "!" bubble) shows on buildings with an NPC or obligation waiting today.
Sprite size is the anchor point reference: buildings are placed by their bottom-left corner; their door is at the bottom center.
Player: the sprite sheet animated with background-position steps (see Art assets), with its foot shadow built in.
UI chrome: pixel-style panels (1px charcoal border, 2px inset highlight, square corners or 2px stepped corners) built in CSS, not images. Stat and weather icons are the provided 16px PNGs shown at 2× in the HUD.
Location panel: slides in from the side; lists actions with their effects preview (small +/- icons per stat) and a small moon icon on late actions (with a tooltip: "Late night: you'll sleep less"). No durations. Club and chapter actions get a distinct badge.
Dialogue modal: portrait on one side, name plate, line of text, response buttons. Effects animate in after choosing. Same component for NPC encounters and surprise events.
Stat bars: animated fill transitions, color shifts as values drop, a brief floating "+8" / "−5" indicator when changed.
Day HUD (replaces the clock): date, the current slot shown as three labeled steps (Morning · Afternoon · Evening) with the current one highlighted and finished ones checked, the real weather icon and high, and a "Call it a night" button.
Time-of-day lighting: tint the map by slot with a full-screen overlay on the map only (not the UI): none in the Morning, a faint warm gold in the Afternoon, a soft dusky blue in the Evening with lamp posts given a small warm glow. Fade between slots over about 600 ms; with prefers-reduced-motion, switch instantly.
Typography: Pixelify Sans (Google Fonts) for headings, labels, and the HUD; a clean readable font for dialogue and longer text (e.g. VT323 at a large size, or a plain sans like Inter if VT323 reads poorly). Don't use Press Start 2P for body text.
Motion: smooth but quick (150 to 300 ms). Respect prefers-reduced-motion.
Responsive: must be playable on a laptop and look reasonable on a phone (same 2× map, tap a building to walk there since phones have no keyboard; panel becomes a bottom sheet).
Accessibility: buttons are real <button>s, buildings are keyboard-focusable, modals trap focus and close with Escape where appropriate, sufficient contrast, aria labels where needed.
Art assets

All art is in public/assets/ as 1× PNGs with transparent backgrounds. Load with `${import.meta.env.BASE_URL}assets/...`. art-source/ holds the Python scripts that drew them and generated the map data; it is not part of the site (don't import it, and exclude it from the build). To change the map layout, edit art-source/build_map.py and run python3 art-source/build_map.py from the project root (needs Pillow); it re-validates the paths and rewrites both map data files. Don't run it after hand-editing those files, or the edits are lost. art-source/dialogue/ is the source of the four dialogue data files (python3 build.py inside it regenerates them into out/); I edit the dialogue there, so treat the files in src/data/ as the copies to use.

Path	Size (px)	Notes
buildings/brookings.png	128×84	location mudd (Brookings Hall + Mudd Field in front of it)
buildings/olin.png	112×72	location olin
buildings/sumers.png	112×84	location sumers
buildings/bears_den.png	96×84	location bd
buildings/your_room.png	96×84	location room
buildings/village.png	112×80	location village
buildings/chapter_house.png	84×80	location chapter, clickable only after joining
buildings/duc.png	128×74	location duc
buildings/hall_a.png, hall_b.png, dorm.png, frat_house.png	64×50, 48×48, 64×50, 56×58	non-interactive filler buildings (already muted)
scenery/track.png	160×64	running track, flat ground decal
tiles/road.png, road_dash.png, crosswalk.png	16×16	roads (dashed center line along the bottom edge of road_dash)
tiles/grass.png, grass_flowers.png, field.png, path.png, brick.png, plaza.png, soil.png	16×16 each	seamless ground tiles. Use grass_flowers sparingly (about 1 in 10 grass tiles). field is the striped Mudd Field lawn.
scenery/tree.png, tree_fall.png	32×36	ground shadow included
scenery/pine.png	16×32	
scenery/lamp.png	16×32	
scenery/bench.png, bush.png, flowers.png	16×16	
sprites/player.png	48×96 sheet	16×24 frames. Rows top to bottom: down, left, right, up. Columns: stand, walk A, walk B. Walk loop: stand → A → stand → B at about 8 fps. Anchor at the feet (bottom center of the frame).
icons/smarts.png, energy.png, mental.png, physical.png	16×16	stat icons (book, bolt, heart, dumbbell)
icons/weather_sun.png, weather_cloud.png, weather_rain.png, weather_snow.png	16×16	map Open-Meteo weather codes to these four
portraits/<id>.png	192×64 sheet	One per NPC id: roommate, ra, friend_m (Luke), friend_f (Poppy), professor, lead_business, lead_premed, lead_humanities, lead_engineering, big_frat, big_sorority. Three 64×64 frames: neutral, happy, upset, each with its own background. Show at 2× (128×128) in the dialogue modal with background-position.
npcs/<id>.png	48×96 sheet	Full-body map sprite for each named NPC, same ids as the portraits (roommate, ra, friend_m, friend_f, professor, lead_business, lead_premed, lead_humanities, lead_engineering, big_frat, big_sorority). Same layout as sprites/player.png: 16×24 frames, rows down/left/right/up, columns stand/walk A/walk B, feet anchored at bottom center. Each matches its portrait's look.
students/student_01.png … student_12.png	48×96 sheet	Generic, non-interactive students for crowd life. Same layout as the player sheet.

Portrait expressions: show neutral while the NPC's line is up. After the player chooses, switch to happy if that choice raised the relationship, upset if it lowered it, and stay neutral if it didn't change it. Map NPC ids to portrait files in data/npcs.js (portrait: "friend_m" for Luke, etc.). Surprise events use the stat or weather icon instead of a portrait.

File structure
src/
  main.jsx
  App.jsx
  state/
    gameReducer.js      pure reducer + initial state
    selectors.js        derived values (GPA, ending, available actions, today's encounter)
    save.js             autosave, load/validate, transfer codes
  data/
    locations.js
    mapLayout.js        (provided) tile grid + positions of buildings and scenery
    mapPaths.js         (provided) waypoint graph + findRoute() for click/tap auto-walk and wandering students
    calendar.js
    npcs.js
    encounters.js
    surpriseEvents.js
    clubs.js            clubs and Greek org definitions
    endings.js
    fallbackQuestions.js
  api/
    weather.js          fetch + fallback + lookup by date
    trivia.js           fetch + decode + fallback
  components/
    TitleScreen.jsx     Continue / New Year
    GameMenu.jsx        Save & quit, Restart, save code
    CampusMap.jsx       tile ground + sorted buildings/scenery
    PlayerToken.jsx     animated player sprite
    LocationPanel.jsx
    StatBars.jsx
    DayHUD.jsx          date, Morning · Afternoon · Evening, weather, Call it a night
    TodayList.jsx       Today panel: people who want to talk, obligations, today's special
    OffscreenArrows.jsx edge-of-screen arrows to people and obligations
    DialogueModal.jsx   NPC encounters and surprise events
    MapPeople.jsx       named NPC sprites by doors + wandering ambient students
    Portrait.jsx        NPC portrait from its sheet (neutral/happy/upset)
    DayTransition.jsx
    FinalsGame.jsx
    SemesterReport.jsx
    Ending.jsx
  styles/
    variables.css
    global.css
    (one CSS file per component is fine)

All content lives in data/, so adding encounters, events, or actions never requires touching components.

Phases

Phase 1: Foundation and deploy (Saturday) Vite + React scaffold, GitHub Actions Pages workflow, base configured, title and meta description in index.html, favicon, CSS variables. Reducer with initial state and stat bars rendering. Push and deploy. If the repo's Pages source isn't set to "GitHub Actions" yet, tell me exactly where to change it (Settings → Pages), since I have to do that step myself. Confirm the live URL loads with no console errors before stopping.

Phase 2: Core loop and movement (Sunday) Render the provided campus map (mapLayout.js + art) with the following camera, WASD/arrow-key movement with collision and the "E Enter" door prompt, click/tap auto-walk along findRoute() as the fallback, all 7 buildings enterable (Chapter House stays non-interactive), walk cycle, location panel, actions with effects, three time slots per day, end of day, sleep and nightly drain, advance to the next calendar day. One full day playable end to end.

Phase 3: Story systems (Sunday into Monday) Full calendar, NPCs and portraits, dialogue modal, scheduled encounters with relationships, surprise event pool, stat interactions, weather API integrated into gameplay and weather events, day transition cards. Named NPC sprites beside doors with "!" bubbles when an encounter is waiting, the "E Talk" prompt, encounters started by talking (and by entering that building), barks by relationship tier in speech bubbles, click/tap to talk; ambient students wandering the paths. The Today list with Today-only specials and off-screen arrows.

Phase 4: Clubs, Greek life, finals, endings (Monday) Club Fair and clubs (actions, obligations, standing, NPC), recruitment storyline and Chapter House, finals mini-game with Open Trivia DB, semester reports, endings with epilogue lines, title screen with Continue, saving (autosave, in-game menu, transfer code; see "Saving progress"), Play Again. Test saving by reloading mid-day, mid-semester, and after each semester report.

Phase 5: Polish (Tuesday) Animations, hover and focus states, floating stat change indicators, panel and modal transitions, walking and collision feel (no snagging on corners), door prompt polish, map markers, mobile layout, reduced-motion support, visual consistency pass, empty and error states.

Phase 6: Ship (Wednesday, submit by afternoon) Balancing (playthrough should take 10 to 15 minutes, every ending reachable, every encounter reachable on some path; tune numbers only, never the written text), test the deployed site, run HTML through the W3C validator, check console for errors, final README describing the project and both APIs.

Rules
English only.
No login, no email collection, no forms that collect personal info.
No embedded widgets (maps, video) as substitutes for real interactivity.
Saving is required (see "Saving progress"), but the game must still run if localStorage is unavailable. From Phase 1 on, keep everything in game state plain serializable data (no functions, class instances, Dates, Maps or Sets) so saving is a simple JSON.stringify.
Keep the reducer pure and testable; no side effects in it. Randomness (surprise event rolls, event selection) happens outside the reducer and is passed in through the action payload.
If behind schedule, cut in this order: sound, the save transfer code (keep autosave and Continue), the finals mini-game (auto-resolve instead), extra surprise events, clubs down to 2 options, extra actions per location. Never cut Phase 5 polish.