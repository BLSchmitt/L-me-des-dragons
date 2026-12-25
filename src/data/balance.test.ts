// L'équilibrage : budgets d'objets, chiffres des missions, approches, et des parties entières rejouées
// (en accueillant puis en refusant tous les compagnons). Ces tests disent si un changement de
// src/data/balance.ts rend le jeu trop dur, trop facile ou trop long.
import {
  effectiveMission, estimateChance, flagIs, heroHpLoss, heroMaxHp, heroStatsAtLevel, launchOptions, minHpToStart, missionChest, missionDurationMs, newGame, rarityRank, simulate, STATS,
} from "../game/engine";
import type { GameContent, GameState, MissionDef, Party, SimOptions, SimReport } from "../game/engine";
import { abilityPower, finaleRewards, itemStats, ITEM_BUDGET, levelDifficulty, missionNumbers, POTIONS, RULES } from "./balance";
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
    // Chacun a les siennes ; un vétéran commence par celle de son bataillon (content.test.ts).
    const used = HEROES.flatMap((h) => h.abilities.slice(h.role === "veteran" ? 1 : 0).map((a) => a.abilityId));
    expect(new Set(used).size).toBe(used.length);
    const own = new Set(HEROES.find((h) => h.id === "pierre")!.abilities.map((a) => a.abilityId));
    const paths = HEROES.flatMap((h) => h.paths ?? []).flatMap((p) => [...(p.abilities ?? []), ...p.ranks].flatMap((a) => a.abilityId ?? [])).filter((id) => !own.has(id));
    expect(ABILITIES.length).toBe(used.length + paths.length + 3); // et une par bataillon
    for (const reach of ["adversaire", "caracteristique", "toujours", "bataillon"] as const) {
      const [one, three, five, seven] = ([1, 3, 5, 7] as const).map((level) => abilityPower(level, reach));
      expect(one < three && three < five && seven >= five * 1.5).toBe(true);
    }
  });
});

describe("vétérans", () => {
  it("un vétéran arrive un niveau plus bas et n'éclipse personne : le spécialiste de l'équipe reste au moins aussi fort que lui", () => {
    const statOf = (id: string) => STATS.reduce((a, b) => (content.heroes[id].stats[b] > content.heroes[id].stats[a] ? b : a));
    for (let level = RULES.veteranMinLevel + 1; level <= RULES.maxLevel; level += 1) {
      for (const veteran of HEROES.filter((h) => h.role === "veteran")) {
        const stat = statOf(veteran.id);
        const rival = Math.max(...HEROES.filter((h) => h.role !== "veteran").map((h) => heroStatsAtLevel(h, level)[stat]));
        // Son héritage compris, il rattrape au mieux le spécialiste, à un point près.
        expect([veteran.id, level, heroStatsAtLevel(veteran, level - 1)[stat] + RULES.veteranLegacy <= rival + 1]).toEqual([veteran.id, level, true]);
      }
    }
  });
});

describe("blessures", () => {
  /** Ce qui reste à Pierre après une mission, en part de sa vie, et les minutes de repos avant de repartir. */
  const after = (from: number, success: boolean, factor: number) => {
    const max = heroMaxHp(content, "pierre");
    const left = Math.max(0, from * max - heroHpLoss(content, "pierre", success, factor));
    return { left: left / max, rest: Math.max(0, minHpToStart(content, "pierre") - left) / (RULES.heroHpRegenPerMinute * max) };
  };

  it("après une réussite on repart, même après trois de suite ; un échec couche Pierre, sauf s'il était prudent", () => {
    expect(after(after(after(1, true, 1).left, true, 1).left, true, 1).rest).toBe(0);
    // Un premier échec, au tout début : moins d'une minute. Déjà un peu abîmé, ou trop hardi : une à quatre minutes.
    expect(after(1, false, 1).rest).toBeGreaterThan(0);
    expect(after(1, false, 1).rest).toBeLessThan(1);
    for (const [from, factor] of [[0.85, 1], [0.85, 1.3], [1, 1.3], [0.4, 1.6]]) {
      expect(after(from, false, factor).rest).toBeGreaterThanOrEqual(1);
      expect(after(from, false, factor).rest).toBeLessThanOrEqual(4);
    }
    expect(after(0.85, false, 0.5).rest).toBe(0);
  });

  it("une potion bue après un échec ne retarde jamais le départ que le repos aurait permis", () => {
    const factors = [...CONTRACTS, ...STORY_MISSIONS].flatMap((m) => (m.choice ? launchOptions(m) : [])).map((o) => o.hpFactor ?? 1);
    const waits = [...new Set(factors)].map((factor) => after(1, false, factor).rest * 60).filter((seconds) => seconds > 0);
    expect(waits.length).toBeGreaterThan(5);
    // La petite fait gagner du temps, la grande n'en fait pas perdre : elle rend bien plus de vie.
    expect(POTIONS.soin.seconds).toBeLessThan(Math.min(...waits));
    expect(POTIONS.grande.seconds).toBeLessThanOrEqual(Math.min(...waits) + 1e-9);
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

  // Les approches propres à une voie sont à part : elles battent les autres, contre des coups (fairness.test.ts).
  it("une approche plus sûre prend plus de temps, sans exception parmi celles ouvertes à tous", () => {
    for (const mission of [...CONTRACTS, ...STORY_MISSIONS]) {
      const ways = launchOptions(mission).filter((o) => o.when === undefined).map((o) => effectiveMission(mission, o.id));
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
    // Durée d'un essai × nombre d'essais (après un échec, il se repose moins d'une minute).
    const tries = Object.values(games).flat().map((g) => g.launches.pierre_01_serment * STORY_MISSIONS[0].durationSec);
    expect(tries.filter((t) => t < 120).length / tries.length).toBeGreaterThanOrEqual(0.9);
    expect(STORY_MISSIONS[0].durationSec).toBeLessThanOrEqual(30);
  });

  // Le joueur prudent : il ouvre tôt les fantassins, emmène toujours le même bataillon, évite les coups et se soigne.
  describe("un joueur prudent, sur chaque voie", () => {
    const WAYS = [...(content.heroes.pierre.paths ?? []).map((p) => p.id), "partage"];
    const careful: Record<string, SimReport[]> = {};
    const median = (list: number[]) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
    /** Le chapitre où Pierre en est, à cette seconde de la partie. */
    const chapterAt = (g: SimReport, second: number) =>
      1 + STORY_MISSIONS.filter((m) => g.finalState.journal.some((e) => e.missionId === m.id && e.outcome === "success" && e.at / 1000 <= second)).length;
    beforeAll(() => {
      for (const oaths of WAYS) careful[oaths] = SEEDS.slice(0, 20).map((seed) => simulate(content, seed, 4 * HOURS, { careful: true, oaths }));
    }, 120_000);

    it("les voies finissent l'histoire dans des durées comparables (à 20 % près)", () => {
      const times = WAYS.map((way) => median(careful[way].map((g) => g.arcDoneAt.arc_pierre ?? Infinity)));
      expect(Math.max(...times) / Math.min(...times)).toBeLessThan(1.2);
    });

    it.each(WAYS)("%s : son bataillon devient un héros entre les chapitres 4 et 6, un deuxième vers la fin", (way) => {
      const first = careful[way].map((g) => (g.firstPromotionAt === null ? Infinity : chapterAt(g, g.firstPromotionAt)));
      expect(share(first.map((c) => c >= 4 && c <= 6))).toBeGreaterThanOrEqual(0.9);
      // Le deuxième se révèle au dernier chapitre, ou juste après lui.
      const ready = (g: SimReport) => g.finalState.troops.filter((t) => t.level >= RULES.troopHeroLevel).length;
      expect(share(careful[way].map((g) => g.promotions + ready(g) >= 2))).toBeGreaterThanOrEqual(0.9);
      expect(share(careful[way].map((g) => g.promotedAt[1] === undefined || chapterAt(g, g.promotedAt[1]) >= 6))).toBeGreaterThanOrEqual(0.9);
    });

    it.each(WAYS)("%s : il se repose ou se soigne de temps en temps, sans y passer le quart de sa partie", (way) => {
      const rest = careful[way].map((g) => g.stoppedSeconds / g.seconds).sort((a, b) => a - b);
      expect(mean(rest)).toBeLessThan(0.18);
      expect(rest[Math.floor(rest.length * 0.9)]).toBeLessThan(0.25);
      expect(share(careful[way].map((g) => g.stops.length > 0))).toBeGreaterThan(0.9);
      expect(mean(careful[way].map((g) => g.potionsDrunk))).toBeGreaterThan(1);
    });

    it.each(WAYS)("%s : au début (chapitres 1 et 2), jamais bloqué plus d'une minute environ, ou presque", (way) => {
      const early = careful[way].map((g) => Math.max(0, ...g.stops.filter((s) => chapterAt(g, s.at) <= 2).map((s) => s.seconds)));
      expect(share(early.map((s) => s <= 70))).toBeGreaterThanOrEqual(0.95);
    });

    it.each(WAYS)("%s : l'or sert ; avant celui du dernier chapitre, il lui en reste moins de deux cinquièmes", (way) => {
      const finale = content.missions[LAST].goldReward;
      const left = mean(careful[way].map((g) => g.finalState.gold - finale));
      expect(left / mean(careful[way].map((g) => g.goldEarned + RULES.startingGold - finale))).toBeLessThan(0.4);
    });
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
      // Les vétérans sont en plus : ils sortent des bataillons, au hasard.
      const met = Object.keys(game.levels).filter((id) => content.heroes[id].role !== "veteran");
      if (recruits) expect(met).toHaveLength(6);
    }
  }, 60_000);
});
