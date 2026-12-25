// Équipe de mission : héros, bataillons, consommables ; capacités qui répondent aux caractéristiques de
// l'affrontement. Tout est pur et dérivé de `content` : aucune règle par identifiant de héros, de
// troupe ou de mission.
import { durationFactor } from "./consumables";
import { lookup } from "./lookup";
import { heroAbilities } from "./paths";
import { PowerBreakdown, demandOf, heroPowerBreakdown } from "./stats";
import { findTroop, troopPower } from "./troops";
import {
  AbilityDef,
  AbilityId,
  ConsumableId,
  GameContent,
  GameState,
  HeroId,
  MissionDef,
  MissionInstance,
  PartyInput,
  TroopTypeId,
} from "./types";

/** Équipe sous sa forme complète : trois listes, jamais undefined. */
export interface FullParty {
  heroIds: HeroId[];
  troopIds: string[];
  consumableIds: ConsumableId[];
}

/** Liste de textes lue dans une valeur quelconque (tout ce qui n'est pas un texte est ignoré). */
function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((x): x is string => typeof x === "string") : [];
}

/** Met une équipe sous sa forme complète. Une chaîne = ce héros seul. Les doublons sont CONSERVÉS (checkStart les refuse). */
export function normalizeParty(party: PartyInput): FullParty {
  if (typeof party === "string") return { heroIds: [party], troopIds: [], consumableIds: [] };
  const src: Partial<Record<keyof FullParty, unknown>> = typeof party === "object" && party !== null ? party : {};
  return { heroIds: stringList(src.heroIds), troopIds: stringList(src.troopIds), consumableIds: stringList(src.consumableIds) };
}

/** L'équipe d'une instance en vol (chef en premier). */
export function partyOfInstance(instance: MissionInstance): FullParty {
  const heroIds = stringList(instance.heroIds);
  return {
    heroIds: heroIds.length > 0 ? heroIds : [instance.heroId],
    troopIds: stringList(instance.troopIds),
    consumableIds: stringList(instance.consumableIds),
  };
}

const unique = (ids: readonly string[]): string[] => [...new Set(ids)];

/**
 * Durée d'une mission pour ces consommables, en millisecondes. Sans effet de durée : la durée de la
 * mission. Avec : durée × facteurs, arrondie à la seconde supérieure, au moins
 * `rules.minBoostedDurationSec` (sans jamais dépasser la durée de base), et toujours au moins 1 s.
 */
export function partyDurationMs(content: GameContent, mission: MissionDef, consumableIds: readonly ConsumableId[]): number {
  const baseSec = Math.max(1, Number.isFinite(mission.durationSec) ? Math.round(mission.durationSec) : 0);
  const factor = durationFactor(content, unique(consumableIds));
  if (factor === 1) return baseSec * 1000;
  const floorSec = Number.isFinite(content.rules.minBoostedDurationSec) ? Math.max(1, Math.ceil(content.rules.minBoostedDurationSec)) : 1;
  // 1e-9 : un produit comme 30 × 0,7 = 21,000000000000004 ne doit pas coûter une seconde de plus.
  const boosted = Math.ceil(baseSec * factor - 1e-9);
  return Math.max(Math.min(baseSec, floorSec), boosted) * 1000;
}

/** Qui porte une capacité : un héros ou un bataillon de l'équipe. */
export interface AbilityOwner {
  kind: "hero" | "troop";
  /** Id du héros, ou id du bataillon. */
  id: string;
  name: string;
}

export type TeamLine =
  /** Puissance propre d'un héros (départ + niveau + équipement + don + voie), pour ce que la mission demande. */
  | { kind: "hero"; heroId: HeroId; name: string; amount: number; detail: PowerBreakdown }
  /** Puissance d'un bataillon (effectif et niveau compris). */
  | { kind: "troop"; troopId: string; typeId: TroopTypeId; name: string; amount: number }
  /** Le meilleur meneur de l'équipe rend les bataillons plus forts. Présent seulement si le bonus est > 0. */
  | { kind: "leader"; heroId: HeroId; name: string; amount: number }
  /** Capacité d'un participant. `active` faux : elle ne s'applique pas à cette mission (amount 0). */
  | { kind: "ability"; abilityId: AbilityId; name: string; owner: AbilityOwner; amount: number; active: boolean }
  /** Consommable. `amount` = puissance ajoutée (0 pour un effet de durée, de pertes ou de blessures). */
  | { kind: "consumable"; consumableId: ConsumableId; name: string; amount: number };

/** Détail de la puissance d'une équipe sur une mission (sans la difficulté ni la chance). */
export interface TeamPower {
  /** Qui, quoi, combien : héros, puis bataillons, puis capacités (dans l'ordre des participants), puis consommables. */
  lines: TeamLine[];
  heroes: number;
  /** Bataillons, bonus du meneur compris. */
  troops: number;
  abilities: number;
  consumables: number;
  /** Somme des quatre. */
  total: number;
}

/** Bonus d'une capacité pour cette mission et cette équipe (0 si elle ne s'applique pas). */
export function abilityBonus(ability: AbilityDef, mission: MissionDef, heroIds: readonly HeroId[], troopCount: number): number {
  const effect = ability.effect;
  let bonus = 0;
  switch (effect.type) {
    case "vsTrait":
      bonus = Array.isArray(mission.traits) && mission.traits.includes(effect.trait) ? effect.power : 0;
      break;
    case "onStat":
      bonus = demandOf(mission).some((d) => d.stat === effect.stat) ? effect.power : 0;
      break;
    case "always":
      bonus = effect.power;
      break;
    case "perTroop":
      bonus = effect.power * troopCount;
      break;
    case "withHero":
      bonus = heroIds.includes(effect.heroId) ? effect.power : 0;
      break;
    default: {
      const exhaustive: never = effect;
      void exhaustive;
    }
  }
  return Number.isFinite(bonus) ? bonus : 0;
}

/** Capacités acquises par un héros de l'équipe à son niveau actuel, dans sa voie actuelle (sans doublon). */
export function unlockedAbilities(content: GameContent, state: GameState, heroId: HeroId): AbilityId[] {
  const level = lookup(state.heroes, heroId)?.level ?? 0;
  return unique(heroAbilities(content, state, heroId).filter((a) => a.level <= level).map((a) => a.abilityId));
}

/**
 * Puissance d'une équipe sur une mission, dans la ou les caractéristiques que la mission demande
 * (passer `effectiveMission` pour tenir compte de l'approche choisie) :
 *   Σ héros + Σ bataillons × (1 + Meneur du meilleur meneur × leadershipPerPoint) + Σ capacités actives + consommables.
 * Chaque capacité de chaque participant est évaluée une fois. Les membres inconnus et les doublons sont
 * ignorés (c'est `checkStart` qui les refuse) : le calcul ne lève jamais.
 */
export function teamPower(content: GameContent, state: GameState, mission: MissionDef, party: PartyInput): TeamPower {
  const full = normalizeParty(party);
  const heroIds = unique(full.heroIds).filter((id) => lookup(content.heroes, id) && lookup(state.heroes, id));
  const troops = unique(full.troopIds).flatMap((id) => {
    const troop = findTroop(state, id);
    const type = troop ? lookup(content.troopTypes, troop.typeId) : undefined;
    return troop && type ? [{ troop, type }] : [];
  });
  const consumableIds = unique(full.consumableIds).filter((id) => lookup(content.consumables, id));

  const lines: TeamLine[] = [];
  const sums = { heroes: 0, troops: 0, abilities: 0, consumables: 0 };
  const demand = demandOf(mission);

  for (const heroId of heroIds) {
    const detail = heroPowerBreakdown(content, state, heroId, demand);
    lines.push({ kind: "hero", heroId, name: content.heroes[heroId].name, amount: detail.total, detail });
    sums.heroes += detail.total;
  }
  for (const { troop, type } of troops) {
    const amount = troopPower(content, troop, demand);
    lines.push({ kind: "troop", troopId: troop.id, typeId: type.id, name: type.name, amount });
    sums.troops += amount;
  }

  const leader = (sums.troops > 0 ? heroIds : []) // sans bataillon, personne à mener
    .map((heroId) => ({ heroId, points: heroPowerBreakdown(content, state, heroId, "meneur").total }))
    .reduce<{ heroId: HeroId; points: number } | null>((best, hero) => (best === null || hero.points > best.points ? hero : best), null);
  const led = leader ? Math.round(sums.troops * leader.points * content.rules.leadershipPerPoint) : 0;
  if (leader && Number.isFinite(led) && led > 0) {
    lines.push({ kind: "leader", heroId: leader.heroId, name: content.heroes[leader.heroId].name, amount: led });
    sums.troops += led;
  }

  const evaluate = (abilityIds: readonly AbilityId[] | undefined, owner: AbilityOwner) => {
    for (const abilityId of unique(Array.isArray(abilityIds) ? abilityIds : [])) {
      const ability = lookup(content.abilities, abilityId);
      if (!ability) continue;
      const amount = abilityBonus(ability, mission, heroIds, troops.length);
      lines.push({ kind: "ability", abilityId, name: ability.name, owner, amount, active: amount !== 0 });
      sums.abilities += amount;
    }
  };
  for (const heroId of heroIds) {
    const def = content.heroes[heroId];
    evaluate(unlockedAbilities(content, state, heroId), { kind: "hero", id: heroId, name: def.name });
  }
  for (const { troop, type } of troops) evaluate(type.abilities, { kind: "troop", id: troop.id, name: type.name });

  const armed = heroIds.filter((id) => {
    const weapon = lookup(content.items, state.heroes[id].equipped.weapon);
    return weapon !== undefined && weapon.slot === "weapon";
  }).length;
  for (const consumableId of consumableIds) {
    const def = content.consumables[consumableId];
    const effect = def.effect;
    let amount = 0;
    switch (effect.type) {
      case "power":
        amount = effect.amount;
        break;
      case "weapons":
        amount = effect.perHero * armed;
        break;
      case "duration":
      case "troopLosses":
      case "heroLosses":
      case "heal":
        break; // aucun effet sur la puissance : voir partyDurationMs, troopLossFactor, heroLossFactor et drinkPotion
      default: {
        const exhaustive: never = effect;
        void exhaustive;
      }
    }
    if (!Number.isFinite(amount)) amount = 0;
    lines.push({ kind: "consumable", consumableId, name: def.name, amount });
    sums.consumables += amount;
  }

  return { lines, ...sums, total: sums.heroes + sums.troops + sums.abilities + sums.consumables };
}
