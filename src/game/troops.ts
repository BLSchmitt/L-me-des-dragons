// Bataillons (troupes auxiliaires) : recrutement, limites, puissance, expérience, pertes, fusion.
// Fonctions pures et totales : une action interdite renvoie { ok: false, error }, jamais d'exception.
// Aucune règle par identifiant : types de troupes et chiffres viennent de `content`.
import { lookup } from "./lookup";
import { Demand, bestStat, demandList, roundPoints } from "./stats";
import { isTroopBusy, isTroopUnlocked } from "./story";
import {
  CapUpgradeError,
  GameContent,
  GameState,
  HeroId,
  MergeError,
  RecruitError,
  STATS,
  Stat,
  TroopState,
  TroopTypeDef,
  TroopTypeId,
} from "./types";

/** Un bataillon par son id (undefined s'il n'existe pas ou plus). */
export function findTroop(state: GameState, troopId: string): TroopState | undefined {
  return state.troops.find((t) => t.id === troopId);
}

/** Les bataillons d'un type, dans l'ordre de l'état. */
export function troopsOfType(state: GameState, typeId: TroopTypeId): TroopState[] {
  return state.troops.filter((t) => t.typeId === typeId);
}

/** Bataillons au camp (ni en route, ni à collecter), dans l'ordre de l'état. */
export function idleTroops(state: GameState): TroopState[] {
  return state.troops.filter((t) => !isTroopBusy(state, t.id));
}

/** Niveau maximal d'un bataillon (au moins 1). */
function troopMaxLevel(content: GameContent): number {
  const max = content.rules.troopMaxLevel;
  return Number.isFinite(max) && max >= 1 ? Math.floor(max) : 1;
}

/** Vrai quand le bataillon ne peut plus monter de niveau (son XP reste alors à 0). */
export function isTroopMaxLevel(content: GameContent, level: number): boolean {
  return level >= troopMaxLevel(content);
}

/** XP nécessaire pour qu'un bataillon quitte le niveau n : troopXpPerLevel × n + troopXpRise × n(n − 1)/2. */
export function troopXpForLevel(content: GameContent, level: number): number {
  const { troopXpPerLevel, troopXpRise } = content.rules;
  return troopXpPerLevel * level + (troopXpRise * level * (level - 1)) / 2;
}

/** Caractéristique avec laquelle un bataillon sert : celle qu'on lui demande ; quand on demande du Meneur (ou rien), sa meilleure. */
export function troopStat(type: TroopTypeDef, stat?: Stat): Stat {
  return stat === undefined || stat === "meneur" ? bestStat(type.stats) : stat;
}

/**
 * Puissance d'un bataillon pour ce qu'on lui demande : Σ part × points × effectif / effectif complet, arrondie
 * UNE fois (au moins 1). Points dans une caractéristique = points du type + troopPowerPerLevel × (niveau − 1),
 * ou 0 si le type n'en a aucun. 0 s'il n'apporte rien du tout, ou si le type est inconnu.
 */
export function troopPower(content: GameContent, troop: TroopState, demand?: Demand): number {
  const type = lookup(content.troopTypes, troop.typeId);
  if (!type || !(type.size > 0)) return 0;
  const trained = content.rules.troopPowerPerLevel * (troop.level - 1);
  const points = demandList(demand ?? bestStat(type.stats)).reduce((sum, { stat, share }) => {
    const base = type.stats[troopStat(type, stat)];
    return base > 0 ? sum + share * (base + trained) : sum;
  }, 0);
  if (!(points > 0)) return 0;
  const power = roundPoints((points * troop.count) / type.size);
  return Number.isFinite(power) ? Math.max(1, power) : 1;
}

/**
 * Ajoute de l'XP à un bataillon : il monte de niveau à ses propres paliers (`troopXpForLevel`), jusqu'à
 * `rules.troopMaxLevel` où l'XP reste à 0. Même objet si rien ne change.
 */
export function addTroopXp(content: GameContent, troop: TroopState, amount: number): TroopState {
  const maxLevel = troopMaxLevel(content);
  let level = troop.level;
  let xp = troop.xp + (Number.isFinite(amount) && amount > 0 ? Math.floor(amount) : 0);
  while (level < maxLevel) {
    const needed = troopXpForLevel(content, level);
    if (!(needed > 0) || xp < needed) break;
    xp -= needed;
    level += 1;
  }
  if (level >= maxLevel) xp = 0;
  return level === troop.level && xp === troop.xp ? troop : { ...troop, level, xp };
}

/** XP gagnée par chaque bataillon présent : floor(XP de la mission × troopXpShare). */
export function troopXpShare(content: GameContent, missionXp: number): number {
  const share = missionXp * content.rules.troopXpShare;
  return Number.isFinite(share) && share > 0 ? Math.floor(share) : 0;
}

/** XP cumulée depuis le niveau 1 (les niveaux déjà passés comptent pour leur palier). */
export function troopTotalXp(content: GameContent, troop: TroopState): number {
  let total = troop.xp;
  for (let level = 1; level < troop.level; level += 1) total += Math.max(0, troopXpForLevel(content, level));
  return total;
}

/**
 * Pertes DÉFINITIVES d'un bataillon à la collecte : round(effectif × taux), où
 * taux = (réussite : troopLossOnSuccess ; échec : troopLossOnFailure)
 *        × max(troopLossMinFactor, 1 − troopLossReductionPerLevel × (niveau − 1))
 *        × `lossFactor` (effet des consommables, 1 sans consommable).
 * Échec : au moins 1 perte. Toujours entre 0 et l'effectif.
 */
export function troopLosses(content: GameContent, troop: TroopState, success: boolean, lossFactor: number): number {
  const { rules } = content;
  const base = success ? rules.troopLossOnSuccess : rules.troopLossOnFailure;
  const experience = Math.max(rules.troopLossMinFactor, 1 - rules.troopLossReductionPerLevel * (troop.level - 1));
  const rate = base * experience * (Number.isFinite(lossFactor) && lossFactor >= 0 ? lossFactor : 1);
  let losses = Number.isFinite(rate) && rate > 0 ? Math.round(troop.count * rate) : 0;
  if (!success) losses = Math.max(1, losses);
  return Math.min(troop.count, Math.max(0, losses));
}

// ---------------------------------------------------------------------------------------------------
// Vécu : les missions réussies, par caractéristique principale demandée
// ---------------------------------------------------------------------------------------------------

/** Le même bataillon, avec une réussite de plus dans cette caractéristique. */
export function withDeed(troop: TroopState, stat: Stat): TroopState {
  return { ...troop, deeds: { ...troop.deeds, [stat]: (troop.deeds?.[stat] ?? 0) + 1 } };
}

/** Somme de deux vécus (undefined si les deux sont vides : rien n'est écrit dans la sauvegarde). */
function sumDeeds(a: TroopState["deeds"], b: TroopState["deeds"]): TroopState["deeds"] {
  const deeds: NonNullable<TroopState["deeds"]> = {};
  for (const stat of STATS) {
    const total = (a?.[stat] ?? 0) + (b?.[stat] ?? 0);
    if (total > 0) deeds[stat] = total;
  }
  return Object.keys(deeds).length > 0 ? deeds : undefined;
}

/** Le type de bataillon dont ce vétéran est issu (undefined si ce héros n'est pas un vétéran). */
export function veteranUnit(content: GameContent, heroId: HeroId): TroopTypeDef | undefined {
  return Object.values(content.troopTypes).find((type) => type.veterans.includes(heroId));
}

/**
 * Ce qu'un héros né de ce bataillon garde de lui : `rules.veteranLegacy` points dans la caractéristique où il a
 * le plus servi. À égalité (ou sans vécu), celle où son type est le meilleur.
 */
export function troopLegacy(content: GameContent, type: TroopTypeDef, deeds?: TroopState["deeds"]): { stat: Stat; points: number } {
  const served = (stat: Stat) => deeds?.[stat] ?? 0;
  const stat = STATS.reduce((best, s) => {
    if (served(s) !== served(best)) return served(s) > served(best) ? s : best;
    return type.stats[s] > type.stats[best] ? s : best;
  });
  const points = content.rules.veteranLegacy;
  return { stat, points: Number.isFinite(points) && points > 0 ? Math.floor(points) : 0 };
}

// ---------------------------------------------------------------------------------------------------
// Recrutement et limites
// ---------------------------------------------------------------------------------------------------

/** Limite actuelle du nombre de bataillons d'un type (sa limite de départ si l'état n'en dit rien ; 0 si type inconnu). */
export function troopCap(content: GameContent, state: GameState, typeId: TroopTypeId): number {
  const type = lookup(content.troopTypes, typeId);
  if (!type) return 0;
  const cap = lookup(state.troopCaps, typeId);
  return cap !== undefined && Number.isFinite(cap) ? Math.min(type.maxCap, Math.max(type.startCap, Math.floor(cap))) : type.startCap;
}

/** null si le recrutement est permis, sinon la raison (type inconnu, limite du type, camp plein, or). */
export function checkRecruit(content: GameContent, state: GameState, typeId: TroopTypeId): RecruitError | null {
  const type = lookup(content.troopTypes, typeId);
  if (!type) return "unknown_type";
  if (!isTroopUnlocked(content, state, typeId)) return "locked";
  if (troopsOfType(state, typeId).length >= troopCap(content, state, typeId)) return "cap_reached";
  if (state.troops.length >= content.rules.maxTroopsTotal) return "camp_full";
  if (state.gold < type.cost) return "not_enough_gold";
  return null;
}

export type RecruitResult = { ok: true; state: GameState; troop: TroopState } | { ok: false; error: RecruitError };

/** Recrute un bataillon COMPLET (niveau 1) contre `cost` pièces. On ne complète jamais un bataillon par achat. */
export function recruitTroop(content: GameContent, state: GameState, typeId: TroopTypeId): RecruitResult {
  const error = checkRecruit(content, state, typeId);
  if (error) return { ok: false, error };
  const type: TroopTypeDef = content.troopTypes[typeId];
  const troop: TroopState = { id: `t${state.nextTroopSeq}`, typeId, count: type.size, level: 1, xp: 0 };
  return {
    ok: true,
    state: { ...state, gold: state.gold - type.cost, troops: [...state.troops, troop], nextTroopSeq: state.nextTroopSeq + 1 },
    troop,
  };
}

/**
 * Prix du prochain agrandissement de la limite d'un type :
 * capUpgradeCost × (limite actuelle − limite de départ + 1). null si type inconnu ou limite maximale atteinte.
 */
export function capUpgradePrice(content: GameContent, state: GameState, typeId: TroopTypeId): number | null {
  const type = lookup(content.troopTypes, typeId);
  if (!type) return null;
  const cap = troopCap(content, state, typeId);
  if (cap >= type.maxCap) return null;
  return content.rules.capUpgradeCost * (cap - type.startCap + 1);
}

/** null si l'agrandissement est permis, sinon la raison. */
export function checkUpgradeCap(content: GameContent, state: GameState, typeId: TroopTypeId): CapUpgradeError | null {
  if (!lookup(content.troopTypes, typeId)) return "unknown_type";
  if (!isTroopUnlocked(content, state, typeId)) return "locked";
  const price = capUpgradePrice(content, state, typeId);
  if (price === null) return "cap_max";
  if (state.gold < price) return "not_enough_gold";
  return null;
}

export type CapUpgradeResult = { ok: true; state: GameState; cap: number; price: number } | { ok: false; error: CapUpgradeError };

/** Agrandit de 1 la limite d'un type, contre de l'or, jusqu'à `maxCap`. */
export function upgradeTroopCap(content: GameContent, state: GameState, typeId: TroopTypeId): CapUpgradeResult {
  const error = checkUpgradeCap(content, state, typeId);
  const price = capUpgradePrice(content, state, typeId);
  if (error || price === null) return { ok: false, error: error ?? "cap_max" };
  const cap = troopCap(content, state, typeId) + 1;
  return {
    ok: true,
    state: { ...state, gold: state.gold - price, troopCaps: { ...state.troopCaps, [typeId]: cap } },
    cap,
    price,
  };
}

// ---------------------------------------------------------------------------------------------------
// Fusion de renfort
// ---------------------------------------------------------------------------------------------------

/**
 * null si la fusion de renfort est permise : deux bataillons DIFFÉRENTS, du même type, tous deux au camp,
 * et pas tous deux complets.
 */
export function checkMerge(content: GameContent, state: GameState, aId: string, bId: string): MergeError | null {
  const a = findTroop(state, aId);
  const b = findTroop(state, bId);
  if (!a || !b) return "unknown_troop";
  if (aId === bId) return "same_troop";
  if (a.typeId !== b.typeId) return "different_types";
  if (isTroopBusy(state, aId) || isTroopBusy(state, bId)) return "troop_busy";
  const type = lookup(content.troopTypes, a.typeId);
  if (!type) return "unknown_troop";
  if (a.count >= type.size && b.count >= type.size) return "both_full";
  return null;
}

/**
 * Bataillon que donnerait la fusion de `b` dans `a` (aperçu pour l'écran), ou null si elle est refusée.
 * Effectif = min(effectif complet, a + b) ; XP cumulée = moyenne pondérée par les effectifs, arrondie
 * au supérieur, reconvertie en niveau + XP ; vécus additionnés. Le résultat garde l'id de `a`.
 */
export function mergePreview(content: GameContent, state: GameState, aId: string, bId: string): TroopState | null {
  if (checkMerge(content, state, aId, bId) !== null) return null;
  const a = findTroop(state, aId);
  const b = findTroop(state, bId);
  const type = a ? lookup(content.troopTypes, a.typeId) : undefined;
  if (!a || !b || !type) return null;
  const men = a.count + b.count;
  const totalXp = men > 0 ? Math.ceil((troopTotalXp(content, a) * a.count + troopTotalXp(content, b) * b.count) / men) : 0;
  const deeds = sumDeeds(a.deeds, b.deeds);
  const fresh: TroopState = { id: a.id, typeId: a.typeId, count: Math.min(type.size, men), level: 1, xp: 0, ...(deeds && { deeds }) };
  return addTroopXp(content, fresh, totalXp);
}

export type MergeResult = { ok: true; state: GameState; troop: TroopState } | { ok: false; error: MergeError };

/** Fusion de renfort : `a` reçoit les effectifs de `b` (dans la limite d'un bataillon complet), `b` disparaît. */
export function mergeTroops(content: GameContent, state: GameState, aId: string, bId: string): MergeResult {
  const error = checkMerge(content, state, aId, bId);
  const merged = mergePreview(content, state, aId, bId);
  if (error || !merged) return { ok: false, error: error ?? "unknown_troop" };
  return {
    ok: true,
    state: { ...state, troops: state.troops.filter((t) => t.id !== bId).map((t) => (t.id === aId ? merged : t)) },
    troop: merged,
  };
}
