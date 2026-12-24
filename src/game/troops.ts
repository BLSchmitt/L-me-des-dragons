// Bataillons (troupes auxiliaires) : recrutement, limites, puissance, expérience, pertes, fusion.
// Fonctions pures et totales : une action interdite renvoie { ok: false, error }, jamais d'exception.
// Aucune règle par identifiant : types de troupes et chiffres viennent de `content`.
import { lookup } from "./lookup";
import { xpForLevel } from "./progression";
import { bestStat } from "./stats";
import { isTroopBusy, isTroopUnlocked } from "./story";
import {
  CapUpgradeError,
  GameContent,
  GameState,
  MergeError,
  RecruitError,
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

/** Caractéristique avec laquelle un bataillon sert : celle qu'on lui demande ; pour une mission de Meneur (ou sans demande), sa meilleure. */
export function troopStat(type: TroopTypeDef, stat?: Stat): Stat {
  return stat === undefined || stat === "meneur" ? bestStat(type.stats) : stat;
}

/**
 * Puissance d'un bataillon dans une caractéristique : round((points du type + troopPowerPerLevel ×
 * (niveau − 1)) × effectif / effectif complet). 0 s'il n'y a aucun point, ou si le type est inconnu.
 */
export function troopPower(content: GameContent, troop: TroopState, stat?: Stat): number {
  const type = lookup(content.troopTypes, troop.typeId);
  if (!type || !(type.size > 0)) return 0;
  const base = type.stats[troopStat(type, stat)];
  if (!(base > 0)) return 0;
  const power = Math.round(((base + content.rules.troopPowerPerLevel * (troop.level - 1)) * troop.count) / type.size);
  return Number.isFinite(power) ? Math.max(1, power) : 1;
}

/**
 * Ajoute de l'XP à un bataillon : mêmes paliers que les héros (`xpForLevel`), jusqu'à
 * `rules.troopMaxLevel` où l'XP reste à 0. Même objet si rien ne change.
 */
export function addTroopXp(content: GameContent, troop: TroopState, amount: number): TroopState {
  const maxLevel = troopMaxLevel(content);
  let level = troop.level;
  let xp = troop.xp + (Number.isFinite(amount) && amount > 0 ? Math.floor(amount) : 0);
  while (level < maxLevel) {
    const needed = xpForLevel(content, level);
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
  for (let level = 1; level < troop.level; level += 1) total += Math.max(0, xpForLevel(content, level));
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
 * au supérieur, reconvertie en niveau + XP. Le résultat garde l'id de `a`.
 */
export function mergePreview(content: GameContent, state: GameState, aId: string, bId: string): TroopState | null {
  if (checkMerge(content, state, aId, bId) !== null) return null;
  const a = findTroop(state, aId);
  const b = findTroop(state, bId);
  const type = a ? lookup(content.troopTypes, a.typeId) : undefined;
  if (!a || !b || !type) return null;
  const men = a.count + b.count;
  const totalXp = men > 0 ? Math.ceil((troopTotalXp(content, a) * a.count + troopTotalXp(content, b) * b.count) / men) : 0;
  const fresh: TroopState = { id: a.id, typeId: a.typeId, count: Math.min(type.size, men), level: 1, xp: 0 };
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
