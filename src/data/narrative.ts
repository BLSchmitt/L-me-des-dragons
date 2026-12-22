import { NarrativeChoice } from "../game/types";

export const NARRATIVE_CHOICES: Record<string, NarrativeChoice> = {
  choix_bandits: {
    id: "choix_bandits",
    prompt: "Comment aborder le camp des gnolls ?",
    options: [
      { id: "front", label: "Attaquer de front", difficultyModifier: 5 },
      { id: "nuit", label: "Attaquer de nuit, pendant la tempête", difficultyModifier: -5 },
    ],
  },
  choix_culte: {
    id: "choix_culte",
    prompt: "Le rituel est sur le point de commencer. Que faire ?",
    options: [
      { id: "intervenir", label: "Intervenir immédiatement", difficultyModifier: 3 },
      { id: "observer", label: "Observer d'abord pour en savoir plus", difficultyModifier: -3 },
      { id: "ignorer", label: "Ne pas faire cette mission", difficultyModifier: 0 },
    ],
  },
};
