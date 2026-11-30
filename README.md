# Omnes

> *Ut omnes unum sint* — "that they may **all** be one." (John 17:21)

**Omnes** is a phone-first Bible adventure for Filipino children, built for the local Catholic Church at the
FaithTech Metro Manila Hackathon 2026 ("redemptive technology").

A child scans QR codes placed around the church, plays a short quest from this Sunday's Gospel, and then
finishes it **at home with Nanay or Tatay**. The game is never the goal. A conversation about Jesus is.

The kids' game is called **Munting Pastol** ("Little Shepherd"). Omnes is the project name.

> **Status: design (30 Nov 2026, 1:40 PM).** Needs assessment done; no code yet. The plan below may still
> change. See [CHANGELOG.md](CHANGELOG.md) for the version history.

---

## Why this exists (our Lament)

We followed FaithTech's model for Lament: **Remember, Repent, Rejoice.**

**Remember.** Lord, we remember children who are curious and love adventure, but whose attention goes to
games that do not know them, while the Church offers them lectures. We remember children in remote chapels
who cannot reach good resources, children who cannot yet read, children who cannot hear or see well, and
children who are hurting and have no words for it.

**Repent.** We repent where we focused on our own needs and not on our guests, where we stayed in our own
circles, and where we did not make room for those who are different from us.

**Rejoice.** We rejoice in the technology already in families' hands, in catechists and volunteers who help
children find and understand God, and in God's faithfulness: the Good Shepherd still goes after the one.

### How might we

> How might we help Filipino children discover Jesus through an adventure made for them,
> and then carry that story home to their family?

### Three ideas, one game

| Idea | How it lives in Omnes |
| --- | --- |
| Gamified discipleship | The core: QR stations, Bible quest, mini-games, home mission, village to grow |
| Everyone can take part | Every story is read aloud and captioned, big text, high contrast, works offline after first load |
| Comfort in Scripture | "Kumusta ka?" corner: a child picks a feeling, hears a comfort line and one verse, and is sent to a trusted adult |

---

## What we heard (needs assessment)

We asked 12 people at the hackathon, mostly parents, before writing any code (counts approximate):

- **8 of 12** say Roblox-type games compete most for children's attention; 6 named YouTube or TikTok.
- **6 of 11** say children talk about the Bible story at home only *sometimes* or *rarely*.
- **8 of 12** want both: the child enjoys it **and** the family talks about Jesus.
- Deal-breakers: collecting personal data (7), chat with strangers (6), ads (6).
- Volunteers and a 5-minute QR setup: 4 yes, 8 maybe, so setup must be even simpler.

## The weekly path: six days of discovery, then Sunday school

Omnes is **supplementary** to Sunday school, not a replacement. The catechist picks the week's Sunday school
story; the app gives the child a short daily adventure, Monday to Saturday, that builds curiosity toward it.
On Sunday the child already knows the story and is eager to share.

Each day (3 to 5 minutes):

1. **A mystery question** in the first 10 seconds ("How big was Noah's ark?")
2. **A small discovery** read aloud and captioned, with a tiny game
3. **A link to daily life** ("Noah obeyed even when people laughed. When is it hard to do right at school?")
4. **A "Tanong sa Hapunan"** (dinner question) for the family; a parent taps a heart when they talked

Example week, Noah's Ark (Genesis 6 to 9):

| Day | Discovery | Daily life |
| --- | --- | --- |
| Lunes | How big was the ark? Compare to jeepneys and courts; load the animals two by two | Big tasks done step by step |
| Martes | Animal pairs | Caring for pets and creation |
| Miyerkules | Noah obeyed when others laughed | Doing right when teased |
| Huwebes | The rain and the long wait | We know baha and typhoons; we pray for families who lost homes |
| Biyernes | Find the dove with the olive branch | Hope after hard times |
| Sabado | The rainbow: God keeps His promises | A promise someone kept for you |
| Linggo | Sunday school; scan the class QR for the week's badge | Tell your teacher what you learned |

**Many children in one class:** a *Class mode* for the catechist on one phone or TV, with teams,
raise-your-hand questions, and act-it-out moments, so children without phones join fully. Families without a
smartphone get a **printable 6-day card** with the same questions.

**Keeping attention, the healthy way:** short sessions, a friendly guide character (a little lamb), a daily
sticker, and a week map that fills up toward Sunday. Missing a day is never punished.

## Non-negotiables (child safety and dignity)

Children are image-bearers, not users to keep hooked. Every pull request must keep these true:

- **No chat, no messaging, no friend lists**, no user content visible to others.
- **No personal data.** No name, photo, birthday, school, or location. Progress lives only on the device.
- **No ads, purchases, loot boxes, or random rewards.**
- **No streak punishments and no countdown pressure.**
- **Every quest ends with a person** (the home mission), and the best reward comes from the family.
- **No open AI chat for children.** All comfort lines and verses are written and reviewed by a catechist.
- **No fail states.** Wrong taps give a hint, never a red X.
- **Content is reviewed** by a catechist or priest before publishing (`approvedBy` in each quest file).

---

## Getting started

*Planned. These commands will work once the build starts.*

Requirements: Node.js 20 or newer, npm 10 or newer.

```bash
git clone https://github.com/EliteKnight17-lordran/omnes.git
cd omnes
npm install
npm run dev          # opens the game at http://localhost:5173
```

Open it on your phone: run `npm run dev -- --host` and visit the "Network" URL shown, on the same Wi-Fi.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the game with hot reload |
| `npm run build` | Type-check and build for production into `apps/game/dist` |
| `npm run test` | Run unit tests (engine and content validation) |
| `npm run typecheck` | Type-check only |
| `npm run lint` | Lint |

No environment variables are needed today. Nothing is sent to a server.

---

## Project structure (planned)

```
omnes/
├─ apps/
│  └─ game/                    Munting Pastol, the kids' game (React + Vite + TypeScript + Tailwind)
│     └─ src/
│        ├─ engine/            Pure logic, no React: quest types, validation, progress store
│        ├─ content/
│        │  ├─ quests/         One JSON file per quest (add a story here, no code changes)
│        │  └─ feelings.ts     "Kumusta ka?" comfort lines and verses
│        ├─ i18n/              Tagalog and English UI strings
│        ├─ features/          Screens, one folder per feature
│        │  ├─ home/
│        │  ├─ quest/          Quest map, story player, mini-games, mission, badge
│        │  └─ kumusta/        Feelings corner
│        ├─ components/        Shared UI (big buttons, read-aloud)
│        └─ app/               Routing and app shell
├─ docs/                       Spec and decisions
└─ .github/workflows/          CI: typecheck, test, build on every push
```

**Rules of the road (to keep it easy to debug and built to last):**

1. `engine/` never imports React. It is plain TypeScript and fully unit-tested.
2. Screens read content only through the engine (`getQuest`, `validateQuest`), never by importing JSON directly.
3. One feature per folder. A feature may import from `engine/`, `components/`, `i18n/`, but not from another feature.
4. All user-facing text goes through `i18n/` or quest content, so both languages stay complete.
5. If it is not in the README or a doc, it does not exist. Update docs in the same commit.

---

## How a quest works

A quest is a JSON file in `apps/game/src/content/quests/`. Station QR codes link to:

```
/q/<questId>/<stationId>        e.g. /q/lost-sheep/listen
```

Each station is one step: `story` (picture panels read aloud), `find` (tap the hidden thing), or `order`
(put the story in order). After the last station the child gets a badge and a **home mission** that a
parent confirms with a 4-digit family PIN.

To add a quest, copy `lost-sheep.json`, change the content, and run `npm run test`. The validator tells you
exactly which field is wrong. (A step-by-step guide, `docs/adding-a-quest.md`, will be added with the engine.)

Scripture text must be **public domain** (for example, the World English Bible). Do not paste copyrighted
translations.

---

## Contributing (humans and AI assistants)

Several teams at this hackathon use AI tools on GitHub. To keep the history readable:

- **Small commits, one idea each.** Use [Conventional Commits](https://www.conventionalcommits.org/):
  `feat(quest): add order mini-game`, `fix(story): stop audio when leaving screen`, `docs: explain PIN`.
- **Work on a branch** (`feat/<short-name>`) and open a pull request into `main`. CI must be green (CI is added with the first code).
- **Log notable changes** in [CHANGELOG.md](CHANGELOG.md) under "Unreleased".
- **Say what and why** in the commit body, not just what changed.
- **If an AI wrote it, a human read it** before it was merged.
- Read [CONTRIBUTING.md](CONTRIBUTING.md) for the full checklist.

---

## Roadmap

- Liturgical calendar: season colors and the quest that matches this Sunday's Gospel
- Seasonal quests: Advent wreath, Simbang Gabi (Dec 16-24), Stations of the Cross for kids
- Filipino saints' badges (San Lorenzo Ruiz, San Pedro Calungsod)
- Catechist page: pick the week's quest, print the QR station sheet
- Filipino Sign Language video for each story panel, recorded and verified with the Deaf community
- Offline install (PWA)
- **Sursum Corda**: live captions and described materials for the Mass, sharing this codebase (`apps/worship`)

## Credits

Built by our team at FaithTech Metro Manila Hackathon, 30 November 2026. *Ad maiorem Dei gloriam.*
