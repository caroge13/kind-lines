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
- The path remembers every kindness. Nature responds to how recently people walked it.
- The path never fully disappears after it has been established. Cumulative wear stays; recent vibrancy can cool.
- Connection over comparison. Presence without pressure. The world remains the focal point.

## Working agreement

- Consult the user before major product, UX, architecture, or design decisions.
- Work one milestone at a time. Stop after each milestone for review and approval.
- Do not implement later milestones early.
- Prefer options with a recommendation when something is uncertain.
- Preserve established functionality, design decisions, and visual assets.

## Established decisions

These were approved and should not be reopened unless the user asks.

| Topic | Decision |
|---|---|
| Stack | Vite + React + TypeScript + Tailwind. Motion for UI animation. React Router for invite links. Supabase Free plan for auth and Postgres. Vitest for path, shop, and sprite-catalog tests. No custom server for MVP. |
| Art direction | Closest to the high-fidelity mock: pastel illustrated meadow, warm cream UI, sage and moss accents, moss CTA. |
| Art source | Generated assets now live in the repo. Original sheets stay untouched. |
| Persistence | Supabase is the source of truth for profiles, worlds, memberships, logs, wallets, catalogue, slots, and owned decorations. Milestone 2 `localStorage` key `kind-lines.local-world.v1` is preserved and unused. |
| Deployment | Vercel hosts the SPA. `vercel.json` rewrites all routes to `index.html` so client-side paths such as `/join/:token` work. |
| Identity | Supabase anonymous auth. Guest nickname and avatar. Account upgrading is deferred. |
| Worlds | One active meadow per user for MVP. |
| Avatars | Preset character sprites. Multiple members may share an avatar. Reuse appearances when there are more friends than unique sprites. Onboarding offers Maple, Rio, Luna, Cedar, Ivy, and Theo. Existing profiles keep their saved avatar. |
| Presence | Rest after 24 hours since the last path walk. Gentle presence, no streaks or guilt. No “online now” indicators. |
| World size | 1672 × 941, matching `meadow.png`. |
| Camera | Cover the viewport, then pan if the scaled world is larger. No automatic follow during the walk. |
| Path | SVG, not Canvas. One shared curve for rendering, walking, and deepening. |
| Path bounds | `PATH_D` stays in open lawn. It currently ends at `(872, 332)` so the trail does not run into the distant trees. |
| Path progress | Permanent baseline from cumulative logs. Recent vibrancy from continuous timestamp decay. Derived on read. No cron, no extra tables. |
| Scene composition | Use the painted meadow background. Do not duplicate its trees or vegetation. Keep standalone assets for later. |
| Placement | Friends and decorations use feet/base anchors, not top-left corners. Friends use 8 deterministic lawn slots. |
| Friend count | Show actual world members. Do not hardcode a maximum of three users. |
| Friend notes | Clicking a friend opens a notes panel. Notes only, newest first, max 8. No seed balances or rankings. |
| Solo meadow | A one-member world shows a quiet invite cue. No member counts or dashboard stats. |
| Invites | Member-readable high-entropy tokens, revocable, `/join/:token`. Preview returns only validity and world name. |
| One world | If a guest already belongs to a meadow, a different invite does not switch worlds. |
| Seed rewards | First 3 logs in a UTC day earn 12 seeds, then 8, then 5, then 3. A non-empty note adds 50% of that base reward, with halves rounded up: 18, 12, 8, then 5. Logging stays unlimited. The formula is enforced in `log_kindness` and mirrored in `src/data/seedRewards.ts`. The kindness panel does not advertise the bonus. |
| Walk length | Each kindness log starts at the nearer end of the current `PATH_D`, walks the full curve, and settles off the far end. After the walk, the player stays at that exit rest until the next kindness log or a refresh. Refresh restores the deterministic lawn slot. |
| Account upgrade | Deferred. Progress is tied to the anonymous session in this browser. |
| Local prototype data | Start fresh with Supabase. Do not import or delete `kind-lines.local-world.v1`. |
| Sync model | Reload-based sharing. No Supabase Realtime unless later requested. |
| Decorations | The six Milestone 1.5 fixtures remain unowned scenery, spread across the meadow. The same items are also sold in the shop so members can place extra copies. |
| Shop | Tiny garden shop, labeled Inventory in the header. Catalogue prices live in Supabase and are mirrored in `src/data/decorations.ts`. Purchases use the server price. |
| Shop prices | Mushroom 12, lavender 14, pink flowers 14, white flowers 14, mossy rock 16, sunflower 16, hydrangea 18, watering can 18, garden signpost 22, potted plant 24, flowering shrub 26, garden shrub 28, birdbath 34, lantern 36, fence 48, wooden bench 60. |
| Decoration ownership | Each purchase is a distinct owned instance. Copies of the same item are allowed. Owners can move, put away, or permanently delete their items. Friends can view, not edit. Deletion does not refund seeds. |
| Placement | 22 predefined lawn slots in world coordinates. Small items fit any slot; medium items need medium or large slots; large items need large slots. One decoration per slot. |
| Shop sync | Purchases and placements persist in Supabase. Other members see placed items after refresh or revisit. No Realtime. |
| Path preview | Development-only. Available at `/?pathPreview=1` during `npm run dev`. Hidden in production builds. Does not write Supabase data. |
| Meadow life | Characters can stroll, smell flowers, and sit. The permanent left bench seats two people. Purchased benches stay one-seat. Falling petals, drifting butterflies, and slight plant sway remain. |
| Locomotion | Position, facing, and walk frame are separate. Walk frames share one facing. Facing uses hysteresis so small curve noise does not flip a sprite mid-stride. Characters turn in place before walking when the direction changes. |
| Illustrated UI | Milestone 8 UI art is used through real HTML/CSS controls and nine-slice `border-image`. Original pack files stay untouched. Cleaned copies live in `src/assets/library/ui/`. |
| Inventory actions | My Items keeps the stacked grid. A selected item has one contextual primary action, Place in meadow or Find in meadow, plus compact Manage controls. |
| Help and settings | How to Play is a short field guide opened from the header book icon. Settings is nested inside that panel. The old dedicated Settings header button is gone. |

## MVP loop

1. Enter quickly.
2. Choose a nickname and avatar.
3. Enter the shared meadow.
4. Log kindness, optionally with a short note.
5. Avatar walks the path.
6. Path deepens.
7. Private seeds are earned.
8. The world remembers the group’s history.

Steps 1–8 work for a guest in a shared Supabase meadow. The path also softens when recent activity fades, while permanent wear remains. Members can spend private seeds on garden decorations, place them in the shared meadow, and interact with compatible flowers, plants, and benches. Realtime updates and optional account upgrading are later work.

## Current product state

A new guest chooses a nickname and avatar, creates or joins a meadow, and enters the shared world. Milestones 1–8 are implemented. The user confirmed that Milestone 8 works.

Visible now:

- Guest onboarding with nickname and one of six avatars: Maple, Rio, Luna, Cedar, Ivy, or Theo
- Create-world flow with default name “Our Kindness Meadow”
- Illustrated meadow background, preloaded so the first paint is the painted meadow
- Dynamic SVG desire path with permanent wear and time-based recent activity
- Actual world members as sprite friends, placed in deterministic lawn slots
- Idle or rest poses from 24 hours since the last path walk
- Two-frame walks with stable facing, in-place turns, and full opacity during kindness walks
- The current user’s avatar walks from the nearer path end, deepens the path, and settles off the far end
- Local ambient strolling that does not deepen the path or award seeds
- Permanent unowned scenery, including the two-seat gingham bench, plus shop decorations placed by members
- Header: brand, world name, private seeds, Inventory, Invite, How to Play
- Inventory with catalogue, private seed balance, stacked personal inventory, and a simplified selected-item action
- Slot placement, moving, putting away, and owner-only permanent deletion of decorations
- Illustrated cream, sage, and parchment UI art on buttons, chips, panels, and popups
- Invite panel with shareable link, Copy Link, and link rotation
- Join flow at `/join/:token`
- Kindness logging persisted in Supabase, then the existing walk and path deepen
- Friend notes from persisted contributions, with current-pose thumbnails, wrapping, scroll, and outside-click dismissal
- A quiet solo-meadow invite cue when the world still has one member
- How to Play field guide, with Settings nested inside for nickname, avatar, and browser-saved guest progress
- Flower-smelling, bench-sitting, falling petals, drifting butterflies, and light plant sway
- Development-only path preview at `/?pathPreview=1`

Still later:

- Optional account upgrading
- Realtime meadow updates
- Optional environmental activity effects
- Extra lawn slots, a broader decoration catalogue, or larger activity effects, only if requested

## Architecture

Client SPA with React Router. Supabase holds shared data. Privileged writes go through SQL `SECURITY DEFINER` functions. The browser only uses the public anon key.

```
src/
  App.tsx                      router and session provider
  pages/                       onboarding, create/join world, meadow, status
  session/SessionProvider.tsx  guest session and bootstrap
  services/kindLinesApi.ts     Supabase RPC layer
  lib/supabase.ts              browser client from env vars
  components/chrome/           header, CTA, modal, notes, invite, how to play, inventory, placement, path preview, anchored popups
  components/ui/SoftPanel.tsx  cream panel variants for chrome
  assets/uiAssets.ts           illustrated UI accents and the help icon
  scene/                       meadow, path, avatars, decorations, camera, locomotion, walk sequence, meadow life, ambient motion
  data/                        types, placement, path derivation, shop catalogue, slots, inventory stacking, rewards, meadow interactions, roam waypoints, tests
  index.css                    theme tokens, illustrated chrome classes, and first-paint meadow background
supabase/migrations/           schema, RLS, and secure functions
vercel.json                    SPA rewrite so Vercel serves client-side routes
```

Routes:

- `/` — `AppGate` chooses onboarding, create-world, or meadow
- `/join/:token` — invite preview, onboarding if needed, then join
- `/?pathPreview=1` — same meadow, plus the development path preview

State today:

- Overlay and walk-sequence state stay in React
- Session, profile, and world membership come from Supabase
- Meadow members, logs, private seeds, catalogue, slots, inventory, and placed decorations load from `get_meadow_state`
- Path `baseline`, `vibrancy`, and `reveal` are derived from shared logs and the current time
- Path evaluation time and meadow state refresh on load, window focus, and when the tab becomes visible
- Permanent scenery comes from `src/data/meadowScenery.ts`. Shop decorations come from persisted placements.
- After a kindness walk, the current player’s stand position is kept in React until refresh
- Flower-smelling, bench-sitting, petals, and butterflies are local browser interactions. They do not write Supabase data
- Pending invite tokens are held in `sessionStorage` during onboarding
- Development path preview can override the displayed path without changing logs or seeds

Write path:

1. UI calls `logKindness(worldId, note, clientRequestId)`
2. `log_kindness` stores the contribution once, awards the base seeds plus any reflection bonus, and updates the wallet
3. Animation starts only after that write succeeds
4. The seed counter stays at the previous balance until the walk completes
5. On refresh, path and seeds rebuild from Supabase; the walk does not replay

Shop write path:

1. UI calls `purchaseDecoration(itemId, clientRequestId)`
2. `purchase_decoration` locks the wallet, reads the server catalogue price, deducts seeds, and creates one owned row
3. UI calls `placeDecoration(ownedId, slotId)` or `putAwayDecoration(ownedId)`
4. Placement checks ownership, world membership, slot size, and occupancy
5. Putting away clears placement without deleting the owned item or refunding seeds
6. UI calls `deleteDecorations(ownedIds)` to permanently remove unplaced copies. There is no seed refund.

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
- `purchase_decoration`
- `place_decoration`
- `put_away_decoration`
- `delete_decorations`

`get_meadow_state` returns the current world, members, all world logs with timestamps, the current user’s private seed balance, the shop catalogue, lawn slots, the current user’s inventory, and every placed decoration in the world. It also updates the current member’s `last_seen_at`. Path fading uses those log timestamps on the client. All world logs are currently fetched; that is enough for MVP volumes.

Walk lifecycle in `src/scene/useKindnessSequence.ts`:

- `idle` → `preparing` → `walking` → `completing` → `exiting` → `idle`
- Direction comes from `chooseWalkDirection()` in `src/scene/walkPlan.ts`
- Exit rest comes from `chooseExitRest()`, avoiding the path and nearby obstacles
- Facing, walk frames, and turning come from `src/scene/locomotion.ts`
- Current timings: prepare 980ms, walk 9800ms, complete 780ms, exit 1180ms. A facing change also turns in place for 360ms
- CTA, modal submit, friend clicks, and Escape stay locked while the sequence is running
- Reduced motion skips travel, still applies deepen, seeds, and the message, and snaps the player to the exit rest
- During the walk, established path look stays at the previous state while fresher wear follows the walker
- Avatars stay fully opaque during the kindness walk

Path derivation in `src/data/pathProgress.ts`:

```
baseline = 0.08 + 0.66 * (1 - exp(-count / 18))
activityScore = sum(exp(-ageInDays / 9.5))
vibrancy = 1 - exp(-activityScore / 3)
wear = clamp(baseline * 0.78 + vibrancy * 0.28, 0.08, 0.92)
```

`DesirePath` uses `baseline` and `vibrancy` separately. Baseline drives the lasting dirt core and worn-grass body. Vibrancy drives flattened grass, footprints, and how much lawn shows through. Combined `wear` is used by the walk overlay.

Meadow life in `src/scene/useMeadowLife.ts`:

- Compatible flowers and plants can be smelled; benches can be sat on
- The permanent gingham bench has two fixed seats. Purchased benches keep one seat
- Sitting lasts 8400ms. A solo sitter does not move to the centre of the bench
- If both gingham seats are occupied, the next visitor chooses another activity
- The current player, and occasionally idle friends, walk to a nearby target, lean, smell or sit, then stand
- Ambient walks pause during kindness walks, placement, and open panels
- Reduced motion hides petals, butterflies, sway, and ambient walks; a chosen Smell or Sit still appears briefly without travel

Planned later, not built:

- Optional account upgrading
- Realtime subscriptions

### Scene layers, back to front

1. `meadow.png`
2. SVG desire path
3. Falling petals and drifting butterflies
4. Permanent scenery, placed shop decorations, and friends, sorted together by ground `y`
5. Placement markers and the placement preview while placing
6. UI chrome, outside the scaled world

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
- `decoration_catalog`: id, name, price, asset_key, scale, size_class, available
- `decoration_slots`: id, x, y, size_class
- `owned_decorations`: id, owner_id, world_id, item_id, purchased_at, client_request_id, slot_id, x, y

Derived, not source of truth:

- cumulative steps = shared log count
- path baseline from cumulative logs
- recent vibrancy from timestamp decay of shared logs
- rest pose after 24 hours since the last path walk

Path depth and vibrancy are derived from logs on read. Do not add a cron fade job. RLS: members read world data; wallets and seed ledger rows are owner-only. Direct table inserts for memberships, logs, and wallets are denied; those writes go through the secure functions.

Decoration placement uses the 22 predefined lawn slots. Permanent scenery stays unowned and is not stored in `owned_decorations`. Shop items store world `x/y` copied from the chosen slot. Direct table writes for owned decorations are denied; purchases, placement, and deletion go through the secure functions.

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

**M4 — Social presence and friend interactions.** Done.  
Friend-panel behavior, pose-accurate notes, quieter rest status, mobile notes placement, hover/selection polish, and a one-member invite cue. Extra lawn slots and realtime were left for later. Ambient meadow life later landed in Milestone 7.

**M5 — Living path progression and gentle fading.** Done.  
Permanent baseline from cumulative logs, continuous timestamp decay for recent activity, grassy regrowth on quiet paths, preserved footstep reveal, Vitest coverage, and a development-only path preview.

**M6 — Seeds shop, decorations, and world customization.** Done and verified.  
Garden shop, private purchases, personal inventory, slot placement, owner move/put-away, and shared persisted decorations.

**M7 — Visual and experience polish.** Done and verified.  
Nearest-endpoint walking and anchored popups; Inventory stacking and deletion; the 50% reflection bonus and How to Play field guide; the cream / sage / blush visual system; character smell/sit interactions and subtle meadow motion. The user confirmed that everything works.

**M8 — Game feel, visual identity, and world expansion.** Done and verified.  
Stable two-frame locomotion; ambient meadow walks; the two-seat gingham scenery bench; Cedar, Ivy, and Theo; illustrated UI; simplified Inventory actions; larger petals; first-paint meadow; sprite and catalogue drift tests. The user confirmed that everything works.

**Next planned work**

Wait for the user to ask for the next polish or feature pass. Remaining later goals:

- Optional account upgrading, if requested
- Optional environmental activity effects, if requested
- Realtime sync, only if later requested
- Extra lawn slots or a broader decoration catalogue, only if requested

## Commands

```bash
npm install
npm run dev
npm run lint
npm run build
npm test
python -m pip install pillow
python scripts/extract_sprites.py
python scripts/make_path_textures.py
python scripts/clean_m8_ui.py
```

Dev server default: `http://localhost:5173/`.

Development path preview: `http://localhost:5173/?pathPreview=1`.

Supabase setup: `SUPABASE_SETUP.md`.

Environment:

- Copy `.env.example` to `.env`
- `VITE_SUPABASE_URL` must be the Project URL, such as `https://your-project.supabase.co`
- Do not use the REST URL that ends in `/rest/v1`
- `src/lib/supabase.ts` strips a trailing `/rest/v1` if one is present
- Use the anon / public key only; never put a service-role key in the frontend

Milestone 2 local prototype data remains in `kind-lines.local-world.v1` and is no longer read.

Vercel:

- `vercel.json` rewrites `/(.*)` to `/index.html`
- This is required for client-side routes such as `/join/:token`

## Current milestone

Milestones 1–8 are complete. The user confirmed that Milestone 8 works. Do not start later work until the user asks. The next conversation is for more changes and polishes. Read `PROGRESS.md` for unfinished local changes, known bugs, and the suggested start.
