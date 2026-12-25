// Assemblage de l'état applicatif : store du jeu + préférences + battement + notifications.
// PUR (aucun import de React Native ni d'expo-*) : stockage, horloge, hasard, minuteur, état de
// l'application et module de notifications sont injectés. src/state/store.ts ne fait que fournir les
// vraies dépendances et les hooks React ; tout le câblage ci-dessous est donc testé sous node.
import { LoadResult } from "../game/save";
import {
  ConsumableId,
  EquipmentSlot,
  GameContent,
  HeroId,
  ItemId,
  MissionId,
  MissionResult,
  OathId,
  OptionId,
  PartyInput,
  TroopTypeId,
} from "../game/types";
import {
  ExpoNotificationsLike,
  MissionNotifications,
  NotificationPermission,
  NotificationPermissionStatus,
  SyncOptions,
  createMissionNotifications,
  effectivePermission,
} from "../services/missionNotifications";
import {
  BuyOutcome,
  CapUpgradeOutcome,
  EncounterOutcome,
  FAST_MISSIONS_SCALE,
  GameEvent,
  GameStore,
  HealOutcome,
  KeyValueStorage,
  LaunchResult,
  MergeOutcome,
  OathOutcome,
  PromoteOutcome,
  RecruitOutcome,
  createGameStore,
} from "./createGameStore";
import { DEV_TOOLS } from "../devTools";
import { PrefsStore, createPrefsStore } from "./prefs";
import { Ticker, createTicker } from "./ticker";

export interface RuntimeDeps<TDate, TImportance> {
  content: GameContent;
  storage: KeyValueStorage;
  now: () => number;
  rng: () => number;
  notifications: ExpoNotificationsLike<TDate, TImportance>;
  /** true si l'application est au premier plan (AppState « active »). */
  isForeground: () => boolean;
  setInterval: (callback: () => void, ms: number) => unknown;
  clearInterval: (handle: unknown) => void;
  /** Diagnostic des erreurs avalées (stockage des préférences, notifications). */
  warn?: (message: string, error: unknown) => void;
}

/** Ce que le joueur doit apprendre à propos de la permission de notification (un toast). */
export type PermissionNotice = "granted" | "denied";

export interface GameRuntime {
  readonly store: GameStore;
  readonly prefs: PrefsStore;
  readonly ticker: Ticker;
  readonly notifications: MissionNotifications;
  /**
   * Démarrage, idempotent (même promesse), ne rejette jamais : gestionnaire de notifications et canal
   * Android, puis lecture des préférences et de la sauvegarde (la promesse se résout quand elles sont lues,
   * sans attendre le module de notifications). Ne demande aucune permission.
   */
  init(): Promise<void>;
  /**
   * Changement d'état de l'application. Premier plan : battement immédiat (`store.tick`), replanification
   * complète des notifications, relecture de la permission. Arrière-plan : battement arrêté, écriture forcée.
   */
  setForeground(active: boolean): void;
  /** `party` : un id de héros (seul), ou une équipe { heroIds, troopIds?, consumableIds? }. */
  launchMission(missionId: MissionId, party: PartyInput, optionId: OptionId | null): LaunchResult;
  declineMission(missionId: MissionId, optionId: OptionId): boolean;
  collectMission(instanceId: string): MissionResult | null;
  equip(heroId: HeroId, itemId: ItemId): boolean;
  unequip(heroId: HeroId, slot: EquipmentSlot): boolean;
  recruitTroop(typeId: TroopTypeId): RecruitOutcome;
  mergeTroops(aId: string, bId: string): MergeOutcome;
  upgradeTroopCap(typeId: TroopTypeId): CapUpgradeOutcome;
  buyConsumable(consumableId: ConsumableId): BuyOutcome;
  drinkPotion(heroId: HeroId, consumableId: ConsumableId): HealOutcome;
  promoteTroop(troopId: string): PromoteOutcome;
  swearOath(oathId: OathId, optionId: OptionId): OathOutcome;
  chooseStart(heroId: HeroId): boolean;
  resolveEncounter(heroId: HeroId, optionId: OptionId): EncounterOutcome;
  /** Outil de développement (Réglages) : tout au maximum. */
  cheatMax(): boolean;
  /** Partie neuve + préférences remises à zéro (sauf la mémoire de la demande de permission). Ne rejette jamais. */
  resetGame(): Promise<void>;
  /** Relance la lecture de la sauvegarde après une hydratation « error ». */
  retryLoad(): Promise<LoadResult | null>;
  /** Relance l'écriture de la sauvegarde (bannière « Sauvegarde impossible »). Ne rejette jamais. */
  retrySave(): Promise<void>;
  /**
   * Demande explicite de la permission (Réglages, bannière de l'Accueil). Note la demande dans les
   * préférences ; si elle est accordée, les missions en cours sont reprogrammées.
   */
  requestNotificationPermission(): Promise<NotificationPermission>;
  /**
   * État de la permission À AFFICHER (Réglages, bannière de l'Accueil) : « undetermined » tant que le jeu
   * ne l'a pas demandée ou que la fenêtre système est ouverte, même si Android répond déjà « denied ».
   * Même référence tant que rien ne change (compatible useSyncExternalStore).
   */
  getNotificationPermission(): NotificationPermission;
  /** Prévenu quand l'état affiché de la permission peut avoir changé. */
  subscribeNotificationPermission(listener: () => void): () => void;
  /**
   * Annonce à faire au joueur : RÉPONSE à une demande de permission (accordée ou refusée, même si l'état
   * du système n'a pas changé : sur Android un premier refus passe de « denied » à « denied »), ou
   * changement fait dans les réglages du téléphone. La première lecture de l'état n'annonce rien.
   */
  onPermissionNotice(listener: (notice: PermissionNotice) => void): () => void;
  /** Se résout quand plus rien n'est en attente : préférences, notifications, tâches de fond (tests). */
  idle(): Promise<void>;
}

export function createGameRuntime<TDate, TImportance>(deps: RuntimeDeps<TDate, TImportance>): GameRuntime {
  const { content, storage, now, rng } = deps;
  const warn = deps.warn ?? (() => undefined);

  const prefs = createPrefsStore({ storage, warn });
  const store = createGameStore({ content, storage, now, rng, timeScale: () => (DEV_TOOLS && prefs.get().fastMissions ? FAST_MISSIONS_SCALE : 1) });
  const ticker = createTicker({
    now,
    tick: () => store.tick(),
    setInterval: deps.setInterval,
    clearInterval: deps.clearInterval,
  });
  const notifications = createMissionNotifications({
    api: deps.notifications,
    content,
    getState: store.getState,
    now,
    isForeground: deps.isForeground,
    warn,
  });

  /** Promesses lancées sans être attendues par le jeu ; `idle()` les attend (tests). */
  const background = new Set<Promise<unknown>>();
  function detach(work: Promise<unknown>): void {
    const tracked: Promise<unknown> = work
      .catch((e: unknown) => warn("Tâche de fond", e))
      .finally(() => background.delete(tracked));
    background.add(tracked);
  }

  /**
   * Les notifications sont dérivées de la partie CHARGÉE. Avant la fin de la lecture (ou après son échec),
   * l'état en mémoire n'est qu'une partie neuve par défaut : synchroniser dessus annulerait et retirerait
   * du volet toutes les notifications existantes. L'événement « hydrated » fera la replanification.
   */
  function syncNotifications(options?: SyncOptions): Promise<void> {
    if (store.getHydration() !== "ready") return Promise.resolve();
    return notifications.sync(options);
  }

  // --- permission : état affiché et annonces ---
  const permissionListeners = new Set<() => void>();
  const noticeListeners = new Set<(notice: PermissionNotice) => void>();
  /** Nombre de demandes de permission en cours (fenêtre système ouverte). */
  let asking = 0;
  /** Nombre de PREMIÈRES demandes en cours : tant que le joueur n'a pas répondu, rien n'est « refusé ». */
  let firstAsking = 0;
  let seenStatus: NotificationPermissionStatus = notifications.getPermission().status;

  function emitPermissionChange(): void {
    for (const listener of [...permissionListeners]) {
      try {
        listener();
      } catch (e) {
        warn("Permission de notification : abonné", e);
      }
    }
  }
  function announce(status: NotificationPermissionStatus): void {
    if (status !== "granted" && status !== "denied") return;
    for (const listener of [...noticeListeners]) {
      try {
        listener(status);
      } catch (e) {
        warn("Permission de notification : annonce", e);
      }
    }
  }
  notifications.subscribe(() => {
    const before = seenStatus;
    seenStatus = notifications.getPermission().status;
    emitPermissionChange();
    // Pendant une demande, c'est la RÉPONSE qui est annoncée (par askPermission), pas le changement d'état.
    if (asking > 0 || before === "unknown" || before === seenStatus) return;
    announce(seenStatus); // changement fait dans les réglages du téléphone
  });
  prefs.subscribe(emitPermissionChange);

  async function askPermission(): Promise<NotificationPermission> {
    await prefs.load();
    const before = notifications.getPermission().status;
    const first = !prefs.get().notifPermissionAsked;
    asking += 1;
    if (first) firstAsking += 1;
    prefs.update({ notifPermissionAsked: true }); // noté AVANT la fenêtre système : une seule demande automatique
    let answer: NotificationPermission;
    let asked: boolean;
    try {
      ({ permission: answer, asked } = await notifications.askPermission());
    } finally {
      asking -= 1;
      if (first) firstAsking -= 1;
      emitPermissionChange();
    }
    // La réponse est annoncée même si l'état du système n'a pas bougé (Android : « denied » avant ET après
    // un premier refus) ; sans fenêtre, seul un état réellement changé (réglages du téléphone) est annoncé.
    if (asked || (before !== "unknown" && before !== answer.status)) announce(answer.status);
    // Permission tout juste accordée : par prudence, les missions en cours sont reprogrammées.
    if (answer.status === "granted" && before !== "granted") await syncNotifications({ full: true });
    return answer;
  }

  /** Permission demandée au PREMIER lancement de mission (jamais à froid), une seule fois. */
  async function askPermissionOnFirstLaunch(): Promise<void> {
    await prefs.load();
    if (prefs.get().notifPermissionAsked) return;
    await askPermission();
  }

  // --- les notifications sont DÉRIVÉES de l'état : chaque événement du jeu relance une synchronisation ---
  function onGameEvent(event: GameEvent): void {
    switch (event.type) {
      case "hydrated":
        // Sauvegarde illisible, ou absente (première installation, ou partie d'un format précédent, non
        // reprise) : la partie repart de zéro sans que le joueur l'ait demandé. Les préférences suivent,
        // comme après « Réinitialiser la partie » : sinon les chroniques « lues » de l'ancienne partie le
        // resteraient (« Nouvelle chronique » au Résultat, mais ni pastille « Nouveau » ni point).
        if (event.origin !== "v4") detach(prefs.load().then(() => prefs.resetForNewGame()));
        detach(notifications.sync({ full: true })); // heures de fin relues : tout replanifier
        break;
      case "clock_adjusted":
        detach(notifications.sync({ full: true })); // heures de fin recalées : tout replanifier
        break;
      case "reset":
        detach(notifications.cancelAll()); // tout annuler, puis resynchroniser sur la partie neuve
        break;
      case "launched":
        detach(notifications.sync()); // la planification ne bloque jamais le lancement
        detach(askPermissionOnFirstLaunch());
        break;
      case "ready":
      case "collected":
      case "declined":
        detach(notifications.sync()); // collecte : annulation + retrait du volet
        break;
      default: {
        // Garde d'exhaustivité : un événement ajouté sans décision ici ne compile pas.
        const unhandled: never = event;
        void unhandled;
        detach(notifications.sync());
      }
    }
  }
  store.onEvent(onGameEvent);

  // --- tant qu'une mission est en cours, le runtime reste abonné au battement : les missions se terminent
  //     à l'heure (et l'événement « ready » part) même sur un écran sans décompte ---
  let releaseTicker: (() => void) | null = null;
  function watchMissions(): void {
    const needed =
      store.getHydration() === "ready" && store.getState().missions.some((m) => m.status === "in_progress");
    if (needed && !releaseTicker) releaseTicker = ticker.subscribe(() => undefined);
    else if (!needed && releaseTicker) {
      releaseTicker();
      releaseTicker = null;
    }
  }
  store.subscribe(watchMissions);

  let starting: Promise<void> | null = null;
  async function start(): Promise<void> {
    notifications.init(); // gestionnaire + canal, avant tout le reste et sans condition
    detach(notifications.refreshPermission()); // lecture seule, en tâche de fond : ne retarde pas le chargement
    await Promise.all([prefs.load(), store.load()]);
  }

  return {
    store,
    prefs,
    ticker,
    notifications,
    init() {
      if (!starting) starting = start().catch((e: unknown) => warn("Démarrage", e));
      return starting;
    },
    setForeground(active) {
      ticker.setActive(active);
      if (active) {
        detach(syncNotifications({ full: true })); // sans effet tant que la sauvegarde n'est pas chargée
        detach(notifications.refreshPermission());
      } else {
        detach(store.flush());
      }
    },
    launchMission: (missionId, party, optionId) => store.launchMission(missionId, party, optionId),
    declineMission: (missionId, optionId) => store.declineMission(missionId, optionId),
    collectMission: (instanceId) => store.collectMission(instanceId),
    equip: (heroId, itemId) => store.equip(heroId, itemId),
    unequip: (heroId, slot) => store.unequip(heroId, slot),
    recruitTroop: (typeId) => store.recruitTroop(typeId),
    mergeTroops: (aId, bId) => store.mergeTroops(aId, bId),
    upgradeTroopCap: (typeId) => store.upgradeTroopCap(typeId),
    buyConsumable: (consumableId) => store.buyConsumable(consumableId),
    drinkPotion: (heroId, consumableId) => store.drinkPotion(heroId, consumableId),
    promoteTroop: (troopId) => store.promoteTroop(troopId),
    swearOath: (oathId, optionId) => store.swearOath(oathId, optionId),
    chooseStart: (heroId) => store.chooseStart(heroId),
    resolveEncounter: (heroId, optionId) => store.resolveEncounter(heroId, optionId),
    cheatMax: () => store.cheatMax(),
    async resetGame() {
      try {
        await store.reset();
        await prefs.load();
        prefs.resetForNewGame();
        await prefs.idle();
      } catch (e) {
        warn("Remise à zéro", e);
      }
    },
    retryLoad: () => store.load(),
    async retrySave() {
      try {
        await store.flush();
      } catch (e) {
        warn("Sauvegarde", e);
      }
    },
    async requestNotificationPermission() {
      try {
        return await askPermission();
      } catch (e) {
        warn("Permission de notification", e);
        return notifications.getPermission();
      }
    },
    // Première fenêtre système encore ouverte : l'état n'est pas « refusée », la réponse n'est pas donnée.
    getNotificationPermission: () =>
      effectivePermission(notifications.getPermission(), prefs.get().notifPermissionAsked && firstAsking === 0),
    subscribeNotificationPermission(listener) {
      permissionListeners.add(listener);
      return () => {
        permissionListeners.delete(listener);
      };
    },
    onPermissionNotice(listener) {
      noticeListeners.add(listener);
      return () => {
        noticeListeners.delete(listener);
      };
    },
    async idle() {
      // Une tâche de fond peut en lancer d'autres : on boucle jusqu'au calme complet.
      for (let pass = 0; pass < 50; pass += 1) {
        const pending = [...background];
        await Promise.all(pending);
        await notifications.idle();
        await prefs.idle();
        if (background.size === 0) return;
      }
    },
  };
}
