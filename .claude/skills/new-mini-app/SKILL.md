---
name: new-mini-app
description: Scaffold a new mini-app tile in the Hub (in-repo Next.js route, or an externally-deployed service). Use when the user wants to add a new app to the dashboard grid, like the planned expenses tracker.
---

# Add a new mini-app to the Hub

The Hub is a tile grid (`lib/apps-registry.ts`) pointing either at an in-repo
Next.js route or an external URL. Pick the right shape before writing code.

## 1. Decide: in-repo or external

- **In-repo (JS/TS)** — pick this when the app is primarily UI/data work that
  fits Next.js + Supabase, like Learning Cards itself. Use the disabled
  `expenses` entry in `lib/apps-registry.ts` as the template for a
  not-yet-built tile.
- **External (Python or other)** — pick this when the app needs a stack that
  doesn't belong in this Next.js repo (e.g. a Python data-processing service).
  Deploy it separately (Railway/Fly), point the tile's `href` at its public
  URL, and have that service verify the same Supabase JWT so auth stays
  consistent across the Hub.

Ask the user if it's ambiguous — don't assume in-repo by default just because
this is a JS/TS repo.

## 2. In-repo route

1. Create `app/<name>/` (route group) with its own `page.tsx`.
2. If it needs auth-gated data, follow the existing Supabase pattern used by
   `/cards` (RLS per user, same client setup) — don't invent a second auth
   scheme. `middleware.ts` already gates every route behind `/login` when
   Supabase env vars are set; a new route needs no extra wiring for that.
3. Register a tile in `lib/apps-registry.ts`: `id`, `name`, `desc`, `href:
   "/<name>"`, `color`, 24x24 stroke-style `icon` SVG (match the existing
   icons' style), `enabled: true`.
4. If the app is being scaffolded ahead of implementation (like `expenses`
   today), add the tile with `enabled: false` instead of a half-built route.

## 3. External service

1. Register the tile in `lib/apps-registry.ts` with `href` as the full
   deployed URL and `enabled` reflecting whether it's actually live yet.
2. Confirm the external service validates the Supabase JWT the same way the
   Hub issues it, so the user isn't asked to log in twice.
3. This repo's job stops at the tile + URL — don't try to scaffold the
   external service's own codebase from here unless the user explicitly asks.

## Don't

- Don't invent a second design system — reuse tokens from `styles/globals.css`.
- Don't wire a new route around `middleware.ts`'s auth gate; extend the
  existing pattern instead of bypassing it.
- Don't touch `legacy/index.html` — it's a frozen reference, not live code.

## Done when

- Tile appears on `/` and links to the right place (route or external URL).
- Auth behavior matches the rest of the Hub (gated if Supabase is configured,
  open if not).
- `npm run build` passes.
