"""Clean Milestone 8 UI art into the library. Original pack files stay untouched."""

from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT / "src" / "assets" / "kind_lines_m8_asset_pack" / "ui"
LIBRARY = ROOT / "src" / "assets" / "library" / "ui"

FILES = [
    "primary_sage_button.png",
    "cream_button.png",
    "blush_button.png",
    "small_cream_button.png",
    "soft_sage_button.png",
    "large_parchment_panel.png",
    "speech_bubble_card.png",
    "small_parchment_card.png",
    "help_round_icon.png",
    "leaf_accent.png",
    "pink_flower_accent.png",
    "daisy_accent.png",
    "petal_accent.png",
    "corner_stitch_accent.png",
    "stitched_divider.png",
    "floral_scroll_accent.png",
]


def is_background(r: int, g: int, b: int, a: int) -> bool:
    if a < 14:
        return True
    return r < 22 and g < 22 and b < 22


def is_chroma_fringe(r: int, g: int, b: int, a: int) -> bool:
    # Yellow / lime spill from the original black-sheet extraction.
    if r > 190 and g > 175 and b < 95:
        return True
    # Magenta spill.
    if r > 190 and b > 155 and g < 115:
        return True
    # Pale halo that is not cream paper.
    if a < 90 and r > 225 and g > 220 and b > 205:
        return True
    return False


def neighbors_clear(pixels, x: int, y: int, width: int, height: int) -> bool:
    for dx, dy in (
        (1, 0),
        (-1, 0),
        (0, 1),
        (0, -1),
        (1, 1),
        (-1, -1),
        (1, -1),
        (-1, 1),
    ):
        nx, ny = x + dx, y + dy
        if nx < 0 or ny < 0 or nx >= width or ny >= height:
            return True
        r, g, b, a = pixels[nx, ny]
        if is_background(r, g, b, a):
            return True
    return False


def clean_pass(image: Image.Image) -> Image.Image:
    source = image.convert("RGBA")
    width, height = source.size
    src = source.load()
    cleaned = Image.new("RGBA", source.size)
    dst = cleaned.load()

    for y in range(height):
        for x in range(width):
            r, g, b, a = src[x, y]
            if is_background(r, g, b, a):
                dst[x, y] = (0, 0, 0, 0)
                continue
            if neighbors_clear(src, x, y, width, height) and (
                a < 42 or is_chroma_fringe(r, g, b, a)
            ):
                dst[x, y] = (0, 0, 0, 0)
                continue
            dst[x, y] = (r, g, b, a)
    return cleaned


def clean_image(image: Image.Image) -> Image.Image:
    cleaned = clean_pass(image)
    return clean_pass(cleaned)


def trim(image: Image.Image, pad: int = 2) -> Image.Image:
    alpha = image.getchannel("A")
    mask = alpha.point(lambda value: 255 if value >= 18 else 0)
    bbox = mask.getbbox()
    if bbox is None:
        raise RuntimeError("No visible pixels after cleaning")
    left = max(0, bbox[0] - pad)
    top = max(0, bbox[1] - pad)
    right = min(image.width, bbox[2] + pad)
    bottom = min(image.height, bbox[3] + pad)
    return image.crop((left, top, right, bottom))


def crop_speech_tail(image: Image.Image) -> Image.Image:
    """Drop the baked pointer so the card can 9-slice at any height."""
    pixels = image.load()
    width, height = image.size
    center0 = int(width * 0.38)
    center1 = int(width * 0.62)
    span = max(1, center1 - center0)
    body_bottom = 0
    for y in range(height):
        opaque = sum(1 for x in range(center0, center1) if pixels[x, y][3] >= 40)
        if opaque >= span * 0.92:
            body_bottom = y
    # Drop the leftover inward stitch from the original pointer base.
    return image.crop((0, 0, width, max(1, body_bottom - 10)))


def main() -> None:
    LIBRARY.mkdir(parents=True, exist_ok=True)
    for name in FILES:
        cleaned = trim(clean_image(Image.open(PACK / name)))
        if name == "speech_bubble_card.png":
            cleaned = trim(crop_speech_tail(cleaned), pad=2)
        out_name = name.replace("_", "-")
        cleaned.save(LIBRARY / out_name, "PNG")
        print(f"{out_name}: {cleaned.width}x{cleaned.height}")


if __name__ == "__main__":
    main()
