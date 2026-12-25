// Serments : les choix décisifs d'un héros principal. Chacun s'ouvre à la réussite de son chapitre, se prononce
// UNE fois, et donne un rang à une voie (voir paths.ts). Le chapitre suivant l'attend.
// Une partie commencée avant les serments retrouve ouverts tous ceux des chapitres déjà réussis.
import { applyEffects } from "./conditions";
import { lookup } from "./lookup";
import { HeroPath, OathStep, heroPath, oathFlag, oathSteps, pathRanks, sworn } from "./paths";
import { ownedCopies } from "./progression";
import { heroStats } from "./stats";
import { diffUnlocks, statsOf, unlockSnapshot } from "./story";
import { GameContent, GameState, ItemId, OathDef, OathError, OathId, OathOptionDef, OptionId, Stats, Unlocks } from "./types";

export { oathFlag } from "./paths";

/** Serments ouverts et pas encore prononcés, dans l'ordre du récit. */
export function pendingOaths(content: GameContent, state: GameState): OathStep[] {
  return oathSteps(content).filter(({ mission, oath }) => statsOf(state, mission.id).successes > 0 && sworn(state, oath) === undefined);
}

/** L'option prononcée pour ce serment (undefined tant que rien n'est juré, ou si le serment est inconnu). */
export function oathChoice(content: GameContent, state: GameState, oathId: OathId): OathOptionDef | undefined {
  const step = oathSteps(content).find(({ oath }) => oath.id === oathId);
  return step && sworn(state, step.oath);
}

export type OathResult =
  | {
      ok: true;
      state: GameState;
      oath: OathDef;
      option: OathOptionDef;
      /** La voie choisie, et le rang qu'elle vient d'atteindre. */
      path: HeroPath;
      /** La voie dominante avant et après ce serment : si elle change, le héros change de titre et d'apparence. */
      before: HeroPath | null;
      after: HeroPath | null;
      /** Caractéristiques du héros avant et après (total, équipement compris). */
      statsBefore: Stats;
      statsAfter: Stats;
      goldGained: number;
      itemsGained: ItemId[];
      /** Ce que le serment vient d'ouvrir (missions, chroniques, bataillons). */
      unlocked: Unlocks;
    }
  | { ok: false; error: OathError };

/** Prononce un serment, une fois pour toutes. Ses effets (objet, or, drapeau) s'appliquent aussitôt. */
export function swearOath(content: GameContent, state: GameState, oathId: OathId, optionId: OptionId, _now: number): OathResult {
  const step = oathSteps(content).find(({ oath }) => oath.id === oathId);
  if (!step) return { ok: false, error: "unknown_oath" };
  const { mission, oath } = step;
  if (sworn(state, oath)) return { ok: false, error: "already_sworn" };
  if (statsOf(state, mission.id).successes < 1) return { ok: false, error: "not_reached" };
  const option = oath.options.find((o) => o.id === optionId);
  const def = option && lookup(content.heroes, oath.heroId)?.paths?.find((p) => p.id === option.pathId);
  if (!option || !def) return { ok: false, error: "unknown_option" };

  const next = applyEffects(state, [{ type: "setFlag", key: oathFlag(oath.id), value: option.id }, ...(option.effects ?? [])]);
  return {
    ok: true,
    state: next,
    oath,
    option,
    path: { def, rank: pathRanks(content, next, oath.heroId)[def.id] },
    before: heroPath(content, state, oath.heroId),
    after: heroPath(content, next, oath.heroId),
    statsBefore: heroStats(content, state, oath.heroId).total,
    statsAfter: heroStats(content, next, oath.heroId).total,
    goldGained: next.gold - state.gold,
    itemsGained: Object.keys(next.inventory).filter((id) => ownedCopies(next, id) > ownedCopies(state, id)),
    unlocked: diffUnlocks(unlockSnapshot(content, state), unlockSnapshot(content, next)),
  };
}
