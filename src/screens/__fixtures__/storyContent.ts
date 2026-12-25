// CONTENU D'ESSAI des écrans (Missions, fiche de mission, Histoire, objets, « Débloqué », rencontres).
// Volontairement abstrait : les tests qui s'en servent ne dépendent JAMAIS du contenu réel (src/data), qui
// change d'un lot à l'autre. Ce fichier n'est importé que par des tests et par le banc de rendu.
//
// Ce qu'il contient, et pourquoi :
//   - héros : A commence la partie, B et C se rencontrent en mission (`storyTeam` rend une partie où les
//     trois sont dans l'équipe) ; « Le Héros D » est seulement annoncé ;
//   - catégorie « lieu » : une chronique verrouillée DÉCLARÉE AVANT une chronique visible d'emblée
//     (l'écran doit montrer les révélées d'abord), une verrouillée sans indice ;
//   - catégorie « personnage » : une chronique visible d'emblée ; « culte » : aucune (groupe masqué) ;
//     « magie » : une seule, verrouillée (groupe « 0 / 1 ») ;
//   - secondaires de niveaux 1 à 4 : un verrouillé déclaré au milieu, un sans lieu, deux avec objet, un avec
//     approches (caractéristique, durée et coffre changent) et refus, un qui paie une seule pièce, un qui
//     n'en paie aucune, deux rencontres, une mission propre à B ; trois répétables, les autres uniques ;
//   - un arc de trois chapitres pour A : le deuxième ouvre un serment (deux voies), que le troisième attend ;
//     ce troisième chapitre demande deux caractéristiques, a une approche ouverte par une voie et un récit
//     qui change avec elle (`storySworn` rend une partie où il est ouvert) ;
//   - un type de bataillon ouvert dès le départ, un autre qui se débloque ; un vétéran pour chacun ;
//   - trois consommables : l'un donne de la puissance, l'un épargne les héros, le dernier (une potion) se boit au camp.
import { START_FLAG, addHero, newGame, oathFlag } from "../../game/engine";
import type {
  AbilityDef,
  ArcDef,
  ChronicleDef,
  ConsumableDef,
  EncounterDef,
  GameContent,
  GameRules,
  GameState,
  HeroDef,
  HeroPathDef,
  ItemDef,
  MissionDef,
  Stats,
  TraitDef,
  TroopTypeDef,
} from "../../game/types";

const ESSAI = { invente: "contenu d'essai des écrans" } as const;

const NBSP = "\u00A0";

function byId<T extends { id: string }>(defs: readonly T[]): Record<string, T> {
  const table: Record<string, T> = {};
  for (const def of defs) {
    if (Object.prototype.hasOwnProperty.call(table, def.id)) throw new Error(`id en double : ${def.id}`);
    table[def.id] = def;
  }
  return table;
}

const RULES: GameRules = {
  leadershipPerPoint: 0.1,
  maxLevel: 9,
  xpPerLevel: 100,
  failureXpDivisor: 2,
  minChance: 0.05,
  maxChance: 0.95,
  startingGold: 12,
  heroHpLossOnFailure: 0.4,
  heroHpLossOnSuccess: 0.1,
  troopXpPerLevel: 40,
  troopXpRise: 20,
  troopHeroLevel: 6,
  veteranMinLevel: 2,
  veteranLegacy: 3,
  heroHpRegenPerMinute: 0.2,
  heroMinHpToStart: 0.5,
  troopPowerPerLevel: 1,
  maxTroopsTotal: 10,
  capUpgradeCost: 40,
  troopXpShare: 0.5,
  troopMaxLevel: 6,
  troopLossOnSuccess: 0.1,
  troopLossOnFailure: 0.4,
  troopLossReductionPerLevel: 0.1,
  troopLossMinFactor: 0.5,
  minBoostedDurationSec: 5,
  chestGold: { bleu: 12, violet: 25, or: 60 },
};

/** Mission pour un héros seul, sans bataillon ni consommable ni caractéristique. */
const SOLO = { heroSlots: 1, troopSlots: 0, consumableSlots: 0, traits: [], scene: "s_essai", foe: "f_essai" };

const stats = (force: number, agilite: number, magie: number, meneur: number): Stats => ({ force, agilite, magie, meneur });

/** Une voie d'essai : trois rangs, deux points chacun dans sa caractéristique. */
const path = (id: string, name: string, stat: "force" | "magie"): HeroPathDef => ({
  id,
  name,
  title: `Titre de ${name}`,
  description: "Essai.",
  stat,
  growth: stats(1, 0.5, 0, 0),
  ranks: [{ bonus: { [stat]: 2 } }, { bonus: { [stat]: 2 } }, { bonus: { [stat]: 2 } }],
  skin: id,
  origin: ESSAI,
});

/** Un survivant d'essai : il naît d'un bataillon, jamais d'une mission. */
const veteran = (id: string, name: string, of: Stats): HeroDef => ({
  id,
  name,
  title: "Essai",
  role: "veteran",
  description: "Le dernier debout.",
  stats: of,
  growth: stats(1, 1, 0, 0),
  maxHp: 20,
  abilities: [],
  startingEquipment: {},
  origin: ESSAI,
});

const HEROES: HeroDef[] = [
  {
    id: "h_a",
    name: "Héros A",
    title: "Essai A",
    role: "depart",
    description: "Il commence la partie.",
    stats: stats(10, 4, 0, 2),
    growth: stats(1, 0.5, 0, 0),
    maxHp: 20,
    abilities: [
      { abilityId: "cap_nombre", level: 1 },
      { abilityId: "cap_solide", level: 3 },
    ],
    startingEquipment: { weapon: "arme_a" },
    paths: [path("voie_roc", "La voie du roc", "force"), path("voie_vent", "La voie du vent", "magie")],
    origin: ESSAI,
  },
  {
    id: "h_b",
    name: "La Héroïne B",
    title: "Essai B",
    role: "compagnon",
    description: "Elle se rencontre en mission.",
    stats: stats(8, 9, 0, 0),
    growth: stats(0, 1, 0, 0),
    maxHp: 20,
    abilities: [],
    startingEquipment: {},
    origin: ESSAI,
  },
  {
    id: "h_c",
    name: "Le Héros C",
    title: "Essai C",
    role: "compagnon",
    description: "Il se rencontre plus tard.",
    stats: stats(20, 1, 12, 5),
    growth: stats(1, 0, 1, 0),
    maxHp: 20,
    abilities: [],
    startingEquipment: {},
    origin: ESSAI,
  },
  {
    id: "h_d",
    name: "Le Héros D",
    title: "Essai D",
    role: "bientot",
    description: "Il est annoncé, pas encore jouable.",
    stats: stats(5, 5, 5, 5),
    growth: stats(1, 1, 1, 1),
    maxHp: 20,
    abilities: [],
    startingEquipment: {},
    origin: ESSAI,
  },
  veteran("v_epee", "Vétérane des épées", stats(9, 3, 0, 4)),
  veteran("v_arc", "Vétéran des arcs", stats(3, 9, 0, 4)),
];

const ITEMS: ItemDef[] = [
  { id: "arme_a", name: "Arme A", slot: "weapon", stats: { force: 2 }, rarity: "vert", description: "Essai.", exclusiveTo: "h_a", origin: ESSAI },
  { id: "bijou_plaine", name: "Bijou des plaines", slot: "trinket", stats: { force: 3 }, rarity: "vert", description: "Essai.", origin: ESSAI },
  { id: "arme_tour", name: "Lame de la tour", slot: "weapon", stats: { force: 1, agilite: 3 }, rarity: "bleu", description: "Essai.", origin: ESSAI },
];

const TRAITS: TraitDef[] = [
  { id: "nombreux", name: "En grand nombre", description: "Essai.", origin: ESSAI },
  { id: "solides", name: "Solides", description: "Essai.", origin: ESSAI },
];

const ABILITIES: AbilityDef[] = [
  { id: "cap_nombre", name: "Balayage", description: "Essai.", effect: { type: "vsTrait", trait: "nombreux", power: 3 }, origin: ESSAI },
  { id: "cap_solide", name: "Brise-pierre", description: "Essai.", effect: { type: "vsTrait", trait: "solides", power: 4 }, origin: ESSAI },
  { id: "cap_ruse", name: "Ruse", description: "Essai.", effect: { type: "onStat", stat: "agilite", power: 2 }, origin: ESSAI },
];

const TROOP_TYPES: TroopTypeDef[] = [
  { id: "t_epees", name: "Épées d'essai", unitName: "épée", cost: 5, size: 10, stats: stats(4, 1, 0, 0), startCap: 1, maxCap: 3, veterans: ["v_epee"], abilities: [], emblem: "fantassins", origin: ESSAI },
  {
    id: "t_arcs",
    name: "Arcs d'essai",
    unitName: "arc",
    cost: 8,
    size: 10,
    stats: stats(1, 4, 0, 0),
    requires: { type: "missionSucceeded", missionId: "c_tour" },
    startCap: 1,
    maxCap: 3,
    veterans: ["v_arc"],
    abilities: ["cap_ruse"],
    emblem: "archers",
    origin: ESSAI,
  },
];

const CONSUMABLES: ConsumableDef[] = [
  { id: "huile_essai", name: "Huile d'essai", description: "Essai.", cost: 5, effect: { type: "power", amount: 2 }, emblem: "huile", origin: ESSAI },
  { id: "baume_essai", name: "Baume d'essai", description: "Essai.", cost: 5, effect: { type: "heroLosses", factor: 0.5 }, emblem: "robustesse", origin: ESSAI },
  { id: "potion_essai", name: "Potion d'essai", description: "Essai.", cost: 5, effect: { type: "heal", share: 0.5, seconds: 60 }, emblem: "potion", origin: ESSAI },
];

const CHRONICLES: ChronicleDef[] = [
  {
    id: "lieu_plaine",
    category: "lieu",
    title: "La plaine d'essai",
    text: "La plaine s'étend à perte de vue.\n\nOn y croise peu de monde.",
    hint: `Réussis «${NBSP}Le contrat des plaines${NBSP}».`,
    revealedWhen: { type: "missionSucceeded", missionId: "c_plaine" },
    origin: ESSAI,
  },
  {
    id: "lieu_depart",
    category: "lieu",
    title: "Le lieu de départ",
    text: "Premier paragraphe du lieu de départ.\n\nSecond paragraphe du lieu de départ.",
    origin: ESSAI,
  },
  {
    id: "lieu_tour",
    category: "lieu",
    title: "La tour d'essai",
    text: "Une tour se dresse au bord du chemin.",
    hint: `Réussis «${NBSP}Le contrat de la tour${NBSP}».`,
    revealedWhen: { type: "missionSucceeded", missionId: "c_tour" },
    origin: ESSAI,
  },
  {
    id: "lieu_gue",
    category: "lieu",
    title: "Le gué d'essai",
    text: "Un gué permet de traverser la rivière.",
    // Pas d'indice : la ligne verrouillée n'affiche que « ??? ».
    revealedWhen: { type: "missionSucceeded", missionId: "c_gue" },
    origin: ESSAI,
  },
  {
    id: "perso_guide",
    category: "personnage",
    title: "Le guide d'essai",
    text: "Le guide connaît tous les chemins.",
    origin: ESSAI,
  },
  {
    id: "magie_secret",
    category: "magie",
    title: "Le secret d'essai",
    text: "Un secret bien gardé.",
    hint: "Fais progresser le Héros A.",
    revealedWhen: { type: "heroLevel", heroId: "h_a", atLeast: 2 },
    origin: ESSAI,
  },
];

/** Rencontre d'essai : accueillir avec l'un des deux dons, ou renoncer pour de bon et recevoir de l'or. */
function encounter(heroId: string, level: number): EncounterDef {
  return {
    heroId,
    text: "Quelqu'un attend au bord du chemin.",
    level,
    options: [
      { id: "fougue", label: "Fougue", description: "Plus de Force.", recruits: true, bonus: { force: 2 }, resultText: "Vous repartez ensemble." },
      { id: "calme", label: "Calme", description: "Plus de Meneur.", recruits: true, bonus: { meneur: 2 }, resultText: "Vous repartez ensemble." },
      { id: "or", label: "Partir seul", description: "Une bourse.", recruits: false, effects: [{ type: "giveGold", amount: 20 }], resultText: "Vos routes se séparent." },
    ],
    origin: ESSAI,
  };
}

const CONTRACTS: MissionDef[] = [
  {
    id: "c_premier",
    kind: "contrat",
    ...SOLO,
    level: 1,
    stat: "force",
    repeatable: true,
    name: "Le premier contrat",
    description: "Un contrat avec un choix, au lieu de départ.",
    locationId: "lieu_depart",
    durationSec: 30,
    difficulty: 8,
    xpReward: 20,
    goldReward: 5,
    choice: {
      prompt: `Comment t'y prendre${NBSP}?`,
      options: [
        { id: "dur", label: "À la dure", difficultyModifier: 5, durationFactor: 0.5, rewards: { gold: 14 } },
        { id: "doux", label: "En douceur", difficultyModifier: -5, stat: "agilite", durationFactor: 2, rewards: { xp: 25, itemReward: "arme_tour" } },
        { id: "refus", label: "Ne pas faire cette mission", decline: true },
      ],
    },
    origin: ESSAI,
  },
  {
    id: "c_plaine",
    kind: "contrat",
    ...SOLO,
    level: 1,
    stat: "force",
    repeatable: true,
    name: "Le contrat des plaines",
    description: "Un contrat sans choix, qui donne un bijou une fois par héros.",
    locationId: "lieu_plaine",
    durationSec: 45,
    difficulty: 5,
    xpReward: 30,
    goldReward: 8,
    itemReward: "bijou_plaine",
    successText: "La plaine est calme de nouveau.",
    failureText: "Il a fallu rebrousser chemin.",
    origin: ESSAI,
  },
  {
    id: "c_verrou",
    kind: "contrat",
    ...SOLO,
    level: 2,
    stat: "agilite",
    name: "Le contrat verrouillé",
    description: "Déclaré au milieu de la liste, affiché en dernier tant qu'il est verrouillé.",
    locationId: "lieu_tour",
    durationSec: 20,
    difficulty: 6,
    xpReward: 10,
    goldReward: 2,
    requires: { type: "missionSucceeded", missionId: "c_tour" },
    origin: ESSAI,
  },
  {
    id: "c_tour",
    kind: "contrat",
    ...SOLO,
    level: 3,
    stat: "force",
    name: "Le contrat de la tour",
    description: "Un contrat difficile, qui donne une arme et une seule pièce.",
    locationId: "lieu_tour",
    durationSec: 90,
    difficulty: 12,
    xpReward: 60,
    goldReward: 1,
    itemReward: "arme_tour",
    origin: ESSAI,
  },
  {
    id: "c_gue",
    kind: "contrat",
    ...SOLO,
    level: 2,
    stat: "force",
    name: "Le contrat du gué",
    description: "Un contrat sans objet et sans or.",
    locationId: "lieu_gue",
    durationSec: 60,
    difficulty: 9,
    xpReward: 25,
    goldReward: 0,
    origin: ESSAI,
  },
  {
    id: "c_sans_lieu",
    kind: "contrat",
    ...SOLO,
    level: 1,
    stat: "force",
    repeatable: true,
    name: "Le contrat sans lieu",
    description: "Aucun lieu nommé : pas de ligne de lieu.",
    durationSec: 15,
    difficulty: 4,
    xpReward: 10,
    goldReward: 3,
    origin: ESSAI,
  },
  {
    id: "c_rencontre_b",
    kind: "contrat",
    ...SOLO,
    level: 2,
    stat: "agilite",
    name: "La rencontre de B",
    description: "Une mission unique qui fait rencontrer la Héroïne B.",
    durationSec: 40,
    difficulty: 7,
    xpReward: 30,
    goldReward: 5,
    encounter: encounter("h_b", 2),
    origin: ESSAI,
  },
  {
    id: "c_rencontre_c",
    kind: "contrat",
    ...SOLO,
    level: 4,
    stat: "magie",
    name: "La rencontre de C",
    description: "Une mission unique qui fait rencontrer le Héros C.",
    durationSec: 80,
    difficulty: 14,
    xpReward: 70,
    goldReward: 9,
    encounter: encounter("h_c", 3),
    origin: ESSAI,
  },
  {
    id: "c_propre_b",
    kind: "contrat",
    ...SOLO,
    level: 3,
    stat: "agilite",
    requiredHeroId: "h_b",
    name: "Le secret de B",
    description: "Une mission propre à la Héroïne B.",
    durationSec: 40,
    difficulty: 9,
    xpReward: 40,
    goldReward: 6,
    origin: ESSAI,
  },
];

const CHAPTERS: MissionDef[] = [
  {
    id: "h_un",
    kind: "histoire",
    heroSlots: 2,
    troopSlots: 1,
    consumableSlots: 1,
    traits: ["nombreux", "solides"],
    scene: "s_essai", foe: "f_essai",
    level: 1,
    stat: "force",
    requiredHeroId: "h_a",
    name: "Premier chapitre",
    description: "Le début du récit d'essai.",
    durationSec: 20,
    difficulty: 6,
    xpReward: 40,
    goldReward: 10,
    intro: "Le récit commence.",
    successText: "Le premier pas est fait.",
    failureText: "Il faudra revenir.",
    origin: ESSAI,
  },
  {
    id: "h_deux",
    kind: "histoire",
    heroSlots: 2,
    troopSlots: 1,
    consumableSlots: 1,
    traits: ["solides"],
    scene: "s_essai", foe: "f_essai",
    level: 3,
    stat: "force",
    requiredHeroId: "h_a",
    requires: { type: "heroLevel", heroId: "h_a", atLeast: 2 },
    name: "Second chapitre",
    description: "La suite du récit d'essai.",
    durationSec: 30,
    difficulty: 12,
    xpReward: 60,
    goldReward: 15,
    intro: "Le récit continue.",
    successText: "Le deuxième pas est fait.",
    failureText: "Il faudra revenir.",
    oath: {
      id: "essai",
      heroId: "h_a",
      title: "Le serment d'essai",
      text: "Il faut choisir.",
      options: [
        { id: "roc", label: "Tenir", description: "Plus de Force.", pathId: "voie_roc", resultText: "Le roc." },
        { id: "vent", label: "Souffler", description: "Plus de Magie.", pathId: "voie_vent", resultText: "Le vent." },
      ],
      origin: ESSAI,
    },
    origin: ESSAI,
  },
  {
    id: "h_trois",
    kind: "histoire",
    heroSlots: 3,
    troopSlots: 3,
    consumableSlots: 2,
    traits: ["nombreux"],
    scene: "s_essai", foe: "f_essai",
    level: 4,
    stat: "force",
    second: { stat: "agilite", share: 0.3 },
    requiredHeroId: "h_a",
    name: "Dernier chapitre",
    description: "La fin du récit d'essai.",
    durationSec: 60,
    difficulty: 20,
    xpReward: 80,
    goldReward: 20,
    choice: {
      prompt: `Par où passer${NBSP}?`,
      options: [
        { id: "front", label: "De face", hpFactor: 1.3 },
        { id: "ombre", label: "Par l'ombre", stat: "agilite", second: { stat: "force", share: 0.3 }, hpFactor: 0.5, durationFactor: 2 },
        { id: "souffle", label: "Souffler la porte", when: { type: "heroPath", heroId: "h_a", pathId: "voie_vent" }, stat: "magie" },
      ],
    },
    intro: "Le récit se termine.",
    successText: "Le récit s'achève.",
    failureText: "Il faudra revenir.",
    variants: [{ when: { type: "heroPath", heroId: "h_a", pathId: "voie_vent" }, intro: "Le vent se lève, le récit se termine." }],
    origin: ESSAI,
  },
];

const ARCS: ArcDef[] = [{ id: "arc_a", title: "Le récit d'essai", heroId: "h_a", missionIds: ["h_un", "h_deux", "h_trois"], origin: ESSAI }];

/** Le contenu d'essai des écrans. Ne jamais le modifier dans un test (le copier avant). */
export const STORY_FIXTURE: GameContent = {
  rules: RULES,
  heroes: byId(HEROES),
  items: byId(ITEMS),
  chronicles: byId(CHRONICLES),
  missions: byId([...CONTRACTS, ...CHAPTERS]),
  arcs: ARCS,
  traits: byId(TRAITS),
  abilities: byId(ABILITIES),
  troopTypes: byId(TROOP_TYPES),
  consumables: byId(CONSUMABLES),
  foes: { f_essai: { id: "f_essai", name: "Adversaire d'essai", kind: "groupe", origin: ESSAI } },
  scenes: { s_essai: { id: "s_essai", name: "Décor d'essai", origin: ESSAI } },
};

/** Partie commencée avec Héros A, SEUL dans l'équipe : ce que voit un joueur au début. */
export function storyStart(content: GameContent = STORY_FIXTURE): GameState {
  const state = newGame(content);
  return { ...state, flags: { ...state.flags, [START_FLAG]: "h_a" } };
}

/** La même partie avec A, B et C dans l'équipe, tous au niveau 1 (sans don de rencontre). */
export function storyTeam(content: GameContent = STORY_FIXTURE): GameState {
  return ["h_b", "h_c"].reduce((state, heroId) => addHero(content, state, heroId, 0), storyStart(content));
}

/** La même équipe, les deux premiers chapitres réussis et le serment prononcé (`null` : pas encore) : le dernier chapitre est ouvert. */
export function storySworn(optionId: "roc" | "vent" | null, content: GameContent = STORY_FIXTURE): GameState {
  const state = storyTeam(content);
  const done = { successes: 1, failures: 0, declines: 0 };
  return {
    ...state,
    stats: { ...state.stats, h_un: done, h_deux: done },
    heroes: { ...state.heroes, h_a: { ...state.heroes.h_a, level: 2 } },
    flags: optionId === null ? state.flags : { ...state.flags, [oathFlag("essai")]: optionId },
  };
}
