import { z } from "zod";

// The feed contract shared with the learning-cards skill (see CLAUDE.md).
// Deliberately lenient beyond "cards exists and is non-empty" — unknown types
// fall back to concept styling at render time, matching the legacy app.

export const linkItemSchema = z.looseObject({
  label: z.string(),
  note: z.string().optional(),
  url: z.string().optional(),
});

export const cardSchema = z.looseObject({
  type: z.string().optional(),
  title: z.string().optional(),
  body: z.string().optional(),
  code: z.string().optional(),
  lang: z.string().optional(),
  answer: z.string().optional(),
  items: z.array(linkItemSchema).optional(),
});

export const feedSchema = z.looseObject({
  topic: z.string().optional(),
  subtitle: z.string().optional(),
  mode: z.string().optional(),
  cards: z.array(cardSchema).min(1),
});

export type LinkItem = z.infer<typeof linkItemSchema>;
export type CardData = z.infer<typeof cardSchema>;
export type Feed = z.infer<typeof feedSchema>;

// Generation modes — see lib/cards/modes.ts for metadata (color, icon, density,
// generation guidance) and CLAUDE.md for the full producer/consumer contract.
export const MODE_IDS = ["eli9", "crash-course", "expert", "cheat-sheet", "mastery", "deep-dive", "lite"] as const;
export type ModeId = typeof MODE_IDS[number];
