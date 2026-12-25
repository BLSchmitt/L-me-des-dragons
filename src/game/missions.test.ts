// Tests du moteur sur le CONTENU D'ESSAI (voir __fixtures__/content.ts) : aucune valeur du contenu réel.
import { cloneContent, FIXTURE, newTeam, withRules } from "./__fixtures__/content";
import { reconcileClock } from "./clock";
import {
  JOURNAL_MAX,
  capJournal,
  checkDecline,
  checkStart,
  collectMission,
  declineMission,
  eligibleHeroes,
  estimateChance,
  missionDifficulty,
  missionDurationMs,
  startMission,
  teamBreakdown,
  tickMissions,
} from "./missions";
import { equipItem, heroHp, heroReadyAt } from "./progression";
import { heroPower } from "./stats";
import {
  activeInstanceOfHero,
  activeInstancesOfMission,
  arcSteps,
  chroniclesOfCategory,
  declineOption,
  heroStatus,
  isArcComplete,
  isChronicleRevealed,
  isHeroBusy,
  launchOptions,
  missionLocation,
  missionStatus,
  resultText,
  revealedChronicles,
  statsOf,
  storyLog,
  unlockSnapshot,
} from "./story";
import { GameContent, GameState, JournalEntry, MissionInstance, MissionResult, StartError } from "./types";
import { checkInvariants } from "./validate";

const C = FIXTURE;
const WIN = () => 0; // toujours sous la chance : réussite
const LOSE = () => 0.999; // toujours au-dessus : échec

function start(state: GameState, missionId: string, heroId: string, optionId: string | null, now = 0, rng = WIN, content: GameContent = C) {
  const r = startMission(content, state, missionId, heroId, optionId, now, rng);
  if (!r.ok) throw new Error(`lancement refusé : ${r.error}`);
  return r;
}

/** Lance (dès que le héros n'est plus blessé), attend la fin, collecte. */
function play(
  state: GameState,
  missionId: string,
  heroId: string,
  optionId: string | null,
  success = true,
  now = 0,
  content: GameContent = C
): { state: GameState; result: MissionResult; at: number } {
  const rested = Math.max(now, heroReadyAt(content, state, heroId));
  const started = start(state, missionId, heroId, optionId, rested, success ? WIN : LOSE, content);
  const at = started.instance.endTime;
  const collected = collectMission(content, tickMissions(started.state, at), started.instance.id, at);
  if (!collected.result) throw new Error("collecte sans résultat");
  expect(checkInvariants(content, collected.state)).toEqual([]);
  return { state: collected.state, result: collected.result, at };
}

describe("lancer une mission", () => {
  it("crée une instance en cours, tire l'issue au lancement, occupe le héros", () => {
    const state = newTeam(C);
    const { state: next, instance } = start(state, "c_simple", "h_a", null, 1_000_000, () => 0.54);
    expect(instance).toEqual<MissionInstance>({
      id: "i1",
      missionId: "c_simple",
      heroId: "h_a",
      heroIds: ["h_a"],
      troopIds: [],
      consumableIds: [],
      optionId: null,
      startTime: 1_000_000,
      endTime: 1_010_000,
      status: "in_progress",
      willSucceed: true, // chance 12 / 22 ≈ 0,545
    });
    expect(next.nextInstanceSeq).toBe(2);
    expect(isHeroBusy(next, "h_a")).toBe(true);
    expect(activeInstanceOfHero(next, "h_a")).toEqual(instance);
    expect(eligibleHeroes(C, next, "c_simple", 1_000_000)).toEqual(["h_b", "h_c"]);
    // points de vie figés jusqu'au retour : pas de récupération en route
    expect(next.heroes.h_a).toMatchObject({ hp: 20, hpAt: 1_010_000 });
    expect(state.missions).toEqual([]); // l'état d'origine n'est pas modifié
    expect(checkInvariants(C, next)).toEqual([]);
  });

  it("l'issue dépend de la chance estimée : le hasard est comparé à estimateChance", () => {
    const state = newTeam(C);
    const chance = estimateChance(C, state, "c_simple", "h_a", null);
    expect(chance).toBeCloseTo(12 / 22);
    expect(start(state, "c_simple", "h_a", null, 0, () => chance - 0.001).instance.willSucceed).toBe(true);
    expect(start(state, "c_simple", "h_a", null, 0, () => chance).instance.willSucceed).toBe(false);
  });

  it("l'option choisie modifie la difficulté, donc la chance", () => {
    const mission = C.missions.c_choix;
    expect(missionDifficulty(mission, null)).toBe(12);
    expect(missionDifficulty(mission, "dur")).toBe(20);
    expect(missionDifficulty(mission, "doux")).toBe(6);
    expect(missionDifficulty(mission, "inconnue")).toBe(12);
    const state = newTeam(C);
    expect(estimateChance(C, state, "c_choix", "h_a", "dur")).toBeCloseTo(12 / 32);
    expect(estimateChance(C, state, "c_choix", "h_a", "doux")).toBeCloseTo(12 / 18);
    expect(estimateChance(C, state, "fantome", "h_a", null)).toBe(0);
    const started = start(state, "c_choix", "h_a", "doux", 500);
    expect(started.instance.optionId).toBe("doux");
    expect(started.instance.endTime).toBe(500 + 20_000);
  });

  it("A10 — une difficulté tombée à zéro ou en dessous donne la chance maximale, jamais NaN", () => {
    const content = cloneContent();
    content.missions.c_choix.choice!.options[1].difficultyModifier = -12; // 12 − 12 = 0
    expect(estimateChance(content, newTeam(content), "c_choix", "h_a", "doux")).toBe(0.9);
    content.missions.c_choix.choice!.options[1].difficultyModifier = -24; // P + D = 0
    expect(estimateChance(content, newTeam(content), "c_choix", "h_a", "doux")).toBe(0.9);
    expect(start(newTeam(content), "c_choix", "h_a", "doux", 0, () => 0.89, content).instance.willSucceed).toBe(true);
  });

  it("A10 — la durée est toujours un entier de secondes > 0, même si la donnée est fausse", () => {
    expect(missionDurationMs(C.missions.c_simple)).toBe(10_000);
    for (const bad of [0, -5, NaN, Infinity, 0.2]) {
      const content = cloneContent();
      content.missions.c_simple.durationSec = bad;
      const { instance } = start(newTeam(content), "c_simple", "h_a", null, 1000, WIN, content);
      expect(instance.endTime).toBe(2000);
    }
    const content = cloneContent();
    content.missions.c_simple.durationSec = 2.6;
    expect(missionDurationMs(content.missions.c_simple)).toBe(3000);
  });
});

describe("timeScale : missions plus courtes (réglage de développement)", () => {
  const duration = (missionId: string, optionId: string | null, scale?: number) => {
    const state: GameState = { ...newTeam(), stats: { h1: { successes: 1, failures: 0, declines: 0 } } };
    const r = startMission(C, state, missionId, "h_a", optionId, 5000, WIN, scale);
    if (!r.ok) throw new Error(r.error);
    expect(r.state.heroes.h_a.hpAt).toBe(r.instance.endTime); // le repos reprend au vrai retour
    expect(checkInvariants(C, r.state)).toEqual([]);
    return r.instance.endTime - r.instance.startTime;
  };

  it("multiplie la durée de l'approche choisie, jamais sous une seconde", () => {
    expect(duration("c_simple", null)).toBe(10_000);
    expect(duration("c_equipe", null, 0.1)).toBe(4000);
    expect(duration("c_approches", "nuit", 0.1)).toBe(3000);
    expect(duration("c_simple", null, 0.1)).toBe(1000);
    expect(duration("c_simple", null, 0.0001)).toBe(1000);
  });

  it("une valeur absurde vaut 1, et une mission n'est jamais rallongée", () => {
    for (const scale of [0, -1, NaN, Infinity, 3]) expect(duration("c_simple", null, scale)).toBe(10_000);
  });

  it("n'influence ni la chance, ni les récompenses", () => {
    const quick = startMission(C, newTeam(), "c_simple", "h_a", null, 0, WIN, 0.1);
    if (!quick.ok) throw new Error(quick.error);
    const { result } = collectMission(C, tickMissions(quick.state, 1000), quick.instance.id, 1000);
    expect(result).toMatchObject({ success: true, xpGained: 20, goldGained: 3 });
  });
});

describe("A6 — checkStart : la raison d'un lancement interdit, sans jamais lever", () => {
  const fresh = newTeam(C);
  const h1InFlight = start(fresh, "h1", "h_a", null).state;
  const h1Done = play(fresh, "h1", "h_a", null).state;
  const cases: [string, GameState, string, string, string | null, StartError | null][] = [
    ["permis (contrat sans choix)", fresh, "c_simple", "h_a", null, null],
    ["permis (contrat avec option)", fresh, "c_choix", "h_b", "dur", null],
    ["mission inconnue", fresh, "fantome", "h_a", null, "unknown_mission"],
    ["héros inconnu", fresh, "c_simple", "personne", null, "unknown_hero"],
    ["verrouillée (étape précédente non réussie)", fresh, "h2", "h_a", null, "locked"],
    ["verrouillée (drapeau absent)", fresh, "c_drapeau", "h_b", null, "locked"],
    ["histoire déjà réussie", h1Done, "h1", "h_a", null, "done"],
    ["histoire déjà en vol", h1InFlight, "h1", "h_a", null, "already_active"],
    ["héros non autorisé", fresh, "h1", "h_b", null, "wrong_hero"],
    ["héros occupé", h1InFlight, "c_simple", "h_a", null, "hero_busy"],
    ["choix obligatoire", fresh, "c_choix", "h_a", null, "choice_required"],
    ["option inconnue", fresh, "c_choix", "h_a", "zzz", "unknown_option"],
    ["option donnée à une mission sans choix", fresh, "c_simple", "h_a", "dur", "unknown_option"],
    ["option de refus", fresh, "c_choix", "h_a", "refus", "option_declines"],
  ];

  it.each(cases)("%s", (_name, state, missionId, heroId, optionId, expected) => {
    expect(checkStart(C, state, missionId, heroId, optionId, 0)).toBe(expected);
    const result = startMission(C, state, missionId, heroId, optionId, 0, WIN);
    if (expected === null) {
      expect(result.ok).toBe(true);
    } else {
      expect(result).toEqual({ ok: false, error: expected });
    }
  });

  it("ne lève jamais, quelles que soient les valeurs reçues", () => {
    const weird = [null, undefined, "", "__proto__", "constructor", "toString", 42, {}, []] as unknown as string[];
    for (const a of weird) {
      for (const b of weird) {
        expect(() => startMission(C, fresh, a, b, a, 0, WIN)).not.toThrow();
        expect(() => declineMission(C, fresh, a, b, 0)).not.toThrow();
        expect(() => collectMission(C, fresh, a, 0)).not.toThrow();
        expect(startMission(C, fresh, a, b, a, 0, WIN).ok).toBe(false);
      }
    }
  });
});

describe("A7 — missions répétables en parallèle, histoire unique", () => {
  it("plusieurs héros mènent le même contrat en même temps", () => {
    let state = newTeam(C);
    state = start(state, "c_simple", "h_a", null, 0).state;
    expect(missionStatus(C, state, "c_simple")).toBe("available");
    state = start(state, "c_simple", "h_b", null, 100).state;
    state = start(state, "c_simple", "h_c", null, 200).state;
    expect(activeInstancesOfMission(state, "c_simple").map((m) => m.heroId)).toEqual(["h_a", "h_b", "h_c"]);
    expect(state.missions.map((m) => m.id)).toEqual(["i1", "i2", "i3"]);
    expect(eligibleHeroes(C, state, "c_simple", 200)).toEqual([]);
    expect(checkInvariants(C, state)).toEqual([]);
    // chacun collecte son propre résultat
    state = tickMissions(state, 10_200);
    for (const id of ["i1", "i2", "i3"]) state = collectMission(C, state, id, 10_200).state;
    expect(statsOf(state, "c_simple")).toEqual({ successes: 3, failures: 0, declines: 0 });
    expect(state.missions).toEqual([]);
  });

  it("un héros ne mène qu'une mission à la fois", () => {
    const state = start(newTeam(C), "c_simple", "h_a", null).state;
    expect(checkStart(C, state, "c_objet", "h_a", null, 0)).toBe("hero_busy");
    // « de retour » (résultat non récupéré) = toujours occupé
    expect(checkStart(C, tickMissions(state, 10_000), "c_objet", "h_a", null, 10_000)).toBe("hero_busy");
  });

  it("une mission d'histoire n'a qu'une instance à la fois : statut « active »", () => {
    const state = start(newTeam(C), "h1", "h_a", null).state;
    expect(missionStatus(C, state, "h1")).toBe("active");
    expect(checkStart(C, state, "h1", "h_a", null, 0)).toBe("already_active");
  });

  it("un échec en histoire se retente tout de suite, sans coût en or ; la première réussite clôt la mission", () => {
    let state = newTeam(C);
    const failed = play(state, "h1", "h_a", null, false);
    state = failed.state;
    expect(failed.result.success).toBe(false);
    expect(failed.result.goldGained).toBe(0);
    expect(state.gold).toBe(12); // aucun coût en or
    expect(state.heroes.h_a.hp).toBe(15); // l'échec coûte des points de vie, pas assez pour être blessé
    expect(missionStatus(C, state, "h1")).toBe("available");
    expect(missionStatus(C, state, "h2")).toBe("locked");
    expect(checkStart(C, state, "h1", "h_a", null, failed.at)).toBeNull();
    state = play(state, "h1", "h_a", null, true, failed.at).state;
    expect(missionStatus(C, state, "h1")).toBe("done");
    expect(statsOf(state, "h1")).toEqual({ successes: 1, failures: 1, declines: 0 });
    expect(checkStart(C, state, "h1", "h_a", null, 0)).toBe("done");
  });
});

describe("A2 — refuser n'est jamais définitif", () => {
  it("refuser un contrat : compteur + 1, une ligne au journal, et rien d'autre", () => {
    const state = newTeam(C);
    const before = unlockSnapshot(C, state);
    const declined = declineMission(C, state, "c_choix", "refus", 777);
    if (!declined.ok) throw new Error(declined.error);
    const next = declined.state;
    expect(statsOf(next, "c_choix")).toEqual({ successes: 0, failures: 0, declines: 1 });
    expect(next.journal).toEqual<JournalEntry[]>([{ at: 777, missionId: "c_choix", heroId: null, optionId: "refus", outcome: "declined" }]);
    expect(next.missions).toEqual([]); // aucun héros envoyé
    expect(next.heroes).toBe(state.heroes); // ni XP, ni point de vie perdu
    expect(next.gold).toBe(state.gold); // ni or
    expect(next.inventory).toBe(state.inventory); // ni objet
    expect(next.troops).toBe(state.troops);
    expect(next.consumables).toBe(state.consumables);
    expect(next.flags).toBe(state.flags); // aucun drapeau
    expect(next.nextInstanceSeq).toBe(state.nextInstanceSeq);
    expect(unlockSnapshot(C, next)).toEqual(before); // rien ne se débloque
    expect(missionStatus(C, next, "c_choix")).toBe("available"); // la mission reste disponible
    expect(checkStart(C, next, "c_choix", "h_a", "doux", 777)).toBeNull();
    expect(resultText(C.missions.c_choix, "refus", "declined")).toBe("Refusé.");
    expect(checkInvariants(C, next)).toEqual([]);
  });

  it("on peut refuser autant de fois qu'on veut, puis faire la mission", () => {
    let state = newTeam(C);
    for (let i = 0; i < 3; i++) {
      const declined = declineMission(C, state, "c_choix", "refus", i);
      if (!declined.ok) throw new Error(declined.error);
      state = declined.state;
    }
    expect(statsOf(state, "c_choix").declines).toBe(3);
    state = play(state, "c_choix", "h_a", "doux").state;
    expect(statsOf(state, "c_choix")).toEqual({ successes: 1, failures: 0, declines: 3 });
  });

  it("une approche peut valoir plusieurs réussites (deux autels en une nuit), jamais plusieurs échecs", () => {
    const { choice, ...mission } = C.missions.c_choix;
    const options = choice!.options.map((o) => (o.decline ? o : { ...o, tally: 2 }));
    const twice: GameContent = { ...C, missions: { ...C.missions, c_choix: { ...mission, choice: { ...choice!, options } } } };
    const after = (roll: number) => {
      const started = startMission(twice, newTeam(C), "c_choix", "h_a", "doux", 0, () => roll);
      if (!started.ok) throw new Error(started.error);
      const { endTime, id } = started.instance;
      return statsOf(collectMission(twice, tickMissions(started.state, endTime), id, endTime).state, "c_choix");
    };
    expect(after(0)).toEqual({ successes: 2, failures: 0, declines: 0 });
    expect(after(0.999999)).toEqual({ successes: 0, failures: 1, declines: 0 });
  });

  it("refuser une mission d'histoire ne la clôt pas et ne débloque pas la suite", () => {
    let state = newTeam(C);
    state = play(state, "h1", "h_a", null).state;
    state = play(state, "h2", "h_a", null).state;
    expect(missionStatus(C, state, "h3")).toBe("available");
    const before = unlockSnapshot(C, state);
    const declined = declineMission(C, state, "h3", "non", 5);
    if (!declined.ok) throw new Error(declined.error);
    state = declined.state;
    expect(missionStatus(C, state, "h3")).toBe("available");
    expect(missionStatus(C, state, "h4")).toBe("locked");
    expect(state.flags).toEqual({ depart: "h_a" });
    expect(unlockSnapshot(C, state)).toEqual(before);
    expect(arcSteps(C, state, "arc_a").map((s) => s.outcome)).toEqual(["succeeded", "succeeded", null, null]);
    expect(storyLog(C, state).map((l) => l.mission.id)).toEqual(["h1", "h2"]); // le refus n'entre pas dans la chronologie
    // la suite ne s'ouvre qu'à la RÉUSSITE de l'étape
    state = play(state, "h3", "h_a", "voie_a").state;
    expect(missionStatus(C, state, "h4")).toBe("available");
  });

  it("checkDecline : la raison d'un refus impossible, sans jamais lever", () => {
    const state = newTeam(C);
    expect(checkDecline(C, state, "c_choix", "refus")).toBeNull();
    expect(checkDecline(C, state, "fantome", "refus")).toBe("unknown_mission");
    expect(checkDecline(C, state, "c_choix", "dur")).toBe("unknown_option"); // option qui lance la mission
    expect(checkDecline(C, state, "c_choix", "zzz")).toBe("unknown_option");
    expect(checkDecline(C, state, "c_simple", "refus")).toBe("unknown_option"); // mission sans choix
    expect(checkDecline(C, state, "h3", "non")).toBe("locked");
    expect(declineMission(C, state, "h3", "non", 0)).toEqual({ ok: false, error: "locked" });
    const done = play(state, "h1", "h_a", null).state;
    expect(checkDecline(C, done, "h1", "non")).toBe("done");
  });

  it("les options d'un choix se séparent en « lancent la mission » et « refus »", () => {
    expect(launchOptions(C.missions.c_choix).map((o) => o.id)).toEqual(["dur", "doux"]);
    expect(declineOption(C.missions.c_choix)?.id).toBe("refus");
    expect(launchOptions(C.missions.c_simple)).toEqual([]);
    expect(declineOption(C.missions.c_simple)).toBeUndefined();
  });
});

describe("faire avancer le temps", () => {
  it("une mission devient prête à son heure de fin, pas avant", () => {
    const started = start(newTeam(C), "c_simple", "h_a", null, 1000).state;
    expect(tickMissions(started, 1000 + 9_999)).toBe(started); // même référence : rien à écrire
    const done = tickMissions(started, 1000 + 10_000);
    expect(done.missions[0].status).toBe("ready");
    expect(tickMissions(done, 99_999_999)).toBe(done);
  });

  it("statut d'un héros : disponible -> en mission -> de retour -> disponible", () => {
    let state = newTeam(C);
    expect(heroStatus(state, "h_a")).toBe("available");
    const started = start(state, "c_simple", "h_a", null, 0);
    state = started.state;
    expect(heroStatus(state, "h_a")).toBe("in_mission");
    state = tickMissions(state, 10_000);
    expect(heroStatus(state, "h_a")).toBe("returned");
    state = collectMission(C, state, started.instance.id, 10_000).state;
    expect(heroStatus(state, "h_a")).toBe("available");
    expect(heroStatus(state, "personne")).toBe("available");
  });
});

describe("collecter", () => {
  it("réussite : XP, or, compteur, journal, héros libéré, texte de réussite", () => {
    const { state, result } = play(newTeam(C), "c_simple", "h_a", null, true, 5000);
    expect(result).toMatchObject({
      missionId: "c_simple",
      heroId: "h_a",
      optionId: null,
      success: true,
      xpGained: 20,
      goldGained: 3,
      itemsGained: [],
      duplicateItem: null,
      leveledUp: false,
      text: "Contrat réussi.",
    });
    expect(state.heroes.h_a).toMatchObject({ level: 1, xp: 20, hp: 20, hpAt: 15_000 });
    expect(state.gold).toBe(12 + 3); // l'or va au pot commun
    expect(result.heroes).toEqual([
      { heroId: "h_a", xpGained: 20, levelBefore: 1, xpBefore: 0, levelAfter: 1, xpAfter: 20, leveledUp: false, hpLost: 0, hpAfter: 20 },
    ]);
    expect(result.troops).toEqual([]);
    expect(result.consumableIds).toEqual([]);
    expect(state.missions).toEqual([]);
    expect(isHeroBusy(state, "h_a")).toBe(false);
    expect(statsOf(state, "c_simple")).toEqual({ successes: 1, failures: 0, declines: 0 });
    expect(state.journal).toEqual([{ at: 15_000, missionId: "c_simple", heroId: "h_a", optionId: null, outcome: "success" }]);
  });

  it("échec : XP divisée par la règle failureXpDivisor (arrondie en dessous), ni or ni objet, des points de vie en moins", () => {
    const { state, result, at } = play(newTeam(C), "c_objet", "h_a", null, false);
    expect(result).toMatchObject({ success: false, xpGained: 7, goldGained: 0, itemsGained: [], duplicateItem: null, text: null });
    expect(state.heroes.h_a).toMatchObject({ xp: 7, hp: 15, hpAt: at }); // −25 % de 20 PV ; la récupération repart de la collecte
    expect(result.heroes).toEqual([
      { heroId: "h_a", xpGained: 7, levelBefore: 1, xpBefore: 0, levelAfter: 1, xpAfter: 7, leveledUp: false, hpLost: 5, hpAfter: 15 },
    ]);
    expect(state.gold).toBe(12);
    expect(state.inventory).toEqual({ arme_a: 1, bijou_b: 1 });
    expect(statsOf(state, "c_objet")).toEqual({ successes: 0, failures: 1, declines: 0 });
    expect(isHeroBusy(state, "h_a")).toBe(false);
    expect(play(newTeam(C), "c_simple", "h_a", null, false).result.text).toBe("Contrat raté.");
  });

  it("A3 — le diviseur d'échec vient des règles", () => {
    const thirds = withRules({ failureXpDivisor: 3 });
    expect(play(newTeam(thirds), "c_objet", "h_a", null, false, 0, thirds).result.xpGained).toBe(10);
    const whole = withRules({ failureXpDivisor: 1 });
    expect(play(newTeam(whole), "c_objet", "h_a", null, false, 0, whole).result.xpGained).toBe(30);
  });

  it("A8 — l'objet de récompense n'est donné qu'une fois : à la première réussite, si l'équipe n'en possède aucun", () => {
    let state = newTeam(C);
    const first = play(state, "c_objet", "h_a", null);
    state = first.state;
    expect(first.result.itemsGained).toEqual(["bijou_y"]);
    expect(first.result.duplicateItem).toBeNull();
    expect(state.inventory).toEqual({ arme_a: 1, bijou_b: 1, bijou_y: 1 }); // au pot commun, pas sur le héros
    expect(state.heroes.h_a.equipped).toEqual({ weapon: "arme_a" }); // il n'est pas équipé d'office
    const second = play(state, "c_objet", "h_a", null, true, first.at);
    state = second.state;
    expect(second.result.itemsGained).toEqual([]);
    expect(second.result.duplicateItem).toBe("bijou_y");
    expect(second.result.xpGained).toBe(30); // le reste de la récompense est bien donné
    expect(second.result.goldGained).toBe(10);
    expect(state.inventory.bijou_y).toBe(1);
    // l'inventaire est commun : un autre héros ne le gagne pas une seconde fois…
    const other = play(state, "c_objet", "h_b", null, true, second.at);
    expect(other.result.itemsGained).toEqual([]);
    expect(other.result.duplicateItem).toBe("bijou_y");
    expect(other.state.inventory.bijou_y).toBe(1);
    // …mais il peut équiper l'exemplaire commun
    expect(equipItem(C, other.state, "h_c", "bijou_y").heroes.h_c.equipped).toEqual({ trinket: "bijou_y" });
  });

  it("A8 — un échec ne donne pas l'objet, et ne compte pas comme « déjà obtenu »", () => {
    const failed = play(newTeam(C), "c_objet", "h_a", null, false);
    expect(failed.result).toMatchObject({ itemsGained: [], duplicateItem: null });
    expect(failed.state.inventory.bijou_y).toBeUndefined();
    expect(play(failed.state, "c_objet", "h_a", null, true, failed.at).result.itemsGained).toEqual(["bijou_y"]);
  });

  it("A8 — l'équipement se modifie pendant une mission, sans changer l'issue déjà tirée", () => {
    let state = newTeam(C);
    state = { ...state, inventory: { ...state.inventory, arme_z: 1 } };
    const started = start(state, "c_simple", "h_a", null, 0, () => 0.54);
    state = equipItem(C, started.state, "h_a", "arme_z");
    expect(state.heroes.h_a.equipped.weapon).toBe("arme_z");
    expect(heroPower(C, state, "h_a")).toBe(16);
    expect(state.missions[0]).toEqual(started.instance); // issue, heures : inchangées
    expect(collectMission(C, tickMissions(state, 10_000), started.instance.id, 10_000).result?.success).toBe(true);
    expect(checkInvariants(C, state)).toEqual([]);
  });

  it("A9 — niveau et XP avant / après, pour animer la barre", () => {
    const first = play(newTeam(C), "c_simple", "h_a", null);
    expect(first.result).toMatchObject({ levelBefore: 1, xpBefore: 0, levelAfter: 1, xpAfter: 20, leveledUp: false });
    const levelUp = play(first.state, "h1", "h_a", null, true, first.at);
    expect(levelUp.result).toMatchObject({ levelBefore: 1, xpBefore: 20, levelAfter: 2, xpAfter: 30, leveledUp: true, xpGained: 60 });
    const fail = play(levelUp.state, "c_simple", "h_a", null, false, levelUp.at);
    expect(fail.result).toMatchObject({ levelBefore: 2, xpBefore: 30, levelAfter: 2, xpAfter: 35, leveledUp: false, xpGained: 5 });
  });

  it("A3 / A9 — au niveau maximum : la collecte marche, l'XP reste à 0", () => {
    let state = newTeam(C);
    state = { ...state, heroes: { ...state.heroes, h_a: { ...state.heroes.h_a, level: 5, xp: 0 } } };
    const { state: next, result } = play(state, "c_simple", "h_a", null);
    expect(result).toMatchObject({ success: true, levelBefore: 5, xpBefore: 0, levelAfter: 5, xpAfter: 0, leveledUp: false, goldGained: 3 });
    expect(next.heroes.h_a).toMatchObject({ level: 5, xp: 0 });
    expect(next.gold).toBe(15);
  });

  it("collecter une instance inconnue, pas prête ou déjà collectée ne fait rien (double appui sans danger)", () => {
    const started = start(newTeam(C), "c_simple", "h_a", null, 0);
    expect(collectMission(C, started.state, "i99", 0)).toEqual({ state: started.state, result: null });
    const early = collectMission(C, started.state, started.instance.id, 5000);
    expect(early.result).toBeNull();
    expect(early.state).toBe(started.state);
    const ready = tickMissions(started.state, 10_000);
    const once = collectMission(C, ready, started.instance.id, 10_000);
    const twice = collectMission(C, once.state, started.instance.id, 10_000);
    expect(once.result?.success).toBe(true);
    expect(twice.result).toBeNull();
    expect(twice.state).toBe(once.state);
    expect(once.state.heroes.h_a.xp).toBe(20);
  });

  it("une instance orpheline (mission retirée du contenu) libère le héros au lieu de planter", () => {
    const started = start(newTeam(C), "c_simple", "h_a", null, 0);
    const ready = tickMissions(started.state, 10_000);
    const without = cloneContent();
    delete without.missions.c_simple;
    const { state, result } = collectMission(without, ready, started.instance.id, 10_000);
    expect(result).toBeNull();
    expect(state.missions).toEqual([]);
    expect(isHeroBusy(state, "h_a")).toBe(false);
    expect(state.heroes).toBe(ready.heroes);
  });
});

describe("points de vie : un héros blessé ne part pas", () => {
  /** Deux échecs de suite de h_b (10 PV, −3 par échec, départ à 4 PV). */
  const twoFailures = () => {
    const first = play(newTeam(C), "c_simple", "h_b", null, false, 0);
    const started = start(first.state, "c_simple", "h_b", null, first.at, LOSE);
    const at = started.instance.endTime;
    return { state: collectMission(C, tickMissions(started.state, at), started.instance.id, at).state, at };
  };

  it("une réussite ne coûte aucun point de vie", () => {
    const { state, result } = play(newTeam(C), "c_simple", "h_b", null, true);
    expect(state.heroes.h_b.hp).toBe(10);
    expect(result.heroes[0]).toMatchObject({ hpLost: 0, hpAfter: 10 });
  });

  it("les échecs s'additionnent jusqu'à la blessure : « hero_wounded », puis le repos rouvre le départ", () => {
    const { state, at } = twoFailures();
    expect(state.heroes.h_b).toMatchObject({ hp: 4, hpAt: at }); // 10 − 3 − 3 : pile le seuil, encore valide
    expect(checkStart(C, state, "c_simple", "h_b", null, at)).toBeNull();
    const third = start(state, "c_simple", "h_b", null, at, LOSE);
    const end = third.instance.endTime;
    const wounded = collectMission(C, tickMissions(third.state, end), third.instance.id, end).state;
    expect(wounded.heroes.h_b.hp).toBe(1);
    expect(checkStart(C, wounded, "c_simple", "h_b", null, end)).toBe("hero_wounded");
    expect(startMission(C, wounded, "c_simple", "h_b", null, end, WIN)).toEqual({ ok: false, error: "hero_wounded" });
    expect(eligibleHeroes(C, wounded, "c_simple", end)).toEqual(["h_a", "h_c"]);
    expect(isHeroBusy(wounded, "h_b")).toBe(false); // blessé n'est pas « occupé »
    // 3 PV à regagner à 1 PV toutes les 12 s
    const ready = heroReadyAt(C, wounded, "h_b");
    expect(ready).toBe(end + 36_000);
    expect(checkStart(C, wounded, "c_simple", "h_b", null, ready - 1)).toBe("hero_wounded");
    expect(checkStart(C, wounded, "c_simple", "h_b", null, ready)).toBeNull();
    expect(eligibleHeroes(C, wounded, "c_simple", ready)).toEqual(["h_a", "h_b", "h_c"]);
  });

  it("un héros ne meurt jamais : ses points de vie ne passent pas sous 0, et il finit toujours par repartir", () => {
    let state = newTeam(C);
    state = { ...state, heroes: { ...state.heroes, h_b: { ...state.heroes.h_b, hp: 4, hpAt: 0 } } };
    const harsh = withRules({ heroHpLossOnFailure: 1 });
    const failed = play(state, "c_simple", "h_b", null, false, 0, harsh);
    expect(failed.state.heroes.h_b.hp).toBe(0);
    expect(failed.result.heroes[0]).toMatchObject({ hpLost: 4, hpAfter: 0 });
    expect(Number.isFinite(heroReadyAt(harsh, failed.state, "h_b"))).toBe(true);
    expect(play(failed.state, "c_simple", "h_b", null, true, failed.at, harsh).result.success).toBe(true);
  });

  it("pas de récupération en route ; le repos pris entre le retour et la collecte compte", () => {
    const { state, at } = twoFailures(); // h_b : 4 PV à `at`
    const started = start(state, "c_objet", "h_b", null, at, WIN); // 30 s de mission
    expect(started.state.heroes.h_b).toMatchObject({ hp: 4, hpAt: at + 30_000 });
    expect(heroHp(C, started.state, "h_b", at + 29_999)).toBe(4);
    const late = at + 30_000 + 24_000; // collectée 24 s après le retour : +2 PV
    const collected = collectMission(C, tickMissions(started.state, late), started.instance.id, late);
    expect(collected.state.heroes.h_b).toMatchObject({ hp: 4, hpAt: at + 30_000 });
    expect(heroHp(C, collected.state, "h_b", late)).toBe(6);
  });

  it("la blessure date du retour : ouvrir le coffre plus tard ne coûte pas plus cher, et n'annule pas le repos", () => {
    const harsh = withRules({ heroHpLossOnFailure: 0.6 }); // 6 points sur 10
    const rested = newTeam(harsh);
    const HOUR = 3_600_000;
    for (const [hp, lost] of [[10, 6], [7, 6], [5, 5], [4, 4]]) {
      const state = { ...rested, heroes: { ...rested.heroes, h_b: { ...rested.heroes.h_b, hp, hpAt: 1000 } } };
      const [risk] = teamBreakdown(harsh, state, "c_simple", "h_b", null, 1000).hpRisk;
      const started = start(state, "c_simple", "h_b", null, 1000, LOSE, harsh);
      const end = started.instance.endTime;
      const open = (at: number) => collectMission(harsh, tickMissions(started.state, at), started.instance.id, at);
      const prompt = open(end).state;
      for (const wait of [0, 12_000, 60_000, 8 * HOUR]) {
        const { state: after, result } = open(end + wait);
        expect(result!.heroes[0]).toMatchObject({ hpLost: lost, hpAfter: hp - lost });
        expect(risk.onFailure).toBe(lost); // ce qui était annoncé au départ
        expect(after.heroes.h_b).toEqual(prompt.heroes.h_b); // l'heure d'ouverture n'y change rien
        expect(checkInvariants(harsh, after)).toEqual([]);
      }
      expect(heroHp(harsh, open(end + 8 * HOUR).state, "h_b", end + 8 * HOUR)).toBe(10); // huit heures de repos : guéri
    }
  });

  it("la blessure date du retour, même si l'horloge a reculé avant l'ouverture du coffre", () => {
    const started = start(newTeam(C), "c_simple", "h_b", null, 100_000_000, LOSE);
    const seen = started.instance.endTime + 36_000; // 3 points de repos
    const now = seen - 50_000_000;
    const { state, result } = collectMission(C, reconcileClock(tickMissions(started.state, seen), seen, now), started.instance.id, now);
    expect(result!.heroes[0]).toMatchObject({ hpLost: 3, hpAfter: 7 });
    expect(heroHp(C, state, "h_b", now)).toBe(10);
  });

  it("au lancement, la récupération acquise au camp est inscrite dans l'état", () => {
    const { state, at } = twoFailures();
    const started = start(state, "c_simple", "h_b", null, at + 24_000, WIN);
    expect(started.state.heroes.h_b.hp).toBe(6);
  });
});

describe("histoire : arc, drapeaux, déblocages", () => {
  it("au départ : seule la première étape est ouverte, réservée à son héros", () => {
    const state = newTeam(C);
    expect(arcSteps(C, state, "arc_a").map((s) => [s.mission.id, s.status, s.outcome])).toEqual([
      ["h1", "available", null],
      ["h2", "locked", null],
      ["h3", "locked", null],
      ["h4", "locked", null],
    ]);
    expect(eligibleHeroes(C, state, "h1", 0)).toEqual(["h_a"]);
    expect(isArcComplete(C, state, "arc_a")).toBe(false);
    expect(arcSteps(C, state, "inconnu")).toEqual([]);
    expect(isArcComplete(C, state, "inconnu")).toBe(false);
    expect(missionStatus(C, state, "fantome")).toBe("locked");
  });

  it("la collecte annonce ce qu'elle débloque (mission suivante, chroniques)", () => {
    const { state, result } = play(newTeam(C), "h1", "h_a", null);
    // 60 XP -> niveau 2 : l'étape 2 (niveau 2 requis) s'ouvre, le lieu caché et la chronique de niveau aussi
    expect(result.unlocked).toEqual({ missionIds: ["c_approches", "c_meneur", "c_unique", "c_rencontre", "h2"], chronicleIds: ["lieu_cache", "magie_x"], troopTypeIds: [] });
    expect(result.text).toBe("Réussite 1.");
    expect(isChronicleRevealed(C, state, "lieu_cache")).toBe(true);
    expect(isChronicleRevealed(C, state, "culte_x")).toBe(false);
    expect(isChronicleRevealed(C, state, "inconnue")).toBe(false);
    expect(revealedChronicles(C, state).map((c) => c.id)).toEqual(["lieu_depart", "lieu_cache", "magie_x"]);
  });

  it("la condition d'accès d'une étape s'ajoute au chaînage (étape précédente réussie ET niveau requis)", () => {
    // Avec des règles où 60 XP ne suffisent pas pour le niveau 2, l'étape 2 reste verrouillée.
    const slow = withRules({ xpPerLevel: 100 });
    const { state, result } = play(newTeam(slow), "h1", "h_a", null, true, 0, slow);
    expect(state.heroes.h_a).toMatchObject({ level: 1, xp: 60 });
    expect(missionStatus(slow, state, "h2")).toBe("locked");
    expect(result.unlocked).toEqual({ missionIds: ["c_approches", "c_meneur", "c_unique", "c_rencontre"], chronicleIds: ["lieu_cache"], troopTypeIds: [] });
    const later = play(state, "c_simple", "h_a", null, true, 100_000, slow);
    const again = play(later.state, "c_simple", "h_a", null, true, 200_000, slow);
    expect(again.state.heroes.h_a.level).toBe(2);
    expect(again.result.unlocked).toEqual({ missionIds: ["h2"], chronicleIds: ["magie_x"], troopTypeIds: [] });
  });

  it("l'option choisie pose son drapeau au succès : contrat et chronique débloqués, texte de l'option", () => {
    let state = newTeam(C);
    state = play(state, "h1", "h_a", null).state;
    state = play(state, "h2", "h_a", null).state;
    expect(state.inventory).toEqual({ arme_a: 1, bijou_b: 1, armure_x: 1 });
    const failed = play(state, "h3", "h_a", "voie_b", false);
    expect(failed.state.flags).toEqual({ depart: "h_a" }); // un échec ne pose aucun drapeau
    expect(failed.result.text).toBe("Échec 3.");
    const done = play(failed.state, "h3", "h_a", "voie_b", true, failed.at);
    expect(done.state.flags).toEqual({ depart: "h_a", voie: "b" });
    expect(done.result.text).toBe("Voie B.");
    expect(done.result.unlocked).toEqual({ missionIds: ["c_drapeau", "h4"], chronicleIds: ["culte_x"], troopTypeIds: [] });
    expect(missionStatus(C, done.state, "c_drapeau")).toBe("available");
    // l'autre voie ne débloque pas le contrat
    const other = play(state, "h3", "h_a", "voie_a");
    expect(other.state.flags).toEqual({ depart: "h_a", voie: "a" });
    expect(missionStatus(C, other.state, "c_drapeau")).toBe("locked");
    expect(other.result.unlocked).toEqual({ missionIds: ["h4"], chronicleIds: [], troopTypeIds: [] });
  });

  it("les effets de réussite d'une mission donnent objet et or en plus de la récompense", () => {
    let state = newTeam(C);
    for (const [id, option] of [["h1", null], ["h2", null], ["h3", "voie_a"]] as const) state = play(state, id, "h_a", option).state;
    const end = play(state, "h4", "h_a", null);
    expect(end.result.goldGained).toBe(30 + 5);
    expect(end.result.itemsGained).toEqual(["arme_z"]);
    expect(isArcComplete(C, end.state, "arc_a")).toBe(true);
    expect(arcSteps(C, end.state, "arc_a").every((s) => s.status === "done" && s.outcome === "succeeded")).toBe(true);
    expect(checkInvariants(C, end.state)).toEqual([]);
  });

  it("storyLog : la chronologie de l'histoire, avec le texte de l'issue choisie", () => {
    let state = newTeam(C);
    state = play(state, "c_simple", "h_a", null).state; // un contrat n'entre pas dans la chronologie
    state = play(state, "h1", "h_a", null, false).state; // un échec non plus
    state = play(state, "h1", "h_a", null).state;
    state = play(state, "h2", "h_a", null).state;
    state = play(state, "h3", "h_a", "voie_b").state;
    expect(storyLog(C, state).map((l) => [l.mission.id, l.entry.optionId, l.text])).toEqual([
      ["h1", null, "Réussite 1."],
      ["h2", null, "Réussite 2."],
      ["h3", "voie_b", "Voie B."],
    ]);
  });

  it("A5 — le lieu d'une mission est une chronique de catégorie « lieu »", () => {
    expect(missionLocation(C, "c_simple")?.id).toBe("lieu_depart");
    expect(missionLocation(C, "c_simple")?.category).toBe("lieu");
    expect(missionLocation(C, "c_choix")).toBeUndefined(); // le lieu est facultatif
    expect(missionLocation(C, "fantome")).toBeUndefined();
    expect(chroniclesOfCategory(C, "lieu").map((c) => c.id)).toEqual(["lieu_depart", "lieu_cache"]);
    expect(chroniclesOfCategory(C, "magie").map((c) => c.id)).toEqual(["magie_x"]);
  });
});

describe("journal", () => {
  const entry = (i: number, missionId: string, outcome: JournalEntry["outcome"]): JournalEntry => ({ at: i, missionId, heroId: "h_a", optionId: null, outcome });

  it("garde pour toujours la réussite de chaque mission unique (histoire ou secondaire) et borne le reste aux plus récentes", () => {
    const journal: JournalEntry[] = [entry(0, "h1", "success"), entry(1, "h1", "failure"), entry(2, "c_unique", "success")];
    for (let i = 3; i < 152; i++) journal.push(entry(i, "c_simple", i % 2 ? "success" : "failure"));
    journal.push(entry(152, "h2", "success"));
    const capped = capJournal(C, journal);
    expect(capped).toHaveLength(JOURNAL_MAX + 3);
    expect(capped[0]).toEqual(entry(0, "h1", "success")); // épinglée
    expect(capped[1]).toEqual(entry(2, "c_unique", "success")); // une mission secondaire unique aussi
    expect(capped[capped.length - 1]).toEqual(entry(152, "h2", "success"));
    expect(capped.some((e) => e.at === 1)).toBe(false); // l'échec d'histoire, ancien, est élagué
    expect(capped.map((e) => e.at)).toEqual([...capped.map((e) => e.at)].sort((a, b) => a - b)); // ordre conservé
    expect(capJournal(C, capped)).toBe(capped); // rien à retirer : même référence
  });

  it("une seule entrée épinglée par mission unique : des réussites répétées (sauvegarde trafiquée) sont bornées comme le reste", () => {
    const journal: JournalEntry[] = [];
    for (let i = 0; i < 10_000; i++) journal.push(entry(i, "h1", "success"));
    const capped = capJournal(C, journal);
    expect(capped).toHaveLength(JOURNAL_MAX + 1);
    expect(capped[0]).toEqual(entry(0, "h1", "success")); // la première réussite reste épinglée
    expect(capped[1]).toEqual(entry(10_000 - JOURNAL_MAX, "h1", "success")); // puis les plus récentes
    expect(capJournal(C, capped)).toBe(capped);
  });

  it("le journal d'une partie reste borné", () => {
    let state = newTeam(C);
    let now = 0;
    for (let i = 0; i < JOURNAL_MAX + 30; i++) {
      const played = play(state, "c_simple", "h_b", null, i % 3 !== 0, now);
      state = played.state;
      now = played.at;
    }
    expect(state.journal).toHaveLength(JOURNAL_MAX);
    expect(statsOf(state, "c_simple").successes + statsOf(state, "c_simple").failures).toBe(JOURNAL_MAX + 30);
  });
});
