// Logique PURE de l'onglet Histoire (segment « Récit ») et de la relecture d'un chapitre.
// Aucun import de React Native ni de src/data : testé sous node (storyView.test.ts). Aucune règle ici :
// l'état d'un chapitre vient du moteur (`arcSteps`), le verrou en clair de `describeLock`.
import { arcSteps, formatCountdown, heroNameInSentence, activeInstanceOfMission, lookup, resultText, splitParagraphs, statsOf } from "../game/engine";
import type { ArcDef, GameContent, GameState, HeroId, MissionId } from "../game/engine";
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

/** Tous les récits du contenu, dans l'ordre des données. */
export function arcViews(content: GameContent, state: GameState): ArcView[] {
  return content.arcs.map((arc) => arcView(content, state, arc));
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

// ---------------------------------------------------------------------------------------------------
// À venir
// ---------------------------------------------------------------------------------------------------

export interface ComingView {
  heroes: { id: HeroId; name: string }[];
  /** « La Chamane et le Prince » */
  names: string;
}

/** Les héros qui n'ont pas encore de récit ; null si tous en ont un. */
export function comingHeroes(content: GameContent): ComingView | null {
  const heroes = Object.values(content.heroes)
    .filter((hero) => !content.arcs.some((arc) => arc.heroId === hero.id))
    .map(({ id, name }) => ({ id, name }));
  if (heroes.length === 0) return null;
  const names = heroes.map(({ name }, index) => (index === 0 ? name : heroNameInSentence(name)));
  const last = names[names.length - 1];
  return { heroes, names: names.length === 1 ? last : `${names.slice(0, -1).join(", ")} et ${last}` };
}

// ---------------------------------------------------------------------------------------------------
// Relecture d'un chapitre
// ---------------------------------------------------------------------------------------------------

export interface ChapterReading {
  missionId: MissionId;
  /** « Pierre · Chapitre 3 » */
  overline: string;
  title: string;
  intro: string[];
  /** « Ton choix : … » (absent si le chapitre n'a pas de choix, ou si le journal ne le dit plus). */
  choice?: string;
  outcome: string[];
}

/**
 * Relecture d'un chapitre TERMINÉ : introduction, choix fait, texte de réussite (celui de l'option
 * choisie s'il existe). null pour un contrat, un identifiant inconnu ou un chapitre pas encore réussi.
 */
export function chapterReading(content: GameContent, state: GameState, missionId: string | undefined): ChapterReading | null {
  const mission = lookup(content.missions, missionId);
  if (mission === undefined || mission.kind !== "histoire" || statsOf(state, mission.id).successes === 0) return null;
  const success = state.journal.find((entry) => entry.missionId === mission.id && entry.outcome === "success");
  const optionId = success?.optionId ?? null;
  const option = mission.choice?.options.find((candidate) => candidate.id === optionId);
  return {
    missionId: mission.id,
    overline: missionOverline(content, mission.id),
    title: mission.name,
    intro: splitParagraphs(mission.intro ?? ""),
    ...(option !== undefined ? { choice: `Ton choix${NBSP}: ${option.label}` } : {}),
    outcome: splitParagraphs(resultText(mission, optionId, "success") ?? ""),
  };
}

/** Fiches affichées d'une catégorie : toutes celles qu'on a, et seulement la prochaine à découvrir. */
export function shownRows(rows: readonly ChronicleRow[]): ChronicleRow[] {
  const next = rows.find((row) => !row.revealed);
  return [...rows.filter((row) => row.revealed), ...(next !== undefined ? [next] : [])];
}
