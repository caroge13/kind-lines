# Kind Lines — Progress

Handoff for the next agent. Read `PROJECT_SPEC.md` and `DESIGN_SPEC.md` first. A new conversation can continue from these documents and the codebase without the previous chat.

## Status

- Milestone 1 is complete.
- Milestone 1.5 is complete.
- Milestone 2, kindness logging and the interactive path, is complete.
- Milestone 3, backend persistence and shared worlds, is complete and verified with a live Supabase Free project.
- Milestone 4, social presence and friend interactions, is complete.
- Milestone 5, living path progression and gentle fading, is complete.
- Milestone 6, seeds shop, decorations, and world customization, is complete.
- Milestone 7, visual and experience polish, is complete. The user confirmed that everything works.
- Milestone 7 Phase A is approved: nearest-endpoint walking, natural path exit, two-frame walk cycles, and anchored friend/decoration popups.
- The approved shop expansion is live: 16 decorations with the Milestone 7 prices.
- Milestone 7 Phase B is approved: Inventory rename, stacked My Items grid, multi-item sequential placement, and owner-only permanent deletion.
- Milestone 7 Phase C is approved: 50% reflection bonus for non-empty notes, How to Play field guide, and Settings nested inside that panel.
- Milestone 7 Phase D is approved: cream, sage, moss, earth, and blush visual system with distinct CTA, nav, journal, field guide, inventory, speech, and menu treatments.
- Milestone 7 Phase E is approved: lean/smell/sit poses, flower-smelling, bench-sitting, petals, butterflies, and light plant sway.
- Milestone 7 Phase F verification is complete.
- The live shop lists the 16 approved decorations and prices after the Milestone 7 shop migration.
- The live kindness reward includes the 50% reflection bonus for non-empty notes.
- Onboarding now offers Maple, Rio, Luna, Cedar, Ivy, and Theo. Existing profiles keep their saved avatar.
- Earlier friends/notes and persistence goals were absorbed into Milestone 3.
- Account upgrading remains deferred.
- The user asked agents to consult them before major product, UX, architecture, or design decisions.
- Milestone 8, game feel, visual identity, and world expansion, is complete. The user confirmed that everything works.
- Milestone 8 Phase A is approved: stable facing, matching walk frames, slower readable walking, and local ambient strolling.
- Milestone 8 Phase B is approved: two-seat gingham scenery bench, doubled sit time, and Cedar, Ivy, and Theo.
- Milestone 8 Phase C is approved: illustrated UI and simplified Inventory actions.
- Milestone 8 Phase D is approved: larger petals, first-paint meadow, drift tests, and leftover cleanup.
- Milestone 8 Phase E verification is complete.

Last verified on Thursday Dec 24, 2026 for the Milestone 8 handoff:

- `npm test` passed: 50 tests across 10 files
- `npm run lint` passed, with existing informational React warnings only
- `npm run build` passed. The production main JS chunk is 670.73 kB, with the existing larger-than-500 kB warning
- The production bundle still omits the development path preview
- The user confirmed that Milestone 8 works

Last verified on Thursday Dec 24, 2026 for Milestone 8 Phase E:

- `npm test` passed: 50 tests across 10 files
- `npm run lint` passed, with existing informational React warnings only
- `npm run build` passed. The production main JS chunk remains 670.59 kB, with the existing larger-than-500 kB warning
- Walk frames alternate, facing stays stable through a leftward bench walk, and avatars remain fully opaque
- Opening the kindness journal interrupted a bench sit. A kindness walk stayed opaque, awarded the floor reward of 3 seeds, and settled at the far-end rest
- Rio walked to the potted plant, leaned, then smelled the flowers. The gingham bench seated Rio on the right seat, then stood in front of the bench
- Production onboarding and the production join screen offer Maple, Rio, Luna, Cedar, Ivy, and Theo. All 42 character pose sprites loaded from the library
- Inventory purchase, stacked `Mushroom × 3`, sequential placement of two copies, Move, Find, Put away, and confirmed deletion of one copy all worked. Deletion did not refund seeds
- Desktop 1440×900 and mobile 390×844 keep header chrome, Inventory, How to Play, and the kindness journal on screen. Mobile shows “Drag to look around”, and both viewports can pan
- Refresh restored the TestGuest meadow, 62 seeds, and the two remaining mushrooms
- Unauthenticated callers cannot read private tables, write kindness logs, or run `get_meadow_state` / `delete_decorations`. Authenticated guests still cannot write wallets or insert logs directly. The live shop lists 16 items
- `/?pathPreview=1` still opens the development preview and is absent from the production bundle. `/join/:token` serves the invite screen in the production preview, and a member visiting their own invite returns to the meadow

Last verified on Thursday Dec 24, 2026 for Milestone 8 Phase D:

- Falling petals are larger and remain visible near the left cherry blossoms on desktop and after panning a phone
- The first paint shows `meadow.png` behind the loading card. `MeadowScene` initializes camera metrics from the window so the painted meadow can render immediately
- Vitest checks runtime sprite width/height against the library PNGs, and shop catalogue prices plus slot coordinates against the SQL seed data
- Unused leftovers were removed: `SceneObject.tsx`, `SoftNotice.tsx`, `localWorld.ts`, `PLAYER_FRIEND_ID`, and `LocalWorldState`
- The development path preview stays available at `/?pathPreview=1` and is omitted from the production bundle
- The production main JS chunk is 670.59 kB. React, Supabase, and Motion still dominate that size. Inventory stays in the main bundle because it is primary meadow chrome
- Desktop 1440×900 and mobile 390×844 keep header Inventory, petals, and the existing meadow chrome working
- `npm test` passed: 50 tests
- `npm run lint` passed, with existing informational React warnings only
- `npm run build` passed. The production bundle still warns that the main JS chunk is larger than 500 kB

Last verified on Thursday Dec 24, 2026 for Milestone 8 Phase C:

- Illustrated buttons, nav chips, parchment panels, speech cards, and menus use cleaned library copies of the Milestone 8 UI art
- Original `kind_lines_m8_asset_pack/ui` files were left unchanged
- Header Inventory, Invite, seeds, and How to Play stay on screen at 1440×900 and 390×844. On a phone, the world name sits on its own row so it is not truncated
- Inventory selected items show illustration, name, owned / placed / ready counts, a contextual Place in meadow or Find in meadow action, and compact Manage controls
- Placement, cancel, Find, Put away, and delete confirmation still work
- `npm test` passed: 47 tests
- `npm run lint` passed, with existing informational React warnings only
- `npm run build` passed. The production bundle still warns that the main JS chunk is larger than 500 kB

Last verified on Thursday Dec 24, 2026 for Milestone 8 Phase B:

- The permanent scenery bench is the left-lawn gingham bench; purchased benches keep the original wooden sprite and one seat
- The gingham bench has fixed left and right seats, local occupancy, and an 8400ms sit
- Cedar, Ivy, and Theo use the same movement and interaction system as Maple, Rio, and Luna
- Rio sat on the right seat of the new bench without recentering
- `npm test` passed: 47 tests

Last verified on Thursday Dec 24, 2026 for Milestone 8 Phase A:

- Walk-2 sprites for Maple, Rio, and Luna now face the same direction as the first walk frame
- Facing stays stable while walk frames alternate
- Avatars remain fully opaque during kindness walks
- Ambient strolling and flower visits happen locally without path progression
- After a kindness walk, the player remains at the far-end rest and can later stroll from there
- `npm test` passed: 43 tests

Last verified on Wednesday Dec 23, 2026:

- `npm run lint` passed, with existing informational React warnings only
- `npm test` passed: 35 tests, including path progression, decoration slots, inventory stacking, reflection bonus, walk planning, popup placement, and meadow interactions
- `npm run build` passed. The production bundle still warns that the main JS chunk is larger than 500 kB
- Live Supabase project is configured with anonymous auth and the Milestone 3, Milestone 6, Milestone 7 shop, and reflection-bonus migrations
- Guest onboarding, meadow creation, invite join, shared path deepen, private seeds, friend notes, shop purchases, inventory, placement, moving, put-away, and deletion confirmation work
- Header Inventory opens Shop and a stacked My Items grid; identical copies share one tile with a quantity badge
- Closing Inventory also dismisses an unfinished delete confirmation, so reopening does not restore “Let this little treasure go?”
- Header book icon opens How to Play; Settings remains available inside that panel
- The kindness logging panel still presents notes as optional and does not mention the reflection bonus
- A live note log after six earlier UTC contributions awarded 5 seeds, matching the floor reward of 3 plus the 50% reflection bonus
- Phase D restyle keeps the meadow, header, CTA, Inventory, How to Play, Invite, kindness journal, friend notes, decoration menus, placement markers, onboarding, and status screens on the cream / sage / blush system
- Desktop 1440×900 and mobile 390×844 layouts keep the header, CTA, and panels on screen. Mobile shows the pan hint, and friend notes, Inventory, How to Play, plant menus, and the kindness journal stay within the viewport
- The permanent plant and bench open Smell / Sit menus; the player can lean in to smell and sit on the bench
- Petals and butterflies appear in the meadow and stay hidden when reduced motion is requested
- Reduced-motion Smell and Sit jump to the pose without a walk
- Kindness walks start at the nearer path end, traverse in either direction, and settle off the far end
- Friend notes open near the selected avatar, including after a walk
- Path baseline grows with cumulative logs and recent vibrancy fades from contribution timestamps
- Unauthenticated callers cannot run `get_meadow_state` or `delete_decorations`. A missing decoration id returns `decoration_missing`. An authenticated guest with no meadow cannot delete another world’s items
- Development path preview is available at `/?pathPreview=1` and is absent from production output
- Local production preview at `http://localhost:4173/join/:token` serves the invite screen. `vercel.json` rewrites client routes to `/index.html`
- `.env` exists locally and is gitignored
- Git remote is `origin` → `https://github.com/caroge13/kind-lines.git`
- Current branch is `milestone-8-game-feel`, tracking `origin/milestone-8-game-feel` at `3b5e3df`
- `origin/main` is at `80b76a0`, the Milestone 7 merge. Local `main` is behind `origin/main`
- Milestone 6 code remains committed as `09958a2` on `milestone-6-shop-decorations`
- Milestone 7 is committed as `fd3492f` on `milestone-7-visual-polish`
- Milestone 8 Phases A–C are committed as `3b5e3df` on `milestone-8-game-feel`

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
- Walk follows the full current `PATH_D`. Milestone 7 later changed the return so the walker settles off the far end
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
- Hover shows a nickname chip; selection adds a gentle sage highlight
- A one-member meadow shows “Just you for now. Invite a friend whenever you like.”
- Extra lawn slots and realtime were left for later. Ambient meadow life later landed in Milestone 7.

### Milestone 5 — Living path progression and gentle fading

- Permanent baseline uses `0.08 + 0.66 * (1 - exp(-count / 18))`
- Recent vibrancy uses `activityScore = sum(exp(-ageInDays / 9.5))` and `vibrancy = 1 - exp(-activityScore / 3)`
- Quiet paths keep their established core while grass returns around the edges
- Walk deepening still reveals wear under the avatar’s footsteps
- Path evaluation time refreshes on load, window focus, and tab visibility
- Dev-only preview at `/?pathPreview=1` can mock counts, last-activity age, and clock offset
- Vitest covers baseline monotonicity, decay, bounds, and timestamp consistency

### Milestone 6 — Seeds shop, decorations, and world customization

- Header shop overlay with Shop and My Items; Milestone 7 later renamed this to Inventory
- Original catalogue: mushroom 12, watering can 18, potted plant 24, lantern 36, fence 48, bench 60
- Purchases deduct private seeds through `purchase_decoration`, with wallet locking and `client_request_id` retries
- Each purchase creates a distinct owned decoration; copies are allowed
- 22 lawn slots with size classes; placement, moving, and put-away persist in Supabase
- Permanent scenery stays unowned and was spread across the meadow
- The same six fixtures are also shop items, so members can place extra copies
- Friends, scenery, and shop decorations share one `y` sort
- Owners can move or put away their items; friends only see name and “Placed by …”
- Meadow state refreshes on window focus and tab visibility so shared decorations appear after revisit

### Milestone 7 — Visual and experience polish

Phase A, approved:

- Kindness walks start at the nearer path end and settle off the far end
- Walk cycles use two frames
- Friend notes and decoration actions open as anchored popups

Phase B, approved:

- Header Shop renamed to Inventory
- Catalogue expanded to 16 items
- My Items stacks identical copies
- Several copies can be placed in sequence
- Owners can permanently delete unplaced copies, with no seed refund

Phase C, approved:

- Non-empty notes earn a 50% reflection bonus
- How to Play is a short field guide, with Settings nested inside it

Phase D, approved:

- Cream, sage, moss, earth, and blush tokens replace the old purple-tinted chrome
- Primary CTA uses a moss gradient; nav uses cream and sage wash
- Kindness logging uses a lined journal panel
- How to Play uses a field-guide header band
- Friend notes use a blush speech card; decoration actions use a compact earth menu
- `meadow.png` and extracted sprites were left unchanged

Phase E, approved:

- Lean, smell, and sit poses are in the character catalog
- Compatible flowers, plants, and benches offer Smell or Sit
- Idle friends and the current player may occasionally use those interactions, then return home
- Cherry petals, butterflies, and a slight plant sway keep the meadow gently alive
- Cedar, Ivy, and Theo stay out of onboarding

Phase F, complete:

- Regression-tested meadow walking, anchored popups, inventory, placement, move, put-away, deletion confirmation, How to Play, Settings, kindness logging, friend notes, flower smelling, and bench sitting
- Checked desktop and 390×844 mobile layouts
- Rechecked live catalogue prices, the reflection bonus, and deletion authorization
- Confirmed reduced-motion behaviour, production preview routing, and that path preview stays out of the production bundle
- Closing Inventory now clears an unfinished delete confirmation
- The user confirmed that everything works

### Milestone 8 — Game feel, visual identity, and world expansion

Phase A, approved:

- Walk frames share one facing direction, characters turn before walking, and walking is slow enough for footsteps to read
- Ambient strolling stays local and never deepens the path

Phase B, approved:

- Permanent scenery uses the two-seat gingham bench on the left lawn
- Cedar, Ivy, and Theo joined onboarding and share the existing movement and interaction system

Phase C, approved:

- Milestone 8 UI art was cleaned into `src/assets/library/ui/` without modifying the original pack
- Buttons, nav, chips, parchment panels, speech cards, and menus use the illustrated assets through real HTML/CSS controls
- Inventory keeps the stacked grid. The selected item now has one contextual primary action and compact Manage controls for Find, Move, Put away, and Delete

Phase D, approved:

- Falling petals use a larger size so they stay readable near the left blossoms
- First paint preloads and paints `meadow.png` on the meadow fallback color sampled from the art, `#a9ab68`
- Runtime sprite sizes and shop catalogue data are covered by drift tests
- Unused scene, notice, and local-world leftovers were removed
- Production output omits the development path preview. The main JS chunk warning remains because the app libraries dominate the bundle

Phase E, complete:

- Regression-tested movement, bench seating, six avatars, inventory, desktop and mobile layouts, live Supabase security, persistence, and production routing
- The user confirmed that everything works

## Current implementation notes

The app boots through `SessionProvider` and `AppGate`. Guests onboard, create or join a world, then enter `MeadowPage`.

Working interactions:

- Choose a nickname and one of six avatars without email
- Create a meadow and invite friends
- Join from `/join/:token`
- See actual members in the meadow
- Log kindness, walk the path, deepen shared wear, and earn private seeds
- See the path remember cumulative kindness and soften after quiet days
- Refresh restores profile, membership, logs, path, seeds, inventory, and placed decorations
- Click a friend to read their persisted notes
- Close friend notes by clicking outside, pressing Escape, or using ×
- See a quiet invite cue when the meadow still has one member
- Open Inventory, buy decorations, stack owned copies, place several copies in sequence, find them, move them, put them away, and permanently delete copies
- See a friend’s placed decoration and its quiet attribution
- Invite, Inventory, and How to Play open real panels; Settings is nested in How to Play
- Chrome uses illustrated cream, sage, and blush UI art over the cream / sage / blush visual system, with a sage kindness CTA
- Inventory selected items show owned, placed, and ready counts, then Place in meadow or Find in meadow
- Walk with two matching frames, stable facing, and an in-place turn when direction changes
- Stroll locally around the lawn without deepening the path
- Smell compatible flowers or plants, and sit on the two-seat gingham bench or a purchased wooden bench
- See falling petals, drifting butterflies, and slight plant sway
- First paint shows `meadow.png` on the sampled meadow fallback color `#a9ab68`
- Escape closes overlays when a walk is not running, and cancels placement
- Drag to pan when the scaled world is larger than the viewport
- Without `.env`, the app shows a calm unconnected screen
- In development, `/?pathPreview=1` can preview mock path histories

Not working yet, by design:

- Optional account upgrading
- Realtime meadow updates
- Larger environmental activity effects
- Continuous friend idle cycles
- Later content expansion, if requested

Milestone 2 local progress remains in `kind-lines.local-world.v1` and is not imported or deleted.

## Architecture snapshot

- Vite React SPA with React Router
- Vercel SPA hosting, with `vercel.json` rewriting all paths to `index.html`
- Supabase anonymous auth and Postgres on the Free plan
- Browser calls RPCs through `src/services/kindLinesApi.ts`
- Schema, RLS, and secure functions live in:
  - `supabase/migrations/20261221_milestone3_shared_worlds.sql`
  - `supabase/migrations/20261221_milestone6_shop_decorations.sql`
  - `supabase/migrations/20261223_milestone7_inventory_shop.sql`
  - `supabase/migrations/20261223_milestone7_reflection_bonus.sql`
- Path derivation lives in `src/data/pathProgress.ts`
- Path rendering lives in `src/scene/DesirePath.tsx`
- Development path preview lives in `src/components/chrome/PathPreviewPanel.tsx` and is lazy-loaded only when `import.meta.env.DEV` is true
- Walk sequence remains in `src/scene/useKindnessSequence.ts`
- Walk direction and exit rest live in `src/scene/walkPlan.ts`
- Facing, walk frames, turning, and travel duration live in `src/scene/locomotion.ts`
- Ambient lawn waypoints and roam obstacles live in `src/data/meadowRoam.ts`
- Member placement lives in `src/data/memberPlacement.ts`
- Friend notes UI lives in `src/components/chrome/FriendProfilePanel.tsx`
- Permanent scenery lives in `src/data/meadowScenery.ts`
- Shop catalogue and slots live in `src/data/decorations.ts`
- Inventory stacking and quantity selection live in `src/data/inventory.ts`
- Inventory UI lives in `src/components/chrome/InventoryPanel.tsx`
- Placement UI lives in `src/components/chrome/PlacementBar.tsx` and `src/scene/PlacementMarker.tsx`
- Decoration inspection lives in `src/components/chrome/DecorationPanel.tsx`
- Meadow smell/sit targeting lives in `src/data/meadowInteractions.ts`
- Local meadow interactions live in `src/scene/useMeadowLife.ts`
- Petals and butterflies live in `src/scene/AmbientLife.tsx`
- Anchored popup layout lives in `src/scene/popupPosition.ts` and `src/components/chrome/AnchoredPopup.tsx`
- Theme tokens and chrome classes live in `src/index.css`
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

Deletion writes:

1. UI calls `deleteDecorations(ownedIds)` after the owner confirms
2. `delete_decorations` removes only the current owner’s unplaced copies
3. Seeds are not refunded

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

- Runtime `assets.ts` is hand-maintained. Bench and fence already override extractor `anchorX`. Vitest now checks sprite width and height against the library PNGs.
- Shop catalogue prices and slot coordinates are duplicated in `src/data/decorations.ts` and the SQL migrations. The server remains authoritative for purchases and placement. Vitest now checks the TypeScript catalogue and slots against the SQL seed data.
- `scripts/inspect_sprites.py` is a leftover debug script, not part of the asset pipeline.
- Milestone 2 `localStorage` key `kind-lines.local-world.v1` is preserved and unused. The unused `localWorld.ts` helper file was removed.
- Daily seed rewards use a UTC day so the server can enforce them. The client formula file remains a mirror of that logic, including the reflection bonus.
- Git is available; current remote is `origin` → `https://github.com/caroge13/kind-lines.git`.
- Milestone 6 lives on `milestone-6-shop-decorations`. Local `main` is still at the Milestone 5 handoff and is behind `origin/main`, which includes the Milestone 7 merge.
- Walk cycles now use two frames plus bob and flip. Facing hysteresis lives in `src/scene/locomotion.ts`.
- The camera does not follow the walker, so the path start or end can sit near the edge of the initial framing on some viewports.
- After a kindness walk, the current player stays at the far-end rest until refresh. Other browsers never see that stand position.
- `mockWorld.seeds`, `mockWorld.path`, and `mockWorld.friends` are leftover preview fields. Runtime friends, seeds, path, and scenery come from Supabase or `meadowScenery.ts`.
- `nearestPathProgress()` is unused by the current full-path walk.
- Production build warns that the main JS chunk is larger than 500 kB. This is informational only.
- After more than 8 members, placement reuses the 8 lawn slots with a small offset, so later avatars can sit close together.
- Path vibrancy is recalculated on load, focus, and tab visibility. A tab left open and unfocused does not tick the fade every minute.
- Large shop sprites can still overlap visually if neighboring slots are both occupied.
- Refreshing during placement cancels the unsaved placement and leaves the item in inventory.
- If the Milestone 6 migration is missing, the shop overlay opens and reports that the garden shop is not ready yet.
- If the Milestone 7 shop migration is missing, the shop still lists the original six items, and deletion reports that letting treasures go is not ready yet.
- If the reflection-bonus migration is missing, kindness notes still award only the daily base seeds.
- Lint currently reports informational React warnings in `InvitePanel.tsx`, `JoinWorldPage.tsx`, `MeadowPage.tsx`, and `SessionProvider.tsx`.
- How to Play copy in `src/components/chrome/HowToPlayPanel.tsx` currently differs from the last committed Milestone 8 text. Treat the working-tree copy as current unless the user asks to revert it.

## Known visual and technical limitations

- The path reads as worn grass, but it is still simpler than a painted desire line.
- Quiet-path grass regrowth is a mask and texture treatment, not painted meadow growth.
- Sprite art is sharper and darker-outlined than the meadow painting.
- Six unique character sets exist: Maple, Rio, Luna, Cedar, Ivy, and Theo.
- Standalone trees, flowers, rocks, shrubs, grass, and lilies are extracted but not placed.
- Permanent scenery other than the potted plant and bench cannot be selected or moved. Shop decorations can.
- Shop placement uses predefined slots rather than free dragging.
- Anonymous guests lose access if they clear browser storage or switch devices.
- Other members see new contributions and decorations after refresh or revisit, not live.
- Smell, sit, petals, and butterflies are local to the current browser.
- Invite preview can reveal a meadow name to someone who already has a valid token. It does not reveal members, notes, or seeds.
- `meadow.png` is about 2.8 MB. Compression can wait unless load time matters.
- On a narrow phone, early friend slots can sit close to the edges.
- Each kindness walk follows the full path from the nearer end and settles off the far end. The full sequence is longer than the original 2–4 second walk target.
- Some lawn slots sit near the bottom of the meadow, so a placed decoration can sit under the kindness CTA until the camera is panned.
- Header nav chips on a 390-wide phone are about 36px tall.
- Friends have no continuous idle cycle. Short smell and sit interactions are local to the current browser.
- There are 22 decoration slots. A full meadow can feel busy if many large items are placed.
- Sit poses face the viewer, while the bench is drawn in three-quarter view, so seating is aligned by offset.

## Outstanding work

Milestone 8 is complete. The user confirmed that everything works. Remaining planned product work:

- Optional account upgrading, if requested
- Realtime sync, only if later requested
- Extra lawn slots, only if later requested
- Larger environmental activity effects, if later requested
- Broader decoration catalogue, only if later requested
- Further changes and polishes, after the user asks

Original friends/notes and persistence milestones were delivered inside Milestone 3. Milestone 4 polished the existing social loop. Milestone 5 added living path progression. Milestone 6 added the seed shop and owned decorations. Milestone 7 polished walking, inventory, rewards, help, visual chrome, and meadow life. Milestone 8 added game feel, the two-seat bench, three more avatars, illustrated UI, and technical cleanup. Do not rebuild them unless the user asks for a specific enhancement.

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
- `src/scene/walkPlan.ts` — nearer-end choice and far-end rest
- `src/scene/walkPlan.test.ts`
- `src/scene/locomotion.ts` — facing hysteresis, walk frames, turning, travel duration
- `src/scene/locomotion.test.ts`
- `src/scene/popupPosition.ts` — anchored popup placement
- `src/scene/popupPosition.test.ts`
- `src/scene/FriendAvatar.tsx`
- `src/scene/DecorationSprite.tsx` — scenery, shop items, plant sway, and placement preview
- `src/scene/PlacementMarker.tsx`
- `src/scene/AmbientLife.tsx` — petals and butterflies
- `src/scene/useMeadowLife.ts` — smell, sit, and ambient meadow walks
- `src/scene/assets.ts` — runtime sprite catalog
- `src/scene/assets.test.ts` — runtime sprite sizes match library PNGs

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
- `src/components/chrome/AnchoredPopup.tsx`
- `src/components/chrome/PathPreviewPanel.tsx` — development only
- `src/components/chrome/MeadowBackdropScreen.tsx`
- `src/components/ui/SoftPanel.tsx`
- `src/assets/uiAssets.ts` — illustrated UI accents and the help icon
- `src/assets/library/ui/` — cleaned Milestone 8 UI art
- `scripts/clean_m8_ui.py` — fringe cleanup into the library; the original pack stays untouched

Data and backend:

- `src/data/types.ts`
- `src/data/worldTypes.ts`
- `src/data/memberPlacement.ts`
- `src/data/meadowScenery.ts`
- `src/data/meadowInteractions.ts`
- `src/data/meadowInteractions.test.ts`
- `src/data/meadowRoam.ts`
- `src/data/meadowRoam.test.ts`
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
- `src/data/player.ts` — rest coordinates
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
- `src/assets/kind_lines_m7_extra_assets/` supplemental Milestone 7 sprites
- `src/assets/library/` extracted sprites, path textures, ambient sprites, illustrated UI, manifest
- `src/assets/kind_lines_m8_asset_pack/` original Milestone 8 character, bench, and UI art
- `scripts/extract_sprites.py`
- `scripts/make_path_textures.py`
- `scripts/clean_m8_ui.py`
- `scripts/integrate_m8_characters.py`
- `scripts/inspect_sprites.py` — leftover debug script

Docs:

- `PROJECT_SPEC.md`
- `DESIGN_SPEC.md`
- `PROGRESS.md`
- `README.md`
- `SUPABASE_SETUP.md`

## Unfinished changes

Milestone 8 Phases A–C are committed as `3b5e3df` on `milestone-8-game-feel` and pushed to `origin/milestone-8-game-feel`.

Uncommitted local work on `milestone-8-game-feel`:

- Milestone 8 Phase D code: first-paint meadow in `index.html` and `src/index.css`, camera metric init in `MeadowScene.tsx`, larger petals in `AmbientLife.tsx`, lazy path preview in `MeadowPage.tsx`, leftover deletions including `PLAYER_FRIEND_ID` and `LocalWorldState`, catalogue/sprite tests
- How to Play copy tweak in `src/components/chrome/HowToPlayPanel.tsx`
- This handoff update in `PROJECT_SPEC.md`, `DESIGN_SPEC.md`, `PROGRESS.md`, and `README.md`
- `supabase/.temp/cli-latest` is a local CLI cache. It is currently staged and should stay uncommitted
- `.env` stays local and gitignored
- `dist/` is gitignored

Do not commit unless the user asks. If a commit is requested, leave `supabase/.temp/` out of it.

Housekeeping still open, not required for the next feature milestone:

- `scripts/inspect_sprites.py` remains a leftover debug script
- Consider further code-splitting only if the production chunk warning becomes a real concern. Inventory stays in the main bundle because it is primary meadow chrome
- `supabase/.temp/` is not listed in `.gitignore`

## Suggested start for the next agent

1. Read `PROJECT_SPEC.md`, `DESIGN_SPEC.md`, `PROGRESS.md`, and `SUPABASE_SETUP.md`.
2. Confirm `.env` exists and the app opens into the shared meadow for the existing guest session.
3. Confirm the Milestone 6 migration has been applied if shop data does not load.
4. Confirm the live shop lists 16 items. If deletion fails, re-apply `supabase/migrations/20261223_milestone7_inventory_shop.sql`.
5. If notes still award only the base seeds, re-apply `supabase/migrations/20261223_milestone7_reflection_bonus.sql`.
6. Confirm you are on `milestone-8-game-feel`.
7. Treat Milestone 8 as complete. Wait for the user to ask for the next changes or polishes. Do not commit or push unless they ask.
8. Work on a branch unless the user asks otherwise. Do not rebuild the meadow, re-extract assets, rework auth, or add Realtime unless the user asks. Preserve the current How to Play copy unless the user asks to change it.
