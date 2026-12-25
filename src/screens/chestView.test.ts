import { content } from "../data";
import { addHero, encounterFlag, heroGrowth, heroTitle, lookup, newGame, oathFlag, resolveEncounter, troopXpForLevel, xpForLevel } from "../game/engine";
import type { GameContent, GameState, MissionResult } from "../game/engine";
import {
  arcEnding,
  discoveries,
  encounterPrompt,
  extraPagesLine,
  missionRewards,
  oathPrompt,
  resultRewards,
  returnViews,
  someoneLeveled,
  spokenRewardList,
  unlockedDiscoveries,
  xpSteps,
} from "./chestView";
import { statGains } from "./statView";
import { altarsLine } from "./storyView";

const NBSP = "\u00A0";

function fresh(patch: Partial<GameState> = {}): GameState {
  return { ...newGame(content), ...patch };
}

function resultOf(patch: Partial<MissionResult> = {}): MissionResult {
  return {
    missionId: "bandits_ravin",
    heroId: "pierre",
    optionId: null,
    success: true,
    xpGained: 0,
    goldGained: 0,
    itemsGained: [],
    duplicateItem: null,
    leveledUp: false,
    levelBefore: 1,
    levelAfter: 1,
    xpBefore: 0,
    xpAfter: 0,
    heroes: [],
    troops: [],
    consumableIds: [],
    text: null,
    unlocked: { missionIds: [], chronicleIds: [], troopTypeIds: [] },
    encounterHeroId: null,
    oathId: null,
    ...patch,
  };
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
  xpBefore: 0,
  xpAfter: 10,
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
    const item = content.items[mission.itemReward ?? ""];
    expect(rewards[0]).toMatchObject({ itemId: item.id, rarity: item.rarity, icon: item.slot, name: item.name, gains: statGains(item.stats) });
    expect(rewards[0].detail).toBe(`Armure · ${rewards[0].value}`);
    expect(rewards[1].value).toBe(`+${mission.goldReward}`);
    const owned = fresh({ inventory: { ...fresh().inventory, [item.id]: 1 } });
    expect(missionRewards(content, owned, mission).map((r) => r.kind)).toEqual(["gold", "xp"]);
  });

  test("les points d'un objet, du plus fort au plus faible, en mots et en nombres", () => {
    const relic = { ...content.items.armure_cuir, id: "relique", stats: { magie: 1, force: 2 } };
    const made: GameContent = { ...content, items: { relique: relic, vide: { ...relic, id: "vide", stats: {} } } };
    const [full, empty] = resultRewards(made, resultOf({ itemsGained: ["relique", "vide", "inconnu"] }));
    expect(full).toMatchObject({ value: `+2${NBSP}Force, +1${NBSP}Magie`, detail: `Armure · +2${NBSP}Force, +1${NBSP}Magie` });
    expect(empty).toMatchObject({ value: "", detail: "Armure", gains: [] });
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
    const result = resultOf({ goldGained: 5, itemsGained: ["armure_cuir"], heroes: [hero(), hero({ heroId: "chamane", xpGained: 15 })] });
    expect(resultRewards(content, result).map((r) => [r.kind, r.kind === "item" ? r.name : r.value])).toEqual([
      ["item", content.items.armure_cuir.name],
      ["gold", "+5"],
      ["xp", "+35"],
    ]);
  });

  test("échec : ni or ni objet", () => {
    expect(resultRewards(content, resultOf({ success: false, heroes: [hero({ xpGained: 4 })] })).map((r) => r.kind)).toEqual(["xp"]);
    expect(resultRewards(content, resultOf({ success: false }))).toEqual([]);
  });
});

describe("montée d'expérience", () => {
  const never = (): boolean => false;
  const half = (level: number): number => xpForLevel(content, level) / 2;

  test("sans niveau gagné : une étape, de la valeur d'avant à celle d'après", () => {
    expect(xpSteps(content, { levelBefore: 2, xpBefore: 0, levelAfter: 2, xpAfter: half(2) }, never)).toEqual([{ level: 2, from: 0, to: 0.5 }]);
  });

  test("deux niveaux d'un coup : la barre se remplit et repart de zéro à chaque niveau", () => {
    expect(xpSteps(content, { levelBefore: 1, xpBefore: half(1), levelAfter: 3, xpAfter: half(3) }, never)).toEqual([
      { level: 1, from: 0.5, to: 1 },
      { level: 2, from: 0, to: 1 },
      { level: 3, from: 0, to: 0.5 },
    ]);
  });

  test("niveau maximal : la barre reste pleine", () => {
    const isMax = (level: number): boolean => level >= 2;
    expect(xpSteps(content, { levelBefore: 2, xpBefore: 0, levelAfter: 2, xpAfter: 0 }, isMax)).toEqual([{ level: 2, from: 1, to: 1 }]);
    expect(xpSteps(content, { levelBefore: 1, xpBefore: 0, levelAfter: 2, xpAfter: 0 }, isMax)[1]).toEqual({ level: 2, from: 0, to: 1 });
  });
});

describe("retour de l'équipe", () => {
  test("niveau gagné : points et capacités de ce niveau ; blessure et pertes ; les deux barres montent", () => {
    const pierre = content.heroes.pierre;
    const abilityId = Object.keys(content.abilities)[0];
    const made: GameContent = {
      ...content,
      heroes: {
        ...content.heroes,
        pierre: {
          ...pierre,
          growth: { force: 2, agilite: 0, magie: 0, meneur: 1 },
          abilities: [
            { abilityId, level: 2 },
            { abilityId: Object.keys(content.abilities)[1], level: 3 },
          ],
        },
      },
    };
    const views = returnViews(
      made,
      resultOf({
        heroes: [hero({ leveledUp: true, levelAfter: 2, xpAfter: 0, hpLost: 8 })],
        troops: [troop({ losses: 3, countAfter: 7 })],
      }),
    );
    const [first, second] = views;
    expect(first.steps.map((step) => step.level)).toEqual([1, 2]);
    expect(first).toMatchObject({
      gain: `+20${NBSP}XP`,
      loss: `−8${NBSP}PV`,
      gains: [
        { stat: "force", amount: 2 },
        { stat: "meneur", amount: 1 },
      ],
      abilities: [content.abilities[abilityId].name],
    });
    expect(first.spoken).toContain("passe au niveau 2");
    expect(first.spoken).toContain("perd 8 points de vie");
    expect(second).toMatchObject({ family: "troop", emblemId: "fantassins", loss: "−3", gain: `+10${NBSP}XP` });
    expect(second.steps).toHaveLength(1);
    expect(second.steps[0].to).toBeGreaterThan(second.steps[0].from);
    expect(second.spoken).toContain("il en reste 7");
    expect(someoneLeveled(views)).toBe(true);
  });

  test("indemne : rien d'écrit ; bataillon dissous : c'est dit, et sa barre ne bouge plus", () => {
    const views = returnViews(
      content,
      resultOf({ heroes: [hero()], troops: [troop({ losses: 10, countAfter: 0, disbanded: true, levelAfter: 2, xpAfter: 0 })] }),
    );
    expect(views[0]).toMatchObject({ loss: null, gains: [], abilities: [] });
    expect(views[1]).toMatchObject({ gain: null, loss: "Dissous", steps: [{ level: 1, from: 0, to: 0 }] });
    expect(someoneLeveled(views)).toBe(false);
  });

  test("au niveau maximal, aucune expérience annoncée", () => {
    const max = content.rules.maxLevel;
    const [view] = returnViews(content, resultOf({ heroes: [hero({ levelBefore: max, levelAfter: max, xpAfter: 0 })] }));
    expect(view).toMatchObject({ gain: null, steps: [{ level: max, from: 1, to: 1 }] });
  });

  test("la barre d'un bataillon suit son expérience à lui, pas celle d'un héros", () => {
    const [view] = returnViews(content, resultOf({ troops: [troop({ levelBefore: 2, levelAfter: 2, xpBefore: 0, xpAfter: 10 })] }));
    expect(view.steps).toEqual([{ level: 2, from: 0, to: 10 / troopXpForLevel(content, 2) }]);
  });

  test("un héros qui suit une voie gagne les points de sa voie", () => {
    const mission = Object.values(content.missions).find(({ oath }) => oath?.heroId === "pierre");
    const option = mission?.oath?.options.find(({ pathId }) => content.heroes.pierre.paths?.find(({ id }) => id === pathId)?.growth !== undefined);
    if (mission?.oath === undefined || option === undefined) throw new Error("aucun serment de Pierre");
    const sworn = fresh({ flags: { [oathFlag(mission.oath.id)]: option.id } });
    const max = content.rules.maxLevel;
    const climb = resultOf({ heroes: [hero({ leveledUp: true, levelBefore: 1, levelAfter: max, xpAfter: 0 })] });
    const [view] = returnViews(content, climb, sworn);
    const growth = heroGrowth(content, sworn, "pierre");
    for (const { stat, amount } of view.gains) expect(Math.abs(amount - (growth?.[stat] ?? 0) * (max - 1))).toBeLessThan(1);
    expect(view.gains).not.toEqual(returnViews(content, climb)[0].gains);
  });
});

describe("serment", () => {
  const mission = Object.values(content.missions).find(({ oath }) => oath !== undefined);
  const oath = mission?.oath;
  if (mission === undefined || oath === undefined) throw new Error("aucun serment dans le jeu");

  test("proposé tant qu'il n'est pas prononcé, et seulement par le chapitre qui l'ouvre", () => {
    const won = resultOf({ missionId: mission.id, oathId: oath.id });
    expect(oathPrompt(content, fresh(), won)).toEqual({ oathId: oath.id, label: "Prêter serment" });
    expect(oathPrompt(content, fresh({ flags: { [oathFlag(oath.id)]: oath.options[0].id } }), won)).toBeNull();
    expect(oathPrompt(content, fresh(), resultOf({ missionId: mission.id, success: false }))).toBeNull();
    expect(oathPrompt(content, fresh(), resultOf({ oathId: oath.id }))).toBeNull();
    expect(oathPrompt(content, fresh(), resultOf({ missionId: "inconnue", oathId: oath.id }))).toBeNull();
  });
});

describe("rencontre", () => {
  const met = resultOf({ encounterHeroId: "chamane" });

  test("proposée tant que rien n'est décidé, jamais ensuite", () => {
    expect(encounterPrompt(content, fresh(), met)).toEqual({ heroId: "chamane", label: "Rencontrer la Chamane" });
    expect(encounterPrompt(content, fresh({ flags: { [encounterFlag("chamane")]: "refus" } }), met)).toBeNull();
    const joined = fresh({ heroes: { ...fresh().heroes, chamane: fresh().heroes.pierre } });
    expect(encounterPrompt(content, joined, met)).toBeNull();
  });

  test("sans rencontre, ou avec un héros inconnu : rien", () => {
    expect(encounterPrompt(content, fresh(), resultOf())).toBeNull();
    expect(encounterPrompt(content, fresh(), resultOf({ encounterHeroId: "inconnu" }))).toBeNull();
  });
});

describe("fin d'un récit", () => {
  const arc = content.arcs[0];
  const last = arc.missionIds[arc.missionIds.length - 1];

  test("au retour du dernier chapitre réussi : qui il est devenu, ses autels, et la suite", () => {
    const told = fresh({ stats: Object.fromEntries(arc.missionIds.map((id) => [id, { successes: 1, failures: 0, declines: 0 }])) });
    const ending = arcEnding(content, told, resultOf({ missionId: last }));
    expect(ending).toMatchObject({ heroId: arc.heroId, heading: "Fin du récit de Pierre", title: heroTitle(content, told, arc.heroId) });
    expect(ending?.lines).toEqual([altarsLine(told), "À venir\u00A0: la Chamane et le Prince"]);
  });

  test("ni après un échec, ni après un autre chapitre, ni après un contrat ou une mission inconnue", () => {
    const others = [resultOf({ missionId: last, success: false }), resultOf({ missionId: arc.missionIds[0] }), resultOf(), resultOf({ missionId: "inconnue" })];
    for (const result of others) expect(arcEnding(content, fresh(), result)).toBeNull();
  });
});

describe("découvertes", () => {
  test("les pages, les bataillons, puis les missions ; une mission plus disponible ou inconnue n'est pas proposée", () => {
    const pageId = Object.keys(content.chronicles)[0];
    const views = discoveries(content, fresh(), resultOf({ unlocked: { missionIds: ["bandits_ravin", "inconnue"], chronicleIds: [pageId, "inconnue"], troopTypeIds: ["fantassins", "inconnu"] } }));
    expect(views).toEqual([
      { key: `page-${pageId}`, kind: "page", chronicleId: pageId, title: lookup(content.chronicles, pageId)?.title },
      { key: "troop-fantassins", kind: "troop", typeId: "fantassins", title: content.troopTypes.fantassins.name },
      { key: "mission-bandits_ravin", kind: "contract", missionId: "bandits_ravin", title: content.missions.bandits_ravin.name },
    ]);
    expect(discoveries(content, fresh(), resultOf())).toEqual([]);
  });

  test("accueillir un compagnon annonce la mission qui lui est propre", () => {
    const own = content.missions.statue_voilee;
    const heroId = own.requiredHeroId ?? "";
    const meeting = Object.values(content.missions).find((m) => m.encounter?.heroId === heroId);
    const welcome = meeting?.encounter?.options.find((o) => o.recruits);
    // Toutes les autres missions sont faites : il ne manque que lui.
    const stats = Object.fromEntries(Object.keys(content.missions).filter((id) => id !== own.id).map((id) => [id, { successes: 1, failures: 0, declines: 0 }]));
    const outcome = resolveEncounter(content, addHero(content, fresh({ stats }), "pierre", 0), heroId, welcome?.id ?? "", 0);
    if (!outcome.ok) throw new Error(outcome.error);
    expect(unlockedDiscoveries(content, outcome.state, outcome.unlocked)).toContainEqual({ key: `mission-${own.id}`, kind: "contract", missionId: own.id, title: own.name });
  });

  test("chapitre réussi : son récit d'abord, les pages en une ligne ; chapitre raté : rien à lire", () => {
    const pageId = Object.keys(content.chronicles)[0];
    const unlocked = { missionIds: [], chronicleIds: [pageId, "inconnue"], troopTypeIds: [] };
    const won = resultOf({ missionId: "pierre_01_serment", unlocked });
    expect(discoveries(content, fresh(), won)).toEqual([
      { key: "tale-pierre_01_serment", kind: "tale", missionId: "pierre_01_serment", title: content.missions.pierre_01_serment.name },
    ]);
    expect(extraPagesLine(content, won)).toBe(`+1${NBSP}page dans les Chroniques`);
    expect(discoveries(content, fresh(), resultOf({ missionId: "pierre_01_serment", success: false }))).toEqual([]);
    expect(extraPagesLine(content, resultOf({ unlocked }))).toBeNull();
  });

  test("un bataillon qui vient d'atteindre le niveau d'un héros se signale une fois, en tête", () => {
    const level = content.rules.troopHeroLevel;
    const at = (now: number): GameState => fresh({ troops: [{ id: "t1", typeId: "fantassins", count: 10, level: now, xp: 0 }] });
    const back = (levelBefore: number, levelAfter: number): MissionResult => resultOf({ troops: [troop({ levelBefore, levelAfter })] });
    const ready = { key: "promotion-t1", kind: "promotion", troopId: "t1", title: `${content.troopTypes.fantassins.name} à promouvoir` };
    expect(discoveries(content, at(level), back(level - 1, level))).toEqual([ready]);
    // Déjà prêt avant de partir, pas encore prêt, ou dissous : rien de neuf à dire.
    expect(discoveries(content, at(level), back(level, level))).toEqual([]);
    expect(discoveries(content, at(level - 1), back(level - 2, level - 1))).toEqual([]);
    expect(discoveries(content, fresh({ troops: [] }), back(level - 1, level))).toEqual([]);
  });
});
