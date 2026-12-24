#!/usr/bin/env python3
"""Génère les coffres de récompense : quatre raretés, fermé et ouvert.

    python3 scripts/make_chests.py            # écrit les PNG
    python3 scripts/make_chests.py --check    # vérifie que les PNG du dépôt sont à jour, sans rien écrire

Sorties : assets/chests/<rarete>_<ferme|ouvert>.png, 384 × 384 px, fond transparent.
Un coffre de fer riveté, cerclé de laiton, avec un rouage pour serrure et une gemme à la couleur
de la rareté. Le script n'écrit QUE ces huit fichiers. Dépendance : Pillow.
"""

from __future__ import annotations

import math
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

SS = 3
SIZE = 384
GRID = 384
OUT = Path(__file__).resolve().parent.parent / "assets" / "chests"

INK = (16, 20, 27)
BRASS_L, BRASS, BRASS_D = (240, 210, 140), (209, 162, 74), (122, 88, 34)
# Rareté : (panneau clair, panneau, panneau sombre, lueur). Mêmes teintes que `rarity` dans src/theme.ts.
RARITIES = {
    "vert": ((96, 158, 104), (58, 112, 70), (30, 62, 40), (120, 214, 130)),
    "bleu": ((92, 146, 212), (48, 92, 156), (24, 48, 88), (110, 178, 255)),
    "violet": ((160, 118, 214), (104, 66, 160), (54, 32, 90), (190, 140, 255)),
    "or": ((255, 222, 130), (214, 158, 48), (128, 84, 18), (255, 214, 96)),
}


def layer():
    return Image.new("RGBA", (GRID * SS, GRID * SS), (0, 0, 0, 0))


def s(points):
    return [(x * SS, y * SS) for x, y in points]


def shade(mask, top, bottom, y0, y1):
    """Aplat en dégradé vertical, découpé par `mask`."""
    size = mask.size
    column = Image.new("RGB", (1, size[1]))
    for y in range(size[1]):
        t = min(1.0, max(0.0, (y / SS - y0) / max(1, y1 - y0)))
        column.putpixel((0, y), tuple(round(a + (b - a) * t) for a, b in zip(top, bottom)))
    image = column.resize(size).convert("RGBA")
    image.putalpha(mask)
    return image


def poly_mask(points):
    mask = Image.new("L", (GRID * SS, GRID * SS), 0)
    ImageDraw.Draw(mask).polygon(s(points), fill=255)
    return mask


def rrect_mask(x0, y0, x1, y1, r):
    mask = Image.new("L", (GRID * SS, GRID * SS), 0)
    ImageDraw.Draw(mask).rounded_rectangle([x0 * SS, y0 * SS, x1 * SS, y1 * SS], r * SS, fill=255)
    return mask


def outline(image, width=5):
    """Contour encre autour de tout ce qui est dessiné : le coffre se détache sur n'importe quel décor."""
    alpha = image.getchannel("A").filter(ImageFilter.MaxFilter(width * SS // 2 * 2 + 1))
    back = Image.new("RGBA", image.size, INK + (0,))
    back.putalpha(alpha)
    back.alpha_composite(image)
    return back


def rivets(draw, points, r=4.5):
    for x, y in points:
        draw.ellipse([(x - r) * SS, (y - r) * SS, (x + r) * SS, (y + r) * SS], fill=BRASS_D)
        draw.ellipse([(x - r * 0.8) * SS, (y - r * 0.95) * SS, (x + r * 0.6) * SS, (y + r * 0.5) * SS], fill=BRASS_L)


def gear(image, cx, cy, r, glow, light):
    d = ImageDraw.Draw(image)
    for k in range(10):
        a = 2 * math.pi * k / 10
        ux, uy, px, py = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
        w = r * 0.2
        quad = [(cx + ux * r * 0.8 + px * w, cy + uy * r * 0.8 + py * w), (cx + ux * r * 1.2 + px * w * 0.7, cy + uy * r * 1.2 + py * w * 0.7),
                (cx + ux * r * 1.2 - px * w * 0.7, cy + uy * r * 1.2 - py * w * 0.7), (cx + ux * r * 0.8 - px * w, cy + uy * r * 0.8 - py * w)]
        d.polygon(s(quad), fill=BRASS)
    disc = Image.new("L", image.size, 0)
    ImageDraw.Draw(disc).ellipse([(cx - r) * SS, (cy - r) * SS, (cx + r) * SS, (cy + r) * SS], fill=255)
    image.alpha_composite(shade(disc, BRASS_L, BRASS_D, cy - r, cy + r))
    d = ImageDraw.Draw(image)
    q = r * 0.66
    d.ellipse([(cx - q) * SS, (cy - q) * SS, (cx + q) * SS, (cy + q) * SS], fill=INK)
    gem = [(cx, cy - q * 0.86), (cx + q * 0.74, cy), (cx, cy + q * 0.86), (cx - q * 0.74, cy)]
    d.polygon(s(gem), fill=glow)
    d.polygon(s([gem[0], gem[3], (cx, cy)]), fill=light)


def body(image, pal, top):
    light, mid, dark, _ = pal
    shape = [(58, top), (326, top), (312, 318), (72, 318)]
    image.alpha_composite(shade(poly_mask(shape), light, dark, top - 30, 330))
    d = ImageDraw.Draw(image)
    for x in (128, 192, 256):  # joints des plaques
        d.line(s([(x, top), (x + (192 - x) * 0.05, 318)]), fill=dark + (255,), width=3 * SS)
    for x0, x1, b0, b1 in ((58, 88, 72, 99), (296, 326, 285, 312)):  # cerclages d'angle
        image.alpha_composite(shade(poly_mask([(x0, top), (x1, top), (b1, 318), (b0, 318)]), BRASS_L, BRASS_D, top, 330))
    image.alpha_composite(shade(rrect_mask(62, 300, 322, 326, 6), BRASS, BRASS_D, 298, 328))
    image.alpha_composite(shade(rrect_mask(52, top - 6, 332, top + 18, 6), BRASS_L, BRASS_D, top - 8, top + 22))
    d = ImageDraw.Draw(image)
    rivets(d, [(73, top + 46), (79, top + 96), (311, top + 46), (305, top + 96)])
    rivets(d, [(x, 313) for x in (100, 146, 192, 238, 284)], 3.8)


def lid(image, pal):
    light, mid, dark, _ = pal
    arc = [(192 + 140 * math.cos(math.pi + math.pi * t / 40), 186 + 104 * math.sin(math.pi + math.pi * t / 40)) for t in range(41)]
    mask = poly_mask(arc)
    image.alpha_composite(shade(mask, tuple(min(255, c + 30) for c in light), mid, 80, 190))
    bands = Image.new("L", image.size, 0)
    d = ImageDraw.Draw(bands)
    d.polygon(s([(46, 190), (46, 80), (86, 80), (86, 190)]), fill=255)
    d.polygon(s([(298, 190), (298, 80), (338, 80), (338, 190)]), fill=255)
    d.polygon(s([(172, 190), (172, 70), (212, 70), (212, 190)]), fill=255)
    image.alpha_composite(shade(ImageChops.multiply(mask, bands), BRASS_L, BRASS_D, 80, 200))
    rim = ImageChops.subtract(mask, poly_mask([(192 + (x - 192) * 0.93, 186 + (y - 186) * 0.91) for x, y in arc]))
    image.alpha_composite(shade(rim, BRASS_L, BRASS, 80, 190))
    rivets(ImageDraw.Draw(image), [(70, 158), (314, 158), (192, 104), (192, 134)])


def closed(pal):
    image = layer()
    body(image, pal, 184)
    lid(image, pal)
    image.alpha_composite(shade(rrect_mask(48, 176, 336, 200, 6), BRASS_L, BRASS_D, 174, 204))
    gear(image, 192, 204, 34, pal[3], (255, 255, 255))
    return outline(image)


def opened(pal):
    light, mid, dark, glow = pal
    image = layer()
    # Couvercle basculé vers l'arrière : on en voit l'intérieur.
    back = [(70, 184), (52, 84), (92, 58), (292, 58), (332, 84), (314, 184)]
    image.alpha_composite(shade(poly_mask(back), BRASS_L, BRASS_D, 56, 190))
    image.alpha_composite(shade(poly_mask([(84, 184), (70, 94), (100, 74), (284, 74), (314, 94), (300, 184)]), dark, INK, 70, 190))
    d = ImageDraw.Draw(image)
    for x in (142, 192, 242):
        d.line(s([(x, 76), (192 + (x - 192) * 0.93, 184)]), fill=mid + (255,), width=3 * SS)
    # Lumière qui sort de l'intérieur.
    light_mask = poly_mask([(76, 190), (104, 104), (280, 104), (308, 190)]).filter(ImageFilter.GaussianBlur(16 * SS))
    light_mask = ImageChops.multiply(light_mask, image.getchannel("A"))
    image.alpha_composite(shade(light_mask, glow, (255, 250, 226), 96, 190))
    pile = layer()
    d = ImageDraw.Draw(pile)
    for x, y, r in ((112, 186, 17), (146, 176, 19), (184, 170, 21), (224, 172, 20), (258, 180, 18), (164, 192, 18), (204, 190, 19), (242, 194, 17), (278, 192, 14)):
        d.ellipse([(x - r) * SS, (y - r * 0.72) * SS, (x + r) * SS, (y + r * 0.72) * SS], fill=BRASS_D)
        d.ellipse([(x - r) * SS, (y - r * 0.92) * SS, (x + r) * SS, (y + r * 0.52) * SS], fill=BRASS_L)
        d.ellipse([(x - r * 0.66) * SS, (y - r * 0.68) * SS, (x + r * 0.66) * SS, (y + r * 0.28) * SS], fill=BRASS)
    image.alpha_composite(pile)
    body(image, pal, 200)
    gear(image, 192, 236, 30, glow, (255, 255, 255))
    return outline(image)


def targets():
    for name, pal in RARITIES.items():
        for state, draw in (("ferme", closed), ("ouvert", opened)):
            yield OUT / f"{name}_{state}.png", draw(pal).resize((SIZE, SIZE), Image.LANCZOS)


def main(argv):
    check = argv == ["--check"]
    if argv and not check:
        print(f"argument inconnu : {' '.join(argv)}", file=sys.stderr)
        return 2
    stale = []
    for path, image in targets():
        if check:
            same = path.exists() and Image.open(path).convert("RGBA").tobytes() == image.tobytes()
            if not same:
                stale.append(path.name)
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        image.save(path, optimize=True)
        print(f"écrit {path.name} ({path.stat().st_size // 1024} Ko)")
    if stale:
        print("à régénérer : " + ", ".join(stale), file=sys.stderr)
        return 1
    print("à jour : 8 coffres" if check else "terminé : 8 coffres")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
