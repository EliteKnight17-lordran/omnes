# Requirements Document

## Introduction

Bible Story Quest is a responsive, installable web game for children ages 6-10. Children play through Bible stories scene by scene, complete mini-games, and finish with a reflection (question, prayer prompt, memory verse, family challenge). The first story is David and Goliath (1 Samuel 17). The site is a static Vite + React + TypeScript application styled with Tailwind CSS and animated with Framer Motion. It has no backend and stores progress only in the browser's localStorage. All story content lives in JSON files so a pastor or teacher can add stories without changing code. The build is deployable to AWS Amplify Hosting.

## Glossary

- **Game**: The Bible Story Quest web application running in the browser.
- **Home_Screen**: The first screen, showing the title, the "Start Adventure" button, Story_Cards, and earned Badges.
- **Story_Card**: A selectable card on the Home_Screen representing one story, in a locked or unlocked state.
- **Story_Player**: The component that shows a story's Scenes one at a time.
- **Scene**: One step of a story, with an illustration, short text, and optionally a Mini_Game or Choice_Prompt.
- **Mini_Game**: An interactive activity attached to a Scene (Sheep_Herding, Stone_Collecting, Sling_Aiming).
- **Choice_Prompt**: A "What would you do?" Scene in which the child selects one of several answers.
- **Reflection_Screen**: The screen shown after the last Scene, with a gentle question, prayer prompt, memory verse, and Family_Challenge.
- **Family_Challenge**: A short real-life activity for the child to do with family.
- **Badge**: A completion award saved for a finished story.
- **Progress_Store**: The module that reads and writes progress in localStorage.
- **Content_Loader**: The module that fetches and validates story JSON files from /public/content/stories/.
- **Story_File**: A JSON file describing one story, conforming to the Story_Schema.
- **Story_Index**: The JSON file in /public/content/stories/ listing the available Story_Files in display order.
- **Story_Schema**: The documented JSON schema that every Story_File must follow.
- **Service_Worker**: The PWA worker that caches the Game's assets for offline use.
- **Sound_Toggle**: The control that turns Game sound on or off.
- **Reduced_Motion_Preference**: The user's prefers-reduced-motion browser setting.
- **Supported_Browser**: The current stable release of Chrome, Edge, Firefox, or Safari.
- **Viewport_Width**: The browser viewport width in CSS pixels.

## Requirements

### Requirement 1: Home Screen

**User Story:** As a child, I want a friendly home screen, so that I can start an adventure and pick a story.

#### Acceptance Criteria

1. THE Home_Screen SHALL display the title "Bible Story Quest" and a "Start Adventure" button.
2. THE Home_Screen SHALL display one Story_Card for each story listed in the Story_Index, in the order given by the Story_Index.
3. WHEN the child activates the "Start Adventure" button, THE Game SHALL open the Story_Player at the first unlocked story that has no Badge, or at the first story if every unlocked story has a Badge.
4. WHILE a story is unlocked, THE Story_Card SHALL be activatable and SHALL open the Story_Player for that story.
5. WHILE a story is locked, THE Story_Card SHALL display a lock indicator, SHALL state in text which story must be completed first, and SHALL ignore activation.
6. THE Game SHALL unlock the first story in the Story_Index at all times.
7. WHEN the child earns a Badge for a story, THE Progress_Store SHALL unlock the next story in the Story_Index.
8. THE Home_Screen SHALL display the Badge on the Story_Card of each completed story.

### Requirement 2: Story Player

**User Story:** As a child, I want to read a story one scene at a time, so that I can follow it easily.

#### Acceptance Criteria

1. THE Story_Player SHALL display exactly one Scene at a time, containing an illustration area and the Scene text.
2. THE Story_Player SHALL display a progress indicator showing the current Scene number and the total number of Scenes.
3. WHEN the child activates the "Next" button on a Scene with no incomplete Mini_Game or Choice_Prompt, THE Story_Player SHALL show the following Scene, or the Reflection_Screen if the current Scene is the last.
4. WHILE a Scene has an incomplete Mini_Game or Choice_Prompt, THE Story_Player SHALL disable the "Next" button and expose the disabled state to assistive technology.
5. WHEN a Mini_Game or Choice_Prompt is completed, THE Story_Player SHALL enable the "Next" button.
6. THE Story_Player SHALL provide a button that returns the child to the Home_Screen from any Scene.
7. WHEN the child activates the "Back" button, THE Story_Player SHALL show the previous Scene.
8. THE Story_Player SHALL write Scene text in short sentences at a grade 2-3 reading level, each Scene text containing no more than 40 words.
9. IF a Story_File fails to load or fails Story_Schema validation, THEN THE Game SHALL display a friendly error message with a button that returns to the Home_Screen.

### Requirement 3: Scene 1 Mini-Game, The Shepherd

**User Story:** As a child, I want to herd scattered sheep back to the flock, so that I can play the shepherd David.

#### Acceptance Criteria

1. WHEN Scene 1 "The Shepherd" starts, THE Sheep_Herding Mini_Game SHALL place the number of sheep defined in the Story_File outside the flock area.
2. WHEN the child drags a sheep with touch or mouse into the flock area, THE Sheep_Herding Mini_Game SHALL place that sheep in the flock.
3. WHEN the child taps or clicks a sheep and then taps or clicks the flock area, THE Sheep_Herding Mini_Game SHALL place that sheep in the flock.
4. WHEN the child focuses a sheep with the Tab key, presses Enter or Space to select it, and presses Enter or Space on the flock area, THE Sheep_Herding Mini_Game SHALL place that sheep in the flock.
5. WHEN a sheep is released outside the flock area, THE Sheep_Herding Mini_Game SHALL return the sheep to a position in the field.
6. WHEN all sheep are in the flock, THE Sheep_Herding Mini_Game SHALL display an encouraging message and mark the Scene complete.
7. THE Sheep_Herding Mini_Game SHALL display the count of sheep in the flock out of the total.

### Requirement 4: Scene 2 Choice Prompt, The Giant

**User Story:** As a child, I want to choose what I would do when facing a giant, so that I can practice trusting God.

#### Acceptance Criteria

1. WHEN Scene 2 "The Giant" starts, THE Choice_Prompt SHALL display the question "What would you do?" and the answer options defined in the Story_File.
2. WHEN the child selects any answer option, THE Choice_Prompt SHALL display the gentle feedback text defined in the Story_File for that option.
3. THE Story_File SHALL define non-empty, encouraging feedback text for every answer option.
4. WHEN the child selects an answer option that does not trust God, THE Choice_Prompt SHALL display its feedback, SHALL show an invitation to try another answer, and SHALL keep the other options selectable.
5. WHEN the child selects the answer option marked as trusting God, THE Choice_Prompt SHALL mark the Scene complete.
6. THE Choice_Prompt SHALL present each answer option as a control selectable by touch, mouse, and keyboard.
7. THE Choice_Prompt SHALL NOT display scores, failure messages, or negative sounds for any answer option.

### Requirement 5: Scene 3 Mini-Game, Five Smooth Stones

**User Story:** As a child, I want to collect five stones from a stream, so that I can help David get ready.

#### Acceptance Criteria

1. WHEN Scene 3 "Five Smooth Stones" starts, THE Stone_Collecting Mini_Game SHALL display the number of stones defined in the Story_File (five for David and Goliath) mixed with distraction objects in a stream area.
2. WHEN the child taps, clicks, or drags a stone, THE Stone_Collecting Mini_Game SHALL add the stone to the child's pouch and increment the displayed count.
3. WHEN the child focuses a stone with the Tab key and presses Enter or Space, THE Stone_Collecting Mini_Game SHALL add that stone to the pouch.
4. WHEN the child selects a distraction object, THE Stone_Collecting Mini_Game SHALL display a gentle hint and SHALL leave the pouch count unchanged.
5. WHEN the pouch contains the required number of stones, THE Stone_Collecting Mini_Game SHALL display an encouraging message and mark the Scene complete.
6. THE Stone_Collecting Mini_Game SHALL display the pouch count out of the required number.

### Requirement 6: Scene 4 Mini-Game, The Sling

**User Story:** As a child, I want to time and aim a sling throw, so that I can see God help David.

#### Acceptance Criteria

1. WHEN Scene 4 "The Sling" starts, THE Sling_Aiming Mini_Game SHALL display a moving aim indicator and a throw control.
2. WHEN the child taps the throw control, clicks it, or presses the Space bar, THE Sling_Aiming Mini_Game SHALL release the stone at the current position of the aim indicator.
3. WHEN a throw misses the target zone, THE Sling_Aiming Mini_Game SHALL display an encouraging message and allow another throw without limit on attempts.
4. WHEN a throw lands in the target zone, THE Sling_Aiming Mini_Game SHALL play a victory animation in which Goliath falls without depicting violence, injury, or blood, and SHALL mark the Scene complete.
5. WHEN the child has missed three consecutive throws, THE Sling_Aiming Mini_Game SHALL widen the target zone.
6. THE Sling_Aiming Mini_Game SHALL be completable using only a single input per throw, with no drag gesture required.

### Requirement 7: Reflection Screen

**User Story:** As a child, I want to reflect and pray after a story, so that I can grow closer to God.

#### Acceptance Criteria

1. WHEN the child completes the last Scene, THE Story_Player SHALL display the Reflection_Screen.
2. THE Reflection_Screen SHALL display a gentle question, a short prayer prompt, a memory verse with its scripture reference, and a Family_Challenge, each taken from the Story_File.
3. WHERE the story is David and Goliath, THE Reflection_Screen SHALL display the question "What big problem can you ask God to help with?"
4. WHEN the child activates the "Finish" button on the Reflection_Screen, THE Progress_Store SHALL save a Badge for the story and THE Game SHALL return to the Home_Screen.
5. THE Reflection_Screen SHALL NOT provide text input fields.

### Requirement 8: Progress Persistence

**User Story:** As a child, I want my badges to be remembered, so that I can see what I have finished when I come back.

#### Acceptance Criteria

1. WHEN a Badge is earned, THE Progress_Store SHALL write the story identifier and completion date to localStorage under a single namespaced key.
2. WHEN the Game starts, THE Progress_Store SHALL read the saved progress from localStorage and THE Home_Screen SHALL display the saved Badges.
3. FOR ALL valid progress records, serializing then deserializing SHALL produce an equivalent progress record (round-trip property).
4. IF the localStorage data is missing, malformed, or unavailable, THEN THE Progress_Store SHALL start with empty progress and THE Game SHALL continue to run without displaying an error to the child.
5. WHEN the child completes a story that already has a Badge, THE Progress_Store SHALL keep exactly one Badge for that story.
6. THE Progress_Store SHALL store only story identifiers, completion dates, and the Sound_Toggle setting.

### Requirement 9: Story Content in JSON

**User Story:** As a pastor or teacher, I want story content in JSON files, so that I can add or edit stories without touching code.

#### Acceptance Criteria

1. THE Game SHALL load all story titles, Scene text, scripture references, choices, feedback, and reflection content from JSON files under /public/content/stories/.
2. THE Game SHALL contain no story text or scripture references hardcoded in React components.
3. THE Story_Index SHALL list the Story_Files in display order, and THE Content_Loader SHALL load each listed Story_File.
4. THE Story_Schema SHALL define the fields for story metadata, Scene types (narration, sheep-herding, choice, stone-collecting, sling-aiming), choices with feedback, and reflection content.
5. WHEN a Story_File is added to the Story_Index, THE Home_Screen SHALL display a Story_Card for it without any code change.
6. IF a Story_File is missing a required field or contains an unknown Scene type, THEN THE Content_Loader SHALL report the file name and the invalid field name to the browser console and SHALL skip that story.
7. FOR ALL valid Story_Files, parsing then serializing then parsing SHALL produce an equivalent story object (round-trip property).
8. THE Game SHALL include the David and Goliath Story_File with scripture reference "1 Samuel 17" and four Scenes ordered "The Shepherd", "The Giant", "Five Smooth Stones", "The Sling".
9. THE Story_Schema SHALL be provided as a JSON Schema file in /public/content/ that editors can use to validate Story_Files.

### Requirement 10: Responsive Layout

**User Story:** As a child, I want the game to fit my phone, tablet, or computer, so that I can play on any device.

#### Acceptance Criteria

1. THE Game SHALL render without horizontal scrolling and without clipped or overlapping content at Viewport_Widths of 360px, 768px, and 1280px.
2. THE Game SHALL render without clipped or overlapping content in both portrait and landscape orientations at those widths.
3. WHEN the device orientation or Viewport_Width changes, THE Game SHALL adapt the layout without losing the current Scene or Mini_Game state.
4. THE Game SHALL use a mobile-first layout with Tailwind CSS breakpoints that scale up to tablet and desktop.
5. THE Game SHALL render body text at a minimum of 18px.
6. THE Game SHALL provide interactive controls with a touch target of at least 48px by 48px.
7. THE Game SHALL work in all Supported_Browsers without installation.

### Requirement 11: Input Methods

**User Story:** As a child or parent, I want to use touch, mouse, or keyboard, so that the game works on whatever device we have.

#### Acceptance Criteria

1. THE Game SHALL allow every interaction to be completed with touch only, with mouse only, and with keyboard only.
2. THE Game SHALL display a visible focus indicator on every focusable element.
3. THE Game SHALL provide a logical Tab order that follows the visual reading order on every screen.
4. WHEN a new Scene or screen is shown, THE Game SHALL move keyboard focus to the main heading of that Scene or screen.
5. WHILE a Mini_Game is active, THE Game SHALL prevent touch gestures on the play area from scrolling or zooming the page.

### Requirement 12: Accessibility

**User Story:** As a child or parent with accessibility needs, I want the game to be usable with assistive technology, so that every child can take part.

#### Acceptance Criteria

1. THE Game SHALL provide alt text or an ARIA label for every image and illustration, and SHALL mark purely decorative graphics as hidden from assistive technology.
2. THE Game SHALL provide an ARIA label on every control that has no visible text.
3. THE Game SHALL use text and background color pairs with a contrast ratio of at least 4.5:1.
4. WHEN a Mini_Game state changes (item collected, game completed, feedback shown), THE Game SHALL announce the change through an ARIA live region.
5. WHILE the Reduced_Motion_Preference is enabled, THE Game SHALL replace Framer Motion animations with instant or fade-only transitions.
6. THE Game SHALL NOT convey information through color alone.

### Requirement 13: Sound

**User Story:** As a parent, I want sound off by default with a clear toggle, so that the game is quiet unless we choose otherwise.

#### Acceptance Criteria

1. WHEN the Game starts for the first time, THE Game SHALL set sound to off.
2. THE Game SHALL display a Sound_Toggle on the Home_Screen and in the Story_Player, with a state exposed through aria-pressed.
3. WHEN the child activates the Sound_Toggle, THE Game SHALL switch sound between on and off and THE Progress_Store SHALL save the setting.
4. WHILE sound is off, THE Game SHALL play no audio.
5. WHEN the Game starts after the setting was saved, THE Game SHALL restore the saved sound setting.

### Requirement 14: Privacy and Safety

**User Story:** As a parent, I want a game with no data collection, so that my child is safe.

#### Acceptance Criteria

1. THE Game SHALL operate without user accounts, sign-in, or any personal data collection.
2. THE Game SHALL operate without ads, analytics, or external tracking scripts.
3. THE Game SHALL operate without a backend or database.
4. THE Game SHALL make no network requests to origins other than its own hosting origin.
5. THE Game SHALL self-host all fonts, images, and scripts.
6. THE Game SHALL present content that is warm, encouraging, and free of violence, blood, frightening imagery, and harsh language.
7. THE Story_File for each story SHALL cite scripture references that match the passage the Scene text is based on.

### Requirement 15: Visual Style

**User Story:** As a child, I want a bright, friendly storybook look, so that the game feels fun and welcoming.

#### Acceptance Criteria

1. THE Game SHALL use a bright, warm color palette, rounded shapes, and large buttons.
2. THE Game SHALL use a self-hosted friendly rounded font (Baloo 2 or Nunito) for all text.
3. THE Game SHALL render illustrations as SVG or emoji placeholders referenced by a file path or emoji character defined in the Story_File, so that real art can replace them without code changes.
4. WHEN a Scene or screen changes, THE Game SHALL animate the transition with Framer Motion.
5. WHEN a Scene illustration file referenced in a Story_File fails to load, THE Game SHALL display the Scene's alt text on a placeholder background.

### Requirement 16: Progressive Web App

**User Story:** As a parent, I want to install the game and play offline, so that my child can play without internet.

#### Acceptance Criteria

1. THE Game SHALL provide a web app manifest with name, short name, icons, theme color, and standalone display mode.
2. THE Game SHALL register a Service_Worker that caches the application shell, fonts, illustrations, and all Story_Files after the first load.
3. WHILE the device is offline after the first successful load, THE Game SHALL load and play all stories.
4. THE Game SHALL meet the installability criteria of Supported_Browsers that support installation.
5. WHEN a new version of the Game is deployed, THE Service_Worker SHALL update the cache and use the new version on the next page load after the update is downloaded.
6. WHEN a new Story_File is added or edited, THE Service_Worker SHALL serve the updated content on the next online page load after the update is downloaded.

### Requirement 17: Build and Deployment

**User Story:** As a developer, I want a static build deployable to AWS Amplify Hosting, so that the site is simple to publish.

#### Acceptance Criteria

1. THE Game SHALL be built with Vite, React, and TypeScript, styled with Tailwind CSS, and animated with Framer Motion.
2. WHEN the production build command runs, THE build SHALL produce a static site in a single output directory with no server-side runtime.
3. THE Game SHALL include an Amplify build configuration file (amplify.yml) that installs dependencies, runs the production build, and publishes the output directory.
4. THE Game SHALL include a single-page-app rewrite rule documented for Amplify Hosting so that direct URL loads resolve to the application.
5. WHEN the production build is served, THE Game SHALL achieve a Lighthouse performance score above 90 and a Lighthouse accessibility score above 90 on the Home_Screen, measured with the mobile profile.
6. THE Game SHALL implement Mini_Games with plain React, CSS, or HTML Canvas, with no game engine dependency.

### Requirement 18: Documentation

**User Story:** As a developer, pastor, or teacher, I want clear documentation, so that I can run the project and add stories.

#### Acceptance Criteria

1. THE README SHALL document setup, development run, production build, and local preview steps.
2. THE README SHALL document the steps to deploy to AWS Amplify Hosting, including build settings and the rewrite rule.
3. THE README SHALL contain a section "How to add a new story" that explains the Story_File fields, each Scene type, how to register the story in the Story_Index, and includes a complete example.
4. THE README SHALL document how to replace emoji placeholders with SVG illustrations.
5. THE README SHALL document the Story_Schema and how to validate a Story_File against the JSON Schema file.
6. THE README SHALL document the manual test procedure at 360px, 768px, and 1280px widths.

### Requirement 19: End-to-End Playability

**User Story:** As a parent, I want the first story to be fully playable, so that my child can complete the whole experience.

#### Acceptance Criteria

1. THE Game SHALL allow a child to play David and Goliath from the Home_Screen through all four Scenes and the Reflection_Screen to the earned Badge using touch only on a phone-sized viewport.
2. THE Game SHALL allow a child to play David and Goliath from the Home_Screen through all four Scenes and the Reflection_Screen to the earned Badge using keyboard only on a desktop viewport.
3. THE Game SHALL allow a child to play David and Goliath from the Home_Screen through all four Scenes and the Reflection_Screen to the earned Badge using mouse only on a desktop viewport.
4. WHEN the child completes David and Goliath, THE Home_Screen SHALL display the David and Goliath Badge.
