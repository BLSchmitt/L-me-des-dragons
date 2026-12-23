// Sauvegarde : format v3 versionné, migrations v1 -> v2 -> v3, assainissement défensif.
// Chaîne de chargement (pure, ne lève jamais) :
//   texte -> JSON.parse -> migration (selon version) -> sanitizeState -> reconcileClock -> tickMissions
import { reconcileClock } from "./clock";
import { lookup } from "./lookup";
import { capJournal, missionDurationMs, tickMissions } from "./missions";
import { addXp, canHeroUse, heroMaxHp } from "./progression";
import { findOption, isRepeatable } from "./story";
import { addTroopXp } from "./troops";
import {
  EQUIPMENT_SLOTS,
  EquipmentSlot,
  Effect,
  GameContent,
  GameState,
  HeroState,
  ItemId,
  JournalEntry,
  MissionInstance,
  MissionStats,
  SaveFile,
  TroopState,
} from "./types";

export const SAVE_VERSION = 3;

type Dict = Record<string, unknown>;
const isDict = (x: unknown): x is Dict => typeof x === "object" && x !== null && !Array.isArray(x);
const isFiniteNumber = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
/** Plafond des nombres lus dans une sauvegarde : évite qu'une valeur absurde ne fasse boucler addXp. */
export const MAX_SANE_NUMBER = 1_000_000;
const toCount = (x: unknown, min = 0): number =>
  isFiniteNumber(x) ? Math.min(MAX_SANE_NUMBER, Math.max(min, Math.floor(x))) : min;
/** Plus grande heure acceptée à la lecture, en valeur absolue (c'est la limite de `Date`). */
export const MAX_TIMESTAMP = 8.64e15;
/** Heure lisible : nombre fini et borné, pour qu'aucun recalage d'horloge ne puisse déborder vers l'infini. */
const isTimestamp = (x: unknown): x is number => isFiniteNumber(x) && Math.abs(x) <= MAX_TIMESTAMP;

/**
 * Inventaire commun d'une partie neuve : un exemplaire de chaque objet de départ, par héros qui le porte.
 * C'est aussi le MINIMUM garanti à toute partie chargée (ces objets ne se perdent jamais).
 */
export function startingInventory(content: GameContent): Record<ItemId, number> {
  const inventory: Record<ItemId, number> = {};
  for (const def of Object.values(content.heroes)) {
    for (const slot of EQUIPMENT_SLOTS) {
      const itemId = def.startingEquipment[slot];
      if (itemId === undefined || !lookup(content.items, itemId)) continue;
      inventory[itemId] = (lookup(inventory, itemId) ?? 0) + 1;
    }
  }
  return inventory;
}

/** Limites de départ du nombre de bataillons, pour chaque type du contenu. */
export function startingTroopCaps(content: GameContent): Record<string, number> {
  const caps: Record<string, number> = {};
  for (const type of Object.values(content.troopTypes)) caps[type.id] = type.startCap;
  return caps;
}

/** État d'une partie neuve, construit à partir du contenu : or commun de départ, aucun bataillon, aucun consommable. */
export function newGame(content: GameContent): GameState {
  const heroes: Record<string, HeroState> = {};
  for (const def of Object.values(content.heroes)) heroes[def.id] = newHero(content, def.id, 0);
  return {
    heroes,
    missions: [],
    stats: {},
    flags: {},
    journal: [],
    nextInstanceSeq: 1,
    gold: toCount(content.rules.startingGold),
    inventory: startingInventory(content),
    consumables: {},
    troops: [],
    troopCaps: startingTroopCaps(content),
    nextTroopSeq: 1,
  };
}

/** Héros neuf : niveau 1, équipement de départ, pleins points de vie. */
function newHero(content: GameContent, heroId: string, now: number): HeroState {
  const def = content.heroes[heroId];
  return { level: 1, xp: 0, equipped: { ...def.startingEquipment }, hp: heroMaxHp(content, heroId), hpAt: now };
}

/** Texte à écrire dans le stockage. */
export function serializeSave(state: GameState, now: number): string {
  const file: SaveFile = { version: SAVE_VERSION, savedAt: now, state };
  return JSON.stringify(file);
}

export type SaveOrigin = "new" | "v3" | "v2" | "v1" | "corrupt";

export interface LoadResult {
  state: GameState;
  origin: SaveOrigin;
  /** Réparations effectuées (vide = sauvegarde saine). Sert au journal de debug et aux tests. */
  repairs: string[];
}

/** Charge une sauvegarde quelle que soit sa forme. Ne lève jamais ; au pire renvoie une partie neuve. */
export function loadSave(content: GameContent, raw: string | null, now: number): LoadResult {
  if (raw === null) return { state: newGame(content), origin: "new", repairs: [] };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { state: newGame(content), origin: "corrupt", repairs: ["json illisible"] };
  }
  if (!isDict(parsed)) return { state: newGame(content), origin: "corrupt", repairs: ["racine invalide"] };

  let candidate: unknown;
  let origin: SaveOrigin;
  let lastSeenAt: number | null = null;
  // Heure d'écriture absurde (négative ou démesurée) : ignorée, comme si elle était inconnue.
  const savedAt = isTimestamp(parsed.savedAt) && parsed.savedAt >= 0 ? parsed.savedAt : null;
  if (parsed.version === SAVE_VERSION && isDict(parsed.state)) {
    candidate = parsed.state;
    origin = "v3";
    lastSeenAt = savedAt;
  } else if (parsed.version === 2 && isDict(parsed.state)) {
    // v2 (Fondations, Jalon 1) : or et inventaire par héros, un héros par mission.
    candidate = migrateV2(content, parsed.state);
    origin = "v2";
    lastSeenAt = savedAt;
  } else if (parsed.version === undefined && (isDict(parsed.heroes) || Array.isArray(parsed.missions))) {
    // v1 : pas de champ `version`. Une forme partielle (héros ou missions seuls) est migrée au mieux.
    candidate = migrateV2(content, migrateV1(content, parsed));
    origin = "v1";
  } else {
    return { state: newGame(content), origin: "corrupt", repairs: ["version inconnue"] };
  }

  const { state, repairs } = sanitizeState(content, candidate, now);
  return { state: tickMissions(reconcileClock(state, lastSeenAt, now), now), origin, repairs };
}

/**
 * v1 -> forme v2 (conversion de FORME seulement ; la validation est faite ensuite par sanitizeState).
 * v1 = { heroes: Record<id, Hero complet>, missions: MissionInstance[] (jamais élaguées), narrativeFlags }.
 *  - name / title / basePower / currentMissionId des héros : abandonnés (contenu, ou dérivé des instances) ;
 *  - instances « in_progress » / « ready » : conservées, `choiceMade` devient `optionId` ;
 *  - instances « collected » : transformées en compteurs + journal ;
 *  - narrativeFlags["skip_<missionId>"] : stats[missionId].declines + 1 ;
 *  - narrativeFlags indexés par id d'instance : abandonnés.
 */
export function migrateV1(content: GameContent, v1: Record<string, unknown>): unknown {
  const heroes: Dict = {};
  if (isDict(v1.heroes)) {
    for (const [id, h] of Object.entries(v1.heroes)) {
      if (!isDict(h)) continue;
      heroes[id] = { level: h.level, xp: h.xp, gold: h.gold, inventory: h.inventory, equipped: h.equipped };
    }
  }

  const missions: unknown[] = [];
  const stats: Record<string, MissionStats> = {};
  const journal: JournalEntry[] = [];
  let flags: Record<string, string> = {};
  const bump = (missionId: string, field: keyof MissionStats) => {
    const s = stats[missionId] ?? { successes: 0, failures: 0, declines: 0 };
    stats[missionId] = { ...s, [field]: s[field] + 1 };
  };
  /** Rejoue les seuls drapeaux d'une liste d'effets (ni or ni objet : ils sont déjà dans les héros v1). */
  const replayFlags = (effects: Effect[] | undefined) => {
    for (const effect of effects ?? []) if (effect.type === "setFlag") flags = { ...flags, [effect.key]: effect.value };
  };

  const v1Missions = Array.isArray(v1.missions) ? v1.missions.filter(isDict) : [];
  const time = (x: unknown): number => (isFiniteNumber(x) ? x : 0);
  const byStart = [...v1Missions].sort((a, b) => time(a.startTime) - time(b.startTime));
  for (const m of byStart) {
    const missionId = typeof m.missionId === "string" ? m.missionId : "";
    const optionId = typeof m.choiceMade === "string" ? m.choiceMade : null;
    if (m.status !== "collected") {
      missions.push({ ...m, optionId }); // choiceMade -> optionId
      continue;
    }
    // Instance déjà collectée : elle devient un FAIT (compteur + journal) et on rejoue ses drapeaux.
    const mission = lookup(content.missions, missionId);
    if (!mission) continue;
    const success = m.willSucceed === true;
    bump(missionId, success ? "successes" : "failures");
    journal.push({
      at: time(m.endTime),
      missionId,
      heroId: typeof m.heroId === "string" ? m.heroId : null,
      optionId,
      outcome: success ? "success" : "failure",
    });
    if (success) {
      replayFlags(mission.onSuccess);
      replayFlags(findOption(mission, optionId)?.effects);
    }
  }

  // v1 : skipMission écrivait narrativeFlags["skip_<missionId>"] = <optionId>. Toutes les autres clés
  // (ids d'instance) sont abandonnées.
  if (isDict(v1.narrativeFlags)) {
    for (const key of Object.keys(v1.narrativeFlags)) {
      if (!key.startsWith("skip_")) continue;
      const missionId = key.slice("skip_".length);
      if (lookup(content.missions, missionId)) bump(missionId, "declines");
    }
  }

  return { heroes, missions, stats, flags, journal, nextInstanceSeq: 1 };
}

/**
 * v2 -> forme v3 (conversion de FORME seulement ; la validation est faite ensuite par sanitizeState).
 *  - or commun = somme de l'or des héros ; inventaire commun = somme de leurs inventaires
 *    (objets connus du contenu ; un héros ne comptait jamais deux fois le même objet). Un héros inconnu
 *    du contenu est retiré ensuite par sanitizeState : ce qu'il portait part avec lui, comme en v2 ;
 *  - héros : niveau, XP et équipement conservés, pleins points de vie ;
 *  - instances : l'équipe est le héros seul (`heroIds = [heroId]`), sans bataillon ni consommable ;
 *  - aucun bataillon, aucun consommable, limites de départ.
 * Tout le reste (compteurs, drapeaux, journal, compteur d'instances) est recopié tel quel.
 */
export function migrateV2(content: GameContent, v2: unknown): unknown {
  const src: Dict = isDict(v2) ? v2 : {};
  let gold = 0;
  const owned = new Map<string, number>();
  const heroes: Dict = {};
  if (isDict(src.heroes)) {
    for (const [id, h] of Object.entries(src.heroes)) {
      if (!isDict(h)) continue;
      const known = lookup(content.heroes, id) !== undefined;
      if (known) gold += toCount(h.gold);
      const seen = new Set<string>();
      for (const itemId of known && Array.isArray(h.inventory) ? h.inventory : []) {
        if (typeof itemId !== "string" || seen.has(itemId) || !lookup(content.items, itemId)) continue;
        seen.add(itemId);
        owned.set(itemId, (owned.get(itemId) ?? 0) + 1);
      }
      // Pleins points de vie, jamais blessé : heure de référence 0, comme dans une partie neuve.
      heroes[id] = { level: h.level, xp: h.xp, equipped: h.equipped, hp: heroMaxHp(content, id), hpAt: 0 };
    }
  }
  const inventory: Record<string, number> = {};
  for (const itemId of Object.keys(content.items)) {
    const count = owned.get(itemId);
    if (count !== undefined) inventory[itemId] = count;
  }
  const missions = Array.isArray(src.missions)
    ? src.missions.map((m: unknown) =>
        isDict(m) ? { ...m, heroIds: typeof m.heroId === "string" ? [m.heroId] : [], troopIds: [], consumableIds: [] } : m
      )
    : src.missions;
  return {
    heroes,
    missions,
    stats: src.stats,
    flags: src.flags,
    journal: src.journal,
    nextInstanceSeq: src.nextInstanceSeq,
    gold: Math.min(MAX_SANE_NUMBER, gold),
    inventory,
    consumables: {},
    troops: [],
    troopCaps: startingTroopCaps(content),
    nextTroopSeq: 1,
  };
}

/**
 * Rend un GameState valide à partir de n'importe quelle valeur. Garde tout ce qui est sain,
 * répare ou retire le reste, et liste ce qu'il a fait. Ne lève jamais, ne bloque jamais un héros.
 */
export function sanitizeState(
  content: GameContent,
  candidate: unknown,
  now: number
): { state: GameState; repairs: string[] } {
  const repairs: string[] = [];
  const src: Dict = isDict(candidate) ? candidate : {};
  const readable = isDict(candidate);
  if (!readable) repairs.push("état absent : partie neuve");
  const known = lookup;

  // --- Or commun : entier borné. État absent : l'or de départ.
  const gold = readable ? toCount(src.gold) : toCount(content.rules.startingGold);
  if (readable && gold !== src.gold) repairs.push("or corrigé");

  // --- Inventaire commun : objets connus, exemplaires ≥ 1 ; les objets de départ ne se perdent jamais.
  const inventory: Record<string, number> = {};
  if (isDict(src.inventory)) {
    for (const [itemId, n] of Object.entries(src.inventory)) {
      const count = toCount(n);
      if (!known(content.items, itemId) || count < 1) {
        repairs.push(`objet ${itemId} retiré de l'inventaire (inconnu ou nombre invalide)`);
        continue;
      }
      if (count !== n) repairs.push(`objet ${itemId} : nombre d'exemplaires corrigé`);
      inventory[itemId] = count;
    }
  } else if (readable) {
    repairs.push("inventaire illisible : objets de départ rendus");
  }
  for (const [itemId, needed] of Object.entries(startingInventory(content))) {
    if ((lookup(inventory, itemId) ?? 0) >= needed) continue;
    if (isDict(src.inventory)) repairs.push(`objet de départ ${itemId} rendu`);
    inventory[itemId] = needed;
  }

  // --- Héros : exactement ceux du contenu (un héros ajouté par une mise à jour apparaît tout seul)
  const srcHeroes: Dict = isDict(src.heroes) ? src.heroes : {};
  const heroes: Record<string, HeroState> = {};
  /** Exemplaires déjà portés, pour ne jamais équiper plus d'exemplaires que l'équipe n'en possède. */
  const worn = new Map<string, number>();
  for (const heroId of Object.keys(content.heroes)) {
    const h = lookup(srcHeroes, heroId);
    if (!isDict(h)) {
      // Héros recréé comme dans une partie neuve (jamais blessé : heure de référence 0) ; son équipement
      // de départ passe par les mêmes contrôles que celui des autres.
      const fresh = newHero(content, heroId, 0);
      heroes[heroId] = sanitizeHero(content, heroId, { ...fresh }, inventory, worn, now, []);
      if (readable) repairs.push(`héros ${heroId} recréé`);
      continue;
    }
    heroes[heroId] = sanitizeHero(content, heroId, h, inventory, worn, now, repairs);
  }
  for (const heroId of Object.keys(srcHeroes)) {
    if (!known(content.heroes, heroId)) repairs.push(`héros inconnu ${heroId} retiré`);
  }

  // --- Consommables : ids connus, stock ≥ 1
  const consumables: Record<string, number> = {};
  if (isDict(src.consumables)) {
    for (const [consumableId, n] of Object.entries(src.consumables)) {
      const count = toCount(n);
      if (!known(content.consumables, consumableId) || count < 1) {
        repairs.push(`consommable ${consumableId} retiré (inconnu ou nombre invalide)`);
        continue;
      }
      if (count !== n) repairs.push(`consommable ${consumableId} : stock corrigé`);
      consumables[consumableId] = count;
    }
  } else if (readable && src.consumables !== undefined) {
    repairs.push("consommables illisibles retirés");
  }

  // --- Limites de bataillons : une par type du contenu, entre la limite de départ et la limite maximale
  const troopCaps: Record<string, number> = {};
  const srcCaps: Dict = isDict(src.troopCaps) ? src.troopCaps : {};
  if (readable && src.troopCaps !== undefined && !isDict(src.troopCaps)) repairs.push("limites de bataillons illisibles : limites de départ");
  for (const type of Object.values(content.troopTypes)) {
    const saved = lookup(srcCaps, type.id);
    const cap = isFiniteNumber(saved) ? Math.min(type.maxCap, Math.max(type.startCap, Math.floor(saved))) : type.startCap;
    if (saved !== undefined && cap !== saved) repairs.push(`limite de ${type.id} corrigée`);
    troopCaps[type.id] = cap;
  }
  for (const typeId of Object.keys(srcCaps)) {
    if (!known(content.troopTypes, typeId)) repairs.push(`limite du type inconnu ${typeId} retirée`);
  }

  // --- Bataillons : id « t<n> » unique, type connu, effectif de 1 à l'effectif complet, niveau borné ;
  //     jamais plus que la limite maximale du type ni que le total permis.
  const troops: TroopState[] = [];
  const troopIds = new Set<string>();
  const perType = new Map<string, number>();
  const maxTroops = Math.max(0, Math.floor(content.rules.maxTroopsTotal));
  const troopMaxLevel = Math.max(1, Math.floor(content.rules.troopMaxLevel));
  if (readable && src.troops !== undefined && !Array.isArray(src.troops)) repairs.push("liste de bataillons illisible retirée");
  for (const t of Array.isArray(src.troops) ? src.troops : []) {
    const type = isDict(t) ? known(content.troopTypes, t.typeId) : undefined;
    if (!isDict(t) || typeof t.id !== "string" || troopSeq(t.id) < 1 || troopSeq(t.id) > MAX_SANE_NUMBER || !type) {
      repairs.push("bataillon illisible retiré");
      continue;
    }
    const count = Math.min(type.size, toCount(t.count));
    if (troopIds.has(t.id) || count < 1) {
      repairs.push(`bataillon ${t.id} retiré (doublon ou effectif nul)`);
      continue;
    }
    const ofType = perType.get(type.id) ?? 0;
    if (ofType >= type.maxCap || troops.length >= maxTroops) {
      repairs.push(`bataillon ${t.id} retiré (au-delà de la limite)`);
      continue;
    }
    const base: TroopState = { id: t.id, typeId: type.id, count, level: Math.min(troopMaxLevel, toCount(t.level, 1)), xp: toCount(t.xp) };
    const troop = addTroopXp(content, base, 0);
    if (troop.count !== t.count || troop.level !== t.level || troop.xp !== t.xp) repairs.push(`bataillon ${t.id} : effectif/niveau/xp corrigés`);
    troops.push(troop);
    troopIds.add(t.id);
    perType.set(type.id, ofType + 1);
    // Plus de bataillons que la limite sauvegardée (mais pas plus que le maximum) : c'est la limite qu'on relève.
    if (ofType + 1 > troopCaps[type.id]) {
      troopCaps[type.id] = ofType + 1;
      repairs.push(`limite de ${type.id} relevée à ${ofType + 1}`);
    }
  }

  // --- Compteurs : missions connues, entiers >= 0
  const stats: Record<string, MissionStats> = {};
  if (isDict(src.stats)) {
    for (const [missionId, s] of Object.entries(src.stats)) {
      if (!known(content.missions, missionId) || !isDict(s)) {
        repairs.push(`compteur ${missionId} retiré`);
        continue;
      }
      const clean = { successes: toCount(s.successes), failures: toCount(s.failures), declines: toCount(s.declines) };
      if (clean.successes !== s.successes || clean.failures !== s.failures || clean.declines !== s.declines) {
        repairs.push(`compteur ${missionId} corrigé`);
      }
      stats[missionId] = clean;
    }
  } else if (src.stats !== undefined) {
    repairs.push("compteurs illisibles retirés");
  }

  // --- Instances actives : mission et chef connus, un héros = une instance, un bataillon = une instance, ids uniques
  const missions: MissionInstance[] = [];
  /** Instances dont l'id « i<n> » est trop grand pour être suivi par le compteur : renumérotées plus bas. */
  const oversized = new Set<MissionInstance>();
  const seenIds = new Set<string>();
  const busyHeroes = new Set<string>();
  const busyTroops = new Set<string>();
  const uniqueInFlight = new Set<string>();
  const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((v): v is string => typeof v === "string") : []);
  if (src.missions !== undefined && !Array.isArray(src.missions)) repairs.push("liste d'instances illisible retirée");
  for (const m of Array.isArray(src.missions) ? src.missions : []) {
    if (!isDict(m) || typeof m.id !== "string" || m.id === "") {
      repairs.push("instance illisible retirée");
      continue;
    }
    if (m.status === "collected") continue; // reliquat v1 : simplement élagué
    const mission = known(content.missions, m.missionId);
    // Chef : `heroId`, ou à défaut le premier de la liste.
    const listed = strings(m.heroIds);
    const heroId = typeof m.heroId === "string" ? m.heroId : (listed[0] ?? "");
    if (!mission || !lookup(heroes, heroId) || typeof m.willSucceed !== "boolean") {
      repairs.push(`instance ${m.id} retirée (mission, héros ou issue invalide)`);
      continue;
    }
    if (seenIds.has(m.id) || busyHeroes.has(heroId) || uniqueInFlight.has(mission.id)) {
      repairs.push(`instance ${m.id} retirée (doublon)`);
      continue;
    }
    // Équipe : le chef d'abord, puis les équipiers connus, libres, sans doublon, dans la limite des emplacements.
    const heroSlots = Math.max(1, toCount(mission.heroSlots, 1));
    const heroIds: string[] = [heroId];
    for (const id of listed) {
      if (id === heroId) continue;
      if (heroIds.includes(id) || !lookup(heroes, id) || busyHeroes.has(id) || heroIds.length >= heroSlots) {
        repairs.push(`instance ${m.id} : équipier ${id} retiré`);
        continue;
      }
      heroIds.push(id);
    }
    if (!Array.isArray(m.heroIds) || listed[0] !== heroId) repairs.push(`instance ${m.id} : équipe reconstituée autour de ${heroId}`);
    if (mission.requiredHeroId !== undefined && !heroIds.includes(mission.requiredHeroId)) {
      repairs.push(`instance ${m.id} retirée (héros non autorisé)`);
      continue;
    }
    if (!isRepeatable(mission) && (stats[mission.id]?.successes ?? 0) > 0) {
      repairs.push(`instance ${m.id} retirée (mission d'histoire déjà réussie)`);
      continue;
    }
    if (!isRepeatable(mission)) uniqueInFlight.add(mission.id);
    const instanceTroops: string[] = [];
    for (const id of strings(m.troopIds)) {
      if (instanceTroops.includes(id) || !troopIds.has(id) || busyTroops.has(id) || instanceTroops.length >= toCount(mission.troopSlots)) {
        repairs.push(`instance ${m.id} : bataillon ${id} retiré`);
        continue;
      }
      instanceTroops.push(id);
    }
    const consumableIds: string[] = [];
    for (const id of strings(m.consumableIds)) {
      if (consumableIds.includes(id) || !known(content.consumables, id) || consumableIds.length >= toCount(mission.consumableSlots)) {
        repairs.push(`instance ${m.id} : consommable ${id} retiré`);
        continue;
      }
      consumableIds.push(id);
    }
    if (!Array.isArray(m.troopIds) || !Array.isArray(m.consumableIds)) repairs.push(`instance ${m.id} : listes de l'équipe recréées`);
    let optionId: string | null = null;
    if (m.optionId !== null && m.optionId !== undefined) {
      const option = typeof m.optionId === "string" ? findOption(mission, m.optionId) : undefined;
      if (option && !option.decline) optionId = option.id;
      else repairs.push(`instance ${m.id} : option invalide retirée`);
    }
    const timesOk =
      isTimestamp(m.startTime) && isTimestamp(m.endTime) && m.endTime >= m.startTime && (m.status === "in_progress" || m.status === "ready");
    if (!timesOk) repairs.push(`instance ${m.id} : horaires ou statut invalides, rendue prête`);
    // Horaires illisibles : on ne bloque pas le joueur, le résultat est disponible tout de suite.
    const startTime = timesOk ? (m.startTime as number) : now;
    let endTime = timesOk ? (m.endTime as number) : now;
    const status: MissionInstance["status"] = timesOk ? (m.status as MissionInstance["status"]) : "ready";
    // Une instance en cours ne dure jamais plus que sa mission (un consommable ne peut que la raccourcir) :
    // avec le recalage d'horloge (startTime ≤ now), l'attente restante ne peut donc pas dépasser la durée prévue.
    if (status === "in_progress" && endTime - startTime > missionDurationMs(mission)) {
      endTime = startTime + missionDurationMs(mission);
      repairs.push(`instance ${m.id} : durée ramenée à celle de la mission`);
    }
    const instance: MissionInstance = {
      id: m.id,
      missionId: mission.id,
      heroId,
      heroIds,
      troopIds: instanceTroops,
      consumableIds,
      optionId,
      startTime,
      endTime,
      status,
      willSucceed: m.willSucceed,
    };
    missions.push(instance);
    if (instanceSeq(m.id) > MAX_SANE_NUMBER) oversized.add(instance);
    seenIds.add(m.id);
    for (const id of heroIds) busyHeroes.add(id);
    for (const id of instanceTroops) busyTroops.add(id);
  }

  // --- Drapeaux : uniquement ce que le contenu sait écrire (clé ET valeur d'un effet setFlag).
  //     Leur nombre est donc borné par le contenu, quelle que soit la sauvegarde lue.
  const writable = writableFlags(content);
  const flags: Record<string, string> = {};
  if (isDict(src.flags)) {
    let dropped = 0;
    for (const [key, value] of Object.entries(src.flags)) {
      if (typeof value === "string" && writable.get(key)?.has(value)) flags[key] = value;
      else if ((dropped += 1) <= MAX_REPAIRS_PER_LIST) repairs.push(`drapeau ${key} retiré`);
    }
    if (dropped > MAX_REPAIRS_PER_LIST) repairs.push(`${dropped - MAX_REPAIRS_PER_LIST} autres drapeaux retirés`);
  } else if (src.flags !== undefined) {
    repairs.push("drapeaux illisibles retirés");
  }

  // --- Journal : entrées bien formées sur des missions connues, borné
  const journal: JournalEntry[] = [];
  if (src.journal !== undefined && !Array.isArray(src.journal)) repairs.push("journal illisible retiré");
  for (const e of Array.isArray(src.journal) ? src.journal : []) {
    if (
      !isDict(e) ||
      !known(content.missions, e.missionId) ||
      (e.outcome !== "success" && e.outcome !== "failure" && e.outcome !== "declined")
    ) {
      repairs.push("entrée de journal illisible retirée");
      continue;
    }
    journal.push({
      at: isTimestamp(e.at) ? e.at : now,
      missionId: e.missionId as string,
      heroId: known(content.heroes, e.heroId) ? (e.heroId as string) : null,
      optionId: typeof e.optionId === "string" ? e.optionId : null,
      outcome: e.outcome,
    });
  }

  // --- Compteur d'identifiants : strictement au-dessus de tout id « i<n> » existant.
  //     Un id au-delà du plafond est renuméroté : sinon le compteur atteindrait la zone où n + 1 === n
  //     (2^53) et deux lancements recevraient le même id.
  let nextInstanceSeq = toCount(src.nextInstanceSeq, 1);
  for (const m of missions) {
    const seq = instanceSeq(m.id);
    if (seq <= MAX_SANE_NUMBER) nextInstanceSeq = Math.max(nextInstanceSeq, seq + 1);
  }
  const renumbered = missions.map((m) => {
    if (!oversized.has(m)) return m;
    const id = `i${nextInstanceSeq}`;
    nextInstanceSeq += 1;
    repairs.push(`instance ${m.id} renumérotée ${id}`);
    return { ...m, id };
  });

  // --- Compteur de bataillons : strictement au-dessus de tout id « t<n> » existant.
  let nextTroopSeq = toCount(src.nextTroopSeq, 1);
  for (const t of troops) nextTroopSeq = Math.max(nextTroopSeq, troopSeq(t.id) + 1);

  const cappedJournal = capJournal(content, journal);
  if (cappedJournal.length < journal.length) repairs.push(`journal ramené à ${cappedJournal.length} entrées`);

  return {
    state: {
      heroes,
      missions: renumbered,
      stats,
      flags,
      journal: cappedJournal,
      nextInstanceSeq,
      gold,
      inventory,
      consumables,
      troops,
      troopCaps,
      nextTroopSeq,
    },
    repairs,
  };
}

/** Nombre maximal de lignes de réparation écrites pour une même liste (le reste est compté en une ligne). */
const MAX_REPAIRS_PER_LIST = 20;

/** Numéro d'un id « i<n> » ; -1 pour toute autre forme d'id (ancien format v1, par exemple). */
function instanceSeq(id: string): number {
  const match = /^i(\d+)$/.exec(id);
  return match ? Number(match[1]) : -1;
}

/** Numéro d'un id de bataillon « t<n> » ; -1 pour toute autre forme d'id. */
function troopSeq(id: string): number {
  const match = /^t(\d+)$/.exec(id);
  return match ? Number(match[1]) : -1;
}

/** Drapeaux que le contenu sait poser : clé -> valeurs écrites par un effet setFlag (mission ou option). */
function writableFlags(content: GameContent): Map<string, Set<string>> {
  const writable = new Map<string, Set<string>>();
  const record = (effects: Effect[] | undefined) => {
    for (const effect of effects ?? []) {
      if (effect.type !== "setFlag") continue;
      const values = writable.get(effect.key) ?? new Set<string>();
      values.add(effect.value);
      writable.set(effect.key, values);
    }
  };
  for (const mission of Object.values(content.missions)) {
    record(mission.onSuccess);
    for (const option of mission.choice?.options ?? []) record(option.effects);
  }
  return writable;
}

/**
 * Assainit un héros. `inventory` : inventaire commun déjà assaini ; `worn` : exemplaires déjà portés
 * par les héros précédents (mis à jour ici), pour ne jamais porter plus que ce que l'équipe possède.
 */
function sanitizeHero(
  content: GameContent,
  heroId: string,
  h: Dict,
  inventory: Record<string, number>,
  worn: Map<string, number>,
  now: number,
  repairs: string[]
): HeroState {
  // Équipement : objet connu, dans SON emplacement, permis à ce héros, et un exemplaire encore libre ; sinon on déséquipe
  const equipped: Partial<Record<EquipmentSlot, ItemId>> = {};
  const srcEquipped: Dict = isDict(h.equipped) ? h.equipped : {};
  for (const slot of EQUIPMENT_SLOTS) {
    const itemId = srcEquipped[slot];
    if (itemId === undefined || itemId === null) continue;
    const item = lookup(content.items, itemId);
    const used = typeof itemId === "string" ? (worn.get(itemId) ?? 0) : 0;
    if (typeof itemId === "string" && item && item.slot === slot && canHeroUse(content, heroId, itemId) && used < (lookup(inventory, itemId) ?? 0)) {
      equipped[slot] = itemId;
      worn.set(itemId, used + 1);
    } else {
      repairs.push(`${heroId} : emplacement ${slot} vidé (${String(itemId)} invalide)`);
    }
  }
  // Points de vie : entier de 0 au maximum du héros ; heure de référence lisible, sinon maintenant
  const maxHp = heroMaxHp(content, heroId);
  const hp = isFiniteNumber(h.hp) ? Math.min(maxHp, Math.max(0, Math.floor(h.hp))) : maxHp;
  const hpAt = isTimestamp(h.hpAt) ? h.hpAt : now;
  if (hp !== h.hp || hpAt !== h.hpAt) repairs.push(`${heroId} : points de vie corrigés`);
  // Niveau / XP : entiers bornés (niveau ≤ maxLevel), puis XP excédentaire convertie en niveaux
  const maxLevel = Math.max(1, Math.floor(content.rules.maxLevel));
  const base: HeroState = { level: Math.min(maxLevel, toCount(h.level, 1)), xp: toCount(h.xp), equipped, hp, hpAt };
  const hero = addXp(content, base, 0).hero;
  if (hero.level !== h.level || hero.xp !== h.xp) repairs.push(`${heroId} : niveau/xp corrigés`);
  return hero;
}
