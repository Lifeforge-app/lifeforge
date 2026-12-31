---
name: module-readme
description: >
  Use when creating or updating a LifeForge module's landing-page README,
  capturing its screenshots, or finalizing its public module repo. Triggers on
  "add a readme for <module>", "write module readme", "module landing page",
  "retake the readme screenshot", "trim the readme badges", or "finish the
  module repo". Covers the responsive README template, docs theme color,
  screenshot capture with real or dummy data, per-module commits/pushes,
  GitHub description/topics, and MIT module licensing. Do NOT use for the
  LifeForge root README or docs site pages.
---

# LifeForge module landing-page README

Build the full public-facing README for a module in `modules/<owner>--<module>/`.
The finished README is a landing page: centered hero, highlights, features,
screenshots, and links.

## Ground rules

- **Each module is its own Git repo** (nested `.git` inside `modules/<module>/`).
  The root monorepo ignores `modules/*`. Commit and push inside the module repo,
  not the root repo.
- **Never stage unrelated work.** Check `git -C modules/<module> status --short`
  first; leave pre-existing modifications (for example `client/src/utils/mcAssets.ts`)
  untouched.
- **English only** unless asked otherwise. Mention the supported UI languages.
- **Facts only.** Derive features from `package.json`, `locales/en.json`,
  client components/modals, server routes, and `manifest.ts`. Do not advertise
  unused locale strings.
- Use the existing `module-screenshots` skill for the Chrome/CDP mechanics.

## 1. Gather module facts

Read these first:

- `package.json`: `displayName`, `description` (tagline), `version`,
  `lifeforge.icon`, `lifeforge.category`, `repository.url`, `license`,
  `lifeforge.APIKeyAccess`.
- `client/manifest.ts` and `client/src/index.tsx` (routes/modals).
- `client/src/components/**`, `client/src/views/**`, `client/src/share/**`.
- `locales/en.json` and other locale files (list supported languages).
- `server/routes/**` and `server/schema.drizzle.ts`.

Feature claims must match implemented UI/server behavior. If a locale key exists
but is unused, don't claim the feature.

## 2. README structure

Use `.opencode/skills/module-readme/template.md` as the starting point.

1. **Centered hero** (`<div align="center">`)
   - Iconify icon from `lifeforge.icon`: change `:` to `/`, e.g.
     `tabler:movie` → `https://api.iconify.design/tabler/movie.svg?color=%23A9D066`.
   - `<h1>` = `displayName`; tagline = `description`.
   - **Only two badges**: Category and I18N. Remove LifeForge/TMDB/encryption/
     format badges. Badge colors: `A9D066`, `labelColor=181818`, `for-the-badge`.
   - Anchor nav: Highlights · Features · Screenshots · Good to know.
2. **Hero screenshot** full width (`width="100%"`).
3. **Highlights**: four stacked `###` sections with emoji, no tables.
4. **Features**: grouped `###` sections with bullets.
5. **Screenshots**: stacked centered blocks with captions.
6. **Good to know**: API keys, storage, safety caveats, formats.
7. **Links**: LifeForge, docs, module repository, footer line.

### Responsive rules

- **Never use multi-column HTML tables** (`<table><td width="50%">`) for
  highlights or screenshots — GitHub does not collapse them on mobile.
- Stack highlights as headings.
- Stack screenshots as separate centered blocks:

```html
<p align="center">
  <img src="screenshots/viewer.png" alt="..." width="100%" />
  <br />
  <sub><strong>Label</strong> — short caption</sub>
</p>
```

### Theme color

Use the **docs theme color `#A9D066`** — not the old lime `#cddc39`. For badges
use `A9D066`, for Iconify use `%23A9D066`.

## 3. Screenshots

Follow the `module-screenshots` skill. Practical notes from this workflow:

- Start the web client with `pnpm --filter @lifeforge/client dev` and the API
  with `pnpm --filter @lifeforge/server dev` when the user says the server is
  stopped. Check ports 5173/3636 with `lsof`.
- Launch Chrome with the existing temp profile
  `<temp>/chrome-shots` and `--remote-debugging-port=19222`; ask the user to
  log in in that window when the session expires. For locked vaults, ask the
  user to enter the password after capturing the lock screen.
- The canonical module route can contain triple underscores, e.g.
  `/melvinchia3636___mc_schematic_storage`. If unsure, click the sidebar module
  item instead of guessing the URL.
- Capture full display (3420×2224), collapse the sidebar first, then crop the
  rail: `magick raw.png -crop +160+0 +repage screenshots/name.png`.
- Verify each image visually (no stray toasts, modals closed/open as intended,
  theme color correct).
- Typical set: main view (hero) + 4 supporting shots such as secondary view,
  primary modal/viewer, checklist/materials, share dialog.

### Sensitive data (dummy DB)

When screenshots would expose real secrets/emails (e.g. Passwords), use a
temporary database and the classic dummy identity **John Doe**
(`john.doe@example.com`, username `johndoe`), not the user's account.

1. Stop the API on :3636.
2. Create a fresh DB and push schema:
   ```sh
   dropdb --if-exists lifeforge-passwords-demo
   createdb lifeforge-passwords-demo
   DATABASE_URL='postgresql://postgres:postgres@localhost:5432/lifeforge-passwords-demo' pnpm forge db push
   ```
3. Insert a dummy user with a known argon2 password hash (use `apps/api`'s
   `argon2` package via `pnpm --filter @lifeforge/server exec node -e ...`), or
   seed through the module's real crypto/API flow.
4. Run the API against the dummy DB:
   `DATABASE_URL='.../lifeforge-passwords-demo' pnpm --filter @lifeforge/server dev`
   (dotenv does not override an existing env var). The Vite client already
   points at port 3636.
5. Log in/unlock with the dummy credentials; capture.
6. Clean up: stop API/Vite/Chrome, `dropdb lifeforge-passwords-demo`, and remove
   temp seed scripts outside the repo. Never touch the real DB.

If the user says **"don't close the browser"**, leave Chrome (and its API/client
servers) running after capture.

### Retakes

- Re-capture the specific state requested (e.g. "use the first item"); if the
  subject changes, update the README `alt` text too.
- Overwrite the existing file in `screenshots/`, verify, commit, and push.

## 4. Commit & publish

1. Commit only README/screenshots/license changes inside each module repo:
   ```sh
   git -C modules/<module> add README.md screenshots/LICENSE package.json
   git -C modules/<module> commit -m "docs: add landing-page README with screenshots"
   git -C modules/<module> push origin main
   ```
   Keep pre-existing unstaged changes out of the commit.
2. **GitHub metadata** (optional finalization):
   - Description: use the package `description` tagline.
   - Topics: lowercase/hyphen; always include `lifeforge` and
     `lifeforge-module`, plus domain and stack tags (e.g. `tmdb`, `cinema`,
     `password-manager`, `minecraft`, `react`, `typescript`).
   - `gh repo edit <owner>/<repo> --description "..." --add-topic a,b,c`
   - Verify with `gh repo view <repo> --json description,repositoryTopics`.
3. **Module licensing**:
   - Module repos can be MIT: add standard MIT `LICENSE` (Copyright 2026 Melvin
     Chia) and `"license": "MIT"` in `package.json`.
   - Do not relicense `@lifeforge/*` core packages or copy core code into modules;
     the engine stays PolyForm Noncommercial.
   - Note third-party licenses (e.g. `block-model-renderer` MPL-2.0) and that
     bundled Minecraft assets are Mojang's content, not covered by MIT.
4. Pushing to the module repo may redirect old remotes; use the canonical
   repository URL from `package.json`.
