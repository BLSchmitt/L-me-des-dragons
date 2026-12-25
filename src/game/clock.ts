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
 *  C9. Points de vie des héros : après un recul détecté, la récupération déjà acquise est conservée
 *      (`hpAt` recule d'autant) ; et `hpAt` n'est jamais dans le futur, sauf pour un héros en route
 *      (où il vaut au plus l'heure de fin de sa mission). Un héros blessé n'attend donc jamais plus
 *      que le temps de récupération prévu, quelle que soit l'horloge.
 *  C10. Potion en cours : même règle que les missions. Sa durée est conservée, elle recule d'autant que
 *      l'horloge et n'est jamais « bue dans le futur » : le héros n'attend jamais plus que sa durée prévue.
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

  // Héros : plus tard que cette limite, `hpAt` retarderait la récupération au-delà du temps prévu.
  const hpAtLimit = new Map<string, number>();
  for (const m of missions) {
    if (m.status !== "in_progress") continue;
    for (const heroId of Array.isArray(m.heroIds) && m.heroIds.length > 0 ? m.heroIds : [m.heroId]) hpAtLimit.set(heroId, m.endTime);
  }
  let heroesChanged = false;
  const heroes: GameState["heroes"] = {};
  for (const [heroId, hero] of Object.entries(state.heroes)) {
    const limit = Math.max(now, hpAtLimit.get(heroId) ?? now);
    // Un héros jamais blessé (hpAt = 0) n'a rien à recaler.
    const shifted = hero.hpAt > 0 ? Math.max(0, hero.hpAt - backward) : hero.hpAt;
    const hpAt = Number.isFinite(hero.hpAt) ? Math.min(limit, shifted) : limit;
    const { remedy } = hero;
    const back = remedy ? Math.max(backward, remedy.from - now) : 0;
    if (hpAt === hero.hpAt && back === 0) {
      heroes[heroId] = hero;
    } else {
      heroes[heroId] = { ...hero, hpAt, ...(remedy && { remedy: { ...remedy, from: remedy.from - back, to: remedy.to - back } }) };
      heroesChanged = true;
    }
  }

  if (!changed && !heroesChanged) return state;
  return { ...state, missions: changed ? missions : state.missions, heroes: heroesChanged ? heroes : state.heroes };
}
