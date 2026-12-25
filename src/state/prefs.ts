// Préférences de l'application (clé `lmd_prefs_v1`), HORS sauvegarde de partie.
// Elles ne servent qu'à l'interface (pastilles « Nouveau », bannière, mémoire de la demande de permission)
// et n'entrent JAMAIS dans une condition de jeu : les perdre ne casse rien.
// Logique pure : le stockage est injecté, aucun import de React Native.
import { DEFAULT_ART, cleanArt, sameArt, withArtPack, withArtPick } from "../art/catalog";
import type { ArtChoice, PackId } from "../art/catalog";
import { KeyValueStorage, PREFS_KEY } from "./createGameStore";
import { createPersistQueue } from "./persistQueue";

export interface Prefs {
  /** Chroniques déjà ouvertes par le joueur (pastille « Nouveau » tant qu'un id révélé n'y est pas). */
  seenChronicleIds: string[];
  /** La permission de notification a déjà été demandée une fois (au premier lancement de mission). */
  notifPermissionAsked: boolean;
  /** Le joueur a masqué la bannière « Notifications désactivées » de l'Accueil. */
  notifBannerDismissed: boolean;
  /** Ouverture animée des coffres (secousse, éclat). Désactivée : un appui montre tout de suite les récompenses. */
  chestAnimation: boolean;
  /** Bruitages du jeu. */
  sound: boolean;
  /** Réglage de développement : missions dix fois plus courtes. Ici, il est seulement enregistré. */
  fastMissions: boolean;
  /** Illustrations : un paquet pour tout, et les sujets préférés dans un autre (voir src/art/catalog.ts). */
  art: ArtChoice;
}

export const DEFAULT_PREFS: Prefs = Object.freeze({
  seenChronicleIds: Object.freeze([] as string[]) as string[],
  notifPermissionAsked: false,
  notifBannerDismissed: false,
  chestAnimation: true,
  sound: true,
  fastMissions: false,
  art: DEFAULT_ART,
});

/** Garde-fou contre une liste abîmée ou démesurée (le contenu compte quelques dizaines de chroniques). */
export const MAX_SEEN_IDS = 500;
const MAX_ID_LENGTH = 100;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  for (const id of value) {
    if (typeof id !== "string" || id.length === 0 || id.length > MAX_ID_LENGTH) continue;
    seen.add(id);
    if (seen.size >= MAX_SEEN_IDS) break;
  }
  return [...seen];
}

/**
 * Lit des préférences enregistrées. Ne lève jamais : tout ce qui est absent, mal typé ou illisible
 * retombe, champ par champ, sur sa valeur par défaut.
 */
export function parsePrefs(raw: string | null | undefined): Prefs {
  if (typeof raw !== "string" || raw.length === 0) return { ...DEFAULT_PREFS, seenChronicleIds: [], art: cleanArt(null) };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    data = null;
  }
  const source = isRecord(data) ? data : {};
  return {
    seenChronicleIds: cleanIds(source.seenChronicleIds),
    notifPermissionAsked: source.notifPermissionAsked === true,
    notifBannerDismissed: source.notifBannerDismissed === true,
    chestAnimation: source.chestAnimation !== false,
    sound: source.sound !== false,
    fastMissions: source.fastMissions === true,
    art: cleanArt(source.art),
  };
}

export function serializePrefs(prefs: Prefs): string {
  return JSON.stringify({
    seenChronicleIds: prefs.seenChronicleIds,
    notifPermissionAsked: prefs.notifPermissionAsked,
    notifBannerDismissed: prefs.notifBannerDismissed,
    chestAnimation: prefs.chestAnimation,
    sound: prefs.sound,
    fastMissions: prefs.fastMissions,
    art: prefs.art,
  });
}

function sameIds(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((id, i) => id === b[i]);
}

function samePrefs(a: Prefs, b: Prefs): boolean {
  return (
    sameIds(a.seenChronicleIds, b.seenChronicleIds) &&
    a.notifPermissionAsked === b.notifPermissionAsked &&
    a.notifBannerDismissed === b.notifBannerDismissed &&
    a.chestAnimation === b.chestAnimation &&
    a.sound === b.sound &&
    a.fastMissions === b.fastMissions &&
    sameArt(a.art, b.art)
  );
}

/** Applique une modification partielle. Renvoie la MÊME référence si rien ne change. */
export function applyPrefsPatch(prefs: Prefs, patch: Partial<Prefs>): Prefs {
  const art = patch.art !== undefined ? cleanArt(patch.art) : prefs.art;
  const next: Prefs = {
    seenChronicleIds: patch.seenChronicleIds !== undefined ? cleanIds(patch.seenChronicleIds) : prefs.seenChronicleIds,
    notifPermissionAsked:
      typeof patch.notifPermissionAsked === "boolean" ? patch.notifPermissionAsked : prefs.notifPermissionAsked,
    notifBannerDismissed:
      typeof patch.notifBannerDismissed === "boolean" ? patch.notifBannerDismissed : prefs.notifBannerDismissed,
    chestAnimation: typeof patch.chestAnimation === "boolean" ? patch.chestAnimation : prefs.chestAnimation,
    sound: typeof patch.sound === "boolean" ? patch.sound : prefs.sound,
    fastMissions: typeof patch.fastMissions === "boolean" ? patch.fastMissions : prefs.fastMissions,
    // Même référence tant que les illustrations ne changent pas : aucun portrait n'est redessiné pour rien.
    art: sameArt(prefs.art, art) ? prefs.art : art,
  };
  return samePrefs(prefs, next) ? prefs : next;
}

/** Note des chroniques comme vues. Renvoie la MÊME référence si elles l'étaient déjà toutes. */
export function withChroniclesSeen(prefs: Prefs, ids: readonly string[]): Prefs {
  return applyPrefsPatch(prefs, { seenChronicleIds: [...prefs.seenChronicleIds, ...ids] });
}

/**
 * Préférences après « Réinitialiser la partie » : tout repart de zéro, SAUF la mémoire de la demande
 * de permission (on ne redemande pas une permission système parce que la partie recommence) et les
 * réglages (affichage, illustrations, sons, développement).
 */
export function prefsForNewGame(prefs: Prefs): Prefs {
  return applyPrefsPatch(prefs, { seenChronicleIds: [], notifBannerDismissed: false });
}

export interface PrefsStoreDeps {
  storage: KeyValueStorage;
  /** Diagnostic des erreurs de stockage (avalées) ; branché sur console.warn sous __DEV__. */
  warn?: (message: string, error: unknown) => void;
}

export interface PrefsStore {
  /** Préférences courantes ; même référence tant que rien ne change (compatible useSyncExternalStore). */
  get(): Prefs;
  /** true une fois la lecture terminée (réussie ou non). */
  isLoaded(): boolean;
  subscribe(listener: () => void): () => void;
  /**
   * Lit `lmd_prefs_v1`. Idempotent (même promesse), ne rejette jamais : une lecture impossible ou des
   * données invalides donnent les valeurs par défaut. Les modifications faites AVANT la fin de la lecture
   * sont rejouées par-dessus ce qui a été lu (rien n'est écrit avant d'avoir lu).
   */
  load(): Promise<Prefs>;
  /** Modifie un ou plusieurs champs ; écrit seulement si quelque chose change. */
  update(patch: Partial<Prefs>): void;
  /** Note une chronique (ou plusieurs) comme vue. */
  markChronicleSeen(...ids: string[]): void;
  /** Change de paquet d'illustrations, pour tout : les choix particuliers sont effacés. */
  setArtPack(pack: PackId): void;
  /** Choisit le paquet d'un seul sujet (« hero:pierre », « frame »…) ; `null` le rend au paquet général. */
  setArtPick(key: string, pack: PackId | null): void;
  /** À appeler après une remise à zéro de la partie (voir `prefsForNewGame`). */
  resetForNewGame(): void;
  /** Se résout quand plus aucune écriture n'est en attente. */
  idle(): Promise<void>;
  /** Erreur de la dernière écriture (null si elle a réussi). */
  getWriteError(): unknown;
}

export function createPrefsStore({ storage, warn = () => undefined }: PrefsStoreDeps): PrefsStore {
  let prefs: Prefs = parsePrefs(null);
  let loaded = false;
  let loading: Promise<Prefs> | null = null;
  /** Modifications demandées avant la fin de la lecture : rejouées sur les préférences lues. */
  let early: ((p: Prefs) => Prefs)[] = [];
  const listeners = new Set<() => void>();

  const queue = createPersistQueue(async (payload) => {
    try {
      await storage.setItem(PREFS_KEY, payload);
    } catch (e) {
      warn("Préférences : écriture impossible", e);
      throw e;
    }
  });

  const emit = () => {
    for (const listener of [...listeners]) {
      try {
        listener();
      } catch {
        // un abonné défaillant ne bloque pas les autres
      }
    }
  };

  function mutate(change: (p: Prefs) => Prefs): void {
    const next = change(prefs);
    if (!loaded) early.push(change);
    if (next === prefs) return;
    prefs = next;
    if (loaded) queue.request(() => serializePrefs(prefs));
    emit();
  }

  async function doLoad(): Promise<Prefs> {
    let stored: Prefs;
    try {
      stored = parsePrefs(await storage.getItem(PREFS_KEY));
    } catch (e) {
      warn("Préférences : lecture impossible", e);
      stored = parsePrefs(null);
    }
    const merged = early.reduce((p, change) => change(p), stored);
    const mustWrite = merged !== stored; // une modification précoce a changé ce qui était enregistré
    early = [];
    loaded = true;
    if (!samePrefs(prefs, merged)) {
      prefs = merged;
      emit();
    } // sinon : même contenu, on garde la référence (aucun rendu inutile)
    if (mustWrite) queue.request(() => serializePrefs(prefs));
    return prefs;
  }

  return {
    get: () => prefs,
    isLoaded: () => loaded,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    load() {
      if (!loading) loading = doLoad().catch(() => prefs);
      return loading;
    },
    update(patch) {
      mutate((p) => applyPrefsPatch(p, patch));
    },
    markChronicleSeen(...ids) {
      mutate((p) => withChroniclesSeen(p, ids));
    },
    setArtPack(pack) {
      mutate((p) => applyPrefsPatch(p, { art: withArtPack(p.art, pack) }));
    },
    setArtPick(key, pack) {
      mutate((p) => applyPrefsPatch(p, { art: withArtPick(p.art, key, pack) }));
    },
    resetForNewGame() {
      mutate(prefsForNewGame);
    },
    idle: () => queue.idle(),
    getWriteError: () => queue.lastError(),
  };
}
