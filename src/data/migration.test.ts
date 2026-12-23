// Migration v1 -> v2 sur le CONTENU RÉEL, avec une sauvegarde authentique du Jalon 0
// (src/game/__fixtures__/save_v1_sample.json), puis des sauvegardes v1 de forme inattendue.
import sample from "../game/__fixtures__/save_v1_sample.json";
import { checkInvariants, collectMission, isHeroBusy, loadSave, serializeSave, startMission, tickMissions } from "../game/engine";
import { GameState } from "../game/types";
import { content } from "./index";

const RAW = JSON.stringify(sample);
/** Une heure où la mission de la Chamane (fin à …460000) est encore en cours. */
const NOW = 1_798_000_410_000;
const LONGEST_MS = Math.max(...Object.values(content.missions).map((m) => m.durationSec)) * 1000;

/** Aucun héros n'est bloqué : en attendant la plus longue mission, tout se termine et se récupère. */
function expectNobodyStuck(state: GameState, now: number): void {
  let next = tickMissions(state, now + LONGEST_MS);
  expect(next.missions.every((m) => m.status === "ready")).toBe(true);
  for (const m of [...next.missions]) next = collectMission(content, next, m.id, now + LONGEST_MS).state;
  expect(next.missions).toEqual([]);
  for (const heroId of Object.keys(content.heroes)) expect(isHeroBusy(next, heroId)).toBe(false);
  expect(checkInvariants(content, next)).toEqual([]);
}

describe("sauvegarde v1 authentique", () => {
  const loaded = loadSave(content, RAW, NOW);
  const state = loaded.state;

  it("est reconnue comme v1 et donne un état valide", () => {
    expect(loaded.origin).toBe("v1");
    expect(checkInvariants(content, state)).toEqual([]);
  });

  it("Pierre : niveau 2, 39 pièces, inventaire sans doublon, équipement conservé", () => {
    expect(state.heroes.pierre).toEqual({
      level: 2,
      xp: 0,
      gold: 39,
      inventory: ["marteau_fer", "totem_tempete"],
      equipped: { weapon: "marteau_fer", trinket: "totem_tempete" },
    });
    expect(loaded.repairs).toContain("pierre : objet totem_tempete retiré de l'inventaire (inconnu ou doublon)");
  });

  it("la Chamane et le Prince gardent niveau, XP, or, objets et équipement", () => {
    expect(state.heroes.chamane).toEqual({ level: 1, xp: 0, gold: 8, inventory: ["gant_cuivre"], equipped: { trinket: "gant_cuivre" } });
    expect(state.heroes.prince).toEqual({ level: 1, xp: 23, gold: 15, inventory: ["epee_steampunk"], equipped: { weapon: "epee_steampunk" } });
  });

  it("les instances en vol sont conservées avec leurs heures et leur issue", () => {
    expect(state.missions).toEqual([
      {
        id: "mission_1798000000000_5",
        missionId: "troll_montagne",
        heroId: "chamane",
        optionId: null,
        startTime: 1_798_000_400_000,
        endTime: 1_798_000_460_000,
        status: "in_progress",
        willSucceed: true,
      },
      {
        id: "mission_1798000000000_6",
        missionId: "bandits_ravin",
        heroId: "prince",
        optionId: "front",
        startTime: 1_798_000_400_000,
        endTime: 1_798_000_430_000,
        status: "ready",
        willSucceed: true,
      },
    ]);
    expect(isHeroBusy(state, "chamane")).toBe(true);
    expect(isHeroBusy(state, "prince")).toBe(true);
    expect(isHeroBusy(state, "pierre")).toBe(false);
  });

  it("les instances « collected » deviennent des compteurs", () => {
    expect(state.stats.bandits_ravin).toEqual({ successes: 1, failures: 0, declines: 0 });
    expect(state.stats.troll_montagne).toEqual({ successes: 2, failures: 0, declines: 0 });
    expect(state.stats.culte_ombres.failures).toBe(1);
    expect(state.stats.culte_ombres.successes).toBe(0);
    expect(state.journal.map((e) => [e.missionId, e.heroId, e.optionId, e.outcome, e.at])).toEqual([
      ["bandits_ravin", "pierre", "nuit", "success", 1_798_000_030_000],
      ["troll_montagne", "pierre", null, "success", 1_798_000_100_000],
      ["troll_montagne", "pierre", null, "success", 1_798_000_170_000],
      ["culte_ombres", "prince", "intervenir", "failure", 1_798_000_320_000],
    ]);
  });

  it("l'ancien drapeau skip_culte_ombres devient stats.culte_ombres.declines = 1", () => {
    expect(state.stats.culte_ombres.declines).toBe(1);
    expect(state.stats.culte_ombres).toEqual({ successes: 0, failures: 1, declines: 1 });
  });

  it("les drapeaux indexés par id d'instance sont abandonnés", () => {
    expect(state.flags).toEqual({});
  });

  it("la suite se joue normalement : le Prince récupère, la Chamane termine, les nouveaux ids ne heurtent pas les anciens", () => {
    const prince = collectMission(content, state, "mission_1798000000000_6", NOW);
    expect(prince.result).toMatchObject({ success: true, optionId: "front", xpGained: 20, goldGained: 5, xpBefore: 23, xpAfter: 43 });
    expect(prince.state.heroes.prince.gold).toBe(20);
    expect(prince.state.stats.bandits_ravin.successes).toBe(2);

    const later = tickMissions(prince.state, 1_798_000_460_000);
    const chamane = collectMission(content, later, "mission_1798000000000_5", 1_798_000_460_000);
    expect(chamane.result).toMatchObject({ success: true, xpGained: 40, goldGained: 12, itemsGained: ["totem_tempete"], duplicateItem: null });
    expect(chamane.state.stats.troll_montagne.successes).toBe(3);

    const started = startMission(content, chamane.state, "troll_montagne", "pierre", null, 1_798_000_461_000, () => 0);
    if (!started.ok) throw new Error(started.error);
    expect(started.instance.id).toBe("i1");
    const done = collectMission(content, tickMissions(started.state, 1_798_000_521_000), "i1", 1_798_000_521_000);
    // A8 : Pierre possède déjà le totem, il n'en reçoit pas un second
    expect(done.result).toMatchObject({ success: true, itemsGained: [], duplicateItem: "totem_tempete" });
    expect(done.state.heroes.pierre.inventory).toEqual(["marteau_fer", "totem_tempete"]);
    expect(checkInvariants(content, done.state)).toEqual([]);
  });

  it("une fois écrite en v2, elle se recharge à l'identique, sans réparation", () => {
    const again = loadSave(content, serializeSave(state, NOW), NOW);
    expect(again.origin).toBe("v2");
    expect(again.repairs).toEqual([]);
    expect(again.state).toEqual(state);
  });

  it("rouverte bien plus tard : la mission de la Chamane est prête", () => {
    const later = loadSave(content, RAW, NOW + 86_400_000).state;
    expect(later.missions.map((m) => m.status)).toEqual(["ready", "ready"]);
    expect(later.missions[0].endTime).toBe(1_798_000_460_000);
  });

  it("rouverte avec une horloge reculée d'un an : personne n'attend plus que la durée de sa mission", () => {
    const now = NOW - 365 * 86_400_000;
    const past = loadSave(content, RAW, now).state;
    const chamane = past.missions.find((m) => m.heroId === "chamane")!;
    expect(chamane.status).toBe("in_progress");
    expect(chamane.endTime - now).toBeLessThanOrEqual(60_000);
    expect(past.missions.find((m) => m.heroId === "prince")!.status).toBe("ready"); // « prêt » est définitif
    expectNobodyStuck(past, now);
  });
});

describe("sauvegardes v1 de forme inattendue : jamais d'exception, jamais de héros bloqué", () => {
  const v1 = () => JSON.parse(RAW) as { heroes: Record<string, Record<string, unknown>>; missions: Record<string, unknown>[]; narrativeFlags: Record<string, unknown> };
  const FAR = 10 * 365 * 86_400_000;

  const cases: [string, () => unknown][] = [
    ["null", () => null],
    ["un tableau", () => []],
    ["un tableau de sauvegardes", () => [v1()]],
    ["un nombre", () => 7],
    ["un objet vide", () => ({})],
    ["héros = null", () => ({ ...v1(), heroes: null })],
    ["héros = tableau", () => ({ ...v1(), heroes: [] })],
    ["missions = null", () => ({ ...v1(), missions: null })],
    ["missions absentes", () => { const s = v1() as Partial<ReturnType<typeof v1>>; delete s.missions; return s; }],
    ["drapeaux absents", () => { const s = v1() as Partial<ReturnType<typeof v1>>; delete s.narrativeFlags; return s; }],
    ["héros absents (missions seules)", () => { const s = v1() as Partial<ReturnType<typeof v1>>; delete s.heroes; return s; }],
    ["champs de héros manquants", () => { const s = v1(); s.heroes.pierre = { id: "pierre" }; s.heroes.chamane = {}; return s; }],
    ["un héros manquant", () => { const s = v1(); delete s.heroes.prince; return s; }],
    ["héros inconnu", () => { const s = v1(); s.heroes.druide = { ...s.heroes.pierre, id: "druide" }; s.missions.push({ ...s.missions[4], id: "m_x", heroId: "druide" }); return s; }],
    ["objet inconnu (inventaire et équipement)", () => { const s = v1(); s.heroes.pierre.inventory = ["marteau_fer", "epee_legendaire"]; s.heroes.pierre.equipped = { weapon: "epee_legendaire", trinket: "totem_tempete" }; return s; }],
    ["objet équipé dans le mauvais emplacement", () => { const s = v1(); s.heroes.pierre.equipped = { armor: "marteau_fer" }; return s; }],
    ["instance orpheline : mission inconnue", () => { const s = v1(); s.missions[4].missionId = "dragon_final"; return s; }],
    ["instance orpheline : héros inconnu", () => { const s = v1(); s.missions[4].heroId = "druide"; return s; }],
    ["instance orpheline : héros pointant une instance disparue", () => { const s = v1(); s.missions = s.missions.slice(0, 4); return s; }],
    ["deux instances pour le même héros", () => { const s = v1(); s.missions.push({ ...s.missions[4], id: "m_double" }); return s; }],
    ["heure de fin dans un futur lointain", () => { const s = v1(); s.missions[4].endTime = NOW + FAR; return s; }],
    ["lancée dans le futur", () => { const s = v1(); s.missions[4].startTime = NOW + FAR; s.missions[4].endTime = NOW + FAR + 60_000; return s; }],
    ["heures illisibles", () => { const s = v1(); s.missions[4].startTime = "hier"; s.missions[4].endTime = null; s.missions[5].endTime = {}; return s; }],
    ["issue absente", () => { const s = v1(); delete s.missions[4].willSucceed; delete s.missions[5].willSucceed; return s; }],
    ["statut inconnu", () => { const s = v1(); s.missions[4].status = "perdue"; return s; }],
    ["option inconnue ou de refus sur une instance", () => { const s = v1(); s.missions[5].choiceMade = "ignorer"; s.missions[4].choiceMade = "tout_casser"; return s; }],
    ["instances non objets", () => ({ ...v1(), missions: [null, 4, "x", [], {}] })],
    ["niveaux, XP et or absurdes", () => { const s = v1(); s.heroes.pierre.level = 1e9; s.heroes.pierre.xp = -4; s.heroes.chamane.gold = "beaucoup"; s.heroes.prince.xp = 1e12; return s; }],
    ["drapeaux illisibles", () => ({ ...v1(), narrativeFlags: [1, 2] })],
    ["refus d'une mission inconnue", () => { const s = v1(); s.narrativeFlags = { skip_dragon_final: "ignorer", skip_: "x", skip_culte_ombres: 3 }; return s; }],
  ];

  it.each(cases)("%s", (_name, build) => {
    const raw = JSON.stringify(build());
    for (const now of [NOW, NOW - FAR, NOW + FAR]) {
      let loadedState: GameState | undefined;
      expect(() => {
        loadedState = loadSave(content, raw, now).state;
      }).not.toThrow();
      const state = loadedState!;
      expect(checkInvariants(content, state)).toEqual([]);
      expect(Object.keys(state.heroes)).toEqual(["pierre", "chamane", "prince"]);
      for (const m of state.missions) {
        if (m.status === "in_progress") expect(m.endTime - now).toBeLessThanOrEqual(content.missions[m.missionId].durationSec * 1000);
      }
      expectNobodyStuck(state, now);
    }
  });

  it("garde ce qui est sain autour de ce qui est abîmé", () => {
    const s = v1();
    s.heroes.druide = { ...s.heroes.pierre, id: "druide" };
    s.heroes.pierre.inventory = ["marteau_fer", "epee_legendaire", "totem_tempete"];
    s.missions[4].missionId = "dragon_final";
    const { state, origin, repairs } = loadSave(content, JSON.stringify(s), NOW);
    expect(origin).toBe("v1");
    expect(state.heroes.druide).toBeUndefined();
    expect(state.heroes.pierre).toMatchObject({ level: 2, gold: 39, inventory: ["marteau_fer", "totem_tempete"] });
    expect(isHeroBusy(state, "chamane")).toBe(false); // son instance orpheline est retirée : elle est libre
    expect(state.missions.map((m) => m.id)).toEqual(["mission_1798000000000_6"]);
    expect(state.stats.troll_montagne.successes).toBe(2);
    expect(repairs).toEqual(
      expect.arrayContaining([
        "héros inconnu druide retiré",
        "pierre : objet epee_legendaire retiré de l'inventaire (inconnu ou doublon)",
        "instance mission_1798000000000_5 retirée (mission, héros ou issue invalide)",
      ])
    );
  });
});
