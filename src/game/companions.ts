// Équipe du joueur : héros de départ, rencontres de compagnons (choix définitif), et l'outil de triche
// des réglages. Fonctions pures : une action interdite renvoie { ok: false, error }.
import { CHEAT_FLAG, START_FLAG, applyEffects, encounterFlag } from "./conditions";
import { lookup } from "./lookup";
import { oathFlag } from "./paths";
import { addXp, heroMaxHp, isMaxLevel, xpRoom } from "./progression";
import { diffUnlocks, isHeroBusy, isRepeatable, launchOptions, statsOf, unlockSnapshot } from "./story";
import { troopLegacy, veteranUnit } from "./troops";
import {
  EQUIPMENT_SLOTS,
  EncounterDef,
  EncounterError,
  EncounterOptionDef,
  Effect,
  GameContent,
  GameState,
  HeroDef,
  HeroId,
  HeroState,
  ItemId,
  JournalEntry,
  MissionDef,
  OptionId,
  Unlocks,
} from "./types";

/** Héros avec lesquels on peut commencer une partie, dans l'ordre des données. */
export function startingHeroes(content: GameContent): HeroDef[] {
  return Object.values(content.heroes).filter((h) => h.role === "depart");
}

/** Héros neuf au niveau donné : équipement de départ, pleins points de vie. */
export function newHero(content: GameContent, heroId: HeroId, now: number, level = 1): HeroState {
  const def = content.heroes[heroId];
  const capped = Math.min(Math.max(1, Math.floor(level)), Math.max(1, content.rules.maxLevel));
  return { level: capped, xp: 0, equipped: { ...def.startingEquipment }, hp: heroMaxHp(content, heroId), hpAt: now };
}

/** Objets de départ de ces héros : un exemplaire par héros qui le porte. C'est le MINIMUM garanti à toute partie chargée. */
export function startingInventory(content: GameContent, heroIds: readonly HeroId[]): Record<ItemId, number> {
  const inventory: Record<ItemId, number> = {};
  for (const heroId of heroIds) {
    const def = lookup(content.heroes, heroId);
    for (const slot of def ? EQUIPMENT_SLOTS : []) {
      const itemId = def?.startingEquipment[slot];
      if (itemId === undefined || !lookup(content.items, itemId)) continue;
      inventory[itemId] = (lookup(inventory, itemId) ?? 0) + 1;
    }
  }
  return inventory;
}

/** Ajoute un héros à l'équipe, avec son équipement de départ. Même état s'il y est déjà ou s'il est inconnu. */
export function addHero(content: GameContent, state: GameState, heroId: HeroId, now: number, level = 1): GameState {
  if (!lookup(content.heroes, heroId) || lookup(state.heroes, heroId)) return state;
  const inventory = { ...state.inventory };
  for (const [itemId, count] of Object.entries(startingInventory(content, [heroId]))) {
    inventory[itemId] = (lookup(inventory, itemId) ?? 0) + count;
  }
  return { ...state, inventory, heroes: { ...state.heroes, [heroId]: newHero(content, heroId, now, level) } };
}

/** Vrai tant que le joueur n'a pas choisi son personnage de départ : l'écran de choix s'affiche. */
export function needsStart(state: GameState): boolean {
  return state.flags[START_FLAG] === undefined;
}

/** Choix du personnage de départ. Même état si ce héros n'est pas jouable au départ, si le choix est déjà fait, ou si une mission est en cours. */
export function chooseStart(content: GameContent, state: GameState, heroId: HeroId, now: number): GameState {
  if (!needsStart(state) || state.missions.length > 0 || lookup(content.heroes, heroId)?.role !== "depart") return state;
  const kept = lookup(state.heroes, heroId) ? { ...state, heroes: { [heroId]: state.heroes[heroId] } } : { ...state, heroes: {}, inventory: {} };
  return applyEffects(addHero(content, kept, heroId, now), [{ type: "setFlag", key: START_FLAG, value: heroId }]);
}

// ---------------------------------------------------------------------------------------------------
// Rencontres
// ---------------------------------------------------------------------------------------------------

/** La mission qui fait rencontrer ce héros, s'il y en a une. */
export function encounterMission(content: GameContent, heroId: HeroId): (MissionDef & { encounter: EncounterDef }) | undefined {
  return Object.values(content.missions).find((m): m is MissionDef & { encounter: EncounterDef } => m.encounter?.heroId === heroId);
}

/** L'option choisie lors de la rencontre de ce héros (undefined tant que rien n'est décidé). */
export function encounterChoice(content: GameContent, state: GameState, heroId: HeroId): EncounterOptionDef | undefined {
  const chosen = state.flags[encounterFlag(heroId)];
  return chosen === undefined ? undefined : encounterMission(content, heroId)?.encounter.options.find((o) => o.id === chosen);
}

/** Compagnons rencontrés pour lesquels le joueur n'a pas encore choisi (dans l'ordre des missions). */
export function pendingEncounters(content: GameContent, state: GameState): (MissionDef & { encounter: EncounterDef })[] {
  return Object.values(content.missions).filter(
    (m): m is MissionDef & { encounter: EncounterDef } =>
      m.encounter !== undefined &&
      statsOf(state, m.id).successes > 0 &&
      state.flags[encounterFlag(m.encounter.heroId)] === undefined &&
      lookup(state.heroes, m.encounter.heroId) === undefined
  );
}

export type EncounterResult =
  | {
      ok: true;
      state: GameState;
      option: EncounterOptionDef;
      recruited: boolean;
      /** Héros qui a reçu l'XP (null si personne n'en a reçu). */
      xpHeroId: HeroId | null;
      /** XP réellement reçue par ce héros. */
      xpGained: number;
      /** Niveau de ce héros avant et après (null sans XP). */
      levelBefore: number | null;
      levelAfter: number | null;
      /** Or reçu, y compris l'XP convertie. */
      goldGained: number;
      /** Ce que la décision vient d'ouvrir (missions, chroniques, bataillons). */
      unlocked: Unlocks;
    }
  | { ok: false; error: EncounterError };

/**
 * Qui reçoit l'XP d'un refus : le héros qui a mené la mission (à défaut, le premier de l'équipe) ; s'il est
 * au niveau maximal, le premier de l'équipe qui ne l'est pas ; null si tous y sont.
 */
function encounterXpHero(content: GameContent, state: GameState, missionId: MissionDef["id"]): HeroId | null {
  const led = [...state.journal].reverse().find((e) => e.missionId === missionId && e.outcome === "success")?.heroId;
  const team = Object.keys(state.heroes);
  const order = led && lookup(state.heroes, led) ? [led, ...team] : team;
  return order.find((id) => !isMaxLevel(content, state.heroes[id].level)) ?? null;
}

/** Décide d'une rencontre, une fois pour toutes : le héros rejoint l'équipe, ou il est perdu et l'on reçoit autre chose. */
export function resolveEncounter(content: GameContent, state: GameState, heroId: HeroId, optionId: OptionId, now: number): EncounterResult {
  const mission = encounterMission(content, heroId);
  if (!mission) return { ok: false, error: "unknown_hero" };
  if (state.flags[encounterFlag(heroId)] !== undefined || lookup(state.heroes, heroId)) return { ok: false, error: "already_decided" };
  if (statsOf(state, mission.id).successes < 1) return { ok: false, error: "not_met" };
  const option = mission.encounter.options.find((o) => o.id === optionId);
  if (!option) return { ok: false, error: "unknown_option" };

  let next = applyEffects(state, [{ type: "setFlag", key: encounterFlag(heroId), value: option.id }, ...(option.effects ?? [])]);
  let xpHeroId: HeroId | null = null;
  let xpGained = 0;
  let levelBefore: number | null = null;
  let levelAfter: number | null = null;
  if (option.recruits) {
    next = addHero(content, next, heroId, now, mission.encounter.level);
  } else if ((option.xp ?? 0) > 0) {
    const offered = Math.floor(option.xp ?? 0);
    xpHeroId = encounterXpHero(content, next, mission.id);
    if (xpHeroId !== null) {
      const hero = next.heroes[xpHeroId];
      const raised = addXp(content, hero, offered).hero;
      xpGained = Math.min(offered, xpRoom(content, hero));
      levelBefore = hero.level;
      levelAfter = raised.level;
      next = { ...next, heroes: { ...next.heroes, [xpHeroId]: raised } };
    }
    // Rien ne se perd : ce que le niveau maximal refuse devient de l'or.
    next = applyEffects(next, [{ type: "giveGold", amount: Math.floor((offered - xpGained) * (content.rules.goldPerExtraXp ?? 0)) }]);
  }
  return {
    ok: true,
    state: next,
    option,
    recruited: option.recruits,
    xpHeroId,
    xpGained,
    levelBefore,
    levelAfter,
    goldGained: next.gold - state.gold,
    unlocked: diffUnlocks(unlockSnapshot(content, state), unlockSnapshot(content, next)),
  };
}

// ---------------------------------------------------------------------------------------------------
// Drapeaux et triche
// ---------------------------------------------------------------------------------------------------

/**
 * Drapeaux que le jeu sait poser : clé -> valeurs possibles (missions, options, rencontres, serments, départ,
 * triche). `withOaths` faux : sans ce que seuls les serments posent.
 */
export function writableFlags(content: GameContent, withOaths = true): Map<string, Set<string>> {
  const writable = new Map<string, Set<string>>();
  const add = (key: string, value: string) => writable.set(key, (writable.get(key) ?? new Set<string>()).add(value));
  const record = (effects: Effect[] | undefined) => {
    for (const effect of effects ?? []) if (effect.type === "setFlag") add(effect.key, effect.value);
  };
  for (const mission of Object.values(content.missions)) {
    record(mission.onSuccess);
    for (const option of mission.choice?.options ?? []) record(option.effects);
    for (const option of mission.encounter?.options ?? []) {
      add(encounterFlag(mission.encounter?.heroId ?? ""), option.id);
      record(option.effects);
    }
    for (const option of (withOaths ? mission.oath?.options : undefined) ?? []) {
      add(oathFlag(mission.oath?.id ?? ""), option.id);
      record(option.effects);
    }
  }
  for (const hero of startingHeroes(content)) add(START_FLAG, hero.id);
  add(CHEAT_FLAG, "1");
  return writable;
}

/** Or donné par la triche. */
export const CHEAT_GOLD = 9999;
const CHEAT_CONSUMABLES = 9;
const CHEAT_REPEATS = 5;

/**
 * Outil de développement : tous les héros au niveau maximal (vétérans compris, avec leur héritage), tous les
 * objets, toutes les histoires faites, tous les bataillons débloqués, et n'importe quelle mission relançable
 * (`CHEAT_FLAG`). Les missions en cours continuent. Aucun serment n'est prononcé d'office : ceux de l'histoire
 * restent ouverts, pour pouvoir les essayer ; ceux qui l'étaient déjà ne changent pas.
 */
export function cheatMax(content: GameContent, state: GameState, now: number): GameState {
  let next: GameState = state;
  const start = startingHeroes(content)[0];
  const flags: Record<string, string> = { ...state.flags, [CHEAT_FLAG]: "1" };
  if (flags[START_FLAG] === undefined && start) flags[START_FLAG] = start.id;
  for (const mission of Object.values(content.missions)) {
    if (!mission.encounter) continue;
    const { heroId, options } = mission.encounter;
    const chosen = options.find((o) => o.id === flags[encounterFlag(heroId)]);
    const recruit = options.find((o) => o.recruits);
    if (!chosen?.recruits && recruit) flags[encounterFlag(heroId)] = recruit.id;
  }
  for (const [key, values] of writableFlags(content, false)) if (flags[key] === undefined) flags[key] = [...values][0];

  for (const heroId of Object.keys(content.heroes)) next = addHero(content, next, heroId, now, content.rules.maxLevel);
  const heroes: Record<HeroId, HeroState> = {};
  for (const [heroId, { remedy, ...hero }] of Object.entries(next.heroes)) {
    const rested = isHeroBusy(state, heroId) ? { ...(remedy && { remedy }) } : { hp: heroMaxHp(content, heroId), hpAt: now };
    const unit = veteranUnit(content, heroId);
    const legacy = hero.legacy ?? (unit && troopLegacy(content, unit));
    heroes[heroId] = { ...hero, level: content.rules.maxLevel, xp: 0, ...rested, ...(legacy && { legacy }) };
  }
  const inventory = { ...next.inventory };
  for (const itemId of Object.keys(content.items)) inventory[itemId] = Math.max(1, lookup(inventory, itemId) ?? 0);
  const consumables = { ...next.consumables };
  for (const id of Object.keys(content.consumables)) consumables[id] = Math.max(CHEAT_CONSUMABLES, lookup(consumables, id) ?? 0);

  const stats = { ...next.stats };
  const journal: JournalEntry[] = [...next.journal];
  for (const mission of Object.values(content.missions)) {
    const current = statsOf(next, mission.id);
    const target = isRepeatable(mission) ? CHEAT_REPEATS : 1;
    if (current.successes >= target) continue;
    stats[mission.id] = { ...current, successes: target };
    if (isRepeatable(mission)) continue;
    const optionId = launchOptions(mission)[0]?.id ?? null;
    journal.push({ at: now, missionId: mission.id, heroId: mission.requiredHeroId ?? start?.id ?? null, optionId, outcome: "success" });
  }
  const troopCaps: Record<string, number> = {};
  for (const type of Object.values(content.troopTypes)) troopCaps[type.id] = type.maxCap;
  const troops = next.troops.map((t) => ({ ...t, level: Math.max(1, content.rules.troopMaxLevel), xp: 0 }));
  return { ...next, heroes, inventory, consumables, stats, journal, troopCaps, troops, flags, gold: Math.max(CHEAT_GOLD, next.gold) };
}
