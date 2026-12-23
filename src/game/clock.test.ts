import { FIXTURE } from "./__fixtures__/content";
import { CLOCK_TOLERANCE_MS, reconcileClock } from "./clock";
import { tickMissions } from "./missions";
import { newGame } from "./save";
import { seededRng } from "./simulate";
import { GameState, MissionInstance } from "./types";

const T0 = 1_800_000_000_000;
const DAY = 86_400_000;

function withInstances(...instances: Partial<MissionInstance>[]): GameState {
  const heroIds = ["h_a", "h_b", "h_c"];
  return {
    ...newGame(FIXTURE),
    missions: instances.map((over, i) => ({
      id: `i${i + 1}`,
      missionId: "c_simple",
      heroId: heroIds[i],
      heroIds: [heroIds[i]],
      troopIds: [],
      consumableIds: [],
      optionId: null,
      startTime: T0,
      endTime: T0 + 10_000,
      status: "in_progress" as const,
      willSucceed: true,
      ...over,
    })),
    nextInstanceSeq: instances.length + 1,
  };
}

describe("reconcileClock", () => {
  it("A4 — la tolérance d'horloge est de 5 s, en un seul endroit", () => {
    expect(CLOCK_TOLERANCE_MS).toBe(5000);
  });

  it("C6/C8 — temps qui avance : aucun changement, même référence", () => {
    const state = withInstances({});
    expect(reconcileClock(state, T0, T0 + 3000)).toBe(state);
    expect(reconcileClock(state, T0, T0 + 10 * DAY)).toBe(state);
    expect(reconcileClock(state, null, T0 + 3000)).toBe(state);
  });

  it("C5 — recul d'un jour : le temps restant est celui d'avant le recul (le joueur n'est pas bloqué)", () => {
    const state = withInstances({});
    const lastSeen = T0 + 4000; // il restait 6 s
    const now = lastSeen - DAY;
    const next = reconcileClock(state, lastSeen, now);
    expect(next.missions[0].endTime - now).toBe(6000);
    expect(next.missions[0].endTime - next.missions[0].startTime).toBe(10_000);
    expect(tickMissions(next, now + 6000).missions[0].status).toBe("ready");
  });

  it("C4 — sans dernière heure connue (sauvegarde v1) : l'attente ne dépasse jamais la durée de la mission", () => {
    const state = withInstances({});
    const now = T0 - 30 * DAY; // l'horloge a reculé d'un mois, et on ne sait pas de combien
    const next = reconcileClock(state, null, now);
    expect(next.missions[0].startTime).toBe(now);
    expect(next.missions[0].endTime - now).toBe(10_000);
  });

  it("C2 — une mission prête le reste, même si l'horloge recule ensuite", () => {
    const state = withInstances({ status: "ready" }, {});
    const next = reconcileClock(state, T0 + 20_000, T0 - DAY);
    expect(next.missions[0]).toBe(state.missions[0]);
    expect(next.missions[1]).not.toBe(state.missions[1]);
  });

  it("A4 — un recul de 5 s ou moins (resynchronisation de l'heure) ne recale rien ; au-delà, si", () => {
    const state = withInstances({});
    const lastSeen = T0 + 8000;
    expect(reconcileClock(state, lastSeen, lastSeen - 2001)).toBe(state); // au-delà de l'ancienne tolérance de 2 s
    expect(reconcileClock(state, lastSeen, lastSeen - 5000)).toBe(state);
    const shifted = reconcileClock(state, lastSeen, lastSeen - 5001);
    expect(shifted).not.toBe(state);
    expect(shifted.missions[0].endTime).toBe(state.missions[0].endTime - 5001);
  });

  describe("C9 — points de vie des héros", () => {
    /** h_a blessé au camp, dont les points de vie ont été relevés à `hpAt`. */
    const wounded = (hpAt: number): GameState => {
      const state = withInstances();
      return { ...state, heroes: { ...state.heroes, h_a: { ...state.heroes.h_a, hp: 5, hpAt } } };
    };

    it("temps qui avance : rien ne change (même référence)", () => {
      const state = wounded(T0);
      expect(reconcileClock(state, T0, T0 + 3000)).toBe(state);
      expect(reconcileClock(state, null, T0 + DAY)).toBe(state);
    });

    it("recul d'un jour : la récupération acquise est conservée, le héros n'attend pas un jour de plus", () => {
      const state = wounded(T0);
      const lastSeen = T0 + 30_000; // 30 s de repos déjà prises
      const now = lastSeen - DAY;
      const next = reconcileClock(state, lastSeen, now);
      expect(now - next.heroes.h_a.hpAt).toBe(30_000);
      expect(next.heroes.h_a.hp).toBe(5); // les points de vie eux-mêmes ne bougent pas
      expect(next.heroes.h_b).toBe(state.heroes.h_b); // jamais blessé : rien à recaler
      expect(reconcileClock(next, now, now)).toBe(next); // C7
    });

    it("sans dernière heure connue : `hpAt` n'est jamais dans le futur pour un héros au camp", () => {
      const state = wounded(T0);
      const now = T0 - 30 * DAY;
      expect(reconcileClock(state, null, now).heroes.h_a.hpAt).toBe(now);
    });

    it("héros en route : `hpAt` suit la fin de sa mission quand elle est recalée", () => {
      const base = withInstances({});
      const state = { ...base, heroes: { ...base.heroes, h_a: { ...base.heroes.h_a, hp: 12, hpAt: T0 + 10_000 } } };
      expect(reconcileClock(state, T0 + 4000, T0 + 5000)).toBe(state); // pas de recul : rien ne change
      const now = T0 + 4000 - DAY;
      const next = reconcileClock(state, T0 + 4000, now);
      expect(next.heroes.h_a.hpAt).toBe(next.missions[0].endTime);
      expect(next.missions[0].endTime - now).toBe(6000);
    });

    it("une heure illisible est ramenée à maintenant", () => {
      expect(reconcileClock(wounded(NaN), null, T0).heroes.h_a.hpAt).toBe(T0);
    });
  });

  it("une dernière heure illisible est traitée comme inconnue", () => {
    const state = withInstances({});
    expect(reconcileClock(state, NaN, T0 + 1)).toBe(state);
    expect(reconcileClock(state, Infinity, T0 + 1)).toBe(state);
  });

  it("C1/C3/C4/C7 — propriétés vérifiées sur 2000 horloges aléatoires (graine fixe)", () => {
    const rng = seededRng(42);
    for (let i = 0; i < 2000; i++) {
      const durations = [10_000, 20_000, 30_000];
      const state = withInstances(
        ...durations.map((duration) => {
          const startTime = T0 + Math.floor((rng() - 0.5) * 2 * DAY);
          return { startTime, endTime: startTime + duration, status: rng() < 0.25 ? ("ready" as const) : ("in_progress" as const) };
        })
      );
      const lastSeen = rng() < 0.2 ? null : T0 + Math.floor((rng() - 0.5) * 4 * DAY);
      const now = T0 + Math.floor((rng() - 0.5) * 4 * DAY);
      const next = reconcileClock(state, lastSeen, now);

      expect(next.missions).toHaveLength(state.missions.length); // C1
      next.missions.forEach((m, index) => {
        const before = state.missions[index];
        expect({ ...m, startTime: 0, endTime: 0 }).toEqual({ ...before, startTime: 0, endTime: 0 }); // C1
        if (before.status === "ready") expect(m).toBe(before); // C2
        expect(m.endTime - m.startTime).toBe(before.endTime - before.startTime); // C3
        if (m.status === "in_progress") {
          expect(m.startTime).toBeLessThanOrEqual(now); // C4
          expect(m.endTime - now).toBeLessThanOrEqual(durations[index]); // l'attente ne dépasse jamais la durée
        }
        expect(m.endTime).toBeLessThanOrEqual(before.endTime); // jamais rallongée
      });
      expect(reconcileClock(next, now, now)).toBe(next); // C7
    }
  });
});
