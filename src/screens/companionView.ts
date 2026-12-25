// Aides PURES du choix du personnage de départ et des rencontres de compagnons. Aucun import de React
// Native ni de src/data (le contenu est passé en paramètre) : ce fichier est testé sous node
// (companionView.test.ts). Qui est jouable, ce qui est décidé et ce que l'on reçoit vient de src/game.
import {
  STATS,
  addStats,
  bestStat,
  encounterChoice,
  encounterMission,
  equipmentStats,
  heroAbilities,
  heroGrowth,
  heroNameInSentence,
  heroStatsAtLevel,
  lookup,
  newHero,
  noStats,
  pendingEncounters,
  resolveEncounter,
} from "../game/engine";
import type {
  EncounterError,
  EncounterOptionDef,
  EquipmentSlot,
  GameContent,
  GameState,
  HeroDef,
  HeroId,
  OptionId,
  Rarity,
  Stat,
  Stats,
} from "../game/engine";
import { soundForSlot } from "../services/sound";
import type { SoundId } from "../services/sound";
import type { EncounterOutcome, NotHydrated } from "../state/createGameStore";
import { gainsText, itemDetail } from "./campView";
import type { Gain } from "./campView";
import { levelUpGains } from "./chestView";
import { piecesLabel } from "./shared";
import { STAT_LOOK, statGains } from "./statView";
import type { StatLook } from "./statView";

const NBSP = "\u00A0";

// ---------------------------------------------------------------------------------------------------
// Caractéristiques en ronds
// ---------------------------------------------------------------------------------------------------

export interface StatDiscView extends StatLook {
  stat: Stat;
  /** Total montré, bonus compris. */
  value: number;
  /** Part apportée par le choix en cours (0 sinon). */
  bonus: number;
  best: boolean;
}

export function statDiscs(stats: Stats, bonus?: Partial<Stats>): StatDiscView[] {
  const total = addStats(stats, bonus);
  const best = bestStat(total);
  return STATS.map((stat) => ({ ...STAT_LOOK[stat], stat, value: total[stat], bonus: bonus?.[stat] ?? 0, best: stat === best }));
}

/** « Force 7, Agilité 3, Magie 1, Meneur 2 » (lecteur d'écran). */
export function spokenStats(discs: readonly StatDiscView[]): string {
  return discs.map((disc) => `${disc.label} ${disc.value}`).join(", ");
}

/** Caractéristiques d'un héros au moment où il arrive : les siennes à ce niveau, et l'équipement qu'il apporte. */
function arrivalStats(content: GameContent, def: HeroDef, level: number): Stats {
  return addStats(heroStatsAtLevel(def, level), equipmentStats(content, newHero(content, def.id, 0, level)));
}

// ---------------------------------------------------------------------------------------------------
// Choix du personnage de départ
// ---------------------------------------------------------------------------------------------------

export interface StartCard {
  heroId: HeroId;
  name: string;
  title: string;
  description: string;
  /** Faux : personnage annoncé, pas encore jouable (« Bientôt »). */
  playable: boolean;
  discs: StatDiscView[];
  /** Bouton du bas : « Jouer avec Pierre » ou « Bientôt ». */
  buttonLabel: string;
  spoken: string;
}

/** Les personnages de l'écran de départ : ceux qu'on peut jouer d'abord, puis ceux qui arrivent « Bientôt ». */
export function startCards(content: GameContent): StartCard[] {
  const heroes = Object.values(content.heroes);
  const shown = [...heroes.filter((hero) => hero.role === "depart"), ...heroes.filter((hero) => hero.role === "bientot")];
  return shown.map((hero) => {
    const playable = hero.role === "depart";
    return {
      heroId: hero.id,
      name: hero.name,
      title: hero.title,
      description: hero.description,
      playable,
      discs: statDiscs(arrivalStats(content, hero, 1)),
      buttonLabel: playable ? `Jouer avec ${heroNameInSentence(hero.name)}` : "Bientôt",
      spoken: `${hero.name}, ${hero.title}${playable ? "" : ", bientôt"}`,
    };
  });
}

// ---------------------------------------------------------------------------------------------------
// Rencontre d'un compagnon
// ---------------------------------------------------------------------------------------------------

/** Ce que l'on reçoit à la place d'un compagnon refusé. */
export type EncounterReward =
  | { key: string; kind: "item"; name: string; slot: EquipmentSlot; rarity: Rarity; gains: Gain[]; label: string; spoken: string }
  | { key: string; kind: "gold" | "xp"; label: string; spoken: string };

export interface EncounterOptionView {
  id: OptionId;
  label: string;
  description: string;
  recruits: boolean;
  /** Points que ce tempérament donne au compagnon. */
  gains: Gain[];
  bonus: Partial<Stats> | undefined;
  /** Ce que donne un refus. */
  rewards: EncounterReward[];
  resultText: string;
  spoken: string;
}

export interface EncounterView {
  heroId: HeroId;
  name: string;
  title: string;
  level: number;
  text: string;
  /** Caractéristiques à l'arrivée, sans le bonus d'un tempérament. */
  stats: Stats;
  welcome: EncounterOptionView[];
  refuse: EncounterOptionView[];
  /** pending : à décider ; decided : déjà décidé (`chosen`) ; unmet : pas encore rencontré, ou déjà dans l'équipe sans choix. */
  status: "pending" | "decided" | "unmet";
  chosen: EncounterOptionView | null;
}

const goldReward = (gold: number): EncounterReward => ({ key: "gold", kind: "gold", label: `+${gold}`, spoken: `${piecesLabel(gold)} d'or` });
const xpReward = (xp: number): EncounterReward => ({ key: "xp", kind: "xp", label: `+${xp}${NBSP}XP`, spoken: `${xp} points d'expérience` });

function optionRewards(content: GameContent, option: EncounterOptionDef): EncounterReward[] {
  const rewards: EncounterReward[] = [];
  let gold = 0;
  for (const effect of option.effects ?? []) {
    if (effect.type === "giveGold") gold += effect.amount;
    if (effect.type !== "giveItem") continue;
    const item = lookup(content.items, effect.itemId);
    if (item === undefined) continue;
    rewards.push({
      key: `item-${item.id}`,
      kind: "item",
      name: item.name,
      slot: item.slot,
      rarity: item.rarity,
      gains: statGains(item.stats),
      label: item.name,
      spoken: `${item.name}, ${itemDetail(item)}`,
    });
  }
  if (gold > 0) rewards.push(goldReward(gold));
  const xp = option.recruits ? 0 : (option.xp ?? 0);
  if (xp > 0) rewards.push(xpReward(xp));
  return rewards;
}

function optionView(content: GameContent, option: EncounterOptionDef): EncounterOptionView {
  const gains = option.recruits ? statGains(option.bonus) : [];
  const rewards = optionRewards(content, option);
  const spoken = [option.label, gainsText(gains), ...rewards.map((reward) => reward.spoken), option.description];
  return {
    id: option.id,
    label: option.label,
    description: option.description,
    recruits: option.recruits,
    gains,
    bonus: option.recruits ? option.bonus : undefined,
    rewards,
    resultText: option.resultText,
    spoken: spoken.filter((part) => part !== "").join(", "),
  };
}

/** Un refus payé en expérience : ce qu'il donnera VRAIMENT (de l'or si toute l'équipe est au niveau maximal). */
function honestOption(content: GameContent, state: GameState, heroId: HeroId, option: EncounterOptionDef): EncounterOptionDef {
  if (option.recruits || option.xp === undefined) return option;
  const trial = resolveEncounter(content, state, heroId, option.id, 0);
  if (!trial.ok) return option;
  const others = (option.effects ?? []).filter((effect) => effect.type !== "giveGold");
  return { ...option, xp: trial.xpGained, effects: trial.goldGained > 0 ? [...others, { type: "giveGold", amount: trial.goldGained }] : others };
}

/** Tout ce que l'écran Rencontre montre ; null si ce héros ne se rencontre nulle part. */
export function encounterView(content: GameContent, state: GameState, heroId: HeroId): EncounterView | null {
  const def = lookup(content.heroes, heroId);
  const encounter = encounterMission(content, heroId)?.encounter;
  if (def === undefined || encounter === undefined) return null;
  const options = encounter.options.map((option) => optionView(content, honestOption(content, state, heroId, option)));
  const chosen = encounterChoice(content, state, heroId);
  const pending = pendingEncounters(content, state).some((mission) => mission.encounter.heroId === heroId);
  return {
    heroId,
    name: def.name,
    title: def.title,
    level: encounter.level,
    text: encounter.text,
    stats: arrivalStats(content, def, encounter.level),
    welcome: options.filter((option) => option.recruits),
    refuse: options.filter((option) => !option.recruits),
    status: chosen !== undefined ? "decided" : pending ? "pending" : "unmet",
    chosen: options.find((option) => option.id === chosen?.id) ?? null,
  };
}

/** Caractéristiques montrées : celles du compagnon, avec le bonus du tempérament choisi. */
export function encounterDiscs(view: EncounterView, option: EncounterOptionView | null): StatDiscView[] {
  return statDiscs(view.stats, option?.bonus ?? noStats());
}

/** Bouton de confirmation : « Accueillir Aldric », « Refuser », ou « Choisis » tant que rien n'est touché. */
export function confirmLabel(view: EncounterView, option: EncounterOptionView | null): string {
  if (option === null) return "Choisis";
  return option.recruits ? `Accueillir ${heroNameInSentence(view.name)}` : "Refuser";
}

/** Titre de la suite : « Aldric rejoint ton équipe », « Aldric s'en va ». */
export function outcomeTitle(view: EncounterView, option: EncounterOptionView): string {
  return option.recruits ? `${view.name} rejoint ton équipe` : `${view.name} s'en va`;
}

/** La décision telle que le moteur l'a appliquée. */
export type EncounterGain = Extract<EncounterOutcome, { ok: true }>;

/** Ce qu'un refus a VRAIMENT donné : l'expérience porte le nom de qui l'a reçue, et le niveau gagné. */
export interface ReceivedReward {
  reward: EncounterReward;
  heroName: string | null;
  levelUp: { level: number; gains: Gain[]; abilities: string[] } | null;
  spoken: string;
}

/**
 * L'objet promis, puis l'or et l'expérience réellement reçus : au niveau maximal, l'expérience va à un
 * autre héros ou devient de l'or. `gain` null (choix fait plus tôt) : l'objet seul, le reste n'est plus connu.
 */
export function receivedRewards(content: GameContent, state: GameState, option: EncounterOptionView, gain: EncounterGain | null): ReceivedReward[] {
  const plain = (reward: EncounterReward): ReceivedReward => ({ reward, heroName: null, levelUp: null, spoken: reward.spoken });
  const received = option.rewards.filter((reward) => reward.kind === "item").map(plain);
  if (gain === null) return received;
  if (gain.goldGained > 0) received.push(plain(goldReward(gain.goldGained)));
  if (gain.xpGained > 0) {
    const reward = xpReward(gain.xpGained);
    const def = lookup(content.heroes, gain.xpHeroId);
    const { levelBefore, levelAfter } = gain;
    const leveled = levelBefore !== null && levelAfter !== null && levelAfter > levelBefore;
    // Un héros qui a prononcé un serment grandit selon sa voie.
    const growth = def === undefined ? undefined : heroGrowth(content, state, def.id);
    const abilities = def === undefined ? undefined : heroAbilities(content, state, def.id);
    const levelUp = leveled ? { level: levelAfter, ...levelUpGains(content, def, levelBefore, levelAfter, growth, abilities) } : null;
    const spoken = [reward.spoken];
    if (def !== undefined) spoken.push(`pour ${heroNameInSentence(def.name)}`);
    if (levelUp !== null) {
      spoken.push(`niveau${NBSP}${levelUp.level}`);
      if (levelUp.gains.length > 0) spoken.push(gainsText(levelUp.gains));
      if (levelUp.abilities.length > 0) spoken.push(`nouvelle capacité${NBSP}: ${levelUp.abilities.join(", ")}`);
    }
    received.push({ reward, heroName: def?.name ?? null, levelUp, spoken: spoken.join(", ") });
  }
  return received;
}

/** Les bruits de la suite, dans l'ordre : l'arrivée, ou chaque récompense, puis ce qui s'ouvre. */
export function outcomeSounds(option: EncounterOptionView, received: readonly ReceivedReward[], unlocks: boolean): SoundId[] {
  const sounds: SoundId[] = option.recruits ? ["join"] : [];
  for (const { reward, levelUp } of received) {
    sounds.push(reward.kind === "item" ? soundForSlot(reward.slot) : reward.kind === "gold" ? "coin" : "xp");
    if (levelUp !== null) sounds.push("level_up");
  }
  if (unlocks) sounds.push("unlock");
  return sounds;
}

/** Raison d'un refus du moteur (table exhaustive : une erreur ajoutée ne compile pas). */
export const ENCOUNTER_ERROR_TEXT: Record<EncounterError | NotHydrated, string> = {
  unknown_hero: "Cette rencontre n'existe plus.",
  not_met: "Tu ne l'as pas encore rencontré.",
  already_decided: "Ton choix est déjà fait.",
  unknown_option: "Ce choix n'existe plus.",
  not_hydrated: "Ta partie n'est pas encore chargée.",
};
