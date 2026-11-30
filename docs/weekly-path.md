# Weekly path and teacher page

The weekly path (Munting Pastol) prepares children for Sunday school: six short days, Monday to Saturday,
built from the teacher's topic. It lives in `src/weekly/` beside the Bible Story Quest app.

## Routes

| Hash | Screen |
| --- | --- |
| `#/start` | First screen: Child or Adult. The choice is remembered on the device; every screen has a switch back |
| `#/adult[/<id>]` | Adult side: the week's passage, background, reflection, prayer and parent guide (dinner questions) |
| `#/weekly` | Children's weekly path home: saved weeks |
| `#/teacher` | Teacher page: topic in, draft, review, approve, class link and Sunday code |
| `#/join/<code>` | Opens a class link, checks it, saves the week on the phone |
| `#/week/<id>` | Week map: six days, then the Sunday badge |
| `#/week/<id>/<day>` | One day: mystery, activities, daily life, dinner question, sticker |

Any other hash (for example `#/`) asks Child or Adult the first time. Child shows the Bible Story Quest app
with the weekly path button on top; Adult shows the adult side.

## Folders

```
src/weekly/
├─ engine/      Plain TypeScript, no React, fully tested (engine.test.ts)
│  ├─ types.ts      The Week format (every text in Tagalog and English; optional `adult` guide)
│  ├─ validate.ts   validateWeek(): names the exact broken field
│  ├─ draft.ts      Template drafts, AI prompt and reply parsing, unfinished-text check
│  ├─ share.ts      Week <-> class link (compressed, inside the URL)
│  ├─ progress.ts   Progress on the device only; day unlocking; Sunday code
│  └─ library.ts    Weeks saved on this device
├─ content/weeks/   Ready-made, reviewed weeks (JSON). Listed in content/index.ts
├─ features/        start, adult, home, week, day (+ activities), join, teacher. Features don't import each other
├─ components/      Shell (top bar, language), ReadAloud, WeeklyEntry
├─ i18n/            UI strings and the language switch
└─ app/             Hash router, storage wrapper, App
```

## No server

A published week is compressed into the class link itself. Progress, the language choice, and saved weeks
stay in the phone's localStorage. The Sunday code is checked on the phone. Any static host works.

The optional AI helper runs in the teacher's browser with the teacher's own Anthropic API key, which is
stored only on that device. It only drafts; nothing reaches a child until a teacher fills every marked
(✏️) field, names the reviewer, and confirms the week is faithful to Scripture. Children never talk to AI.

## Add a ready-made week

1. Copy `src/weekly/content/weeks/noahs-ark.json` to a new file and change the content.
2. Add it to `RAW_WEEKS` in `src/weekly/content/index.ts`.
3. Run `npm test`. The validator lists every field that is wrong, for example
   `days[2].activities[1].choices: needs exactly one correct choice`.

English Bible verses must be public domain (World English Bible). Fill `approvedBy` with the reviewer.
