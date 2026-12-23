import { FIXTURE } from "./__fixtures__/content";
import { reconcileClock } from "./clock";
import { collectMission, startMission, tickMissions } from "./missions";
import {
  MIN_NOTIFICATION_LEAD_MS,
  NOTIFICATION_PREFIX,
  NOTIFICATION_TITLE,
  missionNotificationText,
  notificationFireAt,
  notificationId,
  planNotifications,
  secondsUntil,
} from "./notify";
import { newGame } from "./save";
import { GameState } from "./types";

const C = FIXTURE;
const T0 = 1_800_000_000_000;

function launch(state: GameState, missionId: string, heroId: string, now: number): GameState {
  const r = startMission(C, state, missionId, heroId, null, now, () => 0);
  if (!r.ok) throw new Error(r.error);
  return r.state;
}

/** Applique un plan à la table « identifiant -> heure programmée », comme le ferait le service. */
function apply(scheduled: Map<string, number>, plan: ReturnType<typeof planNotifications>): Map<string, number> {
  const next = new Map(scheduled);
  for (const id of plan.cancel) next.delete(id);
  for (const n of plan.schedule) next.set(n.identifier, n.fireAt);
  return next;
}

describe("planNotifications", () => {
  const two = launch(launch(newGame(C), "c_simple", "h_a", T0), "c_objet", "h_b", T0 + 250);

  it("identifiant déterministe « mission:<id d'instance> »", () => {
    expect(NOTIFICATION_PREFIX).toBe("mission:");
    expect(notificationId("i7")).toBe("mission:i7");
  });

  it("déclenchement : fin arrondie à la seconde supérieure, plus une seconde", () => {
    expect(notificationFireAt(10_000)).toBe(11_000);
    expect(notificationFireAt(10_001)).toBe(12_000);
    expect(notificationFireAt(10_999)).toBe(12_000);
    expect(secondsUntil(11_000, 0)).toBe(11);
    expect(secondsUntil(11_000, 10_500)).toBe(1);
    expect(secondsUntil(11_000, 99_000)).toBe(1); // jamais zéro ni négatif
  });

  it("programme une notification par mission en cours, jamais avant la fin réelle", () => {
    const plan = planNotifications(two, new Map(), T0 + 300);
    expect(plan.cancel).toEqual([]);
    expect(plan.schedule).toEqual([
      { identifier: "mission:i1", instanceId: "i1", missionId: "c_simple", heroId: "h_a", heroIds: ["h_a"], fireAt: T0 + 11_000 },
      { identifier: "mission:i2", instanceId: "i2", missionId: "c_objet", heroId: "h_b", heroIds: ["h_b"], fireAt: T0 + 32_000 },
    ]);
    for (const n of plan.schedule) {
      const instance = two.missions.find((m) => m.id === n.instanceId)!;
      expect(n.fireAt).toBeGreaterThan(instance.endTime);
      expect(n.fireAt - instance.endTime).toBeLessThanOrEqual(2000);
    }
  });

  it("est idempotent : une fois le plan appliqué, il n'y a plus rien à faire", () => {
    const scheduled = apply(new Map(), planNotifications(two, new Map(), T0 + 300));
    expect(planNotifications(two, scheduled, T0 + 400)).toEqual({ cancel: [], schedule: [] });
  });

  it("ne touche pas à la notification d'une mission prête, puis l'annule quand elle est collectée", () => {
    const scheduled = apply(new Map(), planNotifications(two, new Map(), T0));
    const ready = tickMissions(two, T0 + 10_000);
    expect(planNotifications(ready, scheduled, T0 + 10_000)).toEqual({ cancel: [], schedule: [] });
    const collected = collectMission(C, ready, "i1", T0 + 10_000).state;
    expect(planNotifications(collected, scheduled, T0 + 10_000)).toEqual({ cancel: ["mission:i1"], schedule: [] });
  });

  it("instance déjà prête dont la fin est dans le futur (recul d'horloge) : aucune notification, et rien n'est annulé", () => {
    const one = launch(newGame(C), "c_simple", "h_a", T0);
    const ready = tickMissions(one, T0 + 10_000); // prête : le verrou est définitif
    const now = T0 - 3_600_000; // puis l'horloge recule d'une heure : la fin (T0 + 10 s) est « dans le futur »
    const state = reconcileClock(ready, T0 + 10_000, now);
    expect(state.missions[0]).toMatchObject({ status: "ready", endTime: T0 + 10_000 });
    expect(state.missions[0].endTime - now).toBeGreaterThan(MIN_NOTIFICATION_LEAD_MS);
    expect(planNotifications(state, new Map(), now)).toEqual({ cancel: [], schedule: [] });
    // déjà programmée (heure connue ou non) : on n'y touche pas non plus
    expect(planNotifications(state, new Map([["mission:i1", notificationFireAt(T0 + 10_000)]]), now)).toEqual({ cancel: [], schedule: [] });
    expect(planNotifications(state, new Map([["mission:i1", NaN]]), now)).toEqual({ cancel: [], schedule: [] });
  });

  it("reprogramme sous le même identifiant quand l'horloge a été recalée", () => {
    const scheduled = apply(new Map(), planNotifications(two, new Map(), T0 + 300));
    const now = T0 - 3_600_000; // l'horloge recule d'une heure
    const shifted = reconcileClock(two, T0 + 2000, now);
    const plan = planNotifications(shifted, scheduled, now);
    expect(plan.cancel).toEqual([]);
    expect(plan.schedule.map((n) => n.identifier)).toEqual(["mission:i1", "mission:i2"]);
    expect(plan.schedule[0].fireAt).toBe(notificationFireAt(shifted.missions[0].endTime));
    expect(plan.schedule[0].fireAt).toBeLessThan(T0);
  });

  it("au démarrage (heures inconnues) : reprogramme tout, annule les orphelines, ne touche pas aux autres sources", () => {
    const scheduled = new Map<string, number>([
      ["mission:i1", NaN],
      ["mission:i99", NaN],
      ["autre:rappel", NaN],
    ]);
    const plan = planNotifications(two, scheduled, T0 + 300);
    expect(plan.cancel).toEqual(["mission:i99"]);
    expect(plan.schedule.map((n) => n.identifier)).toEqual(["mission:i1", "mission:i2"]);
  });

  it("partie remise à zéro : tout ce qui porte le préfixe est annulé", () => {
    const scheduled = apply(new Map(), planNotifications(two, new Map(), T0));
    expect(planNotifications(newGame(C), scheduled, T0)).toEqual({ cancel: ["mission:i1", "mission:i2"], schedule: [] });
  });

  it("ne programme rien pour une mission qui finit dans moins d'une seconde", () => {
    expect(MIN_NOTIFICATION_LEAD_MS).toBe(1000);
    const one = launch(newGame(C), "c_simple", "h_a", T0);
    expect(planNotifications(one, new Map(), T0 + 9_001).schedule).toEqual([]);
    expect(planNotifications(one, new Map(), T0 + 9_000).schedule).toHaveLength(1);
  });
});

describe("texte de la notification", () => {
  it("titre « Mission terminée », corps « {Héros} est de retour : « {Mission} ». » avec espaces insécables", () => {
    expect(NOTIFICATION_TITLE).toBe("Mission terminée");
    expect(missionNotificationText(C, "c_simple", "h_a")).toEqual({
      title: "Mission terminée",
      body: "Héros A est de retour\u00A0: «\u00A0Contrat simple\u00A0».",
    });
    expect(missionNotificationText(C, "c_objet", "h_c").body).toBe("Le Héros C est de retour\u00A0: «\u00A0Contrat à objet\u00A0».");
  });

  it("avec plusieurs héros, le texte nomme le chef : « {Chef} et son équipe sont de retour »", () => {
    expect(missionNotificationText(C, "c_equipe", ["h_c", "h_a"])).toEqual({
      title: "Mission terminée",
      body: "Le Héros C et son équipe sont de retour\u00A0: «\u00A0Contrat d'équipe\u00A0».",
    });
    expect(missionNotificationText(C, "c_equipe", ["h_a", "h_b", "h_c"]).body).toBe("Héros A et son équipe sont de retour\u00A0: «\u00A0Contrat d'équipe\u00A0».");
  });

  it("un héros seul, donné en liste ou accompagné de bataillons seulement : le texte d'avant les équipes, inchangé", () => {
    const alone = "Héros A est de retour\u00A0: «\u00A0Contrat d'équipe\u00A0».";
    expect(missionNotificationText(C, "c_equipe", ["h_a"]).body).toBe(alone);
    expect(missionNotificationText(C, "c_equipe", "h_a").body).toBe(alone);
    expect(missionNotificationText(C, "c_equipe", ["h_a", "h_a"]).body).toBe(alone);
  });

  it("le plan transmet toute l'équipe, chef en premier, et le texte qui en découle", () => {
    const started = startMission(C, newGame(C), "c_equipe", { heroIds: ["h_c", "h_a"] }, null, T0, () => 0);
    if (!started.ok) throw new Error(started.error);
    const [planned] = planNotifications(started.state, new Map(), T0).schedule;
    expect(planned).toMatchObject({ heroId: "h_c", heroIds: ["h_c", "h_a"], missionId: "c_equipe" });
    expect(missionNotificationText(C, planned.missionId, planned.heroIds).body).toContain("Le Héros C et son équipe sont de retour");
  });

  it("n'annonce jamais l'issue", () => {
    for (const mission of Object.values(C.missions)) {
      for (const heroes of ["h_a", ["h_a", "h_b"]]) {
        const { title, body } = missionNotificationText(C, mission.id, heroes);
        expect(`${title} ${body}`).not.toMatch(/réussi|échou|échec|succès|victoire|défaite/i);
      }
    }
  });

  it("mission ou héros inconnu : un texte neutre, jamais d'exception", () => {
    expect(missionNotificationText(C, "fantome", "h_a")).toEqual({ title: "Mission terminée", body: "Un héros est de retour." });
    expect(missionNotificationText(C, "c_simple", "constructor").body).toBe("Un héros est de retour.");
    expect(missionNotificationText(C, "c_simple", []).body).toBe("Un héros est de retour.");
    expect(missionNotificationText(C, "c_simple", ["fantome", "h_a"]).body).toBe("Un héros est de retour.");
  });
});
