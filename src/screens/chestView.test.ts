import { content } from "../data";
import { newGame, lookup } from "../game/engine";
import type { GameState, MissionResult } from "../game/engine";
import { discoveries, extraPagesLine, missionRewards, resultRewards, returnViews, spokenRewardList } from "./chestView";

const NBSP = "\u00A0";

function fresh(patch: Partial<GameState> = {}): GameState {
  return { ...newGame(content), ...patch };
}

function resultOf(patch: Partial<MissionResult> = {}): MissionResult {
  return {
    missionId: "bandits_ravin",
    instanceId: "m1",
    heroId: "pierre",
    optionId: null,
    success: true,
    xpGained: 0,
    goldGained: 0,
    itemsGained: [],
    levelBefore: 1,
    levelAfter: 1,
    xpBefore: 0,
    xpAfter: 0,
    heroes: [],
    troops: [],
    consumableIds: [],
    text: null,
    unlocked: { missionIds: [], chronicleIds: [] },
    ...patch,
  } as MissionResult;
}

const hero = (patch: Partial<MissionResult["heroes"][number]> = {}): MissionResult["heroes"][number] => ({
  heroId: "pierre",
  xpGained: 20,
  levelBefore: 1,
  levelAfter: 1,
  xpBefore: 0,
  xpAfter: 20,
  leveledUp: false,
  hpLost: 0,
  hpAfter: 30,
  ...patch,
});

const troop = (patch: Partial<MissionResult["troops"][number]> = {}): MissionResult["troops"][number] => ({
  troopId: "t1",
  typeId: "fantassins",
  xpGained: 10,
  levelBefore: 1,
  levelAfter: 1,
  countBefore: 10,
  losses: 0,
  countAfter: 10,
  disbanded: false,
  ...patch,
});

describe("coffre promis", () => {
  test("l'objet d'abord, puis l'or et l'expérience ; un objet déjà possédé n'y est plus", () => {
    const mission = content.missions.bandits_ravin;
    const rewards = missionRewards(content, fresh(), mission);
    expect(rewards.map((r) => r.kind)).toEqual(["item", "gold", "xp"]);
    expect(rewards[0]).toMatchObject({ itemId: "armure_cuir", rarity: "vert", icon: "armor", detail: "Armure · +2 de puissance" });
    expect(rewards[1].value).toBe(`+${mission.goldReward}`);
    const owned = fresh({ inventory: { ...fresh().inventory, armure_cuir: 1 } });
    expect(missionRewards(content, owned, mission).map((r) => r.kind)).toEqual(["gold", "xp"]);
  });

  test("chaque mission du jeu promet au moins quelque chose, et se lit à voix haute", () => {
    for (const mission of Object.values(content.missions)) {
      const rewards = missionRewards(content, fresh(), mission);
      expect(rewards.length).toBeGreaterThan(0);
      expect(spokenRewardList(rewards)).not.toBe("");
    }
  });
});

describe("butin rapporté", () => {
  test("seulement ce qui a été gagné ; l'expérience de toute l'équipe", () => {
    const result = resultOf({ goldGained: 5, itemsGained: ["fiole_poison"], heroes: [hero(), hero({ heroId: "chamane", xpGained: 15 })] });
    expect(resultRewards(content, result).map((r) => [r.kind, r.value])).toEqual([
      ["item", `+${content.items.fiole_poison.powerBonus}`],
      ["gold", "+5"],
      ["xp", "+35"],
    ]);
  });

  test("échec : ni or ni objet", () => {
    expect(resultRewards(content, resultOf({ success: false, heroes: [hero({ xpGained: 4 })] })).map((r) => r.kind)).toEqual(["xp"]);
    expect(resultRewards(content, resultOf({ success: false }))).toEqual([]);
  });
});

describe("retour de l'équipe", () => {
  test("niveau gagné : barre pleine et annonce ; blessure et pertes", () => {
    const [first, second] = returnViews(
      content,
      resultOf({ heroes: [hero({ leveledUp: true, levelAfter: 2, xpBefore: 50, xpAfter: 10, hpLost: 8 })], troops: [troop({ losses: 3, countAfter: 7 })] }),
    );
    expect(first).toMatchObject({ xpBefore: 0.5, xpAfter: 1, levelUp: `Niveau${NBSP}2${NBSP}!`, loss: `−8${NBSP}PV` });
    expect(first.spoken).toContain("perd 8 points de vie");
    expect(second).toMatchObject({ family: "troop", emblemId: "fantassins", levelUp: null, loss: "−3" });
    expect(second.spoken).toContain("il en reste 7");
  });

  test("indemne : rien d'écrit ; bataillon dissous : c'est dit", () => {
    const [first, second] = returnViews(content, resultOf({ heroes: [hero()], troops: [troop({ losses: 10, countAfter: 0, disbanded: true, levelAfter: 2 })] }));
    expect(first).toMatchObject({ levelUp: null, loss: null });
    expect(second).toMatchObject({ levelUp: null, loss: "Dissous" });
  });
});

describe("découvertes", () => {
  test("les pages d'abord ; une mission plus disponible ou inconnue n'est pas proposée", () => {
    const pageId = Object.keys(content.chronicles)[0];
    const views = discoveries(content, fresh(), resultOf({ unlocked: { missionIds: ["bandits_ravin", "inconnue"], chronicleIds: [pageId, "inconnue"] } }));
    expect(views).toEqual([
      { key: `page-${pageId}`, kind: "page", chronicleId: pageId, title: lookup(content.chronicles, pageId)?.title },
      { key: "mission-bandits_ravin", kind: "contract", missionId: "bandits_ravin", title: content.missions.bandits_ravin.name },
    ]);
    expect(discoveries(content, fresh(), resultOf())).toEqual([]);
  });

  test("chapitre réussi : son récit d'abord, les pages en une ligne ; chapitre raté : rien à lire", () => {
    const pageId = Object.keys(content.chronicles)[0];
    const unlocked = { missionIds: [], chronicleIds: [pageId, "inconnue"] };
    const won = resultOf({ missionId: "pierre_01_serment", unlocked });
    expect(discoveries(content, fresh(), won)).toEqual([
      { key: "tale-pierre_01_serment", kind: "tale", missionId: "pierre_01_serment", title: content.missions.pierre_01_serment.name },
    ]);
    expect(extraPagesLine(content, won)).toBe(`+1${NBSP}page dans les Chroniques`);
    expect(discoveries(content, fresh(), resultOf({ missionId: "pierre_01_serment", success: false }))).toEqual([]);
    expect(extraPagesLine(content, resultOf({ unlocked }))).toBeNull();
  });
});
