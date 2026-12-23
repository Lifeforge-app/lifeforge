---
name: write-changelog
description: >
  Use when writing, editing, or reviewing LifeForge weekly changelog entries in
  docs/src/contents/04.progress/versions/<year>/<week>.mdx. Triggers on
  "write changelog for wXX", "add to changelog", "26wXX", "mention this commit
  in changelog", "add changelog entry", "add demo/screenshot to changelog",
  "commit ... and add changelog". Covers grouping commits, entry style, live
  demos, screenshots, code snippets, validation, and docs build checks.
---

# Writing LifeForge changelog entries

Changelog entries are hand-written MDX files under:

```text
docs/src/contents/04.progress/versions/<year>/<week>.mdx
```

Weeks are two digits (`43.mdx`, `52.mdx`). Do not write a file until checking
whether it exists.

## 1. Collect the commits for the week

Weeks are **Sunday-start** dayjs `weekOfYear` weeks. Examples for 2026:
26w44 = Oct 25–31, 26w45 = Nov 1–7, 26w40 = Sep 27–Oct 3, 26w39 = Sep 20–26.

Filter by **author date**, not commit date. Parts of this repo were rebased and
have rewritten commit dates, so `git log --since/--until` can pull in months of
old history. List with author dates and filter:

```sh
git log main --format="%H|%ad|%cd|%s" --date=format:"%Y-%m-%d %H:%M" |
  awk -F'|' '$2 >= "2026-10-18" && $2 < "2026-10-25"'
```

Use the printed full hashes. Check for merge commits and PR branches:
`gh pr list --repo Lifeforge-app/lifeforge --state merged --limit 30 --json number,title,mergedAt`
or inspect merge parents with `git log --no-merges <merge>^1..<merge>^2`.

If the week has no commits, write exactly:

```mdx
No updates were made in 26wXX.
```

If a week is aggregated into another week (usually due to major refactoring),
write only a notice in the earlier week and merge its entries into the target
week:

```mdx
Changes are aggregated into 26w41 due to major refactoring.
```

## 2. Write the entries

Standard imports:

```mdx
import Commit from '@/components/progress/Commit.astro';
import PR from '@/components/progress/PR.astro';
```

Bullet format:

```mdx
- <Commit hash="<full 40-char hash>" />: Result-oriented description.

- <Commit hash="<hash1>" />, <Commit hash="<hash2>" />: Combined outcome.
```

Rules learned from the user:

- **Result-oriented tone.** Describe what changed for the user/system, not the
  implementation steps. No "Added X, then moved it to Y" — state the end result.
- **Combine related commits** into one bullet, with all hashes comma-separated
  and one concise outcome.
- **Large/multi-commit features use the PR chip** instead of listing every
  commit. Look up the PR and write `<PR number={148} />: Outcome...`.
- **Categorize by section:**

  | Heading | For |
  |---|---|
  | `### ✨ Features` | User-facing features |
  | `### 🏗️ Infrastructure & Technical Improvements` | Backend/API, migrations, build, tooling, internal architecture. Backend features like AI providers, media APIs, and rate limiting belong here. |
  | `### 🎨 UI Components & Design System` | UI library components, props, tokens, layout helpers, component-level behavior |
  | `### 🐛 Bug Fixes & Chores` | Anything titled `fix`, UI bug fixes, cleanup, config/lint fixes |
  | `### 📖 Documentation & Tooling` | Docs/instruction changes and scripts |

- **UI-related changes belong in UI Components**, even if the commit says
  `feat`. If something is just an internal SDK/API helper with no visual change,
  either omit it or explicitly say "(internal change with no visual changes)".
- **All fix commits go under Bug Fixes & Chores**, including UI fixes.
- **Do not mention trivial chores** like lockfile updates, `.gitignore`, or
  removing unused debug logs unless the user asks. Combine minor doc/instruction
  commits into one bullet.
- **Combine temporary/overridden steps.** If a feature was added then moved or
  rolled back, mention the eventual outcome and link the rollback commit if
  relevant.
- **Be accurate.** Read the commit diff when the message is vague or could
  mislead (`git show <hash>`). Mention the cause when it clarifies a fix.
- **Preserve user edits.** Always re-read the file before editing; the user may
  have changed wording or tone. Work with their latest text.
- For a fix that removed something the user calls out as a bad decision, note
  the decision and the rollback commit.

## 3. Verify against the commit range

Every non-trivial commit in the week should be referenced (unless intentionally
skipped as lockfile/gitignore/chore). Check both directions:

```sh
# all full hashes must be valid commits
git cat-file -e "<hash>^{commit}"

# every commit in week author-date range should appear in the file
git log main --format="%H|%ad" --date=format:"%Y-%m-%d" |
  awk -F'|' '$2 >= "2026-10-18" && $2 < "2026-10-25" {print $1}' |
  while read h; do rg -q "$h" docs/src/contents/04.progress/versions/2026/43.mdx || echo "MISSING $h"; done
```

## 4. Live demos

Use interactive React islands for component changes when the user asks for a
demo. Put them in:

```text
docs/src/components/progress/<Name>Demo.tsx
```

Conventions:

- Import UI components from `@lifeforge/ui`. Use UI primitives (`Box`, `Flex`,
  `Text`, `Card`, `Button`, `Listbox`, `Checkbox`, etc.). **Never use Tailwind.**
- Use `client:load` for simple demos. Use `client:only="react"` when the demo
  touches `document`/portals immediately (e.g. Tooltip, ContextMenu/FAB, dropdown
  portals).
- Components needing modals (`ColorInput`, `DateInput`, `SliderInput`, etc.)
  must wrap content in `<ModalProvider>` + `<ModalManager />`.
- Components using `useNuqsOrBasicState`/`createViewMode` also call nuqs hooks,
  so wrap the demo in `<NuqsAdapter>` from `nuqs/adapters/react` (docs has no
  global NuqsAdapter).
- Embed under the relevant bullet:

  ```mdx
  <Box my="md" px="md">
    <Demo client:load />
  </Box>
  ```

  Center/limit width when appropriate (`maxWidth: '24rem'`, `'28rem'`); make
  listbox/input demos full width or wider only when asked.
- For demos with interactive controls, add a top note:

  ```mdx
  <Alert type="note">
    This demo is interactive. Select a color to compare the before and after
    palettes.
  </Alert>
  ```

- Keep demos responsive (e.g. wrap palette tiles, flex-wrap image rows).
- Add a short usage code snippet below the demo when asked. Use ````ts` or
  ````tsx` fences, with inline comments for clarity. Remove the live demo if
  the user asks to keep only the snippet.

## 5. Screenshots

Changelog screenshots are hosted in the local sibling repo:

```text
../lifeforge-changelog-media
```

Workflow:

1. Convert the provided image with `cwebp -quiet -q 85 <source> -o <name>.webp`.
   Naming is `YYwWW-N.webp` (e.g. `26w52-2.webp`, `26w40-1.webp`), incrementing
   `N` within the week.
2. Commit and push in the media repo:

   ```sh
   cd ../lifeforge-changelog-media
   git add <file>.webp
   git commit -m "Add 26wXX <description> screenshot"
   git push
   ```

3. Embed with the `Image` primitive from `@lifeforge/ui`:

   ```mdx
   import { Image } from '@lifeforge/ui';

   <Image
     alt="Description"
     aspectRatio="<real width> / <real height>"
     fit="contain"
     my="md"
     r="lg"
     shadow
     src="https://raw.githubusercontent.com/LifeForge-app/lifeforge-docs-media/main/26wXX-N.webp"
     width="100%"
   />
   ```

   Use `magick identify` to get real dimensions. For tall images constrain via
   `style={{ marginInline: 'auto', maxWidth: '100%', width: '32rem' }}` (match
   sizes between screenshots in the same week when the user asks). Raw URL base:
   `https://raw.githubusercontent.com/LifeForge-app/lifeforge-docs-media/main/`.

## 6. Verify

Always build the docs after edits:

```sh
pnpm --filter lifeforge-docs build
```

Fix any MDX/build errors before reporting. Do not run ESLint or Prettier.

## 7. Git workflow

- Docs files live on the `docs/docs-update` branch. Do **not** commit unless the
  user asks.
- Non-docs code changes (e.g. UI fixes, CLI changes, locale repos) go to `main`
  (or their own repos) first. Standard flow when asked to commit code + changelog:
  1. Stash only docs changes if needed, switch to `main`, commit code, push.
  2. Switch back to `docs/docs-update`, rebase onto `main`, restore docs changes.
  3. Add the changelog entry in the relevant week (usually the current week).
  4. Build docs.
