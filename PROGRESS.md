# Kind Lines — Progress

Handoff for the next agent. Read `PROJECT_SPEC.md` and `DESIGN_SPEC.md` first.

## Status

- Milestone 1 is complete.
- Milestone 1.5 is complete.
- Milestone 2, kindness logging and the interactive path, is complete.
- Milestone 3, backend persistence and shared worlds, is complete and verified with a live Supabase Free project.
- Milestone 4, social presence and friend interactions, is complete.
- Milestone 5, living path progression and gentle fading, is complete.
- The user confirmed that the current meadow works, including the Milestone 4 and 5 changes.
- Earlier friends/notes and persistence goals were absorbed into Milestone 3.
- Account upgrading remains deferred.
- Do not begin Milestone 6 until the user confirms what it should include.
- The user asked agents to consult them before major product, UX, architecture, or design decisions.

Last verified on Monday Dec 21, 2026:

- `npm run lint` passed, with existing informational React warnings only
- `npm test` passed: 13 path-progression tests
- `npm run build` passed
- Production build still warns that the main JS chunk is larger than 500 kB
- Live Supabase project is configured with anonymous auth and the Milestone 3 migration
- Guest onboarding, meadow creation, invite join, shared path deepen, private seeds, and friend notes work
- Path baseline grows with cumulative logs and recent vibrancy fades from contribution timestamps
- Development path preview is available at `/?pathPreview=1` and is absent from production output
- `.env` exists locally and is gitignored
- Git remote is `origin` → `https://github.com/caroge13/kind-lines.git`, branch `main`
- `origin/main` includes Milestones 1–5 and these handoff docs
- Working tree is expected to be clean on `main` after this commit
- No feature work is half-implemented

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

## Current implementation notes

The app boots through `SessionProvider` and `AppGate`. Guests onboard, create or join a world, then enter `MeadowPage`.

Working interactions:

- Choose a nickname and avatar without email
- Create a meadow and invite friends
- Join from `/join/:token`
- See actual members in the meadow
- Log kindness, walk the path, deepen shared wear, and earn private seeds
- See the path remember cumulative kindness and soften after quiet days
- Refresh restores profile, membership, logs, path, and seeds
- Click a friend to read their persisted notes
- Close friend notes by clicking outside, pressing Escape, or using ×
- See a quiet invite cue when the meadow still has one member
- Invite and Settings open real panels
- Escape closes overlays when a walk is not running
- Drag to pan when the scaled world is larger than the viewport
- Without `.env`, the app shows a calm unconnected screen
- In development, `/?pathPreview=1` can preview mock path histories

Not working yet, by design:

- Optional account upgrading
- Realtime meadow updates
- Shop and decoration placement
- Optional environmental activity effects
- Ambient friend idle motion

Milestone 2 local progress remains in `kind-lines.local-world.v1` and is not imported or deleted.

## Architecture snapshot

- Vite React SPA with React Router
- Supabase anonymous auth and Postgres on the Free plan
- Browser calls RPCs through `src/services/kindLinesApi.ts`
- Schema, RLS, and secure functions live in `supabase/migrations/20261221_milestone3_shared_worlds.sql`
- Path derivation lives in `src/data/pathProgress.ts`
- Path rendering lives in `src/scene/DesirePath.tsx`
- Development path preview lives in `src/components/chrome/PathPreviewPanel.tsx`
- Walk sequence remains in `src/scene/useKindnessSequence.ts`
- Member placement lives in `src/data/memberPlacement.ts`
- Friend notes UI lives in `src/components/chrome/FriendProfilePanel.tsx`
- Predefined decorations still come from `src/data/mockWorld.ts`
- Pending invite tokens use `sessionStorage` via `src/data/pendingInvite.ts`

Contribution data is stored separately from animation state. A refresh during a walk keeps the saved contribution and seeds, and does not replay the animation or award seeds again.

`get_meadow_state` currently returns every log for the current world. Path baseline uses the log count. Vibrancy uses each log’s `createdAt` and the current time. No new tables or scheduled jobs were added for fading.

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

## Known bugs and rough edges

These are real current issues, not future-milestone gaps.

- Decorations and friends are separate layers, so a friend can paint over a decoration that should be in front.
- `MeadowScene` renders nothing until viewport metrics exist, so the first paint can flash the green body background.
- Runtime `assets.ts` is hand-maintained and can drift from `manifest.json`. Bench and fence already override extractor `anchorX`.
- `scripts/inspect_sprites.py` is a leftover debug script, not part of the asset pipeline.
- `src/components/chrome/SoftNotice.tsx` is unused after Invite and Settings became real panels.
- `src/data/localWorld.ts` remains only so the old prototype key is documented and unused.
- `src/data/player.ts` still exports `PLAYER_FRIEND_ID = 'rio'`, but the live player is the authenticated profile id.
- `src/data/seedRewards.ts` comments mention a local calendar day, but live rewards are enforced by `log_kindness` on a UTC day.
- Git is available; current remote is `origin` → `https://github.com/caroge13/kind-lines.git`, branch `main`.
- Milestone 4, Milestone 5, and the current handoff docs are on `origin/main`.
- `dist/` exists from local production builds and is gitignored.
- The walk uses one pose plus bob and flip. Extra frames would make footsteps read more clearly.
- The camera does not follow the walker, so the path start or end can sit near the edge of the initial framing on some viewports.
- `mockWorld.seeds`, `mockWorld.path`, and `mockWorld.friends` are leftover preview fields. Runtime friends, seeds, and path come from Supabase.
- `nearestPathProgress()` is unused by the current full-path walk.
- Daily seed rewards use a UTC day so the server can enforce them. The client formula file remains a mirror of that logic.
- Production build warns that the main JS chunk is larger than 500 kB. This is informational only.
- After more than 8 members, placement reuses the 8 lawn slots with a small offset, so later avatars can sit close together.
- Path vibrancy is recalculated on load, focus, and tab visibility. A tab left open and unfocused does not tick the fade every minute.

## Known visual and technical limitations

- The path reads as worn grass, but it is still simpler than a painted desire line.
- Quiet-path grass regrowth is a mask and texture treatment, not painted meadow growth.
- Sprite art is sharper and darker-outlined than the meadow painting.
- Only three unique character sets exist.
- Standalone trees, flowers, rocks, shrubs, grass, and lilies are extracted but not placed.
- Decorations cannot be selected or moved.
- Anonymous guests lose access if they clear browser storage or switch devices.
- Other members see new contributions after refresh, not live.
- Invite preview can reveal a meadow name to someone who already has a valid token. It does not reveal members, notes, or seeds.
- `meadow.png` is about 2.8 MB. Compression can wait unless load time matters.
- On a narrow phone, early friend slots can sit close to the edges.
- Each kindness walk follows the full path, then the current user returns along the same curve. The full sequence is longer than the original 2–4 second walk target.
- Friends have no ambient idle motion.

## Outstanding work

Confirm Milestone 6 with the user before coding. Remaining planned product work:

- Seeds shop and user decoration placement
- Optional account upgrading, if requested
- Realtime sync, only if later requested
- Ambient idle motion or extra lawn slots, only if later requested
- Optional environmental activity effects, if later requested

Original friends/notes and persistence milestones were delivered inside Milestone 3. Milestone 4 polished the existing social loop. Milestone 5 added living path progression. Do not rebuild them unless the user asks for a specific enhancement.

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
- `package.json`
- `tsconfig.app.json`

Scene:

- `src/scene/MeadowScene.tsx` — camera, pan, layering
- `src/scene/sceneLayout.ts` — 1672×941 cover/pan math
- `src/scene/MeadowBackdrop.tsx`
- `src/scene/DesirePath.tsx` — baseline/vibrancy path rendering and walk overlay
- `src/scene/pathGeometry.ts` — `PATH_D`, path sampling, walk bounds
- `src/scene/useKindnessSequence.ts` — walk lifecycle
- `src/scene/FriendAvatar.tsx`
- `src/scene/SceneObject.tsx`
- `src/scene/assets.ts` — runtime sprite catalog

UI:

- `src/components/chrome/MeadowHeader.tsx`
- `src/components/chrome/KindnessCta.tsx`
- `src/components/chrome/KindnessModal.tsx`
- `src/components/chrome/KindnessFeedback.tsx`
- `src/components/chrome/FriendProfilePanel.tsx`
- `src/components/chrome/InvitePanel.tsx`
- `src/components/chrome/SettingsPanel.tsx`
- `src/components/chrome/PathPreviewPanel.tsx` — development only
- `src/components/chrome/MeadowBackdropScreen.tsx`
- `src/components/chrome/SoftNotice.tsx` — unused leftover
- `src/components/ui/SoftPanel.tsx`

Data and backend:

- `src/data/types.ts`
- `src/data/worldTypes.ts`
- `src/data/memberPlacement.ts`
- `src/data/pendingInvite.ts`
- `src/data/errors.ts`
- `src/data/relativeTime.ts`
- `src/data/mockWorld.ts`
- `src/data/pathProgress.ts`
- `src/data/pathProgress.test.ts`
- `src/data/pathPreview.ts`
- `src/data/seedRewards.ts`
- `src/data/localWorld.ts` — unused Milestone 2 local store
- `src/data/player.ts` — rest coordinates; leftover `PLAYER_FRIEND_ID`
- `src/data/encouragements.ts`
- `supabase/migrations/20261221_milestone3_shared_worlds.sql`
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

No feature work is half-implemented. The current source matches Milestones 1–5, and those completed changes belong on `main`.

Housekeeping still open, not required for the next feature milestone:

- Remove or replace unused leftovers: `SoftNotice.tsx`, `localWorld.ts` write helpers, `inspect_sprites.py`
- Keep runtime sprite metadata in sync with the manifest
- Consider code-splitting if the production chunk warning becomes a real concern

## Suggested start for the next agent

1. Read `PROJECT_SPEC.md`, `DESIGN_SPEC.md`, `PROGRESS.md`, and `SUPABASE_SETUP.md`.
2. Confirm `.env` exists and the app opens into the shared meadow for the existing guest session.
3. Confirm that `origin/main` includes Milestones 1–5 and these handoff docs.
4. Ask the user to confirm what Milestone 6 should include. The likely candidate is the seeds shop.
5. Work on a branch from `main` unless the user asks otherwise. Do not rebuild the meadow, re-extract assets, rework auth, or add Realtime unless the user asks.
