// Ce que contiennent les coffres, prêt à dessiner : promesse d'une mission, puis butin rapporté.
// Fonctions pures, sans React Native (testées sous node). Les couleurs viennent du moteur (src/game/chest).
import type { IconName } from "../components/Icon";
import {
  STATS,
  arcOf,
  checkPromote,
  chestItem,
  encounterFlag,
  heroAbilities,
  heroGrowth,
  heroNameInSentence,
  heroStatsAtLevel,
  heroTitle,
  isMaxLevel,
  isTroopMaxLevel,
  lookup,
  missionStatus,
  oathChoice,
  troopXpForLevel,
  xpForLevel,
} from "../game/engine";
import type {
  ChronicleId,
  GameContent,
  GameState,
  HeroAbility,
  HeroDef,
  HeroId,
  ItemId,
  MissionDef,
  MissionId,
  MissionResult,
  OathId,
  Rarity,
  Stat,
  Stats,
  TroopTypeId,
  Unlocks,
} from "../game/engine";
import { SLOT_LABELS } from "./shared";
import { STAT_LOOK, statGains } from "./statView";
import { altarsLine, comingHeroes } from "./storyView";

const NBSP = "\u00A0";

export interface RewardView {
  key: string;
  kind: "xp" | "gold" | "item";
  icon: IconName;
  /** Rareté de l'objet ; null pour l'or et l'expérience. */
  rarity: Rarity | null;
  /** « +60 » ; pour un objet, ses points : « +2 Force, +1 Magie » (vide s'il n'en donne pas). */
  value: string;
  /** « Expérience », « Or », « Dent de golem ». */
  name: string;
  /** « Bijou · +2 Force, +1 Magie », « partagée entre les héros ». */
  detail?: string;
  itemId?: ItemId;
  /** Points de l'objet, du plus fort au plus faible. */
  gains?: StatGain[];
}

export interface StatGain {
  stat: Stat;
  amount: number;
}

/** « +2 Force, +1 Magie » ; vide sans aucun point. */
function gainsText(gains: readonly StatGain[]): string {
  return gains.map(({ stat, amount }) => `${amount > 0 ? "+" : "−"}${Math.abs(amount)}${NBSP}${STAT_LOOK[stat].label}`).join(", ");
}

function itemReward(content: GameContent, itemId: ItemId): RewardView | null {
  const item = lookup(content.items, itemId);
  if (item === undefined) return null;
  const gains = statGains(item.stats);
  const value = gainsText(gains);
  return {
    key: `item-${itemId}`,
    kind: "item",
    icon: item.slot,
    rarity: item.rarity,
    value,
    name: item.name,
    detail: [SLOT_LABELS[item.slot], value].filter((part) => part !== "").join(" · "),
    itemId,
    gains,
  };
}

function xpReward(amount: number, detail?: string): RewardView {
  return { key: "xp", kind: "xp", icon: "xp", rarity: null, value: `+${amount}`, name: "Expérience", detail };
}

function goldReward(amount: number): RewardView {
  return { key: "gold", kind: "gold", icon: "coin", rarity: null, value: `+${amount}`, name: "Or" };
}

/**
 * Le contenu promis par le coffre d'une mission, l'objet d'abord. Un objet déjà possédé n'y est plus.
 * Si une approche est choisie, passer la mission telle qu'elle se joue (`effectiveMission`).
 */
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
// Retour de l'équipe : ce que chacun a gagné et perdu
// ---------------------------------------------------------------------------------------------------

/** Une étape de la barre d'expérience : à ce niveau, elle va de `from` à `to` (parts entre 0 et 1). */
export interface XpStep {
  level: number;
  from: number;
  to: number;
}

export interface ReturnView {
  key: string;
  family: "hero" | "troop";
  /** Id du héros, ou type du bataillon : choisit l'emblème et la couleur. */
  emblemId: string;
  name: string;
  /** La montée, niveau après niveau (au moins une étape). Plus d'une étape = niveau gagné. */
  steps: XpStep[];
  /** « +30 XP » ; null si rien n'est gagné (niveau maximal déjà atteint). */
  gain: string | null;
  /** « −8 PV », « −3 », « Dissous » ; null si personne n'est touché. */
  loss: string | null;
  /** Points de caractéristique gagnés par ces niveaux (héros). */
  gains: StatGain[];
  /** Noms des capacités acquises par ces niveaux (héros). */
  abilities: string[];
  spoken: string;
}

interface Climb {
  levelBefore: number;
  xpBefore: number;
  levelAfter: number;
  xpAfter: number;
}

/**
 * Découpe une montée d'expérience en étapes : la barre se remplit, puis repart de zéro au niveau suivant.
 * `need` : l'expérience d'un niveau (défaut : celle d'un héros ; un bataillon a la sienne).
 */
export function xpSteps(
  content: GameContent,
  climb: Climb,
  isMax: (level: number) => boolean,
  need: (content: GameContent, level: number) => number = xpForLevel,
): XpStep[] {
  const share = (level: number, xp: number): number => (isMax(level) ? 1 : Math.min(1, Math.max(0, xp / need(content, level))));
  const { levelBefore, xpBefore, levelAfter, xpAfter } = climb;
  const steps: XpStep[] = [];
  for (let level = levelBefore; level <= Math.max(levelBefore, levelAfter); level += 1) {
    const from = level === levelBefore ? share(level, xpBefore) : 0;
    steps.push({ level, from, to: level < levelAfter ? 1 : share(level, xpAfter) });
  }
  return steps;
}

/** Niveaux gagnés par quelqu'un de l'équipe (héros ou bataillon resté debout). */
export function someoneLeveled(views: readonly ReturnView[]): boolean {
  return views.some((view) => view.steps.length > 1);
}

/**
 * Ce que des niveaux gagnés apportent à un héros : points et noms de capacités (vides sans niveau gagné).
 * `growth`, `own` : ce que donne sa voie, s'il en suit une (défaut : ce que donne le héros).
 */
export function levelUpGains(
  content: GameContent,
  def: HeroDef | undefined,
  before: number,
  after: number,
  growth: Stats | undefined = def?.growth,
  own: readonly HeroAbility[] = def?.abilities ?? [],
): Pick<ReturnView, "gains" | "abilities"> {
  if (def === undefined || after <= before) return { gains: [], abilities: [] };
  const low = heroStatsAtLevel(def, before, growth);
  const high = heroStatsAtLevel(def, after, growth);
  const gained: Partial<Stats> = {};
  for (const stat of STATS) gained[stat] = high[stat] - low[stat];
  const abilities = own
    .filter(({ level }) => level > before && level <= after)
    .flatMap(({ abilityId }) => lookup(content.abilities, abilityId)?.name ?? []);
  return { gains: statGains(gained), abilities };
}

/** `state`, s'il est donné : la voie des héros compte dans ce que leurs niveaux apportent. */
export function returnViews(content: GameContent, result: MissionResult, state?: GameState): ReturnView[] {
  const heroes = result.heroes.map((hero): ReturnView => {
    const def = lookup(content.heroes, hero.heroId);
    const name = def?.name ?? "Un héros";
    const leveled = hero.levelAfter > hero.levelBefore;
    const { gains, abilities } = levelUpGains(
      content,
      def,
      hero.levelBefore,
      hero.levelAfter,
      state && heroGrowth(content, state, hero.heroId),
      state && heroAbilities(content, state, hero.heroId),
    );
    const counted = hero.xpGained > 0 && !isMaxLevel(content, hero.levelBefore);
    const spoken = [name];
    if (counted) spoken.push(`+${hero.xpGained} d'expérience`);
    if (leveled) spoken.push(`passe au niveau ${hero.levelAfter}`);
    if (gains.length > 0) spoken.push(gainsText(gains));
    if (abilities.length > 0) spoken.push(`nouvelle capacité${NBSP}: ${abilities.join(", ")}`);
    spoken.push(hero.hpLost > 0 ? `perd ${hero.hpLost} points de vie` : "indemne");
    return {
      key: `h-${hero.heroId}`,
      family: "hero",
      emblemId: hero.heroId,
      name,
      steps: xpSteps(content, hero, (level) => isMaxLevel(content, level)),
      gain: counted ? `+${hero.xpGained}${NBSP}XP` : null,
      loss: hero.hpLost > 0 ? `−${hero.hpLost}${NBSP}PV` : null,
      gains,
      abilities,
      spoken: spoken.join(", "),
    };
  });
  const troops = result.troops.map((troop): ReturnView => {
    const name = lookup(content.troopTypes, troop.typeId)?.name ?? "Bataillon";
    // Un bataillon dissous ne progresse plus : sa barre reste où elle était.
    const climb = troop.disbanded ? { ...troop, levelAfter: troop.levelBefore, xpAfter: troop.xpBefore } : troop;
    const counted = troop.xpGained > 0 && !troop.disbanded && !isTroopMaxLevel(content, troop.levelBefore);
    const loss = troop.disbanded ? "Dissous" : troop.losses > 0 ? `−${troop.losses}` : null;
    const spoken = [name];
    if (counted) spoken.push(`+${troop.xpGained} d'expérience`);
    if (climb.levelAfter > climb.levelBefore) spoken.push(`passe au niveau ${climb.levelAfter}`);
    spoken.push(troop.disbanded ? "bataillon dissous" : troop.losses > 0 ? `${troop.losses} ${troop.losses > 1 ? "pertes" : "perte"}, il en reste ${troop.countAfter}` : "aucune perte");
    return {
      key: `t-${troop.troopId}`,
      family: "troop",
      emblemId: troop.typeId,
      name,
      steps: xpSteps(content, climb, (level) => isTroopMaxLevel(content, level), troopXpForLevel),
      gain: counted ? `+${troop.xpGained}${NBSP}XP` : null,
      loss,
      gains: [],
      abilities: [],
      spoken: spoken.join(", "),
    };
  });
  return [...heroes, ...troops];
}

// ---------------------------------------------------------------------------------------------------
// Rencontre, serment
// ---------------------------------------------------------------------------------------------------

export interface EncounterPrompt {
  heroId: HeroId;
  /** « Rencontrer Aldric » */
  label: string;
}

/** La rencontre ouverte par ce retour, tant que le joueur n'a pas décidé ; null ensuite. */
export function encounterPrompt(content: GameContent, state: GameState, result: MissionResult): EncounterPrompt | null {
  const hero = lookup(content.heroes, result.encounterHeroId);
  if (hero === undefined || lookup(state.heroes, hero.id) !== undefined || state.flags[encounterFlag(hero.id)] !== undefined) return null;
  return { heroId: hero.id, label: `Rencontrer ${heroNameInSentence(hero.name)}` };
}

export interface OathPrompt {
  oathId: OathId;
  /** « Prêter serment » */
  label: string;
}

/** Le serment ouvert par ce chapitre, tant qu'il n'est pas prononcé ; null ensuite, ou si l'histoire ne le connaît plus. */
export function oathPrompt(content: GameContent, state: GameState, result: MissionResult): OathPrompt | null {
  const oath = lookup(content.missions, result.missionId)?.oath;
  if (oath === undefined || oath.id !== result.oathId || oathChoice(content, state, oath.id) !== undefined) return null;
  return { oathId: oath.id, label: "Prêter serment" };
}

// ---------------------------------------------------------------------------------------------------
// Fin d'un récit
// ---------------------------------------------------------------------------------------------------

/** Le mot de la fin, au retour du dernier chapitre d'un héros. */
export interface ArcEnding {
  heroId: HeroId;
  /** « Fin du récit de Pierre » */
  heading: string;
  /** Ce qu'il est devenu : « Le Bâtisseur ». */
  title: string;
  /** « Autels relevés : 3 / 1 000 », puis « À venir : la Chamane et le Prince » ; vide s'il n'y a rien à dire. */
  lines: string[];
}

/** Le mot de la fin si ce retour réussit le dernier chapitre d'un récit ; null sinon. */
export function arcEnding(content: GameContent, state: GameState, result: MissionResult): ArcEnding | null {
  const arc = arcOf(content, result.missionId);
  const hero = lookup(content.heroes, arc?.heroId);
  if (!result.success || arc === undefined || hero === undefined || arc.missionIds[arc.missionIds.length - 1] !== result.missionId) return null;
  const coming = comingHeroes(content, state);
  return {
    heroId: hero.id,
    heading: `Fin du récit de ${heroNameInSentence(hero.name)}`,
    title: heroTitle(content, state, hero.id),
    lines: [altarsLine(state), coming !== null ? `À venir${NBSP}: ${heroNameInSentence(coming.names)}` : null].filter((line) => line !== null),
  };
}

// ---------------------------------------------------------------------------------------------------
// Histoire et missions ouvertes par ce retour
// ---------------------------------------------------------------------------------------------------

export type DiscoveryView =
  /** Une page à lire : maintenant, ou plus tard dans l'onglet Histoire. */
  | { key: string; kind: "page"; chronicleId: ChronicleId; title: string }
  /** Le chapitre qu'on vient de réussir : son récit, en plein écran. */
  | { key: string; kind: "tale"; missionId: MissionId; title: string }
  /** Une mission de plus : chapitre de la quête, ou mission secondaire. */
  | { key: string; kind: "chapter" | "contract"; missionId: MissionId; title: string }
  /** Un type de bataillon qu'on peut maintenant recruter au camp. */
  | { key: string; kind: "troop"; typeId: TroopTypeId; title: string };

/** Au retour d'une mission, en plus : un bataillon d'où un héros peut maintenant sortir, au camp. */
export type ReturnDiscovery = DiscoveryView | { key: string; kind: "promotion"; troopId: string; title: string };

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

/** Ce qui vient de s'ouvrir : les pages, les bataillons nouvellement recrutables, les missions encore disponibles. */
export function unlockedDiscoveries(content: GameContent, state: GameState, unlocked: Unlocks): DiscoveryView[] {
  const pages = unlocked.chronicleIds.flatMap((id): DiscoveryView[] => {
    const chronicle = lookup(content.chronicles, id);
    return chronicle === undefined ? [] : [{ key: `page-${id}`, kind: "page", chronicleId: id, title: chronicle.title }];
  });
  const missions = unlocked.missionIds.flatMap((id): DiscoveryView[] => {
    const mission = lookup(content.missions, id);
    if (mission === undefined || missionStatus(content, state, id) !== "available") return [];
    const chapter = mission.kind === "histoire";
    const rank = arcOf(content, id)?.missionIds.indexOf(id) ?? -1;
    const title = chapter && rank >= 0 ? `Chapitre${NBSP}${rank + 1} — ${mission.name}` : mission.name;
    return [{ key: `mission-${id}`, kind: chapter ? "chapter" : "contract", missionId: id, title }];
  });
  const troops = unlocked.troopTypeIds.flatMap((id): DiscoveryView[] => {
    const type = lookup(content.troopTypes, id);
    return type === undefined ? [] : [{ key: `troop-${id}`, kind: "troop", typeId: id, title: type.name }];
  });
  return [...pages, ...troops, ...missions];
}

/** Les bataillons que CETTE mission a rendus prêts à donner un héros (tant que c'est encore possible). */
function promotions(content: GameContent, state: GameState, result: MissionResult): ReturnDiscovery[] {
  const { troopHeroLevel } = content.rules;
  return result.troops.flatMap(({ troopId, typeId, levelBefore, levelAfter }): ReturnDiscovery[] => {
    const type = lookup(content.troopTypes, typeId);
    const reached = levelBefore < troopHeroLevel && levelAfter >= troopHeroLevel;
    if (type === undefined || !reached || checkPromote(content, state, troopId) !== null) return [];
    return [{ key: `promotion-${troopId}`, kind: "promotion", troopId, title: `${type.name} à promouvoir` }];
  });
}

/** Au retour d'une mission : ce qui s'ouvre. Après un chapitre, son récit prend la place des pages. */
export function discoveries(content: GameContent, state: GameState, result: MissionResult): ReturnDiscovery[] {
  const tale = taleOf(content, result);
  const found = unlockedDiscoveries(content, state, result.unlocked);
  const opened = tale === null ? found : [tale, ...found.filter((view) => view.kind !== "page")];
  return [...promotions(content, state, result), ...opened];
}
