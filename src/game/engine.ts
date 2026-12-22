import { ITEMS } from "../data/items";
import { MISSIONS } from "../data/missions";
import { NARRATIVE_CHOICES } from "../data/narrative";
import { INITIAL_HEROES } from "../data/heroes";
import {
  GameState,
  Hero,
  HeroId,
  Item,
  Mission,
  MissionInstance,
  MissionResult,
} from "./types";

export const XP_PER_LEVEL = 100;

export function initialState(): GameState {
  return {
    heroes: JSON.parse(JSON.stringify(INITIAL_HEROES)),
    missions: [],
    narrativeFlags: {},
  };
}

export function xpForLevel(level: number): number {
  return XP_PER_LEVEL * level;
}

export function effectivePower(hero: Hero): number {
  let bonus = 0;
  for (const slot of Object.values(hero.equipped)) {
    if (slot && ITEMS[slot]) bonus += ITEMS[slot].powerBonus;
  }
  return hero.basePower + bonus;
}

export function equipItem(hero: Hero, itemId: string): Hero {
  const item = ITEMS[itemId];
  if (!item || !hero.inventory.includes(itemId)) return hero;
  return {
    ...hero,
    equipped: { ...hero.equipped, [item.slot]: itemId },
  };
}

export function unequipSlot(hero: Hero, slot: keyof Hero["equipped"]): Hero {
  const equipped = { ...hero.equipped };
  delete equipped[slot];
  return { ...hero, equipped };
}

export function addXp(hero: Hero, amount: number): { hero: Hero; leveledUp: boolean } {
  let { level, xp } = hero;
  xp += amount;
  let leveledUp = false;
  while (xp >= xpForLevel(level)) {
    xp -= xpForLevel(level);
    level += 1;
    leveledUp = true;
  }
  return { hero: { ...hero, level, xp }, leveledUp };
}

export function successChance(power: number, difficulty: number): number {
  const chance = power / (power + difficulty);
  return Math.min(0.95, Math.max(0.05, chance));
}

export function getMission(missionId: string): Mission | undefined {
  return MISSIONS.find((m) => m.id === missionId);
}

export function getNarrativeChoice(choiceId: string | null) {
  return choiceId ? NARRATIVE_CHOICES[choiceId] : undefined;
}

export function applyChoiceDifficulty(
  mission: Mission,
  choiceId: string | null
): number {
  if (!choiceId || !mission.narrativeChoiceId) return mission.difficulty;
  const choice = NARRATIVE_CHOICES[mission.narrativeChoiceId];
  const option = choice?.options.find((o) => o.id === choiceId);
  return mission.difficulty + (option?.difficultyModifier ?? 0);
}

export function startMission(
  state: GameState,
  missionId: string,
  heroId: HeroId,
  choiceMade: string | null,
  now: number,
  rng: () => number,
  idGen: () => string
): { state: GameState; instance: MissionInstance } {
  const mission = getMission(missionId);
  const hero = state.heroes[heroId];
  if (!mission || !hero) throw new Error("Mission ou héros introuvable");
  if (hero.currentMissionId) throw new Error("Héros déjà en mission");

  const difficulty = applyChoiceDifficulty(mission, choiceMade);
  const chance = successChance(effectivePower(hero), difficulty);
  const willSucceed = rng() < chance;

  const instance: MissionInstance = {
    id: idGen(),
    missionId,
    heroId,
    startTime: now,
    endTime: now + mission.durationSec * 1000,
    status: "in_progress",
    willSucceed,
    choiceMade,
  };

  const newState: GameState = {
    ...state,
    heroes: {
      ...state.heroes,
      [heroId]: { ...hero, currentMissionId: instance.id },
    },
    missions: [...state.missions, instance],
    narrativeFlags: choiceMade
      ? { ...state.narrativeFlags, [instance.id]: choiceMade }
      : state.narrativeFlags,
  };
  return { state: newState, instance };
}

export function tickMissions(state: GameState, now: number): GameState {
  let changed = false;
  const missions = state.missions.map((m) => {
    if (m.status === "in_progress" && now >= m.endTime) {
      changed = true;
      return { ...m, status: "ready" as const };
    }
    return m;
  });
  return changed ? { ...state, missions } : state;
}

export function collectMission(
  state: GameState,
  instanceId: string
): { state: GameState; result: MissionResult | null } {
  const instance = state.missions.find((m) => m.id === instanceId);
  if (!instance || instance.status !== "ready") {
    return { state, result: null };
  }
  const mission = getMission(instance.missionId);
  if (!mission) return { state, result: null };

  const hero = state.heroes[instance.heroId];
  const success = instance.willSucceed;
  const xpGained = success ? mission.xpReward : Math.floor(mission.xpReward / 3);
  const goldGained = success ? mission.goldReward : 0;
  const itemGained: Item | null =
    success && mission.itemReward ? ITEMS[mission.itemReward] ?? null : null;

  const { hero: updatedHero } = addXp(
    {
      ...hero,
      gold: hero.gold + goldGained,
      inventory: itemGained ? [...hero.inventory, itemGained.id] : hero.inventory,
      currentMissionId: null,
    },
    xpGained
  );

  const newState: GameState = {
    ...state,
    heroes: { ...state.heroes, [instance.heroId]: updatedHero },
    missions: state.missions.map((m) =>
      m.id === instanceId ? { ...m, status: "collected" as const } : m
    ),
  };

  return {
    state: newState,
    result: {
      instance: { ...instance, status: "ready" },
      success,
      xpGained,
      goldGained,
      itemGained,
    },
  };
}

export function availableHeroes(state: GameState): HeroId[] {
  return (Object.keys(state.heroes) as HeroId[]).filter(
    (id) => state.heroes[id].currentMissionId === null
  );
}

export function formatRemaining(endTime: number, now: number): string {
  const remaining = Math.max(0, Math.ceil((endTime - now) / 1000));
  const min = Math.floor(remaining / 60);
  const sec = remaining % 60;
  return `${min}:${sec.toString().padStart(2, "0")}`;
}
