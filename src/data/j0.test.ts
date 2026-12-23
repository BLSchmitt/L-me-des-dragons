// Les 14 cas de l'ancien test du moteur (Jalon 0), portés à VALEURS IDENTIQUES sur le contenu réel :
// ces comportements chiffrés doivent rester vrais. Seule la forme des appels a changé (le contenu est
// passé en paramètre, un lancement interdit renvoie une erreur au lieu de lever, une mission à choix
// exige une option : là où le Jalon 0 lançait « sans choix », on lance avec l'option « nuit »).
// Lot « Équipes » : l'or et l'inventaire sont devenus COMMUNS (cas 5, 6 et 12) ; les gains d'une mission
// menée par un héros seul sont les mêmes.
import {
  addXp,
  collectMission,
  eligibleHeroes,
  equipItem,
  formatRemaining,
  heroPower,
  isHeroBusy,
  missionDifficulty,
  newGame,
  startMission,
  successChance,
  tickMissions,
  unequipSlot,
  xpForLevel,
} from "../game/engine";
import { content } from "./index";

function start(state: ReturnType<typeof newGame>, missionId: string, heroId: string, optionId: string | null, now: number, rng: () => number) {
  const r = startMission(content, state, missionId, heroId, optionId, now, rng);
  if (!r.ok) throw new Error(`lancement refusé : ${r.error}`);
  return r;
}

describe("Jalon 0 — XP et niveaux", () => {
  it("1. calcule le seuil d'XP par niveau", () => {
    expect(xpForLevel(content, 1)).toBe(100);
    expect(xpForLevel(content, 3)).toBe(300);
  });

  it("2. ajoute de l'XP sans level up", () => {
    const hero = newGame(content).heroes.pierre;
    const { hero: updated, leveledUp } = addXp(content, hero, 50);
    expect(updated.xp).toBe(50);
    expect(updated.level).toBe(1);
    expect(leveledUp).toBe(false);
  });

  it("3. passe un niveau quand le seuil est atteint", () => {
    const hero = newGame(content).heroes.pierre;
    const { hero: updated, leveledUp } = addXp(content, hero, 150);
    expect(updated.level).toBe(2);
    expect(updated.xp).toBe(50);
    expect(leveledUp).toBe(true);
  });
});

describe("Jalon 0 — équipement", () => {
  it("4. calcule la puissance effective avec l'équipement", () => {
    expect(heroPower(content, newGame(content), "pierre")).toBe(content.heroes.pierre.basePower + content.items.marteau_fer.powerBonus);
    expect(heroPower(content, newGame(content), "pierre")).toBe(12 + 3);
  });

  it("5. équipe un objet de l'inventaire et déséquipe un slot", () => {
    let state = newGame(content);
    state = { ...state, inventory: { ...state.inventory, armure_cuir: 1 } };
    state = equipItem(content, state, "prince", "armure_cuir");
    expect(state.heroes.prince.equipped.armor).toBe("armure_cuir");
    expect(heroPower(content, state, "prince")).toBe(14 + 5 + 2);
    state = unequipSlot(state, "prince", "armor");
    expect(state.heroes.prince.equipped.armor).toBeUndefined();
  });

  it("6. refuse d'équiper un objet absent de l'inventaire", () => {
    const result = equipItem(content, newGame(content), "pierre", "fiole_poison");
    expect(result.heroes.pierre.equipped.weapon).toBe("marteau_fer");
    expect(result.heroes.pierre.equipped.trinket).toBeUndefined();
  });
});

describe("Jalon 0 — missions", () => {
  it("7. calcule une chance de succès entre 5% et 95%", () => {
    expect(successChance(content, 10, 10)).toBeCloseTo(0.5);
    expect(successChance(content, 1, 1000)).toBe(0.05);
    expect(successChance(content, 1000, 1)).toBe(0.95);
  });

  it("8. applique le modificateur de difficulté du choix narratif", () => {
    const mission = content.missions.bandits_ravin;
    expect(missionDifficulty(mission, null)).toBe(8);
    expect(missionDifficulty(mission, "front")).toBe(8 + 5);
    expect(missionDifficulty(mission, "nuit")).toBe(8 - 5);
  });

  it("9. démarre une mission et verrouille le héros", () => {
    const now = 1_000_000;
    const { state: next, instance } = start(newGame(content), "bandits_ravin", "pierre", "nuit", now, () => 0.01);
    expect(instance.status).toBe("in_progress");
    expect(instance.endTime).toBe(now + 30_000);
    expect(instance.willSucceed).toBe(true);
    expect(isHeroBusy(next, "pierre")).toBe(true);
    expect(eligibleHeroes(content, next, "bandits_ravin", now)).not.toContain("pierre");
    expect(instance.optionId).toBe("nuit"); // le choix est porté par l'instance (plus par un drapeau)
  });

  it("10. refuse de démarrer si le héros est déjà en mission", () => {
    const { state } = start(newGame(content), "bandits_ravin", "pierre", "nuit", 0, () => 0.5);
    expect(startMission(content, state, "troll_montagne", "pierre", null, 0, () => 0.5)).toEqual({ ok: false, error: "hero_busy" });
  });

  it("11. fait passer une mission en 'ready' quand le temps est écoulé", () => {
    const { state: started } = start(newGame(content), "bandits_ravin", "pierre", "nuit", 1000, () => 0.5);
    const mid = tickMissions(started, 1000 + 29_000);
    expect(mid.missions[0].status).toBe("in_progress");
    const done = tickMissions(started, 1000 + 30_000);
    expect(done.missions[0].status).toBe("ready");
  });

  it("12. collecte une mission réussie avec récompenses complètes", () => {
    const { state: started, instance } = start(newGame(content), "troll_montagne", "prince", null, 1000, () => 0.01);
    const ready = tickMissions(started, 1000 + 60_000);
    const { state: final, result } = collectMission(content, ready, instance.id, 1000 + 60_000);
    expect(result).not.toBeNull();
    expect(result!.success).toBe(true);
    expect(result!.xpGained).toBe(40);
    expect(result!.goldGained).toBe(12);
    expect(result!.itemsGained).toEqual(["totem_tempete"]);
    expect(isHeroBusy(final, "prince")).toBe(false);
    expect(final.gold).toBe(33 + 12); // l'or est commun : 33 au départ (18 + 0 + 15 du Jalon 0)
    expect(final.inventory.totem_tempete).toBe(1);
    expect(final.missions).toEqual([]); // l'instance collectée est retirée (le Jalon 0 la gardait en « collected »)
  });

  it("13. collecte une mission échouée avec récompenses réduites", () => {
    const { state: started, instance } = start(newGame(content), "troll_montagne", "chamane", null, 1000, () => 0.99);
    const ready = tickMissions(started, 1000 + 60_000);
    const { state: final, result } = collectMission(content, ready, instance.id, 1000 + 60_000);
    expect(result!.success).toBe(false);
    expect(result!.xpGained).toBe(Math.floor(40 / 3));
    expect(result!.xpGained).toBe(13);
    expect(result!.goldGained).toBe(0);
    expect(result!.itemsGained).toEqual([]);
    expect(isHeroBusy(final, "chamane")).toBe(false);
  });
});

describe("Jalon 0 — utilitaires", () => {
  it("14. formate le temps restant", () => {
    expect(formatRemaining(61_000, 0)).toBe("1:01");
    expect(formatRemaining(5000, 0)).toBe("0:05");
    expect(formatRemaining(0, 10_000)).toBe("0:00");
  });
});
