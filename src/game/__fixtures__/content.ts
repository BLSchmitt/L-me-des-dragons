// CONTENU D'ESSAI des tests du moteur. Volontairement abstrait et doté de ses PROPRES règles :
// aucun test du moteur ne dépend du contenu réel (src/data) ni de ses valeurs d'équilibrage.
import { flagIs, giveGold, giveItem, heroLevel, setFlag, succeeded } from "../conditions";
import { ArcDef, ChronicleDef, GameContent, GameRules, HeroDef, ItemDef, MissionDef } from "../types";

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
};

const HEROES: HeroDef[] = [
  { id: "h_a", name: "Héros A", title: "Essai A", basePower: 10, startingGold: 5, startingItems: ["arme_a"], startingEquipment: { weapon: "arme_a" }, origin: TEST },
  { id: "h_b", name: "Héros B", title: "Essai B", basePower: 8, startingGold: 0, startingItems: ["bijou_b"], startingEquipment: { trinket: "bijou_b" }, origin: TEST },
  { id: "h_c", name: "Le Héros C", title: "Essai C", basePower: 20, startingGold: 7, startingItems: [], startingEquipment: {}, origin: { livre: 1 } },
];

const ITEMS: ItemDef[] = [
  { id: "arme_a", name: "Arme A", slot: "weapon", powerBonus: 2, description: "Essai.", origin: TEST },
  { id: "bijou_b", name: "Bijou B", slot: "trinket", powerBonus: 1, description: "Essai.", origin: TEST },
  { id: "armure_x", name: "Armure X", slot: "armor", powerBonus: 3, description: "Essai.", origin: { livre: 2 } },
  { id: "bijou_y", name: "Bijou Y", slot: "trinket", powerBonus: 4, description: "Essai.", origin: { livre: 3 } },
  { id: "arme_z", name: "Arme Z", slot: "weapon", powerBonus: 6, description: "Essai.", origin: { livre: 4 } },
];

const CHRONICLES: ChronicleDef[] = [
  { id: "lieu_depart", category: "lieu", title: "Lieu de départ", text: "Premier paragraphe.\n\nSecond paragraphe.", origin: { livre: 5 } },
  { id: "lieu_cache", category: "lieu", title: "Lieu caché", text: "Texte.", hint: "Indice.", revealedWhen: succeeded("h1"), origin: { livre: 6 } },
  { id: "perso_x", category: "personnage", title: "Personnage X", text: "Texte.", revealedWhen: succeeded("c_objet"), origin: TEST },
  { id: "culte_x", category: "culte", title: "Culte X", text: "Texte.", revealedWhen: flagIs("voie", "b"), origin: { livre: 7 } },
  { id: "magie_x", category: "magie", title: "Magie X", text: "Texte.", revealedWhen: heroLevel("h_a", 2), origin: { livre: 8 } },
];

const CONTRACTS: MissionDef[] = [
  {
    id: "c_simple", kind: "contrat", name: "Contrat simple", description: "Sans choix.",
    locationId: "lieu_depart", durationSec: 10, difficulty: 10, xpReward: 20, goldReward: 3,
    successText: "Contrat réussi.", failureText: "Contrat raté.",
    origin: { livre: 9 },
  },
  {
    id: "c_choix", kind: "contrat", name: "Contrat à choix", description: "Avec choix et refus.",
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
    id: "c_objet", kind: "contrat", name: "Contrat à objet", description: "Donne un objet, une fois par héros.",
    durationSec: 30, difficulty: 5, xpReward: 30, goldReward: 10, itemReward: "bijou_y",
    origin: { livre: 11 },
  },
  {
    id: "c_drapeau", kind: "contrat", name: "Contrat à drapeau", description: "Débloqué par un drapeau posé pendant l'histoire.",
    durationSec: 15, difficulty: 9, xpReward: 25, goldReward: 4,
    requires: flagIs("voie", "b"),
    origin: TEST,
  },
];

const STORY: MissionDef[] = [
  {
    id: "h1", kind: "histoire", name: "Étape 1", description: "Première étape.", requiredHeroId: "h_a",
    durationSec: 10, difficulty: 2, xpReward: 60, goldReward: 0,
    intro: "Intro 1.", successText: "Réussite 1.", failureText: "Échec 1.",
    origin: { livre: 12 },
  },
  {
    id: "h2", kind: "histoire", name: "Étape 2", description: "Deuxième étape.", requiredHeroId: "h_a",
    locationId: "lieu_cache", durationSec: 20, difficulty: 4, xpReward: 80, goldReward: 0, itemReward: "armure_x",
    requires: heroLevel("h_a", 2),
    intro: "Intro 2.", successText: "Réussite 2.", failureText: "Échec 2.",
    origin: { livre: 13 },
  },
  {
    id: "h3", kind: "histoire", name: "Étape 3", description: "Troisième étape, à embranchement.", requiredHeroId: "h_a",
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
    id: "h4", kind: "histoire", name: "Étape 4", description: "Dernière étape.", requiredHeroId: "h_a",
    durationSec: 10, difficulty: 8, xpReward: 150, goldReward: 30,
    onSuccess: [giveItem("arme_z"), giveGold(5)],
    intro: "Intro 4.", successText: "Réussite 4.", failureText: "Échec 4.",
    origin: { livre: 15 },
  },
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
};

/** Copie profonde, pour fabriquer un contenu volontairement cassé. */
export function cloneContent(content: GameContent = FIXTURE): GameContent {
  return JSON.parse(JSON.stringify(content)) as GameContent;
}

/** Le même contenu avec d'autres règles. */
export function withRules(rules: Partial<GameRules>, content: GameContent = FIXTURE): GameContent {
  return { ...content, rules: { ...content.rules, ...rules } };
}
