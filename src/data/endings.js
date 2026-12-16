// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Generated from the dialogue script. Placeholder-free: this is the real game text.
export const ENDINGS = {
  "deans-list": {
    "title": "Dean's List",
    "text": "You finished freshman year at the top of the class. Your GPA is framed on your parents' fridge. You know Olin's quietest corners better than anyone. Next year, maybe try sleeping. Just a little."
  },
  "social-legend": {
    "title": "Social Legend",
    "text": "Everyone on campus knows your name. You've been to every event, every party, and every late-night Bear's Den run. Your GPA is... present. But you wouldn't trade this year for anything."
  },
  "burnout": {
    "title": "Burnout",
    "text": "You gave freshman year everything, and then you ran out. It's okay. Everybody runs out sometimes. Take the summer. Rest. Call your people. Next year starts whenever you're ready."
  },
  "joined-everything": {
    "title": "Joined Everything, Slept Never",
    "text": "Club meetings, chapter events, volunteer shifts, a case competition, and a robot named Kevin. You did it all. You also slept roughly four hours a night. Your calendar is a work of art. Your bed misses you."
  },
  "balanced": {
    "title": "Balanced and Thriving",
    "text": "Good grades, good friends, and a good night's sleep (most nights). You figured out the thing nobody tells you about college: you don't have to choose. Freshman year: complete. You crushed it."
  }
};

export const DAY_FLAVOR = {
  "move-in": "Your parents cried. You almost cried. The South 40 smells like fresh paint and nervous energy.",
  "first-day": "You got lost twice on the way to your first class. Everyone did. Nobody admits it.",
  "club-fair": "Mudd Field is covered in folding tables and free stickers. Every club wants you. Choose wisely.",
  "labor-day": "No classes! The whole campus is either asleep or at the Village.",
  "regular-fall": "Just a regular Wednesday. The leaves are starting to turn. You're starting to get the hang of this.",
  "first-midterm": "Midterm season. Olin is full. Bear's Den is full. Everyone's eyes are full of fear.",
  "fall-break": "A long weekend. Half the floor went home. The other half is sleeping until 2 PM.",
  "halloween": "Every person on campus is a cat, a cowboy, or a costume that requires explaining.",
  "second-midterm": "Round two. You know what you're doing this time. Mostly.",
  "thanksgiving": "The South 40 is a ghost town. Bear's Den is closed. It's very, very quiet.",
  "last-day-classes": "Last day of classes. Everyone is celebrating and panicking at the same time.",
  "fall-finals": "Finals week. Olin is open 24 hours, and somehow that feels like a threat.",
  "last-final": "Your last final is done. Winter break is calling. Answer it.",
  "spring-first-day": "Welcome back! It's freezing, everyone has new resolutions, and none of them will survive February.",
  "recruitment-1": "Recruitment week. Frat Row is buzzing. Everyone is wearing their nicest outfit.",
  "recruitment-2": "Day two of recruitment. The small talk is getting smaller. The nerves are getting bigger.",
  "bid-day": "Bid Day. The whole campus can hear the screaming from Frat Row.",
  "valentines": "Valentine's Day. Somebody left paper hearts on every door in the dorm. Who? Nobody knows.",
  "spring-midterm": "Spring midterms. The weather's getting nicer, which makes studying so much harder.",
  "spring-break": "Spring break. Half the campus is on a beach. The other half is in Olin. You know which half you are.",
  "thurtene": "Thurtene Carnival! The oldest student-run carnival in the country. Rides, funnel cake, and questionable decisions.",
  "wild": "WILD! The stage is up on Brookings Quad, and so is everyone's energy.",
  "spring-finals": "The last finals of freshman year. You can see the finish line.",
  "last-day": "The last day of freshman year. Boxes everywhere. Hugs everywhere. Where did the year go?"
};

export const DAY_SPECIALS = [
  {
    "day": "move-in",
    "location": "room",
    "label": "Decorate your side of the room",
    "line": "[Your side of the room is a bare mattress and four cardboard boxes. Time to make it yours.]",
    "choices": [
      {
        "text": "[String up fairy lights]",
        "effects": {
          "mental": 8
        },
        "relationship": {},
        "reply": "[The room glows. It finally feels like somewhere you live.]"
      },
      {
        "text": "[Cover the wall in posters and photos from home]",
        "effects": {
          "mental": 6,
          "energy": 2
        },
        "relationship": {},
        "reply": "[Your friends from home smile at you from the wall. It helps more than you expected.]"
      },
      {
        "text": "[Get a plant of your own]",
        "effects": {
          "mental": 7
        },
        "relationship": {},
        "reply": "[You name it. You will water it. That's the difference between you and Gerald's owner.]"
      }
    ],
    "icon": "mental"
  },
  {
    "day": "first-day",
    "location": "village",
    "label": "Walk to the Delmar Loop for dinner",
    "line": "[Your whole floor decides to walk to the Delmar Loop for the first real dinner of college. Neon signs, music, the Walk of Fame stars on the sidewalk.]",
    "choices": [
      {
        "text": "[Get toasted ravioli. When in St. Louis.]",
        "effects": {
          "energy": 6,
          "mental": 5
        },
        "relationship": {},
        "reply": "[It's fried pasta. It shouldn't be this good. It is this good.]"
      },
      {
        "text": "[Find your favorite famous St. Louisan's star on the sidewalk]",
        "effects": {
          "mental": 8,
          "physical": 2
        },
        "relationship": {},
        "reply": "[You take a photo with a star for someone you'd never heard of until five minutes ago. Worth it.]"
      }
    ],
    "icon": "mental",
    "time": "evening"
  },
  {
    "day": "club-fair",
    "location": "mudd",
    "label": "Collect every free thing at the Club Fair",
    "line": "[A challenge: get one free item from every single table at the Club Fair.]",
    "choices": [
      {
        "text": "[Go for it. All of them.]",
        "effects": {
          "mental": 9,
          "energy": -4
        },
        "relationship": {},
        "reply": "[You leave with 22 stickers, 6 pens, 4 T-shirts, a frisbee, and a stress ball shaped like a brain.]"
      },
      {
        "text": "[Actually talk to people at each table]",
        "effects": {
          "mental": 6,
          "smarts": 3
        },
        "relationship": {},
        "reply": "[You get less free stuff and way more phone numbers. You're invited to four events.]"
      }
    ],
    "icon": "mental",
    "time": [
      "morning",
      "afternoon"
    ]
  },
  {
    "day": "labor-day",
    "location": "mudd",
    "label": "Picnic in Forest Park",
    "line": "[Forest Park is right across the street, and it's bigger than Central Park. You bring a blanket and whatever Bear's Den let you take.]",
    "choices": [
      {
        "text": "[Lie by the Grand Basin and watch the fountains]",
        "effects": {
          "mental": 8,
          "energy": 5
        },
        "relationship": {},
        "reply": "[The best nap of the semester happens on a park blanket.]"
      },
      {
        "text": "[Rent a bike and loop the whole park]",
        "effects": {
          "physical": 9,
          "mental": 4,
          "energy": -4
        },
        "relationship": {},
        "reply": "[Six miles, one wrong turn, and a really good view of the art museum.]"
      }
    ],
    "icon": "mental",
    "time": "afternoon"
  },
  {
    "day": "regular-fall",
    "location": "room",
    "label": "Ted Drewes frozen custard run",
    "line": "[Someone on the floor has a car and announces a Ted Drewes run. Eight people somehow fit in it. Ted Drewes is a St. Louis legend: frozen custard so thick they hand it to you upside down.]",
    "choices": [
      {
        "text": "[Order a concrete and flip it upside down]",
        "effects": {
          "mental": 9,
          "energy": 4
        },
        "relationship": {},
        "reply": "[It doesn't fall. It's a miracle of physics and dairy.]"
      },
      {
        "text": "[Get the biggest size they have]",
        "effects": {
          "mental": 7,
          "energy": 6,
          "physical": -3
        },
        "relationship": {},
        "reply": "[You finish it. You are no longer a person. You are a custard.]"
      }
    ],
    "icon": "mental",
    "time": "evening"
  },
  {
    "day": "first-midterm",
    "location": "olin",
    "label": "Pull an all-nighter in Olin's 24-hour room",
    "line": "[It's the night before the midterm. Olin's 24-hour room is packed with people in hoodies, eating vending machine snacks and quietly panicking together.]",
    "choices": [
      {
        "text": "[Study until the sun comes up]",
        "effects": {
          "smarts": 14,
          "energy": -14
        },
        "relationship": {},
        "reply": "[You watch the sunrise through the Olin windows. You know everything. You feel nothing.]"
      },
      {
        "text": "[Study until 1 AM, then go to bed like a reasonable person]",
        "effects": {
          "smarts": 9,
          "energy": -5
        },
        "relationship": {},
        "reply": "[Solid progress and actual sleep. Future you is grateful.]"
      }
    ],
    "icon": "smarts",
    "time": "evening",
    "late": true
  },
  {
    "day": "fall-break",
    "location": "room",
    "label": "Day trip to the Gateway Arch",
    "line": "[It's fall break, and you've been in St. Louis for two months without seeing the Arch. Your floor takes the MetroLink downtown.]",
    "choices": [
      {
        "text": "[Ride the tiny tram pod to the top]",
        "effects": {
          "mental": 10,
          "energy": -4
        },
        "relationship": {},
        "reply": "[The tram pod is the size of a dryer. Five strangers, knees touching, 630 feet up. The view is unbelievable.]"
      },
      {
        "text": "[Stay on the ground and take the classic photo]",
        "effects": {
          "mental": 8,
          "physical": 2
        },
        "relationship": {},
        "reply": "[You do the photo where you're 'holding up' the Arch. Everyone does it. You do it better.]"
      }
    ],
    "icon": "mental",
    "time": [
      "morning",
      "afternoon"
    ]
  },
  {
    "day": "halloween",
    "location": "village",
    "label": "Village haunted house",
    "line": "[The Village common room has been turned into a haunted house. Jordan is wearing a sheet with eyeholes and is clearly the scariest thing in there.]",
    "choices": [
      {
        "text": "[Go in first]",
        "effects": {
          "mental": 9,
          "energy": -3
        },
        "relationship": {},
        "reply": "[You scream four times. Two of them were at Jordan.]"
      },
      {
        "text": "[Go in holding hands with three strangers]",
        "effects": {
          "mental": 8
        },
        "relationship": {},
        "reply": "[You leave the haunted house with three new friends. Fear bonds.]"
      },
      {
        "text": "[Help scare people instead]",
        "effects": {
          "mental": 10,
          "energy": -5
        },
        "relationship": {},
        "reply": "[You hide behind the couch and grab ankles. You are a natural.]"
      }
    ],
    "icon": "mental",
    "time": "evening",
    "late": true
  },
  {
    "day": "second-midterm",
    "location": "mudd",
    "label": "Cider and donuts on the quad",
    "line": "[The first cold morning of the year. Someone set up a table on Brookings Quad with hot apple cider and fresh donuts, and the leaves are fully orange.]",
    "choices": [
      {
        "text": "[Take a cider and walk the quad slowly]",
        "effects": {
          "mental": 9,
          "energy": 3
        },
        "relationship": {},
        "reply": "[It's the most autumn moment of your entire life. You take nine photos of a single tree.]"
      },
      {
        "text": "[Take three donuts back to your study group]",
        "effects": {
          "smarts": 4,
          "mental": 5,
          "energy": 3
        },
        "relationship": {},
        "reply": "[You are now the hero of your study group. Studying goes way better.]"
      }
    ],
    "icon": "mental",
    "time": [
      "morning",
      "afternoon"
    ]
  },
  {
    "day": "thanksgiving",
    "location": "village",
    "label": "Friendsgiving potluck",
    "line": "[The handful of people still on campus pool everything they have for a Friendsgiving in the Village common room. Someone made a turkey in a rice cooker. Nobody asks how.]",
    "choices": [
      {
        "text": "[Bring the one dish you know how to make]",
        "effects": {
          "mental": 10,
          "energy": 4
        },
        "relationship": {},
        "reply": "[It's boxed mac and cheese. It's the first thing gone. You're a legend.]"
      },
      {
        "text": "[Go around the table and say what you're thankful for]",
        "effects": {
          "mental": 12
        },
        "relationship": {},
        "reply": "[Everyone gets weirdly emotional. Someone cries. It was you. It's fine.]"
      }
    ],
    "icon": "mental",
    "time": "evening"
  },
  {
    "day": "last-day-classes",
    "location": "village",
    "label": "Last-day-of-classes dinner on the Loop",
    "line": "[No more classes this semester. Your friends drag you down the Delmar Loop to celebrate before finals ruin everyone.]",
    "choices": [
      {
        "text": "[Order dessert first]",
        "effects": {
          "mental": 9,
          "energy": 3
        },
        "relationship": {},
        "reply": "[Life is short. Finals are long. Dessert first.]"
      },
      {
        "text": "[Make everyone go around and say their worst moment of the semester]",
        "effects": {
          "mental": 10,
          "energy": -2
        },
        "relationship": {},
        "reply": "[It turns into a two-hour storytelling session. The laughter is worth any grade.]"
      }
    ],
    "icon": "mental",
    "time": "evening"
  },
  {
    "day": "fall-finals",
    "location": "bd",
    "label": "Late-night pancake study break",
    "line": "[It's 10 PM during finals, and Bear's Den is serving free pancakes to anyone still awake. That's everyone.]",
    "choices": [
      {
        "text": "[Eat a stack taller than your will to live]",
        "effects": {
          "energy": 8,
          "mental": 5
        },
        "relationship": {},
        "reply": "[Carbs: the only thing that understands you during finals.]"
      },
      {
        "text": "[Study at the table while you eat]",
        "effects": {
          "smarts": 6,
          "energy": 5
        },
        "relationship": {},
        "reply": "[Syrup gets on your notes. You learn anyway. Multitasking.]"
      }
    ],
    "icon": "mental",
    "time": "evening",
    "late": true
  },
  {
    "day": "last-final",
    "location": "mudd",
    "label": "Ice skating at Steinberg Rink",
    "line": "[Finals are over. Your friends head to the outdoor ice rink in Forest Park to celebrate. The rink has string lights and hot chocolate.]",
    "choices": [
      {
        "text": "[Skate like you know what you're doing]",
        "effects": {
          "mental": 10,
          "physical": 4,
          "energy": -3
        },
        "relationship": {},
        "reply": "[You do not know what you're doing. You fall three times. You laugh every time.]"
      },
      {
        "text": "[Hold the wall the entire time]",
        "effects": {
          "mental": 8,
          "energy": 3
        },
        "relationship": {},
        "reply": "[You and the wall have a beautiful relationship. Hot chocolate after.]"
      }
    ],
    "icon": "mental",
    "time": [
      "afternoon",
      "evening"
    ]
  },
  {
    "day": "spring-first-day",
    "location": "mudd",
    "label": "Free day at the Saint Louis Zoo",
    "line": "[The Saint Louis Zoo is in Forest Park, it's one of the best in the country, and it's completely free. New semester, new tradition.]",
    "choices": [
      {
        "text": "[Spend an hour at the penguins]",
        "effects": {
          "mental": 10,
          "energy": -2
        },
        "relationship": {},
        "reply": "[A penguin waddles straight at the glass and stares at you. You've been chosen.]"
      },
      {
        "text": "[Find the hippos. All of them.]",
        "effects": {
          "mental": 9,
          "physical": 3,
          "energy": -3
        },
        "relationship": {},
        "reply": "[You find two hippos. One yawns. It's the most powerful thing you've ever witnessed.]"
      }
    ],
    "icon": "mental",
    "time": [
      "morning",
      "afternoon"
    ]
  },
  {
    "day": "recruitment-1",
    "location": "room",
    "label": "Explore the City Museum",
    "line": "[The City Museum is a giant old shoe factory turned into a playground for adults: tunnels, slides, a bus hanging off the roof, a ten-story slide. You take the Metro downtown.]",
    "choices": [
      {
        "text": "[Go down the ten-story slide]",
        "effects": {
          "mental": 10,
          "physical": 3,
          "energy": -4
        },
        "relationship": {},
        "reply": "[You scream the entire ten stories. You immediately go again.]"
      },
      {
        "text": "[Crawl through every tunnel you can find]",
        "effects": {
          "mental": 9,
          "physical": 5,
          "energy": -5
        },
        "relationship": {},
        "reply": "[You get lost for an hour inside a metal slinky. Best hour of the semester.]"
      }
    ],
    "icon": "mental",
    "time": [
      "morning",
      "afternoon"
    ]
  },
  {
    "day": "recruitment-2",
    "location": "duc",
    "label": "Trivia night at the DUC",
    "line": "[Trivia night in Tisch Commons. Your team name is 'Quiz Khalifa.' The prize is a pizza.]",
    "choices": [
      {
        "text": "[Go all in on the history round]",
        "effects": {
          "smarts": 5,
          "mental": 7
        },
        "relationship": {},
        "reply": "[You know way too much about the Louisiana Purchase. You win the round. Your team chants your name.]"
      },
      {
        "text": "[Take charge of the music round]",
        "effects": {
          "mental": 9
        },
        "relationship": {},
        "reply": "[You lose the music round. Badly. But you sing along to every song.]"
      }
    ],
    "icon": "smarts",
    "time": "evening"
  },
  {
    "day": "bid-day",
    "location": "duc",
    "label": "Watch Bid Day from the DUC with popcorn",
    "line": "[Bid Day. Frat Row is screaming. You and a few friends grab the window seats at the DUC with popcorn to watch the chaos.]",
    "choices": [
      {
        "text": "[Narrate it like a nature documentary]",
        "effects": {
          "mental": 10
        },
        "relationship": {},
        "reply": "[\"And here we see the freshman, receiving its first matching T-shirt.\" Your friends cry laughing.]"
      },
      {
        "text": "[Wander over and cheer for everyone]",
        "effects": {
          "mental": 8,
          "physical": 2
        },
        "relationship": {},
        "reply": "[You don't know anyone, but you high-five forty people. Everyone's happy. You're happy.]"
      }
    ],
    "icon": "mental",
    "time": [
      "afternoon",
      "evening"
    ]
  },
  {
    "day": "valentines",
    "location": "room",
    "label": "Make anonymous valentines for the whole floor",
    "line": "[You have a stack of red paper, scissors, and a mission: a valentine under every door on the floor.]",
    "choices": [
      {
        "text": "[Write a specific compliment for each person]",
        "effects": {
          "mental": 11,
          "energy": -3
        },
        "relationship": {},
        "reply": "[By lunchtime, the whole floor is trying to figure out who did it. You'll never tell.]"
      },
      {
        "text": "[Write the worst puns you can think of]",
        "effects": {
          "mental": 10
        },
        "relationship": {},
        "reply": "[\"You're one in a melon.\" Somebody tapes theirs to the bathroom mirror.]"
      }
    ],
    "icon": "mental",
    "time": [
      "morning",
      "afternoon"
    ]
  },
  {
    "day": "spring-midterm",
    "location": "olin",
    "label": "Therapy dogs in Olin",
    "line": "[There are therapy dogs in Olin today. There is a golden retriever named Biscuit (not the cat from the flyers; a different Biscuit). There is a line. You get in the line.]",
    "choices": [
      {
        "text": "[Pet Biscuit for the maximum allowed time]",
        "effects": {
          "mental": 14
        },
        "relationship": {},
        "reply": "[Biscuit leans her whole body against you. Every midterm worry leaves your body at once.]"
      },
      {
        "text": "[Get in the line three times]",
        "effects": {
          "mental": 12,
          "energy": 2
        },
        "relationship": {},
        "reply": "[The volunteer recognizes you the third time. She lets it slide. Biscuit doesn't mind.]"
      }
    ],
    "icon": "mental",
    "time": "afternoon"
  },
  {
    "day": "spring-break",
    "location": "mudd",
    "label": "Paddle boats in Forest Park",
    "line": "[Spring break. Half the campus left, and the other half discovered that you can rent paddle boats at the Forest Park Boathouse.]",
    "choices": [
      {
        "text": "[Race another paddle boat]",
        "effects": {
          "physical": 7,
          "mental": 7,
          "energy": -4
        },
        "relationship": {},
        "reply": "[You lose to a family of four, including a toddler. You'll be thinking about it for a while.]"
      },
      {
        "text": "[Paddle slowly and just float]",
        "effects": {
          "mental": 11,
          "energy": 4
        },
        "relationship": {},
        "reply": "[Sunshine, water, quiet. The first truly relaxed afternoon in months.]"
      }
    ],
    "icon": "mental",
    "time": "afternoon"
  },
  {
    "day": "thurtene",
    "location": "mudd",
    "label": "Thurtene Carnival",
    "line": "[Thurtene is the oldest student-run carnival in the country, and it's on campus. Rides, games, and a smell of funnel cake you can detect from the South 40.]",
    "choices": [
      {
        "text": "[Ride the Ferris wheel at sunset]",
        "effects": {
          "mental": 11
        },
        "relationship": {},
        "reply": "[From the top you can see all of campus, Brookings' towers, and the city lights coming on.]"
      },
      {
        "text": "[Win something at a carnival game]",
        "effects": {
          "mental": 10,
          "energy": -2
        },
        "relationship": {},
        "reply": "[It takes nine tries and twelve dollars. You win a small, deeply ugly stuffed frog. You love him.]"
      },
      {
        "text": "[Eat one of everything]",
        "effects": {
          "mental": 8,
          "energy": 6,
          "physical": -4
        },
        "relationship": {},
        "reply": "[Funnel cake, corn dog, lemonade, cotton candy. You regret nothing. Your stomach does.]"
      }
    ],
    "icon": "mental",
    "time": [
      "afternoon",
      "evening"
    ]
  },
  {
    "day": "wild",
    "location": "mudd",
    "label": "WILD from the front row",
    "line": "[WILD: the big concert on Brookings Quad. The stage is up, the lights are on, and you can feel the bass from Olin.]",
    "choices": [
      {
        "text": "[Push all the way to the front row]",
        "effects": {
          "mental": 14,
          "energy": -6,
          "physical": -2
        },
        "relationship": {},
        "reply": "[You lose your voice, one shoe, and all sense of time. Best night of the year.]"
      },
      {
        "text": "[Watch from the back of the quad with friends]",
        "effects": {
          "mental": 12
        },
        "relationship": {},
        "reply": "[You can't see the stage, but you can see everyone you care about dancing badly. Even better.]"
      }
    ],
    "icon": "mental",
    "time": "evening",
    "late": true
  },
  {
    "day": "spring-finals",
    "location": "duc",
    "label": "Finals de-stress fair",
    "line": "[The DUC is full of free stuff to keep everyone sane: Play-Doh, coloring books, free snacks, and a massage chair with a forty-minute line.]",
    "choices": [
      {
        "text": "[Wait in line for the massage chair]",
        "effects": {
          "mental": 9,
          "energy": 5
        },
        "relationship": {},
        "reply": "[Forty minutes of waiting. Ten minutes of bliss. Fair trade.]"
      },
      {
        "text": "[Make a Play-Doh sculpture of your professor]",
        "effects": {
          "mental": 11
        },
        "relationship": {},
        "reply": "[It's a frowning blob holding a mug. It's uncanny. Prof. Hargrove would hate it.]"
      }
    ],
    "icon": "mental",
    "time": [
      "morning",
      "afternoon"
    ]
  },
  {
    "day": "last-day",
    "location": "mudd",
    "label": "Last sunset on Brookings Quad",
    "line": "[The last evening of freshman year. Everyone you know ends up on the grass in front of Brookings, watching the sun go down behind the towers.]",
    "choices": [
      {
        "text": "[Take one last group photo]",
        "effects": {
          "mental": 15
        },
        "relationship": {},
        "reply": "[Everyone squeezes into the frame. Someone's eyes are closed. It's perfect. It goes on the wall next year.]"
      },
      {
        "text": "[Just sit and take it all in]",
        "effects": {
          "mental": 14,
          "energy": 3
        },
        "relationship": {},
        "reply": "[You think about move-in day. You were so nervous. You made it.]"
      }
    ],
    "icon": "mental",
    "time": "evening"
  }
];
