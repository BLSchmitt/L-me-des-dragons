// File d'écriture sérialisée : au plus UNE écriture en vol, la dernière demande gagne,
// jamais deux setItem concurrents (donc jamais d'état ancien écrit après un état récent).

export interface PersistQueue {
  /** Demande l'écriture de l'état le plus récent ; `produce` est appelé au moment d'écrire. */
  request(produce: () => string): void;
  /** Se résout quand plus rien n'est en attente (passage en arrière-plan, tests). */
  idle(): Promise<void>;
  /** Dernière erreur d'écriture (null si la dernière écriture a réussi). */
  lastError(): unknown;
}

export function createPersistQueue(write: (payload: string) => Promise<void>): PersistQueue {
  let pending: (() => string) | null = null;
  let draining = false;
  let error: unknown = null;
  let waiters: (() => void)[] = [];

  async function drain(): Promise<void> {
    draining = true;
    try {
      while (pending) {
        const produce = pending;
        pending = null;
        try {
          await write(produce());
          error = null;
        } catch (e) {
          error = e ?? new Error("écriture échouée"); // l'état reste en mémoire ; la prochaine demande réessaiera
        }
      }
    } finally {
      draining = false;
      const toWake = waiters;
      waiters = [];
      toWake.forEach((wake) => wake());
    }
  }

  return {
    request(produce) {
      pending = produce;
      if (!draining) void drain();
    },
    idle() {
      return draining ? new Promise<void>((resolve) => waiters.push(resolve)) : Promise.resolve();
    },
    lastError: () => error,
  };
}
