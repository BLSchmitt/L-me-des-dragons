// Statuts et approches sur le CONTENU D'ESSAI. « c_approches » (Force, 20 s, difficulté 14, 20 XP, 8 pièces, bijou_y) :
//   front  = la mission telle quelle ;
//   nuit   = Agilité, durée × 1,5, difficulté − 4, 12 XP, 30 pièces, arme_nuit ;
//   rituel = Magie, durée × 0,52, difficulté + 6, sans objet.
import { FIXTURE, cloneContent, newTeam } from "./__fixtures__/content";
import { checkDecline, checkStart, collectMission, declineMission, estimateChance, startMission, teamBreakdown, tickMissions } from "./missions";
import { successChance } from "./progression";
import { newGame } from "./save";
import { accessCondition, canLaunch, diffUnlocks, effectiveMission, isRepeatable, isResolved, isTroopUnlocked, missionStatus, unlockSnapshot } from "./story";
import { GameState } from "./types";
import { checkInvariants } from "./validate";

const C = FIXTURE;
const T0 = 1_800_000_000_000;
const DONE = { successes: 1, failures: 0, declines: 0 };
const APPROCHES = C.missions.c_approches;
/** Équipe réunie, h1 réussie : les missions secondaires sont ouvertes. */
const open = (over: Partial<GameState> = {}): GameState => ({ ...newTeam(), stats: { h1: DONE }, ...over });

function run(state: GameState, missionId: string, heroId: string, optionId: string | null, success = true) {
  const r = startMission(C, state, missionId, heroId, optionId, T0, success ? () => 0 : () => 0.999);
  if (!r.ok) throw new Error(r.error);
  const { state: next, result } = collectMission(C, tickMissions(r.state, r.instance.endTime), r.instance.id, r.instance.endTime);
  if (!result) throw new Error("collecte sans résultat");
  expect(checkInvariants(C, next)).toEqual([]);
  return { state: next, result, instance: r.instance };
}

describe("effectiveMission : la mission telle qu'elle se joue avec une approche", () => {
  it("applique difficulté, caractéristique, durée et récompenses de l'option, et rien d'autre", () => {
    expect(effectiveMission(APPROCHES, "nuit")).toEqual({
      ...APPROCHES, stat: "agilite", difficulty: 10, durationSec: 30, xpReward: 12, goldReward: 30, itemReward: "arme_nuit",
    });
  });

  it("ce que l'option ne dit pas reste celui de la mission ; « null » retire l'objet", () => {
    expect(effectiveMission(APPROCHES, "front")).toEqual(APPROCHES);
    const rituel = effectiveMission(APPROCHES, "rituel");
    expect(rituel).toMatchObject({ stat: "magie", difficulty: 20, durationSec: 10, xpReward: 20, goldReward: 8 }); // 10,4 s arrondi
    expect(rituel.itemReward).toBeUndefined();
  });

  it("sans option, option inconnue ou refus : la mission elle-même", () => {
    for (const optionId of [null, "zzz", ""]) expect(effectiveMission(APPROCHES, optionId)).toBe(APPROCHES);
    expect(effectiveMission(C.missions.c_unique, "non")).toBe(C.missions.c_unique);
    expect(effectiveMission(C.missions.c_simple, "front")).toBe(C.missions.c_simple);
  });

  it("un facteur de durée absurde est ignoré ; jamais moins d'une seconde", () => {
    const mission = cloneContent().missions.c_approches;
    const nuit = mission.choice!.options[1];
    for (const factor of [0, -2, NaN, Infinity]) {
      nuit.durationFactor = factor;
      expect(effectiveMission(mission, "nuit").durationSec).toBe(20);
    }
    nuit.durationFactor = 0.0001;
    expect(effectiveMission(mission, "nuit").durationSec).toBe(1);
  });

  it("ne modifie jamais la mission du contenu, et l'appliquer deux fois cumulerait : on part toujours de l'originale", () => {
    const before = JSON.stringify(APPROCHES);
    effectiveMission(APPROCHES, "nuit");
    expect(JSON.stringify(APPROCHES)).toBe(before);
  });

  it("chance, durée et récompenses réelles sont celles annoncées pour l'approche", () => {
    const state = open();
    // h_b : 8 en Agilité, 9 en Force, 2 en Magie
    expect(estimateChance(C, state, "c_approches", "h_b", "nuit")).toBe(successChance(C, 8, 10));
    expect(estimateChance(C, state, "c_approches", "h_b", "front")).toBe(successChance(C, 9, 14));
    expect(estimateChance(C, state, "c_approches", "h_b", "rituel")).toBe(successChance(C, 2, 20));
    for (const [optionId, durationMs, xp, gold, items] of [
      ["front", 20_000, 20, 8, ["bijou_y"]],
      ["nuit", 30_000, 12, 30, ["arme_nuit"]],
      ["rituel", 10_000, 20, 8, []],
    ] as const) {
      expect(teamBreakdown(C, state, "c_approches", "h_b", optionId, T0)).toMatchObject({ durationMs, error: null });
      const { instance, result } = run(state, "c_approches", "h_b", optionId);
      expect(instance.endTime - instance.startTime).toBe(durationMs);
      expect(result).toMatchObject({ success: true, xpGained: xp, goldGained: gold, itemsGained: items });
    }
  });

  it("un échec divise l'XP de l'approche, sans or ni objet", () => {
    expect(run(open(), "c_approches", "h_b", "nuit", false).result).toMatchObject({ xpGained: 3, goldGained: 0, itemsGained: [] });
  });
});

describe("missions uniques et répétables", () => {
  it("seule une mission secondaire marquée `repeatable` se refait ; jamais un chapitre", () => {
    expect(Object.values(C.missions).filter((m) => !isRepeatable(m)).map((m) => m.id)).toEqual([
      "c_unique", "c_rencontre", "c_rencontre_d", "c_de_b", "h1", "h2", "h3", "h4",
    ]);
    expect(isRepeatable({ ...C.missions.h1, repeatable: true })).toBe(false);
  });

  it("une mission secondaire unique : refusée après sa réussite, pour tous les héros", () => {
    const { state } = run(open(), "c_unique", "h_b", "oui");
    expect(missionStatus(C, state, "c_unique")).toBe("done");
    expect(isResolved(state, C.missions.c_unique)).toBe(true);
    expect(canLaunch(C, state, "c_unique")).toBe(false);
    for (const heroId of ["h_a", "h_b", "h_c"]) {
      const refused = startMission(C, state, "c_unique", heroId, "oui", T0 + 1e9, () => 0);
      expect(refused).toEqual({ ok: false, error: "done" });
    }
    expect(checkDecline(C, state, "c_unique", "non")).toBe("done");
  });

  it("une seule instance en vol, même avec un autre héros ; ni refus possible pendant ce temps", () => {
    const r = startMission(C, open(), "c_unique", "h_b", "oui", T0, () => 0);
    if (!r.ok) throw new Error(r.error);
    expect(missionStatus(C, r.state, "c_unique")).toBe("active");
    expect(checkStart(C, r.state, "c_unique", "h_a", "oui", T0)).toBe("already_active");
    expect(checkDecline(C, r.state, "c_unique", "non")).toBe("already_active");
    // prête mais pas encore collectée : toujours une seule
    expect(checkStart(C, tickMissions(r.state, r.instance.endTime), "c_unique", "h_a", "oui", r.instance.endTime)).toBe("already_active");
  });

  it("un échec ou un refus ne la ferme pas : on la retente jusqu'à la réussir", () => {
    const failed = run(open(), "c_unique", "h_b", "oui", false).state;
    expect(missionStatus(C, failed, "c_unique")).toBe("available");
    const declined = declineMission(C, failed, "c_unique", "non", T0);
    if (!declined.ok) throw new Error(declined.error);
    expect(missionStatus(C, declined.state, "c_unique")).toBe("available");
    expect(missionStatus(C, run(declined.state, "c_unique", "h_a", "oui").state, "c_unique")).toBe("done");
  });

  it("une mission répétable reste disponible après dix réussites et pendant qu'une équipe y est", () => {
    const state = open({ stats: { h1: DONE, c_simple: { successes: 10, failures: 0, declines: 0 } } });
    const r = startMission(C, state, "c_simple", "h_a", null, T0, () => 0);
    if (!r.ok) throw new Error(r.error);
    expect(missionStatus(C, r.state, "c_simple")).toBe("available");
    expect(checkStart(C, r.state, "c_simple", "h_b", null, T0)).toBeNull();
  });
});

describe("accès", () => {
  it("un héros imposé doit être dans l'équipe pour que la mission s'ouvre", () => {
    expect(accessCondition(C, C.missions.c_de_b)).toEqual({ type: "heroOwned", heroId: "h_b" });
    expect(missionStatus(C, newGame(C), "c_de_b")).toBe("locked");
    expect(missionStatus(C, newTeam(), "c_de_b")).toBe("available");
  });

  it("missions, chroniques et héros inconnus : fermés, sans exception", () => {
    for (const id of ["fantome", "__proto__", "constructor"]) {
      expect(missionStatus(C, open(), id)).toBe("locked");
      expect(isTroopUnlocked(C, open(), id)).toBe(false);
    }
  });
});

describe("photographie des déblocages, bataillons compris", () => {
  it("unlockSnapshot liste missions ouvertes, chroniques révélées et bataillons recrutables", () => {
    expect(unlockSnapshot(C, newGame(C))).toEqual({
      missionIds: ["c_simple", "c_choix", "c_objet", "c_equipe", "h1"],
      chronicleIds: ["lieu_depart"],
      troopTypeIds: ["tr_a", "tr_b"],
    });
  });

  it("la première réussite annonce le bataillon débloqué ; un échec n'annonce rien", () => {
    expect(run(open(), "c_unique", "h_b", "oui", false).result.unlocked.troopTypeIds).toEqual([]);
    const { result, state } = run(open(), "c_unique", "h_b", "oui");
    expect(result.unlocked).toEqual({ missionIds: [], chronicleIds: [], troopTypeIds: ["tr_c"] });
    expect(unlockSnapshot(C, state).troopTypeIds).toEqual(["tr_a", "tr_b", "tr_c"]);
  });

  it("diffUnlocks ne garde que les nouveautés", () => {
    const before = { missionIds: ["m1"], chronicleIds: ["c1"], troopTypeIds: ["t1"] };
    const after = { missionIds: ["m1", "m2"], chronicleIds: ["c1"], troopTypeIds: ["t2", "t1"] };
    expect(diffUnlocks(before, after)).toEqual({ missionIds: ["m2"], chronicleIds: [], troopTypeIds: ["t2"] });
    expect(diffUnlocks(after, after)).toEqual({ missionIds: [], chronicleIds: [], troopTypeIds: [] });
  });
});
