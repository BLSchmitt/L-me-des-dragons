// Coffres sur le CONTENU D'ESSAI : paliers d'or 12 (bleu), 25 (violet), 60 (or).
import { FIXTURE } from "./__fixtures__/content";
import { bestRarity, chestItem, goldRarity, missionChest, resultChest } from "./chest";
import { newGame } from "./save";
import { effectiveMission } from "./story";

const C = FIXTURE;

describe("rareté des coffres", () => {
  it("suit les paliers d'or", () => {
    expect([0, 11, 12, 24, 25, 59, 60, 600].map((gold) => goldRarity(C, gold))).toEqual([
      "vert", "vert", "bleu", "bleu", "violet", "violet", "or", "or",
    ]);
  });

  it("garde la meilleure des deux raretés", () => {
    expect(bestRarity("vert", "violet")).toBe("violet");
    expect(bestRarity("or", "bleu")).toBe("or");
  });

  it("prend la couleur de l'objet tant qu'il est à gagner, puis celle de l'or", () => {
    const mission = C.missions.c_objet; // bijou_y (bleu), 10 pièces
    const fresh = newGame(C);
    expect([chestItem(C, fresh, mission), missionChest(C, fresh, mission)]).toEqual(["bijou_y", "bleu"]);
    const owned = { ...fresh, inventory: { ...fresh.inventory, bijou_y: 1 } };
    expect([chestItem(C, owned, mission), missionChest(C, owned, mission)]).toEqual([undefined, "vert"]);
  });

  it("chaque approche a son propre coffre", () => {
    const chest = (optionId: string) => missionChest(C, newGame(C), effectiveMission(C.missions.c_approches, optionId));
    expect([chest("front"), chest("nuit"), chest("rituel")]).toEqual(["bleu", "violet", "vert"]);
  });

  it("un coffre rapporté dit ce qu'il contient ; un échec donne le plus simple", () => {
    expect(resultChest(C, { success: true, itemsGained: ["arme_nuit"], goldGained: 1 })).toBe("violet");
    expect(resultChest(C, { success: true, itemsGained: ["arme_a"], goldGained: 60 })).toBe("or");
    expect(resultChest(C, { success: true, itemsGained: [], goldGained: 1 })).toBe("vert");
    expect(resultChest(C, { success: false, itemsGained: ["arme_nuit"], goldGained: 999 })).toBe("vert");
  });
});
