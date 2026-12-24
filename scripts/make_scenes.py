#!/usr/bin/env python3
"""Génère les décors des missions (bandeaux de `SceneBanner`).

    python3 scripts/make_scenes.py            # écrit les PNG
    python3 scripts/make_scenes.py --check    # vérifie que les PNG du dépôt sont à jour, sans rien écrire
    python3 scripts/make_scenes.py ravin      # n'écrit (ou ne vérifie) que les décors nommés

Sorties : assets/scenes/<nom>.png, 960 × 540 px, opaques, palette indexée (moins de 150 Ko).

Chaque décor est peint par aplats et silhouettes superposées : ciel en dégradé, plans successifs
de plus en plus sombres, un peu de brume, l'adversaire en ombre chinoise devant une zone claire.
Le bas de l'image fond vers `ink900` (#10141B) : le titre de l'écran s'y pose.

Le script n'écrit QUE dans assets/scenes et QUE les fichiers listés dans SCENES.
Tout est déterministe (graines fixes) : deux exécutions donnent les mêmes pixels.

Dépendance : Pillow. Tracé suréchantillonné ×2 puis réduit (anticrénelage).
"""

from __future__ import annotations

import math
import random
import sys
from contextlib import contextmanager
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

SUPERSAMPLE = 2
WIDTH = 960
HEIGHT = 540
PALETTE_COLORS = 256
MAX_BYTES = 150 * 1024

ROOT = Path(__file__).resolve().parent.parent
SCENE_DIR = ROOT / "assets" / "scenes"

# ---- Couleurs du thème (src/theme.ts) ----
INK950 = "#0B0E13"
INK900 = "#10141B"
INK800 = "#1A202B"
INK700 = "#252D3B"
INK600 = "#36404F"
PARCH100 = "#EFE6D2"
PARCH300 = "#C4B9A3"
BRASS300 = "#E8C67A"
BRASS500 = "#D1A24A"
COPPER300 = "#E09A6E"
COPPER500 = "#C4764A"
VERD300 = "#7FD1C1"
VERD500 = "#4FB3A1"
RUST300 = "#EE8468"


def rgb(value):
    """« #RRGGBB » → (r, g, b)."""
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    """Mélange de deux couleurs hexadécimales : t = 0 donne `a`, t = 1 donne `b`."""
    ca, cb = rgb(a), rgb(b)
    return "#" + "".join(f"{round(ca[i] + (cb[i] - ca[i]) * t):02X}" for i in range(3))


def smoothstep(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


class Pen:
    """Masque de dessin : toutes les formes d'un même aplat, en coordonnées logiques (960 × 540)."""

    def __init__(self):
        self.mask = Image.new("L", (WIDTH * SUPERSAMPLE, HEIGHT * SUPERSAMPLE), 0)
        self.draw = ImageDraw.Draw(self.mask)

    @staticmethod
    def _s(points):
        return [(x * SUPERSAMPLE, y * SUPERSAMPLE) for x, y in points]

    def poly(self, points, fill=255):
        self.draw.polygon(self._s(points), fill=fill)

    def rect(self, x0, y0, x1, y1, fill=255):
        self.draw.rectangle(self._s([(min(x0, x1), min(y0, y1)), (max(x0, x1), max(y0, y1))]), fill=fill)

    def ellipse(self, cx, cy, rx, ry=None, fill=255):
        ry = rx if ry is None else ry
        self.draw.ellipse(self._s([(cx - rx, cy - ry), (cx + rx, cy + ry)]), fill=fill)

    def line(self, points, width, fill=255):
        """Trait épais à bouts et coudes ronds."""
        scaled = self._s(points)
        w = max(1.0, width * SUPERSAMPLE)
        self.draw.line(scaled, fill=fill, width=int(round(w)), joint="curve")
        for x, y in scaled:
            self.draw.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=fill)


class Scene:
    """Toile d'un décor : on y pose des aplats du fond vers l'avant."""

    def __init__(self):
        self.image = Image.new("RGB", (WIDTH * SUPERSAMPLE, HEIGHT * SUPERSAMPLE), rgb(INK900))

    def sky(self, stops):
        """Dégradé vertical : `stops` = [(y, couleur), …] du haut vers le bas."""
        height = HEIGHT * SUPERSAMPLE
        column = Image.new("RGB", (1, height))
        pixels = []
        for row in range(height):
            y = row / SUPERSAMPLE
            if y <= stops[0][0]:
                pixels.append(rgb(stops[0][1]))
                continue
            if y >= stops[-1][0]:
                pixels.append(rgb(stops[-1][1]))
                continue
            for (y0, c0), (y1, c1) in zip(stops, stops[1:]):
                if y0 <= y <= y1:
                    pixels.append(rgb(mix(c0, c1, (y - y0) / max(1e-6, y1 - y0))))
                    break
        column.putdata(pixels)
        self.image.paste(column.resize((WIDTH * SUPERSAMPLE, height), Image.NEAREST))

    @contextmanager
    def layer(self, color, opacity=1.0, blur=0.0):
        """Aplat : tout ce qui est tracé sur le `Pen` reçoit `color`, avec opacité et flou éventuels."""
        pen = Pen()
        yield pen
        mask = pen.mask
        if blur > 0:
            mask = mask.filter(ImageFilter.GaussianBlur(blur * SUPERSAMPLE))
        if opacity < 1:
            mask = mask.point(lambda v: int(v * opacity))
        self.image.paste(rgb(color), (0, 0), mask)

    def glow(self, cx, cy, radius, color, opacity):
        """Halo doux (lune, feu, fenêtre)."""
        with self.layer(color, opacity, blur=radius * 0.45) as pen:
            pen.ellipse(cx, cy, radius * 0.6)

    def mist(self, y0, y1, color, opacity):
        """Nappe de brume horizontale."""
        with self.layer(color, opacity, blur=(y1 - y0) * 0.45) as pen:
            pen.rect(-80, y0, WIDTH + 80, y1)

    def ground_fade(self, start=0.56, color=INK900):
        """Fond le bas de l'image vers `ink900` : le texte de l'écran s'y pose."""
        height = HEIGHT * SUPERSAMPLE
        column = Image.new("L", (1, height))
        column.putdata([int(255 * smoothstep((row / height - start) / (0.97 - start))) for row in range(height)])
        self.image.paste(rgb(color), (0, 0), column.resize((WIDTH * SUPERSAMPLE, height), Image.NEAREST))

    def finish(self, accents=()):
        """Réduit et indexe. `accents` : petites touches vives que la palette automatique noierait."""
        image = self.image.resize((WIDTH, HEIGHT), Image.LANCZOS)
        if not accents:
            return image.quantize(colors=PALETTE_COLORS, method=Image.MEDIANCUT, dither=Image.NONE)
        base = image.quantize(colors=PALETTE_COLORS - len(accents), method=Image.MEDIANCUT, dither=Image.NONE)
        values = base.getpalette()[: 3 * (PALETTE_COLORS - len(accents))]
        for accent in accents:
            values.extend(rgb(accent))
        palette = Image.new("P", (1, 1))
        palette.putpalette(values + [0] * (768 - len(values)))
        return image.quantize(palette=palette, dither=Image.NONE)


# ---------- Reliefs ----------


def ridge(rng, base, amp, waves=((520, 1.0), (210, 0.45), (90, 0.2)), step=6):
    """Ligne de crête douce (dunes, collines), fermée par le bas de l'image."""
    phases = [rng.uniform(0, 2 * math.pi) for _ in waves]
    total = sum(weight for _, weight in waves)
    points = []
    for x in range(-24, WIDTH + 24 + step, step):
        wave = sum(weight * math.sin(2 * math.pi * x / length + phase) for (length, weight), phase in zip(waves, phases))
        points.append((x, base - amp * wave / total))
    return points + [(WIDTH + 24, HEIGHT + 20), (-24, HEIGHT + 20)]


def peaks(rng, base, amp, step_min, step_max, low=0.3):
    """Ligne de crête en dents (montagnes), fermée par le bas de l'image."""
    points = []
    x = -60.0
    up = rng.random() < 0.5
    while x < WIDTH + 60:
        height = amp * (rng.uniform(0.55, 1.0) if up else rng.uniform(0.0, low))
        points.append((x, base - height))
        x += rng.uniform(step_min, step_max)
        up = not up
    points.append((x, base))
    return points + [(WIDTH + 80, HEIGHT + 20), (-80, HEIGHT + 20)]


def ellipse_points(cx, cy, rx, ry, count, start=0.0):
    return [
        (cx + rx * math.cos(start + 2 * math.pi * k / count), cy + ry * math.sin(start + 2 * math.pi * k / count))
        for k in range(count)
    ]


# ---------- Silhouettes ----------
# Chaque silhouette se trace sur un `Pen`, pieds en (x, y), hauteur `h`. `flip` = -1 : miroir.


def raider(pen, x, y, h, lean=0.0, spear=False, flip=1):
    """Pillard (gnoll) : petite silhouette voûtée à oreilles pointues, lance éventuelle."""
    hw = h * 0.17
    top = y - h * 0.8
    lx = lean * h * flip
    pen.poly([(x - hw, y - h * 0.38), (x - hw * 0.8 + lx, top), (x + hw * 0.8 + lx, top), (x + hw, y - h * 0.38)])
    pen.line([(x - hw * 0.55, y - h * 0.4), (x - hw * 0.8, y)], h * 0.11)
    pen.line([(x + hw * 0.55, y - h * 0.4), (x + hw * 0.9, y)], h * 0.11)
    hx, hy, hr = x + lx + flip * h * 0.05, y - h * 0.9, h * 0.115
    pen.ellipse(hx, hy, hr)
    pen.poly([(hx + flip * hr * 0.3, hy - hr * 0.3), (hx + flip * hr * 2.0, hy + hr * 0.5), (hx + flip * hr * 0.4, hy + hr * 0.9)])  # museau
    for side in (-1, 1):  # oreilles
        pen.poly([(hx + side * hr * 0.9, hy - hr * 0.2), (hx + side * hr * 1.0, hy - hr * 2.0), (hx + side * hr * 0.1, hy - hr * 0.8)])
    if spear:
        sx = x + flip * hw * 1.7
        pen.line([(sx, y), (sx, y - h * 1.5)], max(0.8, h * 0.035))
        pen.poly([(sx - h * 0.05, y - h * 1.45), (sx, y - h * 1.72), (sx + h * 0.05, y - h * 1.45)])
        pen.line([(x + flip * hw * 0.6, y - h * 0.68), (sx, y - h * 0.6)], h * 0.09)


def tent(pen, x, y, w, h):
    """Tente : triangle, mâts croisés au sommet."""
    pen.poly([(x - w / 2, y), (x - w * 0.04, y - h), (x + w * 0.04, y - h), (x + w / 2, y)])
    pen.line([(x - w * 0.07, y - h * 1.16), (x + w * 0.03, y - h * 0.9)], max(0.8, w * 0.02))
    pen.line([(x + w * 0.07, y - h * 1.16), (x - w * 0.03, y - h * 0.9)], max(0.8, w * 0.02))


def flame(pen, x, y, h):
    pen.poly([(x - h * 0.34, y), (x - h * 0.2, y - h * 0.5), (x, y - h), (x + h * 0.22, y - h * 0.45), (x + h * 0.34, y)])


def golem(pen, x, y, h, flip=1):
    """Golem : bloc massif, petite tête enfoncée dans d'énormes épaules, bras jusqu'aux genoux."""
    f = flip
    for side in (-1, 1):  # jambes en piliers
        cx = x + side * h * 0.15
        pen.poly([(cx - h * 0.1, y), (cx - h * 0.12, y - h * 0.34), (cx + h * 0.12, y - h * 0.34), (cx + h * 0.1, y)])
        pen.rect(cx - h * 0.13, y - h * 0.045, cx + h * 0.13, y)
    # bassin et torse en trapèze
    pen.poly([(x - h * 0.24, y - h * 0.3), (x - h * 0.4, y - h * 0.8), (x + h * 0.4, y - h * 0.8), (x + h * 0.24, y - h * 0.3)])
    # épaules : deux rochers
    pen.ellipse(x - h * 0.36, y - h * 0.76, h * 0.17, h * 0.15)
    pen.ellipse(x + h * 0.36, y - h * 0.76, h * 0.17, h * 0.15)
    pen.poly([(x - h * 0.4, y - h * 0.88), (x - h * 0.2, y - h * 0.93), (x + h * 0.2, y - h * 0.93), (x + h * 0.4, y - h * 0.88), (x + h * 0.4, y - h * 0.7), (x - h * 0.4, y - h * 0.7)])
    # tête cubique, penchée du côté `flip`
    pen.poly([(x - h * 0.1 + f * h * 0.03, y - h * 0.9), (x - h * 0.09 + f * h * 0.05, y - h * 1.0), (x + h * 0.1 + f * h * 0.05, y - h * 0.99), (x + h * 0.11 + f * h * 0.03, y - h * 0.9)])
    # bras : avant-bras plus épais que le bras, poings en blocs
    for side in (-1, 1):
        sx = x + side * h * 0.42
        pen.poly([(sx - h * 0.09, y - h * 0.78), (sx + h * 0.09, y - h * 0.78), (sx + side * h * 0.08 + h * 0.11, y - h * 0.3), (sx + side * h * 0.08 - h * 0.11, y - h * 0.3)])
        fx = sx + side * h * 0.08
        pen.poly([(fx - h * 0.13, y - h * 0.34), (fx + h * 0.13, y - h * 0.34), (fx + h * 0.12, y - h * 0.14), (fx - h * 0.12, y - h * 0.14)])
    # éclats de roche sur le dos
    pen.poly([(x - f * h * 0.3, y - h * 0.9), (x - f * h * 0.22, y - h * 1.02), (x - f * h * 0.12, y - h * 0.9)])


def troll(pen, x, y, h, flip=1):
    """Troll assis, endormi : dos en bosse hérissé, tête tombée vers l'avant, bras posé sur le genou."""
    f = flip

    def at(dx, dy):
        return (x + f * dx * h, y - dy * h)

    # dos et bassin
    body = ((0.08, 0.4, 0.36, 0.4), (0.02, 0.66, 0.3, 0.26))
    for cx, cy, rx, ry in body:
        pen.ellipse(*at(cx, cy), h * rx, h * ry)
    pen.poly([at(0.36, 0.0), at(0.44, 0.3), at(-0.3, 0.3), at(-0.3, 0.0)])

    def back(dx):
        """Hauteur du dos à l'abscisse `dx`."""
        tops = [cy + ry * math.sqrt(1 - ((dx - cx) / rx) ** 2) for cx, cy, rx, ry in body if abs(dx - cx) < rx]
        return max(tops) if tops else 0.0

    for k in range(5):  # touffes sur l'échine
        bx = 0.3 - 0.075 * k
        by = back(bx)
        pen.poly([at(bx - 0.04, by - 0.04), at(bx + 0.025, by + 0.045), at(bx + 0.045, by - 0.05)])
    # tête basse : front, gros nez, mâchoire en avant, oreille pointue
    pen.ellipse(*at(-0.3, 0.75), h * 0.14, h * 0.13)
    pen.poly([at(-0.36, 0.84), at(-0.47, 0.76), at(-0.56, 0.66), at(-0.46, 0.64), at(-0.5, 0.56), at(-0.3, 0.58)])
    pen.poly([at(-0.2, 0.8), at(-0.08, 0.97), at(-0.14, 0.74)])
    # cuisse et genou relevé, tibia, pied
    pen.poly([at(-0.1, 0.34), at(-0.5, 0.46), at(-0.56, 0.24), at(-0.14, 0.04)])
    pen.ellipse(*at(-0.5, 0.36), h * 0.13, h * 0.13)
    pen.poly([at(-0.62, 0.36), at(-0.4, 0.34), at(-0.48, 0.0), at(-0.66, 0.0)])
    pen.ellipse(*at(-0.66, 0.035), h * 0.13, h * 0.045)
    # bras posé sur le genou, main pendante
    pen.line([at(-0.04, 0.6), at(-0.3, 0.47), at(-0.56, 0.47)], h * 0.14)
    pen.ellipse(*at(-0.62, 0.42), h * 0.07, h * 0.1)


def hooded(pen, x, y, h, flip=1, crouch=0.0):
    """Silhouette encapuchonnée : cape en cloche, capuche pointue penchée vers l'avant."""
    f = flip
    w = h * (0.2 + 0.1 * crouch)
    shoulders = y - h * 0.72
    pen.poly([(x - w, y), (x - w * 0.62, shoulders), (x + w * 0.62, shoulders), (x + w * 1.15, y - h * 0.08), (x + w * 0.9, y)])
    pen.ellipse(x, shoulders + h * 0.04, w * 0.68, h * 0.09)
    hx, hy = x + f * h * 0.03, y - h * 0.82
    pen.ellipse(hx, hy, h * 0.105, h * 0.12)
    pen.poly([(hx - f * h * 0.1, hy + h * 0.02), (hx - f * h * 0.07, hy - h * 0.2), (hx + f * h * 0.1, hy - h * 0.06)])  # pointe de la capuche
    pen.poly([(hx + f * h * 0.02, hy - h * 0.1), (hx + f * h * 0.17, hy + h * 0.02), (hx + f * h * 0.05, hy + h * 0.1)])  # bord avant


def ogre(pen, x, y, h, flip=1, club=True):
    """Ogre : ventre énorme, épaules tombantes, petite tête sans cou, massue sur l'épaule."""
    f = flip
    for side in (-1, 1):  # jambes courtes et épaisses
        cx = x + side * h * 0.17
        pen.poly([(cx - h * 0.1, y), (cx - h * 0.13, y - h * 0.3), (cx + h * 0.13, y - h * 0.3), (cx + h * 0.1, y)])
        pen.ellipse(cx + f * h * 0.04, y - h * 0.025, h * 0.15, h * 0.04)
    pen.ellipse(x + f * h * 0.05, y - h * 0.42, h * 0.34, h * 0.28)  # ventre
    pen.poly([(x - h * 0.34, y - h * 0.5), (x - h * 0.24, y - h * 0.8), (x + h * 0.24, y - h * 0.8), (x + h * 0.34, y - h * 0.5)])  # torse
    pen.ellipse(x, y - h * 0.72, h * 0.28, h * 0.13)  # épaules tombantes
    # tête en avant : crâne, mâchoire lourde, défense, oreille pointue
    hx, hy = x + f * h * 0.07, y - h * 0.88
    pen.ellipse(hx, hy, h * 0.1, h * 0.11)
    pen.poly([(hx - f * h * 0.06, hy + h * 0.02), (hx + f * h * 0.17, hy + h * 0.03), (hx + f * h * 0.13, hy + h * 0.13), (hx - f * h * 0.08, hy + h * 0.12)])
    pen.poly([(hx + f * h * 0.1, hy + h * 0.05), (hx + f * h * 0.15, hy - h * 0.05), (hx + f * h * 0.17, hy + h * 0.05)])
    pen.poly([(hx - f * h * 0.07, hy - h * 0.02), (hx - f * h * 0.2, hy - h * 0.1), (hx - f * h * 0.08, hy + h * 0.05)])
    # bras avant, pendant, poing près du genou
    pen.line([(x + f * h * 0.26, y - h * 0.7), (x + f * h * 0.42, y - h * 0.48), (x + f * h * 0.4, y - h * 0.26)], h * 0.15)
    pen.ellipse(x + f * h * 0.4, y - h * 0.23, h * 0.1)
    if club:
        # bras arrière levé, massue : manche au poing, tête épaisse derrière l'épaule
        fist = (x - f * h * 0.34, y - h * 0.86)
        pen.line([(x - f * h * 0.24, y - h * 0.7), (x - f * h * 0.44, y - h * 0.66), fist], h * 0.14)
        pen.ellipse(fist[0], fist[1], h * 0.09)
        tip = (x - f * h * 0.66, y - h * 1.2)
        pen.line([(x - f * h * 0.26, y - h * 0.78), fist, tip], h * 0.055)
        pen.line([(x - f * h * 0.5, y - h * 1.03), tip], h * 0.15)
        for k in range(3):  # clous
            t = 0.25 + 0.3 * k
            px, py = x - f * h * (0.5 + 0.16 * t), y - h * (1.03 + 0.17 * t)
            pen.poly([(px - h * 0.03, py + f * h * 0.03), (px - f * h * 0.1, py - h * 0.1 + h * 0.0), (px + h * 0.03, py - f * h * 0.03)])
    else:
        pen.line([(x - f * h * 0.26, y - h * 0.7), (x - f * h * 0.42, y - h * 0.48), (x - f * h * 0.4, y - h * 0.26)], h * 0.15)
        pen.ellipse(x - f * h * 0.4, y - h * 0.23, h * 0.1)


def standing_stone(pen, x, y, w, h, lean=0.0):
    """Pierre levée : bloc irrégulier, sommet de biais."""
    pen.poly([(x - w * 0.5, y), (x - w * 0.42 + lean, y - h * 0.86), (x - w * 0.1 + lean, y - h), (x + w * 0.38 + lean, y - h * 0.92), (x + w * 0.5, y)])


def conifer(pen, x, y, h, w):
    """Sapin : trois étages de branches."""
    pen.rect(x - w * 0.05, y - h * 0.25, x + w * 0.05, y)
    for k, (bottom, top, spread) in enumerate(((0.12, 0.55, 1.0), (0.4, 0.8, 0.74), (0.66, 1.0, 0.48))):
        pen.poly([(x - w * spread / 2, y - h * bottom), (x, y - h * top), (x + w * spread / 2, y - h * bottom)])


def palm(pen, x, y, h, lean, rng):
    """Palmier : tronc courbe, palmes en arc qui retombent."""
    top = (x + lean, y - h)
    trunk = [(x + lean * smoothstep(t), y - h * t) for t in (0, 0.2, 0.4, 0.6, 0.8, 1.0)]
    pen.line(trunk, max(2.4, h * 0.042))
    for k in range(8):
        side = -1 if k % 2 else 1
        reach = h * rng.uniform(0.3, 0.46) * side * (0.45 + 0.2 * (k // 2))
        rise = h * rng.uniform(0.1, 0.2) * (1.2 - 0.25 * (k // 2))
        droop = h * rng.uniform(0.06, 0.2) * (0.5 + 0.35 * (k // 2))
        control = (top[0] + reach * 0.55, top[1] - rise)
        tip = (top[0] + reach, top[1] + droop)
        upper, lower = [], []
        for n in range(9):
            t = n / 8
            px = (1 - t) ** 2 * top[0] + 2 * (1 - t) * t * control[0] + t * t * tip[0]
            py = (1 - t) ** 2 * top[1] + 2 * (1 - t) * t * control[1] + t * t * tip[1]
            half = h * 0.03 * math.sin(math.pi * min(1.0, t * 1.15)) ** 0.7 + 0.4
            upper.append((px, py - half))
            lower.append((px, py + half * 1.6))
        pen.poly(upper + lower[::-1])
    pen.ellipse(top[0], top[1], h * 0.035)


def column(pen, x, y, w, h, broken=0.0):
    """Colonne : fût, base, chapiteau (ou cassure en biseau si `broken` ≠ 0)."""
    pen.rect(x - w / 2, y - h, x + w / 2, y)
    pen.rect(x - w * 0.75, y - h * 0.06 - 3, x + w * 0.75, y)
    if broken:
        pen.poly([(x - w / 2, y - h), (x - w / 2, y - h - w * broken), (x + w / 2, y - h)], fill=255)
    else:
        pen.rect(x - w * 0.8, y - h - w * 0.35, x + w * 0.8, y - h)


def house(pen, x, y, w, h, roof, chimney=0):
    """Maison : mur, toit à deux pentes, cheminée à gauche (−1) ou à droite (1)."""
    pen.rect(x - w / 2, y - h, x + w / 2, y)
    pen.poly([(x - w * 0.58, y - h), (x, y - h - roof), (x + w * 0.58, y - h)])
    if chimney:
        cx = x + chimney * w * 0.26
        pen.rect(cx - w * 0.06, y - h - roof * 0.95, cx + w * 0.06, y - h)


# ---------- Décors ----------


def scene_ravin():
    """Ravin : falaises, route, camp de tentes et de feux, bande nombreuse."""
    rng = random.Random(1101)
    scene = Scene()
    scene.sky([(0, "#131926"), (150, "#2B2F40"), (250, "#6E5A4A"), (300, "#B58A52")])
    scene.glow(486, 286, 210, BRASS300, 0.5)
    with scene.layer("#4B4756") as pen:
        pen.poly(peaks(rng, 300, 95, 70, 130))
    scene.mist(268, 318, "#C9A26B", 0.3)

    # sol du ravin et route qui monte vers la trouée
    with scene.layer("#4A3F37") as pen:
        pen.poly(ridge(rng, 304, 5))
    with scene.layer("#A38455") as pen:
        pen.poly([(483, 302), (493, 302), (516, 338), (494, 384), (560, 450), (650, 560), (390, 560), (446, 450), (462, 384), (496, 338)])
    with scene.layer("#6B573D", 0.7) as pen:  # ornières
        pen.line([(489, 304), (504, 338), (474, 384), (492, 450), (500, 560)], 2.2)
        pen.line([(491, 304), (510, 338), (486, 384), (530, 450), (580, 560)], 2.2)

    # falaises : deux plans par côté, le plus proche le plus sombre
    with scene.layer("#2A2C3A") as pen:
        pen.poly([(-10, 120), (70, 104), (128, 150), (196, 162), (236, 216), (300, 236), (332, 290), (392, 312), (330, 420), (-10, 470)])
        pen.poly([(970, 96), (884, 86), (838, 136), (776, 142), (744, 204), (690, 218), (652, 282), (590, 310), (650, 420), (970, 470)])
    with scene.layer("#191C27") as pen:
        pen.poly([(-10, 196), (56, 186), (96, 250), (160, 268), (188, 336), (250, 372), (268, 430), (200, 560), (-10, 560)])
        pen.poly([(970, 176), (912, 170), (874, 240), (818, 252), (790, 330), (724, 368), (704, 430), (770, 560), (970, 560)])

    # camp : tentes et feux de part et d'autre de la route, de plus en plus grands vers l'avant
    tents = [(402, 322, 0.5), (452, 318, 0.45), (540, 320, 0.5), (584, 328, 0.55), (360, 352, 0.8), (614, 356, 0.85), (318, 398, 1.2), (672, 404, 1.25)]
    with scene.layer("#15131A") as pen:
        for x, y, k in tents:
            tent(pen, x, y, 58 * k, 40 * k)
    with scene.layer("#8F6C45") as pen:  # pan de toile éclairé par les feux
        for x, y, k in tents:
            toward = 1 if x < 486 else -1
            pen.poly([(x, y - 38 * k), (x + toward * 27 * k, y), (x + toward * 9 * k, y)])
    fires = [(432, 334, 0.6), (566, 340, 0.65), (404, 372, 0.9), (596, 380, 0.95), (372, 430, 1.3), (640, 436, 1.3)]
    for x, y, k in fires:
        scene.glow(x, y - 4 * k, 46 * k, BRASS300, 0.75)
    with scene.layer(COPPER300) as pen:
        for x, y, k in fires:
            flame(pen, x, y, 22 * k)
    with scene.layer(PARCH100) as pen:
        for x, y, k in fires:
            flame(pen, x, y - 1, 12 * k)

    # la bande : petites silhouettes groupées autour des feux et le long de la route
    with scene.layer(INK950) as pen:
        for x, y, k in fires:
            for n in range(7):
                angle = rng.uniform(0, 2 * math.pi)
                dist = rng.uniform(16, 44) * k
                fx, fy = x + math.cos(angle) * dist * 1.5, y + math.sin(angle) * dist * 0.42 + 4 * k
                raider(pen, fx, fy, 21 * k * rng.uniform(0.9, 1.15), lean=rng.uniform(-0.05, 0.1), spear=rng.random() < 0.4, flip=1 if fx < x else -1)
        for n in range(14):
            t = rng.random()
            y = 318 + 120 * t
            x = 486 + rng.uniform(-150, 150) * (0.3 + t)
            raider(pen, x, y, (11 + 22 * t) * rng.uniform(0.9, 1.1), spear=rng.random() < 0.5, flip=rng.random() < 0.5 and 1 or -1)
    # guetteurs sur les crêtes, à contre-jour du ciel
    with scene.layer("#191C27") as pen:
        for x, y, h, flip in ((112, 152, 34, 1), (150, 160, 30, 1), (222, 218, 30, 1), (856, 138, 34, -1), (812, 142, 30, -1), (760, 204, 30, -1), (300, 238, 24, 1), (690, 220, 24, -1)):
            raider(pen, x, y, h, spear=True, flip=flip)

    scene.ground_fade()
    return scene.finish()


def scene_sable():
    """Plaine de dunes, grands golems massifs."""
    rng = random.Random(2202)
    scene = Scene()
    scene.sky([(0, "#161B29"), (130, "#33303D"), (230, "#7A5C48"), (310, "#C99355")])
    scene.glow(640, 296, 260, BRASS300, 0.55)
    with scene.layer("#F1D79A") as pen:
        pen.ellipse(640, 292, 54)

    with scene.layer("#8E6C45") as pen:
        pen.poly(ridge(rng, 308, 14, waves=((640, 1.0), (260, 0.4))))
    # golem lointain, dans la brume de sable
    with scene.layer("#6F553B") as pen:
        golem(pen, 790, 322, 84, flip=-1)
    with scene.layer("#6F553B") as pen:
        pen.poly(ridge(rng, 330, 20, waves=((560, 1.0), (230, 0.5))))
    scene.mist(296, 344, "#E2B777", 0.32)
    with scene.layer("#463729") as pen:
        golem(pen, 232, 372, 156, flip=1)
    with scene.layer("#4B3B2D") as pen:
        pen.poly(ridge(rng, 372, 26, waves=((700, 1.0), (300, 0.45), (120, 0.12))))
    scene.mist(350, 392, "#C99355", 0.16)
    # le grand golem, au premier plan, devant le couchant
    with scene.layer("#17151A") as pen:
        golem(pen, 520, 446, 262, flip=1)
    with scene.layer(BRASS300) as pen:  # regard
        pen.ellipse(520, 196, 3.2, 2.4)
        pen.ellipse(543, 197, 3.2, 2.4)
    scene.glow(532, 196, 20, BRASS300, 0.35)
    with scene.layer("#2B2422") as pen:
        pen.poly(ridge(rng, 430, 30, waves=((760, 1.0), (280, 0.4))))
    with scene.layer("#17151A") as pen:
        pen.poly(ridge(rng, 492, 22, waves=((600, 1.0), (240, 0.5))))

    scene.ground_fade()
    return scene.finish()


def scene_ruines():
    """Ruines en montagne, très grand troll assis, endormi."""
    rng = random.Random(3303)
    scene = Scene()
    scene.sky([(0, "#0F141E"), (140, "#1C2836"), (260, "#3C5360"), (350, "#6F8B8F")])
    scene.glow(212, 118, 150, PARCH100, 0.3)
    with scene.layer("#DCD6C4") as pen:
        pen.ellipse(212, 118, 40)
    with scene.layer("#2B3D4A", 0.85) as pen:  # filets de nuage devant la lune
        pen.line([(150, 128), (262, 128)], 3)
        pen.line([(186, 138), (300, 138)], 2.2)

    with scene.layer("#587079") as pen:
        pen.poly(peaks(rng, 352, 250, 110, 190, low=0.5))
    scene.mist(236, 300, "#8FA6A8", 0.22)
    with scene.layer("#40555F") as pen:
        pen.poly(peaks(rng, 356, 170, 90, 160))
    with scene.layer("#2C3C49") as pen:
        pen.poly(peaks(rng, 366, 96, 70, 130))
    scene.mist(318, 380, "#A9C2C0", 0.34)

    # plateau, colonnes et arche brisée
    plateau = "#1C2531"
    with scene.layer(plateau) as pen:
        pen.poly(ridge(rng, 392, 7, waves=((480, 1.0), (150, 0.5))))
        column(pen, 78, 396, 20, 132)
        column(pen, 134, 396, 20, 96, broken=0.9)
        column(pen, 318, 394, 22, 150)
        column(pen, 392, 394, 22, 150)
        pen.rect(300, 228, 410, 246)  # linteau
        pen.poly([(300, 228), (318, 214), (372, 214), (392, 228)])
        column(pen, 862, 394, 22, 118, broken=-0.8)
        column(pen, 918, 394, 20, 166)
        for x, w, h in ((196, 60, 26), (238, 38, 44), (452, 44, 20), (806, 50, 30)):  # pans de mur
            pen.poly([(x - w / 2, 398), (x - w / 2, 398 - h), (x - w * 0.1, 398 - h * 1.25), (x + w / 2, 398 - h * 0.7), (x + w / 2, 398)])
    # le troll : adossé, deux fois plus haut que les colonnes
    with scene.layer("#121820") as pen:
        troll(pen, 640, 400, 286, flip=1)
    scene.mist(384, 420, "#6F8B8F", 0.2)
    with scene.layer("#0D1117") as pen:
        pen.poly(ridge(rng, 462, 16, waves=((420, 1.0), (130, 0.6), (50, 0.3))))
        for x, w, h in ((60, 70, 40), (290, 54, 26), (900, 80, 46)):
            pen.poly([(x - w / 2, 480), (x - w * 0.4, 470 - h), (x + w * 0.2, 462 - h), (x + w / 2, 480)])

    scene.ground_fade()
    return scene.finish()


def scene_ville():
    """Ville la nuit : toits, fenêtres allumées, silhouettes encapuchonnées."""
    rng = random.Random(4404)
    scene = Scene()
    scene.sky([(0, "#0D121E"), (160, "#1A2540"), (290, "#3A4A70"), (360, "#5E6C90")])
    with scene.layer(PARCH300, 0.7) as pen:  # étoiles
        for n in range(70):
            pen.ellipse(rng.uniform(0, WIDTH), rng.uniform(0, 230), rng.uniform(0.6, 1.5))
    scene.glow(770, 92, 130, PARCH100, 0.32)
    with scene.layer("#E6DFCB") as pen:
        pen.ellipse(770, 92, 32)
    with scene.layer("#1A2540") as pen:  # croissant
        pen.ellipse(758, 84, 30)

    # horizon de la ville : tours, flèches, beffroi
    far = "#33426A"
    with scene.layer(far) as pen:
        x = -20.0
        while x < WIDTH + 20:
            w = rng.uniform(28, 64)
            h = rng.uniform(40, 110)
            pen.rect(x, 360 - h, x + w, 380)
            if rng.random() < 0.6:
                pen.poly([(x - 3, 360 - h), (x + w / 2, 360 - h - rng.uniform(14, 40)), (x + w + 3, 360 - h)])
            x += w * rng.uniform(0.7, 1.0)
        for x, w, h, spire in ((180, 30, 170, 60), (470, 44, 150, 46), (500, 22, 200, 70), (700, 26, 160, 54)):
            pen.rect(x - w / 2, 360 - h, x + w / 2, 380)
            pen.poly([(x - w / 2 - 4, 360 - h), (x, 360 - h - spire), (x + w / 2 + 4, 360 - h)])
    with scene.layer(BRASS500, 0.75) as pen:  # fenêtres lointaines
        for n in range(46):
            x, y = rng.uniform(10, WIDTH - 10), rng.uniform(292, 352)
            pen.rect(x, y, x + 3, y + 4.5)
    scene.mist(318, 388, "#8D9AC0", 0.3)

    # rue du milieu : maisons à pignon, fenêtres allumées
    mid = "#1B2338"
    houses = []
    x = -30.0
    while x < WIDTH + 40:
        w = rng.uniform(70, 118)
        h = rng.uniform(70, 130)
        roof = rng.uniform(34, 62)
        houses.append((x + w / 2, w, h, roof, rng.random()))
        x += w * rng.uniform(0.86, 1.0)
    with scene.layer(mid) as pen:
        for cx, w, h, roof, r in houses:
            house(pen, cx, 480, w, h, roof, chimney=-1 if r < 0.35 else (1 if r > 0.7 else 0))
    windows = []
    for cx, w, h, roof, r in houses:
        cols = 3 if w > 92 else 2
        for row in range(2):
            for col in range(cols):
                if rng.random() < 0.62:
                    wx = cx - w * 0.3 + col * (w * 0.6 / max(1, cols - 1))
                    wy = 480 - h + 16 + row * 34
                    windows.append((wx, wy))
    for wx, wy in windows:
        scene.glow(wx, wy + 8, 26, BRASS500, 0.3)
    with scene.layer(BRASS300) as pen:
        for wx, wy in windows:
            pen.rect(wx - 6, wy, wx + 6, wy + 16)
    with scene.layer(mid) as pen:  # croisillons
        for wx, wy in windows:
            pen.rect(wx - 0.8, wy, wx + 0.8, wy + 16)
            pen.rect(wx - 6, wy + 7, wx + 6, wy + 8.6)

    # toits du premier plan et silhouettes encapuchonnées, à contre-jour de la brume
    near = "#0C1018"
    with scene.layer(near) as pen:
        pen.poly([(-20, 560), (-20, 392), (60, 352), (236, 440), (300, 560)])
        pen.rect(104, 330, 132, 420)  # cheminée
        pen.rect(98, 324, 138, 334)
        pen.poly([(560, 560), (640, 430), (800, 366), (980, 452), (980, 560)])
        pen.rect(852, 340, 884, 430)
        pen.rect(846, 334, 890, 344)
        pen.poly([(300, 560), (368, 470), (470, 452), (560, 500), (600, 560)])
        hooded(pen, 60, 356, 118, flip=1)
        hooded(pen, 196, 424, 96, flip=1, crouch=0.6)
        hooded(pen, 792, 372, 124, flip=-1)
        hooded(pen, 668, 420, 92, flip=-1, crouch=0.5)
        hooded(pen, 432, 458, 100, flip=1)
    with scene.layer(BRASS300) as pen:  # lame qui accroche la lune
        pen.line([(818, 318), (846, 296)], 2.2)

    scene.ground_fade(start=0.6)
    return scene.finish()


def scene_clairiere():
    """Clairière en creux dans la forêt, cercle de pierres, silhouettes en rond."""
    rng = random.Random(5505)
    scene = Scene()
    scene.sky([(0, "#0E151D"), (120, "#1B3138"), (240, "#3F6E69"), (320, "#7DB3A2")])
    scene.glow(480, 270, 300, VERD300, 0.4)

    # lisières : du plus loin (clair) au plus proche (sombre), ouvertes au centre
    with scene.layer("#3E6660") as pen:
        x = -10.0
        while x < WIDTH + 10:
            conifer(pen, x, 318, rng.uniform(70, 120), rng.uniform(30, 44))
            x += rng.uniform(16, 26)
        pen.rect(-10, 302, WIDTH + 10, 340)
    scene.mist(280, 336, "#A9D6C6", 0.3)
    with scene.layer("#274345") as pen:
        x = -20.0
        while x < WIDTH + 20:
            gap = abs(x - 480) / 480
            if gap > 0.36:
                conifer(pen, x, 338, rng.uniform(120, 200) * (0.55 + 0.6 * gap), rng.uniform(46, 66))
            x += rng.uniform(26, 40)
        pen.poly(ridge(rng, 334, 5))

    # la cuvette : sol éclairé, bord avant dans l'ombre
    with scene.layer("#1B2D30") as pen:
        pen.rect(-10, 334, WIDTH + 10, HEIGHT + 10)
    with scene.layer("#4C7A6B", blur=3) as pen:
        pen.ellipse(480, 404, 372, 74)
    with scene.layer("#6FA38C", 0.75, blur=14) as pen:
        pen.ellipse(480, 400, 250, 44)
    scene.glow(480, 392, 170, BRASS300, 0.55)

    # cercle de pierres : celles du fond d'abord
    stones = sorted(ellipse_points(480, 398, 262, 50, 11, start=0.143), key=lambda p: p[1])
    back = [p for p in stones if p[1] < 398]
    front = [p for p in stones if p[1] >= 398]
    with scene.layer("#22393A") as pen:
        for x, y in back:
            k = 0.8 + (y - 348) / 200
            standing_stone(pen, x, y, 26 * k, rng.uniform(62, 88) * k, lean=rng.uniform(-4, 4))
    # feu au centre
    scene.glow(480, 386, 60, PARCH100, 0.6)
    with scene.layer(BRASS300) as pen:
        flame(pen, 480, 402, 58)
    with scene.layer(PARCH100) as pen:
        flame(pen, 480, 401, 32)
    # silhouettes en rond autour du feu
    ring = sorted(ellipse_points(480, 402, 138, 27, 12, start=0.2618), key=lambda p: p[1])
    with scene.layer(INK950) as pen:
        for x, y in ring:
            k = 0.82 + (y - 375) / 150
            hooded(pen, x, y, 58 * k, flip=1 if x < 480 else -1)
    with scene.layer("#0F191C") as pen:
        for x, y in front:
            k = 0.8 + (y - 348) / 200
            standing_stone(pen, x, y, 30 * k, rng.uniform(70, 96) * k, lean=rng.uniform(-5, 5))
        pen.poly([(-10, 470), (140, 452), (300, 462), (480, 470), (660, 462), (820, 452), (970, 470), (970, 560), (-10, 560)])  # bord avant

    # grands troncs qui encadrent la scène
    with scene.layer(INK950) as pen:
        pen.poly([(-10, -10), (74, -10), (60, 200), (78, 420), (96, 560), (-10, 560)])
        pen.poly([(970, -10), (880, -10), (896, 210), (880, 430), (860, 560), (970, 560)])
        pen.line([(62, 150), (150, 96), (214, 100)], 9)
        pen.line([(894, 170), (810, 110), (742, 118)], 9)
        for cx, cy, rx, ry in ((120, 28, 150, 54), (40, 80, 90, 46), (230, 6, 120, 40), (850, 30, 150, 56), (926, 90, 80, 44), (720, 4, 120, 38)):
            pen.ellipse(cx, cy, rx, ry)

    scene.ground_fade(start=0.62)
    return scene.finish()


def scene_oasis():
    """Point d'eau entouré de roches, gros ogres."""
    rng = random.Random(6606)
    scene = Scene()
    scene.sky([(0, "#121927"), (130, "#2E3240"), (230, "#75604C"), (300, "#D0A05C")])
    scene.glow(300, 290, 240, BRASS300, 0.5)

    with scene.layer("#84694A") as pen:  # mesas lointaines
        pen.poly([(-10, 300), (-10, 250), (120, 246), (150, 272), (260, 276), (280, 300)])
        pen.poly([(560, 300), (590, 262), (760, 256), (790, 226), (900, 224), (930, 262), (970, 266), (970, 300)])
        pen.poly(ridge(rng, 300, 8, waves=((500, 1.0), (180, 0.5))))
    scene.mist(280, 324, "#EBC383", 0.3)
    with scene.layer("#5A4734") as pen:
        pen.poly(ridge(rng, 328, 12, waves=((560, 1.0), (200, 0.4))))

    # la mare : reflet du couchant, liserés de lumière
    with scene.layer("#3A2E26") as pen:
        pen.rect(-10, 350, WIDTH + 10, HEIGHT + 10)
    with scene.layer("#5C8F86") as pen:
        pen.ellipse(470, 410, 300, 58)
    with scene.layer("#C9B87A", 0.7, blur=10) as pen:
        pen.ellipse(400, 398, 170, 22)
    with scene.layer(PARCH100, 0.55) as pen:
        for n in range(16):
            x, y = 470 + rng.uniform(-230, 230), 410 + rng.uniform(-40, 40)
            w = rng.uniform(18, 60)
            pen.line([(x - w / 2, y), (x + w / 2, y)], 1.6)

    # palmiers et roches du fond
    back = "#2A2220"
    with scene.layer(back) as pen:
        palm(pen, 168, 362, 190, 28, rng)
        palm(pen, 222, 366, 140, -18, rng)
        palm(pen, 842, 364, 170, -30, rng)
        for x, y, rx, ry in ((120, 366, 70, 26), (250, 362, 54, 20), (350, 356, 40, 14), (640, 356, 46, 16), (760, 362, 66, 24), (880, 368, 80, 28)):
            pen.ellipse(x, y, rx, ry)
            pen.poly([(x - rx * 0.8, y), (x - rx * 0.3, y - ry * 1.5), (x + rx * 0.5, y - ry * 1.2), (x + rx * 0.9, y)])

    # les ogres : l'un debout sur la rive, massue à l'épaule ; l'autre plus loin ; le troisième accroupi
    with scene.layer("#241D1D") as pen:
        ogre(pen, 548, 362, 128, flip=-1, club=False)
    with scene.layer("#131012") as pen:
        ogre(pen, 706, 424, 250, flip=-1)
        ogre(pen, 316, 430, 176, flip=1, club=False)
    # roches du premier plan
    with scene.layer("#131012") as pen:
        for x, y, rx, ry in ((60, 470, 120, 46), (210, 486, 90, 30), (470, 492, 110, 24), (860, 474, 140, 50), (640, 490, 70, 22)):
            pen.ellipse(x, y, rx, ry)
            pen.poly([(x - rx * 0.85, y), (x - rx * 0.35, y - ry * 1.5), (x + rx * 0.45, y - ry * 1.25), (x + rx * 0.9, y)])
        pen.rect(-10, 492, WIDTH + 10, HEIGHT + 10)

    scene.ground_fade(start=0.62)
    return scene.finish()


def lightning(rng, x, y0, y1, drift=0.0, jitter=15.0, steps=11):
    """Éclair : ligne brisée de (x, y0) à (x + drift, y1)."""
    points = []
    for n in range(steps + 1):
        t = n / steps
        wobble = 0.0 if n in (0, steps) else rng.uniform(-jitter, jitter)
        points.append((x + drift * t + wobble, y0 + (y1 - y0) * t))
    return points


def rain(scene, rng, color, count, opacity, slant=0.32, y_max=470):
    """Pluie oblique : traits fins, tous dans le même sens."""
    with scene.layer(color, opacity) as pen:
        for _ in range(count):
            x, y, length = rng.uniform(-40, WIDTH + 80), rng.uniform(-20, y_max), rng.uniform(12, 30)
            pen.line([(x, y), (x - length * slant, y + length)], 0.9)


def traveller(pen, x, y, h, flip=1, wind=0.5):
    """Pierre en marche : cape gonflée par le vent, marteau sur l'épaule. `flip` = sens de la marche."""
    f = flip
    pen.line([(x - f * h * 0.03, y - h * 0.42), (x - f * h * 0.17, y)], h * 0.1)
    pen.line([(x + f * h * 0.03, y - h * 0.42), (x + f * h * 0.15, y - h * 0.2), (x + f * h * 0.14, y)], h * 0.1)
    pen.poly([(x - h * 0.12, y - h * 0.36), (x - h * 0.13, y - h * 0.8), (x + h * 0.13, y - h * 0.8), (x + h * 0.12, y - h * 0.36)])
    pen.ellipse(x + f * h * 0.03, y - h * 0.9, h * 0.095, h * 0.1)
    # cape : part des épaules, claque derrière lui
    back = -f * h
    pen.poly([(x + f * h * 0.1, y - h * 0.83), (x + back * 0.14, y - h * 0.8), (x + back * (0.3 + 0.5 * wind), y - h * (0.42 + 0.22 * wind)), (x + back * (0.26 + 0.34 * wind), y - h * (0.24 + 0.16 * wind)), (x + back * (0.2 + 0.2 * wind), y - h * 0.16), (x, y - h * 0.3)])
    # marteau : manche sur l'épaule, tête derrière la nuque
    pen.line([(x + f * h * 0.24, y - h * 0.58), (x - f * h * 0.2, y - h * 1.08)], h * 0.04)
    pen.line([(x + f * h * 0.08, y - h * 0.74), (x + f * h * 0.24, y - h * 0.58)], h * 0.08)
    pen.poly([(x - f * h * 0.32, y - h * 1.06), (x - f * h * 0.14, y - h * 1.22), (x - f * h * 0.06, y - h * 1.12), (x - f * h * 0.24, y - h * 0.96)])


def scene_temple_tempete():
    """Temple en ruine au bord d'une falaise, sous la tempête ; une silhouette à genoux devant l'autel."""
    rng = random.Random(7707)
    scene = Scene()
    scene.sky([(0, "#0B1018"), (120, "#1B2733"), (240, "#3A5057"), (340, "#7C9C97")])
    scene.glow(300, 300, 280, "#BFD9CE", 0.42)

    # nuages en rouleaux, éclairés par-dessous
    for base, tone, size, opacity in ((150, "#2F434C", 74, 0.75), (96, "#1E2C37", 86, 0.9), (36, "#0F1721", 90, 1.0)):
        with scene.layer(tone, opacity, blur=7) as pen:
            x = -60.0
            while x < WIDTH + 80:
                pen.ellipse(x, base + rng.uniform(-18, 18), size * rng.uniform(0.9, 1.5), size * rng.uniform(0.42, 0.7))
                x += size * rng.uniform(0.6, 1.0)

    # l'éclair, au large de la falaise
    bolt = lightning(rng, 236, 120, 372, drift=44)
    fork = lightning(rng, bolt[5][0], bolt[5][1], 322, drift=-84, jitter=9, steps=6)
    scene.glow(262, 250, 170, "#DDF2E8", 0.42)
    with scene.layer("#CFEDE2", 0.6, blur=5) as pen:
        pen.line(bolt, 8)
        pen.line(fork, 4)
    with scene.layer("#F7FBF4") as pen:
        pen.line(bolt, 3.2)
        pen.line(fork, 1.6)

    # la mer de collines, loin en contrebas
    with scene.layer("#56726F") as pen:
        pen.poly(ridge(rng, 372, 12))
    scene.mist(350, 410, "#A9C6BD", 0.4)
    with scene.layer("#34484C") as pen:
        pen.poly(ridge(rng, 412, 14, waves=((420, 1.0), (170, 0.5))))
    rain(scene, rng, "#C9DDD5", 150, 0.22)

    # la falaise : l'à-pic est à gauche du temple
    with scene.layer("#1A242C") as pen:
        pen.poly([(424, 366), (470, 360), (980, 348), (980, 560), (470, 560), (452, 500), (466, 452), (436, 410)])
    with scene.layer("#0E141B") as pen:
        pen.poly([(424, 366), (440, 364), (470, 404), (492, 452), (478, 505), (510, 560), (462, 560), (446, 500), (460, 452), (432, 408)])

    # le temple : marches, colonnes debout ou brisées, morceau de fronton
    stone = "#111921"
    with scene.layer(stone) as pen:
        pen.poly([(548, 362), (560, 346), (930, 340), (944, 358)])
        pen.poly([(570, 348), (582, 334), (914, 328), (924, 344)])
        column(pen, 606, 336, 23, 104, broken=0.9)
        column(pen, 674, 336, 23, 172)
        column(pen, 744, 335, 23, 172)
        column(pen, 814, 334, 23, 172)
        column(pen, 886, 332, 23, 74, broken=-0.8)
        pen.rect(652, 138, 838, 158)  # linteau
        pen.poly([(652, 138), (668, 124), (752, 92), (780, 104), (800, 128), (838, 138)])  # fronton cassé
        for x, w, h in ((574, 44, 20), (846, 34, 20), (936, 50, 26)):  # blocs tombés
            pen.poly([(x - w / 2, 352), (x - w * 0.42, 352 - h), (x + w * 0.2, 348 - h), (x + w / 2, 352)])
    with scene.layer("#7E9C97", 0.75) as pen:  # arêtes prises par l'éclair
        for x, top in ((606, 224), (674, 168), (744, 167), (814, 166), (886, 262)):
            pen.rect(x - 11.5, top, x - 8.5, 330)
        pen.rect(652, 138, 838, 140.5)

    # l'autel de pierres et Pierre, à genoux, bras ouverts, au bord du vide
    with scene.layer(INK950) as pen:
        for x, y, w, h in ((470, 362, 50, 14), (468, 350, 40, 13), (472, 339, 28, 12)):
            pen.poly([(x - w / 2, y), (x - w * 0.44, y - h), (x + w * 0.4, y - h * 1.1), (x + w / 2, y)])
        kx, ky = 526, 361
        pen.line([(kx + 24, ky - 4), (kx + 4, ky - 5)], 9)  # tibias au sol
        pen.poly([(kx - 6, ky), (kx + 12, ky), (kx + 13, ky - 26), (kx + 10, ky - 50), (kx - 9, ky - 50), (kx - 9, ky - 26)])
        pen.ellipse(kx - 1, ky - 60, 7.6, 8.4)
        pen.line([(kx - 6, ky - 47), (kx - 24, ky - 58), (kx - 34, ky - 76)], 5)
        pen.line([(kx + 7, ky - 47), (kx + 25, ky - 58), (kx + 34, ky - 76)], 5)
        pen.line([(kx + 40, ky - 1), (kx + 62, ky - 3)], 3)  # le marteau, posé
        pen.rect(kx + 58, ky - 12, kx + 68, ky + 3)
    rain(scene, rng, PARCH100, 70, 0.2)

    scene.ground_fade(start=0.64)
    return scene.finish()


def scene_montagnes():
    """Hautes montagnes bleues sous la pluie, un marcheur à la cape."""
    rng = random.Random(8808)
    scene = Scene()
    scene.sky([(0, "#101827"), (120, "#22344F"), (240, "#4D6F90"), (330, "#A3BCC8")])
    scene.glow(640, 250, 260, "#E3E9E2", 0.42)

    def summit(cx, base, h, w, tone, snow, light):
        """Grand pic : face à l'ombre, face éclairée (à droite), neige déchirée."""
        top = (cx, base - h)
        left, right = (cx - w * 0.55, base), (cx + w * 0.45, base)
        notch_l, notch_r = (cx - w * 0.2, base - h * 0.52), (cx + w * 0.15, base - h * 0.58)
        with scene.layer(tone) as pen:
            pen.poly([left, notch_l, (cx - w * 0.1, base - h * 0.76), top, (cx + w * 0.07, base - h * 0.8), notch_r, right])
        with scene.layer(light) as pen:
            pen.poly([top, (cx + w * 0.07, base - h * 0.8), notch_r, right, (cx + w * 0.1, base), (cx + w * 0.03, base - h * 0.4), (cx + w * 0.045, base - h * 0.68)])
        with scene.layer(snow) as pen:
            pen.poly([top, (cx - w * 0.1, base - h * 0.76), (cx - w * 0.13, base - h * 0.69), (cx - w * 0.07, base - h * 0.73), (cx - w * 0.035, base - h * 0.63), (cx + w * 0.005, base - h * 0.74), (cx + w * 0.04, base - h * 0.61), (cx + w * 0.065, base - h * 0.71), (cx + w * 0.1, base - h * 0.69), (cx + w * 0.07, base - h * 0.8)])

    with scene.layer("#7F9DB2") as pen:
        pen.poly(peaks(rng, 330, 150, 60, 110, low=0.45))
    scene.mist(262, 330, "#C9D8DC", 0.4)
    summit(196, 372, 300, 420, "#3C5A7C", "#C3D3DC", "#54779A")
    summit(824, 372, 262, 380, "#426286", "#C9D8DF", "#5B7FA2")
    summit(520, 380, 338, 470, "#304C6D", "#DCE6E8", "#4A6D92")
    with scene.layer("#5F7F9C") as pen:  # vallée, au pied des pics
        pen.poly(ridge(rng, 368, 7, waves=((380, 1.0), (140, 0.5))))
    scene.mist(330, 404, "#A9C2CF", 0.6)

    # nuages qui s'accrochent aux cimes
    with scene.layer("#22344F", 0.8, blur=9) as pen:
        for _ in range(17):
            pen.ellipse(rng.uniform(-20, WIDTH + 20), rng.uniform(-14, 40), rng.uniform(70, 140), rng.uniform(16, 34))
    with scene.layer("#D3E0E4", 0.32, blur=8) as pen:
        for cx, cy in ((330, 236), (706, 220), (90, 250), (930, 246)):
            pen.ellipse(cx, cy, 104, 11)

    # contreforts
    with scene.layer("#24384F") as pen:
        pen.poly(ridge(rng, 388, 26, waves=((520, 1.0), (190, 0.5), (70, 0.2))))
    rain(scene, rng, "#DCE8EA", 130, 0.2)

    # éperon du premier plan, et le marcheur face aux cimes
    with scene.layer("#0F1722") as pen:
        pen.poly([(-10, 346), (70, 352), (150, 372), (236, 378), (318, 388), (372, 398), (404, 424), (396, 458), (430, 500), (440, 560), (-10, 560)])
        pen.poly([(970, 392), (900, 404), (842, 438), (800, 452), (764, 498), (740, 560), (970, 560)])
        conifer(pen, 34, 356, 118, 50)
        conifer(pen, 88, 364, 84, 38)
        conifer(pen, 922, 412, 104, 46)
        conifer(pen, 874, 430, 70, 34)
    with scene.layer(INK950) as pen:
        traveller(pen, 306, 389, 104, flip=1, wind=0.75)
    rain(scene, rng, PARCH100, 60, 0.18)

    scene.ground_fade(start=0.64)
    return scene.finish()


def scene_temple_nuit():
    """Nef d'un temple la nuit : la grande statue, plâtre éclaté, laisse voir un visage sombre aux yeux d'or."""
    rng = random.Random(9909)
    scene = Scene()
    scene.sky([(0, "#0C0F1C"), (200, "#1A2038"), (420, "#2B3354")])

    # mur du fond : abside et rosace de la lune
    with scene.layer("#232A47") as pen:
        pen.rect(196, 96, 764, 420)
        pen.ellipse(480, 110, 284, 150)
    scene.glow(480, 140, 290, "#B9C4E2", 0.4)
    with scene.layer("#CBD3E6") as pen:
        pen.ellipse(480, 134, 112)
    with scene.layer("#AEB9D6") as pen:
        pen.ellipse(462, 126, 84)
    with scene.layer("#323B60") as pen:  # plombs de la rosace
        for k in range(12):
            angle = 2 * math.pi * k / 12
            pen.line([(480, 134), (480 + 114 * math.cos(angle), 134 + 114 * math.sin(angle))], 2.4)
        for k in range(120):
            a0, a1 = 2 * math.pi * k / 120, 2 * math.pi * (k + 1) / 120
            for radius, width in ((112, 7), (72, 3)):
                pen.line([(480 + radius * math.cos(a0), 134 + radius * math.sin(a0)), (480 + radius * math.cos(a1), 134 + radius * math.sin(a1))], width)
    for side in (-1, 1):  # lancettes
        for k, off in enumerate((196, 246)):
            cx = 480 + side * off
            with scene.layer("#8E9BC4", 0.85 - 0.2 * k) as pen:
                pen.rect(cx - 13, 170, cx + 13, 300)
                pen.poly([(cx - 13, 171), (cx, 142), (cx + 13, 171)])
            with scene.layer("#323B60") as pen:
                pen.rect(cx - 1.2, 144, cx + 1.2, 300)
                for y in (200, 234, 268):
                    pen.rect(cx - 13, y, cx + 13, y + 2)

    # rayons de lune qui descendent dans la nef
    with scene.layer("#B9C4E2", 0.15, blur=6) as pen:
        pen.poly([(400, 150), (470, 150), (330, 440), (180, 440)])
        pen.poly([(490, 150), (560, 150), (780, 440), (630, 440)])

    # piliers et voûtes, du fond vers l'avant
    for off, w, tone, top in ((262, 34, "#1B2138", 116), (344, 46, "#141A2C", 78), (446, 72, "#0D1120", 20)):
        with scene.layer(tone) as pen:
            for side in (-1, 1):
                cx = 480 + side * off
                pen.rect(cx - w / 2, top, cx + w / 2, 470)
                pen.rect(cx - w * 0.68, 396 + (off - 262) * 0.2, cx + w * 0.68, 470)
                pen.rect(cx - w * 0.68, top + 26, cx + w * 0.68, top + 38)
                pen.poly([(cx - side * w * 0.5, top + 30), (cx - side * w * 1.5, top - 46), (cx - side * w * 3.2, top - 100), (cx + side * 200, top - 100), (cx + side * w * 0.5, top + 30)])

    # sol
    with scene.layer("#1C2238") as pen:
        pen.poly([(-10, 470), (200, 404), (760, 404), (970, 470), (970, 560), (-10, 560)])
    with scene.layer("#5D6A96", 0.55, blur=10) as pen:
        pen.ellipse(480, 430, 230, 22)

    # la statue : robe et voile de plâtre clair
    plaster, shade, night = "#D9D5CB", "#A09FAB", "#1A1C33"
    with scene.layer("#11152A") as pen:  # socle
        pen.rect(394, 384, 566, 426)
        pen.rect(382, 376, 578, 390)
        pen.rect(382, 418, 578, 430)
    with scene.layer(plaster) as pen:
        pen.poly([(410, 378), (424, 290), (430, 226), (408, 190), (426, 164), (452, 152), (508, 152), (534, 164), (552, 190), (530, 226), (536, 290), (550, 378)])
        pen.poly([(436, 170), (434, 112), (450, 78), (480, 64), (510, 78), (526, 112), (524, 170)])  # voile
    with scene.layer(shade) as pen:  # ombre du côté gauche et plis
        pen.poly([(410, 378), (424, 290), (430, 226), (408, 190), (426, 164), (440, 157), (436, 112), (450, 78), (464, 71), (448, 114), (452, 170), (436, 196), (450, 232), (444, 300), (436, 378)])
        for x0, x1 in ((468, 462), (490, 494), (512, 524)):
            pen.poly([(x0, 236), (x0 + 4, 236), (x1 + 6, 378), (x1 - 3, 378)])
    with scene.layer(shade) as pen:  # mains jointes, manches
        pen.poly([(420, 196), (470, 236), (480, 226), (490, 236), (540, 196), (532, 232), (486, 262), (474, 262), (428, 232)])
    with scene.layer(plaster) as pen:
        pen.poly([(472, 240), (480, 206), (488, 240), (484, 254), (476, 254)])

    # le plâtre éclaté : dessous, la pierre de nuit
    with scene.layer(night) as pen:
        pen.poly([(452, 100), (462, 86), (480, 80), (500, 86), (511, 101), (514, 124), (508, 146), (522, 158), (530, 186), (514, 178), (506, 198), (496, 172), (480, 168), (464, 158), (452, 138), (447, 118)])
    with scene.layer("#3A3E66") as pen:  # modelé du visage
        pen.poly([(481, 106), (488, 128), (481, 132)])
        pen.poly([(471, 144), (481, 141), (492, 144), (481, 149)])
        pen.poly([(496, 90), (508, 104), (510, 126), (500, 148), (503, 122)])
    with scene.layer(plaster) as pen:  # bords cassés, fissures inversées
        pen.poly([(452, 138), (460, 134), (458, 150)])
    with scene.layer("#5C5C70") as pen:  # fissures
        pen.line([(530, 186), (524, 214), (532, 236), (520, 268)], 1.6)
        pen.line([(447, 118), (440, 126), (443, 146)], 1.4)
        pen.line([(480, 80), (476, 70), (482, 64)], 1.4)
        pen.line([(506, 198), (510, 222), (500, 240)], 1.3)
    scene.glow(469, 113, 22, BRASS300, 0.6)
    scene.glow(495, 113, 22, BRASS300, 0.6)
    with scene.layer(BRASS300) as pen:  # yeux d'or
        for cx in (468, 495):
            pen.poly([(cx - 9, 114), (cx, 107), (cx + 9, 113), (cx, 119)])
    with scene.layer("#FFF3CF") as pen:
        for cx in (468, 495):
            pen.ellipse(cx, 113, 2)

    # éclats de plâtre : en l'air et au sol
    with scene.layer(plaster) as pen:
        for _ in range(26):
            angle = rng.uniform(-0.5, 1.2)
            dist = rng.uniform(46, 150)
            x, y, r = 508 + dist * math.cos(angle), 140 + dist * math.sin(angle) * 1.2, rng.uniform(1.6, 5.2)
            turn = rng.uniform(0, math.pi)
            pen.poly([(x + r * math.cos(turn + a), y + r * math.sin(turn + a)) for a in (0, 1.9, 3.6)])
        for _ in range(22):
            x, r = rng.uniform(560, 700), rng.uniform(2, 6)
            y = rng.uniform(412, 440)
            pen.poly([(x - r, y), (x - r * 0.3, y - r), (x + r, y - r * 0.2), (x + r * 0.6, y + r * 0.4)])

    # braseros, et Pierre au pied de la statue
    for x in (300, 660):
        scene.glow(x, 384, 60, COPPER300, 0.55)
        with scene.layer("#0B0E1A") as pen:
            pen.line([(x, 398), (x, 440)], 4)
            pen.poly([(x - 16, 392), (x + 16, 392), (x + 9, 404), (x - 9, 404)])
            pen.line([(x - 12, 442), (x, 432), (x + 12, 442)], 3)
        with scene.layer(COPPER300) as pen:
            flame(pen, x, 393, 26)
        with scene.layer(PARCH100) as pen:
            flame(pen, x, 392, 13)
    with scene.layer(INK950) as pen:
        traveller(pen, 366, 446, 92, flip=1, wind=0.15)

    scene.ground_fade(start=0.72)
    halos = [mix(tone, COPPER300, t) for tone in ("#1A2038", "#2B3354") for t in (0.15, 0.3, 0.45, 0.6)]
    return scene.finish(accents=[BRASS300, BRASS500, "#8A7350", COPPER300, COPPER500, "#FFF3CF", *halos])


SCENES = {
    "ravin": scene_ravin,
    "sable": scene_sable,
    "ruines": scene_ruines,
    "ville": scene_ville,
    "clairiere": scene_clairiere,
    "oasis": scene_oasis,
    "temple_tempete": scene_temple_tempete,
    "montagnes": scene_montagnes,
    "temple_nuit": scene_temple_nuit,
}


def is_allowed(path):
    """Garde-fou : uniquement un .png directement dans assets/scenes, d'un nom listé dans SCENES."""
    return path.suffix == ".png" and path.parent == SCENE_DIR and path.stem in SCENES


def same_pixels(path, image):
    if not path.exists():
        return False
    with Image.open(path) as current:
        return current.size == image.size and current.convert("RGB").tobytes() == image.convert("RGB").tobytes()


def main(argv):
    check_only = "--check" in argv
    names = [a for a in argv if a != "--check"]
    unknown = [a for a in names if a not in SCENES]
    if unknown:
        print(f"argument inconnu : {' '.join(unknown)} (décors : {', '.join(SCENES)})", file=sys.stderr)
        return 2
    selected = names or list(SCENES)

    stale = []
    heavy = []
    for name in selected:
        path = SCENE_DIR / f"{name}.png"
        if not is_allowed(path):
            raise RuntimeError(f"écriture refusée hors de assets/scenes : {path}")
        image = SCENES[name]()
        relative = path.relative_to(ROOT)
        if check_only:
            if not same_pixels(path, image):
                stale.append(str(relative))
            elif path.stat().st_size > MAX_BYTES:
                heavy.append(str(relative))
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        image.save(path, format="PNG", optimize=True)
        weight = path.stat().st_size
        if weight > MAX_BYTES:
            heavy.append(str(relative))
        print(f"écrit {relative} ({image.size[0]}×{image.size[1]}, {weight / 1024:.0f} Ko)")

    if heavy:
        print(f"trop lourd (plus de {MAX_BYTES // 1024} Ko) : " + ", ".join(heavy), file=sys.stderr)
        return 1
    if check_only:
        if stale:
            print("à régénérer : " + ", ".join(stale), file=sys.stderr)
            return 1
        print(f"à jour : {len(selected)} décors")
        return 0
    print(f"terminé : {len(selected)} décors")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
