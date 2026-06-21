import { useState, useEffect, useRef } from "react";
import { Swords, Sparkles, RotateCcw, Clock, BookOpen, Backpack, Trophy, Crown, Lock, Flag, Flame, Volume2, VolumeX, Pencil, Target, CalendarClock, ExternalLink, Mail } from "lucide-react";

// ---------------------------------------------------------------------------
// PALETTE  (Skylar's tome aesthetic, RPG-fied. Forest canvas, gold, cream.)
// ---------------------------------------------------------------------------
const C = {
  pineDeep: "#27331f",
  pine: "#34432b",
  cream: "#f4ecd8",
  creamSoft: "#efe4cb",
  amber: "#f6e4b8",
  sage: "#5b7355",
  sageDeep: "#3f5239",
  gold: "#c9a227",
  goldDeep: "#8a6d1f",
  ink: "#33402f",
  inkSoft: "#5a6650",
  hpGreen: "#4a7c59",
  hpAmber: "#c9a227",
  hpRed: "#a23b2e",
  flag: "#b9572c",
};

const KEY = "msw_quest_log_v2";
const XP_PER_SKILL_LEVEL = 25;
const SKILL_MAX = 5;

// ---------------------------------------------------------------------------
// SHARED GEAR  (forge once, counts toward every program)
// ---------------------------------------------------------------------------
const SHARED_GEAR = [
  { id: "resume", title: "MSW-tailored resume", note: "Reframed headline, Child First foregrounded, Helene work as macro practice", xp: 50 },
  { id: "transcript_purchase", title: "Order unofficial transcript, SUNY Purchase", note: "Via Parchment", xp: 35 },
  { id: "transcript_boulder", title: "Order unofficial transcript, Boulder Journey", note: "Email the registrar directly", xp: 35 },
  { id: "transcripts_official", title: "Order OFFICIAL transcripts (both schools)", note: "September task, one delivery per program", xp: 60 },
  { id: "rec_leila", title: "Ask Leila Allen for a letter", note: "Supervisor voice: reflective practice, dyadic integration, supervision", xp: 70 },
  { id: "rec_mckenna", title: "Ask McKenna Casey for a letter", note: "Closest view of your clinical practice with families", xp: 70, flag: "She is leaving the role. Reach her first." },
  { id: "rec_academic", title: "Ask an academic referee for a letter", note: "Boulder Journey faculty, Bank Street contact, or NCIMH colleague", xp: 70 },
  { id: "rec_packet", title: "Send recommenders your statement, resume, program one-pagers", note: "Makes the writing easy on them", xp: 40 },
];
const SHARED_IDS = SHARED_GEAR.map((q) => q.id);

// ---------------------------------------------------------------------------
// BOSSES  (4 programs)
// ---------------------------------------------------------------------------
const BOSSES = [
  {
    id: "uncc",
    name: "UNC Charlotte",
    mascot: "Norm the 49er",
    emoji: "⛏️",
    accent: C.gold,
    primary: true,
    tagline: "Top choice. Advanced Generalist refuses to split clinical from macro, which is how you already think.",
    detail: "Online 3-year part-time, Summer 2027 start. Portal opens April 2026, priority Jan 15, but submit by mid-November. Faculty: Lori Thomas, Victoria Scott. Early Childhood Mental Health Certificate available.",
    core: [
      { id: "uncc_statement", title: "Statement of Purpose finalized", xp: 90 },
      { id: "uncc_portal", title: "Open UNCC Graduate School portal account", xp: 40 },
      { id: "uncc_submit", title: "Submit UNC Charlotte application", xp: 160, finisher: true },
    ],
    bonus: [{ id: "uncc_practicum_app", title: "Supplemental Employment-Based Practicum application", note: "After admission. RHA employment rule already met.", xp: 50 }],
  },
  {
    id: "uncp",
    name: "UNC Pembroke",
    mascot: "Historically American Indian University",
    emoji: "🦅",
    accent: "#3f6b54",
    tagline: "Most flexible program, and the LCAS Criteria C certificate lets you treat substance use on day one of licensure.",
    detail: "Online or hybrid, full or part time. Rural and Indigenous mission. 4 to 6 page essay (done). Earliest priority cycle, so submit in October. One academic letter preferred.",
    core: [
      { id: "uncp_statement", title: "Admission essay finalized", xp: 90 },
      { id: "uncp_portal", title: "Open UNCP Graduate School portal account", xp: 40 },
      { id: "uncp_submit", title: "Submit UNC Pembroke application", xp: 150, finisher: true },
    ],
    bonus: [],
  },
  {
    id: "ecu",
    name: "East Carolina",
    mascot: "ECU Pirate",
    emoji: "🏴‍☠️",
    accent: "#5b2d6b",
    tagline: "Clinical-Community from a Relational Perspective. The only curriculum that names the relationship as the mechanism of change.",
    detail: "Online part-time 3-year. SOCW 6114 Trauma-Informed Relational Practice, Coordinator Paige Averett. Watch-out: 1,032 field hours, the highest of the four. Submit Jan or Feb 2027, confirm exact date on the portal.",
    core: [
      { id: "ecu_statement", title: "Statement of Purpose finalized", xp: 90 },
      { id: "ecu_portal", title: "Open ECU Graduate School portal account", xp: 40 },
      { id: "ecu_submit", title: "Submit ECU application", xp: 150, finisher: true },
    ],
    bonus: [],
  },
  {
    id: "wcu",
    name: "Western Carolina",
    mascot: "Catamount",
    emoji: "🐾",
    accent: "#5c3a1e",
    tagline: "The closest program, the only one in Asheville. Addiction Studies Certificate plus a $10k HRSA stipend.",
    detail: "Sealed until you confirm an online cohort exists for Fall 2027. As of your research it was hybrid at Biltmore Park, online pending. Slate application plus a secondary app after acceptance.",
    gateQuest: "wcu_harmer",
    gateLabel: "Email Dr. Beth Harmer to confirm the online cohort, then the seal breaks",
    core: [
      { id: "wcu_statement", title: "Statement of Purpose finalized", xp: 90 },
      { id: "wcu_harmer", title: "Email Dr. Beth Harmer", note: "Online cohort for Fall 2027? MA waiver for HBSE or research?", xp: 60, key: true },
      { id: "wcu_slate", title: "Open WCU Slate app + secondary", xp: 40, gated: true },
      { id: "wcu_submit", title: "Submit WCU application", xp: 150, finisher: true, gated: true },
    ],
    bonus: [],
  },
];

// ---------------------------------------------------------------------------
// SKILL TREES
// ---------------------------------------------------------------------------
const FOUNDATION_SKILLS = [
  { id: "skill_ethics", title: "NASW Code of Ethics", src: "Interactive text, UNO Grace Abbott training, Ethics Unwrapped", month: "May" },
  { id: "skill_history", title: "SW History & Foundations", src: "Stuff You Missed in History Class: Flexner, Jane Addams", month: "Jun" },
  { id: "skill_dsm", title: "DSM-5-TR & Psychopathology", src: "Morrison, PsychEd Ep 47, NEI E136", month: "Jul" },
  { id: "skill_hbse", title: "HBSE Across the Lifespan", src: "Crash Course Psych, Hidden Brain, Tyler & Payne OER", month: "Aug" },
  { id: "skill_research", title: "Research Methods & Stats", src: "DeCarlo OER, Brad Fulton, Khan Academy", month: "Sep" },
];
const CLINICAL_SKILLS = [
  { id: "skill_dp", title: "Deliberate Practice", src: "COS, CPP, ERP reflection on your own caseload" },
  { id: "skill_aswb", title: "ASWB Outlines & NC Pathway", src: "2026 outlines, NCSWCLB Supervision Manual" },
];

// quick xp lookup + flat quest catalogue (for the "Do this next" engine)
const QUEST_XP = {};
const ALL_QUESTS = [];
SHARED_GEAR.forEach((q) => {
  QUEST_XP[q.id] = q.xp;
  ALL_QUESTS.push({ ...q, group: "shared" });
});
BOSSES.forEach((b) => {
  b.core.forEach((q) => {
    QUEST_XP[q.id] = q.xp;
    ALL_QUESTS.push({ ...q, group: "core", bossId: b.id, bossName: b.name, primary: !!b.primary, gateQuest: b.gateQuest });
  });
  b.bonus.forEach((q) => {
    QUEST_XP[q.id] = q.xp;
    ALL_QUESTS.push({ ...q, group: "bonus", bossId: b.id, bossName: b.name });
  });
});

// things the docs prove are finished
const DEFAULT_COMPLETED = { resume: true, uncc_statement: true, uncp_statement: true, ecu_statement: true, wcu_statement: true };

// ---------------------------------------------------------------------------
// BOSS INTEL LINKS  (clickable portal / program page. Defaults to a web search
// so a link always resolves; paste the exact URL once you have it and it saves.)
// ---------------------------------------------------------------------------
function searchUrl(q) {
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}
const BOSS_INTEL = {
  uncc: { portal: searchUrl("UNC Charlotte MSW graduate application portal"), program: searchUrl("UNC Charlotte School of Social Work MSW") },
  uncp: { portal: searchUrl("UNC Pembroke MSW graduate application portal"), program: searchUrl("UNC Pembroke MSW social work department") },
  ecu: { portal: searchUrl("East Carolina University MSW graduate application portal"), program: searchUrl("ECU School of Social Work MSW") },
  wcu: { portal: searchUrl("Western Carolina University MSW Slate application"), program: searchUrl("Western Carolina University MSW social work") },
};

// ---------------------------------------------------------------------------
// DAILY QUEST  (one tiny, low-friction move. Rotates by the day, deterministic.)
// ---------------------------------------------------------------------------
const DAILY_QUESTS = [
  "Open one program's portal page and read a single sentence. That is the whole quest.",
  "Re-read one paragraph of your UNC Charlotte statement out loud.",
  "Draft one sentence of the email to McKenna. One sentence counts.",
  "Spend 15 minutes on any skill pip, then stop without guilt.",
  "Write a private note on the quest that feels most stuck.",
  "Skim one heading of a 2026 ASWB content outline.",
  "Look up one detail about UNC Pembroke's LCAS Criteria C certificate.",
  "Put a due date on the next recommender you plan to ask.",
  "Read one standard from the NASW Code of Ethics.",
  "Name today's single next action to yourself, then close the app.",
  "Check whether a transcript can be ordered online in under five minutes.",
  "Send or reply to one email that nudges an application forward.",
  "Reread Dr. Harmer's open question so the WCU seal stays top of mind.",
  "Add one concrete example from your Child First work to a note.",
];
function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function dailyIndex(d = new Date()) {
  const start = new Date(d.getFullYear(), 0, 0);
  const doy = Math.floor((d - start) / 86400000);
  return doy % DAILY_QUESTS.length;
}

// ---------------------------------------------------------------------------
// "DO THIS NEXT" PRIORITY ENGINE
// ---------------------------------------------------------------------------
function priorityOf(q) {
  if (q.flag) return 0; // time-sensitive, named risk
  if (q.key) return 1; // a key that unlocks a sealed program
  if (q.id.startsWith("rec_")) return 2; // recommenders need lead time
  if (q.group === "shared") return 3; // transcripts etc, count everywhere
  if (q.group === "core" && q.primary) return 4; // top choice path
  if (q.group === "core") return 6;
  return 8; // bonus
}
function reasonFor(q) {
  if (q.flag) return `Time-sensitive — ${q.flag}`;
  if (q.key) return "A key. Unlocks a sealed program.";
  if (q.id.startsWith("rec_")) return "Recommenders need long lead time. Ask early.";
  if (q.group === "shared") return "Shared gear — counts toward every program.";
  if (q.group === "core" && q.primary) return "On your top-choice path: UNC Charlotte.";
  if (q.group === "core") return `Advances ${q.bossName}.`;
  return "Bonus XP.";
}
function pickNextAction(completed) {
  const candidates = ALL_QUESTS.filter((q) => {
    if (completed[q.id]) return false;
    if (q.gated && q.gateQuest && !completed[q.gateQuest]) return false; // still sealed
    return true;
  });
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => priorityOf(a) - priorityOf(b) || ALL_QUESTS.indexOf(a) - ALL_QUESTS.indexOf(b));
  const q = candidates[0];
  return { ...q, reason: reasonFor(q) };
}

// ---------------------------------------------------------------------------
// CAMPAIGN PHASES  (mirrors the real application schedule)
// ---------------------------------------------------------------------------
const PHASES = [
  { label: "Set up", sub: "May", until: "2026-05-31" },
  { label: "Resume", sub: "Jun", until: "2026-06-30" },
  { label: "Statements + ask recs", sub: "Jul", until: "2026-07-31" },
  { label: "Portals + revise", sub: "Aug", until: "2026-08-31" },
  { label: "Final drafts + officials", sub: "Sep", until: "2026-09-30" },
  { label: "Submit UNCP + ECU", sub: "Oct", until: "2026-10-31" },
  { label: "Submit UNCC", sub: "Nov", until: "2026-11-30" },
  { label: "WCU + watch portals", sub: "Dec to Jan", until: "2027-01-31" },
  { label: "Interviews + decisions", sub: "Feb to Apr", until: "2027-04-30" },
  { label: "Enroll", sub: "May to Aug 2027", until: "2027-08-31" },
];
function currentPhaseIdx() {
  const now = new Date();
  for (let i = 0; i < PHASES.length; i++) if (now <= new Date(PHASES[i].until)) return i;
  return PHASES.length - 1;
}

// ---------------------------------------------------------------------------
// LEVELS
// ---------------------------------------------------------------------------
const LEVELS = [
  { at: 0, title: "Aspirant" },
  { at: 150, title: "Reflective Apprentice" },
  { at: 375, title: "Dyad Adept" },
  { at: 700, title: "Ethics Initiate" },
  { at: 1075, title: "Assessment Specialist" },
  { at: 1500, title: "Applicant Ascendant" },
  { at: 1975, title: "Cohort-Bound" },
  { at: 2500, title: "LCSW Endgame" },
];
function levelFor(xp) {
  let i = 0;
  for (let k = 0; k < LEVELS.length; k++) if (xp >= LEVELS[k].at) i = k;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1] || null;
  return { level: i + 1, title: cur.title, curAt: cur.at, nextAt: next ? next.at : null };
}

// ---------------------------------------------------------------------------
// WEEK / STREAK HELPERS  (the "minimum viable week" made real)
// ---------------------------------------------------------------------------
function isoWeek(d = new Date()) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = (date.getUTCDay() + 6) % 7; // Mon=0..Sun=6
  date.setUTCDate(date.getUTCDate() - dayNum + 3); // nearest Thursday
  const firstThursday = new Date(Date.UTC(date.getUTCFullYear(), 0, 4));
  const week = 1 + Math.round((date - firstThursday) / (7 * 86400000));
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}
function weekKeyOffset(weeks) {
  return isoWeek(new Date(Date.now() + weeks * 7 * 86400000));
}
function computeStreak(activeWeeks) {
  const cur = isoWeek();
  const prev = weekKeyOffset(-1);
  let anchor;
  if (activeWeeks[cur]) anchor = 0;
  else if (activeWeeks[prev]) anchor = -1; // grace: this week not logged yet, streak intact
  else return 0;
  let count = 0;
  let o = anchor;
  while (activeWeeks[weekKeyOffset(o)]) {
    count++;
    o--;
  }
  return count;
}

// ---------------------------------------------------------------------------
// DUE DATE HELPER
// ---------------------------------------------------------------------------
function dueInfo(due) {
  if (!due) return null;
  const days = Math.ceil((new Date(due + "T23:59:59") - new Date()) / 86400000);
  if (days < 0) return { label: `${-days}d overdue`, color: C.hpRed, urgent: true };
  if (days === 0) return { label: "due today", color: C.flag, urgent: true };
  if (days <= 7) return { label: `${days}d left`, color: C.goldDeep, urgent: true };
  return { label: new Date(due + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" }), color: C.inkSoft, urgent: false };
}

// ---------------------------------------------------------------------------
// SOUND  (tiny WebAudio blips, no assets, respects a mute toggle)
// ---------------------------------------------------------------------------
let audioCtx = null;
function playMelody(notes, enabled) {
  if (!enabled) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const ctx = audioCtx;
    if (ctx.state === "suspended") ctx.resume();
    let t = ctx.currentTime;
    notes.forEach(([freq, dur]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
      t += dur;
    });
  } catch (e) {
    /* audio unavailable */
  }
}
const LEVEL_FANFARE = [[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.22]];
const BOSS_FANFARE = [[392, 0.1], [523, 0.1], [784, 0.28]];

// ---------------------------------------------------------------------------
// STORAGE  (window.storage if present, else localStorage, else memory)
// ---------------------------------------------------------------------------
async function loadState() {
  try {
    if (typeof window !== "undefined" && window.storage) {
      const r = await window.storage.get(KEY);
      if (r && r.value) return JSON.parse(r.value);
    }
  } catch (e) {
    /* missing or unavailable */
  }
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const v = window.localStorage.getItem(KEY);
      if (v) return JSON.parse(v);
    }
  } catch (e) {
    /* private mode etc */
  }
  return null;
}
async function saveState(s) {
  const json = JSON.stringify(s);
  try {
    if (typeof window !== "undefined" && window.storage) await window.storage.set(KEY, json);
  } catch (e) {
    /* preview, keep going */
  }
  try {
    if (typeof window !== "undefined" && window.localStorage) window.localStorage.setItem(KEY, json);
  } catch (e) {
    /* private mode etc */
  }
}

// ---------------------------------------------------------------------------
// STYLE HELPERS
// ---------------------------------------------------------------------------
const frame = (border = C.goldDeep, light = C.gold, bg = C.cream) => ({
  background: bg,
  border: `3px solid ${border}`,
  boxShadow: `inset 0 0 0 2px ${light}, 5px 5px 0 rgba(0,0,0,0.28)`,
  borderRadius: 0,
});
const mono = { fontFamily: "ui-monospace, 'Courier New', monospace" };
const serif = { fontFamily: "Georgia, 'Times New Roman', serif" };
const hpColor = (r) => (r > 0.6 ? C.hpGreen : r > 0.3 ? C.hpAmber : C.hpRed);

// ---------------------------------------------------------------------------
// MAIN
// ---------------------------------------------------------------------------
export default function MSWQuestLog() {
  const [completed, setCompleted] = useState({});
  const [skills, setSkills] = useState({});
  const [meta, setMeta] = useState({}); // { [questId]: { note, due } }
  const [activeWeeks, setActiveWeeks] = useState({}); // { "2026-W24": true }
  const [bossLinks, setBossLinks] = useState({}); // { [bossId]: { portal, email } } overrides
  const [dailyDone, setDailyDone] = useState({}); // { "2026-06-21": true }
  const [sound, setSound] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState(null);
  const [showSpark, setShowSpark] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const prevLevel = useRef(1);
  const prevDefeated = useRef(new Set());
  const toastTimer = useRef(null);
  const soundRef = useRef(true);
  soundRef.current = sound;

  useEffect(() => {
    (async () => {
      const s = await loadState();
      if (s) {
        setCompleted(s.completed || {});
        setSkills(s.skills || {});
        setMeta(s.meta || {});
        setActiveWeeks(s.activeWeeks || {});
        setBossLinks(s.bossLinks || {});
        setDailyDone(s.dailyDone || {});
        if (typeof s.sound === "boolean") setSound(s.sound);
      } else {
        setCompleted(DEFAULT_COMPLETED);
      }
      setLoaded(true);
    })();
  }, []);

  const xp =
    Object.keys(completed).reduce((sum, id) => (completed[id] ? sum + (QUEST_XP[id] || 0) : sum), 0) +
    Object.keys(skills).reduce((sum, id) => sum + (skills[id] || 0) * XP_PER_SKILL_LEVEL, 0);
  const lv = levelFor(xp);

  const bossStatus = BOSSES.map((b) => {
    const ids = [...SHARED_IDS, ...b.core.map((q) => q.id)]; // bonus excluded
    const total = ids.length;
    const done = ids.filter((id) => completed[id]).length;
    return { id: b.id, total, done, remaining: total - done, defeated: total - done === 0 };
  });

  const streak = computeStreak(activeWeeks);
  const thisWeekBanked = !!activeWeeks[isoWeek()];
  const nextAction = pickNextAction(completed);
  const todayKey = dayKey();
  const dailyText = DAILY_QUESTS[dailyIndex()];
  const dailyDoneToday = !!dailyDone[todayKey];

  useEffect(() => {
    if (loaded) saveState({ completed, skills, meta, activeWeeks, bossLinks, dailyDone, sound });
  }, [completed, skills, meta, activeWeeks, bossLinks, dailyDone, sound, loaded]);

  useEffect(() => {
    if (!loaded) return;
    if (lv.level > prevLevel.current) {
      fireToast("level", `Level ${lv.level}: ${lv.title}`);
      setShowSpark(true);
      setTimeout(() => setShowSpark(false), 1400);
      playMelody(LEVEL_FANFARE, soundRef.current);
    }
    prevLevel.current = lv.level;
    const nowDef = new Set(bossStatus.filter((b) => b.defeated).map((b) => b.id));
    for (const id of nowDef)
      if (!prevDefeated.current.has(id)) {
        const boss = BOSSES.find((b) => b.id === id);
        fireToast("boss", `${boss.name} application submitted`);
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2200);
        playMelody(BOSS_FANFARE, soundRef.current);
      }
    prevDefeated.current = nowDef;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xp, completed, loaded]);

  useEffect(() => {
    if (loaded) {
      prevLevel.current = lv.level;
      prevDefeated.current = new Set(bossStatus.filter((b) => b.defeated).map((b) => b.id));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  function fireToast(kind, msg) {
    setToast({ kind, msg });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }
  function markWeekActive() {
    setActiveWeeks((p) => (p[isoWeek()] ? p : { ...p, [isoWeek()]: true }));
  }
  const toggle = (id) => {
    markWeekActive();
    setCompleted((p) => ({ ...p, [id]: !p[id] }));
  };
  const bumpSkill = (id, dir) => {
    markWeekActive();
    setSkills((p) => {
      const next = Math.max(0, Math.min(SKILL_MAX, (p[id] || 0) + dir));
      return { ...p, [id]: next };
    });
  };
  const setQuestMeta = (id, patch) =>
    setMeta((p) => {
      const nextEntry = { ...(p[id] || {}), ...patch };
      if (!nextEntry.note && !nextEntry.due) {
        const rest = { ...p };
        delete rest[id];
        return rest;
      }
      return { ...p, [id]: nextEntry };
    });
  const setBossLink = (id, patch) =>
    setBossLinks((p) => {
      const nextEntry = { ...(p[id] || {}), ...patch };
      if (!nextEntry.portal && !nextEntry.email) {
        const rest = { ...p };
        delete rest[id];
        return rest;
      }
      return { ...p, [id]: nextEntry };
    });
  const toggleDaily = () => {
    markWeekActive();
    setDailyDone((p) => {
      if (p[todayKey]) {
        const rest = { ...p };
        delete rest[todayKey];
        return rest;
      }
      return { ...p, [todayKey]: true };
    });
  };

  function resetAll() {
    if (typeof window !== "undefined" && window.confirm("Reset to the starting state? Your finished essays and resume stay checked; everything else (skills, notes, due dates, streak) clears.")) {
      setCompleted(DEFAULT_COMPLETED);
      setSkills({});
      setMeta({});
      setActiveWeeks({});
      setBossLinks({});
      setDailyDone({});
      saveState({ completed: DEFAULT_COMPLETED, skills: {}, meta: {}, activeWeeks: {}, bossLinks: {}, dailyDone: {}, sound });
      fireToast("level", "Run reset to starting state");
    }
  }

  const daysToDeadline = Math.max(0, Math.ceil((new Date("2027-01-15") - new Date()) / 86400000));
  const sharedDone = SHARED_IDS.filter((id) => completed[id]).length;
  const totalQuests = SHARED_IDS.length + BOSSES.reduce((n, b) => n + b.core.length + b.bonus.length, 0);
  const questsDone = Object.keys(completed).filter((id) => completed[id]).length;
  const phaseIdx = currentPhaseIdx();

  if (!loaded) {
    return (
      <div style={{ ...serif, background: C.pineDeep, color: C.cream, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ ...mono, letterSpacing: 2, opacity: 0.8 }}>loading quest log...</div>
      </div>
    );
  }

  const xpInLevel = xp - lv.curAt;
  const xpSpan = lv.nextAt ? lv.nextAt - lv.curAt : 1;
  const xpPct = lv.nextAt ? Math.min(100, (xpInLevel / xpSpan) * 100) : 100;

  return (
    <div style={{ ...serif, background: `linear-gradient(${C.pine}, ${C.pineDeep})`, minHeight: "100vh", color: C.ink }}>
      <StyleBlock />

      {showSpark && (
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 60, overflow: "hidden" }}>
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i} className="spark" style={{ left: `${8 + i * 6.5}%`, animationDelay: `${(i % 7) * 0.06}s`, color: i % 2 ? C.gold : C.amber }}>
              ✦
            </span>
          ))}
        </div>
      )}

      {showConfetti && (
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 61, overflow: "hidden" }}>
          {Array.from({ length: 44 }).map((_, i) => {
            const colors = [C.gold, C.amber, C.hpGreen, C.flag, C.sage, C.hpRed];
            return (
              <span
                key={i}
                className="confetti"
                style={{
                  left: `${(i * 2.3) % 100}%`,
                  background: colors[i % colors.length],
                  animationDelay: `${(i % 11) * 0.07}s`,
                  width: i % 3 === 0 ? 6 : 9,
                  height: i % 3 === 0 ? 12 : 9,
                  transform: `rotate(${i * 37}deg)`,
                }}
              />
            );
          })}
        </div>
      )}

      {toast && (
        <div className="toast" style={{ ...mono, position: "fixed", top: 70, left: "50%", transform: "translateX(-50%)", zIndex: 70, ...frame(C.goldDeep, C.gold, toast.kind === "boss" ? C.hpRed : C.sageDeep), color: C.cream, padding: "10px 16px", fontSize: 13, letterSpacing: 1, maxWidth: "92%", textAlign: "center" }}>
          {toast.kind === "boss" ? "☠ " : "★ "} {toast.msg}
        </div>
      )}

      {/* STICKY HUD */}
      <div style={{ position: "sticky", top: 0, zIndex: 40, background: C.pineDeep, borderBottom: `3px solid ${C.goldDeep}`, boxShadow: "0 4px 0 rgba(0,0,0,0.3)" }}>
        <div style={{ maxWidth: 660, margin: "0 auto", padding: "10px 14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ ...frame(C.goldDeep, C.gold, C.sageDeep), width: 50, height: 50, flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: C.amber }}>
              <span style={{ ...mono, fontSize: 9, opacity: 0.8, lineHeight: 1 }}>LVL</span>
              <span style={{ ...mono, fontSize: 22, fontWeight: 700, lineHeight: 1 }}>{lv.level}</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: C.amber, fontSize: 16, fontWeight: 700, fontStyle: "italic" }}>{lv.title}</div>
              <div style={{ marginTop: 4, height: 14, background: "#1c241a", border: `2px solid ${C.goldDeep}`, position: "relative", overflow: "hidden" }}>
                <div className="bar-ticks" style={{ position: "absolute", inset: 0, width: `${xpPct}%`, background: `linear-gradient(${C.gold}, ${C.goldDeep})`, transition: "width .5s ease" }} />
                <span style={{ ...mono, position: "absolute", right: 6, top: 0, fontSize: 9, color: C.cream, lineHeight: "12px", textShadow: "1px 1px 0 #000" }}>
                  {lv.nextAt ? `${xpInLevel} / ${xpSpan} XP` : `${xp} XP, MAX`}
                </span>
              </div>
            </div>
            <button
              onClick={() => setSound((s) => !s)}
              aria-label={sound ? "Mute sound" : "Unmute sound"}
              title={sound ? "Sound on" : "Sound off"}
              style={{ ...frame(C.goldDeep, C.gold, C.sageDeep), width: 36, height: 36, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: C.amber, padding: 0 }}
            >
              {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          </div>
          <div style={{ ...mono, display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, fontSize: 11, color: C.creamSoft, gap: 8, flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <Clock size={12} color={C.gold} /> {daysToDeadline}d to Jan 15
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: streak > 0 ? C.amber : C.creamSoft }} title="Consecutive weeks you made a move">
              <Flame size={12} color={streak > 0 ? C.flag : C.inkSoft} /> {streak}w streak{thisWeekBanked ? "" : streak > 0 ? " · keep it" : ""}
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <Trophy size={12} color={C.gold} /> {questsDone}/{totalQuests}, {xp} XP
            </span>
          </div>
        </div>
      </div>

      {/* BODY */}
      <div style={{ maxWidth: 660, margin: "0 auto", padding: "18px 14px 60px" }}>
        <div style={{ textAlign: "center", margin: "6px 0 16px" }}>
          <div style={{ color: C.amber, fontSize: 26, fontWeight: 700 }}>MSW Quest Log</div>
          <div style={{ ...mono, color: C.creamSoft, fontSize: 11, letterSpacing: 2, marginTop: 2 }}>FALL 2027 ENROLLMENT, FOUR PROGRAMS</div>
        </div>

        {/* DO THIS NEXT */}
        <NextActionBanner action={nextAction} done={!nextAction} onDo={() => nextAction && toggle(nextAction.id)} />

        {/* DAILY QUEST */}
        <DailyQuest text={dailyText} done={dailyDoneToday} onToggle={toggleDaily} />

        <Callout>
          Rebuilt from your real application package. Four programs, UNC Charlotte as top choice. Your four finished essays and your resume are already checked, which is why you open at Level 3. Everything else is yours to mark as you go.
        </Callout>

        {/* CAMPAIGN STRIP */}
        <div style={{ marginBottom: 8, ...mono, fontSize: 10, color: C.creamSoft, letterSpacing: 2 }}>CAMPAIGN MAP</div>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 8, marginBottom: 6 }}>
          {PHASES.map((p, i) => {
            const state = i < phaseIdx ? "past" : i === phaseIdx ? "now" : "future";
            const bg = state === "now" ? C.gold : state === "past" ? C.sageDeep : "#2c3823";
            const fg = state === "now" ? C.ink : C.creamSoft;
            return (
              <div key={i} style={{ flexShrink: 0, minWidth: 96, background: bg, border: `2px solid ${state === "now" ? C.amber : C.goldDeep}`, padding: "6px 8px", borderRadius: 0 }}>
                <div style={{ ...mono, fontSize: 9, color: fg, opacity: 0.85 }}>{p.sub}</div>
                <div style={{ ...serif, fontSize: 11.5, color: fg, fontWeight: 700, lineHeight: 1.2 }}>{p.label}</div>
                {state === "past" && <div style={{ ...mono, fontSize: 9, color: C.amber }}>✓</div>}
                {state === "now" && <div style={{ ...mono, fontSize: 9, color: C.ink }}>● here</div>}
              </div>
            );
          })}
        </div>
        <div style={{ ...mono, fontSize: 10.5, color: C.amber, marginBottom: 22 }}>You are ahead of pace. Essays were the July task and they are already final.</div>

        {/* SHARED GEAR */}
        <SectionHeader icon={<Backpack size={18} color={C.gold} />} label="Shared Application Gear" sub={`${sharedDone}/${SHARED_IDS.length} done, counts toward every program`} />
        <div style={{ ...frame(), padding: "6px 6px 10px", marginBottom: 12 }}>
          {SHARED_GEAR.map((q) => (
            <QuestRow key={q.id} q={q} done={!!completed[q.id]} onToggle={() => toggle(q.id)} meta={meta[q.id]} onMeta={(patch) => setQuestMeta(q.id, patch)} shared />
          ))}
        </div>
        <div style={{ ...frame(C.flag, "#d98a5c", C.amber), padding: "10px 13px", marginBottom: 22, display: "flex", gap: 9 }}>
          <Flag size={16} color={C.flag} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: 13, color: C.ink, lineHeight: 1.45 }}>
            <strong>Time-sensitive:</strong> your package notes McKenna is transitioning out of the FRP role this spring. She has the closest view of your clinical work with families. Lock her letter before she is hard to reach.
          </div>
        </div>

        {/* BOSSES */}
        <SectionHeader icon={<Swords size={18} color={C.gold} />} label="Program Bosses" sub="Defeat = application submitted" />
        {BOSSES.map((b) => {
          const st = bossStatus.find((s) => s.id === b.id);
          return <BossCard key={b.id} boss={b} status={st} sharedDone={sharedDone} sharedTotal={SHARED_IDS.length} completed={completed} onToggle={toggle} meta={meta} onMeta={setQuestMeta} links={bossLinks[b.id]} onSetLink={(patch) => setBossLink(b.id, patch)} />;
        })}

        {/* SKILLS */}
        <SectionHeader icon={<BookOpen size={18} color={C.gold} />} label="Skill Trees" sub="Grind XP in 15-minute fragments" />
        <SkillGroup title="Foundation Track" subtitle="One topic per month, loosely. Close the BSW-equivalent gaps." skills={FOUNDATION_SKILLS} state={skills} onBump={bumpSkill} showMonth />
        <SkillGroup title="Clinical Growth Track" subtitle="Your existing practice, seen through a deliberate-practice lens." skills={CLINICAL_SKILLS} state={skills} onBump={bumpSkill} />

        {/* weekly floor */}
        <div style={{ ...frame(C.sageDeep, C.sage, C.amber), padding: "12px 14px", marginTop: 22 }}>
          <div style={{ ...mono, fontSize: 10, letterSpacing: 2, color: C.sageDeep, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>⊹ MINIMUM VIABLE WEEK</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: C.flag }}>
              <Flame size={12} color={streak > 0 ? C.flag : C.inkSoft} /> {streak} week{streak === 1 ? "" : "s"}
            </span>
          </div>
          <div style={{ marginTop: 6, fontSize: 14, color: C.ink, lineHeight: 1.5 }}>
            One 15-minute skill fragment. One small move on any quest. That is the floor. Hitting it on a scattered week still counts as not breaking the run.
          </div>
          <div style={{ ...mono, fontSize: 11.5, marginTop: 8, color: thisWeekBanked ? C.hpGreen : C.flag }}>
            {thisWeekBanked ? "✓ This week is banked. The streak is safe." : streak > 0 ? "○ No move logged this week yet. Check one thing or grind a skill to keep the streak." : "○ Make one move this week to start a streak."}
          </div>
        </div>

        <button onClick={resetAll} aria-label="Reset to starting state" style={{ ...mono, marginTop: 24, display: "inline-flex", alignItems: "center", gap: 7, background: "transparent", color: C.creamSoft, border: `2px solid ${C.goldDeep}`, padding: "8px 14px", fontSize: 11, letterSpacing: 1, cursor: "pointer", borderRadius: 0 }}>
          <RotateCcw size={13} /> RESET RUN
        </button>
        <div style={{ ...mono, marginTop: 14, fontSize: 10, color: C.inkSoft, opacity: 0.7 }}>Progress saves automatically to this browser. WCU deadlines and the online cohort status still need confirming with Dr. Harmer.</div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SUBCOMPONENTS
// ---------------------------------------------------------------------------
function NextActionBanner({ action, done, onDo }) {
  if (done) {
    return (
      <div style={{ ...frame(C.hpGreen, "#7bbf8e", C.sageDeep), padding: "12px 14px", marginBottom: 14, color: C.cream }}>
        <div style={{ ...mono, fontSize: 10, letterSpacing: 2, color: C.amber, display: "flex", alignItems: "center", gap: 6 }}>
          <Target size={13} color={C.amber} /> DO THIS NEXT
        </div>
        <div style={{ ...serif, fontSize: 15, marginTop: 5 }}>Every available quest is cleared. Submit, then watch the portals. ⚔</div>
      </div>
    );
  }
  return (
    <div style={{ ...frame(C.flag, "#e0a06f", C.sageDeep), padding: "12px 14px", marginBottom: 14, color: C.cream }}>
      <div style={{ ...mono, fontSize: 10, letterSpacing: 2, color: C.amber, display: "flex", alignItems: "center", gap: 6 }}>
        <Target size={13} color={C.amber} /> DO THIS NEXT
      </div>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 11, marginTop: 7 }}>
        <button
          onClick={onDo}
          aria-label={`Mark "${action.title}" done`}
          style={{ ...checkBox(false, false), background: C.cream, color: C.ink, cursor: "pointer", marginTop: 2 }}
        >
          {""}
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ ...serif, fontSize: 16, fontWeight: 700, color: C.amber, lineHeight: 1.3 }}>{action.title}</div>
          <div style={{ ...serif, fontSize: 12.5, color: C.creamSoft, fontStyle: "italic", marginTop: 3, lineHeight: 1.4 }}>{action.reason}</div>
        </div>
        <span style={{ ...mono, fontSize: 11, color: C.amber, flexShrink: 0, marginTop: 3 }}>+{action.xp}</span>
      </div>
    </div>
  );
}

function DailyQuest({ text, done, onToggle }) {
  return (
    <div style={{ ...frame(C.goldDeep, C.gold, C.sageDeep), padding: "11px 14px", marginBottom: 22, color: C.cream }}>
      <div style={{ ...mono, fontSize: 10, letterSpacing: 2, color: C.amber, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Sparkles size={13} color={C.amber} /> DAILY QUEST
        </span>
        <span style={{ opacity: 0.7 }}>{done ? "done today ✓" : "tiny, optional"}</span>
      </div>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 11, marginTop: 8 }}>
        <button
          onClick={onToggle}
          aria-pressed={done}
          aria-label={done ? "Undo today's daily quest" : "Mark today's daily quest done"}
          style={{ ...checkBox(done, false), cursor: "pointer", marginTop: 1 }}
        >
          {done ? "✓" : ""}
        </button>
        <div style={{ ...serif, flex: 1, fontSize: 14.5, lineHeight: 1.4, color: done ? C.creamSoft : C.cream, textDecoration: done ? "line-through" : "none", opacity: done ? 0.7 : 1 }}>
          {text}
        </div>
      </div>
      <div style={{ ...mono, fontSize: 10, color: C.creamSoft, opacity: 0.75, marginTop: 8 }}>
        {done ? "That counts. Your week is banked." : "Doing it banks the week and keeps the streak alive."}
      </div>
    </div>
  );
}

function SectionHeader({ icon, label, sub }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {icon}
        <h2 style={{ ...serif, margin: 0, color: C.amber, fontSize: 19, fontWeight: 700 }}>{label}</h2>
      </div>
      {sub && <div style={{ ...mono, color: C.creamSoft, fontSize: 11, marginTop: 2, marginLeft: 26, opacity: 0.85 }}>{sub}</div>}
    </div>
  );
}

function Callout({ children }) {
  return <div style={{ ...frame(C.goldDeep, C.gold, C.amber), padding: "12px 14px", marginBottom: 22, fontSize: 13.5, lineHeight: 1.55, color: C.ink }}>{children}</div>;
}

function checkBox(done, locked) {
  return {
    width: 22,
    height: 22,
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: `2px solid ${locked ? "#b3a682" : done ? C.hpGreen : C.goldDeep}`,
    background: done ? C.hpGreen : locked ? "#e3d8ba" : C.cream,
    color: "#fff",
    fontSize: 13,
    fontWeight: 700,
    borderRadius: 0,
    fontFamily: mono.fontFamily,
  };
}

function QuestRow({ q, done, onToggle, shared, finisher, locked, meta, onMeta }) {
  const [editing, setEditing] = useState(false);
  const m = meta || {};
  const di = !done ? dueInfo(m.due) : null;
  const hasMeta = !!(m.note || m.due);

  return (
    <div style={{ borderBottom: `1px dashed ${C.creamSoft}` }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 11, padding: "10px 8px", background: done ? "rgba(74,124,89,0.14)" : "transparent", opacity: locked ? 0.55 : 1 }}>
        <button
          onClick={locked ? undefined : onToggle}
          aria-pressed={done}
          disabled={locked}
          style={{ display: "flex", alignItems: "flex-start", gap: 11, flex: 1, textAlign: "left", background: "transparent", border: "none", padding: 0, cursor: locked ? "not-allowed" : "pointer", borderRadius: 0 }}
        >
          <span style={{ ...checkBox(done, locked), marginTop: 1 }}>{locked ? <Lock size={12} color="#8a7d55" /> : done ? "✓" : ""}</span>
          <span style={{ flex: 1 }}>
            <span style={{ ...serif, fontSize: 14.5, color: C.ink, textDecoration: done ? "line-through" : "none", opacity: done ? 0.6 : 1, lineHeight: 1.35, display: "block" }}>
              {finisher && <span style={{ marginRight: 5 }}>⚔</span>}
              {q.key && <span style={{ marginRight: 5 }}>🗝️</span>}
              {q.title}
              {shared && <span style={{ ...mono, fontSize: 9, marginLeft: 7, color: C.goldDeep, border: `1px solid ${C.goldDeep}`, padding: "1px 4px", verticalAlign: "middle" }}>SHARED</span>}
            </span>
            {q.note && <span style={{ ...serif, fontSize: 12, color: C.inkSoft, fontStyle: "italic", display: "block", marginTop: 2 }}>{q.note}</span>}
            {m.note && (
              <span style={{ ...serif, fontSize: 12, color: C.sageDeep, display: "block", marginTop: 3, borderLeft: `2px solid ${C.sage}`, paddingLeft: 6 }}>
                {m.note}
              </span>
            )}
            <span style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginTop: q.flag || di ? 4 : 0 }}>
              {q.flag && <span style={{ ...mono, fontSize: 10, color: C.flag, display: "inline-block", border: `1px solid ${C.flag}`, padding: "1px 5px" }}>⚑ {q.flag}</span>}
              {di && (
                <span style={{ ...mono, fontSize: 10, color: di.color, display: "inline-flex", alignItems: "center", gap: 3, border: `1px solid ${di.color}`, padding: "1px 5px", fontWeight: di.urgent ? 700 : 400 }}>
                  <CalendarClock size={10} /> {di.label}
                </span>
              )}
            </span>
          </span>
        </button>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
          <span style={{ ...mono, fontSize: 11, color: C.goldDeep, marginTop: 2 }}>+{q.xp}</span>
          {!locked && (
            <button
              onClick={() => setEditing((e) => !e)}
              aria-label={editing ? "Close note editor" : "Add note or due date"}
              title="Note / due date"
              style={{ ...mono, background: hasMeta ? C.amber : "transparent", border: `1px solid ${hasMeta ? C.goldDeep : C.creamSoft}`, color: C.goldDeep, width: 22, height: 20, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", borderRadius: 0, padding: 0 }}
            >
              <Pencil size={11} />
            </button>
          )}
        </div>
      </div>
      {editing && (
        <div style={{ padding: "0 8px 12px 41px", display: "flex", flexDirection: "column", gap: 8 }}>
          <textarea
            value={m.note || ""}
            onChange={(e) => onMeta({ note: e.target.value })}
            placeholder="Private note — who you emailed, where it stalled, a reminder to self…"
            rows={2}
            style={{ ...serif, fontSize: 13, width: "100%", boxSizing: "border-box", padding: "6px 8px", border: `2px solid ${C.goldDeep}`, background: C.cream, color: C.ink, borderRadius: 0, resize: "vertical" }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <label style={{ ...mono, fontSize: 11, color: C.inkSoft, display: "inline-flex", alignItems: "center", gap: 5 }}>
              <CalendarClock size={12} color={C.goldDeep} /> due
              <input type="date" value={m.due || ""} onChange={(e) => onMeta({ due: e.target.value })} style={{ ...mono, fontSize: 12, padding: "3px 5px", border: `2px solid ${C.goldDeep}`, background: C.cream, color: C.ink, borderRadius: 0 }} />
            </label>
            {(m.note || m.due) && (
              <button onClick={() => { onMeta({ note: "", due: "" }); setEditing(false); }} style={{ ...mono, fontSize: 10, color: C.hpRed, background: "transparent", border: `1px solid ${C.hpRed}`, padding: "3px 7px", cursor: "pointer", borderRadius: 0 }}>
                clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function BossCard({ boss, status, sharedDone, sharedTotal, completed, onToggle, meta, onMeta, links, onSetLink }) {
  const [open, setOpen] = useState(!!boss.primary);
  const [editLinks, setEditLinks] = useState(false);
  const ratio = status.total ? status.remaining / status.total : 0;
  const defeated = status.defeated;
  const gateOpen = !boss.gateQuest || !!completed[boss.gateQuest];
  const lk = links || {};
  const portalHref = lk.portal || BOSS_INTEL[boss.id]?.portal;
  const programHref = BOSS_INTEL[boss.id]?.program;
  const emailHref = lk.email ? `mailto:${lk.email}` : null;

  return (
    <div className={defeated ? "boss-defeated" : ""} style={{ ...frame(boss.accent, C.gold, C.cream), marginBottom: 16, position: "relative", overflow: "hidden" }}>
      {defeated && (
        <div style={{ ...mono, position: "absolute", top: 14, right: -34, transform: "rotate(35deg)", background: C.hpRed, color: C.cream, padding: "3px 40px", fontSize: 11, letterSpacing: 2, border: `2px solid ${C.cream}`, zIndex: 3 }}>DEFEATED</div>
      )}

      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} style={{ width: "100%", textAlign: "left", background: "transparent", border: "none", padding: "12px 14px 10px", cursor: "pointer", borderRadius: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span className="sprite" style={{ fontSize: boss.primary ? 38 : 34, lineHeight: 1, filter: defeated ? "grayscale(1) opacity(0.5)" : "none", flexShrink: 0 }}>
            {boss.emoji}
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
              <span style={{ ...serif, fontSize: 18, fontWeight: 700, color: C.sageDeep }}>{boss.name}</span>
              {boss.primary && (
                <span style={{ ...mono, fontSize: 9, color: C.goldDeep, background: C.amber, border: `1px solid ${C.goldDeep}`, padding: "1px 5px", display: "inline-flex", alignItems: "center", gap: 3 }}>
                  <Crown size={10} /> TOP CHOICE
                </span>
              )}
              {!gateOpen && (
                <span style={{ ...mono, fontSize: 9, color: "#7a6a3f", background: "#e3d8ba", border: "1px solid #b3a682", padding: "1px 5px", display: "inline-flex", alignItems: "center", gap: 3 }}>
                  <Lock size={10} /> SEALED
                </span>
              )}
            </div>
            <div style={{ ...mono, fontSize: 10, color: boss.accent, letterSpacing: 0.5 }}>{boss.mascot}</div>
          </div>
          <span style={{ ...mono, fontSize: 11, color: C.goldDeep }}>{open ? "▲" : "▼"}</span>
        </div>

        <div style={{ ...serif, fontSize: 13, color: C.ink, marginTop: 8, fontStyle: "italic", lineHeight: 1.4 }}>{boss.tagline}</div>

        <div style={{ marginTop: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
            <span style={{ ...mono, fontSize: 10, color: C.inkSoft, letterSpacing: 1 }}>HP</span>
            <span style={{ ...mono, fontSize: 11, color: defeated ? C.hpRed : hpColor(ratio), fontWeight: 700 }}>{defeated ? "SLAIN" : `${status.remaining} / ${status.total}`}</span>
          </div>
          <div style={{ height: 16, background: "#d9cdb0", border: `2px solid ${C.goldDeep}`, position: "relative", overflow: "hidden" }}>
            <div className="bar-ticks" style={{ position: "absolute", inset: 0, width: `${ratio * 100}%`, background: hpColor(ratio), transition: "width .55s ease, background .4s ease" }} />
          </div>
        </div>
      </button>

      {open && (
        <div style={{ padding: "0 14px 12px" }}>
          <div style={{ ...mono, fontSize: 10.5, color: C.inkSoft, lineHeight: 1.5, padding: "4px 0 10px", borderTop: `1px dashed ${C.creamSoft}` }}>{boss.detail}</div>

          {/* BOSS INTEL: clickable links */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
            <a href={portalHref} target="_blank" rel="noopener noreferrer" style={intelChip(lk.portal ? C.sageDeep : C.goldDeep)}>
              <ExternalLink size={11} /> Application portal{lk.portal ? "" : " ↗"}
            </a>
            <a href={programHref} target="_blank" rel="noopener noreferrer" style={intelChip(C.goldDeep)}>
              <BookOpen size={11} /> Program page
            </a>
            {emailHref && (
              <a href={emailHref} style={intelChip(C.flag)}>
                <Mail size={11} /> {lk.email}
              </a>
            )}
            <button onClick={() => setEditLinks((e) => !e)} aria-label="Edit boss intel links" title="Set the exact portal URL and a contact email" style={{ ...mono, fontSize: 10, color: C.goldDeep, background: lk.portal || lk.email ? C.amber : "transparent", border: `1px solid ${C.goldDeep}`, padding: "3px 6px", cursor: "pointer", borderRadius: 0, display: "inline-flex", alignItems: "center", gap: 4 }}>
              <Pencil size={10} /> intel
            </button>
          </div>
          {editLinks && (
            <div style={{ background: C.amber, border: `1px solid ${C.goldDeep}`, padding: "8px 10px", marginBottom: 10, display: "flex", flexDirection: "column", gap: 7 }}>
              <div style={{ ...mono, fontSize: 9.5, color: C.inkSoft, lineHeight: 1.4 }}>Portal defaults to a web search. Paste the exact application URL once you have it — it saves to this browser.</div>
              <input type="url" value={lk.portal || ""} onChange={(e) => onSetLink({ portal: e.target.value })} placeholder="https://… exact application portal URL" style={intelInput} />
              <input type="email" value={lk.email || ""} onChange={(e) => onSetLink({ email: e.target.value })} placeholder="contact email (e.g. an advisor or coordinator)" style={intelInput} />
              {(lk.portal || lk.email) && (
                <button onClick={() => { onSetLink({ portal: "", email: "" }); }} style={{ ...mono, fontSize: 10, color: C.hpRed, background: "transparent", border: `1px solid ${C.hpRed}`, padding: "3px 7px", cursor: "pointer", borderRadius: 0, alignSelf: "flex-start" }}>
                  clear overrides
                </button>
              )}
            </div>
          )}

          {!gateOpen && (
            <div style={{ ...mono, fontSize: 10.5, color: "#7a6a3f", background: "#efe4c4", border: "1px solid #b3a682", padding: "7px 9px", marginBottom: 8, lineHeight: 1.4 }}>🗝️ {boss.gateLabel}</div>
          )}

          <div style={{ ...mono, fontSize: 10, color: C.goldDeep, marginBottom: 4 }}>
            SHARED GEAR: {sharedDone}/{sharedTotal} {sharedDone === sharedTotal ? "✓ complete" : "(forge it once, above)"}
          </div>

          <div style={{ ...mono, fontSize: 10, color: C.sageDeep, marginTop: 8, marginBottom: 2 }}>{boss.name.toUpperCase()} TASKS</div>
          {boss.core.map((q) => (
            <QuestRow key={q.id} q={q} done={!!completed[q.id]} onToggle={() => onToggle(q.id)} finisher={q.finisher} locked={q.gated && !gateOpen} meta={meta[q.id]} onMeta={(patch) => onMeta(q.id, patch)} />
          ))}

          {boss.bonus.length > 0 && (
            <>
              <div style={{ ...mono, fontSize: 10, color: C.gold, marginTop: 10, marginBottom: 2 }}>✦ BONUS (XP only)</div>
              {boss.bonus.map((q) => (
                <QuestRow key={q.id} q={q} done={!!completed[q.id]} onToggle={() => onToggle(q.id)} meta={meta[q.id]} onMeta={(patch) => onMeta(q.id, patch)} />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function SkillGroup({ title, subtitle, skills, state, onBump, showMonth }) {
  return (
    <div style={{ ...frame(), padding: "10px 12px 12px", marginBottom: 16 }}>
      <div style={{ ...serif, fontSize: 15, fontWeight: 700, color: C.sageDeep }}>{title}</div>
      <div style={{ ...serif, fontSize: 12, color: C.inkSoft, fontStyle: "italic", marginBottom: 8 }}>{subtitle}</div>
      {skills.map((s) => {
        const lvl = state[s.id] || 0;
        const maxed = lvl >= SKILL_MAX;
        return (
          <div key={s.id} style={{ padding: "9px 0", borderBottom: `1px dashed ${C.creamSoft}`, display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ ...serif, fontSize: 14, color: C.ink, fontWeight: 600 }}>
                {showMonth && s.month && <span style={{ ...mono, fontSize: 9, color: C.goldDeep, border: `1px solid ${C.goldDeep}`, padding: "1px 4px", marginRight: 6 }}>{s.month}</span>}
                {s.title}
              </div>
              <div style={{ ...serif, fontSize: 11.5, color: C.inkSoft, fontStyle: "italic", marginTop: 1 }}>{s.src}</div>
              <div style={{ display: "flex", gap: 4, marginTop: 5 }}>
                {Array.from({ length: SKILL_MAX }).map((_, i) => (
                  <span key={i} style={{ width: 16, height: 8, background: i < lvl ? C.gold : "transparent", border: `2px solid ${i < lvl ? C.goldDeep : "#cdbf9f"}`, borderRadius: 0, transition: "background .3s" }} />
                ))}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4, flexShrink: 0 }}>
              <button onClick={() => onBump(s.id, 1)} disabled={maxed} aria-label={`Level up ${s.title}`} style={pipBtn(maxed)}>
                +
              </button>
              <button onClick={() => onBump(s.id, -1)} disabled={lvl === 0} aria-label={`Level down ${s.title}`} style={pipBtn(lvl === 0)}>
                −
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function pipBtn(disabled) {
  return {
    ...mono,
    width: 30,
    height: 24,
    fontSize: 15,
    lineHeight: 1,
    fontWeight: 700,
    background: disabled ? "#ddd1b4" : C.sage,
    color: disabled ? "#a99" : C.cream,
    border: `2px solid ${C.goldDeep}`,
    borderRadius: 0,
    cursor: disabled ? "default" : "pointer",
    opacity: disabled ? 0.5 : 1,
  };
}

function intelChip(border) {
  return {
    ...mono,
    fontSize: 10.5,
    color: C.ink,
    background: C.cream,
    border: `1px solid ${border}`,
    padding: "4px 8px",
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    gap: 5,
    borderRadius: 0,
    cursor: "pointer",
  };
}
const intelInput = {
  ...mono,
  fontSize: 12,
  width: "100%",
  boxSizing: "border-box",
  padding: "5px 7px",
  border: `2px solid ${C.goldDeep}`,
  background: C.cream,
  color: C.ink,
  borderRadius: 0,
};

function StyleBlock() {
  return (
    <style>{`
      button:focus-visible { outline: 3px solid ${C.gold}; outline-offset: 2px; }
      .bar-ticks { background-image: repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0 2px, transparent 2px 8px); }
      .sprite { display: inline-block; animation: bob 2.4s ease-in-out infinite; }
      .toast { animation: toastin .25s ease-out; }
      .spark { position: absolute; bottom: 20%; font-size: 22px; animation: sparkup 1.3s ease-out forwards; }
      .confetti { position: absolute; top: -20px; border-radius: 1px; animation: confettifall 2s linear forwards; }
      .boss-defeated { animation: shake .4s ease; }
      @keyframes bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
      @keyframes toastin { from { transform: translate(-50%, -10px); opacity: 0; } to { transform: translate(-50%, 0); opacity: 1; } }
      @keyframes sparkup { 0% { transform: translateY(0) scale(0.6); opacity: 0; } 25% { opacity: 1; } 100% { transform: translateY(-160px) scale(1.2); opacity: 0; } }
      @keyframes confettifall { 0% { transform: translateY(0) rotate(0deg); opacity: 1; } 100% { transform: translateY(105vh) rotate(540deg); opacity: 0.9; } }
      @keyframes shake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-5px); } 40% { transform: translateX(5px); } 60% { transform: translateX(-3px); } 80% { transform: translateX(3px); } }
      @media (prefers-reduced-motion: reduce) { .sprite, .toast, .spark, .confetti, .boss-defeated { animation: none !important; } * { transition: none !important; } }
    `}</style>
  );
}
