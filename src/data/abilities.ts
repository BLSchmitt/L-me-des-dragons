// Caractéristiques des affrontements et capacités qui y répondent.
// Une mission déclare ses caractéristiques (`MissionDef.traits`) ; chaque héros et chaque type de
// bataillon déclare ses capacités (`abilities`). Le moteur ne connaît aucun identifiant : il évalue
// l'effet de chaque capacité de chaque participant, une fois.
// Tout ici est une proposition de jeu du lot « Équipes » (voir src/data/invented.ts).
// Les ids sont des clés du contenu : ne jamais les renommer.
import { AbilityDef, TraitDef } from "../game/types";

const NBSP = "\u00A0";

export const TRAITS: TraitDef[] = [
  {
    id: "nombreux",
    name: "En grand nombre",
    description: "Ils sont nombreux. Qui sait en frapper plusieurs à la fois prend l'avantage.",
    origin: { invente: "Caractéristique de jeu du lot « Équipes » : elle distingue les affrontements contre une bande (gnolls, sectateurs, ogres)." },
  },
  {
    id: "solide",
    name: "Solides",
    description: "Des adversaires massifs, durs à entamer.",
    origin: { invente: "Caractéristique de jeu du lot « Équipes » : elle distingue les affrontements contre des monstres résistants (golems, troll, ogres)." },
  },
  {
    id: "furtif",
    name: "Furtifs",
    description: "Ils frappent sans se montrer. Il faut d'abord les débusquer.",
    origin: { invente: "Caractéristique de jeu du lot « Équipes » : elle distingue les affrontements contre des ennemis cachés (assassins, sectateurs)." },
  },
  {
    id: "montagne",
    name: "En montagne",
    description: "L'affrontement se passe en terrain escarpé.",
    origin: { invente: "Caractéristique de jeu du lot « Équipes » : elle décrit le terrain du troll des montagnes ; aucune capacité n'y répond encore." },
  },
];

export const ABILITIES: AbilityDef[] = [
  // ---------- Héros ----------
  {
    id: "brise_roc",
    name: "Brise-roc",
    description: `Ses coups fendent ce qui est dur${NBSP}: un avantage contre les adversaires solides.`,
    effect: { type: "vsTrait", trait: "solide", power: 6 },
    origin: { invente: "Capacité de jeu du lot « Équipes », donnée à Pierre : +6 de puissance contre les adversaires « Solides »." },
  },
  {
    id: "foudre_en_chaine",
    name: "Foudre en chaîne",
    description: `La foudre saute d'un ennemi à l'autre${NBSP}: un avantage contre les ennemis en grand nombre.`,
    effect: { type: "vsTrait", trait: "nombreux", power: 6 },
    origin: { invente: "Capacité de jeu du lot « Équipes », donnée à la Chamane : +6 de puissance contre les ennemis « En grand nombre »." },
  },
  {
    id: "general",
    name: "Général",
    description: `Il sait commander${NBSP}: chaque bataillon qui l'accompagne le rend plus fort.`,
    effect: { type: "perTroop", power: 2 },
    origin: { invente: "Capacité de jeu du lot « Équipes », donnée au Prince : +2 de puissance par bataillon présent dans l'équipe." },
  },
  {
    id: "duelliste",
    name: "Duelliste",
    description: `Une fine lame, qu'on ne prend pas de court${NBSP}: un avantage contre les ennemis furtifs.`,
    effect: { type: "vsTrait", trait: "furtif", power: 4 },
    origin: { invente: "Capacité de jeu du lot « Équipes », donnée au Prince : +4 de puissance contre les ennemis « Furtifs »." },
  },

  // ---------- Bataillons ----------
  {
    id: "pisteurs",
    name: "Pisteurs",
    description: `Ils lisent les traces${NBSP}: un avantage contre les ennemis furtifs.`,
    effect: { type: "vsTrait", trait: "furtif", power: 4 },
    origin: { invente: "Capacité de jeu du lot « Équipes », donnée aux archers-chasseurs : +4 de puissance contre les ennemis « Furtifs »." },
  },
  {
    id: "mur_de_boucliers",
    name: "Mur de boucliers",
    description: `Ils tiennent la ligne${NBSP}: un avantage contre les ennemis en grand nombre.`,
    effect: { type: "vsTrait", trait: "nombreux", power: 4 },
    origin: { invente: "Capacité de jeu du lot « Équipes », donnée aux fantassins : +4 de puissance contre les ennemis « En grand nombre »." },
  },
  {
    id: "eclats",
    name: "Éclats",
    description: `Leurs sorts font éclater ce qui est dur${NBSP}: un avantage contre les adversaires solides.`,
    effect: { type: "vsTrait", trait: "solide", power: 4 },
    origin: { invente: "Capacité de jeu du lot « Équipes », donnée aux apprentis mages : +4 de puissance contre les adversaires « Solides »." },
  },
];
