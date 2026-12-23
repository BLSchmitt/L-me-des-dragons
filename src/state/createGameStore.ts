// Store du jeu SANS dépendance React Native : le contenu, le stockage, l'horloge et le hasard sont injectés.
// L'application n'a plus qu'à câbler AsyncStorage, Date.now, Math.random et useSyncExternalStore.
// Aucune méthode ne lève d'exception : une action interdite renvoie un résultat d'échec.
import { reconcileClock } from "../game/clock";
import { collectMission, declineMission, startMission, tickMissions } from "../game/missions";
import { equipItem, unequipSlot } from "../game/progression";
import { LoadResult, SaveOrigin, loadSave, newGame, serializeSave } from "../game/save";
import {
  EquipmentSlot,
  GameContent,
  GameState,
  HeroId,
  ItemId,
  MissionId,
  MissionInstance,
  MissionResult,
  OptionId,
  StartError,
} from "../game/types";
import { createPersistQueue } from "./persistQueue";

/** Sauvegarde au format v2. */
export const SAVE_KEY = "lmd_save_v2";
/** Ancienne sauvegarde (Jalon 0) : lue une seule fois pour migrer, JAMAIS supprimée ni réécrite. */
export const LEGACY_SAVE_KEY_V1 = "lmd_save_v1";
/**
 * Copie du texte lu, faite avant toute réécriture qui perdrait des données : sauvegarde illisible, ou
 * sauvegarde v2 lisible mais « réparée » (ce que la réparation retire reste ainsi récupérable).
 */
export const CORRUPT_BACKUP_KEY = "lmd_save_corrupt";
/** Préférences de l'application (non gérées par ce store ; la clé est déclarée ici pour être unique). */
export const PREFS_KEY = "lmd_prefs_v1";

/** Le store ne sait que lire et écrire : il ne peut supprimer aucune clé. */
export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export interface StoreDeps {
  content: GameContent;
  storage: KeyValueStorage;
  now: () => number;
  rng: () => number;
}

/** loading = lecture en cours ; ready = partie chargée ; error = lecture (ou copie de secours) impossible, rien n'a été écrit. */
export type Hydration = "loading" | "ready" | "error";

export type LaunchResult =
  | { ok: true; instance: MissionInstance }
  /** `notHydrated` : la sauvegarde n'est pas encore chargée (l'erreur vaut alors « locked »). */
  | { ok: false; error: StartError; notHydrated?: true };

/** Ce qui vient de se passer, pour brancher les notifications (et les sons, les animations…). */
export type GameEvent =
  /** Sauvegarde chargée : tout replanifier. */
  | { type: "hydrated"; origin: SaveOrigin; repairs: string[] }
  | { type: "launched"; instance: MissionInstance }
  /** Des missions viennent de se terminer (résultat à récupérer). */
  | { type: "ready"; instances: MissionInstance[] }
  /** L'horloge a reculé : les heures de fin des missions en cours ont changé, tout replanifier. */
  | { type: "clock_adjusted" }
  /** Instance retirée (result null = instance orpheline) : annuler et retirer sa notification. */
  | { type: "collected"; instanceId: string; result: MissionResult | null }
  | { type: "declined"; missionId: MissionId; optionId: OptionId }
  /** Partie remise à zéro : tout annuler. */
  | { type: "reset" };

export interface GameStore {
  readonly content: GameContent;
  getState(): GameState;
  getHydration(): Hydration;
  /** Résultat du dernier chargement réussi (origine « corrupt » = l'ancienne sauvegarde était illisible), sinon null. */
  getLastLoad(): LoadResult | null;
  /** Erreur de la dernière écriture (null si elle a réussi) : la progression n'est alors qu'en mémoire. */
  getPersistError(): unknown;
  /** Appelé à chaque changement d'état, d'hydratation ou d'erreur d'écriture (compatible useSyncExternalStore). */
  subscribe(listener: () => void): () => void;
  /** Événements du jeu, émis APRÈS la mise à jour de l'état. */
  onEvent(listener: (event: GameEvent, state: GameState) => void): () => void;
  /**
   * Lit, migre, assainit, recale l'horloge. Idempotent (même promesse). Ne rejette jamais.
   * Renvoie null si la LECTURE échoue (hydratation « error », rien n'est écrit) ; un nouvel appel réessaie.
   */
  load(): Promise<LoadResult | null>;
  /** Recale l'horloge puis fait avancer les missions ; renvoie l'heure observée. Sans effet tant que la sauvegarde n'est pas chargée. */
  tick(): number;
  /** Lance la mission. Ne lève jamais : `{ ok: false, error }` si le lancement est interdit. */
  launchMission(missionId: MissionId, heroId: HeroId, optionId: OptionId | null): LaunchResult;
  /** « Ne pas faire cette mission ». true si le refus a été enregistré. */
  declineMission(missionId: MissionId, optionId: OptionId): boolean;
  /** Récupère le résultat d'une instance prête ; null si elle est inconnue, pas prête ou orpheline. */
  collectMission(instanceId: string): MissionResult | null;
  /** true si l'équipement a changé. */
  equip(heroId: HeroId, itemId: ItemId): boolean;
  unequip(heroId: HeroId, slot: EquipmentSlot): boolean;
  /** Écrit l'heure courante et attend la fin des écritures (passage de l'application en arrière-plan). */
  flush(): Promise<void>;
  /** Repart d'une partie neuve, écrite sous la clé v2. L'ancienne sauvegarde v1 n'est jamais touchée. */
  reset(): Promise<void>;
}

export function createGameStore({ content, storage, now, rng }: StoreDeps): GameStore {
  let state: GameState = newGame(content);
  let hydration: Hydration = "loading";
  let lastSeenAt: number | null = null;
  let lastLoad: LoadResult | null = null;
  let loading: Promise<LoadResult | null> | null = null;
  let persistError: unknown = null;
  /** Incrémenté par reset() : un chargement commencé avant ne doit plus rien modifier. */
  let epoch = 0;
  const listeners = new Set<() => void>();
  const eventListeners = new Set<(event: GameEvent, state: GameState) => void>();

  const emit = () => {
    for (const listener of [...listeners]) {
      try {
        listener();
      } catch {
        // un abonné défaillant ne doit ni bloquer les autres ni faire échouer une action du jeu
      }
    }
  };
  const emitEvent = (event: GameEvent) => {
    for (const listener of [...eventListeners]) {
      try {
        listener(event, state);
      } catch {
        // idem
      }
    }
  };

  const queue = createPersistQueue(async (payload) => {
    try {
      await storage.setItem(SAVE_KEY, payload);
    } catch (e) {
      persistError = e ?? new Error("écriture échouée");
      emit();
      throw e;
    }
    if (persistError !== null) {
      persistError = null;
      emit();
    }
  });
  const persist = () => queue.request(() => serializeSave(state, now()));

  /**
   * Point de passage unique des modifications faites par une action. true si l'état a changé.
   * Ne touche PAS à `lastSeenAt` : seul tick() observe l'heure, sinon une action sans battement
   * (équiper) faite juste après un recul d'horloge en effacerait la trace.
   */
  function commit(next: GameState): boolean {
    if (next === state) return false;
    state = next;
    persist();
    emit();
    return true;
  }

  /** Observe l'heure : recale l'horloge, fait avancer les missions. Appelé chaque seconde ET avant chaque action. */
  function tick(): number {
    const t = now();
    if (hydration !== "ready") return t;
    const reconciled = reconcileClock(state, lastSeenAt, t);
    const next = tickMissions(reconciled, t);
    lastSeenAt = t;
    if (next === state) return t;
    const previous = state;
    state = next;
    persist();
    emit();
    if (reconciled !== previous) emitEvent({ type: "clock_adjusted" });
    const becameReady = next.missions.filter(
      (m) => m.status === "ready" && previous.missions.some((p) => p.id === m.id && p.status === "in_progress")
    );
    if (becameReady.length > 0) emitEvent({ type: "ready", instances: becameReady });
    return t;
  }

  async function doLoad(): Promise<LoadResult | null> {
    const startedAt = epoch;
    const fail = (): null => {
      if (startedAt !== epoch) return null;
      hydration = "error"; // on ne sait pas ce qu'il y a sur le disque : on n'écrira RIEN
      loading = null; // un nouvel appel à load() réessaiera
      emit();
      return null;
    };

    let raw: string | null;
    try {
      raw = await storage.getItem(SAVE_KEY);
      // L'ancienne sauvegarde n'est lue que si la nouvelle n'existe pas encore (donc une seule fois).
      if (raw === null) raw = await storage.getItem(LEGACY_SAVE_KEY_V1);
    } catch {
      return fail();
    }
    if (startedAt !== epoch) return null;

    const t = now();
    const result = loadSave(content, raw, t);
    // Sauvegarde illisible, ou v2 réparée : dans les deux cas la réécriture perdrait ce qui a été lu.
    // (Une v1 n'a pas besoin de copie : sa clé n'est jamais réécrite.)
    const lossy = result.origin === "corrupt" || (result.origin === "v2" && result.repairs.length > 0);
    if (lossy && raw !== null) {
      // Copie de secours AVANT toute réécriture ; si elle échoue, on n'écrase rien.
      try {
        await storage.setItem(CORRUPT_BACKUP_KEY, raw);
      } catch {
        return fail();
      }
      if (startedAt !== epoch) return null;
    }
    state = result.state;
    lastSeenAt = t;
    lastLoad = result;
    hydration = "ready";
    if (result.origin !== "v2" || result.repairs.length > 0) persist();
    emit();
    emitEvent({ type: "hydrated", origin: result.origin, repairs: result.repairs });
    return result;
  }

  return {
    content,
    getState: () => state,
    getHydration: () => hydration,
    getLastLoad: () => lastLoad,
    getPersistError: () => persistError,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    onEvent(listener) {
      eventListeners.add(listener);
      return () => {
        eventListeners.delete(listener);
      };
    },
    load() {
      if (!loading) loading = doLoad().catch(() => null);
      return loading;
    },
    tick,
    launchMission(missionId, heroId, optionId) {
      if (hydration !== "ready") return { ok: false, error: "locked", notHydrated: true };
      const t = tick();
      const started = startMission(content, state, missionId, heroId, optionId, t, rng);
      if (!started.ok) return { ok: false, error: started.error };
      commit(started.state);
      emitEvent({ type: "launched", instance: started.instance });
      return { ok: true, instance: started.instance };
    },
    declineMission(missionId, optionId) {
      if (hydration !== "ready") return false;
      const t = tick();
      const declined = declineMission(content, state, missionId, optionId, t);
      if (!declined.ok) return false;
      commit(declined.state);
      emitEvent({ type: "declined", missionId, optionId });
      return true;
    },
    collectMission(instanceId) {
      if (hydration !== "ready") return null;
      const t = tick();
      const { state: next, result } = collectMission(content, state, instanceId, t);
      if (commit(next)) emitEvent({ type: "collected", instanceId, result });
      return result;
    },
    equip(heroId, itemId) {
      if (hydration !== "ready") return false;
      return commit(equipItem(content, state, heroId, itemId));
    },
    unequip(heroId, slot) {
      if (hydration !== "ready") return false;
      return commit(unequipSlot(state, heroId, slot));
    },
    async flush() {
      if (hydration !== "ready") return;
      persist();
      await queue.idle();
    },
    async reset() {
      epoch += 1;
      await queue.idle();
      state = newGame(content);
      lastSeenAt = now();
      lastLoad = { state, origin: "new", repairs: [] };
      loading = Promise.resolve(lastLoad);
      hydration = "ready";
      persist();
      emit();
      emitEvent({ type: "reset" });
      await queue.idle();
    },
  };
}
