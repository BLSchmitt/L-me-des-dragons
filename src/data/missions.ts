import { Mission } from "../game/types";

export const MISSIONS: Mission[] = [
  {
    id: "bandits_ravin",
    name: "Le camp des gnolls",
    description:
      "Un camp de bandits gnolls s'est installé près du ravin. Les villageois réclament de l'aide.",
    durationSec: 30,
    difficulty: 8,
    xpReward: 20,
    goldReward: 5,
    itemReward: null,
    narrativeChoiceId: "choix_bandits",
  },
  {
    id: "troll_montagne",
    name: "Le troll des ruines",
    description:
      "Un troll des montagnes dort près des ruines de l'ancien temple de Zékrom.",
    durationSec: 60,
    difficulty: 15,
    xpReward: 40,
    goldReward: 12,
    itemReward: "totem_tempete",
    narrativeChoiceId: null,
  },
  {
    id: "culte_ombres",
    name: "Rituel dans la clairière",
    description:
      "Des sectateurs préparent un rituel de sang au cœur de la forêt. Faut-il intervenir ?",
    durationSec: 120,
    difficulty: 22,
    xpReward: 70,
    goldReward: 25,
    itemReward: "fiole_poison",
    narrativeChoiceId: "choix_culte",
  },
];
