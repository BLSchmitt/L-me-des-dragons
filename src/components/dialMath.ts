// Géométrie du cadran de la demande (`DemandDial`) : où commence chaque arc, de combien le cadran tourne.
// Pur (aucun import), testé. Angles en degrés, dans le sens des aiguilles d'une montre, 0 = en haut.

/** Un arc : son premier angle, son ouverture, son milieu (où se pose l'icône). */
export interface DialArc {
  from: number;
  sweep: number;
  mid: number;
}

/** Jour laissé entre deux arcs voisins. */
export const ARC_GAP = 8;

/**
 * Les arcs d'un cadran, dans l'ordre des parts : le premier est centré EN HAUT, sous la couronne, les
 * suivants le suivent. À deux parts, la seconde est donc toujours centrée en bas. Les parts illisibles ou
 * nulles comptent pour zéro ; la somme n'a pas besoin de faire 1.
 */
export function dialArcs(shares: readonly number[]): DialArc[] {
  const parts = shares.map((share) => (Number.isFinite(share) && share > 0 ? share : 0));
  const total = parts.reduce((sum, part) => sum + part, 0);
  if (total === 0) return parts.map(() => ({ from: 0, sweep: 0, mid: 0 }));
  const alone = parts.filter((part) => part > 0).length === 1;
  let at = -(parts[0] / total) * 180;
  return parts.map((part) => {
    const whole = (part / total) * 360;
    const gap = alone || whole === 0 ? 0 : Math.min(ARC_GAP, whole / 2);
    const arc = { from: at + gap / 2, sweep: whole - gap, mid: at + whole / 2 };
    at += whole;
    return arc;
  });
}

/** Les deux morceaux d'un même arc se chevauchent un peu : bord à bord, un filet de fond se voit entre eux. */
const OVERLAP = 2;

/**
 * Un arc se dessine en morceaux d'un demi-tour au plus (un demi-anneau que l'on tourne sous un cache) :
 * un seul jusqu'à 180°, deux au-delà, qui se chevauchent à peine.
 */
export function arcPieces({ from, sweep }: Pick<DialArc, "from" | "sweep">): { from: number; sweep: number }[] {
  if (!(sweep > 0)) return [];
  if (sweep <= 180) return [{ from, sweep }];
  return [
    { from, sweep: 180 },
    { from: from + 180 - OVERLAP, sweep: Math.min(180, sweep - 180 + OVERLAP) },
  ];
}

/**
 * De combien le cadran tourne pour passer d'une demande à l'autre : un demi-tour quand la principale change
 * (la seconde, qui était en bas, monte sous la couronne), un tour entier quand elle reste la même.
 */
export function turnDegrees(before: string | undefined, after: string | undefined): number {
  return before === after ? 360 : 180;
}
