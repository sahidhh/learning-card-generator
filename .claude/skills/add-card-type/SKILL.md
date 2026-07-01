---
name: add-card-type
description: Add a new card type or generation mode to the Learning Cards app, keeping the schema, consumer-side registries, styling, and the producer-side learning-cards skill in sync. Use whenever the user wants a new card type (like "diagram") or a new mode (like "eli9").
---

# Add a card type or generation mode

The card feed JSON is a contract shared between this Next.js app (consumer)
and the `learning-cards` Claude Code skill at
`~/.claude/skills/learning-cards/SKILL.md` (producer). Every addition here
has a producer-side counterpart — don't stop at the app.

## Adding a new card **type** (e.g. a card shape like `diagram`)

Touch all of these together, never a subset:

1. `lib/cards/schema.ts` — if the type needs new fields beyond the existing
   generic ones (`title`, `body`, `code`, `lang`, `answer`, `items`), add them
   to `cardSchema` as `.optional()` (schema stays deliberately lenient —
   unknown/missing fields must not break rendering).
2. `lib/cards/registry.ts` — add an entry to **all three** maps: `COLOR`,
   `ICON` (24x24 stroke-style SVG path data), `LABEL`. The file's own header
   comment calls this out; don't add color without label or icon.
3. `components/cards/Card.tsx` — add rendering for the new type if it needs
   layout beyond the generic title/body/code presentation.
4. `styles/globals.css` — add any type-specific CSS, matching the existing
   card style tokens (don't introduce a new styling system).
5. `~/.claude/skills/learning-cards/SKILL.md` (**producer**, outside this
   repo) — add the type to its schema/table so the generator skill actually
   produces this type. If that file isn't reachable in this session, tell the
   user explicitly that this step is still needed.
6. Update the schema table in this repo's `CLAUDE.md` (the `type` enum
   description) to match.

## Adding a new generation **mode** (e.g. `eli9`, `mastery`)

1. `lib/cards/schema.ts` — add the mode id to the `MODE_IDS` tuple.
2. `lib/cards/modes.ts` — add a full `ModeMeta` entry: `id`, `label`,
   `description`, `color`, `icon`, `density` (`compact | default | spacious`),
   and `guidance` (`cardCountRange`, `bodyLength`, `tone`). The file header
   says this is the consumer-side counterpart to the CLAUDE.md contract —
   keep them word-for-word aligned.
3. `app/api/generate-cards/route.ts` — the system prompt sent to OpenRouter
   must honor the new mode's guidance (card count range, body length, tone)
   when `mode` is passed.
4. CLAUDE.md — add a row to the "Generation modes" table (mode value, label,
   card count, body length, tone/guidance) exactly matching `modes.ts`.
5. `~/.claude/skills/learning-cards/SKILL.md` (producer) — sync the same
   generation guidance so manually-authored feeds match what the API route
   would produce. Flag to the user if unreachable.

## Compatibility rule

Runtime validation stays lenient by design: unknown/missing `type` falls back
to concept styling, unknown/missing `mode` falls back to no badge + default
density. Never make `feedSchema`/`cardSchema` stricter in a way that would
reject feeds created before this change — only add new optional fields/enum
values.

## Done when

- New type/mode appears in every file listed above (not a subset).
- `npm run build` typechecks cleanly.
- CLAUDE.md's schema/table and `modes.ts`/`registry.ts` say the same thing.
- User has been told explicitly if the producer-side skill file was out of
  reach and still needs the same update.
