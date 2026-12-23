// Sauvegarde : format v2, migration v1 -> v2 et réparations, sur le CONTENU D'ESSAI.
// (La migration de la sauvegarde v1 authentique est testée sur le contenu réel : src/data/migration.test.ts.)
import { FIXTURE, withRules } from "./__fixtures__/content";
import { collectMission, missionDurationMs, startMission, tickMissions } from "./missions";
import { JOURNAL_MAX } from "./missions";
import { MAX_SANE_NUMBER, MAX_TIMESTAMP, SAVE_VERSION, loadSave, migrateV1, newGame, sanitizeState, serializeSave } from "./save";
import { isHeroBusy, statsOf } from "./story";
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

describe("partie neuve et format v2", () => {
  it("une partie neuve vient du contenu : héros au niveau 1 avec leur or et leurs objets de départ", () => {
    const state = newGame(C);
    expect(state).toEqual<GameState>({
      heroes: {
        h_a: { level: 1, xp: 0, gold: 5, inventory: ["arme_a"], equipped: { weapon: "arme_a" } },
        h_b: { level: 1, xp: 0, gold: 0, inventory: ["bijou_b"], equipped: { trinket: "bijou_b" } },
        h_c: { level: 1, xp: 0, gold: 7, inventory: [], equipped: {} },
      },
      missions: [],
      stats: {},
      flags: {},
      journal: [],
      nextInstanceSeq: 1,
    });
    expect(checkInvariants(C, state)).toEqual([]);
    // les tableaux du contenu ne sont pas partagés avec l'état
    state.heroes.h_a.inventory.push("x");
    expect(C.heroes.h_a.startingItems).toEqual(["arme_a"]);
  });

  it("pas de sauvegarde : partie neuve, origine « new »", () => {
    expect(loadSave(C, null, T0)).toEqual({ state: newGame(C), origin: "new", repairs: [] });
  });

  it("l'enveloppe porte la version 2 et l'heure d'écriture", () => {
    expect(SAVE_VERSION).toBe(2);
    const file = JSON.parse(serializeSave(newGame(C), 1234));
    expect(file.version).toBe(2);
    expect(file.savedAt).toBe(1234);
    expect(file.state).toEqual(newGame(C));
  });

  it("l'aller-retour v2 est stable : recharger ne change rien et ne répare rien", () => {
    let state = newGame(C);
    const started = startMission(C, state, "c_choix", "h_a", "doux", T0, () => 0);
    if (!started.ok) throw new Error(started.error);
    state = tickMissions(started.state, T0 + 20_000);
    state = collectMission(C, state, started.instance.id, T0 + 20_000).state;
    const again = startMission(C, state, "c_simple", "h_b", null, T0 + 21_000, () => 0.99);
    if (!again.ok) throw new Error(again.error);
    state = again.state;
    const loaded = loadSave(C, serializeSave(state, T0 + 22_000), T0 + 22_000);
    expect(loaded.origin).toBe("v2");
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
  });
});

describe("migration v1 -> v2", () => {
  const now = T0 + 410_000;
  const loaded = loadSave(C, JSON.stringify(v1Save()), now);
  const state = loaded.state;

  it("reconnaît le format v1 et produit un état valide", () => {
    expect(loaded.origin).toBe("v1");
    expect(checkInvariants(C, state)).toEqual([]);
  });

  it("ne garde des héros que les faits (niveau, xp, or, inventaire, équipement)", () => {
    expect(state.heroes.h_a).toEqual({ level: 2, xp: 10, gold: 39, inventory: ["arme_a", "bijou_y"], equipped: { weapon: "arme_a", trinket: "bijou_y" } });
    expect(Object.keys(state.heroes.h_b).sort()).toEqual(["equipped", "gold", "inventory", "level", "xp"]);
  });

  it("A8 — retire les objets en double et le signale", () => {
    expect(state.heroes.h_a.inventory).toEqual(["arme_a", "bijou_y"]);
    expect(loaded.repairs).toContain("h_a : objet bijou_y retiré de l'inventaire (inconnu ou doublon)");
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
      { id: `mission_${T0}_5`, missionId: "c_objet", heroId: "h_b", optionId: null, startTime: T0 + 400_000, endTime: T0 + 430_000, status: "in_progress", willSucceed: true },
      { id: `mission_${T0}_6`, missionId: "c_choix", heroId: "h_c", optionId: "doux", startTime: T0 + 400_000, endTime: T0 + 420_000, status: "ready", willSucceed: true },
    ]);
    expect(isHeroBusy(state, "h_b")).toBe(true);
    expect(isHeroBusy(state, "h_a")).toBe(false);
  });

  it("les instances conservées se terminent et se collectent ; les nouveaux ids ne les heurtent pas", () => {
    let next = tickMissions(state, T0 + 430_000);
    const a = collectMission(C, next, `mission_${T0}_5`, T0 + 430_000);
    expect(a.result).toMatchObject({ success: true, itemsGained: ["bijou_y"] });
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
    ["version future", '{"version":3,"state":{}}'],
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
    expect(origin('{"version":3,"state":{}}')).toBe("corrupt");
    expect(origin('{"version":2}')).toBe("corrupt");
    expect(origin('{"heroes":{"h_a":{}}}')).toBe("v1");
    expect(origin('{"missions":[]}')).toBe("v1");
    expect(origin('{"version":2,"state":{}}')).toBe("v2");
  });

  it("répare héros, objets, équipement, compteurs et drapeaux en gardant le reste", () => {
    const candidate = {
      heroes: {
        h_a: { level: 2, xp: 30, gold: 12.9, inventory: ["arme_a", "fantome", "arme_a", "bijou_y", 7], equipped: { weapon: "bijou_y", trinket: "bijou_y", armor: "armure_x" } },
        h_b: "abîmé",
        intrus: { level: 1, xp: 0, gold: 0, inventory: [], equipped: {} },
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
    expect(state.heroes.h_a).toEqual({ level: 2, xp: 30, gold: 12, inventory: ["arme_a", "bijou_y"], equipped: { trinket: "bijou_y" } });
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
        "h_a : objet fantome retiré de l'inventaire (inconnu ou doublon)",
        "h_a : emplacement weapon vidé (bijou_y invalide)",
        "h_a : emplacement armor vidé (armure_x invalide)",
        "h_a : niveau/xp/or corrigés",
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
    const fix = (h: object) => sanitizeState(C, { heroes: { h_a: { level: 1, xp: 0, gold: 0, inventory: [], equipped: {}, ...h } } }, T0).state.heroes.h_a;
    expect(fix({ level: 42, xp: 17 })).toMatchObject({ level: 5, xp: 0 });
    expect(fix({ level: 5, xp: 999 })).toMatchObject({ level: 5, xp: 0 });
    expect(fix({ level: 1, xp: 170 })).toMatchObject({ level: 3, xp: 20 });
    expect(fix({ level: 0, xp: -5, gold: -3 })).toMatchObject({ level: 1, xp: 0, gold: 0 });
    expect(fix({ level: 2.7, xp: 10.9, gold: MAX_SANE_NUMBER * 10 })).toMatchObject({ level: 2, xp: 10, gold: MAX_SANE_NUMBER });
    // le plafond suit les règles du contenu
    const low = withRules({ maxLevel: 2 });
    expect(sanitizeState(low, { heroes: { h_a: { level: 4, xp: 3, gold: 0, inventory: [], equipped: {} } } }, T0).state.heroes.h_a).toMatchObject({ level: 2, xp: 0 });
  });

  describe("instances : on garde ce qui est sain, et un héros n'est jamais bloqué", () => {
    const instance = (over: object) => ({ id: "i1", missionId: "c_simple", heroId: "h_a", optionId: null, startTime: T0, endTime: T0 + 10_000, status: "in_progress", willSucceed: true, ...over });
    const fix = (missions: unknown, extra: object = {}) => sanitizeState(C, { heroes: {}, missions, ...extra }, T0);

    it("une instance saine est conservée telle quelle", () => {
      const { state, repairs } = sanitizeState(C, { ...newGame(C), missions: [instance({})], nextInstanceSeq: 2 }, T0);
      expect(state.missions).toEqual([instance({})]);
      expect(repairs).toEqual([]);
    });

    it.each<[string, object, string]>([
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
        const raw = JSON.stringify({ version: 2, savedAt: T0, state: { ...newGame(C), missions: [instance({ startTime, endTime })], nextInstanceSeq: 2 } });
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
        "héros h_a recréé", "héros h_b recréé", "héros h_c recréé",
      ]);
    });
  });

  it("heure d'écriture (savedAt) absurde : ignorée, les missions en cours ne sont ni terminées ni décalées", () => {
    const running = { id: "i1", missionId: "c_simple", heroId: "h_a", optionId: null, startTime: T0 - 1000, endTime: T0 + 9000, status: "in_progress", willSucceed: true };
    const raw = (savedAt: unknown) => JSON.stringify({ version: 2, savedAt, state: { ...newGame(C), missions: [running], nextInstanceSeq: 2 } });
    for (const savedAt of [1e308, MAX_TIMESTAMP + 2, -1, -1e308, "demain", null]) {
      const { state, repairs } = loadSave(C, raw(savedAt), T0);
      expect(state.missions).toEqual([running]);
      expect(repairs).toEqual([]);
    }
    // une heure d'écriture plausible mais dans le futur reste un recul d'horloge ordinaire : temps restant conservé
    const later = { ...running, startTime: T0 + 3_600_000 - 4000, endTime: T0 + 3_600_000 + 6000 }; // 6 s restantes à l'écriture
    const back = loadSave(C, JSON.stringify({ version: 2, savedAt: T0 + 3_600_000, state: { ...newGame(C), missions: [later], nextInstanceSeq: 2 } }), T0);
    expect(back.state.missions).toEqual([{ ...running, startTime: T0 - 4000, endTime: T0 + 6000 }]);
  });

  it("horodatages extrêmes combinés : tout nombre rendu est fini et les invariants tiennent", () => {
    const extremes = [-1e308, -MAX_TIMESTAMP, 0, T0, MAX_TIMESTAMP, 1e308];
    for (const savedAt of extremes) {
      for (const startTime of extremes) {
        for (const endTime of extremes) {
          for (const status of ["in_progress", "ready"]) {
            const raw = JSON.stringify({ version: 2, savedAt, state: { missions: [{ id: "i1", missionId: "c_simple", heroId: "h_a", optionId: null, startTime, endTime, status, willSucceed: true }], nextInstanceSeq: 2 } });
            const { state } = loadSave(C, raw, T0);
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
