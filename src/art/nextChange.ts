// Quand un portrait doit-il changer ? Pur, testé sous node.
// Les points de vie remontent avec le temps, mais le cadre d'un portrait ne change que trois ou quatre fois
// entre « grave » et « intact ». Plutôt que de recalculer chaque portrait à chaque seconde, on cherche
// l'instant du PROCHAIN changement et l'on n'y réveille que ce portrait-là.

/** Au-delà, rien n'est prévu : l'état du jeu aura changé d'ici là. */
export const HORIZON_MS = 24 * 60 * 60 * 1000;
/** Précision : le réveil arrive au plus une seconde après le changement, comme les décomptes du jeu. */
export const STEP_MS = 1000;

/**
 * Premier instant après `now` (à `STEP_MS` près) où `read` ne rend plus sa valeur de `now` ; `null` si elle est
 * encore la même dans `horizon`. `read` ne doit pas revenir à une valeur quittée (une vie qui remonte).
 */
export function nextChange(read: (at: number) => string, now: number, horizon: number = HORIZON_MS): number | null {
  const current = read(now);
  if (read(now + horizon) === current) return null;
  let same = 0;
  let changed = horizon;
  while (changed - same > STEP_MS) {
    const middle = Math.floor((same + changed) / 2);
    if (read(now + middle) === current) same = middle;
    else changed = middle;
  }
  return now + changed;
}
