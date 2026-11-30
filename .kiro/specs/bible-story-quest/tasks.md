# Implementation Plan: Bible Story Quest

## Overview

Implementation language: TypeScript (from the design). The plan builds the pure, testable core first (content parsing, progress store, mini-game logic), then the React shell and components, then PWA, deployment, docs, and end-to-end checks. Each step is wired into the app before the next begins.

## Tasks

- [x] 1. Scaffold the Vite + React + TypeScript project
  - Create `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx` with Vite, React, TypeScript, Tailwind CSS, Framer Motion
  - Add Vitest, React Testing Library, and fast-check; add `test`, `build`, `preview` scripts (use `vitest --run`)
  - Configure Tailwind with a mobile-first setup and 18px base body text
  - Create folders `src/content`, `src/progress`, `src/games`, `src/components`, `public/content/stories`
  - No game engine dependency
  - _Requirements: 17.1, 17.2, 17.6, 10.4, 10.5_

- [x] 2. Content model and loader
  - [x] 2.1 Define story types and implement `parseStory` / `serializeStory`
    - Create `src/content/types.ts` with `Story`, `SceneDef`, `StoryIndexEntry`, `LoadResult`
    - Implement pure `parseStory` in `src/content/parseStory.ts`: validate required fields per scene type, reject unknown scene types, enforce 40-word scene text limit and non-empty choice feedback
    - Return `{ ok: false, fileName, invalidField, reason }` and never throw
    - _Requirements: 2.8, 4.3, 9.4, 9.6, 9.7_

  - [x]* 2.2 Write property test for story round trip
    - **Property 21: Story round-trips through parse and serialize**
    - **Validates: Requirements 9.7**

  - [x]* 2.3 Write property test for scene word limit
    - **Property 6: Scene text stays within the word limit**
    - **Validates: Requirements 2.8**

  - [x]* 2.4 Write property test for invalid content errors
    - **Property 7: Invalid story content produces a named, non-throwing error**
    - **Validates: Requirements 2.9, 9.6**

  - [x]* 2.5 Write property test for choice feedback
    - **Property 11: Every choice option has non-empty feedback**
    - **Validates: Requirements 4.3**

  - [x] 2.6 Implement `Content_Loader`
    - Create `src/content/contentLoader.ts` with `loadIndex` and `loadStory` (fetch, then `parseStory`)
    - Treat a bad index as an empty list; log each failure once to `console.error` with file name and invalid field; skip invalid stories
    - Fetch only from the app's own origin
    - _Requirements: 9.1, 9.3, 9.5, 9.6, 14.4_

  - [x]* 2.7 Write property test for index ordering
    - **Property 1: Story cards reflect the Story_Index**
    - **Validates: Requirements 1.2, 9.3**

  - [x] 2.8 Create JSON Schema, Story_Index, and David and Goliath story
    - Create `public/content/story.schema.json` covering metadata, all five scene types, choices with feedback, and reflection
    - Create `public/content/stories/index.json` and `public/content/stories/david-and-goliath.json` (1 Samuel 17; scenes "The Shepherd", "The Giant", "Five Smooth Stones", "The Sling"; reflection question "What big problem can you ask God to help with?")
    - Use emoji illustrations, short grade 2-3 sentences, gentle non-violent wording, and encouraging feedback for every choice
    - _Requirements: 9.4, 9.8, 9.9, 7.3, 14.6, 14.7, 15.3_

  - [x]* 2.9 Write unit tests for the David and Goliath file
    - Assert it passes `parseStory`, has reference "1 Samuel 17", and has four scenes in the required order
    - _Requirements: 9.8_

- [x] 3. Progress store and unlock logic
  - [x] 3.1 Implement pure progress functions
    - Create `src/progress/progress.ts` with `ProgressRecord`, `serializeProgress`, `deserializeProgress` (never throws; versioned; empty default on any problem), and `awardBadge` (one badge per story)
    - Store only story ids, completion dates, and sound setting under key `bible-story-quest:progress`
    - _Requirements: 8.1, 8.3, 8.4, 8.5, 8.6, 13.1_

  - [x]* 3.2 Write property test for progress round trip
    - **Property 18: Progress round-trips through serialization**
    - **Validates: Requirements 8.1, 8.2, 8.3, 13.5**

  - [x]* 3.3 Write property test for invalid stored progress
    - **Property 19: Invalid stored progress always yields the empty default**
    - **Validates: Requirements 8.4, 13.1**

  - [x]* 3.4 Write property test for idempotent badges
    - **Property 20: Awarding a Badge is idempotent per story**
    - **Validates: Requirements 8.5, 7.4**

  - [x] 3.5 Implement the `Progress_Store` wrapper
    - Create `src/progress/progressStore.ts` with `load`, `awardBadge`, `setSoundOn` around `localStorage`
    - Wrap reads and writes in try/catch; keep an in-memory cache when storage fails
    - _Requirements: 8.1, 8.2, 8.4, 13.3, 13.5_

  - [x]* 3.6 Write property test for sound toggle persistence
    - **Property 22: Toggling sound flips and persists the setting**
    - **Validates: Requirements 13.3**

  - [x] 3.7 Implement `isUnlocked` and `findStartStory`
    - Create `src/progress/unlock.ts` as pure functions
    - First story always unlocked; story n unlocked only when story n-1 has a Badge
    - _Requirements: 1.3, 1.6, 1.7_

  - [x]* 3.8 Write property test for start story selection
    - **Property 2: Start Adventure targets the right story**
    - **Validates: Requirements 1.3**

  - [x]* 3.9 Write property test for unlock chain
    - **Property 3: Unlock chain follows Badges in order**
    - **Validates: Requirements 1.6, 1.7**

- [x] 4. Mini-game and choice logic (pure)
  - [x] 4.1 Implement sheep herding logic
    - Create `src/games/sheep.ts` with `SheepState`, `placeInFlock`, `isFlockComplete`, and a count helper
    - _Requirements: 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_

  - [x]* 4.2 Write property test for placing a sheep
    - **Property 8: Placing a sheep in the flock only affects that sheep**
    - **Validates: Requirements 3.2, 3.3, 3.4, 3.5**

  - [x]* 4.3 Write property test for flock completion
    - **Property 9: Flock completion and count are consistent**
    - **Validates: Requirements 3.6, 3.7**

  - [x] 4.4 Implement stone collecting logic
    - Create `src/games/stones.ts` with `StoneCollectionState`, `collectStone` (ignores distractions, no duplicate collection), `isPouchFull`
    - _Requirements: 5.2, 5.3, 5.4, 5.5, 5.6_

  - [x]* 4.5 Write property test for collecting stones
    - **Property 12: Collecting a stone only changes the pouch for non-distractions**
    - **Validates: Requirements 5.2, 5.3, 5.4**

  - [x]* 4.6 Write property test for pouch completion
    - **Property 13: Pouch-full and count are consistent**
    - **Validates: Requirements 5.5, 5.6**

  - [x] 4.7 Implement sling aiming logic
    - Create `src/games/sling.ts` with `recordThrow`, `shouldWidenTarget`, a hit-test helper, and a completion check
    - No attempt limit
    - _Requirements: 6.2, 6.3, 6.4, 6.5, 6.6_

  - [x]* 4.8 Write property test for unlimited throws
    - **Property 14: Misses never block further throws**
    - **Validates: Requirements 6.3**

  - [x]* 4.9 Write property test for hit completion
    - **Property 15: A hit marks the scene complete**
    - **Validates: Requirements 6.4**

  - [x]* 4.10 Write property test for target widening
    - **Property 16: Three consecutive misses widens the target**
    - **Validates: Requirements 6.5**

  - [x] 4.11 Implement choice selection logic
    - Create `src/games/choice.ts` with `selectOption` returning feedback and `complete`
    - _Requirements: 4.2, 4.4, 4.5_

  - [x]* 4.12 Write property test for choice selection
    - **Property 10: Choice feedback and completion match the selected option**
    - **Validates: Requirements 4.2, 4.4, 4.5**

- [x] 5. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. App shell and shared UI
  - [x] 6.1 Build the app shell, theme, and fonts
    - Create `src/App.tsx` with `currentView` state (`home`, `player`, `reflection`) and story loading via `Content_Loader`
    - Self-host Baloo 2 or Nunito in `public/fonts` and apply it to all text; warm palette, rounded shapes, 48px minimum controls, visible focus styles, 4.5:1 contrast
    - Prevent touch scroll and zoom on game play areas through a shared CSS class
    - _Requirements: 10.4, 10.5, 10.6, 11.2, 11.5, 12.3, 14.5, 15.1, 15.2_

  - [x] 6.2 Implement the `Illustration` component
    - Render an emoji or SVG path from the Story_File with alt text or ARIA label; hide decorative graphics; on image error show alt text on a placeholder background
    - _Requirements: 12.1, 15.3, 15.5_

  - [x] 6.3 Implement sound state and `SoundToggle`
    - Create a sound context backed by `Progress_Store`, default off, `aria-pressed` toggle button with an ARIA label, and a `playSound` helper that is silent when sound is off
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 12.2_

  - [x] 6.4 Implement motion, live region, and focus helpers
    - Create a motion wrapper that uses Framer Motion transitions and falls back to instant or fade-only under `prefers-reduced-motion`
    - Create a shared ARIA live region with an `announce` function
    - Create a `useFocusHeading` hook that moves focus to the main heading when a screen or Scene appears
    - _Requirements: 11.4, 12.4, 12.5, 15.4_

- [x] 7. Mini-game and choice components
  - [x] 7.1 Implement `SheepHerdingGame`
    - Support pointer drag, tap-then-tap, and keyboard select (Enter/Space on sheep then flock); return released sheep to the field; show "x of n" count; announce changes; call `onComplete` with an encouraging message
    - Use `placeInFlock` and `isFlockComplete`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 11.1, 11.5, 12.4_

  - [x] 7.2 Implement `ChoicePrompt`
    - Show "What would you do?" and options as buttons; show feedback and a try-again invitation for non-trusting answers while keeping other options selectable; no scores, failure text, or negative sounds
    - Use `selectOption`
    - _Requirements: 4.1, 4.2, 4.4, 4.5, 4.6, 4.7, 12.4_

  - [x] 7.3 Implement `StoneCollectingGame`
    - Show stones mixed with distraction objects; tap, click, drag, or keyboard to collect; gentle hint for distractions; pouch count "x of n"; announce changes; call `onComplete` when full
    - Use `collectStone` and `isPouchFull`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 11.1, 12.4_

  - [x] 7.4 Implement `SlingAimingGame`
    - Moving aim indicator and throw button; throw on tap, click, or Space; encouraging message on miss; widen target after three misses; non-violent victory animation where Goliath falls; call `onComplete` on hit
    - Use `recordThrow` and `shouldWidenTarget`; single input per throw
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 12.4_

  - [x]* 7.5 Write unit tests for input modalities
    - For each game, test pointer, click, and keyboard paths trigger the same pure transition
    - Test the Choice_Prompt shows no score text and the Sling throw works with Space only
    - _Requirements: 3.2, 3.3, 3.4, 4.6, 5.2, 5.3, 6.2, 11.1_

- [x] 8. Story player and reflection
  - [x] 8.1 Implement `Scene` and `StoryPlayer`
    - Show one Scene at a time with illustration, text, and "x of n" progress; choose the component by scene type; track `sceneComplete`; "Next" is disabled with `aria-disabled` until complete; "Back" and a Home button; include a `SoundToggle`; preserve Scene and game state on resize or orientation change; focus the heading on each Scene
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 10.3, 11.3, 11.4, 13.2_

  - [x]* 8.2 Write property test for scene navigation
    - **Property 4: Scene navigation advances and retreats by exactly one**
    - **Validates: Requirements 2.3, 2.7, 7.1**

  - [x]* 8.3 Write property test for Next button state
    - **Property 5: Next-button enabled state tracks scene completion**
    - **Validates: Requirements 2.4, 2.5**

  - [x] 8.4 Implement `ReflectionScreen`
    - Show question, prayer prompt, memory verse with reference, and Family_Challenge from the Story_File; no text inputs; "Finish" awards a Badge through `Progress_Store` and returns Home
    - _Requirements: 7.1, 7.2, 7.4, 7.5, 8.1_

  - [x]* 8.5 Write property test for reflection content
    - **Property 17: Reflection content is rendered verbatim from the Story_File**
    - **Validates: Requirements 7.2**

  - [x] 8.6 Implement the friendly error screen and wire the player into `App`
    - Show a friendly message with a "Return to Home" button when a story fails to load or validate
    - Connect Home, `StoryPlayer`, and `ReflectionScreen` transitions in `App.tsx`
    - _Requirements: 2.9, 7.4_

- [x] 9. Home screen
  - [x] 9.1 Implement `HomeScreen` and `StoryCard`
    - Title "Bible Story Quest", "Start Adventure" button using `findStartStory`, Story_Cards in index order, lock indicator with text naming the prerequisite story and ignoring activation, Badge display, `SoundToggle`
    - Wire into `App.tsx`; cards appear for any story added to the index with no code change
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.8, 8.2, 9.5, 12.6, 13.2, 19.4_

  - [x]* 9.2 Write unit tests for the Home screen
    - Test title and button, locked card text and ignored activation, Badge display, and skipped invalid stories
    - _Requirements: 1.1, 1.4, 1.5, 1.8, 9.6_

- [x] 10. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 11. Progressive Web App
  - [x] 11.1 Add manifest, icons, and service worker
    - Configure `vite-plugin-pwa` with a manifest (name, short name, icons, theme color, standalone) and add self-hosted icons
    - Precache app shell, fonts, illustrations, and all Story_Files; use a strategy that serves updated story JSON on the next online load; update the app on the next load after download
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6, 14.5_

  - [x]* 11.2 Write build output checks
    - Add a test that runs after build and checks the manifest fields and that the precache list includes the story JSON files
    - _Requirements: 16.1, 16.2_

- [x] 12. Deployment and documentation
  - [x] 12.1 Add Amplify configuration
    - Create `amplify.yml` that installs dependencies, runs the build, and publishes `dist`
    - Add `docs/amplify-rewrite.json` with the single-page-app rewrite rule
    - _Requirements: 17.2, 17.3, 17.4_

  - [x] 12.2 Write the README
    - Document setup, dev, build, preview, Amplify deployment with build settings and rewrite rule, and the Story_Schema with validation steps
    - Add "How to add a new story" with field descriptions, each scene type, index registration, and a complete example
    - Document replacing emoji with SVG illustrations and the manual test procedure at 360px, 768px, and 1280px
    - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.6_

- [x] 13. End-to-end and quality checks
  - [x]* 13.1 Write Playwright playthrough tests
    - Three scripts (touch on a phone viewport, keyboard on desktop, mouse on desktop): Home, four Scenes, Reflection, Badge on Home
    - _Requirements: 19.1, 19.2, 19.3, 19.4, 11.1_

  - [x]* 13.2 Write accessibility and privacy checks
    - Run axe-core on each screen; assert no requests to other origins; assert reduced-motion and live region behavior
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 14.2, 14.4_

  - [x]* 13.3 Write responsive layout checks
    - Check no horizontal scroll or overlap at 360px, 768px, and 1280px in portrait and landscape
    - _Requirements: 10.1, 10.2, 10.3_

- [x] 14. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties using fast-check (minimum 100 runs)
- Unit tests validate specific examples and edge cases
- Lighthouse score targets (Requirement 17.5) and offline behavior (16.3) are verified manually or in CI against the production build

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "3.1", "4.1", "4.4", "4.7", "4.11", "6.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "2.4", "2.5", "2.6", "2.8", "3.2", "3.3", "3.4", "3.5", "3.7", "4.2", "4.3", "4.5", "4.6", "4.8", "4.9", "4.10", "4.12", "6.2", "6.4"] },
    { "id": 3, "tasks": ["2.7", "2.9", "3.6", "3.8", "3.9", "6.3"] },
    { "id": 4, "tasks": ["5"] },
    { "id": 5, "tasks": ["7.1", "7.2", "7.3", "7.4", "8.4", "8.6"] },
    { "id": 6, "tasks": ["7.5", "8.1", "8.5"] },
    { "id": 7, "tasks": ["8.2", "8.3", "9.1"] },
    { "id": 8, "tasks": ["9.2"] },
    { "id": 9, "tasks": ["10"] },
    { "id": 10, "tasks": ["11.1", "12.1"] },
    { "id": 11, "tasks": ["11.2", "12.2"] },
    { "id": 12, "tasks": ["13.1", "13.2", "13.3"] },
    { "id": 13, "tasks": ["14"] }
  ]
}
```
