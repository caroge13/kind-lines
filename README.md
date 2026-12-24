# Kind Lines

A cozy friend-group meadow where small acts of kindness deepen a shared path.

## Current status

Milestones 1–6 add guest onboarding, shared meadows, invite links, friend notes, a living desire path, and a seed shop for placing garden decorations. Run the Milestone 6 SQL migration before using the shop on a live project.

Development path preview: `http://localhost:5173/?pathPreview=1`.

## Setup

1. Follow `SUPABASE_SETUP.md`.
2. Copy `.env.example` to `.env`.
3. Set `VITE_SUPABASE_URL` to the Project URL (`https://your-project.supabase.co`), not a `/rest/v1` REST URL.
4. Set `VITE_SUPABASE_ANON_KEY` to the anon / public key.
5. Install and run:

```bash
npm install
npm run dev
```

## Architecture

- `src/pages` — onboarding, world entry, and meadow composition
- `src/session` — guest session bootstrap
- `src/services` — Supabase RPC calls
- `src/components/chrome` — header, CTA, modal, notes, invite, settings
- `src/scene` — meadow, path, avatars, decorations, camera/pan
- `src/data` — types, placement, path derivation, seed formula
- `src/assets` — original art
- `src/assets/library` — extracted reusable sprites
- `supabase/migrations` — schema, RLS, and secure functions

See `PROJECT_SPEC.md`, `DESIGN_SPEC.md`, and `PROGRESS.md` for product and visual decisions.

## Asset extraction

Original sheets are preserved. To rebuild the sprite library:

```bash
python -m pip install pillow
python scripts/extract_sprites.py
python scripts/make_path_textures.py
```
