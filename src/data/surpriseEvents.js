// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Generated from the dialogue script. Placeholder-free: this is the real game text.
export const SURPRISE_EVENTS = [
  {
    "id": "fire-alarm",
    "icon": "energy",
    "line": "[11:48 PM. The fire alarm goes off. The whole South 40 stands outside in pajamas. Someone burned popcorn. Again.]",
    "choices": [
      {
        "text": "[Stand there and suffer with everyone]",
        "effects": {
          "energy": -8,
          "mental": 3
        },
        "relationship": {},
        "reply": "[You make two friends and lose an hour of sleep.]"
      },
      {
        "text": "[Find out who burned the popcorn]",
        "effects": {
          "energy": -8,
          "mental": 2
        },
        "relationship": {},
        "reply": "[It was someone on your floor. Jordan sighs so loudly you can hear it over the alarm.]"
      }
    ],
    "filters": {
      "location": "room",
      "time": "evening"
    }
  },
  {
    "id": "free-food",
    "icon": "energy",
    "line": "[Someone in the DUC yells \"FREE FOOD!\" A stampede follows. You are part of the stampede.]",
    "choices": [
      {
        "text": "[Grab a slice and go]",
        "effects": {
          "energy": 6
        },
        "relationship": {},
        "reply": "[It's free pizza. It's the best pizza you've ever had, because it's free.]"
      },
      {
        "text": "[Stay for the info session to earn your pizza]",
        "effects": {
          "energy": 6,
          "smarts": 1,
          "mental": -1
        },
        "relationship": {},
        "reply": "[You now know a lot about a consulting firm. Also, you have pizza.]"
      }
    ],
    "filters": {
      "location": [
        "duc",
        "mudd"
      ]
    }
  },
  {
    "id": "lost-id",
    "icon": "mental",
    "line": "[You reach for your student ID. It is not there. It is not anywhere.]",
    "choices": [
      {
        "text": "[Retrace every step you took today]",
        "effects": {
          "energy": -4,
          "mental": 2
        },
        "relationship": {},
        "reply": "[It was in your other jacket the whole time. You feel stupid. You feel relieved.]"
      },
      {
        "text": "[Get a replacement]",
        "effects": {
          "mental": -3
        },
        "relationship": {},
        "reply": "[The replacement photo is somehow worse than the original. That should not be possible.]"
      }
    ]
  },
  {
    "id": "cold",
    "icon": "physical",
    "line": "[Half the floor is coughing. You wake up with a scratchy throat. It's happening.]",
    "choices": [
      {
        "text": "[Rest, drink tea, cancel everything]",
        "effects": {
          "physical": 5,
          "smarts": -3
        },
        "relationship": {},
        "reply": "[You feel better by evening. Your to-do list does not.]"
      },
      {
        "text": "[Push through it]",
        "effects": {
          "physical": -8,
          "smarts": 2
        },
        "relationship": {},
        "reply": "[You push through it. It pushes back.]"
      }
    ],
    "filters": {
      "semester": "fall",
      "time": "morning"
    }
  },
  {
    "id": "class-canceled",
    "icon": "smarts",
    "line": "[An email arrives: \"Class is canceled today.\" Two hours of free time, just appeared out of nowhere.]",
    "choices": [
      {
        "text": "[Nap. Immediately.]",
        "effects": {
          "energy": 10
        },
        "relationship": {},
        "reply": "[The greatest nap of your life.]"
      },
      {
        "text": "[Use the time to catch up on reading]",
        "effects": {
          "smarts": 5
        },
        "relationship": {},
        "reply": "[You feel weirdly, deeply responsible.]"
      }
    ],
    "filters": {
      "time": [
        "morning",
        "afternoon"
      ]
    }
  },
  {
    "id": "study-spot",
    "icon": "smarts",
    "line": "[You find a perfect, empty study spot in Olin. Window. Outlet. Silence. You will tell no one.]",
    "choices": [
      {
        "text": "[Lock in]",
        "effects": {
          "smarts": 7,
          "energy": -3
        },
        "relationship": {},
        "reply": "[You get more done in an hour than in the whole last week.]"
      },
      {
        "text": "[Tell your friends about it]",
        "effects": {
          "smarts": 3,
          "mental": 4
        },
        "relationship": {},
        "reply": "[It is no longer empty. But it is a lot more fun.]"
      }
    ],
    "filters": {
      "location": "olin"
    }
  },
  {
    "id": "package",
    "icon": "mental",
    "line": "[A package from home! It's snacks, a handwritten note, and three pairs of socks you didn't ask for but definitely need.]",
    "choices": [
      {
        "text": "[Eat the snacks immediately]",
        "effects": {
          "energy": 5,
          "mental": 4
        },
        "relationship": {},
        "reply": "[Every single one. You regret nothing.]"
      },
      {
        "text": "[Call home to say thank you]",
        "effects": {
          "mental": 8,
          "energy": -2
        },
        "relationship": {},
        "reply": "[You talk for an hour. You didn't realize how much you missed them.]"
      }
    ]
  },
  {
    "id": "laundry",
    "icon": "mental",
    "line": "[You open the washer. Someone washed a red sock with your whites. Except it wasn't someone. It was you.]",
    "choices": [
      {
        "text": "[Embrace the pink]",
        "effects": {
          "mental": 3
        },
        "relationship": {},
        "reply": "[Pink is your color now. Commit to the bit.]"
      },
      {
        "text": "[Mourn your white shirts]",
        "effects": {
          "mental": -3
        },
        "relationship": {},
        "reply": "[Rest in peace.]"
      }
    ]
  },
  {
    "id": "squirrel",
    "icon": "mental",
    "line": "[A squirrel on Mudd Field is staring at you. It is holding an entire bagel. It shows no fear.]",
    "choices": [
      {
        "text": "[Respect the squirrel]",
        "effects": {
          "mental": 4
        },
        "relationship": {},
        "reply": "[The squirrel nods. You've made an ally.]"
      },
      {
        "text": "[Try to take a picture]",
        "effects": {
          "mental": 2,
          "energy": -2
        },
        "relationship": {},
        "reply": "[The squirrel steals your granola bar too. Legend.]"
      }
    ],
    "filters": {
      "location": "mudd"
    }
  },
  {
    "id": "group-chat",
    "icon": "mental",
    "line": "[Your group project chat has 147 unread messages. You open it. It's all about who's doing the slides.]",
    "choices": [
      {
        "text": "\"I'll do the slides.\"",
        "effects": {
          "smarts": 4,
          "energy": -5
        },
        "relationship": {},
        "reply": "[Silence. Then 'omg thank you!!' from everyone. You are doing the slides.]"
      },
      {
        "text": "[Mute the chat for 8 hours]",
        "effects": {
          "mental": 4,
          "smarts": -1
        },
        "relationship": {},
        "reply": "[When you come back, someone else is doing the slides. Peace.]"
      }
    ]
  },
  {
    "id": "bd-late",
    "icon": "energy",
    "line": "[It's 11:55 PM. Bear's Den closes in five minutes. You are a mile away. Your stomach makes a decision for you.]",
    "choices": [
      {
        "text": "[RUN]",
        "effects": {
          "physical": 4,
          "energy": 5
        },
        "relationship": {},
        "reply": "[You make it with 30 seconds to spare. You've never run that fast for anything.]"
      },
      {
        "text": "[Accept defeat. Eat a granola bar.]",
        "effects": {
          "mental": -2,
          "energy": 2
        },
        "relationship": {},
        "reply": "[It's fine. It's just a granola bar. It's fine.]"
      }
    ],
    "filters": {
      "time": "evening"
    }
  },
  {
    "id": "library-nap",
    "icon": "energy",
    "line": "[You put your head down in Olin \"just for a second.\" You wake up with a sticky note stuck to your face.]",
    "choices": [
      {
        "text": "[Read the sticky note]",
        "effects": {
          "energy": 6,
          "mental": 3
        },
        "relationship": {},
        "reply": "[It says \"you looked peaceful.\" Somebody on this campus is very kind.]"
      },
      {
        "text": "[Pretend nothing happened]",
        "effects": {
          "energy": 6
        },
        "relationship": {},
        "reply": "[A guy across the table gives you a thumbs up. Nothing happened.]"
      }
    ],
    "filters": {
      "location": "olin",
      "time": "afternoon"
    }
  },
  {
    "id": "parents-weekend",
    "icon": "mental",
    "line": "[Huy's parents are visiting. They brought enough food for the entire floor. They want you to eat it.]",
    "choices": [
      {
        "text": "[Eat the food. All the food.]",
        "effects": {
          "energy": 8,
          "mental": 3
        },
        "relationship": {
          "roommate": 1
        },
        "reply": "[Huy's mom keeps filling your plate. Huy looks mortified. Huy is also smiling.]"
      },
      {
        "text": "[Politely say hi and give them space]",
        "effects": {
          "energy": 3
        },
        "relationship": {
          "roommate": 1
        },
        "reply": "[Huy's dad gives you a firm handshake and a container to go.]"
      }
    ],
    "filters": {
      "semester": "fall",
      "location": "room",
      "note": "Huy must still live in the room."
    }
  },
  {
    "id": "rec-pickup",
    "icon": "physical",
    "line": "[Someone at Sumers is short one player for pickup basketball. They point at you.]",
    "choices": [
      {
        "text": "[Play]",
        "effects": {
          "physical": 7,
          "energy": -5,
          "mental": 3
        },
        "relationship": {},
        "reply": "[You score exactly one basket. It's the most important basket ever scored.]"
      },
      {
        "text": "[Wave them off and hit the treadmill]",
        "effects": {
          "physical": 4
        },
        "relationship": {},
        "reply": "[Slow and steady. Mostly slow.]"
      }
    ],
    "filters": {
      "location": "sumers"
    }
  },
  {
    "id": "snow-day",
    "icon": "weather_snow",
    "line": "[It actually snowed in St. Louis. Classes are canceled. Mudd Field is a battlefield of snowballs.]",
    "choices": [
      {
        "text": "[Join the snowball fight]",
        "effects": {
          "mental": 8,
          "energy": -4,
          "physical": 3
        },
        "relationship": {},
        "reply": "[You are hit by eleven snowballs. You hit one person. It was Luke. He deserved it.]"
      },
      {
        "text": "[Stay inside with hot chocolate]",
        "effects": {
          "energy": 6,
          "mental": 4
        },
        "relationship": {},
        "reply": "[You watch the snowball fight from the window. It's perfect.]"
      }
    ],
    "filters": {
      "weather": "snow",
      "time": "morning"
    }
  },
  {
    "id": "soaked",
    "icon": "weather_rain",
    "line": "[It's pouring. You forgot your umbrella. You walk into class looking like you swam there.]",
    "choices": [
      {
        "text": "[Own it. Squelch to your seat with dignity.]",
        "effects": {
          "mental": 3,
          "physical": -3
        },
        "relationship": {},
        "reply": "[Someone gives you a slow clap. You take a bow. Squelch.]"
      },
      {
        "text": "[Run back to your room and change]",
        "effects": {
          "physical": 2,
          "smarts": -3
        },
        "relationship": {},
        "reply": "[You're dry, but late. Very late.]"
      }
    ],
    "filters": {
      "weather": "rain",
      "time": [
        "morning",
        "afternoon"
      ]
    }
  },
  {
    "id": "perfect-day",
    "icon": "weather_sun",
    "line": "[It's 72 degrees and sunny. Every single person on campus is on Mudd Field. Someone has a speaker. Someone has a frisbee. Someone has a hammock between two trees.]",
    "choices": [
      {
        "text": "[Lie in the grass for an hour]",
        "effects": {
          "mental": 10,
          "energy": 4
        },
        "relationship": {},
        "reply": "[You think about absolutely nothing. It's the best hour of the semester.]"
      },
      {
        "text": "[Study outside, like a movie character]",
        "effects": {
          "mental": 6,
          "smarts": 2
        },
        "relationship": {},
        "reply": "[You read four pages. You watch frisbees for forty minutes. Worth it.]"
      }
    ],
    "filters": {
      "weather": "warmClear",
      "semester": "spring",
      "location": "mudd",
      "time": "afternoon"
    }
  },
  {
    "id": "cold-snap",
    "icon": "weather_cloud",
    "line": "[It's 18 degrees. The walk from the South 40 feels like a documentary about surviving the tundra.]",
    "choices": [
      {
        "text": "[Wear every layer you own]",
        "effects": {
          "physical": 2,
          "mental": 1
        },
        "relationship": {},
        "reply": "[You look like a marshmallow. A warm marshmallow.]"
      },
      {
        "text": "[Tough it out in a hoodie]",
        "effects": {
          "physical": -5
        },
        "relationship": {},
        "reply": "[Your ears may never forgive you.]"
      }
    ],
    "filters": {
      "weather": "freezing",
      "time": "morning"
    }
  }
];
