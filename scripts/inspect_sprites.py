from PIL import Image

sheet = Image.open("src/assets/meadow things.png").convert("RGBA")
w, h = sheet.size
minx, miny, maxx, maxy = w, h, 0, 0
for y in range(680, h):
    for x in range(850, w):
        if sheet.getpixel((x, y))[3] > 20:
            minx = min(minx, x)
            miny = min(miny, y)
            maxx = max(maxx, x)
            maxy = max(maxy, y)
print("lilies content", minx, miny, maxx, maxy)

sprite = Image.open("src/assets/library/characters/maple-idle.png").convert("RGBA")
w, h = sprite.size
print("maple-idle", w, h)
for y in range(h - 1, h - 20, -1):
    xs = [x for x in range(w) if sprite.getpixel((x, y))[3] >= 40]
    if xs:
        print(" y", y, "x", min(xs), max(xs), "median", sorted(xs)[len(xs) // 2])

fence = Image.open("src/assets/library/decorations/fence.png").convert("RGBA")
w, h = fence.size
print("fence", w, h)
for y in range(h - 1, h - 16, -1):
    xs = [x for x in range(w) if fence.getpixel((x, y))[3] >= 40]
    if xs:
        print(" y", y, "x", min(xs), max(xs), "median", sorted(xs)[len(xs) // 2])

lilies = Image.open("src/assets/library/vegetation/lilies.png").convert("RGBA")
print("extracted lilies", lilies.size)
left_opaque = sum(1 for y in range(lilies.size[1]) if lilies.getpixel((0, y))[3] > 20)
print("lilies left-edge opaque rows", left_opaque)
