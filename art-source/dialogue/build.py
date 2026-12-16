# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import json, sys
sys.path.insert(0, '.')
from people import ENCOUNTERS, NPCS
from world import SURPRISE_EVENTS, ENDINGS, DAY_FLAVOR, DAY_SPECIALS

DAYS = ["move-in","first-day","club-fair","labor-day","regular-fall","first-midterm","fall-break","halloween",
        "second-midterm","thanksgiving","last-day-classes","fall-finals","last-final",
        "spring-first-day","recruitment-1","recruitment-2","bid-day","valentines","spring-midterm","spring-break",
        "thurtene","wild","spring-finals","last-day"]
LOCS = {"room","olin","bd","village","sumers","mudd","duc","chapter",None}
STATS = {"smarts","energy","mental","physical"}
errs=[]
ids=set()
for e in ENCOUNTERS:
    if e["id"] in ids: errs.append("dup "+e["id"])
    ids.add(e["id"])
    if e["npc"] is not None and e["npc"] not in NPCS: errs.append("npc "+e["id"])
    if e["day"] is not None and e["day"] not in DAYS: errs.append("day "+e["id"]+" "+str(e["day"]))
    if e["location"] not in LOCS: errs.append("loc "+e["id"])
    t=e.get("time"); ts=t if isinstance(t,list) else ([t] if t else [])
    if set(ts)-{"morning","afternoon","evening"}: errs.append("time "+e["id"])
    for c in e["choices"]:
        if set(c["effects"])-STATS: errs.append("stat "+e["id"])
        for k in c["relationship"]:
            if k not in NPCS: errs.append("rel "+e["id"]+" "+k)
for ev in SURPRISE_EVENTS:
    for c in ev["choices"]:
        if set(c["effects"])-STATS: errs.append("evstat "+ev["id"])
assert [s["day"] for s in DAY_SPECIALS]==DAYS, "one special per day, in calendar order"
for sp in DAY_SPECIALS:
    assert sp["location"] in LOCS
    for c in sp["choices"]:
        assert not set(c["effects"])-STATS, sp["day"]
assert set(DAY_FLAVOR)==set(DAYS), set(DAYS)^set(DAY_FLAVOR)
print("errors:", errs or "none", "| encounters", len(ENCOUNTERS), "| events", len(SURPRISE_EVENTS))
assert not errs

HDR = "// Generated from the dialogue script. Placeholder-free: this is the real game text.\n"
def js(name, obj):
    return f"export const {name} = {json.dumps(obj, indent=2, ensure_ascii=False)};\n"
import os; os.makedirs('out', exist_ok=True)
open('out/encounters.js','w').write(HDR + js("ENCOUNTERS", ENCOUNTERS))
open('out/npcs.js','w').write(HDR + js("NPCS", NPCS))
open('out/surpriseEvents.js','w').write(HDR + js("SURPRISE_EVENTS", SURPRISE_EVENTS))
open('out/endings.js','w').write(HDR + js("ENDINGS", ENDINGS) + "\n" + js("DAY_FLAVOR", DAY_FLAVOR) + "\n" + js("DAY_SPECIALS", DAY_SPECIALS))

# ---------- readable script ----------
def fx(c):
    parts=[]
    for k,v in c["effects"].items(): parts.append(f"{k.capitalize()} {v:+d}")
    for k,v in c["relationship"].items(): parts.append(f"{NPCS[k]['name']} {v:+d}")
    for k in ("standing",):
        for kk,v in c.get(k,{}).items(): parts.append(f"{kk} standing {v:+d}")
    if "impression" in c: parts.append(f"Impression {c['impression']:+d}")
    for k,label in (("unlock","unlocks"),("setFlag","flag"),("setRomance","dating"),("joinClub","joins club"),("setGreekTrack","Greek track")):
        if k in c: parts.append(f"**{label}: {c[k]}**")
    if c.get("joinGreek"): parts.append("**joins chapter**")
    if c.get("note"): parts.append(f"_{c['note']}_")
    return ", ".join(parts) or "—"
def req(e):
    r=e.get("requires") or {}
    out=[]
    for k,v in r.items():
        if k=="relationship":
            for n,rng in v.items(): out.append(f"{NPCS[n]['name']} {rng[0]} to {rng[1]}")
        elif k=="standing":
            for n,rng in v.items(): out.append(f"{n} standing {rng[0]} to {rng[1]}")
        else: out.append(f"{k}: {v}")
    return out
groups=[("Huy (roommate)","roommate"),("Jordan (RA)","ra"),("Luke","luke"),("Poppy","poppy"),("Prof. Hargrove","professor"),
        ("Club Fair",None),("Preston · Business Club","lead_business"),("Hannah · Pre-Med Club","lead_premed"),
        ("Felix · Humanities Club","lead_humanities"),("Quinn · Engineering Club","lead_engineering"),
        ("Greek life: recruitment",None),("Brody · fraternity big","big_frat"),("Madison · sorority big","big_sorority")]
L=["# WashU Freshman Year: full dialogue script","",
   "Readable version of everything in `encounters.js`, `npcs.js`, `surpriseEvents.js`, and `endings.js`. `[brackets]` are stage directions. Effects stay hidden from the player until they choose.",""]
L+=["## Contents","","- Conversations by character","- One-liners and epilogues","- Surprise events","- Endings","- Day transition text",""]
dayname=lambda d: d.replace('-',' ').title() if d else "No set day"
for title,npc in groups:
    if npc is None and title=="Club Fair": evs=[e for e in ENCOUNTERS if e["id"]=="club-fair"]
    elif npc is None: evs=[e for e in ENCOUNTERS if e["id"] in ("recruitment-choice","no-bid")]
    else: evs=[e for e in ENCOUNTERS if e["npc"]==npc]
    L+=[f"## {title}",""]
    for e in evs:
        where = e["location"] or "start of day"
        meta=[dayname(e["day"]), where]+req(e)
        if e.get("trigger"): meta.append("trigger: "+e["trigger"])
        if e.get("time"): meta.append("time: "+(", ".join(e["time"]) if isinstance(e["time"], list) else e["time"]))
        L+=[f"### {e['id']}",f"*{' · '.join(meta)}*",""]
        speaker = NPCS[e["npc"]]["name"] if e["npc"] else None
        L+=[(f"**{speaker}:** " if speaker else "")+e["line"],"","| Response | Reply | Effects |","|---|---|---|"]
        for c in e["choices"]:
            L.append(f"| {c['text']} | {c['reply']} | {fx(c)} |".replace("\n"," "))
        if e.get("note"): L+=["",f"_Note: {e['note']}_"]
        L.append("")
L+=["## One-liners and epilogues",""]
for nid,n in NPCS.items():
    L+=[f"### {n['name']}",""]
    for tier,lines in n["barks"].items():
        L.append(f"- **{tier}:** "+" · ".join(f"“{x}”" for x in lines))
    L+=["","*Epilogue lines:*"]
    for k,v in n["epilogue"].items(): L.append(f"- **{k}:** {v}")
    L.append("")
L+=["## Surprise events",""]
for ev in SURPRISE_EVENTS:
    f=ev.get("filters",{})
    meta=", ".join(f"{k}: {v}" for k,v in f.items() if k!="note") or "anywhere, anytime"
    L+=[f"### {ev['id']}",f"*{meta}*","",ev["line"],"","| Response | Result | Effects |","|---|---|---|"]
    for c in ev["choices"]: L.append(f"| {c['text']} | {c['reply']} | {fx(c)} |")
    L.append("")
L+=["## Endings",""]
for k,v in ENDINGS.items(): L+=[f"### {v['title']}",v["text"],""]
L+=["## Day transition text","","| Day | Text |","|---|---|"]
for d in DAYS: L.append(f"| {dayname(d)} | {DAY_FLAVOR[d]} |")
L+=["","## Today-only specials (one per day)",""]
for sp in DAY_SPECIALS:
    t=sp.get("time"); t=", ".join(t) if isinstance(t,list) else (t or "any time")
    L+=[f"### {dayname(sp['day'])}: {sp['label']}",f"*{sp['location']} · {t}"+(" · late night" if sp.get("late") else "")+"*","",sp["line"],"","| Choice | Result | Effects |","|---|---|---|"]
    for c in sp["choices"]: L.append(f"| {c['text']} | {c['reply']} | {fx(c)} |")
    L.append("")
open('out/dialogue_script.md','w').write("\n".join(L)+"\n")
for n in ('encounters','npcs','surpriseEvents','endings'):
    os.system(f"node --check out/{n}.js 2>&1 || node -e \"import('/home/claude/dialogue/out/{n}.js').then(()=>console.log('{n} ok'))\"")
