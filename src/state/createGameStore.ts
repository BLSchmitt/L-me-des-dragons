// Store du jeu SANS dépendance React Native : le contenu, le stockage, l'horloge et le hasard sont injectés.
// L'application n'a plus qu'à câbler AsyncStorage, Date.now, Math.random et useSyncExternalStore.
// Aucune méthode ne lève d'exception : une action interdite renvoie un résultat d'échec.
import { EncounterResult, cheatMax, chooseStart, resolveEncounter } from "../game/companions";
import { reconcileClock } from "../game/clock";
import { buyConsumable } from "../game/consumables";
import { collectMission, declineMission, startMission, tickMissions } from "../game/missions";
import { OathResult, swearOath } from "../game/oaths";
import { equipItem, unequipSlot } from "../game/progression";
import { HealResult, drinkPotion } from "../game/remedies";
import { LoadResult, SaveOrigin, loadSave, newGame, serializeSave } from "../game/save";
import { mergeTroops, recruitTroop, upgradeTroopCap } from "../game/troops";
import { PromoteResult, promoteTroop } from "../game/veterans";
import {
  BuyError,
  CapUpgradeError,
  ConsumableId,
  EncounterError,
  EquipmentSlot,
  GameContent,
  GameState,
  HealError,
  HeroId,
  ItemId,
  MergeError,
  MissionId,
  MissionInstance,
  MissionResult,
  OathError,
  OathId,
  OptionId,
  PartyInput,
  PromoteError,
  RecruitError,
  StartError,
  TroopState,
  TroopTypeId,
} from "../game/types";
import { createPersistQueue } from "./persistQueue";

/**
 * Sauvegarde au format v4 (départ avec un seul héros, missions uniques). Les parties des versions
 * précédentes (`lmd_save_v3`, `lmd_save_v2`, `lmd_save_v1`) ne sont pas reprises : elles ne sont ni lues,
 * ni réécrites, ni supprimées.
 */
export const SAVE_KEY = "lmd_save_v4";
/**
 * Copie du texte lu, faite avant toute réécriture qui perdrait des données : sauvegarde illisible, ou
 * sauvegarde v4 lisible mais « réparée » (ce que la réparation retire reste ainsi récupérable).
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
  /** Multiplie la durée des missions au lancement (réglage de développement). Défaut 1. */
  timeScale?: () => number;
}

/** Durée des missions avec le réglage de développement « 10 fois plus courtes ». */
export const FAST_MISSIONS_SCALE = 0.1;

/** loading = lecture en cours ; ready = partie chargée ; error = lecture (ou copie de secours) impossible, rien n'a été écrit. */
export type Hydration = "loading" | "ready" | "error";

export type LaunchResult =
  | { ok: true; instance: MissionInstance }
  /** `notHydrated` : la sauvegarde n'est pas encore chargée (l'erreur vaut alors « locked »). */
  | { ok: false; error: StartError; notHydrated?: true };

/** Erreur des actions du camp quand la sauvegarde n'est pas encore chargée. */
export type NotHydrated = "not_hydrated";

export type RecruitOutcome = { ok: true; troop: TroopState } | { ok: false; error: RecruitError | NotHydrated };
/** `troop` : le bataillon renforcé (il garde l'id du premier). */
export type MergeOutcome = { ok: true; troop: TroopState } | { ok: false; error: MergeError | NotHydrated };
/** `cap` : la nouvelle limite ; `price` : l'or dépensé. */
export type CapUpgradeOutcome = { ok: true; cap: number; price: number } | { ok: false; error: CapUpgradeError | NotHydrated };
/** Tout ce que la décision a donné (voir `EncounterResult`), sans l'état. */
export type EncounterOutcome =
  | Omit<Extract<EncounterResult, { ok: true }>, "state">
  | { ok: false; error: EncounterError | NotHydrated };
/** Tout ce que le serment a donné (voir `OathResult`), sans l'état. */
export type OathOutcome = Omit<Extract<OathResult, { ok: true }>, "state"> | { ok: false; error: OathError | NotHydrated };
/** `heroId` : le vétéran qui s'est révélé ; `troop` : le bataillon tel qu'il était (il n'existe plus). */
export type PromoteOutcome = Omit<Extract<PromoteResult, { ok: true }>, "state"> | { ok: false; error: PromoteError | NotHydrated };
/** `remedy` : la potion en cours (dose, heure de fin). */
export type HealOutcome = Omit<Extract<HealResult, { ok: true }>, "state"> | { ok: false; error: HealError | NotHydrated };
/** `count` : le stock après l'achat. */
export type BuyOutcome = { ok: true; count: number } | { ok: false; error: BuyError | NotHydrated };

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
   * Lit, assainit, recale l'horloge. Idempotent (même promesse). Ne rejette jamais.
   * Renvoie null si la LECTURE échoue (hydratation « error », rien n'est écrit) ; un nouvel appel réessaie.
   */
  load(): Promise<LoadResult | null>;
  /** Recale l'horloge puis fait avancer les missions ; renvoie l'heure observée. Sans effet tant que la sauvegarde n'est pas chargée. */
  tick(): number;
  /**
   * Lance la mission avec une équipe : un id de héros (seul), ou { heroIds, troopIds?, consumableIds? }.
   * Ne lève jamais : `{ ok: false, error }` si le lancement est interdit.
   */
  launchMission(missionId: MissionId, party: PartyInput, optionId: OptionId | null): LaunchResult;
  /** « Ne pas faire cette mission ». true si le refus a été enregistré. */
  declineMission(missionId: MissionId, optionId: OptionId): boolean;
  /** Récupère le résultat d'une instance prête ; null si elle est inconnue, pas prête ou orpheline. */
  collectMission(instanceId: string): MissionResult | null;
  /** Équipe un exemplaire libre de l'inventaire commun. true si l'équipement a changé (raison d'un refus : `checkEquip`). */
  equip(heroId: HeroId, itemId: ItemId): boolean;
  /** Rend l'objet de cet emplacement à l'inventaire commun. true si l'équipement a changé. */
  unequip(heroId: HeroId, slot: EquipmentSlot): boolean;
  /** Recrute un bataillon complet contre de l'or. Ne lève jamais. */
  recruitTroop(typeId: TroopTypeId): RecruitOutcome;
  /** Fusion de renfort : `aId` reçoit les effectifs de `bId`, qui disparaît. Ne lève jamais. */
  mergeTroops(aId: string, bId: string): MergeOutcome;
  /** Agrandit de 1 la limite d'un type de bataillon, contre de l'or. Ne lève jamais. */
  upgradeTroopCap(typeId: TroopTypeId): CapUpgradeOutcome;
  /** Achète un exemplaire d'un consommable. Ne lève jamais. */
  buyConsumable(consumableId: ConsumableId): BuyOutcome;
  /** Fait boire une potion du stock à un héros au camp. Ne lève jamais. */
  drinkPotion(heroId: HeroId, consumableId: ConsumableId): HealOutcome;
  /** Un bataillon expérimenté devient un héros, tiré au hasard parmi ses vétérans. Ne lève jamais. */
  promoteTroop(troopId: string): PromoteOutcome;
  /** Prononce un serment, définitivement. Ne lève jamais. */
  swearOath(oathId: OathId, optionId: OptionId): OathOutcome;
  /** Choisit le personnage de départ (une seule fois par partie). true si le choix est enregistré. */
  chooseStart(heroId: HeroId): boolean;
  /** Décide d'une rencontre, définitivement. Ne lève jamais. */
  resolveEncounter(heroId: HeroId, optionId: OptionId): EncounterOutcome;
  /** Outil de développement : tout au maximum (voir `cheatMax`). true si l'état a changé. */
  cheatMax(): boolean;
  /** Écrit l'heure courante et attend la fin des écritures (passage de l'application en arrière-plan). */
  flush(): Promise<void>;
  /** Repart d'une partie neuve, écrite sous la clé v4. Les anciennes sauvegardes ne sont jamais touchées. */
  reset(): Promise<void>;
}

export function createGameStore({ content, storage, now, rng, timeScale = () => 1 }: StoreDeps): GameStore {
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
    } catch {
      return fail();
    }
    if (startedAt !== epoch) return null;

    const t = now();
    const result = loadSave(content, raw, t);
    // Sauvegarde illisible ou réparée : dans les deux cas la réécriture perdrait ce qui a été lu.
    const lossy = result.origin === "corrupt" || (result.origin === "v4" && result.repairs.length > 0);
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
    if (result.origin !== "v4" || result.repairs.length > 0) persist();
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
    launchMission(missionId, party, optionId) {
      if (hydration !== "ready") return { ok: false, error: "locked", notHydrated: true };
      const t = tick();
      const started = startMission(content, state, missionId, party, optionId, t, rng, timeScale());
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
    recruitTroop(typeId) {
      if (hydration !== "ready") return { ok: false, error: "not_hydrated" };
      const recruited = recruitTroop(content, state, typeId);
      if (!recruited.ok) return { ok: false, error: recruited.error };
      commit(recruited.state);
      return { ok: true, troop: recruited.troop };
    },
    mergeTroops(aId, bId) {
      if (hydration !== "ready") return { ok: false, error: "not_hydrated" };
      const merged = mergeTroops(content, state, aId, bId);
      if (!merged.ok) return { ok: false, error: merged.error };
      commit(merged.state);
      return { ok: true, troop: merged.troop };
    },
    upgradeTroopCap(typeId) {
      if (hydration !== "ready") return { ok: false, error: "not_hydrated" };
      const upgraded = upgradeTroopCap(content, state, typeId);
      if (!upgraded.ok) return { ok: false, error: upgraded.error };
      commit(upgraded.state);
      return { ok: true, cap: upgraded.cap, price: upgraded.price };
    },
    buyConsumable(consumableId) {
      if (hydration !== "ready") return { ok: false, error: "not_hydrated" };
      const bought = buyConsumable(content, state, consumableId);
      if (!bought.ok) return { ok: false, error: bought.error };
      commit(bought.state);
      return { ok: true, count: bought.count };
    },
    drinkPotion(heroId, consumableId) {
      if (hydration !== "ready") return { ok: false, error: "not_hydrated" };
      const t = tick();
      const healed = drinkPotion(content, state, heroId, consumableId, t);
      if (!healed.ok) return { ok: false, error: healed.error };
      const { state: healedState, ...outcome } = healed;
      commit(healedState);
      return outcome;
    },
    promoteTroop(troopId) {
      if (hydration !== "ready") return { ok: false, error: "not_hydrated" };
      const t = tick();
      const promoted = promoteTroop(content, state, troopId, t, rng);
      if (!promoted.ok) return { ok: false, error: promoted.error };
      const { state: promotedState, ...outcome } = promoted;
      commit(promotedState);
      return outcome;
    },
    swearOath(oathId, optionId) {
      if (hydration !== "ready") return { ok: false, error: "not_hydrated" };
      const t = tick();
      const decided = swearOath(content, state, oathId, optionId, t);
      if (!decided.ok) return { ok: false, error: decided.error };
      const { state: decidedState, ...outcome } = decided;
      commit(decidedState);
      return outcome;
    },
    chooseStart(heroId) {
      if (hydration !== "ready") return false;
      return commit(chooseStart(content, state, heroId, tick()));
    },
    resolveEncounter(heroId, optionId) {
      if (hydration !== "ready") return { ok: false, error: "not_hydrated" };
      const t = tick();
      const decided = resolveEncounter(content, state, heroId, optionId, t);
      if (!decided.ok) return { ok: false, error: decided.error };
      const { state: decidedState, ...outcome } = decided;
      commit(decidedState);
      return outcome;
    },
    cheatMax() {
      if (hydration !== "ready") return false;
      const t = tick();
      return commit(cheatMax(content, state, t));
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
