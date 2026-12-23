// Aides PURES partagées par les écrans : libellés et petites phrases dérivées du contenu et de l'état.
// Aucun import de React Native ni de src/data (le contenu est toujours passé en paramètre) : ce fichier
// est testé sous node (shared.test.ts). Aucune règle de jeu ici : tout calcul vient de src/game.
import {
  CHANCE_BAND_LABELS,
  CHRONICLE_CATEGORIES,
  EQUIPMENT_SLOTS,
  accessCondition,
  activeInstanceOfMission,
  activeInstancesOfMission,
  arcOf,
  canHeroUse,
  chanceBand,
  checkStart,
  chroniclesOfCategory,
  eligibleHeroes,
  estimateChance,
  evalCondition,
  formatChance,
  formatDuration,
  freeCopies,
  heroNameInSentence,
  instanceHeroIds,
  isChronicleRevealed,
  isHeroBusy,
  isMaxLevel,
  launchOptions,
  lookup,
  missionLocation,
  missionStatus,
  ownedCopies,
  spokenDuration,
  splitParagraphs,
  statsOf,
  xpForLevel,
} from "../game/engine";
import type {
  ChoiceOptionDef,
  ChronicleCategory,
  ChronicleDef,
  ChronicleId,
  Condition,
  EquipmentSlot,
  GameContent,
  GameState,
  HeroId,
  ItemDef,
  ItemId,
  MissionDef,
  MissionId,
  MissionInstance,
  MissionResult,
  OptionId,
  StartError,
  Unlocks,
} from "../game/engine";
import type { Tab } from "../nav/nav";
import type { NotificationPermission } from "../services/missionNotifications";

const NBSP = "\u00A0";

/** Nom du jeu tel qu'il est affiché (le même que `expo.name` dans app.json). */
export const GAME_TITLE = "L'Âme des Dragons";

/** Sous-titre de l'onglet Héros (antécédent pluriel : « tes héros … leur équipement »). */
export const HEROES_SUBTITLE = "Gère tes héros et leur équipement";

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

/** Sur-titre d'une mission : « Contrat », ou « Pierre · Chapitre 3 » pour une mission d'histoire rangée dans un arc. */
export function missionOverline(content: GameContent, missionId: MissionId): string {
  const mission = lookup(content.missions, missionId);
  if (mission === undefined || mission.kind === "contrat") return "Contrat";
  const arc = arcOf(content, mission.id);
  if (arc === undefined) return "Histoire";
  const hero = lookup(content.heroes, arc.heroId);
  const chapter = `Chapitre${NBSP}${arc.missionIds.indexOf(mission.id) + 1}`;
  return hero !== undefined ? `${hero.name} · ${chapter}` : chapter;
}

/** Première condition non remplie d'un arbre de conditions (null si tout est rempli). */
function firstUnmet(condition: Condition, state: GameState): Condition | null {
  if (evalCondition(condition, state)) return null;
  if (condition.type === "all") {
    for (const child of condition.of) {
      const unmet = firstUnmet(child, state);
      if (unmet !== null) return unmet;
    }
    return condition;
  }
  if (condition.type === "any" && condition.of.length > 0) {
    // Aucune branche n'est remplie : on décrit la première.
    return firstUnmet(condition.of[0], state) ?? condition;
  }
  return condition;
}

function describeCondition(content: GameContent, condition: Condition): string {
  if (condition.type === "missionSucceeded") {
    const required = lookup(content.missions, condition.missionId);
    if (required !== undefined) {
      const times = condition.atLeast ?? 1;
      const quoted = `«${NBSP}${required.name}${NBSP}»`;
      return times > 1 ? `réussir ${times}${NBSP}fois ${quoted}` : `réussir ${quoted}`;
    }
  }
  if (condition.type === "heroLevel") {
    const hero = lookup(content.heroes, condition.heroId);
    if (hero !== undefined) return `amener ${heroNameInSentence(hero.name)} au niveau${NBSP}${condition.atLeast}`;
  }
  return "avancer dans l'histoire";
}

/**
 * Verrou écrit en clair : « Pour débloquer : réussir « Le camp des gnolls ». » (contrat) ou
 * « Pour continuer : … » (chapitre). null si la condition d'accès de la mission est remplie.
 * La condition vient du moteur (`accessCondition`) ; seule sa traduction en phrase est faite ici.
 */
export function describeLock(content: GameContent, state: GameState, mission: MissionDef): string | null {
  const access = accessCondition(content, mission);
  if (access === undefined) return null;
  const unmet = firstUnmet(access, state);
  if (unmet === null) return null;
  const prefix = mission.kind === "histoire" ? "Pour continuer" : "Pour débloquer";
  return `${prefix}${NBSP}: ${describeCondition(content, unmet)}.`;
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
    const all = chroniclesOfCategory(content, category);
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
// Contrats : lieu, objet, libellés lus (liste et détail)
// ---------------------------------------------------------------------------------------------------

/** Légende d'un contrat dont l'équipe possède déjà l'objet (il ne sera pas donné une seconde fois). */
export const ITEM_ALREADY_OWNED_NOTE = "Objet déjà obtenu";

/** Légende du détail d'un contrat à objet : l'inventaire est commun, l'objet n'est donné qu'une fois. */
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

/** Héros qui peuvent partir SEULS sur cette mission à l'instant `now` (libres, pas blessés, autorisés). */
function soloCandidates(content: GameContent, state: GameState, mission: MissionDef, now: number): HeroId[] {
  return eligibleHeroes(content, state, mission.id, now).filter(
    (id) => mission.requiredHeroId === undefined || mission.requiredHeroId === id,
  );
}

/**
 * Meilleure chance de réussite d'un héros SEUL parmi les héros disponibles (et, s'il y a un choix, parmi
 * les approches) : c'est le calcul du moteur, simplement comparé. null si aucun héros ne peut partir.
 */
export function bestChance(content: GameContent, state: GameState, mission: MissionDef, now: number): number | null {
  const optionIds: (OptionId | null)[] =
    mission.choice !== undefined ? launchOptions(mission).map((option) => option.id) : [null];
  let best: number | null = null;
  for (const heroId of soloCandidates(content, state, mission, now)) {
    for (const optionId of optionIds) {
      const chance = estimateChance(content, state, mission.id, heroId, optionId);
      if (best === null || chance > best) best = chance;
    }
  }
  return best;
}

/** « Durée : 45 secondes. Récompenses : 30 XP, 8 pièces d'or, un objet » (sans point final). */
export function spokenRewards(content: GameContent, mission: MissionDef): string {
  const rewards = [`${mission.xpReward}${NBSP}XP`];
  if (mission.goldReward > 0) rewards.push(spokenGold(mission.goldReward));
  if (hasItemReward(content, mission)) rewards.push("un objet");
  return `Durée${NBSP}: ${spokenDuration(mission.durationSec)}. Récompenses${NBSP}: ${rewards.join(", ")}`;
}

/**
 * Libellé lu d'une carte de contrat ouverte : nom, « Contrat », lieu, durée, récompenses, choix,
 * meilleure chance, réussites, instances en vol. Une carte = un seul élément pour le lecteur d'écran.
 */
export function contractSpokenLabel(content: GameContent, state: GameState, mission: MissionDef, now: number): string {
  const spoken: string[] = [mission.name, "Contrat"];
  const location = missionLocationName(content, mission.id);
  if (location !== undefined) spoken.push(spokenLocation(location));
  spoken.push(spokenRewards(content, mission));
  if (mission.choice !== undefined) spoken.push("Un choix à faire");
  const best = bestChance(content, state, mission, now);
  spoken.push(
    best !== null
      ? `Meilleure chance${NBSP}: ${formatChance(best)}, ${CHANCE_BAND_LABELS[chanceBand(best)]}`
      : "Aucun héros libre pour l'instant",
  );
  const successes = statsOf(state, mission.id).successes;
  if (successes > 0) spoken.push(`Réussi ${successes}${NBSP}fois`);
  for (const instance of activeInstancesOfMission(state, mission.id)) {
    const heroName = lookup(content.heroes, instance.heroId)?.name ?? "Un héros";
    spoken.push(`${instance.status === "ready" ? "Résultat disponible" : "En cours"}${NBSP}: ${heroName}`);
  }
  return `${spoken.join(". ")}.`;
}

/** Libellé lu d'une carte de contrat verrouillée : nom, lieu, condition écrite en clair. */
export function lockedContractSpokenLabel(content: GameContent, state: GameState, mission: MissionDef): string {
  const spoken: string[] = [mission.name, "Contrat verrouillé"];
  const location = missionLocationName(content, mission.id);
  if (location !== undefined) spoken.push(spokenLocation(location));
  return `${spoken.join(". ")}. ${lockReason(content, state, mission)}`;
}

/** Condition d'un contrat verrouillé, écrite en clair (phrase de repli si le moteur n'en donne pas). */
export function lockReason(content: GameContent, state: GameState, mission: MissionDef): string {
  return describeLock(content, state, mission) ?? "Ce contrat n'est pas encore disponible.";
}

/** Contrats de l'onglet Missions : ordre des données, les contrats verrouillés en dernier. */
export function contractList(content: GameContent, state: GameState): { open: MissionDef[]; locked: MissionDef[] } {
  const contracts = Object.values(content.missions).filter((mission) => mission.kind === "contrat");
  const isLocked = (mission: MissionDef): boolean => missionStatus(content, state, mission.id) === "locked";
  return { open: contracts.filter((mission) => !isLocked(mission)), locked: contracts.filter(isLocked) };
}

// ---------------------------------------------------------------------------------------------------
// Résultat : objets gagnés, objet déjà possédé, section « Débloqué »
// ---------------------------------------------------------------------------------------------------

/** Ce que l'écran Résultat affiche pour un objet gagné. */
export interface GainedItemView {
  itemId: ItemId;
  name: string;
  slot: EquipmentSlot;
  /** « Bijou · +3 Puissance » */
  detail: string;
  /** « Objet gagné : Dent de golem, Bijou · +3 Puissance » */
  spoken: string;
  /** Le héros porte l'objet, ou peut le prendre dans l'inventaire commun (exemplaire libre, objet permis) : le bouton est proposé. */
  canEquip: boolean;
  /** L'objet occupe déjà son emplacement : le bouton devient « Équipé », désactivé. */
  equipped: boolean;
  /** « Équiper » ou « Équipé ». */
  buttonLabel: string;
  /** « Équiper Dent de golem » ou « Dent de golem, objet équipé » (formule neutre : le nom peut être féminin). */
  buttonSpoken: string;
}

/** Ligne d'un objet gagné ; null si l'objet n'existe plus dans le contenu. */
export function gainedItemView(content: GameContent, state: GameState, heroId: HeroId, itemId: ItemId): GainedItemView | null {
  const item = lookup(content.items, itemId);
  if (item === undefined) return null;
  const hero = lookup(state.heroes, heroId);
  const equipped = hero !== undefined && hero.equipped[item.slot] === itemId;
  const canEquip = hero !== undefined && (equipped || (canHeroUse(content, heroId, itemId) && freeCopies(state, itemId) > 0));
  const detail = `${SLOT_LABELS[item.slot]} · +${item.powerBonus}${NBSP}Puissance`;
  return {
    itemId,
    name: item.name,
    slot: item.slot,
    detail,
    spoken: `Objet gagné${NBSP}: ${item.name}, ${detail}`,
    canEquip,
    equipped,
    buttonLabel: equipped ? "Équipé" : "Équiper",
    buttonSpoken: equipped ? `${item.name}, objet équipé` : `Équiper ${item.name}`,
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
 * du plus fort au plus faible, puis par nom. Un objet exclusif à un autre héros n'y figure jamais.
 */
export function heroReserve(content: GameContent, state: GameState, heroId: HeroId): ItemDef[] {
  const hero = lookup(state.heroes, heroId);
  if (hero === undefined) return [];
  return Object.values(content.items)
    .filter((item) => hero.equipped[item.slot] !== item.id && canHeroUse(content, heroId, item.id) && freeCopies(state, item.id) > 0)
    .sort(
      (a, b) =>
        EQUIPMENT_SLOTS.indexOf(a.slot) - EQUIPMENT_SLOTS.indexOf(b.slot) ||
        b.powerBonus - a.powerBonus ||
        a.name.localeCompare(b.name),
    );
}

/** « contrat « Le troll des ruines » », ou « chapitre 3 — Titre » pour une mission d'histoire. */
function unlockedMissionLabel(content: GameContent, mission: MissionDef): string {
  if (mission.kind === "contrat") return `contrat «${NBSP}${mission.name}${NBSP}»`;
  const arc = arcOf(content, mission.id);
  if (arc === undefined) return `«${NBSP}${mission.name}${NBSP}»`;
  return `chapitre${NBSP}${arc.missionIds.indexOf(mission.id) + 1} — ${mission.name}`;
}

export type UnlockLineKind = "chapter" | "contract" | "chronicle";

/** Une ligne de la section « Débloqué » de l'écran Résultat. */
export interface UnlockLine {
  /** Clé stable (« mission:… », « chronicle:… »). */
  key: string;
  kind: UnlockLineKind;
  /** « Débloqué : contrat « … » » ou « Nouvelle chronique : … » */
  text: string;
}

/**
 * Section « Débloqué » : ce que la collecte vient d'ouvrir, d'après la différence avant / après calculée
 * par le moteur (`MissionResult.unlocked`, ou `diffUnlocks(unlockSnapshot(avant), unlockSnapshot(après))`).
 * Missions d'abord, chroniques ensuite ; un identifiant disparu du contenu est ignoré. Vide = pas de section.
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
  for (const id of unlocked.chronicleIds) {
    const chronicle = lookup(content.chronicles, id);
    if (chronicle === undefined) continue;
    lines.push({ key: `chronicle:${chronicle.id}`, kind: "chronicle", text: `Nouvelle chronique${NBSP}: ${chronicle.title}` });
  }
  return lines;
}

// ---------------------------------------------------------------------------------------------------
// Détail d'une mission : approche, pied (résumé + bouton), toast de lancement
// ---------------------------------------------------------------------------------------------------

/** Raison affichée quand le moteur refuse un lancement (table exhaustive : une erreur ajoutée ne compile pas). */
export const START_ERROR_TEXT: Record<StartError, string> = {
  unknown_mission: "Cette mission n'existe plus.",
  unknown_hero: "Ce héros est introuvable.",
  locked: "Cette mission n'est pas encore disponible.",
  done: "Cette mission est terminée.",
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
  unknown_troop: "Ce bataillon est introuvable.",
  troop_busy: "Ce bataillon est déjà en mission.",
  unknown_consumable: "Ce consommable n'existe plus.",
  consumable_missing: "Ce consommable n'est plus en stock.",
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

/** Indication d'une approche, déduite du seul modificateur de difficulté (jamais de son identifiant). */
export function optionHint(option: ChoiceOptionDef): { hint?: string; tone: OptionHintTone } {
  const modifier = option.difficultyModifier ?? 0;
  if (modifier < 0) return { hint: "Plus sûr", tone: "safer" };
  if (modifier > 0) return { hint: "Plus risqué", tone: "riskier" };
  return { tone: "neutral" };
}

/** Héros que la mission autorise (imposé ou tous), présents dans la partie, dans l'ordre des données. */
export function allowedHeroes(content: GameContent, state: GameState, mission: MissionDef): HeroId[] {
  return Object.keys(content.heroes).filter(
    (id) => lookup(state.heroes, id) !== undefined && (mission.requiredHeroId === undefined || mission.requiredHeroId === id),
  );
}

/**
 * Pied du détail d'une mission : la phrase écrite au-dessus de « Lancer la mission » et l'état du bouton.
 * Le bouton n'est actif que si `checkStart` (moteur) ne renvoie aucune raison ; sinon la raison est écrite.
 * `heroId` : héros choisi (ou imposé), null si aucun ; `optionId` : approche choisie, null si aucune ;
 * `now` : l'heure courante (un héros blessé ne part pas tant qu'il n'a pas récupéré).
 * Ce pied décrit l'envoi d'un héros SEUL ; pour une équipe, voir `teamBreakdown` (moteur).
 */
export function launchSummary(
  content: GameContent,
  state: GameState,
  mission: MissionDef,
  heroId: HeroId | null,
  optionId: OptionId | null,
  now: number,
): { summary: string; canLaunch: boolean } {
  const blocked = (summary: string) => ({ summary, canLaunch: false });
  const status = missionStatus(content, state, mission.id);
  if (status === "locked") return blocked(describeLock(content, state, mission) ?? START_ERROR_TEXT.locked);
  if (status === "done") return blocked(START_ERROR_TEXT.done);
  if (status === "active") {
    const flying = activeInstanceOfMission(state, mission.id);
    if (flying === undefined) return blocked(START_ERROR_TEXT.already_active);
    return blocked(`${heroLabel(content, flying.heroId)} ${flying.status === "ready" ? "est de retour." : "est en route."}`);
  }
  const allowed = allowedHeroes(content, state, mission);
  const free = allowed.filter((id) => !isHeroBusy(state, id));
  if (free.length === 0) {
    return blocked(allowed.length === 1 ? `${heroLabel(content, allowed[0])} est déjà en mission.` : "Tous tes héros sont en mission.");
  }
  if (soloCandidates(content, state, mission, now).length === 0) {
    // Des héros sont au camp, mais tous blessés : ils récupèrent avec le temps.
    return blocked(free.length === 1 ? woundedLine(content, free[0]) : "Tes héros ont besoin de repos avant de repartir.");
  }
  const awaitingOption = mission.choice !== undefined && optionId === null;
  if (awaitingOption && heroId === null) return blocked("Choisis une approche et un héros.");
  if (awaitingOption) return blocked(START_ERROR_TEXT.choice_required);
  if (heroId === null) return blocked("Choisis un héros.");
  const error = checkStart(content, state, mission.id, heroId, optionId, now);
  if (error !== null) {
    if (error === "hero_busy") return blocked(`${heroLabel(content, heroId)} est déjà en mission.`);
    if (error === "hero_wounded") return blocked(woundedLine(content, heroId));
    return blocked(START_ERROR_TEXT[error]);
  }
  const chance = estimateChance(content, state, mission.id, heroId, optionId);
  return {
    summary: `${heroLabel(content, heroId)} · ${formatChance(chance)} de réussite · retour dans ${formatDuration(mission.durationSec)}`,
    canLaunch: true,
  };
}

/**
 * Toast affiché après un lancement : « Mission lancée — Pierre · retour dans 30 s ». Il donne aussi le
 * contexte de la demande système de notification, qui s'ouvre juste après le premier lancement.
 */
export function launchToast(content: GameContent, heroId: HeroId, mission: MissionDef): string {
  return `Mission lancée — ${heroLabel(content, heroId)} · retour dans ${formatDuration(mission.durationSec)}`;
}

/**
 * Pied de l'écran Résultat : vrai s'il propose « Réessayer » / « Plus tard » au lieu de « Continuer ».
 * Seulement pour un CHAPITRE (mission d'histoire) échoué que le moteur dit de nouveau lançable ;
 * un contrat, réussi ou échoué, n'a que « Continuer ».
 */
export function resultOffersRetry(content: GameContent, state: GameState, result: MissionResult): boolean {
  const mission = lookup(content.missions, result.missionId);
  return !result.success && mission?.kind === "histoire" && missionStatus(content, state, mission.id) === "available";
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
