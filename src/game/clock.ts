// Horloge : seule l'horloge murale survit à la fermeture de l'app, et le joueur peut la changer.
// Politique : recul = on ne bloque jamais le joueur ; avance = tolérée (une mission se termine plus tôt).
import { GameState } from "./types";

/** Tolérance d'horloge : les reculs de 5 s ou moins (resynchronisation réseau de l'heure) sont ignorés. */
export const CLOCK_TOLERANCE_MS = 5000;

/**
 * Recale les instances EN COURS quand l'horloge a reculé.
 * @param lastSeenAt dernière heure murale observée par l'app (null si inconnue : sauvegarde v1).
 *
 * Invariants garantis (testés) :
 *  C1. Même nombre d'instances, mêmes id / mission / héros / option / issue.
 *  C2. Une instance « ready » n'est jamais modifiée (le verrou « prêt » est définitif).
 *  C3. La durée (endTime − startTime) de chaque instance est conservée.
 *  C4. Après l'appel, startTime ≤ now pour toute instance en cours,
 *      donc temps restant ≤ durée de l'instance : l'attente ne peut jamais dépasser la durée prévue.
 *  C5. Recul détecté (lastSeenAt − now > tolérance) : le temps restant est celui qu'il y avait à lastSeenAt
 *      (endTime' − now = endTime − lastSeenAt) : ni progression perdue, ni progression gagnée.
 *  C6. Sans recul et si C4 tient déjà : renvoie `state` tel quel (même référence, donc aucune écriture).
 *  C7. Idempotent : reconcileClock(reconcileClock(s, L, now), now, now) renvoie le même état.
 *  C8. Une avance de l'horloge ne modifie rien ici ; tickMissions rendra « prêtes » les missions échues.
 */
export function reconcileClock(state: GameState, lastSeenAt: number | null, now: number): GameState {
  const gap = lastSeenAt === null || !Number.isFinite(lastSeenAt) ? 0 : lastSeenAt - now;
  const backward = gap > CLOCK_TOLERANCE_MS ? gap : 0;
  let changed = false;
  const missions = state.missions.map((m) => {
    if (m.status !== "in_progress") return m;
    let shift = backward;
    if (m.startTime - shift > now) shift = m.startTime - now; // garde-fou : jamais « lancée dans le futur »
    if (shift === 0) return m;
    changed = true;
    return { ...m, startTime: m.startTime - shift, endTime: m.endTime - shift };
  });
  return changed ? { ...state, missions } : state;
}
