// Garde-fous de développement : intégrité du CONTENU, invariants de l'ÉTAT, atteignabilité de l'HISTOIRE.
// Utilisés par les tests. Chaque fonction renvoie une liste de problèmes (vide = OK).
import { addHero, startingHeroes, startingInventory, writableFlags } from "./companions";
import { START_FLAG, applyEffects, encounterFlag, evalCondition, isCheating } from "./conditions";
import { lookup } from "./lookup";
import { canHeroUse, heroMaxHp, isMaxLevel, ownedCopies, xpForLevel } from "./progression";
import { newGame } from "./save";
import { effectiveMission, findOption, instanceHeroIds, isRepeatable, missionStatus } from "./story";
import { isTroopMaxLevel } from "./troops";
import {
  AbilityId,
  CHRONICLE_CATEGORIES,
  Condition,
  EQUIPMENT_SLOTS,
  Effect,
  GameContent,
  GameState,
  MissionDef,
  MissionId,
  Origin,
  RARITIES,
  STATS,
  Stats,
} from "./types";

const ID_FORMAT = /^[a-z][a-z0-9_]*$/;
/** Durée maximale d'une mission : 2 heures. */
export const MAX_MISSION_DURATION_SEC = 7200;
/** Bornes des emplacements d'une mission (ce que l'écran sait afficher). */
export const MAX_HERO_SLOTS = 3;
export const MAX_TROOP_SLOTS = 3;
export const MAX_CONSUMABLE_SLOTS = 2;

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
    ...Object.values(content.troopTypes).map((t): [string, Condition | undefined] => [`troupe ${t.id}`, t.requires]),
  ];
}

function missionEffects(mission: MissionDef): Effect[] {
  return [...(mission.onSuccess ?? []), ...(mission.choice?.options ?? []).flatMap((o) => o.effects ?? []), ...(mission.encounter?.options ?? []).flatMap((o) => o.effects ?? [])];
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
  check(Number.isFinite(rules.leadershipPerPoint) && rules.leadershipPerPoint >= 0, "règles : leadershipPerPoint doit être ≥ 0");
  check(Number.isInteger(rules.maxLevel) && rules.maxLevel >= 1, "règles : maxLevel doit être un entier ≥ 1");
  check(Number.isInteger(rules.xpPerLevel) && rules.xpPerLevel >= 1, "règles : xpPerLevel doit être un entier ≥ 1");
  check(rules.xpRise === undefined || (Number.isInteger(rules.xpRise) && rules.xpRise >= 0), "règles : xpRise doit être un entier ≥ 0");
  check(Number.isFinite(rules.failureXpDivisor) && rules.failureXpDivisor >= 1, "règles : failureXpDivisor doit être ≥ 1");
  check(rules.goldPerExtraXp === undefined || (Number.isFinite(rules.goldPerExtraXp) && rules.goldPerExtraXp >= 0), "règles : goldPerExtraXp doit être ≥ 0");
  check(
    Number.isFinite(rules.minChance) && Number.isFinite(rules.maxChance) && rules.minChance >= 0 && rules.maxChance <= 1 && rules.minChance <= rules.maxChance && rules.maxChance > 0,
    "règles : il faut 0 ≤ minChance ≤ maxChance ≤ 1 (et maxChance > 0)"
  );
  const isRate = (x: number) => Number.isFinite(x) && x >= 0 && x <= 1;
  check(Number.isInteger(rules.startingGold) && rules.startingGold >= 0, "règles : startingGold doit être un entier ≥ 0");
  check(isRate(rules.heroHpLossOnFailure), "règles : heroHpLossOnFailure doit être entre 0 et 1");
  check(Number.isFinite(rules.heroHpRegenPerMinute) && rules.heroHpRegenPerMinute > 0, "règles : heroHpRegenPerMinute doit être > 0 (sinon un héros blessé le reste)");
  check(isRate(rules.heroMinHpToStart), "règles : heroMinHpToStart doit être entre 0 et 1");
  check(Number.isFinite(rules.troopPowerPerLevel) && rules.troopPowerPerLevel >= 0, "règles : troopPowerPerLevel doit être ≥ 0");
  check(Number.isInteger(rules.maxTroopsTotal) && rules.maxTroopsTotal >= 0, "règles : maxTroopsTotal doit être un entier ≥ 0");
  check(Number.isInteger(rules.capUpgradeCost) && rules.capUpgradeCost >= 0, "règles : capUpgradeCost doit être un entier ≥ 0");
  check(Number.isFinite(rules.troopXpShare) && rules.troopXpShare >= 0, "règles : troopXpShare doit être ≥ 0");
  check(Number.isInteger(rules.troopMaxLevel) && rules.troopMaxLevel >= 1, "règles : troopMaxLevel doit être un entier ≥ 1");
  check(isRate(rules.troopLossOnSuccess) && isRate(rules.troopLossOnFailure), "règles : les pertes des bataillons doivent être entre 0 et 1");
  check(rules.troopLossOnSuccess <= rules.troopLossOnFailure, "règles : un bataillon ne perd pas plus à une réussite qu'à un échec");
  check(isRate(rules.troopLossReductionPerLevel) && isRate(rules.troopLossMinFactor), "règles : troopLossReductionPerLevel et troopLossMinFactor doivent être entre 0 et 1");
  check(Number.isInteger(rules.minBoostedDurationSec) && rules.minBoostedDurationSec >= 1, "règles : minBoostedDurationSec doit être un entier ≥ 1");

  const { bleu, violet, or } = rules.chestGold;
  check([bleu, violet, or].every((n) => Number.isInteger(n) && n > 0) && bleu < violet && violet < or, "règles : chestGold doit donner trois entiers > 0 croissants (bleu, violet, or)");

  const tables: [string, Record<string, { id: string; origin: Origin }>][] = [
    ["héros", content.heroes],
    ["objet", content.items],
    ["chronique", content.chronicles],
    ["mission", content.missions],
    ["caractéristique", content.traits],
    ["capacité", content.abilities],
    ["troupe", content.troopTypes],
    ["consommable", content.consumables],
    ["décor", content.scenes],
  ];
  for (const [label, table] of tables) {
    for (const [key, def] of Object.entries(table)) {
      check(key === def.id, `${label} ${key} : clé ≠ id (${def.id})`);
      check(ID_FORMAT.test(key), `${label} ${key} : id hors format a-z0-9_`);
      const origin = originProblem(def.origin);
      if (origin) problems.push(`${label} ${key} : ${origin}`);
    }
  }
  check(startingHeroes(content).length > 0, "aucun héros jouable au départ");
  /** Quatre caractéristiques, toutes ≥ 0, dont une au moins > 0. */
  const checkStats = (owner: string, stats: Partial<Stats> | undefined, complete: boolean) => {
    const values = STATS.map((stat) => stats?.[stat]);
    check(!!stats && (!complete || values.every((v) => v !== undefined)), `${owner} : caractéristiques incomplètes`);
    check(values.every((v) => v === undefined || (Number.isFinite(v) && v >= 0)), `${owner} : caractéristique négative ou illisible`);
    check(values.some((v) => v !== undefined && v > 0), `${owner} : aucune caractéristique`);
  };
  /** Liste de capacités : toutes connues, sans doublon. */
  const checkAbilities = (owner: string, abilityIds: AbilityId[]) => {
    check(Array.isArray(abilityIds), `${owner} : liste de capacités absente`);
    if (!Array.isArray(abilityIds)) return;
    check(new Set(abilityIds).size === abilityIds.length, `${owner} : capacité en double`);
    for (const abilityId of abilityIds) check(!!lookup(content.abilities, abilityId), `${owner} : capacité inconnue ${abilityId}`);
  };

  for (const hero of Object.values(content.heroes)) {
    check(hero.name.trim() !== "", `héros ${hero.id} : nom vide`);
    check(hero.description.trim() !== "", `héros ${hero.id} : description vide`);
    check(["depart", "bientot", "compagnon"].includes(hero.role), `héros ${hero.id} : rôle inconnu`);
    checkStats(`héros ${hero.id}`, hero.stats, true);
    checkStats(`héros ${hero.id} (croissance)`, hero.growth, true);
    const met = Object.values(content.missions).filter((m) => m.encounter?.heroId === hero.id).length;
    check(met === (hero.role === "compagnon" ? 1 : 0), `héros ${hero.id} : un compagnon se rencontre dans exactement une mission (et lui seul)`);
    check(Number.isInteger(hero.maxHp) && hero.maxHp > 0, `héros ${hero.id} : maxHp doit être un entier > 0`);
    const abilities = Array.isArray(hero.abilities) ? hero.abilities : [];
    check(Array.isArray(hero.abilities), `héros ${hero.id} : liste de capacités absente`);
    checkAbilities(`héros ${hero.id}`, abilities.map((a) => a.abilityId));
    for (const { abilityId, level } of abilities) {
      check(Number.isInteger(level) && level >= 1 && level <= rules.maxLevel, `héros ${hero.id} : niveau de ${abilityId} invalide`);
    }
    check(abilities.every((a, i) => i === 0 || a.level >= abilities[i - 1].level), `héros ${hero.id} : capacités à ranger par niveau`);
    for (const slot of EQUIPMENT_SLOTS) {
      const itemId = hero.startingEquipment[slot];
      if (itemId === undefined) continue;
      const item = lookup(content.items, itemId);
      check(!!item, `héros ${hero.id} : objet de départ inconnu ${itemId}`);
      if (!item) continue;
      check(item.slot === slot, `héros ${hero.id} : ${itemId} équipé dans le mauvais emplacement (${slot})`);
      check(canHeroUse(content, hero.id, itemId), `héros ${hero.id} : ${itemId} est réservé à un autre héros`);
    }
  }
  for (const item of Object.values(content.items)) {
    check(item.name.trim() !== "", `objet ${item.id} : nom vide`);
    check(EQUIPMENT_SLOTS.includes(item.slot), `objet ${item.id} : emplacement inconnu`);
    checkStats(`objet ${item.id}`, item.stats, false);
    check(RARITIES.includes(item.rarity), `objet ${item.id} : rareté inconnue`);
    if (item.exclusiveTo !== undefined) check(!!lookup(content.heroes, item.exclusiveTo), `objet ${item.id} : exclusif à un héros inconnu ${item.exclusiveTo}`);
  }

  // --- Caractéristiques, capacités, troupes, consommables, décors
  for (const trait of Object.values(content.traits)) {
    check(trait.name.trim() !== "", `caractéristique ${trait.id} : nom vide`);
    check(trait.description.trim() !== "", `caractéristique ${trait.id} : description vide`);
  }
  for (const ability of Object.values(content.abilities)) {
    const owner = `capacité ${ability.id}`;
    check(ability.name.trim() !== "", `${owner} : nom vide`);
    check(ability.description.trim() !== "", `${owner} : description vide`);
    const effect = ability.effect;
    check(Number.isFinite(effect.power) && effect.power > 0, `${owner} : la puissance doit être > 0`);
    switch (effect.type) {
      case "vsTrait":
        check(!!lookup(content.traits, effect.trait), `${owner} : caractéristique inconnue ${effect.trait}`);
        break;
      case "onStat":
        check(STATS.includes(effect.stat), `${owner} : caractéristique de héros inconnue ${effect.stat}`);
        break;
      case "always":
      case "perTroop":
        break;
      case "withHero":
        check(!!lookup(content.heroes, effect.heroId), `${owner} : héros inconnu ${effect.heroId}`);
        break;
      default: {
        const exhaustive: never = effect;
        void exhaustive;
        problems.push(`${owner} : type d'effet inconnu`);
      }
    }
  }
  for (const type of Object.values(content.troopTypes)) {
    const owner = `troupe ${type.id}`;
    check(type.name.trim() !== "", `${owner} : nom vide`);
    check(type.unitName.trim() !== "", `${owner} : nom d'unité vide`);
    check(type.emblem.trim() !== "", `${owner} : emblème vide`);
    check(Number.isInteger(type.cost) && type.cost >= 0, `${owner} : le coût doit être un entier ≥ 0`);
    check(Number.isInteger(type.size) && type.size >= 1, `${owner} : l'effectif doit être un entier ≥ 1`);
    checkStats(owner, type.stats, true);
    check(Number.isInteger(type.startCap) && type.startCap >= 0, `${owner} : la limite de départ doit être un entier ≥ 0`);
    check(Number.isInteger(type.maxCap) && type.maxCap >= type.startCap, `${owner} : la limite maximale doit être un entier ≥ la limite de départ`);
    checkAbilities(owner, type.abilities);
  }
  for (const consumable of Object.values(content.consumables)) {
    const owner = `consommable ${consumable.id}`;
    check(consumable.name.trim() !== "", `${owner} : nom vide`);
    check(consumable.description.trim() !== "", `${owner} : description vide`);
    check(consumable.emblem.trim() !== "", `${owner} : emblème vide`);
    check(Number.isInteger(consumable.cost) && consumable.cost >= 0, `${owner} : le coût doit être un entier ≥ 0`);
    const effect = consumable.effect;
    switch (effect.type) {
      case "duration":
        check(Number.isFinite(effect.factor) && effect.factor > 0 && effect.factor <= 1, `${owner} : le facteur de durée doit être dans ]0 ; 1]`);
        break;
      case "power":
        check(Number.isFinite(effect.amount) && effect.amount > 0, `${owner} : la puissance doit être > 0`);
        break;
      case "weapons":
        check(Number.isFinite(effect.perHero) && effect.perHero > 0, `${owner} : la puissance par héros armé doit être > 0`);
        break;
      case "troopLosses":
        check(Number.isFinite(effect.factor) && effect.factor >= 0 && effect.factor <= 1, `${owner} : le facteur de pertes doit être entre 0 et 1`);
        break;
      default: {
        const exhaustive: never = effect;
        void exhaustive;
        problems.push(`${owner} : type d'effet inconnu`);
      }
    }
  }
  for (const scene of Object.values(content.scenes)) check(scene.name.trim() !== "", `décor ${scene.id} : nom vide`);
  for (const chronicle of Object.values(content.chronicles)) {
    check(CHRONICLE_CATEGORIES.includes(chronicle.category), `chronique ${chronicle.id} : catégorie inconnue`);
    check(chronicle.title.trim() !== "", `chronique ${chronicle.id} : titre vide`);
    check(chronicle.text.trim() !== "", `chronique ${chronicle.id} : texte vide`);
    if (chronicle.hint !== undefined) check(chronicle.hint.trim() !== "", `chronique ${chronicle.id} : indice vide`);
  }

  // --- Drapeaux : qui écrit quoi. Règle : une clé à plusieurs valeurs n'est écrite que par les options
  //     d'UNE mission d'histoire (issues exclusives) -> un drapeau posé ne change plus jamais de valeur.
  const known = writableFlags(content);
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
      !isRepeatable(content.missions[list[0].missionId]);
    check(exclusive, `drapeau ${key} : plusieurs valeurs possibles hors des options d'une même mission unique`);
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
      if (c.type === "heroOwned") check(!!lookup(content.heroes, c.heroId), `${owner} : condition sur héros inconnu ${c.heroId}`);
      if (c.type === "flag") {
        const values = known.get(c.key);
        check(!!values, `${owner} : drapeau ${c.key} lu mais jamais écrit`);
        if (values && c.equals !== undefined) {
          check(values.has(c.equals), `${owner} : drapeau ${c.key} n'est jamais mis à "${c.equals}"`);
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
    check(!(mission.kind === "histoire" && mission.repeatable), `${owner} : un chapitre ne se refait pas`);
    check(Number.isInteger(mission.level) && mission.level >= 1 && mission.level <= rules.maxLevel, `${owner} : le niveau doit être un entier de 1 à ${rules.maxLevel}`);
    check(STATS.includes(mission.stat), `${owner} : caractéristique demandée inconnue`);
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
    check(Number.isInteger(mission.heroSlots) && mission.heroSlots >= 1 && mission.heroSlots <= MAX_HERO_SLOTS, `${owner} : il faut de 1 à ${MAX_HERO_SLOTS} emplacements de héros`);
    check(Number.isInteger(mission.troopSlots) && mission.troopSlots >= 0 && mission.troopSlots <= MAX_TROOP_SLOTS, `${owner} : il faut de 0 à ${MAX_TROOP_SLOTS} emplacements de bataillons`);
    check(
      Number.isInteger(mission.consumableSlots) && mission.consumableSlots >= 0 && mission.consumableSlots <= MAX_CONSUMABLE_SLOTS,
      `${owner} : il faut de 0 à ${MAX_CONSUMABLE_SLOTS} emplacements de consommables`
    );
    check(Array.isArray(mission.traits), `${owner} : liste de caractéristiques absente`);
    if (Array.isArray(mission.traits)) {
      check(new Set(mission.traits).size === mission.traits.length, `${owner} : caractéristique en double`);
      for (const traitId of mission.traits) check(!!lookup(content.traits, traitId), `${owner} : caractéristique inconnue ${traitId}`);
    }
    check(!!lookup(content.scenes, mission.scene), `${owner} : décor inconnu ${String(mission.scene)}`);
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
          check(
            option.difficultyModifier === undefined && option.stat === undefined && option.durationFactor === undefined && option.rewards === undefined,
            `${owner} / ${option.id} : un refus n'a ni difficulté, ni durée, ni récompense`
          );
        } else {
          const played = effectiveMission(mission, option.id);
          check(played.difficulty > 0, `${owner} / ${option.id} : difficulté ≤ 0`);
          check(STATS.includes(played.stat), `${owner} / ${option.id} : caractéristique demandée inconnue`);
          check(option.durationFactor === undefined || (Number.isFinite(option.durationFactor) && option.durationFactor > 0), `${owner} / ${option.id} : facteur de durée invalide`);
          check(played.durationSec <= MAX_MISSION_DURATION_SEC, `${owner} / ${option.id} : durée au-dessus de ${MAX_MISSION_DURATION_SEC} s`);
          check([played.xpReward, played.goldReward].every((n) => Number.isInteger(n) && n >= 0), `${owner} / ${option.id} : récompense invalide`);
          if (played.itemReward !== undefined) check(!!lookup(content.items, played.itemReward), `${owner} / ${option.id} : objet inconnu ${played.itemReward}`);
          // L'or et les objets d'une approche passent par `rewards` : l'écran les annonce avant le départ.
          check((option.effects ?? []).every((e) => e.type === "setFlag"), `${owner} / ${option.id} : or et objets d'une approche se déclarent dans rewards`);
        }
      }
    }
    if (mission.encounter) {
      const { encounter } = mission;
      const met = lookup(content.heroes, encounter.heroId);
      const who = `${owner} / rencontre`;
      check(!isRepeatable(mission), `${who} : une rencontre n'arrive que dans une mission unique`);
      check(met?.role === "compagnon", `${who} : ${encounter.heroId} n'est pas un compagnon`);
      check(encounter.text.trim() !== "", `${who} : texte vide`);
      check(Number.isInteger(encounter.level) && encounter.level >= 1 && encounter.level <= rules.maxLevel, `${who} : niveau invalide`);
      const origin = originProblem(encounter.origin);
      if (origin) problems.push(`${who} : ${origin}`);
      check(encounter.options.some((o) => o.recruits) && encounter.options.some((o) => !o.recruits), `${who} : il faut pouvoir accepter ET refuser`);
      check(new Set(encounter.options.map((o) => o.id)).size === encounter.options.length, `${who} : ids d'options en double`);
      for (const option of encounter.options) {
        check(ID_FORMAT.test(option.id), `${who} / ${option.id} : id hors format`);
        check([option.label, option.description, option.resultText].every((t) => t.trim() !== ""), `${who} / ${option.id} : texte vide`);
        if (option.recruits) check(option.xp === undefined && (option.effects ?? []).every((e) => e.type === "setFlag"), `${who} / ${option.id} : accueillir un compagnon ne rapporte rien d'autre`);
        else check((option.xp ?? 0) > 0 || (option.effects ?? []).some((e) => e.type !== "setFlag"), `${who} / ${option.id} : un refus doit rapporter quelque chose`);
        check(option.recruits || option.bonus === undefined, `${who} / ${option.id} : don sans compagnon`);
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
  check(Object.keys(state.heroes).length > 0, "I1 : l'équipe a au moins un héros");
  for (const heroId of Object.keys(state.heroes)) check(!!lookup(content.heroes, heroId), `I1 : héros inconnu ${heroId}`);
  const worn = new Map<string, number>();
  for (const [heroId, hero] of Object.entries(state.heroes)) {
    for (const slot of EQUIPMENT_SLOTS) {
      const itemId = hero.equipped[slot];
      if (itemId === undefined) continue;
      worn.set(itemId, (worn.get(itemId) ?? 0) + 1);
      check(content.items[itemId]?.slot === slot, `I3 : ${heroId} équipe ${itemId} dans ${slot}`);
      check(canHeroUse(content, heroId, itemId), `I3 : ${heroId} équipe ${itemId}, réservé à un autre héros`);
    }
    check(Number.isInteger(hero.level) && hero.level >= 1 && hero.level <= content.rules.maxLevel, `I4 : niveau de ${heroId}`);
    const xpOk = isMaxLevel(content, hero.level) ? hero.xp === 0 : hero.xp < xpForLevel(content, hero.level);
    check(Number.isInteger(hero.xp) && hero.xp >= 0 && xpOk, `I4 : xp de ${heroId}`);
    check(Number.isInteger(hero.hp) && hero.hp >= 0 && hero.hp <= heroMaxHp(content, heroId), `I11 : points de vie de ${heroId}`);
    check(Number.isFinite(hero.hpAt), `I11 : heure des points de vie de ${heroId}`);
  }
  check(Number.isInteger(state.gold) && state.gold >= 0, "I4 : or commun");
  for (const [itemId, count] of Object.entries(state.inventory)) {
    check(!!lookup(content.items, itemId), `I2 : objet inconnu ${itemId} dans l'inventaire`);
    check(Number.isInteger(count) && count >= 1, `I2 : nombre d'exemplaires de ${itemId}`);
  }
  for (const [itemId, count] of worn) check(count <= ownedCopies(state, itemId), `I3 : ${itemId} est porté ${count} fois pour ${ownedCopies(state, itemId)} exemplaire(s)`);
  for (const [itemId, needed] of Object.entries(startingInventory(content, Object.keys(state.heroes)))) {
    check(ownedCopies(state, itemId) >= needed, `I2 : objet de départ ${itemId} manquant`);
  }
  for (const [consumableId, count] of Object.entries(state.consumables)) {
    check(!!lookup(content.consumables, consumableId), `I12 : consommable inconnu ${consumableId}`);
    check(Number.isInteger(count) && count >= 1, `I12 : stock de ${consumableId}`);
  }
  const troopIds = state.troops.map((t) => t.id);
  check(new Set(troopIds).size === troopIds.length, "I13 : ids de bataillon uniques");
  check(state.troops.length <= content.rules.maxTroopsTotal, "I13 : trop de bataillons");
  for (const troop of state.troops) {
    const type = lookup(content.troopTypes, troop.typeId);
    check(!!type, `I13 : bataillon ${troop.id} de type inconnu`);
    const seq = /^t(\d+)$/.exec(troop.id);
    check(!!seq && Number(seq[1]) < state.nextTroopSeq, `I13 : id du bataillon ${troop.id}`);
    if (!type) continue;
    check(Number.isInteger(troop.count) && troop.count >= 1 && troop.count <= type.size, `I13 : effectif de ${troop.id}`);
    check(Number.isInteger(troop.level) && troop.level >= 1 && troop.level <= content.rules.troopMaxLevel, `I13 : niveau de ${troop.id}`);
    const troopXpOk = isTroopMaxLevel(content, troop.level) ? troop.xp === 0 : troop.xp < xpForLevel(content, troop.level);
    check(Number.isInteger(troop.xp) && troop.xp >= 0 && troopXpOk, `I13 : xp de ${troop.id}`);
  }
  for (const type of Object.values(content.troopTypes)) {
    const cap = lookup(state.troopCaps, type.id);
    check(cap !== undefined && Number.isInteger(cap) && cap >= type.startCap && cap <= type.maxCap, `I14 : limite de ${type.id}`);
    check(state.troops.filter((t) => t.typeId === type.id).length <= (cap ?? type.startCap), `I14 : trop de bataillons ${type.id}`);
  }
  for (const typeId of Object.keys(state.troopCaps)) check(!!lookup(content.troopTypes, typeId), `I14 : limite sur un type inconnu ${typeId}`);
  const ids = state.missions.map((m) => m.id);
  const heroIds = state.missions.flatMap((m) => instanceHeroIds(m));
  const busyTroopIds = state.missions.flatMap((m) => m.troopIds);
  check(new Set(ids).size === ids.length, "I5 : ids d'instance uniques");
  check(new Set(heroIds).size === heroIds.length, "I5 : au plus une instance par héros");
  check(new Set(busyTroopIds).size === busyTroopIds.length, "I5 : au plus une instance par bataillon");
  for (const m of state.missions) {
    const mission = content.missions[m.missionId];
    check(!!mission && m.heroIds.every((id) => !!state.heroes[id]), `I6 : instance ${m.id} référence mission/héros inconnus`);
    check(m.heroIds.length >= 1 && m.heroIds[0] === m.heroId, `I6 : le chef de ${m.id} est le premier héros de l'équipe`);
    check(m.troopIds.every((id) => troopIds.includes(id)), `I6 : instance ${m.id} référence un bataillon inconnu`);
    check(m.consumableIds.every((id) => !!lookup(content.consumables, id)), `I6 : instance ${m.id} référence un consommable inconnu`);
    check(new Set(m.consumableIds).size === m.consumableIds.length, `I6 : consommable en double dans ${m.id}`);
    check(m.status === "in_progress" || m.status === "ready", `I6 : statut de ${m.id}`);
    check(Number.isFinite(m.startTime) && Number.isFinite(m.endTime) && m.endTime >= m.startTime, `I6 : horaires de ${m.id}`);
    if (mission) {
      const option = findOption(mission, m.optionId);
      check(m.optionId === null || (!!option && !option.decline), `I6 : option de ${m.id}`);
      check(mission.requiredHeroId === undefined || m.heroIds.includes(mission.requiredHeroId), `I6 : héros imposé absent de ${m.id}`);
      check(
        m.heroIds.length <= mission.heroSlots && m.troopIds.length <= mission.troopSlots && m.consumableIds.length <= mission.consumableSlots,
        `I6 : équipe de ${m.id} plus grande que les emplacements`
      );
      if (!isRepeatable(mission)) {
        check(state.missions.filter((x) => x.missionId === m.missionId).length === 1, `I7 : mission unique ${m.missionId} lancée deux fois`);
        check(isCheating(state) || (state.stats[m.missionId]?.successes ?? 0) === 0, `I7 : mission unique ${m.missionId} déjà réussie et encore en vol`);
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
 * Explore TOUS les parcours possibles (réussite avec chaque option qui lance la mission, chaque compagnon
 * accueilli ou refusé) en supposant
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
    mission.encounter !== undefined ||
    successCap.has(mission.id) ||
    missionEffects(mission).some((e) => e.type === "setFlag" && flagsRead.has(e.key));

  const start = newGame(content);
  for (const heroId of Object.keys(start.heroes)) start.heroes[heroId] = { ...start.heroes[heroId], level: levelAssumed };
  start.flags = { [START_FLAG]: Object.keys(start.heroes)[0] ?? "" };

  /** Les suites d'une rencontre : le premier choix qui accueille, le premier qui refuse. */
  const afterEncounter = (state: GameState, mission: MissionDef): GameState[] => {
    const encounter = mission.encounter;
    if (!encounter || lookup(state.heroes, encounter.heroId)) return [state];
    const picks = [encounter.options.find((o) => o.recruits), encounter.options.find((o) => !o.recruits)];
    return picks.flatMap((option) => {
      if (!option) return [];
      const decided = applyEffects(state, [{ type: "setFlag", key: encounterFlag(encounter.heroId), value: option.id }, ...(option.effects ?? [])]);
      return [option.recruits ? addHero(content, decided, encounter.heroId, 0, levelAssumed) : decided];
    });
  };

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
      const launches = mission.choice ? mission.choice.options.filter((o) => !o.decline) : [undefined];
      for (const option of launches) {
        let next = applyEffects(state, mission.onSuccess);
        next = applyEffects(next, option?.effects);
        for (const reached of afterEncounter(markSuccess(next, mission.id), mission)) {
          const nextKey = keyOf(reached);
          if (nextKey === key) continue;
          if (!parents.has(nextKey)) parents.set(nextKey, new Set());
          parents.get(nextKey)!.add(key);
          if (!states.has(nextKey)) {
            states.set(nextKey, reached);
            queue.push(nextKey);
          }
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
  /**
   * heros:<id> | objet:<id> | chronique:<id> | mission:<id> | option:<missionId>/<optionId> | arc:<id>
   * | rencontre:<heroId> | caracteristique:<id> | capacite:<id> | troupe:<id> | consommable:<id> | decor:<id> | regle:<nom>
   */
  ref: string;
  label: string;
  /** Origine propre de l'élément (undefined pour une option qui hérite de sa mission, et pour une règle). */
  origin: Origin | undefined;
}

/** Tous les éléments du contenu qui portent (ou peuvent porter) une origine, dans l'ordre des données, puis les règles. */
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
    const met = mission.encounter;
    if (met) elements.push({ ref: `rencontre:${met.heroId}`, label: `mission ${mission.id} / rencontre de ${met.heroId}`, origin: met.origin });
  }
  for (const arc of content.arcs) elements.push({ ref: `arc:${arc.id}`, label: `arc ${arc.id} « ${arc.title} »`, origin: arc.origin });
  for (const trait of Object.values(content.traits)) {
    elements.push({ ref: `caracteristique:${trait.id}`, label: `caractéristique ${trait.id} « ${trait.name} »`, origin: trait.origin });
  }
  for (const ability of Object.values(content.abilities)) {
    elements.push({ ref: `capacite:${ability.id}`, label: `capacité ${ability.id} « ${ability.name} »`, origin: ability.origin });
  }
  for (const type of Object.values(content.troopTypes)) elements.push({ ref: `troupe:${type.id}`, label: `troupe ${type.id} « ${type.name} »`, origin: type.origin });
  for (const consumable of Object.values(content.consumables)) {
    elements.push({ ref: `consommable:${consumable.id}`, label: `consommable ${consumable.id} « ${consumable.name} »`, origin: consumable.origin });
  }
  for (const scene of Object.values(content.scenes)) elements.push({ ref: `decor:${scene.id}`, label: `décor ${scene.id} « ${scene.name} »`, origin: scene.origin });
  // Les règles chiffrées n'ont pas d'origine : elles ne figurent ici que pour être citées par le registre.
  for (const name of Object.keys(content.rules)) elements.push({ ref: `regle:${name}`, label: `règle ${name}`, origin: undefined });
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
