# Changelog

All notable changes to Omnes are recorded here, newest first.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions: [Semantic Versioning](https://semver.org/).
Each entry says **what** changed and **why**, so other teams and AI assistants can follow our decisions.

## No emoji left in the grown-ups' app

- What: the icon swap in public/kasama.html (IC map + D paths) now covers every emoji that shows on screen: moods, car, coffee, music, globe, page, helper, pause, jump, announcements and more. Emoji inside the kids' mini-game pictures stay, like story pictures.
- Why: the user chose to replace the teammate design's leftover emoji with line icons after the demo.

## Why the name Omnes

- What: a "Why the name Omnes?" section in the README and a fold-out on the first screen.
- Why: the user asked to explain the name: Latin "all", from John 17:21, one app for every member of the Church.

## Testimonies for grown-ups

- What: the Grow tab has a "Testimonies: what God has done" card. Members share an answered prayer or blessing; it shows under the prayer wall. Stored on the phone (omnes.testimonies) until there is a backend; guests still see Grow locked.
- Why: prayer, testimonies and praying together were among the first values the user named.

## "Kumusta ka?" feelings corner

- What: on the kids' home, a child taps Happy, Sad, Scared, Angry or Lonely (English and Tagalog) and gets kind words, a WEB Bible line and a short prayer. Sad, scared and lonely also suggest telling a trusted grown-up. Fixed text only: no chat, no AI, nothing saved.
- Why: idea 3 from the morning, which was never built.

## Pick your pet from an egg

- What: kids pick an egg and hatch a sheep, donkey, whale, goat or snake. Each has a short Bible link. "Pick another pet" swaps it and keeps every win and badge. Older saves stay a lamb.
- Why: the user asked for these pets by name.

## Talking characters in Bible Reels

- What: each reel verse is now read by an animated character (Moses, David, Daniel, Jesus, the angel, the psalm writer) whose mouth moves while the voice reads and whose eyes blink. God is shown as pulsing light, never as a person.
- Why: the user wanted a persona talking in front of the reel, not a still icon.

## [Unreleased]

### Added (round 3, 30 Nov afternoon)
- **Own icon set** (`src/icons/Icon.tsx`) replaces emoji across the app. Why: emoji looked cheap.
- **Bible opens with many pages flipping**, then the home appears.
- **Bible Reels** (`src/kids/reels/`): vertical swipe stories with voice-over (when sound is on) and highlighted words.
- **Pet lamb** (`src/kids/pet/`): every win feeds it and it grows every 3 wins; streaks unlock achievements and never punish a missed day.
- **Music and a sound on every press** (off by default; Web Audio, nothing downloaded).
- **Bible Quiz** in Games keeps multiple choice for kids who like it.
- **Sling is a hammer-throw wind-up**: each turn spins faster with a whoosh and a turn counter, the stone trails and glows in the golden zone, Goliath sways, a PERFECT release gets a banner and screen shake.
- **Grow a Garden uses a different move each step**: drag the watering can, swipe the clouds, tap the weeds, circle to harvest. Every step has a button too.
- **Grown-ups' app roles**: adults pick teacher, parent, pastor, or disciple. Live only for Accessibility and Tech team; Kids tab only for parents and teachers; Grow for all members; Access is now **Me**, with only what that person needs.
- **Accounts say grown-up or child** (no birthday saved). Grown-ups skip the times-table question; child accounts can't open grown-up sections.

- **Ten Bible stories** (eight new: Noah, Red Sea, Daniel, Jonah, Jesus Is Born, Lost Sheep, Feeding the 5000, Jesus Is Alive).
- **Swipe to reveal**: reveal scenes (like Genesis) start as a black screen with white words. Tap for light, then swipe to reveal each thing.
- **Grown-ups' dark mode** in warm browns, with a light/dark switch in the header.
- **Voice on by default** for Reels and reveal scenes (young readers need to hear it); sound effects and music stay off until turned on.

- **Reels play like real reels**: tiny story captions then the verse, progress bars, auto-next, tap to pause, double-tap to love. Ten reels.

- **Sing together** (kids hub and the grown-ups' Kids tab): a grown-up leads, kids follow big words with a bouncing dot and simple moves. Original songs only, for copyright.
- **For all grown-ups**: Watch a message (Victory BGC; add video ids in `public/content/videos.json`), Bible Reels, and a Bible lookup in KJV, ESV, or NLT. ESV/NLT keys live only on the server (`api/bible.ts`, Vercel env vars `ESV_API_KEY`, `NLT_API_KEY`).
- One name everywhere: **Omnes**.

- **Register asks who you are** (kid, grown-up, accessibility, tech team). Grown-up check or church team code; then Omnes opens straight to your section. Guests still see all four.
- **Opening scene**: black screen, tap, "Let there be light", light, then the front door.
- **Full Bible reader** for grown-ups: 66 books, chapters, page turns by swipe, KJV/WEB (and NLT/ESV with keys), remembers where you stopped.
- README: start-here guide, folder map, and the rules we keep, for future developers and AI.

### Changed (round 3)
- **Play together is now Sunday school play**, started by the teacher. At home kids use Games and Reels.
- Games shelf keeps only lively games (sheep, sling, garden, quiz). Tap-reveal and stone-tapping stay inside the story.
- App is called **Omnes** in the tab and when installed on a phone (was "Bible Story Quest").

### Fixed (round 3)
- "Let the little children come to me" was not World English Bible wording; now Mark 10:14 WEB.
- "Share with buddy" on the verse card was white text on white.
- Passing the grown-up question went back home: the service worker served the kids' app for `/kasama.html?tab=…`. It is now excluded from the fallback.

### Added
- **New front door.** Log in, Register, or Continue as guest. Then four sections: Kids, Adults,
  Accessibility, and Tech team. Grown-up sections ask a times-table question first ("Ask a grown-up"),
  so kids stay in the kids' side; no birthday or age is collected. Accounts are a **demo only**: a
  username and a hashed password on this phone (`src/landing/auth.ts`), no email, no server.
  Guests can open every section, but Grow (journal, mentor match, prayer wall) is locked.
- **Kids: tap the Bible.** A closed Bible glows; tapping it opens the cover, then the kids' home appears
  as an open book with a spine down the middle. Tiles: What lesson today? (spins and lands on a story),
  Explore the Bible (stories by book, plus coming-soon books), Games, Play together, My journey, and
  Get ready for Sunday (the weekly path). Gentle sparkles twinkle in the background.
- **Levels and encouragement.** Kids level up with each story they finish (Little Lamb, Young Shepherd,
  Brave Helper, Bible Explorer, Light of the World), see a new verse every day, and a daily word like
  "You are a child of God!". Levels come from finished stories only; nothing random gives rewards.
- **Play together on one phone**: Team Ark (co-op, every right answer adds an animal) and Friendly match
  (take turns, everyone is cheered at the end). No names, no chat, no strangers.
- **Grow a Garden** game, from Jesus' story of the farmer (Mark 4): only good soil grows; water and
  sunshine bring a harvest. Inspired by popular "grow" games, without timers or random drops.
- **Sound effects** made on the device: chime, pop, sparkle, whoosh, and a gentle "hmm" for a wrong try.
- **Grown-ups' app (`public/kasama.html`)**, our teammate's design, recolored beige: Today, Live captions,
  Grow, and Access tabs. Adults open on Today, Accessibility on Access, Tech team on Live.

### Changed
- **Modern beige look**: flat beige background, chunky outlined cards and buttons that press down,
  Nunito everywhere, serif only for Bible verses. Replaces the parchment look.
- The old story list is now **Explore the Bible**; finishing a story shows My journey.

### Changed
- **David and Goliath grew from 4 to 7 scenes** (1 Samuel 16-17), because the team said it felt empty.
  New: "God Looks at the Heart" (tap to meet Jesse's sons until God chooses David), "King Saul's Armor"
  (a gentle choice: David goes as the shepherd God made him), and "God's People Cheer".
- **The sheep keep wandering.** Instead of standing still, each sheep trots to a new spot every couple
  of seconds, so the child has to herd them into the sheepfold. A picked sheep waits; reduced motion
  keeps them still.
- **The sling is now spin and throw.** The child circles a finger around David to spin the sling, a
  power bar fills after one full turn, and letting go sends the stone where it points. Let go in the
  golden zone to reach Goliath; the zone widens after 3 misses. The button and Space do the same for
  keyboard users.
- **A Bible storybook look**: parchment pages, brown ink, deep wine and gold, serif titles, a gold rule
  with a cross, and verses on rolled scrolls. Contrast still passes WCAG AA; no fonts are downloaded.

### Added
- **A Bible verse on every scene** (optional `verse` field in story files), shown on a scroll under the
  text, so every step points back to Scripture. All David verses use World English Bible wording with
  "the LORD". Tap-reveal scenes can set their own `doneMessage`.
- **"Unlock all stories (for testing)"** button on the home screen, for teachers and testers. It is
  kept apart from badges (none are faked) and can be turned off.

### Fixed
- End-to-end tests now choose "Child" first, since the app asks Child or Adult on the first screen.

### Fixed
- **Back button.** The phone's Back button used to leave the app; it now steps back one scene, then
  to Home. The in-app Back button on the first scene used to do nothing (disabled); it now goes Home,
  because children read a dead button as broken. Screens and scenes are kept in browser history.

### Added
- **Creation story (Genesis 1:1-2:3)**, the second story level, after David and Goliath. The child taps to
  bring each day to life, starting from a dark screen with "Let there be light", and ends with a thank-you
  prayer choice on the seventh day. Quotes are from the World English Bible (public domain).
- **New scene type `tap-reveal`**: each tap reveals the next item with its label (read aloud when sound
  is on). Any story can reuse it, for example building the Belen piece by piece in a Nativity story.

### Added
- Live deployment on Vercel at https://omnes-eosin.vercel.app, redeployed on every push to `main`;
  each pull request gets its own preview link. Chosen because Omnes is a static offline web app, and
  Vercel functions can later hold the AI key on a server.
- **Child or Adult first screen.** The app opens by asking who is using it, as the team decided: Child goes to the games (Bible Story Quest and the weekly path); Adult goes to the same week's passage, background, reflection, prayer and a parent guide with every dinner question. The choice is remembered on the device and can be switched on every screen. The teacher page is on the adult side.
- **Weekly path and teacher page (Munting Pastol), in Tagalog and English.** A teacher enters the Sunday school topic and passage, starts from a reviewed ready-made week, a template, or the optional AI helper, reviews every line, and approves it. Omnes then gives a class link and a 4-digit Sunday code. A child opens the link on a parent's phone (no account, no install) and plays one short day at a time, Monday to Saturday: mystery question, story read aloud, a mini-game (quiz, find, order), a link to daily life, and a dinner question for Nanay or Tatay. On Sunday the teacher's code unlocks the week's badge. Why: our survey said kids are pulled to games and rarely talk about the story at home, and nothing about a child may be collected. The week travels inside the link, so no server or database is needed. Includes the Noah's Ark sample week. Code lives in `src/weekly/`; see `docs/weekly-path.md`.
- **Bible Story Quest prototype (English only).** A Vite + React + TypeScript game with the David and Goliath story: four mini-games, a reflection screen, localStorage badges, PWA/offline support, and tests. Its README is `README.bible-story-quest.md`. It is not yet translated to Tagalog.
- **Children's and adult versions in one web app.** Omnes means "all", so the app serves every age.
  Both versions follow the same weekly topic the teacher sets, so parents and children learn the same
  story together. The adult version offers the passage, background, a reflection question, a prayer, and a
  parent guide for the dinner conversation. The children's version (Munting Pastol) is built first.

### Changed
- **Children first; disabilities left out of the pitch for now**, as the team decided. The Lament and the
  "Every child can play" row now speak of children who can't read yet; Filipino Sign Language stays on
  the roadmap.
- Reworded the survey's setup finding now that there are no QR stations.

## [0.3.0] - 2026-11-30

### Changed
- **Purely software; no physical stations.** The teacher enters the week's Sunday school topic, and Omnes
  turns it into a gamified Monday-to-Saturday path that prepares children for Sunday. This replaces the
  earlier QR/NFC church-station quests (see 0.1.0), which needed printing and setup; only 4 of 12 survey
  respondents said yes to even a 5-minute QR setup.
- Sunday badge now comes from the teacher marking the class done, not from scanning a QR code.
- Families without a smartphone share one family phone or take part through Class mode on Sunday,
  instead of a printed card.

### Added
- README "How it works": teacher enters topic, Omnes drafts a 6-day path, teacher reviews and publishes,
  children join by class link or code with no account.

## [0.2.0] - 2026-11-30

### Added
- README: needs assessment results and the weekly path design (six days of discovery, then Sunday school),
  with a Noah's Ark example week.

### Decided (and why)
- **Supplementary to Sunday school, Monday to Saturday.** The needs assessment (12 people, mostly parents)
  found 6 of 11 children talk about the Bible story at home only sometimes or rarely, and 8 of 12 want both
  enjoyment and family conversation about Jesus. Short daily discoveries linked to the week's Sunday school
  story build curiosity, and a daily "Tanong sa Hapunan" (dinner question) brings it to the family.
- **Class mode and printable cards** so many children, and children without phones, take part together.
- **Healthy attention:** 3 to 5 minutes a day, mystery-question openings, stickers and a week map, no
  punishment for missed days. Personal data, stranger chat, and ads stay out (top deal-breakers in the survey).
- **Setup must be simpler than 5 minutes:** only 4 of 12 said yes to a 5-minute QR setup; 8 said maybe.

### Changed
- The Lost Sheep QR-station quest is no longer the first build; the first build is one weekly path.

## [0.1.0] - 2026-11-30

### Added
- README: purpose, our Lament (remember, repent, rejoice), How Might We, child-safety non-negotiables,
  planned structure, and how humans and AI assistants contribute.
- CONTRIBUTING guide, pull request template, `.gitignore`, `.editorconfig`.

### Decided (and why)
- **Name: Omnes** ("all", John 17:21), because the game is for every child: those who can't read yet,
  can't hear or see well, live far away, or are hurting. Kids' game name: **Munting Pastol**.
- **Combine three ideas into one game**: gamified discipleship is the core; accessibility (read-aloud,
  captions, big text, offline) and a "Kumusta ka?" comfort corner live inside it. The Mass captions app
  (Sursum Corda) moves to the roadmap.
- **No open AI chat for children**: comfort lines and verses are pre-written and reviewed, to keep children
  safe and the content faithful.
- **QR codes before NFC**: QR works on every phone; Web NFC does not work on iPhone.
