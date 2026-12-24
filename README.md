# Kind Lines

A cozy friend-group meadow where small acts of kindness deepen a shared path.

## Current status

Milestones 1–8 add guest onboarding, shared meadows, invite links, friend notes, a living desire path, a seed shop, meadow interactions, six playable avatars, and illustrated UI. The user confirmed that Milestone 8 works. Run the Milestone 6 and 7 SQL migrations before using the shop and reflection bonus on a live project.

Development path preview: `http://localhost:5173/?pathPreview=1`. That preview is omitted from production builds.

## Setup

1. Follow `SUPABASE_SETUP.md`.
2. Copy `.env.example` to `.env`.
3. Set `VITE_SUPABASE_URL` to the Project URL (`https://your-project.supabase.co`), not a `/rest/v1` REST URL.
4. Set `VITE_SUPABASE_ANON_KEY` to the anon / public key.
5. Install and run:

```bash
npm install
npm run dev
npm test
```

## Architecture

- `src/pages` — onboarding, world entry, and meadow composition
- `src/session` — guest session bootstrap
- `src/services` — Supabase RPC calls
- `src/components/chrome` — header, CTA, modal, notes, invite, How to Play, inventory
- `src/scene` — meadow, path, avatars, decorations, camera/pan, locomotion, walk sequence, meadow life
- `src/data` — types, placement, path derivation, seed formula, shop catalogue, interactions
- `src/assets` — original art
- `src/assets/library` — extracted reusable sprites and cleaned illustrated UI art
- `scripts/clean_m8_ui.py` — copies Milestone 8 UI art into the library without changing the original pack
- `npm test` — path, shop, inventory, locomotion, sprite-size, and catalogue drift checks
- `supabase/migrations` — schema, RLS, and secure functions

See `PROJECT_SPEC.md`, `DESIGN_SPEC.md`, and `PROGRESS.md` for product and visual decisions.

## Asset extraction

Original sheets are preserved. To rebuild the sprite library:

```bash
python -m pip install pillow
python scripts/extract_sprites.py
python scripts/make_path_textures.py
python scripts/clean_m8_ui.py
```
