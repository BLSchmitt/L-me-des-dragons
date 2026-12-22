import {
  addXp,
  applyChoiceDifficulty,
  availableHeroes,
  collectMission,
  effectivePower,
  equipItem,
  formatRemaining,
  initialState,
  startMission,
  successChance,
  tickMissions,
  unequipSlot,
  xpForLevel,
} from "./engine";
import { ITEMS } from "../data/items";
import { MISSIONS } from "../data/missions";

describe("engine - XP et niveaux", () => {
  it("calcule le seuil d'XP par niveau", () => {
    expect(xpForLevel(1)).toBe(100);
    expect(xpForLevel(3)).toBe(300);
  });

  it("ajoute de l'XP sans level up", () => {
    const hero = { ...initialState().heroes.pierre };
    const { hero: updated, leveledUp } = addXp(hero, 50);
    expect(updated.xp).toBe(50);
    expect(updated.level).toBe(1);
    expect(leveledUp).toBe(false);
  });

  it("passe un niveau quand le seuil est atteint", () => {
    const hero = { ...initialState().heroes.pierre };
    const { hero: updated, leveledUp } = addXp(hero, 150);
    expect(updated.level).toBe(2);
    expect(updated.xp).toBe(50);
    expect(leveledUp).toBe(true);
  });
});

describe("engine - équipement", () => {
  it("calcule la puissance effective avec l'équipement", () => {
    const pierre = initialState().heroes.pierre;
    expect(effectivePower(pierre)).toBe(pierre.basePower + ITEMS.marteau_fer.powerBonus);
  });

  it("équipe un objet de l'inventaire et déséquipe un slot", () => {
    let hero = initialState().heroes.prince;
    hero = { ...hero, inventory: [...hero.inventory, "armure_cuir"] };
    hero = equipItem(hero, "armure_cuir");
    expect(hero.equipped.armor).toBe("armure_cuir");
    expect(effectivePower(hero)).toBe(hero.basePower + 5 + 2);
    hero = unequipSlot(hero, "armor");
    expect(hero.equipped.armor).toBeUndefined();
  });

  it("refuse d'équiper un objet absent de l'inventaire", () => {
    const hero = initialState().heroes.pierre;
    const result = equipItem(hero, "fiole_poison");
    expect(result.equipped.weapon).toBe("marteau_fer");
  });
});

describe("engine - missions", () => {
  it("calcule une chance de succès entre 5% et 95%", () => {
    expect(successChance(10, 10)).toBeCloseTo(0.5);
    expect(successChance(1, 1000)).toBe(0.05);
    expect(successChance(1000, 1)).toBe(0.95);
  });

  it("applique le modificateur de difficulté du choix narratif", () => {
    const mission = MISSIONS.find((m) => m.id === "bandits_ravin")!;
    expect(applyChoiceDifficulty(mission, null)).toBe(mission.difficulty);
    expect(applyChoiceDifficulty(mission, "front")).toBe(mission.difficulty + 5);
    expect(applyChoiceDifficulty(mission, "nuit")).toBe(mission.difficulty - 5);
  });

  it("démarre une mission et verrouille le héros", () => {
    const state = initialState();
    const now = 1_000_000;
    let counter = 0;
    const { state: next, instance } = startMission(
      state,
      "bandits_ravin",
      "pierre",
      "nuit",
      now,
      () => 0.01,
      () => `m${++counter}`
    );
    expect(instance.status).toBe("in_progress");
    expect(instance.endTime).toBe(now + 30_000);
    expect(instance.willSucceed).toBe(true);
    expect(next.heroes.pierre.currentMissionId).toBe(instance.id);
    expect(availableHeroes(next)).not.toContain("pierre");
    expect(next.narrativeFlags[instance.id]).toBe("nuit");
  });

  it("refuse de démarrer si le héros est déjà en mission", () => {
    let state = initialState();
    let counter = 0;
    const r = startMission(state, "bandits_ravin", "pierre", null, 0, () => 0.5, () => `m${++counter}`);
    state = r.state;
    expect(() =>
      startMission(state, "troll_montagne", "pierre", null, 0, () => 0.5, () => "m99")
    ).toThrow("déjà en mission");
  });

  it("fait passer une mission en 'ready' quand le temps est écoulé", () => {
    const state = initialState();
    let counter = 0;
    const { state: started } = startMission(
      state,
      "bandits_ravin",
      "pierre",
      null,
      1000,
      () => 0.5,
      () => `m${++counter}`
    );
    const mid = tickMissions(started, 1000 + 29_000);
    expect(mid.missions[0].status).toBe("in_progress");
    const done = tickMissions(started, 1000 + 30_000);
    expect(done.missions[0].status).toBe("ready");
  });

  it("collecte une mission réussie avec récompenses complètes", () => {
    const state = initialState();
    let counter = 0;
    const { state: started, instance } = startMission(
      state,
      "troll_montagne",
      "prince",
      null,
      1000,
      () => 0.01,
      () => `m${++counter}`
    );
    const ready = tickMissions(started, 1000 + 60_000);
    const { state: final, result } = collectMission(ready, instance.id);
    expect(result).not.toBeNull();
    expect(result!.success).toBe(true);
    expect(result!.xpGained).toBe(40);
    expect(result!.goldGained).toBe(12);
    expect(result!.itemGained?.id).toBe("totem_tempete");
    expect(final.heroes.prince.currentMissionId).toBeNull();
    expect(final.heroes.prince.gold).toBe(15 + 12);
    expect(final.heroes.prince.inventory).toContain("totem_tempete");
    expect(final.missions[0].status).toBe("collected");
  });

  it("collecte une mission échouée avec récompenses réduites", () => {
    const state = initialState();
    let counter = 0;
    const { state: started, instance } = startMission(
      state,
      "troll_montagne",
      "chamane",
      null,
      1000,
      () => 0.99,
      () => `m${++counter}`
    );
    const ready = tickMissions(started, 1000 + 60_000);
    const { state: final, result } = collectMission(ready, instance.id);
    expect(result!.success).toBe(false);
    expect(result!.xpGained).toBe(Math.floor(40 / 3));
    expect(result!.goldGained).toBe(0);
    expect(result!.itemGained).toBeNull();
    expect(final.heroes.chamane.currentMissionId).toBeNull();
  });
});

describe("engine - utilitaires", () => {
  it("formate le temps restant", () => {
    expect(formatRemaining(61_000, 0)).toBe("1:01");
    expect(formatRemaining(5000, 0)).toBe("0:05");
    expect(formatRemaining(0, 10_000)).toBe("0:00");
  });
});
