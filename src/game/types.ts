export type HeroId = "pierre" | "chamane" | "prince";

export type EquipmentSlot = "weapon" | "armor" | "trinket";

export interface Item {
  id: string;
  name: string;
  slot: EquipmentSlot;
  powerBonus: number;
  description: string;
}

export interface Hero {
  id: HeroId;
  name: string;
  title: string;
  basePower: number;
  level: number;
  xp: number;
  gold: number;
  inventory: string[];
  equipped: Partial<Record<EquipmentSlot, string>>;
  currentMissionId: string | null;
}

export type MissionStatus = "in_progress" | "ready" | "collected";

export interface MissionInstance {
  id: string;
  missionId: string;
  heroId: HeroId;
  startTime: number;
  endTime: number;
  status: MissionStatus;
  willSucceed: boolean;
  choiceMade: string | null;
}

export interface Mission {
  id: string;
  name: string;
  description: string;
  durationSec: number;
  difficulty: number;
  xpReward: number;
  goldReward: number;
  itemReward: string | null;
  narrativeChoiceId: string | null;
}

export interface NarrativeOption {
  id: string;
  label: string;
  difficultyModifier: number;
}

export interface NarrativeChoice {
  id: string;
  prompt: string;
  options: NarrativeOption[];
}

export interface GameState {
  heroes: Record<HeroId, Hero>;
  missions: MissionInstance[];
  narrativeFlags: Record<string, string>;
}

export interface MissionResult {
  instance: MissionInstance;
  success: boolean;
  xpGained: number;
  goldGained: number;
  itemGained: Item | null;
}
