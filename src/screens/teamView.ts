// Composition d'une équipe de mission : réserve, pose et retrait des jetons, pied de l'écran, détail de
// la puissance, bilan d'équipe. Fonctions pures, sans React Native (testées sous node).
// Aucune règle de jeu ici : la chance, la durée et la raison d'un refus viennent de `teamBreakdown`.
import type { EmblemName } from "../components/Icon";
import type { LaunchFxKind } from "../components/LaunchFx";
import type { TokenPortrait } from "../components/Token";
import {
  activeInstanceOfHero,
  approachHpFactor,
  chanceBand,
  consumableStock,
  demandOf,
  effectiveMission,
  estimateChance,
  formatChance,
  formatDuration,
  healingUntil,
  heroHp,
  heroMaxHp,
  heroNameInSentence,
  heroPower,
  heroReadyAt,
  isHeroWounded,
  isPotion,
  isTroopBusy,
  isTroopUnlocked,
  lookup,
  minHpToStart,
  missionChest,
  optionsFor,
  partyDurationMs,
  rarityRank,
  spokenDuration,
  troopPower,
  unlockedAbilities,
} from "../game/engine";
import type {
  ChanceBand,
  Condition,
  ConsumableDef,
  Demand,
  FullParty,
  GameContent,
  GameState,
  HeroId,
  MissionDef,
  OptionId,
  Rarity,
  Stat,
  StatDemand,
  TeamBreakdown,
  TeamLine,
} from "../game/engine";
import { missionRewards } from "./chestView";
import type { RewardView } from "./chestView";
import { emblemForId } from "./emblems";
import { START_ERROR_TEXT, allowedHeroes, demandText, describeLock, heroLabel, optionHint, scaledDurationMs, woundedLine } from "./shared";
import { STAT_LOOK } from "./statView";

const NBSP = "\u00A0";

// ---------------------------------------------------------------------------------------------------
// Équipe en cours de composition
// ---------------------------------------------------------------------------------------------------

export type Family = "hero" | "troop" | "consumable";

/** Un jeton : ce que transporte le glisser-déposer. */
export interface Member {
  family: Family;
  id: string;
}

const FAMILY_KEY = { hero: "heroIds", troop: "troopIds", consumable: "consumableIds" } as const satisfies Record<
  Family,
  keyof FullParty
>;

export const EMPTY_PARTY: FullParty = { heroIds: [], troopIds: [], consumableIds: [] };

/** Reconnaît un jeton dans la charge (inconnue) d'un glisser-déposer. */
export function asMember(payload: unknown): Member | null {
  if (typeof payload !== "object" || payload === null) return null;
  const { family, id } = payload as { family?: unknown; id?: unknown };
  if (typeof id !== "string") return null;
  return family === "hero" || family === "troop" || family === "consumable" ? { family, id } : null;
}

export function membersOf(party: FullParty, family: Family): string[] {
  return party[FAMILY_KEY[family]];
}

/** Nombre d'emplacements de cette famille sur la mission. */
export function slotCount(mission: MissionDef, family: Family): number {
  switch (family) {
    case "hero":
      return mission.heroSlots;
    case "troop":
      return mission.troopSlots;
    case "consumable":
      return mission.consumableSlots;
  }
}

/** Les emplacements de cette famille sont-ils ouverts ? Pas de bataillon tant qu'aucun héros n'est posé. */
export function slotsOpen(party: FullParty, family: Family): boolean {
  return family !== "troop" || party.heroIds.length > 0;
}

function withMembers(party: FullParty, family: Family, ids: string[]): FullParty {
  return { ...party, [FAMILY_KEY[family]]: ids };
}

/**
 * Pose un jeton dans l'emplacement `index` de sa famille :
 *  - déjà dans l'équipe : il échange sa place avec l'occupant (ou passe en dernier si la place est vide) ;
 *  - venu de la réserve : il remplace l'occupant, ou prend la première place libre.
 * Même référence si rien ne change (emplacement fermé ou inexistant).
 */
export function placeMember(mission: MissionDef, party: FullParty, member: Member, index: number): FullParty {
  if (!slotsOpen(party, member.family) || index < 0 || index >= slotCount(mission, member.family)) return party;
  const ids = membersOf(party, member.family);
  const from = ids.indexOf(member.id);
  const next = [...ids];
  if (from >= 0) {
    if (from === index || (index >= ids.length && from === ids.length - 1)) return party;
    if (index < ids.length) {
      next[from] = ids[index];
      next[index] = member.id;
    } else {
      next.splice(from, 1);
      next.push(member.id);
    }
  } else if (index < ids.length) {
    next[index] = member.id;
  } else {
    next.push(member.id);
  }
  return withMembers(party, member.family, next);
}

/** Appui simple : première place libre de la famille ; même référence s'il n'y en a pas. */
export function addMember(mission: MissionDef, party: FullParty, member: Member): FullParty {
  const ids = membersOf(party, member.family);
  if (ids.includes(member.id)) return party;
  return placeMember(mission, party, member, ids.length);
}

/** Retire un jeton. Sans héros, les bataillons rentrent au camp eux aussi. */
export function removeMember(party: FullParty, member: Member): FullParty {
  const ids = membersOf(party, member.family);
  if (!ids.includes(member.id)) return party;
  const next = withMembers(party, member.family, ids.filter((id) => id !== member.id));
  return next.heroIds.length === 0 && next.troopIds.length > 0 ? { ...next, troopIds: [] } : next;
}

/** Équipe à l'ouverture de l'écran : le héros imposé, ou le seul héros de l'équipe, s'il peut partir ; sinon vide. */
export function initialParty(content: GameContent, state: GameState, mission: MissionDef, now: number): FullParty {
  const team = Object.keys(state.heroes);
  const heroId = mission.requiredHeroId ?? (team.length === 1 ? team[0] : undefined);
  if (heroId === undefined || lookup(state.heroes, heroId) === undefined) return EMPTY_PARTY;
  if (activeInstanceOfHero(state, heroId) !== undefined || restOf(content, state, heroId, now) !== undefined) return EMPTY_PARTY;
  return { ...EMPTY_PARTY, heroIds: [heroId] };
}

// ---------------------------------------------------------------------------------------------------
// Jetons (réserve et emplacements)
// ---------------------------------------------------------------------------------------------------

/** Ce qui garde un héros au camp : ses blessures, ou la potion qui les soigne. */
export type HeroRest = "wounded" | "healing";

function restOf(content: GameContent, state: GameState, heroId: HeroId, now: number): HeroRest | undefined {
  if (healingUntil(state, heroId, now) !== null) return "healing";
  return isHeroWounded(content, state, heroId, now) ? "wounded" : undefined;
}

export interface TokenView {
  member: Member;
  /** Nom court, écrit sous le jeton. */
  name: string;
  /** Emblème du jeton ; celui de la famille pour un contenu inconnu de l'interface. */
  emblem: EmblemName;
  /** Le portrait à montrer à sa place : un héros ou un bataillon (un vétéran n'a pas d'emblème à lui). */
  portrait?: TokenPortrait;
  /** Points de vie (héros) ou effectif (bataillon). */
  hp: { value: number; max: number } | null;
  /** Petite étiquette : stock d'un consommable. */
  badge?: string;
  /** Puissance d'un héros ou d'un bataillon POUR CE QUI EST DEMANDÉ ; null pour un consommable. */
  power: number | null;
  /** Vrai si le jeton peut être posé. */
  available: boolean;
  /** Pourquoi il ne peut pas l'être (« En mission », « Repos : 1 min »). */
  note?: string;
  /** Le héros reste au camp : trop blessé, ou une potion agit encore. Un appui propose d'aller le soigner. */
  rest?: HeroRest;
  /** Très court, sous le jeton de la réserve : « Chamane », « 1 min », « En mission ». */
  label: string;
  /** Phrase complète pour le lecteur d'écran. */
  spoken: string;
}

/** « La Chamane » → « Chamane » : sous un petit jeton, l'article prend la place du nom. */
export function shortName(name: string): string {
  return name.replace(/^(?:Le|La|Les)[ \u00A0]/, "");
}

const FALLBACK_EMBLEM: Record<Family, EmblemName> = { hero: "prince", troop: "fantassins", consumable: "parchemin" };

export function emblemOf(member: Member): EmblemName {
  return emblemForId(member.id, FALLBACK_EMBLEM[member.family]);
}

/** « 7 archers », « 1 archer », « 6 apprentis ». */
export function unitsLabel(unitName: string, count: number): string {
  return `${count}${NBSP}${unitName}${count > 1 ? "s" : ""}`;
}

/** « Force », « Force et Agilité » : les noms seuls, sans les parts. */
export function demandNames(demand: Demand): string {
  return (typeof demand === "string" ? [demand] : demand.map(({ stat }) => stat)).map((stat) => STAT_LOOK[stat].label).join(" et ");
}

/** « 14 en Force », « 12 en Force et Agilité » (lecteur d'écran). */
function spokenPower(power: number, demand: Demand): string {
  return `${power}${NBSP}en ${demandNames(demand)}`;
}

function heroToken(content: GameContent, state: GameState, heroId: HeroId, now: number, demand: Demand): TokenView {
  const name = heroLabel(content, heroId);
  const hp = { value: heroHp(content, state, heroId, now), max: heroMaxHp(content, heroId) };
  const instance = activeInstanceOfHero(state, heroId);
  const rest = instance === undefined ? restOf(content, state, heroId, now) : undefined;
  let note: string | undefined;
  let label = shortName(name);
  if (instance !== undefined) {
    note = instance.status === "ready" ? "De retour" : "En mission";
    label = note;
  } else if (rest !== undefined) {
    const readyAt = heroReadyAt(content, state, heroId);
    // « Repos », « Soins » : formules neutres en genre (« La Chamane » aussi).
    const word = rest === "healing" ? "Soins" : "Repos";
    const wait = formatDuration(Math.max(1, Math.ceil((readyAt - now) / 1000)));
    note = Number.isFinite(readyAt) ? `${word}${NBSP}: ${wait}` : "Au repos";
    label = Number.isFinite(readyAt) ? wait : note;
  }
  const member: Member = { family: "hero", id: heroId };
  const power = heroPower(content, state, heroId, demand);
  const spoken = [name, spokenPower(power, demand), `${hp.value} points de vie sur ${hp.max}`];
  if (note !== undefined) spoken.push(note);
  return { member, name, emblem: emblemOf(member), portrait: { heroId }, hp, power, available: note === undefined, note, rest, label, spoken: spoken.join(", ") };
}

function troopToken(content: GameContent, state: GameState, troopId: string, demand: Demand): TokenView | null {
  const troop = state.troops.find((t) => t.id === troopId);
  const type = lookup(content.troopTypes, troop?.typeId);
  if (troop === undefined || type === undefined) return null;
  const busy = isTroopBusy(state, troopId);
  const name = unitsLabel(type.unitName, troop.count);
  const power = troopPower(content, troop, demand);
  const spoken = [`${type.name}, ${name}`, `niveau${NBSP}${troop.level}`, spokenPower(power, demand)];
  if (busy) spoken.push("En mission");
  return {
    member: { family: "troop", id: troopId },
    name,
    emblem: emblemOf({ family: "troop", id: type.id }),
    portrait: { typeId: type.id },
    hp: { value: troop.count, max: type.size },
    power,
    available: !busy,
    note: busy ? "En mission" : undefined,
    label: busy ? "En mission" : name,
    spoken: spoken.join(", "),
  };
}

function consumableToken(content: GameContent, state: GameState, consumableId: string): TokenView | null {
  const def = lookup(content.consumables, consumableId);
  if (def === undefined) return null;
  const stock = consumableStock(state, consumableId);
  const member: Member = { family: "consumable", id: consumableId };
  return {
    member,
    name: def.name,
    emblem: emblemOf(member),
    hp: null,
    badge: `×${stock}`,
    power: null,
    available: stock > 0 && !isPotion(def), // une potion se boit au camp
    label: shortName(def.name).split(/[ \u00A0]/)[0],
    spoken: `${def.name}, ${consumableEffectText(def)}, ${stock} en stock`,
  };
}

/** Le jeton d'un membre, avec sa puissance pour ce qui est demandé (`demandOf`) ; null s'il n'existe plus. */
export function tokenOf(content: GameContent, state: GameState, member: Member, now: number, demand: Demand): TokenView | null {
  switch (member.family) {
    case "hero":
      return lookup(state.heroes, member.id) === undefined ? null : heroToken(content, state, member.id, now, demand);
    case "troop":
      return troopToken(content, state, member.id, demand);
    case "consumable":
      return consumableToken(content, state, member.id);
  }
}

/**
 * L'équipe en préparation, sans ceux qui ne peuvent plus partir (en mission, blessés, plus en stock) : la page
 * reste ouverte sous une autre, et la partie change entre-temps. Même référence si tout le monde est là.
 */
export function stillReady(content: GameContent, state: GameState, mission: MissionDef, party: FullParty, now: number): FullParty {
  const demand = demandOf(mission);
  const gone = (["hero", "troop", "consumable"] as const)
    .flatMap((family) => membersOf(party, family).map((id): Member => ({ family, id })))
    .filter((member) => tokenOf(content, state, member, now, demand)?.available !== true);
  return gone.reduce(removeMember, party);
}

/** Héros proposés : toute l'équipe, sauf si la mission n'a qu'une place et qu'elle est réservée. */
function offeredHeroes(content: GameContent, state: GameState, mission: MissionDef): HeroId[] {
  if (mission.requiredHeroId !== undefined && mission.heroSlots <= 1) return allowedHeroes(content, state, mission);
  return Object.keys(content.heroes).filter((id) => lookup(state.heroes, id) !== undefined);
}

/**
 * La réserve, famille par famille : ce qui n'est pas posé, du plus fort au plus faible pour ce que la
 * mission demande (`mission` : celle de l'approche, voir `effectiveMission`). Les indisponibles viennent en
 * dernier. Une famille sans emplacement sur cette mission est vide ; un consommable épuisé n'apparaît pas,
 * une potion non plus (elle se boit au camp).
 */
export function reserveTokens(
  content: GameContent,
  state: GameState,
  mission: MissionDef,
  party: FullParty,
  now: number,
): Record<Family, TokenView[]> {
  const demand = demandOf(mission);
  const collect = (family: Family, ids: readonly string[]): TokenView[] => {
    if (slotCount(mission, family) <= 0) return [];
    const views = ids
      .filter((id) => !membersOf(party, family).includes(id))
      .map((id) => tokenOf(content, state, { family, id }, now, demand))
      .filter((view): view is TokenView => view !== null)
      .sort((a, b) => (b.power ?? 0) - (a.power ?? 0));
    return [...views.filter((v) => v.available), ...views.filter((v) => !v.available)];
  };
  return {
    hero: collect("hero", offeredHeroes(content, state, mission)),
    troop: collect("troop", state.troops.map((troop) => troop.id)),
    consumable: collect("consumable", Object.keys(content.consumables)).filter((v) => v.available),
  };
}

/** Un jeton est-il accepté par les emplacements de cette famille ? (disponible, famille ouverte) */
export function acceptsMember(
  content: GameContent,
  state: GameState,
  mission: MissionDef,
  party: FullParty,
  family: Family,
  payload: unknown,
  now: number,
): boolean {
  const member = asMember(payload);
  if (member === null || member.family !== family || !slotsOpen(party, family) || slotCount(mission, family) <= 0) return false;
  return tokenOf(content, state, member, now, demandOf(mission))?.available === true;
}

/** Pourquoi un appui sur ce jeton de la réserve ne pose rien. */
export function addRefusedText(party: FullParty, family: Family): string {
  return slotsOpen(party, family) ? "Plus de place." : "Pose d'abord un héros.";
}

/** Ce que dit la réserve quand une famille n'a rien à proposer. */
export function emptyReserveText(content: GameContent, state: GameState, mission: MissionDef, party: FullParty, family: Family): string {
  if (family === "hero") {
    const imposed = lookup(content.heroes, mission.requiredHeroId);
    return imposed !== undefined && mission.heroSlots <= 1
      ? `Une seule place, pour ${heroNameInSentence(imposed.name)}.`
      : "Tous tes héros sont en place.";
  }
  if (membersOf(party, family).length > 0) return "Tout est dans l'équipe.";
  if (family === "consumable") return "Rien en stock. Achètes-en au Camp.";
  return Object.keys(content.troopTypes).some((typeId) => isTroopUnlocked(content, state, typeId))
    ? "Aucun bataillon. Recrutes-en au Camp."
    : "Aucun bataillon. Une mission secondaire en débloque.";
}

/** Familles proposées par la réserve : celles qui ont au moins un emplacement sur cette mission. */
export function offeredFamilies(mission: MissionDef): Family[] {
  return (["hero", "troop", "consumable"] as const).filter((family) => slotCount(mission, family) > 0);
}

/** Capacités acquises d'un héros, ou celles d'un bataillon (un consommable n'en a pas). */
function abilitiesOf(content: GameContent, state: GameState, member: Member): readonly string[] {
  if (member.family === "hero") return unlockedAbilities(content, state, member.id);
  if (member.family !== "troop") return [];
  return lookup(content.troopTypes, state.troops.find((t) => t.id === member.id)?.typeId)?.abilities ?? [];
}

/** Une capacité de ce membre s'applique-t-elle aux adversaires, ou à l'une des caractéristiques demandées ? (petite flèche sur son jeton) */
export function answersMission(content: GameContent, state: GameState, mission: MissionDef, member: Member): boolean {
  const demand = demandOf(mission);
  return abilitiesOf(content, state, member).some((id) => {
    const effect = lookup(content.abilities, id)?.effect;
    return (effect?.type === "vsTrait" && mission.traits.includes(effect.trait)) || (effect?.type === "onStat" && demand.some(({ stat }) => stat === effect.stat));
  });
}

/** Caractéristiques des adversaires auxquelles l'équipe répond déjà. */
export function answeredTraits(content: GameContent, breakdown: Pick<TeamBreakdown, "lines">): string[] {
  const traits = breakdown.lines.flatMap((line) => {
    if (line.kind !== "ability" || !line.active) return [];
    const effect = lookup(content.abilities, line.abilityId)?.effect;
    return effect?.type === "vsTrait" ? [effect.trait] : [];
  });
  return [...new Set(traits)];
}

/** Effet d'un consommable en clair : « durée −30 % », « +3 de puissance par héros armé »… */
export function consumableEffectText(def: ConsumableDef): string {
  const effect = def.effect;
  const less = (factor: number): string => `−${Math.round((1 - factor) * 100)}${NBSP}%`;
  switch (effect.type) {
    case "duration":
      return `durée ${less(effect.factor)}`;
    case "power":
      return `+${effect.amount} de puissance`;
    case "weapons":
      return `+${effect.perHero} de puissance par héros armé`;
    case "troopLosses":
      return `pertes des bataillons ${less(effect.factor)}`;
    case "heroLosses":
      return `blessures des héros ${less(effect.factor)}`;
    case "heal":
      return `soigne ${Math.round(effect.share * 100)}${NBSP}% de la vie en ${formatDuration(effect.seconds)}`;
    default: {
      const exhaustive: never = effect;
      return exhaustive;
    }
  }
}

// ---------------------------------------------------------------------------------------------------
// Blessures
// ---------------------------------------------------------------------------------------------------

/** « −13 » ; « 0 » quand il n'y a rien à perdre. */
export function lossLabel(hp: number): string {
  return hp > 0 ? `−${hp}` : "0";
}

const FRACTIONS: Readonly<Record<string, string>> = { "0.25": "¼", "0.5": "½", "0.75": "¾", "1.5": "1½" };

/** Ce qu'une approche fait aux blessures : « ×½ », « ×1,3 ». */
export function woundLabel(factor: number): string {
  const rounded = Math.round(factor * 100) / 100;
  return `×${FRACTIONS[String(rounded)] ?? String(rounded).replace(".", ",")}`;
}

/** Ce que risque un héros posé, approche et consommables compris. */
export interface RiskView {
  heroId: HeroId;
  name: string;
  hp: { value: number; max: number };
  /** Points de vie perdus si la mission réussit, si elle échoue (jamais plus que ce qui lui reste). */
  onSuccess: number;
  onFailure: number;
  /** Un échec le laisserait trop blessé pour repartir aussitôt. */
  grounded: boolean;
  /** « 4 points de vie en cas de réussite, 13 en cas d'échec ». */
  spoken: string;
}

/** Un par héros posé, dans l'ordre des emplacements. Les chiffres sont ceux du moteur (`hpRisk`). */
export function riskViews(content: GameContent, state: GameState, breakdown: Pick<TeamBreakdown, "hpRisk">, now: number): RiskView[] {
  return breakdown.hpRisk.map(({ heroId, onSuccess, onFailure }) => {
    const value = heroHp(content, state, heroId, now);
    return {
      heroId,
      name: heroLabel(content, heroId),
      hp: { value, max: heroMaxHp(content, heroId) },
      onSuccess,
      onFailure,
      grounded: value - onFailure < minHpToStart(content, heroId),
      spoken: `risque ${onSuccess}${NBSP}points de vie en cas de réussite, ${onFailure} en cas d'échec`,
    };
  });
}

/** Le plus lourd de l'équipe, pour un seul coup d'œil ; null sans héros. */
export function worstRisk(risks: readonly RiskView[]): { onSuccess: number; onFailure: number } | null {
  if (risks.length === 0) return null;
  return { onSuccess: Math.max(...risks.map((risk) => risk.onSuccess)), onFailure: Math.max(...risks.map((risk) => risk.onFailure)) };
}

// ---------------------------------------------------------------------------------------------------
// Approches
// ---------------------------------------------------------------------------------------------------

/** La voie qui ouvre une approche : son nom, le héros qui la suit, sa caractéristique (la couleur de la marque). */
export interface PathMark {
  heroId: HeroId;
  name: string;
  stat: Stat;
}

/** Une approche d'un coup d'œil : ce qu'elle demande, la chance de l'équipe posée, la durée, le coffre, les blessures. */
export interface ApproachView {
  id: OptionId;
  label: string;
  /** Les parts du cadran : la principale d'abord. */
  demand: StatDemand[];
  /** null tant qu'aucun héros n'est posé. */
  chance: number | null;
  band: ChanceBand | null;
  durationMs: number;
  chest: Rarity;
  /** Ce qu'elle fait aux blessures des héros : 1 = comme la mission. */
  wounds: number;
  /** Ouverte par la voie d'un héros ; null pour une approche offerte à tous. */
  path: PathMark | null;
  /** Phrase complète pour le lecteur d'écran. */
  spoken: string;
}

/** La première voie citée par une condition. */
function pathOf(content: GameContent, condition: Condition | undefined): PathMark | null {
  if (condition?.type === "all" || condition?.type === "any") {
    for (const child of condition.of) {
      const mark = pathOf(content, child);
      if (mark !== null) return mark;
    }
    return null;
  }
  if (condition?.type !== "heroPath") return null;
  const def = lookup(content.heroes, condition.heroId)?.paths?.find((path) => path.id === condition.pathId);
  return def === undefined ? null : { heroId: condition.heroId, name: def.name, stat: def.stat };
}

/**
 * Les approches proposées MAINTENANT (`optionsFor` : celles d'une voie qu'on ne suit pas restent cachées), dans
 * l'ordre des données. Le refus est à part (`declineOption`).
 */
export function approachViews(
  content: GameContent,
  state: GameState,
  mission: MissionDef,
  party: FullParty,
  chestLabel: Readonly<Record<Rarity, string>>,
  timeScale = 1,
): ApproachView[] {
  return optionsFor(content, state, mission).map((option) => {
    const played = effectiveMission(mission, option.id);
    const demand = demandOf(played);
    const chance = party.heroIds.length > 0 ? estimateChance(content, state, mission.id, party, option.id) : null;
    const durationMs = scaledDurationMs(partyDurationMs(content, played, party.consumableIds), timeScale);
    const chest = missionChest(content, state, played);
    const wounds = approachHpFactor(mission, option.id);
    const path = pathOf(content, option.when);
    const spoken = [option.label, `demande${NBSP}: ${demandText(demand)}`];
    if (path !== null) spoken.push(`ouverte par «${NBSP}${path.name}${NBSP}»`);
    if (chance !== null) spoken.push(`${formatChance(chance)} de réussite`);
    spoken.push(spokenDuration(Math.round(durationMs / 1000)), chestLabel[chest]);
    if (wounds !== 1) spoken.push(`blessures ${woundLabel(wounds)}`);
    const { hint } = optionHint(mission, option);
    if (hint !== undefined) spoken.push(hint);
    return { id: option.id, label: option.label, demand, chance, band: chance === null ? null : chanceBand(chance), durationMs, chest, wounds, path, spoken: spoken.join(". ") };
  });
}

/** Ce que la fiche peut promettre : seulement ce qui est vrai, que l'approche soit choisie ou non. */
export interface MissionFacts {
  /** Caractéristiques principales possibles, sans doublon : le cadran éteint les montre toutes en attendant le choix. */
  stats: Stat[];
  /** Ce qui est demandé (la principale d'abord) ; null tant que cela dépend de l'approche. */
  demand: StatDemand[] | null;
  /** Durée du lancement ; null tant qu'elle dépend de l'approche. */
  durationMs: number | null;
  /** Coffres possibles, du plus simple au plus beau : un seul dès que l'approche est choisie. */
  chests: Rarity[];
  /** Récompenses certaines. */
  rewards: RewardView[];
  /** Vrai si le reste des récompenses dépend de l'approche. */
  partial: boolean;
}

/** `optionId` null, ou le refus : aucune approche n'est choisie, on ne garde que ce que toutes ont en commun. */
export function missionFacts(
  content: GameContent,
  state: GameState,
  mission: MissionDef,
  optionId: OptionId | null,
  consumableIds: readonly string[],
  timeScale = 1,
): MissionFacts {
  const options = optionsFor(content, state, mission);
  const every = options.length > 0 ? options.map((option) => effectiveMission(mission, option.id)) : [mission];
  const variants = options.some((option) => option.id === optionId) ? [effectiveMission(mission, optionId)] : every;
  const durations = new Set(variants.map((variant) => scaledDurationMs(partyDurationMs(content, variant, consumableIds), timeScale)));
  const promised = variants.map((variant) => missionRewards(content, state, variant));
  const rewards = promised[0].filter((reward) =>
    promised.every((list) => list.some((other) => other.key === reward.key && other.value === reward.value)),
  );
  const demands = variants.map(demandOf);
  return {
    stats: [...new Set(every.map((variant) => variant.stat))],
    demand: new Set(demands.map(demandText)).size === 1 ? demands[0] : null,
    durationMs: durations.size === 1 ? [...durations][0] : null,
    chests: [...new Set(variants.map((variant) => missionChest(content, state, variant)))].sort((a, b) => rarityRank(a) - rarityRank(b)),
    rewards,
    partial: promised.some((list) => list.length > rewards.length),
  };
}

// ---------------------------------------------------------------------------------------------------
// Pied et détail de la puissance
// ---------------------------------------------------------------------------------------------------

/** Qui part : « Pierre », « Pierre et son équipe ». */
export function partyLabel(content: GameContent, party: Pick<FullParty, "heroIds" | "troopIds">): string {
  const chief = party.heroIds[0];
  if (chief === undefined) return "Personne";
  const name = heroLabel(content, chief);
  return party.heroIds.length + party.troopIds.length > 1 ? `${name} et son équipe` : name;
}

/** Phrase écrite au-dessus de « Lancer la mission » ; le bouton n'est actif que si le moteur ne refuse rien. */
export function teamSummary(
  content: GameContent,
  state: GameState,
  mission: MissionDef,
  party: FullParty,
  breakdown: TeamBreakdown,
  awaitingOption: boolean,
): { summary: string; canLaunch: boolean } {
  const { error } = breakdown;
  if (error === null) {
    return {
      summary: `${partyLabel(content, party)} · ${formatChance(breakdown.chance)} de réussite · retour dans ${formatDuration(breakdown.durationMs / 1000)}`,
      canLaunch: true,
    };
  }
  let summary = START_ERROR_TEXT[error];
  if (error === "no_hero") summary = awaitingOption ? "Choisis une approche" : "Pose un héros";
  else if (error === "locked") summary = describeLock(content, state, mission) ?? summary;
  else if (error === "wrong_hero" && mission.requiredHeroId !== undefined) {
    summary = `Il faut ${heroLabel(content, mission.requiredHeroId)} dans l'équipe.`;
  } else if (error === "hero_wounded" && party.heroIds.length === 1) summary = woundedLine(content, party.heroIds[0]);
  else if (error === "hero_healing" && party.heroIds.length === 1) summary = `${heroLabel(content, party.heroIds[0])} se soigne encore.`;
  return { summary, canLaunch: false };
}

/** Libellé du bouton de lancement : l'action quand elle est possible, sinon ce qu'il manque. */
export function launchLabel(breakdown: TeamBreakdown, summary: { summary: string; canLaunch: boolean }): string {
  if (breakdown.error === "locked") return "Verrouillée"; // la raison est écrite sous le titre
  if (breakdown.error === "done") return "Déjà réussie";
  // Un bouton ne porte pas de point final.
  return summary.canLaunch ? `Lancer · ${formatDuration(breakdown.durationMs / 1000)}` : summary.summary.replace(/\.$/, "");
}

/** Toast de lancement, avec la durée réelle (parchemin compris). */
export function teamLaunchToast(content: GameContent, party: FullParty, durationMs: number): string {
  return `Mission lancée — ${partyLabel(content, party)} · retour dans ${formatDuration(durationMs / 1000)}`;
}

export interface PowerLineView {
  key: string;
  label: string;
  /** Précision : « contre Solides », « durée −30 % ». */
  detail?: string;
  /** « +6 », ou null pour un effet qui ne touche pas la puissance. */
  amount: string | null;
  kind: TeamLine["kind"];
}

/** « de Force », « d'Agilité ». */
export function ofStat(stat: Stat): string {
  const { label } = STAT_LOOK[stat];
  return /^[AEIOUÉ]/.test(label) ? `d'${label}` : `de ${label}`;
}

function abilityDetail(content: GameContent, abilityId: string, owner: string): string {
  const effect = lookup(content.abilities, abilityId)?.effect;
  if (effect?.type === "vsTrait") {
    const trait = lookup(content.traits, effect.trait)?.name;
    if (trait !== undefined) return `${owner} · contre «${NBSP}${trait}${NBSP}»`;
  }
  if (effect?.type === "onStat") return `${owner} · mission ${ofStat(effect.stat)}`;
  if (effect?.type === "perTroop") return `${owner} · +${effect.power} par bataillon`;
  if (effect?.type === "withHero") return `${owner} · avec ${heroLabel(content, effect.heroId)}`;
  return owner;
}

/**
 * Le détail de la puissance, ligne par ligne ; une capacité sans effet sur cette mission n'est pas montrée.
 * `demand` : ce que l'approche choisie demande, pour nommer les deux caractéristiques d'un héros.
 */
export function powerLines(content: GameContent, breakdown: Pick<TeamBreakdown, "lines">, demand?: Demand): PowerLineView[] {
  return breakdown.lines.flatMap((line): PowerLineView[] => {
    switch (line.kind) {
      case "hero": {
        const gear = line.detail.equipment;
        const names = demandNames(demand ?? line.detail.stat);
        return [{ key: `h-${line.heroId}`, kind: line.kind, label: line.name, detail: gear > 0 ? `${names}, dont équipement +${gear}` : names, amount: `+${line.amount}` }];
      }
      case "troop":
        return [{ key: `t-${line.troopId}`, kind: line.kind, label: line.name, amount: `+${line.amount}` }];
      case "leader":
        return [{ key: `l-${line.heroId}`, kind: line.kind, label: STAT_LOOK.meneur.label, detail: `${line.name} renforce les bataillons`, amount: `+${line.amount}` }];
      case "ability":
        if (!line.active) return [];
        return [
          {
            key: `a-${line.owner.id}-${line.abilityId}`,
            kind: line.kind,
            label: line.name,
            detail: abilityDetail(content, line.abilityId, line.owner.name),
            amount: `+${line.amount}`,
          },
        ];
      case "consumable": {
        const def = lookup(content.consumables, line.consumableId);
        return [
          {
            key: `c-${line.consumableId}`,
            kind: line.kind,
            label: line.name,
            detail: def !== undefined ? consumableEffectText(def) : undefined,
            amount: line.amount !== 0 ? `+${line.amount}` : null,
          },
        ];
      }
      default: {
        const exhaustive: never = line;
        return exhaustive;
      }
    }
  });
}

// ---------------------------------------------------------------------------------------------------
// Effet de lancement
// ---------------------------------------------------------------------------------------------------

const LAUNCH_FX: Readonly<Record<string, LaunchFxKind>> = { pierre: "pluie", chamane: "foudre", prince: "lame" };

/** L'effet plein écran du chef de mission : l'eau pour Pierre, l'éclair pour la Chamane, la lame pour le Prince. */
export function launchFxOf(chiefId: HeroId | undefined): LaunchFxKind {
  return lookup(LAUNCH_FX, chiefId) ?? "neutre";
}
