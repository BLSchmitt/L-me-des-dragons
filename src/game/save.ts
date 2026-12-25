// Sauvegarde : format v4 versionné, assainissement défensif.
// Les formats v1 à v3 (trois héros dès le départ, missions toutes rejouables) ne sont pas repris : la partie
// recommence au choix du personnage. L'ancienne sauvegarde reste intacte sous son ancienne clé.
// Chaîne de chargement (pure, ne lève jamais) :
//   texte -> JSON.parse -> sanitizeState -> reconcileClock -> tickMissions
import { reconcileClock } from "./clock";
import { lookup } from "./lookup";
import { capJournal, missionDurationMs, tickMissions } from "./missions";
import { encounterMission, newHero, startingHeroes, startingInventory, writableFlags } from "./companions";
import { CHEAT_FLAG, START_FLAG, encounterFlag } from "./conditions";
import { addXp, canHeroUse, heroMaxHp } from "./progression";
import { isPotion, potionMs } from "./remedies";
import { effectiveMission, findOption, isRepeatable } from "./story";
import { addTroopXp, troopLegacy, veteranUnit } from "./troops";
import {
  EQUIPMENT_SLOTS,
  EquipmentSlot,
  GameContent,
  GameState,
  HeroState,
  ItemId,
  JournalEntry,
  MissionInstance,
  MissionStats,
  Remedy,
  STATS,
  SaveFile,
  Stat,
  TroopState,
} from "./types";

export const SAVE_VERSION = 4;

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

/** Limites de départ du nombre de bataillons, pour chaque type du contenu. */
export function startingTroopCaps(content: GameContent): Record<string, number> {
  const caps: Record<string, number> = {};
  for (const type of Object.values(content.troopTypes)) caps[type.id] = type.startCap;
  return caps;
}

/**
 * État d'une partie neuve : le premier héros jouable au départ (à confirmer par `chooseStart`), l'or commun,
 * aucun bataillon, aucun consommable.
 */
export function newGame(content: GameContent): GameState {
  const heroes: Record<string, HeroState> = {};
  for (const def of startingHeroes(content).slice(0, 1)) heroes[def.id] = newHero(content, def.id, 0);
  return {
    heroes,
    missions: [],
    stats: {},
    flags: {},
    journal: [],
    nextInstanceSeq: 1,
    gold: toCount(content.rules.startingGold),
    inventory: startingInventory(content, Object.keys(heroes)),
    consumables: {},
    troops: [],
    troopCaps: startingTroopCaps(content),
    nextTroopSeq: 1,
  };
}

/** Texte à écrire dans le stockage. */
export function serializeSave(state: GameState, now: number): string {
  const file: SaveFile = { version: SAVE_VERSION, savedAt: now, state };
  return JSON.stringify(file);
}

export type SaveOrigin = "new" | "v4" | "corrupt";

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
    origin = "v4";
    lastSeenAt = savedAt;
  } else {
    return { state: newGame(content), origin: "corrupt", repairs: ["version inconnue"] };
  }

  const { state, repairs } = sanitizeState(content, candidate, now);
  return { state: tickMissions(reconcileClock(state, lastSeenAt, now), now), origin, repairs };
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
  const srcHeroes: Dict = isDict(src.heroes) ? src.heroes : {};
  // Un compagnon accueilli l'est pour toujours : si sa fiche manque ou est illisible, il est recréé (la
  // réparation notée ci-dessous déclenche la copie de secours de la sauvegarde). Un vétéran n'a pas de
  // rencontre : sa fiche, même illisible, est la seule trace de son arrivée, et suffit.
  const srcFlags: Dict = isDict(src.flags) ? src.flags : {};
  const welcomed = (id: string) =>
    encounterMission(content, id)?.encounter.options.some((o) => o.recruits && o.id === lookup(srcFlags, encounterFlag(id))) ?? false;
  let heroIds = Object.keys(content.heroes).filter(
    (id) => isDict(lookup(srcHeroes, id)) || welcomed(id) || (lookup(srcHeroes, id) !== undefined && veteranUnit(content, id) !== undefined)
  );
  if (heroIds.length === 0) {
    heroIds = startingHeroes(content).slice(0, 1).map((h) => h.id);
    if (readable) repairs.push("équipe vide : héros de départ rendu");
  }
  // Le personnage de départ est toujours dans l'équipe : sans lui, l'histoire resterait verrouillée.
  const starters = startingHeroes(content).map((h) => h.id);
  if (starters.length > 0 && !heroIds.some((id) => starters.includes(id))) {
    heroIds = [starters.find((id) => id === lookup(srcFlags, START_FLAG)) ?? starters[0], ...heroIds];
  }
  for (const [itemId, needed] of Object.entries(startingInventory(content, heroIds))) {
    if ((lookup(inventory, itemId) ?? 0) >= needed) continue;
    if (isDict(src.inventory)) repairs.push(`objet de départ ${itemId} rendu`);
    inventory[itemId] = needed;
  }

  // --- Héros : ceux de la sauvegarde que le contenu connaît (au moins le héros de départ)
  const heroes: Record<string, HeroState> = {};
  /** Exemplaires déjà portés, pour ne jamais équiper plus d'exemplaires que l'équipe n'en possède. */
  const worn = new Map<string, number>();
  for (const heroId of heroIds) {
    const h = lookup(srcHeroes, heroId);
    if (!isDict(h)) {
      // Héros recréé comme dans une partie neuve (jamais blessé : heure de référence 0) ; son équipement
      // de départ passe par les mêmes contrôles que celui des autres. Un vétéran retrouve l'héritage de son unité.
      const unit = veteranUnit(content, heroId);
      const level = unit ? content.rules.veteranMinLevel : (encounterMission(content, heroId)?.encounter.level ?? 1);
      const fresh: HeroState = { ...newHero(content, heroId, 0, level), ...(unit && { legacy: troopLegacy(content, unit) }) };
      if (readable) repairs.push(`héros ${heroId} : fiche illisible, recréé`);
      heroes[heroId] = sanitizeHero(content, heroId, { ...fresh }, inventory, worn, now, []);
      continue;
    }
    heroes[heroId] = sanitizeHero(content, heroId, h, inventory, worn, now, repairs);
  }
  for (const heroId of Object.keys(srcHeroes)) {
    if (!known(content.heroes, heroId)) repairs.push(`héros inconnu ${heroId} retiré`);
    else if (!lookup(heroes, heroId)) repairs.push(`héros ${heroId} : fiche illisible, retiré`);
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
    const deeds = sanitizeDeeds(t.deeds);
    if (t.deeds !== undefined && !sameDeeds(t.deeds, deeds)) repairs.push(`bataillon ${t.id} : vécu corrigé`);
    if (base.count !== t.count || base.level !== t.level || base.xp !== t.xp) repairs.push(`bataillon ${t.id} : effectif/niveau/xp corrigés`);
    // Des paliers plus bas qu'à l'écriture (mise à jour du jeu) : l'XP devient des niveaux. Rien n'est abîmé, rien n'est noté.
    troops.push(addTroopXp(content, deeds ? { ...base, deeds } : base, 0));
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
  const cheating = isDict(src.flags) && src.flags[CHEAT_FLAG] === "1";
  const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((v): v is string => typeof v === "string") : []);
  if (src.missions !== undefined && !Array.isArray(src.missions)) repairs.push("liste d'instances illisible retirée");
  for (const m of Array.isArray(src.missions) ? src.missions : []) {
    if (!isDict(m) || typeof m.id !== "string" || m.id === "") {
      repairs.push("instance illisible retirée");
      continue;
    }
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
    if (!cheating && !isRepeatable(mission) && (stats[mission.id]?.successes ?? 0) > 0) {
      repairs.push(`instance ${m.id} retirée (mission unique déjà réussie)`);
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
    if (status === "in_progress" && endTime - startTime > missionDurationMs(effectiveMission(mission, optionId))) {
      endTime = startTime + missionDurationMs(effectiveMission(mission, optionId));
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
    for (const id of heroIds) {
      busyHeroes.add(id);
      // Un héros en route ne boit pas : ses points de vie sont figés jusqu'au retour.
      if (heroes[id].remedy === undefined) continue;
      const { remedy: _potion, ...resting } = heroes[id];
      heroes[id] = resting;
      repairs.push(`${id} : potion retirée (héros en mission)`);
    }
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

  // --- Départ : une partie commencée a forcément un personnage choisi. Sans ce drapeau, le jeu resterait
  //     bloqué sur l'écran de départ, ou refaire le choix effacerait les compagnons.
  const begun =
    missions.length > 0 ||
    journal.length > 0 ||
    Object.values(stats).some((s) => s.successes + s.failures + s.declines > 0) ||
    Object.keys(flags).some((key) => key !== START_FLAG) ||
    Object.keys(heroes).length > 1;
  if (flags[START_FLAG] === undefined && begun) {
    const starter = starters.find((id) => lookup(heroes, id));
    if (starter !== undefined) {
      flags[START_FLAG] = starter;
      repairs.push(`drapeau ${START_FLAG} rétabli (${starter})`);
    }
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

/** Numéro d'un id « i<n> » ; -1 pour toute autre forme d'id . */
function instanceSeq(id: string): number {
  const match = /^i(\d+)$/.exec(id);
  return match ? Number(match[1]) : -1;
}

/** Numéro d'un id de bataillon « t<n> » ; -1 pour toute autre forme d'id. */
function troopSeq(id: string): number {
  const match = /^t(\d+)$/.exec(id);
  return match ? Number(match[1]) : -1;
}

const isStat = (x: unknown): x is Stat => STATS.includes(x as Stat);

/** Vécu d'un bataillon : caractéristiques connues, compteurs ≥ 1. undefined s'il n'y a rien à garder. */
function sanitizeDeeds(value: unknown): TroopState["deeds"] {
  const deeds: Partial<Record<Stat, number>> = {};
  if (isDict(value)) {
    for (const stat of STATS) if (toCount(value[stat]) > 0) deeds[stat] = toCount(value[stat]);
  }
  return Object.keys(deeds).length > 0 ? deeds : undefined;
}

function sameDeeds(saved: unknown, clean: TroopState["deeds"]): boolean {
  const entries = isDict(saved) ? Object.entries(saved) : [];
  return isDict(saved) && entries.length === Object.keys(clean ?? {}).length && entries.every(([key, n]) => isStat(key) && clean?.[key] === n);
}

/**
 * Potion en cours : une potion du contenu, une dose de 1 point au maximum du héros, des heures lisibles, et
 * jamais plus longue que ce que cette potion met à agir (l'attente ne peut donc pas dépasser la durée prévue).
 */
function sanitizeRemedy(content: GameContent, heroId: string, value: unknown): Remedy | undefined {
  if (!isDict(value) || typeof value.consumableId !== "string") return undefined;
  const def = lookup(content.consumables, value.consumableId);
  if (!def || !isPotion(def) || def.effect.type !== "heal" || !isTimestamp(value.from) || !isTimestamp(value.to)) return undefined;
  const hp = Math.min(heroMaxHp(content, heroId), toCount(value.hp));
  if (hp < 1 || value.to <= value.from) return undefined;
  return { consumableId: def.id, hp, from: value.from, to: Math.min(value.to, value.from + potionMs(def.effect.seconds)) };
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
  // Champs ajoutés après la version 4 : absents d'une partie plus ancienne, sans que ce soit une réparation.
  if (h.remedy !== undefined) {
    const remedy = sanitizeRemedy(content, heroId, h.remedy);
    if (remedy) base.remedy = remedy;
    const saved: Dict = isDict(h.remedy) ? h.remedy : {};
    if (!remedy) repairs.push(`${heroId} : potion illisible retirée`);
    else if (remedy.hp !== saved.hp || remedy.to !== saved.to) repairs.push(`${heroId} : potion corrigée`);
  }
  if (h.legacy !== undefined) {
    const saved: Dict = isDict(h.legacy) ? h.legacy : {};
    if (isStat(saved.stat) && lookup(content.heroes, heroId)?.role === "veteran") {
      base.legacy = { stat: saved.stat, points: toCount(saved.points) };
      if (base.legacy.points !== saved.points) repairs.push(`${heroId} : héritage corrigé`);
    } else {
      repairs.push(`${heroId} : héritage illisible retiré`);
    }
  }
  if (base.level !== h.level || base.xp !== h.xp) repairs.push(`${heroId} : niveau/xp corrigés`);
  return addXp(content, base, 0).hero;
}
