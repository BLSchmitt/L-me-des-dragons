// ============================================================================
// Catalogue des illustrations : paquets, clés, noms d'images et apparences.
// PUR : aucun import de React Native ni d'une image (testé sous node). Du nom à l'image : ./art.ts.
//
// COMMENT AJOUTER UNE APPARENCE (saison, boutique, objet porté, nouvelle voie)
//   1. Une ligne dans `SKINS` ci-dessous : id, héros, nom affiché, provenance (et l'objet, pour "equipement").
//      Une voie prend l'id donné par `HeroPathDef.skin` (src/data/heroes.ts).
//   2. Le même id dans `HERO_SKINS` (art/subjects.mjs) : chaque paquet reçoit alors `skin` dans ses dessins
//      et n'a qu'un calque à remplacer (la cape, l'arme…) ou une palette à changer. Voir art/README.md.
//   3. `node scripts/render_art.mjs` : les images `heroes/<héros>.<apparence>.<état>` et le registre.
// Tant que l'étape 3 n'est pas faite, le jeu montre l'apparence de base : rien ne casse.
// Une apparence de saison ou de boutique se choisit : il restera à enregistrer ce choix (`chosen`) et à
// offrir l'écran où le faire. Rien n'en est montré au joueur aujourd'hui.
// ============================================================================
import type { EquipmentSlot, FoeId, HeroId, ItemId, SceneId, SkinId, TroopTypeId } from "../game/types";

// ---------- Paquets ----------
export type PackId = "vitrail" | "papier" | "encre" | "songe" | "figurine" | "affiche" | "aeronef" | "vapeur" | "automate" | "machine";

export interface PackDef {
  readonly id: PackId;
  readonly name: string;
  /** Une ligne. */
  readonly description: string;
  /** Part de steampunk, de 1 (discrète) à 5 (tout est machine) ; absente des premiers styles. */
  readonly steam?: 1 | 2 | 3 | 4 | 5;
}

export const PACKS: readonly PackDef[] = [
  { id: "vitrail", name: "Vitrail", description: "Du verre coloré, du plomb, et la lumière qui passe." },
  { id: "papier", name: "Papier découpé", description: "Un petit théâtre de papier, à l'heure de l'aube." },
  { id: "encre", name: "Encre vive", description: "Le trait nerveux d'un manga d'aventure." },
  { id: "songe", name: "Songe étoilé", description: "Des halos, des constellations, une aurore." },
  { id: "figurine", name: "Figurines", description: "Grosses têtes, vernis brillant, lumière de studio." },
  { id: "affiche", name: "Belle Époque", description: "Une affiche aux longues courbes, auréolée de rouages.", steam: 1 },
  { id: "aeronef", name: "Aéronefs", description: "Le grand ciel, des dirigeables et des pilotes au vent.", steam: 2 },
  { id: "vapeur", name: "Cité-vapeur", description: "Cuivre, tuyaux et fumées blanches dans la lumière.", steam: 3 },
  { id: "automate", name: "Automates", description: "Porcelaine, ressorts et clefs dans le dos.", steam: 4 },
  { id: "machine", name: "Grande Machine", description: "Tout est plaque, piston et fournaise.", steam: 5 },
];
export const PACK_IDS: readonly PackId[] = PACKS.map((pack) => pack.id);
export const DEFAULT_PACK: PackId = "papier";

export function isPackId(value: unknown): value is PackId {
  return typeof value === "string" && (PACK_IDS as readonly string[]).includes(value);
}

// ---------- Choix du joueur ----------
/** Ce qui se choisit séparément dans un paquet. */
export type ArtKey = `hero:${HeroId}` | `troop:${TroopTypeId}` | `foe:${FoeId}` | `scene:${SceneId}` | "frame" | "backdrop";

export const heroKey = (id: HeroId): ArtKey => `hero:${id}`;
export const troopKey = (id: TroopTypeId): ArtKey => `troop:${id}`;
export const foeKey = (id: FoeId): ArtKey => `foe:${id}`;
export const sceneKey = (id: SceneId): ArtKey => `scene:${id}`;

const KEY_PATTERN = /^(?:(?:hero|troop|foe|scene):[a-z0-9_]{1,60}|frame|backdrop)$/;

export function isArtKey(value: unknown): value is ArtKey {
  return typeof value === "string" && KEY_PATTERN.test(value);
}

/** Un paquet pour tout, et les sujets que l'on a préférés dans un autre. Rangé dans les préférences. */
export interface ArtChoice {
  readonly pack: PackId;
  readonly picks: Readonly<Record<string, PackId>>;
}

export const DEFAULT_ART: ArtChoice = Object.freeze({ pack: DEFAULT_PACK, picks: Object.freeze({}) });

/** Garde-fou contre une liste démesurée (le jeu compte une cinquantaine de sujets). */
export const MAX_PICKS = 200;

/** Le paquet qui dessine ce sujet. */
export function packFor(art: ArtChoice, key: string): PackId {
  return Object.prototype.hasOwnProperty.call(art.picks, key) ? art.picks[key] : art.pack;
}

export function sameArt(a: ArtChoice, b: ArtChoice): boolean {
  if (a === b) return true;
  const keys = Object.keys(a.picks);
  return a.pack === b.pack && keys.length === Object.keys(b.picks).length && keys.every((key) => a.picks[key] === b.picks[key]);
}

/** Change de paquet pour tout : les choix particuliers sont effacés. Même référence si rien ne change. */
export function withArtPack(art: ArtChoice, pack: PackId): ArtChoice {
  const next: ArtChoice = { pack, picks: {} };
  return !isPackId(pack) || sameArt(art, next) ? art : next;
}

/**
 * Choisit le paquet d'UN sujet ; `null` (ou le paquet général) le rend au paquet général.
 * Même référence si rien ne change, ou si la clé ou le paquet n'existe pas.
 */
export function withArtPick(art: ArtChoice, key: string, pack: PackId | null): ArtChoice {
  if (!isArtKey(key) || (pack !== null && !isPackId(pack))) return art;
  const picks: Record<string, PackId> = { ...art.picks };
  if (pack === null || pack === art.pack) delete picks[key];
  else picks[key] = pack;
  const next: ArtChoice = { pack: art.pack, picks };
  return sameArt(art, next) ? art : next;
}

/** Lit un choix enregistré : ce qui est absent, mal typé ou inconnu retombe sur le défaut. Ne lève jamais. */
export function cleanArt(value: unknown): ArtChoice {
  const source = typeof value === "object" && value !== null ? (value as { pack?: unknown; picks?: unknown }) : {};
  const pack = isPackId(source.pack) ? source.pack : DEFAULT_PACK;
  const picks: Record<string, PackId> = {};
  if (typeof source.picks === "object" && source.picks !== null && !Array.isArray(source.picks)) {
    for (const [key, chosen] of Object.entries(source.picks).slice(0, MAX_PICKS)) {
      if (isArtKey(key) && isPackId(chosen) && chosen !== pack) picks[key] = chosen;
    }
  }
  return { pack, picks };
}

// ---------- États d'un portrait ----------
/** Bande de points de vie : celle du moteur (`heroHealth`), et celle des cadres. */
export type HealthBand = "intact" | "raye" | "brise" | "grave";
export const HEALTH_BANDS: readonly HealthBand[] = ["intact", "raye", "brise", "grave"];

export type FrameTier = "simple" | "orne";

/** Le cadre s'orne à partir de ce niveau. */
export const ORNATE_LEVEL = 4;
/** Le portrait passe à sa version « élite » à partir de ce niveau. */
export const ELITE_LEVEL = 5;

export const frameTier = (level: number): FrameTier => (level >= ORNATE_LEVEL ? "orne" : "simple");
export const isElite = (level: number): boolean => level >= ELITE_LEVEL;

export interface PortraitLook {
  /** Apparence (défaut : « base »). */
  skin?: SkinId;
  wounded?: boolean;
  elite?: boolean;
  /** Né d'un bataillon : il arrive aguerri, sans version « élite ». */
  veteran?: boolean;
}

// ---------- Noms des images (dans un paquet : « heroes/pierre.tempete.elite_blesse ») ----------
export const BASE_SKIN: SkinId = "base";

const heroName = (heroId: HeroId, skin: SkinId): string => (skin === BASE_SKIN ? `heroes/${heroId}` : `heroes/${heroId}.${skin}`);

/** Le portrait idéal, puis ses replis dans le même paquet : l'état absent → sain ; l'apparence absente → base. */
export function portraitNames(heroId: HeroId, { skin = BASE_SKIN, wounded = false, elite = false, veteran = false }: PortraitLook = {}): string[] {
  const great = elite && !veteran;
  // Blessé compte plus qu'élite : c'est ce que le joueur doit voir.
  const states = [...(great && wounded ? ["elite_blesse"] : []), ...(wounded ? ["blesse"] : []), ...(great ? ["elite"] : []), "sain"];
  const skins = skin === BASE_SKIN ? [BASE_SKIN] : [skin, BASE_SKIN];
  return skins.flatMap((s) => states.map((state) => `${heroName(heroId, s)}.${state}`));
}

/** Silhouette détourée (sans fond), et son repli sur l'apparence de base. */
export function cutoutNames(heroId: HeroId, skin: SkinId = BASE_SKIN): string[] {
  return [...new Set([skin, BASE_SKIN])].map((s) => `${heroName(heroId, s)}.detoure`);
}

export const troopNames = (typeId: TroopTypeId): string[] => [`troops/${typeId}`];
export const troopCutoutNames = (typeId: TroopTypeId): string[] => [`troops/${typeId}.detoure`];
export const foeNames = (foeId: FoeId): string[] => [`foes/${foeId}`];
export const sceneNames = (sceneId: SceneId): string[] => [`scenes/${sceneId}`];
export const BACKDROP_NAMES: readonly string[] = ["backdrop/fond"];

/** Cadre d'une bande et d'un rang ; repli sur le rang simple (la bande, elle, dit la vie : elle ne change pas). */
export function frameNames(band: HealthBand, tier: FrameTier): string[] {
  return [...new Set([tier, "simple"])].map((t) => `frames/${t}.${band}`);
}

// ---------- Choix d'une image ----------
/** Les images de chaque paquet, par nom (`ART_IMAGES`). Un paquet peut être incomplet. */
export type ArtImages<T> = Readonly<Record<PackId, Readonly<Record<string, T>>>>;

/** La première image de `names` qui existe dans CE paquet. */
export function findInPack<T>(images: ArtImages<T>, pack: PackId, names: readonly string[]): T | null {
  const table = images[pack];
  const name = names.find((n) => Object.prototype.hasOwnProperty.call(table, n));
  return name === undefined ? null : table[name];
}

/**
 * L'image d'un sujet : dans son paquet d'abord, replis compris ; à défaut dans le premier autre paquet qui
 * l'a ; sinon `null` (l'écran montre alors l'emblème).
 */
export function findArt<T>(images: ArtImages<T>, art: ArtChoice, key: ArtKey, names: readonly string[]): T | null {
  const chosen = packFor(art, key);
  for (const pack of [chosen, ...PACK_IDS.filter((id) => id !== chosen)]) {
    const found = findInPack(images, pack, names);
    if (found !== null) return found;
  }
  return null;
}

/** Nom du portrait idéal d'un héros ; avec `has`, le premier nom que `has` connaît (`null` si aucun ne convient). */
export function portraitName(heroId: HeroId, look?: PortraitLook): string;
export function portraitName(heroId: HeroId, look: PortraitLook, has: (name: string) => boolean): string | null;
export function portraitName(heroId: HeroId, look: PortraitLook = {}, has: (name: string) => boolean = () => true): string | null {
  return portraitNames(heroId, look).find(has) ?? null;
}

// ---------- Apparences ----------
interface SkinBase {
  readonly id: SkinId;
  readonly heroId: HeroId;
  /** Nom affiché. */
  readonly name: string;
}

/** `itemId` : l'objet qui donne cette apparence tant qu'il est porté. */
export type SkinDef = SkinBase & ({ readonly source: "voie" | "saison" | "boutique" } | { readonly source: "equipement"; readonly itemId: ItemId });

/** Toutes les apparences au-delà de « base ». Seules les voies de Pierre existent aujourd'hui. */
export const SKINS: readonly SkinDef[] = [
  { id: "marteau", heroId: "pierre", name: "Le Marteau", source: "voie" },
  { id: "tempete", heroId: "pierre", name: "La Tempête", source: "voie" },
  { id: "batisseur", heroId: "pierre", name: "Le Bâtisseur", source: "voie" },
];

export interface SkinSituation {
  /** Apparence de sa voie : `heroSkin(content, state, heroId)` (moteur). */
  path?: SkinId | null;
  /** Ce qu'il porte : `HeroState.equipped`. */
  equipped?: Partial<Record<EquipmentSlot, ItemId>>;
  /** Apparence choisie par le joueur (saison, boutique). Pas encore enregistrée. */
  chosen?: SkinId | null;
}

/** Apparence à montrer : celle qu'on a choisie, sinon celle d'un objet porté, sinon celle de la voie, sinon « base ». */
export function resolveSkin(heroId: HeroId, { path, equipped, chosen }: SkinSituation, skins: readonly SkinDef[] = SKINS): SkinId {
  const own = skins.filter((skin) => skin.heroId === heroId);
  const worn = Object.values(equipped ?? {});
  const found =
    own.find((skin) => skin.id === chosen) ??
    own.find((skin) => skin.source === "equipement" && worn.includes(skin.itemId)) ??
    own.find((skin) => skin.source === "voie" && skin.id === path);
  return found?.id ?? BASE_SKIN;
}
