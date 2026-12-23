// Les contrats (missions répétables). Valeurs du Jalon 0, inchangées : ids, durées, difficultés,
// modificateurs, XP, or, objets et textes. Les choix sont écrits dans la mission.
// Les ids (missions et options) sont des clés de sauvegarde : ne jamais les renommer.
import { MissionDef } from "../game/types";

export const CONTRACTS: MissionDef[] = [
  {
    id: "bandits_ravin",
    kind: "contrat",
    name: "Le camp des gnolls",
    description:
      "Un camp de bandits gnolls s'est installé près du ravin. Les villageois réclament de l'aide.",
    durationSec: 30,
    difficulty: 8,
    xpReward: 20,
    goldReward: 5,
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
    id: "troll_montagne",
    kind: "contrat",
    name: "Le troll des ruines",
    description:
      "Un troll des montagnes dort près des ruines de l'ancien temple de Zékrom.",
    durationSec: 60,
    difficulty: 15,
    xpReward: 40,
    goldReward: 12,
    itemReward: "totem_tempete",
    origin: { livre: 11 },
  },
  {
    id: "culte_ombres",
    kind: "contrat",
    name: "Rituel dans la clairière",
    description:
      "Des sectateurs préparent un rituel de sang au cœur de la forêt. Faut-il intervenir\u00A0?",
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
];
