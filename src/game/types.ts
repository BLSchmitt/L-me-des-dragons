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
export type FoeId = string;
export type PathId = string;
export type OathId = string;
export type SkinId = string;

export type EquipmentSlot = "weapon" | "armor" | "trinket";
export const EQUIPMENT_SLOTS: readonly EquipmentSlot[] = ["weapon", "armor", "trinket"];

/** Rareté d'un objet ou d'un coffre, de la plus courante à la plus précieuse. */
export type Rarity = "vert" | "bleu" | "violet" | "or";
export const RARITIES: readonly Rarity[] = ["vert", "bleu", "violet", "or"];

// ---------- Caractéristiques ----------
/** Les quatre caractéristiques d'un héros. Chaque mission (ou chaque approche) en demande une ou deux. */
export type Stat = "force" | "agilite" | "magie" | "meneur";
export const STATS: readonly Stat[] = ["force", "agilite", "magie", "meneur"];
export type Stats = Record<Stat, number>;

/**
 * Seconde caractéristique demandée, et sa part (0,2 à 0,5). La principale compte pour le reste :
 * { stat: "agilite", share: 0.3 } avec une mission de Force = 70 % Force, 30 % Agilité.
 */
export interface SecondStat {
  stat: Stat;
  share: number;
}

// ---------- Traçabilité vis-à-vis du livre ----------
/** `livre` = page du manuscrit ; `invente` = ce qui est inventé et pourquoi (à valider par l'auteur). */
export type Origin = { livre: number } | { invente: string };

// ---------- Conditions (évaluées sur l'état sauvegardé seul) ----------
// Pas de condition « mission refusée » : refuser n'est jamais définitif et ne débloque rien.
export type Condition =
  | { type: "missionSucceeded"; missionId: MissionId; atLeast?: number }
  | { type: "flag"; key: FlagKey; equals?: string }
  | { type: "heroLevel"; heroId: HeroId; atLeast: number }
  /** Le héros fait partie de l'équipe du joueur. */
  | { type: "heroOwned"; heroId: HeroId }
  /** La voie dominante de ce héros est celle-ci (au rang `rank` au moins ; défaut 1). Voir `HeroPathDef`. */
  | { type: "heroPath"; heroId: HeroId; pathId: PathId; rank?: number }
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
  /** Un point de Meneur du meilleur meneur de l'équipe augmente la puissance des bataillons de cette part (0,04 = +4 %). */
  leadershipPerPoint: number;
  /** Niveau maximal ; une fois atteint, l'XP ne monte plus (elle reste à 0). */
  maxLevel: number;
  /** XP requise pour quitter le niveau n = xpPerLevel × n + xpRise × n(n − 1)/2. */
  xpPerLevel: number;
  /** Rend les hauts niveaux plus chers : ce que chaque niveau ajoute à l'écart entre deux paliers. Absent = 0. */
  xpRise?: number;
  /** XP d'un échec = floor(xp de la mission / failureXpDivisor). */
  failureXpDivisor: number;
  /** Rencontre : or reçu pour chaque point d'XP que plus aucun héros ne peut recevoir (équipe au niveau maximal). Absent = 0. */
  goldPerExtraXp?: number;
  /** Bornes de la chance de réussite (0 à 1). */
  minChance: number;
  maxChance: number;

  // ----- Lot « Équipes » -----
  /** Or commun d'une partie neuve. */
  startingGold: number;
  /** Échec : chaque héros présent perd ceil(heroHpLossOnFailure × maxHp × facteurs) points de vie. */
  heroHpLossOnFailure: number;
  /** Réussite : même calcul, en moins grave (0 = une réussite ne coûte rien). */
  heroHpLossOnSuccess: number;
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
  /** Niveau maximal d'un bataillon. */
  troopMaxLevel: number;
  /** XP requise pour qu'un bataillon quitte le niveau n = troopXpPerLevel × n + troopXpRise × n(n − 1)/2. */
  troopXpPerLevel: number;
  troopXpRise: number;
  /** Un bataillon devient un héros à partir de ce niveau (≤ troopMaxLevel). */
  troopHeroLevel: number;
  /** Niveau le plus bas auquel arrive un héros né d'un bataillon. */
  veteranMinLevel: number;
  /** Points qu'il garde dans la caractéristique où son bataillon a le plus servi. */
  veteranLegacy: number;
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
  /** Points ajoutés aux caractéristiques de celui qui le porte (0 ou absent = rien). */
  stats: Partial<Stats>;
  /** Donne sa couleur à l'objet et au coffre qui le contient. */
  rarity: Rarity;
  description: string;
  /** Objet exclusif : seul ce héros peut l'équiper. Absent = tout le monde. */
  exclusiveTo?: HeroId;
  origin: Origin;
}

/** Capacité d'un héros, acquise en atteignant un niveau. */
export interface HeroAbility {
  abilityId: AbilityId;
  /** Niveau du héros à partir duquel elle s'applique (1 = dès le début). */
  level: number;
}

/**
 * depart = on peut commencer la partie avec lui ; bientot = protagoniste annoncé, pas encore jouable ;
 * compagnon = il se rencontre en mission (voir `EncounterDef`) ;
 * veteran = le survivant d'un bataillon devenu héros (voir `TroopTypeDef.veterans`).
 */
export type HeroRole = "depart" | "bientot" | "compagnon" | "veteran";

/** Ce qu'un rang de voie apporte, pour toujours. */
export interface PathRankDef {
  /** Points ajoutés (ou retirés, si négatifs) aux caractéristiques. */
  bonus: Partial<Stats>;
  /** Capacité gagnée à ce rang, seulement tant que la voie est dominante. */
  abilityId?: AbilityId;
}

/**
 * Une voie d'un héros principal : ce qu'il devient selon les serments prononcés dans son histoire.
 * Chaque serment (`OathDef`) ajoute UN rang à une voie. La voie dominante est celle qui a le plus de rangs
 * (à égalité, celle du dernier serment) : elle seule donne son titre, sa croissance, ses capacités et son
 * apparence. Les `bonus` de TOUS les rangs acquis comptent : trois serments dans la même voie font un
 * spécialiste, des serments partagés font un hybride.
 */
export interface HeroPathDef {
  id: PathId;
  name: string;
  /** Remplace le titre du héros. */
  title: string;
  /** Une ou deux phrases : ce que le héros devient. */
  description: string;
  /** Caractéristique de la voie (pictogramme). */
  stat: Stat;
  /** Remplace `HeroDef.growth` : le héros change vraiment, niveaux déjà gagnés compris. */
  growth: Stats;
  /** Remplace `HeroDef.abilities` (mêmes niveaux). Absent = le héros garde les siennes. */
  abilities?: HeroAbility[];
  /** Rangs 1, 2 et 3, dans l'ordre. */
  ranks: PathRankDef[];
  /** Apparence du portrait (src/art). */
  skin: SkinId;
  origin: Origin;
}

export interface HeroDef {
  id: HeroId;
  name: string;
  title: string;
  role: HeroRole;
  /** Deux ou trois phrases : qui il est (écran de départ, rencontre, fiche du héros). */
  description: string;
  /** Caractéristiques au niveau 1, sans équipement. */
  stats: Stats;
  /** Points gagnés PAR NIVEAU dans chaque caractéristique (décimales permises : le total est arrondi en dessous). */
  growth: Stats;
  /** Points de vie maximaux (entier > 0). Un héros ne meurt jamais : à 0 il est seulement blessé. */
  maxHp: number;
  /** Capacités du héros, dans l'ordre des niveaux qui les débloquent. */
  abilities: HeroAbility[];
  /**
   * Ce que le héros porte en rejoignant l'équipe. Chaque objet cité ici entre alors dans l'inventaire
   * commun (un exemplaire par héros qui le porte).
   */
  startingEquipment: Partial<Record<EquipmentSlot, ItemId>>;
  /** Voies ouvertes par les serments de son histoire (héros principaux). */
  paths?: HeroPathDef[];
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
  /** La mission (ou l'approche choisie) demande cette caractéristique, en premier ou en second. */
  | { type: "onStat"; stat: Stat; power: number }
  /** Toujours. */
  | { type: "always"; power: number }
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
  /** Ce qu'il apporte dans chaque caractéristique, à effectif complet et au niveau 1. */
  stats: Stats;
  /** Condition pour pouvoir en recruter. Absent = dès le départ. */
  requires?: Condition;
  /** Limite de départ du nombre de bataillons de ce type. */
  startCap: number;
  /** Limite après tous les agrandissements. */
  maxCap: number;
  abilities: AbilityId[];
  /** Les survivants possibles : quand un bataillon devient un héros, l'un de ceux qui restent se révèle. */
  veterans: HeroId[];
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
  | { type: "troopLosses"; factor: number }
  /** Points de vie perdus par les héros × factor. */
  | { type: "heroLosses"; factor: number }
  /** Potion : bue au camp par UN héros. Rend `share` × maxHp, peu à peu, en `seconds` secondes. Jamais en mission. */
  | { type: "heal"; share: number; seconds: number };

/** Consommable : acheté au camp. Une potion (`heal`) se boit au camp ; les autres s'ajoutent à une mission, au lancement. */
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

/**
 * L'adversaire (ou l'épreuve) d'une mission : il apparaît dans la scène de fin.
 * creature = un être seul, qui tombe ; groupe = une bande, qui se disperse ;
 * epreuve = une chose à surmonter (tempête, incendie, chantier…), qui se dissipe.
 */
export type FoeKind = "creature" | "groupe" | "epreuve";
export interface FoeDef {
  id: FoeId;
  name: string;
  kind: FoeKind;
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
  /** Présente seulement si cette condition est vraie (ex. : une approche propre à une voie). Absent = toujours. */
  when?: Condition;
  /** Caractéristique demandée par CETTE approche (défaut : celles de la mission, principale et seconde). */
  stat?: Stat;
  /** Seconde caractéristique de cette approche. Sans elle, une approche qui a son `stat` ne demande que lui. */
  second?: SecondStat;
  /** Multiplie les points de vie perdus par les héros (défaut 1) : une approche prudente blesse moins. */
  hpFactor?: number;
  /** Multiplie la durée de la mission (défaut 1). */
  durationFactor?: number;
  /** Récompenses propres à l'approche : chaque champ présent remplace celui de la mission (`itemReward: null` = pas d'objet). */
  rewards?: { xp?: number; gold?: number; itemReward?: ItemId | null };
  /** Drapeaux posés au SUCCÈS de la mission lancée avec cette option (interdits si decline). */
  effects?: Effect[];
  /** Réussites comptées d'un coup (défaut 1) : « deux autels en une nuit » en vaut deux. */
  tally?: number;
  /** Texte de résultat propre à l'option (succès, ou message de refus si decline). */
  resultText?: string;
  /** À renseigner quand l'option elle-même est inventée. Absent = origine de la mission. */
  origin?: Origin;
}

export interface ChoiceDef {
  prompt: string;
  options: ChoiceOptionDef[];
}

// ---------- Rencontres (nouveaux compagnons) ----------
export interface EncounterOptionDef {
  id: OptionId;
  /** Un à trois mots. */
  label: string;
  /** Une ligne : ce que ce choix donne. */
  description: string;
  /** true = le héros rejoint l'équipe ; false = il est perdu pour de bon et l'on reçoit autre chose. */
  recruits: boolean;
  /** Points que ce choix ajoute au compagnon, pour toujours (seulement si `recruits`). */
  bonus?: Partial<Stats>;
  /**
   * XP donnée au héros qui a mené la mission (seulement si `recruits` est faux). S'il est au niveau maximal,
   * elle va au premier héros de l'équipe qui ne l'est pas ; ce que personne ne peut recevoir devient de l'or.
   */
  xp?: number;
  /** Or, objet ou drapeau donné par ce choix. */
  effects?: Effect[];
  /** Ce qui se passe ensuite. */
  resultText: string;
}

/**
 * Rencontre d'un compagnon à la réussite d'une mission. Le joueur choisit UNE option, une seule fois :
 * le choix est définitif (drapeau `rencontre_<heroId>` = id de l'option).
 */
export interface EncounterDef {
  heroId: HeroId;
  text: string;
  /** Niveau du compagnon s'il rejoint l'équipe. */
  level: number;
  /** Au moins une option qui recrute et une qui ne recrute pas. */
  options: EncounterOptionDef[];
  origin: Origin;
}

// ---------- Serments (choix décisifs d'un héros principal) ----------
export interface OathOptionDef {
  id: OptionId;
  /** Un à quatre mots. */
  label: string;
  /** Une ligne, dans la voix du récit : ce que le héros promet. */
  description: string;
  /** Voie qui gagne un rang. */
  pathId: PathId;
  /** Objet, or ou drapeau donné par ce serment. */
  effects?: Effect[];
  /** Ce qui se passe ensuite. */
  resultText: string;
}

/**
 * Serment prononcé à la réussite d'un chapitre. Le joueur choisit UNE option, pour toujours
 * (drapeau `serment_<oathId>` = id de l'option). Le chapitre suivant attend ce choix.
 */
export interface OathDef {
  id: OathId;
  heroId: HeroId;
  title: string;
  /** Le récit à lire avant de choisir (paragraphes séparés par une ligne vide). */
  text: string;
  options: OathOptionDef[];
  origin: Origin;
}

/** Autre version des textes d'une mission, selon ce que le joueur a choisi avant. La première vraie l'emporte. */
export interface MissionVariant {
  when: Condition;
  intro?: string;
  successText?: string;
  failureText?: string;
}

export type MissionKind = "contrat" | "histoire";

export interface MissionDef {
  id: MissionId;
  /**
   * histoire = chapitre de la quête principale ; contrat = mission secondaire.
   * Une mission se fait UNE fois (close à sa première réussite, un échec se retente), sauf `repeatable`.
   */
  kind: MissionKind;
  /** Mission qui se refait à volonté, par plusieurs équipes à la fois (jamais pour kind "histoire"). */
  repeatable?: boolean;
  /** Niveau de la mission (1 à `rules.maxLevel`) : il annonce sa difficulté et la valeur de ses récompenses. */
  level: number;
  /** Caractéristique demandée (la principale). */
  stat: Stat;
  /** Seconde caractéristique demandée. Absent = la principale compte seule. */
  second?: SecondStat;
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
  /** Adversaire ou épreuve (clé de `GameContent.foes`). */
  foe: FoeId;
  /** Condition d'accès. Absent = disponible (sous réserve du chaînage de l'arc). */
  requires?: Condition;
  choice?: ChoiceDef;
  /** Narration avant la mission (obligatoire pour kind "histoire"). */
  intro?: string;
  successText?: string;
  failureText?: string;
  /** Compagnon rencontré à la première réussite. */
  encounter?: EncounterDef;
  /** Serment à prononcer à la première réussite (chapitres d'histoire). */
  oath?: OathDef;
  /** Textes qui changent selon les choix passés. */
  variants?: MissionVariant[];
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
  foes: Record<FoeId, FoeDef>;
}

// ---------- État sauvegardé ----------
// Les champs facultatifs ajoutés après la version 4 (`remedy`, `legacy`, `deeds`) ne changent pas le numéro
// de version : une partie plus ancienne se charge sans rien perdre, ils y sont simplement absents.

/** Potion en cours : `hp` points rendus régulièrement entre `from` et `to` (ms). */
export interface Remedy {
  consumableId: ConsumableId;
  hp: number;
  from: number;
  to: number;
}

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
  /** Potion bue : le héros reste au camp jusqu'à ce qu'elle ait fini, au plus tard quand sa vie est pleine. */
  remedy?: Remedy;
  /** Vétéran : ce qu'il garde de son bataillon. */
  legacy?: { stat: Stat; points: number };
}

/** Un bataillon. Son effectif est aussi ses points de vie collectifs : à 0 il disparaît de l'état. */
export interface TroopState {
  /** « t1 », « t2 »… (voir `GameState.nextTroopSeq`). */
  id: string;
  typeId: TroopTypeId;
  count: number;
  level: number;
  xp: number;
  /** Missions réussies, par caractéristique principale demandée : son vécu, dont hérite le héros qu'il devient. */
  deeds?: Partial<Record<Stat, number>>;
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
  /** Les héros de l'équipe SEULEMENT (les autres héros du contenu n'y sont pas). */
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
  version: 4;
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
  troopTypeIds: TroopTypeId[];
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
  /** Points de vie perdus, et points de vie restants à l'heure du retour (le repos pris depuis s'y ajoute). */
  hpLost: number;
  hpAfter: number;
}

/** Ce qu'une collecte a fait à un bataillon de l'équipe. */
export interface TroopMissionResult {
  troopId: string;
  typeId: TroopTypeId;
  xpGained: number;
  levelBefore: number;
  xpBefore: number;
  levelAfter: number;
  xpAfter: number;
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
  /** Compagnon que cette réussite vient de faire rencontrer : le joueur doit choisir (voir `resolveEncounter`). */
  encounterHeroId: HeroId | null;
  /** Serment que cette réussite vient d'ouvrir : le joueur doit choisir (voir `swearOath`). */
  oathId: OathId | null;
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
  /** Le héros a bu une potion : il attend qu'elle ait fini d'agir. */
  | "hero_healing"
  | "unknown_troop"
  | "troop_busy"
  | "unknown_consumable"
  | "consumable_missing"
  /** Une potion se boit au camp : elle ne s'emporte pas en mission. */
  | "not_for_mission";

export type EquipError = "unknown_hero" | "unknown_item" | "already_equipped" | "exclusive" | "none_free";

export type RecruitError = "unknown_type" | "locked" | "cap_reached" | "camp_full" | "not_enough_gold";

export type EncounterError = "unknown_hero" | "not_met" | "already_decided" | "unknown_option";

export type CapUpgradeError = "unknown_type" | "locked" | "cap_max" | "not_enough_gold";

export type MergeError = "unknown_troop" | "same_troop" | "different_types" | "troop_busy" | "both_full";

export type BuyError = "unknown_consumable" | "not_enough_gold";

export type PromoteError = "unknown_troop" | "troop_busy" | "level_too_low" | "no_veteran_left";

export type HealError = "unknown_hero" | "unknown_potion" | "potion_missing" | "hero_busy" | "already_healing" | "full_health";

export type OathError = "unknown_oath" | "not_reached" | "already_sworn" | "unknown_option";
