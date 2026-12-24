import { content } from "../data";
import { bestRarity, goldRarity, missionChest, chestItem, resultChest } from "./chest";
import { newGame } from "./save";

describe("rareté des coffres", () => {
  it("suit les paliers d'or", () => {
    const { bleu, violet, or } = content.rules.chestGold;
    expect([0, bleu - 1, bleu, violet - 1, violet, or - 1, or, or * 10].map((gold) => goldRarity(content, gold))).toEqual([
      "vert", "vert", "bleu", "bleu", "violet", "violet", "or", "or",
    ]);
  });

  it("garde la meilleure des deux raretés", () => {
    expect(bestRarity("vert", "violet")).toBe("violet");
    expect(bestRarity("or", "bleu")).toBe("or");
  });

  it("prend la couleur de l'objet tant qu'il est à gagner, puis celle de l'or", () => {
    const mission = content.missions.ogres_points_eau;
    const fresh = newGame(content);
    expect(chestItem(content, fresh, mission)).toBe("relique_du_culte");
    expect(missionChest(content, fresh, mission)).toBe("or");
    const owned = { ...fresh, inventory: { ...fresh.inventory, relique_du_culte: 1 } };
    expect(chestItem(content, owned, mission)).toBeUndefined();
    expect(missionChest(content, owned, mission)).toBe(goldRarity(content, mission.goldReward));
  });

  it("montre plusieurs couleurs sur les contrats d'une partie neuve", () => {
    const colors = new Set(Object.values(content.missions).map((m) => missionChest(content, newGame(content), m)));
    expect(colors.size).toBeGreaterThanOrEqual(4);
  });

  it("un coffre rapporté dit ce qu'il contient ; un échec donne le plus simple", () => {
    expect(resultChest(content, { success: true, itemsGained: ["relique_du_culte"], goldGained: 1 })).toBe("or");
    expect(resultChest(content, { success: true, itemsGained: [], goldGained: 1 })).toBe("vert");
    expect(resultChest(content, { success: false, itemsGained: ["relique_du_culte"], goldGained: 999 })).toBe("vert");
  });
});
