// Aides PURES des écrans Héros, Camp et Accueil : états des héros, bataillons, fusion, consommables,
// inventaire commun. Aucun import de React Native ni de src/data (le contenu est passé en paramètre) :
// ce fichier est testé sous node (campView.test.ts). Aucune règle de jeu ici : chaque refus, prix,
// puissance ou aperçu vient de src/game ; ce fichier n'en fait que des phrases et des listes.
import {
  EQUIPMENT_SLOTS,
  STATS,
  activeInstanceOfHero,
  activeInstanceOfTroop,
  capUpgradePrice,
  checkBuyConsumable,
  checkEquip,
  checkHeal,
  checkMerge,
  checkPromote,
  checkRecruit,
  checkUpgradeCap,
  consumableStock,
  evalCondition,
  findTroop,
  formatCountdown,
  freeCopies,
  healingUntil,
  heroGrowth,
  heroHp,
  heroMaxHp,
  heroNameInSentence,
  heroPath,
  heroReadyAt,
  heroStats,
  heroStatsAtLevel,
  idleTroops,
  isHeroWounded,
  isTroopMaxLevel,
  isTroopUnlocked,
  lookup,
  mergePreview,
  oathSteps,
  ownedCopies,
  pendingOaths,
  potions,
  remedyFor,
  spokenDuration,
  sworn,
  troopCap,
  troopLegacy,
  troopPower,
  troopStat,
  troopXpForLevel,
  troopsOfType,
  veteranLevel,
  veteransLeft,
  xpForLevel,
} from "../game/engine";
import type {
  AbilityEffect,
  AbilityId,
  BuyError,
  CapUpgradeError,
  Condition,
  ConsumableDef,
  ConsumableId,
  EquipmentSlot,
  GameContent,
  GameState,
  HealError,
  HeroAbility,
  HeroId,
  ItemDef,
  ItemId,
  MergeError,
  MissionInstance,
  OathId,
  PathId,
  PromoteError,
  Rarity,
  RecruitError,
  Stat,
  Stats,
  TroopState,
  TroopTypeDef,
  TroopTypeId,
} from "../game/engine";
import type { NotHydrated } from "../state/createGameStore";
import { SLOT_LABELS, countLabel, heroReserve, instanceRemainingMs, piecesLabel } from "./shared";
import { STAT_LOOK, statGains, statRows } from "./statView";
import type { StatRowView } from "./statView";
import { consumableEffectText, ofStat, partyLabel, unitsLabel } from "./teamView";

const NBSP = "\u00A0";
const MINUS = "\u2212";

/** Refus commun à toutes les actions du camp tant que la sauvegarde n'est pas lue. */
const NOT_HYDRATED_TEXT = "Ta partie n'est pas encore chargée.";

// ---------------------------------------------------------------------------------------------------
// Petites tournures
// ---------------------------------------------------------------------------------------------------

/** « Pierre », « la Chamane », « le Prince » en milieu de phrase (« un héros » s'il est inconnu). */
function heroInSentence(content: GameContent, heroId: HeroId): string {
  const name = lookup(content.heroes, heroId)?.name;
  return name === undefined ? "un héros" : heroNameInSentence(name);
}

/** « à Pierre », « à la Chamane », « au Prince ». */
export function toHero(content: GameContent, heroId: HeroId): string {
  const name = heroInSentence(content, heroId);
  return /^le[ \u00A0]/.test(name) ? `au${name.slice(2)}` : `à ${name}`;
}

/** « Réservé à Pierre » : un objet exclusif, vu depuis un autre héros. */
export function reservedLabel(content: GameContent, heroId: HeroId): string {
  return `Réservé ${toHero(content, heroId)}`;
}

/** « 7 archers », « 1 archer ». */
function menLabel(type: TroopTypeDef, count: number): string {
  return unitsLabel(type.unitName, count);
}

/** « 1 bataillon », « 3 bataillons ». */
function battalionsLabel(count: number): string {
  return `${count}${NBSP}bataillon${count >= 2 ? "s" : ""}`;
}

function missingGold(price: number, gold: number): string {
  return `Il te manque ${piecesLabel(Math.max(0, price - gold))}.`;
}

/** « Pierre est de retour », « Pierre et son équipe sont de retour ». */
export function crewBackLine(content: GameContent, instance: MissionInstance): string {
  const several = instance.heroIds.length + instance.troopIds.length > 1;
  return `${partyLabel(content, instance)} ${several ? "sont" : "est"} de retour`;
}

// ---------------------------------------------------------------------------------------------------
// Héros : état et points de vie
// ---------------------------------------------------------------------------------------------------

/** `healing` : une potion agit, il reste au camp jusqu'à ce qu'elle ait fini. */
export type HeroCondition = "available" | "healing" | "wounded" | "in_mission" | "returned";

export interface HeroConditionView {
  condition: HeroCondition;
  /** Mention courte sous un jeton : « Disponible », « Au repos », « 1:05 », « De retour ». */
  short: string;
  /** Badge de la fiche : « En mission · 1:05 ». */
  badge: string;
  /** « disponible », « en mission, retour dans 1 minute 5 secondes » (lecteur d'écran). */
  spoken: string;
  hp: number;
  maxHp: number;
  /** Phrase près de la barre de points de vie ; null si le héros est en pleine forme ou en route. */
  hpNote: string | null;
  /** Potion en cours : son début et sa fin (la montre à gousset). */
  remedy?: { from: number; to: number };
}

/** Ce que le joueur doit savoir d'un héros à l'instant `now`. Une mission passe avant une potion, une potion avant une blessure. */
export function heroConditionView(content: GameContent, state: GameState, heroId: HeroId, now: number): HeroConditionView {
  const hp = heroHp(content, state, heroId, now);
  const maxHp = heroMaxHp(content, heroId);
  const instance = activeInstanceOfHero(state, heroId);
  if (instance !== undefined) {
    if (instance.status === "ready") {
      return { condition: "returned", short: "De retour", badge: "De retour", spoken: "de retour", hp, maxHp, hpNote: null };
    }
    const remaining = instanceRemainingMs(instance, now);
    const countdown = formatCountdown(remaining);
    return {
      condition: "in_mission",
      short: countdown,
      badge: `En mission · ${countdown}`,
      spoken: `en mission, retour dans ${spokenDuration(Math.ceil(remaining / 1000))}`,
      hp,
      maxHp,
      hpNote: null,
    };
  }
  const healed = healingUntil(state, heroId, now);
  if (healed !== null) {
    const left = healed - now;
    return {
      condition: "healing",
      short: formatCountdown(left),
      badge: `Soins${NBSP}: ${formatCountdown(left)}`,
      spoken: `en soin, encore ${spokenDuration(Math.ceil(left / 1000))}`,
      hp,
      maxHp,
      hpNote: `Soins${NBSP}: ${formatCountdown(left)}`,
      remedy: { from: state.heroes[heroId].remedy?.from ?? now, to: healed },
    };
  }
  if (isHeroWounded(content, state, heroId, now)) {
    const wait = heroReadyAt(content, state, heroId) - now;
    // Formules neutres en genre : rien dans le contenu ne dit si « Ysaline » est blessé ou blessée.
    const word = "Au repos";
    // Récupération interdite par les règles : aucun délai à promettre.
    const known = Number.isFinite(wait);
    return {
      condition: "wounded",
      short: word,
      badge: word,
      spoken: known
        ? `au repos, de nouveau en forme dans ${spokenDuration(Math.ceil(wait / 1000))}`
        : "au repos",
      hp,
      maxHp,
      hpNote: known ? `Repos${NBSP}: ${formatCountdown(wait)}` : word,
    };
  }
  return {
    condition: "available",
    short: "Disponible",
    badge: "Disponible",
    spoken: "disponible",
    hp,
    maxHp,
    hpNote: hp < maxHp ? "Récupère avec le temps" : null,
  };
}

export interface RestingTeam {
  /** Le premier qui pourra repartir. */
  heroId: HeroId;
  /** « Pierre · Repos : 2:13 » */
  line: string;
  /** Ce qu'on peut faire pour lui : « Soigner Pierre », ou « Voir Pierre » si une potion agit déjà. */
  action: string;
}

/** Toute l'équipe est au repos ou en soin : qui sera prêt le premier. null si quelqu'un peut partir, est en route ou revient. */
export function restingTeam(content: GameContent, state: GameState, now: number): RestingTeam | null {
  const team = Object.keys(content.heroes).filter((id) => lookup(state.heroes, id) !== undefined);
  const views = team.map((id) => ({ id, view: heroConditionView(content, state, id, now), readyAt: heroReadyAt(content, state, id) }));
  if (views.length === 0 || views.some(({ view }) => view.condition !== "wounded" && view.condition !== "healing")) return null;
  const first = views.reduce((best, next) => (next.readyAt < best.readyAt ? next : best));
  const { name } = content.heroes[first.id];
  return {
    heroId: first.id,
    line: `${name} · ${first.view.hpNote ?? first.view.short}`,
    action: `${first.view.condition === "healing" ? "Voir" : "Soigner"} ${heroNameInSentence(name)}`,
  };
}

const CONDITION_ORDER: Record<HeroCondition, number> = { returned: 0, available: 1, healing: 2, wounded: 3, in_mission: 4 };

/**
 * L'équipe, dans l'ordre de la colonne : ceux qui reviennent (un coffre attend), ceux qui peuvent partir, ceux qu'on
 * soigne, les blessés, les absents. Le personnage principal reste en tête de son groupe (ordre des données).
 */
export function teamOrder(content: GameContent, state: GameState, now: number): HeroId[] {
  return Object.keys(content.heroes)
    .filter((id) => lookup(state.heroes, id) !== undefined)
    .map((id) => ({ id, rank: CONDITION_ORDER[heroConditionView(content, state, id, now).condition] }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ id }) => id);
}

// ---------------------------------------------------------------------------------------------------
// Potions, bues depuis la fiche d'un héros
// ---------------------------------------------------------------------------------------------------

/** Pourquoi ce héros ne boit pas cette potion, en clair. */
export function healErrorText(
  content: GameContent,
  state: GameState,
  consumableId: ConsumableId,
  error: HealError | BuyError | NotHydrated,
): string {
  switch (error) {
    case "unknown_hero":
      return "Ce héros n'est pas dans l'équipe.";
    case "unknown_potion":
      return "Cette potion n'existe plus.";
    case "hero_busy":
      return "En mission. Les potions se boivent au camp.";
    case "already_healing":
      return "Une potion agit déjà.";
    case "full_health":
      return "En pleine forme.";
    case "potion_missing":
      return "Plus une goutte en stock.";
    case "unknown_consumable":
    case "not_enough_gold":
    case "not_hydrated":
      return buyErrorText(content, state, consumableId, error);
    default: {
      const unreachable: never = error;
      return unreachable;
    }
  }
}

export interface PotionView {
  id: ConsumableId;
  name: string;
  stock: number;
  price: number;
  /** Plus de stock : le même geste achète et boit. */
  buys: boolean;
  /** Points de vie rendus à CE héros. */
  hp: number;
  /** null : le geste est permis. */
  reason: string | null;
  /** Il ne manque que l'or : le geste reste ouvert, il dit combien. */
  tooDear: boolean;
  spoken: string;
}

/** Les potions de soin, telles que ce héros peut les boire maintenant. */
export function potionViews(content: GameContent, state: GameState, heroId: HeroId, now: number): PotionView[] {
  return potions(content).flatMap((def) => {
    if (def.effect.type !== "heal") return [];
    const stock = consumableStock(state, def.id);
    const heal = checkHeal(content, state, heroId, def.id, now);
    // `potion_missing` : tout le reste est permis. Il ne manque que d'acheter.
    const error = heal === "potion_missing" ? checkBuyConsumable(content, state, def.id) : heal;
    // L'effet réel sur CE héros : une potion s'arrête dès que la vie est pleine.
    const remedy = remedyFor(content, state, heroId, def.id, now);
    const hp = remedy?.hp ?? Math.max(1, Math.round(def.effect.share * heroMaxHp(content, heroId)));
    const seconds = Math.ceil(remedy === null ? def.effect.seconds : (remedy.to - remedy.from) / 1000);
    const buys = stock === 0;
    const reason = error === null ? null : healErrorText(content, state, def.id, error);
    const spoken = [
      `${def.name}, ${hp}${NBSP}points de vie en ${spokenDuration(seconds)}`,
      buys ? `Aucune en stock, ${piecesLabel(def.cost)} pour l'acheter et la boire` : `${stock} en stock`,
      ...(reason === null ? [] : [reason.replace(/\.$/, "")]),
    ];
    return [{ id: def.id, name: def.name, stock, price: def.cost, buys, hp, reason, tooDear: error === "not_enough_gold", spoken: `${spoken.join(". ")}.` }];
  });
}

// ---------------------------------------------------------------------------------------------------
// Capacités
// ---------------------------------------------------------------------------------------------------

function abilityEffectLine(content: GameContent, effect: AbilityEffect): string {
  switch (effect.type) {
    case "vsTrait":
      return `+${effect.power} de puissance · mission «${NBSP}${lookup(content.traits, effect.trait)?.name ?? effect.trait}${NBSP}»`;
    case "onStat":
      return `+${effect.power} de puissance · mission ${ofStat(effect.stat)}`;
    case "always":
      return `+${effect.power} de puissance, toujours`;
    case "perTroop":
      return `+${effect.power} de puissance par bataillon présent`;
    case "withHero":
      return `+${effect.power} de puissance avec ${heroInSentence(content, effect.heroId)}`;
    default: {
      const unreachable: never = effect;
      return unreachable;
    }
  }
}

export interface AbilityRow {
  id: AbilityId;
  name: string;
  description: string;
  /** « +6 de puissance · mission « Solides » » */
  effect: string;
  /** Même chose sur une pastille : « +6 · Solides ». */
  short: string;
}

function abilityShort(content: GameContent, effect: AbilityEffect): string {
  switch (effect.type) {
    case "vsTrait":
      return `+${effect.power} · ${lookup(content.traits, effect.trait)?.name ?? effect.trait}`;
    case "onStat":
      return `+${effect.power} · ${STAT_LOOK[effect.stat].label}`;
    case "always":
      return `+${effect.power}`;
    case "perTroop":
      return `+${effect.power} par bataillon`;
    case "withHero":
      return `+${effect.power} avec ${heroInSentence(content, effect.heroId)}`;
    default: {
      const unreachable: never = effect;
      return unreachable;
    }
  }
}

/** Capacités d'un héros ou d'un type de bataillon (identifiants inconnus ignorés). */
export function abilityRows(content: GameContent, abilityIds: readonly AbilityId[]): AbilityRow[] {
  const rows: AbilityRow[] = [];
  for (const id of abilityIds) {
    const ability = lookup(content.abilities, id);
    if (ability === undefined) continue;
    rows.push({ id, name: ability.name, description: ability.description, effect: abilityEffectLine(content, ability.effect), short: abilityShort(content, ability.effect) });
  }
  return rows;
}

// ---------------------------------------------------------------------------------------------------
// Caractéristiques et niveaux d'un héros
// ---------------------------------------------------------------------------------------------------

/** Des points dans une caractéristique : ce que donne un objet, un niveau, un don (ou l'écart entre deux objets). */
export interface Gain {
  stat: Stat;
  amount: number;
}

/** « +3 », « −1 ». */
export function signed(amount: number): string {
  return amount < 0 ? `${MINUS}${-amount}` : `+${amount}`;
}

/** « +3 Force · +1 Magie » ; vide si rien. */
export function gainsText(gains: readonly Gain[]): string {
  return gains.map((gain) => `${signed(gain.amount)} ${STAT_LOOK[gain.stat].label}`).join(" · ");
}

export interface HeroStatBar extends StatRowView {
  /** Part de la barre venant du héros lui-même (départ, niveaux, don, serments), puis de son équipement (0 à 1). */
  ownShare: number;
  gearShare: number;
  spoken: string;
}

/**
 * Ses caractéristiques à un niveau donné, sans équipement : il grandit comme sa voie le veut, et garde ce que la
 * rencontre, son ancien bataillon ou ses serments lui ont donné.
 */
function ownStatsAt(content: GameContent, state: GameState, heroId: HeroId, level: number): Stats {
  const def = content.heroes[heroId];
  const own = heroStatsAtLevel(def, level, heroGrowth(content, state, heroId));
  const { gift, path } = heroStats(content, state, heroId);
  const at = (stat: Stat): number => own[stat] + gift[stat] + path[stat];
  return { force: at("force"), agilite: at("agilite"), magie: at("magie"), meneur: at("meneur") };
}

/**
 * Les quatre barres d'un héros, sur une même échelle : la plus haute valeur qu'il atteindra seul au
 * niveau maximal (ou sa valeur actuelle, si l'équipement la dépasse). Elles montent donc avec lui.
 */
export function heroStatBars(content: GameContent, state: GameState, heroId: HeroId): HeroStatBar[] {
  const def = lookup(content.heroes, heroId);
  if (def === undefined || lookup(state.heroes, heroId) === undefined) return [];
  const rows = statRows(content, state, heroId);
  const peak = ownStatsAt(content, state, heroId, content.rules.maxLevel);
  const scale = Math.max(1, ...STATS.map((stat) => peak[stat]), ...rows.map((row) => row.total));
  const share = (points: number): number => Math.min(1, Math.max(0, points / scale));
  return rows.map((row) => ({
    ...row,
    ownShare: share(row.total - row.equipment),
    gearShare: share(row.equipment),
    spoken: `${row.label}${NBSP}: ${row.total}${row.equipment !== 0 ? `, dont ${row.equipment} par l'équipement` : ""}${row.best ? ", son point fort" : ""}`,
  }));
}

export interface StatSourceRow extends StatRowView {
  /** « Départ 5 · Niveau +2 · Voie +3 · Don +1 · Équipement +3 » (les parts nulles ne sont pas écrites). */
  detail: string;
}

/** D'où viennent les points de chaque caractéristique (feuille de détail). */
export function statSources(content: GameContent, state: GameState, heroId: HeroId): StatSourceRow[] {
  const stats = heroStats(content, state, heroId);
  const legacy = lookup(state.heroes, heroId)?.legacy;
  return statRows(content, state, heroId).map((row) => {
    const parts = [`Départ${NBSP}${stats.base[row.stat]}`];
    const add = (name: string, points: number): void => {
      if (points !== 0) parts.push(`${name}${NBSP}${signed(points)}`);
    };
    add("Niveau", stats.level[row.stat]);
    add("Voie", stats.path[row.stat]);
    // Le moteur range le vécu d'un vétéran avec les dons : ici, on dit d'où il vient.
    const inherited = legacy?.stat === row.stat ? Math.min(legacy.points, stats.gift[row.stat]) : 0;
    add("Don", stats.gift[row.stat] - inherited);
    add("Héritage", inherited);
    add("Équipement", stats.equipment[row.stat]);
    return { ...row, detail: parts.join(" · ") };
  });
}

/** « Meneur : +4 % aux bataillons par point. » ; null si les règles n'en font rien. */
export function leadershipLine(content: GameContent): string | null {
  const percent = Math.round(content.rules.leadershipPerPoint * 1000) / 10;
  return percent > 0 ? `Meneur${NBSP}: +${String(percent).replace(".", ",")}${NBSP}% aux bataillons par point.` : null;
}

export interface LevelStep {
  level: number;
  /** Atteint (le niveau actuel compris). */
  reached: boolean;
  current: boolean;
  /** Le prochain niveau à atteindre. */
  next: boolean;
  /** Points gagnés en arrivant à ce niveau (au niveau 1 : les points de départ). */
  gains: Gain[];
  /** Capacités acquises à ce niveau. */
  abilities: AbilityRow[];
  /** Ses caractéristiques à ce niveau, sans équipement (don, héritage et points des serments compris). */
  totals: Gain[];
  /** XP qu'il reste à gagner pour l'atteindre (0 si atteint). */
  xpLeft: number;
  spoken: string;
}

/** Les capacités qui viennent avec les niveaux : celles de sa voie si elle en a. Celles des rangs sont dans `pathView`. */
function levelAbilities(content: GameContent, state: GameState, heroId: HeroId): readonly HeroAbility[] {
  return heroPath(content, state, heroId)?.def.abilities ?? content.heroes[heroId].abilities;
}

/** L'échelle des niveaux, de 1 au niveau maximal : ce que chacun apporte à ce héros, sur la voie qu'il suit. */
export function levelLadder(content: GameContent, state: GameState, heroId: HeroId): LevelStep[] {
  const def = lookup(content.heroes, heroId);
  const hero = lookup(state.heroes, heroId);
  if (def === undefined || hero === undefined) return [];
  const growth = heroGrowth(content, state, heroId);
  const learned = levelAbilities(content, state, heroId);
  const steps: LevelStep[] = [];
  let xpLeft = -hero.xp;
  for (let level = 1; level <= content.rules.maxLevel; level += 1) {
    if (level > hero.level) xpLeft += xpForLevel(content, level - 1);
    const reached = level <= hero.level;
    const before = level === 1 ? undefined : heroStatsAtLevel(def, level - 1, growth);
    const gains = statGains(statDelta(heroStatsAtLevel(def, level, growth), before));
    const totals = ownStatsAt(content, state, heroId, level);
    const abilities = abilityRows(content, learned.filter((ability) => ability.level === level).map((ability) => ability.abilityId));
    const missing = reached ? 0 : Math.max(0, xpLeft);
    const spoken = [
      `Niveau${NBSP}${level}`,
      reached ? "atteint" : `encore ${missing}${NBSP}XP`,
      ...abilities.map((ability) => `capacité ${ability.name}`),
      ...gains.map((gain) => `${signed(gain.amount)} ${STAT_LOOK[gain.stat].label}`),
    ];
    steps.push({
      level,
      reached,
      current: level === hero.level,
      next: level === hero.level + 1,
      gains,
      abilities,
      totals: STATS.map((stat) => ({ stat, amount: totals[stat] })),
      xpLeft: missing,
      spoken: spoken.join(", "),
    });
  }
  return steps;
}

/** Écart, caractéristique par caractéristique, entre ce qu'on aurait et ce qu'on a. */
function statDelta(after: Partial<Stats>, before: Partial<Stats> | undefined): Stats {
  const delta = (stat: Stat): number => (after[stat] ?? 0) - (before?.[stat] ?? 0);
  return { force: delta("force"), agilite: delta("agilite"), magie: delta("magie"), meneur: delta("meneur") };
}

// ---------------------------------------------------------------------------------------------------
// Voies et serments
// ---------------------------------------------------------------------------------------------------

/** Une voie, comme on la montre : la couleur et l'icône de sa caractéristique. */
export interface PathLook {
  id: PathId;
  name: string;
  stat: Stat;
}

/** Un cran de la marque : un serment, dans l'ordre du récit. */
export interface PathNotch {
  oathId: OathId;
  /** `pending` : le chapitre est réussi, le serment attend. `ahead` : plus loin dans l'histoire. */
  state: "sworn" | "pending" | "ahead";
  title: string;
  /** La voie choisie, et les mots du choix (serment prononcé). */
  path: PathLook | null;
  choice: string | null;
  description: string | null;
}

export interface PathRankRow {
  rank: number;
  reached: boolean;
  gains: Gain[];
  ability: AbilityRow | null;
}

export interface PathView {
  notches: PathNotch[];
  /** La voie dominante ; null tant que rien n'est juré. */
  dominant: (PathLook & { title: string; description: string; rank: number; ranks: PathRankRow[] }) | null;
  /** Le premier serment qui attend. */
  pendingOathId: OathId | null;
  spoken: string;
}

/** La marque de voie d'un héros ; null s'il n'a pas de voie (compagnons, vétérans). */
export function pathView(content: GameContent, state: GameState, heroId: HeroId): PathView | null {
  const paths = lookup(content.heroes, heroId)?.paths ?? [];
  const oaths = oathSteps(content).filter(({ oath }) => oath.heroId === heroId);
  if (paths.length === 0 || oaths.length === 0 || lookup(state.heroes, heroId) === undefined) return null;
  const look = (id: PathId | undefined): PathLook | null => {
    const def = paths.find((path) => path.id === id);
    return def === undefined ? null : { id: def.id, name: def.name, stat: def.stat };
  };
  const waiting = pendingOaths(content, state).map(({ oath }) => oath.id);
  const notches = oaths.map(({ oath }): PathNotch => {
    const option = sworn(state, oath);
    return {
      oathId: oath.id,
      state: option !== undefined ? "sworn" : waiting.includes(oath.id) ? "pending" : "ahead",
      title: oath.title,
      path: look(option?.pathId),
      choice: option?.label ?? null,
      description: option?.description ?? null,
    };
  });
  const current = heroPath(content, state, heroId);
  const dominant =
    current === null
      ? null
      : {
          id: current.def.id,
          name: current.def.name,
          stat: current.def.stat,
          title: current.def.title,
          description: current.def.description,
          rank: current.rank,
          ranks: current.def.ranks.map((rank, index) => ({
            rank: index + 1,
            reached: index < current.rank,
            gains: statGains(rank.bonus),
            ability: rank.abilityId === undefined ? null : (abilityRows(content, [rank.abilityId])[0] ?? null),
          })),
        };
  const pendingOathId = notches.find((notch) => notch.state === "pending")?.oathId ?? null;
  const spoken = [
    dominant === null ? "Aucun serment prononcé" : `Voie${NBSP}: ${dominant.name}, rang${NBSP}${dominant.rank} sur ${dominant.ranks.length}`,
    ...notches.flatMap((notch) => (notch.path === null ? [] : [`${notch.title}${NBSP}: ${notch.path.name}`])),
    ...(pendingOathId === null ? [] : ["Un serment t'attend"]),
  ];
  return { notches, dominant, pendingOathId, spoken: `${spoken.join(". ")}.` };
}

// ---------------------------------------------------------------------------------------------------
// Inventaire commun, vu par un héros
// ---------------------------------------------------------------------------------------------------

export type NoteTone = "better" | "worse" | "same" | "blocked";

function byItemOrder(a: ItemDef, b: ItemDef): number {
  return (
    EQUIPMENT_SLOTS.indexOf(a.slot) - EQUIPMENT_SLOTS.indexOf(b.slot) ||
    itemPoints(b) - itemPoints(a) ||
    a.name.localeCompare(b.name)
  );
}

/** Total des points d'un objet, toutes caractéristiques confondues (pour le tri seulement). */
function itemPoints(item: ItemDef): number {
  return statGains(item.stats).reduce((sum, gain) => sum + gain.amount, 0);
}

/** « Bijou · +3 Force · +1 Magie ». */
export function itemDetail(item: ItemDef): string {
  return [SLOT_LABELS[item.slot], gainsText(statGains(item.stats))].filter((part) => part !== "").join(" · ");
}

/** Noms des héros qui portent l'objet, dans l'ordre des données : « Pierre et la Chamane ». null si personne. */
function wearersLabel(content: GameContent, state: GameState, item: ItemDef): string | null {
  const names = Object.keys(content.heroes)
    .filter((id) => lookup(state.heroes, id)?.equipped[item.slot] === item.id)
    .map((id) => heroInSentence(content, id));
  if (names.length === 0) return null;
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`;
}

/** Ce que le héros gagne et perd en échangeant l'objet qu'il porte contre celui-ci. */
function comparison(item: ItemDef, equipped: ItemDef | undefined): { deltas: Gain[]; note: string; tone: NoteTone } {
  const deltas = statGains(statDelta(item.stats, equipped?.stats));
  if (equipped === undefined) return { deltas, note: "Emplacement vide", tone: "better" };
  if (deltas.length === 0) return { deltas, note: "Comme l'objet porté", tone: "same" };
  const tone = deltas.every((d) => d.amount > 0) ? "better" : deltas.every((d) => d.amount < 0) ? "worse" : "same";
  return { deltas, note: `Au lieu de «${NBSP}${equipped.name}${NBSP}»`, tone };
}

export interface HeroItemRow {
  id: ItemId;
  slot: EquipmentSlot;
  rarity: Rarity;
  /** Points donnés par l'objet, du plus fort au plus faible. */
  gains: Gain[];
  /** Ce que changerait l'échange avec l'objet porté (vide si l'objet ne peut pas être pris). */
  deltas: Gain[];
  name: string;
  description: string;
  /** « Arme · +4 Force », complété par « · 2 libres » s'il y a plusieurs exemplaires libres. */
  detail: string;
  canEquip: boolean;
  /** À la place de quel objet, ou raison du refus : « Réservé à Pierre », « Porté par le Prince ». */
  note: string;
  tone: NoteTone;
}

/**
 * Inventaire commun vu par un héros : d'abord ce qu'il peut équiper maintenant, puis ce que l'équipe
 * possède mais qu'il ne peut pas prendre, avec la raison. Ce qu'il porte déjà n'y figure pas.
 */
export function heroItemRows(content: GameContent, state: GameState, heroId: HeroId): HeroItemRow[] {
  const hero = lookup(state.heroes, heroId);
  if (hero === undefined) return [];
  const rows: HeroItemRow[] = heroReserve(content, state, heroId).map((item) => {
    const free = freeCopies(state, item.id);
    const compared = comparison(item, lookup(content.items, hero.equipped[item.slot]));
    return {
      id: item.id,
      slot: item.slot,
      rarity: item.rarity,
      gains: statGains(item.stats),
      name: item.name,
      description: item.description,
      detail: free > 1 ? `${itemDetail(item)} · ${free}${NBSP}libres` : itemDetail(item),
      canEquip: true,
      ...compared,
    };
  });
  const others = Object.values(content.items)
    .filter((item) => ownedCopies(state, item.id) > 0)
    .sort(byItemOrder);
  for (const item of others) {
    const error = checkEquip(content, state, heroId, item.id);
    let note: string;
    switch (error) {
      case null: // déjà dans la réserve ci-dessus
      case "already_equipped":
      case "unknown_hero":
      case "unknown_item":
        continue;
      case "exclusive":
        note = item.exclusiveTo !== undefined ? reservedLabel(content, item.exclusiveTo) : "Réservé à un autre héros";
        break;
      case "none_free":
        note = `Porté par ${wearersLabel(content, state, item) ?? "un autre héros"}`;
        break;
      default: {
        const unreachable: never = error;
        return unreachable;
      }
    }
    rows.push({
      id: item.id,
      slot: item.slot,
      rarity: item.rarity,
      gains: statGains(item.stats),
      name: item.name,
      description: item.description,
      detail: itemDetail(item),
      canEquip: false,
      deltas: [],
      note,
      tone: "blocked",
    });
  }
  return rows;
}

// ---------------------------------------------------------------------------------------------------
// Bataillons : recrutement et limites
// ---------------------------------------------------------------------------------------------------

/** Première condition non remplie (null si tout est rempli). */
function firstUnmet(content: GameContent, condition: Condition, state: GameState): Condition | null {
  if (evalCondition(content, condition, state)) return null;
  if (condition.type !== "all" && condition.type !== "any") return condition;
  for (const child of condition.of) {
    const unmet = firstUnmet(content, child, state);
    if (unmet !== null) return unmet;
  }
  return condition;
}

/** Ce qui débloque un type de bataillon, en très peu de mots : « Réussis « Le tournoi » ». null s'il est débloqué. */
export function troopLockLine(content: GameContent, state: GameState, typeId: TroopTypeId): string | null {
  const type = lookup(content.troopTypes, typeId);
  if (type === undefined || isTroopUnlocked(content, state, typeId)) return null;
  const unmet = type.requires === undefined ? null : firstUnmet(content, type.requires, state);
  if (unmet?.type === "missionSucceeded") {
    const mission = lookup(content.missions, unmet.missionId);
    if (mission !== undefined) return `Réussis «${NBSP}${mission.name}${NBSP}»`;
  }
  if (unmet?.type === "heroLevel") {
    const hero = lookup(content.heroes, unmet.heroId);
    if (hero !== undefined) return `${hero.name}, niveau${NBSP}${unmet.atLeast}`;
  }
  if (unmet?.type === "heroOwned") {
    const hero = lookup(content.heroes, unmet.heroId);
    if (hero !== undefined) return `Avec ${heroInSentence(content, unmet.heroId)}`;
  }
  return "Plus loin dans l'histoire";
}

/** « Pas encore débloqué. Réussis « Le tournoi ». » */
function lockedText(content: GameContent, state: GameState, typeId: TroopTypeId): string {
  const line = troopLockLine(content, state, typeId);
  return line === null ? "Pas encore débloqué." : `Pas encore débloqué. ${line}.`;
}

/** Pourquoi on ne peut pas recruter ce type, en clair. */
export function recruitErrorText(
  content: GameContent,
  state: GameState,
  typeId: TroopTypeId,
  error: RecruitError | NotHydrated,
): string {
  switch (error) {
    case "unknown_type":
      return "Ce type de bataillon n'existe plus.";
    case "locked":
      return lockedText(content, state, typeId);
    case "cap_reached":
      return capUpgradePrice(content, state, typeId) === null
        ? `Limite atteinte${NBSP}: fusionne deux bataillons pour faire de la place.`
        : `Limite atteinte${NBSP}: agrandis-la, ou fusionne deux bataillons.`;
    case "camp_full":
      return `Le camp est plein${NBSP}: ${battalionsLabel(content.rules.maxTroopsTotal)} au plus.`;
    case "not_enough_gold":
      return missingGold(lookup(content.troopTypes, typeId)?.cost ?? 0, state.gold);
    case "not_hydrated":
      return NOT_HYDRATED_TEXT;
    default: {
      const unreachable: never = error;
      return unreachable;
    }
  }
}

/** Pourquoi on ne peut pas agrandir la limite de ce type, en clair. */
export function capUpgradeErrorText(
  content: GameContent,
  state: GameState,
  typeId: TroopTypeId,
  error: CapUpgradeError | NotHydrated,
): string {
  switch (error) {
    case "unknown_type":
      return "Ce type de bataillon n'existe plus.";
    case "locked":
      return lockedText(content, state, typeId);
    case "cap_max":
      return "Limite maximale atteinte.";
    case "not_enough_gold":
      return missingGold(capUpgradePrice(content, state, typeId) ?? 0, state.gold);
    case "not_hydrated":
      return NOT_HYDRATED_TEXT;
    default: {
      const unreachable: never = error;
      return unreachable;
    }
  }
}

/** Une action payante : son prix (null = plus rien à acheter), ce qu'elle apporte, la raison d'un refus. */
export interface PaidAction {
  price: number | null;
  gain: string;
  /** null : l'action est permise. */
  reason: string | null;
}

export interface TroopRow {
  id: string;
  typeId: TroopTypeId;
  /** « Bataillon nº 3 » : le numéro ne change jamais, même après une fusion. */
  title: string;
  level: number;
  count: number;
  size: number;
  /** « Niveau 2 · 40 / 200 XP · +6 Force » */
  stats: string;
  /** « En mission » / « De retour » ; null au camp. */
  away: string | null;
  /** Un héros peut en sortir, là, maintenant. */
  promotable: boolean;
  /** Chemin vers le niveau suivant (0 à 1), et ce qu'il y a au bout : l'étoile d'un héros, un niveau, ou rien de plus. */
  xp: { ratio: number; next: "star" | number | null };
  /** La mécanique, en une ligne, là où on la cherche : la feuille du bataillon. null quand le bouton la dit déjà. */
  starLine: string | null;
  spoken: string;
}

export interface TroopGroup {
  typeId: TroopTypeId;
  name: string;
  /** « 2 / 3 » */
  counter: string;
  /** Nombre de bataillons de ce type permis pour l'instant. */
  cap: number;
  spokenHeading: string;
  /** Ce qui débloque ce type ; null s'il l'est déjà. */
  locked: string | null;
  /** Ce qu'un bataillon neuf et complet apporte, du plus fort au plus faible. */
  gains: Gain[];
  abilities: AbilityRow[];
  recruit: PaidAction;
  upgrade: PaidAction;
  troops: TroopRow[];
}

/** « Bataillon nº 3 » pour l'identifiant « t3 » (« Bataillon » si l'identifiant n'a pas de numéro). */
export function troopTitle(troopId: string): string {
  const number = /^t(\d+)$/.exec(troopId)?.[1];
  return number === undefined ? "Bataillon" : `Bataillon nº${NBSP}${number}`;
}

function troopStats(content: GameContent, troop: TroopState): string {
  const xp = isTroopMaxLevel(content, troop.level)
    ? "niveau maximum"
    : `${troop.xp}${NBSP}/${NBSP}${troopXpForLevel(content, troop.level)}${NBSP}XP`;
  return [`Niveau${NBSP}${troop.level}`, xp, gainsText(troopGains(content, troop))].filter((part) => part !== "").join(" · ");
}

/** Puissance d'un bataillon dans chaque caractéristique où il sert. */
function troopGains(content: GameContent, troop: TroopState): Gain[] {
  const type = lookup(content.troopTypes, troop.typeId);
  if (type === undefined) return [];
  return statGains(type.stats)
    .filter(({ stat }) => troopStat(type, stat) === stat)
    .map(({ stat }) => ({ stat, amount: troopPower(content, troop, stat) }));
}

/** « Au niveau 6, l'un d'eux devient un héros. » */
function troopStarLine(content: GameContent, state: GameState, troop: TroopState): string | null {
  if (veteransLeft(content, state, troop.typeId).length === 0) return "Leurs héros sont déjà tous à tes côtés.";
  if (troop.level < content.rules.troopHeroLevel) return `Au niveau${NBSP}${content.rules.troopHeroLevel}, l'un d'eux devient un héros.`;
  return checkPromote(content, state, troop.id) === "troop_busy" ? "À leur retour, l'un d'eux peut devenir un héros." : null;
}

/** Où mène la barre d'expérience d'un bataillon. */
function troopXp(content: GameContent, state: GameState, troop: TroopState): TroopRow["xp"] {
  if (isTroopMaxLevel(content, troop.level)) return { ratio: 1, next: null };
  const next = troop.level + 1;
  const star = next === content.rules.troopHeroLevel && veteransLeft(content, state, troop.typeId).length > 0;
  return { ratio: Math.min(1, Math.max(0, troop.xp / Math.max(1, troopXpForLevel(content, troop.level)))), next: star ? "star" : next };
}

function troopRow(content: GameContent, state: GameState, type: TroopTypeDef, troop: TroopState): TroopRow {
  const instance = activeInstanceOfTroop(state, troop.id);
  const away = instance === undefined ? null : instance.status === "ready" ? "De retour" : "En mission";
  const title = troopTitle(troop.id);
  const stats = troopStats(content, troop);
  const promotable = checkPromote(content, state, troop.id) === null;
  const xp = troopXp(content, state, troop);
  const extra = promotable ? " Un héros peut en sortir." : xp.next === "star" ? " Bientôt un héros." : "";
  return {
    id: troop.id,
    typeId: type.id,
    title,
    level: troop.level,
    count: troop.count,
    size: type.size,
    stats,
    away,
    promotable,
    xp,
    starLine: troopStarLine(content, state, troop),
    spoken: `${title}, ${menLabel(type, troop.count)} sur ${type.size}. ${stats}.${away !== null ? ` ${away}.` : ""}${extra}`,
  };
}

/** Un groupe par type de bataillon, dans l'ordre des données, même sans aucun bataillon. */
export function troopGroups(content: GameContent, state: GameState): TroopGroup[] {
  return Object.values(content.troopTypes).map((type) => {
    const troops = troopsOfType(state, type.id);
    const cap = troopCap(content, state, type.id);
    const recruitError = checkRecruit(content, state, type.id);
    const upgradeError = checkUpgradeCap(content, state, type.id);
    const locked = troopLockLine(content, state, type.id);
    const gains = troopGains(content, { id: "", typeId: type.id, count: type.size, level: 1, xp: 0 });
    return {
      typeId: type.id,
      name: type.name,
      counter: countLabel(troops.length, cap),
      cap,
      spokenHeading: locked !== null ? `${type.name}, pas encore débloqué. ${locked}` : `${type.name}, ${troops.length} sur ${cap}, ${gainsText(gains)}`,
      locked,
      gains,
      abilities: abilityRows(content, type.abilities),
      recruit: {
        price: type.cost,
        gain: `${menLabel(type, type.size)} · ${gainsText(gains)}`,
        reason: recruitError === null ? null : recruitErrorText(content, state, type.id, recruitError),
      },
      upgrade: {
        price: capUpgradePrice(content, state, type.id),
        gain: `Limite${NBSP}: ${cap} → ${battalionsLabel(cap + 1)}`,
        reason: upgradeError === null ? null : capUpgradeErrorText(content, state, type.id, upgradeError),
      },
      troops: troops.map((troop) => troopRow(content, state, type, troop)),
    };
  });
}

/**
 * Ligne « Camp » de l'Accueil : « 2 bataillons au camp · 1 en mission ». Avec le contenu, elle ne propose
 * pas de recruter tant qu'aucun type de bataillon n'est débloqué.
 */
export function campSummary(state: GameState, content?: GameContent): string {
  const total = state.troops.length;
  if (total === 0) {
    const none = content !== undefined && !Object.keys(content.troopTypes).some((id) => isTroopUnlocked(content, state, id));
    return none ? "Aucun bataillon à recruter" : "Recrute des bataillons avec ton or";
  }
  const idle = idleTroops(state).length;
  const away = total - idle;
  if (away === 0) return `${battalionsLabel(idle)} au camp`;
  if (idle === 0) return `${battalionsLabel(away)} en mission`;
  return `${battalionsLabel(idle)} au camp · ${away} en mission`;
}

/** « Bataillon nº 3 recruté : 10 archers. » */
export function recruitedToast(content: GameContent, troop: TroopState): string {
  const type = lookup(content.troopTypes, troop.typeId);
  const title = `${troopTitle(troop.id)} recruté`;
  return type === undefined ? `${title}.` : `${title}${NBSP}: ${menLabel(type, troop.count)}.`;
}

/** « Archers-chasseurs : 4 bataillons au plus. » */
export function upgradedToast(content: GameContent, typeId: TroopTypeId, cap: number): string {
  return `${lookup(content.troopTypes, typeId)?.name ?? "Limite"}${NBSP}: ${battalionsLabel(cap)} au plus.`;
}

// ---------------------------------------------------------------------------------------------------
// Fusion de renfort
// ---------------------------------------------------------------------------------------------------

/** Raison d'un refus de fusion (table exhaustive : une erreur ajoutée ne compile pas). */
export const MERGE_ERROR_TEXT: Record<MergeError | NotHydrated, string> = {
  unknown_troop: "Ce bataillon n'est plus là.",
  same_troop: "Choisis un autre bataillon.",
  different_types: "Seuls deux bataillons du même type fusionnent.",
  troop_busy: "En mission, il ne peut pas fusionner.",
  both_full: `Les deux sont déjà complets${NBSP}: rien à renforcer.`,
  not_hydrated: NOT_HYDRATED_TEXT,
};

/** Les bataillons avec lesquels celui-ci peut fusionner maintenant (même type, au camp, pas tous deux complets). */
export function mergeTargets(content: GameContent, state: GameState, troopId: string): string[] {
  return state.troops.filter((other) => checkMerge(content, state, troopId, other.id) === null).map((other) => other.id);
}

export interface MergePreviewView {
  /** « Bataillon nº 1 + Bataillon nº 3 » */
  title: string;
  count: number;
  size: number;
  stats: string;
  /** « 4 archers en trop quitteront le camp. » ; null si personne ne part. */
  warning: string | null;
  spoken: string;
}

/** Aperçu de la fusion choisie (calculé par le moteur) ; null si elle est refusée. */
export function mergePreviewView(content: GameContent, state: GameState, aId: string, bId: string): MergePreviewView | null {
  const merged = mergePreview(content, state, aId, bId);
  const a = findTroop(state, aId);
  const b = findTroop(state, bId);
  const type = merged === null ? undefined : lookup(content.troopTypes, merged.typeId);
  if (merged === null || a === undefined || b === undefined || type === undefined) return null;
  const surplus = a.count + b.count - merged.count;
  const title = `${troopTitle(aId)} + ${troopTitle(bId)}`;
  const stats = troopStats(content, merged);
  const warning =
    surplus > 0 ? `${menLabel(type, surplus)} en trop ${surplus >= 2 ? "quitteront" : "quittera"} le camp.` : null;
  return {
    title,
    count: merged.count,
    size: type.size,
    stats,
    warning,
    spoken: `Après la fusion${NBSP}: ${menLabel(type, merged.count)} sur ${type.size}. ${stats}.${warning !== null ? ` ${warning}` : ""}`,
  };
}

/** « Fusion faite : Bataillon nº 1, 9 archers. » */
export function mergedToast(content: GameContent, troop: TroopState): string {
  const type = lookup(content.troopTypes, troop.typeId);
  const title = `Fusion faite${NBSP}: ${troopTitle(troop.id)}`;
  return type === undefined ? `${title}.` : `${title}, ${menLabel(type, troop.count)}.`;
}

// ---------------------------------------------------------------------------------------------------
// Un bataillon devient un héros
// ---------------------------------------------------------------------------------------------------

/** Raison d'un refus (table exhaustive : une erreur ajoutée ne compile pas). */
export const PROMOTE_ERROR_TEXT: Record<PromoteError | NotHydrated, string> = {
  unknown_troop: "Ce bataillon n'est plus là.",
  troop_busy: "En mission. Attends leur retour.",
  level_too_low: "Pas encore assez aguerri.",
  no_veteran_left: "Leurs héros sont déjà tous à tes côtés.",
  not_hydrated: NOT_HYDRATED_TEXT,
};

export interface PromotionView {
  troopId: string;
  typeId: TroopTypeId;
  title: string;
  /** « 8 fantassins » : ceux qui rentrent chez eux. */
  leaving: string;
  count: number;
  /** Ce que le héros garde de l'unité, quel qu'il soit. */
  bonus: AbilityRow[];
  /** Ce que l'unité a vécu : des points, pour toujours. */
  legacy: Gain;
  /** Niveau auquel il arrivera. */
  level: number;
  spoken: string;
}

/** Ce qui va se passer si l'on nomme un héros ; null si ce bataillon ne peut pas (ou plus) en donner. */
export function promotionView(content: GameContent, state: GameState, troopId: string): PromotionView | null {
  const troop = findTroop(state, troopId);
  const type = lookup(content.troopTypes, troop?.typeId);
  if (troop === undefined || type === undefined || checkPromote(content, state, troopId) !== null) return null;
  const level = veteranLevel(content, state);
  const kept = type.abilities.filter((id) =>
    veteransLeft(content, state, type.id).every((def) => def.abilities.some((ability) => ability.abilityId === id && ability.level <= level)),
  );
  const { stat, points } = troopLegacy(content, type, troop.deeds);
  const bonus = abilityRows(content, kept);
  const leaving = menLabel(type, troop.count);
  return {
    troopId,
    typeId: type.id,
    title: type.name,
    leaving,
    count: troop.count,
    bonus,
    legacy: { stat, amount: points },
    level,
    spoken: [
      ...bonus.map((ability) => `Il garde ${ability.name}, ${ability.effect}`),
      `Il hérite de ${gainsText([{ stat, amount: points }])}`,
      `Tu perds ${leaving}`,
    ].join(". "),
  };
}

export interface RevealView {
  heroId: HeroId;
  name: string;
  title: string;
  description: string;
  level: number;
  legacy: Gain;
  /** L'unité d'où il sort. */
  typeId: TroopTypeId;
  /** Médaillons qui se rejoignent : un par soldat, entre 3 et 10. */
  soldiers: number;
  spoken: string;
}

/** Le héros qui vient d'apparaître, d'après ce que le moteur a répondu. */
export function revealView(
  content: GameContent,
  outcome: { heroId: HeroId; level: number; legacy: { stat: Stat; points: number }; troop: TroopState },
): RevealView | null {
  const def = lookup(content.heroes, outcome.heroId);
  if (def === undefined) return null;
  const legacy: Gain = { stat: outcome.legacy.stat, amount: outcome.legacy.points };
  return {
    heroId: def.id,
    name: def.name,
    title: def.title,
    description: def.description,
    level: outcome.level,
    legacy,
    typeId: outcome.troop.typeId,
    soldiers: Math.min(10, Math.max(3, outcome.troop.count)),
    spoken: `${def.name}, ${def.title}, niveau${NBSP}${outcome.level}. Héritage${NBSP}: ${gainsText([legacy])}. ${def.description}`,
  };
}

// ---------------------------------------------------------------------------------------------------
// Consommables
// ---------------------------------------------------------------------------------------------------

/** Effet d'un consommable en tête de ligne : « Durée −30 % », « +3 de puissance par héros armé ». */
function effectLine(def: ConsumableDef): string {
  const text = consumableEffectText(def);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Pourquoi on ne peut pas acheter ce consommable, en clair. */
export function buyErrorText(
  content: GameContent,
  state: GameState,
  consumableId: ConsumableId,
  error: BuyError | NotHydrated,
): string {
  switch (error) {
    case "unknown_consumable":
      return "Ce consommable n'existe plus.";
    case "not_enough_gold":
      return missingGold(lookup(content.consumables, consumableId)?.cost ?? 0, state.gold);
    case "not_hydrated":
      return NOT_HYDRATED_TEXT;
    default: {
      const unreachable: never = error;
      return unreachable;
    }
  }
}

export interface ConsumableRow {
  id: ConsumableId;
  name: string;
  description: string;
  effect: string;
  stock: number;
  /** « En stock : 2 », « Aucun en stock ». */
  stockLabel: string;
  price: number;
  reason: string | null;
}

export function consumableRows(content: GameContent, state: GameState): ConsumableRow[] {
  return Object.values(content.consumables).map((def: ConsumableDef) => {
    const stock = consumableStock(state, def.id);
    const error = checkBuyConsumable(content, state, def.id);
    return {
      id: def.id,
      name: def.name,
      description: def.description,
      effect: effectLine(def),
      stock,
      stockLabel: stock > 0 ? `En stock${NBSP}: ${stock}` : "Aucun en stock",
      price: def.cost,
      reason: error === null ? null : buyErrorText(content, state, def.id, error),
    };
  });
}

/** « Bandages : 2 en stock. » */
export function boughtToast(content: GameContent, consumableId: ConsumableId, count: number): string {
  return `${lookup(content.consumables, consumableId)?.name ?? "Achat fait"}${NBSP}: ${count} en stock.`;
}
