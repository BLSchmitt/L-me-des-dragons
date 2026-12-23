// Géométrie du glisser-déposer : fonctions pures, sans React ni React Native (testées dans dragMath.test.ts).

/** Rectangle mesuré dans la fenêtre (`measureInWindow`). */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

/**
 * Axe de défilement du conteneur d'un élément déplaçable, auquel le glissement doit céder :
 * `vertical` (liste qui défile de haut en bas), `horizontal` (réserve en bandeau), `none` (rien ne défile).
 */
export type ScrollAxis = "none" | "vertical" | "horizontal";

/** `wait` : pas encore assez de déplacement. `scroll` : geste laissé au défilement. `drag` : glissement. */
export type GestureVerdict = "wait" | "drag" | "scroll";

/**
 * Déplacement (dp) à partir duquel on tranche. Nettement sous le seuil de défilement d'Android (8 dp) :
 * il faut avoir pris le geste AVANT qu'un défilement parent ne s'en empare.
 */
export const DRAG_SLOP = 4;

/**
 * Un geste est « franchement » dans l'axe du défilement quand il s'en écarte de moins de ~34° :
 * la composante dans l'axe vaut au moins 1,5 fois l'autre.
 */
export const AXIS_RATIO = 1.5;

/**
 * Tranche un geste d'après son déplacement depuis l'appui. Sous le seuil : `wait`. Au-delà :
 * `scroll` s'il est franchement dans l'axe de défilement, sinon `drag`. Sans axe, toujours `drag`.
 */
export function judgeGesture(dx: number, dy: number, axis: ScrollAxis, slop: number = DRAG_SLOP): GestureVerdict {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return "wait";
  if (Math.hypot(dx, dy) < slop) return "wait";
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (axis === "vertical" && ay >= ax * AXIS_RATIO) return "scroll";
  if (axis === "horizontal" && ax >= ay * AXIS_RATIO) return "scroll";
  return "drag";
}

export function rectCenter(rect: Rect): Point {
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

export function rectContains(rect: Rect, point: Point, slop: number = 0): boolean {
  return (
    point.x >= rect.x - slop &&
    point.x <= rect.x + rect.width + slop &&
    point.y >= rect.y - slop &&
    point.y <= rect.y + rect.height + slop
  );
}

export interface ZoneRect {
  id: string;
  rect: Rect;
}

/**
 * Zone survolée par `point` : parmi celles dont le rectangle (élargi de `slop`) contient le point,
 * celle dont le centre est le plus proche. `null` si aucune.
 */
export function hitZone(point: Point, zones: readonly ZoneRect[], slop: number = 0): string | null {
  let best: string | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const zone of zones) {
    if (zone.rect.width <= 0 || zone.rect.height <= 0) continue;
    if (!rectContains(zone.rect, point, slop)) continue;
    const center = rectCenter(zone.rect);
    const distance = Math.hypot(center.x - point.x, center.y - point.y);
    if (distance < bestDistance) {
      best = zone.id;
      bestDistance = distance;
    }
  }
  return best;
}
