# Hub

Personal control center — a mobile-first Next.js app that hosts mini-apps:

- **Learning Cards** (`/cards`) — paste a JSON feed from the `learning-cards` Claude Code
  skill, generate one with AI, or scroll/swipe through a saved one; save feeds to your
  library; export PNG / PDF / MD / ZIP.
- **Expenses** — coming soon (bank statement CSV/Excel → graphs).

The original single-file version of Learning Cards lives untouched in
[`legacy/index.html`](legacy/index.html).

## Run locally

```bash
npm install
npm run dev
```

Without Supabase configured the app runs open: no login, feeds render and export but
can't be saved.

## Enable persistence (Supabase)

1. Create a free project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor.
3. Create your user: Dashboard → Authentication → Users → **Add user** (email + password),
   then disable public sign-ups under Authentication → Sign In / Up.
4. Copy `.env.example` to `.env.local` and fill in the project URL + anon key
   (Project Settings → API).

With env vars present, middleware protects every route behind `/login`.

## Enable AI card generation (OpenRouter)

1. Create a free account at [openrouter.ai](https://openrouter.ai) and generate an API
   key (Settings → Keys).
2. Add to `.env.local`:
   ```
   OPENROUTER_API_KEY=sk-or-...
   ```
3. `OPENROUTER_MODEL` is optional and defaults to a free model
   (`deepseek/deepseek-chat-v3-0324:free`). Other free options include
   `meta-llama/llama-3.3-70b-instruct:free` and `google/gemini-2.0-flash-exp:free`.

Without `OPENROUTER_API_KEY`, the "Generate with AI" button shows a configuration
error but the rest of the app works normally.

## Deploy (Vercel)

1. Push this repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new) (defaults are fine).
3. Add the two `NEXT_PUBLIC_SUPABASE_*` env vars in the Vercel project settings.
4. Open the deployed URL on your phone → share menu → **Add to Home Screen** (it's a PWA).

## Adding a new mini-app

- **JS/TS app:** add a route group under `app/<name>/` and register it in
  [`lib/apps-registry.ts`](lib/apps-registry.ts).
- **Python (or any external) app:** deploy it anywhere (Railway/Fly/Render), point its
  registry entry's `href` at the deployed URL. Share the same Supabase project for data,
  and verify the Supabase JWT in the service if it needs auth.
