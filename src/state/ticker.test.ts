// Tests PURS du battement partagé (hook useNow) : horloge et minuteur simulés.
import { TICK_INTERVAL_MS, createTicker } from "./ticker";

const T0 = 1_800_000_000_000;

function setup(options: { initiallyActive?: boolean } = {}) {
  const clock = { now: T0 };
  const timers = new Map<number, { callback: () => void; ms: number }>();
  let seq = 0;
  let created = 0;
  let ticks = 0;
  const ticker = createTicker({
    now: () => clock.now,
    tick: () => {
      ticks += 1;
      return clock.now;
    },
    setInterval: (callback, ms) => {
      seq += 1;
      created += 1;
      timers.set(seq, { callback, ms });
      return seq;
    },
    clearInterval: (handle) => {
      timers.delete(handle as number);
    },
    ...options,
  });
  /** Une seconde passe : l'horloge avance et les minuteurs en vie se déclenchent. */
  const second = () => {
    clock.now += 1000;
    for (const timer of [...timers.values()]) timer.callback();
  };
  return { clock, timers, ticker, second, ticks: () => ticks, created: () => created };
}

describe("battement partagé à 1 Hz", () => {
  it("sans abonné, aucun minuteur ne tourne", () => {
    const t = setup();
    expect(t.ticker.isRunning()).toBe(false);
    expect(t.timers.size).toBe(0);
    t.second();
    expect(t.ticks()).toBe(0);
  });

  it("un seul minuteur d'une seconde pour tous les abonnés ; arrêté au dernier départ", () => {
    const t = setup();
    const offA = t.ticker.subscribe(() => undefined);
    const offB = t.ticker.subscribe(() => undefined);
    const offC = t.ticker.subscribe(() => undefined);
    expect(t.timers.size).toBe(1);
    expect([...t.timers.values()][0].ms).toBe(TICK_INTERVAL_MS);
    expect(t.created()).toBe(1);
    offA();
    offB();
    expect(t.ticker.isRunning()).toBe(true);
    offC();
    expect(t.ticker.isRunning()).toBe(false);
    expect(t.timers.size).toBe(0);
    offC(); // se désabonner deux fois est sans effet
    expect(t.ticker.subscriberCount()).toBe(0);
  });

  it("à chaque battement : tick() du store, puis tous les abonnés, avec l'heure observée", () => {
    const t = setup();
    const seen: number[] = [];
    t.ticker.subscribe(() => seen.push(t.ticker.getNow()));
    t.ticker.subscribe(() => seen.push(-t.ticker.getNow()));
    t.second();
    t.second();
    expect(t.ticks()).toBe(2);
    expect(seen).toEqual([T0 + 1000, -(T0 + 1000), T0 + 2000, -(T0 + 2000)]);
  });

  it("la même fonction abonnée deux fois compte pour deux abonnés", () => {
    const t = setup();
    let calls = 0;
    const listener = () => {
      calls += 1;
    };
    const off1 = t.ticker.subscribe(listener);
    t.ticker.subscribe(listener);
    off1();
    expect(t.ticker.isRunning()).toBe(true);
    t.second();
    expect(calls).toBe(1);
  });

  it("getNow est stable entre deux battements (exigence de useSyncExternalStore)", () => {
    const t = setup();
    t.ticker.subscribe(() => undefined);
    const a = t.ticker.getNow();
    t.clock.now += 400;
    expect(t.ticker.getNow()).toBe(a);
    t.clock.now += 400;
    expect(t.ticker.getNow()).toBe(a);
    t.second();
    expect(t.ticker.getNow()).toBe(T0 + 1800);
  });

  it("minuteur arrêté : getNow ne rend jamais une heure vieille de plus d'une seconde", () => {
    const t = setup();
    expect(t.ticker.getNow()).toBe(T0);
    t.clock.now = T0 + 999;
    expect(t.ticker.getNow()).toBe(T0);
    t.clock.now = T0 + 60_000;
    expect(t.ticker.getNow()).toBe(T0 + 60_000);
    t.clock.now = T0 - 3_600_000; // horloge reculée
    expect(t.ticker.getNow()).toBe(T0 - 3_600_000);
  });

  it("arrière-plan : minuteur arrêté même avec des abonnés ; premier plan : battement immédiat puis reprise", () => {
    const t = setup();
    let beats = 0;
    t.ticker.subscribe(() => {
      beats += 1;
    });
    t.ticker.setActive(false);
    expect(t.ticker.isRunning()).toBe(false);
    expect(t.timers.size).toBe(0);
    t.clock.now += 30_000;
    t.ticker.setActive(true);
    expect(t.ticks()).toBe(1);
    expect(beats).toBe(1);
    expect(t.ticker.getNow()).toBe(T0 + 30_000);
    expect(t.timers.size).toBe(1);
    t.second();
    expect(beats).toBe(2);
  });

  it("premier plan sans abonné : un tick() du store quand même, mais pas de minuteur", () => {
    const t = setup({ initiallyActive: false });
    t.ticker.setActive(true);
    expect(t.ticks()).toBe(1);
    expect(t.ticker.isRunning()).toBe(false);
  });

  it("créé en arrière-plan : ne démarre qu'au passage au premier plan", () => {
    const t = setup({ initiallyActive: false });
    t.ticker.subscribe(() => undefined);
    expect(t.ticker.isRunning()).toBe(false);
    t.ticker.setActive(true);
    expect(t.ticker.isRunning()).toBe(true);
    t.ticker.setActive(true); // répété : toujours un seul minuteur
    expect(t.timers.size).toBe(1);
  });

  it("un abonné qui lève, ou un tick() qui lève, n'arrête pas le battement", () => {
    const clock = { now: T0 };
    let callback: (() => void) | null = null;
    const ticker = createTicker({
      now: () => clock.now,
      tick: () => {
        throw new Error("tick défaillant");
      },
      setInterval: (cb) => {
        callback = cb;
        return 1;
      },
      clearInterval: () => undefined,
    });
    let calls = 0;
    ticker.subscribe(() => {
      throw new Error("abonné défaillant");
    });
    ticker.subscribe(() => {
      calls += 1;
    });
    clock.now += 1000;
    expect(() => callback?.()).not.toThrow();
    expect(calls).toBe(1);
    expect(ticker.getNow()).toBe(T0 + 1000);
  });

  it("s'abonner ou se désabonner pendant un battement est sans danger", () => {
    const t = setup();
    let late = 0;
    const off = t.ticker.subscribe(() => {
      off();
      t.ticker.subscribe(() => {
        late += 1;
      });
    });
    t.second();
    expect(t.ticker.subscriberCount()).toBe(1);
    expect(t.timers.size).toBe(1);
    t.second();
    expect(late).toBe(1);
  });
});
