import { content } from "../data";
import { newGame, recruitTroop, teamBreakdown } from "../game/engine";
import type { FullParty, GameState, MissionResult } from "../game/engine";
import {
  EMPTY_PARTY,
  acceptsMember,
  addMember,
  asMember,
  consumableEffectText,
  emblemOf,
  hasTeamReport,
  initialParty,
  launchFxOf,
  partyLabel,
  placeMember,
  powerLines,
  removeMember,
  reserveTokens,
  slotsLabel,
  slotsOpen,
  teamLaunchToast,
  teamSummary,
  tokenOf,
  troopReportLine,
  unitsLabel,
} from "./teamView";
import type { Member } from "./teamView";

const NBSP = "\u00A0";
const NOW = 1_000_000;
const gnolls = content.missions.bandits_ravin; // 2 héros, 2 bataillons, 2 consommables
const golems = content.missions.golems_de_sable;

const hero = (id: string): Member => ({ family: "hero", id });
const troop = (id: string): Member => ({ family: "troop", id });
const party = (over: Partial<FullParty>): FullParty => ({ ...EMPTY_PARTY, ...over });

/** Partie neuve, 200 pièces, un bataillon de fantassins « t1 » et un exemplaire de chaque consommable. */
function richGame(): GameState {
  const base: GameState = { ...newGame(content), gold: 200, consumables: { parchemin_raccourci: 2, huile_affutage: 1, bandages: 0 } };
  const recruited = recruitTroop(content, base, "fantassins");
  if (!recruited.ok) throw new Error(recruited.error);
  return recruited.state;
}

describe("charge du glisser-déposer", () => {
  test("seul un jeton bien formé est reconnu", () => {
    expect(asMember({ family: "hero", id: "pierre" })).toEqual(hero("pierre"));
    for (const bad of [null, undefined, "pierre", 3, {}, { family: "hero" }, { family: "dragon", id: "x" }]) {
      expect(asMember(bad)).toBeNull();
    }
  });
});

describe("poser, déplacer, retirer", () => {
  test("un appui pose dans la première place libre, puis plus rien quand c'est plein", () => {
    const one = addMember(gnolls, EMPTY_PARTY, hero("pierre"));
    const two = addMember(gnolls, one, hero("chamane"));
    expect(two.heroIds).toEqual(["pierre", "chamane"]);
    expect(addMember(gnolls, two, hero("prince"))).toBe(two);
    expect(addMember(gnolls, two, hero("pierre"))).toBe(two);
  });

  test("déposer sur une place occupée remplace ; déposer un membre de l'équipe échange", () => {
    const two = party({ heroIds: ["pierre", "chamane"] });
    expect(placeMember(gnolls, two, hero("prince"), 0).heroIds).toEqual(["prince", "chamane"]);
    expect(placeMember(gnolls, two, hero("chamane"), 0).heroIds).toEqual(["chamane", "pierre"]);
    expect(placeMember(gnolls, two, hero("pierre"), 0)).toBe(two);
  });

  test("une place hors de la mission ne fait rien", () => {
    expect(placeMember(gnolls, EMPTY_PARTY, hero("pierre"), 2)).toBe(EMPTY_PARTY);
    expect(placeMember(gnolls, EMPTY_PARTY, hero("pierre"), -1)).toBe(EMPTY_PARTY);
  });

  test("pas de bataillon sans héros ; retirer le dernier héros renvoie les bataillons", () => {
    expect(slotsOpen(EMPTY_PARTY, "troop")).toBe(false);
    expect(addMember(gnolls, EMPTY_PARTY, troop("t1"))).toBe(EMPTY_PARTY);
    const both = addMember(gnolls, party({ heroIds: ["pierre", "prince"] }), troop("t1"));
    expect(both.troopIds).toEqual(["t1"]);
    const one = removeMember(both, hero("pierre"));
    expect(one).toEqual(party({ heroIds: ["prince"], troopIds: ["t1"] }));
    expect(removeMember(one, hero("prince"))).toEqual(EMPTY_PARTY);
    expect(removeMember(one, hero("pierre"))).toBe(one);
  });

  test("héros imposé : posé d'office s'il peut partir", () => {
    const state = newGame(content);
    const imposed = { ...gnolls, requiredHeroId: "chamane" };
    expect(initialParty(content, state, gnolls, NOW)).toEqual(EMPTY_PARTY);
    expect(initialParty(content, state, imposed, NOW).heroIds).toEqual(["chamane"]);
    const hurt: GameState = { ...state, heroes: { ...state.heroes, chamane: { ...state.heroes.chamane, hp: 1, hpAt: NOW } } };
    expect(initialParty(content, hurt, imposed, NOW)).toEqual(EMPTY_PARTY);
  });
});

describe("réserve", () => {
  test("ce qui est dans l'équipe n'y est plus ; un consommable épuisé n'y est pas", () => {
    const state = richGame();
    const reserve = reserveTokens(content, state, gnolls, party({ heroIds: ["pierre"] }), NOW);
    expect(reserve.hero.map((v) => v.member.id)).toEqual(["chamane", "prince"]);
    expect(reserve.troop.map((v) => v.name)).toEqual([`10${NBSP}fantassins`]);
    expect(reserve.consumable.map((v) => [v.member.id, v.badge])).toEqual([
      ["parchemin_raccourci", "×2"],
      ["huile_affutage", "×1"],
    ]);
  });

  test("un héros blessé passe en dernier, avec son temps de repos, et n'est pas accepté", () => {
    const state = richGame();
    const hurt: GameState = { ...state, heroes: { ...state.heroes, pierre: { ...state.heroes.pierre, hp: 12, hpAt: NOW } } };
    const views = reserveTokens(content, hurt, gnolls, EMPTY_PARTY, NOW).hero;
    expect(views.map((v) => v.member.id)).toEqual(["chamane", "prince", "pierre"]);
    // 30 points de vie, seuil 15, 6 par minute : il en manque 3, soit 30 secondes.
    expect(views[2]).toMatchObject({ available: false, note: `Repos${NBSP}: 30${NBSP}s`, hp: { value: 12, max: 30 } });
    expect(acceptsMember(content, hurt, gnolls, EMPTY_PARTY, "hero", hero("pierre"), NOW)).toBe(false);
    expect(acceptsMember(content, hurt, gnolls, EMPTY_PARTY, "hero", hero("pierre"), NOW + 30_000)).toBe(true);
  });

  test("un emplacement n'accepte que sa famille, et un bataillon qu'avec un héros", () => {
    const state = richGame();
    const accepts = (p: FullParty, family: Member["family"], payload: unknown) => acceptsMember(content, state, gnolls, p, family, payload, NOW);
    expect(accepts(EMPTY_PARTY, "hero", hero("pierre"))).toBe(true);
    expect(accepts(EMPTY_PARTY, "consumable", hero("pierre"))).toBe(false);
    expect(accepts(EMPTY_PARTY, "troop", troop("t1"))).toBe(false);
    expect(accepts(party({ heroIds: ["pierre"] }), "troop", troop("t1"))).toBe(true);
    expect(accepts(party({ heroIds: ["pierre"] }), "troop", troop("t99"))).toBe(false);
    expect(accepts(EMPTY_PARTY, "hero", "n'importe quoi")).toBe(false);
  });

  test("chaque type de bataillon et chaque consommable du jeu a son propre emblème", () => {
    const troopEmblems = Object.keys(content.troopTypes).map((id) => emblemOf(troop(id)));
    const items = Object.keys(content.consumables).map((id) => emblemOf({ family: "consumable", id }));
    expect(new Set([...troopEmblems, ...items]).size).toBe(troopEmblems.length + items.length);
  });

  test("un membre disparu n'a pas de jeton", () => {
    expect(tokenOf(content, newGame(content), troop("t1"), NOW)).toBeNull();
    expect(tokenOf(content, newGame(content), hero("inconnu"), NOW)).toBeNull();
  });
});

describe("pied et détail de la puissance", () => {
  const summaryOf = (state: GameState, p: FullParty, optionId: string | null) => {
    const breakdown = teamBreakdown(content, state, "bandits_ravin", p, optionId, NOW);
    return teamSummary(content, gnolls, p, breakdown, optionId === null);
  };

  test("guide pas à pas, puis chance et durée réelles", () => {
    const state = richGame();
    expect(summaryOf(state, EMPTY_PARTY, null)).toEqual({ summary: "Choisis une approche, puis pose un héros.", canLaunch: false });
    expect(summaryOf(state, EMPTY_PARTY, "nuit").summary).toBe("Pose un héros dans un emplacement.");
    expect(summaryOf(state, party({ heroIds: ["pierre"] }), null).summary).toBe("Choisis une approche.");
    const ready = summaryOf(state, party({ heroIds: ["pierre"] }), "nuit");
    expect(ready.canLaunch).toBe(true);
    expect(ready.summary).toMatch(new RegExp(`^Pierre · \\d+${NBSP}% de réussite · retour dans 30${NBSP}s$`));
    const fast = summaryOf(state, party({ heroIds: ["pierre", "chamane"], consumableIds: ["parchemin_raccourci"] }), "nuit");
    expect(fast.summary).toContain("Pierre et son équipe");
    expect(fast.summary).toContain(`21${NBSP}s`);
  });

  test("les capacités sans effet sur la mission ne sont pas montrées", () => {
    const state = richGame();
    const labels = (missionId: string, p: FullParty) =>
      powerLines(content, teamBreakdown(content, state, missionId, p, null, NOW)).map((l) => [l.label, l.amount]);
    const duo = party({ heroIds: ["pierre", "chamane"], troopIds: ["t1"], consumableIds: ["parchemin_raccourci"] });
    expect(labels("bandits_ravin", duo)).toEqual([
      ["Pierre", "+15"],
      ["La Chamane", "+12"],
      ["Fantassins", "+6"],
      ["Foudre en chaîne", "+6"],
      ["Mur de boucliers", "+4"],
      ["Parchemin du raccourci", null],
    ]);
    expect(labels(golems.id, party({ heroIds: ["pierre"] }))).toEqual([["Pierre", "+15"], ["Brise-roc", "+6"]]);
  });

  test("la somme des lignes montrées est la puissance totale", () => {
    const state = richGame();
    const p = party({ heroIds: ["prince", "pierre"], troopIds: ["t1"], consumableIds: ["huile_affutage", "parchemin_raccourci"] });
    for (const mission of Object.values(content.missions)) {
      const breakdown = teamBreakdown(content, state, mission.id, p, null, NOW);
      const sum = powerLines(content, breakdown).reduce((total, line) => total + Number(line.amount ?? 0), 0);
      expect(sum).toBe(breakdown.power);
    }
  });

  test("textes courts", () => {
    expect(unitsLabel("archer", 1)).toBe(`1${NBSP}archer`);
    expect(partyLabel(content, party({ heroIds: ["prince"] }))).toBe("Le Prince");
    expect(slotsLabel(gnolls)).toBe(`2${NBSP}héros · 2${NBSP}bataillons`);
    expect(teamLaunchToast(content, party({ heroIds: ["pierre"] }), 21_000)).toBe(`Mission lancée — Pierre · retour dans 21${NBSP}s`);
    expect(Object.values(content.consumables).map(consumableEffectText)).toEqual([
      `durée −30${NBSP}%`,
      "+3 de puissance par héros armé",
      `pertes des bataillons −50${NBSP}%`,
    ]);
  });
});

test("chaque héros a son effet de lancement", () => {
  expect(launchFxOf("pierre")).toBe("pluie");
  expect(launchFxOf("chamane")).toBe("foudre");
  expect(launchFxOf("prince")).toBe("lame");
  expect(launchFxOf("inconnu")).toBe("neutre");
  expect(launchFxOf(undefined)).toBe("neutre");
});

describe("bilan d'équipe", () => {
  const soloResult = {
    heroes: [{ heroId: "pierre", hpLost: 0 }],
    troops: [],
    consumableIds: [],
  } as unknown as MissionResult;
  const losses = { troopId: "t1", typeId: "archers_chasseurs", xpGained: 10, levelBefore: 1, levelAfter: 1, countBefore: 10, losses: 3, countAfter: 7, disbanded: false };

  test("un héros seul revenu indemne n'a pas de bilan", () => {
    expect(hasTeamReport(soloResult)).toBe(false);
    expect(hasTeamReport({ ...soloResult, heroes: [{ ...soloResult.heroes[0], hpLost: 12 }] })).toBe(true);
    expect(hasTeamReport({ ...soloResult, troops: [losses] })).toBe(true);
    expect(hasTeamReport({ ...soloResult, consumableIds: ["bandages"] })).toBe(true);
  });

  test("pertes d'un bataillon", () => {
    expect(troopReportLine(content, losses)).toBe(`3${NBSP}archers perdus, il en reste 7.`);
    expect(troopReportLine(content, { ...losses, losses: 1, countAfter: 9 })).toBe(`1${NBSP}archer perdu, il en reste 9.`);
    expect(troopReportLine(content, { ...losses, losses: 0, countAfter: 10 })).toBe("Aucune perte.");
    expect(troopReportLine(content, { ...losses, losses: 10, countAfter: 0, disbanded: true })).toBe("Bataillon dissous.");
  });
});
