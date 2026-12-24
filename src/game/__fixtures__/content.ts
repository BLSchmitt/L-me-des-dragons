// CONTENU D'ESSAI des tests du moteur. Volontairement abstrait et doté de ses PROPRES règles :
// aucun test du moteur ne dépend du contenu réel (src/data) ni de ses valeurs d'équilibrage.
import { flagIs, giveGold, giveItem, heroLevel, setFlag, succeeded } from "../conditions";
import {
  AbilityDef,
  ArcDef,
  ChronicleDef,
  ConsumableDef,
  GameContent,
  GameRules,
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
  powerPerLevel: 2,
  maxLevel: 5,
  xpPerLevel: 50,
  failureXpDivisor: 4,
  minChance: 0.1,
  maxChance: 0.9,
  startingGold: 12,
  heroHpLossOnFailure: 0.25,
  heroHpRegenPerMinute: 0.5,
  heroMinHpToStart: 0.4,
  troopPowerPerLevel: 2,
  maxTroopsTotal: 4,
  capUpgradeCost: 10,
  troopXpShare: 0.25,
  troopMaxLevel: 3,
  troopLossOnSuccess: 0.2,
  troopLossOnFailure: 0.5,
  troopLossReductionPerLevel: 0.25,
  troopLossMinFactor: 0.6,
  minBoostedDurationSec: 3,
  chestGold: { bleu: 12, violet: 25, or: 60 },
};

const HEROES: HeroDef[] = [
  { id: "h_a", name: "Héros A", title: "Essai A", basePower: 10, maxHp: 20, abilities: ["cap_gros"], startingEquipment: { weapon: "arme_a" }, origin: TEST },
  { id: "h_b", name: "Héros B", title: "Essai B", basePower: 8, maxHp: 10, abilities: ["cap_avec_a"], startingEquipment: { trinket: "bijou_b" }, origin: TEST },
  { id: "h_c", name: "Le Héros C", title: "Essai C", basePower: 20, maxHp: 16, abilities: ["cap_par_troupe"], startingEquipment: {}, origin: { livre: 1 } },
];

const ITEMS: ItemDef[] = [
  { id: "arme_a", name: "Arme A", slot: "weapon", powerBonus: 2, rarity: "vert", description: "Essai.", origin: TEST },
  { id: "bijou_b", name: "Bijou B", slot: "trinket", powerBonus: 1, rarity: "vert", description: "Essai, exclusif à B.", exclusiveTo: "h_b", origin: TEST },
  { id: "armure_x", name: "Armure X", slot: "armor", powerBonus: 3, rarity: "vert", description: "Essai.", origin: { livre: 2 } },
  { id: "bijou_y", name: "Bijou Y", slot: "trinket", powerBonus: 4, rarity: "bleu", description: "Essai.", origin: { livre: 3 } },
  { id: "arme_z", name: "Arme Z", slot: "weapon", powerBonus: 6, rarity: "bleu", description: "Essai.", origin: { livre: 4 } },
];

const CHRONICLES: ChronicleDef[] = [
  { id: "lieu_depart", category: "lieu", title: "Lieu de départ", text: "Premier paragraphe.\n\nSecond paragraphe.", origin: { livre: 5 } },
  { id: "lieu_cache", category: "lieu", title: "Lieu caché", text: "Texte.", hint: "Indice.", revealedWhen: succeeded("h1"), origin: { livre: 6 } },
  { id: "perso_x", category: "personnage", title: "Personnage X", text: "Texte.", revealedWhen: succeeded("c_objet"), origin: TEST },
  { id: "culte_x", category: "culte", title: "Culte X", text: "Texte.", revealedWhen: flagIs("voie", "b"), origin: { livre: 7 } },
  { id: "magie_x", category: "magie", title: "Magie X", text: "Texte.", revealedWhen: heroLevel("h_a", 2), origin: { livre: 8 } },
];

/** Mission pour un héros seul, sans bataillon ni consommable ni caractéristique : celles d'avant les équipes. */
const SOLO = { heroSlots: 1, troopSlots: 0, consumableSlots: 0, traits: [], scene: "s_essai" };

const CONTRACTS: MissionDef[] = [
  {
    id: "c_simple", kind: "contrat", ...SOLO, name: "Contrat simple", description: "Sans choix.",
    locationId: "lieu_depart", durationSec: 10, difficulty: 10, xpReward: 20, goldReward: 3,
    successText: "Contrat réussi.", failureText: "Contrat raté.",
    origin: { livre: 9 },
  },
  {
    id: "c_choix", kind: "contrat", ...SOLO, name: "Contrat à choix", description: "Avec choix et refus.",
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
    id: "c_objet", kind: "contrat", ...SOLO, name: "Contrat à objet", description: "Donne un objet, une fois par héros.",
    durationSec: 30, difficulty: 5, xpReward: 30, goldReward: 10, itemReward: "bijou_y",
    origin: { livre: 11 },
  },
  {
    id: "c_drapeau", kind: "contrat", ...SOLO, name: "Contrat à drapeau", description: "Débloqué par un drapeau posé pendant l'histoire.",
    durationSec: 15, difficulty: 9, xpReward: 25, goldReward: 4,
    requires: flagIs("voie", "b"),
    origin: TEST,
  },
  {
    // Le contrat d'équipe : trois héros, deux bataillons, deux consommables, deux caractéristiques.
    // Peu rentable (XP par seconde) : le joueur simulé, qui part seul, ne le choisit jamais.
    id: "c_equipe", kind: "contrat", name: "Contrat d'équipe", description: "À plusieurs.",
    durationSec: 40, difficulty: 20, xpReward: 30, goldReward: 9,
    heroSlots: 3, troopSlots: 2, consumableSlots: 2, traits: ["t_gros", "t_foule"], scene: "s_equipe",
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
  { id: "cap_rare", name: "Contre le rare", description: "Essai.", effect: { type: "vsTrait", trait: "t_rare", power: 9 }, origin: { livre: 17 } },
];

const TROOP_TYPES: TroopTypeDef[] = [
  { id: "tr_a", name: "Troupe A", unitName: "soldat", cost: 6, size: 8, power: 4, startCap: 2, maxCap: 3, abilities: ["cap_foule", "cap_rare"], emblem: "A", origin: TEST },
  { id: "tr_b", name: "Troupe B", unitName: "garde", cost: 10, size: 5, power: 9, startCap: 1, maxCap: 1, abilities: [], emblem: "B", origin: TEST },
];

const CONSUMABLES: ConsumableDef[] = [
  { id: "co_duree", name: "Durée", description: "Essai.", cost: 4, effect: { type: "duration", factor: 0.5 }, emblem: "D", origin: TEST },
  { id: "co_force", name: "Force", description: "Essai.", cost: 5, effect: { type: "power", amount: 7 }, emblem: "F", origin: TEST },
  { id: "co_armes", name: "Armes", description: "Essai.", cost: 3, effect: { type: "weapons", perHero: 2 }, emblem: "W", origin: TEST },
  { id: "co_pertes", name: "Pertes", description: "Essai.", cost: 2, effect: { type: "troopLosses", factor: 0.5 }, emblem: "P", origin: { livre: 18 } },
];

const SCENES: SceneDef[] = [
  { id: "s_essai", name: "Décor d'essai", origin: TEST },
  { id: "s_equipe", name: "Décor d'équipe", origin: { livre: 19 } },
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
};

/** Copie profonde, pour fabriquer un contenu volontairement cassé. */
export function cloneContent(content: GameContent = FIXTURE): GameContent {
  return JSON.parse(JSON.stringify(content)) as GameContent;
}

/** Le même contenu avec d'autres règles. */
export function withRules(rules: Partial<GameRules>, content: GameContent = FIXTURE): GameContent {
  return { ...content, rules: { ...content.rules, ...rules } };
}
