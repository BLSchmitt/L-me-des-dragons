// ============================================================================
// Types du jeu — AUCUN import (ni React Native, ni src/data).
// Deux familles strictement séparées :
//   1. CONTENU STATIQUE (…Def, GameContent) : écrit à la main dans src/data, jamais sauvegardé.
//   2. ÉTAT SAUVEGARDÉ (GameState, …State, MissionInstance) : uniquement des faits.
// Tout le reste (héros occupé, mission verrouillée, chronique révélée, puissance, chance) est DÉRIVÉ.
// ============================================================================

// ---------- Identifiants (alias lisibles ; l'intégrité est garantie par validateContent) ----------
export type HeroId = string;
export type ItemId = string;
export type MissionId = string;
export type ChronicleId = string;
export type OptionId = string;
export type FlagKey = string;
export type TroopTypeId = string;
export type TraitId = string;
export type AbilityId = string;
export type ConsumableId = string;
export type SceneId = string;

export type EquipmentSlot = "weapon" | "armor" | "trinket";
export const EQUIPMENT_SLOTS: readonly EquipmentSlot[] = ["weapon", "armor", "trinket"];

/** Rareté d'un objet ou d'un coffre, de la plus courante à la plus précieuse. */
export type Rarity = "vert" | "bleu" | "violet" | "or";
export const RARITIES: readonly Rarity[] = ["vert", "bleu", "violet", "or"];

// ---------- Traçabilité vis-à-vis du livre ----------
/** `livre` = page du manuscrit ; `invente` = ce qui est inventé et pourquoi (à valider par l'auteur). */
export type Origin = { livre: number } | { invente: string };

// ---------- Conditions (évaluées sur l'état sauvegardé seul) ----------
// Pas de condition « mission refusée » : refuser n'est jamais définitif et ne débloque rien.
export type Condition =
  | { type: "missionSucceeded"; missionId: MissionId; atLeast?: number }
  | { type: "flag"; key: FlagKey; equals?: string }
  | { type: "heroLevel"; heroId: HeroId; atLeast: number }
  | { type: "all"; of: Condition[] }
  | { type: "any"; of: Condition[] }
  | { type: "not"; of: Condition };

// ---------- Effets (appliqués quand une issue se réalise) ----------
export type Effect =
  | { type: "setFlag"; key: FlagKey; value: string }
  | { type: "giveItem"; itemId: ItemId }
  | { type: "giveGold"; amount: number };

// ---------- Contenu statique ----------

/** Règles d'équilibrage : elles vivent dans le contenu (src/data/balance.ts), jamais dans le moteur. */
export interface GameRules {
  /** Puissance gagnée à chaque niveau au-delà du premier. */
  powerPerLevel: number;
  /** Niveau maximal ; une fois atteint, l'XP ne monte plus (elle reste à 0). */
  maxLevel: number;
  /** XP requise pour quitter le niveau n = xpPerLevel × n. */
  xpPerLevel: number;
  /** XP d'un échec = floor(xp de la mission / failureXpDivisor). */
  failureXpDivisor: number;
  /** Bornes de la chance de réussite (0 à 1). */
  minChance: number;
  maxChance: number;

  // ----- Lot « Équipes » -----
  /** Or commun d'une partie neuve. */
  startingGold: number;
  /** Échec : chaque héros présent perd ceil(heroHpLossOnFailure × maxHp) points de vie. */
  heroHpLossOnFailure: number;
  /** Récupération en temps réel : heroHpRegenPerMinute × maxHp points de vie par minute. */
  heroHpRegenPerMinute: number;
  /** Un héros est « blessé » (il ne peut pas partir) sous heroMinHpToStart × maxHp. */
  heroMinHpToStart: number;
  /** Puissance gagnée par un bataillon à chaque niveau au-delà du premier. */
  troopPowerPerLevel: number;
  /** Nombre maximal de bataillons, tous types confondus. */
  maxTroopsTotal: number;
  /** Agrandir la limite d'un type coûte capUpgradeCost × (limite actuelle − limite de départ + 1). */
  capUpgradeCost: number;
  /** XP d'un bataillon présent = floor(XP de la mission × troopXpShare). */
  troopXpShare: number;
  /** Niveau maximal d'un bataillon (XP requise par niveau : xpPerLevel, comme les héros). */
  troopMaxLevel: number;
  /** Part de l'effectif perdue à la collecte : réussite / échec. */
  troopLossOnSuccess: number;
  troopLossOnFailure: number;
  /** Un bataillon expérimenté perd moins : taux × max(troopLossMinFactor, 1 − troopLossReductionPerLevel × (niveau − 1)). */
  troopLossReductionPerLevel: number;
  troopLossMinFactor: number;
  /** Durée minimale (secondes) d'une mission raccourcie par un consommable. */
  minBoostedDurationSec: number;

  // ----- Coffres -----
  /** Or à partir duquel un coffre monte à chaque rareté (en dessous de `bleu` : vert). */
  chestGold: Record<Exclude<Rarity, "vert">, number>;
}

export interface ItemDef {
  id: ItemId;
  name: string;
  slot: EquipmentSlot;
  powerBonus: number;
  /** Donne sa couleur à l'objet et au coffre qui le contient. */
  rarity: Rarity;
  description: string;
  /** Objet exclusif : seul ce héros peut l'équiper. Absent = tout le monde. */
  exclusiveTo?: HeroId;
  origin: Origin;
}

export interface HeroDef {
  id: HeroId;
  name: string;
  title: string;
  basePower: number;
  /** Points de vie maximaux (entier > 0). Un héros ne meurt jamais : à 0 il est seulement blessé. */
  maxHp: number;
  /** Capacités du héros (clés de `GameContent.abilities`), évaluées quand il part en mission. */
  abilities: AbilityId[];
  /**
   * Ce que le héros porte dans une partie neuve. Chaque objet cité ici entre aussi dans l'inventaire
   * commun de départ (un exemplaire par héros qui le porte).
   */
  startingEquipment: Partial<Record<EquipmentSlot, ItemId>>;
  origin: Origin;
}

/** Caractéristique d'un affrontement (« En grand nombre », « Solides »…) : les capacités y répondent. */
export interface TraitDef {
  id: TraitId;
  name: string;
  description: string;
  origin: Origin;
}

export type AbilityEffect =
  /** La mission a cette caractéristique. */
  | { type: "vsTrait"; trait: TraitId; power: number }
  /** Par bataillon présent dans l'équipe. */
  | { type: "perTroop"; power: number }
  /** Ce héros est dans l'équipe. */
  | { type: "withHero"; heroId: HeroId; power: number };

/** Capacité d'un héros ou d'un type de bataillon : un bonus de puissance sous condition. */
export interface AbilityDef {
  id: AbilityId;
  name: string;
  description: string;
  effect: AbilityEffect;
  origin: Origin;
}

/** Type de bataillon (troupe auxiliaire) : ce qu'on recrute au camp. */
export interface TroopTypeDef {
  id: TroopTypeId;
  /** « Archers-chasseurs » */
  name: string;
  /** « archer » (pour « 7 archers ») */
  unitName: string;
  /** Prix d'un bataillon complet, en or. */
  cost: number;
  /** Effectif d'un bataillon neuf. */
  size: number;
  /** Puissance à effectif complet, niveau 1. */
  power: number;
  /** Limite de départ du nombre de bataillons de ce type. */
  startCap: number;
  /** Limite après tous les agrandissements. */
  maxCap: number;
  abilities: AbilityId[];
  emblem: string;
  origin: Origin;
}

export type ConsumableEffect =
  /** Durée de la mission × factor. */
  | { type: "duration"; factor: number }
  /** Puissance de l'équipe + amount. */
  | { type: "power"; amount: number }
  /** + perHero par héros de l'équipe qui porte une arme. */
  | { type: "weapons"; perHero: number }
  /** Pertes des bataillons × factor. */
  | { type: "troopLosses"; factor: number };

/** Consommable : acheté au camp, ajouté à une mission, consommé au lancement. */
export interface ConsumableDef {
  id: ConsumableId;
  name: string;
  description: string;
  cost: number;
  effect: ConsumableEffect;
  emblem: string;
  origin: Origin;
}

/** Décor d'une mission (l'image est choisie par l'écran d'après l'id). */
export interface SceneDef {
  id: SceneId;
  name: string;
  origin: Origin;
}

export type ChronicleCategory = "lieu" | "personnage" | "culte" | "magie";
export const CHRONICLE_CATEGORIES: readonly ChronicleCategory[] = ["lieu", "personnage", "culte", "magie"];

/**
 * Entrée de l'écran Histoire. Lieux et chroniques sont UNE seule entité :
 * un lieu est une chronique de catégorie « lieu » (c'est elle que désigne `MissionDef.locationId`).
 */
export interface ChronicleDef {
  id: ChronicleId;
  category: ChronicleCategory;
  title: string;
  /** Paragraphes séparés par une ligne vide. */
  text: string;
  /** Indice affiché tant que la chronique est verrouillée. */
  hint?: string;
  /** Absent = lisible dès le départ. */
  revealedWhen?: Condition;
  origin: Origin;
}

export interface ChoiceOptionDef {
  id: OptionId;
  label: string;
  /**
   * true = « Ne pas faire cette mission » : aucun héros envoyé, compteur de refus + 1, une ligne au
   * journal, et c'est tout (la mission reste disponible, rien ne se débloque, aucun effet).
   */
  decline?: boolean;
  /** Ajouté à la difficulté de la mission (défaut 0 ; interdit si decline). */
  difficultyModifier?: number;
  /** Drapeaux posés au SUCCÈS de la mission lancée avec cette option (interdits si decline). */
  effects?: Effect[];
  /** Texte de résultat propre à l'option (succès, ou message de refus si decline). */
  resultText?: string;
  /** À renseigner quand l'option elle-même est inventée. Absent = origine de la mission. */
  origin?: Origin;
}

export interface ChoiceDef {
  prompt: string;
  options: ChoiceOptionDef[];
}

export type MissionKind = "contrat" | "histoire";

export interface MissionDef {
  id: MissionId;
  /**
   * contrat = répétable, plusieurs équipes peuvent le mener en parallèle ;
   * histoire = une seule instance à la fois, close à sa première réussite (un échec se retente).
   */
  kind: MissionKind;
  name: string;
  description: string;
  /** Chronique de catégorie « lieu » où se passe la mission (facultatif). */
  locationId?: ChronicleId;
  /** Entier > 0. */
  durationSec: number;
  difficulty: number;
  xpReward: number;
  goldReward: number;
  /** Donné à la première réussite si l'équipe ne le possède pas encore (jamais de doublon). */
  itemReward?: ItemId;
  /** Héros imposé (missions d'histoire) : il doit être dans l'équipe. Absent = n'importe quel héros libre. */
  requiredHeroId?: HeroId;
  /** Nombre d'emplacements de héros (au moins 1). */
  heroSlots: number;
  /** Nombre d'emplacements de bataillons (0 = aucun bataillon admis). */
  troopSlots: number;
  /** Nombre d'emplacements de consommables. */
  consumableSlots: number;
  /** Caractéristiques de l'affrontement (clés de `GameContent.traits`). */
  traits: TraitId[];
  /** Décor (clé de `GameContent.scenes`). */
  scene: SceneId;
  /** Condition d'accès. Absent = disponible (sous réserve du chaînage de l'arc). */
  requires?: Condition;
  choice?: ChoiceDef;
  /** Narration avant la mission (obligatoire pour kind "histoire"). */
  intro?: string;
  successText?: string;
  failureText?: string;
  /** Effets appliqués à chaque succès, avant ceux de l'option choisie. */
  onSuccess?: Effect[];
  origin: Origin;
}

/** Arc narratif d'un protagoniste : suite ORDONNÉE de missions d'histoire (étape n ouverte = étape n − 1 RÉUSSIE). */
export interface ArcDef {
  id: string;
  title: string;
  heroId: HeroId;
  missionIds: MissionId[];
  origin: Origin;
}

export interface GameContent {
  rules: GameRules;
  heroes: Record<HeroId, HeroDef>;
  items: Record<ItemId, ItemDef>;
  chronicles: Record<ChronicleId, ChronicleDef>;
  missions: Record<MissionId, MissionDef>;
  arcs: ArcDef[];
  traits: Record<TraitId, TraitDef>;
  abilities: Record<AbilityId, AbilityDef>;
  troopTypes: Record<TroopTypeId, TroopTypeDef>;
  consumables: Record<ConsumableId, ConsumableDef>;
  scenes: Record<SceneId, SceneDef>;
}

// ---------- État sauvegardé ----------
export interface HeroState {
  level: number;
  xp: number;
  /**
   * Chaque objet équipé est dans SON emplacement, existe en assez d'exemplaires dans l'inventaire
   * commun, et n'est pas réservé à un autre héros.
   */
  equipped: Partial<Record<EquipmentSlot, ItemId>>;
  /** Points de vie à l'instant `hpAt` (la valeur courante est DÉRIVÉE : voir `heroHp`). */
  hp: number;
  /** Instant (ms) à partir duquel la récupération court (fin de mission tant que le héros est en route). */
  hpAt: number;
}

/** Un bataillon. Son effectif est aussi ses points de vie collectifs : à 0 il disparaît de l'état. */
export interface TroopState {
  /** « t1 », « t2 »… (voir `GameState.nextTroopSeq`). */
  id: string;
  typeId: TroopTypeId;
  count: number;
  level: number;
  xp: number;
}

export type InstanceStatus = "in_progress" | "ready";

/** Mission en vol. La liste `GameState.missions` ne contient QUE des instances actives. */
export interface MissionInstance {
  id: string;
  missionId: MissionId;
  /** Chef de mission = premier héros de `heroIds` (conservé pour compatibilité). */
  heroId: HeroId;
  /** Tous les héros de l'équipe, chef en premier, sans doublon. */
  heroIds: HeroId[];
  /** Bataillons de l'équipe (ids de `GameState.troops`). */
  troopIds: string[];
  /** Consommables utilisés (déjà retirés du stock au lancement). */
  consumableIds: ConsumableId[];
  optionId: OptionId | null;
  startTime: number;
  endTime: number;
  status: InstanceStatus;
  /** Issue tirée AU LANCEMENT. */
  willSucceed: boolean;
}

/** Équipe envoyée en mission. */
export interface Party {
  /** Chef en premier. */
  heroIds: HeroId[];
  troopIds?: string[];
  consumableIds?: ConsumableId[];
}

/** Une chaîne = un héros seul, sans bataillon ni consommable. */
export type PartyInput = HeroId | Party;

export interface MissionStats {
  successes: number;
  failures: number;
  declines: number;
}

export interface JournalEntry {
  at: number;
  missionId: MissionId;
  heroId: HeroId | null;
  optionId: OptionId | null;
  outcome: "success" | "failure" | "declined";
}

export interface GameState {
  heroes: Record<HeroId, HeroState>;
  missions: MissionInstance[];
  stats: Record<MissionId, MissionStats>;
  flags: Record<FlagKey, string>;
  journal: JournalEntry[];
  nextInstanceSeq: number;
  /** Or commun. */
  gold: number;
  /** Inventaire commun : exemplaires possédés (équipés compris). Seuls les nombres ≥ 1 sont écrits. */
  inventory: Record<ItemId, number>;
  /** Stock de consommables. Seuls les nombres ≥ 1 sont écrits. */
  consumables: Record<ConsumableId, number>;
  troops: TroopState[];
  /** Limite actuelle du nombre de bataillons, pour chaque type du contenu. */
  troopCaps: Record<TroopTypeId, number>;
  nextTroopSeq: number;
}

/** Enveloppe écrite dans le stockage. `savedAt` sert de « dernière heure vue » au chargement. */
export interface SaveFile {
  version: 3;
  savedAt: number;
  state: GameState;
}

// ---------- Vues dérivées et résultats ----------
/** État DÉRIVÉ d'une mission du contenu : locked | available | active (histoire en vol) | done (histoire réussie). */
export type MissionStatus = "locked" | "available" | "active" | "done";

/** Ce qu'un héros fait en ce moment : « Disponible » / « En mission » / « De retour ». */
export type HeroStatus = "available" | "in_mission" | "returned";

export interface Unlocks {
  missionIds: MissionId[];
  chronicleIds: ChronicleId[];
}

/** Ce qu'une collecte a fait à un héros de l'équipe. */
export interface HeroMissionResult {
  heroId: HeroId;
  xpGained: number;
  levelBefore: number;
  xpBefore: number;
  levelAfter: number;
  xpAfter: number;
  leveledUp: boolean;
  /** Points de vie perdus (0 en cas de réussite) et points de vie restants juste après la collecte. */
  hpLost: number;
  hpAfter: number;
}

/** Ce qu'une collecte a fait à un bataillon de l'équipe. */
export interface TroopMissionResult {
  troopId: string;
  typeId: TroopTypeId;
  xpGained: number;
  levelBefore: number;
  levelAfter: number;
  countBefore: number;
  losses: number;
  countAfter: number;
  /** Effectif tombé à 0 : le bataillon a été retiré de l'état. */
  disbanded: boolean;
}

/** Les champs « simples » (heroId, xpGained, niveaux…) décrivent le CHEF de mission. */
export interface MissionResult {
  missionId: MissionId;
  heroId: HeroId;
  optionId: OptionId | null;
  success: boolean;
  /** XP accordée par la mission (au niveau maximum elle n'est pas comptée : voir levelAfter / xpAfter). */
  xpGained: number;
  goldGained: number;
  /** Objets réellement ajoutés à l'inventaire par cette collecte. */
  itemsGained: ItemId[];
  /** Récompense d'objet non donnée car déjà possédée (pour afficher « déjà obtenu »). */
  duplicateItem: ItemId | null;
  leveledUp: boolean;
  /** Niveau et XP du héros juste avant et juste après la collecte (pour animer la barre d'XP). */
  levelBefore: number;
  xpBefore: number;
  levelAfter: number;
  xpAfter: number;
  text: string | null;
  /** Ce que cette collecte vient de débloquer (différence avant / après). */
  unlocked: Unlocks;
  /** Tous les héros de l'équipe, chef en premier. */
  heroes: HeroMissionResult[];
  /** Les bataillons de l'équipe. */
  troops: TroopMissionResult[];
  /** Les consommables utilisés pour cette mission. */
  consumableIds: ConsumableId[];
}

export type StartError =
  | "unknown_mission"
  | "unknown_hero"
  | "locked"
  | "done"
  | "already_active"
  | "wrong_hero"
  | "hero_busy"
  | "choice_required"
  | "unknown_option"
  | "option_declines"
  | "no_hero"
  | "too_many_heroes"
  | "too_many_troops"
  | "too_many_consumables"
  | "duplicate_member"
  | "hero_wounded"
  | "unknown_troop"
  | "troop_busy"
  | "unknown_consumable"
  | "consumable_missing";

export type EquipError = "unknown_hero" | "unknown_item" | "already_equipped" | "exclusive" | "none_free";

export type RecruitError = "unknown_type" | "cap_reached" | "camp_full" | "not_enough_gold";

export type CapUpgradeError = "unknown_type" | "cap_max" | "not_enough_gold";

export type MergeError = "unknown_troop" | "same_troop" | "different_types" | "troop_busy" | "both_full";

export type BuyError = "unknown_consumable" | "not_enough_gold";
