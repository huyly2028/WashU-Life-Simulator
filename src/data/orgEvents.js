// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Standing at 0 in a club or the chapter: first a warning from the leader or
// your big, then, if standing hits 0 again, you're let go. They open by
// themselves at the start of a day (trigger: 'standingZero').
//
// Text is final and written per leader / big in TEXT below. Names come from
// npcs.js through `who`, so renaming someone there renames them here too.
// Numbers are first-pass (Phase 6).
//
// Extra choice fields used here (state/story.js applyChoiceToStory):
//   leaveClub: true    you're no longer in the club (the leader keeps an epilogue line)
//   leaveGreek: true   you're no longer in the chapter

import { NPCS } from './npcs.js';

// warning: line, then [promise to do better, shrug it off] as [text, reply]
// removed: line, then [accept it, it was fun while it lasted] as [text, reply]
const TEXT = {
  lead_business: (who) => ({
    warning: `[${who} catches you outside the DUC, holding a printed spreadsheet.] I ran the numbers on your attendance. They're bad. They're "case study of what not to do" bad. Turn it around, or I'm restructuring you out.`,
    promise: ["You're right. I'll be at every meeting from now on.", "Good. I've added you to a calendar invite. Several, actually."],
    shrug: ["Did you just say \"restructuring\"?", "I did. I'm putting that in the minutes."],
    removed: `[${who} slides a business card across the table. It just says "Former Member."] I'm making a hard call for the good of the organization. You're out. It's not personal. It's business. It's literally the name of the club.`,
    accept: ["That's fair. Good luck at the case competition.", "[He pauses.] ...Thank you. You were better at slides than you thought."],
    fun: ["Honestly, it was fun while it lasted.", "It was adequate. That's high praise. I'm told a professor says it."],
  }),
  lead_premed: (who) => ({
    warning: `[${who} isn't smiling, and she's always smiling.] Hey. We need to talk. You've missed so many shifts that the nurses stopped asking about you. I want you here. But this only works if you show up.`,
    promise: ["I'm sorry, Hannah. I'll be there Saturday. I promise.", "[She softens.] Okay. I'm holding you to that. Like, in the binder. In pen."],
    shrug: ["Things have just been a lot lately.", "I get it. Really. But the patients don't care how busy we are. [She writes something down.]"],
    removed: `[${who} hands you your volunteer badge back, very gently.] I'm taking you off the roster. It's not forever, and it's not because you're a bad person. It's because people were counting on you.`,
    accept: ["I understand. I'm sorry I let everyone down.", "[She hugs you anyway.] Come back when you're ready. I'll save you a binder."],
    fun: ["Thanks for everything, Hannah. You're going to be an amazing doctor.", "[Her eyes get a little shiny.] So are you. Or an amazing whatever. Take care of yourself, okay?"],
  }),
  lead_humanities: (who) => ({
    warning: `[${who} adjusts his beret, which means he's nervous.] My friend! We miss you! The hot dog debate has stalled without your dissent. Will you come back? Please say yes. I've marked a chapter for you.`,
    promise: ["I'll be there next week. Save me a seat by the poetry shelf.", "[He clutches his heart.] By the poetry shelf! The best seat! I knew you'd come back!"],
    shrug: ["I don't know, Felix. Books just aren't my thing right now.", "[He looks devastated, then hopeful.] Books are everyone's thing. Some people just haven't met their book yet."],
    removed: `[${who} hands you a paperback, wrapped in brown paper.] We had to make the roster smaller for the spring reading, and you haven't been around. But every member gets a parting book. This one's yours. I picked it out.`,
    accept: ["Thank you, Felix. I'll actually read it.", "That's all I ask. Write one sentence about it on a sticky note. Someday."],
    fun: ["For the record: a hot dog is a taco.", "[He laughs so hard his beret falls off.] And THAT is why I'll miss you."],
  }),
  lead_engineering: (who) => ({
    warning: `[${who} doesn't look up from Kevin.] You haven't been here. Kevin noticed. Kevin doesn't notice things. That's how bad it is.`,
    promise: ["I'll be at the next build night. Tell Kevin I'm sorry.", "[Long pause.] ...Kevin accepts. Bring a screwdriver."],
    shrug: ["Kevin is a robot, Quinn. He doesn't notice anything.", "[Quinn finally looks at you. It's worse than not looking.] Okay."],
    removed: `[${who} slides a laminated card across the workbench: "SIGN-UP SHEET: FULL."] The team needs people who show up. You don't. So. You're off the team. Sorry. That's... all.`,
    accept: ["That's fair. Good luck at competition.", "[Quinn nods once.] Kevin says bye. ...I also say bye."],
    fun: ["It was fun while it lasted. Take care of Kevin.", "[Quinn almost smiles.] I will. He'll miss you. Probably. He's a robot."],
  }),
  big_frat: (who) => ({
    warning: `[${who} grabs your shoulder outside Bouse, and for once he isn't yelling.] Bro. Real talk. The guys are asking where you've been. I keep covering for you, but I can't cover forever. You good?`,
    promise: ["You're right. I've been checked out. I'll show up, I promise.", "[He pulls you into a bear hug.] That's my little. I knew it. Leg day Monday."],
    shrug: ["I'm fine, Brody. Just busy.", "[He doesn't look convinced.] Okay, bro. But if you're not fine, you tell me. That's the deal."],
    removed: `[${who} sits on the porch at Touse with you, quiet for once.] Bro, the chapter voted. You're out. I fought for you, I swear. I'm still your big, though. Nobody can vote on that.`,
    accept: ["I get it. I didn't show up. That's on me.", "Respect, bro. Takes guts to say that. Cookout at Bouse is still open to you. Always."],
    fun: ["Best big ever, though. Seriously.", "[He has to look away for a second.] Bro. Don't. I'm gonna cry on the porch."],
  }),
  big_sorority: (who) => ({
    warning: `[${who} finds you with a coffee and a worried smile.] Hiii! Okay, so, this is awkward, and I hate awkward. You've missed a lot of chapter stuff, and people are noticing. I don't want you to get in trouble! Can you come to the next one? For me?`,
    promise: ["I'm sorry. I'll be there. For you.", "[She squeals and hugs you.] YAY. Okay, I'm making you a bow for it. A 'welcome back' bow."],
    shrug: ["It's not really a big deal, Madison.", "[Her smile flickers.] It's kind of a big deal. But okay! Just... think about it?"],
    removed: `[${who} isn't wearing a bow today. That's how you know.] So... the chapter decided. You're not going to be a member anymore. I'm so sorry. I tried. I really, really tried.`,
    accept: ["It's okay. I didn't show up. That's not your fault.", "[She tears up, and doesn't fix her mascara.] We're still getting coffee. That's not a question."],
    fun: ["You were the best big. Bows and all.", "[She laughs through tears.] I'm going to make you one last bow. A going-away bow. Don't argue."],
  }),
};

function eventsFor(npcId) {
  const npc = NPCS[npcId];
  const org = npc.club ?? 'greek';
  const t = TEXT[npcId](npc.name);
  const requires = npc.greek ? { greekTrack: npc.greek, standing: { greek: [0, 0] } } : { standing: { [org]: [0, 0] } };
  const warned = `${org}Warned`;
  const leave = npc.club ? { leaveClub: true } : { leaveGreek: true };
  return [
    {
      id: `${org}-${npcId}-warning`,
      npc: npcId,
      day: null,
      location: null,
      trigger: 'standingZero',
      requires,
      line: t.warning,
      choices: [
        { text: t.promise[0], reply: t.promise[1], effects: { mental: -3 }, standing: { [org]: 2 }, setFlag: warned },
        { text: t.shrug[0], reply: t.shrug[1], effects: { mental: 2 }, setFlag: warned },
      ],
    },
    {
      id: `${org}-${npcId}-removed`,
      npc: npcId,
      day: null,
      location: null,
      trigger: 'standingZero',
      requires: { ...requires, flag: warned },
      line: t.removed,
      choices: [
        { text: t.accept[0], reply: t.accept[1], effects: { mental: -4 }, ...leave },
        { text: t.fun[0], reply: t.fun[1], effects: { mental: -2, energy: 3 }, ...leave },
      ],
    },
  ];
}

export const ORG_EVENTS = Object.keys(NPCS)
  .filter((id) => NPCS[id].club || NPCS[id].greek)
  .flatMap(eventsFor);
