// Notifications de fin de mission : exécution du plan décidé par src/game/notify.ts.
// Ce fichier est PUR (aucun import d'expo-* ni de React Native) : le module expo-notifications est
// injecté sous la forme `ExpoNotificationsLike`, que le vrai module satisfait tel quel
// (src/services/notifications.ts) et qu'un faux écrit à la main remplace dans les tests.
//
// Règles tenues ici :
//  - canal Android « missions » créé au démarrage, sans condition et AVANT toute demande de permission ;
//  - aucune bannière système quand l'application est au premier plan (un toast interne la remplace) ;
//  - une notification par instance, identifiant déterministe `mission:<id d'instance>` ;
//  - tous les appels natifs passent par une file sérialisée ; aucune erreur ne remonte ;
//  - rien ici n'est attendu par le jeu : lancer une mission ne dépend jamais d'une notification.
import {
  NOTIFICATION_PREFIX,
  missionNotificationText,
  notificationId,
  planNotifications,
} from "../game/notify";
import { GameContent, GameState } from "../game/types";

export const MISSIONS_CHANNEL_ID = "missions";
export const MISSIONS_CHANNEL_NAME = "Missions";
export const MISSIONS_CHANNEL_DESCRIPTION = "Retour de tes héros";

/** Réponse du gestionnaire de premier plan (forme SDK 58 : `shouldShowBanner` / `shouldShowList`). */
export interface ForegroundBehavior {
  shouldShowBanner: boolean;
  shouldShowList: boolean;
  shouldPlaySound: boolean;
  shouldSetBadge: boolean;
}

export interface PermissionLike {
  granted: boolean;
  canAskAgain: boolean;
  status: string;
}

export interface NotificationResponseLike {
  notification: { date: number; request: { identifier: string } };
}

export interface MissionNotificationRequest<TDate> {
  identifier: string;
  content: { title: string; body: string; data: Record<string, unknown> };
  trigger: { type: TDate; date: number; channelId: string };
}

/**
 * La partie d'expo-notifications dont le jeu se sert, avec les mêmes noms et les mêmes formes.
 * Les deux paramètres de type portent les valeurs d'énumération du module (date, importance).
 */
export interface ExpoNotificationsLike<TDate = unknown, TImportance = unknown> {
  readonly SchedulableTriggerInputTypes: { readonly DATE: TDate };
  readonly AndroidImportance: { readonly HIGH: TImportance };
  setNotificationHandler(handler: { handleNotification: () => Promise<ForegroundBehavior> } | null): void;
  setNotificationChannelAsync(
    channelId: string,
    channel: { name: string; importance: TImportance; description?: string }
  ): Promise<unknown>;
  getPermissionsAsync(): Promise<PermissionLike>;
  requestPermissionsAsync(): Promise<PermissionLike>;
  scheduleNotificationAsync(request: MissionNotificationRequest<TDate>): Promise<string>;
  cancelScheduledNotificationAsync(identifier: string): Promise<void>;
  dismissNotificationAsync(identifier: string): Promise<void>;
  getAllScheduledNotificationsAsync(): Promise<readonly { identifier: string }[]>;
  getPresentedNotificationsAsync(): Promise<readonly { request: { identifier: string } }[]>;
  addNotificationResponseReceivedListener(listener: (response: NotificationResponseLike) => void): {
    remove(): void;
  };
  getLastNotificationResponse(): NotificationResponseLike | null;
  clearLastNotificationResponse(): void;
}

/**
 * unknown = pas encore lue (ou lecture impossible).
 * ATTENTION, Android 13 et plus : tant que la permission n'a jamais été demandée, le système répond
 * « denied » avec `canAskAgain: true` (l'état « undetermined » n'y existe pas). Pour l'AFFICHAGE, passer
 * par `effectivePermission`, qui distingue « pas encore demandée » de « refusée ».
 * unsupported = la plateforme ne sait pas programmer une notification locale (version web) : rien n'est
 * demandé au joueur, rien n'est annoncé, et l'écran Réglages le dit.
 */
export type NotificationPermissionStatus = "unknown" | "granted" | "denied" | "undetermined" | "unsupported";

/** Valeur de `PermissionLike.status` par laquelle un adaptateur déclare la plateforme incapable de notifier. */
export const PERMISSION_STATUS_UNSUPPORTED = "unsupported";

export interface NotificationPermission {
  status: NotificationPermissionStatus;
  /** false : le système n'affichera plus la demande ; il faut passer par les réglages du téléphone. */
  canAskAgain: boolean;
}

export const PERMISSION_UNKNOWN: NotificationPermission = Object.freeze({ status: "unknown", canAskAgain: true });
/** Plateforme sans notification locale (version web) : jamais de demande, jamais d'annonce. */
export const PERMISSION_UNSUPPORTED: NotificationPermission = Object.freeze({ status: "unsupported", canAskAgain: false });
/** Permission que le jeu n'a pas encore demandée (voir `effectivePermission`). */
export const PERMISSION_NOT_ASKED: NotificationPermission = Object.freeze({ status: "undetermined", canAskAgain: true });

/**
 * État de la permission À AFFICHER. Android ne sait pas dire « jamais demandée » : avant toute demande il
 * répond déjà « denied » + `canAskAgain`. C'est donc la mémoire de la demande (préférence
 * `notifPermissionAsked`) qui tranche : pas encore demandée par le jeu ⇒ « undetermined ».
 * Rend toujours la même référence pour les mêmes entrées (compatible useSyncExternalStore).
 */
export function effectivePermission(system: NotificationPermission, alreadyAsked: boolean): NotificationPermission {
  if (system.status === "denied" && system.canAskAgain && !alreadyAsked) return PERMISSION_NOT_ASKED;
  return system;
}

/** Réponse à une demande de permission. */
export interface PermissionAnswer {
  permission: NotificationPermission;
  /** true : la fenêtre système a réellement été ouverte (false : déjà accordée, ou le système ne demande plus). */
  asked: boolean;
}

export interface MissionNotificationsDeps<TDate, TImportance> {
  api: ExpoNotificationsLike<TDate, TImportance>;
  content: GameContent;
  /** État du jeu, lu AU MOMENT d'exécuter chaque synchronisation (jamais une photographie périmée). */
  getState: () => GameState;
  now: () => number;
  /** true si l'application est au premier plan (AppState « active »). */
  isForeground: () => boolean;
  /** Diagnostic des erreurs avalées ; branché sur console.warn sous __DEV__. */
  warn?: (message: string, error: unknown) => void;
}

export interface SyncOptions {
  /** Replanification complète : oublie les heures connues, chaque mission en cours est reprogrammée. */
  full?: boolean;
}

export interface MissionNotifications {
  /**
   * À appeler une fois au démarrage (idempotent) : pose le gestionnaire de premier plan et crée le canal
   * Android « missions ». Ne demande AUCUNE permission.
   */
  init(): void;
  /**
   * Aligne les notifications programmées sur l'état du jeu (programme, reprogramme, annule et retire du volet).
   * Ne rejette jamais ; les appels sont sérialisés et regroupés.
   */
  sync(options?: SyncOptions): Promise<void>;
  /**
   * Annule et retire toutes les notifications de mission (remise à zéro de la partie), puis resynchronise
   * sur l'état courant. Ne rejette jamais.
   */
  cancelAll(): Promise<void>;
  /** Dernier état connu de la permission ; même référence tant qu'il ne change pas. */
  getPermission(): NotificationPermission;
  /** Prévenu quand l'état de la permission change. */
  subscribe(listener: () => void): () => void;
  /** Relit la permission sans rien demander. Ne rejette jamais. */
  refreshPermission(): Promise<NotificationPermission>;
  /**
   * Demande la permission si elle n'est pas accordée et que le système peut encore la demander.
   * Le canal est toujours créé avant. Ne rejette jamais.
   */
  ensurePermission(): Promise<NotificationPermission>;
  /** Comme `ensurePermission`, en précisant si la fenêtre système a réellement été ouverte. */
  askPermission(): Promise<PermissionAnswer>;
  /**
   * Appui sur une notification de mission : `listener(instanceId)`. Traite aussi l'appui qui a ouvert
   * l'application à froid (une seule fois). Renvoie la fonction de désabonnement.
   */
  onTap(listener: (instanceId: string) => void): () => void;
  /** Se résout quand la file est vide (tests). */
  idle(): Promise<void>;
}

function normalizePermission(p: PermissionLike): NotificationPermission {
  if (p.status === PERMISSION_STATUS_UNSUPPORTED) return PERMISSION_UNSUPPORTED;
  const status: NotificationPermissionStatus = p.granted
    ? "granted"
    : p.status === "denied"
      ? "denied"
      : "undetermined";
  return { status, canAskAgain: status === "granted" ? true : p.canAskAgain !== false };
}

export function createMissionNotifications<TDate, TImportance>(
  deps: MissionNotificationsDeps<TDate, TImportance>
): MissionNotifications {
  const { api, content, getState, now, isForeground } = deps;
  const warn = deps.warn ?? (() => undefined);

  /** identifiant -> heure programmée connue (NaN = programmée ou affichée, heure inconnue). */
  const known = new Map<string, number>();
  /** Les notifications déjà programmées ou affichées par une session précédente ont été relevées. */
  let primed = false;
  let initialized = false;
  let channelReady: Promise<void> | null = null;
  let permission: NotificationPermission = PERMISSION_UNKNOWN;
  const permissionListeners = new Set<() => void>();

  // --- file sérialisée : un seul appel natif de planification à la fois, dans l'ordre des demandes ---
  let chain: Promise<void> = Promise.resolve();
  function enqueue(label: string, job: () => Promise<void>): Promise<void> {
    const run = chain.then(job).catch((e: unknown) => warn(`Notifications : ${label}`, e));
    chain = run;
    return run;
  }
  /** Un appel natif isolé : son échec est noté et n'empêche pas les suivants. */
  async function attempt(label: string, call: () => Promise<unknown>): Promise<boolean> {
    try {
      await call();
      return true;
    } catch (e) {
      warn(`Notifications : ${label}`, e);
      return false;
    }
  }

  function ensureChannel(): Promise<void> {
    if (!channelReady) {
      channelReady = enqueue("création du canal", async () => {
        await api.setNotificationChannelAsync(MISSIONS_CHANNEL_ID, {
          name: MISSIONS_CHANNEL_NAME,
          importance: api.AndroidImportance.HIGH,
          description: MISSIONS_CHANNEL_DESCRIPTION,
        });
      });
    }
    return channelReady;
  }

  function init(): void {
    if (initialized) return;
    initialized = true;
    try {
      api.setNotificationHandler({
        // Au premier plan le jeu affiche son propre toast : ni bannière, ni entrée dans le volet, ni son.
        handleNotification: async () => {
          const show = !isForeground();
          return { shouldShowBanner: show, shouldShowList: show, shouldPlaySound: show, shouldSetBadge: false };
        },
      });
    } catch (e) {
      warn("Notifications : gestionnaire de premier plan", e);
    }
    void ensureChannel();
  }

  // --- synchronisation ---
  /** Passe de synchronisation en file mais pas encore commencée : les demandes suivantes s'y regroupent. */
  let queuedSync: { promise: Promise<void> } | null = null;
  let fullRequested = false;

  async function prime(): Promise<void> {
    if (primed) return;
    const scheduled = await api.getAllScheduledNotificationsAsync();
    const presented = await api.getPresentedNotificationsAsync();
    const ids = [...scheduled.map((r) => r.identifier), ...presented.map((n) => n.request.identifier)];
    for (const id of ids) {
      if (typeof id === "string" && id.startsWith(NOTIFICATION_PREFIX) && !known.has(id)) known.set(id, NaN);
    }
    primed = true;
  }

  async function runSync(): Promise<void> {
    const full = fullRequested;
    fullRequested = false;
    await attempt("relevé des notifications existantes", prime);
    if (full) for (const id of [...known.keys()]) known.set(id, NaN);

    const plan = planNotifications(getState(), known, now());
    for (const id of plan.cancel) {
      const cancelled = await attempt(`annulation de ${id}`, () => api.cancelScheduledNotificationAsync(id));
      await attempt(`retrait de ${id}`, () => api.dismissNotificationAsync(id));
      if (cancelled) known.delete(id); // sinon : nouvelle tentative à la prochaine synchronisation
    }
    for (const n of plan.schedule) {
      const text = missionNotificationText(content, n.missionId, n.heroIds);
      const scheduled = await attempt(`programmation de ${n.identifier}`, () =>
        api.scheduleNotificationAsync({
          identifier: n.identifier,
          content: { title: text.title, body: text.body, data: { instanceId: n.instanceId } },
          trigger: { type: api.SchedulableTriggerInputTypes.DATE, date: n.fireAt, channelId: MISSIONS_CHANNEL_ID },
        })
      );
      // Même identifiant : une reprogrammation remplace l'ancienne, jamais de doublon.
      known.set(n.identifier, scheduled ? n.fireAt : NaN);
    }
  }

  function sync(options?: SyncOptions): Promise<void> {
    if (options?.full) fullRequested = true;
    void ensureChannel();
    if (queuedSync) return queuedSync.promise;
    const ticket = { promise: Promise.resolve() };
    ticket.promise = enqueue("synchronisation", () => {
      if (queuedSync === ticket) queuedSync = null; // à partir d'ici, une nouvelle demande crée une nouvelle passe
      return runSync();
    });
    queuedSync = ticket;
    return ticket.promise;
  }

  function cancelAll(): Promise<void> {
    void ensureChannel();
    void enqueue("annulation générale", async () => {
      await attempt("relevé des notifications existantes", prime);
      // Les instances vivantes sont comprises : après une remise à zéro, la partie suivante réutilise
      // les mêmes identifiants (i1, i2…) ; la synchronisation qui suit reprogramme ce qui doit l'être.
      const ids = new Set([...known.keys(), ...getState().missions.map((m) => notificationId(m.id))]);
      for (const id of ids) {
        const cancelled = await attempt(`annulation de ${id}`, () => api.cancelScheduledNotificationAsync(id));
        await attempt(`retrait de ${id}`, () => api.dismissNotificationAsync(id));
        if (cancelled) known.delete(id);
        else known.set(id, NaN);
      }
    });
    // Une synchronisation déjà en file passerait AVANT l'annulation : on en exige une nouvelle, APRÈS.
    queuedSync = null;
    return sync();
  }

  // --- permission (hors de la file de planification : la fenêtre système peut rester ouverte longtemps) ---
  function setPermission(next: NotificationPermission): NotificationPermission {
    if (next.status === permission.status && next.canAskAgain === permission.canAskAgain) return permission;
    permission = next;
    for (const listener of [...permissionListeners]) {
      try {
        listener();
      } catch {
        // un abonné défaillant ne bloque pas les autres
      }
    }
    return permission;
  }

  async function refreshPermission(): Promise<NotificationPermission> {
    try {
      return setPermission(normalizePermission(await api.getPermissionsAsync()));
    } catch (e) {
      warn("Notifications : lecture de la permission", e);
      return permission;
    }
  }

  let asking: Promise<PermissionAnswer> | null = null;
  function askPermission(): Promise<PermissionAnswer> {
    if (asking) return asking;
    const run = (async (): Promise<PermissionAnswer> => {
      await ensureChannel(); // le canal d'abord : c'est l'ordre documenté pour Android 13 et plus
      const current = await refreshPermission();
      if (current.status === "granted" || !current.canAskAgain) return { permission: current, asked: false };
      try {
        return { permission: setPermission(normalizePermission(await api.requestPermissionsAsync())), asked: true };
      } catch (e) {
        warn("Notifications : demande de permission", e);
        return { permission, asked: false };
      }
    })().finally(() => {
      asking = null;
    });
    asking = run;
    return run;
  }
  const ensurePermission = (): Promise<NotificationPermission> => askPermission().then((answer) => answer.permission);

  // --- appui sur une notification ---
  const tapListeners = new Set<(instanceId: string) => void>();
  let responseSubscribed = false;
  let lastTapKey: string | null = null;

  function handleResponse(response: NotificationResponseLike | null | undefined): void {
    const identifier = response?.notification?.request?.identifier;
    if (typeof identifier !== "string" || !identifier.startsWith(NOTIFICATION_PREFIX)) return;
    const key = `${identifier}@${String(response?.notification?.date)}`;
    if (key === lastTapKey) return; // le même appui, vu par l'écouteur ET par la dernière réponse connue
    lastTapKey = key;
    const instanceId = identifier.slice(NOTIFICATION_PREFIX.length);
    for (const listener of [...tapListeners]) {
      try {
        listener(instanceId);
      } catch (e) {
        warn("Notifications : écouteur d'appui", e);
      }
    }
  }

  function onTap(listener: (instanceId: string) => void): () => void {
    tapListeners.add(listener);
    if (!responseSubscribed) {
      responseSubscribed = true;
      try {
        api.addNotificationResponseReceivedListener(handleResponse);
        // Démarrage à froid : l'appui a eu lieu avant que l'écouteur existe.
        const last = api.getLastNotificationResponse();
        if (last) {
          handleResponse(last);
          api.clearLastNotificationResponse();
        }
      } catch (e) {
        warn("Notifications : écoute des appuis", e);
      }
    }
    return () => {
      tapListeners.delete(listener);
    };
  }

  return {
    init,
    sync,
    cancelAll,
    getPermission: () => permission,
    subscribe(listener) {
      permissionListeners.add(listener);
      return () => {
        permissionListeners.delete(listener);
      };
    },
    refreshPermission,
    ensurePermission,
    askPermission,
    onTap,
    idle: async () => {
      // Une tâche peut en ajouter une autre : on attend jusqu'à ce que la file ne bouge plus.
      let seen: Promise<void> | null = null;
      while (seen !== chain) {
        seen = chain;
        await seen;
      }
    },
  };
}
