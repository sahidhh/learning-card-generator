import { NextResponse } from "next/server";
import { MODE } from "@/lib/cards/modes";
import { MODE_IDS, type ModeId } from "@/lib/cards/schema";

const DEFAULT_MODEL = "deepseek/deepseek-chat-v3-0324:free";

function buildSystemPrompt(mode?: ModeId): string {
  const meta = mode ? MODE[mode] : undefined;
  const cardCount = meta
    ? `${meta.guidance.cardCountRange[0]}-${meta.guidance.cardCountRange[1]}`
    : "8-14";
  const bodyLength = meta?.guidance.bodyLength || "1-3 short, concrete sentences";
  const modeField = meta ? `\n  "mode": "${meta.id}",` : "";
  const toneNote = meta
    ? `\n\nGeneration mode: "${meta.label}" (${meta.description}). Tone: ${meta.guidance.tone}.`
    : "";

  return `You generate "learning card feed" JSON for a flashcard-style learning app.

Output ONLY a single JSON object — no prose, no markdown code fences, no explanation.

Shape:
{
  "topic": "Short feed title",
  "subtitle": "One-line hook/tagline",${modeField}
  "cards": [ ... ${cardCount} card objects ... ]
}

Each card has "type" plus "title" and "body" (body = ${bodyLength}).
Card types — use a healthy mix, not just concept/fact:
- "hook": an attention-grabbing opener — why this topic matters. Usually the first card.
- "concept": explains a core idea or term.
- "analogy": "this is like X" — makes an idea concrete via comparison.
- "fact": a surprising or notable fact.
- "tip": practical advice or a best practice.
- "caution": a pitfall, gotcha, or common mistake.
- "comparison": contrasts two related things ("A vs B").
- "code": a short code/command snippet illustrating the idea. Add "code" (the snippet)
  and "lang" (e.g. "python", "bash", "text") alongside title/body.
- "quiz": a question that tests understanding. MUST include "answer" (the explanation/answer
  text) in addition to title/body (body = the question).
- "links": a "go deeper" card. Instead of body, include "items": an array of
  { "label": "...", "note": "optional one-line description", "url": "optional URL" }.
- "diagram": a lightweight visual — vertical step list or bar chart. Include
  "items": an array of { "label": "...", "note": "..." } (3-6 entries) and
  "lang": "flow" (ordered steps — note = optional detail) or "chart"
  (categories — note = a short string with a leading number, e.g. "120ms",
  auto-scaled into bars). Use occasionally (1-3 per feed) for processes,
  sequences, or magnitude comparisons.
- "recap": a closing summary card, body recaps the whole topic in a few sentences. Usually last.

Rules:
- ${cardCount} cards total, ordered to read well front-to-back (hook first, recap last).
- Include at least one "quiz" card (with "answer") and one "links" card with "items".
- Keep "body" to ${bodyLength} — no fluff.
- Only include "code"/"lang" on "code" cards, only "answer" on "quiz" cards, only
  "items" on "links"/"recap"/"diagram" cards.${toneNote}
- Your entire response must be parseable as a single JSON object.`;
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI generation isn't configured — set OPENROUTER_API_KEY." },
      { status: 500 },
    );
  }

  let prompt: string;
  let mode: ModeId | undefined;
  try {
    const body = await request.json();
    prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
    mode = MODE_IDS.includes(body?.mode) ? (body.mode as ModeId) : undefined;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (!prompt) {
    return NextResponse.json({ error: "Tell me what topic to generate cards for." }, { status: 400 });
  }

  const model = process.env.OPENROUTER_MODEL || DEFAULT_MODEL;

  let res: Response;
  try {
    res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: buildSystemPrompt(mode) },
          { role: "user", content: `Generate a learning card feed about: ${prompt}` },
        ],
      }),
    });
  } catch {
    return NextResponse.json({ error: "Couldn't reach OpenRouter — check your connection." }, { status: 502 });
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    return NextResponse.json(
      { error: `OpenRouter error (${res.status}): ${detail.slice(0, 300) || res.statusText}` },
      { status: 502 },
    );
  }

  const json = await res.json().catch(() => null);
  const text = json?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) {
    return NextResponse.json({ error: "OpenRouter returned an empty response." }, { status: 502 });
  }

  return NextResponse.json({ text });
}
