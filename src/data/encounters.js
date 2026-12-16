// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Generated from the dialogue script. Placeholder-free: this is the real game text.
export const ENCOUNTERS = [
  {
    "id": "huy-movein",
    "npc": "roommate",
    "day": "move-in",
    "location": null,
    "line": "[Huy is already unpacked. Their side of the room is spotless. There is one small plant on the windowsill.] Hi. I took the left side. That is Gerald. Please do not water Gerald.",
    "choices": [
      {
        "text": "Got it. Right side's mine. Gerald is safe with me.",
        "effects": {},
        "relationship": {
          "roommate": 2
        },
        "reply": "[Huy nods once. It feels like a big deal.]"
      },
      {
        "text": "Hiii! We should get dinner, explore campus, make a roommate playlist—",
        "effects": {
          "mental": 2
        },
        "relationship": {
          "roommate": -2
        },
        "reply": "[Huy slowly puts in one earbud.] Maybe."
      },
      {
        "text": "Who names a plant Gerald?",
        "effects": {
          "mental": 3
        },
        "relationship": {
          "roommate": -1
        },
        "reply": "Gerald named himself."
      }
    ],
    "time": "morning"
  },
  {
    "id": "huy-typing",
    "npc": "roommate",
    "day": "regular-fall",
    "location": "room",
    "line": "[It's almost midnight. Huy is typing very, very loudly.]",
    "choices": [
      {
        "text": "Could you type a little quieter?",
        "effects": {
          "energy": 4
        },
        "relationship": {
          "roommate": -1
        },
        "reply": "[The typing gets slower. Somehow it is louder.]"
      },
      {
        "text": "[Grab your pillow and sleep in the lounge]",
        "effects": {
          "energy": -6
        },
        "relationship": {
          "roommate": 2
        },
        "reply": "[In the morning there's a sticky note on your door: \"sorry.\" Just that.]"
      },
      {
        "text": "...What are you even working on?",
        "effects": {
          "smarts": 3,
          "energy": -8
        },
        "relationship": {
          "roommate": 2
        },
        "reply": "A compiler. For fun. [pause] Do you want to see?"
      }
    ],
    "time": "evening"
  },
  {
    "id": "huy-study-offer",
    "npc": "roommate",
    "day": "first-midterm",
    "location": "room",
    "line": "[Huy is looking at your notes over your shoulder.] Your notes are a choice. I study at nine. You may sit.",
    "choices": [
      {
        "text": "Wait, are you inviting me to study with you?",
        "effects": {
          "smarts": 4
        },
        "relationship": {
          "roommate": 2
        },
        "reply": "No. I am informing you of a chair.",
        "unlock": "studyWithHuy"
      },
      {
        "text": "Are you saying my notes are bad?",
        "effects": {
          "mental": -2
        },
        "relationship": {
          "roommate": -1
        },
        "reply": "Yes."
      },
      {
        "text": "Thanks, but I study better alone.",
        "effects": {
          "mental": 2
        },
        "relationship": {},
        "reply": "Okay. The chair will be there."
      }
    ],
    "requires": {
      "relationship": {
        "roommate": [
          3,
          10
        ]
      }
    }
  },
  {
    "id": "huy-halloween",
    "npc": "roommate",
    "day": "halloween",
    "location": "room",
    "line": "[Huy is wearing what they wear every day.] I am dressed as a student who has a problem set due Monday.",
    "choices": [
      {
        "text": "Come to the Village with me, it'll be fun!",
        "effects": {
          "mental": 3,
          "energy": -4
        },
        "relationship": {
          "roommate": -1
        },
        "reply": "I will be here. With Gerald. Have fun for both of us."
      },
      {
        "text": "Want to stay in and watch a scary movie?",
        "effects": {
          "energy": 3
        },
        "relationship": {
          "roommate": 2
        },
        "reply": "...I will make popcorn. Correctly."
      },
      {
        "text": "Honestly? Scariest costume on campus.",
        "effects": {},
        "relationship": {
          "roommate": 1
        },
        "reply": "[Huy almost smiles. Almost.]"
      }
    ],
    "time": "evening"
  },
  {
    "id": "huy-thanksgiving",
    "npc": "roommate",
    "day": "thanksgiving",
    "location": "room",
    "line": "[The floor is empty. Huy is sitting on their bed with a granola bar.] My flight home is in December. It is fine. Bear's Den is closed. It is fine.",
    "choices": [
      {
        "text": "I'm staying an extra day. We're getting Thanksgiving food. My treat.",
        "effects": {
          "energy": -3
        },
        "relationship": {
          "roommate": 4
        },
        "reply": "[Long pause.] ...Okay. Thank you. I mean it."
      },
      {
        "text": "I'll bring you back leftovers, I promise.",
        "effects": {},
        "relationship": {
          "roommate": 2
        },
        "reply": "Gerald and I will be waiting."
      },
      {
        "text": "Ooh, you get the whole floor to yourself. Enjoy the quiet!",
        "effects": {},
        "relationship": {
          "roommate": -2
        },
        "reply": "[Huy says nothing. Somehow, Gerald looks sad.]"
      }
    ]
  },
  {
    "id": "huy-snacks",
    "npc": "roommate",
    "day": "spring-first-day",
    "location": "room",
    "line": "[Huy holds out a container.] My mom sent snacks from home. She said, \"Share with the roommate.\" So. I'm sharing with the roommate. Also, I got a new plant. I named it after you.",
    "choices": [
      {
        "text": "You named a PLANT after me?!",
        "effects": {
          "mental": 4
        },
        "relationship": {
          "roommate": 1
        },
        "reply": "It's very small. Don't read into it. [They're smiling.]"
      },
      {
        "text": "Tell your mom I said thank you!",
        "effects": {
          "energy": 4
        },
        "relationship": {
          "roommate": 1
        },
        "reply": "She already likes you more than me."
      }
    ],
    "requires": {
      "relationship": {
        "roommate": [
          7,
          10
        ]
      }
    }
  },
  {
    "id": "huy-room-change",
    "npc": "roommate",
    "day": "spring-midterm",
    "location": "room",
    "line": "[Huy is packing.] I requested a room change. It is not you. It is partially you.",
    "choices": [
      {
        "text": "Wait. I've been a bad roommate. Can we try again?",
        "effects": {},
        "relationship": {
          "roommate": 4
        },
        "reply": "[Huy stops packing.] ...One more chance. Gerald votes yes.",
        "note": "Cancels the move only if Huy ends above -5."
      },
      {
        "text": "Fair enough. Good luck, Huy.",
        "effects": {
          "mental": -3
        },
        "relationship": {},
        "reply": "Good luck to you also. [They leave Gerald behind. On purpose?]",
        "setFlag": "huyMovedOut"
      }
    ],
    "requires": {
      "relationship": {
        "roommate": [
          -10,
          -5
        ]
      }
    }
  },
  {
    "id": "huy-housing",
    "npc": "roommate",
    "day": "last-day",
    "location": "room",
    "line": "[Huy is holding two housing forms.] Room selection is next week. I need a roommate who doesn't water Gerald. You are the only one I trust.",
    "choices": [
      {
        "text": "Roommates again. Obviously.",
        "effects": {
          "mental": 5
        },
        "relationship": {
          "roommate": 3
        },
        "reply": "[Huy writes your name down immediately. They had it pre-filled.]",
        "setFlag": "roomTogether"
      },
      {
        "text": "I'm actually rooming with someone else... but I'll visit Gerald.",
        "effects": {
          "mental": -2
        },
        "relationship": {
          "roommate": 1
        },
        "reply": "...Okay. Visit often. He'll miss you. I will also."
      }
    ],
    "requires": {
      "relationship": {
        "roommate": [
          5,
          10
        ]
      }
    }
  },
  {
    "id": "ra-welcome",
    "npc": "ra",
    "day": "move-in",
    "location": null,
    "line": "[A lanyard. A huge grin. A clipboard they are clearly not reading.] Hey hey, welcome to the floor! I'm Jordan, your RA. Three rules: be nice, be safe, and if you set off the fire alarm with popcorn, you're buying the floor more popcorn.",
    "choices": [
      {
        "text": "Those are honestly the best rules I've ever heard.",
        "effects": {
          "mental": 3
        },
        "relationship": {
          "ra": 2
        },
        "reply": "Right?? Res Life gave me forty pages. I summarized."
      },
      {
        "text": "Is there a quiet-hours policy? I'm a light sleeper.",
        "effects": {
          "energy": 2
        },
        "relationship": {
          "ra": 1
        },
        "reply": "Officially? 11 PM. Unofficially? Knock on my door and I'll handle it. That's the job."
      },
      {
        "text": "What happens if I break the rules?",
        "effects": {
          "mental": 2
        },
        "relationship": {
          "ra": -1
        },
        "reply": "Depends. Are you asking for a friend, or are you the friend?"
      }
    ],
    "time": "morning"
  },
  {
    "id": "ra-noise",
    "npc": "ra",
    "day": "labor-day",
    "location": "village",
    "line": "[It's 11 PM. The Village common room is LOUD. Jordan appears in the doorway in pajamas.] Okay! Fun is happening! I love that for everyone. But the walls are made of paper and the paper is filing complaints.",
    "choices": [
      {
        "text": "[Turn the music down and help clean up]",
        "effects": {
          "energy": -4
        },
        "relationship": {
          "ra": 3
        },
        "reply": "MVP. Genuinely. You're on my good list. It's a real list. It's laminated."
      },
      {
        "text": "Five more minutes? It's a long weekend!",
        "effects": {
          "mental": 3
        },
        "relationship": {
          "ra": -1
        },
        "reply": "[Jordan sighs the sigh of someone who was also a freshman once.] Five. I'm counting. Out loud."
      },
      {
        "text": "It wasn't me, I was just leaving.",
        "effects": {
          "mental": -3
        },
        "relationship": {
          "ra": -3
        },
        "reply": "Mm-hm. Your name's on the speaker, friend.",
        "setFlag": "writtenUp"
      }
    ],
    "time": "evening"
  },
  {
    "id": "ra-halloween",
    "npc": "ra",
    "day": "halloween",
    "location": null,
    "line": "[A flyer slides under your door, then Jordan's head pokes in.] Happy Halloween! Quick PSA: costumes good, buddy system good, walking home alone at 2 AM dressed as a traffic cone, not good. Got a plan tonight?",
    "choices": [
      {
        "text": "Yep, I've got a group and we're walking back together.",
        "effects": {
          "mental": 2
        },
        "relationship": {
          "ra": 2
        },
        "reply": "Love a plan. Love a group. Have the best night."
      },
      {
        "text": "Honestly I'm staying in and eating the candy myself.",
        "effects": {
          "energy": 3
        },
        "relationship": {
          "ra": 1
        },
        "reply": "Valid. Elite, even. Save me a Twix."
      },
      {
        "text": "Plan? I'm going to wing it.",
        "effects": {
          "mental": 1
        },
        "relationship": {
          "ra": 0
        },
        "reply": "[Jordan writes their number on your hand in marker.] Wing it with this, then."
      }
    ],
    "time": "morning"
  },
  {
    "id": "ra-finals",
    "npc": "ra",
    "day": "fall-finals",
    "location": null,
    "line": "[Jordan is going door to door with a basket.] Finals care package! Granola bar, earplugs, a sticky note that says 'you got this.' How are you actually doing?",
    "choices": [
      {
        "text": "Honestly? Not great. I'm really stressed.",
        "effects": {
          "mental": 6
        },
        "relationship": {
          "ra": 2
        },
        "reply": "Thank you for telling me. Seriously. Habif's open late this week, and my door's open always. Want me to walk over with you sometime?"
      },
      {
        "text": "I'm fine! Totally fine. Everything is fine.",
        "effects": {
          "energy": 3
        },
        "relationship": {
          "ra": 1
        },
        "reply": "[Jordan gives you a second granola bar without a word.]"
      },
      {
        "text": "Can I have two care packages?",
        "effects": {
          "energy": 5
        },
        "relationship": {
          "ra": 1
        },
        "reply": "...You can have two care packages."
      }
    ],
    "time": "morning"
  },
  {
    "id": "ra-wild",
    "npc": "ra",
    "day": "wild",
    "location": null,
    "line": "[Jordan is wearing a fanny pack full of water bottles.] WILD DAY! I am contractually obligated to say: hydrate. I am personally obligated to say: have the best day ever.",
    "choices": [
      {
        "text": "[Take a water bottle] Yes, captain.",
        "effects": {
          "physical": 4
        },
        "relationship": {
          "ra": 2
        },
        "reply": "That's what I like to hear. Go have fun!"
      },
      {
        "text": "You should come with us!",
        "effects": {
          "mental": 3
        },
        "relationship": {
          "ra": 1
        },
        "reply": "I'll be there in spirit. And also physically, at the first aid tent. Wave at me!"
      }
    ],
    "time": "morning"
  },
  {
    "id": "ra-goodbye",
    "npc": "ra",
    "day": "last-day",
    "location": null,
    "line": "[Jordan is taking down the floor's door decorations, one name tag at a time.] Last day, huh. You were a good one this year. Hey, actually... RA applications are open. You should think about it.",
    "choices": [
      {
        "text": "Me? An RA? ...You really think so?",
        "effects": {
          "mental": 6
        },
        "relationship": {
          "ra": 2
        },
        "reply": "I know so. You made this floor better. I'll write you a rec.",
        "setFlag": "raRec"
      },
      {
        "text": "No way, I've seen your job. You deal with the popcorn people.",
        "effects": {
          "mental": 3
        },
        "relationship": {
          "ra": 1
        },
        "reply": "Fair. Bring me popcorn next year anyway."
      }
    ],
    "requires": {
      "relationship": {
        "ra": [
          5,
          10
        ]
      }
    },
    "time": "morning"
  },
  {
    "id": "ra-goodbye-low",
    "npc": "ra",
    "day": "last-day",
    "location": null,
    "line": "[Jordan is taking down door decorations. They pause at yours.] Last day! We had a... memorable year. Do me one favor next year? Fewer incident reports. For my sake.",
    "choices": [
      {
        "text": "Yeah. Sorry about all that.",
        "effects": {
          "mental": 2
        },
        "relationship": {
          "ra": 1
        },
        "reply": "Hey, everybody's figuring it out. Have a good summer, okay?"
      },
      {
        "text": "No promises.",
        "effects": {},
        "relationship": {
          "ra": -1
        },
        "reply": "[Jordan laughs in a way that sounds a little tired.]"
      }
    ],
    "requires": {
      "relationship": {
        "ra": [
          -10,
          4
        ]
      }
    },
    "time": "morning"
  },
  {
    "id": "luke-meet",
    "npc": "luke",
    "day": "first-day",
    "location": "bd",
    "line": "[A guy in a camel sweater is staring at the Bear's Den menu like it's a final exam.] Okay. Chicken tenders or the stir-fry. This is the most important decision I'll make all semester. I'm Luke, by the way. BUCS. Business plus computer science. So I'm bad at two things.",
    "choices": [
      {
        "text": "Tenders. Obviously. And get extra sauce.",
        "effects": {
          "energy": 4
        },
        "relationship": {
          "luke": 2
        },
        "reply": "A person of culture. Sit with me. That's an order."
      },
      {
        "text": "Get both and share with me.",
        "effects": {
          "energy": 5
        },
        "relationship": {
          "luke": 3
        },
        "reply": "Bold. Respect. You're paying for the stir-fry."
      },
      {
        "text": "Wait, you're doing two majors and you're this relaxed?",
        "effects": {
          "smarts": 1
        },
        "relationship": {
          "luke": 1
        },
        "reply": "Relaxed is a strong word. Horizontal is more accurate."
      }
    ],
    "time": "afternoon"
  },
  {
    "id": "luke-gaming",
    "npc": "luke",
    "day": "labor-day",
    "location": "village",
    "line": "[Luke is in a beanbag that has fully absorbed him.] It's Labor Day, which means no labor. I have two controllers and zero responsibilities. Join me.",
    "choices": [
      {
        "text": "[Grab a controller] One game.",
        "effects": {
          "mental": 6,
          "energy": -5,
          "smarts": -2
        },
        "relationship": {
          "luke": 2
        },
        "reply": "[It was not one game.] We are SO good at this. We should be professionals."
      },
      {
        "text": "Shouldn't you be doing your CSE homework?",
        "effects": {
          "smarts": 3,
          "mental": 1
        },
        "relationship": {
          "luke": 1
        },
        "reply": "Shouldn't YOU be doing your homework? ...Fine. Thirty minutes. Then we game."
      },
      {
        "text": "Can't, I'm going to the gym.",
        "effects": {
          "physical": 2
        },
        "relationship": {
          "luke": -1
        },
        "reply": "Respect. I'll be here. Maintaining the beanbag."
      }
    ]
  },
  {
    "id": "luke-halloween",
    "npc": "luke",
    "day": "halloween",
    "location": "village",
    "line": "[Luke is wearing a cardboard box with 'ERROR 404' written on it.] I'm a 404 page. Costume not found. Get it? It took me eleven minutes, and nine of those were finding the box.",
    "choices": [
      {
        "text": "That's genuinely so funny. I love it.",
        "effects": {
          "mental": 5
        },
        "relationship": {
          "luke": 2
        },
        "reply": "FINALLY. Someone appreciates art. You can have my candy corn. Nobody wants it, but still."
      },
      {
        "text": "Want to go trick-or-treating at the Village?",
        "effects": {
          "mental": 4,
          "energy": -3
        },
        "relationship": {
          "luke": 2
        },
        "reply": "Free food? Door to door? This is my Olympics."
      },
      {
        "text": "Bro, that's the laziest costume I've ever seen.",
        "effects": {
          "mental": 2
        },
        "relationship": {
          "luke": -1
        },
        "reply": "Lazy? It's EFFICIENT. ...Okay, it's lazy."
      }
    ],
    "time": "evening"
  },
  {
    "id": "luke-cram",
    "npc": "luke",
    "day": "second-midterm",
    "location": "olin",
    "line": "[Luke has his head on a stack of notes.] My accounting midterm is tomorrow and I have learned nothing. I have learned that I should have learned something. Help.",
    "choices": [
      {
        "text": "Okay. Coffee, flashcards, no phones. I'll quiz you.",
        "effects": {
          "smarts": 3,
          "energy": -6
        },
        "relationship": {
          "luke": 3
        },
        "reply": "[Two hours later] I... I think I understand debits now? Who ARE you?"
      },
      {
        "text": "Same, honestly. Let's get Bear's Den and give up together.",
        "effects": {
          "energy": 4,
          "smarts": -3
        },
        "relationship": {
          "luke": 1
        },
        "reply": "Solidarity. Tenders now, panic later."
      },
      {
        "text": "Sorry, I have my own midterm to study for.",
        "effects": {
          "smarts": 2
        },
        "relationship": {
          "luke": -1
        },
        "reply": "Yeah, no, totally fair. Good luck. [He looks at his notes like they betrayed him.]"
      }
    ],
    "time": "evening"
  },
  {
    "id": "luke-winter",
    "npc": "luke",
    "day": "last-final",
    "location": "bd",
    "line": "[Luke is holding two cups of hot chocolate.] Last final, done. I got you one. It's not a big deal. It's just hot chocolate. It's a medium. I didn't overthink it at all.",
    "choices": [
      {
        "text": "This is so nice. Thanks, Luke.",
        "effects": {
          "mental": 4
        },
        "relationship": {
          "luke": 2
        },
        "reply": "Yeah, well. You made this semester way less bad. Merry whatever-you-celebrate."
      },
      {
        "text": "Did you just use your last meal swipe on me?",
        "effects": {
          "energy": 3
        },
        "relationship": {
          "luke": 2
        },
        "reply": "...Maybe. I'll survive on vibes until January."
      }
    ],
    "requires": {
      "relationship": {
        "luke": [
          3,
          10
        ]
      }
    }
  },
  {
    "id": "luke-spring",
    "npc": "luke",
    "day": "recruitment-2",
    "location": "village",
    "line": "[Luke is surrounded by takeout containers.] New semester, new me. I'm going to start going to the gym. Starting tomorrow. Or the day after. Eventually.",
    "choices": [
      {
        "text": "I'll go with you tomorrow. No excuses.",
        "effects": {
          "physical": 3
        },
        "relationship": {
          "luke": 2
        },
        "reply": "Ugh. Fine. You're the only person I'd do this for."
      },
      {
        "text": "Or we could just order another pizza.",
        "effects": {
          "energy": 3,
          "physical": -2
        },
        "relationship": {
          "luke": 1
        },
        "reply": "THIS is why we're friends."
      }
    ]
  },
  {
    "id": "poppy-meet",
    "npc": "poppy",
    "day": "first-day",
    "location": "sumers",
    "line": "[A girl in a brown jacket jogs up, completely out of breath.] Hi! Sorry! I'm Poppy. I'm doing a 'run every morning' thing and it's day one and I think I'm dying. Do you know where the water fountain is?? Also, hi. I said that.",
    "choices": [
      {
        "text": "[Hand her your water bottle] Here. You're doing great.",
        "effects": {
          "mental": 2
        },
        "relationship": {
          "poppy": 3
        },
        "reply": "You're an angel. A water angel. I'm going to remember this forever."
      },
      {
        "text": "Want a running buddy? I could use the motivation.",
        "effects": {
          "physical": 4,
          "energy": -2
        },
        "relationship": {
          "poppy": 2
        },
        "reply": "YES. Tomorrow, 7 AM, here. You can't back out, I've already decided we're friends."
      },
      {
        "text": "Day one? You've got this. Fountain's inside.",
        "effects": {},
        "relationship": {
          "poppy": 1
        },
        "reply": "Thank you! If I pass out, tell my orgo professor I tried."
      }
    ],
    "time": "morning"
  },
  {
    "id": "poppy-olin",
    "npc": "poppy",
    "day": "regular-fall",
    "location": "olin",
    "line": "[Poppy has six highlighters and color-coded flashcards.] Okay so pink is bio, yellow is chem, and green is 'things I will absolutely forget.' Want to study together? I'll quiz you, you quiz me, we both become doctors. Or whatever you're becoming.",
    "choices": [
      {
        "text": "Yes. Teach me the highlighter system.",
        "effects": {
          "smarts": 5,
          "energy": -4
        },
        "relationship": {
          "poppy": 2
        },
        "reply": "Lesson one: you can never have too many highlighters. Lesson two: see lesson one."
      },
      {
        "text": "Only if we take a snack break every hour.",
        "effects": {
          "smarts": 3,
          "energy": 2
        },
        "relationship": {
          "poppy": 2
        },
        "reply": "Every hour? Every thirty minutes. I'm diligent, not a monster."
      },
      {
        "text": "Honestly I'm not really in a studying mood.",
        "effects": {
          "mental": 2
        },
        "relationship": {
          "poppy": 0
        },
        "reply": "That's okay! I'll save you a seat for next time."
      }
    ],
    "time": "afternoon"
  },
  {
    "id": "poppy-midterm",
    "npc": "poppy",
    "day": "second-midterm",
    "location": "sumers",
    "line": "[Poppy is sprinting laps like she's being chased.] I'm stress-running! Is that a thing? It's a thing now. My chem midterm is tomorrow. Run with me so I don't think about it.",
    "choices": [
      {
        "text": "[Run with her] Last one to the track buys Bear's Den!",
        "effects": {
          "physical": 5,
          "energy": -5,
          "mental": 3
        },
        "relationship": {
          "poppy": 3
        },
        "reply": "[You both lose, technically, because you both stop to laugh.] Okay. I feel better. Thank you."
      },
      {
        "text": "You'd feel better if you got some sleep.",
        "effects": {
          "energy": 2
        },
        "relationship": {
          "poppy": 1
        },
        "reply": "...Ugh, you're right. I hate when people are right. Goodnight!"
      },
      {
        "text": "You're going to do great. You always study harder than anyone.",
        "effects": {
          "mental": 2
        },
        "relationship": {
          "poppy": 2
        },
        "reply": "[She stops running.] ...That's really nice. I needed that."
      }
    ],
    "time": "evening"
  },
  {
    "id": "poppy-finals",
    "npc": "poppy",
    "day": "fall-finals",
    "location": "olin",
    "line": "[Poppy slides a sticky note across your desk. It's a little drawing of you, crushing your final.] I drew you winning. It's medically accurate.",
    "choices": [
      {
        "text": "This is going on my wall. Forever.",
        "effects": {
          "mental": 5
        },
        "relationship": {
          "poppy": 2
        },
        "reply": "Good! I'll draw you one for every final. You'll have a whole gallery."
      },
      {
        "text": "Okay, now I have to draw you one.",
        "effects": {
          "mental": 4
        },
        "relationship": {
          "poppy": 3
        },
        "reply": "[Your drawing is terrible. She loves it. She shows everyone.]"
      }
    ]
  },
  {
    "id": "poppy-checkin",
    "npc": "poppy",
    "day": null,
    "location": null,
    "line": "[Poppy knocks and comes in with two teas.] Hey. You've seemed kind of off lately. You don't have to talk about it. I just brought tea and I'm going to sit here for a bit. Is that okay?",
    "choices": [
      {
        "text": "Yeah. That's... really okay. Thanks, Poppy.",
        "effects": {
          "mental": 10
        },
        "relationship": {
          "poppy": 2
        },
        "reply": "[She sits with you for an hour. Neither of you says much. It helps.]"
      },
      {
        "text": "I've just been really overwhelmed. Can I vent?",
        "effects": {
          "mental": 12,
          "energy": -2
        },
        "relationship": {
          "poppy": 3
        },
        "reply": "Always. Go. I'm all ears. And tea."
      }
    ],
    "trigger": "lowMental",
    "requires": {
      "relationship": {
        "poppy": [
          3,
          10
        ]
      }
    },
    "oncePer": "semester",
    "note": "Not on the calendar: fires at the start of a day when Mental Health < 35 and Poppy >= 3, once per semester.",
    "time": "morning"
  },
  {
    "id": "poppy-spring",
    "npc": "poppy",
    "day": "recruitment-1",
    "location": "mudd",
    "line": "[Poppy is lying on Mudd Field in the snow-melt sun.] I signed up for a half marathon. In April. I've never run more than three miles. Am I insane? Don't answer that.",
    "choices": [
      {
        "text": "You're not insane. I'll train with you.",
        "effects": {
          "physical": 4
        },
        "relationship": {
          "poppy": 3
        },
        "reply": "WAIT, really?? Okay. We're doing this. We're half-marathon people now."
      },
      {
        "text": "You're a little insane. But you'll crush it.",
        "effects": {
          "mental": 3
        },
        "relationship": {
          "poppy": 1
        },
        "reply": "A little insane is my brand. Thank you!"
      }
    ],
    "time": "afternoon"
  },
  {
    "id": "luke-valentines",
    "npc": "luke",
    "day": "valentines",
    "location": "bd",
    "line": "[Luke is holding a single chicken tender in a napkin like it's a rose.] Okay. So. I'm bad at this. I'm bad at most things that aren't video games. But I really like hanging out with you. Like... a lot. Would you maybe want to go on a date? An actual one. I'll even put on real pants.",
    "choices": [
      {
        "text": "[Take the tender] Yes. A thousand percent yes.",
        "effects": {
          "mental": 8
        },
        "relationship": {
          "luke": 2
        },
        "reply": "[He exhales like he's been holding his breath since September.] Okay. Okay! Real pants it is.",
        "setRomance": "luke"
      },
      {
        "text": "Luke, you're one of my best friends. I don't want to lose that.",
        "effects": {
          "mental": -2
        },
        "relationship": {
          "luke": -2
        },
        "reply": "[He nods, a little too fast.] No, yeah. Totally. Best friends is great. Best friends is the best one.",
        "setFlag": "lukeDeclined"
      }
    ],
    "requires": {
      "relationship": {
        "luke": [
          7,
          10
        ]
      },
      "romance": null
    },
    "note": "Only one Valentine's ask happens: if both Luke and Poppy qualify, the higher score asks (tie: most recently raised)."
  },
  {
    "id": "poppy-valentines",
    "npc": "poppy",
    "day": "valentines",
    "location": "sumers",
    "line": "[Poppy is pink in the face, and not from running.] Okay, I practiced this on my roommate so it should go fine. Um. I like you. Like, LIKE you like you. Would you want to go on a date? You can say no! But please don't say no. But you can!",
    "choices": [
      {
        "text": "Poppy. Yes. Obviously yes.",
        "effects": {
          "mental": 8
        },
        "relationship": {
          "poppy": 2
        },
        "reply": "[She does a tiny victory jump.] Sorry. That was involuntary. I'm so happy.",
        "setRomance": "poppy"
      },
      {
        "text": "You mean so much to me as a friend. I don't want to change that.",
        "effects": {
          "mental": -2
        },
        "relationship": {
          "poppy": -2
        },
        "reply": "[Her smile wobbles, then holds.] That's okay. Really. You're still my running buddy, right?",
        "setFlag": "poppyDeclined"
      }
    ],
    "requires": {
      "relationship": {
        "poppy": [
          7,
          10
        ]
      },
      "romance": null
    }
  },
  {
    "id": "luke-date-thurtene",
    "npc": "luke",
    "day": "thurtene",
    "location": "mudd",
    "line": "[Luke has won you a giant stuffed bear at Thurtene. It took him fourteen tries. He is sweating.] I'm not going to say how much money that cost. I am going to say it was worth it.",
    "choices": [
      {
        "text": "[Hug the bear, then hug Luke]",
        "effects": {
          "mental": 8
        },
        "relationship": {
          "luke": 1
        },
        "reply": "[He turns the exact color of the bear's bow tie.]"
      },
      {
        "text": "Funnel cake. Now. I'm buying.",
        "effects": {
          "mental": 5,
          "energy": 4
        },
        "relationship": {
          "luke": 1
        },
        "reply": "Marry me. That's a joke. Mostly. Funnel cake!"
      }
    ],
    "requires": {
      "romance": "luke"
    },
    "time": [
      "afternoon",
      "evening"
    ]
  },
  {
    "id": "luke-date-wild",
    "npc": "luke",
    "day": "wild",
    "location": "mudd",
    "line": "[Luke is holding your hand on Brookings Quad while the stage lights come up.] This is the first concert I've been to where I'm not watching it on a stream. It's way better in person. Mostly because you're here.",
    "choices": [
      {
        "text": "That was so cheesy.",
        "effects": {
          "mental": 6
        },
        "relationship": {
          "luke": 1
        },
        "reply": "I know. I practiced it. Was it good though?"
      },
      {
        "text": "[Squeeze his hand] Best night of the year.",
        "effects": {
          "mental": 7
        },
        "relationship": {
          "luke": 1
        },
        "reply": "[He squeezes back and doesn't let go for the whole set.]"
      }
    ],
    "requires": {
      "romance": "luke"
    },
    "time": "evening"
  },
  {
    "id": "poppy-date-thurtene",
    "npc": "poppy",
    "day": "thurtene",
    "location": "mudd",
    "line": "[Poppy has dragged you onto the tallest ride at Thurtene.] Okay, I want to be clear: I am terrified. I am a future doctor and I know exactly how many bones are in the human body and I'm thinking about all of them.",
    "choices": [
      {
        "text": "[Hold her hand] I've got you.",
        "effects": {
          "mental": 8
        },
        "relationship": {
          "poppy": 1
        },
        "reply": "[She screams the entire ride and laughs the entire time after.]"
      },
      {
        "text": "Two hundred and six. You're welcome.",
        "effects": {
          "mental": 6,
          "smarts": 1
        },
        "relationship": {
          "poppy": 1
        },
        "reply": "[She laughs so hard she forgets to be scared.]"
      }
    ],
    "requires": {
      "romance": "poppy"
    },
    "time": [
      "afternoon",
      "evening"
    ]
  },
  {
    "id": "poppy-date-wild",
    "npc": "poppy",
    "day": "wild",
    "location": "mudd",
    "line": "[Poppy is on your shoulders for exactly one song before you both fall over on Brookings Quad.] I'm okay! I'm a medical professional! Mostly! Are YOU okay?",
    "choices": [
      {
        "text": "[Laughing on the grass] Never been better.",
        "effects": {
          "mental": 8
        },
        "relationship": {
          "poppy": 1
        },
        "reply": "[She lies down next to you and you watch the rest of the show from the grass.]"
      },
      {
        "text": "Diagnosis, Doctor?",
        "effects": {
          "mental": 6
        },
        "relationship": {
          "poppy": 1
        },
        "reply": "Acute happiness. Very serious. No cure."
      }
    ],
    "requires": {
      "romance": "poppy"
    },
    "time": "evening"
  },
  {
    "id": "prof-syllabus",
    "npc": "professor",
    "day": "first-day",
    "location": "olin",
    "line": "[Prof. Hargrove is holding a coffee mug that says WORLD'S OKAYEST PROFESSOR. Someone gave it to him as a joke. He uses it unironically.] You're in my 10 AM. I recognize the face of someone who hasn't read the syllabus.",
    "choices": [
      {
        "text": "I've read it twice, actually.",
        "effects": {
          "smarts": 2
        },
        "relationship": {
          "professor": 2
        },
        "reply": "[He blinks.] ...Hm. Don't let it go to your head. The syllabus is the easy part."
      },
      {
        "text": "Is there a syllabus quiz? For extra credit?",
        "effects": {
          "mental": -1
        },
        "relationship": {
          "professor": 0
        },
        "reply": "There is no extra credit. There is only credit, and the lack of it."
      },
      {
        "text": "Is the attendance policy strict?",
        "effects": {
          "mental": -2
        },
        "relationship": {
          "professor": -1
        },
        "reply": "I don't take attendance. The midterm takes attendance."
      }
    ],
    "time": "morning"
  },
  {
    "id": "prof-office-hours",
    "npc": "professor",
    "day": "first-midterm",
    "location": "olin",
    "line": "[Prof. Hargrove looks up from grading. He looks like he hasn't slept since 2009.] Office hours. Nobody comes to office hours. Why are you at office hours?",
    "choices": [
      {
        "text": "I had a question about problem four. I think I understand it, but I want to be sure.",
        "effects": {
          "smarts": 6,
          "energy": -2
        },
        "relationship": {
          "professor": 3
        },
        "reply": "[He actually puts the pen down.] ...That's the right question. Sit."
      },
      {
        "text": "Will this be on the exam?",
        "effects": {
          "mental": -2
        },
        "relationship": {
          "professor": -1
        },
        "reply": "Everything is on the exam. Life is on the exam."
      },
      {
        "text": "Honestly, I just wanted to introduce myself.",
        "effects": {
          "mental": 1
        },
        "relationship": {
          "professor": 1
        },
        "reply": "[Long silence.] Hargrove. You already knew that. Was there anything else?"
      }
    ],
    "time": "afternoon"
  },
  {
    "id": "prof-midterm-back",
    "npc": "professor",
    "day": "second-midterm",
    "location": "olin",
    "line": "[Prof. Hargrove hands back the first midterm. He does not look at you.] The class average was a 61. I've stopped expecting anything. It makes the disappointment more efficient.",
    "choices": [
      {
        "text": "Can I ask what I got wrong? I want to fix it before the next one.",
        "effects": {
          "smarts": 4
        },
        "relationship": {
          "professor": 2
        },
        "reply": "[He sighs, but he circles three things on your exam and writes 'better' next to one.]"
      },
      {
        "text": "A 61? Maybe the test was too hard?",
        "effects": {
          "mental": -3
        },
        "relationship": {
          "professor": -2
        },
        "reply": "The test was fine. The test is always fine."
      },
      {
        "text": "[Thank him and leave quietly]",
        "effects": {},
        "relationship": {
          "professor": 1
        },
        "reply": "[He grunts. It might have been 'you're welcome.' It might have been a cough.]"
      }
    ],
    "time": [
      "morning",
      "afternoon"
    ]
  },
  {
    "id": "prof-spring",
    "npc": "professor",
    "day": "spring-midterm",
    "location": "olin",
    "line": "[It's spring. Prof. Hargrove is, somehow, in a worse mood.] You took my class again? Voluntarily? Most people learn their lesson.",
    "choices": [
      {
        "text": "You're tough, but I actually learned a lot last semester.",
        "effects": {
          "smarts": 3,
          "mental": 2
        },
        "relationship": {
          "professor": 3
        },
        "reply": "[Something that might be a smile happens near his mouth. It leaves quickly.] Don't tell anyone."
      },
      {
        "text": "It was required for my major.",
        "effects": {},
        "relationship": {
          "professor": 0
        },
        "reply": "Of course it was. Nobody chooses joy."
      },
      {
        "text": "I heard you were easier in the spring.",
        "effects": {
          "mental": -2
        },
        "relationship": {
          "professor": -2
        },
        "reply": "Whoever told you that is wrong, and also in my 2 PM."
      }
    ],
    "time": [
      "morning",
      "afternoon"
    ]
  },
  {
    "id": "prof-rec",
    "npc": "professor",
    "day": "spring-finals",
    "location": "olin",
    "line": "[Prof. Hargrove slides an envelope across his desk.] You asked about a recommendation letter. Here. Don't open it in front of me.",
    "choices": [
      {
        "text": "[Open it later. It says one word: 'Adequate.' It's signed. It's underlined twice.]",
        "effects": {
          "mental": 6
        },
        "relationship": {
          "professor": 1
        },
        "reply": "[From him, that's basically a standing ovation.]",
        "setFlag": "profRec"
      },
      {
        "text": "[Open it right in front of him]",
        "effects": {
          "mental": 5
        },
        "relationship": {
          "professor": 1
        },
        "reply": "[He closes his eyes like he's in physical pain.] I said don't— ...Fine. Yes. I meant it.",
        "setFlag": "profRec"
      }
    ],
    "requires": {
      "relationship": {
        "professor": [
          5,
          10
        ]
      }
    },
    "time": "afternoon"
  },
  {
    "id": "club-fair",
    "npc": null,
    "day": "club-fair",
    "location": "mudd",
    "line": "[Mudd Field is a maze of folding tables, free stickers, and people yelling about their clubs. Four tables catch your eye.]",
    "choices": [
      {
        "text": "Business Club: \"Network today, net worth tomorrow.\"",
        "effects": {
          "smarts": 1
        },
        "relationship": {},
        "reply": "[A guy in a blazer hands you a business card. He's a freshman. Why does he have business cards?]",
        "joinClub": "business"
      },
      {
        "text": "Pre-Med Club: \"Future doctors, current friends!\"",
        "effects": {
          "mental": 1
        },
        "relationship": {},
        "reply": "[A girl in a white coat gives you a stethoscope keychain and a real hug.]",
        "joinClub": "premed"
      },
      {
        "text": "Humanities Club: \"Books, art, and arguing about both.\"",
        "effects": {
          "mental": 2
        },
        "relationship": {},
        "reply": "[Someone in a beret is very excited to tell you about a poem.]",
        "joinClub": "humanities"
      },
      {
        "text": "Engineering Club: \"We build robots. Sometimes they work.\"",
        "effects": {
          "smarts": 2
        },
        "relationship": {},
        "reply": "[A hooded figure slides a sign-up sheet toward you without making eye contact.]",
        "joinClub": "engineering"
      },
      {
        "text": "Just take the free stickers and run.",
        "effects": {
          "energy": 3
        },
        "relationship": {},
        "reply": "[You have 14 stickers and zero commitments. Freedom.]"
      }
    ],
    "icon": "mental",
    "note": "This is the one encounter with 5 choices.",
    "time": [
      "morning",
      "afternoon"
    ]
  },
  {
    "id": "business-1",
    "npc": "lead_business",
    "day": "regular-fall",
    "location": "duc",
    "line": "[Preston is wearing a blazer to a 7 PM club meeting.] Welcome to Business Club. We meet in the DUC because Olin is a library, and the other Olin is for people who've already made it. Tell me your five-year plan. Go.",
    "choices": [
      {
        "text": "Graduate, get a job, and buy you a better blazer.",
        "effects": {
          "mental": 3
        },
        "relationship": {},
        "reply": "[He narrows his eyes.] ...Bold. I respect bold. Barely.",
        "standing": {
          "business": 1
        }
      },
      {
        "text": "Honestly? I don't have one yet.",
        "effects": {
          "mental": -1
        },
        "relationship": {},
        "reply": "Refreshing. Wrong, but refreshing.",
        "standing": {
          "business": 0
        }
      },
      {
        "text": "[Hand him a résumé you printed just in case]",
        "effects": {
          "smarts": 2,
          "energy": -2
        },
        "relationship": {},
        "reply": "[He reads it slowly. Too slowly.] Font's wrong. But you brought one. Fine. You can stay.",
        "standing": {
          "business": 2
        }
      }
    ],
    "time": "evening"
  },
  {
    "id": "business-2",
    "npc": "lead_business",
    "day": "last-day-classes",
    "location": "duc",
    "line": "[Preston is pacing.] The case competition is next week and half my team has 'finals.' As if finals are an excuse. Are you in or are you a disappointment?",
    "choices": [
      {
        "text": "I'm in. Give me the hardest slide.",
        "effects": {
          "smarts": 5,
          "energy": -8
        },
        "relationship": {},
        "reply": "Finally. Someone who understands that sleep is optional.",
        "standing": {
          "business": 2
        }
      },
      {
        "text": "I actually do have finals, Preston.",
        "effects": {
          "energy": 2
        },
        "relationship": {},
        "reply": "[He sighs dramatically into a Starbucks cup.] Fine. Go be a student. Ugh.",
        "standing": {
          "business": -1
        }
      }
    ]
  },
  {
    "id": "business-3",
    "npc": "lead_business",
    "day": "thurtene",
    "location": "duc",
    "line": "[Preston is holding a trophy. He is trying very hard to look like he doesn't care about the trophy.] We won. Because of the deck. Which you made. I'm saying this once: good work. Don't make it weird.",
    "choices": [
      {
        "text": "Did Preston just compliment me?",
        "effects": {
          "mental": 6
        },
        "relationship": {},
        "reply": "I said don't make it weird.",
        "standing": {
          "business": 1
        }
      },
      {
        "text": "[Shake his hand very formally]",
        "effects": {
          "mental": 5
        },
        "relationship": {},
        "reply": "[He shakes it back, very formally, and you both crack up.]",
        "standing": {
          "business": 1
        }
      }
    ],
    "requires": {
      "standing": {
        "business": [
          7,
          10
        ]
      }
    },
    "note": "High-standing perk event."
  },
  {
    "id": "premed-1",
    "npc": "lead_premed",
    "day": "regular-fall",
    "location": "duc",
    "line": "[Hannah greets you with a hug and a color-coded binder.] Welcome!! We do MCAT prep, hospital volunteering, and sometimes we just eat snacks and cry about orgo. All valid! What are you most excited about?",
    "choices": [
      {
        "text": "Volunteering! I want to actually help people.",
        "effects": {
          "mental": 3
        },
        "relationship": {},
        "reply": "That's the best answer. Sign up for Saturday shifts and I'll pair you with me!",
        "standing": {
          "premed": 2
        }
      },
      {
        "text": "The snacks, mostly.",
        "effects": {
          "energy": 2
        },
        "relationship": {},
        "reply": "Honest! I like it. Snacks are on Tuesdays. Volunteering's on Saturdays. Hint hint.",
        "standing": {
          "premed": 0
        }
      },
      {
        "text": "MCAT prep. I want to start early.",
        "effects": {
          "smarts": 3
        },
        "relationship": {},
        "reply": "Freshman year? I love the ambition. I'll send you my flashcards.",
        "standing": {
          "premed": 1
        }
      }
    ]
  },
  {
    "id": "premed-2-good",
    "npc": "lead_premed",
    "day": "second-midterm",
    "location": "duc",
    "line": "[Hannah is beaming.] You've been at every volunteer shift! The nurses keep asking for you by name. I'm putting you on the leadership track. No pressure! Some pressure. Good pressure!",
    "choices": [
      {
        "text": "I'd love that. Thank you, Hannah.",
        "effects": {
          "mental": 5
        },
        "relationship": {},
        "reply": "Yay! Okay, I'm making you a binder. You're getting a binder.",
        "standing": {
          "premed": 1
        }
      },
      {
        "text": "Can I think about it? I'm a little stretched thin.",
        "effects": {
          "energy": 3
        },
        "relationship": {},
        "reply": "Of course! Your health first. That's literally the whole point of medicine.",
        "standing": {
          "premed": 0
        }
      }
    ],
    "requires": {
      "standing": {
        "premed": [
          5,
          10
        ]
      }
    }
  },
  {
    "id": "premed-2-bad",
    "npc": "lead_premed",
    "day": "second-midterm",
    "location": "duc",
    "line": "[Hannah isn't smiling.] Hey. Can we talk? You've missed three shifts, and someone had to cover every one. I like you. But this club only works if everyone pulls their weight.",
    "choices": [
      {
        "text": "You're right. I'm sorry. I'll be there Saturday.",
        "effects": {
          "mental": -2
        },
        "relationship": {},
        "reply": "[Her face softens a little.] Okay. I believe you. Don't make me un-believe you.",
        "standing": {
          "premed": 2
        }
      },
      {
        "text": "I've just been really busy.",
        "effects": {
          "mental": -4
        },
        "relationship": {},
        "reply": "We're all busy. That's the point. [She writes something in the binder. It's not good.]",
        "standing": {
          "premed": -2
        }
      }
    ],
    "requires": {
      "standing": {
        "premed": [
          0,
          4
        ]
      }
    },
    "note": "Stern version: only if standing is low."
  },
  {
    "id": "premed-3",
    "npc": "lead_premed",
    "day": "spring-midterm",
    "location": "duc",
    "line": "[Hannah hands you a tiny pin shaped like a heart.] We do these for our most dedicated members. You earned it. You're going to be an amazing doctor. Or an amazing whatever-you-become.",
    "choices": [
      {
        "text": "[Put it on immediately]",
        "effects": {
          "mental": 7
        },
        "relationship": {},
        "reply": "[She tears up a little. She says it's allergies. It's not allergies.]",
        "standing": {
          "premed": 1
        }
      },
      {
        "text": "Hannah, you're the reason I stuck with it.",
        "effects": {
          "mental": 6
        },
        "relationship": {},
        "reply": "Stop it, I'm going to cry, and I have a lab in ten minutes.",
        "standing": {
          "premed": 1
        }
      }
    ],
    "requires": {
      "standing": {
        "premed": [
          7,
          10
        ]
      }
    },
    "note": "High-standing perk event."
  },
  {
    "id": "humanities-1",
    "npc": "lead_humanities",
    "day": "regular-fall",
    "location": "duc",
    "line": "[Felix adjusts his beret.] Welcome, welcome! This week we're arguing about whether a hot dog is a sandwich, but in the style of a Socratic dialogue. Next week, the Saint Louis Art Museum. It's free! Art should be free! Everything should be free! Within reason!",
    "choices": [
      {
        "text": "A hot dog is a taco. I will die on this hill.",
        "effects": {
          "mental": 5
        },
        "relationship": {},
        "reply": "[Felix gasps with pure joy.] A dissenter! Finally! Sit, sit, make your case.",
        "standing": {
          "humanities": 2
        }
      },
      {
        "text": "I'm in for the art museum. I've never been.",
        "effects": {
          "mental": 3,
          "smarts": 1
        },
        "relationship": {},
        "reply": "Oh, you're going to LOVE the Monet. I'm going to watch you see the Monet.",
        "standing": {
          "humanities": 1
        }
      },
      {
        "text": "I'm mostly here because my friend dragged me.",
        "effects": {
          "mental": 2
        },
        "relationship": {},
        "reply": "Every great love story starts with someone being dragged somewhere. Welcome!",
        "standing": {
          "humanities": 0
        }
      }
    ]
  },
  {
    "id": "humanities-2",
    "npc": "lead_humanities",
    "day": "last-day-classes",
    "location": "duc",
    "line": "[Felix is surrounded by stacks of paperbacks.] End-of-semester book swap! Bring a book, take a book, write one sentence about why you loved it on a sticky note. What did you bring?",
    "choices": [
      {
        "text": "My favorite book from high school. It got me through a lot.",
        "effects": {
          "mental": 6
        },
        "relationship": {},
        "reply": "[He reads your sticky note twice and presses it to his heart.] This is why we do this.",
        "standing": {
          "humanities": 2
        }
      },
      {
        "text": "Uh... my chemistry textbook?",
        "effects": {
          "mental": 2
        },
        "relationship": {},
        "reply": "[Long pause.] ...It's a bold choice. Someone will want it. Probably. We believe in second chances here.",
        "standing": {
          "humanities": 0
        }
      }
    ]
  },
  {
    "id": "humanities-3",
    "npc": "lead_humanities",
    "day": "thurtene",
    "location": "duc",
    "line": "[Felix is holding a stack of programs.] Our spring reading is tonight and I put you on the list. You don't have to read anything long. Just something that matters to you. Will you?",
    "choices": [
      {
        "text": "[Read something you wrote]",
        "effects": {
          "mental": 9,
          "energy": -3
        },
        "relationship": {},
        "reply": "[The room is quiet when you finish. Then very, very loud.] I KNEW it. I knew you had it in you.",
        "standing": {
          "humanities": 1
        }
      },
      {
        "text": "[Read a poem you love by someone else]",
        "effects": {
          "mental": 6
        },
        "relationship": {},
        "reply": "Perfect choice. You read it like it was yours.",
        "standing": {
          "humanities": 1
        }
      }
    ],
    "requires": {
      "standing": {
        "humanities": [
          7,
          10
        ]
      }
    },
    "note": "High-standing perk event.",
    "time": "evening"
  },
  {
    "id": "engineering-1",
    "npc": "lead_engineering",
    "day": "regular-fall",
    "location": "duc",
    "line": "[Quinn doesn't look up from soldering.] New member. Okay. Rules: don't touch the robot. Don't talk to the robot. The robot is named Kevin. Kevin is shy.",
    "choices": [
      {
        "text": "[Sit quietly and hand Quinn the right screwdriver without being asked]",
        "effects": {
          "smarts": 3
        },
        "relationship": {},
        "reply": "[Quinn stops. Looks at the screwdriver. Looks at you for a full second.] ...Acceptable.",
        "standing": {
          "engineering": 2
        }
      },
      {
        "text": "Hi, Kevin!",
        "effects": {
          "mental": 3
        },
        "relationship": {},
        "reply": "I said don't talk to Kevin. ...Kevin says hi.",
        "standing": {
          "engineering": 1
        }
      },
      {
        "text": "What does Kevin actually do?",
        "effects": {
          "smarts": 2
        },
        "relationship": {},
        "reply": "Nothing yet. That's the problem. That's the fun part.",
        "standing": {
          "engineering": 1
        }
      }
    ]
  },
  {
    "id": "engineering-2",
    "npc": "lead_engineering",
    "day": "last-day-classes",
    "location": "duc",
    "line": "[Kevin the robot is smoking slightly.] Kevin's motor controller is fried. Competition is in the spring. I need someone to debug the code while I rebuild the board. Do you know Python?",
    "choices": [
      {
        "text": "I'll learn it tonight.",
        "effects": {
          "smarts": 6,
          "energy": -8
        },
        "relationship": {},
        "reply": "[Quinn hands you a laptop without a word. It's 3 AM when you fix it. Quinn nods once. It's the nicest thing anyone's ever done.]",
        "standing": {
          "engineering": 2
        }
      },
      {
        "text": "Can we just turn it off and on again?",
        "effects": {
          "mental": 4
        },
        "relationship": {},
        "reply": "[Quinn turns Kevin off and on again. Kevin works.] ...I hate that that worked.",
        "standing": {
          "engineering": 1
        }
      }
    ]
  },
  {
    "id": "engineering-3",
    "npc": "lead_engineering",
    "day": "thurtene",
    "location": "duc",
    "line": "[Quinn is holding a second-place ribbon. They are making eye contact. For the first time ever.] We placed. Kevin placed. You did the code. So. Thank you. That's... that's all. Okay, bye.",
    "choices": [
      {
        "text": "Quinn. We did it. You and me and Kevin.",
        "effects": {
          "mental": 7
        },
        "relationship": {},
        "reply": "[Quinn almost smiles. Kevin beeps. You choose to believe it was a happy beep.]",
        "standing": {
          "engineering": 1
        }
      },
      {
        "text": "Same time next year?",
        "effects": {
          "mental": 5,
          "smarts": 2
        },
        "relationship": {},
        "reply": "...Yes. Obviously. Kevin needs you.",
        "standing": {
          "engineering": 1
        }
      }
    ],
    "requires": {
      "standing": {
        "engineering": [
          7,
          10
        ]
      }
    },
    "note": "High-standing perk event."
  },
  {
    "id": "recruitment-choice",
    "npc": null,
    "day": "recruitment-1",
    "location": null,
    "line": "[Recruitment week starts today. Flyers for every chapter on Frat Row are taped to your door, and your phone has twelve new group chats.] Are you going through recruitment?",
    "choices": [
      {
        "text": "Fraternity recruitment. Let's see what Bouse and Touse are all about.",
        "effects": {
          "mental": 2
        },
        "relationship": {},
        "reply": "[You put on your nicest shirt. It's a little wrinkled. It'll be fine.]",
        "setGreekTrack": "frat"
      },
      {
        "text": "Sorority recruitment. I'm so ready.",
        "effects": {
          "mental": 2
        },
        "relationship": {},
        "reply": "[You lay out four outfits, then a fifth. You go with the first one.]",
        "setGreekTrack": "sorority"
      },
      {
        "text": "Not for me. I'll hear about it from everyone else.",
        "effects": {
          "energy": 5
        },
        "relationship": {},
        "reply": "[You sleep in. Your phone buzzes eleven times. It's very peaceful.]",
        "setGreekTrack": "none"
      }
    ],
    "icon": "mental",
    "time": "morning"
  },
  {
    "id": "brody-rush-1",
    "npc": "big_frat",
    "day": "recruitment-1",
    "location": "chapter",
    "line": "[A guy in a backwards cap and a tank top in February grabs your hand.] BRO. Welcome to rush! I'm Brody. I'm gonna be honest, I already like you. I like everybody. But I like you specifically. What's your deal? Lift? Games? Vibes?",
    "choices": [
      {
        "text": "All three, honestly.",
        "effects": {
          "mental": 4
        },
        "relationship": {},
        "reply": "A COMPLETE PERSON. Bro, I'm gonna cry. Come to Bouse tonight, we're doing a cookout.",
        "impression": 2
      },
      {
        "text": "Mostly vibes. I don't really lift.",
        "effects": {
          "mental": 3
        },
        "relationship": {},
        "reply": "Bro, that's fine! I'll teach you! Not today. Today we eat burgers.",
        "impression": 1
      },
      {
        "text": "Do you always wear a tank top in February?",
        "effects": {
          "mental": 2
        },
        "relationship": {},
        "reply": "[He looks down at the tank top like he's never noticed it before.] ...Yeah, bro. The gains keep me warm.",
        "impression": 0
      }
    ],
    "requires": {
      "greekTrack": "frat"
    }
  },
  {
    "id": "brody-rush-2",
    "npc": "big_frat",
    "day": "recruitment-2",
    "location": "chapter",
    "line": "[Brody pulls you aside at Touse during the last rush event.] Real talk for a sec. This place is loud and dumb and fun. But the guys here show up for each other. Like, when my grandpa passed, the whole house drove four hours to the funeral. That's what we are. Does that sound like you?",
    "choices": [
      {
        "text": "Yeah. That's exactly what I'm looking for.",
        "effects": {
          "mental": 4
        },
        "relationship": {},
        "reply": "[He hugs you. It's a big hug. Your spine adjusts.] Bro.",
        "impression": 3
      },
      {
        "text": "I'm sorry about your grandpa, Brody.",
        "effects": {
          "mental": 3
        },
        "relationship": {},
        "reply": "Thanks, bro. He'd have liked you. He liked everybody too.",
        "impression": 2
      },
      {
        "text": "Is the food here always this good?",
        "effects": {
          "energy": 4
        },
        "relationship": {},
        "reply": "[He laughs.] Bro, the food is the second-best part. Close second.",
        "impression": 1
      }
    ],
    "requires": {
      "greekTrack": "frat"
    }
  },
  {
    "id": "brody-bid",
    "npc": "big_frat",
    "day": "bid-day",
    "location": "chapter",
    "line": "[Brody is holding an envelope and vibrating.] BRO. BRO. BRO. Open it. Open it right now. I'm not supposed to know what it says. I know what it says.",
    "choices": [
      {
        "text": "[Accept the bid]",
        "effects": {
          "mental": 10
        },
        "relationship": {},
        "reply": "[He picks you up. Off the ground. Like a trophy.] WELCOME HOME, BRO. And guess who requested to be your big?",
        "joinGreek": true
      },
      {
        "text": "[Decline the bid politely]",
        "effects": {
          "mental": -2
        },
        "relationship": {},
        "reply": "[He nods slowly.] Respect, bro. Seriously. Door's always open. Bouse always has burgers.",
        "setFlag": "declinedBid"
      }
    ],
    "requires": {
      "greekTrack": "frat",
      "impression": [
        4,
        99
      ]
    }
  },
  {
    "id": "brody-gym",
    "npc": "big_frat",
    "day": "spring-midterm",
    "location": "sumers",
    "line": "[Brody is at Sumers at 6 AM.] Little! You came! Okay, today's leg day. Tomorrow's also leg day. Leg day is a lifestyle. How you doing, though, actually? Midterms got you?",
    "choices": [
      {
        "text": "Honestly, midterms are eating me alive.",
        "effects": {
          "mental": 6,
          "smarts": 2
        },
        "relationship": {},
        "reply": "Bro. Okay. Set down the weight. Let's get breakfast and make you a study schedule. I'm good at schedules. Don't tell anyone.",
        "standing": {
          "greek": 1
        }
      },
      {
        "text": "[Lift with Brody] I'm doing great!",
        "effects": {
          "physical": 7,
          "energy": -5
        },
        "relationship": {},
        "reply": "THAT'S what I'm talking about. Proud of you, little.",
        "standing": {
          "greek": 1
        }
      }
    ],
    "requires": {
      "greekMember": true,
      "greekTrack": "frat"
    },
    "time": "morning"
  },
  {
    "id": "brody-formal",
    "npc": "big_frat",
    "day": "wild",
    "location": "chapter",
    "line": "[Brody is in a suit that is definitely too tight in the shoulders.] Spring formal, bro! I fixed your tie. Twice. Also I'm proud of you. Your first year in the house, and you crushed it. Okay, I'm done being emotional. Let's dance.",
    "choices": [
      {
        "text": "[Dance terribly with the whole chapter]",
        "effects": {
          "mental": 9,
          "energy": -5
        },
        "relationship": {},
        "reply": "[It's the best night of the year. Someone films it. You will see it on Instagram until graduation.]",
        "standing": {
          "greek": 1
        }
      },
      {
        "text": "Brody, best big ever. Seriously.",
        "effects": {
          "mental": 7
        },
        "relationship": {},
        "reply": "Bro. BRO. You can't just say that. [He has to step outside for a minute.]",
        "standing": {
          "greek": 1
        }
      }
    ],
    "requires": {
      "greekMember": true,
      "greekTrack": "frat"
    },
    "time": "evening"
  },
  {
    "id": "madison-rush-1",
    "npc": "big_sorority",
    "day": "recruitment-1",
    "location": "chapter",
    "line": "[A girl in pink with a perfect bow lights up the second she sees you.] OH MY GOSH, hi!! I love your outfit! I love your energy! I love your shoes! Okay, sorry, I'm Madison. I'm so excited to talk to you!",
    "choices": [
      {
        "text": "I love your bow! Where'd you get it?",
        "effects": {
          "mental": 4
        },
        "relationship": {},
        "reply": "I MADE it! I make all of them! I'll make you one! What colors do you like?!",
        "impression": 2
      },
      {
        "text": "Hi! Sorry, I'm a little nervous.",
        "effects": {
          "mental": 3
        },
        "relationship": {},
        "reply": "Aww, don't be! Everyone's nervous! I cried in the bathroom during my rush. In a cute way.",
        "impression": 2
      },
      {
        "text": "What's the chapter actually like? Like, honestly.",
        "effects": {
          "smarts": 1
        },
        "relationship": {},
        "reply": "[She pauses mid-sparkle.] Honestly? Busy. Loud. Lots of glitter. But they're my best friends.",
        "impression": 1
      }
    ],
    "requires": {
      "greekTrack": "sorority"
    }
  },
  {
    "id": "madison-rush-2",
    "npc": "big_sorority",
    "day": "recruitment-2",
    "location": "chapter",
    "line": "[Madison is fixing her hair in a compact mirror between conversations.] Okay, wait, I have to look perfect for the photo. Is my hair okay? Is my face okay? Is everything okay?",
    "choices": [
      {
        "text": "You look great. But you don't have to be perfect, you know.",
        "effects": {
          "mental": 3
        },
        "relationship": {},
        "reply": "[She lowers the mirror.] ...Huh. Nobody's ever said that to me. I think I needed to hear that.",
        "impression": 3
      },
      {
        "text": "Here, let me fix the back for you.",
        "effects": {
          "mental": 3
        },
        "relationship": {},
        "reply": "You're a lifesaver! Okay, now YOU have to be in the photo with me.",
        "impression": 2
      },
      {
        "text": "Honestly, I didn't notice anything wrong.",
        "effects": {},
        "relationship": {},
        "reply": "Really?! Okay! Good! Great! [She checks the mirror one more time.]",
        "impression": 1
      }
    ],
    "requires": {
      "greekTrack": "sorority"
    }
  },
  {
    "id": "madison-bid",
    "npc": "big_sorority",
    "day": "bid-day",
    "location": "chapter",
    "line": "[Madison is holding a glittery envelope and literally bouncing.] Open it open it open it! I wasn't supposed to tell you but I'm terrible at secrets! Open it!",
    "choices": [
      {
        "text": "[Accept the bid]",
        "effects": {
          "mental": 10
        },
        "relationship": {},
        "reply": "[She screams. Everyone screams. You're wearing a matching shirt within ninety seconds.] I asked to be your big! We're going to be SO cute!",
        "joinGreek": true
      },
      {
        "text": "[Decline the bid politely]",
        "effects": {
          "mental": -2
        },
        "relationship": {},
        "reply": "[Her smile stays bright, but softer.] That's okay! Really! We'll still get coffee. You're still my favorite.",
        "setFlag": "declinedBid"
      }
    ],
    "requires": {
      "greekTrack": "sorority",
      "impression": [
        4,
        99
      ]
    }
  },
  {
    "id": "madison-photoshoot",
    "npc": "big_sorority",
    "day": "spring-midterm",
    "location": "chapter",
    "line": "[Madison has a ring light, three outfits, and a schedule.] Chapter photoshoot for the Instagram! Okay, so I need you to look effortless, which takes about two hours. Ready?",
    "choices": [
      {
        "text": "Let's do it. Make me look effortless.",
        "effects": {
          "mental": 4,
          "energy": -6
        },
        "relationship": {},
        "reply": "[Two hours later, the photo is incredible. You look effortless. You are exhausted.]",
        "standing": {
          "greek": 1
        }
      },
      {
        "text": "Can we do one candid one where we're just laughing?",
        "effects": {
          "mental": 6
        },
        "relationship": {},
        "reply": "[She hesitates, then laughs for real. That's the one that gets posted.] Okay. You were right. That one's the best one.",
        "standing": {
          "greek": 1
        }
      }
    ],
    "requires": {
      "greekMember": true,
      "greekTrack": "sorority"
    },
    "time": "afternoon"
  },
  {
    "id": "madison-formal",
    "npc": "big_sorority",
    "day": "wild",
    "location": "chapter",
    "line": "[Madison hands you a corsage she made herself.] Spring formal! I made your corsage! It matches your shoes! I'm so proud of you, little! You made this year SO much more fun. Okay, I'm going to cry and ruin my mascara.",
    "choices": [
      {
        "text": "[Hug her, mascara be damned]",
        "effects": {
          "mental": 9
        },
        "relationship": {},
        "reply": "[Her mascara is ruined. She doesn't care at all. That's new.]",
        "standing": {
          "greek": 1
        }
      },
      {
        "text": "Best big in the whole chapter.",
        "effects": {
          "mental": 7
        },
        "relationship": {},
        "reply": "In the whole WORLD. Say whole world.",
        "standing": {
          "greek": 1
        }
      }
    ],
    "requires": {
      "greekMember": true,
      "greekTrack": "sorority"
    },
    "time": "evening"
  },
  {
    "id": "no-bid",
    "npc": null,
    "day": "bid-day",
    "location": null,
    "line": "[Bid Day. Your phone is quiet. You didn't get a bid this time.] It stings a little. Okay, more than a little.",
    "choices": [
      {
        "text": "[Text Luke and Poppy] Bear's Den? I need tenders.",
        "effects": {
          "mental": 5,
          "energy": 3
        },
        "relationship": {},
        "reply": "[They're both there in ten minutes. Luke brings extra sauce. Poppy brings a hug.]",
        "setFlag": "noBid"
      },
      {
        "text": "[Go for a long walk around Forest Park]",
        "effects": {
          "mental": 4,
          "physical": 3
        },
        "relationship": {},
        "reply": "[By the time you get back, you feel more like yourself.]",
        "setFlag": "noBid"
      }
    ],
    "requires": {
      "greekTrack": [
        "frat",
        "sorority"
      ],
      "impression": [
        -99,
        3
      ]
    },
    "icon": "mental",
    "note": "Plays instead of the bid if the impression score is below 4.",
    "time": "morning"
  },
  {
    "id": "luke-pizza",
    "npc": "luke",
    "day": null,
    "location": "village",
    "line": "[Luke is sitting next to a pizza box that is bigger than his desk.] I ordered a pizza for one. It's an extra large. I'm a man of ambition. Help me.",
    "choices": [
      {
        "text": "[Grab a slice. Then three more.]",
        "effects": {
          "energy": 6,
          "physical": -2
        },
        "relationship": {
          "luke": 2
        },
        "reply": "[You finish the whole thing together. Luke calls it 'a team-building exercise.']"
      },
      {
        "text": "Did you eat a vegetable this week?",
        "effects": {
          "mental": 3
        },
        "relationship": {
          "luke": 1
        },
        "reply": "Pizza has tomato sauce. Tomatoes are a fruit. So I've eaten a fruit. Checkmate."
      }
    ],
    "time": "evening"
  },
  {
    "id": "luke-notes",
    "npc": "luke",
    "day": null,
    "location": "olin",
    "line": "[Luke slides into the seat next to you.] Hey, so, totally unrelated, but do you have the notes from Tuesday? I was there. Spiritually.",
    "choices": [
      {
        "text": "[Hand them over] You owe me Bear's Den.",
        "effects": {
          "energy": 3
        },
        "relationship": {
          "luke": 2
        },
        "reply": "Deal. You're a legend. I'm putting you in my will. I don't have anything, but still."
      },
      {
        "text": "Only if you actually study them with me.",
        "effects": {
          "smarts": 3
        },
        "relationship": {
          "luke": 1
        },
        "reply": "[Groan.] ...Fine. You drive a hard bargain. [He actually learns something.]"
      },
      {
        "text": "Not this time. You've got to go to class, man.",
        "effects": {},
        "relationship": {
          "luke": -1
        },
        "reply": "[He clutches his chest like you've wounded him.] ...You're right. I hate it."
      }
    ],
    "time": "afternoon"
  },
  {
    "id": "poppy-sunrise",
    "npc": "poppy",
    "day": null,
    "location": "mudd",
    "line": "[It's 6:30 AM. Poppy is stretching on Brookings Quad.] You're up! Perfect timing! Sunrise run? It's so pretty when the light hits Brookings. I promise it's worth waking up for. Mostly.",
    "choices": [
      {
        "text": "[Run with her]",
        "effects": {
          "physical": 6,
          "mental": 4,
          "energy": -4
        },
        "relationship": {
          "poppy": 2
        },
        "reply": "[The sun comes up over the towers. Poppy was right. It was worth it.]"
      },
      {
        "text": "Sunrise walk? I'm not a morning-run person.",
        "effects": {
          "physical": 3,
          "mental": 3
        },
        "relationship": {
          "poppy": 1
        },
        "reply": "Walk works! Walking is just running that respects itself."
      }
    ],
    "time": "morning"
  },
  {
    "id": "poppy-quiz",
    "npc": "poppy",
    "day": null,
    "location": "olin",
    "line": "[Poppy is staring at a quiz with a red 58 on it. She's not crying. She's very close to crying.] It's fine. It's one quiz. I'm fine. I'm going to be a doctor who failed one bio quiz, and that's fine.",
    "choices": [
      {
        "text": "[Sit down next to her] One quiz doesn't decide anything. Want to go over it together?",
        "effects": {
          "smarts": 2,
          "mental": 2
        },
        "relationship": {
          "poppy": 3
        },
        "reply": "[She sniffles, then pulls out a highlighter.] ...Yeah. Okay. Thank you."
      },
      {
        "text": "Bear's Den. Ice cream. Now. Doctor's orders.",
        "effects": {
          "energy": 4,
          "mental": 3
        },
        "relationship": {
          "poppy": 2
        },
        "reply": "[She laughs, finally.] You're not a doctor. ...But I accept your prescription."
      }
    ],
    "time": "afternoon"
  },
  {
    "id": "huy-gerald",
    "npc": "roommate",
    "day": null,
    "location": "room",
    "line": "[Huy is kneeling next to Gerald. Gerald is drooping.] Gerald is not well. I have read eleven articles. They all disagree.",
    "choices": [
      {
        "text": "[Help them move Gerald into the sunlight]",
        "effects": {
          "mental": 3
        },
        "relationship": {
          "roommate": 3
        },
        "reply": "[By evening, Gerald perks up a little. Huy says 'thank you' twice, which is a record.]"
      },
      {
        "text": "Did... someone water Gerald?",
        "effects": {
          "mental": 2
        },
        "relationship": {
          "roommate": -1
        },
        "reply": "[Huy slowly turns to look at you.] ...Did you water Gerald."
      },
      {
        "text": "He's a plant, Huy. He'll be fine.",
        "effects": {},
        "relationship": {
          "roommate": -2
        },
        "reply": "He is not 'a plant.' He is Gerald. [Huy turns back to Gerald.]"
      }
    ],
    "requires": {
      "relationship": {
        "roommate": [
          -3,
          10
        ]
      }
    }
  },
  {
    "id": "huy-cooking",
    "npc": "roommate",
    "day": null,
    "location": "room",
    "line": "[Huy is making noodles in a rice cooker. This is against dorm rules. It smells incredible.] You did not see this. Also, do you want some?",
    "choices": [
      {
        "text": "I saw nothing. And yes. Absolutely yes.",
        "effects": {
          "energy": 7,
          "mental": 3
        },
        "relationship": {
          "roommate": 2
        },
        "reply": "[It's the best thing you've eaten all semester. You keep the secret forever.]"
      },
      {
        "text": "Huy, Jordan's going to smell this from down the hall.",
        "effects": {
          "energy": 5,
          "mental": 4
        },
        "relationship": {
          "roommate": 1
        },
        "reply": "Jordan already knows. Jordan had a bowl. Jordan said 'I didn't see this' also."
      }
    ],
    "requires": {
      "relationship": {
        "roommate": [
          3,
          10
        ]
      }
    },
    "time": "evening"
  },
  {
    "id": "ra-movie-night",
    "npc": "ra",
    "day": null,
    "location": "room",
    "line": "[Jordan is carrying a projector and a giant bag of popcorn.] Floor movie night! We're watching something terrible on purpose. Attendance is optional but strongly, strongly encouraged.",
    "choices": [
      {
        "text": "I'm in. I'll bring blankets.",
        "effects": {
          "mental": 6,
          "energy": -2
        },
        "relationship": {
          "ra": 2
        },
        "reply": "You're a hero. Blankets are the backbone of movie night."
      },
      {
        "text": "I can't, I have too much homework.",
        "effects": {
          "smarts": 3
        },
        "relationship": {
          "ra": 0
        },
        "reply": "Valid! Responsible! I'll save you popcorn. Probably. It's a big floor."
      }
    ],
    "time": "evening"
  },
  {
    "id": "prof-coffee",
    "npc": "professor",
    "day": null,
    "location": "olin",
    "line": "[Prof. Hargrove is in line for coffee behind you. He looks at your order like it's a personal insult.] A caramel... something. With whipped cream. At 9 AM.",
    "choices": [
      {
        "text": "[Order him a black coffee too]",
        "effects": {
          "energy": -1
        },
        "relationship": {
          "professor": 2
        },
        "reply": "[He stares at the cup for a long time.] ...This is bribery. [He takes it anyway.]"
      },
      {
        "text": "Don't judge my caramel something.",
        "effects": {
          "mental": 2
        },
        "relationship": {
          "professor": 0
        },
        "reply": "I judge everything. It's the only part of the job I'm good at."
      }
    ],
    "time": "morning"
  }
];
