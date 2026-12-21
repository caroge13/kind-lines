"""Build path textures from the illustrated meadow so wear matches the grass."""

from __future__ import annotations

import random
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
MEADOW = ROOT / "src" / "assets" / "meadow.png"
OUT = ROOT / "src" / "assets" / "library" / "path"
SIZE = 256


def crop_grass(meadow: Image.Image) -> Image.Image:
    # Open lawn near the middle of the meadow, away from rocks and trees.
    patch = meadow.crop((690, 470, 1018, 798)).convert("RGB")
    return patch.resize((SIZE, SIZE), Image.Resampling.BICUBIC)


def make_seamless(image: Image.Image) -> Image.Image:
    offset = ImageOps.invert(Image.new("L", image.size, 0))
    shifted = Image.new("RGB", image.size)
    half_x = image.width // 2
    half_y = image.height // 2
    shifted.paste(image.crop((half_x, half_y, image.width, image.height)), (0, 0))
    shifted.paste(image.crop((0, half_y, half_x, image.height)), (half_x, 0))
    shifted.paste(image.crop((half_x, 0, image.width, half_y)), (0, half_y))
    shifted.paste(image.crop((0, 0, half_x, half_y)), (half_x, half_y))

    mask = Image.new("L", image.size, 0)
    pixels = mask.load()
    for y in range(image.height):
        for x in range(image.width):
            dx = min(x, image.width - 1 - x) / (image.width / 2)
            dy = min(y, image.height - 1 - y) / (image.height / 2)
            edge = 1 - min(dx, dy)
            pixels[x, y] = int(max(0, min(255, (edge - 0.62) * 420)))
    mask = mask.filter(ImageFilter.GaussianBlur(radius=18))
    return Image.composite(shifted, image, mask)


def tint(image: Image.Image, color: tuple[int, int, int], amount: float) -> Image.Image:
    overlay = Image.new("RGB", image.size, color)
    return Image.blend(image, overlay, amount)


def add_speckle(image: Image.Image, rng: random.Random, chance: float, color: tuple[int, int, int]) -> Image.Image:
    pixels = image.load()
    for y in range(image.height):
        for x in range(image.width):
            if rng.random() < chance:
                src = pixels[x, y]
                mix = 0.35 + rng.random() * 0.3
                pixels[x, y] = tuple(
                    int(src[i] * (1 - mix) + color[i] * mix) for i in range(3)
                )
    return image


def save_rgba(image: Image.Image, name: str, alpha: int) -> None:
    rgba = image.convert("RGBA")
    pixels = rgba.load()
    for y in range(rgba.height):
        for x in range(rgba.width):
            r, g, b, _ = pixels[x, y]
            pixels[x, y] = (r, g, b, alpha)
    OUT.mkdir(parents=True, exist_ok=True)
    rgba.save(OUT / name, "PNG")
    print("wrote", OUT / name)


def main() -> None:
    meadow = Image.open(MEADOW)
    grass = make_seamless(crop_grass(meadow))
    grass = grass.filter(ImageFilter.SMOOTH)

    flattened = ImageEnhance.Color(grass).enhance(0.92)
    flattened = ImageEnhance.Brightness(flattened).enhance(0.9)
    flattened = tint(flattened, (176, 184, 78), 0.18)

    worn = ImageEnhance.Color(grass).enhance(0.78)
    worn = ImageEnhance.Brightness(worn).enhance(0.82)
    worn = tint(worn, (164, 148, 78), 0.28)
    worn = add_speckle(worn, random.Random("worn"), 0.03, (148, 128, 72))

    dirt = ImageEnhance.Color(grass).enhance(0.45)
    dirt = ImageEnhance.Brightness(dirt).enhance(0.78)
    dirt = tint(dirt, (156, 124, 78), 0.52)
    dirt = add_speckle(dirt, random.Random("dirt"), 0.05, (132, 104, 64))
    dirt = add_speckle(dirt, random.Random("dirt-grass"), 0.04, (168, 176, 82))

    save_rgba(flattened, "flattened-grass.png", 230)
    save_rgba(worn, "worn-grass.png", 220)
    save_rgba(dirt, "dirt.png", 215)


if __name__ == "__main__":
    main()
