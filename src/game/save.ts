// Sauvegarde : format v2 versionné, migration v1 -> v2, assainissement défensif.
// Chaîne de chargement (pure, ne lève jamais) :
//   texte -> JSON.parse -> migration (selon version) -> sanitizeState -> reconcileClock -> tickMissions
import { reconcileClock } from "./clock";
import { applyEffects } from "./conditions";
import { lookup } from "./lookup";
import { capJournal, missionDurationMs, tickMissions } from "./missions";
import { addXp } from "./progression";
import { findOption, isRepeatable } from "./story";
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
} from "./types";

export const SAVE_VERSION = 2;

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

/** État d'une partie neuve, construit à partir du contenu. */
export function newGame(content: GameContent): GameState {
  const heroes: Record<string, HeroState> = {};
  for (const def of Object.values(content.heroes)) heroes[def.id] = newHero(content, def.id);
  return { heroes, missions: [], stats: {}, flags: {}, journal: [], nextInstanceSeq: 1 };
}

function newHero(content: GameContent, heroId: string): HeroState {
  const def = content.heroes[heroId];
  return {
    level: 1,
    xp: 0,
    gold: def.startingGold,
    inventory: [...def.startingItems],
    equipped: { ...def.startingEquipment },
  };
}

/** Texte à écrire dans le stockage. */
export function serializeSave(state: GameState, now: number): string {
  const file: SaveFile = { version: SAVE_VERSION, savedAt: now, state };
  return JSON.stringify(file);
}

export type SaveOrigin = "new" | "v2" | "v1" | "corrupt";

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
  if (parsed.version === SAVE_VERSION && isDict(parsed.state)) {
    candidate = parsed.state;
    origin = "v2";
    // Heure d'écriture absurde (négative ou démesurée) : ignorée, comme si elle était inconnue.
    lastSeenAt = isTimestamp(parsed.savedAt) && parsed.savedAt >= 0 ? parsed.savedAt : null;
  } else if (parsed.version === undefined && (isDict(parsed.heroes) || Array.isArray(parsed.missions))) {
    // v1 : pas de champ `version`. Une forme partielle (héros ou missions seuls) est migrée au mieux.
    candidate = migrateV1(content, parsed);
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
  let flagsState: GameState = { heroes: {}, missions: [], stats: {}, flags: {}, journal: [], nextInstanceSeq: 1 };
  const bump = (missionId: string, field: keyof MissionStats) => {
    const s = stats[missionId] ?? { successes: 0, failures: 0, declines: 0 };
    stats[missionId] = { ...s, [field]: s[field] + 1 };
  };
  const flagsOnly = (effects: Effect[] | undefined) => (effects ?? []).filter((e) => e.type === "setFlag");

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
      flagsState = applyEffects(flagsState, flagsOnly(mission.onSuccess), null);
      flagsState = applyEffects(flagsState, flagsOnly(findOption(mission, optionId)?.effects), null);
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

  return { heroes, missions, stats, flags: flagsState.flags, journal, nextInstanceSeq: 1 };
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
  if (!isDict(candidate)) repairs.push("état absent : partie neuve");
  const known = lookup;

  // --- Héros : exactement ceux du contenu (un héros ajouté par une mise à jour apparaît tout seul)
  const srcHeroes: Dict = isDict(src.heroes) ? src.heroes : {};
  const heroes: Record<string, HeroState> = {};
  for (const heroId of Object.keys(content.heroes)) {
    const h = lookup(srcHeroes, heroId);
    if (!isDict(h)) {
      heroes[heroId] = newHero(content, heroId);
      if (isDict(candidate)) repairs.push(`héros ${heroId} recréé`);
      continue;
    }
    heroes[heroId] = sanitizeHero(content, heroId, h, repairs);
  }
  for (const heroId of Object.keys(srcHeroes)) {
    if (!known(content.heroes, heroId)) repairs.push(`héros inconnu ${heroId} retiré`);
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

  // --- Instances actives : mission et héros connus, un héros = une instance, ids uniques
  const missions: MissionInstance[] = [];
  /** Instances dont l'id « i<n> » est trop grand pour être suivi par le compteur : renumérotées plus bas. */
  const oversized = new Set<MissionInstance>();
  const seenIds = new Set<string>();
  const busyHeroes = new Set<string>();
  const uniqueInFlight = new Set<string>();
  if (src.missions !== undefined && !Array.isArray(src.missions)) repairs.push("liste d'instances illisible retirée");
  for (const m of Array.isArray(src.missions) ? src.missions : []) {
    if (!isDict(m) || typeof m.id !== "string" || m.id === "") {
      repairs.push("instance illisible retirée");
      continue;
    }
    if (m.status === "collected") continue; // reliquat v1 : simplement élagué
    const mission = known(content.missions, m.missionId);
    const heroId = typeof m.heroId === "string" ? m.heroId : "";
    if (!mission || !lookup(heroes, heroId) || typeof m.willSucceed !== "boolean") {
      repairs.push(`instance ${m.id} retirée (mission, héros ou issue invalide)`);
      continue;
    }
    if (mission.requiredHeroId !== undefined && mission.requiredHeroId !== heroId) {
      repairs.push(`instance ${m.id} retirée (héros non autorisé)`);
      continue;
    }
    if (!isRepeatable(mission) && (stats[mission.id]?.successes ?? 0) > 0) {
      repairs.push(`instance ${m.id} retirée (mission d'histoire déjà réussie)`);
      continue;
    }
    if (seenIds.has(m.id) || busyHeroes.has(heroId) || uniqueInFlight.has(mission.id)) {
      repairs.push(`instance ${m.id} retirée (doublon)`);
      continue;
    }
    if (!isRepeatable(mission)) uniqueInFlight.add(mission.id);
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
    // Une instance en cours ne dure jamais plus que sa mission : avec le recalage d'horloge
    // (startTime ≤ now), l'attente restante ne peut donc pas dépasser la durée prévue.
    if (status === "in_progress" && endTime - startTime > missionDurationMs(mission)) {
      endTime = startTime + missionDurationMs(mission);
      repairs.push(`instance ${m.id} : durée ramenée à celle de la mission`);
    }
    const instance: MissionInstance = { id: m.id, missionId: mission.id, heroId, optionId, startTime, endTime, status, willSucceed: m.willSucceed };
    missions.push(instance);
    if (instanceSeq(m.id) > MAX_SANE_NUMBER) oversized.add(instance);
    seenIds.add(m.id);
    busyHeroes.add(heroId);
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

  const cappedJournal = capJournal(content, journal);
  if (cappedJournal.length < journal.length) repairs.push(`journal ramené à ${cappedJournal.length} entrées`);

  return {
    state: { heroes, missions: renumbered, stats, flags, journal: cappedJournal, nextInstanceSeq },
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

function sanitizeHero(content: GameContent, heroId: string, h: Dict, repairs: string[]): HeroState {
  // Inventaire : ids connus, sans doublon, ordre conservé
  const inventory: ItemId[] = [];
  for (const itemId of Array.isArray(h.inventory) ? h.inventory : []) {
    if (typeof itemId === "string" && lookup(content.items, itemId) && !inventory.includes(itemId)) {
      inventory.push(itemId);
    } else {
      repairs.push(`${heroId} : objet ${String(itemId)} retiré de l'inventaire (inconnu ou doublon)`);
    }
  }
  // Équipement : l'objet doit être connu, possédé, et dans SON emplacement ; sinon on déséquipe
  const equipped: Partial<Record<EquipmentSlot, ItemId>> = {};
  const srcEquipped: Dict = isDict(h.equipped) ? h.equipped : {};
  for (const slot of EQUIPMENT_SLOTS) {
    const itemId = srcEquipped[slot];
    if (itemId === undefined || itemId === null) continue;
    if (typeof itemId === "string" && inventory.includes(itemId) && content.items[itemId].slot === slot) {
      equipped[slot] = itemId;
    } else {
      repairs.push(`${heroId} : emplacement ${slot} vidé (${String(itemId)} invalide)`);
    }
  }
  // Niveau / XP / or : entiers bornés (niveau ≤ maxLevel), puis XP excédentaire convertie en niveaux
  const maxLevel = Math.max(1, Math.floor(content.rules.maxLevel));
  const base: HeroState = {
    level: Math.min(maxLevel, toCount(h.level, 1)),
    xp: toCount(h.xp),
    gold: toCount(h.gold),
    inventory,
    equipped,
  };
  const hero = addXp(content, base, 0).hero;
  if (hero.level !== h.level || hero.xp !== h.xp || hero.gold !== h.gold) repairs.push(`${heroId} : niveau/xp/or corrigés`);
  return hero;
}
