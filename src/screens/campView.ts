// Aides PURES des écrans Héros, Camp et Accueil : états des héros, bataillons, fusion, consommables,
// inventaire commun. Aucun import de React Native ni de src/data (le contenu est passé en paramètre) :
// ce fichier est testé sous node (campView.test.ts). Aucune règle de jeu ici : chaque refus, prix,
// puissance ou aperçu vient de src/game ; ce fichier n'en fait que des phrases et des listes.
import {
  EQUIPMENT_SLOTS,
  activeInstanceOfHero,
  activeInstanceOfTroop,
  capUpgradePrice,
  checkBuyConsumable,
  checkEquip,
  checkMerge,
  checkRecruit,
  checkUpgradeCap,
  consumableStock,
  findTroop,
  formatCountdown,
  freeCopies,
  heroHp,
  heroMaxHp,
  heroNameInSentence,
  heroReadyAt,
  idleTroops,
  isHeroWounded,
  isTroopMaxLevel,
  lookup,
  mergePreview,
  ownedCopies,
  spokenDuration,
  troopCap,
  troopPower,
  troopsOfType,
  xpForLevel,
} from "../game/engine";
import type {
  AbilityEffect,
  AbilityId,
  BuyError,
  CapUpgradeError,
  ConsumableDef,
  ConsumableId,
  EquipmentSlot,
  GameContent,
  GameState,
  HeroId,
  ItemDef,
  ItemId,
  MergeError,
  MissionInstance,
  RecruitError,
  TroopState,
  TroopTypeDef,
  TroopTypeId,
} from "../game/engine";
import type { NotHydrated } from "../state/createGameStore";
import { SLOT_LABELS, countLabel, heroReserve, instanceRemainingMs, piecesLabel } from "./shared";
import { consumableEffectText, partyLabel, unitsLabel } from "./teamView";

const NBSP = "\u00A0";
const MINUS = "\u2212";

/** Refus commun à toutes les actions du camp tant que la sauvegarde n'est pas lue. */
const NOT_HYDRATED_TEXT = "Ta partie n'est pas encore chargée.";

// ---------------------------------------------------------------------------------------------------
// Petites tournures
// ---------------------------------------------------------------------------------------------------

/** « Pierre », « la Chamane », « le Prince » en milieu de phrase (« un héros » s'il est inconnu). */
function heroInSentence(content: GameContent, heroId: HeroId): string {
  const name = lookup(content.heroes, heroId)?.name;
  return name === undefined ? "un héros" : heroNameInSentence(name);
}

/** « à Pierre », « à la Chamane », « au Prince ». */
export function toHero(content: GameContent, heroId: HeroId): string {
  const name = heroInSentence(content, heroId);
  return /^le[ \u00A0]/.test(name) ? `au${name.slice(2)}` : `à ${name}`;
}

/** « Réservé à Pierre » : un objet exclusif, vu depuis un autre héros ou depuis le camp. */
export function reservedLabel(content: GameContent, heroId: HeroId): string {
  return `Réservé ${toHero(content, heroId)}`;
}

/** Accord d'un état avec le nom affiché : « La Chamane » est blessée, « Le Prince » est blessé. */
function agree(word: string, heroName: string): string {
  return /^La[ \u00A0]/.test(heroName) ? `${word}e` : word;
}

/** « 7 archers », « 1 archer ». */
function menLabel(type: TroopTypeDef, count: number): string {
  return unitsLabel(type.unitName, count);
}

/** « 1 bataillon », « 3 bataillons ». */
function battalionsLabel(count: number): string {
  return `${count}${NBSP}bataillon${count >= 2 ? "s" : ""}`;
}

function missingGold(price: number, gold: number): string {
  return `Il te manque ${piecesLabel(Math.max(0, price - gold))}.`;
}

/** « Pierre est de retour », « Pierre et son équipe sont de retour ». */
export function crewBackLine(content: GameContent, instance: MissionInstance): string {
  const several = instance.heroIds.length + instance.troopIds.length > 1;
  return `${partyLabel(content, instance)} ${several ? "sont" : "est"} de retour`;
}

// ---------------------------------------------------------------------------------------------------
// Héros : état et points de vie
// ---------------------------------------------------------------------------------------------------

export type HeroCondition = "available" | "wounded" | "in_mission" | "returned";

export interface HeroConditionView {
  condition: HeroCondition;
  /** Mention courte sous un jeton : « Disponible », « Blessé », « 1:05 », « De retour ». */
  short: string;
  /** Badge de la fiche : « En mission · 1:05 ». */
  badge: string;
  /** « disponible », « en mission, retour dans 1 minute 5 secondes » (lecteur d'écran). */
  spoken: string;
  hp: number;
  maxHp: number;
  /** Phrase sous la barre de points de vie ; null si le héros est en pleine forme ou en route. */
  hpNote: string | null;
}

/** Ce que le joueur doit savoir d'un héros à l'instant `now`. Une mission passe avant une blessure. */
export function heroConditionView(content: GameContent, state: GameState, heroId: HeroId, now: number): HeroConditionView {
  const hp = heroHp(content, state, heroId, now);
  const maxHp = heroMaxHp(content, heroId);
  const instance = activeInstanceOfHero(state, heroId);
  if (instance !== undefined) {
    if (instance.status === "ready") {
      return { condition: "returned", short: "De retour", badge: "De retour", spoken: "de retour", hp, maxHp, hpNote: null };
    }
    const remaining = instanceRemainingMs(instance, now);
    const countdown = formatCountdown(remaining);
    return {
      condition: "in_mission",
      short: countdown,
      badge: `En mission · ${countdown}`,
      spoken: `en mission, retour dans ${spokenDuration(Math.ceil(remaining / 1000))}`,
      hp,
      maxHp,
      hpNote: null,
    };
  }
  if (isHeroWounded(content, state, heroId, now)) {
    const name = lookup(content.heroes, heroId)?.name ?? "";
    const wait = heroReadyAt(content, state, heroId) - now;
    const ready = agree("prêt", name);
    const word = agree("Blessé", name);
    // Récupération interdite par les règles : aucun délai à promettre.
    const known = Number.isFinite(wait);
    return {
      condition: "wounded",
      short: word,
      badge: word,
      spoken: known
        ? `${word.toLowerCase()}, ${ready} dans ${spokenDuration(Math.ceil(wait / 1000))}`
        : word.toLowerCase(),
      hp,
      maxHp,
      hpNote: known ? `${word} · ${ready} dans ${formatCountdown(wait)}` : `${word} · a besoin de repos`,
    };
  }
  return {
    condition: "available",
    short: "Disponible",
    badge: "Disponible",
    spoken: "disponible",
    hp,
    maxHp,
    hpNote: hp < maxHp ? "Récupère avec le temps" : null,
  };
}

// ---------------------------------------------------------------------------------------------------
// Capacités
// ---------------------------------------------------------------------------------------------------

function abilityEffectLine(content: GameContent, effect: AbilityEffect): string {
  switch (effect.type) {
    case "vsTrait":
      return `+${effect.power} de puissance · mission «${NBSP}${lookup(content.traits, effect.trait)?.name ?? effect.trait}${NBSP}»`;
    case "perTroop":
      return `+${effect.power} de puissance par bataillon présent`;
    case "withHero":
      return `+${effect.power} de puissance avec ${heroInSentence(content, effect.heroId)}`;
    default: {
      const unreachable: never = effect;
      return unreachable;
    }
  }
}

export interface AbilityRow {
  id: AbilityId;
  name: string;
  description: string;
  /** « +6 de puissance · mission « Solides » » */
  effect: string;
}

/** Capacités d'un héros ou d'un type de bataillon (identifiants inconnus ignorés). */
export function abilityRows(content: GameContent, abilityIds: readonly AbilityId[]): AbilityRow[] {
  const rows: AbilityRow[] = [];
  for (const id of abilityIds) {
    const ability = lookup(content.abilities, id);
    if (ability === undefined) continue;
    rows.push({ id, name: ability.name, description: ability.description, effect: abilityEffectLine(content, ability.effect) });
  }
  return rows;
}

// ---------------------------------------------------------------------------------------------------
// Inventaire commun : vu par un héros, puis vu du camp
// ---------------------------------------------------------------------------------------------------

export type NoteTone = "better" | "worse" | "same" | "blocked";

function byItemOrder(a: ItemDef, b: ItemDef): number {
  return (
    EQUIPMENT_SLOTS.indexOf(a.slot) - EQUIPMENT_SLOTS.indexOf(b.slot) ||
    b.powerBonus - a.powerBonus ||
    a.name.localeCompare(b.name)
  );
}

/** « Bijou · +3 de puissance ». */
function itemDetail(item: ItemDef): string {
  return `${SLOT_LABELS[item.slot]} · +${item.powerBonus} de puissance`;
}

/** Noms des héros qui portent l'objet, dans l'ordre des données : « Pierre et la Chamane ». null si personne. */
function wearersLabel(content: GameContent, state: GameState, item: ItemDef): string | null {
  const names = Object.keys(content.heroes)
    .filter((id) => lookup(state.heroes, id)?.equipped[item.slot] === item.id)
    .map((id) => heroInSentence(content, id));
  if (names.length === 0) return null;
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`;
}

/** Écart de bonus entre un objet libre et l'objet que le héros porte au même emplacement. */
function comparison(item: ItemDef, equipped: ItemDef | undefined): { note: string; tone: NoteTone } {
  if (equipped === undefined) return { note: "Emplacement vide", tone: "better" };
  const delta = item.powerBonus - equipped.powerBonus;
  if (delta > 0) return { note: `+${delta} par rapport à l'objet équipé`, tone: "better" };
  if (delta < 0) return { note: `${MINUS}${-delta} par rapport à l'objet équipé`, tone: "worse" };
  return { note: "Même puissance que l'objet équipé", tone: "same" };
}

export interface HeroItemRow {
  id: ItemId;
  slot: EquipmentSlot;
  name: string;
  description: string;
  /** « Arme · +4 de puissance », complété par « · 2 libres » s'il y a plusieurs exemplaires libres. */
  detail: string;
  canEquip: boolean;
  /** Écart avec l'objet porté, ou raison du refus : « Réservé à Pierre », « Porté par le Prince ». */
  note: string;
  tone: NoteTone;
}

/**
 * Inventaire commun vu par un héros : d'abord ce qu'il peut équiper maintenant, puis ce que l'équipe
 * possède mais qu'il ne peut pas prendre, avec la raison. Ce qu'il porte déjà n'y figure pas.
 */
export function heroItemRows(content: GameContent, state: GameState, heroId: HeroId): HeroItemRow[] {
  const hero = lookup(state.heroes, heroId);
  if (hero === undefined) return [];
  const rows: HeroItemRow[] = heroReserve(content, state, heroId).map((item) => {
    const free = freeCopies(state, item.id);
    const compared = comparison(item, lookup(content.items, hero.equipped[item.slot]));
    return {
      id: item.id,
      slot: item.slot,
      name: item.name,
      description: item.description,
      detail: free > 1 ? `${itemDetail(item)} · ${free}${NBSP}libres` : itemDetail(item),
      canEquip: true,
      ...compared,
    };
  });
  const others = Object.values(content.items)
    .filter((item) => ownedCopies(state, item.id) > 0)
    .sort(byItemOrder);
  for (const item of others) {
    const error = checkEquip(content, state, heroId, item.id);
    let note: string;
    switch (error) {
      case null: // déjà dans la réserve ci-dessus
      case "already_equipped":
      case "unknown_hero":
      case "unknown_item":
        continue;
      case "exclusive":
        note = item.exclusiveTo !== undefined ? reservedLabel(content, item.exclusiveTo) : "Réservé à un autre héros";
        break;
      case "none_free":
        note = `Porté par ${wearersLabel(content, state, item) ?? "un autre héros"}`;
        break;
      default: {
        const unreachable: never = error;
        return unreachable;
      }
    }
    rows.push({
      id: item.id,
      slot: item.slot,
      name: item.name,
      description: item.description,
      detail: itemDetail(item),
      canEquip: false,
      note,
      tone: "blocked",
    });
  }
  return rows;
}

export interface CampItemRow {
  id: ItemId;
  slot: EquipmentSlot;
  name: string;
  detail: string;
  /** « Porté par Pierre », « Libre », « Porté par la Chamane · 1 libre ». */
  whereabouts: string;
  isFree: boolean;
  /** « Réservé à Pierre » ; null pour un objet que tout le monde peut porter. */
  reserved: string | null;
  spoken: string;
}

/** Inventaire commun vu du camp : tout ce que l'équipe possède, qui le porte, ce qui est libre. */
export function campItemRows(content: GameContent, state: GameState): CampItemRow[] {
  return Object.values(content.items)
    .filter((item) => ownedCopies(state, item.id) > 0)
    .sort(byItemOrder)
    .map((item) => {
      const free = freeCopies(state, item.id);
      const wearers = wearersLabel(content, state, item);
      const parts: string[] = [];
      if (wearers !== null) parts.push(`Porté par ${wearers}`);
      if (free > 0) parts.push(wearers === null && free === 1 ? "Libre" : `${free}${NBSP}libre${free >= 2 ? "s" : ""}`);
      const whereabouts = parts.join(" · ");
      const reserved = item.exclusiveTo !== undefined ? reservedLabel(content, item.exclusiveTo) : null;
      const detail = itemDetail(item);
      return {
        id: item.id,
        slot: item.slot,
        name: item.name,
        detail,
        whereabouts,
        isFree: free > 0,
        reserved,
        spoken: [item.name, detail, whereabouts, ...(reserved !== null ? [reserved] : [])].join(", "),
      };
    });
}

// ---------------------------------------------------------------------------------------------------
// Bataillons : recrutement et limites
// ---------------------------------------------------------------------------------------------------

/** Pourquoi on ne peut pas recruter ce type, en clair. */
export function recruitErrorText(
  content: GameContent,
  state: GameState,
  typeId: TroopTypeId,
  error: RecruitError | NotHydrated,
): string {
  switch (error) {
    case "unknown_type":
      return "Ce type de bataillon n'existe plus.";
    case "cap_reached":
      return capUpgradePrice(content, state, typeId) === null
        ? `Limite atteinte${NBSP}: fusionne deux bataillons pour faire de la place.`
        : `Limite atteinte${NBSP}: agrandis-la, ou fusionne deux bataillons.`;
    case "camp_full":
      return `Le camp est plein${NBSP}: ${battalionsLabel(content.rules.maxTroopsTotal)} au plus.`;
    case "not_enough_gold":
      return missingGold(lookup(content.troopTypes, typeId)?.cost ?? 0, state.gold);
    case "not_hydrated":
      return NOT_HYDRATED_TEXT;
    default: {
      const unreachable: never = error;
      return unreachable;
    }
  }
}

/** Pourquoi on ne peut pas agrandir la limite de ce type, en clair. */
export function capUpgradeErrorText(
  content: GameContent,
  state: GameState,
  typeId: TroopTypeId,
  error: CapUpgradeError | NotHydrated,
): string {
  switch (error) {
    case "unknown_type":
      return "Ce type de bataillon n'existe plus.";
    case "cap_max":
      return "Limite maximale atteinte.";
    case "not_enough_gold":
      return missingGold(capUpgradePrice(content, state, typeId) ?? 0, state.gold);
    case "not_hydrated":
      return NOT_HYDRATED_TEXT;
    default: {
      const unreachable: never = error;
      return unreachable;
    }
  }
}

/** Une action payante : son prix (null = plus rien à acheter), ce qu'elle apporte, la raison d'un refus. */
export interface PaidAction {
  price: number | null;
  gain: string;
  /** null : l'action est permise. */
  reason: string | null;
}

export interface TroopRow {
  id: string;
  /** « Bataillon nº 3 » : le numéro ne change jamais, même après une fusion. */
  title: string;
  count: number;
  size: number;
  /** « Niveau 2 · 40 / 200 XP · Puissance 6 » */
  stats: string;
  /** « En mission » / « De retour » ; null au camp. */
  away: string | null;
  spoken: string;
}

export interface TroopGroup {
  typeId: TroopTypeId;
  name: string;
  /** « 2 / 3 » */
  counter: string;
  spokenHeading: string;
  abilities: AbilityRow[];
  recruit: PaidAction;
  upgrade: PaidAction;
  troops: TroopRow[];
}

/** « Bataillon nº 3 » pour l'identifiant « t3 » (« Bataillon » si l'identifiant n'a pas de numéro). */
export function troopTitle(troopId: string): string {
  const number = /^t(\d+)$/.exec(troopId)?.[1];
  return number === undefined ? "Bataillon" : `Bataillon nº${NBSP}${number}`;
}

function troopStats(content: GameContent, troop: TroopState): string {
  const xp = isTroopMaxLevel(content, troop.level)
    ? "niveau maximum"
    : `${troop.xp}${NBSP}/${NBSP}${xpForLevel(content, troop.level)}${NBSP}XP`;
  return `Niveau${NBSP}${troop.level} · ${xp} · Puissance${NBSP}${troopPower(content, troop)}`;
}

function troopRow(content: GameContent, state: GameState, type: TroopTypeDef, troop: TroopState): TroopRow {
  const instance = activeInstanceOfTroop(state, troop.id);
  const away = instance === undefined ? null : instance.status === "ready" ? "De retour" : "En mission";
  const title = troopTitle(troop.id);
  const stats = troopStats(content, troop);
  return {
    id: troop.id,
    title,
    count: troop.count,
    size: type.size,
    stats,
    away,
    spoken: `${title}, ${menLabel(type, troop.count)} sur ${type.size}. ${stats}.${away !== null ? ` ${away}.` : ""}`,
  };
}

/** Un groupe par type de bataillon, dans l'ordre des données, même sans aucun bataillon. */
export function troopGroups(content: GameContent, state: GameState): TroopGroup[] {
  return Object.values(content.troopTypes).map((type) => {
    const troops = troopsOfType(state, type.id);
    const cap = troopCap(content, state, type.id);
    const recruitError = checkRecruit(content, state, type.id);
    const upgradeError = checkUpgradeCap(content, state, type.id);
    const fresh: TroopState = { id: "", typeId: type.id, count: type.size, level: 1, xp: 0 };
    return {
      typeId: type.id,
      name: type.name,
      counter: countLabel(troops.length, cap),
      spokenHeading: `${type.name}, ${troops.length} sur ${cap}`,
      abilities: abilityRows(content, type.abilities),
      recruit: {
        price: type.cost,
        gain: `${menLabel(type, type.size)} · Puissance${NBSP}${troopPower(content, fresh)}`,
        reason: recruitError === null ? null : recruitErrorText(content, state, type.id, recruitError),
      },
      upgrade: {
        price: capUpgradePrice(content, state, type.id),
        gain: `Limite${NBSP}: ${cap} → ${battalionsLabel(cap + 1)}`,
        reason: upgradeError === null ? null : capUpgradeErrorText(content, state, type.id, upgradeError),
      },
      troops: troops.map((troop) => troopRow(content, state, type, troop)),
    };
  });
}

/** Ligne « Camp » de l'Accueil : « 2 bataillons au camp · 1 en mission ». */
export function campSummary(state: GameState): string {
  const total = state.troops.length;
  if (total === 0) return "Recrute des bataillons avec ton or";
  const idle = idleTroops(state).length;
  const away = total - idle;
  if (away === 0) return `${battalionsLabel(idle)} au camp`;
  if (idle === 0) return `${battalionsLabel(away)} en mission`;
  return `${battalionsLabel(idle)} au camp · ${away} en mission`;
}

/** « Bataillon nº 3 recruté : 10 archers. » */
export function recruitedToast(content: GameContent, troop: TroopState): string {
  const type = lookup(content.troopTypes, troop.typeId);
  const title = `${troopTitle(troop.id)} recruté`;
  return type === undefined ? `${title}.` : `${title}${NBSP}: ${menLabel(type, troop.count)}.`;
}

/** « Archers-chasseurs : 4 bataillons au plus. » */
export function upgradedToast(content: GameContent, typeId: TroopTypeId, cap: number): string {
  return `${lookup(content.troopTypes, typeId)?.name ?? "Limite"}${NBSP}: ${battalionsLabel(cap)} au plus.`;
}

// ---------------------------------------------------------------------------------------------------
// Fusion de renfort
// ---------------------------------------------------------------------------------------------------

/** Raison d'un refus de fusion (table exhaustive : une erreur ajoutée ne compile pas). */
export const MERGE_ERROR_TEXT: Record<MergeError | NotHydrated, string> = {
  unknown_troop: "Ce bataillon n'est plus là.",
  same_troop: "Choisis un autre bataillon.",
  different_types: "Seuls deux bataillons du même type fusionnent.",
  troop_busy: "En mission, il ne peut pas fusionner.",
  both_full: `Les deux sont déjà complets${NBSP}: rien à renforcer.`,
  not_hydrated: NOT_HYDRATED_TEXT,
};

/** Fusion en préparation : le premier bataillon choisi, puis le second. */
export interface MergeDraft {
  aId: string;
  bId: string | null;
}

/** Ce que propose une ligne de bataillon pendant la préparation d'une fusion. */
export type MergeStep =
  /** Premier appui possible : « Fusionner ». */
  | { step: "start" }
  /** Le bataillon choisi au premier appui. */
  | { step: "source" }
  /** Second appui possible : « Avec celui-ci ». */
  | { step: "target" }
  /** Le bataillon choisi au second appui : l'aperçu s'affiche dessous. */
  | { step: "chosen" }
  | { step: "refused"; reason: string }
  /** Rien à proposer : seul de son type, ou en mission. */
  | { step: "none" };

/** Un brouillon dont un bataillon a disparu ou est parti en mission ne vaut plus rien. */
export function validDraft(content: GameContent, state: GameState, draft: MergeDraft | null): MergeDraft | null {
  if (draft === null || findTroop(state, draft.aId) === undefined) return null;
  if (activeInstanceOfTroop(state, draft.aId) !== undefined) return null;
  if (draft.bId !== null && checkMerge(content, state, draft.aId, draft.bId) !== null) return { aId: draft.aId, bId: null };
  return draft;
}

/** L'action de fusion d'une ligne, d'après le brouillon en cours (`null` : aucune fusion préparée). */
export function mergeStep(content: GameContent, state: GameState, draft: MergeDraft | null, troopId: string): MergeStep {
  const troop = findTroop(state, troopId);
  if (troop === undefined) return { step: "none" };
  const source = draft === null ? undefined : findTroop(state, draft.aId);
  if (draft === null || source === undefined || source.typeId !== troop.typeId) {
    const canStart = troopsOfType(state, troop.typeId).length > 1 && activeInstanceOfTroop(state, troopId) === undefined;
    return { step: canStart ? "start" : "none" };
  }
  if (draft.aId === troopId) return { step: "source" };
  const error = checkMerge(content, state, draft.aId, troopId);
  if (error !== null) return { step: "refused", reason: MERGE_ERROR_TEXT[error] };
  return { step: draft.bId === troopId ? "chosen" : "target" };
}

export interface MergePreviewView {
  /** « Bataillon nº 1 + Bataillon nº 3 » */
  title: string;
  count: number;
  size: number;
  stats: string;
  /** « 4 archers en trop quitteront le camp. » ; null si personne ne part. */
  warning: string | null;
  spoken: string;
}

/** Aperçu de la fusion choisie (calculé par le moteur) ; null si elle est refusée. */
export function mergePreviewView(content: GameContent, state: GameState, aId: string, bId: string): MergePreviewView | null {
  const merged = mergePreview(content, state, aId, bId);
  const a = findTroop(state, aId);
  const b = findTroop(state, bId);
  const type = merged === null ? undefined : lookup(content.troopTypes, merged.typeId);
  if (merged === null || a === undefined || b === undefined || type === undefined) return null;
  const surplus = a.count + b.count - merged.count;
  const title = `${troopTitle(aId)} + ${troopTitle(bId)}`;
  const stats = troopStats(content, merged);
  const warning =
    surplus > 0 ? `${menLabel(type, surplus)} en trop ${surplus >= 2 ? "quitteront" : "quittera"} le camp.` : null;
  return {
    title,
    count: merged.count,
    size: type.size,
    stats,
    warning,
    spoken: `Après la fusion${NBSP}: ${menLabel(type, merged.count)} sur ${type.size}. ${stats}.${warning !== null ? ` ${warning}` : ""}`,
  };
}

/** « Fusion faite : Bataillon nº 1, 9 archers. » */
export function mergedToast(content: GameContent, troop: TroopState): string {
  const type = lookup(content.troopTypes, troop.typeId);
  const title = `Fusion faite${NBSP}: ${troopTitle(troop.id)}`;
  return type === undefined ? `${title}.` : `${title}, ${menLabel(type, troop.count)}.`;
}

// ---------------------------------------------------------------------------------------------------
// Consommables
// ---------------------------------------------------------------------------------------------------

/** Effet d'un consommable en tête de ligne : « Durée −30 % », « +3 de puissance par héros armé ». */
function effectLine(def: ConsumableDef): string {
  const text = consumableEffectText(def);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Pourquoi on ne peut pas acheter ce consommable, en clair. */
export function buyErrorText(
  content: GameContent,
  state: GameState,
  consumableId: ConsumableId,
  error: BuyError | NotHydrated,
): string {
  switch (error) {
    case "unknown_consumable":
      return "Ce consommable n'existe plus.";
    case "not_enough_gold":
      return missingGold(lookup(content.consumables, consumableId)?.cost ?? 0, state.gold);
    case "not_hydrated":
      return NOT_HYDRATED_TEXT;
    default: {
      const unreachable: never = error;
      return unreachable;
    }
  }
}

export interface ConsumableRow {
  id: ConsumableId;
  name: string;
  description: string;
  effect: string;
  stock: number;
  /** « En stock : 2 », « Aucun en stock ». */
  stockLabel: string;
  price: number;
  reason: string | null;
}

export function consumableRows(content: GameContent, state: GameState): ConsumableRow[] {
  return Object.values(content.consumables).map((def: ConsumableDef) => {
    const stock = consumableStock(state, def.id);
    const error = checkBuyConsumable(content, state, def.id);
    return {
      id: def.id,
      name: def.name,
      description: def.description,
      effect: effectLine(def),
      stock,
      stockLabel: stock > 0 ? `En stock${NBSP}: ${stock}` : "Aucun en stock",
      price: def.cost,
      reason: error === null ? null : buyErrorText(content, state, def.id, error),
    };
  });
}

/** « Bandages : 2 en stock. » */
export function boughtToast(content: GameContent, consumableId: ConsumableId, count: number): string {
  return `${lookup(content.consumables, consumableId)?.name ?? "Achat fait"}${NBSP}: ${count} en stock.`;
}
