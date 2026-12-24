// CONTENU D'ESSAI des écrans du Jalon 1 (Histoire, lieux des contrats, objets, « Débloqué »).
// Volontairement abstrait : les tests des écrans ne dépendent JAMAIS du contenu réel (src/data), qui
// change d'un jalon à l'autre. Ce fichier n'est importé que par des tests et par le banc de rendu.
//
// Ce qu'il contient, et pourquoi :
//   - catégorie « lieu » : une chronique verrouillée DÉCLARÉE AVANT une chronique visible d'emblée
//     (l'écran doit montrer les révélées d'abord), une verrouillée sans indice ;
//   - catégorie « personnage » : une chronique visible d'emblée ; « culte » : aucune (groupe masqué) ;
//     « magie » : une seule, verrouillée (groupe « 0 / 1 ») ;
//   - six contrats, dont un verrouillé déclaré au milieu (il doit passer en dernier), un sans lieu,
//     deux avec objet, un avec choix et refus, un qui paie une seule pièce, un qui n'en paie aucune.
import type { ChronicleDef, GameContent, GameRules, HeroDef, ItemDef, MissionDef } from "../../game/types";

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
  powerPerLevel: 0,
  maxLevel: 9,
  xpPerLevel: 100,
  failureXpDivisor: 2,
  minChance: 0.05,
  maxChance: 0.95,
  startingGold: 12,
  heroHpLossOnFailure: 0.4,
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
const SOLO = { heroSlots: 1, troopSlots: 0, consumableSlots: 0, traits: [], scene: "s_essai" };

const HEROES: HeroDef[] = [
  { id: "h_a", name: "Héros A", title: "Essai A", basePower: 10, maxHp: 20, abilities: [], startingEquipment: { weapon: "arme_a" }, origin: ESSAI },
  { id: "h_b", name: "La Héroïne B", title: "Essai B", basePower: 8, maxHp: 20, abilities: [], startingEquipment: {}, origin: ESSAI },
  { id: "h_c", name: "Le Héros C", title: "Essai C", basePower: 20, maxHp: 20, abilities: [], startingEquipment: {}, origin: ESSAI },
];

const ITEMS: ItemDef[] = [
  { id: "arme_a", name: "Arme A", slot: "weapon", powerBonus: 2, rarity: "vert", description: "Essai.", origin: ESSAI },
  { id: "bijou_plaine", name: "Bijou des plaines", slot: "trinket", powerBonus: 3, rarity: "vert", description: "Essai.", origin: ESSAI },
  { id: "arme_tour", name: "Lame de la tour", slot: "weapon", powerBonus: 4, rarity: "bleu", description: "Essai.", origin: ESSAI },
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

const CONTRACTS: MissionDef[] = [
  {
    id: "c_premier",
    kind: "contrat",
    ...SOLO,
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
        { id: "dur", label: "À la dure", difficultyModifier: 5 },
        { id: "doux", label: "En douceur", difficultyModifier: -5 },
        { id: "refus", label: "Ne pas faire cette mission", decline: true },
      ],
    },
    origin: ESSAI,
  },
  {
    id: "c_plaine",
    kind: "contrat",
    ...SOLO,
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
    name: "Le contrat sans lieu",
    description: "Aucun lieu nommé : pas de ligne de lieu.",
    durationSec: 15,
    difficulty: 4,
    xpReward: 10,
    goldReward: 3,
    origin: ESSAI,
  },
];

/** Le contenu d'essai des écrans. Ne jamais le modifier dans un test (le copier avant). */
export const STORY_FIXTURE: GameContent = {
  rules: RULES,
  heroes: byId(HEROES),
  items: byId(ITEMS),
  chronicles: byId(CHRONICLES),
  missions: byId(CONTRACTS),
  arcs: [],
  traits: {},
  abilities: {},
  troopTypes: {},
  consumables: {},
  scenes: { s_essai: { id: "s_essai", name: "Décor d'essai", origin: ESSAI } },
};
