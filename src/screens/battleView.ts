// La petite scène de fin de mission : qui joue, contre quoi, par quels gestes, et quand.
// PUR (ni React ni React Native) : `BattleScene` ne fait que dessiner ce qui est calculé ici.
//
// Trois temps : l'entrée, l'affrontement, le dénouement. Jusqu'au coup décisif (`decisiveAt`), réussite et échec
// jouent EXACTEMENT les mêmes gestes : rien ne laisse deviner l'issue (battleView.test.ts le vérifie piste par piste).
//
// Une « piste » est une suite d'images clés (instant en ms, valeur), linéaire entre deux. Les courbes y sont déjà
// découpées : le pilote natif d'`Animated` ne connaît que des segments droits.
import { resolveSkin } from "../art/catalog";
import { noise } from "../components/fxMath";
import type { FxPoint } from "../components/fxMath";
import { demandOf, effectiveMission, heroHealth, heroSkin, lookup } from "../game/engine";
import type { FoeId, FoeKind, GameContent, GameState, HeroId, MissionId, MissionResult, SceneId, SkinId, Stat, TroopTypeId } from "../game/engine";
import type { SoundId } from "../services/sound";

const NBSP = "\u00A0";

// ---------------------------------------------------------------------------------------------------
// Le plan
// ---------------------------------------------------------------------------------------------------

/** Le geste vient de la caractéristique demandée par l'approche jouée. */
export type BattleStyle = Stat;
export type HealthName = ReturnType<typeof heroHealth>;

export interface BattleHero {
  key: string;
  family: "hero";
  heroId: HeroId;
  name: string;
  skin: SkinId;
  /** Niveau qu'il avait en partant. */
  level: number;
  /** Bande de vie avant la mission, puis après. */
  before: HealthName;
  after: HealthName;
  /** « −18 » ; null s'il revient indemne. */
  loss: string | null;
}

export interface BattleTroop {
  key: string;
  family: "troop";
  typeId: TroopTypeId;
  name: string;
  /** Il ne reste personne : le bataillon ne revient pas. */
  disbanded: boolean;
  loss: string | null;
}

export type BattleActor = BattleHero | BattleTroop;

/** Comment l'adversaire cède. À l'échec, chacun a son contraire (voir `foeMoves`). */
export type FoeEnding =
  /** Une créature vacille et tombe. */
  | "tombe"
  /** Un groupe s'éparpille. */
  | "disperse"
  /** Brume, tempête : elle se déchire, la lumière revient. */
  | "dissipe"
  /** Un feu s'affaisse et fume. */
  | "eteint"
  /** Un chantier se dresse. */
  | "bati"
  /** On le délivre : il bondit hors de l'image. */
  | "libere"
  /** Une statue apparaît dans sa lumière. */
  | "revele";

/** Ce qui vole quand on le touche. */
export type FoeMatter = "poussiere" | "sable" | "vapeur" | "pluie" | "braise" | "pierre" | "etoile";

export interface BattleFoe {
  id: FoeId;
  name: string;
  kind: FoeKind;
  ending: FoeEnding;
  matter: FoeMatter;
}

/** Un temps fort de l'affrontement. */
export interface BattleBeat {
  /** Instant du choc, sur l'horloge de la scène (ms). */
  at: number;
  by: "team" | "foe";
  style: BattleStyle;
  /** Le dernier : c'est lui qui emporte l'issue. */
  decisive: boolean;
  /** Arrêt sur image au moment du choc (ms). L'horloge s'arrête : cela s'ajoute à la durée. */
  hold: number;
}

export interface BattlePlan {
  missionId: MissionId;
  missionName: string;
  /** Approche jouée : « Lui chanter une berceuse » ; null si la mission n'en a pas. */
  approach: string | null;
  /** Ce que cette approche demandait, la principale d'abord. */
  demand: Stat[];
  scene: SceneId;
  style: BattleStyle;
  /** Le héros de la tempête : la foudre tombe d'abord sur lui. null sans lui, ou sans magie. */
  stormKey: string | null;
  success: boolean;
  foe: BattleFoe;
  /** Les héros (le chef d'abord), puis les bataillons. */
  actors: BattleActor[];
  beats: BattleBeat[];
  /** Durée réelle, arrêts sur image compris (ms). */
  durationMs: number;
  /** Lu à la fin de la scène, jamais avant. */
  spoken: string;
}

/** Longueur de l'horloge, sans les arrêts sur image. */
export const CLOCK_MS = 3240;
/** Les acteurs saluent (ou titubent), puis s'en vont. */
const LEAVE_MS = 2780;

const ENDINGS: Readonly<Record<FoeId, FoeEnding>> = {
  brume: "dissipe",
  tempete: "dissipe",
  incendie: "eteint",
  chantier: "bati",
  cerf: "libere",
  statue: "revele",
};
const ENDING_OF_KIND: Record<FoeKind, FoeEnding> = { creature: "tombe", groupe: "disperse", epreuve: "dissipe" };

const MATTERS: Readonly<Record<FoeId, FoeMatter>> = {
  golem: "sable",
  brume: "vapeur",
  tempete: "pluie",
  incendie: "braise",
  chantier: "pierre",
  statue: "pierre",
  grolls: "pierre",
  cerf: "etoile",
  baton: "etoile",
  cultistes: "etoile",
};

/** L'apparence du héros de la foudre (`HeroPathDef.skin`). */
const STORM_SKIN: SkinId = "tempete";
/** À partir de cette part, la seconde caractéristique a son propre échange, le premier. */
const ACCENT_SHARE = 0.3;

const HOLD_MS = 45;
const DECISIVE_HOLD_MS = 95;

/** L'affrontement de chaque style : les coups de l'équipe, et la réponse de l'adversaire. */
const RHYTHM: Record<BattleStyle, readonly (readonly [at: number, by: BattleBeat["by"]])[]> = {
  force: [[1000, "team"], [1520, "foe"], [2120, "team"]],
  agilite: [[880, "team"], [1180, "team"], [1600, "foe"], [2120, "team"]],
  magie: [[1040, "team"], [1540, "foe"], [2140, "team"]],
  meneur: [[1040, "team"], [1560, "foe"], [2140, "team"]],
};

function beatsOf(style: BattleStyle, accent: BattleStyle): BattleBeat[] {
  const rhythm = RHYTHM[style];
  return rhythm.map(([at, by], index) => {
    const decisive = index === rhythm.length - 1;
    return { at, by, style: index === 0 ? accent : style, decisive, hold: decisive ? DECISIVE_HOLD_MS : by === "team" ? HOLD_MS : 0 };
  });
}

/** Instant du coup décisif : avant lui, rien ne dépend de l'issue. */
export function decisiveAt(plan: Pick<BattlePlan, "beats">): number {
  return plan.beats[plan.beats.length - 1].at;
}

/** Bande de vie d'un héros à `hp` points : celle du moteur, demandée pour cet instant-là. */
function bandAt(content: GameContent, state: GameState, heroId: HeroId, hp: number): HealthName {
  const hero = lookup(state.heroes, heroId);
  if (hero === undefined) return "intact";
  const then: GameState = { ...state, heroes: { ...state.heroes, [heroId]: { ...hero, hp, hpAt: 0, remedy: undefined } } };
  return heroHealth(content, then, heroId, 0);
}

/**
 * La scène d'un résultat ; null si la mission n'existe plus ou si personne n'y était (l'écran va droit au verdict).
 * `state` est la partie APRÈS la collecte.
 */
export function battlePlan(content: GameContent, state: GameState, result: MissionResult): BattlePlan | null {
  const mission = lookup(content.missions, result.missionId);
  if (mission === undefined || result.heroes.length === 0) return null;
  const demand = demandOf(effectiveMission(mission, result.optionId));
  const style = demand[0].stat;
  const accent = demand.length > 1 && demand[1].share >= ACCENT_SHARE ? demand[1].stat : style;
  const beats = beatsOf(style, accent);

  const heroes = result.heroes.map((hero): BattleHero => {
    const equipped = lookup(state.heroes, hero.heroId)?.equipped;
    return {
      key: `h-${hero.heroId}`,
      family: "hero",
      heroId: hero.heroId,
      name: lookup(content.heroes, hero.heroId)?.name ?? "Un héros",
      skin: resolveSkin(hero.heroId, { path: heroSkin(content, state, hero.heroId), equipped }),
      level: hero.levelBefore,
      before: bandAt(content, state, hero.heroId, hero.hpAfter + hero.hpLost),
      after: bandAt(content, state, hero.heroId, hero.hpAfter),
      loss: hero.hpLost > 0 ? `−${hero.hpLost}` : null,
    };
  });
  const troops = result.troops.map(
    (troop): BattleTroop => ({
      key: `t-${troop.troopId}`,
      family: "troop",
      typeId: troop.typeId,
      name: lookup(content.troopTypes, troop.typeId)?.name ?? "Bataillon",
      disbanded: troop.disbanded,
      loss: troop.losses > 0 ? `−${troop.losses}` : null,
    }),
  );

  const foe = lookup(content.foes, mission.foe);
  const kind = foe?.kind ?? "creature";
  const usesMagic = beats.some((beat) => beat.style === "magie");
  return {
    missionId: mission.id,
    missionName: mission.name,
    approach: mission.choice?.options.find((option) => option.id === result.optionId)?.label ?? null,
    demand: demand.map(({ stat }) => stat),
    scene: mission.scene,
    style,
    stormKey: usesMagic ? (heroes.find((hero) => hero.skin === STORM_SKIN)?.key ?? null) : null,
    success: result.success,
    foe: {
      id: mission.foe,
      name: foe?.name ?? "",
      kind,
      ending: lookup(ENDINGS, mission.foe) ?? ENDING_OF_KIND[kind],
      matter: lookup(MATTERS, mission.foe) ?? "poussiere",
    },
    actors: [...heroes, ...troops],
    beats,
    durationMs: CLOCK_MS + beats.reduce((sum, beat) => sum + beat.hold, 0),
    spoken: `${mission.name}${NBSP}: ${result.success ? "mission réussie" : "mission échouée"}`,
  };
}

// ---------------------------------------------------------------------------------------------------
// Pistes
// ---------------------------------------------------------------------------------------------------

export type Keys = readonly (readonly [ms: number, value: number])[];
type Ease = "line" | "in" | "out" | "soft" | "back";

const CURVES: Record<Ease, (t: number) => number> = {
  line: (t) => t,
  in: (t) => t * t,
  out: (t) => 1 - (1 - t) ** 3,
  soft: (t) => (1 - Math.cos(Math.PI * t)) / 2,
  // Dépasse un peu, puis revient : un jeton qu'on pose.
  back: (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2,
};
/** Segments droits par courbe : assez pour l'œil, assez peu pour le téléphone. */
const SAMPLES = 6;

const tidy = (value: number): number => Math.round(value * 1000) / 1000;

/** Une piste en train de s'écrire. Les gestes s'ajoutent dans l'ordre du temps ; entre deux, la valeur ne bouge pas. */
export class Path {
  readonly keys: [number, number][];

  constructor(start: number) {
    this.keys = [[0, start]];
  }

  get end(): number {
    return this.keys[this.keys.length - 1][0];
  }

  get value(): number {
    return this.keys[this.keys.length - 1][1];
  }

  /** De la valeur courante à `value`, entre deux instants. Un geste en retard part quand le précédent finit. */
  to(from: number, until: number, value: number, ease: Ease = "out"): this {
    const start = Math.max(from, this.end);
    const stop = Math.max(until, start + 1);
    const origin = this.value;
    if (start > this.end) this.keys.push([start, origin]);
    const steps = ease === "line" ? 1 : SAMPLES;
    for (let k = 1; k <= steps; k += 1) this.keys.push([start + ((stop - start) * k) / steps, tidy(origin + (value - origin) * CURVES[ease](k / steps))]);
    return this;
  }

  /** Change de valeur d'un coup (quand on ne le voit pas). */
  jump(at: number, value: number): this {
    return this.to(at, at + 1, value, "line");
  }
}

/** Valeur d'une piste à un instant (tests). */
export function valueAt(keys: Keys, ms: number): number {
  const next = keys.findIndex(([at]) => at >= ms);
  if (next === -1) return keys[keys.length - 1][1];
  if (next === 0) return keys[0][1];
  const [a, from] = keys[next - 1];
  const [b, to] = keys[next];
  return from + ((to - from) * (ms - a)) / (b - a);
}

// ---------------------------------------------------------------------------------------------------
// Places
// ---------------------------------------------------------------------------------------------------

/** `x` : milieu ; `y` : pied ; `size` : côté. En dp, dans la scène. */
export interface Spot {
  x: number;
  y: number;
  size: number;
}

export interface BattleStageSpots {
  width: number;
  height: number;
  foe: Spot;
  /** Dans l'ordre de `plan.actors`. */
  actors: Spot[];
  /** Trois fanions, quand un Meneur n'a pas de bataillon : des renforts. */
  pennants: Spot[];
}

/** Places des héros (parts de la largeur et de la hauteur), le chef devant et plus grand. */
const HERO_SPOTS: readonly (readonly (readonly [x: number, y: number, size: number])[])[] = [
  [[0.26, 0.93, 0.38]],
  [[0.32, 0.94, 0.32], [0.13, 0.76, 0.25]],
  [[0.33, 0.94, 0.3], [0.13, 0.8, 0.24], [0.35, 0.62, 0.2]],
];
/** Ce dont les héros remontent quand des bataillons se tiennent devant eux. */
const TROOP_ROOM = 0.13;

export function battleSpots(plan: BattlePlan, width: number, height: number): BattleStageSpots {
  // Un écran large et bas : c'est la hauteur qui commande.
  const unit = Math.min(width, height * 0.95);
  const heroes = plan.actors.filter((actor) => actor.family === "hero").length;
  const troops = plan.actors.length - heroes;
  const calls = troops === 0 && plan.style === "meneur";
  const lift = troops > 0 || calls ? TROOP_ROOM : 0;
  const spots = HERO_SPOTS[Math.min(heroes, HERO_SPOTS.length) - 1];
  const front = (index: number, count: number): Spot => ({ x: width * (0.105 + 0.185 * index + (count === 1 ? 0.13 : 0)), y: height * 0.99, size: unit * 0.19 });
  return {
    width,
    height,
    foe: { x: width * 0.74, y: height * 0.9, size: Math.min(width * 0.56, height * 0.62) },
    actors: plan.actors.map((actor, index) => {
      if (actor.family === "troop") return front(index - heroes, troops);
      const [x, y, size] = spots[Math.min(index, spots.length - 1)];
      return { x: x * width, y: (y - lift) * height, size: size * unit };
    }),
    pennants: calls ? [0, 1, 2].map((index) => front(index, 3)) : [],
  };
}

// ---------------------------------------------------------------------------------------------------
// Gestes des acteurs
// ---------------------------------------------------------------------------------------------------

/** Déplacements en dp, rotation en degrés. */
export interface Moves {
  x: Keys;
  y: Keys;
  turn: Keys;
  scale: Keys;
  opacity: Keys;
}

interface Body {
  x: Path;
  y: Path;
  turn: Path;
  scale: Path;
}

const ARRIVE_MS = 380;

/** Ils entrent l'un après l'autre, sans jamais empiéter sur le premier échange. */
function arrivalOf(index: number, count: number): number {
  return 60 + index * (count > 1 ? Math.min(110, 340 / (count - 1)) : 0);
}

/** Il saute sur place : il est de la partie, sans mener l'échange. */
function hop({ y, turn }: Body, at: number, height: number, lean = 4): void {
  y.to(at - 150, at - 60, -height, "out").to(at - 60, at + 40, 0, "in");
  turn.to(at - 150, at - 60, lean, "out").to(at - 60, at + 60, 0, "soft");
}

/** Élan en arrière, charge, choc ; il reste au contact après le coup décisif. */
function charge({ x, y, turn }: Body, beat: BattleBeat, reach: number, stage: BattleStageSpots, late = 0): void {
  const at = beat.at - late;
  x.to(at - 320, at - 140, x.value - stage.width * 0.06, "out").to(at - 140, at, reach, "in");
  y.to(at - 140, at - 60, -stage.height * 0.05, "out").to(at - 60, at, 0, "in");
  turn.to(at - 320, at - 140, -12, "out").to(at - 140, at, 15, "in");
  if (beat.decisive) return;
  x.to(at + 50, at + 330, 0, "out");
  turn.to(at + 50, at + 280, 0, "back");
}

interface Role {
  hero: boolean;
  /** Le chef mène. */
  lead: boolean;
  /** Rang parmi les bataillons (ou les fanions). */
  rank: number;
  /** Y a-t-il des bataillons (ou des fanions) pour charger à sa place ? */
  followed: boolean;
}

function strike(body: Body, beat: BattleBeat, role: Role, reach: number, stage: BattleStageSpots): void {
  const { x, y, turn, scale } = body;
  const { width: w, height: h } = stage;
  const { at, decisive } = beat;
  switch (beat.style) {
    case "force":
      if (role.lead || decisive) charge(body, beat, reach * (role.lead ? 1 : 0.72), stage, role.lead ? 0 : 20 * (role.rank + 1));
      else hop(body, at, h * 0.035);
      return;
    case "agilite": {
      if (!role.lead) {
        hop(body, at, h * 0.06, 8);
        if (decisive) x.to(at - 140, at, reach * 0.4, "in");
        return;
      }
      // Il traverse l'adversaire d'un bond ; au coup suivant, il revient par le même chemin.
      const away = x.value > w * 0.1;
      const beyond = reach + stage.foe.size * 0.62;
      x.to(at - 170, at + 30, decisive ? reach : away ? 0 : beyond, "soft");
      y.to(at - 170, at - 70, -h * 0.17, "out").to(at - 70, at + 40, 0, "in");
      turn.to(at - 170, at - 60, away ? -16 : 18, "out").to(at + 30, at + 130, 0, "soft");
      return;
    }
    case "magie":
      if (!role.hero) {
        hop(body, at, h * 0.03);
        return;
      }
      // Il s'élève, retient son souffle, puis le sort part et le recul le repose.
      y.to(at - 400, at - 160, -h * 0.065, "soft").to(at, at + 190, 0, "in");
      scale.to(at - 400, at - 160, 1.09, "soft").to(at - 10, at + 120, 1, "out");
      turn.to(at - 400, at - 160, -7, "soft").to(at - 60, at, 9, "in").to(at + 60, at + 260, 0, "soft");
      x.to(at, at + 80, -w * 0.03, "out").to(at + 80, at + 300, 0, "soft");
      return;
    case "meneur":
      if (role.hero) {
        // La bannière se lève : il avance d'un pas, les autres passent devant.
        const step = role.followed ? (role.lead ? 0.24 : 0.12) : 0.5;
        scale.to(at - 380, at - 200, role.lead ? 1.1 : 1.03, "back").to(at, at + 200, 1, "soft");
        x.to(at - 180, at, reach * (decisive ? step * 1.7 : step), "in");
        hop(body, at - 60, h * 0.045, 8);
        if (!decisive) x.to(at + 80, at + 380, 0, "soft");
        return;
      }
      // En ligne : les uns derrière les autres, le dernier arrive avec le choc.
      charge(body, beat, reach * (decisive ? 1 : 0.86) - role.rank * w * 0.02, stage, (2 - role.rank) * 40);
      return;
  }
}

/** L'adversaire répond : on encaisse et l'on glisse ; un agile, lui, saute par-dessus. */
function flinch(body: Body, beat: BattleBeat, dodge: boolean, stage: BattleStageSpots): void {
  const { x, y, turn } = body;
  const { width: w, height: h } = stage;
  const { at } = beat;
  if (x.value !== 0) x.to(at - 420, at - 200, 0, "soft");
  if (dodge) {
    y.to(at - 170, at - 20, -h * 0.15, "out").to(at + 20, at + 180, 0, "in");
    turn.to(at - 170, at, -20, "out").to(at, at + 200, 0, "soft");
    x.to(at - 170, at, -w * 0.05, "out").to(at + 40, at + 260, 0, "soft");
    return;
  }
  x.to(at, at + 90, -w * 0.055, "out").to(at + 130, at + 340, 0, "soft");
  turn.to(at, at + 80, -11, "out").to(at + 130, at + 320, 0, "back");
}

/** Le dénouement : ils saluent et passent leur chemin, ou sont renvoyés d'où ils viennent. */
function settle(body: Body, plan: BattlePlan, spot: Spot, index: number, stage: BattleStageSpots): void {
  const { x, y, turn } = body;
  const { width: w, height: h } = stage;
  const at = decisiveAt(plan);
  if (plan.success) {
    x.to(at + 70, at + 330, 0, "soft");
    turn.to(at + 70, at + 260, 0, "soft");
    y.to(at + 40, at + 60, 0);
    // Deux petits bonds de joie, un salut, puis la route, à droite : là où l'on ne passait pas.
    const cheer = at + 250 + index * 45;
    y.to(cheer, cheer + 90, -h * 0.07, "out").to(cheer + 90, cheer + 180, 0, "in").to(cheer + 180, cheer + 250, -h * 0.04, "out").to(cheer + 250, cheer + 320, 0, "in");
    turn.to(LEAVE_MS - 150, LEAVE_MS - 40, 13, "out").to(LEAVE_MS - 40, LEAVE_MS + 60, -4, "soft");
    x.to(LEAVE_MS + 30 + index * 15, CLOCK_MS - 40 + index * 6, w - spot.x + spot.size, "in");
    return;
  }
  // Projeté en arrière, il retombe de travers…
  const back = Math.min(w * 0.13, spot.x * 0.42);
  x.to(at + 20, at + 260, -back, "out");
  y.to(at + 20, at + 130, -h * 0.11, "out").to(at + 130, at + 270, 0, "in");
  turn.to(at + 20, at + 220, -34, "out").to(at + 270, at + 400, -10, "soft");
  // … et sort en titubant.
  const gone = -(spot.x + spot.size);
  const leave = at + 470 + index * 20;
  turn.to(leave - 60, leave + 110, 9, "soft").to(leave + 110, leave + 290, -12, "soft").to(leave + 290, leave + 470, 7, "soft");
  x.to(leave, leave + 260, -back + (gone + back) * 0.28, "soft").to(leave + 260, CLOCK_MS - 30, gone, "in");
}

function play(plan: BattlePlan, stage: BattleStageSpots, spot: Spot, role: Role, index: number, count: number): Moves {
  const { width: w, height: h } = stage;
  const body: Body = { x: new Path(-(spot.x + spot.size)), y: new Path(0), turn: new Path(-18), scale: new Path(1) };
  const start = arrivalOf(index, count);
  body.x.to(start, start + ARRIVE_MS, 0, "back");
  body.y.to(start, start + ARRIVE_MS / 2, -h * 0.05, "out").to(start + ARRIVE_MS / 2, start + ARRIVE_MS, 0, "in");
  body.turn.to(start, start + ARRIVE_MS, 0, "back");

  const reach = Math.max(w * 0.12, stage.foe.x - stage.foe.size * 0.3 - spot.x - spot.size * 0.28);
  for (const beat of plan.beats) {
    if (beat.by === "team") strike(body, beat, role, reach, stage);
    else flinch(body, beat, plan.style === "agilite", stage);
  }
  settle(body, plan, spot, index, stage);
  return { x: body.x.keys, y: body.y.keys, turn: body.turn.keys, scale: body.scale.keys, opacity: [[0, 1]] };
}

export function actorMoves(plan: BattlePlan, stage: BattleStageSpots, index: number): Moves {
  const actor = plan.actors[index];
  const heroes = plan.actors.filter(({ family }) => family === "hero").length;
  const role: Role = {
    hero: actor.family === "hero",
    lead: index === 0,
    rank: actor.family === "hero" ? index : index - heroes,
    followed: plan.actors.length > heroes || stage.pennants.length > 0,
  };
  const moves = play(plan, stage, stage.actors[index], role, index, plan.actors.length);
  if (actor.family !== "troop" || !actor.disbanded) return moves;
  // Plus personne : le jeton s'efface là où il est tombé.
  const at = decisiveAt(plan);
  return { ...moves, opacity: new Path(1).to(at + 300, at + 560, 0, "soft").keys };
}

export function pennantMoves(plan: BattlePlan, stage: BattleStageSpots, rank: number): Moves {
  const role: Role = { hero: false, lead: false, rank, followed: true };
  return play(plan, stage, stage.pennants[rank], role, plan.actors.length + rank, plan.actors.length + stage.pennants.length);
}

// ---------------------------------------------------------------------------------------------------
// Gestes de l'adversaire
// ---------------------------------------------------------------------------------------------------

/** L'adversaire pivote et s'écrase autour de ses pieds. */
export interface FoeMoves {
  x: Keys;
  y: Keys;
  turn: Keys;
  scaleX: Keys;
  scaleY: Keys;
  opacity: Keys;
}

interface FoeBody {
  x: Path;
  y: Path;
  turn: Path;
  scaleX: Path;
  scaleY: Path;
  opacity: Path;
}

const foeBody = (x: number, scale: number, opacity: number): FoeBody => ({
  x: new Path(x),
  y: new Path(0),
  turn: new Path(0),
  scaleX: new Path(scale),
  scaleY: new Path(scale),
  opacity: new Path(opacity),
});

const foeKeys = (body: FoeBody): FoeMoves => ({
  x: body.x.keys,
  y: body.y.keys,
  turn: body.turn.keys,
  scaleX: body.scaleX.keys,
  scaleY: body.scaleY.keys,
  opacity: body.opacity.keys,
});

/** Touché : il recule d'un pas et se tasse. Le cerf, qu'on vient délivrer, sursaute seulement. */
function takeHit({ x, y, turn, scaleX, scaleY }: FoeBody, plan: BattlePlan, at: number, w: number, h: number): void {
  if (plan.foe.ending === "libere") {
    y.to(at, at + 90, -h * 0.045, "out").to(at + 90, at + 200, 0, "in");
    return;
  }
  if (plan.foe.ending === "bati") {
    // Chaque coup de main le fait monter d'un étage.
    scaleY.to(at, at + 80, scaleY.value + 0.12, "out").to(at + 80, at + 200, scaleY.value + 0.05, "soft");
    return;
  }
  x.to(at, at + 90, w * 0.035, "out").to(at + 120, at + 340, 0, "soft");
  turn.to(at, at + 90, 8, "out").to(at + 120, at + 340, 0, "back");
  scaleX.to(at, at + 60, 1.07, "out").to(at + 60, at + 260, 1, "back");
  scaleY.to(at, at + 60, 0.91, "out").to(at + 60, at + 260, 1, "back");
}

/** Sa réponse : une créature ou une bande se jette en avant, une épreuve enfle. */
function hitBack({ x, y, turn, scaleX, scaleY }: FoeBody, plan: BattlePlan, at: number, w: number, h: number): void {
  if (plan.foe.kind === "epreuve") {
    const rest = scaleY.value;
    scaleX.to(at - 200, at, 1.16, "in").to(at + 40, at + 320, 1, "soft");
    scaleY.to(at - 200, at, rest + 0.16, "in").to(at + 40, at + 320, rest, "soft");
    return;
  }
  x.to(at - 220, at - 90, w * 0.05, "out").to(at - 90, at, -w * 0.15, "in").to(at + 60, at + 340, 0, "soft");
  turn.to(at - 220, at - 90, 9, "out").to(at - 90, at, -12, "in").to(at + 60, at + 340, 0, "soft");
  y.to(at - 90, at - 40, -h * 0.03, "out").to(at - 40, at, 0, "in");
}

function foeYields(body: FoeBody, plan: BattlePlan, { width: w, height: h, foe: { size } }: BattleStageSpots): void {
  const { x, y, turn, scaleX, scaleY, opacity } = body;
  const at = decisiveAt(plan);
  switch (plan.foe.ending) {
    case "tombe":
      // Il encaisse, vacille… et tombe à la renverse, sur le flanc.
      x.to(at, at + 90, w * 0.04, "out").to(at + 240, at + 520, -size * 0.26, "in");
      turn.to(at, at + 110, 13, "out").to(at + 110, at + 240, -7, "soft").to(at + 240, at + 520, 84, "in").to(at + 520, at + 590, 79, "out").to(at + 590, at + 650, 84, "in");
      y.to(at + 240, at + 520, -size * 0.34, "in");
      opacity.to(at + 680, at + 880, 0, "soft");
      return;
    case "disperse":
      scaleX.to(at, at + 70, 1.12, "out");
      scaleY.to(at, at + 70, 0.86, "out");
      opacity.to(at + 70, at + 150, 0, "line");
      return;
    case "dissipe":
      scaleX.to(at, at + 640, 1.6, "out");
      scaleY.to(at, at + 640, 1.35, "out");
      opacity.to(at + 60, at + 600, 0, "soft");
      return;
    case "eteint":
      scaleY.to(at, at + 90, 1.12, "out").to(at + 90, at + 560, 0.2, "in");
      scaleX.to(at + 90, at + 560, 0.7, "in");
      opacity.to(at + 340, at + 620, 0, "soft");
      return;
    case "bati":
      scaleY.to(at, at + 130, 1.18, "out").to(at + 130, at + 260, 0.95, "soft").to(at + 260, at + 400, 1.04, "soft").to(at + 400, at + 500, 1, "soft");
      opacity.to(CLOCK_MS - 260, CLOCK_MS - 20, 0, "soft");
      return;
    case "libere":
      // Il se retourne comme une carte, et bondit hors de l'image.
      scaleX.to(at + 40, at + 200, -1, "soft");
      y.to(at + 200, at + 260, h * 0.02, "out").to(at + 260, at + 500, -h * 0.26, "out").to(at + 500, at + 800, -h * 0.06, "in");
      x.to(at + 260, at + 820, w * 0.75, "line");
      turn.to(at + 260, at + 400, -14, "out").to(at + 400, at + 760, 12, "soft");
      return;
    case "revele":
      y.to(at + 60, at + 520, -h * 0.05, "soft");
      scaleX.to(at + 60, at + 520, 1.1, "soft");
      scaleY.to(at + 60, at + 520, 1.1, "soft");
      opacity.to(CLOCK_MS - 380, CLOCK_MS - 60, 0, "soft");
  }
}

function foeHolds(body: FoeBody, plan: BattlePlan, w: number, h: number): void {
  const { x, y, turn, scaleX, scaleY, opacity } = body;
  const at = decisiveAt(plan);
  const leave = (): void => void opacity.to(CLOCK_MS - 280, CLOCK_MS - 20, 0, "soft");
  switch (plan.foe.ending) {
    case "tombe":
      // Il tient bon, repousse tout le monde, et se redresse.
      x.to(at, at + 130, -w * 0.17, "out").to(at + 260, at + 560, 0, "soft");
      turn.to(at, at + 120, -15, "out").to(at + 260, at + 520, 0, "soft");
      scaleX.to(at, at + 130, 1.16, "out").to(at + 300, at + 560, 1.05, "soft");
      scaleY.to(at, at + 130, 1.16, "out").to(at + 300, at + 560, 1.05, "soft");
      leave();
      return;
    case "disperse":
      // La bande déferle, et poursuit l'équipe hors de l'image.
      x.to(at, at + 200, -w * 0.14, "out").to(at + 330, CLOCK_MS - 40, -w * 1.15, "in");
      y.to(at + 330, at + 430, -h * 0.05, "out").to(at + 430, at + 530, 0, "in").to(at + 530, at + 640, -h * 0.05, "out").to(at + 640, at + 760, 0, "in");
      turn.to(at, at + 160, -10, "out");
      return;
    case "bati":
      // Tout s'écroule.
      turn.to(at, at + 110, -5, "out").to(at + 110, at + 240, 6, "soft").to(at + 240, at + 440, 15, "in");
      scaleY.to(at + 200, at + 440, 0.42, "in").to(at + 440, at + 520, 0.5, "out").to(at + 520, at + 580, 0.44, "in");
      scaleX.to(at + 200, at + 440, 1.16, "in");
      leave();
      return;
    case "libere":
      // Il se cabre et recule : on ne l'approche plus.
      y.to(at, at + 110, -h * 0.05, "out").to(at + 110, at + 230, 0, "in");
      turn.to(at, at + 120, 12, "out").to(at + 160, at + 360, 0, "soft");
      x.to(at + 160, at + 760, w * 0.2, "soft");
      opacity.to(at + 420, at + 880, 0, "soft");
      return;
    case "revele":
      // Elle n'a pas bougé d'un pouce.
      scaleX.to(at, at + 120, 1.05, "out").to(at + 120, at + 400, 1, "soft");
      scaleY.to(at, at + 120, 1.05, "out").to(at + 120, at + 400, 1, "soft");
      leave();
      return;
    default:
      // Brume, tempête, incendie : l'épreuve s'épaissit et avale la scène.
      x.to(at, at + 620, -w * 0.2, "out");
      scaleX.to(at, at + 620, 1.75, "out");
      scaleY.to(at, at + 620, 1.55, "out");
      leave();
  }
}

export function foeMoves(plan: BattlePlan, stage: BattleStageSpots): FoeMoves {
  const { width: w, height: h } = stage;
  const trial = plan.foe.kind === "epreuve";
  const body = trial ? foeBody(0, 0.8, 0) : foeBody(w * 0.7, 1, 1);
  if (trial) {
    body.opacity.to(40, 420, 1, "soft");
    body.scaleX.to(40, 520, 1, "back");
    // Un chantier attend qu'on l'élève.
    body.scaleY.to(40, 520, plan.foe.ending === "bati" ? 0.82 : 1, "back");
  } else {
    body.x.to(0, 440, 0, "back");
    body.y.to(60, 200, -h * 0.025, "out").to(200, 340, 0, "in");
  }
  for (const beat of plan.beats) {
    if (beat.by === "foe") hitBack(body, plan, beat.at, w, h);
    else if (!beat.decisive) takeHit(body, plan, beat.at, w, h);
  }
  if (plan.success) foeYields(body, plan, stage);
  else foeHolds(body, plan, w, h);
  return foeKeys(body);
}

/** Doubles d'une bande (la même image) : elle s'éparpille, ou revient en nombre. */
export const BAND_SIZE = 3;

export function bandMoves(plan: BattlePlan, stage: BattleStageSpots, rank: number): FoeMoves {
  const { width: w, height: h } = stage;
  const at = decisiveAt(plan);
  const side = rank - 1; // −1, 0, 1 : au-dessus, au milieu, au-dessous
  if (plan.success) {
    // Retournés, ils détalent, chacun son chemin.
    const body = foeBody(side * w * 0.05, 0.62, 0);
    body.scaleX.jump(1, -0.62);
    body.opacity.jump(at + 70, 1).to(at + 640, at + 800, 0, "line");
    body.y.jump(1, side * h * 0.07);
    for (let k = 0; k < 4; k += 1) {
      const step = at + 110 + k * 165 + rank * 35;
      body.y.to(step, step + 80, side * h * 0.09 - h * 0.06, "out").to(step + 80, step + 160, side * h * 0.1, "in");
    }
    body.x.to(at + 90 + rank * 30, at + 800, w * (0.62 + 0.06 * rank), "in");
    body.turn.to(at + 90, at + 200, 14, "out");
    return foeKeys(body);
  }
  // Il en arrive d'autres par la droite, qui passent avec la vague.
  const body = foeBody(w * 0.6, 0.7, 0);
  body.y.jump(1, side * h * 0.1);
  body.opacity.jump(at, 1);
  body.x.to(at + 20 + rank * 50, at + 330 + rank * 40, w * (0.12 - 0.1 * rank), "out").to(at + 380 + rank * 30, CLOCK_MS - 40, -w * 1.2, "in");
  body.turn.to(at + 20, at + 200, -9, "out");
  return foeKeys(body);
}

// ---------------------------------------------------------------------------------------------------
// Effets : magie, secousse, lumière
// ---------------------------------------------------------------------------------------------------

/** Point de contact : là où portent les coups. */
export function contactPoint(stage: BattleStageSpots): FxPoint {
  const { foe } = stage;
  return { x: foe.x - foe.size * 0.1, y: foe.y - foe.size * 0.46 };
}

export const ORBS = 3;

/** Un orbe se forme au-dessus d'un héros, puis file sur l'adversaire. Coordonnées absolues dans la scène. */
export function orbMoves(plan: BattlePlan, stage: BattleStageSpots, rank: number): Moves & { heroId: HeroId } {
  const heroes = plan.actors.flatMap((actor, index) => (actor.family === "hero" ? [{ actor, spot: stage.actors[index] }] : []));
  const { actor, spot } = heroes[rank % heroes.length];
  const target = contactPoint(stage);
  const from = { x: spot.x + (rank - 1) * spot.size * 0.42, y: spot.y - spot.size * (1.28 + 0.12 * (rank % 2)) };
  const x = new Path(from.x);
  const y = new Path(from.y);
  const scale = new Path(0);
  const opacity = new Path(0);
  for (const { at, by, style } of plan.beats) {
    if (by !== "team" || style !== "magie") continue;
    const go = at - 150 + rank * 24;
    x.jump(at - 420, from.x).to(go, at + rank * 8, target.x + (rank - 1) * 14, "in");
    y.jump(at - 420, from.y).to(at - 410, go, from.y - stage.height * 0.035, "soft").to(go, at + rank * 8, target.y + (rank - 1) * 12, "in");
    opacity.jump(at - 400, 1).to(at + 40, at + 130, 0, "line");
    scale.jump(at - 420, 0).to(at - 400 + rank * 40, at - 200 + rank * 20, 1, "back").to(at + rank * 8, at + 120, 1.9, "out");
  }
  return { x: x.keys, y: y.keys, turn: [[0, 0]], scale: scale.keys, opacity: opacity.keys, heroId: actor.heroId };
}

/** Tracé brisé d'un éclair entre deux points. */
export function zigzag(from: FxPoint, to: FxPoint, steps: number, salt: number): FxPoint[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const count = Math.max(1, Math.floor(steps));
  return Array.from({ length: count + 1 }, (_, k) => {
    if (k === 0) return from;
    if (k === count) return to;
    const swing = (k % 2 === 0 ? -1 : 1) * length * 0.075 * (0.35 + 1.1 * noise(k, salt));
    return { x: from.x + (dx * k) / count - (dy / length) * swing, y: from.y + (dy * k) / count + (dx / length) * swing };
  });
}

/** Secousse de la scène à chaque choc (dp) : franche en force, à peine sensible en magie. */
export function shakeKeys(plan: BattlePlan): Keys {
  const x = new Path(0);
  for (const { at, by, style, decisive } of plan.beats) {
    const strength = (style === "force" || by === "foe" ? 5 : 2.5) * (decisive ? 1.7 : 1);
    [1, -0.8, 0.5, -0.3, 0].forEach((part, k) => x.to(at + k * 32, at + (k + 1) * 32, strength * part, "line"));
  }
  return x.keys;
}

/** Les épreuves dont la fin est une éclaircie. */
function clears(foe: BattleFoe): boolean {
  return foe.kind === "epreuve" && foe.ending !== "eteint";
}

/** Lueur derrière l'adversaire : seulement quand l'épreuve cède. */
export function lightKeys(plan: BattlePlan): Keys {
  const light = new Path(0);
  if (!plan.success || !clears(plan.foe)) return light.keys;
  const at = decisiveAt(plan);
  return light.to(at + 60, at + 420, 1, "out").to(CLOCK_MS - 320, CLOCK_MS - 20, 0, "soft").keys;
}

/** Là où l'équipe encaisse : devant le chef. */
function teamPoint(stage: BattleStageSpots): FxPoint {
  const lead = stage.actors[0];
  return { x: lead.x + lead.size * 0.36, y: lead.y - lead.size * 0.5 };
}

/** Un éclat : un coup porté, une riposte, une masse qui touche terre. Deux éclats ne se chevauchent jamais. */
export interface Burst extends FxPoint {
  at: number;
  force: number;
  life: number;
}

const BURST_MS = 440;

export function bursts(plan: BattlePlan, stage: BattleStageSpots): Burst[] {
  const found = plan.beats.map(({ at, by, decisive }) => ({ at, ...(by === "team" ? contactPoint(stage) : teamPoint(stage)), force: decisive ? 1.5 : 1 }));
  const fall = fallAt(plan);
  if (fall !== null) found.push({ at: fall, x: stage.foe.x, y: stage.foe.y - stage.height * 0.02, force: 1.2 });
  return found.map((burst, index) => ({ ...burst, life: Math.min(BURST_MS, (found[index + 1]?.at ?? Infinity) - burst.at - 6) }));
}

/** Instant où l'adversaire touche terre : une créature qui tombe, un chantier qui s'écroule ; null sinon. */
function fallAt(plan: BattlePlan): number | null {
  if (plan.success) return plan.foe.ending === "tombe" ? decisiveAt(plan) + 520 : null;
  return plan.foe.ending === "bati" ? decisiveAt(plan) + 440 : null;
}

const still = (at: FxPoint): Moves => ({ x: [[0, at.x]], y: [[0, at.y]], turn: [[0, 0]], scale: [[0, 1]], opacity: [[0, 0]] });

/** Éclair blanc (court) et onde (longue) de chaque éclat. Coordonnées absolues. */
export function popMoves(plan: BattlePlan, stage: BattleStageSpots, from: number, to: number, ms: number, light: number): Moves {
  const x = new Path(0);
  const y = new Path(0);
  const scale = new Path(from);
  const opacity = new Path(0);
  for (const burst of bursts(plan, stage)) {
    const end = burst.at + Math.min(ms, burst.life);
    x.jump(burst.at - 4, burst.x);
    y.jump(burst.at - 4, burst.y);
    scale.jump(burst.at - 4, from).to(burst.at, end, to * burst.force, "out");
    opacity.jump(burst.at - 1, light).to(burst.at + 30, end, 0, "line");
  }
  return { ...still({ x: 0, y: 0 }), x: x.keys, y: y.keys, scale: scale.keys, opacity: opacity.keys };
}

export const SHARDS = 10;

/** Petits rouages et miettes de matière : ils jaillissent du choc et retombent. Coordonnées absolues. */
export function shardMoves(plan: BattlePlan, stage: BattleStageSpots, k: number): Moves {
  const x = new Path(0);
  const y = new Path(0);
  const turn = new Path(0);
  const opacity = new Path(0);
  bursts(plan, stage).forEach((burst, index) => {
    const angle = ((k + noise(k, index)) / SHARDS) * 2 * Math.PI;
    const reach = stage.foe.size * (0.28 + 0.34 * noise(k, index + 11)) * burst.force;
    const { at, life } = burst;
    x.jump(at - 4, burst.x).to(at, at + life, burst.x + Math.cos(angle) * reach, "out");
    y.jump(at - 4, burst.y)
      .to(at, at + life * 0.42, burst.y + Math.sin(angle) * reach * 0.6 - reach * 0.4, "out")
      .to(at + life * 0.42, at + life, burst.y + Math.sin(angle) * reach * 0.5 + reach * 0.35, "in");
    turn.jump(at - 4, 0).to(at, at + life, (k % 2 === 0 ? 1 : -1) * (150 + 190 * noise(k, 21)), "out");
    opacity.jump(at - 1, 1).to(at + life * 0.6, at + life, 0, "line");
  });
  return { ...still({ x: 0, y: 0 }), x: x.keys, y: y.keys, turn: turn.keys, opacity: opacity.keys };
}

export const PUFFS = 7;

/**
 * Nuages de matière. D'ordinaire, ils s'élèvent du choc ; une épreuve, elle, les SOUFFLE sur l'équipe, et si elle
 * l'emporte ils recouvrent la scène. Coordonnées absolues.
 */
export function puffMoves(plan: BattlePlan, stage: BattleStageSpots, k: number): Moves {
  const { foe, width: w, height: h } = stage;
  const x = new Path(0);
  const y = new Path(0);
  const scale = new Path(0.2);
  const opacity = new Path(0);
  const trial = plan.foe.kind === "epreuve";
  const team = teamPoint(stage);
  const swallows = !plan.success && trial && plan.foe.ending !== "bati" && plan.foe.ending !== "revele" && plan.foe.ending !== "libere";
  const list = bursts(plan, stage);
  const side = (k / (PUFFS - 1)) * 2 - 1; // de −1 (à gauche, en haut) à 1
  list.forEach((burst, index) => {
    const beat = plan.beats[index];
    const until = (list[index + 1]?.at ?? CLOCK_MS + 200) - 170;
    if (trial && beat !== undefined && (beat.by === "foe" || (beat.decisive && swallows))) {
      const strong = beat.decisive;
      const start = burst.at - (strong ? 0 : 150) + k * 14;
      const stop = strong ? start + 560 : Math.min(until, start + 430);
      const goal = strong ? { x: w * (0.06 + 0.88 * ((k * 3) % PUFFS) / (PUFFS - 1)), y: h * (0.42 + 0.46 * noise(k, 31)) } : { x: team.x + side * w * 0.22, y: team.y + (noise(k, 33) - 0.5) * h * 0.3 };
      x.jump(start - 2, foe.x - foe.size * 0.1).to(start, stop, goal.x, "out");
      y.jump(start - 2, foe.y - foe.size * (0.2 + 0.45 * noise(k, 35))).to(start, stop, goal.y, "out");
      scale.jump(start - 2, 0.35).to(start, stop, strong ? 2.6 : 1.25, "out");
      opacity.to(start, start + 90, strong ? 1 : 0.8, "line");
      if (strong) opacity.to(CLOCK_MS - 320, CLOCK_MS - 30, 0, "soft");
      else opacity.to(stop - 160, stop, 0, "line");
      return;
    }
    const start = burst.at;
    const stop = Math.min(until, start + 520);
    x.jump(start - 4, burst.x + side * foe.size * 0.1).to(start, stop, burst.x + side * foe.size * 0.42 * burst.force, "out");
    y.jump(start - 4, burst.y + foe.size * 0.12).to(start, stop, burst.y + foe.size * (0.16 - 0.36 * noise(k, index + 41)), "out");
    scale.jump(start - 4, 0.25).to(start, stop, (0.7 + 0.5 * noise(k, index + 43)) * burst.force, "out");
    opacity.jump(start - 1, 0.8).to(start + 60, stop, 0, "line");
  });
  return { ...still({ x: 0, y: 0 }), x: x.keys, y: y.keys, scale: scale.keys, opacity: opacity.keys };
}

/** Éclairs : la foudre qui tombe (`charge` : un peu avant, sur le héros qui l'attire). */
export function boltKeys(plan: BattlePlan, charge: boolean): Keys {
  const light = new Path(0);
  for (const { at, by, style, decisive } of plan.beats) {
    if (by !== "team" || style !== "magie") continue;
    const from = charge ? at - 240 : at;
    light.jump(from - 8, 1).to(from + 40, from + 70, 0.35, "line").to(from + 75, from + 95, 1, "line").to(from + 110, from + (decisive ? 230 : 180), 0, "line");
  }
  return light.keys;
}

/** Entailles vives : la première tombe d'un côté, la suivante de l'autre ; les deux ensemble au coup décisif. */
export function slashMoves(plan: BattlePlan, k: number): { length: Keys; opacity: Keys } {
  const length = new Path(0);
  const opacity = new Path(0);
  let blow = 0;
  for (const { at, by, style, decisive } of plan.beats) {
    if (by !== "team" || style !== "agilite") continue;
    if (decisive || blow % 2 === k) {
      const from = at - 20 + (decisive ? k * 50 : 0);
      length.jump(from - 4, 0).to(from, from + 70, decisive ? 1.25 : 1, "out");
      opacity.jump(from - 2, 1).to(from + 90, from + 230, 0, "line");
    }
    blow += 1;
  }
  return { length: length.keys, opacity: opacity.keys };
}

/** La bannière du chef : elle se lève au premier ordre, claque à chaque assaut, et tombe si l'on est repoussé. */
export function bannerMoves(plan: BattlePlan): { rise: Keys; turn: Keys } | null {
  const orders = plan.beats.filter((beat) => beat.by === "team" && beat.style === "meneur");
  if (orders.length === 0) return null;
  const rise = new Path(0).to(orders[0].at - 420, orders[0].at - 220, 1, "back");
  const turn = new Path(-10);
  for (const { at } of orders) turn.to(at - 260, at - 120, 14, "out").to(at - 60, at + 120, -4, "soft");
  if (!plan.success) {
    const at = decisiveAt(plan);
    turn.to(at + 130, at + 330, -70, "in");
    rise.to(at + 330, at + 480, 0, "soft");
  }
  return { rise: rise.keys, turn: turn.keys };
}

/** Le décor : il sort de la pénombre du verdict, et y retourne. */
export function decorKeys(low: number): Keys {
  return new Path(low).to(0, 260, 1, "soft").to(CLOCK_MS - 260, CLOCK_MS, low, "soft").keys;
}

/** Points de vie perdus, au-dessus de chaque blessé : seulement au dénouement. */
export function lossMoves(plan: BattlePlan, rise: number): { y: Keys; opacity: Keys } {
  const at = decisiveAt(plan) + CRACK_MS;
  return { y: new Path(rise * 0.4).to(at, at + 260, -rise, "back").keys, opacity: new Path(0).to(at, at + 60, 1, "line").to(at + 480, at + 640, 0, "line").keys };
}

// ---------------------------------------------------------------------------------------------------
// Partition
// ---------------------------------------------------------------------------------------------------

const STYLE_SOUND: Record<BattleStyle, SoundId> = { force: "battle_force", agilite: "battle_blade", magie: "battle_bolt", meneur: "battle_banner" };

/** Les cadres se fendent juste après le choc. */
const CRACK_MS = 150;

/** Un rendez-vous de la scène, sur l'horloge RÉELLE (arrêts sur image compris). */
export interface BattleCue {
  at: number;
  sound: SoundId | null;
  /** Le coup porte : le téléphone vibre. */
  thud?: boolean;
  /** Les cadres prennent leur état d'après. */
  crack?: boolean;
}

/** Instant réel d'un instant de la scène. */
export function realTime(plan: Pick<BattlePlan, "beats">, ms: number): number {
  return ms + plan.beats.reduce((sum, beat) => (beat.at < ms ? sum + beat.hold : sum), 0);
}

export function battleCues(plan: BattlePlan): BattleCue[] {
  const cues: BattleCue[] = [
    { at: 0, sound: "battle_enter" },
    ...plan.beats.map((beat): BattleCue => ({ at: beat.at, sound: beat.by === "foe" ? "battle_force" : STYLE_SOUND[beat.style], thud: beat.decisive })),
    { at: decisiveAt(plan) + CRACK_MS, sound: null, crack: true },
  ];
  const fall = fallAt(plan);
  if (fall !== null) cues.push({ at: fall, sound: "battle_force" });
  return cues.map((cue) => ({ ...cue, at: realTime(plan, cue.at) }));
}

/** Une piste sur l'horloge réelle : à chaque choc, la valeur se fige le temps de l'arrêt sur image. */
export function withHolds(plan: Pick<BattlePlan, "beats">, keys: Keys): Keys {
  const out: [number, number][] = [];
  let next = 0;
  let shift = 0;
  for (const { at, hold } of plan.beats) {
    if (hold === 0) continue;
    for (; next < keys.length && keys[next][0] <= at; next += 1) out.push([keys[next][0] + shift, keys[next][1]]);
    if (next === keys.length) break; // plus rien ne bouge
    const frozen = tidy(valueAt(keys, at));
    out.push([at + shift, frozen]);
    shift += hold;
    out.push([at + shift, frozen]);
  }
  for (; next < keys.length; next += 1) out.push([keys[next][0] + shift, keys[next][1]]);
  return out;
}
