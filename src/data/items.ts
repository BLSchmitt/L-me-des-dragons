// Les objets. Les six premiers sont ceux du Jalon 0 (emplacements et bonus inchangés) ; les trois
// suivants arrivent au Jalon 1, chacun donné par un contrat, une seule fois (inventaire commun) ; les
// deux derniers, au Jalon 2, sont gagnés dans l'histoire de Pierre. Un objet d'histoire vaut au moins
// tout objet de contrat du même emplacement (plafond : +8).
// Depuis le lot « Équipes », l'inventaire est commun aux trois héros ; `exclusiveTo` réserve un objet
// à un héros (marteau, cape et bénédiction à Pierre, gant à la Chamane, épée au Prince).
// Les ids sont des clés de sauvegarde : ne jamais les renommer.
// `origin` = page du livre relue pour écrire le nom et la description.
import { ItemDef } from "../game/types";

export const ITEMS: ItemDef[] = [
  // ---------- Jalon 0 ----------
  {
    id: "marteau_fer",
    // Livre p. 9 : Pierre « ramassa son fidèle marteau (un long héritage) ». L'id garde son nom du Jalon 0.
    name: "Fidèle marteau",
    slot: "weapon",
    powerBonus: 3,
    rarity: "bleu",
    description: "Le marteau de charpentier de Pierre. Un long héritage.",
    exclusiveTo: "pierre",
    origin: { livre: 9 },
  },
  {
    id: "gant_cuivre",
    name: "Gant totem en cuivre",
    slot: "trinket",
    powerBonus: 2,
    rarity: "bleu",
    description: "Relie la Chamane à la terre et à ses totems.",
    exclusiveTo: "chamane",
    origin: { livre: 3 },
  },
  {
    id: "epee_steampunk",
    name: "Épée à fioles",
    slot: "weapon",
    powerBonus: 5,
    rarity: "violet",
    description: "Fine lame avec pompe à huile de feu intégrée.",
    exclusiveTo: "prince",
    origin: { livre: 2 },
  },
  {
    id: "armure_cuir",
    name: "Armure de cuir",
    slot: "armor",
    powerBonus: 2,
    rarity: "vert",
    description: "Cuir souple qui ne gêne pas les mouvements.",
    origin: { invente: "Objet générique du Jalon 0, sans source dans le livre ; conservé car c'est une clé de sauvegarde." },
  },
  {
    id: "fiole_poison",
    name: "Fiole de poison",
    slot: "trinket",
    powerBonus: 4,
    rarity: "violet",
    description: "Un poison mortel, à manier avec précaution.",
    origin: { livre: 2 },
  },
  {
    id: "totem_tempete",
    name: "Totem de tempête",
    slot: "trinket",
    powerBonus: 6,
    rarity: "violet",
    // Description volontairement neutre (voir le registre, src/data/invented.ts).
    // Le nom est celui de la p. 14 ; la ficelle au cou est à la p. 15 (où il s'appelle « totem de vent »).
    description: "Un totem de chamane. Il se porte au cou, au bout d'une ficelle.",
    origin: { livre: 14 },
  },

  // ---------- Jalon 1 ----------
  {
    id: "dent_de_golem",
    name: "Dent de golem",
    slot: "trinket",
    powerBonus: 3,
    rarity: "bleu",
    description: "Un trophée, de ceux qui pendent aux murs chez le dragon guerrier.",
    origin: { livre: 39 },
  },
  {
    id: "poignard_fiole",
    name: "Poignard à fiole",
    slot: "weapon",
    powerBonus: 4,
    rarity: "bleu",
    description: "Le poignard des assassins. Sans sa fiole, un couteau à saucisson\u00A0; avec, une arme mortelle.",
    origin: { livre: 2 },
  },
  {
    id: "relique_du_culte",
    name: "Relique du culte",
    slot: "trinket",
    powerBonus: 8,
    rarity: "or",
    description: "Les sectateurs lui doivent une magie qui ne leur appartient pas.",
    origin: { livre: 74 },
  },

  // ---------- Jalon 2 : l'histoire de Pierre ----------
  {
    id: "cape_toute_epreuve",
    name: "Cape à toute épreuve",
    slot: "armor",
    powerBonus: 4,
    rarity: "violet",
    description: "Toute la famille en est fière. Pierre ne partira plus sans elle.",
    exclusiveTo: "pierre",
    origin: { livre: 9 },
  },
  {
    id: "benediction_nuit",
    name: "Bénédiction de la nuit",
    slot: "trinket",
    powerBonus: 8,
    rarity: "or",
    description: "Un don de la déesse de la nuit\u00A0: voir un peu dans le noir.",
    exclusiveTo: "pierre",
    origin: { livre: 12 },
  },
];
