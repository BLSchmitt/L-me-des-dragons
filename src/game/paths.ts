// Voies d'un héros principal : ce qu'il devient selon les serments prononcés dans son histoire.
// Tout est DÉRIVÉ des drapeaux `serment_<oathId>` (= id de l'option choisie) : rien d'autre n'est stocké.
import { lookup } from "./lookup";
import { FlagKey, GameContent, GameState, HeroAbility, HeroId, HeroPathDef, MissionDef, OathDef, OathId, OathOptionDef, PathId, SkinId, Stats } from "./types";

/** Drapeau d'un serment (valeur = id de l'option choisie, définitive). */
export const oathFlag = (oathId: OathId): FlagKey => `serment_${oathId}`;

/** Un chapitre et le serment qu'il ouvre. */
export interface OathStep {
  mission: MissionDef;
  oath: OathDef;
}

/** Tous les serments du contenu, dans l'ordre des arcs (donc du récit). */
export function oathSteps(content: GameContent): OathStep[] {
  return content.arcs.flatMap((arc) =>
    arc.missionIds.flatMap((missionId) => {
      const mission = lookup(content.missions, missionId);
      return mission?.oath ? [{ mission, oath: mission.oath }] : [];
    })
  );
}

/** L'option prononcée pour ce serment (undefined tant que rien n'est juré). */
export function sworn(state: GameState, oath: OathDef): OathOptionDef | undefined {
  const chosen = state.flags[oathFlag(oath.id)];
  return chosen === undefined ? undefined : oath.options.find((o) => o.id === chosen);
}

/** Voies choisies par ce héros, un élément par serment prononcé, dans l'ordre du récit. */
function pathsTaken(content: GameContent, state: GameState, heroId: HeroId): PathId[] {
  return oathSteps(content).flatMap(({ oath }) => (oath.heroId === heroId ? (sworn(state, oath)?.pathId ?? []) : []));
}

/** Rang de chaque voie du héros : le nombre de serments prononcés pour elle, sans dépasser ses rangs (0 = pas commencée). */
export function pathRanks(content: GameContent, state: GameState, heroId: HeroId): Record<PathId, number> {
  const ranks: Record<PathId, number> = {};
  const paths = lookup(content.heroes, heroId)?.paths ?? [];
  if (paths.length === 0) return ranks;
  const taken = pathsTaken(content, state, heroId);
  for (const path of paths) ranks[path.id] = Math.min(path.ranks.length, taken.filter((id) => id === path.id).length);
  return ranks;
}

export interface HeroPath {
  def: HeroPathDef;
  rank: number;
}

/**
 * Voie dominante : celle qui a le plus de rangs ; à égalité, celle du serment le plus récent dans l'ordre du
 * récit. null tant que le héros n'a rien juré (ou s'il n'a pas de voie).
 */
export function heroPath(content: GameContent, state: GameState, heroId: HeroId): HeroPath | null {
  const paths = lookup(content.heroes, heroId)?.paths ?? [];
  if (paths.length === 0) return null;
  const taken = pathsTaken(content, state, heroId);
  const ranks = pathRanks(content, state, heroId);
  let best: (HeroPath & { last: number }) | null = null;
  for (const def of paths) {
    const rank = ranks[def.id];
    const last = taken.lastIndexOf(def.id);
    if (rank > 0 && (best === null || rank > best.rank || (rank === best.rank && last > best.last))) best = { def, rank, last };
  }
  return best && { def: best.def, rank: best.rank };
}

/** Titre du héros : celui de sa voie dominante, sinon le sien (« » si héros inconnu). */
export function heroTitle(content: GameContent, state: GameState, heroId: HeroId): string {
  return heroPath(content, state, heroId)?.def.title ?? lookup(content.heroes, heroId)?.title ?? "";
}

/** Apparence du héros : celle de sa voie dominante, sinon « base ». */
export function heroSkin(content: GameContent, state: GameState, heroId: HeroId): SkinId {
  return heroPath(content, state, heroId)?.def.skin ?? "base";
}

/** Points gagnés par niveau : ceux de la voie dominante, sinon ceux du héros (undefined si héros inconnu). */
export function heroGrowth(content: GameContent, state: GameState, heroId: HeroId): Stats | undefined {
  return heroPath(content, state, heroId)?.def.growth ?? lookup(content.heroes, heroId)?.growth;
}

/**
 * Capacités du héros et le niveau qui les donne : celles de la voie dominante si elle en a, sinon les siennes ;
 * puis celles des rangs acquis dans la voie dominante, qui s'appliquent tout de suite (niveau 1).
 */
export function heroAbilities(content: GameContent, state: GameState, heroId: HeroId): HeroAbility[] {
  const own = lookup(content.heroes, heroId)?.abilities ?? [];
  const path = heroPath(content, state, heroId);
  if (!path) return own;
  const list = [...(path.def.abilities ?? own)];
  for (const { abilityId } of path.def.ranks.slice(0, path.rank)) {
    if (abilityId !== undefined && !list.some((a) => a.abilityId === abilityId && a.level <= 1)) list.push({ abilityId, level: 1 });
  }
  return list;
}
