# Design Document

## Overview

Bible Story Quest is a static, client-only Progressive Web App built with Vite, React, TypeScript, Tailwind CSS, and Framer Motion. The app has three top-level screens — Home_Screen, Story_Player, and Reflection_Screen — driven entirely by JSON content files loaded at runtime from `/public/content/stories/`. There is no backend: all persistence happens through `localStorage` via a Progress_Store module, and all content is validated and parsed by a Content_Loader module.

The design favors a small set of pure, testable modules (content parsing, progress serialization, mini-game completion logic) wrapped by thin React components that handle rendering, animation, and accessibility concerns. This separation lets the business logic (what counts as "done", what unlocks next, how progress round-trips through storage) be covered by property-based tests independent of the DOM, while component-level behavior is covered by example-based and integration tests.

Key design decisions:

- **Content as data, not code**: Every story is a JSON file validated against a documented JSON Schema. A Content_Loader parses and validates each file before it reaches any component, so invalid content fails loudly in the console and gracefully in the UI.
- **Pure core, thin shell**: Mini-game completion rules, unlock rules, and progress merging are implemented as pure functions operating on plain data (sheep positions, pouch counts, throw results, progress records). React components call these functions but contain no business rules themselves.
- **Defensive persistence**: `localStorage` reads are wrapped so that missing, malformed, or unavailable storage degrades to an empty-progress state rather than crashing the app (Requirement 8.4).
- **Offline-first via Service Worker**: A generated service worker (via `vite-plugin-pwa` or equivalent Workbox-based tooling) precaches the app shell, fonts, illustrations, and all story JSON files after first load.

## Architecture

```mermaid
flowchart TD
    subgraph Shell["App Shell"]
        Router["Screen Router (local state, no URL routing needed)"]
    end

    Router --> Home["Home_Screen"]
    Router --> Player["Story_Player"]
    Router --> Reflection["Reflection_Screen"]

    Home -->|reads| ProgressStore["Progress_Store"]
    Home -->|reads| ContentLoader["Content_Loader"]
    Player -->|reads| ContentLoader
    Player --> Scene["Scene"]
    Scene --> MiniGames["Mini_Game components\n(Sheep_Herding, Stone_Collecting, Sling_Aiming)"]
    Scene --> Choice["Choice_Prompt"]
    Reflection -->|writes Badge| ProgressStore

    ContentLoader -->|fetch + validate| StoryFiles["Story_Index + Story_Files\n(/public/content/stories/*.json)"]
    ProgressStore -->|read/write| LocalStorage["window.localStorage"]

    SW["Service_Worker"] -.precaches.-> StoryFiles
    SW -.precaches.-> AppShell["JS/CSS/Fonts/Illustrations"]
```

**Rendering flow**: The app shell holds a single piece of top-level state, `currentView`, which is one of `{home, player(storyId), reflection(storyId)}`. There is no URL-based router since the app is a single long-lived session; this keeps the single-page-app rewrite rule (Requirement 17.4) trivial because every path serves the same `index.html`.

**Data flow**: `Content_Loader` fetches `/public/content/stories/index.json` (the Story_Index) on mount, then fetches and validates each listed Story_File. `Progress_Store` is read synchronously (from an in-memory cache backed by `localStorage`) wherever lock state or Badges are needed. Writes to `Progress_Store` happen only when a Badge is earned or the Sound_Toggle changes.

## Components and Interfaces

### Content_Loader

```ts
interface StoryIndexEntry {
  id: string;        // story identifier, e.g. "david-and-goliath"
  file: string;       // relative path under /content/stories/
}

interface ContentLoader {
  loadIndex(): Promise<StoryIndexEntry[]>;
  loadStory(entry: StoryIndexEntry): Promise<LoadResult<Story>>;
}

type LoadResult<T> =
  | { ok: true; value: T }
  | { ok: false; fileName: string; invalidField: string; reason: string };
```

- `loadIndex` fetches and parses `index.json`; a malformed index is treated the same as a missing file (empty list, console error).
- `loadStory` fetches a Story_File, runs it through `parseStory` (a pure function, see Data Models), and returns a discriminated result instead of throwing, so the caller (Home_Screen / Story_Player) can skip or display a friendly error without try/catch sprawl.
- `parseStory` is the pure, unit-testable core; `loadStory` is the thin async wrapper that fetches text and delegates to it. This split is what makes Requirement 9.7's round-trip property testable without network mocking.

### Progress_Store

```ts
interface Badge {
  storyId: string;
  completedAt: string; // ISO 8601 date string
}

interface ProgressRecord {
  badges: Badge[];
  soundOn: boolean;
}

interface ProgressStore {
  load(): ProgressRecord;                 // defensive read, never throws
  awardBadge(storyId: string): ProgressRecord;
  setSoundOn(on: boolean): ProgressRecord;
  isUnlocked(storyId: string, index: StoryIndexEntry[], progress: ProgressRecord): boolean;
}
```

- `load`, `serializeProgress`, and `deserializeProgress` are pure functions operating on a string ⇄ `ProgressRecord`; the React-facing `ProgressStore.load()` wraps `deserializeProgress` with a `try/catch` around the actual `localStorage.getItem` call, falling back to `{ badges: [], soundOn: false }` on any failure (Requirement 8.4).
- `awardBadge` is pure: given a `ProgressRecord` and a `storyId`, it returns a new record with exactly one `Badge` for that story (de-duplicating per Requirement 8.5), independent of `localStorage`. The thin wrapper persists the result.
- `isUnlocked` is pure: story at index 0 is always unlocked; story at index *n* (*n* > 0) is unlocked iff the story at index *n − 1* has a Badge.

### Mini-game logic modules

Each mini-game has a pure reducer-like function plus a React component that renders it and forwards drag/click/keyboard events:

```ts
// Sheep_Herding
interface SheepState { id: string; inFlock: boolean }
function placeInFlock(sheep: SheepState[], sheepId: string): SheepState[];
function isFlockComplete(sheep: SheepState[]): boolean;

// Stone_Collecting
interface StoneCollectionState { collected: string[]; required: number }
function collectStone(state: StoneCollectionState, objectId: string, isDistraction: boolean): StoneCollectionState;
function isPouchFull(state: StoneCollectionState): boolean;

// Sling_Aiming
interface ThrowResult { hit: boolean }
function recordThrow(history: ThrowResult[], hit: boolean): ThrowResult[];
function shouldWidenTarget(history: ThrowResult[]): boolean; // true after 3 consecutive misses
```

Components (`<SheepHerdingGame>`, `<StoneCollectingGame>`, `<SlingAimingGame>`) own only DOM/pointer/keyboard event wiring and animation; they call the pure functions above to decide the next state and whether the Scene is complete, then call an `onComplete` callback supplied by `Scene`.

### Choice_Prompt

```ts
interface ChoiceOption { id: string; text: string; feedback: string; trustsGod: boolean }
function selectOption(options: ChoiceOption[], optionId: string): { feedback: string; complete: boolean };
```

`selectOption` is pure and is what Requirement 4's behavior reduces to: look up the chosen option, return its feedback text, and mark complete iff `trustsGod` is true for that option.

### Scene / Story_Player

`Story_Player` holds `currentSceneIndex` and, per scene, a `sceneComplete` boolean fed by the active Mini_Game/Choice_Prompt's `onComplete` callback (narration-only scenes are complete immediately). The "Next" button's `disabled` state is `!sceneComplete`, exposed via `aria-disabled`.

### Home_Screen / Story_Card

`Home_Screen` derives each Story_Card's lock state from `isUnlocked` and its Badge from `progress.badges`. The "Start Adventure" button's target story is computed by a pure function:

```ts
function findStartStory(index: StoryIndexEntry[], progress: ProgressRecord): StoryIndexEntry;
```

which returns the first unlocked story without a Badge, or the first story if all unlocked stories have Badges (Requirement 1.3).

### Reflection_Screen

Pure props-in component: receives the story's reflection content (question, prayer, verse, Family_Challenge) and an `onFinish` callback that triggers `ProgressStore.awardBadge` and returns to Home_Screen.

## Data Models

### Story_Schema (JSON Schema, published at `/public/content/story.schema.json`)

```ts
interface Story {
  id: string;
  title: string;
  scriptureReference: string;
  scenes: SceneDef[];
  reflection: {
    question: string;
    prayer: string;
    memoryVerse: { text: string; reference: string };
    familyChallenge: string;
  };
}

type SceneDef =
  | { type: "narration"; id: string; text: string; illustration: string }
  | { type: "sheep-herding"; id: string; text: string; illustration: string; sheepCount: number }
  | {
      type: "choice";
      id: string; text: string; illustration: string;
      prompt: string;
      options: { id: string; text: string; feedback: string; trustsGod: boolean }[];
    }
  | { type: "stone-collecting"; id: string; text: string; illustration: string; requiredStones: number; distractionCount: number }
  | { type: "sling-aiming"; id: string; text: string; illustration: string };
```

Every `text` field is constrained to ≤ 40 words (Requirement 2.8), enforced by `parseStory` validation, not just by content authoring discipline.

### Story_Index

```ts
// /public/content/stories/index.json
type StoryIndex = StoryIndexEntry[]; // [{ id, file }, ...], in display order
```

### ProgressRecord (persisted shape)

```json
{
  "version": 1,
  "badges": [{ "storyId": "david-and-goliath", "completedAt": "2025-01-01T00:00:00.000Z" }],
  "soundOn": false
}
```

Stored under a single namespaced key, e.g. `bible-story-quest:progress` (Requirement 8.1, 8.6). A `version` field is included so future schema changes can migrate rather than discard existing progress; `deserializeProgress` treats an unknown/missing version plus any parse error as "start empty" (Requirement 8.4).

### parseStory / serializeStory (pure functions)

```ts
function parseStory(raw: unknown): LoadResult<Story>;
function serializeStory(story: Story): string; // JSON.stringify under the hood
```

`parseStory` validates required fields per scene type and rejects unknown `type` values, returning the file name and the specific invalid field name (Requirement 9.6). Round-tripping `parse(serialize(story)) == story` is the property that gives confidence the schema and parser agree with each other (Requirement 9.7).

### serializeProgress / deserializeProgress (pure functions)

```ts
function serializeProgress(record: ProgressRecord): string;
function deserializeProgress(raw: string | null): ProgressRecord; // never throws
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Story cards reflect the Story_Index

For any list of Story_Index entries, the set of rendered Story_Cards (and the set of stories the Content_Loader attempts to load) has the same length and the same order as the Story_Index.

**Validates: Requirements 1.2, 9.3**

### Property 2: Start Adventure targets the right story

For any Story_Index and any ProgressRecord, `findStartStory` returns the first story that is unlocked and has no Badge, or the first story in the index if every unlocked story already has a Badge.

**Validates: Requirements 1.3**

### Property 3: Unlock chain follows Badges in order

For any Story_Index and any ProgressRecord, the first story is always unlocked, and a story at position *n* (*n* > 0) is unlocked if and only if the story at position *n − 1* has a Badge.

**Validates: Requirements 1.6, 1.7**

### Property 4: Scene navigation advances and retreats by exactly one

For any story with *k* scenes and any current scene index *i* (0 ≤ *i* < *k*) whose activity is complete, activating "Next" shows scene *i + 1* if *i + 1* < *k*, or shows the Reflection_Screen if *i* is the last scene. For any index *i* (0 < *i* < *k*), activating "Back" shows scene *i − 1*.

**Validates: Requirements 2.3, 2.7, 7.1**

### Property 5: Next-button enabled state tracks scene completion

For any Scene with a Mini_Game or Choice_Prompt, the "Next" button's disabled/`aria-disabled` state is true exactly when that Scene's activity is incomplete, and becomes false exactly when the activity reports completion.

**Validates: Requirements 2.4, 2.5**

### Property 6: Scene text stays within the word limit

For any valid Story_File, every Scene's text field contains no more than 40 words.

**Validates: Requirements 2.8**

### Property 7: Invalid story content produces a named, non-throwing error

For any malformed input to `parseStory` (missing required field, or a Scene with an unrecognized `type`), `parseStory` returns an error result naming the file and the specific invalid field, never throws, and the story is excluded from the set the Content_Loader hands to the UI.

**Validates: Requirements 2.9, 9.6**

### Property 8: Placing a sheep in the flock only affects that sheep

For any list of sheep and any sheep identifier, `placeInFlock` marks only the sheep with that identifier as `inFlock: true`; all other sheep keep their prior state. A sheep never becomes `inFlock` through any path other than an explicit placement.

**Validates: Requirements 3.2, 3.3, 3.4, 3.5**

### Property 9: Flock completion and count are consistent

For any list of sheep, `isFlockComplete` is true if and only if every sheep's `inFlock` is true, and the displayed in-flock count equals the number of sheep with `inFlock: true`.

**Validates: Requirements 3.6, 3.7**

### Property 10: Choice feedback and completion match the selected option

For any list of Choice_Prompt options and any selected option identifier, `selectOption` returns that option's feedback text, and its `complete` flag equals that option's `trustsGod` flag.

**Validates: Requirements 4.2, 4.4, 4.5**

### Property 11: Every choice option has non-empty feedback

For any valid, parsed Story_File, every Choice_Prompt option has a non-empty feedback string.

**Validates: Requirements 4.3**

### Property 12: Collecting a stone only changes the pouch for non-distractions

For any Stone_Collecting state and any object identifier, `collectStone` adds that object to the pouch and increments the collected count by exactly one when the object is not a distraction, and leaves the pouch and count unchanged when the object is a distraction.

**Validates: Requirements 5.2, 5.3, 5.4**

### Property 13: Pouch-full and count are consistent

For any Stone_Collecting state, `isPouchFull` is true if and only if the number of collected stones is at least the required number, and the displayed pouch count equals the number of collected stones out of the required number.

**Validates: Requirements 5.5, 5.6**

### Property 14: Misses never block further throws

For any sequence of Sling_Aiming throw results ending in a miss, another throw remains possible (no attempt count disables the throw control).

**Validates: Requirements 6.3**

### Property 15: A hit marks the scene complete

For any Sling_Aiming throw recorded as a hit, `recordThrow` yields scene completion.

**Validates: Requirements 6.4**

### Property 16: Three consecutive misses widens the target

For any sequence of Sling_Aiming throw results, `shouldWidenTarget` is true if and only if the three most recent throws are all misses.

**Validates: Requirements 6.5**

### Property 17: Reflection content is rendered verbatim from the Story_File

For any Story_File, the Reflection_Screen displays that story's question, prayer prompt, memory verse (with reference), and Family_Challenge exactly as given in the Story_File.

**Validates: Requirements 7.2**

### Property 18: Progress round-trips through serialization

For any valid ProgressRecord, `deserializeProgress(serializeProgress(record))` produces an equivalent ProgressRecord.

**Validates: Requirements 8.1, 8.2, 8.3, 13.5**

### Property 19: Invalid stored progress always yields the empty default

For any raw value that is missing, malformed, or otherwise not a valid serialized ProgressRecord (including values that would throw if parsed naively), `deserializeProgress`/`Progress_Store.load` returns the empty-progress default (`{ badges: [], soundOn: false }`) without throwing.

**Validates: Requirements 8.4, 13.1**

### Property 20: Awarding a Badge is idempotent per story

For any ProgressRecord and any story identifier, calling `awardBadge` for that story one or more times results in exactly one Badge for that story in the resulting record.

**Validates: Requirements 8.5, 7.4**

### Property 21: Story round-trips through parse and serialize

For any valid Story object, `parseStory(serializeStory(story))` produces an `ok` result equivalent to the original story.

**Validates: Requirements 9.7**

### Property 22: Toggling sound flips and persists the setting

For any current `soundOn` value, activating the Sound_Toggle produces the opposite value, and `setSoundOn` persists that new value so a subsequent `load` returns it.

**Validates: Requirements 13.3**

## Error Handling

- **Story_File fetch/parse failure**: `Content_Loader.loadStory` never throws. Network failures, non-JSON responses, and schema violations all resolve to `{ ok: false, fileName, invalidField, reason }`. `Home_Screen` and `Story_Player` treat an `ok: false` story as "unavailable": the Home_Screen simply omits its Story_Card (per Requirement 9.6, "skip that story"), and if the Story_Player was already navigating into that story when the failure is discovered, it shows the friendly error screen with a "Return to Home" button (Requirement 2.9). Every failure is logged once to `console.error` with the file name and invalid field.
- **Story_Index fetch/parse failure**: Treated as an empty index (zero Story_Cards) plus a console error, rather than crashing the Home_Screen.
- **localStorage unavailable or malformed**: `Progress_Store.load` wraps the `localStorage.getItem` call and the subsequent `deserializeProgress` call in a try/catch. Any exception (storage disabled, quota errors, corrupted JSON, wrong shape, unknown `version`) results in the empty-progress default. Writes (`awardBadge`, `setSoundOn`) similarly swallow write failures (e.g., private-browsing quota limits) and keep the new value in the in-memory cache for the remainder of the session, so the child's current session still behaves correctly even if nothing persists.
- **Illustration image load failure**: Each illustration `<img>` has an `onError` handler that swaps in the Scene's alt text rendered on a placeholder background (Requirement 15.5), rather than a broken-image icon.
- **Unknown Scene type**: Rejected at `parseStory` time (Property 7), so components never need to handle an unrecognized `SceneDef.type` at render time; a runtime `switch` over scene types has an `exhaustive` default branch purely as a type-safety backstop.
- **Service worker update failures**: If the Service_Worker fails to install an update, the app continues serving the previously cached version; the next successful fetch retries the update. No user-facing error is shown since offline play should never be interrupted by a background update problem.

## Testing Strategy

**Unit tests** (example-based) cover:
- Static rendering facts: Home_Screen title/button (1.1), locked-card lock indicator and prerequisite text (1.5), Story_Player single-scene structure (2.1), progress indicator text (2.2), back-to-home button presence (2.6), Choice_Prompt option rendering (4.1), Sling_Aiming initial indicator/control presence (6.1), throw-release wiring (6.2), Reflection_Screen absence of input fields (7.5), David-and-Goliath-specific reflection question (7.3), the David and Goliath Story_File's scripture reference and four ordered scenes (9.8), Sound_Toggle `aria-pressed` rendering (13.2), and the "no audio call when soundOn is false" behavior (13.4) via a mocked audio module.
- Input-modality wiring: for each Mini_Game and the Choice_Prompt, one example test per modality (touch/pointer, click, keyboard Enter/Space) confirming it invokes the same underlying pure transition (`placeInFlock`, `collectStone`, `selectOption`), since the pure transition itself is covered by property tests.
- Integration/E2E tests (Requirement 19): three full-playthrough scripts (touch-only on a phone-sized viewport, keyboard-only on desktop, mouse-only on desktop) driving Home_Screen → all four Scenes → Reflection_Screen → Badge, using a tool such as Playwright or Cypress.
- Accessibility audits: automated `axe-core` checks on each screen for alt text/ARIA labels (12.1, 12.2), contrast (12.3), and manual/automated checks for reduced-motion fallback (12.5) and color-independent cues (12.6); ARIA live-region announcements (12.4) verified with targeted DOM assertions after each Mini_Game state change.
- Responsive/layout checks (Requirement 10): viewport snapshot tests at 360px, 768px, and 1280px in both orientations, asserting no horizontal scroll and no overlapping content.
- PWA/build checks (Requirements 16, 17): build-output inspection for the generated manifest and service worker, an offline-mode E2E run after first load, and a Lighthouse CI run against the built Home_Screen asserting performance and accessibility scores above 90.
- Documentation review (Requirement 18): a checklist-based review confirming the README contains each required section.

**Property tests** cover the 22 properties listed above. The project uses **fast-check** (the standard property-based testing library for TypeScript/JavaScript). Each property is implemented as a single `fast-check` test:
- Configured for a minimum of 100 runs (`fc.assert(fc.property(...), { numRuns: 100 })`).
- Tagged with a comment referencing its design property, in the format: **Feature: bible-story-quest, Property {number}: {property text}**.
- Exercised against the pure functions identified in Components and Interfaces (`findStartStory`, `isUnlocked`, `placeInFlock`, `isFlockComplete`, `collectStone`, `isPouchFull`, `selectOption`, `recordThrow`, `shouldWidenTarget`, `parseStory`, `serializeStory`, `serializeProgress`, `deserializeProgress`, `awardBadge`, `setSoundOn`) so that no test needs a DOM, network, or real `localStorage`.
- Custom `fast-check` arbitraries are defined for `StoryIndexEntry[]`, `ProgressRecord`, `Story` (including each `SceneDef` variant), `SheepState[]`, `StoneCollectionState`, and `ThrowResult[]`, so generated inputs stay within realistic shapes while still exploring edge cases (empty lists, all-locked progress, all-miss throw histories, maximum-length scene text, malformed JSON strings for the error-condition properties).

This dual approach keeps the small number of concrete, user-visible scenarios (modality wiring, specific content, full playthroughs, visual/accessibility checks) as unit and integration tests, while pushing broad input coverage of the game's core logic — unlocking, scene navigation, mini-game completion rules, and content/progress serialization — onto property tests.
