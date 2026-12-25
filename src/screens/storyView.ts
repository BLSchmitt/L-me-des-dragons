// Logique PURE de l'onglet Histoire (segment « Récit ») et de la relecture d'une mission réussie.
// Aucun import de React Native ni de src/data : testé sous node (storyView.test.ts). Aucune règle ici :
// l'état d'un chapitre vient du moteur (`arcSteps`), le verrou en clair de `describeLock`.
import {
  activeInstanceOfMission,
  arcSteps,
  formatCountdown,
  heroNameInSentence,
  isRepeatable,
  lookup,
  missionTexts,
  oathChoice,
  pendingOaths,
  splitParagraphs,
  statsOf,
} from "../game/engine";
import type { ArcDef, Condition, GameContent, GameState, HeroId, MissionDef, MissionId, OathId, Stat } from "../game/engine";
import { LOCKED_CHRONICLE_TITLE, countLabel, describeLock, instanceRemainingMs, missionOverline } from "./shared";
import type { ChronicleRow } from "./shared";

const NBSP = "\u00A0";

// ---------------------------------------------------------------------------------------------------
// Onglets
// ---------------------------------------------------------------------------------------------------

export type StorySegment = "recit" | "chroniques";

export interface StorySegmentView {
  id: StorySegment;
  label: string;
  selected: boolean;
  /** Point « du nouveau » (une chronique révélée n'a pas été ouverte). */
  dot: boolean;
  spoken: string;
}

export function storySegments(selected: StorySegment, unreadChronicle: boolean): StorySegmentView[] {
  const segment = (id: StorySegment, label: string, dot: boolean): StorySegmentView => ({
    id,
    label,
    selected: id === selected,
    dot,
    spoken: dot ? `${label}, du nouveau à lire` : label,
  });
  return [segment("recit", "Récit", false), segment("chroniques", "Chroniques", unreadChronicle)];
}

// ---------------------------------------------------------------------------------------------------
// Récit : les chapitres d'un arc
// ---------------------------------------------------------------------------------------------------

/**
 * `done` : terminé, se relit. `ready` : coffre à ouvrir. `running` : en cours. `open` : à lancer.
 * `next` : premier chapitre verrouillé, titre et condition visibles. `hidden` : chapitre lointain, « ??? ».
 */
export type ChapterState = "done" | "ready" | "running" | "open" | "next" | "hidden";

/** Le serment qui suit un chapitre réussi. `pending` : il attend. `sworn` : prononcé, il se relit. */
export interface ChapterOath {
  oathId: OathId;
  state: "pending" | "sworn";
  /** « Pierre doit choisir », ou la phrase choisie. */
  title: string;
  /** Caractéristique de la voie choisie (icône et couleur) ; null tant que rien n'est juré. */
  stat: Stat | null;
  spoken: string;
  hint: string;
}

export interface ChapterRow {
  missionId: MissionId;
  number: number;
  state: ChapterState;
  /** Titre du chapitre, ou « ??? » s'il est lointain (son vrai titre ne figure alors nulle part ici). */
  title: string;
  /** « En cours », « Coffre à ouvrir », « À lancer » ; condition du verrou pour `next` ; sinon absent. */
  detail?: string;
  /** Écran ouvert par un appui : la mission, la relecture, ou rien. */
  opens: "missionDetail" | "reader" | null;
  /** Libellé lu par le lecteur d'écran. */
  spoken: string;
  /** Effet de l'appui, pour le lecteur d'écran. */
  hint?: string;
  /** Absent si le chapitre n'a pas de serment, ou n'est pas encore réussi : rien ne trahit sa venue. */
  oath?: ChapterOath;
}

const STATE_LABEL: Record<"ready" | "running" | "open", string> = {
  ready: "Coffre à ouvrir",
  running: "En cours",
  open: "À lancer",
};

export interface ArcView {
  arcId: string;
  title: string;
  heroId: HeroId;
  heroName: string;
  done: number;
  total: number;
  /** « 3 / 7 » */
  counter: string;
  /** « Le marteau et la pierre, l'histoire de Pierre, 3 chapitres sur 7 » */
  spoken: string;
  rows: ChapterRow[];
}

function chapterOath(content: GameContent, state: GameState, mission: MissionDef): ChapterOath | undefined {
  const { oath } = mission;
  if (oath === undefined) return undefined;
  const hero = lookup(content.heroes, oath.heroId);
  const chosen = oathChoice(content, state, oath.id);
  if (chosen !== undefined) {
    return {
      oathId: oath.id,
      state: "sworn",
      title: chosen.label,
      stat: hero?.paths?.find(({ id }) => id === chosen.pathId)?.stat ?? null,
      spoken: `Serment, ${oath.title}${NBSP}: ${chosen.label}.`,
      hint: "Relit le serment",
    };
  }
  if (!pendingOaths(content, state).some((pending) => pending.oath.id === oath.id)) return undefined;
  const title = `${hero?.name ?? ""} doit choisir`;
  return { oathId: oath.id, state: "pending", title, stat: null, spoken: `Serment, ${oath.title}. ${title}.`, hint: "Ouvre le serment" };
}

function arcView(content: GameContent, state: GameState, arc: ArcDef): ArcView {
  let lockShown = false;
  const rows = arcSteps(content, state, arc.id).map(({ mission, status }, index): ChapterRow => {
    const number = index + 1;
    const base = { missionId: mission.id, number };
    const heading = `Chapitre${NBSP}${number}`;
    if (status === "locked") {
      if (lockShown) {
        return { ...base, state: "hidden", title: LOCKED_CHRONICLE_TITLE, opens: null, spoken: `${heading}, verrouillé.` };
      }
      lockShown = true;
      const detail = describeLock(content, state, mission) ?? undefined;
      return {
        ...base,
        state: "next",
        title: mission.name,
        detail,
        opens: null,
        spoken: [`${heading}, ${mission.name}, verrouillé.`, detail].filter((part) => part !== undefined).join(" "),
      };
    }
    if (status === "done") {
      return {
        ...base,
        state: "done",
        title: mission.name,
        opens: "reader",
        spoken: `${heading}, ${mission.name}, terminé.`,
        hint: "Relit le chapitre",
        oath: chapterOath(content, state, mission),
      };
    }
    const instance = status === "active" ? activeInstanceOfMission(state, mission.id) : undefined;
    const chapterState = instance === undefined ? "open" : instance.status === "ready" ? "ready" : "running";
    const detail = STATE_LABEL[chapterState];
    return {
      ...base,
      state: chapterState,
      title: mission.name,
      detail,
      opens: "missionDetail",
      spoken: `${heading}, ${mission.name}, ${detail.toLowerCase()}.`,
      hint: "Ouvre le chapitre",
    };
  });
  const done = rows.filter((row) => row.state === "done").length;
  const heroName = lookup(content.heroes, arc.heroId)?.name ?? "";
  return {
    arcId: arc.id,
    title: arc.title,
    heroId: arc.heroId,
    heroName,
    done,
    total: rows.length,
    counter: countLabel(done, rows.length),
    spoken: `${arc.title}, ${heroName}, ${done}${NBSP}${done >= 2 ? "chapitres terminés" : "chapitre terminé"} sur ${rows.length}`,
    rows,
  };
}

/** Les récits des héros de l'équipe, dans l'ordre des données. */
export function arcViews(content: GameContent, state: GameState): ArcView[] {
  return content.arcs.filter((arc) => lookup(state.heroes, arc.heroId) !== undefined).map((arc) => arcView(content, state, arc));
}

/** « En cours · 0:32 » : temps restant d'un chapitre en vol (null si aucune instance n'est en vol). */
export function runningLabel(state: GameState, missionId: MissionId, now: number): string | null {
  const instance = activeInstanceOfMission(state, missionId);
  if (instance === undefined || instance.status === "ready") return null;
  return `${STATE_LABEL.running} · ${formatCountdown(instanceRemainingMs(instance, now))}`;
}

// ---------------------------------------------------------------------------------------------------
// Autels relevés
// ---------------------------------------------------------------------------------------------------

/** Le chapitre où Pierre promet mille autels : la ligne n'a de sens qu'après lui. */
const VOW_MISSION: MissionId = "pierre_01_serment";
/** Missions dont chaque réussite relève un autel. */
const ALTAR_MISSIONS: readonly MissionId[] = ["pierre_04_rustakuchek", "mille_autels"];
const ALTARS_PROMISED = 1000;

/** « 1 000 » : milliers séparés par une espace insécable. */
function formatCount(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+$)/g, NBSP);
}

/** Nombre d'autels relevés : somme des réussites, rien n'est stocké. */
export function altarsRaised(state: GameState): number {
  return ALTAR_MISSIONS.reduce((sum, missionId) => sum + statsOf(state, missionId).successes, 0);
}

/** « Autels relevés : 3 / 1 000 » ; null tant que Pierre n'a rien promis. */
export function altarsLine(state: GameState): string | null {
  if (statsOf(state, VOW_MISSION).successes === 0) return null;
  return `Autels relevés${NBSP}: ${formatCount(altarsRaised(state))}${NBSP}/${NBSP}${formatCount(ALTARS_PROMISED)}`;
}

/** Au retour d'une mission qui relève un autel : où en est la promesse. null pour les autres, ou après un échec. */
export function altarsAfter(state: GameState, { missionId, success }: { missionId: MissionId; success: boolean }): string | null {
  return success && ALTAR_MISSIONS.includes(missionId) ? altarsLine(state) : null;
}

// ---------------------------------------------------------------------------------------------------
// À venir
// ---------------------------------------------------------------------------------------------------

export interface ComingView {
  heroes: { id: HeroId; name: string }[];
  /** « La Chamane et le Prince » */
  names: string;
}

/**
 * Les protagonistes annoncés, pas encore jouables ; null s'il n'y en a pas (ou s'ils sont dans l'équipe).
 * Un compagnon qu'on n'a pas rencontré ne figure pas ici : rien ne trahit sa venue.
 */
export function comingHeroes(content: GameContent, state: GameState): ComingView | null {
  const heroes = Object.values(content.heroes)
    .filter((hero) => hero.role === "bientot" && lookup(state.heroes, hero.id) === undefined)
    .map(({ id, name }) => ({ id, name }));
  if (heroes.length === 0) return null;
  const names = heroes.map(({ name }, index) => (index === 0 ? name : heroNameInSentence(name)));
  const last = names[names.length - 1];
  return { heroes, names: names.length === 1 ? last : `${names.slice(0, -1).join(", ")} et ${last}` };
}

// ---------------------------------------------------------------------------------------------------
// Relecture d'une mission réussie : chapitre, ou mission secondaire unique
// ---------------------------------------------------------------------------------------------------

export interface ChapterReading {
  missionId: MissionId;
  /** « Pierre · Chapitre 3 », ou le sur-titre d'une mission secondaire. */
  overline: string;
  title: string;
  intro: string[];
  /** « Ton choix : … » (absent si la mission n'a pas de choix, ou si le journal ne le dit plus). */
  choice?: string;
  outcome: string[];
}

/** Une mission dont le récit se relit : unique et réussie. Une mission répétable ne raconte pas une histoire. */
function isReadable(state: GameState, mission: MissionDef): boolean {
  return !isRepeatable(mission) && statsOf(state, mission.id).successes > 0;
}

/**
 * Relecture d'une mission TERMINÉE : introduction, choix fait, texte de réussite (celui de l'option choisie
 * s'il existe), tels que les serments d'alors les ont écrits (`missionTexts`). null pour une mission répétable, un identifiant inconnu, une mission pas encore
 * réussie ou qui n'a aucun texte.
 */
export function chapterReading(content: GameContent, state: GameState, missionId: string | undefined): ChapterReading | null {
  const mission = lookup(content.missions, missionId);
  if (mission === undefined || !isReadable(state, mission)) return null;
  const success = state.journal.find((entry) => entry.missionId === mission.id && entry.outcome === "success");
  const optionId = success?.optionId ?? null;
  const option = mission.choice?.options.find((candidate) => candidate.id === optionId);
  const texts = missionTexts(content, state, mission);
  const intro = splitParagraphs(texts.intro ?? "");
  const outcome = splitParagraphs(option?.resultText ?? texts.successText ?? "");
  if (intro.length + outcome.length === 0) return null;
  return {
    missionId: mission.id,
    overline: missionOverline(content, mission.id),
    title: mission.name,
    intro,
    ...(option !== undefined ? { choice: `Ton choix${NBSP}: ${option.label}` } : {}),
    outcome,
  };
}

export interface SideTaleRow {
  missionId: MissionId;
  title: string;
}

/** Missions secondaires uniques déjà réussies et qui ont un récit, dans l'ordre des données. */
export function sideTales(content: GameContent, state: GameState): SideTaleRow[] {
  return Object.values(content.missions)
    .filter((mission) => mission.kind === "contrat" && chapterReading(content, state, mission.id) !== null)
    .map(({ id, name }) => ({ missionId: id, title: name }));
}

/** Vrai si cette condition tient à la voie d'un héros. */
function dependsOnPath(condition: Condition | undefined): boolean {
  switch (condition?.type) {
    case "heroPath":
      return true;
    case "all":
    case "any":
      return condition.of.some(dependsOnPath);
    case "not":
      return dependsOnPath(condition.of);
    default:
      return false;
  }
}

/**
 * Fiches affichées d'une catégorie : toutes celles qu'on a, et seulement la prochaine à découvrir. Une fiche de
 * voie ne s'annonce jamais : son indice dirait ce qu'un serment réserve, et elle peut ne jamais s'ouvrir.
 */
export function shownRows(content: GameContent, rows: readonly ChronicleRow[]): ChronicleRow[] {
  const next = rows.find((row) => {
    const chronicle = lookup(content.chronicles, row.id);
    return !row.revealed && !dependsOnPath(chronicle?.revealedWhen);
  });
  return [...rows.filter((row) => row.revealed), ...(next !== undefined ? [next] : [])];
}
