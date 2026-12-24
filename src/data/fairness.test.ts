// Les choix du joueur ont tous un sens : aucune approche n'est un piège, la patience paie en sûreté, un
// refus rapporte toujours, et monter de niveau rend les missions répétables plus rentables.
// Les équipes d'essai ont le niveau de la mission et le butin des missions plus basses.
import { addHero, encounterFlag, effectiveMission, equipFor, estimateChance, heroStats, isMaxLevel, launchOptions, missionDurationMs, newGame, resolveEncounter, STATS } from "../game/engine";
import type { GameState, HeroId, ItemId, MissionDef, OptionId, TroopTypeId } from "../game/engine";
import { RULES } from "./balance";
import { CONTRACTS, STORY_MISSIONS, content } from "./index";

const missions = [...STORY_MISSIONS, ...CONTRACTS];
const meetings = missions.flatMap((m) => (m.encounter ? [{ mission: m, encounter: m.encounter }] : []));
const gifts = meetings.flatMap(({ mission, encounter }) =>
  encounter.options.flatMap((o) => (o.effects ?? []).flatMap((e) => (e.type === "giveItem" ? [{ itemId: e.itemId, level: mission.level }] : []))),
);

/** Les objets gagnés avant ce niveau, hors missions propres à un compagnon. */
function lootBefore(level: number): ItemId[] {
  const early = missions.filter((m) => m.level < level && (m.requiredHeroId === undefined || m.requiredHeroId === "pierre"));
  return early.flatMap((m) => [m.itemReward, ...(m.choice?.options ?? []).map((o) => o.rewards?.itemReward)]).flatMap((id) => id ?? []);
}

interface Team {
  name: string;
  state: GameState;
  heroIds: HeroId[];
  troopIds: string[];
}

function team(name: string, level: number, heroIds: HeroId[], troopCount: number, extra: ItemId[] = []): Team {
  let state = newGame(content);
  for (const id of heroIds) if (state.heroes[id] === undefined) state = addHero(content, state, id, 0, level);
  state = { ...state, heroes: Object.fromEntries(Object.entries(state.heroes).map(([id, hero]) => [id, { ...hero, level }])) };
  for (const itemId of [...lootBefore(level), ...extra]) state.inventory[itemId] = 1;
  const types: TroopTypeId[] = ["fantassins", ...(level > 3 ? ["archers_chasseurs"] : []), ...(level > 5 ? ["mages"] : [])];
  state.troops = Array.from({ length: troopCount }, (_, i) => {
    const typeId = types[i % types.length];
    return { id: `t${i}`, typeId, count: content.troopTypes[typeId].size, level: Math.max(1, level - 2), xp: 0 };
  });
  return { name, state, heroIds, troopIds: state.troops.map((t) => t.id) };
}

/** L'équipe que tout joueur peut réunir : le héros de la mission (ou Pierre), seul ou avec des bataillons. */
const normalTeams = (mission: MissionDef, level = mission.level): Team[] => {
  const lead = mission.requiredHeroId ?? "pierre";
  const alone = team("seul", level, [lead], 0);
  return mission.troopSlots > 0 ? [alone, team("avec bataillons", level, [lead], mission.troopSlots)] : [alone];
};

/** Les équipes d'essai : sans compagnon, avec chacun de ceux déjà rencontrés, ou avec les cadeaux des refus. */
function allTeams(mission: MissionDef): Team[] {
  const lead = mission.requiredHeroId ?? "pierre";
  const friends = ["pierre", ...meetings.filter((m) => m.mission.level < mission.level).map((m) => m.encounter.heroId)].filter((id) => id !== lead);
  const refusals = gifts.filter((g) => g.level < mission.level).map((g) => g.itemId);
  return [
    ...normalTeams(mission),
    ...(mission.level < RULES.maxLevel ? normalTeams(mission, mission.level + 1) : []),
    team("refus", mission.level, [lead], mission.troopSlots, refusals),
    ...(mission.heroSlots > 1 ? friends.flatMap((id) => [0, mission.troopSlots].map((n) => team(`avec ${id}`, mission.level, [lead, id], n))) : []),
  ];
}

const chanceOf = (t: Team, mission: MissionDef, optionId: OptionId | null) => {
  const dressed = equipFor(content, t.state, effectiveMission(mission, optionId).stat, 0, mission.requiredHeroId);
  return estimateChance(content, dressed, mission.id, { heroIds: t.heroIds, troopIds: t.troopIds }, optionId);
};

const withWays = missions.filter((m) => m.choice && launchOptions(m).length > 1).map((m) => ({ id: m.id, mission: m, ways: launchOptions(m).map((o) => ({ id: o.id, played: effectiveMission(m, o.id) })) }));

describe("approches", () => {
  it.each(withWays)("$id : aucune n'est dominée (plus lente, moins sûre et pas mieux payée) pour toutes les équipes", ({ mission, ways }) => {
    const teams = allTeams(mission);
    for (const way of ways) {
      const beatenBy = ways.filter((other) => {
        if (other.id === way.id) return false;
        const [a, b] = [way.played, other.played];
        const ownLoot = Boolean(a.itemReward) && a.itemReward !== b.itemReward;
        if (ownLoot || a.goldReward > b.goldReward || a.xpReward > b.xpReward || missionDurationMs(a) < missionDurationMs(b)) return false;
        return teams.every((t) => chanceOf(t, mission, way.id) <= chanceOf(t, mission, other.id));
      });
      expect([way.id, beatenBy.map((w) => w.id)]).toEqual([way.id, []]);
    }
  });

  // Hors chapitre 7 (deux façons de se battre, aucune n'attend) et hors camps encerclés (affaire de Meneur).
  it.each(withWays.filter((w) => w.id !== "pierre_07_eleniusos"))("$id : la voie la plus longue est aussi la plus sûre pour l'équipe normale", ({ mission, ways }) => {
    const known = ways.filter((w) => w.id !== "encercler");
    for (const t of normalTeams(mission)) {
      for (const slow of known) for (const fast of known) {
        if (missionDurationMs(slow.played) <= missionDurationMs(fast.played)) continue;
        expect([t.name, slow.id, fast.id, chanceOf(t, mission, slow.id) > chanceOf(t, mission, fast.id)]).toEqual([t.name, slow.id, fast.id, true]);
      }
    }
  });

  it("chaque camp : l'assaut est le plus riche et le plus rapide, la nuit la plus sûre, l'encerclement a son butin", () => {
    for (const { mission, ways } of withWays.filter((w) => w.ways.some((o) => o.id === "encercler"))) {
      const [front, night, ring] = ["front", "nuit", "encercler"].map((id) => ways.find((w) => w.id === id)!);
      for (const t of allTeams(mission)) expect([mission.id, t.name, chanceOf(t, mission, night.id) > chanceOf(t, mission, front.id)]).toEqual([mission.id, t.name, true]);
      expect(front.played.goldReward).toBeGreaterThan(Math.max(night.played.goldReward, ring.played.goldReward));
      // Des bataillons et un meneur : encercler est plus sûr que l'assaut.
      const led = team("menée", mission.level, mission.level > 2 ? ["pierre", "mercenaire"] : ["pierre"], mission.troopSlots);
      expect([mission.id, chanceOf(led, mission, ring.id) > chanceOf(led, mission, front.id)]).toEqual([mission.id, true]);
    }
  });

  it("Pierre seul au niveau 1 : environ 80 % de nuit, 65 % de front", () => {
    const [alone] = normalTeams(content.missions.bandits_ravin);
    expect(chanceOf(alone, content.missions.bandits_ravin, "nuit")).toBeCloseTo(0.8, 1);
    expect(chanceOf(alone, content.missions.bandits_ravin, "front")).toBeCloseTo(0.65, 1);
  });
});

describe("refuser un compagnon", () => {
  it.each(meetings.map((m) => ({ heroId: m.encounter.heroId, ...m })))("$heroId : le refus rapporte, même à Pierre au niveau maximal", ({ mission, encounter }) => {
    const refusal = encounter.options.find((o) => !o.recruits)!;
    for (const level of [mission.level, RULES.maxLevel]) {
      const met = normalTeams(mission, level)[0].state;
      met.stats[mission.id] = { successes: 1, failures: 0, declines: 0 };
      const decided = resolveEncounter(content, met, encounter.heroId, refusal.id, 0);
      if (!decided.ok) throw new Error(decided.error);
      expect(decided.state.flags[encounterFlag(encounter.heroId)]).toBe(refusal.id);
      // De l'XP qui sert, ou de l'or ; jamais rien.
      expect(decided.xpGained + decided.goldGained).toBeGreaterThan(0);
      if (refusal.xp !== undefined) expect(decided.goldGained > 0).toBe(isMaxLevel(content, level));
      else expect(decided.goldGained).toBeGreaterThan(0);
    }
  });

  it.each(gifts)("$itemId : le cadeau rend Pierre nettement plus fort, au niveau du refus comme à la fin", ({ itemId, level }) => {
    for (const at of [level, RULES.maxLevel]) {
      const best = (extra: ItemId[]) => {
        const { state } = team("Pierre", at, ["pierre"], 0, extra);
        // Le cadeau d'une rencontre n'est pas du butin ordinaire : il ne compte que s'il est donné.
        return STATS.map((stat) => heroStats(content, equipFor(content, state, stat, 0), "pierre").total[stat]);
      };
      const [without, withGift] = [best([]), best([itemId])];
      const gains = withGift.map((value, i) => value - without[i]);
      expect(Math.min(...gains)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...gains)).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("missions répétables", () => {
  /** Gain moyen à la minute de la meilleure approche, échecs compris (XP divisée, pas d'or). */
  function perMinute(mission: MissionDef, level: number, troops: boolean): { xp: number; gold: number } {
    const t = team("rendement", level, ["pierre"], troops ? mission.troopSlots : 0);
    const gains = (mission.choice ? launchOptions(mission).map((o) => o.id) : [null]).map((id) => {
      const [played, chance] = [effectiveMission(mission, id), chanceOf(t, mission, id)];
      const minutes = missionDurationMs(played) / 60_000;
      return { xp: ((chance + (1 - chance) / RULES.failureXpDivisor) * played.xpReward) / minutes, gold: (chance * played.goldReward) / minutes };
    });
    return { xp: Math.max(...gains.map((g) => g.xp)), gold: Math.max(...gains.map((g) => g.gold)) };
  }

  it.each([1, 2, 3, 4, 5, 6, 7])("Pierre niveau %i : plus la mission est haute, plus elle rapporte à la minute, chance comprise", (level) => {
    const open = CONTRACTS.filter((m) => m.repeatable && m.level <= level);
    for (const troops of [false, true]) {
      for (const low of open) for (const high of open) {
        if (low.level >= high.level) continue;
        const [a, b] = [perMinute(low, level, troops), perMinute(high, level, troops)];
        expect([low.id, high.id, troops, b.xp > a.xp, b.gold > a.gold]).toEqual([low.id, high.id, troops, true, true]);
      }
    }
  });

  it("une mission qui se fait une fois donne plus d'XP qu'une répétable du même niveau", () => {
    for (const once of CONTRACTS.filter((m) => !m.repeatable)) {
      for (const again of CONTRACTS.filter((m) => m.repeatable && m.level === once.level)) expect([once.id, once.xpReward > again.xpReward]).toEqual([once.id, true]);
    }
  });
});

describe("apprentis mages", () => {
  it("débloqués, ils sont le meilleur bataillon d'au moins trois missions, dont une répétable", () => {
    const gate = content.missions.cercle_mages.level;
    const best = missions.filter((m) => {
      if (m.level < gate || m.troopSlots === 0 || m.id === "cercle_mages") return false;
      return (m.choice ? launchOptions(m).map((o) => o.id) : [null]).some((optionId) => {
        const chances = ["fantassins", "archers_chasseurs", "mages"].map((typeId) => {
          const t = team("bataillon", m.level, [m.requiredHeroId ?? "pierre"], 1);
          t.state.troops = [{ ...t.state.troops[0], typeId, count: content.troopTypes[typeId].size }];
          return chanceOf(t, m, optionId);
        });
        return chances[2] > Math.max(chances[0], chances[1]);
      });
    });
    expect(best.map((m) => m.id)).toEqual(expect.arrayContaining(["maree_de_sable", "quatrieme_incendie", "ogres_points_eau"]));
    expect(best.some((m) => m.repeatable)).toBe(true);
  });
});
