# Kind Lines — Progress

Handoff for the next agent. Read `PROJECT_SPEC.md` and `DESIGN_SPEC.md` first.

## Status

- Milestone 1 is complete.
- Milestone 1.5 is complete.
- Milestone 2, kindness logging and the interactive path, is complete.
- Milestone 3, backend persistence and shared worlds, is complete and verified with a live Supabase Free project.
- Milestone 4, social presence and friend interactions, is complete.
- Milestone 5, living path progression and gentle fading, is complete.
- Milestone 6, seeds shop, decorations, and world customization, is complete.
- Milestone 7, visual and experience polish, is in progress on `milestone-7-visual-polish`.
- Milestone 7 Phase A is approved: nearest-endpoint walking, natural path exit, two-frame walk cycles, and anchored friend/decoration popups.
- The approved shop expansion is in the client catalogue: lavender 14, pink flowers 14, white flowers 14, sunflower 16, mossy rock 16, hydrangea 18, garden signpost 22, flowering shrub 26, garden shrub 28, birdbath 34.
- Milestone 7 Phase B is approved: Inventory rename, stacked My Items grid, multi-item sequential placement, and owner-only permanent deletion.
- Milestone 7 Phase C is implemented and waiting for review: 50% reflection bonus for non-empty notes, How to Play field guide, and Settings nested inside that panel.
- The live shop now lists the 16 approved decorations and prices after the Milestone 7 shop migration.
- Kindness notes keep the original base reward until `supabase/migrations/20261223_milestone7_reflection_bonus.sql` is applied.
- New idle-only avatars stay out of onboarding.
- The user confirmed that everything works, including the Milestone 6 shop and placement flow.
- Earlier friends/notes and persistence goals were absorbed into Milestone 3.
- Account upgrading remains deferred.
- The user asked agents to consult them before major product, UX, architecture, or design decisions.

Last verified on Wednesday Dec 23, 2026:

- `npm run lint` passed, with existing informational React warnings only
- `npm test` passed: 31 tests, including path progression, decoration slots, inventory stacking, reflection bonus, walk planning, and popup placement
- Live Supabase project is configured with anonymous auth and the Milestone 3, Milestone 6, and Milestone 7 shop migrations
- Guest onboarding, meadow creation, invite join, shared path deepen, private seeds, friend notes, shop purchases, inventory, placement, moving, and put-away work
- Header Inventory opens Shop and a stacked My Items grid; identical copies share one tile with a quantity badge
- Two mushrooms were bought, placed in sequence, found from inventory, and put away again
- The delete confirmation dialog opens; permanent deletion reports that setup is unfinished until the Milestone 7 shop migration is applied
- Header book icon opens How to Play; Settings remains available inside that panel
- The kindness logging panel still presents notes as optional and does not mention the reflection bonus
- A live note log on the fifth UTC contribution awarded the base 5 seeds, so the reflection-bonus migration is not live yet
- Kindness walks start at the nearer path end, traverse in either direction, and settle off the far end
- Friend notes open near the selected avatar, including after a walk
- Path baseline grows with cumulative logs and recent vibrancy fades from contribution timestamps
- Development path preview is available at `/?pathPreview=1` and is absent from production output
- `.env` exists locally and is gitignored
- Git remote is `origin` → `https://github.com/caroge13/kind-lines.git`
- Current branch is `milestone-7-visual-polish`
- Milestone 6 code remains committed as `09958a2` on `milestone-6-shop-decorations`
- Untracked local file: `vercel.json`, added by the user so Vercel serves the React app for client-side routes such as `/join/:token`
- Milestone 7 Phase A, Phase B, and Phase C work is local and uncommitted

## Completed

### Milestone 1 — Meadow shell

- Vite + React 19 + TypeScript + Tailwind v4 + Motion
- World-first meadow screen
- Header, seed chip, Invite, Settings
- Bottom kindness CTA
- Cover-and-pan camera
- Mock friend notes and overlay shells
- Desktop and mobile layout

### Milestone 1.5 — Visual overhaul

- Inspected generated assets in `src/assets/`
- Preserved originals and extracted a sprite library
- Rebuilt the meadow with `meadow.png`
- Replaced geometric avatars with Maple / Rio / Luna sprites
- Added idle / walk / rest poses
- Added ground-contact anchors for friends and decorations
- Added sprite reuse for future extra friends
- Added a reusable SVG desire path on shared `PATH_D`
- Treated path wear as grass thinning into patchy earth
- Placed a small decoration set
- Kept logging, avatar clicks, overlays, and pan working
- Tightened mobile header so Settings stays on screen
- Recropped lily and large-grass sprites after edge clipping

### Milestone 2 — Kindness logging and interactive path

- Kindness panel logs an optional note or a step with no note
- Walk follows the full current `PATH_D`, then returns along the same curve
- Path wear follows footsteps, then eases to the new permanent level
- Permanent baseline comes from cumulative logs and does not decrease
- Private seeds use a daily reward formula
- Reduced motion skips travel and still applies deepen, seeds, and the message
- Path curve shortened to end at `(872, 332)` so wear stays in open lawn
- Originally persisted in `localStorage`; that local write path is now unused
- The original 7-day vibrancy window was later replaced in Milestone 5

### Milestone 3 — Backend, persistence, and shared worlds

- Guest nickname and avatar onboarding
- Supabase anonymous authentication
- Create a named meadow, defaulting to “Our Kindness Meadow”
- Shareable `/join/:token` invite links with copy and rotation
- Join confirmation, invalid/revoked invite handling, and one-world membership
- Shared kindness logs deepen one group path
- Personal seeds persist privately and are awarded by `log_kindness`
- Live member avatars, gentle presence poses, and persisted notes
- Row-Level Security and `SECURITY DEFINER` functions for privileged writes
- Existing meadow renderer, walk sequence, path curve, and chrome preserved
- Setup notes live in `SUPABASE_SETUP.md`

Setup fixes that landed during verification:

- Migration uses `extensions.gen_random_bytes` because Supabase installs `pgcrypto` in the `extensions` schema
- `VITE_SUPABASE_URL` must be the Project URL, not a `/rest/v1` REST URL
- `src/lib/supabase.ts` normalizes a trailing `/rest/v1` if one is pasted by mistake

### Milestone 4 — Social presence and friend interactions

- Friend notes close on outside click, Escape, or the × button
- Notes thumbnail uses the friend’s current meadow pose
- Resting status uses muted ink. Active status stays green.
- Long notes wrap, and the notes list scrolls inside the panel
- On small screens, notes sit below the header so the selected avatar stays visible
- Hover shows a nickname chip; selection adds a gentle lilac highlight
- A one-member meadow shows “Just you for now. Invite a friend whenever you like.”
- Ambient idle motion, extra lawn slots, and realtime were left for later

### Milestone 5 — Living path progression and gentle fading

- Permanent baseline uses `0.08 + 0.66 * (1 - exp(-count / 18))`
- Recent vibrancy uses `activityScore = sum(exp(-ageInDays / 9.5))` and `vibrancy = 1 - exp(-activityScore / 3)`
- Quiet paths keep their established core while grass returns around the edges
- Walk deepening still reveals wear under the avatar’s footsteps
- Path evaluation time refreshes on load, window focus, and tab visibility
- Dev-only preview at `/?pathPreview=1` can mock counts, last-activity age, and clock offset
- Vitest covers baseline monotonicity, decay, bounds, and timestamp consistency
- Butterflies, petals, and other environmental extras were deferred

### Milestone 6 — Seeds shop, decorations, and world customization

- Header Shop button opens a cream overlay with Shop and My Items
- Catalogue: mushroom 12, watering can 18, potted plant 24, lantern 36, fence 48, bench 60
- Purchases deduct private seeds through `purchase_decoration`, with wallet locking and `client_request_id` retries
- Each purchase creates a distinct owned decoration; copies are allowed
- 22 lawn slots with size classes; placement, moving, and put-away persist in Supabase
- Permanent scenery stays unowned and was spread across the meadow
- The same six fixtures are also shop items, so members can place extra copies
- Friends, scenery, and shop decorations share one `y` sort
- Owners can move or put away their items; friends only see name and “Placed by …”
- Meadow state refreshes on window focus and tab visibility so shared decorations appear after revisit

## Current implementation notes

The app boots through `SessionProvider` and `AppGate`. Guests onboard, create or join a world, then enter `MeadowPage`.

Working interactions:

- Choose a nickname and avatar without email
- Create a meadow and invite friends
- Join from `/join/:token`
- See actual members in the meadow
- Log kindness, walk the path, deepen shared wear, and earn private seeds
- See the path remember cumulative kindness and soften after quiet days
- Refresh restores profile, membership, logs, path, seeds, inventory, and placed decorations
- Click a friend to read their persisted notes
- Close friend notes by clicking outside, pressing Escape, or using ×
- See a quiet invite cue when the meadow still has one member
- Open Inventory, buy decorations, stack owned copies, place several copies in sequence, find them, move them, and put them away
- See a friend’s placed decoration and its quiet attribution
- Invite, Inventory, and How to Play open real panels; Settings is nested in How to Play
- Escape closes overlays when a walk is not running, and cancels placement
- Drag to pan when the scaled world is larger than the viewport
- Without `.env`, the app shows a calm unconnected screen
- In development, `/?pathPreview=1` can preview mock path histories

Not working yet, by design:

- Optional account upgrading
- Realtime meadow updates
- Optional environmental activity effects
- Ambient friend idle motion
- Milestone 7 visual and UX refinements

Milestone 2 local progress remains in `kind-lines.local-world.v1` and is not imported or deleted.

## Architecture snapshot

- Vite React SPA with React Router
- Vercel SPA hosting, with `vercel.json` rewriting all paths to `index.html`
- Supabase anonymous auth and Postgres on the Free plan
- Browser calls RPCs through `src/services/kindLinesApi.ts`
- Schema, RLS, and secure functions live in `supabase/migrations/20261221_milestone3_shared_worlds.sql` and `supabase/migrations/20261221_milestone6_shop_decorations.sql`
- Path derivation lives in `src/data/pathProgress.ts`
- Path rendering lives in `src/scene/DesirePath.tsx`
- Development path preview lives in `src/components/chrome/PathPreviewPanel.tsx`
- Walk sequence remains in `src/scene/useKindnessSequence.ts`
- Member placement lives in `src/data/memberPlacement.ts`
- Friend notes UI lives in `src/components/chrome/FriendProfilePanel.tsx`
- Permanent scenery lives in `src/data/meadowScenery.ts`
- Shop catalogue and slots live in `src/data/decorations.ts`
- Inventory stacking and quantity selection live in `src/data/inventory.ts`
- Inventory UI lives in `src/components/chrome/InventoryPanel.tsx`
- Placement UI lives in `src/components/chrome/PlacementBar.tsx` and `src/scene/PlacementMarker.tsx`
- Decoration inspection lives in `src/components/chrome/DecorationPanel.tsx`
- Walk direction and exit rest live in `src/scene/walkPlan.ts`
- Anchored popup layout lives in `src/scene/popupPosition.ts` and `src/components/chrome/AnchoredPopup.tsx`
- Pending invite tokens use `sessionStorage` via `src/data/pendingInvite.ts`

Contribution data is stored separately from animation state. A refresh during a walk keeps the saved contribution and seeds, and does not replay the animation or award seeds again.

Purchase writes:

1. UI calls `purchaseDecoration(itemId, clientRequestId)`
2. `purchase_decoration` locks the wallet, reads the catalogue price, deducts seeds, and inserts one owned row
3. A retry with the same request id returns the original purchase

Placement writes:

1. UI calls `placeDecoration(ownedId, slotId)` or `putAwayDecoration(ownedId)`
2. The function checks ownership, world membership, slot size, and occupancy
3. Putting away clears the slot and coordinates without deleting the owned item

`get_meadow_state` returns every log for the current world, the shop catalogue, lawn slots, the current user’s inventory, and every placed decoration. Path baseline uses the log count. Vibrancy uses each log’s `createdAt` and the current time. No scheduled jobs were added for fading.

The Inventory shop list comes from the live Supabase catalogue. The client catalogue is a display mirror and does not add shop items until the matching SQL rows exist.

Important RPC surface:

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
- `delete_decorations` — owner-only, no seed refund; present after the Milestone 7 migration

## Known bugs and rough edges

These are real current issues, not future-milestone gaps.

- `MeadowScene` renders nothing until viewport metrics exist, so the first paint can flash the green body background.
- Runtime `assets.ts` is hand-maintained and can drift from `manifest.json`. Bench and fence already override extractor `anchorX`.
- Shop catalogue prices and slot coordinates are duplicated in `src/data/decorations.ts` and the Milestone 6 SQL. The server remains authoritative for purchases and placement.
- `src/scene/SceneObject.tsx` is unused after decorations moved to `DecorationSprite`.
- `scripts/inspect_sprites.py` is a leftover debug script, not part of the asset pipeline.
- `src/components/chrome/SoftNotice.tsx` is unused after Invite and Settings became real panels.
- `src/data/localWorld.ts` remains only so the old prototype key is documented and unused.
- `src/data/player.ts` still exports `PLAYER_FRIEND_ID = 'rio'`, but the live player is the authenticated profile id.
- Daily seed rewards use a UTC day so the server can enforce them. The client formula file remains a mirror of that logic, including the reflection bonus.
- Git is available; current remote is `origin` → `https://github.com/caroge13/kind-lines.git`.
- Milestone 6 lives on `milestone-6-shop-decorations`. `main` still points at the Milestone 5 handoff.
- `vercel.json` is present locally and untracked.
- `dist/` exists from local production builds and is gitignored.
- The walk uses one pose plus bob and flip. Extra frames would make footsteps read more clearly.
- The camera does not follow the walker, so the path start or end can sit near the edge of the initial framing on some viewports.
- `mockWorld.seeds`, `mockWorld.path`, and `mockWorld.friends` are leftover preview fields. Runtime friends, seeds, path, and scenery come from Supabase or `meadowScenery.ts`.
- `nearestPathProgress()` is unused by the current full-path walk.
- Daily seed rewards use a UTC day so the server can enforce them. The client formula file remains a mirror of that logic.
- Production build warns that the main JS chunk is larger than 500 kB. This is informational only.
- After more than 8 members, placement reuses the 8 lawn slots with a small offset, so later avatars can sit close together.
- Path vibrancy is recalculated on load, focus, and tab visibility. A tab left open and unfocused does not tick the fade every minute.
- Large shop sprites can still overlap visually if neighboring slots are both occupied.
- Refreshing during placement cancels the unsaved placement and leaves the item in inventory.
- If the Milestone 6 migration is missing, the shop overlay opens and reports that the garden shop is not ready yet.
- If the Milestone 7 shop migration is missing, the shop still lists the original six items, and deletion reports that letting treasures go is not ready yet.
- If the reflection-bonus migration is missing, kindness notes still award only the daily base seeds.

## Known visual and technical limitations

- The path reads as worn grass, but it is still simpler than a painted desire line.
- Quiet-path grass regrowth is a mask and texture treatment, not painted meadow growth.
- Sprite art is sharper and darker-outlined than the meadow painting.
- Only three unique character sets exist.
- Standalone trees, flowers, rocks, shrubs, grass, and lilies are extracted but not placed.
- Permanent scenery cannot be selected or moved. Shop decorations can.
- Shop placement uses predefined slots rather than free dragging.
- Anonymous guests lose access if they clear browser storage or switch devices.
- Other members see new contributions and decorations after refresh or revisit, not live.
- Invite preview can reveal a meadow name to someone who already has a valid token. It does not reveal members, notes, or seeds.
- `meadow.png` is about 2.8 MB. Compression can wait unless load time matters.
- On a narrow phone, early friend slots can sit close to the edges.
- Each kindness walk follows the full path, then the current user returns along the same curve. The full sequence is longer than the original 2–4 second walk target.
- Friends have no ambient idle motion.
- There are 22 decoration slots. A full meadow can feel busy if many large items are placed.

## Outstanding work

Milestone 7 is underway. Remaining planned product work:

- Review Milestone 7 Phase C before starting Phase D
- Apply `supabase/migrations/20261223_milestone7_reflection_bonus.sql` so notes earn the 50% reflection bonus
- Finish Milestone 7 Phases D–F after Phase C review
- Keep Cedar, Ivy, and Theo out of onboarding until they have complete animation sets
- Wire cherry petals and butterflies in Phase E
- Optional account upgrading, if requested
- Realtime sync, only if later requested
- Ambient idle motion or extra lawn slots, only if later requested
- Optional environmental activity effects, if later requested
- Broader decoration catalogue, only if later requested

Original friends/notes and persistence milestones were delivered inside Milestone 3. Milestone 4 polished the existing social loop. Milestone 5 added living path progression. Milestone 6 added the seed shop and owned decorations. Do not rebuild them unless the user asks for a specific enhancement.

## Relevant files

App shell:

- `src/main.tsx`
- `src/App.tsx`
- `src/pages/AppGate.tsx`
- `src/pages/OnboardingPage.tsx`
- `src/pages/CreateWorldPage.tsx`
- `src/pages/JoinWorldPage.tsx`
- `src/pages/MeadowPage.tsx`
- `src/pages/StatusPage.tsx`
- `src/session/SessionProvider.tsx`
- `src/services/kindLinesApi.ts`
- `src/lib/supabase.ts`
- `src/index.css`
- `index.html`
- `vite.config.ts`
- `vercel.json` — SPA rewrite for Vercel client-side routes
- `package.json`
- `tsconfig.app.json`

Scene:

- `src/scene/MeadowScene.tsx` — camera, pan, shared `y` layering
- `src/scene/sceneLayout.ts` — 1672×941 cover/pan math
- `src/scene/MeadowBackdrop.tsx`
- `src/scene/DesirePath.tsx` — baseline/vibrancy path rendering and walk overlay
- `src/scene/pathGeometry.ts` — `PATH_D`, path sampling, walk bounds
- `src/scene/useKindnessSequence.ts` — walk lifecycle
- `src/scene/FriendAvatar.tsx`
- `src/scene/DecorationSprite.tsx` — scenery, shop items, and placement preview
- `src/scene/PlacementMarker.tsx`
- `src/scene/SceneObject.tsx` — unused leftover after Milestone 6
- `src/scene/assets.ts` — runtime sprite catalog

UI:

- `src/components/chrome/MeadowHeader.tsx`
- `src/components/chrome/KindnessCta.tsx`
- `src/components/chrome/KindnessModal.tsx`
- `src/components/chrome/KindnessFeedback.tsx`
- `src/components/chrome/FriendProfilePanel.tsx`
- `src/components/chrome/InvitePanel.tsx`
- `src/components/chrome/HowToPlayPanel.tsx`
- `src/components/chrome/InventoryPanel.tsx`
- `src/components/chrome/DecorationPanel.tsx`
- `src/components/chrome/PlacementBar.tsx`
- `src/components/chrome/PathPreviewPanel.tsx` — development only
- `src/components/chrome/MeadowBackdropScreen.tsx`
- `src/components/chrome/SoftNotice.tsx` — unused leftover
- `src/components/ui/SoftPanel.tsx`

Data and backend:

- `src/data/types.ts`
- `src/data/worldTypes.ts`
- `src/data/memberPlacement.ts`
- `src/data/meadowScenery.ts`
- `src/data/decorations.ts`
- `src/data/decorations.test.ts`
- `src/data/inventory.ts`
- `src/data/inventory.test.ts`
- `src/data/pendingInvite.ts`
- `src/data/errors.ts`
- `src/data/relativeTime.ts`
- `src/data/mockWorld.ts`
- `src/data/pathProgress.ts`
- `src/data/pathProgress.test.ts`
- `src/data/pathPreview.ts`
- `src/data/seedRewards.ts`
- `src/data/seedRewards.test.ts`
- `src/data/localWorld.ts` — unused Milestone 2 local store
- `src/data/player.ts` — rest coordinates; leftover `PLAYER_FRIEND_ID`
- `src/data/encouragements.ts`
- `supabase/migrations/20261221_milestone3_shared_worlds.sql`
- `supabase/migrations/20261221_milestone6_shop_decorations.sql`
- `supabase/migrations/20261223_milestone7_inventory_shop.sql`
- `supabase/migrations/20261223_milestone7_reflection_bonus.sql`
- `SUPABASE_SETUP.md`
- `.env.example`
- `.env` — local only, gitignored

Assets and scripts:

- `src/assets/` originals
- `src/assets/library/` extracted sprites, path textures, manifest
- `scripts/extract_sprites.py`
- `scripts/make_path_textures.py`
- `scripts/inspect_sprites.py` — leftover debug script

Docs:

- `PROJECT_SPEC.md`
- `DESIGN_SPEC.md`
- `PROGRESS.md`
- `README.md`
- `SUPABASE_SETUP.md`

## Unfinished changes

Milestone 6 feature work is committed and pushed on `milestone-6-shop-decorations`.

Still unfinished:

- This Milestone 6 handoff updates `PROJECT_SPEC.md`, `DESIGN_SPEC.md`, and `PROGRESS.md`. Those edits are local and uncommitted.
- `vercel.json` is untracked. It rewrites all routes to `/index.html` so Vercel can serve invite links and other client-side paths.

Housekeeping still open, not required for the next feature milestone:

- Remove or replace unused leftovers: `SoftNotice.tsx`, `SceneObject.tsx`, `localWorld.ts` write helpers, `inspect_sprites.py`
- Keep runtime sprite metadata in sync with the manifest
- Keep the client catalogue and slot list in sync with the SQL seed data
- Consider code-splitting if the production chunk warning becomes a real concern

## Suggested start for the next agent

1. Read `PROJECT_SPEC.md`, `DESIGN_SPEC.md`, `PROGRESS.md`, and `SUPABASE_SETUP.md`.
2. Confirm `.env` exists and the app opens into the shared meadow for the existing guest session.
3. Confirm the Milestone 6 migration has been applied if shop data does not load.
4. Confirm the live shop lists 16 items. If deletion fails, re-apply `supabase/migrations/20261223_milestone7_inventory_shop.sql`.
5. Ask the user to apply `supabase/migrations/20261223_milestone7_reflection_bonus.sql` if notes still award only the base seeds.
6. Wait for Phase C review before starting Phase D.
7. Note that this handoff, Milestone 7 work, and `vercel.json` may still be uncommitted.
8. Work on a branch unless the user asks otherwise. Do not rebuild the meadow, re-extract assets, rework auth, or add Realtime unless the user asks. Do not enable Cedar, Ivy, or Theo in onboarding.
