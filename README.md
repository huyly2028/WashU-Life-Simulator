# Freshman Year at WashU

A pixel-art life sim where you walk the Danforth campus through 24 days of freshman year at Washington University in St. Louis. You juggle classes, friends, a club, Greek life and sleep, under the real St. Louis weather for every date.

**Play it:** https://huyly2028.github.io/WashU-Life-Simulator/

It runs in any modern browser on a laptop or phone, with no install and no account. Your progress saves automatically.

| | |
|---|---|
| ![Title screen: Brookings Hall on the horizon, the cast standing on the brick walk](docs/screenshots/title.png) | ![The campus map: HUD, stat bars, the Today list and students walking the South 40](docs/screenshots/map.png) |
| ![A conversation with Luke at Bear's Den, with his reply and the revealed stat change](docs/screenshots/dialogue.png) | ![The Balanced and Thriving ending with final stats and an epilogue line for every character](docs/screenshots/ending.png) |

## How to play

### Controls

| | Keyboard | Mouse / touch |
|---|---|---|
| Walk | WASD or arrow keys (hold Shift to run) | Click or tap a building to walk there |
| Enter a building / talk to someone | E, Enter or Space when the prompt appears | Click or tap the building or person |
| Pick a response | 1 to 5 | Click the response |
| Answer an exam question | 1 to 4 | Click the answer |
| Show or hide the Today list | J | Click its header |
| Menu (save & quit, restart, save code) | Escape | Menu button in the HUD |

### A day

Each day has three time slots: **Morning, Afternoon, Evening**. Walking costs no time, and neither does talking to people. Every action you pick inside a building (study at Olin, a party at the Village, a nap in your room) uses one slot. After the third, the day ends and you sleep.

- **Late nights** (parties, late-night food, cramming) mean less sleep. If you **Call it a night** early, you sleep a little more.
- Every action shows its effects before you choose. Conversations don't: you find out what a response did after you say it.
- The **Today** list shows who wants to talk, any required club or chapter events, and a one-time **★ Today only** special (Ted Drewes, the Arch, Thurtene, and more).

### Stats

Four stats run from 0 to 100: **Smarts, Energy, Mental Health and Physical Health**. Every night takes a little from each, and gains get smaller once a stat is above 75, so you can't keep everything maxed. Stats also affect each other:

- Studying with under 20 Energy gives half the Smarts.
- Mental Health under 25 triggers burnout.
- Physical Health under 25 means you get sick and lose the day.

### People, clubs and Greek life

- **Recurring characters:** you have a roommate (Huy), an RA (Jordan), two friends (Luke and Poppy) and a professor (Prof. Hargrove). Each one keeps a hidden opinion of you, which changes what they say, what they unlock and how their story ends. Luke and Poppy can ask you out on Valentine's Day.
- **Club Fair (fall):** join one of four clubs, each with its own leader, meetings, required events and standing.
- **Recruitment (spring):** rush a fraternity or sorority, or skip it. If you get a bid and accept it, the Chapter House on Fraternity Row opens to you.
- **Finals:** each semester ends with an exam and a report card with your GPA.

### Endings

The year ends one of five ways. The game checks your final stats in this order and takes the first match:

1. **Burnout:** any stat at 10 or below.
2. **Joined Everything, Slept Never:** in a club and a chapter, with Energy under 60.
3. **Balanced and Thriving:** every stat at 60 or above.
4. **Dean's List:** Smarts at 80 or above.
5. **Social Legend:** Mental Health at 70 or above with Smarts under 60.

If none of these match, the higher of Smarts and Mental Health picks between Dean's List and Social Legend. The ending screen also gives every character an epilogue line based on how the year went between you.

## Features

- **Campus:** a hand-drawn pixel-art campus modeled on the real Danforth campus, with a camera that follows you.
- **Movement:** collision with walls (you can walk behind roofs), and click/tap auto-walk along the paths so the game also plays on phones.
- **Characters:** 11 named characters on the map with portraits, three expressions, speech-bubble one-liners by relationship, and 72 written conversations.
- **Crowds:** ambient students wander the paths, thinner in the evening and on breaks and busier on event days.
- **Surprises:** 18 surprise events, including fire alarms, free food, and weather that really happened.
- **Lighting:** the map changes with the time of day, with warm afternoons and lit lamps in the evening.
- **Reports:** semester report cards with a GPA, and five endings, each with per-character epilogues.
- **Saving:** autosave after every choice, Continue from the title screen, and a copyable save code to move a game to another browser or device without an account.
- **Accessibility:** keyboard play throughout, focus-trapped dialogs, reduced-motion support, and a 0-violation axe-core accessibility scan.

## External APIs

### Open-Meteo historical weather

[Open-Meteo's archive API](https://open-meteo.com/en/docs/historical-weather-api) is called once at load for the whole 2025–26 academic year: daily high temperature, precipitation, snowfall and weather code at WashU's coordinates (38.6488, −90.3108). Every in-game day has a real date, and that date's real weather:

- **Shown:** the HUD and the morning card show the day's weather icon and high, labeled as real St. Louis weather.
- **Outdoor actions:** at Mudd Field, rain or snow costs 4 extra Energy and halves the benefit, while a warm, clear day (65 °F or warmer, dry, clear skies) adds 4 Mental Health.
- **Weather events:** these only fire on days that really had that weather:
  - a **snow day** that cancels classes
  - getting **soaked** walking to class in heavy rain
  - a **perfect day** on Mudd Field in a warm spring afternoon
  - a **cold snap** at 25 °F or below

In the real 2025–26 data, Recruitment Day 1 and Bid Day had snow, and Valentine's Day, WILD and spring finals were rainy.

If the request fails, every day is a neutral "mild, ordinary day" and the game plays the same, with a short note saying so.

### Open Trivia DB

The finals mini-game asks [Open Trivia DB](https://opentdb.com/) for 5 multiple-choice questions from a random academic category (Science & Nature, Computers, Mathematics, Geography or History). There's one request per exam, and the HTML entities in the questions are decoded before display. Your stats set the difficulty:

- **Energy** sets the time per question: 8 seconds, plus 0.12 s per point of Energy (about 15 s at 60).
- **Smarts** crosses out a wrong answer on one question for every 25 points of Smarts.
- **The score** is 40% of that semester's GPA. The other 60% is your average Smarts over the semester.
- **"Just take the exam"** skips the quiz and scores it from Smarts.

If the API returns an error, or a non-zero `response_code` (it rate-limits to one request every 5 seconds), the exam uses a built-in bank of 23 questions instead.

## Tech stack

- **[React 19](https://react.dev/) + [Vite 7](https://vite.dev/)**, plain JavaScript. React and React DOM are the only runtime dependencies.
- **Plain CSS** with custom properties for the whole palette, type scale and motion. No CSS framework or component library.
- **Game state:** one `useReducer` with a pure reducer. Randomness (event rolls, picks) happens outside it and comes in on the action.
- **Rendering:**
  - The ground is drawn once to a `<canvas>`. Buildings, scenery and characters are absolutely positioned and sorted by their feet.
  - Everything scales by a whole number with `image-rendering: pixelated`.
  - One `requestAnimationFrame` loop moves the player, the camera and the crowd.
- **Saving:** `localStorage`, versioned and validated on load.
- **Deploy:** GitHub Actions builds and publishes to GitHub Pages on every push to `main`.

To run it locally:

```sh
npm install
npm run dev      # http://localhost:5173/WashU-Life-Simulator/
npm run build    # production build in dist/
```

## Project structure

```
index.html              page shell, meta and link-preview tags, font preloads
public/
  assets/               all pixel art (1x PNGs): buildings, tiles, scenery,
                        sprites, NPCs, portraits, students, icons
  og-image.png          link-preview image
src/
  main.jsx, App.jsx     entry point; App wires state, screens, saving and APIs
  state/
    gameReducer.js      the pure reducer and the initial state
    selectors.js        derived values: available actions, GPA, ending, Today list
    story.js            encounters, relationships, barks, epilogues
    orgs.js             clubs and the chapter: standing, obligations, perks
    events.js           surprise-event eligibility and the roll
    save.js             autosave, load/validate, transfer codes
  data/                 all content and tuning: locations, calendar, NPCs,
                        encounters, surprise events, clubs, endings,
                        fallback questions, map layout and paths, rules.js
  api/
    weather.js          Open-Meteo fetch, fallback, weather by date
    trivia.js           Open Trivia DB fetch, decoding, fallback
  game/                 movement, collision, camera, auto-walk, crowd logic
  components/           one React component per piece of UI (map, HUD,
                        panels, dialogue, finals, reports, ending, title)
  hooks/                focus trap, element size, reduced motion
  styles/               variables.css (design tokens) + one CSS file per component
  fonts/                Pixelify Sans and VT323 (self-hosted)
art-source/             Python scripts that drew the art and generate the map
                        data (not part of the site)
docs/screenshots/       images for this README
```

All content lives in `src/data/`, so adding an encounter, an event or an action never means touching a component.

## Credits

- **Art:** all pixel art is original and was generated with Claude via the Python scripts in `art-source/`. That covers the campus, buildings, characters, portraits and icons.
- **Writing and data:** the dialogue, the campus map, and the character data were written with Claude from my direction.
- **Fonts:** [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) and [VT323](https://fonts.google.com/specimen/VT323), from Google Fonts (SIL Open Font License).
- **Weather data:** from [Open-Meteo](https://open-meteo.com/) (CC BY 4.0).
- **Quiz questions:** from [Open Trivia DB](https://opentdb.com/) (CC BY-SA 4.0).
- **Disclaimer:** this is a student project and isn't affiliated with Washington University in St. Louis. It uses no official logos, seals or trademarks.

## How this was made

The concept, game design, characters, and creative direction are mine: a WashU freshman year built around real campus places, St. Louis spots, and characters based on my friends (with their permission). I planned the project in a design document (CLAUDE.md, included in this repo) and built it phase by phase with Claude Code (Claude Opus 5.5), reviewing, play-testing, and revising each part. The pixel art (drawn by the Python scripts in art-source/), the campus map layout, and most of the dialogue were generated with Claude from my reference photos, descriptions, and direction, then revised to fit the game. Live data comes from the Open-Meteo historical weather API and the Open Trivia DB API.
