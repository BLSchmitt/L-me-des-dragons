// Ce que contiennent les coffres, prêt à dessiner : promesse d'une mission, puis butin rapporté.
// Fonctions pures, sans React Native (testées sous node). Les couleurs viennent du moteur (src/game/chest).
import type { IconName } from "../components/Icon";
import { arcOf, chestItem, isMaxLevel, lookup, missionStatus, xpForLevel } from "../game/engine";
import type { ChronicleId, GameContent, GameState, ItemId, MissionDef, MissionId, MissionResult, Rarity } from "../game/engine";
import { SLOT_LABELS } from "./shared";

const NBSP = "\u00A0";

export interface RewardView {
  key: string;
  kind: "xp" | "gold" | "item";
  icon: IconName;
  /** Rareté de l'objet ; null pour l'or et l'expérience. */
  rarity: Rarity | null;
  /** « +60 », « +3 ». */
  value: string;
  /** « Expérience », « Or », « Dent de golem ». */
  name: string;
  /** « Bijou · +3 de puissance », « partagée entre les héros ». */
  detail?: string;
  itemId?: ItemId;
}

function itemReward(content: GameContent, itemId: ItemId): RewardView | null {
  const item = lookup(content.items, itemId);
  if (item === undefined) return null;
  return {
    key: `item-${itemId}`,
    kind: "item",
    icon: item.slot,
    rarity: item.rarity,
    value: `+${item.powerBonus}`,
    name: item.name,
    detail: `${SLOT_LABELS[item.slot]} · +${item.powerBonus} de puissance`,
    itemId,
  };
}

function xpReward(amount: number, detail?: string): RewardView {
  return { key: "xp", kind: "xp", icon: "xp", rarity: null, value: `+${amount}`, name: "Expérience", detail };
}

function goldReward(amount: number): RewardView {
  return { key: "gold", kind: "gold", icon: "coin", rarity: null, value: `+${amount}`, name: "Or" };
}

/** Le contenu promis par le coffre d'une mission, l'objet d'abord. Un objet déjà possédé n'y est plus. */
export function missionRewards(content: GameContent, state: GameState, mission: MissionDef): RewardView[] {
  const rewards: RewardView[] = [];
  const itemId = chestItem(content, state, mission);
  const item = itemId === undefined ? null : itemReward(content, itemId);
  if (item !== null) rewards.push(item);
  if (mission.goldReward > 0) rewards.push(goldReward(mission.goldReward));
  if (mission.xpReward > 0) rewards.push(xpReward(mission.xpReward, mission.heroSlots > 1 ? "partagée entre les héros" : undefined));
  return rewards;
}

/** Ce que la mission a vraiment rapporté, l'objet d'abord. */
export function resultRewards(content: GameContent, result: MissionResult): RewardView[] {
  const rewards = result.itemsGained.flatMap((id) => itemReward(content, id) ?? []);
  if (result.goldGained > 0) rewards.push(goldReward(result.goldGained));
  const xp = result.heroes.reduce((sum, hero) => sum + hero.xpGained, 0);
  if (xp > 0) rewards.push(xpReward(xp));
  return rewards;
}

/** Phrase lue pour un coffre : « Relique du culte, +40 Or, +90 Expérience ». */
export function spokenRewardList(rewards: readonly RewardView[]): string {
  return rewards.map((r) => (r.kind === "item" ? `${r.name}, ${r.detail ?? ""}` : `${r.value} ${r.name}`)).join(", ");
}

// ---------------------------------------------------------------------------------------------------
// Retour de l'équipe : une vignette par membre
// ---------------------------------------------------------------------------------------------------

export interface ReturnView {
  key: string;
  family: "hero" | "troop";
  /** Id du héros, ou type du bataillon : choisit l'emblème et la couleur. */
  emblemId: string;
  name: string;
  /** Part de la barre d'expérience avant et après (0 à 1) ; niveau gagné : `after` = 1. */
  xpBefore: number;
  xpAfter: number;
  /** « Niveau 3 ! » ; null sans montée de niveau. */
  levelUp: string | null;
  /** « −8 PV », « −3 », « Dissous » ; null si personne n'est touché. */
  loss: string | null;
  spoken: string;
}

function share(content: GameContent, level: number, xp: number): number {
  if (isMaxLevel(content, level)) return 1;
  return Math.min(1, Math.max(0, xp / xpForLevel(content, level)));
}

export function returnViews(content: GameContent, result: MissionResult): ReturnView[] {
  const heroes = result.heroes.map((hero): ReturnView => {
    const name = lookup(content.heroes, hero.heroId)?.name ?? "Un héros";
    const levelUp = hero.leveledUp ? `Niveau${NBSP}${hero.levelAfter}${NBSP}!` : null;
    const loss = hero.hpLost > 0 ? `−${hero.hpLost}${NBSP}PV` : null;
    const spoken = [name, `+${hero.xpGained} d'expérience`];
    if (hero.leveledUp) spoken.push(`passe au niveau ${hero.levelAfter}`);
    spoken.push(hero.hpLost > 0 ? `perd ${hero.hpLost} points de vie` : "indemne");
    return {
      key: `h-${hero.heroId}`,
      family: "hero",
      emblemId: hero.heroId,
      name,
      xpBefore: share(content, hero.levelBefore, hero.xpBefore),
      xpAfter: hero.leveledUp ? 1 : share(content, hero.levelAfter, hero.xpAfter),
      levelUp,
      loss,
      spoken: spoken.join(", "),
    };
  });
  const troops = result.troops.map((troop): ReturnView => {
    const type = lookup(content.troopTypes, troop.typeId);
    const name = type?.name ?? "Bataillon";
    const leveled = troop.levelAfter > troop.levelBefore && !troop.disbanded;
    const loss = troop.disbanded ? "Dissous" : troop.losses > 0 ? `−${troop.losses}` : null;
    const spoken = [name, `+${troop.xpGained} d'expérience`];
    if (leveled) spoken.push(`passe au niveau ${troop.levelAfter}`);
    spoken.push(troop.disbanded ? "bataillon dissous" : troop.losses > 0 ? `${troop.losses} pertes, il en reste ${troop.countAfter}` : "aucune perte");
    return {
      key: `t-${troop.troopId}`,
      family: "troop",
      emblemId: troop.typeId,
      name,
      // Le moteur ne donne pas l'XP d'avant et d'après d'un bataillon : pas de barre.
      xpBefore: 0,
      xpAfter: 0,
      levelUp: leveled ? `Niveau${NBSP}${troop.levelAfter}${NBSP}!` : null,
      loss,
      spoken: spoken.join(", "),
    };
  });
  return [...heroes, ...troops];
}

// ---------------------------------------------------------------------------------------------------
// Histoire et missions ouvertes par ce retour
// ---------------------------------------------------------------------------------------------------

export type DiscoveryView =
  /** Une page à lire : maintenant, ou plus tard dans l'onglet Histoire. */
  | { key: string; kind: "page"; chronicleId: ChronicleId; title: string }
  /** Le chapitre qu'on vient de réussir : son récit, en plein écran. */
  | { key: string; kind: "tale"; missionId: MissionId; title: string }
  /** Une mission de plus : chapitre de l'histoire, ou contrat. */
  | { key: string; kind: "chapter" | "contract"; missionId: MissionId; title: string };

/** Le chapitre réussi dont le récit est à lire, ou null (contrat, échec). */
function taleOf(content: GameContent, result: MissionResult): DiscoveryView | null {
  const mission = lookup(content.missions, result.missionId);
  if (mission?.kind !== "histoire" || !result.success) return null;
  return { key: `tale-${mission.id}`, kind: "tale", missionId: mission.id, title: mission.name };
}

/** « +2 pages dans les Chroniques » : après un chapitre, son récit passe avant les fiches. null sinon. */
export function extraPagesLine(content: GameContent, result: MissionResult): string | null {
  const count = result.unlocked.chronicleIds.filter((id) => lookup(content.chronicles, id) !== undefined).length;
  if (count === 0 || taleOf(content, result) === null) return null;
  return `+${count}${NBSP}${count > 1 ? "pages" : "page"} dans les Chroniques`;
}

/** Ce qu'il y a à lire d'abord (le récit du chapitre, sinon les pages), puis les missions encore disponibles. */
export function discoveries(content: GameContent, state: GameState, result: MissionResult): DiscoveryView[] {
  const tale = taleOf(content, result);
  const pages = result.unlocked.chronicleIds.flatMap((id): DiscoveryView[] => {
    const chronicle = lookup(content.chronicles, id);
    return chronicle === undefined ? [] : [{ key: `page-${id}`, kind: "page", chronicleId: id, title: chronicle.title }];
  });
  const missions = result.unlocked.missionIds.flatMap((id): DiscoveryView[] => {
    const mission = lookup(content.missions, id);
    if (mission === undefined || missionStatus(content, state, id) !== "available") return [];
    const chapter = mission.kind === "histoire";
    const rank = arcOf(content, id)?.missionIds.indexOf(id) ?? -1;
    const title = chapter && rank >= 0 ? `Chapitre${NBSP}${rank + 1} — ${mission.name}` : mission.name;
    return [{ key: `mission-${id}`, kind: chapter ? "chapter" : "contract", missionId: id, title }];
  });
  return [...(tale !== null ? [tale] : pages), ...missions];
}
