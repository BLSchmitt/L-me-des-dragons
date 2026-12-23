// Sauvegarde : format v3, migrations v1 -> v2 -> v3 et réparations, sur le CONTENU D'ESSAI.
// (La migration des sauvegardes authentiques est testée sur le contenu réel : src/data/migration.test.ts.)
import { FIXTURE, withRules } from "./__fixtures__/content";
import { collectMission, missionDurationMs, startMission, tickMissions } from "./missions";
import { JOURNAL_MAX } from "./missions";
import { heroHp, heroReadyAt, isHeroWounded } from "./progression";
import {
  MAX_SANE_NUMBER,
  MAX_TIMESTAMP,
  SAVE_VERSION,
  loadSave,
  migrateV1,
  migrateV2,
  newGame,
  sanitizeState,
  serializeSave,
  startingInventory,
  startingTroopCaps,
} from "./save";
import { isHeroBusy, isTroopBusy, statsOf } from "./story";
import { recruitTroop } from "./troops";
import { GameState } from "./types";
import { checkInvariants } from "./validate";

const C = FIXTURE;
const T0 = 1_800_000_000_000;

/** Une sauvegarde au format v1 (Jalon 0), écrite avec les ids du contenu d'essai. */
function v1Save() {
  const hero = (id: string, over: object) => ({ id, name: "Nom v1", title: "Titre v1", basePower: 99, level: 1, xp: 0, gold: 0, inventory: [], equipped: {}, currentMissionId: null, ...over });
  const mission = (n: number, missionId: string, heroId: string, over: object) => ({
    id: `mission_${T0}_${n}`, missionId, heroId, startTime: T0 + n * 1000, endTime: T0 + n * 1000 + 10_000, status: "collected", willSucceed: true, choiceMade: null, ...over,
  });
  return {
    heroes: {
      h_a: hero("h_a", { level: 2, xp: 10, gold: 39, inventory: ["arme_a", "bijou_y", "bijou_y"], equipped: { weapon: "arme_a", trinket: "bijou_y" } }),
      h_b: hero("h_b", { gold: 3, inventory: ["bijou_b"], equipped: { trinket: "bijou_b" }, currentMissionId: `mission_${T0}_5` }),
      h_c: hero("h_c", { xp: 23, gold: 7, currentMissionId: `mission_${T0}_6` }),
    },
    missions: [
      mission(1, "c_simple", "h_a", {}),
      mission(2, "c_objet", "h_a", {}),
      mission(3, "c_objet", "h_a", {}),
      mission(4, "c_choix", "h_c", { willSucceed: false, choiceMade: "dur" }),
      mission(5, "c_objet", "h_b", { status: "in_progress", startTime: T0 + 400_000, endTime: T0 + 430_000 }),
      mission(6, "c_choix", "h_c", { status: "ready", choiceMade: "doux", startTime: T0 + 400_000, endTime: T0 + 420_000 }),
    ],
    narrativeFlags: {
      [`mission_${T0}_4`]: "dur",
      [`mission_${T0}_6`]: "doux",
      skip_c_choix: "refus",
      skip_fantome: "refus",
    },
  };
}

/** Une sauvegarde au format v2 (Fondations) : or et inventaire PAR HÉROS, un héros par mission. */
function v2State() {
  return {
    heroes: {
      h_a: { level: 2, xp: 10, gold: 39, inventory: ["arme_a", "bijou_y", "arme_z"], equipped: { weapon: "arme_z", trinket: "bijou_y" } },
      h_b: { level: 1, xp: 0, gold: 3, inventory: ["bijou_b", "bijou_y"], equipped: { trinket: "bijou_b" } },
      h_c: { level: 1, xp: 23, gold: 7, inventory: [], equipped: {} },
    },
    missions: [
      { id: "i7", missionId: "c_objet", heroId: "h_b", optionId: null, startTime: T0, endTime: T0 + 30_000, status: "in_progress", willSucceed: true },
      { id: "i8", missionId: "c_choix", heroId: "h_c", optionId: "doux", startTime: T0 - 20_000, endTime: T0, status: "ready", willSucceed: false },
    ],
    stats: { c_simple: { successes: 3, failures: 1, declines: 0 }, c_choix: { successes: 0, failures: 0, declines: 2 } },
    flags: { voie: "a" },
    journal: [{ at: T0 - 50_000, missionId: "c_simple", heroId: "h_a", optionId: null, outcome: "success" }],
    nextInstanceSeq: 9,
  };
}
const v2Save = (state: unknown = v2State(), savedAt: unknown = T0 + 5_000) => JSON.stringify({ version: 2, savedAt, state });

describe("partie neuve et format v3", () => {
  it("une partie neuve vient du contenu : héros au niveau 1, pleins points de vie ; or et inventaire COMMUNS", () => {
    const state = newGame(C);
    expect(state).toEqual<GameState>({
      heroes: {
        h_a: { level: 1, xp: 0, equipped: { weapon: "arme_a" }, hp: 20, hpAt: 0 },
        h_b: { level: 1, xp: 0, equipped: { trinket: "bijou_b" }, hp: 10, hpAt: 0 },
        h_c: { level: 1, xp: 0, equipped: {}, hp: 16, hpAt: 0 },
      },
      missions: [],
      stats: {},
      flags: {},
      journal: [],
      nextInstanceSeq: 1,
      gold: 12, // rules.startingGold
      inventory: { arme_a: 1, bijou_b: 1 }, // un exemplaire de chaque objet porté au départ
      consumables: {},
      troops: [],
      troopCaps: { tr_a: 2, tr_b: 1 },
      nextTroopSeq: 1,
    });
    expect(checkInvariants(C, state)).toEqual([]);
    expect(startingInventory(C)).toEqual({ arme_a: 1, bijou_b: 1 });
    expect(startingTroopCaps(C)).toEqual({ tr_a: 2, tr_b: 1 });
    // les objets du contenu ne sont pas partagés avec l'état
    state.heroes.h_a.equipped.armor = "armure_x";
    expect(C.heroes.h_a.startingEquipment).toEqual({ weapon: "arme_a" });
    expect(newGame(withRules({ startingGold: 40 })).gold).toBe(40);
  });

  it("deux héros qui portent le même objet au départ donnent deux exemplaires", () => {
    const content = JSON.parse(JSON.stringify(C)) as typeof C;
    content.heroes.h_c.startingEquipment = { weapon: "arme_a" };
    expect(newGame(content).inventory).toEqual({ arme_a: 2, bijou_b: 1 });
    expect(checkInvariants(content, newGame(content))).toEqual([]);
  });

  it("pas de sauvegarde : partie neuve, origine « new »", () => {
    expect(loadSave(C, null, T0)).toEqual({ state: newGame(C), origin: "new", repairs: [] });
  });

  it("l'enveloppe porte la version 3 et l'heure d'écriture", () => {
    expect(SAVE_VERSION).toBe(3);
    const file = JSON.parse(serializeSave(newGame(C), 1234));
    expect(file.version).toBe(3);
    expect(file.savedAt).toBe(1234);
    expect(file.state).toEqual(newGame(C));
  });

  it("l'aller-retour v3 est stable avec une équipe en vol, des bataillons, des consommables et un héros blessé", () => {
    let state: GameState = { ...newGame(C), gold: 60, consumables: { co_force: 2, co_pertes: 1 }, inventory: { ...newGame(C).inventory, armure_x: 1 } };
    for (const typeId of ["tr_a", "tr_a", "tr_b"]) {
      const recruited = recruitTroop(C, state, typeId);
      if (!recruited.ok) throw new Error(recruited.error);
      state = recruited.state;
    }
    const lost = startMission(C, state, "c_simple", "h_b", null, T0, () => 0.99);
    if (!lost.ok) throw new Error(lost.error);
    state = collectMission(C, tickMissions(lost.state, T0 + 10_000), lost.instance.id, T0 + 10_000).state; // h_b : 7 PV
    const team = startMission(C, state, "c_equipe", { heroIds: ["h_c", "h_a"], troopIds: ["t2", "t3"], consumableIds: ["co_force"] }, null, T0 + 11_000, () => 0);
    if (!team.ok) throw new Error(team.error);
    state = team.state;
    expect(checkInvariants(C, state)).toEqual([]);
    const loaded = loadSave(C, serializeSave(state, T0 + 12_000), T0 + 12_000);
    expect(loaded.origin).toBe("v3");
    expect(loaded.repairs).toEqual([]);
    expect(loaded.state).toEqual(state);
    expect(loaded.state.missions[0]).toMatchObject({ heroId: "h_c", heroIds: ["h_c", "h_a"], troopIds: ["t2", "t3"], consumableIds: ["co_force"] });
    expect(loaded.state.heroes.h_b.hp).toBe(7);
    expect(loaded.state.consumables).toEqual({ co_force: 1, co_pertes: 1 });
  });

  it("l'aller-retour v3 est stable : recharger ne change rien et ne répare rien", () => {
    let state = newGame(C);
    const started = startMission(C, state, "c_choix", "h_a", "doux", T0, () => 0);
    if (!started.ok) throw new Error(started.error);
    state = tickMissions(started.state, T0 + 20_000);
    state = collectMission(C, state, started.instance.id, T0 + 20_000).state;
    const again = startMission(C, state, "c_simple", "h_b", null, T0 + 21_000, () => 0.99);
    if (!again.ok) throw new Error(again.error);
    state = again.state;
    const loaded = loadSave(C, serializeSave(state, T0 + 22_000), T0 + 22_000);
    expect(loaded.origin).toBe("v3");
    expect(loaded.repairs).toEqual([]);
    expect(loaded.state).toEqual(state);
  });

  it("au chargement, les missions échues pendant la fermeture sont prêtes", () => {
    const started = startMission(C, newGame(C), "c_simple", "h_a", null, T0, () => 0);
    if (!started.ok) throw new Error(started.error);
    const raw = serializeSave(started.state, T0 + 1000);
    expect(loadSave(C, raw, T0 + 9_999).state.missions[0].status).toBe("in_progress");
    expect(loadSave(C, raw, T0 + 10_000).state.missions[0].status).toBe("ready");
    expect(loadSave(C, raw, T0 + 86_400_000).state.missions[0].status).toBe("ready");
  });

  it("au chargement, un recul d'horloge depuis la dernière écriture ne rallonge pas l'attente", () => {
    const started = startMission(C, newGame(C), "c_simple", "h_a", null, T0, () => 0);
    if (!started.ok) throw new Error(started.error);
    const raw = serializeSave(started.state, T0 + 4000); // il restait 6 s
    const now = T0 - 86_400_000;
    const loaded = loadSave(C, raw, now);
    expect(loaded.state.missions[0].endTime - now).toBe(6000);
    expect(loaded.repairs).toEqual([]);
    expect(loaded.state.heroes.h_a.hpAt).toBe(loaded.state.missions[0].endTime); // les points de vie suivent la mission recalée
  });

  it("au chargement, un héros blessé n'attend jamais plus que le temps de récupération prévu, quelle que soit l'horloge", () => {
    const base = newGame(C);
    const far = 50 * 365 * 86_400_000;
    for (const hpAt of [T0, T0 + far, T0 - far, MAX_TIMESTAMP]) {
      for (const savedAt of [T0, T0 + far, null]) {
        const state = { ...base, heroes: { ...base.heroes, h_b: { ...base.heroes.h_b, hp: 0, hpAt } } };
        const loaded = loadSave(C, JSON.stringify({ version: 3, savedAt, state }), T0).state;
        expect(checkInvariants(C, loaded)).toEqual([]);
        // 4 PV à regagner à 1 PV toutes les 12 s : 48 s au plus
        expect(heroReadyAt(C, loaded, "h_b") - T0).toBeLessThanOrEqual(48_000);
        expect(isHeroWounded(C, loaded, "h_b", T0 + 48_000)).toBe(false);
      }
    }
  });
});

describe("migration v2 -> v3", () => {
  const now = T0 + 10_000;
  const loaded = loadSave(C, v2Save(), now);
  const state = loaded.state;

  it("reconnaît le format v2 et produit un état valide, sans réparation", () => {
    expect(loaded.origin).toBe("v2");
    expect(loaded.repairs).toEqual([]);
    expect(checkInvariants(C, state)).toEqual([]);
  });

  it("or commun = somme de l'or des héros", () => {
    expect(state.gold).toBe(39 + 3 + 7);
  });

  it("inventaire commun = somme des inventaires : deux héros qui avaient le même objet donnent deux exemplaires", () => {
    expect(state.inventory).toEqual({ arme_a: 1, bijou_b: 1, bijou_y: 2, arme_z: 1 });
  });

  it("héros : niveau, XP et équipement conservés ; pleins points de vie ; plus d'or ni d'inventaire propres", () => {
    expect(state.heroes).toEqual({
      h_a: { level: 2, xp: 10, equipped: { weapon: "arme_z", trinket: "bijou_y" }, hp: 20, hpAt: 0 }, // jamais blessé, comme en partie neuve
      h_b: { level: 1, xp: 0, equipped: { trinket: "bijou_b" }, hp: 10, hpAt: 0 },
      h_c: { level: 1, xp: 23, equipped: {}, hp: 16, hpAt: 0 },
    });
    for (const heroId of ["h_a", "h_b", "h_c"]) {
      expect(heroHp(C, state, heroId, now)).toBe(C.heroes[heroId].maxHp);
      expect(isHeroWounded(C, state, heroId, now)).toBe(false);
    }
  });

  it("aucun bataillon, aucun consommable, limites de départ", () => {
    expect(state.troops).toEqual([]);
    expect(state.consumables).toEqual({});
    expect(state.troopCaps).toEqual({ tr_a: 2, tr_b: 1 });
    expect(state.nextTroopSeq).toBe(1);
  });

  it("missions en cours : l'équipe est le héros seul, mêmes id, heures, option et issue", () => {
    expect(state.missions).toEqual([
      { id: "i7", missionId: "c_objet", heroId: "h_b", heroIds: ["h_b"], troopIds: [], consumableIds: [], optionId: null, startTime: T0, endTime: T0 + 30_000, status: "in_progress", willSucceed: true },
      { id: "i8", missionId: "c_choix", heroId: "h_c", heroIds: ["h_c"], troopIds: [], consumableIds: [], optionId: "doux", startTime: T0 - 20_000, endTime: T0, status: "ready", willSucceed: false },
    ]);
    expect(state.nextInstanceSeq).toBe(9);
  });

  it("compteurs, drapeaux et journal recopiés tels quels", () => {
    const v2 = v2State();
    expect(state.stats).toEqual(v2.stats);
    expect(state.flags).toEqual(v2.flags);
    expect(state.journal).toEqual(v2.journal);
  });

  it("les missions migrées se terminent et se collectent avec les règles v3", () => {
    const ready = collectMission(C, state, "i8", now);
    expect(ready.result).toMatchObject({ success: false, heroId: "h_c", xpGained: 10, goldGained: 0 }); // 40 / 4
    expect(ready.result?.heroes).toEqual([
      { heroId: "h_c", xpGained: 10, levelBefore: 1, xpBefore: 23, levelAfter: 1, xpAfter: 33, leveledUp: false, hpLost: 4, hpAfter: 12 },
    ]);
    const end = T0 + 30_000;
    const won = collectMission(C, tickMissions(ready.state, end), "i7", end);
    // l'équipe possède déjà deux « bijou_y » : la récompense d'objet n'est pas redonnée
    expect(won.result).toMatchObject({ success: true, goldGained: 10, itemsGained: [], duplicateItem: "bijou_y" });
    expect(won.state.gold).toBe(49 + 10);
    expect(won.state.inventory.bijou_y).toBe(2);
    expect(checkInvariants(C, won.state)).toEqual([]);
    const next = startMission(C, won.state, "c_equipe", { heroIds: ["h_a", "h_b"] }, null, end, () => 0);
    expect(next.ok && next.instance.id).toBe("i9");
  });

  it("recharger la partie migrée, une fois écrite en v3, ne change plus rien", () => {
    const again = loadSave(C, serializeSave(state, now), now);
    expect(again).toEqual({ state, origin: "v3", repairs: [] });
  });

  it("un recul d'horloge depuis l'écriture v2 ne rallonge pas l'attente de la mission en cours", () => {
    const back = T0 + 5_000 - 86_400_000;
    const { state: shifted } = loadSave(C, v2Save(), back);
    expect(shifted.missions[0].endTime - back).toBe(25_000); // il restait 25 s à l'écriture
    expect(shifted.heroes).toEqual(state.heroes); // des héros jamais blessés ne sont pas touchés par le recalage
  });

  it("un même héros ne compte jamais deux fois le même objet ; les objets inconnus sont ignorés", () => {
    const v2 = v2State();
    v2.heroes.h_a.inventory = ["arme_a", "bijou_y", "bijou_y", "fantome", "arme_z"];
    expect(loadSave(C, v2Save(v2), now).state.inventory).toEqual({ arme_a: 1, bijou_b: 1, bijou_y: 2, arme_z: 1 });
  });

  it("un héros inconnu du contenu est retiré AVEC son or et ses objets : le pot commun ne reçoit que ceux des vrais héros", () => {
    const v2 = v2State();
    const heroes = { ...v2.heroes, intrus: { ...v2.heroes.h_a, gold: 500 } };
    const result = loadSave(C, v2Save({ ...v2, heroes }), now);
    expect(result.repairs).toEqual(["héros inconnu intrus retiré"]);
    expect(result.state).toEqual(state);
  });

  it("une v2 abîmée est migrée au mieux puis réparée : les objets de départ ne se perdent pas", () => {
    const v2 = { heroes: { h_a: { level: 3, xp: 5, gold: 4, inventory: [], equipped: { weapon: "arme_a", armor: "armure_x" } }, h_b: null } };
    const result = loadSave(C, v2Save(v2), now);
    expect(result.origin).toBe("v2");
    expect(checkInvariants(C, result.state)).toEqual([]);
    expect(result.state.gold).toBe(4);
    expect(result.state.inventory).toEqual({ arme_a: 1, bijou_b: 1 });
    expect(result.state.heroes.h_a).toMatchObject({ level: 3, xp: 5, equipped: { weapon: "arme_a" } });
    expect(result.repairs).toEqual(expect.arrayContaining(["objet de départ arme_a rendu", "h_a : emplacement armor vidé (armure_x invalide)", "héros h_b recréé"]));
  });

  it("migrateV2 ne lève sur aucune forme", () => {
    for (const weird of [null, 3, "x", [], {}, { heroes: 3 }, { heroes: { h_a: null, h_b: { gold: "riche", inventory: "sac" } }, missions: "x" }, { missions: [null, 3, {}, { heroId: 4 }] }]) {
      expect(() => migrateV2(C, weird)).not.toThrow();
      expect(checkInvariants(C, sanitizeState(C, migrateV2(C, weird), T0).state)).toEqual([]);
    }
  });
});

describe("migration v1 -> v3", () => {
  const now = T0 + 410_000;
  const loaded = loadSave(C, JSON.stringify(v1Save()), now);
  const state = loaded.state;

  it("reconnaît le format v1 et produit un état valide", () => {
    expect(loaded.origin).toBe("v1");
    expect(checkInvariants(C, state)).toEqual([]);
  });

  it("ne garde des héros que les faits (niveau, xp, équipement), avec pleins points de vie", () => {
    expect(state.heroes.h_a).toEqual({ level: 2, xp: 10, equipped: { weapon: "arme_a", trinket: "bijou_y" }, hp: 20, hpAt: 0 });
    expect(Object.keys(state.heroes.h_b).sort()).toEqual(["equipped", "hp", "hpAt", "level", "xp"]);
  });

  it("or et inventaire deviennent communs ; A8 — un objet en double chez un héros ne compte qu'une fois", () => {
    expect(state.gold).toBe(39 + 3 + 7);
    expect(state.inventory).toEqual({ arme_a: 1, bijou_b: 1, bijou_y: 1 });
    expect(loaded.repairs).toEqual([]);
  });

  it("transforme les missions collectées en compteurs et en journal", () => {
    expect(statsOf(state, "c_simple")).toEqual({ successes: 1, failures: 0, declines: 0 });
    expect(statsOf(state, "c_objet")).toEqual({ successes: 2, failures: 0, declines: 0 });
    expect(state.journal.map((e) => [e.missionId, e.heroId, e.optionId, e.outcome])).toEqual([
      ["c_simple", "h_a", null, "success"],
      ["c_objet", "h_a", null, "success"],
      ["c_objet", "h_a", null, "success"],
      ["c_choix", "h_c", "dur", "failure"],
    ]);
    expect(state.journal[0].at).toBe(T0 + 11_000); // heure de fin de l'instance v1
  });

  it("A2 — l'ancien drapeau « skip_<mission> » devient un refus compté ; rien d'autre", () => {
    expect(statsOf(state, "c_choix")).toEqual({ successes: 0, failures: 1, declines: 1 });
    expect(state.stats.fantome).toBeUndefined(); // refus d'une mission disparue : ignoré
  });

  it("abandonne les drapeaux v1 indexés par id d'instance", () => {
    expect(state.flags).toEqual({});
  });

  it("conserve les instances en vol (choiceMade -> optionId), leurs heures et leur issue", () => {
    expect(state.missions).toEqual([
      { id: `mission_${T0}_5`, missionId: "c_objet", heroId: "h_b", heroIds: ["h_b"], troopIds: [], consumableIds: [], optionId: null, startTime: T0 + 400_000, endTime: T0 + 430_000, status: "in_progress", willSucceed: true },
      { id: `mission_${T0}_6`, missionId: "c_choix", heroId: "h_c", heroIds: ["h_c"], troopIds: [], consumableIds: [], optionId: "doux", startTime: T0 + 400_000, endTime: T0 + 420_000, status: "ready", willSucceed: true },
    ]);
    expect(isHeroBusy(state, "h_b")).toBe(true);
    expect(isHeroBusy(state, "h_a")).toBe(false);
  });

  it("les instances conservées se terminent et se collectent ; les nouveaux ids ne les heurtent pas", () => {
    let next = tickMissions(state, T0 + 430_000);
    const a = collectMission(C, next, `mission_${T0}_5`, T0 + 430_000);
    // l'équipe possède déjà « bijou_y » (il était à h_a) : l'inventaire étant commun, il n'est pas redonné
    expect(a.result).toMatchObject({ success: true, itemsGained: [], duplicateItem: "bijou_y" });
    const b = collectMission(C, a.state, `mission_${T0}_6`, T0 + 430_000);
    expect(b.result).toMatchObject({ success: true, optionId: "doux", xpGained: 40 });
    next = b.state;
    const started = startMission(C, next, "c_simple", "h_a", null, T0 + 431_000, () => 0);
    if (!started.ok) throw new Error(started.error);
    expect(started.instance.id).toBe("i1");
    expect(checkInvariants(C, started.state)).toEqual([]);
  });

  it("migrateV1 ne lève sur aucune forme", () => {
    for (const weird of [{}, { heroes: 3 }, { heroes: { h_a: null }, missions: "x", narrativeFlags: [] }, { missions: [null, 3, {}, { status: "collected" }] }]) {
      expect(() => migrateV1(C, weird as Record<string, unknown>)).not.toThrow();
    }
  });
});

describe("sauvegardes abîmées", () => {
  const hostile: [string, string][] = [
    ["texte vide", ""],
    ["pas du JSON", "{oups"],
    ["null", "null"],
    ["nombre", "42"],
    ["chaîne", '"bonjour"'],
    ["tableau", "[]"],
    ["tableau d'objets", '[{"heroes":{}}]'],
    ["objet vide", "{}"],
    ["version future", '{"version":4,"state":{}}'],
    ["version 3 sans état", '{"version":3}'],
    ["version 3, état nul", '{"version":3,"state":null}'],
    ["version 3, état tableau", '{"version":3,"state":[]}'],
    ["version 3, état vide", '{"version":3,"savedAt":"hier","state":{}}'],
    ["version 3 : types faux partout", '{"version":3,"state":{"gold":"riche","inventory":[1,2],"consumables":"sac","troops":{"a":1},"troopCaps":[3],"nextTroopSeq":"x","heroes":{"h_a":{"level":"dix","xp":null,"hp":"plein","hpAt":{},"equipped":[]}},"missions":{"a":1}}}'],
    ["version 3 : clés piégées", '{"version":3,"state":{"inventory":{"__proto__":3,"constructor":2,"toString":1},"consumables":{"__proto__":3,"hasOwnProperty":1},"troopCaps":{"__proto__":9,"constructor":9},"troops":[{"id":"t1","typeId":"__proto__","count":3,"level":1,"xp":0},{"id":"__proto__","typeId":"tr_a","count":3,"level":1,"xp":0}],"missions":[{"id":"i1","missionId":"c_equipe","heroId":"h_a","heroIds":["h_a","__proto__","constructor"],"troopIds":["__proto__","t1"],"consumableIds":["constructor","__proto__"],"willSucceed":true,"startTime":0,"endTime":1,"status":"ready"}]}}'],
    ["version 3 : nombres démesurés", '{"version":3,"state":{"gold":1e308,"inventory":{"arme_a":1e308,"armure_x":-1e308},"consumables":{"co_force":1e308},"troopCaps":{"tr_a":1e308,"tr_b":-1e308},"troops":[{"id":"t1","typeId":"tr_a","count":1e308,"level":1e308,"xp":1e308},{"id":"t9007199254740993","typeId":"tr_a","count":1,"level":1,"xp":0}],"nextTroopSeq":1e308,"heroes":{"h_a":{"level":1,"xp":0,"hp":1e308,"hpAt":1e308,"equipped":{}},"h_b":{"level":1,"xp":0,"hp":-1e308,"hpAt":-1e308,"equipped":{}}}}}'],
    ["version 3 : trop de bataillons", JSON.stringify({ version: 3, savedAt: T0, state: { troops: Array.from({ length: 500 }, (_, i) => ({ id: `t${i + 1}`, typeId: i % 2 ? "tr_a" : "tr_b", count: 3, level: 1, xp: 0 })) } })],
    ["version 3 : équipe incohérente", JSON.stringify({ version: 3, savedAt: T0, state: { missions: [
      { id: "i1", missionId: "c_equipe", heroId: "h_a", heroIds: ["h_b", "h_a", "h_a", "h_c", "h_c"], troopIds: ["t1", "t1", "t2"], consumableIds: ["co_force", "co_force"], optionId: null, startTime: T0, endTime: T0 + 40_000, status: "in_progress", willSucceed: true },
      { id: "i2", missionId: "c_equipe", heroId: "h_c", heroIds: ["h_c", "h_b"], troopIds: ["t1"], consumableIds: [], optionId: null, startTime: T0, endTime: T0 + 40_000, status: "in_progress", willSucceed: false },
    ], troops: [{ id: "t1", typeId: "tr_a", count: 3, level: 1, xp: 0 }] } })],
    ["version 2 sans état", '{"version":2}'],
    ["version 2, état nul", '{"version":2,"state":null}'],
    ["version 2, état tableau", '{"version":2,"state":[]}'],
    ["version 2, état vide", '{"version":2,"savedAt":"hier","state":{}}'],
    ["v1 : héros nul", '{"heroes":null,"missions":null}'],
    ["v1 : héros tableau", '{"heroes":[],"missions":[]}'],
    ["v1 : missions seules", '{"missions":[{"id":"m1","missionId":"c_simple","heroId":"h_a","status":"in_progress","startTime":1,"endTime":2,"willSucceed":true}]}'],
    ["v1 : champs manquants", '{"heroes":{"h_a":{}}}'],
    ["v1 : types faux partout", '{"heroes":{"h_a":{"level":"dix","xp":null,"gold":{},"inventory":"sac","equipped":[]}},"missions":{"a":1},"narrativeFlags":"non"}'],
    ["clés piégées", '{"version":2,"state":{"heroes":{"__proto__":{"level":9},"constructor":{}},"stats":{"__proto__":{"successes":1},"toString":{"successes":1}},"missions":[{"id":"x","missionId":"__proto__","heroId":"constructor","willSucceed":true,"startTime":0,"endTime":1,"status":"ready"}],"flags":{"__proto__":"x"}}}'],
    ["nombres démesurés", '{"version":2,"state":{"heroes":{"h_a":{"level":1e308,"xp":1e308,"gold":-1e308,"inventory":[],"equipped":{}}},"nextInstanceSeq":1e308}}'],
    ["horodatages démesurés", '{"version":2,"savedAt":1e308,"state":{"missions":[{"id":"i1","missionId":"c_simple","heroId":"h_a","optionId":null,"startTime":-1e308,"endTime":-1e308,"status":"in_progress","willSucceed":true}],"journal":[{"at":1e308,"missionId":"c_simple","heroId":"h_a","optionId":null,"outcome":"success"}],"nextInstanceSeq":2}}'],
    ["heure d'écriture démesurée", `{"version":2,"savedAt":1e308,"state":{"missions":[{"id":"i1","missionId":"c_simple","heroId":"h_a","optionId":null,"startTime":${T0 - 1000},"endTime":${T0 + 9000},"status":"in_progress","willSucceed":true}],"nextInstanceSeq":2}}`],
    ["heure d'écriture négative", `{"version":2,"savedAt":-8e15,"state":{"missions":[{"id":"i1","missionId":"c_simple","heroId":"h_a","optionId":null,"startTime":${T0 - 1000},"endTime":${T0 + 9000},"status":"in_progress","willSucceed":true}],"nextInstanceSeq":2}}`],
    ["id d'instance au bord de 2^53", `{"version":2,"savedAt":${T0},"state":{"missions":[{"id":"i9007199254740991","missionId":"c_simple","heroId":"h_a","optionId":null,"startTime":${T0 - 1000},"endTime":${T0 + 9000},"status":"in_progress","willSucceed":true}],"nextInstanceSeq":1}}`],
    ["id d'instance à mille chiffres", `{"version":2,"savedAt":${T0},"state":{"missions":[{"id":"i${"9".repeat(1000)}","missionId":"c_simple","heroId":"h_a","optionId":null,"startTime":${T0 - 1000},"endTime":${T0 + 9000},"status":"in_progress","willSucceed":true}]}}`],
    ["drapeaux et journal gonflés", JSON.stringify({ version: 2, savedAt: T0, state: { flags: Object.fromEntries(Array.from({ length: 3000 }, (_, i) => [`f${i}`, "v".repeat(50)])), journal: Array.from({ length: 3000 }, (_, i) => ({ at: i, missionId: "h1", heroId: "h_a", optionId: null, outcome: "success" })) } })],
  ];

  it.each(hostile)("ne lève jamais et rend un état valide : %s", (_name, raw) => {
    let result: ReturnType<typeof loadSave> | undefined;
    expect(() => {
      result = loadSave(C, raw, T0);
    }).not.toThrow();
    expect(checkInvariants(C, result!.state)).toEqual([]);
    expect(Object.keys(result!.state.heroes)).toEqual(["h_a", "h_b", "h_c"]);
    // l'état rendu se sauvegarde et se recharge à l'identique
    const again = loadSave(C, serializeSave(result!.state, T0), T0);
    expect(again.state).toEqual(result!.state);
    expect(again.repairs).toEqual([]);
  });

  it("classe l'origine : illisible = « corrupt », forme v1 partielle = « v1 »", () => {
    const origin = (raw: string) => loadSave(C, raw, T0).origin;
    expect(origin("{oups")).toBe("corrupt");
    expect(origin("null")).toBe("corrupt");
    expect(origin("[]")).toBe("corrupt");
    expect(origin("{}")).toBe("corrupt");
    expect(origin('{"version":4,"state":{}}')).toBe("corrupt");
    expect(origin('{"version":3}')).toBe("corrupt");
    expect(origin('{"version":2}')).toBe("corrupt");
    expect(origin('{"heroes":{"h_a":{}}}')).toBe("v1");
    expect(origin('{"missions":[]}')).toBe("v1");
    expect(origin('{"version":2,"state":{}}')).toBe("v2");
    expect(origin('{"version":3,"state":{}}')).toBe("v3");
  });

  it("répare or, inventaire, héros, équipement, compteurs et drapeaux en gardant le reste", () => {
    const candidate = {
      gold: 12.9,
      inventory: { arme_a: 1, fantome: 2, bijou_y: 1, armure_x: 0, arme_z: "deux" },
      heroes: {
        h_a: { level: 2, xp: 30, hp: 99, hpAt: "hier", equipped: { weapon: "bijou_y", trinket: "bijou_y", armor: "armure_x" } },
        h_b: "abîmé",
        intrus: { level: 1, xp: 0, hp: 5, hpAt: 0, equipped: {} },
      },
      stats: { c_simple: { successes: 2, failures: -4, declines: "x" }, fantome: { successes: 1, failures: 0, declines: 0 }, c_objet: 3 },
      flags: { voie: "a", nombre: 4 },
      journal: [
        { at: 5, missionId: "c_simple", heroId: "h_a", optionId: null, outcome: "success" },
        { at: 6, missionId: "fantome", heroId: "h_a", optionId: null, outcome: "success" },
        { at: "tard", missionId: "c_choix", heroId: "intrus", optionId: 3, outcome: "declined" },
        { at: 7, missionId: "c_simple", heroId: "h_a", optionId: null, outcome: "gagné" },
        "ligne",
      ],
      missions: [],
      nextInstanceSeq: 4,
    };
    const { state, repairs } = sanitizeState(C, candidate, T0);
    expect(checkInvariants(C, state)).toEqual([]);
    expect(state.gold).toBe(12);
    expect(state.inventory).toEqual({ arme_a: 1, bijou_y: 1, bijou_b: 1 }); // « bijou_b », objet de départ, est rendu
    expect(state.heroes.h_a).toEqual({ level: 2, xp: 30, equipped: { trinket: "bijou_y" }, hp: 20, hpAt: T0 });
    expect(state.heroes.h_b).toEqual(newGame(C).heroes.h_b); // recréé
    expect(state.heroes.h_c).toEqual(newGame(C).heroes.h_c); // absent de la sauvegarde : ajouté
    expect(state.heroes.intrus).toBeUndefined();
    expect(state.stats).toEqual({ c_simple: { successes: 2, failures: 0, declines: 0 } });
    expect(state.flags).toEqual({ voie: "a" });
    expect(state.journal).toEqual([
      { at: 5, missionId: "c_simple", heroId: "h_a", optionId: null, outcome: "success" },
      { at: T0, missionId: "c_choix", heroId: null, optionId: null, outcome: "declined" },
    ]);
    expect(state.nextInstanceSeq).toBe(4);
    expect(repairs).toEqual(
      expect.arrayContaining([
        "or corrigé",
        "objet fantome retiré de l'inventaire (inconnu ou nombre invalide)",
        "objet armure_x retiré de l'inventaire (inconnu ou nombre invalide)",
        "objet arme_z retiré de l'inventaire (inconnu ou nombre invalide)",
        "objet de départ bijou_b rendu",
        "h_a : emplacement weapon vidé (bijou_y invalide)",
        "h_a : emplacement armor vidé (armure_x invalide)",
        "h_a : points de vie corrigés",
        "héros h_b recréé",
        "héros h_c recréé",
        "héros inconnu intrus retiré",
        "compteur c_simple corrigé",
        "compteur fantome retiré",
        "compteur c_objet retiré",
        "drapeau nombre retiré",
      ])
    );
  });

  it("A3 — niveau au-dessus du maximum ramené au maximum, XP excédentaire convertie", () => {
    const fix = (h: object) => sanitizeState(C, { heroes: { h_a: { level: 1, xp: 0, hp: 20, hpAt: 0, equipped: {}, ...h } } }, T0).state.heroes.h_a;
    expect(fix({ level: 42, xp: 17 })).toMatchObject({ level: 5, xp: 0 });
    expect(fix({ level: 5, xp: 999 })).toMatchObject({ level: 5, xp: 0 });
    expect(fix({ level: 1, xp: 170 })).toMatchObject({ level: 3, xp: 20 });
    expect(fix({ level: 0, xp: -5 })).toMatchObject({ level: 1, xp: 0 });
    expect(fix({ level: 2.7, xp: 10.9 })).toMatchObject({ level: 2, xp: 10 });
    // le plafond suit les règles du contenu
    const low = withRules({ maxLevel: 2 });
    expect(sanitizeState(low, { heroes: { h_a: { level: 4, xp: 3, hp: 20, hpAt: 0, equipped: {} } } }, T0).state.heroes.h_a).toMatchObject({ level: 2, xp: 0 });
  });

  describe("v3 abîmée : or, inventaire, points de vie, consommables, bataillons", () => {
    const base = newGame(C);
    const fix = (over: object) => sanitizeState(C, { ...base, ...over }, T0);
    const heroesWith = (heroId: string, over: object) => ({ ...base.heroes, [heroId]: { ...base.heroes[heroId], ...over } });

    it("or : entier borné, jamais négatif", () => {
      expect(fix({ gold: -3 })).toMatchObject({ state: { gold: 0 }, repairs: ["or corrigé"] });
      expect(fix({ gold: 7.9 }).state.gold).toBe(7);
      expect(fix({ gold: MAX_SANE_NUMBER * 10 }).state.gold).toBe(MAX_SANE_NUMBER);
      expect(fix({ gold: "beaucoup" }).state.gold).toBe(0);
      expect(fix({ gold: 0 }).repairs).toEqual([]);
    });

    it("inventaire : objets connus, exemplaires entiers ≥ 1 ; les objets de départ sont toujours rendus", () => {
      const { state, repairs } = fix({ inventory: { arme_a: 3.7, armure_x: 2, fantome: 1, arme_z: -1 } });
      expect(state.inventory).toEqual({ arme_a: 3, armure_x: 2, bijou_b: 1 });
      expect(repairs).toEqual([
        "objet arme_a : nombre d'exemplaires corrigé",
        "objet fantome retiré de l'inventaire (inconnu ou nombre invalide)",
        "objet arme_z retiré de l'inventaire (inconnu ou nombre invalide)",
        "objet de départ bijou_b rendu",
      ]);
      expect(fix({ inventory: "sac" })).toMatchObject({ state: { inventory: { arme_a: 1, bijou_b: 1 } }, repairs: ["inventaire illisible : objets de départ rendus"] });
      expect(checkInvariants(C, state)).toEqual([]);
    });

    it("équipement : jamais plus d'exemplaires portés que possédés (le premier héros du contenu garde l'objet)", () => {
      const heroes = { ...heroesWith("h_a", { equipped: { weapon: "arme_a", armor: "armure_x" } }), h_c: { ...base.heroes.h_c, equipped: { armor: "armure_x" } } };
      const one = fix({ inventory: { ...base.inventory, armure_x: 1 }, heroes });
      expect(one.state.heroes.h_a.equipped).toEqual({ weapon: "arme_a", armor: "armure_x" });
      expect(one.state.heroes.h_c.equipped).toEqual({});
      expect(one.repairs).toEqual(["h_c : emplacement armor vidé (armure_x invalide)"]);
      expect(checkInvariants(C, one.state)).toEqual([]);
      // avec deux exemplaires, les deux le gardent
      expect(fix({ inventory: { ...base.inventory, armure_x: 2 }, heroes }).repairs).toEqual([]);
    });

    it("équipement : un objet exclusif porté par un autre héros lui est retiré, et reste au pot commun", () => {
      const heroes = { ...heroesWith("h_b", { equipped: {} }), h_c: { ...base.heroes.h_c, equipped: { trinket: "bijou_b" } } };
      const { state, repairs } = fix({ heroes });
      expect(state.heroes.h_c.equipped).toEqual({});
      expect(state.inventory.bijou_b).toBe(1);
      expect(repairs).toEqual(["h_c : emplacement trinket vidé (bijou_b invalide)"]);
      expect(checkInvariants(C, state)).toEqual([]);
    });

    it("points de vie : entier de 0 au maximum du héros ; heure illisible ramenée à maintenant", () => {
      const hp = (over: object) => fix({ heroes: heroesWith("h_b", over) }).state.heroes.h_b;
      expect(hp({ hp: 99 })).toMatchObject({ hp: 10, hpAt: 0 });
      expect(hp({ hp: -4 })).toMatchObject({ hp: 0 });
      expect(hp({ hp: 3.9 })).toMatchObject({ hp: 3 });
      expect(hp({ hp: "plein" })).toMatchObject({ hp: 10 });
      expect(hp({ hp: 2, hpAt: "hier" })).toEqual({ ...base.heroes.h_b, hp: 2, hpAt: T0 });
      expect(hp({ hp: 2, hpAt: 1e308 })).toMatchObject({ hp: 2, hpAt: T0 });
      expect(fix({ heroes: heroesWith("h_b", { hp: 99 }) }).repairs).toEqual(["h_b : points de vie corrigés"]);
      expect(fix({ heroes: heroesWith("h_b", { hp: 0, hpAt: T0 - 5 }) }).repairs).toEqual([]); // 0 est permis : blessé, pas mort
    });

    it("consommables : ids connus, stock entier ≥ 1", () => {
      const { state, repairs } = fix({ consumables: { co_force: 2, co_duree: 0, fantome: 4, co_armes: 1.5 } });
      expect(state.consumables).toEqual({ co_force: 2, co_armes: 1 });
      expect(repairs).toEqual([
        "consommable co_duree retiré (inconnu ou nombre invalide)",
        "consommable fantome retiré (inconnu ou nombre invalide)",
        "consommable co_armes : stock corrigé",
      ]);
      expect(fix({ consumables: [1, 2] })).toMatchObject({ state: { consumables: {} }, repairs: ["consommables illisibles retirés"] });
    });

    it("limites : une par type, entre la limite de départ et la limite maximale", () => {
      expect(fix({ troopCaps: { tr_a: 3, tr_b: 1 } })).toMatchObject({ state: { troopCaps: { tr_a: 3, tr_b: 1 } }, repairs: [] });
      const { state, repairs } = fix({ troopCaps: { tr_a: 99, tr_b: 0, fantome: 2 } });
      expect(state.troopCaps).toEqual({ tr_a: 3, tr_b: 1 });
      expect(repairs).toEqual(["limite de tr_a corrigée", "limite de tr_b corrigée", "limite du type inconnu fantome retirée"]);
      expect(fix({ troopCaps: {} })).toMatchObject({ state: { troopCaps: { tr_a: 2, tr_b: 1 } }, repairs: [] }); // un type ajouté par une mise à jour apparaît tout seul
      expect(fix({ troopCaps: "x" }).repairs).toEqual(["limites de bataillons illisibles : limites de départ"]);
    });

    it("bataillons : id « t<n> » unique, type connu, effectif et niveau bornés", () => {
      const { state, repairs } = fix({
        troops: [
          { id: "t1", typeId: "tr_a", count: 5, level: 2, xp: 10 }, // sain
          { id: "t1", typeId: "tr_a", count: 5, level: 1, xp: 0 }, // doublon
          { id: "t2", typeId: "fantome", count: 5, level: 1, xp: 0 },
          { id: "x3", typeId: "tr_a", count: 5, level: 1, xp: 0 },
          { id: "t4", typeId: "tr_a", count: 0, level: 1, xp: 0 }, // effectif nul : il aurait dû être dissous
          { id: "t5", typeId: "tr_b", count: 99, level: 9, xp: 7 },
          null,
        ],
        nextTroopSeq: 2,
      });
      expect(state.troops).toEqual([
        { id: "t1", typeId: "tr_a", count: 5, level: 2, xp: 10 },
        { id: "t5", typeId: "tr_b", count: 5, level: 3, xp: 0 },
      ]);
      expect(state.nextTroopSeq).toBe(6); // au-dessus de tout id existant
      expect(repairs).toEqual([
        "bataillon t1 retiré (doublon ou effectif nul)",
        "bataillon illisible retiré",
        "bataillon illisible retiré",
        "bataillon t4 retiré (doublon ou effectif nul)",
        "bataillon t5 : effectif/niveau/xp corrigés",
        "bataillon illisible retiré",
      ]);
      expect(checkInvariants(C, state)).toEqual([]);
    });

    it("bataillons : l'XP excédentaire est convertie en niveaux, comme pour les héros", () => {
      expect(fix({ troops: [{ id: "t1", typeId: "tr_a", count: 8, level: 1, xp: 60 }] }).state.troops[0]).toMatchObject({ level: 2, xp: 10 });
    });

    it("bataillons : jamais plus que la limite maximale du type ni que le total permis ; la limite sauvegardée est relevée au besoin", () => {
      const many = [1, 2, 3, 4].map((n) => ({ id: `t${n}`, typeId: "tr_a", count: 3, level: 1, xp: 0 }));
      const { state, repairs } = fix({ troops: many });
      expect(state.troops.map((t) => t.id)).toEqual(["t1", "t2", "t3"]); // tr_a : 3 au plus
      expect(state.troopCaps.tr_a).toBe(3); // 3 bataillons pour une limite sauvegardée de 2
      expect(repairs).toEqual(["limite de tr_a relevée à 3", "bataillon t4 retiré (au-delà de la limite)"]);
      expect(state.nextTroopSeq).toBe(4);
      const total = fix({ troops: [...many.slice(0, 3), { id: "t5", typeId: "tr_b", count: 3, level: 1, xp: 0 }, { id: "t6", typeId: "tr_b", count: 3, level: 1, xp: 0 }] });
      expect(total.state.troops.map((t) => t.id)).toEqual(["t1", "t2", "t3", "t5"]); // 4 au total, 1 seul tr_b
      expect(checkInvariants(C, total.state)).toEqual([]);
    });

    it("le compteur de bataillons repart au-dessus de tout id existant", () => {
      expect(fix({ troops: [{ id: "t41", typeId: "tr_a", count: 3, level: 1, xp: 0 }], nextTroopSeq: 3 }).state.nextTroopSeq).toBe(42);
      expect(fix({ nextTroopSeq: 90 }).state.nextTroopSeq).toBe(90);
      expect(fix({ nextTroopSeq: "x" }).state.nextTroopSeq).toBe(1);
    });
  });

  describe("instances : on garde ce qui est sain, et un héros n'est jamais bloqué", () => {
    const instance = (over: Record<string, unknown>) => ({
      id: "i1",
      missionId: "c_simple",
      heroId: "h_a",
      heroIds: [typeof over.heroId === "string" ? over.heroId : "h_a"],
      troopIds: [],
      consumableIds: [],
      optionId: null,
      startTime: T0,
      endTime: T0 + 10_000,
      status: "in_progress",
      willSucceed: true,
      ...over,
    });
    const fix = (missions: unknown, extra: object = {}) => sanitizeState(C, { heroes: {}, missions, ...extra }, T0);

    it("une instance saine est conservée telle quelle", () => {
      const { state, repairs } = sanitizeState(C, { ...newGame(C), missions: [instance({})], nextInstanceSeq: 2 }, T0);
      expect(state.missions).toEqual([instance({})]);
      expect(repairs).toEqual([]);
    });

    it.each<[string, Record<string, unknown>, string]>([
      ["mission inconnue", { missionId: "fantome" }, "instance i1 retirée (mission, héros ou issue invalide)"],
      ["héros inconnu", { heroId: "personne" }, "instance i1 retirée (mission, héros ou issue invalide)"],
      ["issue absente", { willSucceed: "oui" }, "instance i1 retirée (mission, héros ou issue invalide)"],
      ["héros non autorisé pour une mission d'histoire", { missionId: "h1", heroId: "h_b" }, "instance i1 retirée (héros non autorisé)"],
    ])("retire une instance orpheline : %s", (_name, over, repair) => {
      const { state, repairs } = fix([instance(over)]);
      expect(state.missions).toEqual([]);
      expect(repairs).toContain(repair);
      expect(isHeroBusy(state, "h_a")).toBe(false);
    });

    it("retire les instances sans id, non objets, et les doublons (id, héros, mission d'histoire)", () => {
      const { state, repairs } = fix([
        null,
        "x",
        instance({ id: "" }),
        instance({}),
        instance({ heroId: "h_b" }), // même id
        instance({ id: "i2" }), // même héros
        instance({ id: "i3", heroId: "h_b" }), // contrat mené en parallèle par un autre héros : permis (A7)
      ]);
      expect(state.missions.map((m) => [m.id, m.heroId])).toEqual([["i1", "h_a"], ["i3", "h_b"]]);
      expect(repairs.filter((r) => r.includes("doublon"))).toHaveLength(2);
      expect(repairs.filter((r) => r === "instance illisible retirée")).toHaveLength(3);
      expect(state.nextInstanceSeq).toBe(4);
    });

    it("équipe : reconstituée autour du chef ; équipiers et bataillons invalides retirés, l'instance reste jouable", () => {
      const troops = [
        { id: "t1", typeId: "tr_a", count: 3, level: 1, xp: 0 },
        { id: "t2", typeId: "tr_a", count: 3, level: 1, xp: 0 },
      ];
      const { state, repairs } = fix(
        [
          instance({ missionId: "c_equipe", heroIds: ["h_a", "h_b", "h_b", "personne"], troopIds: ["t1", "t1", "t9"], consumableIds: ["co_force", "co_force", "fantome"], endTime: T0 + 40_000 }),
          instance({ id: "i2", missionId: "c_equipe", heroId: "h_c", heroIds: ["h_c", "h_b"], troopIds: ["t1", "t2"], endTime: T0 + 40_000 }),
        ],
        { troops }
      );
      expect(state.missions.map((m) => [m.heroIds, m.troopIds, m.consumableIds])).toEqual([
        [["h_a", "h_b"], ["t1"], ["co_force"]],
        [["h_c"], ["t2"], []], // h_b et t1 sont déjà dans la première équipe
      ]);
      expect(repairs).toEqual(
        expect.arrayContaining([
          "instance i1 : équipier h_b retiré",
          "instance i1 : équipier personne retiré",
          "instance i1 : bataillon t1 retiré",
          "instance i1 : bataillon t9 retiré",
          "instance i1 : consommable co_force retiré",
          "instance i1 : consommable fantome retiré",
          "instance i2 : équipier h_b retiré",
          "instance i2 : bataillon t1 retiré",
        ])
      );
      expect(checkInvariants(C, state)).toEqual([]);
      expect([isTroopBusy(state, "t1"), isTroopBusy(state, "t2")]).toEqual([true, true]);
      // les deux équipes se collectent
      let next = tickMissions(state, T0 + 40_000);
      for (const id of ["i1", "i2"]) {
        const collected = collectMission(C, next, id, T0 + 40_000);
        expect(collected.result).not.toBeNull();
        next = collected.state;
      }
      expect(next.missions).toEqual([]);
    });

    it("équipe : listes absentes ou chef absent de la liste -> le chef seul, ou en tête", () => {
      const bare = { id: "i1", missionId: "c_equipe", heroId: "h_b", optionId: null, startTime: T0, endTime: T0 + 40_000, status: "in_progress", willSucceed: true };
      const alone = fix([bare]);
      expect(alone.state.missions[0]).toMatchObject({ heroId: "h_b", heroIds: ["h_b"], troopIds: [], consumableIds: [] });
      expect(alone.repairs).toEqual(expect.arrayContaining(["instance i1 : équipe reconstituée autour de h_b", "instance i1 : listes de l'équipe recréées"]));
      const reordered = fix([{ ...bare, heroIds: ["h_a", "h_c"], troopIds: [], consumableIds: [] }]);
      expect(reordered.state.missions[0].heroIds).toEqual(["h_b", "h_a", "h_c"]);
      // sans `heroId` : le premier de la liste devient le chef
      const { heroId: _dropped, ...noChief } = bare;
      expect(fix([{ ...noChief, heroIds: ["h_c", "h_a"], troopIds: [], consumableIds: [] }]).state.missions[0]).toMatchObject({ heroId: "h_c", heroIds: ["h_c", "h_a"] });
    });

    it("équipe : jamais plus de membres que les emplacements de la mission", () => {
      const { state } = fix([instance({ heroIds: ["h_a", "h_b"], troopIds: ["t1"], consumableIds: ["co_force"] })], { troops: [{ id: "t1", typeId: "tr_a", count: 3, level: 1, xp: 0 }] });
      expect(state.missions[0]).toMatchObject({ heroIds: ["h_a"], troopIds: [], consumableIds: [] }); // c_simple : un héros, rien d'autre
      expect(isHeroBusy(state, "h_b")).toBe(false);
      expect(isTroopBusy(state, "t1")).toBe(false);
    });

    it("A7 — retire l'instance d'une mission d'histoire déjà réussie", () => {
      const { state, repairs } = fix([instance({ missionId: "h1" })], { stats: { h1: { successes: 1, failures: 0, declines: 0 } } });
      expect(state.missions).toEqual([]);
      expect(repairs).toContain("instance i1 retirée (mission d'histoire déjà réussie)");
    });

    it("A2 — une option inconnue ou de refus est retirée de l'instance, qui reste jouable", () => {
      const { state, repairs } = fix([instance({ missionId: "c_choix", optionId: "refus" }), instance({ id: "i2", heroId: "h_b", missionId: "c_choix", optionId: "zzz" }), instance({ id: "i3", heroId: "h_c", missionId: "c_choix", optionId: "doux" })]);
      expect(state.missions.map((m) => m.optionId)).toEqual([null, null, "doux"]);
      expect(repairs.filter((r) => r.includes("option invalide retirée"))).toHaveLength(2);
    });

    it("horaires ou statut illisibles : l'instance est rendue prête tout de suite", () => {
      for (const over of [{ startTime: "tôt" }, { endTime: null }, { endTime: T0 - 1 }, { startTime: NaN }, { status: "en_route" }, { status: undefined }]) {
        const { state, repairs } = fix([instance(over)]);
        expect(state.missions).toEqual([instance({ startTime: T0, endTime: T0, status: "ready" })]);
        expect(repairs).toContain("instance i1 : horaires ou statut invalides, rendue prête");
      }
    });

    it("une instance ne dure jamais plus que sa mission (heure de fin dans un futur lointain)", () => {
      const { state, repairs } = fix([instance({ endTime: T0 + 365 * 86_400_000 })]);
      expect(state.missions[0].endTime).toBe(T0 + 10_000);
      expect(repairs).toContain("instance i1 : durée ramenée à celle de la mission");
    });

    it("jamais de héros bloqué : quelles que soient les heures, l'attente après chargement ≤ durée de la mission", () => {
      const far = 50 * 365 * 86_400_000;
      const times: [number, number][] = [
        [T0 + far, T0 + far + 10_000], // lancée « dans le futur »
        [T0, T0 + far], // fin dans le futur lointain
        [T0 - far, T0 + far],
        [T0 + far, T0 + 2 * far],
        [-far, far],
        [T0 - 5000, T0 + 5000],
      ];
      for (const [startTime, endTime] of times) {
        const raw = JSON.stringify({ version: 3, savedAt: T0, state: { ...newGame(C), missions: [instance({ startTime, endTime })], nextInstanceSeq: 2 } });
        for (const now of [T0, T0 - far, T0 + far]) {
          const { state } = loadSave(C, raw, now);
          expect(checkInvariants(C, state)).toEqual([]);
          const m = state.missions[0];
          const wait = m.status === "ready" ? 0 : m.endTime - now;
          expect(wait).toBeLessThanOrEqual(missionDurationMs(C.missions.c_simple));
          expect(tickMissions(state, now + 10_000).missions[0].status).toBe("ready");
        }
      }
    });

    it("les reliquats « collected » d'une v1 sont élagués sans bruit", () => {
      const { state, repairs } = fix([instance({ status: "collected" })]);
      expect(state.missions).toEqual([]);
      expect(repairs.filter((r) => r.includes("instance"))).toEqual([]);
    });

    it("le compteur d'ids repart au-dessus de tout id existant", () => {
      expect(fix([instance({ id: "i41" })], { nextInstanceSeq: 3 }).state.nextInstanceSeq).toBe(42);
      expect(fix([instance({ id: "i2" })], { nextInstanceSeq: 90 }).state.nextInstanceSeq).toBe(90);
      expect(fix([], { nextInstanceSeq: "x" }).state.nextInstanceSeq).toBe(1);
    });

    it("un id « i<n> » démesuré est renuméroté : deux lancements suivants reçoivent des ids distincts (2^53 : n + 1 === n)", () => {
      const { state, repairs } = fix([
        instance({ id: "i9007199254740991" }),
        instance({ id: "i7", heroId: "h_b" }),
      ]);
      expect(state.missions.map((m) => m.id)).toEqual(["i8", "i7"]);
      expect(state.nextInstanceSeq).toBe(9);
      expect(repairs).toContain("instance i9007199254740991 renumérotée i8");
      expect(checkInvariants(C, state)).toEqual([]);

      // la sauvegarde du constat : un seul id au bord de 2^53, puis deux lancements
      let next = fix([instance({ id: "i9007199254740991" })]).state;
      expect(next.missions[0].id).toBe("i1");
      for (const heroId of ["h_b", "h_c"]) {
        const started = startMission(C, next, "c_simple", heroId, null, T0, () => 0);
        expect(started.ok).toBe(true);
        if (started.ok) next = started.state;
      }
      expect(next.missions.map((m) => m.id)).toEqual(["i1", "i2", "i3"]);
      expect(checkInvariants(C, next)).toEqual([]);
      // collecter l'une ne retire que la sienne
      const collected = collectMission(C, tickMissions(next, T0 + 10_000), "i2", T0 + 10_000);
      expect(collected.result?.heroId).toBe("h_b");
      expect(collected.state.missions.map((m) => m.id)).toEqual(["i1", "i3"]);
    });

    it("le plafond des ids : jusqu'à MAX_SANE_NUMBER l'id est gardé, au-delà il est renuméroté", () => {
      const kept = fix([instance({ id: `i${MAX_SANE_NUMBER}` })]).state;
      expect(kept.missions[0].id).toBe(`i${MAX_SANE_NUMBER}`);
      expect(kept.nextInstanceSeq).toBe(MAX_SANE_NUMBER + 1);
      const moved = fix([instance({ id: `i${MAX_SANE_NUMBER + 1}` })], { nextInstanceSeq: MAX_SANE_NUMBER }).state;
      expect(moved.missions[0].id).toBe(`i${MAX_SANE_NUMBER}`);
      expect(moved.nextInstanceSeq).toBe(MAX_SANE_NUMBER + 1);
      // un id d'une autre forme (ancien format v1) n'est jamais renuméroté
      expect(fix([instance({ id: "mission_1800000000000_5" })]).state.missions[0].id).toBe("mission_1800000000000_5");
    });

    it("horaires hors bornes : l'instance est rendue prête, jamais d'heure infinie en mémoire", () => {
      for (const over of [
        { startTime: -1e308, endTime: -1e308 },
        { startTime: T0, endTime: 1e308 },
        { startTime: -MAX_TIMESTAMP - 2, endTime: T0 },
        { startTime: T0, endTime: MAX_TIMESTAMP + 2 },
      ]) {
        const { state, repairs } = fix([instance(over)]);
        expect(state.missions).toEqual([instance({ startTime: T0, endTime: T0, status: "ready" })]);
        expect(repairs).toContain("instance i1 : horaires ou statut invalides, rendue prête");
      }
      // à la borne exacte, les heures sont gardées
      expect(fix([instance({ startTime: MAX_TIMESTAMP - 1000, endTime: MAX_TIMESTAMP })]).repairs).toEqual([
        "or corrigé", "inventaire illisible : objets de départ rendus", "héros h_a recréé", "héros h_b recréé", "héros h_c recréé",
      ]);
    });
  });

  it("heure d'écriture (savedAt) absurde : ignorée, les missions en cours ne sont ni terminées ni décalées", () => {
    const running = { id: "i1", missionId: "c_simple", heroId: "h_a", heroIds: ["h_a"], troopIds: [], consumableIds: [], optionId: null, startTime: T0 - 1000, endTime: T0 + 9000, status: "in_progress", willSucceed: true };
    const raw = (savedAt: unknown) => JSON.stringify({ version: 3, savedAt, state: { ...newGame(C), missions: [running], nextInstanceSeq: 2 } });
    for (const savedAt of [1e308, MAX_TIMESTAMP + 2, -1, -1e308, "demain", null]) {
      const { state, repairs } = loadSave(C, raw(savedAt), T0);
      expect(state.missions).toEqual([running]);
      expect(repairs).toEqual([]);
    }
    // une heure d'écriture plausible mais dans le futur reste un recul d'horloge ordinaire : temps restant conservé
    const later = { ...running, startTime: T0 + 3_600_000 - 4000, endTime: T0 + 3_600_000 + 6000 }; // 6 s restantes à l'écriture
    const back = loadSave(C, JSON.stringify({ version: 3, savedAt: T0 + 3_600_000, state: { ...newGame(C), missions: [later], nextInstanceSeq: 2 } }), T0);
    expect(back.state.missions).toEqual([{ ...running, startTime: T0 - 4000, endTime: T0 + 6000 }]);
  });

  it("horodatages extrêmes combinés : tout nombre rendu est fini et les invariants tiennent", () => {
    const extremes = [-1e308, -MAX_TIMESTAMP, 0, T0, MAX_TIMESTAMP, 1e308];
    for (const savedAt of extremes) {
      for (const startTime of extremes) {
        for (const endTime of extremes) {
          for (const status of ["in_progress", "ready"]) {
            const hpAt = startTime; // les mêmes extrêmes pour l'heure des points de vie
            const heroes = { h_a: { level: 1, xp: 0, hp: 1, hpAt, equipped: {} }, h_b: { level: 1, xp: 0, hp: 0, hpAt: endTime, equipped: {} } };
            const instance = { id: "i1", missionId: "c_simple", heroId: "h_a", heroIds: ["h_a"], troopIds: [], consumableIds: [], optionId: null, startTime, endTime, status, willSucceed: true };
            const raw = JSON.stringify({ version: 3, savedAt, state: { heroes, missions: [instance], nextInstanceSeq: 2 } });
            const { state } = loadSave(C, raw, T0);
            for (const hero of Object.values(state.heroes)) expect(Number.isFinite(hero.hpAt)).toBe(true);
            expect(heroReadyAt(C, state, "h_b") - T0).toBeLessThanOrEqual(48_000); // au camp : jamais bloqué au-delà du repos prévu
            expect(checkInvariants(C, state)).toEqual([]);
            expect(JSON.parse(JSON.stringify(state))).toEqual(state); // un nombre non fini serait écrit « null »
            const m = state.missions[0];
            expect(Number.isFinite(m.startTime) && Number.isFinite(m.endTime)).toBe(true);
            if (m.status === "in_progress") expect(m.endTime - T0).toBeLessThanOrEqual(missionDurationMs(C.missions.c_simple));
          }
        }
      }
    }
  });

  it("drapeaux : seuls ceux que le contenu sait poser (clé et valeur) sont gardés ; le nombre de réparations reste borné", () => {
    const flags: Record<string, unknown> = { voie: "b", inconnu: "x" };
    for (let i = 0; i < 10_000; i++) flags[`f${i}`] = "v".repeat(100);
    const { state, repairs } = sanitizeState(C, { ...newGame(C), flags }, T0);
    expect(state.flags).toEqual({ voie: "b" });
    expect(repairs).toContain("drapeau inconnu retiré");
    expect(repairs.length).toBeLessThan(30);
    expect(repairs[repairs.length - 1]).toBe("9981 autres drapeaux retirés");
    // clé connue, valeur que le contenu n'écrit jamais : retirée aussi
    expect(sanitizeState(C, { ...newGame(C), flags: { voie: "z" } }, T0)).toEqual({ state: newGame(C), repairs: ["drapeau voie retiré"] });
    expect(sanitizeState(C, { ...newGame(C), flags: { voie: "a" } }, T0).repairs).toEqual([]);
  });

  it("journal gonflé (10 000 réussites de la même mission d'histoire) : ramené à la borne, réparation notée", () => {
    const journal = Array.from({ length: 10_000 }, (_, i) => ({ at: i, missionId: "h1", heroId: "h_a", optionId: null, outcome: "success" }));
    const { state, repairs } = sanitizeState(C, { ...newGame(C), journal }, T0);
    expect(state.journal).toHaveLength(JOURNAL_MAX + 1);
    expect(repairs).toEqual([`journal ramené à ${JOURNAL_MAX + 1} entrées`]);
    expect(serializeSave(state, T0).length).toBeLessThan(20_000);
  });

  it("une sauvegarde saine n'est pas modifiée (aucune réparation)", () => {
    const state = newGame(C);
    expect(sanitizeState(C, state, T0)).toEqual({ state, repairs: [] });
  });

  it("un état absent donne une partie neuve", () => {
    for (const nothing of [undefined, null, 3, "x", []]) {
      const { state, repairs } = sanitizeState(C, nothing, T0);
      expect(state).toEqual(newGame(C));
      expect(repairs).toEqual(["état absent : partie neuve"]);
    }
  });
});
