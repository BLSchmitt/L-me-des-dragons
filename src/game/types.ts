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

export type EquipmentSlot = "weapon" | "armor" | "trinket";
export const EQUIPMENT_SLOTS: readonly EquipmentSlot[] = ["weapon", "armor", "trinket"];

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
}

export interface ItemDef {
  id: ItemId;
  name: string;
  slot: EquipmentSlot;
  powerBonus: number;
  description: string;
  origin: Origin;
}

export interface HeroDef {
  id: HeroId;
  name: string;
  title: string;
  basePower: number;
  startingGold: number;
  startingItems: ItemId[];
  startingEquipment: Partial<Record<EquipmentSlot, ItemId>>;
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
   * contrat = répétable, plusieurs héros peuvent le mener en parallèle ;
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
  /** Donné au succès, une seule fois par héros (jamais de doublon). */
  itemReward?: ItemId;
  /** Héros imposé (missions d'histoire). Absent = n'importe quel héros libre. */
  requiredHeroId?: HeroId;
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
}

// ---------- État sauvegardé ----------
export interface HeroState {
  level: number;
  xp: number;
  gold: number;
  /** Sans doublon, uniquement des ids connus du contenu. */
  inventory: ItemId[];
  /** Chaque objet équipé est dans l'inventaire ET dans l'emplacement de son ItemDef. */
  equipped: Partial<Record<EquipmentSlot, ItemId>>;
}

export type InstanceStatus = "in_progress" | "ready";

/** Mission en vol. La liste `GameState.missions` ne contient QUE des instances actives. */
export interface MissionInstance {
  id: string;
  missionId: MissionId;
  heroId: HeroId;
  optionId: OptionId | null;
  startTime: number;
  endTime: number;
  status: InstanceStatus;
  /** Issue tirée AU LANCEMENT. */
  willSucceed: boolean;
}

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
}

/** Enveloppe écrite dans le stockage. `savedAt` sert de « dernière heure vue » au chargement. */
export interface SaveFile {
  version: 2;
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
  | "option_declines";
