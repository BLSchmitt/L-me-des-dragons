// Géométrie des effets de lancement : fonctions pures, sans React ni React Native (testées dans fxMath.test.ts).
// Tout est déterministe : le même écran donne le même éclair et la même pluie.

export interface FxPoint {
  x: number;
  y: number;
}

/** Barre posée entre deux points : une `View` de `length` × épaisseur, centrée en (cx, cy), pivotée. */
export interface FxSegment {
  /** Centre de la barre. */
  cx: number;
  cy: number;
  length: number;
  /** Rotation à appliquer à une barre VERTICALE (radians, sens horaire à l'écran). */
  angle: number;
}

/** Nombre pseudo-aléatoire dans [0, 1[, fonction pure de `index` et `salt`. */
export function noise(index: number, salt: number = 0): number {
  const value = Math.sin(index * 127.1 + salt * 311.7 + 13.37) * 43758.5453;
  return value - Math.floor(value);
}

/** Barre verticale à poser et à pivoter pour relier `from` à `to`. */
export function segmentBetween(from: FxPoint, to: FxPoint): FxSegment {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return {
    cx: (from.x + to.x) / 2,
    cy: (from.y + to.y) / 2,
    length: Math.hypot(dx, dy),
    // Une barre verticale pivotée de `a` pointe vers (−sin a, cos a) : a = −atan2(dx, dy).
    angle: -Math.atan2(dx, dy),
  };
}

/**
 * Tracé d'un éclair en zigzag qui traverse l'écran de haut en bas : `steps` + 1 points,
 * le premier au-dessus du bord haut, le dernier sous le bord bas, ordonnées strictement croissantes.
 */
export function boltPath(width: number, height: number, steps: number = 9, salt: number = 0): FxPoint[] {
  const count = Math.max(2, Math.floor(steps));
  const margin = height * 0.04;
  const top = -margin;
  const span = height + 2 * margin;
  const swing = width * 0.16;
  const startX = width * (0.56 + 0.12 * (noise(0, salt) - 0.5));
  const endX = width * (0.42 + 0.12 * (noise(1, salt) - 0.5));
  const points: FxPoint[] = [];
  for (let k = 0; k <= count; k += 1) {
    const t = k / count;
    // Pas réguliers en hauteur, légèrement bousculés ; zigzag gauche-droite d'amplitude variable.
    const jitter = k === 0 || k === count ? 0 : (noise(k, salt + 1) - 0.5) * (span / count) * 0.5;
    const side = k % 2 === 0 ? -1 : 1;
    const offset = k === 0 || k === count ? 0 : side * swing * (0.45 + 0.55 * noise(k, salt + 2));
    const x = startX + (endX - startX) * t + offset;
    points.push({ x: Math.min(width * 0.94, Math.max(width * 0.06, x)), y: top + span * t + jitter });
  }
  return points;
}

/** Trait de pluie : position dans sa nappe, longueur, épaisseur, opacité. */
export interface RainStreak {
  x: number;
  y: number;
  length: number;
  thickness: number;
  opacity: number;
}

/**
 * Traits d'une nappe de pluie, répartis dans un rectangle `width` × `height`
 * (quadrillage bousculé : pas de trou ni d'amas).
 */
export function rainStreaks(width: number, height: number, count: number, salt: number = 0): RainStreak[] {
  const total = Math.max(1, Math.floor(count));
  const columns = Math.max(1, Math.round(Math.sqrt((total * width) / Math.max(1, height))));
  const rows = Math.max(1, Math.ceil(total / columns));
  const cellWidth = width / columns;
  const cellHeight = height / rows;
  const streaks: RainStreak[] = [];
  for (let k = 0; k < total; k += 1) {
    const column = k % columns;
    const row = Math.floor(k / columns);
    streaks.push({
      x: (column + noise(k, salt)) * cellWidth,
      y: (row + noise(k, salt + 1)) * cellHeight,
      length: 46 + 70 * noise(k, salt + 2),
      thickness: noise(k, salt + 3) < 0.3 ? 3 : 2,
      opacity: 0.45 + 0.5 * noise(k, salt + 4),
    });
  }
  return streaks;
}

/** Une étincelle : direction et portée (en rayons de l'éclat, 1 = le bord), diamètre en dp. */
export interface FxSpark {
  x: number;
  y: number;
  size: number;
}

/** Étincelles réparties tout autour, plus nombreuses et plus hautes vers le haut (elles sortent d'un coffre). */
export function sparks(count: number): FxSpark[] {
  return Array.from({ length: Math.max(0, Math.floor(count)) }, (_, k) => {
    const angle = ((k + noise(k, 7) * 0.8) / Math.max(1, count)) * 2 * Math.PI;
    const reach = 0.55 + 0.45 * noise(k, 8);
    const y = Math.sin(angle) * reach;
    return { x: Math.cos(angle) * reach, y: y > 0 ? y * 0.45 : y, size: 4 + Math.round(noise(k, 9) * 6) };
  });
}
