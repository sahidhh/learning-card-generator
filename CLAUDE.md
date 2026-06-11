# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

**Hub** — a mobile-first Next.js (App Router, TypeScript) "control center" hosting personal
mini-apps. Live today: **Learning Cards** (`/cards`), which renders JSON feeds of bite-sized
learning cards as a scroll/swipe deck. Planned: an expense tracker (`/expenses`, disabled
tile) and more.

The original single-file vanilla version lives untouched in `legacy/index.html` as a
reference — do not edit it; new work happens in the Next.js app.

The companion `learning-cards` Claude Code skill (which *generates* the JSON feeds the
cards app consumes) is installed at the user level in `~/.claude/skills/learning-cards/SKILL.md`.

## Running / developing

- `npm run dev` — local dev at http://localhost:3000. `npm run build` — production build.
- **Supabase is optional.** Without `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  in `.env.local`, the app runs open: no login, feeds render/export but can't be saved
  (middleware and save UI degrade gracefully). With them set, `middleware.ts` gates every
  route behind `/login` (email+password, single user). DB schema: `supabase/schema.sql`.
- **AI generation is optional.** Without `OPENROUTER_API_KEY` in `.env.local`, the
  "Generate with AI" action shows a configuration error; everything else works. Optional
  `OPENROUTER_MODEL` overrides the default free model (`deepseek/deepseek-chat-v3-0324:free`).
- Deploys to Vercel; PWA manifest in `public/manifest.webmanifest`.

## The card feed JSON schema

The Next.js app (consumer, encoded in `lib/cards/schema.ts`) and the `learning-cards`
skill (producer) must stay in sync on this contract:

```json
{
  "topic": "Feed title",
  "subtitle": "Optional one-line hook",
  "mode": "Optional: eli9 | crash-course | expert | cheat-sheet | mastery | deep-dive | lite",
  "cards": [
    {
      "type": "hook | concept | analogy | fact | tip | caution | comparison | code | quiz | links | recap | diagram",
      "title": "Required",
      "body": "Required (1-3 short sentences)",
      "code": "Optional snippet",
      "lang": "Optional language for the snippet",
      "answer": "Required for quiz cards",
      "items": [{ "label": "...", "note": "...", "url": "optional" }]
    }
  ]
}
```

Runtime validation is deliberately lenient (only `cards` non-empty is enforced; unknown
types fall back to concept styling, unrecognized/missing `mode` falls back to default
styling/density), matching the legacy app.

`lang` is context-dependent: on `code` cards it's the snippet's language (e.g. `python`,
`bash`, `text`); on `diagram` cards it selects the render sub-style (`flow` | `chart`,
default `flow`).

### Generation modes

`mode` is an optional top-level field that adjusts both generation depth/tone (for the
`learning-cards` skill) and visual presentation (accent badge + density in the app).
Colors/icons/density live in `lib/cards/modes.ts` (the consumer-side source of truth) —
update both that file and this table together, then sync the guidance column into
`~/.claude/skills/learning-cards/SKILL.md`.

| `mode` value | Label | Card count | Body length | Tone / generation guidance |
|---|---|---|---|---|
| `eli9` | ELI9 | 8-14 | 1-2 short sentences | Simple words, short sentences, analogy-heavy, playful, no jargon |
| `crash-course` | Crash Course | 10-16 | 1-3 sentences | Hits the highlights fast, light on theory, practical framing |
| `expert` | Expert | 12-20 | 2-4 sentences | Technical depth, precise terminology, edge cases and trade-offs |
| `cheat-sheet` | Cheat Sheet | 10-20 | 1 terse fragment | Reference/lookup format — commands, syntax, minimal prose |
| `mastery` | Mastery | 16-24 | 3-5 sentences | Comprehensive, multi-angle, more comparison/code/caution cards |
| `deep-dive` | Deep Dive | 14-20 | 2-4 sentences | Detailed, structured explanation; weaves in 1-3 `diagram` cards (flow or chart) at key conceptual turning points — process flows, comparisons, data relationships. Diagrams stay occasional (1-3 per feed), not dominant |
| `lite` | Lite | 6-10 | 1 sentence | Bare essentials only, fewest cards, shortest bodies |

If `mode` is omitted or unrecognized, the app shows no badge and uses default density
(backward compatible with feeds created before this field existed).

## Architecture

- `app/` — routes: `/` dashboard (tile grid from `lib/apps-registry.ts`), `/login`,
  `/cards` (saved-feed list + paste entry), `/cards/[feedId]` (viewer for a saved feed).
- `lib/cards/registry.ts` — `COLOR` / `ICON` / `LABEL` maps per card type. **When adding a
  new card type, update all three plus the schema/table in
  `~/.claude/skills/learning-cards/SKILL.md`.**
- `lib/cards/modes.ts` — `MODE` map of generation-mode metadata (color, icon, density,
  generation guidance) per `mode` value, plus `modeMeta()`/`modeVars()` helpers. Mirrors
  `registry.ts` for card types — see the "Generation modes" table above.
- `lib/cards/parse.ts` — `parseFeed()`: strips code fences/surrounding prose from pasted
  text, parses, validates against `lib/cards/schema.ts` (zod).
- `lib/cards/exports.ts` — PNG (`html2canvas`), PDF (`jsPDF`, hand-drawn dark document,
  `pdfSafe()` folds unrenderable unicode to ASCII), Markdown, and ZIP (`jszip`) exports.
  Libraries are `await import()`ed on first use.
- `lib/cards/feeds.ts` — Supabase CRUD for the `feeds` table (RLS per user).
- `components/cards/CardViewer.tsx` — the viewer: Feed/Deck mode toggle (Deck = CSS
  scroll-snap), scroll-driven ambient color + progress bar + counter (imperative via refs),
  ⋯ menu (paste/example/AI generate/save/exports). `Card.tsx` renders each type; fade-in
  handled by `useInView.ts`.
- `components/cards/ChatSheet.tsx` + `app/api/generate-cards/route.ts` — "Generate with
  AI": posts a topic + optional `mode` (chip picker, see "Generation modes") to the route,
  which calls OpenRouter with a system prompt describing the schema (adjusted per-mode for
  card count/body length/tone) and returns raw text; the client validates it with
  `parseFeed()`, same as pasted JSON.
- `components/shell/` — `BottomNav`, `ToastProvider` (`useToast()`), `SignOutButton`.
- All visual styling lives in `styles/globals.css` (design tokens + card CSS ported
  verbatim from the legacy app — preserve its look when editing).

## Adding a new mini-app

- JS/TS: new route group under `app/<name>/`, register a tile in `lib/apps-registry.ts`.
- Python/external: deploy separately (Railway/Fly), point its registry `href` at the URL;
  share the same Supabase project for data and verify the Supabase JWT in the service.
