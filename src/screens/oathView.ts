// Logique PURE de l'écran du serment : le récit, les trois réponses, ce qu'une réponse apporte et ce qu'elle
// laisse, et la suite. Aucun import de React Native ni de src/data : testé sous node (oathView.test.ts).
// Aucune règle ici : l'effet d'une réponse vient d'un serment prononcé « pour voir » par le moteur, sur une
// copie de la partie (`swearOath` est pur). Ce que l'écran annonce est donc exactement ce qui arrivera.
import {
  STATS,
  arcOf,
  heroNameInSentence,
  lookup,
  missionStatus,
  oathChoice,
  oathSteps,
  pendingOaths,
  splitParagraphs,
  swearOath,
  unlockedAbilities,
} from "../game/engine";
import type { EquipmentSlot, GameContent, GameState, HeroId, ItemId, MissionId, OathId, OathOptionDef, OathStep, OptionId, PathId, Rarity, SceneId, SkinId, Stat, Stats } from "../game/engine";
import { abilityRows, signed } from "./campView";
import type { AbilityRow, Gain } from "./campView";
import { STAT_LOOK } from "./statView";

const NBSP = "\u00A0";

// ---------------------------------------------------------------------------------------------------
// Le serment : ce qu'on lit, ce qu'on choisit
// ---------------------------------------------------------------------------------------------------

export interface OathItem {
  id: ItemId;
  name: string;
  slot: EquipmentSlot;
  rarity: Rarity;
}

/** Ce qu'une réponse change, tel que le moteur l'appliquera. */
export interface OathEffect {
  pathId: PathId;
  /** La caractéristique de la voie : son icône et sa couleur. */
  stat: Stat;
  /** Ce que le héros est ensuite : le titre et la caractéristique de la voie qui domine alors. */
  becomes: { title: string; stat: Stat };
  /** Le titre de cette voie : « L'Enfant de l'orage ». */
  title: string;
  /** Rang atteint dans cette voie, et nombre de rangs. */
  rank: number;
  ranks: number;
  /** Une autre voie domine encore : le héros garde ce titre (« le Bâtisseur ») et cette apparence. null si celle-ci l'emporte. */
  stays: string | null;
  skinBefore: SkinId;
  skinAfter: SkinId;
  gains: Gain[];
  /** Avec ce qu'elles font : on ne laisse rien pour toujours sans pouvoir le lire. */
  abilitiesGained: AbilityRow[];
  items: OathItem[];
  /** Ce qu'il laisse : des points, des capacités, et son ancien titre de voie s'il en change. */
  losses: Gain[];
  abilitiesLost: AbilityRow[];
  titleLost: string | null;
}

export interface OathOptionView {
  id: OptionId;
  label: string;
  /** La voix du héros, entre guillemets. */
  voice: string;
  /** Le libellé et la voix : rien n'annonce les effets avant qu'on touche la réponse. */
  spoken: string;
  effect: OathEffect;
  /** Les effets, en une phrase (lecteur d'écran), une fois la réponse ouverte. */
  spokenEffect: string;
}

export interface OathView {
  oathId: OathId;
  heroId: HeroId;
  heroName: string;
  title: string;
  /** Décor de la scène : celui du chapitre qui a mené là, ou le sien. */
  scene: SceneId;
  paragraphs: string[];
  /** Les réponses possibles ; vide une fois le serment prononcé. */
  options: OathOptionView[];
  /** La réponse donnée ; null tant que le serment attend. */
  chosen: { label: string; voice: string; stat: Stat; title: string; paragraphs: string[] } | null;
}

/** Ces serments se prononcent ailleurs, ou à une autre heure, que leur chapitre : au village la nuit, sous l'orage. */
export const OATH_SCENES: Readonly<Record<OathId, SceneId>> = { pierre_vent: "ville", pierre_foudre: "temple_tempete" };

function statChanges(before: Stats, after: Stats): Gain[] {
  return STATS.map((stat) => ({ stat, amount: after[stat] - before[stat] })).filter(({ amount }) => amount !== 0);
}

function itemViews(content: GameContent, ids: readonly ItemId[]): OathItem[] {
  return ids.flatMap((id) => {
    const item = lookup(content.items, id);
    return item === undefined ? [] : [{ id, name: item.name, slot: item.slot, rarity: item.rarity }];
  });
}

/** L'effet d'un serment prononcé : de `before` à ce que le moteur a rendu. null si le moteur l'a refusé. */
export function oathEffect(content: GameContent, before: GameState, oathId: OathId, optionId: OptionId): OathEffect | null {
  const result = swearOath(content, before, oathId, optionId, 0);
  if (!result.ok) return null;
  const { path, oath, state } = result;
  const { heroId } = oath;
  const [had, has] = [unlockedAbilities(content, before, heroId), unlockedAbilities(content, state, heroId)];
  const changes = statChanges(result.statsBefore, result.statsAfter);
  return {
    pathId: path.def.id,
    stat: path.def.stat,
    title: path.def.title,
    becomes: { title: (result.after ?? path).def.title, stat: (result.after ?? path).def.stat },
    rank: path.rank,
    ranks: path.def.ranks.length,
    stays: result.after !== null && result.after.def.id !== path.def.id ? heroNameInSentence(result.after.def.title) : null,
    skinBefore: result.before?.def.skin ?? "base",
    skinAfter: result.after?.def.skin ?? "base",
    gains: changes.filter(({ amount }) => amount > 0).sort((a, b) => b.amount - a.amount),
    abilitiesGained: abilityRows(content, has.filter((id) => !had.includes(id))),
    items: itemViews(content, result.itemsGained),
    losses: changes.filter(({ amount }) => amount < 0).sort((a, b) => a.amount - b.amount),
    abilitiesLost: abilityRows(content, had.filter((id) => !has.includes(id))),
    titleLost: result.before !== null && result.before.def.id !== result.after?.def.id ? heroNameInSentence(result.before.def.title) : null,
  };
}

const nameOf = ({ name }: { name: string }): string => name;
const spokenGains = (gains: readonly Gain[]): string[] => gains.map(({ stat, amount }) => `${signed(amount)} ${STAT_LOOK[stat].label}`);

function spokenEffect(heroName: string, effect: OathEffect): string {
  const won = [...spokenGains(effect.gains), ...effect.abilitiesGained.map(nameOf), ...effect.items.map(nameOf)];
  const left = [...spokenGains(effect.losses), ...effect.abilitiesLost.map(nameOf), ...(effect.titleLost === null ? [] : [effect.titleLost])];
  return [
    `${effect.title}, rang${NBSP}${effect.rank} sur ${effect.ranks}.`,
    effect.stays === null ? "" : `${heroName} reste ${effect.stays}.`,
    won.length === 0 ? "" : `Il gagne${NBSP}: ${won.join(", ")}.`,
    left.length === 0 ? "" : `Il laisse${NBSP}: ${left.join(", ")}.`,
  ]
    .filter((part) => part !== "")
    .join(" ");
}

function optionView(content: GameContent, state: GameState, step: OathStep, heroName: string, option: OathOptionDef): OathOptionView[] {
  const effect = oathEffect(content, state, step.oath.id, option.id);
  if (effect === null) return [];
  return [
    {
      id: option.id,
      label: option.label,
      voice: option.description,
      spoken: `${option.label}. ${option.description}`,
      effect,
      spokenEffect: spokenEffect(heroName, effect),
    },
  ];
}

/** L'écran d'un serment ; null s'il est inconnu, ou si son chapitre n'est pas encore réussi (rien ne se lit en avance). */
export function oathView(content: GameContent, state: GameState, oathId: OathId): OathView | null {
  const step = oathSteps(content).find(({ oath }) => oath.id === oathId);
  if (step === undefined) return null;
  const { mission, oath } = step;
  const chosen = oathChoice(content, state, oathId);
  if (chosen === undefined && !pendingOaths(content, state).some((pending) => pending.oath.id === oathId)) return null;
  const hero = lookup(content.heroes, oath.heroId);
  const heroName = hero?.name ?? "";
  const path = hero?.paths?.find(({ id }) => id === chosen?.pathId);
  return {
    oathId,
    heroId: oath.heroId,
    heroName,
    title: oath.title,
    scene: lookup(OATH_SCENES, oathId) ?? mission.scene,
    paragraphs: splitParagraphs(oath.text),
    options: chosen !== undefined ? [] : oath.options.flatMap((option) => optionView(content, state, step, heroName, option)),
    chosen:
      chosen === undefined || path === undefined
        ? null
        : { label: chosen.label, voice: chosen.description, stat: path.stat, title: path.title, paragraphs: splitParagraphs(chosen.resultText) },
  };
}

// ---------------------------------------------------------------------------------------------------
// Après
// ---------------------------------------------------------------------------------------------------

/** Le chapitre que ce serment vient d'ouvrir ; null si la suite n'est pas prête (ou si elle est déjà faite). */
export function chapterAfter(content: GameContent, state: GameState, oathId: OathId): { missionId: MissionId; number: number; name: string } | null {
  const step = oathSteps(content).find(({ oath }) => oath.id === oathId);
  const ids = (step && arcOf(content, step.mission.id)?.missionIds) ?? [];
  const index = ids.findIndex((id) => missionStatus(content, state, id) === "available");
  const mission = lookup(content.missions, ids[index]);
  return mission === undefined ? null : { missionId: mission.id, number: index + 1, name: mission.name };
}

// ---------------------------------------------------------------------------------------------------
// Confirmer : un doigt maintenu, ou deux appuis
// ---------------------------------------------------------------------------------------------------

/** Un appui qui suit un doigt relevé depuis moins longtemps vient de ce doigt, pas d'un lecteur d'écran. */
const TOUCH_ECHO_MS = 400;

/**
 * Un « appui » peut venir d'un doigt trop pressé, ou d'un clavier et d'un lecteur d'écran, qui ne savent pas
 * maintenir : ceux-là confirment en deux appuis. `holding` : un doigt est posé ; `releasedAt` : quand le
 * dernier s'est levé (null : jamais).
 */
export function isAssistedPress(holding: boolean, releasedAt: number | null, at: number): boolean {
  return !holding && (releasedAt === null || at - releasedAt > TOUCH_ECHO_MS);
}
