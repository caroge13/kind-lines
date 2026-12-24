# Kind Lines — Design Spec

This document describes the current visual system and the rules a later milestone should keep.

## Visual language

- Soft illustrated meadow with a light storybook feel.
- The mock target is pastel, three-quarter view, world-first.
- Character and prop sprites are pixel-art / chibi. They sit on a painterly meadow.
- Warm cream UI, sage and moss accents, blush for speech and gentle destructive actions, rounded panels, understated warm shadows.
- Font: Nunito.
- The world stays primary. Chrome is lightweight and secondary.
- Tokens and reusable classes live in `src/index.css`.

Palette in use:

- cream `#f6efe3` / panel `#fff8ee` / beige `#eadcc8`
- ink `#3d342c` / soft `#6f6258`
- sage `#6f8b5c` / moss `#4f6843` / sage wash `#e5eedc`
- earth `#8a6a4c` / path `#c4a07a`
- blush `#d7a0a6` / blush wash `#f6e6e6` / danger `#8b4d58`
- meadow fallback background `#a9ab68`, sampled from `meadow.png`
- active presence sage `#6f8b5c`

Button and surface roles:

- Primary CTA and main actions: illustrated sage button art with cream text
- Header nav and chips: illustrated cream button art; Invite and the active Inventory tab use soft sage art
- Secondary actions: illustrated cream button art with earth text
- Soft actions: illustrated sage wash button art with moss text
- Delete actions: illustrated blush button art
- Compact steppers, shop Buy buttons, and small Manage controls use a quiet sage pill
- Panels, Inventory, How to Play, Invite, and onboarding: illustrated large parchment frame
- Journal panels: lined cream paper inside the parchment frame
- Friend notes: illustrated speech-bubble card, still anchored near the avatar
- Decoration menus: illustrated small parchment card
- Botanical accents stay sparse: a daisy on Inventory, a floral scroll on How to Play, and stitched dividers on journal, guide, and Manage sections

`SoftPanel` variants: `panel`, `inventory`, `journal`, `guide`, `speech`, `menu`, `chip`.

## UI chrome

Keep this layout unless the user asks to change it.

- Top left: Kind Lines brand, world name
- Top right: seeds, Inventory, Invite, How to Play
- Bottom center: “I did something kind!”
- Friend notes: anchored speech popup near the selected avatar, with illustrated speech-bubble art and a small pointer
- A one-member meadow shows “Just you for now. Invite a friend whenever you like.” under the world name. It does not show member counts.
- Kindness modal: bottom-aligned on small screens, centered on `sm+`
- Kindness feedback: quiet message and seed reward above the CTA
- Invite/How to Play/Inventory: small panel at top right
- Onboarding, create-world, join, and status screens use the meadow backdrop and the same cream panel language
- Escape closes overlays when a walk is not running
- Opening one overlay closes the others

Invite panel:

- Short message: “Come grow a little kindness with us 🌱”
- Shareable invite link
- Copy Link, which becomes “Link copied” after a successful copy
- Make a new link, which rotates and revokes the previous token

How to Play panel:

- Opens from the book icon in the header
- Feels like a small field guide: what Kind Lines is, how to play, and a little extra
- The opening heading is “What is Kind Lines?”
- The opening copy explains desire paths: trails that form when people keep walking across grass instead of staying on the path, and that more walking deepens the path
- Mentions the optional 50% reflection bonus for notes, and only here
- Clarifies that logging stays unlimited, daily seed rewards diminish, notes are visible to friends, and there are no leaderboards or punitive streaks
- Settings lives as a discreet button in this panel
- Settings still shows nickname, avatar, and the browser-saved guest explanation
- No account-upgrade flow yet

Inventory panel:

- Two quiet tabs: Shop and My Items
- Shows the private seed balance
- Catalogue rows show the sprite, name, price, and Buy
- Unaffordable items stay visible with Need seeds
- My Items uses a stacked grid. Identical copies share one tile with a quantity badge
- Empty inventory: “You haven't collected any little treasures yet.”
- Unplaced items can be placed, including several copies in sequence. Placed items can be found, moved, or put away.
- A selected item shows its illustration, name, and owned / placed / ready counts
- The primary action is **Place in meadow** when ready copies exist, with a quantity stepper when more than one copy is ready. If every copy is already placed, the primary action is **Find in meadow**
- When some copies are ready and some are placed, placement stays primary and placed copies stay reachable in Manage
- Manage holds compact Find, Move, Put away, and Delete controls. Delete keeps a quantity stepper when more than one copy is owned
- Owners can permanently delete copies after confirming “Let this little treasure go?”
- Closing Inventory also dismisses an unfinished delete confirmation
- No refunds or resale

Placement:

- Choosing Place closes Inventory and shows soft markers on valid empty slots
- Tapping a marker shows a semi-transparent preview
- Place confirms. Cancel keeps the item in inventory.
- The kindness CTA is hidden while placing
- Owners who tap their decoration see a compact parchment menu with Move and Put away, plus Smell or Sit when the item supports it
- Friends who tap a decoration see its name and “Placed by …”
- The permanent potted plant and bench also open Smell or Sit menus. Other permanent scenery stays unclickable.

Kindness logging is day-neutral:

- Prompt: “What kind thing did you do today?”
- Optional note, max 200 characters
- Placeholder: “Checked in on a friend, helped someone out...”
- “Leave a note” submits the current note, or a step with no note if the field is empty
- “Just take a step” submits with no note
- Ctrl/Cmd+Enter submits from the note field
- The CTA label becomes “Walking the path…” and submit actions lock while the sequence is running
- The logging panel does not mention the reflection bonus
- Failed saves reopen the modal with a short friendly error and do not deepen the path or award seeds
- After a successful walk, one of these messages appears: “Every little step counts.”, “Another step toward a kinder world.”, “Little things make a difference.”, “The path grows with you.”

Friend avatars:

- Hover or keyboard focus shows the nickname chip and a small lift
- The selected friend scales slightly and gets a gentle sage shadow
- Clicking a friend opens that member’s notes
- Friends stay in the meadow whether or not they were recently active

Friend notes:

- Show nickname, current-pose avatar thumbnail, status, and recent written notes
- Resting status uses muted ink. Active status uses sage.
- Contributions without notes deepen the path but do not appear as empty note rows
- Empty history uses “No notes yet. Quiet steps still help the path grow.”
- Show at most 8 written notes, newest first
- Long notes wrap. The notes list scrolls when it would otherwise overflow the panel.
- Clicking outside the panel, the × button, or Escape closes it
- The speech popup stays near the selected avatar when there is room, and remains usable on small screens
- Do not show seed balances, rankings, or exact contribution counts

Keep celebrations quiet. No confetti or competitive scoring.

Do not show missed-day counters, streak warnings, or “your meadow is dying” messages.

## Scene architecture

Logical world: **1672 × 941**.

Objects are placed in world coordinates. The world is uniformly scaled to cover the viewport, then panned if needed. Do not place scene objects in raw viewport pixels.

Layers, back to front:

1. `meadow.png` background
2. Dynamic SVG desire path
3. Falling petals and drifting butterflies
4. Permanent scenery, placed shop decorations, and friend avatars, anchored at the ground and sorted together by `y`
5. Placement markers while placing
6. UI overlays

`DecorationSprite` and `FriendAvatar` share one rule: stored `x/y` is the feet or base, not the top-left corner. Runtime rendering uses `DecorationSprite` for scenery and shop items.

```
left = x * worldScale - width * anchorX
top  = y * worldScale - height * anchorY
```

Avatar display height is 132 world units, or 118 for `rest` and `sit`. Width follows the sprite aspect ratio. When a sprite is flipped to face left, `anchorX` is mirrored as `1 - anchorX`.

Runtime anchors live in `src/scene/assets.ts`. `src/assets/library/manifest.json` stores extractor anchors. Bench and fence currently override the manifest and use `anchorX: 0.5` so they sit visually centered.

## Desire path

The path is the defining visual metaphor. It is not baked into the background.

Rules:

- One shared curve: `PATH_D` in `src/scene/pathGeometry.ts`
- Walking and deepening follow that same curve
- Irregular edges, organic texture, subtle colour variation
- Grass remains visible in and around the path
- Wear should look like grass being worn away, not a brown line becoming more opaque
- The curve stays in open lawn and avoids trees, rocks, pond, and other major features
- The current curve starts at `(812, 918)` and ends at `(872, 332)` so the worn trail stays out of the distant trees

`DesirePath` accepts:

- `baseline` — permanent wear from cumulative kindness
- `vibrancy` — recent activity
- `reveal` — how far along the path is shown, 0 to 1
- optional walk reveal — the stretch currently deepening under the walker’s feet

A new meadow starts almost invisible. Permanent baseline and recent vibrancy are derived from shared contributions and the current time. During a walk, the established path stays at the previous look while fresher wear follows the walker. After the walk, the full path eases to the new combined level.

Baseline and vibrancy:

```
baseline = 0.08 + 0.66 * (1 - exp(-count / 18))
activityScore = sum(exp(-ageInDays / 9.5))
vibrancy = 1 - exp(-activityScore / 3)
```

Tuning parameters:

- `BASELINE_K = 18` — how quickly the permanent trail establishes
- `BASELINE_START = 0.08` / `BASELINE_RANGE = 0.66` — faint start and mature ceiling
- `ACTIVITY_DECAY_DAYS = 9.5` — how fast recent wear softens
- `VIBRANCY_SATURATION = 3` — how quickly same-day logs add freshness

Baseline never decreases. Vibrancy fades continuously with the age of each contribution. After about 30 quiet days, the path sits close to its permanent baseline. There is no weekly reset.

The renderer uses the two values separately:

- baseline drives the lasting dirt core, worn-grass body, and trail definition
- vibrancy drives flattened grass, footprints, edge contrast, and how much lawn shows through

A quiet path lets grass return around the edges. It does not fade by turning a brown line transparent. A mature quiet path remains recognizable. Logging kindness restores some recent definition under the walker’s feet.

Combined walk intensity:

```
wear = clamp(baseline * 0.78 + vibrancy * 0.28, 0.08, 0.92)
freshWear = min(1, max(nextWear, previousWear + 0.16))
```

Rendering layers:

1. Flattened meadow-grass halo
2. Worn grass band
3. Soft remaining-grass highlight
4. Patchy earth clumps
5. Simple paired footprint ellipses from `PATH_FOOTPRINTS`

Textures in `src/assets/library/path/` are sampled from `meadow.png`:

- `flattened-grass.png`
- `worn-grass.png`
- `dirt.png`

SVG noise displacement and masks break the stroke so original lawn shows through. Walking and deepening both sample the mounted `PATH_D` with `getPointAtLength()`. The path SVG clips overflow so wear cannot paint outside the meadow.

Approximate visual ladder, calibrated in the development preview:

- 0 contributions: almost invisible
- 1 contribution: faint but noticeable trace
- 5 contributions: emerging desire line
- 15 contributions: recognizable trail
- 50 contributions: well-established path
- 100 contributions: mature path that stays natural, not a road

`PATH_D`:

```
M 812 918 C 786 858, 838 822, 808 768 C 774 706, 858 678, 836 616 C 812 548, 748 528, 786 468 C 828 402, 906 392, 872 332
```

Development path preview:

- Only during `npm run dev`, with `/?pathPreview=1`
- Can mock contribution count, last-activity age, and a clock offset
- Does not write logs or seeds
- Not part of the player-facing UI

## Walk animation

The current user walks the path. The walk starts from wherever the player is currently standing: the lawn slot on first load, or the previous exit rest after a kindness walk.

Sequence:

1. Ease from the current stand to the nearer path end
2. If the needed facing differs from the current facing, turn in place first
3. Walk the full curve with a two-frame walk cycle, a small footstep bob, and a horizontal flip when travel is leftward
4. Pause at the far path end while seeds and the encouragement appear
5. Step off the far end to an open rest spot, avoiding the path and nearby obstacles

The walk does not retrace the path back to the original lawn slot.

Position, facing, and walk frame are separate. Both walk frames face the same direction. Facing updates only when horizontal travel exceeds 10 world units, so a slight curve does not flip the sprite mid-stride.

Current timings:

- prepare: 980 ms
- in-place turn, when facing changes: 360 ms
- walk: 9800 ms
- walk-frame interval: 280 ms
- complete: 780 ms
- step off the path: 1180 ms

After the walk, the player stays at that exit rest until the next kindness log or a page refresh. Refresh restores the deterministic lawn slot. Ambient strolling can later start from that rest.

Reduced-motion skips travel and applies the deepen, seeds, message, and exit rest immediately.

The camera does not follow the walker. On some viewports the path start or end may sit near the edge of the initial framing.

Remote members do not animate when someone else logs kindness. Other browsers see the deeper path after refresh.

## Current scene contents

Friends are live world members. Placement is deterministic from join order in `src/data/memberPlacement.ts`:

| Slot | Ground x,y |
|---|---|
| 1 | 852, 748 |
| 2 | 692, 678 |
| 3 | 978, 612 |
| 4 | 760, 820 |
| 5 | 1048, 736 |
| 6 | 588, 742 |
| 7 | 1112, 648 |
| 8 | 908, 668 |

The first three positions were chosen so a phone crop can keep the path, header, CTA, and early friends visible. Extra members cycle through the same slots with a small offset.

Avatars appear idle if they walked the path within 24 hours, otherwise resting. A member who has never walked stays idle for 24 hours after joining. The current user walks during their own kindness log, then returns to idle. Status text stays gentle: “Standing by the path”, “Stopped by the meadow”, or “Resting in the meadow”.

Permanent unowned scenery, spread across the meadow:

| Object | Ground x,y | Scale |
|---|---|---|
| mushroom | 448, 872 | 0.28 |
| lantern | 468, 528 | 0.22 |
| potted plant | 692, 418 | 0.20 |
| gingham bench | 408, 604 | 0.20 |
| watering can | 1148, 892 | 0.20 |
| fence | 1396, 488 | 0.22 |

Shop decorations use the same sprites and scales. There are 22 lawn slots: 8 small, 8 medium, and 6 large. Slot coordinates live in `src/data/decorations.ts` and the Milestone 6 migration. Keep those two lists in sync.

Shop catalogue and prices:

| Item | Price |
|---|---|
| mushroom | 12 |
| lavender | 14 |
| pink flowers | 14 |
| white flowers | 14 |
| mossy rock | 16 |
| sunflower | 16 |
| hydrangea | 18 |
| watering can | 18 |
| garden signpost | 22 |
| potted plant | 24 |
| flowering shrub | 26 |
| garden shrub | 28 |
| birdbath | 34 |
| lantern | 36 |
| fence | 48 |
| wooden bench | 60 |

Smellable items: potted plant, lavender, sunflower, hydrangea, flowering shrub, pink flowers, and white flowers. Sit targets: the permanent gingham bench, and any purchased wooden bench.

During placement, friend and decoration clicks are disabled, the kindness CTA is hidden, and the mobile pan hint is hidden.

Meadow life:

- Maple, Rio, Luna, Cedar, Ivy, and Theo have lean, smell, and sit poses in addition to idle, walk, walk-2, and rest
- The permanent scenery bench is the two-seat gingham bench on the left lawn. Purchased benches keep the original wooden sprite and one seat
- The gingham bench has fixed left and right seats. A solo sitter stays on the claimed seat. A third visitor chooses another activity
- Sitting lasts 8400ms, twice the earlier 4200ms sit. After standing, the sitter steps to the front of the bench
- Walk frames share one facing direction. Characters turn in place, then walk. Facing stays locked for that walk instead of flipping mid-stride
- Walking is slow enough for footsteps to read, rather than a glide
- The current player can smell compatible flowers or plants, or sit on a bench, from the object menu
- Idle friends and the current player occasionally stroll to nearby lawn waypoints, pause, and sometimes smell flowers or sit
- Ambient strolling stays local, never deepens the path, and never awards seeds
- Resting friends stay still
- After a kindness walk, the player steps aside, rests briefly, then may stroll from that spot
- Kindness walking interrupts ambient activity and takes priority
- Avatars stay fully opaque during a kindness walk; only locked controls fade
- Interactions pause during kindness walks, placement, and open panels
- A few cherry petals fall near the left blossoms, and one or two butterflies drift across the lawn. Petals are sized to stay readable on desktop and phone
- The first paint preloads `meadow.png` and uses that art, plus the sampled meadow fallback color, while session and world data load
- Placed plants and flowers sway very slightly
- Reduced motion hides petals, butterflies, sway, and ambient walks; a chosen Smell or Sit still appears briefly without travel

Do not add the standalone trees or extra vegetation on top of the painted background unless the user asks.

## Assets

Original files stay in `src/assets/`:

| File | Size | Notes |
|---|---|---|
| `meadow.png` | 1672×941 RGB | Pathless illustrated meadow. Background only. |
| `avatars.png` | 1448×1086 RGBA | Maple, Rio, Luna × idle / walk / rest |
| `fixtures.png` | 1448×1086 RGBA | Bench, lantern, watering can, plant, mushroom, fence |
| `meadow things.png` | 1448×1086 RGBA | Flowers, shrub, rocks, grass, lilies |
| `tree.png` | 1086×1448 RGBA | Cherry tree |
| `tree2.png` | 1086×1448 RGBA | Leafy tree |
| `kind_lines_m7_extra_assets/` | isolated RGBA PNGs | Walk-2 frames, extra decorations, ambient sprites, idle-only Cedar / Ivy / Theo |
| `kind_lines_m8_asset_pack/` | isolated RGBA PNGs | Cedar / Ivy / Theo full pose sets, two-person gingham bench, illustrated UI |

Sprite sheets already have transparency. Extraction crops, trims, and cleans fringe. It does not recolor the art.

Extracted library:

- `characters/` — idle, walk, walk-2, rest, lean, smell, and sit for Maple, Rio, Luna, Cedar, Ivy, and Theo
- `decorations/` — original fixtures plus the approved shop extras and the gingham scenery bench
- `ambient/` — 3 cherry petals and 2 butterfly poses
- `vegetation/` — flowers, shrub, grass, lilies
- `rocks/mossy-rocks.png`
- `trees/` — cherry and leafy trees
- `path/` — wear textures
- `ui/` — cleaned illustrated buttons, panels, speech cards, help icon, and botanical accents. Rebuild with `python scripts/clean_m8_ui.py`. The original pack files stay untouched.
- `manifest.json` — size and extractor anchors

`src/scene/assets.ts` is the runtime catalog. It imports the meadow, path textures, character poses, shop decorations, and ambient sprites. Illustrated UI art is imported from `src/assets/uiAssets.ts` and `src/index.css`. Unused extracted assets stay on disk for later. Onboarding offers Maple, Rio, Luna, Cedar, Ivy, and Theo.

To add a sprite:

1. Add or adjust a crop in `scripts/extract_sprites.py`, or drop a cleaned isolated PNG into the library.
2. Run `python scripts/extract_sprites.py` when using the extractor.
3. Import the PNG in `src/scene/assets.ts` with size and ground anchor.
4. Place it with world coordinates.

If extraction changes a used sprite’s size, update `assets.ts`. The runtime catalog does not read `manifest.json` automatically. Vitest checks each runtime sprite’s width and height against the matching library PNG. Shop catalogue prices and slot coordinates are also checked against the SQL seed migrations.

Character reuse: if `characterKey` is unknown, `resolveCharacterKey()` picks one of the six known avatars from a hash of friend id.

Walk sprites currently face right. Flip them when travel is leftward.

## Responsiveness

- Desktop: show as much of the full meadow as practical.
- Mobile: same world, cover/pan, avatars large enough to tap.
- Initial mobile framing keeps the path and the first meadow friends in view.
- Header controls must stay fully on screen on narrow phones.
- On a phone, the world name sits on its own row so it is not truncated.
- A “Drag to look around” hint appears below `md` when panning is possible.
- On a narrow phone, early friend slots can sit close to the edge but should remain tappable.
- The kindness panel must stay usable on small screens.
- Friend notes stay near the selected avatar and leave the kindness CTA reachable.
- The Inventory panel must fit on a phone. Placement must work by tapping markers, without hover.
- During placement, the kindness CTA stays hidden so it does not cover the meadow.

## Visual limitations to respect

- The path is an SVG wear treatment, not a painted trail.
- Quiet-path grass regrowth is a mask and texture treatment, not painted meadow growth.
- Sprite outlines are darker and sharper than the background painting.
- Six unique character sets exist: Maple, Rio, Luna, Cedar, Ivy, and Theo.
- Walk animation uses two frames plus bob and flip.
- Shop placement uses predefined lawn slots rather than free dragging.
- Permanent scenery stays in the meadow even after shop items are placed.
- Friend notes hide contributions that have no written note.
- Friends have no continuous idle cycle. They stay in pose unless a short smell or sit interaction is running.
- Sit poses face the viewer, while the bench is drawn in three-quarter view, so seating is aligned by offset rather than a bench-matched sit drawing.
- After a kindness walk, the player stays at the far-end rest until refresh. Other browsers do not see that stand position.
