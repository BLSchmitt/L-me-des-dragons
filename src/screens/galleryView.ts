// Galerie des illustrations : quels sujets, dans quel ordre, sous quel nom et quelle clé ; quels états on leur
// donne ; quelle version est gardée ; le résumé à partager. PUR (testé sous node) : ni React Native, ni image.
// Les sujets viennent du contenu réel : un héros ou un adversaire ajouté au jeu apparaît ici tout seul.
import {
  BACKDROP_NAMES,
  BASE_SKIN,
  ELITE_LEVEL,
  HEALTH_BANDS,
  ORNATE_LEVEL,
  PACKS,
  PACK_IDS,
  SKINS,
  findInPack,
  foeKey,
  foeNames,
  frameNames,
  frameTier,
  heroKey,
  isElite,
  packFor,
  portraitNames,
  sameArt,
  sceneKey,
  sceneNames,
  troopKey,
  troopNames,
} from "../art/catalog";
import type { ArtChoice, ArtImages, ArtKey, HealthBand, PackDef, PackId } from "../art/catalog";
import { cheatMax, collectMission, heroMaxHp, lookup, newGame, optionsFor, pendingOaths, recruitTroop, startMission, swearOath } from "../game/engine";
import type { FoeDef, FoeId, GameContent, GameState, HeroDef, HeroId, MissionDef, MissionResult, SceneId, SkinId, TroopTypeId } from "../game/engine";

const NBSP = "\u00A0";

// ---------- Sujets ----------
export type FamilyId = "heros" | "veterans" | "bataillons" | "adversaires" | "decors" | "cadres" | "fond";

/** Ce que l'on dessine. */
export type SubjectRef =
  | { readonly kind: "hero"; readonly heroId: HeroId; readonly veteran: boolean }
  | { readonly kind: "troop"; readonly typeId: TroopTypeId }
  | { readonly kind: "foe"; readonly foeId: FoeId }
  | { readonly kind: "scene"; readonly sceneId: SceneId }
  | { readonly kind: "frame"; readonly health: HealthBand }
  | { readonly kind: "backdrop" };

export type Subject = SubjectRef & {
  /** Unique dans la galerie. */
  readonly id: string;
  /** Ce que `setArtPick` enregistre. Les quatre cadres partagent la même : on garde un paquet de cadres. */
  readonly key: ArtKey;
  /** Nom affiché. */
  readonly name: string;
};

export interface Family {
  readonly id: FamilyId;
  readonly name: string;
  readonly subjects: readonly Subject[];
}

export const HEALTH_NAMES: Record<HealthBand, string> = { intact: "Intact", raye: "Rayé", brise: "Brisé", grave: "Grave" };

/** Le héros dont on règle l'apparence : le seul à en avoir plusieurs. */
export const SKINNED_HERO: HeroId = "pierre";

const heroSubject = (hero: HeroDef): Subject => {
  const key = heroKey(hero.id);
  return { id: key, key, name: hero.name, kind: "hero", heroId: hero.id, veteran: hero.role === "veteran" };
};

/** Toutes les familles, dans l'ordre d'affichage, d'après le contenu du jeu. */
export function galleryFamilies(content: GameContent): Family[] {
  const heroes = Object.values(content.heroes);
  return [
    { id: "heros", name: "Héros", subjects: heroes.filter((hero) => hero.role !== "veteran").map(heroSubject) },
    { id: "veterans", name: "Vétérans", subjects: heroes.filter((hero) => hero.role === "veteran").map(heroSubject) },
    {
      id: "bataillons",
      name: "Bataillons",
      subjects: Object.values(content.troopTypes).map((type): Subject => ({ id: troopKey(type.id), key: troopKey(type.id), name: type.name, kind: "troop", typeId: type.id })),
    },
    {
      id: "adversaires",
      name: "Adversaires",
      subjects: Object.values(content.foes).map((foe): Subject => ({ id: foeKey(foe.id), key: foeKey(foe.id), name: foe.name, kind: "foe", foeId: foe.id })),
    },
    {
      id: "decors",
      name: "Décors",
      subjects: Object.values(content.scenes).map((scene): Subject => ({ id: sceneKey(scene.id), key: sceneKey(scene.id), name: scene.name, kind: "scene", sceneId: scene.id })),
    },
    {
      id: "cadres",
      name: "Cadres",
      subjects: HEALTH_BANDS.map((health): Subject => ({ id: `frame:${health}`, key: "frame", name: HEALTH_NAMES[health], kind: "frame", health })),
    },
    { id: "fond", name: "Fond", subjects: [{ id: "backdrop", key: "backdrop", name: "Le ciel du jeu", kind: "backdrop" }] },
  ];
}

// ---------- Pages ----------
export type PageId = "paquets" | "heros" | "veterans" | "bataillons" | "adversaires" | "decors" | "cadre_fond";

export interface GalleryPage {
  readonly id: PageId;
  /** Titre de l'écran. */
  readonly name: string;
  readonly families: readonly FamilyId[];
  /** Les interrupteurs qui changent quelque chose ici ; les autres ne sont pas montrés. */
  readonly switches: readonly LookSwitch[];
}

/** Sept pages : sept ronds de 44 points tiennent dans la largeur du plus petit téléphone. */
export const GALLERY_PAGES: readonly GalleryPage[] = [
  { id: "paquets", name: "Illustrations", families: [], switches: ["wounded", "level", "health", "skin"] },
  { id: "heros", name: "Héros", families: ["heros"], switches: ["wounded", "level", "health", "skin"] },
  { id: "veterans", name: "Vétérans", families: ["veterans"], switches: ["wounded", "level", "health"] },
  { id: "bataillons", name: "Bataillons", families: ["bataillons"], switches: [] },
  { id: "adversaires", name: "Adversaires", families: ["adversaires"], switches: [] },
  { id: "decors", name: "Décors", families: ["decors"], switches: [] },
  { id: "cadre_fond", name: "Cadres et fond", families: ["cadres", "fond"], switches: ["level"] },
];

// ---------- États montrés ----------
/** L'allure donnée à tous les portraits de la page. */
export interface GalleryLook {
  readonly wounded: boolean;
  /** Niveau haut : cadre orné et portrait élite. */
  readonly high: boolean;
  readonly health: HealthBand;
  /** Apparence de Pierre. */
  readonly skin: SkinId;
}

export type LookSwitch = "wounded" | "level" | "health" | "skin";

export const PLAIN_LOOK: GalleryLook = { wounded: false, high: false, health: "intact", skin: BASE_SKIN };

const LOW_LEVEL = 1;
/** Le premier niveau où tout est grandi : le cadre et le portrait. */
const HIGH_LEVEL = Math.max(ELITE_LEVEL, ORNATE_LEVEL);

export const levelOf = (look: GalleryLook): number => (look.high ? HIGH_LEVEL : LOW_LEVEL);

const SKIN_IDS: readonly SkinId[] = [BASE_SKIN, ...SKINS.filter((skin) => skin.heroId === SKINNED_HERO).map((skin) => skin.id)];

/** Le suivant dans la liste ; après le dernier, le premier. */
const after = <T>(list: readonly T[], current: T): T => list[(list.indexOf(current) + 1) % list.length];

/** Un appui sur un interrupteur : la position suivante. */
export function turnSwitch(look: GalleryLook, which: LookSwitch): GalleryLook {
  switch (which) {
    case "wounded":
      return { ...look, wounded: !look.wounded };
    case "level":
      return { ...look, high: !look.high };
    case "health":
      return { ...look, health: after(HEALTH_BANDS, look.health) };
    case "skin":
      return { ...look, skin: after(SKIN_IDS, look.skin) };
    default: {
      const unreachable: never = which;
      return unreachable;
    }
  }
}

export interface SwitchView {
  /** Mot court sous le rond. */
  readonly caption: string;
  /** Pour le lecteur d'écran. */
  readonly label: string;
  /** Position, et nombre de positions. */
  readonly step: number;
  readonly steps: number;
}

export function switchView(content: GameContent, look: GalleryLook, which: LookSwitch): SwitchView {
  switch (which) {
    case "wounded":
      return { caption: look.wounded ? "Blessé" : "Sain", label: `Portrait${NBSP}: ${look.wounded ? "blessé" : "sain"}`, step: look.wounded ? 1 : 0, steps: 2 };
    case "level":
      return { caption: `Niveau ${levelOf(look)}`, label: `Niveau ${levelOf(look)}, ${look.high ? "cadre orné" : "cadre simple"}`, step: look.high ? 1 : 0, steps: 2 };
    case "health": {
      const caption = HEALTH_NAMES[look.health];
      return { caption, label: `Vie du cadre${NBSP}: ${caption.toLowerCase()}`, step: HEALTH_BANDS.indexOf(look.health), steps: HEALTH_BANDS.length };
    }
    case "skin": {
      const hero = lookup(content.heroes, SKINNED_HERO);
      const name = SKINS.find((skin) => skin.id === look.skin)?.name ?? hero?.title ?? look.skin;
      // Sous le rond, sans l'article : la place manque.
      return { caption: name.replace(/^L[ea] /, ""), label: `Apparence de ${hero?.name ?? SKINNED_HERO}${NBSP}: ${name}`, step: SKIN_IDS.indexOf(look.skin), steps: SKIN_IDS.length };
    }
    default: {
      const unreachable: never = which;
      return unreachable;
    }
  }
}

export interface PortraitState {
  readonly skin: SkinId;
  readonly wounded: boolean;
  readonly level: number;
  readonly health: HealthBand;
  readonly veteran: boolean;
}

/** L'état d'UN portrait : l'apparence réglée en tête de page ne va qu'au héros qui la possède. */
export function portraitState(heroId: HeroId, look: GalleryLook, veteran: boolean = false): PortraitState {
  const owns = SKINS.some((skin) => skin.heroId === heroId && skin.id === look.skin);
  return { skin: owns ? look.skin : BASE_SKIN, wounded: look.wounded, level: levelOf(look), health: look.health, veteran };
}

/** Le compagnon de la vignette a toujours un cadre abîmé : on juge les fissures d'un paquet sans rien régler. */
export function scarredLook(look: GalleryLook): GalleryLook {
  return look.health === "intact" ? { ...look, health: "brise" } : look;
}

// ---------- Versions ----------
/** Les noms d'image d'un sujet dans cet état, du meilleur au dernier repli. */
export function subjectNames(subject: SubjectRef, look: GalleryLook): readonly string[] {
  switch (subject.kind) {
    case "hero": {
      const { skin, wounded, level, veteran } = portraitState(subject.heroId, look, subject.veteran);
      return portraitNames(subject.heroId, { skin, wounded, elite: isElite(level), veteran });
    }
    case "troop":
      return troopNames(subject.typeId);
    case "foe":
      return foeNames(subject.foeId);
    case "scene":
      return sceneNames(subject.sceneId);
    case "frame":
      return frameNames(subject.health, frameTier(levelOf(look)));
    case "backdrop":
      return BACKDROP_NAMES;
    default: {
      const unreachable: never = subject;
      return unreachable;
    }
  }
}

/** Faux : ce paquet n'a pas encore dessiné ce sujet, sous aucun de ses états. La case dit « à venir ». */
export function isDrawn<T>(images: ArtImages<T>, pack: PackId, subject: SubjectRef, look: GalleryLook): boolean {
  return findInPack(images, pack, subjectNames(subject, look)) !== null;
}

/** La version gardée d'un sujet : son choix à lui, sinon le paquet général. */
export const isKept = (art: ArtChoice, key: ArtKey, pack: PackId): boolean => packFor(art, key) === pack;

export const packName = (pack: PackId): string => PACKS.find((def) => def.id === pack)?.name ?? pack;

// ---------- Volets : cinq paquets à la fois ----------
export type PackSetId = "premiers" | "steampunk";

export interface PackSet {
  readonly id: PackSetId;
  readonly name: string;
  readonly packs: readonly PackDef[];
}

/** Cinq colonnes tiennent dans la largeur d'un téléphone : on glisse d'un volet à l'autre. */
export const PACK_SETS: readonly PackSet[] = [
  { id: "premiers", name: "Premiers styles", packs: PACKS.filter((pack) => pack.steam === undefined) },
  { id: "steampunk", name: "Steampunk", packs: PACKS.filter((pack) => pack.steam !== undefined) },
];

/** Le volet où se trouve un paquet. */
export const setOf = (pack: PackId): number => Math.max(0, PACK_SETS.findIndex((set) => set.packs.some((def) => def.id === pack)));

/** Le paquet voisin, pour les flèches de la vue en grand ; `null` au bout. */
export function nextPack(pack: PackId, step: 1 | -1): PackId | null {
  return PACK_IDS[PACK_IDS.indexOf(pack) + step] ?? null;
}

export function versionLabel(subject: Pick<Subject, "name">, pack: PackId, kept: boolean, drawn: boolean): string {
  return [subject.name, packName(pack), ...(drawn ? [] : ["à venir"]), ...(kept ? ["gardée"] : [])].join(", ");
}

// ---------- Vignette d'un paquet ----------
/** Ce que montre la vignette composée, d'un paquet à l'autre le même : on compare ce qui est comparable. */
export const VIGNETTE_FOE: FoeId = "troll";
export const VIGNETTE_SCENE: SceneId = "ruines";
/** Par ordre de préférence : le premier que tous les paquets ont peint. */
const VIGNETTE_COMPANIONS: readonly HeroId[] = ["gnoll", "apprentie", "eclaireuse", "mercenaire", "chamane"];

export function vignetteCompanion<T>(images: ArtImages<T>): HeroId {
  const everywhere = (heroId: HeroId): boolean => PACK_IDS.every((pack) => isDrawn(images, pack, { kind: "hero", heroId, veteran: false }, PLAIN_LOOK));
  return VIGNETTE_COMPANIONS.find(everywhere) ?? VIGNETTE_COMPANIONS[VIGNETTE_COMPANIONS.length - 1];
}

// ---------- Mes choix ----------
export interface PickView {
  readonly subject: Subject;
  readonly pack: PackId;
}

/** Les sujets gardés dans un autre paquet que le paquet général, dans l'ordre de la galerie. Le cadre compte une fois. */
export function pickViews(content: GameContent, art: ArtChoice): PickView[] {
  const seen = new Set<string>();
  const views: PickView[] = [];
  for (const subject of galleryFamilies(content).flatMap((family) => family.subjects)) {
    const pack = packFor(art, subject.key);
    if (pack === art.pack || seen.has(subject.key)) continue;
    seen.add(subject.key);
    views.push({ subject: subject.kind === "frame" ? { ...subject, name: "Le cadre" } : subject, pack });
  }
  return views;
}

/** Résumé d'une ou deux phrases, à partager. Les exceptions d'un même paquet sont réunies. */
export function choicesSummary(content: GameContent, art: ArtChoice): string {
  const views = pickViews(content, art);
  const head = `Paquet${NBSP}: ${packName(art.pack)}`;
  if (views.length === 0) return `${head}, partout.`;
  const groups = PACK_IDS.map((pack) => ({ pack, names: views.filter((view) => view.pack === pack).map((view) => view.subject.name) })).filter((group) => group.names.length > 0);
  return `${head}. Exceptions${NBSP}: ${groups.map((group) => `${group.names.join(", ")} → ${packName(group.pack)}`).join(`${NBSP}; `)}.`;
}

/** Annonce d'un paquet adopté ; elle dit ce qu'il a effacé. */
export function adoptedText(pack: PackId, lost: number): string {
  if (lost === 0) return `${packName(pack)}, partout.`;
  return `${packName(pack)}, partout. ${lost === 1 ? "Une exception effacée" : `${lost} exceptions effacées`}.`;
}

/** Remet un choix tel qu'il était : le paquet d'abord (il efface les exceptions), puis chaque exception. */
export function restoreArt(before: ArtChoice, setPack: (pack: PackId) => void, setPick: (key: string, pack: PackId) => void): void {
  setPack(before.pack);
  for (const [key, pack] of Object.entries(before.picks)) setPick(key, pack);
}

/** Vrai si quelque chose a changé depuis l'ouverture de la galerie. */
export const hasChanged = (before: ArtChoice, art: ArtChoice): boolean => !sameArt(before, art);

// ---------- Essai en vrai ----------
/** Les adversaires que l'on peut essayer : ceux d'au moins une mission. */
export function trialFoes(content: GameContent): FoeDef[] {
  return Object.values(content.foes).filter((foe) => trialMission(content, foe.id) !== undefined);
}

/** La mission où on le rencontre ; un contrat plutôt qu'un chapitre, qui impose son héros. */
export function trialMission(content: GameContent, foeId: FoeId): MissionDef | undefined {
  const missions = Object.values(content.missions).filter((mission) => mission.foe === foeId);
  return missions.find((mission) => mission.requiredHeroId === undefined) ?? missions[0];
}

/** Part de vie au départ, au milieu de chaque bande. */
const SHARE: Record<HealthBand, number> = { intact: 1, raye: 0.62, brise: 0.38, grave: 0.15 };

/** Pierre prend la voie dont c'est l'apparence, par un vrai serment. */
function withSkin(content: GameContent, state: GameState, skin: SkinId, now: number): GameState {
  const path = lookup(content.heroes, SKINNED_HERO)?.paths?.find((candidate) => candidate.skin === skin);
  if (path === undefined) return state;
  for (const { oath } of pendingOaths(content, state)) {
    const option = oath.options.find((candidate) => candidate.pathId === path.id);
    const sworn = option !== undefined ? swearOath(content, state, oath.id, option.id, now) : undefined;
    if (sworn?.ok) return sworn.state;
  }
  return state;
}

export interface Trial {
  /** La partie APRÈS la collecte, comme l'attend la scène. */
  readonly state: GameState;
  readonly result: MissionResult;
}

/**
 * Une fin de mission contre cet adversaire, jouée par le moteur sur une partie d'essai : celle du joueur n'est ni
 * lue ni touchée. L'équipe prend l'allure réglée en tête de galerie. `null` si la mission n'existe pas.
 */
export function playTrial(content: GameContent, foeId: FoeId, success: boolean, look: GalleryLook, companionId: HeroId, now: number): Trial | null {
  const mission = trialMission(content, foeId);
  if (mission === undefined) return null;
  let state = withSkin(content, cheatMax(content, newGame(content), now), look.skin, now);
  for (const typeId of Object.keys(content.troopTypes).slice(0, mission.troopSlots)) {
    const recruited = recruitTroop(content, state, typeId);
    if (recruited.ok) state = recruited.state;
  }
  const heroIds = [...new Set([mission.requiredHeroId ?? SKINNED_HERO, SKINNED_HERO, companionId])].slice(0, mission.heroSlots);
  const troopIds = state.troops.slice(0, mission.troopSlots).map((troop) => troop.id);
  const optionId = optionsFor(content, state, mission)[0]?.id ?? null;
  const started = startMission(content, state, mission.id, { heroIds, troopIds, consumableIds: [] }, optionId, now, () => 0);
  if (!started.ok) return null;
  const heroes = Object.fromEntries(
    Object.entries(started.state.heroes).map(([id, hero]) => [id, heroIds.includes(id) ? { ...hero, level: levelOf(look), xp: 0, hp: Math.round(heroMaxHp(content, id) * SHARE[look.health]), hpAt: now } : hero]),
  );
  const missions = started.state.missions.map((instance) => ({ ...instance, endTime: now, status: "ready" as const, willSucceed: success }));
  const collected = collectMission(content, { ...started.state, heroes, missions }, started.instance.id, now);
  return collected.result === null ? null : { state: collected.state, result: collected.result };
}
