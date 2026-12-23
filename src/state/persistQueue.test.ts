import { createPersistQueue } from "./persistQueue";

/** Une écriture dont on contrôle la fin à la main. */
function manualWriter() {
  const written: string[] = [];
  const pending: { payload: string; resolve: () => void; reject: (e: unknown) => void }[] = [];
  let inFlight = 0;
  let maxInFlight = 0;
  const write = (payload: string) =>
    new Promise<void>((resolve, reject) => {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      pending.push({
        payload,
        resolve: () => {
          inFlight -= 1;
          written.push(payload);
          resolve();
        },
        reject: (e) => {
          inFlight -= 1;
          reject(e);
        },
      });
    });
  return { write, written, pending, maxInFlight: () => maxInFlight };
}
const flushMicrotasks = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

describe("file d'écriture", () => {
  it("jamais deux écritures concurrentes ; la dernière demande est celle qui reste sur le disque", async () => {
    const w = manualWriter();
    const queue = createPersistQueue(w.write);
    let value = "a";
    queue.request(() => value);
    value = "b";
    queue.request(() => value);
    value = "c";
    queue.request(() => value);
    expect(w.pending).toHaveLength(1); // une seule écriture en vol
    expect(w.pending[0].payload).toBe("a");
    w.pending[0].resolve();
    await flushMicrotasks();
    expect(w.pending).toHaveLength(2); // les demandes intermédiaires sont fusionnées : une seule écriture de plus
    expect(w.pending[1].payload).toBe("c"); // produite au moment d'écrire : l'état le plus récent
    w.pending[1].resolve();
    await queue.idle();
    expect(w.written).toEqual(["a", "c"]);
    expect(w.maxInFlight()).toBe(1);
    expect(queue.lastError()).toBeNull();
  });

  it("une demande arrivée pendant la dernière écriture n'est pas perdue", async () => {
    const w = manualWriter();
    const queue = createPersistQueue(w.write);
    queue.request(() => "1");
    const idle = queue.idle();
    queue.request(() => "2");
    w.pending[0].resolve();
    await flushMicrotasks();
    w.pending[1].resolve();
    await idle;
    expect(w.written).toEqual(["1", "2"]);
  });

  it("une panne d'écriture n'arrête pas la file : l'erreur est exposée, puis effacée par l'écriture suivante", async () => {
    const w = manualWriter();
    const queue = createPersistQueue(w.write);
    queue.request(() => "1");
    w.pending[0].reject(new Error("disque plein"));
    await queue.idle();
    expect(queue.lastError()).toEqual(new Error("disque plein"));
    queue.request(() => "2");
    w.pending[1].resolve();
    await queue.idle();
    expect(queue.lastError()).toBeNull();
    expect(w.written).toEqual(["2"]);
  });

  it("une écriture qui lève tout de suite, ou une production qui lève, ne casse rien", async () => {
    const queue = createPersistQueue(() => {
      throw new Error("synchrone");
    });
    expect(() => queue.request(() => "x")).not.toThrow();
    await queue.idle();
    expect(queue.lastError()).toEqual(new Error("synchrone"));

    const written: string[] = [];
    const other = createPersistQueue(async (payload) => {
      written.push(payload);
    });
    other.request(() => {
      throw new Error("production");
    });
    await other.idle();
    expect(other.lastError()).toEqual(new Error("production"));
    other.request(() => "ok");
    await other.idle();
    expect(written).toEqual(["ok"]);
    expect(other.lastError()).toBeNull();
  });

  it("idle() se résout tout de suite quand rien n'est en attente", async () => {
    const queue = createPersistQueue(async () => undefined);
    await expect(queue.idle()).resolves.toBeUndefined();
  });
});
