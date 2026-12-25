// Les choix du joueur ont tous un sens : aucune approche n'est un piège, la patience épargne les héros, un
// refus rapporte toujours, et monter de niveau rend les missions répétables plus rentables.
// Les équipes d'essai ont le niveau de la mission, le butin des missions plus basses et les serments déjà
// prononcés ; elles s'équipent pour ce que l'approche demande (une ou deux caractéristiques).
import {
  addHero, approachHpFactor, demandOf, encounterFlag, effectiveMission, equipFor, estimateChance, heroStats, isMaxLevel, launchOptions, missionDurationMs, newGame,
  oathFlag, optionsFor, resolveEncounter, STATS,
} from "../game/engine";
import type { GameState, HeroId, ItemId, MissionDef, OptionId, PathId, TroopTypeId } from "../game/engine";
import { RULES } from "./balance";
import { CONTRACTS, STORY_MISSIONS, content } from "./index";

const missions = [...STORY_MISSIONS, ...CONTRACTS];
const meetings = missions.flatMap((m) => (m.encounter ? [{ mission: m, encounter: m.encounter }] : []));
const gifts = meetings.flatMap(({ mission, encounter }) =>
  encounter.options.flatMap((o) => (o.effects ?? []).flatMap((e) => (e.type === "giveItem" ? [{ itemId: e.itemId, level: mission.level }] : []))),
);

/** Les façons de prêter serment : toujours la même voie, ou une à chaque fois. */
type Sworn = PathId | "partage";
const PATHS: PathId[] = (content.heroes.pierre.paths ?? []).map((p) => p.id);
const SWORN: Sworn[] = [...PATHS, "partage"];

/** Les serments prononcés avant cette mission : ceux des chapitres d'avant, ou de niveau plus bas. */
function oathsBefore(mission: MissionDef, sworn: Sworn): Record<string, string> {
  const chapter = STORY_MISSIONS.indexOf(mission);
  const before = STORY_MISSIONS.filter((m, i) => m.oath && (chapter >= 0 ? i < chapter : m.level < mission.level));
  return Object.fromEntries(
    before.flatMap(({ oath }, i) => {
      const pathId = sworn === "partage" ? PATHS[i % PATHS.length] : sworn;
      return oath ? [[oathFlag(oath.id), oath.options.find((o) => o.pathId === pathId)!.id]] : [];
    }),
  );
}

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

function team(name: string, level: number, heroIds: HeroId[], troopCount: number, extra: ItemId[] = [], oaths: Record<string, string> = {}): Team {
  let state = newGame(content);
  for (const id of heroIds) if (state.heroes[id] === undefined) state = addHero(content, state, id, 0, level);
  state = { ...state, flags: { ...state.flags, ...oaths }, heroes: Object.fromEntries(Object.entries(state.heroes).map(([id, hero]) => [id, { ...hero, level }])) };
  for (const itemId of [...lootBefore(level), ...extra]) state.inventory[itemId] = 1;
  const types: TroopTypeId[] = ["fantassins", ...(level > 3 ? ["archers_chasseurs"] : []), ...(level > 5 ? ["mages"] : [])];
  state.troops = Array.from({ length: troopCount }, (_, i) => {
    const typeId = types[i % types.length];
    return { id: `t${i}`, typeId, count: content.troopTypes[typeId].size, level: Math.max(1, level - 2), xp: 0 };
  });
  return { name, state, heroIds, troopIds: state.troops.map((t) => t.id) };
}

/** L'équipe que tout joueur peut réunir : le héros de la mission (ou Pierre), seul ou avec des bataillons. */
const normalTeams = (mission: MissionDef, sworn: Sworn = "marteau", level = mission.level): Team[] => {
  const lead = mission.requiredHeroId ?? "pierre";
  const alone = team(`${sworn}, seul`, level, [lead], 0, [], oathsBefore(mission, sworn));
  return mission.troopSlots > 0 ? [alone, team(`${sworn}, avec bataillons`, level, [lead], mission.troopSlots, [], oathsBefore(mission, sworn))] : [alone];
};

/** Les équipes d'essai : pour chaque voie, sans compagnon, avec chacun de ceux déjà rencontrés, ou avec les cadeaux des refus. */
function allTeams(mission: MissionDef): Team[] {
  const lead = mission.requiredHeroId ?? "pierre";
  const friends = ["pierre", ...meetings.filter((m) => m.mission.level < mission.level).map((m) => m.encounter.heroId)].filter((id) => id !== lead);
  const refusals = gifts.filter((g) => g.level < mission.level).map((g) => g.itemId);
  return (lead === "pierre" ? SWORN : (["partage"] as Sworn[])).flatMap((sworn) => {
    const oaths = oathsBefore(mission, sworn);
    return [
      ...normalTeams(mission, sworn),
      ...(mission.level < RULES.maxLevel ? normalTeams(mission, sworn, mission.level + 1) : []),
      team(`${sworn}, refus`, mission.level, [lead], mission.troopSlots, refusals, oaths),
      ...(mission.heroSlots > 1 ? friends.flatMap((id) => [0, mission.troopSlots].map((n) => team(`${sworn}, avec ${id}`, mission.level, [lead, id], n, [], oaths))) : []),
    ];
  });
}

/** Cette équipe peut-elle choisir cette approche ? (certaines n'existent que sur une voie) */
const offered = (t: Team, mission: MissionDef, optionId: OptionId) => optionsFor(content, t.state, mission).some((o) => o.id === optionId);

const chanceOf = (t: Team, mission: MissionDef, optionId: OptionId | null) => {
  const dressed = equipFor(content, t.state, demandOf(effectiveMission(mission, optionId)), 0, mission.requiredHeroId);
  return estimateChance(content, dressed, mission.id, { heroIds: t.heroIds, troopIds: t.troopIds }, optionId);
};

/** Part des points de vie que cette approche coûte en moyenne à chaque héros, échecs compris. */
const woundsOf = (t: Team, mission: MissionDef, optionId: OptionId) => {
  const chance = chanceOf(t, mission, optionId);
  return approachHpFactor(mission, optionId) * (chance * RULES.heroHpLossOnSuccess + (1 - chance) * RULES.heroHpLossOnFailure);
};

const withWays = missions
  .filter((m) => m.choice && launchOptions(m).length > 1)
  .map((m) => ({ id: m.id, mission: m, ways: launchOptions(m).map((o) => ({ id: o.id, own: o.when !== undefined, hp: approachHpFactor(m, o.id), played: effectiveMission(m, o.id) })) }));

describe("approches", () => {
  // Réécrit : chaque équipe a prononcé ses serments, ne compare que les approches qu'elle peut choisir, et blesser moins compte comme un avantage.
  it.each(withWays)("$id : aucune n'est dominée (plus lente, moins sûre, pas mieux payée et plus rude) pour toutes les équipes", ({ mission, ways }) => {
    const teams = allTeams(mission);
    for (const way of ways) {
      const able = teams.filter((t) => offered(t, mission, way.id));
      expect([way.id, able.length > 0]).toEqual([way.id, true]);
      const beatenBy = ways.filter((other) => {
        if (other.id === way.id) return false;
        const [a, b] = [way.played, other.played];
        const ownLoot = Boolean(a.itemReward) && a.itemReward !== b.itemReward;
        if (ownLoot || a.goldReward > b.goldReward || a.xpReward > b.xpReward || missionDurationMs(a) < missionDurationMs(b) || way.hp < other.hp) return false;
        return able.every((t) => offered(t, mission, other.id) && chanceOf(t, mission, way.id) <= chanceOf(t, mission, other.id));
      });
      expect([way.id, beatenBy.map((w) => w.id)]).toEqual([way.id, []]);
    }
  });

  // Réécrit : une approche patiente vaut par sa sûreté OU par les coups qu'elle épargne ; celle d'une voie est faite pour battre les autres.
  it.each(withWays)("$id : une approche plus longue est plus sûre, ou blesse au moins un quart de moins", ({ mission, ways }) => {
    for (const t of SWORN.flatMap((sworn) => normalTeams(mission, sworn))) {
      const open = ways.filter((w) => offered(t, mission, w.id));
      for (const slow of open) for (const fast of open.filter((w) => !w.own)) {
        if (missionDurationMs(slow.played) <= missionDurationMs(fast.played)) continue;
        const worthIt = slow.hp <= fast.hp * 0.75 || chanceOf(t, mission, slow.id) > chanceOf(t, mission, fast.id);
        expect([t.name, slow.id, fast.id, worthIt]).toEqual([t.name, slow.id, fast.id, true]);
      }
    }
  });

  // Nouveau : la prudence tient sa promesse, quelle que soit la voie.
  it.each(withWays)("$id : l'approche qui blesse le moins n'est jamais la plus rapide, et coûte bien moins de vie que la plus rude", ({ mission, ways }) => {
    for (const t of SWORN.flatMap((sworn) => normalTeams(mission, sworn))) {
      const open = ways.filter((w) => offered(t, mission, w.id)).sort((a, b) => a.hp - b.hp);
      const [careful, rough] = [open[0], open[open.length - 1]];
      expect([t.name, careful.id, open.some((w) => missionDurationMs(w.played) < missionDurationMs(careful.played))]).toEqual([t.name, careful.id, true]);
      expect([t.name, careful.id, rough.id, woundsOf(t, mission, careful.id) < woundsOf(t, mission, rough.id) * 0.75]).toEqual([t.name, careful.id, rough.id, true]);
    }
  });

  it("chaque camp : l'assaut est le plus riche et le plus rapide, la nuit la plus sûre, l'encerclement a son butin", () => {
    for (const { mission, ways } of withWays.filter((w) => w.ways.some((o) => o.id === "encercler"))) {
      const [front, night, ring] = ["front", "nuit", "encercler"].map((id) => ways.find((w) => w.id === id)!);
      for (const t of allTeams(mission)) expect([mission.id, t.name, chanceOf(t, mission, night.id) > chanceOf(t, mission, front.id)]).toEqual([mission.id, t.name, true]);
      expect(front.played.goldReward).toBeGreaterThan(Math.max(night.played.goldReward, ring.played.goldReward));
      // Des bataillons et un meneur : encercler est plus sûr que l'assaut.
      const led = team("menée", mission.level, mission.level > 2 ? ["pierre", "mercenaire"] : ["pierre"], mission.troopSlots, [], oathsBefore(mission, "batisseur"));
      expect([mission.id, chanceOf(led, mission, ring.id) > chanceOf(led, mission, front.id)]).toEqual([mission.id, true]);
    }
  });

  it("Pierre seul au niveau 1 : environ 80 % de nuit, 65 % de front", () => {
    const [alone] = normalTeams(content.missions.bandits_ravin);
    expect(chanceOf(alone, content.missions.bandits_ravin, "nuit")).toBeCloseTo(0.8, 1);
    expect(chanceOf(alone, content.missions.bandits_ravin, "front")).toBeCloseTo(0.65, 1);
  });
});

describe("les trois voies de Pierre", () => {
  const sworn = missions.filter((m) => (m.requiredHeroId ?? "pierre") === "pierre" && Object.keys(oathsBefore(m, "marteau")).length > 0);
  /** Sa meilleure chance, seul ou avec des bataillons, parmi les approches que sa voie lui ouvre. */
  const best = (mission: MissionDef, path: Sworn, troops: boolean) => {
    const teams = normalTeams(mission, path);
    const t = teams[troops ? teams.length - 1 : 0];
    return Math.max(...(mission.choice ? optionsFor(content, t.state, mission).map((o) => o.id) : [null]).map((id) => chanceOf(t, mission, id)));
  };

  it.each(PATHS)("%s : au moins deux missions où cette voie fait nettement mieux que les deux autres", (path) => {
    const shines = sworn.filter((m) =>
      [false, true].some((troops) => best(m, path, troops) >= Math.max(...PATHS.filter((p) => p !== path).map((p) => best(m, p, troops))) + 0.04),
    );
    expect([path, shines.length >= 2]).toEqual([path, true]);
  });

  // Le serment change le choix du joueur dès le chapitre suivant, et pas seulement le récit.
  it.each(PATHS)("%s : à chaque chapitre depuis le premier serment, son approche vaut le détour, et se paie quand elle est à la fois plus sûre et plus rapide", (path) => {
    for (const mission of STORY_MISSIONS.slice(2)) {
      // Le Bâtisseur mène : il se juge avec ses bataillons.
      const teams = normalTeams(mission, path);
      const t = teams[path === "batisseur" ? teams.length - 1 : 0];
      const [own, ...others] = [...optionsFor(content, t.state, mission)].sort((a, b) => Number(b.when !== undefined) - Number(a.when !== undefined));
      expect([mission.id, own.when !== undefined, others.length]).toEqual([mission.id, true, 2]);
      const facts = (id: OptionId) => ({ chance: chanceOf(t, mission, id), time: missionDurationMs(effectiveMission(mission, id)), hp: approachHpFactor(mission, id) });
      const mine = facts(own.id);
      // La première approche est la voie ordinaire : la sienne est nettement plus sûre.
      expect([mission.id, own.id, mine.chance >= facts(others[0].id).chance + 0.04]).toEqual([mission.id, own.id, true]);
      for (const other of others) {
        const theirs = facts(other.id);
        if (mine.chance > theirs.chance && mine.time < theirs.time) expect([mission.id, own.id, other.id, mine.hp > theirs.hp]).toEqual([mission.id, own.id, other.id, true]);
      }
    }
  });

  it("toutes les voies, et le partage, gardent partout une approche jouable, même sans bataillon", () => {
    for (const m of sworn) for (const path of SWORN) expect([m.id, path, best(m, path, false) >= 0.4, m.troopSlots === 0 || best(m, path, true) >= 0.45]).toEqual([m.id, path, true, true]);
    // Et dans l'histoire, jamais pire qu'un pari à une chance sur deux.
    for (const m of sworn.filter((x) => x.kind === "histoire")) for (const path of SWORN) expect([m.id, path, best(m, path, false) >= 0.5]).toEqual([m.id, path, true]);
  });
});

describe("refuser un compagnon", () => {
  it.each(meetings.map((m) => ({ heroId: m.encounter.heroId, ...m })))("$heroId : le refus rapporte, même à Pierre au niveau maximal", ({ mission, encounter }) => {
    const refusal = encounter.options.find((o) => !o.recruits)!;
    for (const level of [mission.level, RULES.maxLevel]) {
      const met = normalTeams(mission, "marteau", level)[0].state;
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
  function perMinute(mission: MissionDef, level: number, troops: boolean, sworn: Sworn): { xp: number; gold: number } {
    const t = team("rendement", level, ["pierre"], troops ? mission.troopSlots : 0, [], oathsBefore({ ...mission, level }, sworn));
    const gains = (mission.choice ? optionsFor(content, t.state, mission).map((o) => o.id) : [null]).map((id) => {
      const [played, chance] = [effectiveMission(mission, id), chanceOf(t, mission, id)];
      const minutes = missionDurationMs(played) / 60_000;
      return { xp: ((chance + (1 - chance) / RULES.failureXpDivisor) * played.xpReward) / minutes, gold: (chance * played.goldReward) / minutes };
    });
    return { xp: Math.max(...gains.map((g) => g.xp)), gold: Math.max(...gains.map((g) => g.gold)) };
  }

  // Réécrit : Pierre a prononcé les serments de son niveau ; seul, sur un terrain que sa voie n'aime pas, il peut y perdre un dixième de son or.
  it.each([1, 2, 3, 4, 5, 6, 7])("Pierre niveau %i : plus la mission est haute, plus elle rapporte à la minute, chance comprise", (level) => {
    const open = CONTRACTS.filter((m) => m.repeatable && m.level <= level);
    for (const sworn of SWORN) for (const troops of [false, true]) {
      for (const low of open) for (const high of open) {
        if (low.level >= high.level) continue;
        const [a, b] = [perMinute(low, level, troops, sworn), perMinute(high, level, troops, sworn)];
        expect([low.id, high.id, sworn, troops, b.xp > a.xp, b.gold > a.gold * (troops ? 1 : 0.9)]).toEqual([low.id, high.id, sworn, troops, true, true]);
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
      return (m.choice ? launchOptions(m).filter((o) => !o.when).map((o) => o.id) : [null]).some((optionId) => {
        const chances = ["fantassins", "archers_chasseurs", "mages"].map((typeId) => {
          const t = team("bataillon", m.level, [m.requiredHeroId ?? "pierre"], 1, [], oathsBefore(m, "partage"));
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
