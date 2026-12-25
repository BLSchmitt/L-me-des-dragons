// Sauvegarde : format v4 et réparations, sur le CONTENU D'ESSAI. Les formats v1 à v3 ne sont pas repris.
import { FIXTURE, newTeam, withRules } from "./__fixtures__/content";
import { collectMission, missionDurationMs, startMission, tickMissions } from "./missions";
import { JOURNAL_MAX } from "./missions";
import { heroReadyAt, isHeroWounded } from "./progression";
import {
  MAX_SANE_NUMBER,
  MAX_TIMESTAMP,
  SAVE_VERSION,
  loadSave,
  newGame,
  sanitizeState,
  serializeSave,
  startingTroopCaps,
} from "./save";
import { addHero, needsStart, startingInventory } from "./companions";
import { isHeroBusy, isTroopBusy } from "./story";
import { recruitTroop, troopLegacy } from "./troops";
import { GameState } from "./types";
import { checkInvariants } from "./validate";

const C = FIXTURE;
const T0 = 1_800_000_000_000;
/** Partie neuve, personnage de départ choisi. */
const begun = (): GameState => ({ ...newGame(C), flags: { depart: "h_a" } });

describe("partie neuve et format v4", () => {
  it("une partie neuve n'a que le héros de départ, au niveau 1 et en pleine forme ; or et inventaire COMMUNS", () => {
    const state = newGame(C);
    expect(state).toEqual<GameState>({
      heroes: { h_a: { level: 1, xp: 0, equipped: { weapon: "arme_a" }, hp: 20, hpAt: 0 } },
      missions: [],
      stats: {},
      flags: {}, // le choix du personnage reste à confirmer (chooseStart)
      journal: [],
      nextInstanceSeq: 1,
      gold: 12, // rules.startingGold
      inventory: { arme_a: 1 }, // ce que porte le héros de départ, rien des compagnons à venir
      consumables: {},
      troops: [],
      troopCaps: { tr_a: 2, tr_b: 1, tr_c: 1 },
      nextTroopSeq: 1,
    });
    expect(checkInvariants(C, state)).toEqual([]);
    expect(startingInventory(C, ["h_a", "h_b"])).toEqual({ arme_a: 1, bijou_b: 1 });
    expect(startingTroopCaps(C)).toEqual({ tr_a: 2, tr_b: 1, tr_c: 1 });
    // les objets du contenu ne sont pas partagés avec l'état
    state.heroes.h_a.equipped.armor = "armure_x";
    expect(C.heroes.h_a.startingEquipment).toEqual({ weapon: "arme_a" });
    expect(newGame(withRules({ startingGold: 40 })).gold).toBe(40);
  });

  it("deux héros qui portent le même objet au départ donnent deux exemplaires", () => {
    const state = addHero(C, newGame(C), "h_d", T0); // h_a et h_d portent « arme_a »
    expect(state.inventory).toEqual({ arme_a: 2 });
    expect(checkInvariants(C, state)).toEqual([]);
    expect(startingInventory(C, ["h_a", "h_d", "personne"])).toEqual({ arme_a: 2 });
  });

  it("pas de sauvegarde : partie neuve, origine « new »", () => {
    expect(loadSave(C, null, T0)).toEqual({ state: newGame(C), origin: "new", repairs: [] });
  });

  it("l'enveloppe porte la version 4 et l'heure d'écriture", () => {
    expect(SAVE_VERSION).toBe(4);
    const file = JSON.parse(serializeSave(newGame(C), 1234));
    expect(file.version).toBe(4);
    expect(file.savedAt).toBe(1234);
    expect(file.state).toEqual(newGame(C));
  });

  it("l'aller-retour v4 est stable avec une équipe en vol, des bataillons, des consommables et un héros blessé", () => {
    let state: GameState = { ...newTeam(C), gold: 60, consumables: { co_force: 2, co_pertes: 1 }, inventory: { ...newTeam(C).inventory, armure_x: 1 } };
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
    expect(loaded.origin).toBe("v4");
    expect(loaded.repairs).toEqual([]);
    expect(loaded.state).toEqual(state);
    expect(loaded.state.missions[0]).toMatchObject({ heroId: "h_c", heroIds: ["h_c", "h_a"], troopIds: ["t2", "t3"], consumableIds: ["co_force"] });
    expect(loaded.state.heroes.h_b.hp).toBe(7);
    expect(loaded.state.consumables).toEqual({ co_force: 1, co_pertes: 1 });
  });

  it("l'aller-retour v4 est stable : recharger ne change rien et ne répare rien", () => {
    let state = newTeam(C);
    const started = startMission(C, state, "c_choix", "h_a", "doux", T0, () => 0);
    if (!started.ok) throw new Error(started.error);
    state = tickMissions(started.state, T0 + 20_000);
    state = collectMission(C, state, started.instance.id, T0 + 20_000).state;
    const again = startMission(C, state, "c_simple", "h_b", null, T0 + 21_000, () => 0.99);
    if (!again.ok) throw new Error(again.error);
    state = again.state;
    const loaded = loadSave(C, serializeSave(state, T0 + 22_000), T0 + 22_000);
    expect(loaded.origin).toBe("v4");
    expect(loaded.repairs).toEqual([]);
    expect(loaded.state).toEqual(state);
  });

  it("au chargement, les missions échues pendant la fermeture sont prêtes", () => {
    const started = startMission(C, begun(), "c_simple", "h_a", null, T0, () => 0);
    if (!started.ok) throw new Error(started.error);
    const raw = serializeSave(started.state, T0 + 1000);
    expect(loadSave(C, raw, T0 + 9_999).state.missions[0].status).toBe("in_progress");
    expect(loadSave(C, raw, T0 + 10_000).state.missions[0].status).toBe("ready");
    expect(loadSave(C, raw, T0 + 86_400_000).state.missions[0].status).toBe("ready");
  });

  it("au chargement, un recul d'horloge depuis la dernière écriture ne rallonge pas l'attente", () => {
    const started = startMission(C, begun(), "c_simple", "h_a", null, T0, () => 0);
    if (!started.ok) throw new Error(started.error);
    const raw = serializeSave(started.state, T0 + 4000); // il restait 6 s
    const now = T0 - 86_400_000;
    const loaded = loadSave(C, raw, now);
    expect(loaded.state.missions[0].endTime - now).toBe(6000);
    expect(loaded.repairs).toEqual([]);
    expect(loaded.state.heroes.h_a.hpAt).toBe(loaded.state.missions[0].endTime); // les points de vie suivent la mission recalée
  });

  it("au chargement, un héros blessé n'attend jamais plus que le temps de récupération prévu, quelle que soit l'horloge", () => {
    const base = newTeam(C);
    const far = 50 * 365 * 86_400_000;
    for (const hpAt of [T0, T0 + far, T0 - far, MAX_TIMESTAMP]) {
      for (const savedAt of [T0, T0 + far, null]) {
        const state = { ...base, heroes: { ...base.heroes, h_b: { ...base.heroes.h_b, hp: 0, hpAt } } };
        const loaded = loadSave(C, JSON.stringify({ version: 4, savedAt, state }), T0).state;
        expect(checkInvariants(C, loaded)).toEqual([]);
        // 4 PV à regagner à 1 PV toutes les 12 s : 48 s au plus
        expect(heroReadyAt(C, loaded, "h_b") - T0).toBeLessThanOrEqual(48_000);
        expect(isHeroWounded(C, loaded, "h_b", T0 + 48_000)).toBe(false);
      }
    }
  });
});

describe("compagnon illisible", () => {
  it("un compagnon recruté dont la fiche est illisible n'est pas perdu en silence", () => {
    // Sa rencontre est déjà décidée : sans cette réparation, il serait perdu pour de bon.
    const state = { ...addHero(C, newGame(C), "h_b", T0, 2), flags: { depart: "h_a", rencontre_h_b: "ruse" }, stats: { c_rencontre: { successes: 1, failures: 0, declines: 0 } } };
    const file = JSON.parse(serializeSave(state, T0));
    file.state.heroes.h_b = "abîmé";
    const loaded = loadSave(C, JSON.stringify(file), T0);
    expect(loaded.repairs.some((line) => line.includes("h_b"))).toBe(true);
    expect(loaded.state.heroes.h_b).toBeDefined();
  });

  it.each([null, "abîmé", 3])("un vétéran dont la fiche est illisible (%j) revient, avec l'héritage de son type, et c'est noté", (broken) => {
    const state = { ...addHero(C, newGame(C), "v_a1", T0, 4), flags: { depart: "h_a" } };
    const file = JSON.parse(serializeSave(state, T0));
    file.state.heroes.v_a1 = broken;
    const loaded = loadSave(C, JSON.stringify(file), T0);
    expect(loaded.repairs).toEqual(["héros v_a1 : fiche illisible, recréé"]);
    expect(loaded.state.heroes.v_a1).toMatchObject({ level: C.rules.veteranMinLevel, legacy: troopLegacy(C, C.troopTypes.tr_a) });
    expect(checkInvariants(C, loaded.state)).toEqual([]);
  });

  it.each([true, false])("le personnage de départ revient toujours dans l'équipe (drapeau « depart » présent : %s)", (flagged) => {
    const flags: Record<string, string> = { rencontre_h_b: "ruse", ...(flagged ? { depart: "h_a" } : {}) };
    const state = { ...addHero(C, newGame(C), "h_b", T0, 2), flags, stats: { c_rencontre: { successes: 1, failures: 0, declines: 0 } } };
    const file = JSON.parse(serializeSave(state, T0));
    delete file.state.heroes.h_a;
    const loaded = loadSave(C, JSON.stringify(file), T0);
    expect(Object.keys(loaded.state.heroes).sort()).toEqual(["h_a", "h_b"]);
    expect(loaded.state.flags.depart).toBe("h_a");
    expect(loaded.repairs.some((line) => line.includes("h_a"))).toBe(true);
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
    ["version future", '{"version":5,"state":{}}'],
    ["version 4 sans état", '{"version":4}'],
    ["version 4, état nul", '{"version":4,"state":null}'],
    ["version 4, état tableau", '{"version":4,"state":[]}'],
    ["version 4, état vide", '{"version":4,"savedAt":"hier","state":{}}'],
    ["version 4 : types faux partout", '{"version":4,"state":{"gold":"riche","inventory":[1,2],"consumables":"sac","troops":{"a":1},"troopCaps":[3],"nextTroopSeq":"x","heroes":{"h_a":{"level":"dix","xp":null,"hp":"plein","hpAt":{},"equipped":[]}},"missions":{"a":1}}}'],
    ["version 4 : clés piégées", '{"version":4,"state":{"inventory":{"__proto__":3,"constructor":2,"toString":1},"consumables":{"__proto__":3,"hasOwnProperty":1},"troopCaps":{"__proto__":9,"constructor":9},"troops":[{"id":"t1","typeId":"__proto__","count":3,"level":1,"xp":0},{"id":"__proto__","typeId":"tr_a","count":3,"level":1,"xp":0}],"missions":[{"id":"i1","missionId":"c_equipe","heroId":"h_a","heroIds":["h_a","__proto__","constructor"],"troopIds":["__proto__","t1"],"consumableIds":["constructor","__proto__"],"willSucceed":true,"startTime":0,"endTime":1,"status":"ready"}]}}'],
    ["version 4 : nombres démesurés", '{"version":4,"state":{"gold":1e308,"inventory":{"arme_a":1e308,"armure_x":-1e308},"consumables":{"co_force":1e308},"troopCaps":{"tr_a":1e308,"tr_b":-1e308},"troops":[{"id":"t1","typeId":"tr_a","count":1e308,"level":1e308,"xp":1e308},{"id":"t9007199254740993","typeId":"tr_a","count":1,"level":1,"xp":0}],"nextTroopSeq":1e308,"heroes":{"h_a":{"level":1,"xp":0,"hp":1e308,"hpAt":1e308,"equipped":{}},"h_b":{"level":1,"xp":0,"hp":-1e308,"hpAt":-1e308,"equipped":{}}}}}'],
    ["version 4 : trop de bataillons", JSON.stringify({ version: 4, savedAt: T0, state: { troops: Array.from({ length: 500 }, (_, i) => ({ id: `t${i + 1}`, typeId: i % 2 ? "tr_a" : "tr_b", count: 3, level: 1, xp: 0 })) } })],
    ["version 4 : équipe incohérente", JSON.stringify({ version: 4, savedAt: T0, state: { missions: [
      { id: "i1", missionId: "c_equipe", heroId: "h_a", heroIds: ["h_b", "h_a", "h_a", "h_c", "h_c"], troopIds: ["t1", "t1", "t2"], consumableIds: ["co_force", "co_force"], optionId: null, startTime: T0, endTime: T0 + 40_000, status: "in_progress", willSucceed: true },
      { id: "i2", missionId: "c_equipe", heroId: "h_c", heroIds: ["h_c", "h_b"], troopIds: ["t1"], consumableIds: [], optionId: null, startTime: T0, endTime: T0 + 40_000, status: "in_progress", willSucceed: false },
    ], troops: [{ id: "t1", typeId: "tr_a", count: 3, level: 1, xp: 0 }] } })],
    ["ancienne version 3", '{"version":3,"savedAt":1,"state":{"heroes":{"h_a":{"level":3,"xp":0,"hp":20,"hpAt":0,"equipped":{}}}}}'],
    ["ancien format sans version", '{"heroes":{"h_a":{"level":3}},"missions":[]}'],
    ["clés piégées", '{"version":4,"state":{"heroes":{"__proto__":{"level":9},"constructor":{}},"stats":{"__proto__":{"successes":1},"toString":{"successes":1}},"missions":[{"id":"x","missionId":"__proto__","heroId":"constructor","willSucceed":true,"startTime":0,"endTime":1,"status":"ready"}],"flags":{"__proto__":"x"}}}'],
    ["nombres démesurés", '{"version":4,"state":{"heroes":{"h_a":{"level":1e308,"xp":1e308,"gold":-1e308,"inventory":[],"equipped":{}}},"nextInstanceSeq":1e308}}'],
    ["horodatages démesurés", '{"version":4,"savedAt":1e308,"state":{"missions":[{"id":"i1","missionId":"c_simple","heroId":"h_a","optionId":null,"startTime":-1e308,"endTime":-1e308,"status":"in_progress","willSucceed":true}],"journal":[{"at":1e308,"missionId":"c_simple","heroId":"h_a","optionId":null,"outcome":"success"}],"nextInstanceSeq":2}}'],
    ["heure d'écriture démesurée", `{"version":4,"savedAt":1e308,"state":{"missions":[{"id":"i1","missionId":"c_simple","heroId":"h_a","optionId":null,"startTime":${T0 - 1000},"endTime":${T0 + 9000},"status":"in_progress","willSucceed":true}],"nextInstanceSeq":2}}`],
    ["heure d'écriture négative", `{"version":4,"savedAt":-8e15,"state":{"missions":[{"id":"i1","missionId":"c_simple","heroId":"h_a","optionId":null,"startTime":${T0 - 1000},"endTime":${T0 + 9000},"status":"in_progress","willSucceed":true}],"nextInstanceSeq":2}}`],
    ["id d'instance au bord de 2^53", `{"version":4,"savedAt":${T0},"state":{"missions":[{"id":"i9007199254740991","missionId":"c_simple","heroId":"h_a","optionId":null,"startTime":${T0 - 1000},"endTime":${T0 + 9000},"status":"in_progress","willSucceed":true}],"nextInstanceSeq":1}}`],
    ["id d'instance à mille chiffres", `{"version":4,"savedAt":${T0},"state":{"missions":[{"id":"i${"9".repeat(1000)}","missionId":"c_simple","heroId":"h_a","optionId":null,"startTime":${T0 - 1000},"endTime":${T0 + 9000},"status":"in_progress","willSucceed":true}]}}`],
    ["drapeaux et journal gonflés", JSON.stringify({ version: 4, savedAt: T0, state: { flags: Object.fromEntries(Array.from({ length: 3000 }, (_, i) => [`f${i}`, "v".repeat(50)])), journal: Array.from({ length: 3000 }, (_, i) => ({ at: i, missionId: "h1", heroId: "h_a", optionId: null, outcome: "success" })) } })],
  ];

  it.each(hostile)("ne lève jamais et rend un état valide : %s", (_name, raw) => {
    let result: ReturnType<typeof loadSave> | undefined;
    expect(() => {
      result = loadSave(C, raw, T0);
    }).not.toThrow();
    expect(checkInvariants(C, result!.state)).toEqual([]);
    // jamais une équipe vide : au pire, le héros de départ
    expect(Object.keys(result!.state.heroes).length).toBeGreaterThan(0);
    for (const heroId of Object.keys(result!.state.heroes)) expect(C.heroes[heroId]).toBeDefined();
    // l'état rendu se sauvegarde et se recharge à l'identique
    const again = loadSave(C, serializeSave(result!.state, T0), T0);
    expect(again.state).toEqual(result!.state);
    expect(again.repairs).toEqual([]);
  });

  it("classe l'origine : seul le format v4 est relu, tout le reste donne une partie neuve", () => {
    for (const raw of ["{oups", "null", "[]", "{}", '{"version":5,"state":{}}', '{"version":4}', '{"version":3,"state":{}}', '{"version":2,"state":{}}', '{"heroes":{"h_a":{}}}', '{"missions":[]}']) {
      expect(loadSave(C, raw, T0)).toMatchObject({ origin: "corrupt", state: newGame(C) });
    }
    expect(loadSave(C, '{"version":4,"state":{}}', T0).origin).toBe("v4");
  });

  it("répare or, inventaire, héros, équipement, compteurs et drapeaux en gardant le reste", () => {
    const candidate = {
      gold: 12.9,
      inventory: { arme_a: 1, fantome: 2, bijou_y: 1, armure_x: 0, arme_z: "deux" },
      heroes: {
        h_a: { level: 2, xp: 30, hp: 99, hpAt: "hier", equipped: { weapon: "bijou_y", trinket: "bijou_y", armor: "armure_x" } },
        h_b: { level: 1, xp: 0, hp: 10, hpAt: 0, equipped: { trinket: "bijou_b" } },
        h_c: "abîmé",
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
    expect(state.inventory).toEqual({ arme_a: 1, bijou_y: 1, bijou_b: 1 }); // « bijou_b », que h_b portait en arrivant, est rendu
    expect(state.heroes.h_a).toEqual({ level: 2, xp: 30, equipped: { trinket: "bijou_y" }, hp: 20, hpAt: T0 });
    expect(state.heroes.h_b).toEqual(newTeam(C).heroes.h_b);
    expect(state.heroes.h_c).toBeUndefined(); // illisible, et aucune rencontre ne dit qu'il devrait être là
    expect(state.heroes.h_d).toBeUndefined(); // jamais rencontré
    expect(state.heroes.intrus).toBeUndefined();
    expect(state.stats).toEqual({ c_simple: { successes: 2, failures: 0, declines: 0 } });
    expect(state.flags).toEqual({ voie: "a", depart: "h_a" });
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
        "héros inconnu intrus retiré",
        "héros h_c : fiche illisible, retiré",
        "compteur c_simple corrigé",
        "compteur fantome retiré",
        "compteur c_objet retiré",
        "drapeau nombre retiré",
        "drapeau depart rétabli (h_a)",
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

  describe("v4 abîmée : or, inventaire, points de vie, consommables, bataillons", () => {
    const base = newTeam(C);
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
      expect(fix({ troopCaps: { tr_a: 3, tr_b: 1, tr_c: 2 } })).toMatchObject({ state: { troopCaps: { tr_a: 3, tr_b: 1, tr_c: 2 } }, repairs: [] });
      const { state, repairs } = fix({ troopCaps: { tr_a: 99, tr_b: 0, fantome: 2 } });
      expect(state.troopCaps).toEqual({ tr_a: 3, tr_b: 1, tr_c: 1 });
      expect(repairs).toEqual(["limite de tr_a corrigée", "limite de tr_b corrigée", "limite du type inconnu fantome retirée"]);
      expect(fix({ troopCaps: {} })).toMatchObject({ state: { troopCaps: { tr_a: 2, tr_b: 1, tr_c: 1 } }, repairs: [] }); // un type ajouté par une mise à jour apparaît tout seul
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

    it("des paliers plus bas qu'à l'écriture (mise à jour du jeu) : l'XP devient des niveaux, et ce n'est pas une réparation", () => {
      const troop = fix({ troops: [{ id: "t1", typeId: "tr_a", count: 8, level: 1, xp: 60 }], nextTroopSeq: 2 });
      expect(troop.state.troops[0]).toMatchObject({ level: 2, xp: 20 }); // premier palier : 40
      expect(troop.repairs).toEqual([]);
      const hero = fix({ heroes: heroesWith("h_a", { level: 1, xp: 170 }) });
      expect(hero.state.heroes.h_a).toMatchObject({ level: 3, xp: 20 });
      expect(hero.repairs).toEqual([]);
    });

    it("bataillons : un niveau au-dessus du maximum d'aujourd'hui est ramené à ce maximum", () => {
      const { state, repairs } = fix({ troops: [{ id: "t1", typeId: "tr_a", count: 8, level: 5, xp: 12 }], nextTroopSeq: 2 });
      expect(state.troops).toEqual([{ id: "t1", typeId: "tr_a", count: 8, level: 3, xp: 0 }]);
      expect(repairs).toEqual(["bataillon t1 : effectif/niveau/xp corrigés"]);
    });

    it("bataillons : le vécu ne garde que des nombres de réussites, sur des caractéristiques connues", () => {
      const deeds = (value: unknown) => fix({ troops: [{ id: "t1", typeId: "tr_a", count: 8, level: 1, xp: 0, deeds: value }], nextTroopSeq: 2 });
      expect(deeds({ force: 2, agilite: 1 })).toMatchObject({ state: { troops: [{ deeds: { force: 2, agilite: 1 } }] }, repairs: [] });
      const dirty = deeds({ force: -1, chance: 3, agilite: 2.7, magie: "x" });
      expect(dirty.state.troops[0].deeds).toEqual({ agilite: 2 });
      expect(dirty.repairs).toEqual(["bataillon t1 : vécu corrigé"]);
      for (const bad of ["x", 4, null, [], {}]) expect("deeds" in deeds(bad).state.troops[0]).toBe(false);
    });

    const withHero = (heroId: string, over: object, extra: object = {}) => {
      const base = addHero(C, newTeam(C), "v_a1", T0);
      return sanitizeState(C, { ...base, ...extra, heroes: { ...base.heroes, [heroId]: { ...base.heroes[heroId], ...over } } }, T0);
    };

    it("potion en cours : gardée si elle est saine ; dose et durée bornées ; oubliée si elle est illisible", () => {
      const remedy = { consumableId: "po_petite", hp: 10, from: T0 - 1000, to: T0 + 59_000 };
      expect(withHero("h_a", { hp: 3, hpAt: T0 - 1000, remedy })).toMatchObject({ state: { heroes: { h_a: { remedy } } }, repairs: [] });
      const greedy = withHero("h_a", { remedy: { ...remedy, hp: 500, to: T0 + 9e9 } });
      expect(greedy.state.heroes.h_a.remedy).toEqual({ ...remedy, hp: 20 });
      expect(greedy.repairs).toEqual(["h_a : potion corrigée"]);
      for (const bad of ["x", null, {}, { ...remedy, consumableId: "co_force" }, { ...remedy, consumableId: "fantome" }, { ...remedy, hp: 0 }, { ...remedy, to: remedy.from }, { ...remedy, from: "hier" }]) {
        const { state, repairs } = withHero("h_a", { remedy: bad });
        expect("remedy" in state.heroes.h_a).toBe(false);
        expect(repairs).toEqual(["h_a : potion illisible retirée"]);
        expect(checkInvariants(C, state)).toEqual([]);
      }
    });

    it("un héros en mission ne boit pas : la potion est oubliée", () => {
      const remedy = { consumableId: "po_petite", hp: 10, from: T0, to: T0 + 60_000 };
      const started = startMission(C, newTeam(C), "c_simple", "h_a", null, T0, () => 0);
      if (!started.ok) throw new Error(started.error);
      const { state, repairs } = withHero("h_a", { remedy }, { missions: started.state.missions, nextInstanceSeq: 2 });
      expect("remedy" in state.heroes.h_a).toBe(false);
      expect(repairs).toEqual(["h_a : potion retirée (héros en mission)"]);
      expect(checkInvariants(C, state)).toEqual([]);
    });

    it("héritage : pour un vétéran seulement, sur une caractéristique connue", () => {
      expect(withHero("v_a1", { legacy: { stat: "magie", points: 4 } })).toMatchObject({ state: { heroes: { v_a1: { legacy: { stat: "magie", points: 4 } } } }, repairs: [] });
      const dirty = withHero("v_a1", { legacy: { stat: "magie", points: -3 } });
      expect(dirty.state.heroes.v_a1.legacy).toEqual({ stat: "magie", points: 0 });
      expect(dirty.repairs).toEqual(["v_a1 : héritage corrigé"]);
      for (const [heroId, legacy] of [["v_a1", "x"], ["v_a1", { stat: "chance", points: 4 }], ["h_a", { stat: "force", points: 4 }]] as const) {
        const { state, repairs } = withHero(heroId, { legacy });
        expect("legacy" in state.heroes[heroId]).toBe(false);
        expect(repairs).toEqual([`${heroId} : héritage illisible retiré`]);
      }
    });

    it("une partie v4 d'avant les potions et les vétérans se charge telle quelle, sans aucune réparation", () => {
      const old = {
        version: 4,
        savedAt: T0,
        state: {
          heroes: { h_a: { level: 4, xp: 12, equipped: { weapon: "arme_a" }, hp: 7, hpAt: T0 - 5000 } },
          missions: [], stats: { h1: { successes: 1, failures: 2, declines: 0 }, h2: { successes: 1, failures: 0, declines: 0 } },
          flags: { depart: "h_a" }, journal: [{ at: T0 - 9000, missionId: "h2", heroId: "h_a", optionId: null, outcome: "success" }],
          nextInstanceSeq: 5, gold: 31, inventory: { arme_a: 1, armure_x: 1 }, consumables: { co_force: 1 },
          troops: [{ id: "t1", typeId: "tr_a", count: 6, level: 2, xp: 30 }], troopCaps: { tr_a: 2, tr_b: 1, tr_c: 1 }, nextTroopSeq: 2,
        },
      };
      const loaded = loadSave(C, JSON.stringify(old), T0);
      expect(loaded.repairs).toEqual([]);
      expect(loaded.origin).toBe("v4");
      expect(loaded.state).toEqual(old.state);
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
    const fix = (missions: unknown, extra: object = {}) => sanitizeState(C, { ...newTeam(C), missions, ...extra }, T0);

    it("une instance saine est conservée telle quelle", () => {
      const { state, repairs } = sanitizeState(C, { ...newTeam(C), missions: [instance({})], nextInstanceSeq: 2 }, T0);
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

    it("retire l'instance d'une mission unique déjà réussie (chapitre ou mission secondaire), sauf en mode triche", () => {
      const done = { successes: 1, failures: 0, declines: 0 };
      for (const missionId of ["h1", "c_unique"]) {
        const over = { missionId, optionId: missionId === "h1" ? null : "oui" };
        const { state, repairs } = fix([instance(over)], { stats: { [missionId]: done } });
        expect(state.missions).toEqual([]);
        expect(repairs).toContain("instance i1 retirée (mission unique déjà réussie)");
        const cheating = fix([instance(over)], { stats: { [missionId]: done }, flags: { depart: "h_a", triche: "1" }, nextInstanceSeq: 2 });
        expect(cheating.state.missions).toHaveLength(1);
        expect(cheating.repairs).toEqual([]);
        expect(checkInvariants(C, cheating.state)).toEqual([]);
      }
      // une mission répétable réussie dix fois se refait
      expect(fix([instance({})], { stats: { c_simple: { ...done, successes: 10 } } }).state.missions).toHaveLength(1);
    });

    it("une mission unique n'a qu'une instance : la seconde est retirée, même menée par un autre héros", () => {
      const { state, repairs } = fix([instance({ missionId: "c_rencontre" }), instance({ id: "i2", missionId: "c_rencontre", heroId: "h_b" })]);
      expect(state.missions.map((m) => m.id)).toEqual(["i1"]);
      expect(repairs).toContain("instance i2 retirée (doublon)");
      expect(isHeroBusy(state, "h_b")).toBe(false);
    });

    it("la durée d'une instance se juge sur l'approche choisie : une approche plus longue n'est pas raccourcie", () => {
      const slow = instance({ missionId: "c_approches", optionId: "nuit", endTime: T0 + 30_000 }); // 20 s × 1,5
      expect(fix([slow], { nextInstanceSeq: 2 })).toMatchObject({ state: { missions: [slow] }, repairs: [] });
      const tooLong = fix([{ ...slow, optionId: "front" }]);
      expect(tooLong.state.missions[0].endTime).toBe(T0 + 20_000);
    });

    it("une instance raccourcie (missions 10 fois plus courtes) se relit telle quelle", () => {
      const quick = instance({ endTime: T0 + 1000 });
      expect(fix([quick], { nextInstanceSeq: 2 })).toMatchObject({ state: { missions: [quick] }, repairs: [] });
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
        const raw = JSON.stringify({ version: 4, savedAt: T0, state: { ...begun(), missions: [instance({ startTime, endTime })], nextInstanceSeq: 2 } });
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
      expect(fix([instance({ startTime: MAX_TIMESTAMP - 1000, endTime: MAX_TIMESTAMP })]).repairs).toEqual([]);
    });
  });

  it("heure d'écriture (savedAt) absurde : ignorée, les missions en cours ne sont ni terminées ni décalées", () => {
    const running = { id: "i1", missionId: "c_simple", heroId: "h_a", heroIds: ["h_a"], troopIds: [], consumableIds: [], optionId: null, startTime: T0 - 1000, endTime: T0 + 9000, status: "in_progress", willSucceed: true };
    const raw = (savedAt: unknown) => JSON.stringify({ version: 4, savedAt, state: { ...begun(), missions: [running], nextInstanceSeq: 2 } });
    for (const savedAt of [1e308, MAX_TIMESTAMP + 2, -1, -1e308, "demain", null]) {
      const { state, repairs } = loadSave(C, raw(savedAt), T0);
      expect(state.missions).toEqual([running]);
      expect(repairs).toEqual([]);
    }
    // une heure d'écriture plausible mais dans le futur reste un recul d'horloge ordinaire : temps restant conservé
    const later = { ...running, startTime: T0 + 3_600_000 - 4000, endTime: T0 + 3_600_000 + 6000 }; // 6 s restantes à l'écriture
    const back = loadSave(C, JSON.stringify({ version: 4, savedAt: T0 + 3_600_000, state: { ...begun(), missions: [later], nextInstanceSeq: 2 } }), T0);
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
            const raw = JSON.stringify({ version: 4, savedAt, state: { heroes, missions: [instance], nextInstanceSeq: 2 } });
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
    const flags: Record<string, unknown> = { depart: "h_a", voie: "b", inconnu: "x" };
    for (let i = 0; i < 10_000; i++) flags[`f${i}`] = "v".repeat(100);
    const { state, repairs } = sanitizeState(C, { ...newGame(C), flags }, T0);
    expect(state.flags).toEqual({ depart: "h_a", voie: "b" });
    expect(repairs).toContain("drapeau inconnu retiré");
    expect(repairs.length).toBeLessThan(30);
    expect(repairs[repairs.length - 1]).toBe("9981 autres drapeaux retirés");
    // clé connue, valeur que le contenu n'écrit jamais : retirée aussi
    expect(sanitizeState(C, { ...newGame(C), flags: { voie: "z" } }, T0)).toEqual({ state: newGame(C), repairs: ["drapeau voie retiré"] });
    expect(sanitizeState(C, { ...newGame(C), flags: { depart: "h_a", voie: "a" } }, T0).repairs).toEqual([]);
  });

  it("journal gonflé (10 000 réussites de la même mission d'histoire) : ramené à la borne, réparation notée", () => {
    const journal = Array.from({ length: 10_000 }, (_, i) => ({ at: i, missionId: "h1", heroId: "h_a", optionId: null, outcome: "success" }));
    const { state, repairs } = sanitizeState(C, { ...begun(), journal }, T0);
    expect(state.journal).toHaveLength(JOURNAL_MAX + 1);
    expect(repairs).toEqual([`journal ramené à ${JOURNAL_MAX + 1} entrées`]);
    expect(serializeSave(state, T0).length).toBeLessThan(20_000);
  });

  describe("drapeau « depart » perdu", () => {
    const lost = (state: GameState) => JSON.stringify({ version: 4, savedAt: T0, state: { ...state, flags: { ...state.flags, depart: undefined } } });

    it("avec une mission en vol : rétabli, et la partie n'est plus bloquée sur l'écran de départ", () => {
      const flying = startMission(C, begun(), "c_simple", "h_a", null, T0, () => 0);
      if (!flying.ok) throw new Error(flying.error);
      expect(loadSave(C, lost(flying.state), T0)).toEqual({ state: flying.state, origin: "v4", repairs: ["drapeau depart rétabli (h_a)"] });
    });

    it("avec des compagnons, un compteur, un journal ou une rencontre décidée : rétabli, et personne ne disparaît", () => {
      const entry = { at: T0, missionId: "c_simple", heroId: "h_a", optionId: null, outcome: "declined" as const };
      const met = { c_rencontre: { successes: 1, failures: 0, declines: 0 } };
      for (const state of [
        newTeam(C),
        { ...begun(), stats: met },
        { ...begun(), journal: [entry] },
        { ...begun(), stats: met, flags: { depart: "h_a", rencontre_h_b: "adieu" } },
      ]) {
        const loaded = loadSave(C, lost(state), T0);
        expect(loaded).toEqual({ state, origin: "v4", repairs: ["drapeau depart rétabli (h_a)"] });
        expect(needsStart(loaded.state)).toBe(false);
      }
    });

    it("partie pas encore commencée : le choix reste à faire", () => {
      const loaded = loadSave(C, lost(newGame(C)), T0);
      expect(loaded.repairs).toEqual([]);
      expect(needsStart(loaded.state)).toBe(true);
    });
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
