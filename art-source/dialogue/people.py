# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""All NPC encounters, barks and epilogues. Single source for the JS data and the readable script."""


def C(text, reply, fx=None, rel=None, **kw):
    d = dict(text=text, effects=fx or {}, relationship=rel or {}, reply=reply)
    d.update(kw)
    return d


def E(id, npc, day, location, line, choices, **kw):
    d = dict(id=id, npc=npc, day=day, location=location, line=line, choices=choices)
    d.update(kw)
    return d


R = lambda **k: k  # relationship shorthand: R(roommate=2)

ENCOUNTERS = []
add = ENCOUNTERS.append

# =====================================================================
# HUY (roommate) — approved sample
# =====================================================================
add(E("huy-movein", "roommate", "move-in", None,
      "[Huy is already unpacked. Their side of the room is spotless. There is one small plant on the windowsill.] Hi. I took the left side. That is Gerald. Please do not water Gerald.",
      [C("Got it. Right side's mine. Gerald is safe with me.", "[Huy nods once. It feels like a big deal.]", rel=R(roommate=2)),
       C("Hiii! We should get dinner, explore campus, make a roommate playlist—", "[Huy slowly puts in one earbud.] Maybe.", {"mental": 2}, R(roommate=-2)),
       C("Who names a plant Gerald?", "Gerald named himself.", {"mental": 3}, R(roommate=-1))]))
add(E("huy-typing", "roommate", "regular-fall", "room",
      "[It's almost midnight. Huy is typing very, very loudly.]",
      [C("Could you type a little quieter?", "[The typing gets slower. Somehow it is louder.]", {"energy": 4}, R(roommate=-1)),
       C("[Grab your pillow and sleep in the lounge]", "[In the morning there's a sticky note on your door: \"sorry.\" Just that.]", {"energy": -6}, R(roommate=2)),
       C("...What are you even working on?", "A compiler. For fun. [pause] Do you want to see?", {"smarts": 3, "energy": -8}, R(roommate=2))]))
add(E("huy-study-offer", "roommate", "first-midterm", "room",
      "[Huy is looking at your notes over your shoulder.] Your notes are a choice. I study at nine. You may sit.",
      [C("Wait, are you inviting me to study with you?", "No. I am informing you of a chair.", {"smarts": 4}, R(roommate=2), unlock="studyWithHuy"),
       C("Are you saying my notes are bad?", "Yes.", {"mental": -2}, R(roommate=-1)),
       C("Thanks, but I study better alone.", "Okay. The chair will be there.", {"mental": 2})],
      requires={"relationship": {"roommate": [3, 10]}}))
add(E("huy-halloween", "roommate", "halloween", "room",
      "[Huy is wearing what they wear every day.] I am dressed as a student who has a problem set due Monday.",
      [C("Come to the Village with me, it'll be fun!", "I will be here. With Gerald. Have fun for both of us.", {"mental": 3, "energy": -4}, R(roommate=-1)),
       C("Want to stay in and watch a scary movie?", "...I will make popcorn. Correctly.", {"energy": 3}, R(roommate=2)),
       C("Honestly? Scariest costume on campus.", "[Huy almost smiles. Almost.]", rel=R(roommate=1))]))
add(E("huy-thanksgiving", "roommate", "thanksgiving", "room",
      "[The floor is empty. Huy is sitting on their bed with a granola bar.] My flight home is in December. It is fine. Bear's Den is closed. It is fine.",
      [C("I'm staying an extra day. We're getting Thanksgiving food. My treat.", "[Long pause.] ...Okay. Thank you. I mean it.", {"energy": -3}, R(roommate=4)),
       C("I'll bring you back leftovers, I promise.", "Gerald and I will be waiting.", rel=R(roommate=2)),
       C("Ooh, you get the whole floor to yourself. Enjoy the quiet!", "[Huy says nothing. Somehow, Gerald looks sad.]", rel=R(roommate=-2))]))
add(E("huy-snacks", "roommate", "spring-first-day", "room",
      "[Huy holds out a container.] My mom sent snacks from home. She said, \"Share with the roommate.\" So. I'm sharing with the roommate. Also, I got a new plant. I named it after you.",
      [C("You named a PLANT after me?!", "It's very small. Don't read into it. [They're smiling.]", {"mental": 4}, R(roommate=1)),
       C("Tell your mom I said thank you!", "She already likes you more than me.", {"energy": 4}, R(roommate=1))],
      requires={"relationship": {"roommate": [7, 10]}}))
add(E("huy-room-change", "roommate", "spring-midterm", "room",
      "[Huy is packing.] I requested a room change. It is not you. It is partially you.",
      [C("Wait. I've been a bad roommate. Can we try again?", "[Huy stops packing.] ...One more chance. Gerald votes yes.", rel=R(roommate=4),
         note="Cancels the move only if Huy ends above -5."),
       C("Fair enough. Good luck, Huy.", "Good luck to you also. [They leave Gerald behind. On purpose?]", {"mental": -3}, setFlag="huyMovedOut")],
      requires={"relationship": {"roommate": [-10, -5]}}))
add(E("huy-housing", "roommate", "last-day", "room",
      "[Huy is holding two housing forms.] Room selection is next week. I need a roommate who doesn't water Gerald. You are the only one I trust.",
      [C("Roommates again. Obviously.", "[Huy writes your name down immediately. They had it pre-filled.]", {"mental": 5}, R(roommate=3), setFlag="roomTogether"),
       C("I'm actually rooming with someone else... but I'll visit Gerald.", "...Okay. Visit often. He'll miss you. I will also.", {"mental": -2}, R(roommate=1))],
      requires={"relationship": {"roommate": [5, 10]}}))

# =====================================================================
# JORDAN (RA) — carefree, only cares that the fun is safe
# =====================================================================
add(E("ra-welcome", "ra", "move-in", None,
      "[A lanyard. A huge grin. A clipboard they are clearly not reading.] Hey hey, welcome to the floor! I'm Jordan, your RA. Three rules: be nice, be safe, and if you set off the fire alarm with popcorn, you're buying the floor more popcorn.",
      [C("Those are honestly the best rules I've ever heard.", "Right?? Res Life gave me forty pages. I summarized.", {"mental": 3}, R(ra=2)),
       C("Is there a quiet-hours policy? I'm a light sleeper.", "Officially? 11 PM. Unofficially? Knock on my door and I'll handle it. That's the job.", {"energy": 2}, R(ra=1)),
       C("What happens if I break the rules?", "Depends. Are you asking for a friend, or are you the friend?", {"mental": 2}, R(ra=-1))]))
add(E("ra-noise", "ra", "labor-day", "village",
      "[It's 11 PM. The Village common room is LOUD. Jordan appears in the doorway in pajamas.] Okay! Fun is happening! I love that for everyone. But the walls are made of paper and the paper is filing complaints.",
      [C("[Turn the music down and help clean up]", "MVP. Genuinely. You're on my good list. It's a real list. It's laminated.", {"energy": -4}, R(ra=3)),
       C("Five more minutes? It's a long weekend!", "[Jordan sighs the sigh of someone who was also a freshman once.] Five. I'm counting. Out loud.", {"mental": 3}, R(ra=-1)),
       C("It wasn't me, I was just leaving.", "Mm-hm. Your name's on the speaker, friend.", {"mental": -3}, R(ra=-3), setFlag="writtenUp")]))
add(E("ra-halloween", "ra", "halloween", None,
      "[A flyer slides under your door, then Jordan's head pokes in.] Happy Halloween! Quick PSA: costumes good, buddy system good, walking home alone at 2 AM dressed as a traffic cone, not good. Got a plan tonight?",
      [C("Yep, I've got a group and we're walking back together.", "Love a plan. Love a group. Have the best night.", {"mental": 2}, R(ra=2)),
       C("Honestly I'm staying in and eating the candy myself.", "Valid. Elite, even. Save me a Twix.", {"energy": 3}, R(ra=1)),
       C("Plan? I'm going to wing it.", "[Jordan writes their number on your hand in marker.] Wing it with this, then.", {"mental": 1}, R(ra=0))]))
add(E("ra-finals", "ra", "fall-finals", None,
      "[Jordan is going door to door with a basket.] Finals care package! Granola bar, earplugs, a sticky note that says 'you got this.' How are you actually doing?",
      [C("Honestly? Not great. I'm really stressed.", "Thank you for telling me. Seriously. Habif's open late this week, and my door's open always. Want me to walk over with you sometime?", {"mental": 6}, R(ra=2)),
       C("I'm fine! Totally fine. Everything is fine.", "[Jordan gives you a second granola bar without a word.]", {"energy": 3}, R(ra=1)),
       C("Can I have two care packages?", "...You can have two care packages.", {"energy": 5}, R(ra=1))]))
add(E("ra-wild", "ra", "wild", None,
      "[Jordan is wearing a fanny pack full of water bottles.] WILD DAY! I am contractually obligated to say: hydrate. I am personally obligated to say: have the best day ever.",
      [C("[Take a water bottle] Yes, captain.", "That's what I like to hear. Go have fun!", {"physical": 4}, R(ra=2)),
       C("You should come with us!", "I'll be there in spirit. And also physically, at the first aid tent. Wave at me!", {"mental": 3}, R(ra=1))]))
add(E("ra-goodbye", "ra", "last-day", None,
      "[Jordan is taking down the floor's door decorations, one name tag at a time.] Last day, huh. You were a good one this year. Hey, actually... RA applications are open. You should think about it.",
      [C("Me? An RA? ...You really think so?", "I know so. You made this floor better. I'll write you a rec.", {"mental": 6}, R(ra=2), setFlag="raRec"),
       C("No way, I've seen your job. You deal with the popcorn people.", "Fair. Bring me popcorn next year anyway.", {"mental": 3}, R(ra=1))],
      requires={"relationship": {"ra": [5, 10]}}))
add(E("ra-goodbye-low", "ra", "last-day", None,
      "[Jordan is taking down door decorations. They pause at yours.] Last day! We had a... memorable year. Do me one favor next year? Fewer incident reports. For my sake.",
      [C("Yeah. Sorry about all that.", "Hey, everybody's figuring it out. Have a good summer, okay?", {"mental": 2}, R(ra=1)),
       C("No promises.", "[Jordan laughs in a way that sounds a little tired.]", {}, R(ra=-1))],
      requires={"relationship": {"ra": [-10, 4]}}))

# =====================================================================
# LUKE — BUCS, nerdy gamer, lazy, always eating. Romance option.
# =====================================================================
add(E("luke-meet", "luke", "first-day", "bd",
      "[A guy in a camel sweater is staring at the Bear's Den menu like it's a final exam.] Okay. Chicken tenders or the stir-fry. This is the most important decision I'll make all semester. I'm Luke, by the way. BUCS. Business plus computer science. So I'm bad at two things.",
      [C("Tenders. Obviously. And get extra sauce.", "A person of culture. Sit with me. That's an order.", {"energy": 4}, R(luke=2)),
       C("Get both and share with me.", "Bold. Respect. You're paying for the stir-fry.", {"energy": 5}, R(luke=3)),
       C("Wait, you're doing two majors and you're this relaxed?", "Relaxed is a strong word. Horizontal is more accurate.", {"smarts": 1}, R(luke=1))]))
add(E("luke-gaming", "luke", "labor-day", "village",
      "[Luke is in a beanbag that has fully absorbed him.] It's Labor Day, which means no labor. I have two controllers and zero responsibilities. Join me.",
      [C("[Grab a controller] One game.", "[It was not one game.] We are SO good at this. We should be professionals.", {"mental": 6, "energy": -5, "smarts": -2}, R(luke=2)),
       C("Shouldn't you be doing your CSE homework?", "Shouldn't YOU be doing your homework? ...Fine. Thirty minutes. Then we game.", {"smarts": 3, "mental": 1}, R(luke=1)),
       C("Can't, I'm going to the gym.", "Respect. I'll be here. Maintaining the beanbag.", {"physical": 2}, R(luke=-1))]))
add(E("luke-halloween", "luke", "halloween", "village",
      "[Luke is wearing a cardboard box with 'ERROR 404' written on it.] I'm a 404 page. Costume not found. Get it? It took me eleven minutes, and nine of those were finding the box.",
      [C("That's genuinely so funny. I love it.", "FINALLY. Someone appreciates art. You can have my candy corn. Nobody wants it, but still.", {"mental": 5}, R(luke=2)),
       C("Want to go trick-or-treating at the Village?", "Free food? Door to door? This is my Olympics.", {"mental": 4, "energy": -3}, R(luke=2)),
       C("Bro, that's the laziest costume I've ever seen.", "Lazy? It's EFFICIENT. ...Okay, it's lazy.", {"mental": 2}, R(luke=-1))]))
add(E("luke-cram", "luke", "second-midterm", "olin",
      "[Luke has his head on a stack of notes.] My accounting midterm is tomorrow and I have learned nothing. I have learned that I should have learned something. Help.",
      [C("Okay. Coffee, flashcards, no phones. I'll quiz you.", "[Two hours later] I... I think I understand debits now? Who ARE you?", {"smarts": 3, "energy": -6}, R(luke=3)),
       C("Same, honestly. Let's get Bear's Den and give up together.", "Solidarity. Tenders now, panic later.", {"energy": 4, "smarts": -3}, R(luke=1)),
       C("Sorry, I have my own midterm to study for.", "Yeah, no, totally fair. Good luck. [He looks at his notes like they betrayed him.]", {"smarts": 2}, R(luke=-1))]))
add(E("luke-winter", "luke", "last-final", "bd",
      "[Luke is holding two cups of hot chocolate.] Last final, done. I got you one. It's not a big deal. It's just hot chocolate. It's a medium. I didn't overthink it at all.",
      [C("This is so nice. Thanks, Luke.", "Yeah, well. You made this semester way less bad. Merry whatever-you-celebrate.", {"mental": 4}, R(luke=2)),
       C("Did you just use your last meal swipe on me?", "...Maybe. I'll survive on vibes until January.", {"energy": 3}, R(luke=2))],
      requires={"relationship": {"luke": [3, 10]}}))
add(E("luke-spring", "luke", "recruitment-2", "village",
      "[Luke is surrounded by takeout containers.] New semester, new me. I'm going to start going to the gym. Starting tomorrow. Or the day after. Eventually.",
      [C("I'll go with you tomorrow. No excuses.", "Ugh. Fine. You're the only person I'd do this for.", {"physical": 3}, R(luke=2)),
       C("Or we could just order another pizza.", "THIS is why we're friends.", {"energy": 3, "physical": -2}, R(luke=1))]))

# =====================================================================
# POPPY — pre-med, runner, goofy, diligent, supportive. Romance option.
# =====================================================================
add(E("poppy-meet", "poppy", "first-day", "sumers",
      "[A girl in a brown jacket jogs up, completely out of breath.] Hi! Sorry! I'm Poppy. I'm doing a 'run every morning' thing and it's day one and I think I'm dying. Do you know where the water fountain is?? Also, hi. I said that.",
      [C("[Hand her your water bottle] Here. You're doing great.", "You're an angel. A water angel. I'm going to remember this forever.", {"mental": 2}, R(poppy=3)),
       C("Want a running buddy? I could use the motivation.", "YES. Tomorrow, 7 AM, here. You can't back out, I've already decided we're friends.", {"physical": 4, "energy": -2}, R(poppy=2)),
       C("Day one? You've got this. Fountain's inside.", "Thank you! If I pass out, tell my orgo professor I tried.", rel=R(poppy=1))]))
add(E("poppy-olin", "poppy", "regular-fall", "olin",
      "[Poppy has six highlighters and color-coded flashcards.] Okay so pink is bio, yellow is chem, and green is 'things I will absolutely forget.' Want to study together? I'll quiz you, you quiz me, we both become doctors. Or whatever you're becoming.",
      [C("Yes. Teach me the highlighter system.", "Lesson one: you can never have too many highlighters. Lesson two: see lesson one.", {"smarts": 5, "energy": -4}, R(poppy=2)),
       C("Only if we take a snack break every hour.", "Every hour? Every thirty minutes. I'm diligent, not a monster.", {"smarts": 3, "energy": 2}, R(poppy=2)),
       C("Honestly I'm not really in a studying mood.", "That's okay! I'll save you a seat for next time.", {"mental": 2}, R(poppy=0))]))
add(E("poppy-midterm", "poppy", "second-midterm", "sumers",
      "[Poppy is sprinting laps like she's being chased.] I'm stress-running! Is that a thing? It's a thing now. My chem midterm is tomorrow. Run with me so I don't think about it.",
      [C("[Run with her] Last one to the track buys Bear's Den!", "[You both lose, technically, because you both stop to laugh.] Okay. I feel better. Thank you.", {"physical": 5, "energy": -5, "mental": 3}, R(poppy=3)),
       C("You'd feel better if you got some sleep.", "...Ugh, you're right. I hate when people are right. Goodnight!", {"energy": 2}, R(poppy=1)),
       C("You're going to do great. You always study harder than anyone.", "[She stops running.] ...That's really nice. I needed that.", {"mental": 2}, R(poppy=2))]))
add(E("poppy-finals", "poppy", "fall-finals", "olin",
      "[Poppy slides a sticky note across your desk. It's a little drawing of you, crushing your final.] I drew you winning. It's medically accurate.",
      [C("This is going on my wall. Forever.", "Good! I'll draw you one for every final. You'll have a whole gallery.", {"mental": 5}, R(poppy=2)),
       C("Okay, now I have to draw you one.", "[Your drawing is terrible. She loves it. She shows everyone.]", {"mental": 4}, R(poppy=3))]))
add(E("poppy-checkin", "poppy", None, None,
      "[Poppy knocks and comes in with two teas.] Hey. You've seemed kind of off lately. You don't have to talk about it. I just brought tea and I'm going to sit here for a bit. Is that okay?",
      [C("Yeah. That's... really okay. Thanks, Poppy.", "[She sits with you for an hour. Neither of you says much. It helps.]", {"mental": 10}, R(poppy=2)),
       C("I've just been really overwhelmed. Can I vent?", "Always. Go. I'm all ears. And tea.", {"mental": 12, "energy": -2}, R(poppy=3))],
      trigger="lowMental", requires={"relationship": {"poppy": [3, 10]}}, oncePer="semester",
      note="Not on the calendar: fires at the start of a day when Mental Health < 35 and Poppy >= 3, once per semester."))
add(E("poppy-spring", "poppy", "recruitment-1", "mudd",
      "[Poppy is lying on Mudd Field in the snow-melt sun.] I signed up for a half marathon. In April. I've never run more than three miles. Am I insane? Don't answer that.",
      [C("You're not insane. I'll train with you.", "WAIT, really?? Okay. We're doing this. We're half-marathon people now.", {"physical": 4}, R(poppy=3)),
       C("You're a little insane. But you'll crush it.", "A little insane is my brand. Thank you!", {"mental": 3}, R(poppy=1))]))

# =====================================================================
# ROMANCE: Valentine's asks (game picks the higher of the two if both >= 7)
# =====================================================================
add(E("luke-valentines", "luke", "valentines", "bd",
      "[Luke is holding a single chicken tender in a napkin like it's a rose.] Okay. So. I'm bad at this. I'm bad at most things that aren't video games. But I really like hanging out with you. Like... a lot. Would you maybe want to go on a date? An actual one. I'll even put on real pants.",
      [C("[Take the tender] Yes. A thousand percent yes.", "[He exhales like he's been holding his breath since September.] Okay. Okay! Real pants it is.", {"mental": 8}, R(luke=2), setRomance="luke"),
       C("Luke, you're one of my best friends. I don't want to lose that.", "[He nods, a little too fast.] No, yeah. Totally. Best friends is great. Best friends is the best one.", {"mental": -2}, R(luke=-2), setFlag="lukeDeclined")],
      requires={"relationship": {"luke": [7, 10]}, "romance": None},
      note="Only one Valentine's ask happens: if both Luke and Poppy qualify, the higher score asks (tie: most recently raised)."))
add(E("poppy-valentines", "poppy", "valentines", "sumers",
      "[Poppy is pink in the face, and not from running.] Okay, I practiced this on my roommate so it should go fine. Um. I like you. Like, LIKE you like you. Would you want to go on a date? You can say no! But please don't say no. But you can!",
      [C("Poppy. Yes. Obviously yes.", "[She does a tiny victory jump.] Sorry. That was involuntary. I'm so happy.", {"mental": 8}, R(poppy=2), setRomance="poppy"),
       C("You mean so much to me as a friend. I don't want to change that.", "[Her smile wobbles, then holds.] That's okay. Really. You're still my running buddy, right?", {"mental": -2}, R(poppy=-2), setFlag="poppyDeclined")],
      requires={"relationship": {"poppy": [7, 10]}, "romance": None}))
# dates (only if dating)
add(E("luke-date-thurtene", "luke", "thurtene", "mudd",
      "[Luke has won you a giant stuffed bear at Thurtene. It took him fourteen tries. He is sweating.] I'm not going to say how much money that cost. I am going to say it was worth it.",
      [C("[Hug the bear, then hug Luke]", "[He turns the exact color of the bear's bow tie.]", {"mental": 8}, R(luke=1)),
       C("Funnel cake. Now. I'm buying.", "Marry me. That's a joke. Mostly. Funnel cake!", {"mental": 5, "energy": 4}, R(luke=1))],
      requires={"romance": "luke"}))
add(E("luke-date-wild", "luke", "wild", "mudd",
      "[Luke is holding your hand on Brookings Quad while the stage lights come up.] This is the first concert I've been to where I'm not watching it on a stream. It's way better in person. Mostly because you're here.",
      [C("That was so cheesy.", "I know. I practiced it. Was it good though?", {"mental": 6}, R(luke=1)),
       C("[Squeeze his hand] Best night of the year.", "[He squeezes back and doesn't let go for the whole set.]", {"mental": 7}, R(luke=1))],
      requires={"romance": "luke"}))
add(E("poppy-date-thurtene", "poppy", "thurtene", "mudd",
      "[Poppy has dragged you onto the tallest ride at Thurtene.] Okay, I want to be clear: I am terrified. I am a future doctor and I know exactly how many bones are in the human body and I'm thinking about all of them.",
      [C("[Hold her hand] I've got you.", "[She screams the entire ride and laughs the entire time after.]", {"mental": 8}, R(poppy=1)),
       C("Two hundred and six. You're welcome.", "[She laughs so hard she forgets to be scared.]", {"mental": 6, "smarts": 1}, R(poppy=1))],
      requires={"romance": "poppy"}))
add(E("poppy-date-wild", "poppy", "wild", "mudd",
      "[Poppy is on your shoulders for exactly one song before you both fall over on Brookings Quad.] I'm okay! I'm a medical professional! Mostly! Are YOU okay?",
      [C("[Laughing on the grass] Never been better.", "[She lies down next to you and you watch the rest of the show from the grass.]", {"mental": 8}, R(poppy=1)),
       C("Diagnosis, Doctor?", "Acute happiness. Very serious. No cure.", {"mental": 6}, R(poppy=1))],
      requires={"romance": "poppy"}))

# =====================================================================
# PROF. HARGROVE — strict, mean, hates his life
# =====================================================================
add(E("prof-syllabus", "professor", "first-day", "olin",
      "[Prof. Hargrove is holding a coffee mug that says WORLD'S OKAYEST PROFESSOR. Someone gave it to him as a joke. He uses it unironically.] You're in my 10 AM. I recognize the face of someone who hasn't read the syllabus.",
      [C("I've read it twice, actually.", "[He blinks.] ...Hm. Don't let it go to your head. The syllabus is the easy part.", {"smarts": 2}, R(professor=2)),
       C("Is there a syllabus quiz? For extra credit?", "There is no extra credit. There is only credit, and the lack of it.", {"mental": -1}, R(professor=0)),
       C("Is the attendance policy strict?", "I don't take attendance. The midterm takes attendance.", {"mental": -2}, R(professor=-1))]))
add(E("prof-office-hours", "professor", "first-midterm", "olin",
      "[Prof. Hargrove looks up from grading. He looks like he hasn't slept since 2009.] Office hours. Nobody comes to office hours. Why are you at office hours?",
      [C("I had a question about problem four. I think I understand it, but I want to be sure.", "[He actually puts the pen down.] ...That's the right question. Sit.", {"smarts": 6, "energy": -2}, R(professor=3)),
       C("Will this be on the exam?", "Everything is on the exam. Life is on the exam.", {"mental": -2}, R(professor=-1)),
       C("Honestly, I just wanted to introduce myself.", "[Long silence.] Hargrove. You already knew that. Was there anything else?", {"mental": 1}, R(professor=1))]))
add(E("prof-midterm-back", "professor", "second-midterm", "olin",
      "[Prof. Hargrove hands back the first midterm. He does not look at you.] The class average was a 61. I've stopped expecting anything. It makes the disappointment more efficient.",
      [C("Can I ask what I got wrong? I want to fix it before the next one.", "[He sighs, but he circles three things on your exam and writes 'better' next to one.]", {"smarts": 4}, R(professor=2)),
       C("A 61? Maybe the test was too hard?", "The test was fine. The test is always fine.", {"mental": -3}, R(professor=-2)),
       C("[Thank him and leave quietly]", "[He grunts. It might have been 'you're welcome.' It might have been a cough.]", rel=R(professor=1))]))
add(E("prof-spring", "professor", "spring-midterm", "olin",
      "[It's spring. Prof. Hargrove is, somehow, in a worse mood.] You took my class again? Voluntarily? Most people learn their lesson.",
      [C("You're tough, but I actually learned a lot last semester.", "[Something that might be a smile happens near his mouth. It leaves quickly.] Don't tell anyone.", {"smarts": 3, "mental": 2}, R(professor=3)),
       C("It was required for my major.", "Of course it was. Nobody chooses joy.", {}, R(professor=0)),
       C("I heard you were easier in the spring.", "Whoever told you that is wrong, and also in my 2 PM.", {"mental": -2}, R(professor=-2))]))
add(E("prof-rec", "professor", "spring-finals", "olin",
      "[Prof. Hargrove slides an envelope across his desk.] You asked about a recommendation letter. Here. Don't open it in front of me.",
      [C("[Open it later. It says one word: 'Adequate.' It's signed. It's underlined twice.]", "[From him, that's basically a standing ovation.]", {"mental": 6}, R(professor=1), setFlag="profRec"),
       C("[Open it right in front of him]", "[He closes his eyes like he's in physical pain.] I said don't— ...Fine. Yes. I meant it.", {"mental": 5}, R(professor=1), setFlag="profRec")],
      requires={"relationship": {"professor": [5, 10]}}))

# =====================================================================
# CLUB FAIR (no NPC: shown with an icon) — join one club or none
# =====================================================================
add(E("club-fair", None, "club-fair", "mudd",
      "[Mudd Field is a maze of folding tables, free stickers, and people yelling about their clubs. Four tables catch your eye.]",
      [C("Business Club: \"Network today, net worth tomorrow.\"", "[A guy in a blazer hands you a business card. He's a freshman. Why does he have business cards?]", {"smarts": 1}, joinClub="business"),
       C("Pre-Med Club: \"Future doctors, current friends!\"", "[A girl in a white coat gives you a stethoscope keychain and a real hug.]", {"mental": 1}, joinClub="premed"),
       C("Humanities Club: \"Books, art, and arguing about both.\"", "[Someone in a beret is very excited to tell you about a poem.]", {"mental": 2}, joinClub="humanities"),
       C("Engineering Club: \"We build robots. Sometimes they work.\"", "[A hooded figure slides a sign-up sheet toward you without making eye contact.]", {"smarts": 2}, joinClub="engineering"),
       C("Just take the free stickers and run.", "[You have 14 stickers and zero commitments. Freedom.]", {"energy": 3})],
      icon="mental", note="This is the one encounter with 5 choices."))

# =====================================================================
# CLUB LEADERS (all meetings at the DUC). Club standing replaces relationship.
# =====================================================================
# --- Preston, business: snarky, haughty
add(E("business-1", "lead_business", "regular-fall", "duc",
      "[Preston is wearing a blazer to a 7 PM club meeting.] Welcome to Business Club. We meet in the DUC because Olin is a library, and the other Olin is for people who've already made it. Tell me your five-year plan. Go.",
      [C("Graduate, get a job, and buy you a better blazer.", "[He narrows his eyes.] ...Bold. I respect bold. Barely.", {"mental": 3}, standing={"business": 1}),
       C("Honestly? I don't have one yet.", "Refreshing. Wrong, but refreshing.", {"mental": -1}, standing={"business": 0}),
       C("[Hand him a résumé you printed just in case]", "[He reads it slowly. Too slowly.] Font's wrong. But you brought one. Fine. You can stay.", {"smarts": 2, "energy": -2}, standing={"business": 2})]))
add(E("business-2", "lead_business", "last-day-classes", "duc",
      "[Preston is pacing.] The case competition is next week and half my team has 'finals.' As if finals are an excuse. Are you in or are you a disappointment?",
      [C("I'm in. Give me the hardest slide.", "Finally. Someone who understands that sleep is optional.", {"smarts": 5, "energy": -8}, standing={"business": 2}),
       C("I actually do have finals, Preston.", "[He sighs dramatically into a Starbucks cup.] Fine. Go be a student. Ugh.", {"energy": 2}, standing={"business": -1})]))
add(E("business-3", "lead_business", "thurtene", "duc",
      "[Preston is holding a trophy. He is trying very hard to look like he doesn't care about the trophy.] We won. Because of the deck. Which you made. I'm saying this once: good work. Don't make it weird.",
      [C("Did Preston just compliment me?", "I said don't make it weird.", {"mental": 6}, standing={"business": 1}),
       C("[Shake his hand very formally]", "[He shakes it back, very formally, and you both crack up.]", {"mental": 5}, standing={"business": 1})],
      requires={"standing": {"business": [7, 10]}}, note="High-standing perk event."))
# --- Hannah, pre-med: really nice, unless you're not pulling your weight
add(E("premed-1", "lead_premed", "regular-fall", "duc",
      "[Hannah greets you with a hug and a color-coded binder.] Welcome!! We do MCAT prep, hospital volunteering, and sometimes we just eat snacks and cry about orgo. All valid! What are you most excited about?",
      [C("Volunteering! I want to actually help people.", "That's the best answer. Sign up for Saturday shifts and I'll pair you with me!", {"mental": 3}, standing={"premed": 2}),
       C("The snacks, mostly.", "Honest! I like it. Snacks are on Tuesdays. Volunteering's on Saturdays. Hint hint.", {"energy": 2}, standing={"premed": 0}),
       C("MCAT prep. I want to start early.", "Freshman year? I love the ambition. I'll send you my flashcards.", {"smarts": 3}, standing={"premed": 1})]))
add(E("premed-2-good", "lead_premed", "second-midterm", "duc",
      "[Hannah is beaming.] You've been at every volunteer shift! The nurses keep asking for you by name. I'm putting you on the leadership track. No pressure! Some pressure. Good pressure!",
      [C("I'd love that. Thank you, Hannah.", "Yay! Okay, I'm making you a binder. You're getting a binder.", {"mental": 5}, standing={"premed": 1}),
       C("Can I think about it? I'm a little stretched thin.", "Of course! Your health first. That's literally the whole point of medicine.", {"energy": 3}, standing={"premed": 0})],
      requires={"standing": {"premed": [5, 10]}}))
add(E("premed-2-bad", "lead_premed", "second-midterm", "duc",
      "[Hannah isn't smiling.] Hey. Can we talk? You've missed three shifts, and someone had to cover every one. I like you. But this club only works if everyone pulls their weight.",
      [C("You're right. I'm sorry. I'll be there Saturday.", "[Her face softens a little.] Okay. I believe you. Don't make me un-believe you.", {"mental": -2}, standing={"premed": 2}),
       C("I've just been really busy.", "We're all busy. That's the point. [She writes something in the binder. It's not good.]", {"mental": -4}, standing={"premed": -2})],
      requires={"standing": {"premed": [0, 4]}}, note="Stern version: only if standing is low."))
add(E("premed-3", "lead_premed", "spring-midterm", "duc",
      "[Hannah hands you a tiny pin shaped like a heart.] We do these for our most dedicated members. You earned it. You're going to be an amazing doctor. Or an amazing whatever-you-become.",
      [C("[Put it on immediately]", "[She tears up a little. She says it's allergies. It's not allergies.]", {"mental": 7}, standing={"premed": 1}),
       C("Hannah, you're the reason I stuck with it.", "Stop it, I'm going to cry, and I have a lab in ten minutes.", {"mental": 6}, standing={"premed": 1})],
      requires={"standing": {"premed": [7, 10]}}, note="High-standing perk event."))
# --- Felix, humanities: really nice, nerdy about books/art/culture
add(E("humanities-1", "lead_humanities", "regular-fall", "duc",
      "[Felix adjusts his beret.] Welcome, welcome! This week we're arguing about whether a hot dog is a sandwich, but in the style of a Socratic dialogue. Next week, the Saint Louis Art Museum. It's free! Art should be free! Everything should be free! Within reason!",
      [C("A hot dog is a taco. I will die on this hill.", "[Felix gasps with pure joy.] A dissenter! Finally! Sit, sit, make your case.", {"mental": 5}, standing={"humanities": 2}),
       C("I'm in for the art museum. I've never been.", "Oh, you're going to LOVE the Monet. I'm going to watch you see the Monet.", {"mental": 3, "smarts": 1}, standing={"humanities": 1}),
       C("I'm mostly here because my friend dragged me.", "Every great love story starts with someone being dragged somewhere. Welcome!", {"mental": 2}, standing={"humanities": 0})]))
add(E("humanities-2", "lead_humanities", "last-day-classes", "duc",
      "[Felix is surrounded by stacks of paperbacks.] End-of-semester book swap! Bring a book, take a book, write one sentence about why you loved it on a sticky note. What did you bring?",
      [C("My favorite book from high school. It got me through a lot.", "[He reads your sticky note twice and presses it to his heart.] This is why we do this.", {"mental": 6}, standing={"humanities": 2}),
       C("Uh... my chemistry textbook?", "[Long pause.] ...It's a bold choice. Someone will want it. Probably. We believe in second chances here.", {"mental": 2}, standing={"humanities": 0})]))
add(E("humanities-3", "lead_humanities", "thurtene", "duc",
      "[Felix is holding a stack of programs.] Our spring reading is tonight and I put you on the list. You don't have to read anything long. Just something that matters to you. Will you?",
      [C("[Read something you wrote]", "[The room is quiet when you finish. Then very, very loud.] I KNEW it. I knew you had it in you.", {"mental": 9, "energy": -3}, standing={"humanities": 1}),
       C("[Read a poem you love by someone else]", "Perfect choice. You read it like it was yours.", {"mental": 6}, standing={"humanities": 1})],
      requires={"standing": {"humanities": [7, 10]}}, note="High-standing perk event."))
# --- Quinn, engineering: geeky, anti-social, brilliant
add(E("engineering-1", "lead_engineering", "regular-fall", "duc",
      "[Quinn doesn't look up from soldering.] New member. Okay. Rules: don't touch the robot. Don't talk to the robot. The robot is named Kevin. Kevin is shy.",
      [C("[Sit quietly and hand Quinn the right screwdriver without being asked]", "[Quinn stops. Looks at the screwdriver. Looks at you for a full second.] ...Acceptable.", {"smarts": 3}, standing={"engineering": 2}),
       C("Hi, Kevin!", "I said don't talk to Kevin. ...Kevin says hi.", {"mental": 3}, standing={"engineering": 1}),
       C("What does Kevin actually do?", "Nothing yet. That's the problem. That's the fun part.", {"smarts": 2}, standing={"engineering": 1})]))
add(E("engineering-2", "lead_engineering", "last-day-classes", "duc",
      "[Kevin the robot is smoking slightly.] Kevin's motor controller is fried. Competition is in the spring. I need someone to debug the code while I rebuild the board. Do you know Python?",
      [C("I'll learn it tonight.", "[Quinn hands you a laptop without a word. It's 3 AM when you fix it. Quinn nods once. It's the nicest thing anyone's ever done.]", {"smarts": 6, "energy": -8}, standing={"engineering": 2}),
       C("Can we just turn it off and on again?", "[Quinn turns Kevin off and on again. Kevin works.] ...I hate that that worked.", {"mental": 4}, standing={"engineering": 1})]))
add(E("engineering-3", "lead_engineering", "thurtene", "duc",
      "[Quinn is holding a second-place ribbon. They are making eye contact. For the first time ever.] We placed. Kevin placed. You did the code. So. Thank you. That's... that's all. Okay, bye.",
      [C("Quinn. We did it. You and me and Kevin.", "[Quinn almost smiles. Kevin beeps. You choose to believe it was a happy beep.]", {"mental": 7}, standing={"engineering": 1}),
       C("Same time next year?", "...Yes. Obviously. Kevin needs you.", {"mental": 5, "smarts": 2}, standing={"engineering": 1})],
      requires={"standing": {"engineering": [7, 10]}}, note="High-standing perk event."))

# =====================================================================
# GREEK LIFE (Bouse = bottom house, Touse = top house)
# =====================================================================
add(E("recruitment-choice", None, "recruitment-1", None,
      "[Recruitment week starts today. Flyers for every chapter on Frat Row are taped to your door, and your phone has twelve new group chats.] Are you going through recruitment?",
      [C("Fraternity recruitment. Let's see what Bouse and Touse are all about.", "[You put on your nicest shirt. It's a little wrinkled. It'll be fine.]", {"mental": 2}, setGreekTrack="frat"),
       C("Sorority recruitment. I'm so ready.", "[You lay out four outfits, then a fifth. You go with the first one.]", {"mental": 2}, setGreekTrack="sorority"),
       C("Not for me. I'll hear about it from everyone else.", "[You sleep in. Your phone buzzes eleven times. It's very peaceful.]", {"energy": 5}, setGreekTrack="none")],
      icon="mental"))
# fraternity: Brody
add(E("brody-rush-1", "big_frat", "recruitment-1", "chapter",
      "[A guy in a backwards cap and a tank top in February grabs your hand.] BRO. Welcome to rush! I'm Brody. I'm gonna be honest, I already like you. I like everybody. But I like you specifically. What's your deal? Lift? Games? Vibes?",
      [C("All three, honestly.", "A COMPLETE PERSON. Bro, I'm gonna cry. Come to Bouse tonight, we're doing a cookout.", {"mental": 4}, impression=2),
       C("Mostly vibes. I don't really lift.", "Bro, that's fine! I'll teach you! Not today. Today we eat burgers.", {"mental": 3}, impression=1),
       C("Do you always wear a tank top in February?", "[He looks down at the tank top like he's never noticed it before.] ...Yeah, bro. The gains keep me warm.", {"mental": 2}, impression=0)],
      requires={"greekTrack": "frat"}))
add(E("brody-rush-2", "big_frat", "recruitment-2", "chapter",
      "[Brody pulls you aside at Touse during the last rush event.] Real talk for a sec. This place is loud and dumb and fun. But the guys here show up for each other. Like, when my grandpa passed, the whole house drove four hours to the funeral. That's what we are. Does that sound like you?",
      [C("Yeah. That's exactly what I'm looking for.", "[He hugs you. It's a big hug. Your spine adjusts.] Bro.", {"mental": 4}, impression=3),
       C("I'm sorry about your grandpa, Brody.", "Thanks, bro. He'd have liked you. He liked everybody too.", {"mental": 3}, impression=2),
       C("Is the food here always this good?", "[He laughs.] Bro, the food is the second-best part. Close second.", {"energy": 4}, impression=1)],
      requires={"greekTrack": "frat"}))
add(E("brody-bid", "big_frat", "bid-day", "chapter",
      "[Brody is holding an envelope and vibrating.] BRO. BRO. BRO. Open it. Open it right now. I'm not supposed to know what it says. I know what it says.",
      [C("[Accept the bid]", "[He picks you up. Off the ground. Like a trophy.] WELCOME HOME, BRO. And guess who requested to be your big?", {"mental": 10}, joinGreek=True),
       C("[Decline the bid politely]", "[He nods slowly.] Respect, bro. Seriously. Door's always open. Bouse always has burgers.", {"mental": -2}, setFlag="declinedBid")],
      requires={"greekTrack": "frat", "impression": [4, 99]}))
add(E("brody-gym", "big_frat", "spring-midterm", "sumers",
      "[Brody is at Sumers at 6 AM.] Little! You came! Okay, today's leg day. Tomorrow's also leg day. Leg day is a lifestyle. How you doing, though, actually? Midterms got you?",
      [C("Honestly, midterms are eating me alive.", "Bro. Okay. Set down the weight. Let's get breakfast and make you a study schedule. I'm good at schedules. Don't tell anyone.", {"mental": 6, "smarts": 2}, standing={"greek": 1}),
       C("[Lift with Brody] I'm doing great!", "THAT'S what I'm talking about. Proud of you, little.", {"physical": 7, "energy": -5}, standing={"greek": 1})],
      requires={"greekMember": True, "greekTrack": "frat"}))
add(E("brody-formal", "big_frat", "wild", "chapter",
      "[Brody is in a suit that is definitely too tight in the shoulders.] Spring formal, bro! I fixed your tie. Twice. Also I'm proud of you. Your first year in the house, and you crushed it. Okay, I'm done being emotional. Let's dance.",
      [C("[Dance terribly with the whole chapter]", "[It's the best night of the year. Someone films it. You will see it on Instagram until graduation.]", {"mental": 9, "energy": -5}, standing={"greek": 1}),
       C("Brody, best big ever. Seriously.", "Bro. BRO. You can't just say that. [He has to step outside for a minute.]", {"mental": 7}, standing={"greek": 1})],
      requires={"greekMember": True, "greekTrack": "frat"}))
# sorority: Madison
add(E("madison-rush-1", "big_sorority", "recruitment-1", "chapter",
      "[A girl in pink with a perfect bow lights up the second she sees you.] OH MY GOSH, hi!! I love your outfit! I love your energy! I love your shoes! Okay, sorry, I'm Madison. I'm so excited to talk to you!",
      [C("I love your bow! Where'd you get it?", "I MADE it! I make all of them! I'll make you one! What colors do you like?!", {"mental": 4}, impression=2),
       C("Hi! Sorry, I'm a little nervous.", "Aww, don't be! Everyone's nervous! I cried in the bathroom during my rush. In a cute way.", {"mental": 3}, impression=2),
       C("What's the chapter actually like? Like, honestly.", "[She pauses mid-sparkle.] Honestly? Busy. Loud. Lots of glitter. But they're my best friends.", {"smarts": 1}, impression=1)],
      requires={"greekTrack": "sorority"}))
add(E("madison-rush-2", "big_sorority", "recruitment-2", "chapter",
      "[Madison is fixing her hair in a compact mirror between conversations.] Okay, wait, I have to look perfect for the photo. Is my hair okay? Is my face okay? Is everything okay?",
      [C("You look great. But you don't have to be perfect, you know.", "[She lowers the mirror.] ...Huh. Nobody's ever said that to me. I think I needed to hear that.", {"mental": 3}, impression=3),
       C("Here, let me fix the back for you.", "You're a lifesaver! Okay, now YOU have to be in the photo with me.", {"mental": 3}, impression=2),
       C("Honestly, I didn't notice anything wrong.", "Really?! Okay! Good! Great! [She checks the mirror one more time.]", {}, impression=1)],
      requires={"greekTrack": "sorority"}))
add(E("madison-bid", "big_sorority", "bid-day", "chapter",
      "[Madison is holding a glittery envelope and literally bouncing.] Open it open it open it! I wasn't supposed to tell you but I'm terrible at secrets! Open it!",
      [C("[Accept the bid]", "[She screams. Everyone screams. You're wearing a matching shirt within ninety seconds.] I asked to be your big! We're going to be SO cute!", {"mental": 10}, joinGreek=True),
       C("[Decline the bid politely]", "[Her smile stays bright, but softer.] That's okay! Really! We'll still get coffee. You're still my favorite.", {"mental": -2}, setFlag="declinedBid")],
      requires={"greekTrack": "sorority", "impression": [4, 99]}))
add(E("madison-photoshoot", "big_sorority", "spring-midterm", "chapter",
      "[Madison has a ring light, three outfits, and a schedule.] Chapter photoshoot for the Instagram! Okay, so I need you to look effortless, which takes about two hours. Ready?",
      [C("Let's do it. Make me look effortless.", "[Two hours later, the photo is incredible. You look effortless. You are exhausted.]", {"mental": 4, "energy": -6}, standing={"greek": 1}),
       C("Can we do one candid one where we're just laughing?", "[She hesitates, then laughs for real. That's the one that gets posted.] Okay. You were right. That one's the best one.", {"mental": 6}, standing={"greek": 1})],
      requires={"greekMember": True, "greekTrack": "sorority"}))
add(E("madison-formal", "big_sorority", "wild", "chapter",
      "[Madison hands you a corsage she made herself.] Spring formal! I made your corsage! It matches your shoes! I'm so proud of you, little! You made this year SO much more fun. Okay, I'm going to cry and ruin my mascara.",
      [C("[Hug her, mascara be damned]", "[Her mascara is ruined. She doesn't care at all. That's new.]", {"mental": 9}, standing={"greek": 1}),
       C("Best big in the whole chapter.", "In the whole WORLD. Say whole world.", {"mental": 7}, standing={"greek": 1})],
      requires={"greekMember": True, "greekTrack": "sorority"}))
add(E("no-bid", None, "bid-day", None,
      "[Bid Day. Your phone is quiet. You didn't get a bid this time.] It stings a little. Okay, more than a little.",
      [C("[Text Luke and Poppy] Bear's Den? I need tenders.", "[They're both there in ten minutes. Luke brings extra sauce. Poppy brings a hug.]", {"mental": 5, "energy": 3}, setFlag="noBid"),
       C("[Go for a long walk around Forest Park]", "[By the time you get back, you feel more like yourself.]", {"mental": 4, "physical": 3}, setFlag="noBid")],
      requires={"greekTrack": ["frat", "sorority"], "impression": [-99, 3]}, icon="mental",
      note="Plays instead of the bid if the impression score is below 4."))


# =====================================================================
# RANDOM POOL (day=None): at most one per day, each once per playthrough.
# Rolled at the start of a day (outside the reducer); that NPC gets a "!" at the location.
# Favor days with nothing scheduled (fall-break, spring-break).
# =====================================================================
add(E("luke-pizza", "luke", None, "village",
      "[Luke is sitting next to a pizza box that is bigger than his desk.] I ordered a pizza for one. It's an extra large. I'm a man of ambition. Help me.",
      [C("[Grab a slice. Then three more.]", "[You finish the whole thing together. Luke calls it 'a team-building exercise.']", {"energy": 6, "physical": -2}, R(luke=2)),
       C("Did you eat a vegetable this week?", "Pizza has tomato sauce. Tomatoes are a fruit. So I've eaten a fruit. Checkmate.", {"mental": 3}, R(luke=1))]))
add(E("luke-notes", "luke", None, "olin",
      "[Luke slides into the seat next to you.] Hey, so, totally unrelated, but do you have the notes from Tuesday? I was there. Spiritually.",
      [C("[Hand them over] You owe me Bear's Den.", "Deal. You're a legend. I'm putting you in my will. I don't have anything, but still.", {"energy": 3}, R(luke=2)),
       C("Only if you actually study them with me.", "[Groan.] ...Fine. You drive a hard bargain. [He actually learns something.]", {"smarts": 3}, R(luke=1)),
       C("Not this time. You've got to go to class, man.", "[He clutches his chest like you've wounded him.] ...You're right. I hate it.", {}, R(luke=-1))]))
add(E("poppy-sunrise", "poppy", None, "mudd",
      "[It's 6:30 AM. Poppy is stretching on Brookings Quad.] You're up! Perfect timing! Sunrise run? It's so pretty when the light hits Brookings. I promise it's worth waking up for. Mostly.",
      [C("[Run with her]", "[The sun comes up over the towers. Poppy was right. It was worth it.]", {"physical": 6, "mental": 4, "energy": -4}, R(poppy=2)),
       C("Sunrise walk? I'm not a morning-run person.", "Walk works! Walking is just running that respects itself.", {"physical": 3, "mental": 3}, R(poppy=1))]))
add(E("poppy-quiz", "poppy", None, "olin",
      "[Poppy is staring at a quiz with a red 58 on it. She's not crying. She's very close to crying.] It's fine. It's one quiz. I'm fine. I'm going to be a doctor who failed one bio quiz, and that's fine.",
      [C("[Sit down next to her] One quiz doesn't decide anything. Want to go over it together?", "[She sniffles, then pulls out a highlighter.] ...Yeah. Okay. Thank you.", {"smarts": 2, "mental": 2}, R(poppy=3)),
       C("Bear's Den. Ice cream. Now. Doctor's orders.", "[She laughs, finally.] You're not a doctor. ...But I accept your prescription.", {"energy": 4, "mental": 3}, R(poppy=2))]))
add(E("huy-gerald", "roommate", None, "room",
      "[Huy is kneeling next to Gerald. Gerald is drooping.] Gerald is not well. I have read eleven articles. They all disagree.",
      [C("[Help them move Gerald into the sunlight]", "[By evening, Gerald perks up a little. Huy says 'thank you' twice, which is a record.]", {"mental": 3}, R(roommate=3)),
       C("Did... someone water Gerald?", "[Huy slowly turns to look at you.] ...Did you water Gerald.", {"mental": 2}, R(roommate=-1)),
       C("He's a plant, Huy. He'll be fine.", "He is not 'a plant.' He is Gerald. [Huy turns back to Gerald.]", {}, R(roommate=-2))],
      requires={"relationship": {"roommate": [-3, 10]}}))
add(E("huy-cooking", "roommate", None, "room",
      "[Huy is making noodles in a rice cooker. This is against dorm rules. It smells incredible.] You did not see this. Also, do you want some?",
      [C("I saw nothing. And yes. Absolutely yes.", "[It's the best thing you've eaten all semester. You keep the secret forever.]", {"energy": 7, "mental": 3}, R(roommate=2)),
       C("Huy, Jordan's going to smell this from down the hall.", "Jordan already knows. Jordan had a bowl. Jordan said 'I didn't see this' also.", {"energy": 5, "mental": 4}, R(roommate=1))],
      requires={"relationship": {"roommate": [3, 10]}}))
add(E("ra-movie-night", "ra", None, "room",
      "[Jordan is carrying a projector and a giant bag of popcorn.] Floor movie night! We're watching something terrible on purpose. Attendance is optional but strongly, strongly encouraged.",
      [C("I'm in. I'll bring blankets.", "You're a hero. Blankets are the backbone of movie night.", {"mental": 6, "energy": -2}, R(ra=2)),
       C("I can't, I have too much homework.", "Valid! Responsible! I'll save you popcorn. Probably. It's a big floor.", {"smarts": 3}, R(ra=0))]))
add(E("prof-coffee", "professor", None, "olin",
      "[Prof. Hargrove is in line for coffee behind you. He looks at your order like it's a personal insult.] A caramel... something. With whipped cream. At 9 AM.",
      [C("[Order him a black coffee too]", "[He stares at the cup for a long time.] ...This is bribery. [He takes it anyway.]", {"energy": -1}, R(professor=2)),
       C("Don't judge my caramel something.", "I judge everything. It's the only part of the job I'm good at.", {"mental": 2}, R(professor=0))]))

# =====================================================================
# BARKS (one-liners) and EPILOGUES
# =====================================================================
NPCS = {
    "roommate": dict(name="Huy", pronouns="they/them", portrait="roommate", sprite="roommate", home="room", start=-2,
                     barks=dict(
                         low=["…", "[Huy puts their earbuds back in.]", "[Huy is pretending you're a coat rack.]"],
                         neutral=["[Huy nods.]", "Gerald is doing well. Thank you for not asking.", "Bear's Den has chicken tenders today. I checked. For no reason."],
                         high=["I saved you the good seat in Olin. By the window.", "Gerald says hi. I am Gerald's translator.", "You look tired. Here. Tea. Don't argue."]),
                     epilogue=dict(
                         roomTogether="Huy and Gerald have the left side again next year. You've been promoted to Gerald's backup translator.",
                         high="Huy still texts you photos of Gerald every Sunday.",
                         neutral="You and Huy nod at each other in Olin. It's a good nod.",
                         low="You and Huy never really figured each other out. Gerald, at least, thrived.",
                         movedOut="Huy moved to the other end of the South 40. You still sometimes hear the typing.")),
    "ra": dict(name="Jordan", pronouns="they/them", portrait="ra", sprite="ra", home="room", start=0,
               barks=dict(
                   low=["Hey. Let's keep tonight chill, okay?", "[Jordan gives you a polite, slightly tired wave.]"],
                   neutral=["Hydrate or diedrate!", "Floor meeting Thursday. There's pizza. That's the whole pitch.", "You good? You good. Cool."],
                   high=["My favorite resident! Don't tell the others. They all think it's them.", "Need anything? Snacks? Advice? A stern talking-to? I'm versatile.", "You're doing great, by the way. Just thought you should hear it."]),
               epilogue=dict(
                   raRec="Jordan wrote you a glowing RA recommendation. Next fall, you're the one with the lanyard.",
                   high="Jordan still calls you 'my favorite resident.' They say it to everyone, but they mean it with you.",
                   neutral="Jordan waves at you across campus. Floor 2 forever.",
                   low="Jordan remembers your name. Res Life also remembers your name.")),
    "luke": dict(name="Luke", pronouns="he/him", portrait="friend_m", sprite="friend_m", home="village", start=0,
                 barks=dict(
                     low=["Oh. Hey.", "[Luke is very focused on his phone.]"],
                     neutral=["Have you eaten? I've eaten. I could eat again.", "I have a theory that naps are a form of studying.", "BUCS stands for 'Big Ugly Course Schedule.' It doesn't. But it should."],
                     high=["Bear's Den run? I'll pay. I won't, but I'll offer.", "You're the only person I'd get out of the beanbag for.", "I made you a gaming tag. It's 'Player 2.' Because you're my Player 2."],
                     dating=["[Luke saved you the last chicken tender. This is the greatest love language he knows.]", "Hi. I was just thinking about you. Normal amount. A normal amount of thinking.", "I put on real pants for you today. Notice the pants."]),
                 epilogue=dict(
                     dating="You and Luke are still together. He's learned to cook exactly one dish. It's chicken tenders.",
                     declined="You and Luke are still best friends. He's your Player 2, and you're his.",
                     high="Luke still sends you memes at 3 AM. You still answer them.",
                     neutral="You and Luke grab Bear's Den sometimes. He always gets the tenders.",
                     low="You and Luke drifted apart. You hear he finally finished that game.")),
    "poppy": dict(name="Poppy", pronouns="she/her", portrait="friend_f", sprite="friend_f", home="sumers", start=0,
                  barks=dict(
                      low=["Oh, hi! Busy, sorry!", "[Poppy gives you a quick, polite smile and keeps running.]"],
                      neutral=["I ran three miles today! Then I took a four-hour nap!", "Fun fact: your femur is stronger than concrete. You're welcome.", "Have you seen my pink highlighter? I have twelve. I need that one."],
                      high=["RUNNING BUDDY! 7 AM tomorrow, no excuses!", "I made you a study playlist. It's mostly sea shanties. Trust me.", "You're doing so good, by the way. I'm proud of you!"],
                      dating=["[Poppy steals your hand to check your pulse.] Elevated. Medically, that's because of me.", "I wrote you a note in my orgo notes. Don't tell the professor.", "Hi! I missed you! It's been forty minutes!"]),
                  epilogue=dict(
                      dating="You and Poppy are still together. You ran the half marathon side by side and crossed the finish line holding hands.",
                      declined="You and Poppy are still running buddies. 7 AM, every day, no excuses.",
                      high="Poppy still draws you a little picture before every final.",
                      neutral="Poppy waves at you on her morning runs. You always wave back.",
                      low="You and Poppy lost touch. You still see her running past Mudd Field some mornings.")),
    "professor": dict(name="Prof. Hargrove", pronouns="he/him", portrait="professor", sprite="professor", home="olin", start=0,
                      barks=dict(
                          low=["Don't you have somewhere to be?", "[Prof. Hargrove sips his coffee aggressively.]"],
                          neutral=["The answer is in the reading. The answer is always in the reading.", "Hm.", "Office hours are Tuesdays. Nobody comes. Prove me wrong."],
                          high=["Ah. You. Good. ...That was a compliment. Don't frame it.", "I graded your paper first. Don't ask why. It's because it was readable.", "[He nods at you. From him, that's practically a parade.]"]),
                      epilogue=dict(
                          profRec="Prof. Hargrove's recommendation letter still says only 'Adequate.' It's the most valuable word you own.",
                          high="Prof. Hargrove remembers your name, and he says it without sighing.",
                          neutral="Prof. Hargrove still doesn't know your name. Honestly, that's a win.",
                          low="Prof. Hargrove remembers your name. That's not a good thing.")),
    "lead_business": dict(name="Preston", pronouns="he/him", portrait="lead_business", sprite="lead_business", home="duc", club="business",
                          barks=dict(
                              low=["Oh. You're still in the club? Interesting.", "[Preston looks at you like you're an expired coupon.]"],
                              neutral=["Have you updated your LinkedIn? That was rhetorical. Update it.", "Networking is just friendship with a spreadsheet."],
                              high=["You. Good. I need you on the next deck.", "I'd say I'm proud of you, but I don't do feelings. I do quarterly reviews. Yours is excellent."]),
                          epilogue=dict(
                              high="Preston named you vice president of Business Club. He announced it with a PowerPoint.",
                              neutral="You're still in Business Club. Preston still has business cards.",
                              low="You and Business Club parted ways. Preston sent a very formal email about it.")),
    "lead_premed": dict(name="Hannah", pronouns="she/her", portrait="lead_premed", sprite="lead_premed", home="duc", club="premed",
                        barks=dict(
                            low=["We missed you at the last shift. Again.", "[Hannah gives you a look that says 'I'm disappointed' in perfect cursive.]"],
                            neutral=["Volunteer shift Saturday! Snacks provided, as always!", "How's orgo going? Be honest. Blink twice if you need help."],
                            high=["You're my favorite volunteer! I mean it! The nurses mean it too!", "I made you a new binder. You know, just in case. It's color-coded."]),
                        epilogue=dict(
                            high="Hannah put you in charge of next year's volunteer program. You got your own binder.",
                            neutral="You're still in Pre-Med Club, still volunteering on Saturdays.",
                            low="You stepped back from Pre-Med Club. Hannah still sends you flashcards, just in case.")),
    "lead_humanities": dict(name="Felix", pronouns="he/him", portrait="lead_humanities", sprite="lead_humanities", home="duc", club="humanities",
                            barks=dict(
                                low=["Oh! Hi! We miss you at book club! The hot dog debate rages on!", "[Felix waves a paperback at you hopefully.]"],
                                neutral=["Have you been to the art museum yet? It's free! Art is free! Go!", "I'm reading twelve books right now. I've finished none of them. It's a process."],
                                high=["I saved you a seat at the reading. And a book. And a muffin.", "You, my friend, are a true humanist. That's the highest compliment I know."]),
                            epilogue=dict(
                                high="Felix asked you to co-lead the Humanities Club. The hot dog debate continues under your leadership.",
                                neutral="You're still in the Humanities Club, slowly working through Felix's reading list.",
                                low="You drifted from the Humanities Club, but Felix still leaves books outside your door.")),
    "lead_engineering": dict(name="Quinn", pronouns="they/them", portrait="lead_engineering", sprite="lead_engineering", home="duc", club="engineering",
                             barks=dict(
                                 low=["...", "[Quinn is soldering. They do not look up. They never did, to be fair.]"],
                                 neutral=["Kevin's fine. Don't ask about Kevin.", "There's a bug. There's always a bug."],
                                 high=["Kevin missed you. That's... Kevin's words. Not mine.", "[Quinn makes eye contact for almost a full second. Huge.]"]),
                             epilogue=dict(
                                 high="Quinn made you co-captain of the robotics team. Kevin got a new motor and a little hat.",
                                 neutral="You're still in Engineering Club. Kevin still doesn't do much, but he does it well.",
                                 low="You left Engineering Club. Quinn didn't say anything, but Kevin seemed sad.")),
    "big_frat": dict(name="Brody", pronouns="he/him", portrait="big_frat", sprite="big_frat", home="chapter", greek="frat",
                     barks=dict(
                         low=["Yo. You good, bro?", "[Brody gives you a fist bump, but a small one.]"],
                         neutral=["Leg day, bro. Every day is leg day.", "Cookout at Bouse Saturday! Bring a friend! Bring everyone!"],
                         high=["LITTLE! My favorite little! My only little, but still!", "Bro, I'm proud of you. I'm saying it now because I'll forget later.", "Protein shake? I made two. I always make two now."]),
                     epilogue=dict(
                         high="Brody graduated, but he still FaceTimes you before every big exam. 'You got this, little.'",
                         neutral="You're still in the house. Brody's still the loudest one at Bouse.",
                         low="You and Brody drifted, but he still yells your name across Frat Row every time he sees you.",
                         declinedBid="You never joined, but Brody still invites you to every cookout at Bouse.",
                         noBid="You didn't get a bid, but Brody still yells \"LITTLE!\" at you across Frat Row like you're his anyway.")),
    "big_sorority": dict(name="Madison", pronouns="she/her", portrait="big_sorority", sprite="big_sorority", home="chapter", greek="sorority",
                         barks=dict(
                             low=["Oh, hi! Love that for you! [She's already walking away.]", "[Madison checks her reflection in a window and waves vaguely.]"],
                             neutral=["Okay, wait, is my bow straight? Be honest. No, lie.", "Mixer at Touse Friday! Theme TBD! Glitter mandatory!"],
                             high=["LITTLE!!! I made you a bow! I made you three bows!", "You're the cutest little in the whole chapter. In the whole WORLD.", "I posted a picture of us without editing it first. Growth!"]),
                         epilogue=dict(
                             high="Madison still sends you a handmade bow every semester. She's stopped checking her reflection so much. She says that's because of you.",
                             neutral="You're still in the chapter. Madison is still the sparkliest person at Touse.",
                             low="You and Madison drifted, but she still likes every single one of your posts.",
                             declinedBid="You never joined, but Madison still gets coffee with you. She still calls you her favorite.",
                             noBid="You didn't get a bid, but Madison made you a bow anyway. She says it's an honorary one.")),
}

# =====================================================================
# TIME OF DAY: which slot each encounter belongs to (absent = any slot).
# Start-of-day encounters (location None) always open in the Morning.
# =====================================================================
ENCOUNTER_TIME = {
    "huy-typing": "evening", "huy-halloween": "evening", "huy-cooking": "evening",
    "ra-noise": "evening", "ra-movie-night": "evening",
    "luke-halloween": "evening", "luke-cram": "evening", "luke-pizza": "evening",
    "luke-notes": "afternoon", "luke-meet": "afternoon",
    "poppy-meet": "morning", "poppy-sunrise": "morning", "poppy-olin": "afternoon",
    "poppy-midterm": "evening", "poppy-spring": "afternoon", "poppy-quiz": "afternoon",
    "luke-date-wild": "evening", "poppy-date-wild": "evening",
    "luke-date-thurtene": ["afternoon", "evening"], "poppy-date-thurtene": ["afternoon", "evening"],
    "prof-syllabus": "morning", "prof-coffee": "morning",
    "prof-office-hours": "afternoon", "prof-midterm-back": ["morning", "afternoon"],
    "prof-spring": ["morning", "afternoon"], "prof-rec": "afternoon",
    "club-fair": ["morning", "afternoon"],
    "business-1": "evening", "humanities-3": "evening",
    "brody-gym": "morning", "brody-formal": "evening",
    "madison-photoshoot": "afternoon", "madison-formal": "evening",
}
for _e in ENCOUNTERS:
    if _e["location"] is None:
        _e["time"] = "morning"
    elif _e["id"] in ENCOUNTER_TIME:
        _e["time"] = ENCOUNTER_TIME[_e["id"]]
