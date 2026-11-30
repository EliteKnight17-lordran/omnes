# Bible Story Quest

A responsive, installable web game for children ages 6-10. Children play through Bible stories one scene at a time, complete small mini-games, and finish each story with a reflection (question, prayer prompt, memory verse, family challenge). The first story is David and Goliath (1 Samuel 17).

- Static site: Vite, React, TypeScript, Tailwind CSS, Framer Motion. No backend and no game engine.
- Progress (badges and the sound setting) is stored only in the browser's `localStorage`.
- All story content is JSON, so a pastor or teacher can add stories without changing code.
- Works offline after the first load (Progressive Web App).

## Contents

1. [Setup and development](#setup-and-development)
2. [Production build and local preview](#production-build-and-local-preview)
3. [Deploy to AWS Amplify Hosting](#deploy-to-aws-amplify-hosting)
4. [Story schema](#story-schema)
5. [How to add a new story](#how-to-add-a-new-story)
6. [Replace emoji with SVG illustrations](#replace-emoji-with-svg-illustrations)
7. [Manual test procedure](#manual-test-procedure)

## Setup and development

Requirements: Node.js 20 or newer and npm.

```bash
npm ci            # install exact dependencies from package-lock.json
npm run dev       # start the Vite dev server (http://localhost:5173)
npm test          # run the unit and property tests once (vitest --run)
```

Use `npm install` instead of `npm ci` only when you intend to change dependencies.

## Production build and local preview

```bash
npm run build     # type-check (tsc --noEmit), then build the static site into dist/
npm run preview   # serve dist/ locally (http://localhost:4173)
```

The build writes everything to `dist/`: the app, self-hosted fonts and icons, the story JSON files, `manifest.webmanifest`, and the service worker (`sw.js`). Use `npm run preview`, not `npm run dev`, to check installability and offline behavior, because the service worker is part of the production build.

## Deploy to AWS Amplify Hosting

The app is a static site, so Amplify Hosting needs no server runtime.

### 1. Connect the repository

In the Amplify console choose **Create new app**, pick your Git provider, then select the repository and branch. Amplify detects the `amplify.yml` file at the repository root and uses it as the build specification.

### 2. Build settings (`amplify.yml`)

```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm ci
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: dist
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
```

| Setting | Value | Meaning |
| --- | --- | --- |
| `preBuild` | `npm ci` | Installs the exact locked dependencies. |
| `build` | `npm run build` | Type-checks and produces the static site. |
| `artifacts.baseDirectory` | `dist` | The folder Amplify publishes. |
| `artifacts.files` | `'**/*'` | Publish every file in that folder. |
| `cache.paths` | `node_modules/**/*` | Reuse dependencies between builds. |

### 3. Single-page-app rewrite rule

The whole app is served from `index.html`. Amplify Hosting returns a 404 for any other path unless a rewrite sends it to `/index.html`, so a direct load or refresh of a non-root URL would fail without this rule. The rule is stored in [`docs/amplify-rewrite.json`](docs/amplify-rewrite.json):

```json
[
  {
    "source": "</^[^.]+$|\\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp|webmanifest)$)([^.]+$)/>",
    "target": "/index.html",
    "status": "200",
    "condition": null
  }
]
```

How it works:

- `status: "200"` makes this a rewrite. The server returns `index.html` while the browser keeps the original address.
- The `source` is a regular expression (between `</` and `/>`). It matches paths that have no file extension, and paths whose extension is **not** in the excluded list. Real static files (scripts, styles, fonts, images, JSON, the manifest) are therefore served as they are.
- `webmanifest` is added to the list in the AWS documentation example because this app serves `manifest.webmanifest`. Without it, the manifest would be rewritten to `index.html` and the app would not be installable. If you add a new file type to `public/` (for example `.mp3` or `.avif`), add its extension to the list.

This rule follows the SPA example in the AWS documentation, [Redirects and rewrites example reference](https://docs.aws.amazon.com/amplify/latest/userguide/redirect-rewrite-examples.html#redirects-for-single-page-web-apps-spa). The only difference is the added `webmanifest` extension, and the backslash is written as `\\.` because the rule is inside a JSON string.

Apply it in the console:

1. Open your app, then **Hosting** > **Rewrites and redirects**.
2. Choose **Manage redirects**, then **Open text editor**.
3. Paste the contents of `docs/amplify-rewrite.json` and save.

Alternatively, the same rule can be entered as one row: original address `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp|webmanifest)$)([^.]+$)/>`, destination address `/index.html`, type `200 (Rewrite)`.

### 4. Deploy and verify

Amplify builds and publishes on every push to the connected branch. After the first deploy:

- Open a deep path such as `https://<your-domain>/anything` and confirm the Home screen loads.
- Open `https://<your-domain>/manifest.webmanifest` and confirm you see JSON, not the app.
- In Chrome DevTools, open **Lighthouse** and run the mobile profile. The target is a performance score and an accessibility score above 90 on the Home screen.

## Story schema

Every story is one JSON file in `public/content/stories/`. The JSON Schema that describes the format is [`public/content/story.schema.json`](public/content/story.schema.json) (JSON Schema draft-07 compatible). The app also checks each file when it loads, in `src/content/parseStory.ts`. A story that fails either check is skipped, and the file name and the invalid field are written to the browser console.

### Story fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | yes | Unique identifier, for example `david-and-goliath`. Must match the `id` in the story index. |
| `title` | string | yes | Story title shown on the story card. |
| `scriptureReference` | string | yes | Passage the story is based on, for example `1 Samuel 17`. It must match the passage the scene text retells. |
| `scenes` | array | yes | One or more scene objects, played in order. |
| `reflection` | object | yes | Shown after the last scene. |

### Scene fields (all scene types)

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `type` | string | yes | One of `narration`, `sheep-herding`, `choice`, `stone-collecting`, `sling-aiming`. Any other value is rejected. |
| `id` | string | yes | Unique within the story. |
| `title` | string | **no** | Optional heading for the scene, for example `"The Shepherd"`. If it is left out, the heading is `Scene 1`, `Scene 2`, and so on. The heading is also the illustration's alt text. When present it must not be empty. |
| `text` | string | yes | Scene text. At most **40 words**, in short sentences at a grade 2-3 reading level. |
| `illustration` | string | yes | An emoji character, or a path to an image file such as `/illustrations/shepherd.svg`. |

### Scene types

| `type` | Extra fields | Activity | Scene is complete when |
| --- | --- | --- | --- |
| `narration` | none | Read only. | Immediately. |
| `sheep-herding` | `sheepCount` (integer, 1 or more) | Move scattered sheep into the flock by dragging, tap-then-tap, or keyboard. | All sheep are in the flock. |
| `choice` | `prompt` (string), `options` (array, at least 1) | "What would you do?" with answer buttons. | The child picks the option with `trustsGod: true`. |
| `stone-collecting` | `requiredStones` (integer, 1 or more), `distractionCount` (integer, 0 or more) | Collect stones from a stream that also holds distraction objects. | The pouch holds `requiredStones` stones. |
| `sling-aiming` | none | Time one throw at a moving aim indicator. Unlimited tries. The target widens after three misses in a row. | A throw lands in the target zone. |

Each `options` entry in a `choice` scene has these fields, all required:

| Field | Type | Description |
| --- | --- | --- |
| `id` | string | Unique within the scene. |
| `text` | string | The answer the child sees. |
| `feedback` | string | Gentle, encouraging, non-empty text shown when the option is chosen. Required for every option. |
| `trustsGod` | boolean | `true` for the option that completes the scene. Other options show their feedback and invite the child to try again. |

### Reflection fields

| Field | Type | Description |
| --- | --- | --- |
| `question` | string | A gentle question. |
| `prayer` | string | A short prayer prompt. |
| `memoryVerse.text` | string | The verse text. |
| `memoryVerse.reference` | string | The verse reference, for example `1 Samuel 17:47`. |
| `familyChallenge` | string | A short activity to do with family. |

Unknown extra fields are rejected by the JSON Schema (`additionalProperties: false`), so a typo such as `titel` shows up when you validate.

### Validate a story file

**In VS Code.** Add this to `.vscode/settings.json` to get inline errors and autocomplete while you edit:

```json
{
  "json.schemas": [
    {
      "fileMatch": ["/public/content/stories/*.json"],
      "url": "./public/content/story.schema.json"
    }
  ]
}
```

The `fileMatch` pattern also matches `index.json`, which is not a story file. Ignore the errors on that file, or narrow the pattern to the story files you edit.

**From the command line.** Use [ajv-cli](https://github.com/ajv-validator/ajv-cli) (downloaded on demand, nothing is added to the project):

```bash
npx ajv-cli@5 validate -s public/content/story.schema.json -d public/content/stories/david-and-goliath.json
# public/content/stories/david-and-goliath.json valid
```

Note that the Story_Index, `public/content/stories/index.json`, has its own simple format and is not covered by this schema (see below).

**In the browser.** Run `npm run dev`, open the app, and check the browser console. Each invalid story logs one error naming the file and the field, for example `scenes[2].requiredStones`.

## How to add a new story

You do not need to change any code. Adding a story takes three steps.

### 1. Create the story file

Create `public/content/stories/<story-id>.json`. Use lowercase words joined by hyphens for the file name and the `id`, for example `noahs-ark.json`. Fill in the fields described in [Story schema](#story-schema). Tips:

- Keep each scene's `text` to 40 words or fewer, in short sentences.
- Give every choice option encouraging `feedback`. Do not use scores, failure messages, or frightening or violent wording.
- Make exactly one choice option `"trustsGod": true`, so the child can finish the scene.
- Make sure `scriptureReference` and the memory verse match the passage the scenes retell.
- Use `"title"` on scenes when you want a named heading. Leave it out for a plain `Scene N` heading.

### 2. Register the story in the index

Open `public/content/stories/index.json` and add an entry. The order of the list is the order of the story cards, and also the unlock order: a story unlocks when the child earns the badge for the story just before it.

```json
[
  { "id": "david-and-goliath", "file": "david-and-goliath.json" },
  { "id": "noahs-ark", "file": "noahs-ark.json" }
]
```

| Field | Description |
| --- | --- |
| `id` | The story's `id`. |
| `file` | The file name inside `public/content/stories/`. |

### 3. Check it

1. Validate the file (see [Validate a story file](#validate-a-story-file)).
2. Run `npm run dev` and open the app. A new story card appears on the Home screen. It shows a lock until the story before it has a badge. To test it without finishing earlier stories, temporarily put it first in `index.json`.
3. Play every scene and the reflection. Then run `npm run build` and `npm run preview` to confirm the production build includes it. The service worker caches story files automatically, and returning visitors get the update on the next online page load after it downloads.

### Complete example

`public/content/stories/noahs-ark.json`. This file uses all five scene types. The first scene has no `title`, so its heading is `Scene 1`. The other scenes have titles.

```json
{
  "id": "noahs-ark",
  "title": "Noah and the Ark",
  "scriptureReference": "Genesis 6-9",
  "scenes": [
    {
      "type": "narration",
      "id": "a-big-plan",
      "text": "Noah loved God. God told Noah to build a big boat called an ark. Noah listened and said yes.",
      "illustration": "≡ƒÜó"
    },
    {
      "type": "sheep-herding",
      "id": "gather-the-animals",
      "title": "Gather the Animals",
      "text": "God sent the animals to Noah. Help Noah bring the sheep into the ark.",
      "illustration": "≡ƒÉæ",
      "sheepCount": 4
    },
    {
      "type": "choice",
      "id": "the-rain",
      "title": "The Rain",
      "text": "Dark clouds came and the rain began. Noah's family was safe inside the ark.",
      "illustration": "≡ƒîº∩╕Å",
      "prompt": "What would you do?",
      "options": [
        {
          "id": "worry",
          "text": "Worry all day long",
          "feedback": "It is okay to feel worried. Try another answer and see what Noah did.",
          "trustsGod": false
        },
        {
          "id": "trust",
          "text": "Trust that God will keep us safe",
          "feedback": "Yes! God kept Noah and his family safe. Well done!",
          "trustsGod": true
        }
      ]
    },
    {
      "type": "stone-collecting",
      "id": "olive-branch-stones",
      "title": "Counting Stones",
      "text": "Noah's family sat in the ark for many days. They counted smooth stones to pass the time. Help them fill the pouch.",
      "illustration": "≡ƒ¬¿",
      "requiredStones": 3,
      "distractionCount": 3
    },
    {
      "type": "sling-aiming",
      "id": "the-rainbow",
      "title": "The Rainbow",
      "text": "The rain stopped. God put a rainbow in the sky as a promise. Tap to send the dove up to the rainbow.",
      "illustration": "≡ƒîê"
    }
  ],
  "reflection": {
    "question": "How does God keep his promises to you?",
    "prayer": "Dear God, thank you for keeping your promises. Help me trust you every day. Amen.",
    "memoryVerse": {
      "text": "I have set my rainbow in the clouds.",
      "reference": "Genesis 9:13"
    },
    "familyChallenge": "Look for a rainbow or draw one together. Talk about a promise God keeps."
  }
}
```

## Replace emoji with SVG illustrations

Every scene's `illustration` value is either an emoji or a path to an image, so artwork can be swapped without code changes. A value that starts with `/`, `./`, `../`, `http://`, or `https://`, or that ends in `.svg`, `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, or `.avif`, is treated as an image. Anything else is shown as an emoji.

1. Create the folder `public/illustrations/` and add the file, for example `public/illustrations/shepherd.svg`. Files in `public/` are served from the site root.
2. In the story file, replace the emoji with the path from the site root:

   ```json
   "illustration": "/illustrations/shepherd.svg"
   ```

3. Run the app and check the scene. The scene `title` (or `Scene N` if there is none) is used as the image's alt text. Keep illustrations self-hosted: the app makes no requests to other origins.

Notes:

- SVG scales to any screen. Use a 4:3 canvas, because the illustration area has a 4:3 shape (a `viewBox` such as `0 0 400 300`). Other shapes are fitted inside it.
- Keep the artwork warm and friendly, and free of violence or frightening imagery.
- If an image fails to load, the app shows the alt text on a placeholder background instead of a broken-image icon.
- The service worker precaches `.svg`, `.png`, and `.ico` files after the first load, so illustrations work offline. For other image formats such as `.jpg` or `.webp`, add the extension to `globPatterns` in `vite.config.ts` (`workbox` section).

## Manual test procedure

Run the app with `npm run dev` (or `npm run build` then `npm run preview`) and repeat these steps at each of three widths. In Chrome or Edge, open DevTools (F12), turn on the device toolbar (Ctrl+Shift+M), choose **Responsive**, and set the width.

| Width | Represents |
| --- | --- |
| 360px | Phone |
| 768px | Tablet |
| 1280px | Desktop |

At each width, test both portrait and landscape (use the rotate button in the device toolbar, or swap width and height).

**Layout checks**

- [ ] No horizontal scrollbar on any screen (Home, each scene, Reflection, error screen).
- [ ] No clipped or overlapping text, buttons, or illustrations.
- [ ] Body text is easy to read, and buttons are large enough to tap (at least 48px by 48px).
- [ ] Rotating the device or resizing the window keeps the current scene and the mini-game progress.

**Playthrough checks**

1. Home screen shows the title, **Start Adventure**, the story cards, and the sound toggle. Sound is off on the first visit.
2. Select **Start Adventure**. Play every scene of David and Goliath: sheep herding, the choice prompt, stone collecting, and the sling. **Next** stays disabled until each activity is complete.
3. Use **Back** and the Home button. Confirm the scene count reads correctly, for example "2 of 4".
4. Finish the Reflection screen. Confirm there are no text inputs, then select **Finish**.
5. The Home screen shows the badge on the story card and unlocks the next story, if any.
6. Reload the page. The badge and sound setting are still there.

**Input checks.** Repeat the playthrough three times, using only one input method each time:

- Touch only (phone width, or device toolbar touch emulation). Dragging in a play area must not scroll or zoom the page.
- Mouse only (desktop width).
- Keyboard only (desktop width): Tab through the page in reading order, a visible focus ring is always shown, Enter or Space activates controls, and focus moves to the heading when a new scene or screen opens.

**Accessibility and offline checks**

- With a screen reader (or the browser's accessibility inspector), confirm that illustrations have labels, and that game changes (a sheep placed, a stone collected, feedback) are announced.
- Turn on **prefers-reduced-motion** (DevTools > Rendering > Emulate CSS media feature) and confirm animations are instant or fade only.
- With `npm run preview`, load the app once, then switch DevTools **Network** to **Offline** and reload. All stories still play.
- Corrupt the saved progress (DevTools > Application > Local Storage, edit the `bible-story-quest:progress` value to `{bad`) and reload. The app starts with empty progress and shows no error.
- Check an invalid story file: add a story with a missing field, reload, and confirm the story is skipped and the console names the file and field.

## Privacy

The app has no accounts, ads, analytics, or tracking, and makes no requests to other origins. It stores only story ids, completion dates, and the sound setting in `localStorage`.
