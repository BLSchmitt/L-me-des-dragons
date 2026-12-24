// L'équilibrage : budgets d'objets, chiffres des missions, approches, et des parties entières rejouées
// (en accueillant puis en refusant tous les compagnons). Ces tests disent si un changement de
// src/data/balance.ts rend le jeu trop dur, trop facile ou trop long.
import { effectiveMission, estimateChance, flagIs, heroStatsAtLevel, launchOptions, missionChest, missionDurationMs, newGame, rarityRank, simulate, STATS } from "../game/engine";
import type { GameContent, GameState, MissionDef, Party, SimOptions, SimReport } from "../game/engine";
import { abilityPower, finaleRewards, itemStats, ITEM_BUDGET, levelDifficulty, missionNumbers, RULES } from "./balance";
import { ABILITIES, CONTRACTS, HEROES, ITEMS, STORY_MISSIONS, content } from "./index";

const total = (stats: object): number => Object.values(stats).reduce((sum: number, n: number) => sum + n, 0);
const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;

describe("objets", () => {
  it("itemStats partage le budget de la couleur sans rien perdre ni ajouter", () => {
    expect(itemStats("violet", { force: 1 })).toEqual({ force: 6 });
    expect(itemStats("violet", { force: 1, agilite: 1 })).toEqual({ force: 3, agilite: 3 });
    expect(itemStats("violet", { force: 2, agilite: 1 })).toEqual({ force: 4, agilite: 2 });
    expect(itemStats("or", { magie: 1, meneur: 1 })).toEqual({ magie: 7, meneur: 7 });
    expect(itemStats("or", { magie: 2, meneur: 1 })).toEqual({ magie: 9, meneur: 5 });
    expect(itemStats("or", { force: 1, agilite: 1, magie: 1, meneur: 1 })).toEqual({ force: 4, agilite: 4, magie: 3, meneur: 3 });
    for (const rarity of ["vert", "bleu", "violet", "or"] as const) {
      for (const parts of [{ force: 1 }, { force: 3, magie: 1 }, { agilite: 1, magie: 1, meneur: 1 }]) expect(total(itemStats(rarity, parts))).toBe(ITEM_BUDGET[rarity]);
    }
  });

  it("chaque objet vaut exactement le budget de sa couleur ; une couleur plus rare vaut plus", () => {
    for (const item of ITEMS) expect([item.id, total(item.stats)]).toEqual([item.id, ITEM_BUDGET[item.rarity]]);
    expect(ITEM_BUDGET.vert < ITEM_BUDGET.bleu && ITEM_BUDGET.bleu < ITEM_BUDGET.violet && ITEM_BUDGET.violet < ITEM_BUDGET.or).toBe(true);
  });

  it("chaque caractéristique et chaque emplacement a ses objets", () => {
    for (const stat of STATS) expect(ITEMS.filter((i) => (i.stats[stat] ?? 0) > 0).length).toBeGreaterThanOrEqual(5);
    for (const slot of ["weapon", "armor", "trinket"]) {
      for (const stat of STATS) expect([slot, stat, ITEMS.some((i) => i.slot === slot && (i.stats[stat] ?? 0) > 0)]).toEqual([slot, stat, true]);
    }
  });
});

describe("héros", () => {
  it("un spécialiste dépasse un hybride dans sa caractéristique ; l'hybride en a deux", () => {
    const peak = (id: string) => STATS.map((stat) => heroStatsAtLevel(content.heroes[id], RULES.maxLevel)[stat]).sort((a, b) => b - a);
    const specialists = ["pierre", "chamane", "eclaireuse", "apprentie"].map(peak);
    const hybrids = ["prince", "mercenaire", "champion_nuit", "gnoll"].map(peak);
    expect(Math.min(...specialists.map((p) => p[0]))).toBeGreaterThan(Math.max(...hybrids.map((p) => p[0])));
    expect(Math.min(...hybrids.map((p) => p[1]))).toBeGreaterThan(Math.max(...specialists.map((p) => p[1])));
  });

  it("quatre capacités chacun, aux niveaux 1, 3, 5 et 7, la dernière nettement plus forte", () => {
    for (const hero of HEROES) expect(hero.abilities.map((a) => a.level)).toEqual([1, 3, 5, 7]);
    const used = HEROES.flatMap((h) => h.abilities.map((a) => a.abilityId));
    expect(new Set(used).size).toBe(used.length);
    expect(ABILITIES.length).toBe(used.length + 3); // et une par bataillon
    for (const reach of ["adversaire", "caracteristique", "toujours", "bataillon"] as const) {
      const [one, three, five, seven] = ([1, 3, 5, 7] as const).map((level) => abilityPower(level, reach));
      expect(one < three && three < five && seven >= five * 1.5).toBe(true);
    }
  });
});

describe("missions", () => {
  it("le niveau commande : plus il est haut, plus c'est dur, long et payant", () => {
    for (const pace of ["chapitre", "secondaire", "repetable"] as const) {
      for (let level = 1; level < RULES.maxLevel; level += 1) {
        const [low, high] = [missionNumbers(level, pace), missionNumbers(level + 1, pace)];
        for (const key of ["difficulty", "xpReward", "goldReward", "durationSec"] as const) expect(high[key]).toBeGreaterThan(low[key]);
      }
    }
    expect([1, 2, 7].map(levelDifficulty)).toEqual([5, 9, 29]);
  });

  it("chaque mission tient ses XP, son or et sa durée de missionNumbers", () => {
    for (const mission of [...CONTRACTS, ...STORY_MISSIONS]) {
      const pace = mission.kind === "histoire" ? "chapitre" : mission.repeatable ? "repetable" : "secondaire";
      const { xpReward, goldReward, durationSec } = missionNumbers(mission.level, pace);
      const last = mission.id === content.arcs[0].missionIds[content.arcs[0].missionIds.length - 1];
      expect(mission).toMatchObject({ xpReward, goldReward, durationSec, ...(last ? finaleRewards(mission.level) : {}) });
      // Le bâton et la statue : leur première voie est patiente et demande la Magie, donc bien plus facile.
      const patient = ["baton_affame", "statue_voilee"].includes(mission.id);
      expect(mission.difficulty / levelDifficulty(mission.level)).toBeGreaterThanOrEqual(patient ? 0.4 : 0.75);
      expect(mission.difficulty / levelDifficulty(mission.level)).toBeLessThanOrEqual(2.3);
    }
  });

  /** Pierre à ce niveau, avec son marteau et sa cape. */
  function pierreAt(level: number): GameState {
    const state = newGame(content);
    state.inventory.cape_toute_epreuve = 1;
    state.heroes.pierre = { ...state.heroes.pierre, level, equipped: { ...state.heroes.pierre.equipped, armor: "cape_toute_epreuve" } };
    return state;
  }

  it.each(["bandits_ravin", "gnolls_crete", "gnolls_forteresse"])("%s : trois approches, trois durées, trois chances, trois coffres", (id) => {
    const mission = content.missions[id];
    const [front, night, ring] = launchOptions(mission).map((option) => effectiveMission(mission, option.id));
    expect([front.stat, night.stat, ring.stat]).toEqual(["force", "agilite", "meneur"]);
    expect(night.durationSec / front.durationSec).toBeCloseTo(2.5, 0);
    expect(front.durationSec < ring.durationSec && ring.durationSec < night.durationSec).toBe(true);
    expect(front.goldReward > ring.goldReward && ring.goldReward > night.goldReward).toBe(true);
    const state = pierreAt(mission.level);
    const chest = (m: MissionDef) => rarityRank(missionChest(content, state, m));
    expect(chest(front)).toBeGreaterThan(chest(night));
    // Pierre seul : la nuit est plus sûre que l'assaut ; encercler sans troupes ne marche pas.
    const party: Party = { heroIds: ["pierre"] };
    const [f, n, r] = ["front", "nuit", "encercler"].map((option) => estimateChance(content, state, id, party, option));
    expect(n - f).toBeGreaterThan(0.04);
    expect(f).toBeGreaterThan(0.45);
    expect(r).toBeLessThan(0.45);
    // Avec deux bataillons de fantassins, encercler devient plus sûr que l'assaut.
    const troops = ["a", "b"].map((troopId) => ({ id: troopId, typeId: "fantassins", count: 10, level: mission.level, xp: 0 }));
    const withTroops = (option: string) => estimateChance(content, { ...state, troops }, id, { heroIds: ["pierre"], troopIds: ["a", "b"] }, option);
    expect(withTroops("encercler") - r).toBeGreaterThan(0.2);
    expect(withTroops("encercler")).toBeGreaterThan(withTroops("front") - 0.02);
    // Chaque camp cache un butin que seul l'encerclement donne.
    expect(ring.itemReward).toBeDefined();
    expect([front.itemReward, night.itemReward]).not.toContain(ring.itemReward);
  });

  it("une approche plus sûre prend plus de temps, sans exception", () => {
    for (const mission of [...CONTRACTS, ...STORY_MISSIONS]) {
      const ways = mission.choice ? launchOptions(mission).map((o) => effectiveMission(mission, o.id)) : [];
      for (const a of ways) for (const b of ways) if (a.stat !== "meneur" && b.stat !== "meneur" && a.difficulty < b.difficulty) expect([mission.id, missionDurationMs(a) >= missionDurationMs(b)]).toEqual([mission.id, true]);
    }
  });
});

describe("parties simulées", () => {
  // L'histoire d'abord ou tout le reste d'abord, en accueillant ou en refusant tous les compagnons.
  const STYLES: [string, SimOptions][] = [
    ["histoire d'abord, accueille", { recruits: true }],
    ["histoire d'abord, refuse", { recruits: false }],
    ["secondaires d'abord, accueille", { recruits: true, sideFirst: true }],
    ["secondaires d'abord, refuse", { recruits: false, sideFirst: true }],
  ];
  const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);
  const HOURS = 3600;
  const LAST = "pierre_07_eleniusos";
  const games: Record<string, SimReport[]> = {};
  const share = (list: boolean[]) => list.filter(Boolean).length / list.length;
  beforeAll(() => {
    for (const [style, options] of STYLES) games[style] = SEEDS.map((seed) => simulate(content, seed, 4 * HOURS, options));
  }, 120_000);

  describe.each(STYLES.map(([style]) => style))("%s", (style) => {
    it("les sept chapitres se terminent, en une heure environ au plus", () => {
      const times = games[style].map((g) => g.arcDoneAt.arc_pierre);
      expect(times.filter((t) => t === null)).toEqual([]);
      const sorted = (times as number[]).sort((a, b) => a - b);
      expect(sorted[sorted.length / 2]).toBeLessThan(1.1 * HOURS);
      expect(sorted[sorted.length - 1]).toBeLessThan(2 * HOURS);
    });

    it("la chance au premier essai d'un chapitre est entre 50 et 85 %", () => {
      const chances = games[style].flatMap((g) => STORY_MISSIONS.map((m) => g.firstChance[m.id]));
      expect(share(chances.map((c) => c >= 0.5 && c <= 0.85))).toBeGreaterThan(0.9);
      for (const mission of STORY_MISSIONS) expect(mean(games[style].map((g) => g.firstChance[mission.id]))).toBeGreaterThan(0.5);
    });

    it("Pierre a à peu près le niveau du chapitre", () => {
      for (const mission of STORY_MISSIONS) expect([mission.id, Math.abs(mean(games[style].map((g) => g.firstLevel[mission.id])) - mission.level) <= 1.1]).toEqual([mission.id, true]);
    });

    it("Pierre n'est pas au niveau maximal avant le dernier chapitre, et finit au niveau 6 ou 7", () => {
      expect(share(games[style].map((g) => g.firstLevel[LAST] < RULES.maxLevel))).toBeGreaterThanOrEqual(0.9);
      expect(share(games[style].map((g) => g.levels.pierre >= 6))).toBeGreaterThanOrEqual(0.9);
    });
  });

  it("le premier chapitre est réussi en moins de deux minutes, le plus souvent", () => {
    // Durée d'un essai × nombre d'essais (un seul d'affilée laisse Pierre assez valide pour repartir).
    const tries = Object.values(games).flat().map((g) => g.launches.pierre_01_serment * STORY_MISSIONS[0].durationSec);
    expect(tries.filter((t) => t < 120).length / tries.length).toBeGreaterThanOrEqual(0.9);
    expect(STORY_MISSIONS[0].durationSec).toBeLessThanOrEqual(30);
  });

  it("l'histoire finie, tout le reste se fait aussi : chaque mission unique est réussie, compagnons accueillis ou non", () => {
    // Un arc qui ne s'ouvre jamais, pour que la simulation continue après le dernier chapitre.
    const never: MissionDef = { ...content.missions.pierre_07_eleniusos, id: "jamais", requires: flagIs("jamais", "x") };
    const endless: GameContent = {
      ...content,
      missions: { ...content.missions, jamais: never },
      arcs: [...content.arcs, { ...content.arcs[0], id: "sans_fin", missionIds: ["jamais"] }],
    };
    for (const recruits of [true, false]) {
      const game = simulate(endless, 3, 3 * HOURS, { recruits });
      const wanted = [...CONTRACTS, ...STORY_MISSIONS].filter((m) => !m.repeatable && (recruits || m.requiredHeroId === undefined || m.requiredHeroId === "pierre"));
      expect(wanted.filter((m) => game.successes[m.id] !== 1).map((m) => m.id)).toEqual([]);
      for (const m of wanted) expect([m.id, game.firstChance[m.id] >= 0.4]).toEqual([m.id, true]);
      if (recruits) expect(Object.keys(game.levels)).toHaveLength(6);
    }
  }, 60_000);
});
