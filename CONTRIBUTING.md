# Contributing to Omnes

Thank you for helping. Before you start, read the **Non-negotiables** in the [README](README.md). They protect
children and they win over any feature.

## Workflow

1. Pull the latest `main`: `git pull origin main`
2. Create a branch: `git checkout -b feat/order-game`
3. Make one change. Run `npm run typecheck && npm run test`.
4. Commit with a clear message (see below). Repeat for the next small change.
5. Push and open a pull request into `main`. Fill in the template. Wait for CI to pass.

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <what changed, in the imperative>

<why it changed, and anything a reviewer should know>
```

Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `content` (quest or text changes only).
Scopes: `engine`, `quest`, `story`, `find`, `order`, `mission`, `kumusta`, `home`, `i18n`, `ui`, `ci`.

Good: `feat(find): show a gentle hint after 10 seconds`
Not good: `update`, `fix stuff`, `changes from AI`

## Using an AI assistant

AI tools are welcome. Please:

- Give it this file and the README as context.
- Keep its changes small and read every line before committing.
- Never let it add chat, tracking, ads, accounts, or data collection.
- Never let it invent Scripture text, signs, or Church teaching. Quote public-domain Bible text only.

## Code rules

- `src/engine/` is plain TypeScript, no React, and every function has a test.
- Features do not import from each other. Shared things go in `components/` or `engine/`.
- No `any`. If you must, explain why in a comment.
- All visible text goes through `i18n/` or quest content, in **both** Tagalog and English.
- Tap targets are at least 64 x 64 px. Every button has an accessible name.

## Pull request checklist

- [ ] One focused change, clear title
- [ ] `npm run typecheck`, `npm run test`, `npm run build` pass
- [ ] Both languages updated
- [ ] Non-negotiables still true
- [ ] Docs updated if behavior changed
