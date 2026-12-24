"""Copy cleaned Milestone 8 character and bench sprites into the library.

Original pack files stay untouched. Fringe is removed without recoloring.
"""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT / "src" / "assets" / "kind_lines_m8_asset_pack"
LIBRARY = ROOT / "src" / "assets" / "library"

CHARACTERS = {
    "cedar": {
        "idle": "cedar_idle.png",
        "walk": "cedar_walk_1.png",
        "walk-2": "cedar_walk_2.png",
        "rest": "cedar_rest.png",
        "lean": "cedar_flower_lean.png",
        "smell": "cedar_flower_smell.png",
        "sit": "cedar_bench_sit.png",
    },
    "ivy": {
        "idle": "ivy_idle.png",
        "walk": "ivy_walk_1.png",
        "walk-2": "ivy_walk_2.png",
        "rest": "ivy_rest.png",
        "lean": "ivy_flower_lean.png",
        "smell": "ivy_flower_smell.png",
        "sit": "ivy_bench_sit.png",
    },
    "theo": {
        "idle": "theo_idle.png",
        "walk": "theo_walk_1.png",
        "walk-2": "theo_walk_2.png",
        "rest": "theo_rest.png",
        "lean": "theo_flower_lean.png",
        "smell": "theo_flower_smell.png",
        "sit": "theo_bench_sit.png",
    },
}


def is_fringe_color(r: int, g: int, b: int) -> bool:
    if r > 210 and g > 200 and b > 200:
        return True
    if r > 190 and g > 170 and b < 90:
        return True
    if r > 170 and g < 80 and b < 80:
        return True
    if r > 200 and g < 120 and b > 160:
        return True
    return False


def neighbors_transparent(pixels, x: int, y: int, width: int, height: int) -> bool:
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
        nx, ny = x + dx, y + dy
        if nx < 0 or ny < 0 or nx >= width or ny >= height:
            return True
        if pixels[nx, ny][3] < 12:
            return True
    return False


def clean_image(image: Image.Image) -> Image.Image:
    source = image.convert("RGBA")
    width, height = source.size
    src = source.load()
    cleaned = Image.new("RGBA", source.size)
    dst = cleaned.load()

    for y in range(height):
        for x in range(width):
            r, g, b, a = src[x, y]
            if a < 14:
                dst[x, y] = (0, 0, 0, 0)
                continue
            if neighbors_transparent(src, x, y, width, height) and (
                a < 210 or is_fringe_color(r, g, b)
            ):
                dst[x, y] = (0, 0, 0, 0)
                continue
            dst[x, y] = (r, g, b, a)
    return cleaned


def content_bbox(image: Image.Image, alpha_min: int = 18):
    alpha = image.getchannel("A")
    mask = alpha.point(lambda value: 255 if value >= alpha_min else 0)
    return mask.getbbox()


def trim(image: Image.Image) -> Image.Image:
    bbox = content_bbox(image)
    if bbox is None:
        raise RuntimeError("No visible pixels after cleaning")
    pad = 4
    left = max(0, bbox[0] - pad)
    top = max(0, bbox[1] - pad)
    right = min(image.width, bbox[2] + pad)
    bottom = min(image.height, bbox[3] + pad)
    return image.crop((left, top, right, bottom))


def ground_anchor(image: Image.Image) -> tuple[float, float]:
    pixels = image.load()
    width, height = image.size
    lowest = -1
    for y in range(height - 1, -1, -1):
        if any(pixels[x, y][3] >= 40 for x in range(width)):
            lowest = y
            break
    if lowest < 0:
        return (0.5, 1.0)

    band_top = max(0, int(height * 0.88))
    contact_xs = [
        x
        for y in range(band_top, height)
        for x in range(width)
        if pixels[x, y][3] >= 40
    ]
    if not contact_xs:
        contact_xs = [x for x in range(width) if pixels[x, lowest][3] >= 40]
    contact_xs.sort()
    return (
        round(contact_xs[len(contact_xs) // 2] / width, 4),
        round((lowest + 1) / height, 4),
    )


def save_sprite(image: Image.Image, relative: str, manifest: dict) -> None:
    output = LIBRARY / relative
    output.parent.mkdir(parents=True, exist_ok=True)
    image.save(output, "PNG")
    anchor_x, anchor_y = ground_anchor(image)
    key = relative.replace("\\", "/").removesuffix(".png")
    manifest[key] = {
        "src": f"/src/assets/library/{relative.replace(chr(92), '/')}",
        "width": image.width,
        "height": image.height,
        "anchorX": anchor_x,
        "anchorY": anchor_y,
    }
    print(f"{relative}: {image.width}x{image.height} anchor=({anchor_x}, {anchor_y})")


def main() -> None:
    manifest: dict[str, dict[str, float | int | str]] = {}

    for name, poses in CHARACTERS.items():
        for pose, filename in poses.items():
            source = Image.open(PACK / "characters" / name / filename)
            sprite = trim(clean_image(source))
            save_sprite(sprite, f"characters/{name}-{pose}.png", manifest)

    bench = trim(clean_image(Image.open(PACK / "world" / "two_person_gingham_bench.png")))
    save_sprite(bench, "decorations/gingham-bench.png", manifest)

    meta_path = LIBRARY / "m8-sprites.json"
    meta_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Wrote {len(manifest)} cleaned sprites")


if __name__ == "__main__":
    main()
