import { feedSchema, type Feed } from "./schema";

// Accepts raw pasted text: strips ```json fences and any leading/trailing
// prose around the outermost {...}, then parses and validates.
export function parseFeed(raw: string): Feed {
  if (!raw || !raw.trim()) throw new Error("Nothing to render — paste a card feed first.");
  let t = raw.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  if (t[0] !== "{") {
    const i = t.indexOf("{"), j = t.lastIndexOf("}");
    if (i >= 0 && j > i) t = t.slice(i, j + 1);
  }
  let obj: unknown;
  try {
    obj = JSON.parse(t);
  } catch {
    throw new Error("That's not valid JSON. Check for a missing comma or quote near where it cut off.");
  }
  const res = feedSchema.safeParse(obj);
  if (!res.success) throw new Error('JSON parsed, but there\'s no "cards" array with anything in it.');
  return res.data;
}
