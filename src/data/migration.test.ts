// Sauvegardes d'AVANT les équipes (et d'avant le Jalon 1) chargées avec le contenu réel d'aujourd'hui :
//  - migration v1 -> v3 d'une sauvegarde authentique du Jalon 0 (src/game/__fixtures__/save_v1_sample.json),
//    puis des sauvegardes v1 de forme inattendue ;
//  - une sauvegarde v2 authentique des Fondations (src/data/__fixtures__/save_v2_fondations.json), écrite par
//    le moteur d'alors avec le contenu d'avant ce jalon : 3 contrats, 6 objets, aucune chronique ; deux
//    missions en vol, dont une prête. Migrée en v3.
// Format v3 : l'or et l'inventaire deviennent communs (sommes de ceux des héros), pleins points de vie.
// Attendu : aucune perte, les fiches des contrats déjà réussis sont lisibles dès l'ouverture, et l'armure
// de cuir (que le camp des gnolls ne donnait pas) se gagne à la prochaine réussite.
import sample from "../game/__fixtures__/save_v1_sample.json";
import {
  checkInvariants,
  collectMission,
  eligibleHeroes,
  isChronicleRevealed,
  isHeroBusy,
  loadSave,
  missionStatus,
  revealedChronicles,
  serializeSave,
  startMission,
  tickMissions,
} from "../game/engine";
import { GameState, JournalEntry, MissionStats } from "../game/types";
import v2Fondations from "./__fixtures__/save_v2_fondations.json";
import { CONTRACTS, content } from "./index";

const RAW = JSON.stringify(sample);
/** Une heure où la mission de la Chamane (fin à …460000) est encore en cours. */
const NOW = 1_798_000_410_000;
/** Limites de bataillons d'une partie neuve : ce que reçoit toute partie migrée (aucun bataillon, aucun consommable). */
const FRESH_CAPS = { archers_chasseurs: 3, fantassins: 3, mages: 2 };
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

  it("les trois héros gardent niveau, XP et équipement ; ils arrivent avec tous leurs points de vie", () => {
    expect(state.heroes).toEqual({
      pierre: { level: 2, xp: 0, equipped: { weapon: "marteau_fer", trinket: "totem_tempete" }, hp: 30, hpAt: 0 },
      chamane: { level: 1, xp: 0, equipped: { trinket: "gant_cuivre" }, hp: 24, hpAt: 0 },
      prince: { level: 1, xp: 23, equipped: { weapon: "epee_steampunk" }, hp: 28, hpAt: 0 },
    });
  });

  it("l'or et les objets des trois héros sont mis en commun ; le totem que Pierre avait en double ne compte qu'une fois", () => {
    expect(sample.heroes.pierre.inventory.filter((id) => id === "totem_tempete").length).toBeGreaterThan(1); // le doublon est bien dans le fichier
    expect(state.gold).toBe(39 + 8 + 15);
    expect(state.inventory).toEqual({ marteau_fer: 1, totem_tempete: 1, gant_cuivre: 1, epee_steampunk: 1 });
    expect(loaded.repairs).toEqual([]); // la règle A8 est appliquée par la migration elle-même : rien à réparer ensuite
  });

  it("aucun bataillon ni consommable n'est offert : limites de départ", () => {
    expect(state).toMatchObject({ troops: [], consumables: {}, nextTroopSeq: 1 });
    expect(state.troopCaps).toEqual(FRESH_CAPS);
  });

  it("les instances en vol sont conservées avec leurs heures et leur issue", () => {
    expect(state.missions).toEqual([
      {
        id: "mission_1798000000000_5",
        missionId: "troll_montagne",
        heroId: "chamane",
        heroIds: ["chamane"],
        troopIds: [],
        consumableIds: [],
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
        heroIds: ["prince"],
        troopIds: [],
        consumableIds: [],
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
    // Jalon 1 : ce contrat lancé AVANT le jalon donne l'armure de cuir à la collecte (l'objet se lit dans le contenu du jour).
    expect(prince.result).toMatchObject({ itemsGained: ["armure_cuir"], duplicateItem: null });
    expect(prince.state.gold).toBe(62 + 5);
    expect(prince.state.inventory.armure_cuir).toBe(1);
    expect(prince.state.stats.bandits_ravin.successes).toBe(2);

    const later = tickMissions(prince.state, 1_798_000_460_000);
    const chamane = collectMission(content, later, "mission_1798000000000_5", 1_798_000_460_000);
    expect(chamane.result).toMatchObject({ success: true, xpGained: 40, goldGained: 12 });
    // Équipes : l'inventaire est commun et Pierre avait déjà rapporté le totem, la Chamane n'en rapporte pas un second.
    expect(chamane.result).toMatchObject({ itemsGained: [], duplicateItem: "totem_tempete" });
    expect(chamane.state.stats.troll_montagne.successes).toBe(3);

    const started = startMission(content, chamane.state, "troll_montagne", "pierre", null, 1_798_000_461_000, () => 0);
    if (!started.ok) throw new Error(started.error);
    expect(started.instance.id).toBe("i1");
    const done = collectMission(content, tickMissions(started.state, 1_798_000_521_000), "i1", 1_798_000_521_000);
    // A8 : l'équipe possède déjà le totem, elle n'en reçoit pas un second
    expect(done.result).toMatchObject({ success: true, itemsGained: [], duplicateItem: "totem_tempete" });
    expect(done.state.inventory).toEqual({ marteau_fer: 1, totem_tempete: 1, gant_cuivre: 1, epee_steampunk: 1, armure_cuir: 1 });
    expect(done.state.gold).toBe(62 + 5 + 12 + 12);
    expect(checkInvariants(content, done.state)).toEqual([]);
  });

  it("une fois écrite en v3, elle se recharge à l'identique, sans réparation", () => {
    const again = loadSave(content, serializeSave(state, NOW), NOW);
    expect(again.origin).toBe("v3");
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
    expect(state.heroes.pierre).toMatchObject({ level: 2, equipped: { weapon: "marteau_fer", trinket: "totem_tempete" } });
    expect(state.inventory).toEqual({ marteau_fer: 1, totem_tempete: 1, gant_cuivre: 1, epee_steampunk: 1 }); // sans l'objet inconnu, ni les objets du héros retiré
    expect(state.gold).toBe(62); // ni son or
    expect(isHeroBusy(state, "chamane")).toBe(false); // son instance orpheline est retirée : elle est libre
    expect(state.missions.map((m) => m.id)).toEqual(["mission_1798000000000_6"]);
    expect(state.stats.troll_montagne.successes).toBe(2);
    expect(repairs).toEqual(
      expect.arrayContaining([
        "héros inconnu druide retiré",
        "instance mission_1798000000000_5 retirée (mission, héros ou issue invalide)",
      ])
    );
  });
});

// ---------------------------------------------------------------------------------------------------
// Jalon 1 — compatibilité des sauvegardes d'avant le jalon (JALON1.md §6)
// ---------------------------------------------------------------------------------------------------

const J1_CONTRACTS = ["golems_de_sable", "assassins_secte", "ogres_points_eau"];
const J1_ITEMS = ["dent_de_golem", "poignard_fiole", "relique_du_culte"];
const revealedIds = (state: GameState) => revealedChronicles(content, state).map((c) => c.id);

describe("Jalon 1 — la sauvegarde v1 d'essai avec le nouveau contenu", () => {
  const state = loadSave(content, RAW, NOW).state;

  it("les fiches des contrats déjà réussis sont révélées dès l'ouverture (dérivé des compteurs, rien à stocker)", () => {
    // v1 : bandits_ravin réussi 1 fois, troll_montagne 2 fois, culte_ombres raté 1 fois et refusé 1 fois.
    // Pierre y est au niveau 2 : la fiche du contrecoup (Jalon 2) s'ouvre aussi.
    expect(revealedIds(state)).toEqual(["chr_pays_de_pierre", "lieu_route_des_messagers", "lieu_rustakuchek", "chr_gnolls", "chr_contrecoup"]);
    expect(isChronicleRevealed(content, state, "lieu_clairiere_en_creux")).toBe(false); // un échec et un refus ne révèlent rien
    for (const id of ["lieu_plaines", "lieu_lunasplendida", "lieu_territoire_dragon_voleur"]) expect(isChronicleRevealed(content, state, id)).toBe(false);
  });

  it("rien n'est perdu ni inventé : aucun objet du Jalon 1, aucun compteur sur les nouveaux contrats", () => {
    for (const id of [...J1_ITEMS, "armure_cuir"]) expect(Object.keys(state.inventory)).not.toContain(id);
    expect(Object.keys(state.stats).sort()).toEqual(["bandits_ravin", "culte_ombres", "troll_montagne"]);
    expect(checkInvariants(content, state)).toEqual([]);
  });

  it("les six contrats sont disponibles ; Pierre, libre, peut partir sur un nouveau contrat", () => {
    for (const mission of CONTRACTS.filter((m) => m.requires === undefined)) expect(missionStatus(content, state, mission.id)).toBe("available");
    expect(CONTRACTS.filter((m) => missionStatus(content, state, m.id) === "available")).toHaveLength(6);
    for (const id of J1_CONTRACTS) expect(eligibleHeroes(content, state, id, NOW)).toEqual(["pierre"]);
  });

  it("Pierre avait réussi les gnolls AVANT le jalon : l'équipe n'a pas l'armure de cuir, il la gagne à sa prochaine réussite", () => {
    expect(state.stats.bandits_ravin.successes).toBe(1);
    expect(state.inventory.armure_cuir).toBeUndefined();
    const started = startMission(content, state, "bandits_ravin", "pierre", "nuit", NOW, () => 0);
    if (!started.ok) throw new Error(started.error);
    const end = started.instance.endTime;
    const { state: after, result } = collectMission(content, tickMissions(started.state, end), started.instance.id, end);
    expect(result).toMatchObject({ success: true, itemsGained: ["armure_cuir"], duplicateItem: null });
    expect(result!.unlocked.chronicleIds).toEqual([]); // la fiche de la route était déjà acquise
    expect(after.inventory).toEqual({ ...state.inventory, armure_cuir: 1 });
    expect(after.heroes.pierre).toMatchObject({ level: 2, xp: 20 });
    expect(after.gold).toBe(62 + 5);
  });

  it("un nouveau contrat réussi sur cette partie migrée : objet et fiche", () => {
    const started = startMission(content, state, "golems_de_sable", "pierre", null, NOW, () => 0);
    if (!started.ok) throw new Error(started.error);
    expect(started.instance.id).toBe("i1");
    const end = started.instance.endTime;
    const { state: after, result } = collectMission(content, tickMissions(started.state, end), "i1", end);
    expect(result).toMatchObject({ success: true, xpGained: 30, goldGained: 8, itemsGained: ["dent_de_golem"] });
    expect(result!.unlocked.chronicleIds).toEqual(["lieu_plaines", "chr_lothaire"]);
    expect(checkInvariants(content, after)).toEqual([]);
  });
});

describe("Jalon 1 — une sauvegarde v2 des Fondations (avant le jalon) avec le nouveau contenu", () => {
  /** Le format v2 tel qu'il était : or et inventaire PAR héros, un seul héros par mission. */
  interface SaveFileV2 {
    version: number;
    savedAt: number;
    state: {
      heroes: Record<string, { level: number; xp: number; gold: number; inventory: string[]; equipped: Record<string, string> }>;
      missions: { id: string; missionId: string; heroId: string; optionId: string | null; startTime: number; endTime: number; status: string; willSucceed: boolean }[];
      stats: Record<string, MissionStats>;
      flags: Record<string, string>;
      journal: JournalEntry[];
      nextInstanceSeq: number;
    };
  }
  const file = v2Fondations as unknown as SaveFileV2;
  const RAW_V2 = JSON.stringify(v2Fondations);
  const SAVED_AT = 1_799_000_205_000;

  it("le jeu d'essai est bien une sauvegarde v2 d'avant le jalon : ni contrat, ni objet, ni fiche du Jalon 1", () => {
    expect(file.version).toBe(2);
    expect(file.savedAt).toBe(SAVED_AT);
    expect(Object.keys(file.state.stats).sort()).toEqual(["bandits_ravin", "culte_ombres", "troll_montagne"]);
    for (const word of [...J1_CONTRACTS, ...J1_ITEMS, "armure_cuir", "lieu_", "chr_"]) expect(RAW_V2).not.toContain(word);
    // Pierre y a réussi deux fois les gnolls sans recevoir d'armure : c'était la règle d'alors.
    expect(file.state.stats.bandits_ravin.successes).toBe(2);
    expect(file.state.heroes.pierre.inventory).toEqual(["marteau_fer"]);
  });

  it("se charge sans réparation et SANS PERTE : chaque fait écrit en v2 se retrouve dans l'état v3", () => {
    const loaded = loadSave(content, RAW_V2, SAVED_AT);
    expect(loaded.origin).toBe("v2");
    expect(loaded.repairs).toEqual([]);
    expect(checkInvariants(content, loaded.state)).toEqual([]);
    const before = file.state;
    const heroes = Object.values(before.heroes);
    // Recopiés tels quels : compteurs, drapeaux, journal, numérotation ; et, par héros, niveau, XP, équipement.
    const { stats, flags, journal, nextInstanceSeq } = before;
    expect(loaded.state).toMatchObject({ stats, flags, journal, nextInstanceSeq });
    expect(Object.keys(loaded.state.heroes)).toEqual(Object.keys(before.heroes));
    for (const [id, { level, xp, equipped }] of Object.entries(before.heroes)) {
      expect(loaded.state.heroes[id]).toEqual({ level, xp, equipped, hp: content.heroes[id].maxHp, hpAt: 0 });
    }
    // Mis en commun : pas une pièce ni un objet ne manque, pas un de trop.
    expect(loaded.state.gold).toBe(heroes.reduce((sum, hero) => sum + hero.gold, 0));
    const owned = Object.entries(loaded.state.inventory).flatMap(([id, count]) => Array<string>(count).fill(id));
    expect(owned.sort()).toEqual(heroes.flatMap((hero) => hero.inventory).sort());
    // Missions en vol : les mêmes, avec une équipe d'un seul héros.
    expect(loaded.state.missions).toEqual(before.missions.map((m) => ({ ...m, heroIds: [m.heroId], troopIds: [], consumableIds: [] })));
  });

  it("héros, or, XP, objets, équipement, compteurs, journal et missions en vol sont conservés (valeurs écrites en clair)", () => {
    const { state } = loadSave(content, RAW_V2, SAVED_AT);
    expect(state.heroes).toEqual({
      pierre: { level: 1, xp: 40, equipped: { weapon: "marteau_fer" }, hp: 30, hpAt: 0 },
      chamane: { level: 1, xp: 23, equipped: { trinket: "gant_cuivre" }, hp: 24, hpAt: 0 },
      prince: { level: 1, xp: 40, equipped: { weapon: "epee_steampunk", trinket: "totem_tempete" }, hp: 28, hpAt: 0 },
    });
    expect(state.gold).toBe(20 + 8 + 27);
    expect(state.inventory).toEqual({ marteau_fer: 1, gant_cuivre: 1, epee_steampunk: 1, totem_tempete: 1 });
    expect(state).toMatchObject({ troops: [], consumables: {}, nextTroopSeq: 1 });
    expect(state.troopCaps).toEqual(FRESH_CAPS);
    expect(state.stats).toEqual({
      bandits_ravin: { successes: 2, failures: 0, declines: 0 },
      troll_montagne: { successes: 1, failures: 0, declines: 0 },
      culte_ombres: { successes: 0, failures: 1, declines: 1 },
    });
    expect(state.journal).toHaveLength(5);
    expect(state.missions.map((m) => [m.id, m.missionId, m.heroIds, m.optionId, m.status, m.willSucceed, m.endTime])).toEqual([
      ["i5", "bandits_ravin", ["prince"], "front", "ready", true, 1_799_000_200_000],
      ["i6", "troll_montagne", ["pierre"], null, "in_progress", true, 1_799_000_250_000],
    ]);
    expect(state.nextInstanceSeq).toBe(7);
  });

  it("les fiches des missions déjà réussies sont révélées dès l'ouverture ; les autres restent verrouillées", () => {
    const { state } = loadSave(content, RAW_V2, SAVED_AT);
    expect(revealedIds(state)).toEqual(["chr_pays_de_pierre", "lieu_route_des_messagers", "lieu_rustakuchek", "chr_gnolls"]);
    expect(isChronicleRevealed(content, state, "lieu_clairiere_en_creux")).toBe(false);
  });

  it("les trois nouveaux contrats sont disponibles tout de suite, pour le héros resté libre", () => {
    const { state } = loadSave(content, RAW_V2, SAVED_AT);
    for (const id of J1_CONTRACTS) {
      expect(missionStatus(content, state, id)).toBe("available");
      expect(eligibleHeroes(content, state, id, SAVED_AT)).toEqual(["chamane"]);
    }
  });

  it("la mission prête du Prince (gnolls, lancée avant le jalon) donne l'armure de cuir à la collecte ; pas de fiche en double", () => {
    const { state } = loadSave(content, RAW_V2, SAVED_AT);
    const { state: after, result } = collectMission(content, state, "i5", SAVED_AT);
    expect(result).toMatchObject({ success: true, optionId: "front", xpGained: 20, goldGained: 5, itemsGained: ["armure_cuir"], duplicateItem: null });
    expect(result!.unlocked).toEqual({ missionIds: [], chronicleIds: [] });
    expect(after.inventory).toEqual({ ...state.inventory, armure_cuir: 1 });
    expect(after.gold).toBe(55 + 5);
    expect(after.stats.bandits_ravin.successes).toBe(3);
  });

  it("Pierre, deux fois vainqueur des gnolls avant le jalon, n'a pas l'armure : il la gagne à sa prochaine réussite, une seule fois pour toute l'équipe", () => {
    let { state } = loadSave(content, RAW_V2, 1_799_000_250_000); // sa mission chez le troll est finie
    expect(state.missions.map((m) => m.status)).toEqual(["ready", "ready"]);
    const troll = collectMission(content, state, "i6", 1_799_000_250_000);
    // Le Prince avait déjà rapporté le totem : l'inventaire étant commun, Pierre n'en rapporte pas un second.
    expect(troll.result).toMatchObject({ success: true, goldGained: 12, itemsGained: [], duplicateItem: "totem_tempete" });
    expect(troll.result!.unlocked.chronicleIds).toEqual([]); // RustaKuchek était déjà révélé par la réussite du Prince
    state = troll.state;
    expect(state.inventory).toEqual({ marteau_fer: 1, gant_cuivre: 1, epee_steampunk: 1, totem_tempete: 1 });

    let now = 1_799_000_300_000;
    const gains: string[][] = [];
    for (let round = 0; round < 2; round += 1) {
      const started = startMission(content, state, "bandits_ravin", "pierre", "nuit", now, () => 0);
      if (!started.ok) throw new Error(started.error);
      now = started.instance.endTime;
      const collected = collectMission(content, tickMissions(started.state, now), started.instance.id, now);
      gains.push(collected.result!.itemsGained);
      state = collected.state;
    }
    expect(gains).toEqual([["armure_cuir"], []]);
    expect(state.inventory).toEqual({ marteau_fer: 1, gant_cuivre: 1, epee_steampunk: 1, totem_tempete: 1, armure_cuir: 1 });
    expect(state.stats.bandits_ravin.successes).toBe(4);
    // Le Prince, dont la mission chez les gnolls attendait encore, rentre après : l'armure est déjà à l'équipe.
    const prince = collectMission(content, state, "i5", now);
    expect(prince.result).toMatchObject({ success: true, itemsGained: [], duplicateItem: "armure_cuir" });
    expect(prince.state.inventory).toEqual(state.inventory);
    expect(checkInvariants(content, state)).toEqual([]);
  });

  it("réécrite puis relue avec le nouveau contenu, la partie est inchangée", () => {
    const { state } = loadSave(content, RAW_V2, SAVED_AT);
    const again = loadSave(content, serializeSave(state, SAVED_AT), SAVED_AT);
    expect(again.origin).toBe("v3");
    expect(again.repairs).toEqual([]);
    expect(again.state).toEqual(state);
  });

  it("une partie jouée APRÈS le jalon (objets et compteurs du Jalon 1) se recharge à l'identique", () => {
    let { state } = loadSave(content, RAW_V2, SAVED_AT);
    let now = SAVED_AT;
    for (const id of J1_CONTRACTS) {
      const started = startMission(content, state, id, "chamane", null, now, () => 0);
      if (!started.ok) throw new Error(started.error);
      now = started.instance.endTime;
      state = collectMission(content, tickMissions(started.state, now), started.instance.id, now).state;
    }
    expect(state.inventory).toEqual({
      marteau_fer: 1, gant_cuivre: 1, epee_steampunk: 1, totem_tempete: 1,
      dent_de_golem: 1, poignard_fiole: 1, relique_du_culte: 1,
    });
    expect(revealedIds(state)).toEqual([
      "chr_pays_de_pierre",
      "lieu_route_des_messagers",
      "lieu_plaines",
      "lieu_rustakuchek",
      "lieu_lunasplendida",
      "lieu_territoire_dragon_voleur",
      // Jalon 2 : ce que les mêmes réussites, et les niveaux gagnés, ouvrent en plus.
      "chr_gnolls",
      "chr_lothaire",
      "chr_dragon_du_pays",
      "chr_chamanisme",
      "chr_contrecoup",
    ]);
    const again = loadSave(content, serializeSave(state, now), now);
    expect(again.origin).toBe("v3");
    expect(again.repairs).toEqual([]);
    expect(again.state).toEqual(state);
  });
});
