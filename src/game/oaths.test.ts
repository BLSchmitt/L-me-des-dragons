// Voies et serments, sur la SAGA D'ESSAI (voir __fixtures__/saga.ts) : h_a a trois voies, h1, h2 et h3 ouvrent
// chacun un serment (s_un, s_deux, s_trois) qui les propose toutes.
import { cloneContent, newTeam } from "./__fixtures__/content";
import { SAGA, swornTeam } from "./__fixtures__/saga";
import { cheatMax } from "./companions";
import { evalCondition, onPath } from "./conditions";
import { checkStart, collectMission, startMission, tickMissions } from "./missions";
import { oathChoice, oathFlag, pendingOaths, swearOath } from "./oaths";
import { heroAbilities, heroGrowth, heroPath, heroSkin, heroTitle, pathRanks } from "./paths";
import { heroMaxHp } from "./progression";
import { loadSave, newGame, serializeSave } from "./save";
import { heroStats } from "./stats";
import { missionStatus, missionTexts, optionsFor, storyLog } from "./story";
import { unlockedAbilities } from "./team";
import { GameContent, GameState } from "./types";
import { checkInvariants } from "./validate";

const S = SAGA;
const T0 = 1_800_000_000_000;
const at = (state: GameState, level: number): GameState => ({ ...state, heroes: { ...state.heroes, h_a: { ...state.heroes.h_a, level } } });
const path = (state: GameState, content: GameContent = S) => {
  const best = heroPath(content, state, "h_a");
  return best && [best.def.id, best.rank];
};

describe("rang et voie dominante", () => {
  it("rien de juré : aucune voie, le titre, la croissance, les capacités et l'apparence du héros", () => {
    const state = newTeam(S);
    expect(pathRanks(S, state, "h_a")).toEqual({ roc: 0, ciel: 0, lien: 0 });
    expect(heroPath(S, state, "h_a")).toBeNull();
    expect([heroTitle(S, state, "h_a"), heroSkin(S, state, "h_a")]).toEqual(["Essai A", "base"]);
    expect(heroGrowth(S, state, "h_a")).toEqual(S.heroes.h_a.growth);
    expect(heroAbilities(S, state, "h_a")).toEqual(S.heroes.h_a.abilities);
  });

  it("trois serments identiques : rang 3, tous les bonus de la voie", () => {
    const state = swornTeam(["roc", "roc", "roc"]);
    expect(pathRanks(S, state, "h_a")).toEqual({ roc: 3, ciel: 0, lien: 0 });
    expect(path(state)).toEqual(["roc", 3]);
    // Force 2 + 3 + 4 ; Agilité −7, mais une caractéristique ne passe pas sous 0 (4 au départ)
    expect(heroStats(S, state, "h_a").path).toEqual({ force: 9, agilite: -4, magie: 0, meneur: 0 });
    expect(heroStats(S, state, "h_a").total.agilite).toBe(0);
    expect([heroTitle(S, state, "h_a"), heroSkin(S, state, "h_a")]).toEqual(["Colosse d'essai", "peau_roc"]);
  });

  it("partagés (deux et un) : les bonus de TOUS les rangs acquis, le reste de la seule dominante", () => {
    for (const choices of [["roc", "roc", "ciel"], ["ciel", "roc", "roc"], ["roc", "ciel", "roc"]]) {
      const state = swornTeam(choices);
      expect(pathRanks(S, state, "h_a")).toEqual({ roc: 2, ciel: 1, lien: 0 });
      expect(path(state)).toEqual(["roc", 2]);
      expect(heroStats(S, state, "h_a").path).toEqual({ force: 5, agilite: -1, magie: 3, meneur: 0 });
      expect(heroGrowth(S, state, "h_a")).toEqual(S.heroes.h_a.paths![0].growth);
    }
  });

  it("tous différents : à égalité, la voie du serment le plus récent dans l'ordre du récit", () => {
    expect(path(swornTeam(["roc", "ciel", "lien"]))).toEqual(["lien", 1]);
    expect(path(swornTeam(["lien", "ciel", "roc"]))).toEqual(["roc", 1]);
    expect(path(swornTeam(["roc", "ciel"]))).toEqual(["ciel", 1]);
    expect(heroStats(S, swornTeam(["roc", "ciel", "lien"]), "h_a").path).toEqual({ force: 2, agilite: 0, magie: 3, meneur: 2 });
  });

  it("c'est l'ordre du récit qui compte, pas celui où l'on a prononcé les serments", () => {
    let state = swornTeam([null, null, "roc"]);
    const late = swearOath(S, state, "s_un", "o_ciel", 0);
    if (!late.ok) throw new Error(late.error);
    state = late.state;
    expect(path(state)).toEqual(["roc", 1]);
  });

  it("croissance de la voie dominante : elle vaut pour tous les niveaux, et change avec elle", () => {
    expect(heroStats(S, at(swornTeam(["roc"]), 3), "h_a").level).toEqual({ force: 6, agilite: 0, magie: 0, meneur: 0 });
    expect(heroStats(S, at(swornTeam(["roc", "ciel"]), 3), "h_a").level).toEqual({ force: 1, agilite: 0, magie: 6, meneur: 0 });
  });

  it("capacités : celles de la voie si elle en a, sinon celles du héros ; puis celles des rangs acquis", () => {
    const known = (choices: string[], level: number) => unlockedAbilities(S, at(swornTeam(choices), level), "h_a");
    expect(known(["ciel"], 1)).toEqual(["cap_avec_a"]);
    expect(known(["ciel"], 2)).toEqual(["cap_avec_a", "cap_magie"]);
    expect(known(["ciel", "ciel"], 1)).toEqual(["cap_avec_a", "cap_rare"]); // rang 2 : tout de suite
    expect(known(["roc", "roc", "roc"], 1)).toEqual(["cap_gros", "cap_foule"]);
    expect(known(["lien"], 3)).toEqual(["cap_gros", "cap_magie"]); // « lien » n'en a pas : celles du héros
  });

  it("les points de vie ne changent pas, et un héros sans voie n'est jamais concerné", () => {
    const state = swornTeam(["roc", "roc", "roc"]);
    expect(heroMaxHp(S, "h_a")).toBe(20);
    expect(state.heroes.h_a).toEqual(newTeam(S).heroes.h_a); // rien n'est écrit sur le héros
    for (const id of ["h_b", "personne", "__proto__"]) {
      expect(heroPath(S, state, id)).toBeNull();
      expect(pathRanks(S, state, id)).toEqual({});
      expect(heroSkin(S, state, id)).toBe("base");
    }
    expect(heroTitle(S, state, "personne")).toBe("");
  });
});

describe("prononcer un serment", () => {
  it("ouvert par la réussite de son chapitre, dans l'ordre du récit ; il attend tant qu'il n'est pas prononcé", () => {
    expect(pendingOaths(S, newTeam(S))).toEqual([]);
    const ids = (state: GameState) => pendingOaths(S, state).map(({ mission, oath }) => `${mission.id}:${oath.id}`);
    expect(ids(swornTeam([]))).toEqual(["h1:s_un", "h2:s_deux", "h3:s_trois"]);
    expect(ids(swornTeam([null, "roc"]))).toEqual(["h1:s_un", "h3:s_trois"]);
    expect(ids(swornTeam(["roc", "roc", "ciel"]))).toEqual([]);
  });

  it("écrit un seul drapeau, et rend le choix, la voie, l'avant et l'après", () => {
    const state = swornTeam(["roc"]);
    const result = swearOath(S, state, "s_deux", "o_ciel", T0);
    if (!result.ok) throw new Error(result.error);
    expect(result.state).toEqual({ ...state, flags: { ...state.flags, serment_s_deux: "o_ciel" } });
    expect(oathFlag("s_deux")).toBe("serment_s_deux");
    expect(oathChoice(S, result.state, "s_deux")?.id).toBe("o_ciel");
    expect([result.option.id, result.path.def.id, result.path.rank]).toEqual(["o_ciel", "ciel", 1]);
    expect([result.before?.def.id, result.after?.def.id]).toEqual(["roc", "ciel"]);
    expect(result.statsAfter.magie - result.statsBefore.magie).toBe(3);
    expect(checkInvariants(S, result.state)).toEqual([]);
  });

  it("ses effets s'appliquent aussitôt : objet, or", () => {
    const state = swornTeam(["roc", "roc"]);
    const result = swearOath(S, state, "s_trois", "o_ciel", T0);
    if (!result.ok) throw new Error(result.error);
    expect(result).toMatchObject({ goldGained: 7, itemsGained: ["arme_nuit"] });
    expect(result.state.gold).toBe(state.gold + 7);
    expect(result.state.inventory.arme_nuit).toBe(1);
    const plain = swearOath(S, state, "s_trois", "o_roc", T0);
    expect(plain).toMatchObject({ ok: true, goldGained: 0, itemsGained: [] });
  });

  it("refusé : inconnu, pas encore ouvert, déjà prononcé (définitif), choix inconnu", () => {
    const state = swornTeam(["roc"]);
    expect(swearOath(S, state, "fantome", "o_roc", T0)).toEqual({ ok: false, error: "unknown_oath" });
    expect(swearOath(S, newTeam(S), "s_un", "o_roc", T0)).toEqual({ ok: false, error: "not_reached" });
    expect(swearOath(S, state, "s_un", "o_ciel", T0)).toEqual({ ok: false, error: "already_sworn" });
    expect(swearOath(S, state, "s_deux", "zzz", T0)).toEqual({ ok: false, error: "unknown_option" });
    for (const bad of [null, undefined, 42, "__proto__"] as unknown as string[]) expect(swearOath(S, state, bad, bad, T0).ok).toBe(false);
    expect(oathChoice(S, state, "s_deux")).toBeUndefined();
    expect(oathChoice(S, state, "fantome")).toBeUndefined();
  });

  it("le chapitre suivant attend le serment ; le résultat de la mission l'annonce", () => {
    let state: GameState = at({ ...newTeam(S) }, 2);
    const started = startMission(S, state, "h1", "h_a", null, T0, () => 0);
    if (!started.ok) throw new Error(started.error);
    const end = started.instance.endTime;
    const { state: next, result } = collectMission(S, tickMissions(started.state, end), "i1", end);
    expect(result?.oathId).toBe("s_un");
    state = next;
    expect(missionStatus(S, state, "h2")).toBe("locked");
    expect(checkStart(S, state, "h2", "h_a", null, end)).toBe("locked");
    const oath = swearOath(S, state, "s_un", "o_lien", end);
    if (!oath.ok) throw new Error(oath.error);
    expect(oath.unlocked.missionIds).toContain("h2");
    expect(missionStatus(S, oath.state, "h2")).toBe("available");
  });

  it("un échec n'ouvre aucun serment", () => {
    const started = startMission(S, newTeam(S), "h1", "h_a", null, T0, () => 0.999);
    if (!started.ok) throw new Error(started.error);
    const { state, result } = collectMission(S, tickMissions(started.state, T0 + 60_000), "i1", T0 + 60_000);
    expect(result).toMatchObject({ success: false, oathId: null });
    expect(pendingOaths(S, state)).toEqual([]);
  });
});

describe("ce que la voie change dans les missions", () => {
  const { c_approches, h4 } = S.missions;

  it("condition « heroPath » : la voie dominante, à ce rang au moins", () => {
    const state = swornTeam(["ciel", "ciel", "roc"]);
    expect([1, 2, 3].map((rank) => evalCondition(S, onPath("h_a", "ciel", rank), state))).toEqual([true, true, false]);
    expect(evalCondition(S, onPath("h_a", "ciel"), state)).toBe(true);
    expect(evalCondition(S, onPath("h_a", "roc"), state)).toBe(false); // un rang acquis, mais pas la dominante
    expect(evalCondition(S, onPath("h_b", "roc"), state)).toBe(false);
  });

  it("une approche réservée à une voie n'existe que pour elle", () => {
    const ids = (state: GameState) => optionsFor(S, state, c_approches).map((o) => o.id);
    expect(ids(swornTeam(["roc"]))).toEqual(["front", "nuit", "rituel"]);
    expect(ids(swornTeam(["ciel"]))).toEqual(["front", "nuit", "rituel", "foudre"]);
    expect(optionsFor(S, newTeam(S), S.missions.c_simple)).toEqual([]); // une mission sans choix
    expect(startMission(S, swornTeam(["roc"]), "c_approches", "h_a", "foudre", T0, () => 0)).toEqual({ ok: false, error: "unknown_option" });
    expect(startMission(S, swornTeam(["ciel"]), "c_approches", "h_a", "foudre", T0, () => 0).ok).toBe(true);
  });

  it("textes : la première variante vraie remplace les textes qu'elle donne, les autres restent", () => {
    const { intro, successText, failureText } = h4;
    expect(missionTexts(S, swornTeam(["ciel", "ciel"]), h4)).toEqual({ intro: "Intro du ciel.", successText: "Réussite du ciel.", failureText });
    expect(missionTexts(S, swornTeam(["roc", "roc"]), h4)).toEqual({ intro, successText, failureText: "Échec de tous." });
    expect(missionTexts(S, swornTeam(["roc"]), S.missions.h2)).toEqual({ intro: "Intro 2.", successText: "Réussite 2.", failureText: "Échec 2." });
  });

  it("un chapitre relu plus tard garde ses textes d'alors : ni son serment ni les suivants n'y changent rien", () => {
    const content = cloneContent(S);
    content.missions.h2.variants = [{ when: onPath("h_a", "ciel"), successText: "Déjà le ciel." }];
    const read = (choices: (string | null)[]) => missionTexts(content, swornTeam(choices, content), content.missions.h2).successText;
    expect(read(["ciel"])).toBe("Déjà le ciel.");
    expect(read(["ciel", "roc", "roc"])).toBe("Déjà le ciel."); // devenu « roc » après coup
    expect(read(["roc", "ciel", "ciel"])).toBe("Réussite 2.");
    const journal = [{ at: 1, missionId: "h2", heroId: "h_a", optionId: null, outcome: "success" as const }];
    const log = storyLog(content, { ...swornTeam(["ciel", "roc", "roc"], content), journal });
    expect(JSON.stringify(log)).toContain("Déjà le ciel.");
  });
});

describe("sauvegardes et triche", () => {
  it("une partie qui avait déjà passé ces chapitres retrouve ses serments ouverts, dans l'ordre", () => {
    const done = { successes: 1, failures: 0, declines: 0 };
    const old: GameState = { ...newGame(S), flags: { depart: "h_a", voie: "a" }, stats: { h1: done, h2: done, h3: done, h4: done } };
    const loaded = loadSave(S, serializeSave(old, T0), T0);
    expect(loaded.repairs).toEqual([]);
    expect(loaded.state).toEqual(old);
    expect(pendingOaths(S, loaded.state).map(({ oath }) => oath.id)).toEqual(["s_un", "s_deux", "s_trois"]);
  });

  it("les serments prononcés se relisent à l'identique ; un choix inconnu est oublié, et le serment se rouvre", () => {
    const state = swornTeam(["roc", "ciel", "lien"]);
    expect(loadSave(S, serializeSave(state, T0), T0)).toMatchObject({ state, repairs: [] });
    const broken = { ...state, flags: { ...state.flags, serment_s_deux: "o_vent" } };
    const loaded = loadSave(S, serializeSave(broken, T0), T0);
    expect(loaded.repairs).toEqual(["drapeau serment_s_deux retiré"]);
    expect(pendingOaths(S, loaded.state).map(({ oath }) => oath.id)).toEqual(["s_deux"]);
  });

  it("« tout au maximum » ouvre tous les serments sans en prononcer aucun, et garde ceux déjà prononcés", () => {
    const fresh = cheatMax(S, newGame(S), T0);
    expect(Object.keys(fresh.flags).filter((key) => key.startsWith("serment_"))).toEqual([]);
    expect(pendingOaths(S, fresh)).toHaveLength(3);
    const begun = cheatMax(S, swornTeam(["ciel"]), T0);
    expect(oathChoice(S, begun, "s_un")?.id).toBe("o_ciel");
    expect(pendingOaths(S, begun)).toHaveLength(2);
    for (const state of [fresh, begun]) expect(checkInvariants(S, state)).toEqual([]);
  });
});
