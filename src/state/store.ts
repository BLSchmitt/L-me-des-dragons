import { useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  collectMission,
  equipItem,
  initialState,
  startMission,
  tickMissions,
  unequipSlot,
} from "../game/engine";
import { GameState, Hero, HeroId, MissionResult } from "../game/types";

const STORAGE_KEY = "lmd_save_v1";

let state: GameState = initialState();
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

async function persist() {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // persistance best-effort en V1
  }
}

export async function loadGame(): Promise<void> {
  if (loaded) return;
  loaded = true;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GameState;
      state = tickMissions(parsed, Date.now());
    }
  } catch {
    state = initialState();
  }
  emit();
}

export function useGameState(): GameState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state
  );
}

export function tickNow(): void {
  const next = tickMissions(state, Date.now());
  if (next !== state) {
    state = next;
    persist();
    emit();
  }
}

let counter = 0;
function genId(): string {
  counter += 1;
  return `mission_${Date.now()}_${counter}`;
}

export function launchMission(
  missionId: string,
  heroId: HeroId,
  choiceMade: string | null
): string {
  const { state: next, instance } = startMission(
    state,
    missionId,
    heroId,
    choiceMade,
    Date.now(),
    Math.random,
    genId
  );
  state = next;
  persist();
  emit();
  return instance.id;
}

export function collectReadyMission(instanceId: string): MissionResult | null {
  const { state: next, result } = collectMission(state, instanceId);
  if (!result) return null;
  state = next;
  persist();
  emit();
  return result;
}

export function skipMission(missionId: string, choiceId: string): void {
  state = {
    ...state,
    narrativeFlags: { ...state.narrativeFlags, [`skip_${missionId}`]: choiceId },
  };
  persist();
  emit();
}

export function equip(heroId: HeroId, itemId: string): void {
  state = {
    ...state,
    heroes: {
      ...state.heroes,
      [heroId]: equipItem(state.heroes[heroId], itemId),
    },
  };
  persist();
  emit();
}

export function unequip(heroId: HeroId, slot: keyof Hero["equipped"]): void {
  state = {
    ...state,
    heroes: {
      ...state.heroes,
      [heroId]: unequipSlot(state.heroes[heroId], slot),
    },
  };
  persist();
  emit();
}
