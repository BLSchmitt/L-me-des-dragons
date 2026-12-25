// Vétérans : « un bataillon qui devient un héros ». Le dernier survivant d'une unité très expérimentée se révèle :
// le bataillon disparaît, un personnage unique rejoint l'équipe avec ce que son unité a vécu.
import { addHero } from "./companions";
import { lookup } from "./lookup";
import { isTroopBusy } from "./story";
import { findTroop, troopLegacy } from "./troops";
import { GameContent, GameState, HeroDef, HeroId, PromoteError, Stat, TroopState, TroopTypeId } from "./types";

/** Les vétérans de ce type de bataillon qui ne sont pas encore dans l'équipe, dans l'ordre des données. */
export function veteransLeft(content: GameContent, state: GameState, typeId: TroopTypeId): HeroDef[] {
  return (lookup(content.troopTypes, typeId)?.veterans ?? []).flatMap((heroId) => {
    const def = lookup(content.heroes, heroId);
    return def && !lookup(state.heroes, heroId) ? [def] : [];
  });
}

/** null si ce bataillon peut devenir un héros, sinon la raison. */
export function checkPromote(content: GameContent, state: GameState, troopId: string): PromoteError | null {
  const troop = findTroop(state, troopId);
  if (!troop || !lookup(content.troopTypes, troop.typeId)) return "unknown_troop";
  if (isTroopBusy(state, troopId)) return "troop_busy";
  if (troop.level < content.rules.troopHeroLevel) return "level_too_low";
  if (veteransLeft(content, state, troop.typeId).length === 0) return "no_veteran_left";
  return null;
}

/** Niveau auquel arrive un vétéran : un de moins que le meilleur héros de l'équipe, jamais sous `veteranMinLevel`. */
export function veteranLevel(content: GameContent, state: GameState): number {
  const best = Math.max(1, ...Object.values(state.heroes).map((h) => h.level));
  return Math.min(Math.max(1, content.rules.maxLevel), Math.max(1, Math.floor(content.rules.veteranMinLevel), best - 1));
}

export type PromoteResult =
  | {
      ok: true;
      state: GameState;
      heroId: HeroId;
      level: number;
      /** Ce que le héros garde de son bataillon. */
      legacy: { stat: Stat; points: number };
      /** Le bataillon, tel qu'il était : il n'existe plus. */
      troop: TroopState;
    }
  | { ok: false; error: PromoteError };

/** Le bataillon devient un héros : lequel de ses vétérans se révèle est tiré au hasard parmi ceux qui restent. */
export function promoteTroop(content: GameContent, state: GameState, troopId: string, now: number, rng: () => number): PromoteResult {
  const error = checkPromote(content, state, troopId);
  const troop = findTroop(state, troopId);
  if (error || !troop) return { ok: false, error: error ?? "unknown_troop" };
  const left = veteransLeft(content, state, troop.typeId);
  const drawn = Math.floor(rng() * left.length);
  const heroId = left[Math.min(left.length - 1, Math.max(0, Number.isFinite(drawn) ? drawn : 0))].id;
  const legacy = troopLegacy(content, content.troopTypes[troop.typeId], troop.deeds);
  const joined = addHero(content, { ...state, troops: state.troops.filter((t) => t.id !== troopId) }, heroId, now, veteranLevel(content, state));
  const hero = joined.heroes[heroId];
  return { ok: true, state: { ...joined, heroes: { ...joined.heroes, [heroId]: { ...hero, legacy } } }, heroId, level: hero.level, legacy, troop };
}
