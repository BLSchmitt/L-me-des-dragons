// Les contrats (missions répétables, ouvertes aux trois héros, visibles dès le départ).
// Les ids (missions et options) sont des clés de sauvegarde : ne jamais les renommer.
// Jalon 0 : `bandits_ravin`, `troll_montagne`, `culte_ombres` — ids, durées, difficultés, modificateurs,
//   XP, or, options et libellés d'options inchangés. Seuls changent au Jalon 1 : le lieu, deux textes
//   de description corrigés d'après le livre, et l'armure de cuir donnée par le camp des gnolls.
// Jalon 1 : `golems_de_sable`, `assassins_secte`, `ogres_points_eau` — sans choix, un objet par héros.
// Ordre d'affichage : du plus facile au plus difficile ; le camp des gnolls reste en tête (parcours de test).
// `locationId` désigne la chronique de catégorie « lieu » de src/data/chronicles.ts.
// `origin` = page du livre relue pour écrire le texte.
import { MissionDef } from "../game/types";

export const CONTRACTS: MissionDef[] = [
  {
    id: "bandits_ravin",
    kind: "contrat",
    name: "Le camp des gnolls",
    description:
      "Un camp de bandits gnolls s'est installé près du ravin, sur la route des Messagers. Il faut le mettre en déroute.",
    locationId: "lieu_route_des_messagers",
    durationSec: 30,
    difficulty: 8,
    xpReward: 20,
    goldReward: 5,
    itemReward: "armure_cuir",
    choice: {
      prompt: "Comment aborder le camp des gnolls\u00A0?",
      options: [
        {
          id: "front",
          label: "Attaquer de front",
          difficultyModifier: 5,
          origin: { invente: "Alternative de jeu du Jalon 0 : le livre ne raconte que l'attaque de nuit, pendant la tempête (p. 10)." },
        },
        { id: "nuit", label: "Attaquer de nuit, pendant la tempête", difficultyModifier: -5 },
      ],
    },
    origin: { livre: 10 },
  },
  {
    id: "golems_de_sable",
    kind: "contrat",
    name: "Les golems de sable",
    description:
      "La pluie a quitté la plaine, et d'énormes golems de sable se sont levés. Ils se dirigent vers les humains. Pour les tuer, il faut les asperger d'eau, puis les trancher\u00A0: gare à ne pas vider sa gourde en chemin.",
    locationId: "lieu_plaines",
    durationSec: 45,
    difficulty: 11,
    xpReward: 30,
    goldReward: 8,
    itemReward: "dent_de_golem",
    origin: { livre: 17 },
  },
  {
    id: "troll_montagne",
    kind: "contrat",
    name: "Le troll des ruines",
    description:
      "À côté du village de RustaKuchek, un troll des montagnes dort derrière les ruines d'un ancien temple de Zékrom. S'il se réveille, il faudra le renvoyer à ses rêves.",
    locationId: "lieu_rustakuchek",
    durationSec: 60,
    difficulty: 15,
    xpReward: 40,
    goldReward: 12,
    itemReward: "totem_tempete",
    origin: { livre: 11 },
  },
  {
    id: "assassins_secte",
    kind: "contrat",
    name: "Les assassins de la secte",
    description:
      "À Lunasplendida, la capitale, l'ordre règne sans partage. Des assassins y traquent pourtant la Chamane. Ils appartiennent à la secte, pas à la guilde des assassins\u00A0: d'elle, aucun secours à attendre. Il reste à leur tomber dessus.",
    locationId: "lieu_lunasplendida",
    durationSec: 90,
    difficulty: 19,
    xpReward: 65,
    goldReward: 18,
    itemReward: "poignard_fiole",
    origin: { livre: 10 },
  },
  {
    id: "culte_ombres",
    kind: "contrat",
    name: "Rituel dans la clairière",
    description:
      "Des sectateurs préparent un rituel de sang au cœur de la forêt. Faut-il intervenir\u00A0?",
    locationId: "lieu_clairiere_en_creux",
    durationSec: 120,
    difficulty: 22,
    xpReward: 70,
    goldReward: 25,
    itemReward: "fiole_poison",
    choice: {
      prompt: "Le rituel est sur le point de commencer. Que faire\u00A0?",
      options: [
        { id: "intervenir", label: "Intervenir immédiatement", difficultyModifier: 3 },
        { id: "observer", label: "Observer d'abord pour en savoir plus", difficultyModifier: -3 },
        // Refuser n'est jamais définitif : aucun héros envoyé, la mission reste disponible.
        { id: "ignorer", label: "Ne pas faire cette mission", decline: true },
      ],
    },
    origin: { livre: 20 },
  },
  {
    id: "ogres_points_eau",
    kind: "contrat",
    name: "D'un point d'eau à l'autre",
    description:
      "Des ogres du culte vont de point d'eau en point d'eau, à travers la forêt. Ils remontent vers le nord-ouest, où se prépare un rituel occulte. Il faut les rattraper avant la nuit, et n'en laisser échapper aucun.",
    locationId: "lieu_territoire_dragon_voleur",
    durationSec: 120,
    difficulty: 28,
    xpReward: 120,
    goldReward: 40,
    itemReward: "relique_du_culte",
    origin: { livre: 22 },
  },
];
