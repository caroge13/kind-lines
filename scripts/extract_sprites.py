"""Extract reusable sprites from the original Kind Lines sheets.

Original files in src/assets are left untouched. Cropped sprites are written
to src/assets/library. Transparency is preserved and leftover fringe pixels
are cleaned without recoloring the artwork.
"""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "src" / "assets"
LIBRARY = SOURCE / "library"

# Regions are generous crops around each object on the source sheets.
# trim_and_clean() then tightens them to the actual opaque artwork.
SHEETS: dict[str, dict[str, tuple[int, int, int, int]]] = {
    "avatars.png": {
        "characters/maple-idle.png": (220, 10, 460, 340),
        "characters/maple-walk.png": (560, 10, 820, 340),
        "characters/maple-rest.png": (900, 30, 1280, 340),
        "characters/rio-idle.png": (220, 340, 460, 700),
        "characters/rio-walk.png": (560, 340, 840, 700),
        "characters/rio-rest.png": (890, 360, 1280, 710),
        "characters/luna-idle.png": (220, 700, 470, 1070),
        "characters/luna-walk.png": (550, 700, 830, 1070),
        "characters/luna-rest.png": (880, 730, 1280, 1070),
    },
    "fixtures.png": {
        "decorations/bench.png": (30, 120, 650, 580),
        "decorations/lantern.png": (680, 60, 1010, 580),
        "decorations/watering-can.png": (1000, 220, 1400, 560),
        "decorations/potted-plant.png": (70, 600, 410, 1010),
        "decorations/mushroom.png": (480, 700, 760, 990),
        "decorations/fence.png": (820, 630, 1410, 1020),
    },
    "meadow things.png": {
        "vegetation/flowers-white.png": (200, 40, 620, 360),
        "vegetation/flowers-pink.png": (760, 40, 1220, 370),
        "rocks/mossy-rocks.png": (130, 380, 740, 720),
        "vegetation/shrub.png": (770, 370, 1290, 710),
        "vegetation/grass-large.png": (120, 760, 400, 1020),
        "vegetation/grass-medium.png": (390, 840, 560, 1000),
        "vegetation/grass-small.png": (550, 880, 680, 990),
        "vegetation/lilies.png": (760, 710, 1290, 1040),
    },
    "tree.png": {
        "trees/cherry-tree.png": (0, 0, 1086, 1448),
    },
    "tree2.png": {
        "trees/leafy-tree.png": (0, 0, 1086, 1448),
    },
}


def clean_pixel(pixel: tuple[int, int, int, int]) -> tuple[int, int, int, int]:
    r, g, b, a = pixel
    if a < 10:
        return (0, 0, 0, 0)
    # Drop nearly invisible dark fringe left over from sheet extraction.
    if a < 36 and r < 28 and g < 28 and b < 28:
        return (0, 0, 0, 0)
    return (r, g, b, a)


def content_bbox(image: Image.Image, alpha_min: int = 18) -> tuple[int, int, int, int] | None:
    alpha = image.getchannel("A")
    mask = alpha.point(lambda value: 255 if value >= alpha_min else 0)
    return mask.getbbox()


def ground_anchor(image: Image.Image) -> tuple[float, float]:
    """Return the feet/base contact point as fractions of width and height."""
    pixels = image.load()
    width, height = image.size
    lowest = -1
    xs: list[int] = []

    for y in range(height - 1, -1, -1):
        row_xs = [x for x in range(width) if pixels[x, y][3] >= 40]
        if row_xs:
            lowest = y
            band_top = max(0, y - max(4, height // 18))
            for band_y in range(band_top, y + 1):
                xs.extend(x for x in range(width) if pixels[x, band_y][3] >= 40)
            break

    if lowest < 0:
        return (0.5, 1.0)

    # Use the median of the lower contact band so a stray tuft or backpack
    # does not pull the anchor away from the feet or object base.
    band_top = max(0, int(height * 0.88))
    contact_xs = [
        x
        for y in range(band_top, height)
        for x in range(width)
        if pixels[x, y][3] >= 40
    ]
    if not contact_xs:
        contact_xs = xs
    contact_xs.sort()
    anchor_x = contact_xs[len(contact_xs) // 2] / width
    anchor_y = (lowest + 1) / height
    return (round(anchor_x, 4), round(anchor_y, 4))


def extract_sprite(sheet: Image.Image, box: tuple[int, int, int, int]) -> Image.Image:
    cropped = sheet.crop(box).convert("RGBA")
    cleaned = Image.new("RGBA", cropped.size)
    cleaned.putdata([clean_pixel(pixel) for pixel in cropped.get_flattened_data()])
    bbox = content_bbox(cleaned)
    if bbox is None:
        raise RuntimeError(f"No visible pixels in crop {box}")

    pad = 4
    left = max(0, bbox[0] - pad)
    top = max(0, bbox[1] - pad)
    right = min(cleaned.width, bbox[2] + pad)
    bottom = min(cleaned.height, bbox[3] + pad)
    return cleaned.crop((left, top, right, bottom))


def main() -> None:
    manifest: dict[str, dict[str, float | int | str]] = {}

    for sheet_name, sprites in SHEETS.items():
        sheet = Image.open(SOURCE / sheet_name).convert("RGBA")
        for relative_path, box in sprites.items():
            sprite = extract_sprite(sheet, box)
            output = LIBRARY / relative_path
            output.parent.mkdir(parents=True, exist_ok=True)
            sprite.save(output, "PNG")
            anchor_x, anchor_y = ground_anchor(sprite)
            key = relative_path.replace("\\", "/").removesuffix(".png")
            manifest[key] = {
                "src": f"/src/assets/library/{relative_path.replace(chr(92), '/')}",
                "width": sprite.width,
                "height": sprite.height,
                "anchorX": anchor_x,
                "anchorY": anchor_y,
            }
            print(f"{relative_path}: {sprite.width}x{sprite.height} anchor=({anchor_x}, {anchor_y})")

    (LIBRARY / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Wrote {len(manifest)} sprites to {LIBRARY}")


if __name__ == "__main__":
    main()
