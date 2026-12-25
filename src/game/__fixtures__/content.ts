// CONTENU D'ESSAI des tests du moteur. Volontairement abstrait et doté de ses PROPRES règles :
// aucun test du moteur ne dépend du contenu réel (src/data) ni de ses valeurs d'équilibrage.
import { addHero } from "../companions";
import { flagIs, giveGold, giveItem, heroLevel, setFlag, succeeded } from "../conditions";
import { newGame } from "../save";
import {
  AbilityDef,
  ArcDef,
  ChronicleDef,
  ConsumableDef,
  FoeDef,
  GameContent,
  GameRules,
  GameState,
  HeroDef,
  ItemDef,
  MissionDef,
  SceneDef,
  TraitDef,
  TroopTypeDef,
} from "../types";

export function byId<T extends { id: string }>(defs: T[]): Record<string, T> {
  const table: Record<string, T> = {};
  for (const def of defs) {
    if (table[def.id]) throw new Error(`id en double : ${def.id}`);
    table[def.id] = def;
  }
  return table;
}

const TEST = { invente: "contenu d'essai des tests" } as const;

/** Règles d'essai : différentes des règles réelles sur tous les points. */
export const TEST_RULES: GameRules = {
  leadershipPerPoint: 0.1,
  maxLevel: 5,
  xpPerLevel: 50,
  failureXpDivisor: 4,
  goldPerExtraXp: 0.5,
  minChance: 0.1,
  maxChance: 0.9,
  startingGold: 12,
  heroHpLossOnFailure: 0.25,
  // Une réussite ne coûte rien ici : c'est la saga d'essai (saga.ts) qui la rend payante.
  heroHpLossOnSuccess: 0,
  heroHpRegenPerMinute: 0.5,
  heroMinHpToStart: 0.4,
  troopPowerPerLevel: 2,
  maxTroopsTotal: 4,
  capUpgradeCost: 10,
  troopXpShare: 0.25,
  troopMaxLevel: 3,
  // Paliers des bataillons : 40 XP, puis 100, puis 180.
  troopXpPerLevel: 40,
  troopXpRise: 20,
  troopHeroLevel: 3,
  veteranMinLevel: 2,
  veteranLegacy: 4,
  troopLossOnSuccess: 0.2,
  troopLossOnFailure: 0.5,
  troopLossReductionPerLevel: 0.25,
  troopLossMinFactor: 0.6,
  minBoostedDurationSec: 3,
  chestGold: { bleu: 12, violet: 25, or: 60 },
};

/**
 * h_a se choisit au départ ; h_c est annoncé (« bientôt ») ; h_b et h_d se rencontrent en mission.
 * h_a, h_b et h_c n'ont aucun point de Meneur : seul h_d renforce les bataillons.
 * v_… : les vétérans, nés de tr_a (deux), tr_b et tr_c (un chacun).
 */
const HEROES: HeroDef[] = [
  {
    id: "h_a", name: "Héros A", title: "Essai A", role: "depart", description: "Essai.",
    stats: { force: 10, agilite: 4, magie: 1, meneur: 0 }, growth: { force: 2, agilite: 0.5, magie: 0, meneur: 0 },
    maxHp: 20, abilities: [{ abilityId: "cap_gros", level: 1 }, { abilityId: "cap_magie", level: 3 }], startingEquipment: { weapon: "arme_a" }, origin: TEST,
  },
  {
    id: "h_b", name: "Héros B", title: "Essai B", role: "compagnon", description: "Essai.",
    stats: { force: 8, agilite: 8, magie: 2, meneur: 0 }, growth: { force: 2, agilite: 1.5, magie: 0.4, meneur: 0 },
    maxHp: 10, abilities: [{ abilityId: "cap_avec_a", level: 1 }], startingEquipment: { trinket: "bijou_b" }, origin: TEST,
  },
  {
    id: "h_c", name: "Le Héros C", title: "Essai C", role: "bientot", description: "Essai.",
    stats: { force: 20, agilite: 3, magie: 6, meneur: 0 }, growth: { force: 2, agilite: 0, magie: 1, meneur: 0 },
    maxHp: 16, abilities: [{ abilityId: "cap_par_troupe", level: 1 }], startingEquipment: {}, origin: { livre: 1 },
  },
  {
    id: "h_d", name: "Héros D", title: "Essai D", role: "compagnon", description: "Essai.",
    stats: { force: 3, agilite: 2, magie: 2, meneur: 5 }, growth: { force: 0.5, agilite: 0.5, magie: 0, meneur: 1 },
    maxHp: 12, abilities: [], startingEquipment: { weapon: "arme_a" }, origin: TEST,
  },
  ...["v_a1", "v_a2", "v_b1", "v_c1"].map((id): HeroDef => ({
    id, name: `Vétéran ${id}`, title: "Essai V", role: "veteran", description: "Essai.",
    stats: { force: 5, agilite: 3, magie: 2, meneur: 1 }, growth: { force: 1, agilite: 1, magie: 0.5, meneur: 0.5 },
    maxHp: 14, abilities: [{ abilityId: "cap_foule", level: 1 }], startingEquipment: id === "v_a1" ? { weapon: "arme_a" } : {}, origin: TEST,
  })),
];

const ITEMS: ItemDef[] = [
  { id: "arme_a", name: "Arme A", slot: "weapon", stats: { force: 2 }, rarity: "vert", description: "Essai.", origin: TEST },
  { id: "bijou_b", name: "Bijou B", slot: "trinket", stats: { force: 1 }, rarity: "vert", description: "Essai, exclusif à B.", exclusiveTo: "h_b", origin: TEST },
  { id: "armure_x", name: "Armure X", slot: "armor", stats: { force: 3 }, rarity: "vert", description: "Essai.", origin: { livre: 2 } },
  // Hybride : deux caractéristiques.
  { id: "bijou_y", name: "Bijou Y", slot: "trinket", stats: { force: 4, magie: 2 }, rarity: "bleu", description: "Essai.", origin: { livre: 3 } },
  { id: "arme_z", name: "Arme Z", slot: "weapon", stats: { force: 6 }, rarity: "bleu", description: "Essai.", origin: { livre: 4 } },
  // Donné seulement par l'approche de nuit de c_approches.
  { id: "arme_nuit", name: "Arme de nuit", slot: "weapon", stats: { agilite: 3, meneur: 1 }, rarity: "violet", description: "Essai.", origin: TEST },
];

const CHRONICLES: ChronicleDef[] = [
  { id: "lieu_depart", category: "lieu", title: "Lieu de départ", text: "Premier paragraphe.\n\nSecond paragraphe.", origin: { livre: 5 } },
  { id: "lieu_cache", category: "lieu", title: "Lieu caché", text: "Texte.", hint: "Indice.", revealedWhen: succeeded("h1"), origin: { livre: 6 } },
  { id: "perso_x", category: "personnage", title: "Personnage X", text: "Texte.", revealedWhen: succeeded("c_objet"), origin: TEST },
  { id: "culte_x", category: "culte", title: "Culte X", text: "Texte.", revealedWhen: flagIs("voie", "b"), origin: { livre: 7 } },
  { id: "magie_x", category: "magie", title: "Magie X", text: "Texte.", revealedWhen: heroLevel("h_a", 2), origin: { livre: 8 } },
];

/** Mission de Force, de niveau 1, pour un héros seul, sans bataillon ni consommable ni caractéristique d'affrontement. */
const SOLO = { level: 1, stat: "force" as const, heroSlots: 1, troopSlots: 0, consumableSlots: 0, traits: [], scene: "s_essai", foe: "f_bete" };

const CONTRACTS: MissionDef[] = [
  {
    id: "c_simple", kind: "contrat", repeatable: true, ...SOLO, name: "Contrat simple", description: "Sans choix.",
    locationId: "lieu_depart", durationSec: 10, difficulty: 10, xpReward: 20, goldReward: 3,
    successText: "Contrat réussi.", failureText: "Contrat raté.",
    origin: { livre: 9 },
  },
  {
    id: "c_choix", kind: "contrat", repeatable: true, ...SOLO, name: "Contrat à choix", description: "Avec choix et refus.",
    durationSec: 20, difficulty: 12, xpReward: 40, goldReward: 6,
    choice: {
      prompt: "Comment faire ?",
      options: [
        { id: "dur", label: "À la dure", difficultyModifier: 8, origin: TEST },
        { id: "doux", label: "En douceur", difficultyModifier: -6 },
        { id: "refus", label: "Ne pas faire cette mission", decline: true, resultText: "Refusé." },
      ],
    },
    origin: { livre: 10 },
  },
  {
    id: "c_objet", kind: "contrat", repeatable: true, ...SOLO, name: "Contrat à objet", description: "Donne un objet, une fois par héros.",
    durationSec: 30, difficulty: 5, xpReward: 30, goldReward: 10, itemReward: "bijou_y",
    origin: { livre: 11 },
  },
  {
    id: "c_drapeau", kind: "contrat", repeatable: true, ...SOLO, name: "Contrat à drapeau", description: "Débloqué par un drapeau posé pendant l'histoire.",
    durationSec: 15, difficulty: 9, xpReward: 25, goldReward: 4,
    requires: flagIs("voie", "b"),
    origin: TEST,
  },
  {
    // Le contrat d'équipe : trois héros, deux bataillons, deux consommables, deux caractéristiques.
    // Peu rentable (XP par seconde) : le joueur simulé, qui part seul, ne le choisit jamais.
    id: "c_equipe", kind: "contrat", repeatable: true, level: 2, stat: "force", name: "Contrat d'équipe", description: "À plusieurs.",
    durationSec: 40, difficulty: 20, xpReward: 30, goldReward: 9,
    heroSlots: 3, troopSlots: 2, consumableSlots: 2, traits: ["t_gros", "t_foule"], scene: "s_equipe", foe: "f_bande",
    origin: TEST,
  },
  {
    // Trois approches : chacune a sa caractéristique, sa durée ou ses récompenses.
    id: "c_approches", kind: "contrat", repeatable: true, level: 2, stat: "force", name: "Contrat à approches", description: "De front, de nuit ou par la magie.",
    durationSec: 20, difficulty: 14, xpReward: 20, goldReward: 8, itemReward: "bijou_y",
    heroSlots: 2, troopSlots: 1, consumableSlots: 1, traits: [], scene: "s_essai", foe: "f_bete",
    choice: {
      prompt: "Quelle approche ?",
      options: [
        { id: "front", label: "De front" },
        { id: "nuit", label: "De nuit", stat: "agilite", durationFactor: 1.5, difficultyModifier: -4, rewards: { xp: 12, gold: 30, itemReward: "arme_nuit" } },
        { id: "rituel", label: "Par la magie", stat: "magie", durationFactor: 0.52, difficultyModifier: 6, rewards: { itemReward: null } },
      ],
    },
    requires: succeeded("h1"),
    origin: TEST,
  },
  {
    // Mission de Meneur : les bataillons y servent avec leur meilleure caractéristique.
    id: "c_meneur", kind: "contrat", repeatable: true, level: 2, stat: "meneur", name: "Contrat de meneur", description: "Mener des bataillons.",
    durationSec: 30, difficulty: 12, xpReward: 24, goldReward: 5,
    heroSlots: 2, troopSlots: 3, consumableSlots: 0, traits: [], scene: "s_equipe", foe: "f_orage",
    requires: succeeded("h1"),
    origin: TEST,
  },
  {
    // Unique, avec refus : débloque le bataillon tr_c.
    id: "c_unique", kind: "contrat", ...SOLO, level: 2, name: "Contrat unique", description: "Une seule fois.",
    durationSec: 25, difficulty: 6, xpReward: 30, goldReward: 7, itemReward: "armure_x",
    requires: succeeded("h1"),
    successText: "Unique réussi.", failureText: "Unique raté.",
    choice: {
      prompt: "Y aller ?",
      options: [
        { id: "oui", label: "Y aller" },
        { id: "non", label: "Ne pas faire cette mission", decline: true },
      ],
    },
    origin: TEST,
  },
  {
    // Rencontre de h_b : un accueil avec don, un accueil simple, un refus payé en XP et en objet.
    id: "c_rencontre", kind: "contrat", ...SOLO, name: "Rencontre de B", description: "On y croise B.",
    durationSec: 12, difficulty: 5, xpReward: 20, goldReward: 2, heroSlots: 2,
    requires: succeeded("h1"),
    encounter: {
      heroId: "h_b", text: "B se présente.", level: 2,
      options: [
        { id: "ruse", label: "Rusé", description: "+3 Agilité, +1 Meneur.", recruits: true, bonus: { agilite: 3, meneur: 1 }, resultText: "B vous suit, rusé." },
        { id: "simple", label: "Simple", description: "Rien de plus.", recruits: true, resultText: "B vous suit." },
        { id: "adieu", label: "Adieu", description: "60 XP et une arme.", recruits: false, xp: 60, effects: [giveItem("arme_z"), setFlag("b_parti", "1")], resultText: "B s'en va." },
      ],
      origin: TEST,
    },
    origin: TEST,
  },
  {
    // Rencontre de h_d : refus payé en or seulement.
    id: "c_rencontre_d", kind: "contrat", ...SOLO, level: 2, name: "Rencontre de D", description: "On y croise D.",
    durationSec: 12, difficulty: 6, xpReward: 20, goldReward: 0,
    requires: succeeded("h2"),
    encounter: {
      heroId: "h_d", text: "D se présente.", level: 1,
      options: [
        { id: "chef", label: "Chef", description: "+2 Meneur.", recruits: true, bonus: { meneur: 2 }, resultText: "D vous suit." },
        { id: "bourse", label: "La bourse", description: "40 pièces.", recruits: false, effects: [giveGold(40)], resultText: "D paie et s'en va." },
      ],
      origin: TEST,
    },
    origin: TEST,
  },
  {
    // Mission propre à h_b : fermée tant qu'il n'est pas dans l'équipe.
    id: "c_de_b", kind: "contrat", ...SOLO, name: "Affaire de B", description: "Réservée à B.", requiredHeroId: "h_b",
    stat: "agilite", durationSec: 15, difficulty: 8, xpReward: 30, goldReward: 5,
    origin: TEST,
  },
];

const STORY: MissionDef[] = [
  {
    id: "h1", kind: "histoire", ...SOLO, name: "Étape 1", description: "Première étape.", requiredHeroId: "h_a",
    durationSec: 10, difficulty: 2, xpReward: 60, goldReward: 0,
    intro: "Intro 1.", successText: "Réussite 1.", failureText: "Échec 1.",
    origin: { livre: 12 },
  },
  {
    id: "h2", kind: "histoire", ...SOLO, name: "Étape 2", description: "Deuxième étape.", requiredHeroId: "h_a",
    locationId: "lieu_cache", durationSec: 20, difficulty: 4, xpReward: 80, goldReward: 0, itemReward: "armure_x",
    requires: heroLevel("h_a", 2),
    intro: "Intro 2.", successText: "Réussite 2.", failureText: "Échec 2.",
    origin: { livre: 13 },
  },
  {
    id: "h3", kind: "histoire", ...SOLO, name: "Étape 3", description: "Troisième étape, à embranchement.", requiredHeroId: "h_a",
    durationSec: 30, difficulty: 6, xpReward: 100, goldReward: 20,
    choice: {
      prompt: "Quelle voie ?",
      options: [
        { id: "voie_a", label: "Voie A", difficultyModifier: 2, effects: [setFlag("voie", "a")], resultText: "Voie A." },
        { id: "voie_b", label: "Voie B", difficultyModifier: -1, effects: [setFlag("voie", "b")], resultText: "Voie B." },
        { id: "non", label: "Ne pas faire cette mission", decline: true, resultText: "Pas maintenant." },
      ],
    },
    intro: "Intro 3.", successText: "Réussite 3.", failureText: "Échec 3.",
    origin: { livre: 14 },
  },
  {
    id: "h4", kind: "histoire", ...SOLO, name: "Étape 4", description: "Dernière étape.", requiredHeroId: "h_a",
    durationSec: 10, difficulty: 8, xpReward: 150, goldReward: 30,
    onSuccess: [giveItem("arme_z"), giveGold(5)],
    intro: "Intro 4.", successText: "Réussite 4.", failureText: "Échec 4.",
    origin: { livre: 15 },
  },
];

const TRAITS: TraitDef[] = [
  { id: "t_gros", name: "Gros", description: "Essai.", origin: TEST },
  { id: "t_foule", name: "Foule", description: "Essai.", origin: TEST },
  { id: "t_rare", name: "Rare", description: "Aucune mission ne la porte.", origin: { livre: 16 } },
];

const ABILITIES: AbilityDef[] = [
  { id: "cap_gros", name: "Contre les gros", description: "Essai.", effect: { type: "vsTrait", trait: "t_gros", power: 5 }, origin: TEST },
  { id: "cap_avec_a", name: "Avec A", description: "Essai.", effect: { type: "withHero", heroId: "h_a", power: 3 }, origin: TEST },
  { id: "cap_par_troupe", name: "Par bataillon", description: "Essai.", effect: { type: "perTroop", power: 2 }, origin: TEST },
  { id: "cap_foule", name: "Contre la foule", description: "Essai.", effect: { type: "vsTrait", trait: "t_foule", power: 4 }, origin: TEST },
  { id: "cap_magie", name: "Magie apprise", description: "Essai.", effect: { type: "onStat", stat: "magie", power: 6 }, origin: TEST },
  { id: "cap_rare", name: "Contre le rare", description: "Essai.", effect: { type: "vsTrait", trait: "t_rare", power: 9 }, origin: { livre: 17 } },
];

const TROOP_TYPES: TroopTypeDef[] = [
  { id: "tr_a", name: "Troupe A", unitName: "soldat", cost: 6, size: 8, stats: { force: 4, agilite: 2, magie: 0, meneur: 0 }, startCap: 2, maxCap: 3, abilities: ["cap_foule", "cap_rare"], veterans: ["v_a1", "v_a2"], emblem: "A", origin: TEST },
  { id: "tr_b", name: "Troupe B", unitName: "garde", cost: 10, size: 5, stats: { force: 9, agilite: 0, magie: 0, meneur: 0 }, startCap: 1, maxCap: 1, abilities: [], veterans: ["v_b1"], emblem: "B", origin: TEST },
  // Verrouillé jusqu'à la réussite de c_unique ; sa meilleure caractéristique est la Magie.
  { id: "tr_c", name: "Troupe C", unitName: "mage", cost: 8, size: 4, stats: { force: 1, agilite: 0, magie: 7, meneur: 0 }, requires: succeeded("c_unique"), startCap: 1, maxCap: 2, abilities: [], veterans: ["v_c1"], emblem: "C", origin: TEST },
];

const CONSUMABLES: ConsumableDef[] = [
  { id: "co_duree", name: "Durée", description: "Essai.", cost: 4, effect: { type: "duration", factor: 0.5 }, emblem: "D", origin: TEST },
  { id: "co_force", name: "Force", description: "Essai.", cost: 5, effect: { type: "power", amount: 7 }, emblem: "F", origin: TEST },
  { id: "co_armes", name: "Armes", description: "Essai.", cost: 3, effect: { type: "weapons", perHero: 2 }, emblem: "W", origin: TEST },
  { id: "co_pertes", name: "Pertes", description: "Essai.", cost: 2, effect: { type: "troopLosses", factor: 0.5 }, emblem: "P", origin: { livre: 18 } },
  { id: "co_cuir", name: "Cuir", description: "Essai.", cost: 2, effect: { type: "heroLosses", factor: 0.5 }, emblem: "C", origin: TEST },
  // Potions : la moitié de la vie en 60 s ; toute la vie en 100 s.
  { id: "po_petite", name: "Petite potion", description: "Essai.", cost: 3, effect: { type: "heal", share: 0.5, seconds: 60 }, emblem: "p", origin: TEST },
  { id: "po_grande", name: "Grande potion", description: "Essai.", cost: 9, effect: { type: "heal", share: 1, seconds: 100 }, emblem: "g", origin: TEST },
];

const SCENES: SceneDef[] = [
  { id: "s_essai", name: "Décor d'essai", origin: TEST },
  { id: "s_equipe", name: "Décor d'équipe", origin: { livre: 19 } },
];

const FOES: FoeDef[] = [
  { id: "f_bete", name: "La bête", kind: "creature", origin: TEST },
  { id: "f_bande", name: "La bande", kind: "groupe", origin: TEST },
  { id: "f_orage", name: "L'orage", kind: "epreuve", origin: { livre: 20 } },
];

const ARCS: ArcDef[] = [{ id: "arc_a", title: "Arc d'essai", heroId: "h_a", missionIds: STORY.map((m) => m.id), origin: { livre: 12 } }];

/** Le contenu d'essai. Ne jamais le modifier dans un test : utiliser `withRules` ou `cloneContent`. */
export const FIXTURE: GameContent = {
  rules: TEST_RULES,
  heroes: byId(HEROES),
  items: byId(ITEMS),
  chronicles: byId(CHRONICLES),
  missions: byId([...CONTRACTS, ...STORY]),
  arcs: ARCS,
  traits: byId(TRAITS),
  abilities: byId(ABILITIES),
  troopTypes: byId(TROOP_TYPES),
  consumables: byId(CONSUMABLES),
  scenes: byId(SCENES),
  foes: byId(FOES),
};

/** Copie profonde, pour fabriquer un contenu volontairement cassé. */
export function cloneContent(content: GameContent = FIXTURE): GameContent {
  return JSON.parse(JSON.stringify(content)) as GameContent;
}

/** Le même contenu avec d'autres règles. */
export function withRules(rules: Partial<GameRules>, content: GameContent = FIXTURE): GameContent {
  return { ...content, rules: { ...content.rules, ...rules } };
}

/**
 * Partie neuve où h_a, h_b et h_c sont déjà réunis au niveau 1 (sans passer par les rencontres),
 * le personnage de départ choisi : pour les tests d'équipe, de camp et de combat, qui ne parlent pas du départ.
 */
export function newTeam(content: GameContent = FIXTURE): GameState {
  return ["h_b", "h_c"].reduce<GameState>((state, heroId) => addHero(content, state, heroId, 0), { ...newGame(content), flags: { depart: "h_a" } });
}
