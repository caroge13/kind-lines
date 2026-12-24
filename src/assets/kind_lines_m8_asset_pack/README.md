# Kind Lines — Milestone 8 asset pack

Directories:
- `characters/{cedar,ivy,theo}`: cropped idle, walking frames, rest and flower interaction poses, plus **composite** bench-sit references.
- `world/two_person_gingham_bench.png`: replacement wide bench, transparent background; intended for two fixed independent seat anchors.
- `ui/`: illustrated panels, buttons, speech-bubble cards, icon, floral accents. These are optional *artwork layers* for real HTML/CSS interactive components.
- `source_sheets/`: untouched original sheets.
- `ASSET_MANIFEST.json`: dimensions and paths of all crops.

## Important limitations
1. Use `*_bench_sit.png` for standalone sitting. These were background-separated from an opaque sprite sheet; verify transparency and alignment. `*_bench_sit_composite_REFERENCE.png` depicts a seated character **with a bench baked into the art** and should NOT be put directly atop the shared bench.
2. The generated bench includes decorative grass at its feet. Position the bench to the left of the meadow, but check collision/ground anchors visually with two avatar positions.
3. Button art needs responsive treatment: retain accessible button semantics, real text layers, and keyboard focus; for irregular assets, test 9-slice/border-image or background + CSS border before shipping.
4. These generated assets need visual QA against the existing meadow and character dimensions. No exact anchor coordinates are implied by the art files.
5. Use this asset kit as a stylistic starting point rather than forcing every interface element to use its illustrated panel background.
