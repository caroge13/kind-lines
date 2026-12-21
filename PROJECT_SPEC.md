# Kind Lines — Project Spec

Kind Lines is a cozy friend-group meadow where small acts of kindness deepen a shared desire path.

This document is the product and engineering source of truth. A new agent should be able to continue from here, `DESIGN_SPEC.md`, `PROGRESS.md`, and the codebase without the previous conversation.

## Product direction

- Private friend-group world, not a public global product.
- Guest-first, low-friction entry.
- The meadow is the emotional center. Personal seeds stay private.
- Kindness should feel rewarding and optional, never obligatory.
- Protect: low friction, low guilt, group progress over ranking, visual feedback over dashboards.
- The walk-and-path moment is the product. Other features should support that.
- The path never fully disappears. Cumulative wear stays; recent vibrancy can cool.

## Working agreement

- Consult the user before major product, UX, architecture, or design decisions.
- Work one milestone at a time. Stop after each milestone for review and approval.
- Do not implement later milestones early.
- Prefer options with a recommendation when something is uncertain.

## Established decisions

These were approved and should not be reopened unless the user asks.

| Topic | Decision |
|---|---|
| Stack | Vite + React + TypeScript + Tailwind. Motion for UI animation. React Router for invite links. Supabase Free plan for auth and Postgres. No custom server for MVP. |
| Art direction | Closest to the high-fidelity mock: pastel illustrated meadow, warm cream UI, muted purple CTA. |
| Art source | Generated assets now live in the repo. Original sheets stay untouched. |
| Persistence | Supabase is the source of truth for profiles, worlds, memberships, logs, and wallets. Milestone 2 `localStorage` key `kind-lines.local-world.v1` is preserved and unused. |
| Identity | Supabase anonymous auth. Guest nickname and avatar. Account upgrading is deferred. |
| Worlds | One active meadow per user for MVP. |
| Avatars | Preset character sprites. Multiple members may share an avatar. Reuse appearances when there are more friends than unique sprites. |
| Presence | 7-day window. Gentle presence, no streaks or guilt. |
| World size | 1672 × 941, matching `meadow.png`. |
| Camera | Cover the viewport, then pan if the scaled world is larger. No automatic follow during the walk. |
| Path | SVG, not Canvas. One shared curve for rendering, walking, and deepening. |
| Path bounds | `PATH_D` stays in open lawn. It currently ends at `(872, 332)` so the trail does not run into the distant trees. |
| Scene composition | Use the painted meadow background. Do not duplicate its trees or vegetation. Keep standalone assets for later. |
| Placement | Friends and decorations use feet/base anchors, not top-left corners. |
| Friend count | Show actual world members. Do not hardcode a maximum of three users. |
| Invites | Member-readable high-entropy tokens, revocable, `/join/:token`. Preview returns only validity and world name. |
| One world | If a guest already belongs to a meadow, a different invite does not switch worlds. |
| Seed rewards | First 3 logs in a UTC day earn 12 seeds, then 8, then 5, then 3. Logging stays unlimited. The formula is enforced in `log_kindness` and mirrored in `src/data/seedRewards.ts`. |
| Walk length | Each kindness log walks the full current `PATH_D`, then the current user returns along the same curve. |
| Account upgrade | Deferred. Progress is tied to the anonymous session in this browser. |
| Local prototype data | Start fresh with Supabase. Do not import or delete `kind-lines.local-world.v1`. |
| Sync model | Reload-based sharing. No Supabase Realtime in Milestone 3. |
| Decorations | Keep the predefined Milestone 1.5 set as shared scenery until the shop milestone. |

## MVP loop

1. Enter quickly.
2. Choose a nickname and avatar.
3. Enter the shared meadow.
4. Log kindness, optionally with a short note.
5. Avatar walks the path.
6. Path deepens.
7. Private seeds are earned.
8. The world remembers the group’s history.

Steps 1–8 work for a guest in a shared Supabase meadow. Shop, decoration placement, realtime updates, optional account upgrading, and full path fading are later work.

## Current product state

A new guest chooses a nickname and avatar, creates or joins a meadow, and enters the shared world. Milestone 3 is implemented and has been verified with a live Supabase project.

Visible now:

- Guest onboarding with nickname and avatar
- Create-world flow with default name “Our Kindness Meadow”
- Illustrated meadow background
- Dynamic SVG desire path derived from shared kindness logs
- Actual world members as sprite friends, placed in deterministic lawn slots
- The current user’s avatar walks the path when they log kindness
- A small set of predefined decorations
- Header: brand, world name, private seeds, Invite, Settings
- Invite panel with shareable link, Copy Link, and link rotation
- Join flow at `/join/:token`
- Kindness logging persisted in Supabase, then the existing walk and path deepen
- Friend notes from persisted contributions
- Settings showing nickname, avatar, and browser-saved guest progress

Still later:

- Optional account upgrading
- Shop and decoration placement
- Realtime meadow updates
- Full time-based path fading
- Recent path vibrancy is derived from logs in the 7-day window

## Architecture

Client SPA with React Router. Supabase holds shared data. Privileged writes go through SQL `SECURITY DEFINER` functions. The browser only uses the public anon key.

```
src/
  App.tsx                      router and session provider
  pages/                       onboarding, create/join world, meadow, status
  session/SessionProvider.tsx  guest session and bootstrap
  services/kindLinesApi.ts     Supabase RPC layer
  lib/supabase.ts              browser client from env vars
  components/chrome/           header, CTA, modal, notes, invite, settings
  scene/                       meadow, path, avatars, decorations, camera, walk sequence
  data/                        types, placement, path derivation, decorations
supabase/migrations/           schema, RLS, and secure functions
```

Routes:

- `/` — `AppGate` chooses onboarding, create-world, or meadow
- `/join/:token` — invite preview, onboarding if needed, then join

State today:

- Overlay and walk-sequence state stay in React
- Session, profile, and world membership come from Supabase
- Meadow members, logs, and private seeds load from `get_meadow_state`
- Path `baseline`, `vibrancy`, and `reveal` are derived from shared logs
- Decorations remain the predefined Milestone 1.5 set from `mockWorld.decorations`
- Pending invite tokens are held in `sessionStorage` during onboarding

Write path:

1. UI calls `logKindness(worldId, note, clientRequestId)`
2. `log_kindness` stores the contribution once, awards seeds, and updates the wallet
3. Animation starts only after that write succeeds
4. The seed counter stays at the previous balance until the walk completes
5. On refresh, path and seeds rebuild from Supabase; the walk does not replay

Animation state stays separate from stored contributions.

Secure RPCs:

- `create_profile`
- `create_world`
- `preview_invite`
- `accept_invite`
- `get_world_invite`
- `rotate_world_invite`
- `get_bootstrap`
- `get_meadow_state`
- `log_kindness`

Walk lifecycle in `src/scene/useKindnessSequence.ts`:

- `idle` → `preparing` → `walking` → `completing` → `returning` → `idle`
- CTA, modal submit, friend clicks, and Escape stay locked while the sequence is running
- Reduced motion skips travel and still applies deepen, seeds, and the message
- The walk rest position is the current user’s deterministic meadow slot

Planned later, not built:

- Optional account upgrading
- Shop decoration ownership and placement tables
- Realtime subscriptions

### Scene layers, back to front

1. `meadow.png`
2. SVG desire path
3. Decorations
4. Friend avatars
5. UI chrome, outside the scaled world

Decorations and friends are currently separate layers. Friends always paint above decorations, even if a decoration has a larger `y`.

### Camera

`src/scene/sceneLayout.ts`:

- Logical world: 1672 × 941
- Scale = max(viewportWidth / 1672, viewportHeight / 941)
- Pan is clamped so the world always covers the viewport
- Initial pan centers world point `(840, 560)`
- If the user has not panned, resize recenters
- Dragging ignores events that start on a `button`
- The camera does not follow the current user during the walk

## Data model

Scene and UI types live in `src/data/types.ts`. Shared persistence types live in `src/data/worldTypes.ts`.

Runtime scene types:

- `Friend`, `PathProgress`, `PathWalkReveal`, `WalkPhase`, `DecorationPlacement`

Shared persistence tables:

- `profiles`: id, nickname, avatar_key, created_at
- `worlds`: id, name, owner_id, created_at
- `world_members`: id, world_id, user_id, joined_at, last_seen_at
- `world_invites`: id, world_id, token, created_at, revoked_at
- `kindness_logs`: id, world_id, user_id, note, created_at, client_request_id
- `user_wallets`: user_id, balance, updated_at — private, owner-only
- `seed_ledger`: private per-log seed awards for idempotent retries

Later, not built:

- `owned_decorations`
- `decoration_placements`

Derived, not source of truth:

- cumulative steps = shared log count
- path baseline from cumulative logs
- recent vibrancy from logs in the 7-day window
- presence from last seen / latest log within 7 days

Path depth and vibrancy are derived from logs on read. Do not add a cron fade job first. RLS: members read world data; wallets and seed ledger rows are owner-only. Direct table inserts for memberships, logs, and wallets are denied; those writes go through the secure functions.

The original decoration plan used constrained slots. The current preview uses free world coordinates. Keep coordinates unless the user chooses slots later.

## Milestone plan

Each milestone should be demoable. Stop for review.

**M1 — Meadow shell and visual language.** Done.  
Vite app, meadow scene, header, seeds, invite/settings placeholders, CTA, mock friends, desktop/mobile pan.

**M1.5 — Visual overhaul and asset integration.** Done.  
Generated assets, extracted sprites, illustrated meadow, sprite friends, SVG wear path, ground anchors, decorations. Existing interactions preserved.

**M2 — Kindness log, walk, and path deepen.** Done.  
CTA → optional note or “just take a step” → walk the full `PATH_D` → path deepens under footsteps → seeds bump. Originally local only.

**M3 — Backend, persistence, and shared worlds.** Done and verified.  
Guest onboarding, anonymous auth, create/join meadow, invite links, shared logs, private seeds, live member avatars and notes. Also absorbed the earlier friends/notes and persistence goals.

**Next planned work**

Confirm numbering with the user before starting. Remaining product goals:

- Seeds shop and user decoration placement
- Path memory, gentler fading, and polish
- Optional account upgrading, if requested

Do not start the next milestone until the user confirms what it should include.

## Commands

```bash
npm install
npm run dev
npm run lint
npm run build
python -m pip install pillow
python scripts/extract_sprites.py
python scripts/make_path_textures.py
```

Dev server default: `http://localhost:5173/`.

Supabase setup: `SUPABASE_SETUP.md`.

Environment:

- Copy `.env.example` to `.env`
- `VITE_SUPABASE_URL` must be the Project URL, such as `https://your-project.supabase.co`
- Do not use the REST URL that ends in `/rest/v1`
- `src/lib/supabase.ts` strips a trailing `/rest/v1` if one is present
- Use the anon / public key only; never put a service-role key in the frontend

Milestone 2 local prototype data remains in `kind-lines.local-world.v1` and is no longer read.

## Current milestone

Milestone 3 is complete. The live Supabase project is configured, and the user confirmed that create/join/log and the shared meadow work. Stop here and confirm the next milestone before new feature work.
