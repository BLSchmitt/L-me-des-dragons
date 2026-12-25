#!/usr/bin/env python3
"""Génère les pictogrammes d'interface et les emblèmes (héros, bataillons, consommables).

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


def bezier(*nodes, steps=24):
    """Contour lissé : un point de départ, puis des cubiques (contrôle 1, contrôle 2, arrivée)."""
    points = [nodes[0]]
    for i in range(1, len(nodes), 3):
        (x0, y0), (x1, y1), (x2, y2), (x3, y3) = points[-1], *nodes[i : i + 3]
        for n in range(1, steps + 1):
            t = n / steps
            u = 1 - t
            a, b, c, d = u**3, 3 * u * u * t, 3 * u * t * t, t**3
            points.append((a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3))
    return points


def turned(points, cx, cy, degrees):
    """Points tournés de `degrees` (sens horaire à l'écran) autour de (cx, cy)."""
    cos, sin = math.cos(math.radians(degrees)), math.sin(math.radians(degrees))
    return [(cx + (x - cx) * cos - (y - cy) * sin, cy + (x - cx) * sin + (y - cy) * cos) for x, y in points]


def oval(cx, cy, rx, ry, degrees=0.0, steps=48):
    """Contour d'une ellipse, inclinée au besoin."""
    around = [2 * math.pi * k / steps for k in range(steps)]
    return turned([(cx + rx * math.cos(a), cy + ry * math.sin(a)) for a in around], cx, cy, degrees)


def star(cx, cy, r_out, r_in, branches=5):
    """Contour d'une étoile, une pointe en haut."""
    points = []
    for k in range(2 * branches):
        a = -math.pi / 2 + math.pi * k / branches
        r = r_out if k % 2 == 0 else r_in
        points.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return points


def sword(cx, cy, degrees, top, bottom, margin=0.0):
    """Épée pointe en haut, tournée autour de (cx, cy). `margin` > 0 : sa silhouette élargie, soustraite
    pour la détacher de ce qu'elle croise (seule la lame est élargie)."""
    if margin > 0:
        w = 3.6 + margin
        return [("erase_poly", turned([(cx, top - margin), (cx + w, top + 5), (cx + w, bottom - 12), (cx - w, bottom - 12), (cx - w, top + 5)], cx, cy, degrees))]
    guard = turned([(cx - 9, bottom - 13), (cx + 9, bottom - 13)], cx, cy, degrees)
    grip = turned([(cx, bottom - 12), (cx, bottom - 2)], cx, cy, degrees)
    return [
        ("poly", turned([(cx, top), (cx + 3.6, top + 6), (cx + 3.6, bottom - 13), (cx - 3.6, bottom - 13), (cx - 3.6, top + 6)], cx, cy, degrees)),
        ("line", guard, 4.6),
        ("line", grip, 4.2),
        ("circle", *grip[1], 3.5),
    ]


def footprint(cx, cy, degrees):
    """Trace de botte : semelle et talon séparés."""
    sole = bezier((cx, cy - 20), (cx + 13, cy - 20), (cx + 12, cy - 4), (cx + 7.4, cy + 5), (cx + 3, cy + 6), (cx - 3, cy + 6), (cx - 7.4, cy + 5), (cx - 12, cy - 4), (cx - 13, cy - 20), (cx, cy - 20))
    heel = bezier((cx - 7, cy + 9.6), (cx - 3, cy + 10.6), (cx + 3, cy + 10.6), (cx + 7, cy + 9.6), (cx + 8.6, cy + 22.5), (cx - 8.6, cy + 22.5), (cx - 7, cy + 9.6))
    return [("poly", turned(sole, cx, cy, degrees)), ("poly", turned(heel, cx, cy, degrees))]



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
    # camp, bataillons, consommables
    "camp": [
        ("poly", [(12, 4.5), (22, 20.5), (2, 20.5)]),
        ("erase_poly", [(12, 11.5), (15.6, 20.5), (8.4, 20.5)]),
        ("line", [(9.9, 2.2), (12, 5.4)], 1.5),
        ("line", [(14.1, 2.2), (12, 5.4)], 1.5),
    ],
    "heart": [
        ("circle", 7.75, 8.75, 5.25),
        ("circle", 16.25, 8.75, 5.25),
        ("poly", [(3.82, 12.23), (7.75, 8.75), (16.25, 8.75), (20.18, 12.23), (12, 21.5)]),
    ],
    # étendard : hampe, traverse, bannière à deux pointes
    "troop": [
        ("line", [(12, 3.4), (12, 21.3)], 2),
        ("circle", 12, 3, 1.7),
        ("line", [(5.6, 6), (18.4, 6)], 2),
        ("poly", [(6.6, 6.6), (17.4, 6.6), (17.4, 17.6), (12, 14), (6.6, 17.6)]),
    ],
    "scroll": [
        ("rrect", 5.6, 4.5, 18.4, 19.5, 1),
        ("rrect", 3, 2.8, 21, 7.4, 2.3),
        ("rrect", 3, 16.6, 21, 21.2, 2.3),
        ("erase_rrect", 8.2, 9.6, 15.8, 11, 0.7),
        ("erase_rrect", 8.2, 12.8, 13.6, 14.2, 0.7),
    ],
    # fusion : deux flèches qui se rejoignent
    "merge": [
        ("line", [(2.6, 12), (9.6, 12)], 2.4),
        ("line", [(6.3, 7.8), (10.5, 12), (6.3, 16.2)], 2.4),
        ("line", [(21.4, 12), (14.4, 12)], 2.4),
        ("line", [(17.7, 7.8), (13.5, 12), (17.7, 16.2)], 2.4),
    ],
    "plus": [("line", [(12, 5), (12, 19)], 2.6), ("line", [(5, 12), (19, 12)], 2.6)],
    # caractéristiques
    # Force : marteau de forge
    "stat_force": [
        ("line", [(4.4, 19.6), (13, 11)], 3.2),
        ("poly", turned([(6.6, 4.6), (16.4, 4.6), (19.6, 6.4), (19.6, 9.4), (16.4, 11.2), (6.6, 11.2)], 13, 8, 45)),
    ],
    # Agilité : plume
    "stat_agilite": [
        ("poly", bezier((21.5, 2.5), (13, 2.5), (5, 7), (5.4, 18.6), (17, 19), (21.5, 11), (21.5, 2.5))),
        ("erase_poly", [(17.4, 5.8), (18.2, 6.6), (6.6, 19.6), (4.4, 17.4)]),
        ("erase_poly", [(12.2, 13.8), (19.5, 13.4), (18.7, 15.2), (11, 15.2)]),
        ("line", [(3, 21), (10.4, 13.6)], 1.7),
    ],
    # Magie : flamme
    "stat_magie": [
        ("poly", bezier((13.2, 1.8), (14, 7), (20, 9), (20, 14.6), (20, 19), (16.4, 22), (12, 22), (7.6, 22), (4, 19), (4, 14.4), (4, 11.4), (5.6, 9.4), (7, 7.8), (7.2, 9.6), (7.8, 10.8), (9, 11.4), (8.8, 7.4), (10.4, 4), (13.2, 1.8))),
        ("erase_poly", bezier((12.4, 12.2), (12.8, 14.4), (15.4, 15.2), (15.4, 17.6), (15.4, 19.4), (13.9, 20.4), (12.1, 20.4), (10.2, 20.4), (8.8, 19.3), (8.8, 17.5), (8.8, 15.2), (11.6, 14.6), (12.4, 12.2))),
    ],
    # Meneur : couronne
    "stat_meneur": [
        ("poly", [(3, 7.5), (8, 12), (12, 4.6), (16, 12), (21, 7.5), (19.2, 16.6), (4.8, 16.6)]),
        ("circle", 3, 6.9, 1.6),
        ("circle", 12, 4.2, 1.8),
        ("circle", 21, 6.9, 1.6),
        ("rrect", 4.6, 18, 19.4, 20.8, 1),
    ],
    # son : haut-parleur et deux ondes
    "sound": [
        ("poly", [(2.5, 8.8), (6.5, 8.8), (12, 4), (12, 20), (6.5, 15.2), (2.5, 15.2)]),
        ("arc", 12, 12, 4.4, -48, 48, 2),
        ("arc", 12, 12, 8.6, -48, 48, 2),
    ],
    # missions : principale (goutte frappée d'un éclair), secondaire (boussole), répétable (boucle)
    "main_quest": [
        ("circle", 12, 14.6, 7.4),
        ("poly", [(12, 0.8), (18.6, 11.3), (5.4, 11.3)]),
        ("erase_poly", [(14.2, 6.4), (7, 15.7), (11, 15.7), (9.6, 21), (17, 12.5), (13, 12.5)]),
    ],
    "side_quest": [
        ("ring", 12, 12, 9.2, 2),
        ("poly", [(17.4, 6.6), (14.4, 14.4), (6.6, 17.4), (9.6, 9.6)]),
        ("erase_circle", 12, 12, 1.4),
    ],
    "repeat": [
        ("arc", 12, 12, 7.6, 200, 335, 2.4),
        ("arc", 12, 12, 7.6, 20, 155, 2.4),
        ("poly", [(21.6, 4), (21.6, 11.2), (14.6, 9.6)]),
        ("poly", [(2.4, 20), (2.4, 12.8), (9.4, 14.4)]),
    ],
}

# ---- Emblèmes (grille 64) : héros (livre p. 1), bataillons, consommables ----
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
    # Archers : arc bandé, flèche encochée
    "archers": [
        ("arc", 6, 32, 30, -60, 60, 5),
        ("circle", 21, 6, 2.5),
        ("circle", 21, 58, 2.5),
        ("line", [(21, 6), (9, 32), (21, 58)], 1.8),
        ("line", [(9, 32), (52, 32)], 3.2),
        ("poly", [(48, 24.5), (61, 32), (48, 39.5)]),
    ],
    # Fantassins : bouclier à umbo
    "fantassins": [
        ("poly", [(11, 9), (32, 4), (53, 9), (53, 30), (46.5, 46), (32, 60), (17.5, 46), (11, 30)]),
        ("erase_ring", 32, 27, 10.5, 3.4),
        ("erase_circle", 32, 27, 3.2),
    ],
    # Mages : bâton surmonté d'une étoile
    "mages": [
        ("line", [(19, 59), (37, 27)], 5),
        ("poly", [(42, 3), (46.4, 14.6), (58, 19), (46.4, 23.4), (42, 35), (37.6, 23.4), (26, 19), (37.6, 14.6)]),
        ("poly", [(16, 10), (17.9, 15.1), (23, 17), (17.9, 18.9), (16, 24), (14.1, 18.9), (9, 17), (14.1, 15.1)]),
        ("circle", 52, 42, 2.6),
    ],
    # Parchemin : rouleau déroulé, trois lignes d'écriture
    "parchemin": [
        ("rrect", 14, 12, 50, 52, 2),
        ("rrect", 7, 7, 57, 19.5, 6.2),
        ("rrect", 7, 44.5, 57, 57, 6.2),
        ("erase_rrect", 21, 24.2, 43, 27.6, 1.7),
        ("erase_rrect", 21, 30.8, 43, 34.2, 1.7),
        ("erase_rrect", 21, 37.4, 35, 40.8, 1.7),
    ],
    # Huile : fiole ronde, goutte à l'intérieur
    "huile": [
        ("circle", 32, 41, 18),
        ("rrect", 25.5, 9, 38.5, 30, 2),
        ("rrect", 21, 5, 43, 12, 3),
        ("erase_circle", 32, 44.5, 6),
        ("erase_poly", [(32, 31.5), (37.3, 41.7), (26.7, 41.7)]),
    ],
    # Bandages : deux bandes croisées, compresse ajourée
    "bandages": [
        ("line", [(15, 15), (49, 49)], 16),
        ("line", [(49, 15), (15, 49)], 16),
        ("erase_circle", 32, 32, 2.6),
        ("erase_circle", 32, 23.5, 2.2),
        ("erase_circle", 32, 40.5, 2.2),
        ("erase_circle", 23.5, 32, 2.2),
        ("erase_circle", 40.5, 32, 2.2),
    ],
    # Potion de soin : flacon trapu, un cœur dedans
    "potion": [
        ("rrect", 13, 24, 51, 60, 11),
        ("rrect", 24.5, 13, 39.5, 30, 2),
        ("rrect", 20.5, 4, 43.5, 13.6, 3),
        ("erase_circle", 26.6, 38, 6),
        ("erase_circle", 37.4, 38, 6),
        ("erase_poly", [(21.6, 41.2), (26.6, 36), (37.4, 36), (42.4, 41.2), (32, 53)]),
    ],
    # Grande potion de soin : la même, en bouteille de vigneron
    "grande_potion": [
        ("poly", bezier((25.8, 16), (25.8, 26), (15, 25), (15, 35), (15, 42), (15, 50), (15, 58), (15, 61), (17, 62.5), (20, 62.5), (28, 62.5), (36, 62.5), (44, 62.5), (47, 62.5), (49, 61), (49, 58), (49, 50), (49, 42), (49, 35), (49, 25), (38.2, 26), (38.2, 16))),
        ("rrect", 25.8, 8, 38.2, 22, 1.5),
        ("rrect", 23.4, 1.5, 40.6, 8.6, 2.4),
        ("erase_rrect", 15, 29.8, 49, 32.2, 0),
        ("erase_circle", 26.6, 42, 6),
        ("erase_circle", 37.4, 42, 6),
        ("erase_poly", [(21.6, 45.2), (26.6, 40), (37.4, 40), (42.4, 45.2), (32, 57)]),
    ],
    # Potion de robustesse : fiole conique, un bouclier dedans
    "robustesse": [
        ("poly", bezier((26, 20), (26, 27), (22, 32), (18, 38), (14, 44), (10, 49), (7.5, 53.5), (5, 58), (8, 61.5), (13, 61.5), (25, 61.5), (39, 61.5), (51, 61.5), (56, 61.5), (59, 58), (56.5, 53.5), (54, 49), (50, 44), (46, 38), (42, 32), (38, 27), (38, 20))),
        ("rrect", 26, 9, 38, 26, 1.5),
        ("rrect", 21, 3.5, 43, 11.4, 3),
        ("erase_poly", bezier((32, 32.5), (35.5, 35.5), (39, 36), (42, 36), (42, 45), (40.5, 51), (32, 56), (23.5, 51), (22, 45), (22, 36), (25, 36), (28.5, 35.5), (32, 32.5))),
    ],
    # Le mercenaire : deux épées croisées
    "mercenaire": sword(32, 32, 45, 0, 65) + sword(32, 32, -45, 0, 65, margin=2.2) + sword(32, 32, -45, 0, 65),
    # L'éclaireuse : une piste, deux traces de bottes
    "eclaireuse": footprint(17.5, 39, 12) + footprint(46, 22, 12),
    # L'apprentie : livre ouvert, étincelle
    "apprentie": [
        ("poly", bezier((30, 33), (23, 27), (12, 26), (4, 28), (4, 36), (4, 46), (4, 54), (12, 52), (23, 53), (30, 59), (30, 50), (30, 42), (30, 33))),
        ("poly", bezier((34, 33), (41, 27), (52, 26), (60, 28), (60, 36), (60, 46), (60, 54), (52, 52), (41, 53), (34, 59), (34, 50), (34, 42), (34, 33))),
        ("poly", star(32, 13.5, 12.5, 4, 4)),
        ("circle", 50, 16, 2.6),
        ("circle", 14, 16, 2.6),
    ],
    # Le gnoll : tête aux grands yeux ronds, oreilles dressées
    "gnoll": [
        ("poly", bezier((13, 31), (5, 22), (2, 12), (4, 3), (14, 5), (23, 11), (28, 19))),
        ("poly", bezier((51, 31), (59, 22), (62, 12), (60, 3), (50, 5), (41, 11), (36, 19))),
        ("poly", bezier((32, 15), (46, 15), (56, 23), (56, 35), (56, 45), (44, 47), (41, 54), (39, 61), (25, 61), (23, 54), (20, 47), (8, 45), (8, 35), (8, 23), (18, 15), (32, 15))),
        ("erase_circle", 21.5, 33, 8.6),
        ("erase_circle", 42.5, 33, 8.6),
        ("circle", 22.5, 34, 4),
        ("circle", 41.5, 34, 4),
        ("erase_poly", [(27.5, 48), (36.5, 48), (32, 53.5)]),
    ],
    # Le champion de la nuit : croissant percé d'une lame, garde dans le creux
    "champion_nuit": [("circle", 30, 33, 26), ("erase_circle", 41, 25, 22)]
    + sword(32, 32, 225, -2, 66, margin=2.6)
    + sword(32, 32, 225, -2, 66),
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
