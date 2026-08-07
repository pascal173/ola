from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import math
import random


ROOT = Path(__file__).resolve().parents[1]
ASSET_DIR = ROOT / "assets" / "art"
ASSET_DIR.mkdir(parents=True, exist_ok=True)


PALETTES = [
    ("after-rain.jpg", ["#17223b", "#2f6f73", "#f2d9b3", "#d96f43", "#f5f0e8"]),
    ("red-room-study.jpg", ["#321325", "#7e1f31", "#d8572a", "#f7b267", "#f6f1e9"]),
    ("tidal-index.jpg", ["#0b132b", "#1c7293", "#9eb3c2", "#f4d35e", "#faf0ca"]),
    ("orchard-at-night.jpg", ["#102820", "#4c956c", "#fefee3", "#d68c45", "#6b4e71"]),
    ("soft-machines.jpg", ["#202124", "#6a7fdb", "#dfb2f4", "#f5e6e8", "#77aca2"]),
    ("golden-silence.jpg", ["#1f1300", "#8f6a00", "#d4a017", "#f4e3b2", "#fff8e1"]),
]


def hex_to_rgb(value):
    value = value.lstrip("#")
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def lerp(a, b, t):
    return int(a + (b - a) * t)


def draw_gradient(draw, width, height, c1, c2):
    a = hex_to_rgb(c1)
    b = hex_to_rgb(c2)
    for y in range(height):
        t = y / (height - 1)
        color = tuple(lerp(a[i], b[i], t) for i in range(3))
        draw.line([(0, y), (width, y)], fill=color)


def make_art(filename, palette, seed):
    random.seed(seed)
    width, height = 1400, 1800
    img = Image.new("RGB", (width, height), hex_to_rgb(palette[0]))
    draw = ImageDraw.Draw(img, "RGBA")
    draw_gradient(draw, width, height, palette[0], palette[1])

    for _ in range(42):
        x = random.randint(-200, width)
        y = random.randint(-200, height)
        r = random.randint(120, 520)
        color = hex_to_rgb(random.choice(palette[2:]))
        alpha = random.randint(26, 78)
        draw.ellipse((x, y, x + r, y + r), fill=(*color, alpha))

    for band in range(16):
        y = int(height * (band / 16)) + random.randint(-30, 30)
        color = hex_to_rgb(random.choice(palette))
        alpha = random.randint(34, 92)
        points = []
        for x in range(-100, width + 140, 90):
            wave = math.sin((x * 0.007) + seed + band) * random.randint(20, 90)
            points.append((x, y + wave))
        points += [(width + 150, height + 120), (-150, height + 120)]
        draw.polygon(points, fill=(*color, alpha))

    for _ in range(95):
        x1 = random.randint(-100, width + 100)
        y1 = random.randint(-100, height + 100)
        length = random.randint(160, 620)
        angle = random.uniform(-1.0, 1.0)
        x2 = x1 + math.cos(angle) * length
        y2 = y1 + math.sin(angle) * length
        color = hex_to_rgb(random.choice(palette[2:]))
        draw.line((x1, y1, x2, y2), fill=(*color, random.randint(28, 96)), width=random.randint(3, 14))

    for _ in range(11):
        cx = random.randint(120, width - 120)
        cy = random.randint(180, height - 180)
        sides = random.randint(3, 7)
        radius = random.randint(70, 220)
        rotation = random.random() * math.tau
        pts = [
            (
                cx + math.cos(rotation + math.tau * i / sides) * radius,
                cy + math.sin(rotation + math.tau * i / sides) * radius,
            )
            for i in range(sides)
        ]
        color = hex_to_rgb(random.choice(palette[2:]))
        draw.polygon(pts, outline=(*color, 180), fill=(*color, random.randint(8, 24)))

    texture = Image.effect_noise((width, height), 18).convert("L")
    texture_rgb = Image.merge("RGB", (texture, texture, texture))
    img = Image.blend(img, texture_rgb, 0.045)
    img = img.filter(ImageFilter.UnsharpMask(radius=1.8, percent=125, threshold=4))
    img.save(ASSET_DIR / filename, quality=92, optimize=True)


def main():
    for i, (filename, palette) in enumerate(PALETTES):
        make_art(filename, palette, i * 37 + 12)


if __name__ == "__main__":
    main()
