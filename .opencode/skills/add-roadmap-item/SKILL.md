---
name: add-roadmap-item
description: >
  Use when adding, moving, rewording, or removing an item on the LifeForge
  roadmap page (docs/src/contents/04.progress/02.roadmap.mdx). Triggers on "add
  to the roadmap", "new roadmap idea", "put this in <lane>", "move this card",
  or "build the roadmap". Covers lane selection, module labels, the RoadmapItem
  component, copy style, and build verification. Do NOT use for the changelog or
  for documenting a shipped feature.
---

# Adding items to the docs roadmap

The roadmap is one hand-authored MDX file:

```text
docs/src/contents/04.progress/02.roadmap.mdx
```

It is not generated from GitHub, milestone dates, or issue titles. Every card is
written by hand and lives only in that file, so updating it means editing it.

## Scope checks

1. The request is about direction of travel, not something already shipped. If it
   shipped, it belongs in the changelog (`.mdx` under `04.progress/versions/`).
2. You know **what** the feature is and **why** it exists. If either is unclear,
   ask before writing copy. Do not invent mechanism.
3. Check the codebase when the card claims something exists or is missing:
   `rg -n -i "<feature>" apps packages docs/src/contents/04.progress/versions`.

## Lanes

The page has five lanes, each a `<section id>` with a heading, a one-line intro,
and a `<Box height="1em" />` spacer. Order on the page:

| Heading | `id` | What goes here |
|---|---|---|
| Brain Cells Currently Burning | `in-progress` | Actively being worked on right now |
| Big Brain, But Later | `planned` | Committed / fairly certain, not started |
| God-tier Big Brain | `god-tier-big-brain` | Ambitious, fun, may never happen |
| Big-Brain Module Ideas | `big-brain-module-ideas` | Modules that do not exist yet |
| Existing Module Upgrades | `module-enhancements` | Features for modules that already ship |
| Influencing the Roadmap | `influencing` | Static prose, no cards |

Choosing a lane:

1. Is it a **new module**? `big-brain-module-ideas`.
2. Is it a **feature of a module that exists**? `module-enhancements`.
3. Is it **platform-wide** (UI library, docs, auth, server)? `planned`, unless it is
   wild enough to be `god-tier-big-brain`.
4. Is someone **building it now**? `in-progress`.
5. When genuinely torn between `planned` and `god-tier-big-brain`, ask. Do not
   silently pick.

`god-tier-big-brain` also accepts a single new-module card (e.g. Start page) when
the idea is a fun side quest rather than a serious module.

## Card format

Every card is the `RoadmapItem` component:

```mdx
<RoadmapItem title="Setup wizard">
Skip the env files: open LifeForge for the first time and get walked through the
database, the admin account, the master key and the optional extras.
</RoadmapItem>
```

Props (see `docs/src/components/progress/RoadmapItem.astro`):

| Prop | Required | Meaning |
|---|---|---|
| `title` | yes | Card heading, sentence case, no trailing period |
| `module` | no | Muted prefix rendered as `Module: Title` |

The slot is the description. It renders inside a `Card bg={surface.light}`; do not
add your own wrapper elements.

### Module label rules

- **New module**: `module="New Module"`, and the title should be the module name
  (`Pastebin`, not `Pastebin module`), because the prefix already says "module".
- **Existing module**: `module="Calendar"`, using the module's real display name
  (`Todo List`, `Moment Vault`, `Passwords`, not "Vault").
- **Platform / docs / server work**: omit `module` entirely.
- One module prefix per card. If an idea spans modules, it is a platform card.

### Existing Module Upgrades lane

This lane carries a note, and the note stays:

```mdx
<Alert type="note">
This lane only covers modules maintained officially by the LifeForge team.
Community modules are welcome to keep their own roadmap, and nothing here is a
promise about them.
</Alert>
```

Order cards within the lane **grouped by module**, in the order modules appear:
Personalization, Passwords, Moment Vault, Calendar, Todo List, Dashboard, Wallet,
Music, Codetime. Keep two cards for the same module adjacent.

## Copy rules

- **One to two sentences.** Lead with what the feature does, then why it matters.
- **Playful, first person, specific.** The page's voice is "I", with jokes and
  honest caveats. Match it; do not write marketing copy.
- **No em dashes.** The author dislikes them. Use a colon, a comma, a period, or
  parentheses. This applies to every card you touch.
- **No dates, versions, or quarters.** The page deliberately avoids them; the
  changelog is the record of what shipped.
- **No status chips or difficulty labels.** The lane already states commitment.
- **Do not overpromise mechanism.** If the library or API does not exist, phrase it
  as intent ("a likely tool", "when the module lands") rather than fact.
- Leave existing section intros and the `Alert` at the top of the page alone unless
  asked.

## Adding a card

1. Pick the lane.
2. Insert the card at the end of that lane, or next to sibling cards for the same
   module in `module-enhancements`.
3. Keep the blank-line pattern: one blank line between sibling cards.
4. Build and verify (see below).

## Adding a lane

Only when asked. A lane is:

```mdx
<section id="kebab-case-id">
## Title Case Heading

One playful sentence describing what this lane means.
<Box height="1em" />

<RoadmapItem title="...">...</RoadmapItem>

</section>
```

Place it before `<section id="influencing">`. The `id` feeds the right sidebar
anchors, so keep it lowercase and hyphenated.

## Build and verify

The page is inside the docs Astro site, so it must be built through the package
script:

```bash
pnpm --filter lifeforge-docs build
```

Never run ESLint or Prettier (repo rule). Then confirm the card actually rendered:

```bash
python3 - <<'PY'
import re
from pathlib import Path
h = Path('docs/dist/progress/roadmap.html').read_text()
m = re.search(r'>(New Module: )</span>(Your title)', h)
print(m.group(1) + m.group(2) if m else 'missing')
PY
```

Check that the card sits in the intended lane by comparing offsets with the
section ids in the built HTML. A card can be present and still be in the wrong
lane.

## Pitfalls

- Writing `title="Pastebin module"` together with `module="New Module"` produces
  "New Module: Pastebin module". Drop the suffix from the title.
- Adding a description as raw HTML or extra wrappers breaks the card layout; the
  slot is plain MDX text.
- Copying a card from another lane and leaving the old `module` label behind.
- Moving a card and leaving a stray blank line that collapses into a double gap;
  keep exactly one blank line between blocks.
