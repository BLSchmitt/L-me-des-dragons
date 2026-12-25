#!/usr/bin/env python3
"""Génère les bruitages du jeu : tout est synthétisé ici, aucun échantillon téléchargé.

    python3 scripts/make_sounds.py            # écrit les MP3 et le manifeste
    python3 scripts/make_sounds.py --check    # vérifie que les sons du dépôt sont à jour, sans rien écrire

Sorties : assets/sounds/<id>.mp3 (mono, 44,1 kHz) et assets/sounds/manifest.json. Le MP3 se lit sur
Android et dans tous les navigateurs, Safari compris ; les mêmes sons en WAV pèseraient plus de 2 Mo.
Un encodeur ne rend pas les mêmes octets d'une version à l'autre : `--check` recalcule donc le son AVANT
encodage et compare son empreinte à celle du manifeste, puis vérifie que chaque MP3 est bien celui qui
avait été écrit avec. Il n'a pas besoin de ffmpeg. (Une autre famille de processeur ou de numpy peut
arrondir autrement un échantillon : dans ce cas, régénérer.)
Le script n'écrit QUE ces fichiers. Dépendances : numpy ; ffmpeg (libmp3lame) pour écrire.

Les sons musicaux partagent une même tonalité (ré) pour s'enchaîner sans fausse note.
"""

from __future__ import annotations

import hashlib
import json
import subprocess
import sys
import zlib
from pathlib import Path

import numpy as np

SR = 44100
BITRATE = "80k"
OUT = Path(__file__).resolve().parent.parent / "assets" / "sounds"
MANIFEST = OUT / "manifest.json"
PEAK = 10 ** (-2.5 / 20)  # marge : l'encodeur MP3 dépasse un peu la crête du signal d'origine
LOUDNESS = -19.0  # sonie visée (dB), mesurée comme un haut-parleur de téléphone l'entendrait

NOTES = {"C": 0, "C#": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "Bb": 10, "B": 11}


# ---------------------------------------------------------------------------------------------------
# Outils
# ---------------------------------------------------------------------------------------------------


def hz(note):
    """« A4 » donne 440."""
    return 440.0 * 2 ** ((NOTES[note[:-1]] + 12 * int(note[-1]) - 57) / 12)


def clock(dur):
    return np.arange(int(round(dur * SR))) / SR


def curve(dur, *points):
    """Courbe par segments : (instant, valeur), valeurs interpolées."""
    return np.interp(clock(dur), [p[0] for p in points], [p[1] for p in points])


def glide(dur, *points):
    """Comme `curve`, mais en rapport constant : pour les hauteurs et les fréquences."""
    return np.exp(np.interp(clock(dur), [p[0] for p in points], np.log([p[1] for p in points])))


def decay(dur, tau, attack=0.001):
    t = clock(dur)
    return np.exp(-t / tau) * np.minimum(1.0, t / attack)


def swell(dur, attack, release):
    """Montée et descente en cosinus : pour les sons tenus."""
    t = clock(dur)
    up = 0.5 - 0.5 * np.cos(np.pi * np.clip(t / attack, 0, 1))
    down = 0.5 - 0.5 * np.cos(np.pi * np.clip((dur - t) / release, 0, 1))
    return up * down


def phase(freq):
    return 2 * np.pi * np.cumsum(freq) / SR


def band(x, low=None, high=None, order=3):
    """Passe-bande par FFT (phase nulle) : à appliquer AVANT l'enveloppe, jamais sur une attaque."""
    n = len(x)
    size = 2 ** int(np.ceil(np.log2(n + 4096)))
    spectrum = np.fft.rfft(x, size)
    f = np.maximum(np.fft.rfftfreq(size, 1 / SR), 1e-3)
    if low:
        spectrum = spectrum / np.sqrt(1 + (low / f) ** (2 * order))
    if high:
        spectrum = spectrum / np.sqrt(1 + (f / high) ** (2 * order))
    return np.fft.irfft(spectrum, size)[:n]


def unit(x):
    return x / (np.sqrt(np.mean(x**2)) + 1e-12)


def noise(rng, dur, low=None, high=None):
    """Bruit filtré, ramené à une puissance de 1."""
    return unit(band(rng.random(int(round(dur * SR))) * 2 - 1, low, high))


def wind(rng, centre, width=0.35):
    """Bruit dont la bande suit la courbe `centre` (Hz) ; `width` en octaves : étroit = sifflant."""
    n, size = len(centre), 2048
    hop = size // 2
    raw = rng.random(n + 2 * size) * 2 - 1
    window = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(size) / size)
    f = np.maximum(np.fft.rfftfreq(size, 1 / SR), 1.0)
    out = np.zeros(n + 2 * size)
    for start in range(0, n + hop, hop):
        c = centre[min(n - 1, max(0, start - hop + size // 2))]
        shape = np.exp(-0.5 * (np.log2(f / c) / width) ** 2)
        frame = np.fft.irfft(np.fft.rfft(raw[start : start + size]) * shape, size)
        out[start : start + size] += unit(frame) * window
    return out[hop : hop + n]


class Mix:
    """Table de mixage : on y pose des sons à un instant donné."""

    def __init__(self, dur):
        self.x = np.zeros(int(round(dur * SR)))

    def add(self, sound, at=0.0, gain=1.0):
        start = int(round(at * SR))
        end = min(len(self.x), start + len(sound))
        if end > start:
            self.x[start:end] += gain * sound[: end - start]
        return self

    def room(self, rng, wet=0.2, tau=0.25, low=250, high=5000):
        """Réverbération : convolution par un écho diffus, plus sombre et plus faible avec le temps."""
        dur = min(1.2, tau * 5)
        t = clock(dur)
        bright, dark = noise(rng, dur, low, high), noise(rng, dur, low, high / 3)
        echo = (bright * np.exp(-t / (tau * 0.5)) + dark * np.exp(-t / tau)) * np.minimum(1, t / 0.012)
        echo /= np.sqrt(np.sum(echo**2))
        size = 2 ** int(np.ceil(np.log2(len(self.x) + len(echo))))
        tail = np.fft.irfft(np.fft.rfft(self.x, size) * np.fft.rfft(echo, size), size)[: len(self.x)]
        self.x = self.x + wet * tail
        return self


# ---------------------------------------------------------------------------------------------------
# Instruments
# ---------------------------------------------------------------------------------------------------


def modes(dur, base, partials, attack=0.0008):
    """Objet frappé : une somme de résonances (rapport, amplitude, durée d'extinction)."""
    t = clock(dur)
    out = np.zeros(len(t))
    for ratio, amp, tau in partials:
        if base * ratio < SR * 0.45:
            out += amp * np.sin(2 * np.pi * base * ratio * t) * np.exp(-t / tau)
    return out * np.minimum(1, t / attack)


def strike(rng, dur, low, high, tau):
    """Le choc lui-même : une bouffée de bruit très courte."""
    return noise(rng, dur, low, high) * decay(dur, tau, 0.0005) * 0.5


def steel(rng, dur, base, tau, hard=0.5):
    """Métal massif : partiels inharmoniques dédoublés (le battement fait « vivre » la résonance)."""
    ratios = (1, 1.58, 2.24, 2.92, 3.65, 4.77, 6.12, 7.4)
    partials = []
    for i, r in enumerate(ratios):
        amp, life = 0.9 ** i * (0.6 if i == 0 else 0.5), tau / (1 + 0.42 * i)
        partials += [(r, amp, life), (r * (1.003 + 0.002 * rng.random()), amp * 0.6, life * 0.8)]
    out = modes(dur, base, partials)
    out[: int(0.03 * SR)] += hard * strike(rng, 0.03, 1500, 9000, 0.005)
    return out


def coin(rng, dur, base, tau=0.07):
    out = modes(dur, base, [(1, 0.7, tau), (1.47, 0.6, tau * 0.8), (2.09, 0.5, tau * 0.7), (2.56, 0.3, tau * 0.4)])
    out[: int(0.01 * SR)] += 0.3 * strike(rng, 0.01, 4000, 12000, 0.002)
    return out


def bell(dur, base, tau):
    """Cloche : bourdon à l'octave inférieure, tierce mineure, quinte, octave."""
    return modes(
        dur,
        base,
        [(0.5, 0.45, tau * 1.4), (1, 0.7, tau), (1.004, 0.4, tau), (1.19, 0.45, tau * 0.7), (1.5, 0.3, tau * 0.55),
         (2, 0.6, tau * 0.6), (2.52, 0.25, tau * 0.4), (3.01, 0.25, tau * 0.3), (4.1, 0.18, tau * 0.2), (5.4, 0.1, tau * 0.12)],
        0.002,
    )


def glass(dur, base, tau):
    """Cristal : très pur, un double partiel qui bat lentement."""
    return modes(dur, base, [(1, 0.8, tau), (1.0025, 0.4, tau), (2.76, 0.3, tau * 0.45), (5.4, 0.12, tau * 0.2)])


def pluck(dur, base, tau=0.35, bright=0.75):
    """Corde pincée (luth, harpe) : les harmoniques aigus s'éteignent d'abord."""
    return modes(
        dur, base,
        [(k * np.sqrt(1 + 0.0004 * k * k), bright ** (k - 1) * abs(np.sin(np.pi * k * 0.22)) * 1.4, tau / (1 + 0.35 * (k - 1))) for k in range(1, 13)],
        0.0015,
    )


def drum(rng, dur, base, tau, drop=0.6, skin=0.35):
    """Peau tendue : la hauteur chute ; la saturation rend le grave audible sur un petit haut-parleur."""
    t = clock(dur)
    body = np.sin(phase(base * (1 + drop * np.exp(-t / 0.022)))) * decay(dur, tau, 0.001)
    ring = modes(dur, base, [(1.59, 0.35, tau * 0.5), (2.14, 0.25, tau * 0.4), (2.65, 0.15, tau * 0.3)])
    out = np.tanh(2.2 * (body + ring)) * 0.7
    slap = min(dur, 0.06)
    out[: int(round(slap * SR))] += skin * strike(rng, slap, 300, 2600, 0.014)
    return out


def wood(dur, base, tau=0.02):
    return modes(dur, base, [(1, 0.8, tau), (2.42, 0.5, tau * 0.6), (4.1, 0.3, tau * 0.35)], 0.0006)


def brass(rng, dur, note, attack=0.045, release=0.12, bright=1.0, scoop=0.03):
    """Cuivre : plus il souffle fort, plus les harmoniques sortent ; la note est « attrapée » par-dessous."""
    base = hz(note) if isinstance(note, str) else note
    t = clock(dur)
    env = swell(dur, attack, release) * (0.82 + 0.18 * np.exp(-t / 0.12))
    out = np.zeros(len(t))
    for cents in (-5, 0, 6):
        drift = 1 + 0.0035 * np.sin(2 * np.pi * (5.1 + 0.2 * cents / 5) * t + cents) * np.clip(t / 0.35, 0, 1)
        ph = phase(base * 2 ** (cents / 1200) * drift * (1 - scoop * np.exp(-t / 0.028))) + rng.random() * 6
        for k in range(1, 15):
            if base * k < 11000:
                formant = 0.45 + np.exp(-0.5 * (np.log2(base * k / 1150) / 0.9) ** 2)
                out += k**-0.75 * formant * env ** (1 + 0.28 * k / bright) * np.sin(k * ph + 0.3 * k)
    return out * 0.16


def flute(rng, freq, env, breath=0.35):
    """Flûte de bois : presque un sinus, plus le souffle autour de la note."""
    ph = phase(freq * (1 + 0.006 * np.sin(phase(np.full(len(freq), 5.3))) * np.linspace(0, 1, len(freq))))
    tone = np.sin(ph) + 0.28 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    return env * (0.75 * tone + breath * wind(rng, freq * 2.0, 0.5))


def pad(rng, dur, notes, attack, release, bright=6):
    """Nappe : accord tenu, chaque voix légèrement désaccordée."""
    out = np.zeros(int(round(dur * SR)))
    for note in notes:
        for cents in (-7, 6):
            ph = phase(np.full(len(out), hz(note) * 2 ** (cents / 1200))) + rng.random() * 6
            for k in range(1, 11):
                out += np.exp(-k / bright * 1.6) * np.sin(k * ph)
    return out / len(notes) * swell(dur, attack, release)


def voice(freq, env, formants):
    """Voix : harmoniques pesés par des formants mobiles, chacun (fréquence, largeur, force)."""
    ph = phase(freq)
    out = np.zeros(len(freq))
    for k in range(1, 26):
        f = freq * k
        weight = sum(g * np.exp(-0.5 * ((f - c) / w) ** 2) for c, w, g in formants) + 0.03
        out += weight * k**-0.35 * np.sin(k * ph) * (f < 12000)
    return out * env


def creak(rng, dur, rate, resonances, strength=1.0):
    """Grincement : une matière qui accroche puis lâche, `rate` fois par seconde (courbe)."""
    hits = np.zeros(int(round(dur * SR)))
    t = 0.0
    while t < dur - 0.02:
        i = int(t * SR)
        hits[i] += 0.5 + 0.5 * rng.random()
        t += (0.75 + 0.5 * rng.random()) / rate[i]
    grain = modes(0.03, 1.0, [(f, g, 0.0045) for f, g in resonances], 0.0004)
    size = 2 ** int(np.ceil(np.log2(len(hits) + len(grain))))
    out = np.fft.irfft(np.fft.rfft(hits, size) * np.fft.rfft(grain, size), size)[: len(hits)]
    return out * strength


def shimmer(rng, dur, count, low, high, tau=0.12, rise=0.0):
    """Poussière d'étincelles : de petits verres tirés dans la gamme de ré, de plus en plus haut si `rise`."""
    scale = [hz(n + str(o)) for o in range(5, 9) for n in ("D", "E", "F#", "A", "B")]
    scale = [f for f in scale if low <= f <= high]
    mix = Mix(dur)
    for i in range(count):
        at = (i + rng.random() * 0.8) / count * dur * 0.8
        place = (i / count) * rise + rng.random() * (1 - rise)
        f = scale[min(len(scale) - 1, int(place * len(scale)))]
        mix.add(glass(min(dur - at, tau * 5), f, tau), at, 0.35 + 0.4 * rng.random())
    return mix.x


def steps(rng, mix, times, gain=1.0, people=4):
    """Bottes au pas : plusieurs talons presque ensemble, cuir et gravier."""
    for at in times:
        for _ in range(people):
            when = max(0.0, at + (rng.random() - 0.5) * 0.022)
            mix.add(drum(rng, 0.09, 105 + 40 * rng.random(), 0.028, 0.5, 0.9), when, gain * (0.35 + 0.25 * rng.random()))
            mix.add(strike(rng, 0.07, 900, 4200, 0.016), when + 0.006, gain * 0.28)


# ---------------------------------------------------------------------------------------------------
# Les sons
# ---------------------------------------------------------------------------------------------------

SOUNDS = {}


def sound(dur, level=0.0):
    """Déclare un son : durée (s) et écart de niveau (dB) par rapport à la sonie commune."""

    def register(build):
        SOUNDS[build.__name__] = (dur, level, build)
        return build

    return register


# Interface ------------------------------------------------------------------------------------------


@sound(0.09, -9)
def tap(m, rng):
    m.add(wood(0.09, 980, 0.013)).add(modes(0.09, 3150, [(1, 0.22, 0.014), (1.63, 0.12, 0.009)]))
    m.add(strike(rng, 0.02, 1500, 6000, 0.003), 0, 0.25)


@sound(0.32, -6)
def sheet_open(m, rng):
    m.add(wood(0.1, 520, 0.018), 0, 0.5)
    m.add(wind(rng, glide(0.3, (0, 500), (0.22, 2600), (0.3, 3000)), 0.55) * swell(0.3, 0.12, 0.15), 0, 0.3)
    m.add(pluck(0.24, hz("A5"), 0.07), 0.07, 0.3)


@sound(0.24, -6)
def back(m, rng):
    m.add(wind(rng, glide(0.2, (0, 2400), (0.2, 500)), 0.55) * swell(0.2, 0.025, 0.14), 0, 0.3)
    m.add(wood(0.12, 430, 0.022), 0.0, 0.35).add(wood(0.12, 390, 0.022), 0.1, 0.5)


@sound(0.42, -5)
def page(m, rng):
    dur = 0.4
    rustle = wind(rng, glide(dur, (0, 1900), (0.16, 4800), (0.3, 3600), (dur, 2200)), 0.75)
    grain = np.repeat(rng.random(int(dur * 95) + 1), SR // 95 + 1)[: len(rustle)]
    grain = band(grain - 0.5, None, 160, 2) + 0.5
    m.add(rustle * np.clip(grain, 0.05, 1) ** 1.7 * curve(dur, (0, 0), (0.02, 0.7), (0.15, 1), (0.29, 0.35), (dur, 0)), 0, 0.8)
    m.add(noise(rng, 0.1, 350, 2600) * decay(0.1, 0.022, 0.003), 0.27, 0.75)


@sound(0.3, -3)
def deny(m, rng):
    m.add(drum(rng, 0.2, 135, 0.045, 0.35, 0.25)).add(wood(0.1, 310, 0.022), 0, 0.5)
    m.add(drum(rng, 0.17, 108, 0.04, 0.3, 0.15), 0.11, 0.75).add(wood(0.1, 255, 0.022), 0.11, 0.4)


@sound(0.36, -2)
def place(m, rng):
    m.add(drum(rng, 0.2, 185, 0.03, 0.7, 0.5), 0, 0.9).add(wood(0.12, 640, 0.02), 0, 0.6)
    m.add(modes(0.34, 1980, [(1, 0.25, 0.09), (1.57, 0.18, 0.07), (2.31, 0.1, 0.04)]), 0.004)


@sound(0.26, -4)
def remove(m, rng):
    t = 0.09
    m.add(np.sin(phase(glide(t, (0, 260), (t, 820)))) * swell(t, 0.02, 0.03), 0, 0.6)
    m.add(wood(0.1, 860, 0.014), 0.085, 0.6).add(noise(rng, 0.14, 1200, 5000) * decay(0.14, 0.035, 0.01), 0.07, 0.12)


# Mission --------------------------------------------------------------------------------------------


@sound(1.6, 1)
def launch(m, rng):
    m.add(drum(rng, 0.5, 88, 0.16, 0.6, 0.5), 0, 0.8)
    m.add(brass(rng, 0.5, "D3", 0.07, 0.12, 0.9, 0.09), 0.0, 1.0).add(brass(rng, 1.05, "A3", 0.05, 0.4, 1.2, 0.09), 0.43, 1.1)
    m.add(brass(rng, 1.0, "D3", 0.1, 0.4, 0.8), 0.46, 0.55).add(drum(rng, 0.5, 98, 0.16, 0.6, 0.5), 0.43, 0.7)
    gale = glide(1.6, (0, 320), (0.9, 900), (1.35, 2100), (1.6, 1300))
    m.add(wind(rng, gale, 0.3) * curve(1.6, (0, 0), (0.3, 0.15), (1.25, 1), (1.6, 0)), 0, 0.3)
    m.room(rng, 0.35, 0.3)


@sound(0.95)
def ready(m, rng):
    m.add(brass(rng, 0.17, "A4", 0.02, 0.05, 1.0)).add(brass(rng, 0.55, "D5", 0.025, 0.3, 1.0), 0.17)
    m.add(brass(rng, 0.55, "F#4", 0.04, 0.3, 0.8), 0.17, 0.5)
    m.add(bell(0.7, hz("D6"), 0.2), 0.17, 0.25)
    steps(rng, m, (0.0, 0.17), 0.5, 2)
    m.room(rng, 0.3, 0.2)


@sound(0.8, 1)
def success(m, rng):
    for at, dur in ((0, 0.12), (0.13, 0.12)):
        m.add(brass(rng, dur, "A4", 0.015, 0.04, 1.2), at).add(brass(rng, dur, "F#4", 0.015, 0.04), at, 0.6)
    for note, gain in (("D5", 1.0), ("A4", 0.6), ("F#4", 0.5), ("D4", 0.5)):
        m.add(brass(rng, 0.52, note, 0.02, 0.3, 1.3), 0.26, gain)
    m.add(drum(rng, 0.3, 110, 0.08), 0, 0.5).add(drum(rng, 0.5, 147, 0.14), 0.26, 0.9)
    m.add(noise(rng, 0.5, 5000, 13000) * decay(0.5, 0.14, 0.004), 0.26, 0.12)
    m.room(rng, 0.3, 0.2)


@sound(0.95, -1)
def failure(m, rng):
    m.add(brass(rng, 0.3, "F3", 0.03, 0.12, 0.6)).add(drum(rng, 0.2, 115, 0.04, 0.4, 0.2), 0, 0.4).add(brass(rng, 0.68, 0.995 * hz("D3"), 0.06, 0.45, 0.5, -0.05), 0.26)
    m.add(brass(rng, 0.66, "Bb3", 0.08, 0.45, 0.4), 0.28, 0.45)
    m.add(drum(rng, 0.5, 78, 0.13, 0.4, 0.2), 0.26, 0.9)
    m.room(rng, 0.25, 0.22, 200, 2200)


# Scène de fin de mission ----------------------------------------------------------------------------
# Aucun de ces bruits ne dit l'issue : l'équipe et l'adversaire partagent les mêmes. Seuls `verdict_cross` et
# `verdict_triumph` tranchent, une fois la scène finie.


@sound(0.7, -3)
def battle_enter(m, rng):
    """Des jetons qu'on pose vite sur la table, et le rideau qui s'ouvre."""
    m.add(wind(rng, glide(0.5, (0, 420), (0.3, 1900), (0.5, 1200)), 0.5) * swell(0.5, 0.2, 0.25), 0, 0.3)
    for at, base, force in ((0.1, 420, 0.7), (0.21, 480, 0.75), (0.32, 390, 0.9)):
        m.add(wood(0.12, base, 0.022), at, force).add(drum(rng, 0.12, 150, 0.025, 0.5, 0.5), at, force * 0.6)
    m.add(pluck(0.36, hz("D4"), 0.14), 0.32, 0.4)
    m.room(rng, 0.2, 0.14)


@sound(0.55, 1)
def battle_force(m, rng):
    """Le choc : un corps massif, la pierre qui saute, un reste de métal."""
    m.add(drum(rng, 0.45, 92, 0.1, 0.9, 1.0), 0, 1.1).add(drum(rng, 0.25, 168, 0.04, 0.7, 0.8), 0, 0.6)
    m.add(noise(rng, 0.3, 180, 1900) * decay(0.3, 0.05, 0.001), 0, 0.6).add(steel(rng, 0.3, 410, 0.05, 0.8), 0.004, 0.3)
    for at, base in ((0.12, 700), (0.17, 560), (0.25, 820)):  # des éclats retombent
        m.add(wood(0.06, base, 0.01), at, 0.22)
    m.room(rng, 0.2, 0.14, 200, 2600)


@sound(0.42, -1)
def battle_blade(m, rng):
    """Une lame passe, touche, et repart."""
    m.add(wind(rng, glide(0.16, (0, 2200), (0.1, 6400), (0.16, 4200)), 0.22) * swell(0.16, 0.09, 0.05), 0, 0.5)
    m.add(steel(rng, 0.3, 2350, 0.075, 0.9), 0.09, 0.5).add(strike(rng, 0.05, 900, 6500, 0.008), 0.09, 0.9)
    m.add(wood(0.08, 520, 0.014), 0.092, 0.35)
    m.room(rng, 0.16, 0.12, 600, 8000)


@sound(0.75, 0)
def battle_bolt(m, rng):
    """L'éclair : un claquement déchiré, puis un grondement qui s'en va."""
    m.add(strike(rng, 0.08, 1600, 11000, 0.012), 0, 1.4).add(drum(rng, 0.4, 84, 0.09, 0.8, 0.7), 0.012, 0.8)
    dur = 0.3
    tear = np.repeat(rng.random(int(dur * 170) + 1), SR // 170 + 1)[: int(round(dur * SR))]
    m.add(noise(rng, dur, 1200, 9000) * (tear > 0.45) * decay(dur, 0.075, 0.001), 0, 0.45)
    m.add(np.tanh(1.5 * noise(rng, 0.65, 100, 520)) * curve(0.65, (0, 0), (0.05, 1), (0.2, 0.45), (0.3, 0.6), (0.65, 0)), 0.06, 0.35)
    m.add(np.sin(phase(glide(0.2, (0, 1900), (0.2, 320)))) * decay(0.2, 0.05, 0.002), 0, 0.3)
    m.room(rng, 0.25, 0.2, 250, 4000)


@sound(0.8, 0)
def battle_banner(m, rng):
    """La bannière claque au vent, une note de cor, et la ligne s'ébranle."""
    for at, force in ((0.0, 0.8), (0.075, 0.55)):
        m.add(noise(rng, 0.1, 260, 2600) * decay(0.1, 0.02, 0.004), at, force)
    m.add(brass(rng, 0.1, "A3", 0.02, 0.04, 1.0), 0.03, 0.7).add(brass(rng, 0.42, "D4", 0.025, 0.25, 1.1), 0.12, 0.9)
    steps(rng, m, (0.12, 0.27, 0.42), 0.8, 4)
    m.room(rng, 0.22, 0.16)


@sound(0.9, -2)
def verdict_cross(m, rng):
    """Deux traits qui s'abattent sur le bois, sourds ; puis le silence retombe."""
    for at, base, force in ((0.0, 104, 0.85), (0.19, 82, 1.1)):
        m.add(wind(rng, glide(0.1, (0, 1500), (0.1, 420)), 0.4) * swell(0.1, 0.06, 0.03), at, 0.25 * force)
        m.add(drum(rng, 0.4, base, 0.085, 0.5, 0.5), at + 0.06, force).add(wood(0.16, base * 2.6, 0.04), at + 0.06, 0.7 * force)
        m.add(noise(rng, 0.16, 160, 900) * decay(0.16, 0.035, 0.002), at + 0.06, 0.4 * force)
    m.add(brass(rng, 0.52, "D3", 0.09, 0.4, 0.4, 0.02), 0.27, 0.3)
    m.room(rng, 0.2, 0.2, 160, 1600)


@sound(1.6, 2)
def verdict_triumph(m, rng):
    """Le rouage s'enclenche cran par cran, puis tout sonne : cuivres, cloche, et de petites vis qui retombent."""
    for i, at in enumerate((0.0, 0.07, 0.13, 0.18)):
        m.add(steel(rng, 0.07, 980 * 1.09**i, 0.011, 0.8), at, 0.4).add(wood(0.06, 430 * 1.09**i, 0.012), at, 0.45)
    m.add(steel(rng, 0.6, 587, 0.13, 1.0), 0.24, 0.6)
    for note, gain in (("A4", 0.8), ("F#4", 0.5)):
        m.add(brass(rng, 0.14, note, 0.015, 0.05, 1.2), 0.24, gain)
    for note, gain in (("D5", 1.0), ("A4", 0.65), ("F#5", 0.6), ("D4", 0.6)):
        m.add(brass(rng, 1.1, note, 0.02, 0.7, 1.4), 0.4, gain)
    m.add(drum(rng, 0.35, 110, 0.09), 0.24, 0.7).add(drum(rng, 0.7, 98, 0.2), 0.4, 1.0)
    m.add(bell(1.1, hz("D6"), 0.36), 0.4, 0.32).add(noise(rng, 0.6, 5000, 13000) * decay(0.6, 0.17, 0.004), 0.4, 0.12)
    m.add(shimmer(rng, 1.0, 16, 2300, 8500, 0.11, 0.8), 0.48, 0.35)
    for _ in range(8):
        m.add(coin(rng, 0.16, 2600 + 2200 * rng.random(), 0.03), 0.62 + 0.75 * rng.random(), 0.13)
    m.room(rng, 0.36, 0.3)


# Coffres --------------------------------------------------------------------------------------------


def latch(m, rng, at=0.0):
    """Ouverture commune : le loquet, puis le bref grincement des charnières."""
    m.add(steel(rng, 0.12, 1450, 0.018, 0.7), at, 0.45).add(wood(0.1, 420, 0.024), at + 0.028, 0.7)
    rate = glide(0.2, (0, 55), (0.2, 135))
    m.add(creak(rng, 0.2, rate, ((620, 0.6), (1240, 0.5), (2150, 0.25))) * swell(0.2, 0.03, 0.08), at + 0.05, 0.4)


def arpeggio(m, notes, at, gap, make, gain=1.0):
    for i, note in enumerate(notes):
        m.add(make(hz(note)), at + i * gap, gain)


@sound(0.5, -2)
def chest_shake(m, rng):
    for at, force in ((0.0, 0.7), (0.085, 1.0), (0.18, 0.75), (0.265, 0.95), (0.36, 0.55)):
        m.add(wood(0.1, 300 + 70 * rng.random(), 0.026), at, force).add(drum(rng, 0.1, 150, 0.022, 0.4, 0.6), at, force * 0.6)
        m.add(coin(rng, 0.12, 2300 + 900 * rng.random(), 0.022), at + 0.02 + 0.01 * rng.random(), force * 0.28)


@sound(0.8, -1)
def chest_open_vert(m, rng):
    latch(m, rng)
    arpeggio(m, ("D5", "A5"), 0.22, 0.09, lambda f: pluck(0.5, f, 0.2), 0.8)
    m.add(coin(rng, 0.3, 2650, 0.06), 0.4, 0.3)
    m.room(rng, 0.25, 0.16)


@sound(1.05, -0.5)
def chest_open_bleu(m, rng):
    latch(m, rng)
    arpeggio(m, ("D5", "F#5", "A5", "D6"), 0.22, 0.075, lambda f: pluck(0.6, f, 0.24) * 0.6 + glass(0.6, f, 0.2) * 0.4, 0.8)
    m.add(shimmer(rng, 0.65, 7, 1800, 4500, 0.09), 0.38, 0.35)
    m.room(rng, 0.3, 0.22)


@sound(1.35)
def chest_open_violet(m, rng):
    latch(m, rng)
    m.add(pad(rng, 1.1, ("D4", "A4", "E5"), 0.25, 0.6, 5), 0.22, 0.28)
    arpeggio(m, ("D5", "E5", "A5", "B5", "D6", "F#6"), 0.22, 0.068, lambda f: glass(0.75, f, 0.26) * 0.65 + pluck(0.75, f, 0.2) * 0.35, 0.75)
    m.add(shimmer(rng, 0.95, 15, 2000, 6500, 0.1, 0.6), 0.36, 0.4)
    m.room(rng, 0.4, 0.3)


@sound(1.6, 1)
def chest_open_or(m, rng):
    latch(m, rng)
    arpeggio(m, ("D5", "F#5", "A5", "D6"), 0.2, 0.06, lambda f: pluck(0.6, f, 0.25), 0.6)
    for note, gain in (("D4", 0.6), ("A4", 0.7), ("D5", 0.9), ("F#5", 0.7)):
        m.add(brass(rng, 1.1, note, 0.05, 0.6, 1.3), 0.44, gain)
    m.add(drum(rng, 0.6, 98, 0.18), 0.44, 0.9).add(bell(1.1, hz("D6"), 0.35), 0.44, 0.35)
    for _ in range(11):  # l'or qui ruisselle
        m.add(coin(rng, 0.22, 2200 + 2000 * rng.random(), 0.05), 0.55 + 0.7 * rng.random(), 0.16)
    m.add(shimmer(rng, 1.05, 16, 2300, 8500, 0.12, 0.7), 0.48, 0.35)
    m.room(rng, 0.4, 0.32)


# Récompenses et événements ---------------------------------------------------------------------------


@sound(0.36, -4)
def coin_(m, rng):
    m.add(coin(rng, 0.3, 2480, 0.055), 0, 0.7).add(coin(rng, 0.29, 3120, 0.085), 0.065, 0.9)


@sound(0.6, -5)
def xp(m, rng):
    arpeggio(m, ("D5", "E5", "F#5", "A5", "B5", "D6", "E6", "F#6"), 0, 0.048, lambda f: glass(0.24, f, 0.06), 0.5)
    m.add(wind(rng, glide(0.55, (0, 1500), (0.45, 6500), (0.55, 7000)), 0.3) * swell(0.55, 0.35, 0.18), 0, 0.12)


@sound(1.3, 1)
def level_up(m, rng):
    for i, note in enumerate(("D4", "F#4", "A4")):
        m.add(brass(rng, 0.13, note, 0.015, 0.05, 1.1), i * 0.1, 0.8).add(pluck(0.4, 2 * hz(note), 0.15), i * 0.1, 0.4)
    for note, gain in (("D5", 1.0), ("A4", 0.6), ("F#5", 0.55)):
        m.add(brass(rng, 0.85, note, 0.025, 0.55, 1.2), 0.3, gain)
    m.add(drum(rng, 0.6, 110, 0.18), 0.3, 0.9).add(bell(0.95, hz("A6"), 0.25), 0.3, 0.2)
    m.add(shimmer(rng, 0.9, 12, 2300, 7000, 0.1, 1.0), 0.34, 0.35)
    m.room(rng, 0.35, 0.28)


@sound(1.15)
def unlock(m, rng):
    for at, base in ((0, 1700), (0.055, 1500)):  # la serrure à rouages
        m.add(steel(rng, 0.08, base, 0.012, 0.8), at, 0.35)
    arpeggio(m, ("D4", "A4", "E5", "G#5", "B5"), 0.11, 0.085, lambda f: pluck(0.8, f, 0.32), 0.7)
    m.add(pad(rng, 0.95, ("A4", "E5"), 0.3, 0.5, 4), 0.18, 0.2).add(shimmer(rng, 0.6, 7, 2500, 6500, 0.12, 0.8), 0.5, 0.3)
    m.room(rng, 0.4, 0.3)


@sound(1.6)
def decision(m, rng):
    m.add(drum(rng, 0.6, 82, 0.15, 0.5, 0.4), 0, 0.8).add(bell(1.6, hz("D4"), 0.55), 0, 0.7)
    m.add(pad(rng, 1.55, ("D3", "A3", "D4", "F4"), 0.09, 0.9, 5), 0.02, 0.5)
    m.add(brass(rng, 1.3, "D3", 0.18, 0.8, 0.6), 0.05, 0.6)
    m.room(rng, 0.4, 0.35, 180, 3000)


@sound(1.4)
def join(m, rng):
    m.add(pad(rng, 0.6, ("G3", "B3", "D4"), 0.08, 0.3, 4), 0, 0.35).add(pad(rng, 1.0, ("F#3", "A3", "D4"), 0.15, 0.6, 4), 0.38, 0.4)
    arpeggio(m, ("G4", "B4", "D5"), 0, 0.1, lambda f: pluck(0.6, f, 0.28, 0.65), 0.7)
    arpeggio(m, ("F#4", "A4", "D5"), 0.4, 0.05, lambda f: pluck(0.95, f, 0.4, 0.65), 0.6)
    m.add(brass(rng, 0.9, "D4", 0.12, 0.5, 0.5), 0.42, 0.5)
    m.room(rng, 0.3, 0.25)


# Équipement -----------------------------------------------------------------------------------------


@sound(0.85, 0)
def equip_weapon(m, rng):
    m.add(steel(rng, 0.85, 740, 0.24, 1.0), 0, 0.8).add(drum(rng, 0.12, 210, 0.025, 0.5, 0.6), 0, 0.6)
    m.add(wind(rng, glide(0.3, (0, 3500), (0.3, 7000)), 0.25) * swell(0.3, 0.04, 0.22), 0.02, 0.1)
    m.room(rng, 0.2, 0.18)


@sound(0.55, -1)
def equip_armor(m, rng):
    rate = glide(0.24, (0, 70), (0.12, 120), (0.24, 60))
    m.add(creak(rng, 0.24, rate, ((340, 0.7), (720, 0.6), (1150, 0.25))) * swell(0.24, 0.03, 0.1), 0, 0.5)
    m.add(noise(rng, 0.24, 250, 1500) * swell(0.24, 0.05, 0.14), 0, 0.22)
    for at, base, gain in ((0.21, 610, 0.5), (0.245, 560, 0.45), (0.33, 1320, 0.35)):  # plates, puis boucle
        m.add(steel(rng, 0.2, base, 0.026, 0.7), at, gain)
    m.add(drum(rng, 0.2, 145, 0.04, 0.5, 0.6), 0.21, 0.8)


@sound(1.0, -3)
def equip_trinket(m, rng):
    m.add(glass(1.0, hz("D7"), 0.24), 0, 0.8).add(glass(0.85, hz("A7"), 0.15), 0.07, 0.35)
    m.add(glass(1.0, hz("D6"), 0.2), 0, 0.25)
    m.room(rng, 0.3, 0.25, 800, 9000)


@sound(0.34, -4)
def unequip(m, rng):
    m.add(noise(rng, 0.2, 500, 2600) * swell(0.2, 0.06, 0.1), 0, 0.3)
    m.add(steel(rng, 0.14, 980, 0.02, 0.4), 0.15, 0.4).add(wood(0.12, 350, 0.022), 0.17, 0.6)


@sound(0.6, -2)
def consumable(m, rng):
    m.add(np.sin(phase(glide(0.07, (0, 380), (0.03, 900), (0.07, 640)))) * decay(0.07, 0.018, 0.002), 0.0, 1.0)
    m.add(strike(rng, 0.04, 700, 5000, 0.006), 0, 0.7)
    for at, f in ((0.16, 330), (0.27, 410), (0.36, 360), (0.44, 470)):  # le liquide
        m.add(np.sin(phase(glide(0.09, (0, f), (0.09, f * 1.9)))) * swell(0.09, 0.012, 0.055), at, 0.6)
    m.add(glass(0.3, 2350, 0.06), 0.06, 0.18)


# Bataillons -----------------------------------------------------------------------------------------


@sound(1.25)
def recruit_fantassins(m, rng):
    steps(rng, m, (0.0, 0.19, 0.38, 0.57), 1.0, 4)
    draw = 0.34  # l'épée sort du fourreau : un frottement qui monte, puis la lame chante
    m.add(wind(rng, glide(draw, (0, 2200), (draw, 6800)), 0.18) * curve(draw, (0, 0), (0.2, 0.7), (0.31, 1), (draw, 0)), 0.55, 0.45)
    m.add(steel(rng, 0.4, 1850, 0.13, 0.5), 0.85, 0.4)
    m.room(rng, 0.2, 0.16)


@sound(1.05)
def recruit_archers_chasseurs(m, rng):
    rate = glide(0.46, (0, 26), (0.46, 78))  # le bois de l'arc se tend
    m.add(creak(rng, 0.46, rate, ((480, 0.7), (960, 0.6), (1730, 0.3))) * curve(0.46, (0, 0.6), (0.44, 1), (0.46, 0)), 0, 0.75)
    m.add(pluck(0.4, 175, 0.09, 0.85), 0.48, 1.0).add(strike(rng, 0.05, 900, 6000, 0.008), 0.48, 0.8)
    fly = 0.36
    m.add(wind(rng, glide(fly, (0, 5200), (0.12, 3600), (fly, 1100)), 0.28) * curve(fly, (0, 0), (0.05, 1), (fly, 0)), 0.5, 0.5)
    m.add(wood(0.14, 330, 0.03), 0.87, 1.0).add(drum(rng, 0.14, 160, 0.03, 0.5, 0.8), 0.87, 0.7)


@sound(1.3, -1)
def recruit_mages(m, rng):
    m.add(shimmer(rng, 1.2, 22, 1100, 7000, 0.13, 0.85), 0, 0.55)
    for ratio in (1, 1.5, 2.02, 2.99):
        f = glide(1.2, (0, 300 * ratio), (0.8, 590 * ratio), (1.2, 587 * ratio))
        wobble = 1 + 0.35 * np.sin(phase(np.full(len(f), 9 + 2 * ratio)))
        m.add(np.sin(phase(f)) * wobble * swell(1.2, 0.5, 0.5), 0.05, 0.16)
    m.room(rng, 0.45, 0.3)


@sound(0.75, -1)
def merge(m, rng):
    t = 0.32  # deux voix partent d'un côté et de l'autre, et se rejoignent
    for start in ("D4", "A5"):
        m.add(np.sin(phase(glide(t, (0, hz(start)), (t, hz("A4"))))) * swell(t, 0.06, 0.05), 0, 0.28)
    steps(rng, m, (0.0, 0.1, 0.2), 0.45, 3)
    m.add(drum(rng, 0.35, 140, 0.07), 0.31, 1.0)
    for note in ("A4", "D5"):
        m.add(pluck(0.42, hz(note), 0.2), 0.31, 0.7)
    m.room(rng, 0.2, 0.15)


@sound(0.85, -1)
def cap_up(m, rng):
    for i in range(6):  # une roue à cliquet monte d'un cran
        m.add(steel(rng, 0.06, 1150 * 1.05**i, 0.009, 0.7), i * 0.05, 0.4).add(wood(0.05, 500 * 1.05**i, 0.01), i * 0.05, 0.4)
    m.add(steel(rng, 0.4, 590, 0.07, 0.8), 0.32, 0.5).add(drum(rng, 0.25, 130, 0.05), 0.32, 0.8)
    m.add(brass(rng, 0.14, "A4", 0.02, 0.05), 0.32, 0.6).add(brass(rng, 0.38, "D5", 0.02, 0.25), 0.45, 0.8)
    m.room(rng, 0.2, 0.15)


# Signatures des héros -------------------------------------------------------------------------------


@sound(1.5, 0)
def hero_pierre(m, rng):
    """Un coup de marteau sur l'enclume, et l'orage qui répond au loin."""
    m.add(steel(rng, 0.7, 523, 0.15, 1.2), 0, 1.3).add(drum(rng, 0.2, 120, 0.035, 0.9, 0.9), 0, 0.8)
    dur = 1.35
    crackle = band(np.repeat(rng.random(60), int(dur * SR) // 60 + 1)[: int(round(dur * SR))], None, 40, 2)
    rumble = np.tanh(1.6 * noise(rng, dur, 110, 620)) * (0.3 + 1.1 * np.clip(crackle, 0, 1))
    m.add(rumble * curve(dur, (0, 0), (0.2, 0.1), (0.34, 1), (0.62, 0.3), (0.8, 0.7), (dur, 0)), 0.15, 0.5)
    m.room(rng, 0.25, 0.3, 200, 3000)


@sound(1.5)
def hero_chamane(m, rng):
    """Tambour sur cadre et flûte grave, pleine de souffle."""
    for at, base, gain in ((0, 165, 0.9), (0.21, 220, 0.45), (0.31, 165, 0.7)):
        m.add(drum(rng, 0.3, base, 0.06, 0.35, 0.9), at, gain)
    dur = 1.12
    freq = glide(dur, (0, hz("D4")), (0.24, hz("D4")), (0.3, hz("F4")), (0.5, hz("F4")), (0.56, hz("C4")), (dur, hz("D4") * 0.99))
    env = curve(dur, (0, 0), (0.08, 0.9), (0.27, 0.65), (0.33, 1), (0.52, 0.7), (0.6, 0.95), (dur, 0))
    m.add(flute(rng, freq * 1.5, env, 0.42), 0.34, 0.6)
    m.room(rng, 0.35, 0.3)


@sound(1.3)
def hero_prince(m, rng):
    """Deux passes de rapière, puis un appel de cuivres."""
    for at, dur, up in ((0.0, 0.14, True), (0.13, 0.17, False)):
        ends = (1800, 6200) if up else (6800, 2200)
        m.add(wind(rng, glide(dur, (0, ends[0]), (dur, ends[1])), 0.22) * swell(dur, dur * 0.55, dur * 0.4), at, 0.45)
    m.add(steel(rng, 0.7, 2650, 0.16, 0.3), 0.27, 0.22)
    for note, at, dur in (("D4", 0.3, 0.16), ("A4", 0.46, 0.1), ("D5", 0.57, 0.7)):
        m.add(brass(rng, dur, note, 0.02, min(0.4, dur * 0.5), 1.4), at)
    m.add(brass(rng, 0.7, "F#4", 0.03, 0.4), 0.57, 0.55).add(brass(rng, 0.7, "A4", 0.03, 0.4), 0.57, 0.45)
    m.room(rng, 0.3, 0.22)


@sound(1.2)
def hero_mercenaire(m, rng):
    """Quelques pièces soupesées, puis une lourde lame qui se plante."""
    for at, base in ((0, 2250), (0.075, 2840), (0.135, 2480), (0.22, 3300)):
        m.add(coin(rng, 0.2, base, 0.045), at, 0.5)
    m.add(wind(rng, glide(0.3, (0, 700), (0.24, 1900), (0.3, 1500)), 0.35) * swell(0.3, 0.2, 0.06), 0.28, 0.45)
    m.add(steel(rng, 0.62, 288, 0.13, 1.4), 0.57, 0.8).add(drum(rng, 0.4, 84, 0.09, 0.8, 1.0), 0.57, 1.0)
    m.room(rng, 0.22, 0.2)


@sound(1.05, -2)
def hero_eclaireuse(m, rng):
    """La corde de l'arc, puis un sifflet d'oiseau."""
    m.add(pluck(0.35, 220, 0.08, 0.86), 0, 1.0).add(strike(rng, 0.04, 1200, 7000, 0.006), 0, 0.6)
    for at, points in (
        (0.24, ((0, 2100), (0.05, 2950), (0.12, 2500))),
        (0.41, ((0, 2350), (0.04, 3250), (0.09, 2750))),
        (0.54, ((0, 2350), (0.08, 3300), (0.2, 3150), (0.32, 2350))),
    ):
        dur = points[-1][0]
        env = swell(dur, 0.018, dur * 0.45)
        freq = glide(dur, *points)
        m.add(env * (np.sin(phase(freq)) + 0.12 * np.sin(2 * phase(freq)) + 0.05 * wind(rng, freq, 0.2)), at, 0.5)
    m.room(rng, 0.3, 0.25, 600, 7000)


@sound(1.3, -1)
def hero_apprentie(m, rng):
    """Un sort qui monte, hoquette, rate, puis réussit de justesse."""
    for i, note in enumerate(("D5", "F#5", "A5", "C6")):
        m.add(glass(0.22, hz(note), 0.06), i * 0.07, 0.7)
    hic = 0.1
    m.add(np.sin(phase(glide(hic, (0, 420), (0.05, 1150), (hic, 880)))) * swell(hic, 0.01, 0.03), 0.36, 0.7)
    slump = 0.24  # la chute
    freq = glide(slump, (0, 900), (slump, 260)) * (1 + 0.07 * np.sin(phase(np.full(int(round(slump * SR)), 24.0))))
    m.add(np.sin(phase(freq)) * swell(slump, 0.02, 0.09), 0.5, 0.55)
    m.add(noise(rng, 0.12, 500, 3500) * decay(0.12, 0.028, 0.002), 0.74, 0.5)
    for i, note in enumerate(("A5", "D6", "F#6")):
        m.add(glass(0.45, hz(note), 0.13), 0.84 + i * 0.05, 0.6)
    m.add(shimmer(rng, 0.4, 6, 3000, 7500, 0.07), 0.88, 0.3)
    m.room(rng, 0.25, 0.18)


@sound(0.75, -1)
def hero_gnoll(m, rng):
    """Un petit glapissement de surprise, puis un reste de question."""
    dur = 0.3
    freq = glide(dur, (0, 330), (0.07, 840), (0.15, 760), (dur, 400)) * (1 + 0.02 * np.sin(phase(np.full(int(round(dur * SR)), 31.0))))
    mouth = curve(dur, (0, 500), (0.08, 1050), (0.2, 900), (dur, 520))
    m.add(voice(freq, swell(dur, 0.018, 0.12), ((mouth, 260, 1.0), (mouth * 1.2 + 1100, 320, 0.7), (3600, 500, 0.3))), 0, 0.8)
    dur = 0.17
    freq = glide(dur, (0, 390), (0.1, 520), (dur, 690))
    m.add(voice(freq, swell(dur, 0.03, 0.06), ((620, 200, 1.0), (1500, 300, 0.4))), 0.42, 0.55)
    m.add(noise(rng, 0.09, 1200, 5000) * swell(0.09, 0.03, 0.05), 0.0, 0.1).add(noise(rng, 0.12, 900, 3500) * swell(0.12, 0.04, 0.07), 0.3, 0.12)
    m.room(rng, 0.12, 0.1)


@sound(1.6)
def hero_champion_nuit(m, rng):
    """Une cloche profonde, et un vent sombre qui murmure."""
    m.add(bell(1.6, hz("F3"), 0.7), 0, 0.9).add(modes(1.6, hz("F3"), [(4.1, 0.2, 0.3), (5.43, 0.16, 0.24), (6.8, 0.12, 0.18)]), 0, 1.0)
    dur = 1.45
    for centre, gain in (((620, 430, 900, 480), 0.4), ((1700, 2700, 1400, 2300), 0.45)):
        whisper = wind(rng, glide(dur, (0, centre[0]), (0.45, centre[1]), (0.9, centre[2]), (dur, centre[3])), 0.16)
        m.add(whisper * curve(dur, (0, 0), (0.35, 0.9), (0.55, 0.35), (0.85, 1), (dur, 0)), 0.14, gain)
    m.room(rng, 0.4, 0.4, 250, 2500)


@sound(0.95, -1)
def hero_default(m, rng):
    """Signature neutre, pour un héros qui n'a pas encore la sienne."""
    m.add(drum(rng, 0.25, 125, 0.06, 0.5, 0.4), 0, 0.6)
    arpeggio(m, ("D4", "A4", "D5"), 0, 0.13, lambda f: pluck(0.65, f, 0.27), 0.8)
    m.room(rng, 0.25, 0.2)


SOUNDS["coin"] = SOUNDS.pop("coin_")  # `coin` est déjà le nom de l'instrument


# ---------------------------------------------------------------------------------------------------
# Finition
# ---------------------------------------------------------------------------------------------------


def loudness(x):
    """Sonie (dB) des passages qui comptent, pesée comme un petit haut-parleur : sourd dans le grave."""
    size = 2 ** int(np.ceil(np.log2(len(x) + 4096)))
    f = np.maximum(np.fft.rfftfreq(size, 1 / SR), 1e-3)
    weight = 1 / np.sqrt(1 + (260 / f) ** 4) * (1 + 0.4 * f**2 / (f**2 + 1800**2)) / np.sqrt(1 + (f / 11000) ** 6)
    heard = np.fft.irfft(np.fft.rfft(x, size) * weight, size)[: len(x)]
    frame = int(0.05 * SR)
    padded = np.pad(heard, (0, -len(heard) % frame))
    power = np.mean(padded.reshape(-1, frame) ** 2, axis=1)
    return 10 * np.log10(np.mean(power[power > power.max() * 0.06]) + 1e-12)


def master(x, level):
    """Coupe l'inaudible, met à niveau, retient les crêtes en douceur et éteint la fin."""
    x = band(x, 45, None, 2)
    for _ in range(4):  # la retenue des crêtes baisse un peu la sonie : on converge
        x = x * 10 ** ((LOUDNESS + level - loudness(x)) / 20)
        over = np.abs(x) > PEAK * 0.6
        room = PEAK * 0.4
        x[over] = np.sign(x[over]) * (PEAK * 0.6 + room * np.tanh((np.abs(x[over]) - PEAK * 0.6) / room))
    head, tail = int(0.0008 * SR), int(min(0.09, len(x) / SR * 0.3) * SR)
    x[:head] *= np.linspace(0, 1, head)
    x[-tail:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(1, tail + 1) / tail)
    return x


def render(name):
    """Le son fini, en entiers 16 bits. Le hasard ne dépend que du nom : chaque son est indépendant."""
    dur, level, build = SOUNDS[name]
    rng = np.random.default_rng(zlib.crc32(name.encode()))
    mix = Mix(dur)
    build(mix, rng)
    return np.round(master(mix.x, level) * 32767).astype("<i2")


def encode(pcm, path):
    command = ["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-map_metadata", "-1"]
    command += ["-c:a", "libmp3lame", "-b:a", BITRATE, "-fflags", "+bitexact", "-flags:a", "+bitexact", str(path)]
    subprocess.run(command, input=pcm.tobytes(), check=True)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def main(argv):
    check = argv == ["--check"]
    if argv and not check:
        print(f"argument inconnu : {' '.join(argv)}", file=sys.stderr)
        return 2
    known = {}
    if check and MANIFEST.exists():
        known = json.loads(MANIFEST.read_text(encoding="utf-8"))
    stale, manifest = [], {}
    if not check:
        OUT.mkdir(parents=True, exist_ok=True)
    for name in SOUNDS:
        pcm, path = render(name), OUT / f"{name}.mp3"
        if check:
            entry = known.get(name, {})
            same = path.exists() and entry.get("pcm") == digest(pcm.tobytes()) and entry.get("mp3") == digest(path.read_bytes())
            if not same:
                stale.append(path.name)
            continue
        encode(pcm, path)
        manifest[name] = {"ms": round(len(pcm) / SR * 1000), "pcm": digest(pcm.tobytes()), "mp3": digest(path.read_bytes())}
        print(f"écrit {path.name} ({path.stat().st_size / 1024:.1f} Ko)")
    stale += sorted(f"{name}.mp3 (en trop)" for name in known if name not in SOUNDS)
    if stale:
        print("à régénérer : " + ", ".join(stale), file=sys.stderr)
        return 1
    if not check:
        MANIFEST.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"{'à jour' if check else 'terminé'} : {len(SOUNDS)} sons")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
