#!/usr/bin/env python3
"""Génère les pictogrammes d'interface et les emblèmes des héros.

    python3 scripts/make_icons.py            # écrit les PNG
    python3 scripts/make_icons.py --check    # vérifie que les PNG du dépôt sont à jour, sans rien écrire

Sorties (blanc sur fond transparent, à teinter avec `tintColor`) :
    assets/ui/<nom>.png        96 × 96 px   pictogrammes, grille de 24
    assets/emblems/<nom>.png   256 × 256 px emblèmes, grille de 64

Le script n'écrit QUE dans ces deux dossiers et QUE les fichiers listés ci-dessous :
il ne touche ni à l'icône de l'application ni à aucune autre image.

Dépendance : Pillow. Tracé suréchantillonné ×4 puis réduit (anticrénelage).
Géométrie : annexe B de la spécification UX/UI.
"""

from __future__ import annotations

import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw

SUPERSAMPLE = 4
UI_SIZE = 96
UI_GRID = 24
EMBLEM_SIZE = 256
EMBLEM_GRID = 64

ROOT = Path(__file__).resolve().parent.parent
UI_DIR = ROOT / "assets" / "ui"
EMBLEM_DIR = ROOT / "assets" / "emblems"


def gear_teeth(cx, cy, r_in, r_out, count, half_width, rotation=0.0):
    """Dents trapézoïdales d'une roue : `count` polygones autour de (cx, cy)."""
    teeth = []
    for k in range(count):
        angle = rotation + 2 * math.pi * k / count
        ux, uy = math.cos(angle), math.sin(angle)
        px, py = -uy, ux
        tip = half_width * 0.8
        teeth.append(
            (
                "poly",
                [
                    (cx + ux * r_in + px * half_width, cy + uy * r_in + py * half_width),
                    (cx + ux * r_out + px * tip, cy + uy * r_out + py * tip),
                    (cx + ux * r_out - px * tip, cy + uy * r_out - py * tip),
                    (cx + ux * r_in - px * half_width, cy + uy * r_in - py * half_width),
                ],
            )
        )
    return teeth


# Primitives : ("poly", points) · ("line", points, épaisseur) · ("circle", cx, cy, r)
# ("ring", cx, cy, r, épaisseur) · ("rrect", x0, y0, x1, y1, rayon)
# ("arc", cx, cy, r, début°, fin°, épaisseur) · "erase_*" : même forme, soustraite.

# ---- Pictogrammes d'interface (grille 24) ----
UI_GLYPHS = {
    # onglets
    "home": [("poly", [(12, 3), (22, 12), (19, 12), (19, 21), (14, 21), (14, 15), (10, 15), (10, 21), (5, 21), (5, 12), (2, 12)])],
    "heroes": [
        ("poly", [(4, 3), (20, 3), (20, 12), (17.5, 17.5), (12, 21.5), (6.5, 17.5), (4, 12)]),
        ("erase_poly", [(8, 8), (12, 12), (16, 8), (16, 11.5), (12, 15.5), (8, 11.5)]),
    ],
    "missions": [("line", [(6, 3), (6, 21)], 2.2), ("poly", [(7.5, 4), (20, 8.5), (7.5, 13)])],
    "story": [
        ("poly", [(2.5, 5), (11, 7), (11, 20.5), (2.5, 18.5)]),
        ("poly", [(13, 7), (21.5, 5), (21.5, 18.5), (13, 20.5)]),
    ],
    # actions
    "settings": gear_teeth(12, 12, 6.5, 10.6, 8, 1.9) + [("circle", 12, 12, 7.6), ("erase_circle", 12, 12, 3.2)],
    "back": [("line", [(15, 5), (8, 12), (15, 19)], 2.5)],
    "close": [("line", [(6, 6), (18, 18)], 2.5), ("line", [(18, 6), (6, 18)], 2.5)],
    # états
    "lock": [("rrect", 5.5, 10.5, 18.5, 21, 2), ("arc", 12, 10.5, 4.2, 180, 360, 2.2), ("erase_circle", 12, 15.2, 1.6)],
    "check": [("line", [(4.5, 12.5), (9.5, 17.5), (19.5, 6.5)], 2.6)],
    "alert": [
        ("poly", [(12, 2.5), (22.5, 20.5), (1.5, 20.5)]),
        ("erase_rrect", 10.9, 8.5, 13.1, 15, 1.1),
        ("erase_circle", 12, 17.6, 1.3),
    ],
    "bell": [
        ("poly", [(12, 3), (15.5, 4.5), (17.5, 8), (17.5, 13.5), (20, 17), (4, 17), (6.5, 13.5), (6.5, 8), (8.5, 4.5)]),
        ("circle", 12, 19.8, 1.8),
    ],
    # mesures
    "clock": [("ring", 12, 12, 9, 2), ("line", [(12, 6.5), (12, 12), (16, 14.5)], 2)],
    "coin": [("circle", 12, 12, 9.5), ("erase_ring", 12, 12, 6.2, 1.3)],
    "xp": [("poly", [(12, 2), (14.6, 9.4), (22, 12), (14.6, 14.6), (12, 22), (9.4, 14.6), (2, 12), (9.4, 9.4)])],
    "power": [("line", [(6, 12), (12, 6), (18, 12)], 2.6), ("line", [(6, 19), (12, 13), (18, 19)], 2.6)],
    "pin": [("circle", 12, 9.5, 6.5), ("poly", [(6.4, 12.8), (17.6, 12.8), (12, 22)]), ("erase_circle", 12, 9.5, 2.4)],
    # emplacements d'équipement
    "weapon": [("line", [(7, 17), (19, 5)], 2.6), ("line", [(5.5, 12.5), (11.5, 18.5)], 2.4), ("line", [(4, 20), (7, 17)], 2.8)],
    "armor": [("poly", [(7, 3.5), (10, 3.5), (12, 6), (14, 3.5), (17, 3.5), (21, 8), (18, 11), (17.5, 20.5), (6.5, 20.5), (6, 11), (3, 8)])],
    "trinket": [("ring", 12, 14.5, 5.5, 2), ("poly", [(12, 2.5), (15.2, 6), (12, 9.5), (8.8, 6)])],
}

# ---- Emblèmes des héros (grille 64) — livre p. 1 ----
EMBLEM_GLYPHS = {
    # Pierre : goutte de pluie
    "pierre": [("circle", 32, 40, 17), ("poly", [(32, 6), (46.7, 31.5), (17.3, 31.5)])],
    # La Chamane : éclair
    "chamane": [("poly", [(38, 4), (14, 36), (29, 36), (24, 60), (50, 26), (35, 26)])],
    # Le Prince : épée à garde en engrenage
    "prince": [("poly", [(32, 2), (36.5, 9), (36.5, 35), (27.5, 35), (27.5, 9)])]
    + gear_teeth(32, 43.5, 8.5, 13.8, 8, 2.7, rotation=math.pi / 8)
    + [
        ("circle", 32, 43.5, 9.8),
        ("erase_circle", 32, 43.5, 3.9),
        ("rrect", 29.4, 52, 34.6, 58.5, 1),
        ("circle", 32, 60, 3.7),
    ],
}


def render(primitives, grid, size):
    """Trace les primitives en blanc sur transparent, à `size` px de côté."""
    width = size * SUPERSAMPLE
    k = width / grid
    mask = Image.new("L", (width, width), 0)
    draw = ImageDraw.Draw(mask)

    def scaled(points):
        return [(x * k, y * k) for x, y in points]

    def ring_mask(cx, cy, r, w):
        tmp = Image.new("L", (width, width), 0)
        tmp_draw = ImageDraw.Draw(tmp)
        outer, inner = r + w / 2, r - w / 2
        tmp_draw.ellipse([(cx - outer) * k, (cy - outer) * k, (cx + outer) * k, (cy + outer) * k], fill=255)
        tmp_draw.ellipse([(cx - inner) * k, (cy - inner) * k, (cx + inner) * k, (cy + inner) * k], fill=0)
        return tmp

    for prim in primitives:
        kind = prim[0]
        if kind in ("poly", "erase_poly"):
            draw.polygon(scaled(prim[1]), fill=255 if kind == "poly" else 0)
        elif kind in ("circle", "erase_circle"):
            cx, cy, r = prim[1:]
            draw.ellipse([(cx - r) * k, (cy - r) * k, (cx + r) * k, (cy + r) * k], fill=255 if kind == "circle" else 0)
        elif kind in ("ring", "erase_ring"):
            cx, cy, r, w = prim[1:]
            mask.paste(255 if kind == "ring" else 0, (0, 0), ring_mask(cx, cy, r, w))
        elif kind in ("rrect", "erase_rrect"):
            x0, y0, x1, y1, r = prim[1:]
            draw.rounded_rectangle([x0 * k, y0 * k, x1 * k, y1 * k], radius=r * k, fill=255 if kind == "rrect" else 0)
        elif kind == "arc":
            cx, cy, r, start, end, w = prim[1:]
            outer = r + w / 2
            draw.arc([(cx - outer) * k, (cy - outer) * k, (cx + outer) * k, (cy + outer) * k], start, end, fill=255, width=int(round(w * k)))
        elif kind == "line":
            points, w = scaled(prim[1]), prim[2] * k
            draw.line(points, fill=255, width=int(round(w)), joint="curve")
            for x, y in points:  # bouts et coudes ronds
                draw.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=255)
        else:
            raise ValueError(f"primitive inconnue : {kind}")

    alpha = mask.resize((size, size), Image.LANCZOS)
    image = Image.new("RGBA", (size, size), (255, 255, 255, 0))
    image.putalpha(alpha)
    return image


def targets():
    """Liste (chemin, image) de tout ce que le script produit."""
    out = []
    for name, primitives in UI_GLYPHS.items():
        out.append((UI_DIR / f"{name}.png", render(primitives, UI_GRID, UI_SIZE)))
    for name, primitives in EMBLEM_GLYPHS.items():
        out.append((EMBLEM_DIR / f"{name}.png", render(primitives, EMBLEM_GRID, EMBLEM_SIZE)))
    return out


def is_allowed(path):
    """Garde-fou : uniquement un .png directement dans assets/ui ou assets/emblems."""
    return path.suffix == ".png" and path.parent in (UI_DIR, EMBLEM_DIR)


def same_pixels(path, image):
    if not path.exists():
        return False
    with Image.open(path) as current:
        return current.mode == image.mode and current.size == image.size and current.tobytes() == image.tobytes()


def main(argv):
    check_only = "--check" in argv
    unknown = [a for a in argv if a != "--check"]
    if unknown:
        print(f"argument inconnu : {' '.join(unknown)}", file=sys.stderr)
        return 2

    stale = []
    for path, image in targets():
        if not is_allowed(path):
            raise RuntimeError(f"écriture refusée hors de assets/ui et assets/emblems : {path}")
        relative = path.relative_to(ROOT)
        if check_only:
            if not same_pixels(path, image):
                stale.append(str(relative))
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        image.save(path, format="PNG", optimize=True)
        print(f"écrit {relative} ({image.size[0]}×{image.size[1]})")

    if check_only:
        if stale:
            print("à régénérer : " + ", ".join(stale), file=sys.stderr)
            return 1
        print(f"à jour : {len(UI_GLYPHS)} pictogrammes, {len(EMBLEM_GLYPHS)} emblèmes")
        return 0
    print(f"terminé : {len(UI_GLYPHS)} pictogrammes, {len(EMBLEM_GLYPHS)} emblèmes")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
