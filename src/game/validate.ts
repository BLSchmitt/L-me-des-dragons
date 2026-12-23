// Garde-fous de développement : intégrité du CONTENU, invariants de l'ÉTAT, atteignabilité de l'HISTOIRE.
// Utilisés par les tests. Chaque fonction renvoie une liste de problèmes (vide = OK).
import { applyEffects, evalCondition } from "./conditions";
import { isMaxLevel, xpForLevel } from "./progression";
import { newGame } from "./save";
import { findOption, isRepeatable, missionStatus } from "./story";
import {
  CHRONICLE_CATEGORIES,
  Condition,
  EQUIPMENT_SLOTS,
  Effect,
  GameContent,
  GameState,
  MissionDef,
  MissionId,
  Origin,
} from "./types";

const ID_FORMAT = /^[a-z][a-z0-9_]*$/;
/** Durée maximale d'une mission : 2 heures. */
export const MAX_MISSION_DURATION_SEC = 7200;

function walkCondition(cond: Condition | undefined, visit: (c: Condition) => void): void {
  if (!cond) return;
  visit(cond);
  if (cond.type === "all" || cond.type === "any") cond.of.forEach((c) => walkCondition(c, visit));
  if (cond.type === "not") walkCondition(cond.of, visit);
}

/** Toutes les conditions du contenu, avec le nom de ce qui les porte. */
function allConditions(content: GameContent): [string, Condition | undefined][] {
  return [
    ...Object.values(content.chronicles).map((c): [string, Condition | undefined] => [`chronique ${c.id}`, c.revealedWhen]),
    ...Object.values(content.missions).map((m): [string, Condition | undefined] => [`mission ${m.id}`, m.requires]),
  ];
}

function missionEffects(mission: MissionDef): Effect[] {
  return [...(mission.onSuccess ?? []), ...(mission.choice?.options ?? []).flatMap((o) => o.effects ?? [])];
}

function originProblem(origin: Origin | undefined): string | null {
  if (typeof origin !== "object" || origin === null) return "origine absente";
  if ("livre" in origin) return Number.isInteger(origin.livre) && origin.livre >= 1 ? null : "page du livre invalide";
  if ("invente" in origin) return typeof origin.invente === "string" && origin.invente.trim() !== "" ? null : "raison d'invention vide";
  return "origine illisible";
}

/** Toute référence d'id existe, les chiffres sont sains, les textes obligatoires sont présents. */
export function validateContent(content: GameContent): string[] {
  const problems: string[] = [];
  const check = (ok: boolean, message: string) => {
    if (!ok) problems.push(message);
  };

  // --- Règles d'équilibrage
  const rules = content.rules;
  check(Number.isFinite(rules.powerPerLevel) && rules.powerPerLevel >= 0, "règles : powerPerLevel doit être ≥ 0");
  check(Number.isInteger(rules.maxLevel) && rules.maxLevel >= 1, "règles : maxLevel doit être un entier ≥ 1");
  check(Number.isInteger(rules.xpPerLevel) && rules.xpPerLevel >= 1, "règles : xpPerLevel doit être un entier ≥ 1");
  check(Number.isFinite(rules.failureXpDivisor) && rules.failureXpDivisor >= 1, "règles : failureXpDivisor doit être ≥ 1");
  check(
    Number.isFinite(rules.minChance) && Number.isFinite(rules.maxChance) && rules.minChance >= 0 && rules.maxChance <= 1 && rules.minChance <= rules.maxChance && rules.maxChance > 0,
    "règles : il faut 0 ≤ minChance ≤ maxChance ≤ 1 (et maxChance > 0)"
  );

  const tables: [string, Record<string, { id: string; origin: Origin }>][] = [
    ["héros", content.heroes],
    ["objet", content.items],
    ["chronique", content.chronicles],
    ["mission", content.missions],
  ];
  for (const [label, table] of tables) {
    for (const [key, def] of Object.entries(table)) {
      check(key === def.id, `${label} ${key} : clé ≠ id (${def.id})`);
      check(ID_FORMAT.test(key), `${label} ${key} : id hors format a-z0-9_`);
      const origin = originProblem(def.origin);
      if (origin) problems.push(`${label} ${key} : ${origin}`);
    }
  }
  check(Object.keys(content.heroes).length > 0, "aucun héros");

  for (const hero of Object.values(content.heroes)) {
    check(hero.name.trim() !== "", `héros ${hero.id} : nom vide`);
    check(hero.basePower > 0, `héros ${hero.id} : basePower doit être > 0`);
    check(Number.isInteger(hero.startingGold) && hero.startingGold >= 0, `héros ${hero.id} : or de départ invalide`);
    check(new Set(hero.startingItems).size === hero.startingItems.length, `héros ${hero.id} : objet de départ en double`);
    for (const itemId of hero.startingItems) check(!!content.items[itemId], `héros ${hero.id} : objet de départ inconnu ${itemId}`);
    for (const slot of EQUIPMENT_SLOTS) {
      const itemId = hero.startingEquipment[slot];
      if (itemId === undefined) continue;
      check(hero.startingItems.includes(itemId), `héros ${hero.id} : ${itemId} équipé mais absent des objets de départ`);
      check(content.items[itemId]?.slot === slot, `héros ${hero.id} : ${itemId} équipé dans le mauvais emplacement (${slot})`);
    }
  }
  for (const item of Object.values(content.items)) {
    check(item.name.trim() !== "", `objet ${item.id} : nom vide`);
    check(EQUIPMENT_SLOTS.includes(item.slot), `objet ${item.id} : emplacement inconnu`);
    check(Number.isFinite(item.powerBonus) && item.powerBonus >= 0, `objet ${item.id} : bonus invalide`);
  }
  for (const chronicle of Object.values(content.chronicles)) {
    check(CHRONICLE_CATEGORIES.includes(chronicle.category), `chronique ${chronicle.id} : catégorie inconnue`);
    check(chronicle.title.trim() !== "", `chronique ${chronicle.id} : titre vide`);
    check(chronicle.text.trim() !== "", `chronique ${chronicle.id} : texte vide`);
    if (chronicle.hint !== undefined) check(chronicle.hint.trim() !== "", `chronique ${chronicle.id} : indice vide`);
  }

  // --- Drapeaux : qui écrit quoi. Règle : une clé à plusieurs valeurs n'est écrite que par les options
  //     d'UNE mission d'histoire (issues exclusives) -> un drapeau posé ne change plus jamais de valeur.
  const writers = new Map<string, { value: string; missionId: MissionId; fromOption: boolean }[]>();
  for (const mission of Object.values(content.missions)) {
    const record = (effects: Effect[] | undefined, fromOption: boolean) => {
      for (const effect of effects ?? []) {
        if (effect.type !== "setFlag") continue;
        if (!writers.has(effect.key)) writers.set(effect.key, []);
        writers.get(effect.key)!.push({ value: effect.value, missionId: mission.id, fromOption });
      }
    };
    record(mission.onSuccess, false);
    for (const option of mission.choice?.options ?? []) record(option.effects, true);
  }
  for (const [key, list] of writers) {
    if (new Set(list.map((w) => w.value)).size <= 1) continue;
    const exclusive =
      new Set(list.map((w) => w.missionId)).size === 1 &&
      list.every((w) => w.fromOption) &&
      content.missions[list[0].missionId].kind === "histoire";
    check(exclusive, `drapeau ${key} : plusieurs valeurs possibles hors des options d'une même mission d'histoire`);
  }

  for (const [owner, cond] of allConditions(content)) {
    walkCondition(cond, (c) => {
      if (c.type === "missionSucceeded") {
        check(!!content.missions[c.missionId], `${owner} : condition sur mission inconnue ${c.missionId}`);
        if (c.atLeast !== undefined) {
          check(Number.isInteger(c.atLeast) && c.atLeast >= 1, `${owner} : atLeast doit être un entier ≥ 1`);
          const target = content.missions[c.missionId];
          if (target && !isRepeatable(target)) check(c.atLeast === 1, `${owner} : ${c.missionId} est unique, atLeast > 1 impossible`);
        }
      }
      if (c.type === "heroLevel") {
        check(!!content.heroes[c.heroId], `${owner} : condition sur héros inconnu ${c.heroId}`);
        check(Number.isInteger(c.atLeast) && c.atLeast >= 1, `${owner} : niveau requis invalide`);
        check(c.atLeast <= rules.maxLevel, `${owner} : niveau requis au-dessus du niveau maximum`);
      }
      if (c.type === "flag") {
        const list = writers.get(c.key);
        check(!!list, `${owner} : drapeau ${c.key} lu mais jamais écrit`);
        if (list && c.equals !== undefined) {
          check(list.some((w) => w.value === c.equals), `${owner} : drapeau ${c.key} n'est jamais mis à "${c.equals}"`);
        }
      }
      if ((c.type === "all" || c.type === "any") && c.of.length === 0) problems.push(`${owner} : all/any vide`);
    });
  }

  const stepsOfArcs = content.arcs.flatMap((arc) => arc.missionIds);
  for (const mission of Object.values(content.missions)) {
    const owner = `mission ${mission.id}`;
    check(mission.name.trim() !== "", `${owner} : nom vide`);
    check(mission.kind === "contrat" || mission.kind === "histoire", `${owner} : genre inconnu`);
    if (mission.locationId !== undefined) {
      const place = content.chronicles[mission.locationId];
      check(!!place, `${owner} : lieu inconnu ${mission.locationId}`);
      if (place) check(place.category === "lieu", `${owner} : ${mission.locationId} n'est pas une chronique de catégorie « lieu »`);
    }
    check(Number.isInteger(mission.durationSec) && mission.durationSec > 0, `${owner} : la durée doit être un entier > 0`);
    check(!(mission.durationSec > MAX_MISSION_DURATION_SEC), `${owner} : durée au-dessus de ${MAX_MISSION_DURATION_SEC} s`);
    check(mission.difficulty > 0, `${owner} : difficulté doit être > 0`);
    check(mission.xpReward >= 0 && mission.goldReward >= 0, `${owner} : récompense négative`);
    check(Number.isInteger(mission.xpReward) && Number.isInteger(mission.goldReward), `${owner} : XP et or doivent être des entiers`);
    if (mission.itemReward !== undefined) check(!!content.items[mission.itemReward], `${owner} : objet inconnu ${mission.itemReward}`);
    if (mission.requiredHeroId !== undefined) check(!!content.heroes[mission.requiredHeroId], `${owner} : héros requis inconnu`);
    walkCondition(mission.requires, (c) => {
      if (c.type === "missionSucceeded" && c.missionId === mission.id) problems.push(`${owner} : se requiert elle-même`);
    });
    for (const effect of missionEffects(mission)) {
      if (effect.type === "giveItem") check(!!content.items[effect.itemId], `${owner} : effet giveItem sur objet inconnu ${effect.itemId}`);
      if (effect.type === "giveGold") check(Number.isInteger(effect.amount) && effect.amount > 0, `${owner} : giveGold doit être un entier > 0`);
    }
    if (mission.choice) {
      const ids = mission.choice.options.map((o) => o.id);
      check(mission.choice.prompt.trim() !== "", `${owner} : question du choix vide`);
      check(new Set(ids).size === ids.length, `${owner} : ids d'options en double`);
      check(mission.choice.options.some((o) => !o.decline), `${owner} : aucune option ne lance la mission`);
      check(mission.choice.options.filter((o) => o.decline).length <= 1, `${owner} : plusieurs options de refus`);
      for (const option of mission.choice.options) {
        check(ID_FORMAT.test(option.id), `${owner} / ${option.id} : id hors format`);
        check(option.label.trim() !== "", `${owner} / ${option.id} : libellé vide`);
        if (option.origin !== undefined) {
          const origin = originProblem(option.origin);
          if (origin) problems.push(`${owner} / ${option.id} : ${origin}`);
        }
        if (option.decline) {
          check((option.effects ?? []).length === 0, `${owner} / ${option.id} : un refus n'a aucun effet`);
          check(option.difficultyModifier === undefined, `${owner} / ${option.id} : un refus n'a pas de difficulté`);
        } else {
          check(mission.difficulty + (option.difficultyModifier ?? 0) > 0, `${owner} / ${option.id} : difficulté ≤ 0`);
          // Cadre de la V1 : aucune récompense propre à une option. Une option ne peut que poser un drapeau.
          check((option.effects ?? []).every((e) => e.type === "setFlag"), `${owner} / ${option.id} : une option ne donne ni or ni objet`);
        }
      }
    }
    const inArcs = stepsOfArcs.filter((id) => id === mission.id).length;
    if (mission.kind === "histoire") {
      check(inArcs === 1, `${owner} : une mission d'histoire appartient à exactement un arc`);
      check(!!mission.intro && !!mission.successText && !!mission.failureText, `${owner} : intro / successText / failureText obligatoires`);
    } else {
      check(inArcs === 0, `${owner} : un contrat n'appartient à aucun arc`);
    }
  }

  const arcIds = content.arcs.map((arc) => arc.id);
  check(new Set(arcIds).size === arcIds.length, "ids d'arcs en double");
  for (const arc of content.arcs) {
    check(ID_FORMAT.test(arc.id), `arc ${arc.id} : id hors format a-z0-9_`);
    check(arc.title.trim() !== "", `arc ${arc.id} : titre vide`);
    const origin = originProblem(arc.origin);
    if (origin) problems.push(`arc ${arc.id} : ${origin}`);
    check(!!content.heroes[arc.heroId], `arc ${arc.id} : héros inconnu ${arc.heroId}`);
    check(arc.missionIds.length > 0, `arc ${arc.id} : vide`);
    for (const missionId of arc.missionIds) {
      const mission = content.missions[missionId];
      check(!!mission, `arc ${arc.id} : mission inconnue ${missionId}`);
      if (mission) check(mission.requiredHeroId === arc.heroId, `arc ${arc.id} : ${missionId} doit être réservée à ${arc.heroId}`);
    }
  }
  return problems;
}

/** Invariants que TOUT état en mémoire doit respecter (après chaque action, après chaque chargement). */
export function checkInvariants(content: GameContent, state: GameState): string[] {
  const problems: string[] = [];
  const check = (ok: boolean, message: string) => {
    if (!ok) problems.push(message);
  };
  check(
    Object.keys(state.heroes).sort().join() === Object.keys(content.heroes).sort().join(),
    "I1 : les héros sauvegardés sont exactement ceux du contenu"
  );
  for (const [heroId, hero] of Object.entries(state.heroes)) {
    check(new Set(hero.inventory).size === hero.inventory.length, `I2 : ${heroId} a un objet en double`);
    check(hero.inventory.every((id) => !!content.items[id]), `I2 : ${heroId} possède un objet inconnu`);
    for (const slot of EQUIPMENT_SLOTS) {
      const itemId = hero.equipped[slot];
      if (itemId === undefined) continue;
      check(hero.inventory.includes(itemId), `I3 : ${heroId} équipe ${itemId} sans le posséder`);
      check(content.items[itemId]?.slot === slot, `I3 : ${heroId} équipe ${itemId} dans ${slot}`);
    }
    check(Number.isInteger(hero.level) && hero.level >= 1 && hero.level <= content.rules.maxLevel, `I4 : niveau de ${heroId}`);
    const xpOk = isMaxLevel(content, hero.level) ? hero.xp === 0 : hero.xp < xpForLevel(content, hero.level);
    check(Number.isInteger(hero.xp) && hero.xp >= 0 && xpOk, `I4 : xp de ${heroId}`);
    check(Number.isInteger(hero.gold) && hero.gold >= 0, `I4 : or de ${heroId}`);
  }
  const ids = state.missions.map((m) => m.id);
  const heroIds = state.missions.map((m) => m.heroId);
  check(new Set(ids).size === ids.length, "I5 : ids d'instance uniques");
  check(new Set(heroIds).size === heroIds.length, "I5 : au plus une instance par héros");
  for (const m of state.missions) {
    const mission = content.missions[m.missionId];
    check(!!mission && !!state.heroes[m.heroId], `I6 : instance ${m.id} référence mission/héros inconnus`);
    check(m.status === "in_progress" || m.status === "ready", `I6 : statut de ${m.id}`);
    check(Number.isFinite(m.startTime) && Number.isFinite(m.endTime) && m.endTime >= m.startTime, `I6 : horaires de ${m.id}`);
    if (mission) {
      const option = findOption(mission, m.optionId);
      check(m.optionId === null || (!!option && !option.decline), `I6 : option de ${m.id}`);
      check(mission.requiredHeroId === undefined || mission.requiredHeroId === m.heroId, `I6 : héros non autorisé pour ${m.id}`);
      if (!isRepeatable(mission)) {
        check(state.missions.filter((x) => x.missionId === m.missionId).length === 1, `I7 : mission unique ${m.missionId} lancée deux fois`);
        check((state.stats[m.missionId]?.successes ?? 0) === 0, `I7 : mission unique ${m.missionId} déjà réussie et encore en vol`);
      }
    }
    const seq = /^i(\d+)$/.exec(m.id);
    if (seq) check(Number(seq[1]) < state.nextInstanceSeq, `I8 : nextInstanceSeq ≤ id existant ${m.id}`);
  }
  for (const [missionId, s] of Object.entries(state.stats)) {
    check(!!content.missions[missionId], `I9 : compteur sur mission inconnue ${missionId}`);
    check([s.successes, s.failures, s.declines].every((n) => Number.isInteger(n) && n >= 0), `I9 : compteur de ${missionId}`);
  }
  check(Object.values(state.flags).every((v) => typeof v === "string"), "I10 : drapeaux = texte");
  return problems;
}

/**
 * Explore TOUS les parcours possibles (réussite avec chaque option qui lance la mission) en supposant
 * que les niveaux requis finissent par être atteints. Un refus ne change rien : il n'est pas exploré.
 * Détecte : mission ou chronique jamais débloquée, culs-de-sac (états d'où un arc ne peut plus être terminé).
 * Seules les missions qui PÈSENT sur les conditions sont déroulées (histoire, contrats cités par une
 * condition ou posant un drapeau lu) : l'exploration reste petite même avec beaucoup de contrats.
 */
export function exploreStory(content: GameContent, levelAssumed: number = content.rules.maxLevel): string[] {
  const problems = new Set<string>();
  const seenMissions = new Set<string>();
  const seenChronicles = new Set<string>();

  // Ce que les conditions lisent : nombre de réussites utile par mission, drapeaux lus.
  const successCap = new Map<MissionId, number>();
  const flagsRead = new Set<string>();
  for (const [, cond] of allConditions(content)) {
    walkCondition(cond, (c) => {
      if (c.type === "missionSucceeded") successCap.set(c.missionId, Math.max(successCap.get(c.missionId) ?? 1, c.atLeast ?? 1));
      if (c.type === "flag") flagsRead.add(c.key);
    });
  }
  const matters = (mission: MissionDef) =>
    mission.kind === "histoire" ||
    successCap.has(mission.id) ||
    missionEffects(mission).some((e) => e.type === "setFlag" && flagsRead.has(e.key));

  const start = newGame(content);
  for (const heroId of Object.keys(start.heroes)) start.heroes[heroId] = { ...start.heroes[heroId], level: levelAssumed };

  // Deux états sont équivalents s'ils ont les mêmes réussites utiles et les mêmes drapeaux.
  const keyOf = (s: GameState) =>
    JSON.stringify([
      Object.entries(s.stats).map(([id, st]) => [id, Math.min(st.successes, successCap.get(id) ?? 1)]).sort(),
      Object.entries(s.flags).sort(),
    ]);
  const markSuccess = (s: GameState, missionId: string): GameState => {
    const st = s.stats[missionId] ?? { successes: 0, failures: 0, declines: 0 };
    return { ...s, stats: { ...s.stats, [missionId]: { ...st, successes: st.successes + 1 } } };
  };
  const allArcsDone = (s: GameState) =>
    content.arcs.every((arc) => arc.missionIds.every((id) => missionStatus(content, s, id) === "done"));

  const states = new Map<string, GameState>([[keyOf(start), start]]);
  const parents = new Map<string, Set<string>>();
  const queue: string[] = [keyOf(start)];
  while (queue.length > 0) {
    const key = queue.shift()!;
    const state = states.get(key)!;
    for (const c of Object.values(content.chronicles)) if (evalCondition(c.revealedWhen, state)) seenChronicles.add(c.id);
    for (const mission of Object.values(content.missions)) {
      if (missionStatus(content, state, mission.id) !== "available") continue;
      seenMissions.add(mission.id);
      if (!matters(mission)) continue;
      const hero = mission.requiredHeroId ?? Object.keys(content.heroes)[0];
      const launches = mission.choice ? mission.choice.options.filter((o) => !o.decline) : [undefined];
      for (const option of launches) {
        let next = applyEffects(state, mission.onSuccess, hero);
        next = applyEffects(next, option?.effects, hero);
        next = markSuccess(next, mission.id);
        const nextKey = keyOf(next);
        if (nextKey === key) continue;
        if (!parents.has(nextKey)) parents.set(nextKey, new Set());
        parents.get(nextKey)!.add(key);
        if (!states.has(nextKey)) {
          states.set(nextKey, next);
          queue.push(nextKey);
        }
      }
    }
  }

  // Remontée depuis les états « tous les arcs terminés » : tout état qui n'y mène pas est un cul-de-sac.
  const canFinish = new Set<string>([...states.keys()].filter((k) => allArcsDone(states.get(k)!)));
  const back = [...canFinish];
  while (back.length > 0) {
    for (const parent of parents.get(back.pop()!) ?? []) {
      if (!canFinish.has(parent)) {
        canFinish.add(parent);
        back.push(parent);
      }
    }
  }
  for (const [key, state] of states) {
    if (canFinish.has(key)) continue;
    const stuck = content.arcs.flatMap((arc) => arc.missionIds.find((id) => missionStatus(content, state, id) !== "done") ?? []);
    problems.add(`cul-de-sac : histoire bloquée avant ${stuck.join(", ")} (drapeaux ${JSON.stringify(state.flags)})`);
  }
  for (const id of Object.keys(content.missions)) if (!seenMissions.has(id)) problems.add(`mission ${id} jamais disponible`);
  for (const id of Object.keys(content.chronicles)) if (!seenChronicles.has(id)) problems.add(`chronique ${id} jamais révélée`);
  return [...problems];
}

/** Un élément du contenu, désigné par une référence stable : « heros:pierre », « option:bandits_ravin/front »… */
export interface ContentElement {
  /** heros:<id> | objet:<id> | chronique:<id> | mission:<id> | option:<missionId>/<optionId> | arc:<id> */
  ref: string;
  label: string;
  /** Origine propre de l'élément (undefined pour une option qui hérite de sa mission). */
  origin: Origin | undefined;
}

/** Tous les éléments du contenu qui portent (ou peuvent porter) une origine, dans l'ordre des données. */
export function contentElements(content: GameContent): ContentElement[] {
  const elements: ContentElement[] = [];
  for (const hero of Object.values(content.heroes)) elements.push({ ref: `heros:${hero.id}`, label: `héros ${hero.id} « ${hero.name} »`, origin: hero.origin });
  for (const item of Object.values(content.items)) elements.push({ ref: `objet:${item.id}`, label: `objet ${item.id} « ${item.name} »`, origin: item.origin });
  for (const chronicle of Object.values(content.chronicles)) {
    elements.push({ ref: `chronique:${chronicle.id}`, label: `chronique ${chronicle.id} « ${chronicle.title} »`, origin: chronicle.origin });
  }
  for (const mission of Object.values(content.missions)) {
    elements.push({ ref: `mission:${mission.id}`, label: `mission ${mission.id} « ${mission.name} »`, origin: mission.origin });
    for (const option of mission.choice?.options ?? []) {
      elements.push({
        ref: `option:${mission.id}/${option.id}`,
        label: `mission ${mission.id} / option ${option.id} « ${option.label} »`,
        origin: option.origin,
      });
    }
  }
  for (const arc of content.arcs) elements.push({ ref: `arc:${arc.id}`, label: `arc ${arc.id} « ${arc.title} »`, origin: arc.origin });
  return elements;
}

export interface InventedElement {
  ref: string;
  label: string;
  /** Ce qui est inventé et pourquoi (le texte de `origin.invente`). */
  reason: string;
}

/** Tout ce que le contenu déclare INVENTÉ (absent du livre), sous forme structurée. */
export function inventedElements(content: GameContent): InventedElement[] {
  const invented: InventedElement[] = [];
  for (const element of contentElements(content)) {
    if (element.origin && "invente" in element.origin) {
      invented.push({ ref: element.ref, label: element.label, reason: element.origin.invente });
    }
  }
  return invented;
}

/**
 * Liste lisible de tout ce que le contenu déclare INVENTÉ, pour validation par l'auteur.
 * Un test sur cette liste rend toute nouvelle invention visible dans la revue de code.
 */
export function listInvented(content: GameContent): string[] {
  return inventedElements(content).map((e) => `${e.label} — ${e.reason}`);
}
