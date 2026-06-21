# MSW Quest Log

An RPG-style quest log for tracking a Master of Social Work (MSW) grad-school
application campaign. Four programs become "bosses" with HP bars, shared
application work becomes "gear," self-study becomes "skill trees," and progress
earns XP and levels — so a long, scattered, anxiety-prone process feels like a
game you are steadily winning.

Built with **Vite + React**.

## Run it

```bash
npm install
npm run dev      # local dev server (prints a localhost URL)
npm run build    # production build into dist/
npm run preview  # preview the production build
```

## What's inside

- **Do this next** — a single highest-priority action surfaced at the top, so a
  scattered week always has an obvious first move. (Time-sensitive letters first,
  then keys that unlock sealed programs, then recommenders, then shared gear, then
  the top-choice path.)
- **Program bosses** — each program is a card with an HP bar that drains as you
  finish its tasks. Submitting an application "defeats" the boss (confetti +
  fanfare). Western Carolina stays **sealed** until you email Dr. Harmer to
  confirm the online cohort.
- **Boss intel links** — each program card has clickable **Application portal**
  and **Program page** links (defaulting to a web search so they always resolve),
  plus an editable "intel" override where you paste the exact portal URL and a
  contact email once you have them. Overrides save to your browser.
- **Daily quest** — one tiny, low-friction prompt that rotates by the day
  ("read one sentence of a portal page", "draft one sentence of the email to
  McKenna"). Checking it off banks the week and feeds the streak.
- **Shared gear** — resume, transcripts, and recommendation letters are forged
  once and count toward every program.
- **Skill trees** — foundation + clinical self-study, leveled in 15-minute
  fragments, each pip worth XP.
- **Streak / minimum viable week** — any move (a checked quest or a skill bump)
  banks the current week. Consecutive weeks build a streak, with one week of
  grace so a slow week doesn't instantly reset it.
- **Notes & due dates** — every quest has a private note field and an optional
  due date that shows a countdown badge (and turns red when overdue).
- **Celebration polish** — sparks on level-up, confetti on boss defeat, and
  short WebAudio fanfares (mute toggle in the header).
- **Persistence** — progress saves automatically to `localStorage` (and to the
  preview host's `window.storage` when present), so it survives a refresh.

## Data & privacy

Everything lives in your own browser's local storage under the key
`msw_quest_log_v2`. Nothing is sent anywhere. **Reset Run** restores the
starting state (finished essays + resume stay checked) and clears skills, notes,
due dates, and the streak.

## Customizing

All program/quest/skill content is plain data at the top of
`src/MSWQuestLog.jsx` (`SHARED_GEAR`, `BOSSES`, `FOUNDATION_SKILLS`,
`CLINICAL_SKILLS`, `PHASES`, `LEVELS`). Edit those arrays to change tasks, XP
values, deadlines, or level titles — no other code needs to change.
