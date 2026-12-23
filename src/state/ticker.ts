// Battement partagé à 1 Hz (hook `useNow`). Un seul minuteur pour toute l'application :
// il ne tourne que si l'application est au premier plan ET qu'il a au moins un abonné.
// À chaque battement : `tick()` (le store fait avancer les missions) puis les abonnés sont prévenus.
// Pur : horloge et minuteur injectés, aucun import de React Native.

export const TICK_INTERVAL_MS = 1000;

export interface TickerDeps {
  now: () => number;
  /** Appelé à chaque battement ; renvoie l'heure observée (c'est `store.tick`). */
  tick: () => number;
  setInterval: (callback: () => void, ms: number) => unknown;
  clearInterval: (handle: unknown) => void;
  /** État initial de l'application (premier plan par défaut). */
  initiallyActive?: boolean;
  intervalMs?: number;
}

export interface Ticker {
  /**
   * Heure du dernier battement. Stable entre deux battements (compatible useSyncExternalStore) ;
   * minuteur arrêté, elle est rafraîchie à la demande si elle date de plus d'un intervalle.
   */
  getNow(): number;
  /** S'abonne aux battements ; le minuteur démarre au premier abonné et s'arrête au dernier départ. */
  subscribe(listener: () => void): () => void;
  /**
   * Premier plan (true) ou arrière-plan (false). Au passage au premier plan : un battement immédiat,
   * même sans abonné. En arrière-plan : minuteur arrêté.
   */
  setActive(active: boolean): void;
  /** Battement immédiat ; renvoie l'heure observée. */
  beat(): number;
  isRunning(): boolean;
  subscriberCount(): number;
}

export function createTicker(deps: TickerDeps): Ticker {
  const intervalMs = deps.intervalMs ?? TICK_INTERVAL_MS;
  const listeners = new Map<symbol, () => void>();
  let active = deps.initiallyActive ?? true;
  let handle: unknown = null;
  let running = false;
  let snapshot = deps.now();

  function beat(): number {
    let t: number;
    try {
      t = deps.tick();
    } catch {
      t = deps.now(); // le battement ne doit jamais s'arrêter sur une erreur
    }
    if (!Number.isFinite(t)) t = deps.now();
    snapshot = t;
    for (const listener of [...listeners.values()]) {
      try {
        listener();
      } catch {
        // un abonné défaillant ne bloque pas les autres
      }
    }
    return t;
  }

  function reconcile(): void {
    const shouldRun = active && listeners.size > 0;
    if (shouldRun && !running) {
      running = true;
      handle = deps.setInterval(beat, intervalMs);
    } else if (!shouldRun && running) {
      running = false;
      deps.clearInterval(handle);
      handle = null;
    }
  }

  return {
    getNow() {
      if (!running) {
        const t = deps.now();
        if (Math.abs(t - snapshot) >= intervalMs) snapshot = t;
      }
      return snapshot;
    },
    subscribe(listener) {
      const key = Symbol("abonné");
      listeners.set(key, listener);
      reconcile();
      return () => {
        listeners.delete(key);
        reconcile();
      };
    },
    setActive(next) {
      active = next;
      if (next) beat();
      reconcile();
    },
    beat,
    isRunning: () => running,
    subscriberCount: () => listeners.size,
  };
}
