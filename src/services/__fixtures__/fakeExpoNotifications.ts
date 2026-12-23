// FAUX expo-notifications, écrit à la main pour les tests (aucun jest.mock, aucun module natif) :
// un objet qui a la forme `ExpoNotificationsLike` et le comportement d'Android tel que le jeu s'en sert.
//  - programmer un identifiant déjà programmé REMPLACE l'ancienne notification ;
//  - annuler ou retirer un identifiant inconnu ne fait rien ;
//  - à l'heure dite (`deliverDue`), application au premier plan : le gestionnaire décide ;
//    application en arrière-plan : la notification rejoint le volet, si la permission est accordée.
import type {
  ExpoNotificationsLike,
  ForegroundBehavior,
  MissionNotificationRequest,
  NotificationResponseLike,
  PermissionLike,
} from "../missionNotifications";

export type FakeRequest = MissionNotificationRequest<"date">;

export interface FakeEnv {
  now: () => number;
  isForeground: () => boolean;
}

export interface FakeDelivery {
  identifier: string;
  /** La notification est entrée dans le volet. */
  shown: boolean;
  /** Réponse du gestionnaire (null si l'application était en arrière-plan). */
  behavior: ForegroundBehavior | null;
}

export function createFakeExpoNotifications(env: FakeEnv) {
  const scheduled = new Map<string, FakeRequest>();
  const presented = new Map<string, FakeRequest>();
  const channels = new Map<string, { name: string; importance: number; description?: string }>();
  /** Journal de tous les appels, dans l'ordre : « schedule mission:i1 », « requestPermissions »… */
  const calls: string[] = [];
  const deliveries: FakeDelivery[] = [];
  const responseListeners = new Set<(response: NotificationResponseLike) => void>();
  let handler: { handleNotification: () => Promise<ForegroundBehavior> } | null = null;
  let handlerSetCount = 0;
  let lastResponse: NotificationResponseLike | null = null;
  let inFlight = 0;

  const control = {
    /**
     * État de la permission côté système. Valeur de départ = installation neuve sur Android 13 et plus :
     * tant que rien n'a été demandé, expo-notifications répond « denied » + canAskAgain (il n'y a pas
     * d'état « undetermined » : NotificationPermissionsModule.kt, `!areEnabled -> DENIED`).
     */
    permission: { granted: false, canAskAgain: true, status: "denied" } as PermissionLike,
    /** Réponse du joueur à la fenêtre système. */
    answer: "granted" as "granted" | "denied",
    /** Après un refus, le système accepte-t-il de reposer la question ? (Android : oui après le premier refus.) */
    canAskAgainAfterDenial: false,
    /** true : l'appui qui a ouvert l'application est AUSSI rejoué à l'écouteur dès son inscription. */
    replayLastResponseToNewListener: false,
    /** true : l'appel rejette. */
    fail: (_call: string): boolean => false,
    /** true : l'appel ne se termine jamais (pont natif bloqué). */
    hang: (_call: string): boolean => false,
    /** Plus grand nombre d'appels de planification simultanés observé (1 = file bien sérialisée). */
    maxInFlight: 0,
  };

  /** Un appel « natif » : asynchrone, journalisé, et qui peut échouer ou ne jamais répondre. */
  async function native<T>(call: string, effect: () => T, counted = true): Promise<T> {
    calls.push(call);
    if (counted) {
      inFlight += 1;
      control.maxInFlight = Math.max(control.maxInFlight, inFlight);
    }
    try {
      await Promise.resolve();
      await Promise.resolve();
      if (control.hang(call)) await new Promise<never>(() => undefined);
      if (control.fail(call)) throw new Error(`échec natif : ${call}`);
      return effect();
    } finally {
      if (counted) inFlight -= 1;
    }
  }

  const api: ExpoNotificationsLike<"date", number> = {
    SchedulableTriggerInputTypes: { DATE: "date" },
    AndroidImportance: { HIGH: 6 },
    setNotificationHandler(next) {
      calls.push("setHandler");
      handlerSetCount += 1;
      handler = next;
    },
    setNotificationChannelAsync(channelId, channel) {
      return native(`channel ${channelId}`, () => {
        // Android : une fois le canal créé, seuls le nom et la description changent encore.
        const existing = channels.get(channelId);
        channels.set(channelId, { ...channel, importance: existing ? existing.importance : channel.importance });
        return null;
      });
    },
    getPermissionsAsync() {
      return native("getPermissions", () => ({ ...control.permission }), false);
    },
    requestPermissionsAsync() {
      return native(
        "requestPermissions",
        () => {
          if (!control.permission.granted && control.permission.canAskAgain) {
            control.permission =
              control.answer === "granted"
                ? { granted: true, canAskAgain: true, status: "granted" }
                : { granted: false, canAskAgain: control.canAskAgainAfterDenial, status: "denied" };
          }
          return { ...control.permission };
        },
        false
      );
    },
    scheduleNotificationAsync(request) {
      return native(`schedule ${request.identifier}`, () => {
        scheduled.set(request.identifier, request);
        return request.identifier;
      });
    },
    cancelScheduledNotificationAsync(identifier) {
      return native(`cancel ${identifier}`, () => {
        scheduled.delete(identifier);
      });
    },
    dismissNotificationAsync(identifier) {
      return native(`dismiss ${identifier}`, () => {
        presented.delete(identifier);
      });
    },
    getAllScheduledNotificationsAsync() {
      return native("listScheduled", () => [...scheduled.values()].map((r) => ({ identifier: r.identifier })));
    },
    getPresentedNotificationsAsync() {
      return native("listPresented", () =>
        [...presented.values()].map((r) => ({ request: { identifier: r.identifier } }))
      );
    },
    addNotificationResponseReceivedListener(listener) {
      calls.push("addResponseListener");
      responseListeners.add(listener);
      if (control.replayLastResponseToNewListener && lastResponse) listener(lastResponse);
      return { remove: () => void responseListeners.delete(listener) };
    },
    getLastNotificationResponse() {
      return lastResponse;
    },
    clearLastNotificationResponse() {
      calls.push("clearLastResponse");
      lastResponse = null;
    },
  };

  return {
    api,
    control,
    calls,
    scheduled,
    presented,
    channels,
    deliveries,
    /** Nombre d'appels au journal qui commencent par ce préfixe. */
    count: (prefix: string): number => calls.filter((c) => c === prefix || c.startsWith(prefix + " ")).length,
    handlerSetCount: () => handlerSetCount,
    /** Ce que répondrait le gestionnaire posé par le jeu, maintenant. */
    async askHandler(): Promise<ForegroundBehavior | null> {
      return handler ? handler.handleNotification() : null;
    },
    /** Le système déclenche les notifications arrivées à échéance. */
    async deliverDue(): Promise<void> {
      for (const [identifier, request] of [...scheduled]) {
        if (request.trigger.date > env.now()) continue;
        scheduled.delete(identifier);
        let behavior: ForegroundBehavior | null = null;
        let shown = control.permission.granted;
        if (env.isForeground() && handler) {
          behavior = await handler.handleNotification();
          shown = shown && (behavior.shouldShowBanner || behavior.shouldShowList);
        }
        if (shown) presented.set(identifier, request);
        deliveries.push({ identifier, shown, behavior });
      }
    },
    /** Le joueur touche une notification (elle quitte le volet). `listening: false` = application fermée. */
    tap(identifier: string, options: { listening?: boolean } = {}): void {
      presented.delete(identifier);
      const response: NotificationResponseLike = { notification: { date: env.now(), request: { identifier } } };
      lastResponse = response;
      if (options.listening === false) return;
      for (const listener of [...responseListeners]) listener(response);
    },
  };
}

export type FakeExpoNotifications = ReturnType<typeof createFakeExpoNotifications>;
