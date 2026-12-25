// Aides PURES partagées par les écrans : libellés et petites phrases dérivées du contenu et de l'état.
// Aucun import de React Native ni de src/data (le contenu est toujours passé en paramètre) : ce fichier
// est testé sous node (shared.test.ts). Aucune règle de jeu ici : tout calcul vient de src/game.
import { oathFlag, oathSteps } from "../game/paths";
import {
  CHANCE_BAND_LABELS,
  CHRONICLE_CATEGORIES,
  EQUIPMENT_SLOTS,
  START_FLAG,
  STATS,
  accessCondition,
  activeInstancesOfMission,
  arcOf,
  arcSteps,
  canHeroUse,
  canLaunch,
  chanceBand,
  chroniclesOfCategory,
  demandOf,
  effectiveMission,
  eligibleHeroes,
  estimateChance,
  evalCondition,
  formatChance,
  formatDuration,
  freeCopies,
  heroNameInSentence,
  heroPower,
  idleTroops,
  instanceHeroIds,
  isChronicleRevealed,
  isCheating,
  isMaxLevel,
  isRepeatable,
  lookup,
  missionChest,
  missionLocation,
  missionStatus,
  optionsFor,
  ownedCopies,
  partyDurationMs,
  spokenDuration,
  splitParagraphs,
  statsOf,
  troopPower,
  xpForLevel,
} from "../game/engine";
import type {
  ChoiceOptionDef,
  ChronicleCategory,
  ChronicleDef,
  ChronicleId,
  Condition,
  EquipmentSlot,
  FullParty,
  GameContent,
  GameState,
  HeroId,
  ItemDef,
  ItemId,
  MissionDef,
  MissionId,
  MissionInstance,
  MissionResult,
  OathDef,
  OathId,
  Rarity,
  StartError,
  StatDemand,
  Stats,
  Unlocks,
} from "../game/engine";
import type { Tab } from "../nav/nav";
import type { NotificationPermission } from "../services/missionNotifications";
import { STAT_LOOK, statGains } from "./statView";

const NBSP = "\u00A0";

/** Nom du jeu tel qu'il est affiché (le même que `expo.name` dans app.json). */
export const GAME_TITLE = "L'Âme des Dragons";

/** Libellés des emplacements d'équipement. */
export const SLOT_LABELS: Record<EquipmentSlot, string> = { weapon: "Arme", armor: "Armure", trinket: "Bijou" };

/** Libellés des catégories de chroniques (onglet Histoire et écran de lecture). */
export const CHRONICLE_CATEGORY_LABELS: Record<ChronicleCategory, string> = {
  lieu: "Lieux",
  personnage: "Personnages et créatures",
  culte: "Dieux et cultes",
  magie: "Magie et dragons",
};

/**
 * Temps restant d'une instance (ms), borné entre 0 et la durée de l'instance : on n'affiche jamais un
 * temps restant supérieur à la durée de la mission (même horloge que la barre de progression, qui va
 * de `startTime` à `endTime`).
 */
export function instanceRemainingMs(instance: MissionInstance, now: number): number {
  const total = Math.max(0, instance.endTime - instance.startTime);
  return Math.min(total, Math.max(0, instance.endTime - now));
}

/** Avancement de la barre d'XP entre 0 et 1 (pleine au niveau maximum). */
export function xpRatio(content: GameContent, level: number, xp: number): number {
  if (isMaxLevel(content, level)) return 1;
  const needed = xpForLevel(content, level);
  return needed > 0 ? Math.min(1, Math.max(0, xp / needed)) : 0;
}

/** « 1 pièce », « 5 pièces » (le pluriel commence à deux). */
export function piecesLabel(count: number): string {
  return `${count}${NBSP}${count >= 2 ? "pièces" : "pièce"}`;
}

/** « 5 pièces d'or » (lecteur d'écran). */
export function spokenGold(amount: number): string {
  return `${piecesLabel(amount)} d'or`;
}

/** « +3 Force », « +2 Force · +1 Meneur » : ce qu'apporte un objet ou un don, du plus fort au plus faible. */
export function statsText(stats: Partial<Stats> | undefined): string {
  return statGains(stats)
    .map(({ stat, amount }) => `${amount > 0 ? "+" : "−"}${Math.abs(amount)}${NBSP}${STAT_LOOK[stat].label}`)
    .join(" · ");
}

/** Durée affichée, avec le réglage de développement « missions plus courtes » : le calcul du lancement (moteur). */
export function scaledDurationMs(durationMs: number, timeScale: number): number {
  return Math.max(1000, Math.round(durationMs * timeScale));
}

/**
 * Sur-titre d'une mission : « Mission secondaire » (« · Pierre » si elle lui est propre), ou
 * « Pierre · Chapitre 3 » pour un chapitre de la quête principale.
 */
export function missionOverline(content: GameContent, missionId: MissionId): string {
  const mission = lookup(content.missions, missionId);
  if (mission === undefined || mission.kind === "contrat") {
    const owner = lookup(content.heroes, mission?.requiredHeroId)?.name;
    return owner !== undefined ? `Mission secondaire · ${owner}` : "Mission secondaire";
  }
  const arc = arcOf(content, mission.id);
  if (arc === undefined) return "Histoire";
  const hero = lookup(content.heroes, arc.heroId);
  const chapter = `Chapitre${NBSP}${arc.missionIds.indexOf(mission.id) + 1}`;
  return hero !== undefined ? `${hero.name} · ${chapter}` : chapter;
}

/** Première condition non remplie d'un arbre de conditions (null si tout est rempli). */
function firstUnmet(content: GameContent, condition: Condition, state: GameState): Condition | null {
  if (evalCondition(content, condition, state)) return null;
  if (condition.type === "all") {
    for (const child of condition.of) {
      const unmet = firstUnmet(content, child, state);
      if (unmet !== null) return unmet;
    }
    return condition;
  }
  if (condition.type === "any" && condition.of.length > 0) {
    // Aucune branche n'est remplie : on décrit la première.
    return firstUnmet(content, condition.of[0], state) ?? condition;
  }
  return condition;
}

/** Le serment que ce drapeau retient (undefined pour tout autre drapeau). */
function oathOfFlag(content: GameContent, key: string): OathDef | undefined {
  return oathSteps(content).find((step) => oathFlag(step.oath.id) === key)?.oath;
}

/** Ce qui manque pour entrer dans la mission (null si rien ne manque, et en mode triche). */
function unmetAccess(content: GameContent, state: GameState, mission: MissionDef): Condition | null {
  const access = accessCondition(content, mission);
  return access === undefined || isCheating(state) ? null : firstUnmet(content, access, state);
}

/** Numéro d'un chapitre lointain, dont le titre ne se dit pas encore (l'onglet Histoire écrit « ??? ») ; null sinon. */
function farChapter(content: GameContent, state: GameState, missionId: MissionId): number | null {
  const arc = arcOf(content, missionId);
  if (arc === undefined) return null;
  const locked = arcSteps(content, state, arc.id).filter((step) => step.status === "locked");
  return locked.slice(1).some((step) => step.mission.id === missionId) ? arc.missionIds.indexOf(missionId) + 1 : null;
}

function describeCondition(content: GameContent, state: GameState, condition: Condition): string {
  if (condition.type === "missionSucceeded") {
    const required = lookup(content.missions, condition.missionId);
    if (required !== undefined) {
      const far = farChapter(content, state, required.id);
      if (far !== null) return `réussir le chapitre${NBSP}${far}`;
      const times = condition.atLeast ?? 1;
      const quoted = `«${NBSP}${required.name}${NBSP}»`;
      return times > 1 ? `réussir ${times}${NBSP}fois ${quoted}` : `réussir ${quoted}`;
    }
  }
  if (condition.type === "heroLevel") {
    const hero = lookup(content.heroes, condition.heroId);
    if (hero !== undefined) return `amener ${heroNameInSentence(hero.name)} au niveau${NBSP}${condition.atLeast}`;
  }
  if (condition.type === "heroOwned") {
    const hero = lookup(content.heroes, condition.heroId);
    if (hero !== undefined) return `avoir ${heroNameInSentence(hero.name)} dans l'équipe`;
  }
  if (condition.type === "flag") {
    const oath = oathOfFlag(content, condition.key);
    if (oath !== undefined) return `prononcer le serment «${NBSP}${oath.title}${NBSP}»`;
  }
  return "avancer dans l'histoire";
}

/**
 * Verrou écrit en clair : « Pour débloquer : réussir « Le camp des gnolls ». » (mission secondaire) ou
 * « Pour continuer : … » (chapitre). null si la condition d'accès de la mission est remplie, et en mode
 * triche, où rien n'est verrouillé.
 * La condition vient du moteur (`accessCondition`) ; seule sa traduction en phrase est faite ici.
 */
export function describeLock(content: GameContent, state: GameState, mission: MissionDef): string | null {
  const unmet = unmetAccess(content, state, mission);
  if (unmet === null) return null;
  const prefix = mission.kind === "histoire" ? "Pour continuer" : "Pour débloquer";
  return `${prefix}${NBSP}: ${describeCondition(content, state, unmet)}.`;
}

/**
 * Le serment à prononcer pour ouvrir ce chapitre : le verrou affiché mène alors à lui d'un appui.
 * null si la mission attend autre chose (le chapitre qui ouvre ce serment n'est pas encore réussi, par exemple).
 */
export function lockOathId(content: GameContent, state: GameState, mission: MissionDef): OathId | null {
  const unmet = unmetAccess(content, state, mission);
  return unmet?.type === "flag" ? (oathOfFlag(content, unmet.key)?.id ?? null) : null;
}

// ---------------------------------------------------------------------------------------------------
// Histoire : chroniques groupées par catégorie, pastille « Nouveau », lecteur, points des onglets
// ---------------------------------------------------------------------------------------------------

/**
 * Sous-titre de l'onglet Histoire. Il ne promet que ce que le contenu contient : des chapitres s'il y a
 * un récit (au moins un arc), sinon des fiches (au Jalon 1, l'onglet ne montre que des chroniques).
 */
export function storySubtitle(content: GameContent): string {
  return content.arcs.length > 0 ? "Le livre, chapitre après chapitre" : "Le livre, fiche après fiche";
}

/** Ce qui s'affiche à la place du titre d'une chronique verrouillée (son vrai titre n'est jamais montré). */
export const LOCKED_CHRONICLE_TITLE = "???";

/** Texte de la pastille d'une chronique révélée et jamais ouverte. */
export const NEW_BADGE_LABEL = "Nouveau";

/** Phrase affichée tant qu'aucune chronique n'est révélée. */
export const STORY_EMPTY_TEXT = `Rien à lire pour l'instant. Envoie un héros${NBSP}: il reviendra avec des histoires.`;

/** Complément lu après « Histoire » sur l'onglet tant qu'une chronique révélée n'a pas été ouverte. */
export const STORY_TAB_NEW_LABEL = "du nouveau à lire";

/** Compteur « 3 / 7 » (insécable : il ne se coupe jamais en fin de ligne). */
export function countLabel(done: number, total: number): string {
  return `${done}${NBSP}/${NBSP}${total}`;
}

/** Première ligne du texte d'une chronique (son premier paragraphe) ; undefined si le texte est vide. */
export function chronicleExcerpt(chronicle: ChronicleDef): string | undefined {
  return splitParagraphs(chronicle.text)[0];
}

/** « Indice : … » d'une chronique verrouillée ; undefined si les données ne donnent pas d'indice. */
export function chronicleHintLine(chronicle: ChronicleDef): string | undefined {
  const hint = chronicle.hint?.trim() ?? "";
  return hint === "" ? undefined : `Indice${NBSP}: ${hint}`;
}

/** Une ligne de l'onglet Histoire. Verrouillée : ni son titre ni son texte ne figurent ici. */
export interface ChronicleRow {
  id: ChronicleId;
  revealed: boolean;
  /** Titre de la chronique, ou « ??? » tant qu'elle est verrouillée. */
  title: string;
  /** Révélée : première ligne du texte. Verrouillée : « Indice : … » (absent sans indice). */
  detail?: string;
  /** Révélée et jamais ouverte : pastille « Nouveau ». Toujours faux pour une chronique verrouillée. */
  isNew: boolean;
  /** Libellé lu par le lecteur d'écran (la pastille et le cadenas y sont dits en mots). */
  spoken: string;
}

export interface ChronicleGroup {
  category: ChronicleCategory;
  revealedCount: number;
  total: number;
  /** « Lieux · 3 / 7 » (affiché en capitales par le style de sur-titre). */
  heading: string;
  /** « Lieux, 3 sur 7 » */
  spokenHeading: string;
  /** Lignes révélées d'abord, verrouillées ensuite ; ordre des données dans chaque partie. */
  rows: ChronicleRow[];
}

export interface ChronicleList {
  revealedCount: number;
  total: number;
  /** « 3 / 7 » */
  counter: string;
  /** « Chroniques, 3 sur 7 » */
  spokenCounter: string;
  /** Une catégorie sans aucune chronique n'a pas de groupe. */
  groups: ChronicleGroup[];
}

function chronicleRow(chronicle: ChronicleDef, revealed: boolean, seen: readonly string[]): ChronicleRow {
  if (!revealed) {
    const detail = chronicleHintLine(chronicle);
    return {
      id: chronicle.id,
      revealed: false,
      title: LOCKED_CHRONICLE_TITLE,
      detail,
      isNew: false,
      spoken: detail !== undefined ? `Chronique verrouillée. ${detail}` : "Chronique verrouillée.",
    };
  }
  const isNew = !seen.includes(chronicle.id);
  return {
    id: chronicle.id,
    revealed: true,
    title: chronicle.title,
    detail: chronicleExcerpt(chronicle),
    isNew,
    spoken: isNew ? `${chronicle.title}, nouveau` : chronicle.title,
  };
}

/**
 * Bloc « Chroniques » de l'onglet Histoire : un groupe par catégorie (ordre du moteur, catégories vides
 * masquées), les chroniques révélées d'abord. La révélation vient du moteur (`isChronicleRevealed`) ;
 * `seenChronicleIds` vient des préférences (chroniques déjà ouvertes dans le lecteur).
 */
export function chronicleList(content: GameContent, state: GameState, seenChronicleIds: readonly string[]): ChronicleList {
  const groups: ChronicleGroup[] = [];
  for (const category of CHRONICLE_CATEGORIES) {
    // Une fiche de voie ne se compte qu'une fois révélée : certaines resteront fermées selon les serments.
    const all = chroniclesOfCategory(content, category).filter(
      (chronicle) => chronicle.revealedWhen?.type !== "heroPath" || isChronicleRevealed(content, state, chronicle.id),
    );
    if (all.length === 0) continue;
    const revealed = all.filter((chronicle) => isChronicleRevealed(content, state, chronicle.id));
    const locked = all.filter((chronicle) => !revealed.includes(chronicle));
    const label = CHRONICLE_CATEGORY_LABELS[category];
    groups.push({
      category,
      revealedCount: revealed.length,
      total: all.length,
      heading: `${label} · ${countLabel(revealed.length, all.length)}`,
      spokenHeading: `${label}, ${revealed.length} sur ${all.length}`,
      rows: [
        ...revealed.map((chronicle) => chronicleRow(chronicle, true, seenChronicleIds)),
        ...locked.map((chronicle) => chronicleRow(chronicle, false, seenChronicleIds)),
      ],
    });
  }
  const total = groups.reduce((sum, group) => sum + group.total, 0);
  const revealedCount = groups.reduce((sum, group) => sum + group.revealedCount, 0);
  return {
    revealedCount,
    total,
    counter: countLabel(revealedCount, total),
    spokenCounter: `Chroniques, ${revealedCount} sur ${total}`,
    groups,
  };
}

/** Vrai tant qu'une chronique révélée n'a jamais été ouverte (point « du nouveau » de l'onglet Histoire). */
export function hasUnreadChronicle(content: GameContent, state: GameState, seenChronicleIds: readonly string[]): boolean {
  return Object.keys(content.chronicles).some(
    (id) => !seenChronicleIds.includes(id) && isChronicleRevealed(content, state, id),
  );
}

/** Ce que le lecteur affiche pour une chronique. */
export interface ReaderView {
  id: ChronicleId;
  /** « Chronique · Lieux » (affiché en capitales par le style de sur-titre). */
  overline: string;
  title: string;
  paragraphs: string[];
}

/**
 * Lecture d'une chronique. null si l'identifiant est absent, inconnu, ou si la chronique est encore
 * verrouillée : une chronique verrouillée ne se lit pas, même si une route la désigne.
 */
export function readerView(content: GameContent, state: GameState, chronicleId: string | undefined): ReaderView | null {
  const chronicle = lookup(content.chronicles, chronicleId);
  if (chronicle === undefined || !isChronicleRevealed(content, state, chronicle.id)) return null;
  return {
    id: chronicle.id,
    overline: `Chronique · ${CHRONICLE_CATEGORY_LABELS[chronicle.category]}`,
    title: chronicle.title,
    paragraphs: splitParagraphs(chronicle.text),
  };
}

/** Pastille d'un onglet (même forme que `TabBadge` du kit, sans dépendre de React Native). */
export interface TabBadgeView {
  count?: number;
  dot?: boolean;
  label: string;
}

/** « 1 résultat à récupérer », « 3 résultats à récupérer ». */
export function resultsLabel(count: number): string {
  return count === 1 ? `1${NBSP}résultat à récupérer` : `${count}${NBSP}résultats à récupérer`;
}

/**
 * Pastilles de la barre d'onglets : nombre de résultats à récupérer sur l'Accueil ; point « du nouveau »
 * sur Histoire tant qu'une chronique révélée n'a pas été ouverte. Un onglet sans nouveauté est absent.
 */
export function tabBadges(
  content: GameContent,
  state: GameState,
  seenChronicleIds: readonly string[],
): Partial<Record<Tab, TabBadgeView>> {
  const badges: Partial<Record<Tab, TabBadgeView>> = {};
  const readyCount = state.missions.filter((instance) => instance.status === "ready").length;
  if (readyCount > 0) badges.home = { count: readyCount, label: resultsLabel(readyCount) };
  if (hasUnreadChronicle(content, state, seenChronicleIds)) badges.story = { dot: true, label: STORY_TAB_NEW_LABEL };
  return badges;
}

// ---------------------------------------------------------------------------------------------------
// Missions : lieu, objet, chance, durée, libellés lus (liste et détail)
// ---------------------------------------------------------------------------------------------------

/** Légende d'une mission dont l'équipe possède déjà l'objet (il ne sera pas donné une seconde fois). */
export const ITEM_ALREADY_OWNED_NOTE = "Objet déjà obtenu";

/** Légende du détail d'une mission à objet : l'inventaire est commun, l'objet n'est donné qu'une fois. */
export const ITEM_ONCE_NOTE = `Objet${NBSP}: une seule fois.`;

/**
 * Nom du lieu d'une mission (titre de sa chronique de catégorie « lieu »), affiché dès le départ : c'est
 * le nom de la destination, pas la fiche. undefined si la mission ne déclare pas de lieu.
 */
export function missionLocationName(content: GameContent, missionId: MissionId): string | undefined {
  return missionLocation(content, missionId)?.title;
}

/** « Lieu : Les plaines » (lecteur d'écran : le pictogramme d'épingle n'est pas lu). */
export function spokenLocation(locationName: string): string {
  return `Lieu${NBSP}: ${locationName}`;
}

/** Vrai si la mission déclare une récompense d'objet connue du contenu (pastille « Objet »). */
export function hasItemReward(content: GameContent, mission: MissionDef): boolean {
  return lookup(content.items, mission.itemReward) !== undefined;
}

/** Vrai si l'équipe possède déjà l'objet de la mission, dans l'inventaire commun (légende « Objet déjà obtenu »). */
export function rewardAlreadyOwned(content: GameContent, state: GameState, mission: MissionDef): boolean {
  if (mission.itemReward === undefined || !hasItemReward(content, mission)) return false;
  return ownedCopies(state, mission.itemReward) > 0;
}

/** Parmi des équipes parties, celle qui revient la première (l'approche change la durée : ce n'est pas forcément la première partie). */
export function soonestInstance(instances: readonly MissionInstance[]): MissionInstance | undefined {
  return instances.reduce<MissionInstance | undefined>(
    (soonest, instance) => (soonest === undefined || instance.endTime < soonest.endTime ? instance : soonest),
    undefined,
  );
}

/** Du plus fort au plus faible ; à égalité, l'ordre de départ. */
function strongestFirst<T>(members: readonly T[], power: (member: T) => number): T[] {
  return members
    .map((member) => ({ member, power: power(member) }))
    .sort((a, b) => b.power - a.power)
    .map(({ member }) => member);
}

/**
 * La meilleure équipe pour cette mission (telle que l'approche la fait : `effectiveMission`), prise parmi
 * `heroIds` et les bataillons au camp : les plus forts dans ce qu'elle demande (`demandOf`), dans la limite des
 * places, sans consommable. Le héros imposé a sa place d'office. C'est le haut de la réserve de la fiche.
 */
export function bestTeam(content: GameContent, state: GameState, mission: MissionDef, heroIds: readonly HeroId[]): FullParty {
  const demand = demandOf(mission);
  const ranked = strongestFirst(heroIds, (id) => heroPower(content, state, id, demand));
  const imposed = ranked.filter((id) => id === mission.requiredHeroId);
  const team = [...imposed, ...ranked.filter((id) => id !== mission.requiredHeroId)].slice(0, mission.heroSlots);
  const troops = team.length > 0 ? idleTroops(state).filter((troop) => lookup(content.troopTypes, troop.typeId) !== undefined) : [];
  return {
    heroIds: team,
    troopIds: strongestFirst(troops, (troop) => troopPower(content, troop, demand))
      .slice(0, mission.troopSlots)
      .map((troop) => troop.id),
    consumableIds: [],
  };
}

/** De quoi dessiner la carte d'une mission. Chance, durée, coffre et récompenses sont ceux d'UNE même approche. */
export interface MissionOffer {
  /** Ce que demande chaque approche proposée, dans l'ordre des données (une seule entrée sans approche). */
  demands: StatDemand[][];
  /** Ce que demande celle qui est montrée. */
  demand: StatDemand[];
  /** L'approche montrée : celle de la meilleure chance. null si la mission n'en propose pas plusieurs. */
  approach: ChoiceOptionDef | null;
  /** La mission telle que cette approche la fait. */
  played: MissionDef;
  chest: Rarity;
  /** « 1 min » */
  duration: string;
  /** La même, pour le lecteur d'écran. */
  spokenDuration: string;
  /** Chance de la meilleure équipe disponible (voir `bestTeam`) ; null si aucun héros ne peut partir. */
  chance: number | null;
}

function computeOffer(content: GameContent, state: GameState, mission: MissionDef, free: readonly HeroId[], timeScale: number): MissionOffer {
  const options = optionsFor(content, state, mission);
  // Personne de libre : l'approche est choisie avec toute l'équipe, pour que la carte ne change pas à chaque départ.
  const heroIds = free.length > 0 ? free : allowedHeroes(content, state, mission);
  const variants = (options.length > 0 ? options : [null]).map((option) => {
    const played = effectiveMission(mission, option?.id ?? null);
    const chance = estimateChance(content, state, mission.id, bestTeam(content, state, played, heroIds), option?.id ?? null);
    return { option, played, chance };
  });
  const best = variants.reduce((a, b) => (b.chance > a.chance ? b : a));
  const seconds = Math.round(scaledDurationMs(partyDurationMs(content, best.played, []), timeScale) / 1000);
  return {
    demands: variants.map(({ played }) => demandOf(played)),
    demand: demandOf(best.played),
    approach: options.length > 1 ? best.option : null,
    played: best.played,
    chest: missionChest(content, state, best.played),
    duration: formatDuration(seconds),
    spokenDuration: spokenDuration(seconds),
    chance: free.length > 0 ? best.chance : null,
  };
}

/**
 * Dernière offre calculée de chaque mission, pour un état donné. Les cartes sont redessinées chaque seconde,
 * mais l'heure ne change qu'une chose : quels héros sont remis de leurs blessures.
 */
const offers = new WeakMap<GameState, WeakMap<MissionDef, { content: GameContent; key: string; offer: MissionOffer }>>();

export function missionOffer(content: GameContent, state: GameState, mission: MissionDef, now: number, timeScale = 1): MissionOffer {
  const free = eligibleHeroes(content, state, mission.id, now);
  const key = [timeScale, ...free].join("|");
  let known = offers.get(state);
  if (known === undefined) offers.set(state, (known = new WeakMap()));
  const last = known.get(mission);
  if (last !== undefined && last.content === content && last.key === key) return last.offer;
  const offer = computeOffer(content, state, mission, free, timeScale);
  known.set(mission, { content, key, offer });
  return offer;
}

/** « Récompenses : 30 XP, 8 pièces d'or, un objet » (sans point final). */
export function spokenRewards(content: GameContent, mission: MissionDef): string {
  const rewards = [`${mission.xpReward}${NBSP}XP`];
  if (mission.goldReward > 0) rewards.push(spokenGold(mission.goldReward));
  if (hasItemReward(content, mission)) rewards.push("un objet");
  return `Récompenses${NBSP}: ${rewards.join(", ")}`;
}

/** « Force », « Force 70 % et Agilité 30 % » : ce qu'une approche demande, en toutes lettres. */
export function demandText(demand: readonly StatDemand[]): string {
  if (demand.length === 1) return STAT_LOOK[demand[0].stat].label;
  return demand.map(({ stat, share }) => `${STAT_LOOK[stat].label} ${formatChance(share)}`).join(" et ");
}

/** « À répétition », « Une seule fois ». */
export function repeatLabel(mission: MissionDef): string {
  return isRepeatable(mission) ? "À répétition" : "Une seule fois";
}

/**
 * Libellé lu d'une carte de mission ouverte : nom, genre, niveau, lieu, caractéristique demandée, approche
 * montrée s'il y en a plusieurs, puis sa durée, ses récompenses et sa chance ; réussites, équipes parties.
 * Une carte = un seul élément pour le lecteur d'écran.
 */
export function contractSpokenLabel(content: GameContent, state: GameState, mission: MissionDef, now: number, timeScale = 1): string {
  const offer = missionOffer(content, state, mission, now, timeScale);
  const spoken: string[] = [mission.name, missionOverline(content, mission.id), `Niveau${NBSP}${mission.level}`];
  if (mission.kind === "contrat") spoken.push(repeatLabel(mission));
  const location = missionLocationName(content, mission.id);
  if (location !== undefined) spoken.push(spokenLocation(location));
  spoken.push(`Demande${NBSP}: ${[...new Set(offer.demands.map(demandText))].join(", ou ")}`);
  if (offer.approach !== null) spoken.push(`Approche${NBSP}: ${offer.approach.label}`);
  spoken.push(`Durée${NBSP}: ${offer.spokenDuration}`);
  spoken.push(spokenRewards(content, offer.played));
  spoken.push(
    offer.chance !== null
      ? `Meilleure chance${NBSP}: ${formatChance(offer.chance)}, ${CHANCE_BAND_LABELS[chanceBand(offer.chance)]}`
      : "Aucun héros libre pour l'instant",
  );
  const successes = statsOf(state, mission.id).successes;
  if (successes > 0) spoken.push(isRepeatable(mission) ? `Réussie ${successes}${NBSP}fois` : "Déjà réussie");
  for (const instance of activeInstancesOfMission(state, mission.id)) {
    const heroName = lookup(content.heroes, instance.heroId)?.name ?? "Un héros";
    spoken.push(`${instance.status === "ready" ? "Coffre à ouvrir" : "En cours"}${NBSP}: ${heroName}`);
  }
  return `${spoken.join(". ")}.`;
}

/** Libellé lu d'une mission verrouillée : nom, genre, niveau, lieu, condition écrite en clair. */
export function lockedContractSpokenLabel(content: GameContent, state: GameState, mission: MissionDef): string {
  const spoken: string[] = [mission.name, `${missionOverline(content, mission.id)}, verrouillée`, `Niveau${NBSP}${mission.level}`];
  const location = missionLocationName(content, mission.id);
  if (location !== undefined) spoken.push(spokenLocation(location));
  return `${spoken.join(". ")}. ${lockReason(content, state, mission)}`;
}

/** Condition d'une mission verrouillée, écrite en clair (phrase de repli si le moteur n'en donne pas). */
export function lockReason(content: GameContent, state: GameState, mission: MissionDef): string {
  return describeLock(content, state, mission) ?? START_ERROR_TEXT.locked;
}

// ---------------------------------------------------------------------------------------------------
// Onglet Missions : la quête, puis les missions secondaires rangées d'après le niveau du joueur
// ---------------------------------------------------------------------------------------------------

/** Le personnage principal : celui du départ ; à défaut, le premier héros de l'équipe. */
export function mainHeroId(state: GameState): HeroId | undefined {
  const start = state.flags[START_FLAG];
  return lookup(state.heroes, start) !== undefined ? start : Object.keys(state.heroes)[0];
}

/** Niveau du personnage principal (1 sans héros) : il range les missions. */
export function mainHeroLevel(state: GameState): number {
  return lookup(state.heroes, mainHeroId(state))?.level ?? 1;
}

/** Vrai si cette condition attend un héros que le joueur n'a pas (jamais rencontré, ou refusé). */
function awaitsHero(condition: Condition | undefined, state: GameState): boolean {
  switch (condition?.type) {
    case "heroOwned":
      return lookup(state.heroes, condition.heroId) === undefined;
    case "all":
      return condition.of.some((child) => awaitsHero(child, state));
    case "any":
      return condition.of.length > 0 && condition.of.every((child) => awaitsHero(child, state));
    default:
      return false;
  }
}

/**
 * Missions secondaires à montrer, dans l'ordre des données : ouvertes (ou en cours), puis verrouillées.
 * Une mission unique déjà faite n'y est plus ; celle d'un héros qu'on n'a pas n'y est jamais.
 */
export function contractList(content: GameContent, state: GameState): { open: MissionDef[]; locked: MissionDef[] } {
  const contracts = Object.values(content.missions).filter(
    (mission) => mission.kind === "contrat" && !awaitsHero(accessCondition(content, mission), state),
  );
  const withStatus = (...wanted: string[]) => contracts.filter((mission) => wanted.includes(missionStatus(content, state, mission.id)));
  return { open: withStatus("available", "active"), locked: withStatus("locked") };
}

export interface MissionBoard {
  /** Niveau du personnage principal. */
  level: number;
  /** Quête principale : le chapitre en attente de chaque récit (ouvert, en cours, ou verrouillé). */
  main: MissionDef[];
  /** À son niveau et au-dessus, les plus proches d'abord. */
  near: MissionDef[];
  /** D'un niveau plus bas, les plus proches d'abord. */
  below: MissionDef[];
  /** Verrouillées, des plus faciles aux plus dures. */
  locked: MissionDef[];
  /** Mode triche seulement : les missions uniques déjà faites, à relancer. */
  replay: MissionDef[];
}

/** Tout l'onglet Missions, rangé. À niveau égal, l'ordre des données est gardé. */
export function missionBoard(content: GameContent, state: GameState): MissionBoard {
  const level = mainHeroLevel(state);
  const { open, locked } = contractList(content, state);
  const main = content.arcs.flatMap((arc) => {
    if (lookup(state.heroes, arc.heroId) === undefined) return [];
    const step = arcSteps(content, state, arc.id).find((s) => s.status !== "done");
    return step !== undefined ? [step.mission] : [];
  });
  const replay = isCheating(state)
    ? Object.values(content.missions).filter(
        (mission) => missionStatus(content, state, mission.id) === "done" && !awaitsHero(accessCondition(content, mission), state),
      )
    : [];
  const rising = (a: MissionDef, b: MissionDef): number => a.level - b.level;
  return {
    level,
    main,
    near: open.filter((mission) => mission.level >= level).sort(rising),
    below: open.filter((mission) => mission.level < level).sort((a, b) => rising(b, a)),
    locked: [...locked].sort(rising),
    replay,
  };
}

// ---------------------------------------------------------------------------------------------------
// Résultat : objets gagnés, objet déjà possédé, section « Débloqué »
// ---------------------------------------------------------------------------------------------------

/** Ce que l'écran Résultat affiche pour un objet gagné. */
export interface GainedItemView {
  itemId: ItemId;
  name: string;
  slot: EquipmentSlot;
  /** « Bijou · +3 Force » */
  detail: string;
  /** « Objet gagné : Dent de golem, Bijou · +3 Force » */
  spoken: string;
  /** Celui de l'équipe qui porte l'objet, ou qui gagne à le prendre ; null : pas de bouton, l'objet attend dans l'inventaire commun. */
  wearerId: HeroId | null;
  /** L'objet occupe déjà son emplacement : le bouton devient « Équipé », désactivé. */
  equipped: boolean;
  /** « Équiper » ou « Équipé » ; à plusieurs, qui : « Équiper Pierre », « Porté par Pierre ». */
  buttonLabel: string;
  /** « Équiper Dent de golem » ou « Dent de golem, objet équipé » (formule neutre : le nom peut être féminin). */
  buttonSpoken: string;
}

/** Ce héros gagne-t-il à porter cet objet ? Place vide, ou mieux que ce qu'il porte sans rien y perdre. */
function gainsByWearing(content: GameContent, state: GameState, heroId: HeroId, item: ItemDef): boolean {
  const worn = lookup(content.items, lookup(state.heroes, heroId)?.equipped[item.slot]);
  if (worn === undefined) return true;
  const deltas = STATS.map((stat) => (item.stats[stat] ?? 0) - (worn.stats[stat] ?? 0));
  return deltas.every((delta) => delta >= 0) && deltas.some((delta) => delta > 0);
}

/** À qui proposer un objet gagné : parmi ceux qui y gagnent, le plus fort dans ce que l'objet renforce. */
function bestWearer(content: GameContent, state: GameState, heroIds: readonly HeroId[], item: ItemDef): HeroId | null {
  if (freeCopies(state, item.id) <= 0) return null;
  const gains = statGains(item.stats);
  const total = gains.reduce((sum, gain) => sum + gain.amount, 0);
  const demand = gains.map(({ stat, amount }): StatDemand => ({ stat, share: amount / total }));
  const able = heroIds.filter(
    (id) => lookup(state.heroes, id) !== undefined && canHeroUse(content, id, item.id) && gainsByWearing(content, state, id, item),
  );
  return strongestFirst(able, (id) => heroPower(content, state, id, demand))[0] ?? null;
}

/** Ligne d'un objet gagné par cette équipe ; null si l'objet n'existe plus dans le contenu. */
export function gainedItemView(content: GameContent, state: GameState, heroIds: readonly HeroId[], itemId: ItemId): GainedItemView | null {
  const item = lookup(content.items, itemId);
  if (item === undefined) return null;
  const carrier = heroIds.find((id) => lookup(state.heroes, id)?.equipped[item.slot] === itemId);
  const equipped = carrier !== undefined;
  const wearerId = carrier ?? bestWearer(content, state, heroIds, item);
  const who = heroIds.length > 1 && wearerId !== null ? heroNameInSentence(heroLabel(content, wearerId)) : null;
  const detail = [SLOT_LABELS[item.slot], statsText(item.stats)].filter((part) => part !== "").join(" · ");
  return {
    itemId,
    name: item.name,
    slot: item.slot,
    detail,
    spoken: `Objet gagné${NBSP}: ${item.name}, ${detail}`,
    wearerId,
    equipped,
    buttonLabel: equipped ? (who !== null ? `Porté par ${who}` : "Équipé") : who !== null ? `Équiper ${who}` : "Équiper",
    buttonSpoken: (equipped ? `${item.name}, objet équipé` : `Équiper ${item.name}`) + (who !== null ? `, ${who}` : ""),
  };
}

/**
 * « Objet déjà obtenu : Dent de golem. » quand la récompense d'objet n'a pas été redonnée ; null sinon.
 * Formule neutre en genre (« Dent », « Armure », « Relique » sont féminins) : elle reprend la légende du détail.
 */
export function duplicateItemLine(content: GameContent, result: MissionResult): string | null {
  const item = lookup(content.items, result.duplicateItem);
  return item === undefined ? null : `${ITEM_ALREADY_OWNED_NOTE}${NBSP}: ${item.name}.`;
}

/**
 * Réserve de la fiche d'un héros : les objets de l'inventaire COMMUN qu'il peut équiper maintenant
 * (un exemplaire libre, objet permis à ce héros, pas déjà porté par lui), triés par emplacement, puis
 * du plus fort au plus faible (somme de ses points), puis par nom. Un objet exclusif à un autre héros n'y figure jamais.
 */
export function heroReserve(content: GameContent, state: GameState, heroId: HeroId): ItemDef[] {
  const hero = lookup(state.heroes, heroId);
  if (hero === undefined) return [];
  const points = (item: ItemDef): number => statGains(item.stats).reduce((sum, gain) => sum + gain.amount, 0);
  return Object.values(content.items)
    .filter((item) => hero.equipped[item.slot] !== item.id && canHeroUse(content, heroId, item.id) && freeCopies(state, item.id) > 0)
    .sort(
      (a, b) =>
        EQUIPMENT_SLOTS.indexOf(a.slot) - EQUIPMENT_SLOTS.indexOf(b.slot) ||
        points(b) - points(a) ||
        a.name.localeCompare(b.name),
    );
}

/** « mission « Le troll des ruines » », ou « chapitre 3 — Titre » pour un chapitre de la quête. */
function unlockedMissionLabel(content: GameContent, mission: MissionDef): string {
  if (mission.kind === "contrat") return `mission «${NBSP}${mission.name}${NBSP}»`;
  const arc = arcOf(content, mission.id);
  if (arc === undefined) return `«${NBSP}${mission.name}${NBSP}»`;
  return `chapitre${NBSP}${arc.missionIds.indexOf(mission.id) + 1} — ${mission.name}`;
}

export type UnlockLineKind = "chapter" | "contract" | "troop" | "chronicle";

/** Une ligne de la section « Débloqué » de l'écran Résultat. */
export interface UnlockLine {
  /** Clé stable (« mission:… », « troop:… », « chronicle:… »). */
  key: string;
  kind: UnlockLineKind;
  /** « Débloqué : mission « … » », « Nouveau bataillon : … » ou « Nouvelle chronique : … » */
  text: string;
}

/**
 * Section « Débloqué » : ce que la collecte vient d'ouvrir, d'après la différence avant / après calculée
 * par le moteur (`MissionResult.unlocked`, ou `diffUnlocks(unlockSnapshot(avant), unlockSnapshot(après))`).
 * Missions, puis bataillons, puis chroniques ; un identifiant disparu du contenu est ignoré. Vide = pas de section.
 */
export function unlockLines(content: GameContent, unlocked: Unlocks): UnlockLine[] {
  const lines: UnlockLine[] = [];
  for (const id of unlocked.missionIds) {
    const mission = lookup(content.missions, id);
    if (mission === undefined) continue;
    lines.push({
      key: `mission:${mission.id}`,
      kind: mission.kind === "histoire" ? "chapter" : "contract",
      text: `Débloqué${NBSP}: ${unlockedMissionLabel(content, mission)}`,
    });
  }
  for (const id of unlocked.troopTypeIds) {
    const type = lookup(content.troopTypes, id);
    if (type !== undefined) lines.push({ key: `troop:${type.id}`, kind: "troop", text: `Nouveau bataillon${NBSP}: ${type.name}` });
  }
  for (const id of unlocked.chronicleIds) {
    const chronicle = lookup(content.chronicles, id);
    if (chronicle === undefined) continue;
    lines.push({ key: `chronicle:${chronicle.id}`, kind: "chronicle", text: `Nouvelle chronique${NBSP}: ${chronicle.title}` });
  }
  return lines;
}

// ---------------------------------------------------------------------------------------------------
// Détail d'une mission : raisons d'un refus, indice d'une approche
// ---------------------------------------------------------------------------------------------------

/** Raison affichée quand le moteur refuse un lancement (table exhaustive : une erreur ajoutée ne compile pas). */
export const START_ERROR_TEXT: Record<StartError, string> = {
  unknown_mission: "Cette mission n'existe plus.",
  unknown_hero: "Ce héros est introuvable.",
  locked: "Cette mission n'est pas encore disponible.",
  done: `Mission déjà réussie${NBSP}: elle ne se refait pas.`,
  already_active: "Cette mission est déjà en cours.",
  wrong_hero: "Ce héros ne peut pas mener cette mission.",
  hero_busy: "Ce héros est déjà en mission.",
  choice_required: "Choisis une approche.",
  unknown_option: "Cette approche n'existe plus.",
  option_declines: "Cette option n'envoie aucun héros.",
  no_hero: "Choisis au moins un héros.",
  too_many_heroes: "Trop de héros pour cette mission.",
  too_many_troops: "Trop de bataillons pour cette mission.",
  too_many_consumables: "Trop de consommables pour cette mission.",
  duplicate_member: "Un même membre figure deux fois dans l'équipe.",
  hero_wounded: "Ce héros a besoin de repos avant de repartir.",
  hero_healing: "Ce héros est en train de se soigner.",
  unknown_troop: "Ce bataillon est introuvable.",
  troop_busy: "Ce bataillon est déjà en mission.",
  unknown_consumable: "Ce consommable n'existe plus.",
  consumable_missing: "Ce consommable n'est plus en stock.",
  not_for_mission: "Une potion se boit au camp, pas en mission.",
};

/** « Pierre a besoin de repos avant de repartir. » (formule neutre en genre : « La Chamane » aussi). */
export function woundedLine(content: GameContent, heroId: HeroId): string {
  return `${heroLabel(content, heroId)} a besoin de repos avant de repartir.`;
}

/** Nom d'un héros en étiquette ou en tête de phrase (« Ce héros » s'il est inconnu). */
export function heroLabel(content: GameContent, heroId: HeroId): string {
  return lookup(content.heroes, heroId)?.name ?? "Ce héros";
}

export type OptionHintTone = "safer" | "riskier" | "neutral";

/**
 * Indice d'une approche, déduit de ses chiffres (jamais de son identifiant) : « Plus sûr, plus long ».
 * Si l'approche ne demande pas la même chose que la mission, tout dépend de l'équipe : rien n'est dit
 * du risque, c'est la chance affichée qui compte.
 */
export function optionHint(mission: MissionDef, option: ChoiceOptionDef): { hint?: string; tone: OptionHintTone } {
  const played = effectiveMission({ ...mission, choice: { prompt: "", options: [option] } }, option.id);
  const sameDemand = demandText(demandOf(played)) === demandText(demandOf(mission));
  const modifier = sameDemand ? (option.difficultyModifier ?? 0) : 0;
  const factor = option.durationFactor ?? 1;
  const words = [modifier < 0 ? "plus sûr" : modifier > 0 ? "plus risqué" : "", factor > 1 ? "plus long" : factor < 1 ? "plus court" : ""];
  const hint = words.filter((word) => word !== "").join(", ");
  return { hint: hint === "" ? undefined : hint.charAt(0).toUpperCase() + hint.slice(1), tone: modifier < 0 ? "safer" : modifier > 0 ? "riskier" : "neutral" };
}

/** Héros que la mission autorise (imposé ou tous), présents dans la partie, dans l'ordre des données. */
export function allowedHeroes(content: GameContent, state: GameState, mission: MissionDef): HeroId[] {
  return Object.keys(content.heroes).filter(
    (id) => lookup(state.heroes, id) !== undefined && (mission.requiredHeroId === undefined || mission.requiredHeroId === id),
  );
}

/** Vrai si ce retour termine la mission pour de bon (réussie, et elle ne se refait pas) : sa fiche n'a plus rien à offrir. */
export function endsMission(content: GameContent, result: MissionResult): boolean {
  const mission = lookup(content.missions, result.missionId);
  return result.success && mission !== undefined && !isRepeatable(mission);
}

/**
 * Pied de l'écran Résultat : vrai s'il propose « Réessayer » / « Plus tard » au lieu de « Continuer ».
 * Seulement pour une mission UNIQUE (chapitre ou secondaire) échouée que le moteur dit de nouveau
 * lançable ; une mission répétable n'a que « Continuer ».
 */
export function resultOffersRetry(content: GameContent, state: GameState, result: MissionResult): boolean {
  const mission = lookup(content.missions, result.missionId);
  return !result.success && mission !== undefined && !isRepeatable(mission) && canLaunch(content, state, mission.id);
}

// ---------------------------------------------------------------------------------------------------
// Toasts globaux et état des notifications
// ---------------------------------------------------------------------------------------------------

/**
 * Toast de fin de mission, jeu ouvert : « Pierre est de retour · Le camp des gnolls » ; avec une équipe,
 * « Pierre et son équipe sont de retour · … » ; pour plusieurs missions à la fois, le nombre de héros.
 */
export function readyToast(content: GameContent, instances: readonly MissionInstance[]): string {
  if (instances.length > 1) {
    const heroCount = instances.reduce((sum, instance) => sum + instanceHeroIds(instance).length, 0);
    return `${heroCount}${NBSP}héros sont de retour.`;
  }
  const instance = instances[0];
  const heroName = instance !== undefined ? lookup(content.heroes, instance.heroId)?.name : undefined;
  const missionName = instance !== undefined ? lookup(content.missions, instance.missionId)?.name : undefined;
  if (instance === undefined || heroName === undefined || missionName === undefined) return "Un héros est de retour.";
  const who = instanceHeroIds(instance).length > 1 ? `${heroName} et son équipe sont de retour` : `${heroName} est de retour`;
  return `${who} · ${missionName}`;
}

/** Toast de réponse à la demande de permission (ou de changement fait dans les réglages du téléphone). */
export function permissionToast(notice: "granted" | "denied"): string {
  return notice === "granted" ? "Notifications activées." : "Notifications désactivées. Tu peux changer d'avis dans Réglages.";
}

export interface NotificationStatusText {
  title: string;
  text: string;
  /** Vrai : le système accepte encore d'afficher la demande de permission (bouton « Activer les notifications »). */
  canAsk: boolean;
  /** Vrai : refus définitif, la seule issue est la page de l'application dans les réglages du téléphone. */
  settingsOnly: boolean;
}

/** Ligne « À propos » des Réglages : où vit la partie. Dans un navigateur, ni « hors ligne » ni « téléphone ». */
export function aboutStorageText(platform: string): string {
  return platform === "web"
    ? `Sans compte. Ta partie est enregistrée dans ce navigateur${NBSP}: effacer ses données efface la partie.`
    : "Jeu hors ligne, sans compte. Ta partie est enregistrée sur ton téléphone.";
}

/** Carte « Notifications » des Réglages, d'après l'état AFFICHÉ de la permission (`useNotificationPermission`). */
export function notificationStatusText(permission: NotificationPermission): NotificationStatusText {
  switch (permission.status) {
    case "granted":
      return { title: "Activées", text: "Tu es prévenu quand un héros est de retour.", canAsk: false, settingsOnly: false };
    case "denied":
      return permission.canAskAgain
        ? { title: "Désactivées", text: "Tu ne seras pas prévenu à la fin des missions.", canAsk: true, settingsOnly: false }
        : { title: "Désactivées", text: "Pour les activer, passe par les réglages du téléphone.", canAsk: false, settingsOnly: true };
    case "undetermined":
      return {
        title: "Pas encore activées",
        text: "Active-les pour être prévenu quand un héros est de retour.",
        canAsk: true,
        settingsOnly: false,
      };
    case "unknown":
      return { title: "Vérification…", text: "Lecture de l'état des notifications.", canAsk: false, settingsOnly: false };
    case "unsupported":
      return {
        title: "Indisponibles dans le navigateur",
        text: `Tes héros reviennent quand même${NBSP}: rouvre la page pour récupérer les résultats. L'application Android, elle, te prévient.`,
        canAsk: false,
        settingsOnly: false,
      };
    default: {
      const unreachable: never = permission.status;
      return unreachable;
    }
  }
}
