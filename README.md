# Omnes

> *Ut omnes unum sint* — "that they may **all** be one." (John 17:21)

**Live demo:** https://omnes-eosin.vercel.app (deployed on Vercel from `main`)

**Omnes** is a phone-first web app that helps Filipino families prepare for Sunday together, built for the
local Catholic Church at the FaithTech Metro Manila Hackathon 2026 ("redemptive technology"). It has a
**children's version** and an **adult version**, because Omnes means "all".

It is **purely software**. A Sunday school teacher enters the week's topic (for example, Noah's Ark), and
Omnes turns it into short, playful activities a child does Monday to Saturday to prepare for Sunday. Each
day ends with a question to talk over **with Nanay or Tatay**. The game is never the goal. A conversation
about Jesus is.

One name everywhere: **Omnes**, for kids, grown-ups, accessibility users, and the tech team.

> **Status: working demo (30 Nov 2026, 4:30 PM).** Live on Vercel, 150+ unit tests and Playwright e2e
> tests passing. See [CHANGELOG.md](CHANGELOG.md) for what changed and why.

## Why the name "Omnes"?

**Omnes** is Latin for **"all"**. It comes from Jesus' prayer for His Church the night before He died:
*"Ut omnes unum sint"*, "that they may **all** be one" (John 17:21, in the Latin of the Church's Vulgate).

We chose it for four reasons:

1. **It is for all of God's people.** One app serves children, grown-ups, people with disabilities, and the
   tech team who helps during live services. Nobody gets a lesser version, and nobody is left at the door.
2. **It came out of our Lament.** We remembered people who are far away, who cannot travel, or who feel
   unwelcome. We repented of staying in our own circles. "All" is the answer to both.
3. **It keeps families together.** A child plays, a parent asks the dinner question, a teacher sees the class
   grow, and on Sunday they all meet in the same story.
4. **It honors our Catholic roots.** Latin is the Church's shared language across nations, the way this app
   hopes to work for any parish, in English or Tagalog.

One name everywhere, for kids, grown-ups, accessibility users, and the tech team, because we are all one in
Christ.

## Start here (for developers and AI assistants)

```bash
npm install
npm run dev          # http://localhost:5173
npx vitest run       # unit tests (Vitest + fast-check)
npx vite build && npx vite preview --port 4173 &   # then: npx playwright test
```

### What the app does, screen by screen

1. **Opening** (`src/intro/`): black screen, tap, "Let there be light", light, then the front door.
2. **Front door** (`src/landing/`): log in, register, or continue as guest. Register asks who you are
   (kid, grown-up, accessibility, tech team) with a check for grown-up sections (a times-table question,
   or the church team code for tech). Registered people go straight to their section; guests see all four.
3. **Kids' Bible** (`src/kids/`, `src/App.tsx`): tap the glowing Bible, pages flip, then an open book with
   tiles: What lesson today?, Explore the Bible (10 stories), Sing together, My journey, Sunday school play,
   Games, Get ready for Sunday, plus Bible Reels, a pet lamb that grows with wins, levels, and a daily verse.
4. **Grown-ups' app** (`public/kasama.html`, one static page from the teammate's design): Today (verse,
   watch a message, Bible Reels, Bible lookup KJV/WEB/NLT/ESV), Live (accessibility and tech team only),
   Kids (parents and teachers only, with Sing together), Grow (members), and Me (only what that person needs).
5. **Weekly path** (`src/weekly/`, hash routes `#/weekly`, `#/teacher`, `#/adult`): the teacher's 6-day
   pre-Sunday path and the parent guide.

### Folder map

| Path | What lives there |
| --- | --- |
| `src/main.tsx` | Entry. Picks the standalone pages (`/?open=reels`, `/?open=sing`), the opening, then the routers |
| `src/landing/` | Front door: `auth.ts` (demo accounts on the device), `gate.ts` (grown-up question), `Landing.tsx` |
| `src/kids/` | Kids' home, Bible cover, games shelf, reels, pet, sing, lessons, journey, daily verse and levels |
| `src/components/` | Story player and scene games (sling, reveal, stones), sound, live region, verse scroll |
| `src/games/` | Pure game rules (no React), each with property tests |
| `src/content/` | Story types and the story parser; stories are JSON in `public/content/stories/` |
| `src/icons/Icon.tsx` | Our own line icons. Use these, not emoji, in the UI |
| `src/weekly/` | Weekly path, teacher page, parent guide |
| `public/kasama.html` | The grown-ups' app (static HTML + small scripts at the bottom, each with a comment) |
| `api/bible.ts` | Vercel function for Bible lookup; keeps `ESV_API_KEY` / `NLT_API_KEY` on the server |
| `e2e/` | Playwright tests (phone sizes, keyboard, axe accessibility) |

### Rules we keep

- Scripture: only public-domain text in the repo (World English Bible, KJV). Never invent verses.
  Licensed versions (ESV, NLT) come only through `api/bible.ts` with the publisher's notice.
- Children: no chat, no ads, no personal data, no random rewards, streaks never punish. Sound effects
  are off by default; the read-aloud voice is on.
- Songs: original lyrics only, or songs the church has the right to show.
- Small, well-described commits (Conventional Commits), and a CHANGELOG entry saying what and why.

---

## Why this exists (our Lament)

We followed FaithTech's model for Lament: **Remember, Repent, Rejoice.**

**Remember.** Lord, we remember children who are curious and love adventure, but whose attention goes to
games that do not know them, while the Church offers them lectures. We remember children in remote chapels
who cannot reach good resources, children who cannot yet read, and children
who are hurting and have no words for it.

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
| Gamified discipleship | The core: the teacher's topic becomes a 6-day path of discoveries, mini-games, and dinner questions |
| Every child can play | Every story is read aloud for children who can't read yet, with big text, and it works offline after first load |
| Comfort in Scripture | "Kumusta ka?" corner: a child picks a feeling, hears a comfort line and one verse, and is sent to a trusted adult |

---

## Two versions, one web app: for children and for adults

Omnes is for all. The same web app opens in two versions, chosen on the first screen, and both follow the
**same weekly topic** the teacher sets, so a whole family is learning the same story at the same time.

| | Children's version | Adult version |
| --- | --- | --- |
| Who | Children, including those who can't read yet | Parents, older youth, adults, catechists |
| Each day | Mystery question, a story read aloud, a mini-game, a dinner question | Short reading of the passage, background on its setting, a reflection question, a short prayer |
| Family link | "Tanong sa Hapunan" to ask Nanay or Tatay | A parent guide: what your child learned today and how to talk about it at dinner |
| Feel | Playful: stickers, a lamb guide, a week map | Calm and simple: plain text, big type, no games |
| Sunday | The teacher marks the class done; the week's badge appears | Ready to discuss the topic in Sunday school or Bible study |

Both versions keep the same non-negotiables: no personal data, no chat, no ads. The **children's version is
built first**; the adult version follows the same week files.

## What we heard (needs assessment)

We asked 12 people at the hackathon, mostly parents, before writing any code (counts approximate):

- **8 of 12** say Roblox-type games compete most for children's attention; 6 named YouTube or TikTok.
- **6 of 11** say children talk about the Bible story at home only *sometimes* or *rarely*.
- **8 of 12** want both: the child enjoys it **and** the family talks about Jesus.
- Deal-breakers: collecting personal data (7), chat with strangers (6), ads (6).
- Volunteers need setup to be very simple: asked about a 5-minute setup, 4 said yes and 8 said maybe.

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
| Linggo | Sunday school; the teacher marks the class done and the week's badge appears | Tell your teacher what you learned |

**Many children in one class:** a *Class mode* for the catechist on one phone or TV, with teams,
raise-your-hand questions, and act-it-out moments, so children without phones join fully. Families without a
smartphone can share one family phone, or the teacher runs the same days in Class mode on Sunday.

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

## How it works (planned)

1. **Teacher enters a topic.** On the teacher page, they type the week's Sunday school topic and passage
   (for example, "Noah's Ark, Genesis 6 to 9") and get a class link and short code.
2. **Omnes drafts a 6-day path.** Each day has a mystery question, a short discovery read aloud, one
   mini-game, a link to daily life, and a dinner question. Drafts can come from a template or an AI helper.
3. **Teacher reviews and publishes.** Nothing reaches a child until the teacher approves it.
4. **Children join with the class link or code.** No account, no name. Progress stays on the device.
5. **Monday to Saturday** the child plays one day at a time; **Sunday** the teacher marks the class done.

A week is stored as a JSON file (`apps/game/src/content/weeks/`). Day activity types: `story` (picture
panels read aloud), `find` (tap the hidden thing), `order` (put the story in order), `quiz` (gentle choices,
no fail state). To add a week by hand, copy `noahs-ark.json`, change the content, and run `npm run test`;
the validator tells you exactly which field is wrong. (A step-by-step guide, `docs/adding-a-quest.md`, will be added with the engine.)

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

- Liturgical calendar: season colors and a suggested topic that matches this Sunday's Gospel
- Seasonal weeks: Advent wreath, Simbang Gabi (Dec 16-24), Stations of the Cross for kids
- Filipino saints' badges (San Lorenzo Ruiz, San Pedro Calungsod)
- Shared library of reviewed weeks so teachers can reuse each other's paths
- Filipino Sign Language video for each story panel, recorded and verified with the Deaf community
- Offline install (PWA)
- **Sursum Corda**: live captions and described materials for the Mass, sharing this codebase (`apps/worship`)

## Credits

Built by our team at FaithTech Metro Manila Hackathon, 30 November 2026. *Ad maiorem Dei gloriam.*
