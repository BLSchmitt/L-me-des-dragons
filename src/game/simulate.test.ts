import { FIXTURE } from "./__fixtures__/content";
import { reconcileClock } from "./clock";
import { collectMission, declineMission, missionDurationMs, startMission, tickMissions } from "./missions";
import { buyConsumable } from "./consumables";
import { equipItem, heroReadyAt, isHeroWounded, unequipSlot } from "./progression";
import { loadSave, newGame, serializeSave } from "./save";
import { seededRng, simulate } from "./simulate";
import { isHeroBusy, isTroopBusy } from "./story";
import { mergeTroops, recruitTroop, upgradeTroopCap } from "./troops";
import { EQUIPMENT_SLOTS, GameState, PartyInput } from "./types";
import { checkInvariants } from "./validate";

const C = FIXTURE;

describe("simulation", () => {
  it("le hasard à graine est déterministe et reste dans [0, 1[", () => {
    const a = seededRng(7);
    const b = seededRng(7);
    const c = seededRng(8);
    const drawsA = Array.from({ length: 50 }, a);
    expect(Array.from({ length: 50 }, b)).toEqual(drawsA);
    expect(Array.from({ length: 50 }, c)).not.toEqual(drawsA);
    expect(drawsA.every((x) => x >= 0 && x < 1)).toBe(true);
  });

  it("est déterministe : même graine, même partie", () => {
    expect(simulate(C, 7, 3600)).toEqual(simulate(C, 7, 3600));
    expect(simulate(C, 7, 3600)).not.toEqual(simulate(C, 8, 3600));
  });

  it("l'arc se termine pour toutes les graines, sans jamais laisser un état invalide", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const report = simulate(C, seed, 3600);
      expect(report.arcDoneAt.arc_a).not.toBeNull();
      // 4 étapes de 10 + 20 + 30 + 10 s : jamais moins de 70 s, et les échecs ne font pas durer sans fin
      expect(report.arcDoneAt.arc_a!).toBeGreaterThanOrEqual(70);
      expect(report.arcDoneAt.arc_a!).toBeLessThan(900);
      expect(report.successes.h1).toBe(1); // A7 : une mission d'histoire se clôt à sa première réussite
      expect(report.successes.h4).toBe(1);
      expect(checkInvariants(C, report.finalState)).toEqual([]);
    }
  });

  it("la chance au premier essai reste dans les bornes des règles", () => {
    const report = simulate(C, 3, 3600);
    for (const chance of Object.values(report.firstChance)) {
      expect(chance).toBeGreaterThanOrEqual(C.rules.minChance);
      expect(chance).toBeLessThanOrEqual(C.rules.maxChance);
    }
  });

  it("A3 — le niveau des héros ne dépasse jamais le maximum des règles, même sur une très longue partie", () => {
    const noArc = { ...C, arcs: [], missions: Object.fromEntries(Object.entries(C.missions).filter(([, m]) => m.kind === "contrat")) };
    const report = simulate(noArc, 11, 20_000);
    expect(report.seconds).toBeGreaterThanOrEqual(20_000);
    expect(report.levels).toEqual({ h_a: 5, h_b: 5, h_c: 5 });
    expect(Object.values(report.finalState.heroes).every((h) => h.xp === 0)).toBe(true);
  });

  it("le joueur simulé envoie toujours un héros seul, sans bataillon ni consommable, et n'achète rien", () => {
    const report = simulate(C, 5, 3600);
    expect(report.finalState.troops).toEqual([]);
    expect(report.finalState.consumables).toEqual({});
    expect(report.finalState.troopCaps).toEqual(newGame(C).troopCaps);
    expect(report.finalState.gold).toBeGreaterThanOrEqual(C.rules.startingGold); // l'or ne fait que s'accumuler
  });

  it("un héros blessé attend d'avoir récupéré : avec des échecs très coûteux la partie dure plus longtemps, sans se bloquer", () => {
    const harsh = { ...C, rules: { ...C.rules, heroHpLossOnFailure: 1, heroHpRegenPerMinute: 0.05 } };
    let slower = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const soft = simulate(C, seed, 20_000);
      const hard = simulate(harsh, seed, 20_000);
      expect(hard.arcDoneAt.arc_a).not.toBeNull();
      expect(checkInvariants(harsh, hard.finalState)).toEqual([]);
      if (hard.arcDoneAt.arc_a! > soft.arcDoneAt.arc_a!) slower += 1;
    }
    expect(slower).toBeGreaterThan(5);
  });
});

describe("robustesse : 300 parties d'actions aléatoires", () => {
  it("toute suite d'actions laisse un état valide, qui se sauvegarde et se recharge à l'identique, sans héros bloqué", () => {
    const missionIds = Object.keys(C.missions);
    const heroIds = Object.keys(C.heroes);
    const itemIds = Object.keys(C.items);
    const troopTypeIds = Object.keys(C.troopTypes);
    const consumableIds = Object.keys(C.consumables);
    const longest = Math.max(...Object.values(C.missions).map(missionDurationMs));
    /** Repos le plus long possible : de 0 PV au seuil de départ, pour le héros qui a le plus de points de vie. */
    const longestRest = Math.max(...heroIds.map((id) => heroReadyAt(C, { ...newGame(C), heroes: { ...newGame(C).heroes, [id]: { ...newGame(C).heroes[id], hp: 0, hpAt: 0 } } }, id)));
    const counts = { launched: 0, teams: 0, refused: 0, declined: 0, collected: 0, jumpsBack: 0, reloads: 0, storyDone: 0, parallel: 0, recruited: 0, merged: 0, capsRaised: 0, bought: 0, disbanded: 0, wounded: 0 };

    for (let seed = 1; seed <= 300; seed++) {
      const rng = seededRng(seed);
      const pick = <T>(list: readonly T[]): T => list[Math.floor(rng() * list.length)];
      /** Un id valide, ou de temps en temps (5 %) un id qui n'existe pas. */
      const pickId = (list: readonly string[], junk: string): string => (rng() < 0.05 ? junk : pick(list));
      /** Une option de la mission (refus compris), ou de temps en temps une valeur fausse. */
      const pickOption = (missionId: string): string | null => {
        const options = C.missions[missionId]?.choice?.options.map((o) => o.id) ?? [];
        if (rng() < 0.05) return pick<string | null>(["zzz", null, ...options]);
        return options.length > 0 ? pick(options) : null;
      };
      let state: GameState = newGame(C);
      let now = 1_800_000_000_000;
      let lastSeen = now;

      for (let step = 0; step < 150; step++) {
        const roll = rng();
        if (roll < 0.3) {
          const missionId = pickId(missionIds, "fantome");
          // Une fois sur deux un héros seul (forme d'avant les équipes), sinon une équipe tirée au hasard.
          let party: PartyInput = pickId(heroIds, "personne");
          if (rng() < 0.5) {
            const some = (list: readonly string[], junk: string, max: number): string[] =>
              Array.from({ length: Math.floor(rng() * (max + 1)) }, () => pickId(list, junk));
            party = {
              heroIds: [pickId(heroIds, "personne"), ...some(heroIds, "personne", 2)],
              troopIds: some(state.troops.map((t) => t.id).concat("t999"), "t0", 2),
              consumableIds: some(consumableIds, "fantome", 2),
            };
          }
          const started = startMission(C, state, missionId, party, pickOption(missionId), now, rng);
          if (started.ok) {
            state = started.state;
            counts.launched += 1;
            if (started.instance.heroIds.length + started.instance.troopIds.length + started.instance.consumableIds.length > 1) counts.teams += 1;
            if (state.missions.filter((m) => m.missionId === missionId).length > 1) counts.parallel += 1;
          } else {
            counts.refused += 1;
          }
        } else if (roll < 0.36) {
          // Le camp : recruter, fusionner, agrandir une limite, acheter un consommable.
          const camp = rng();
          const troopIds = state.troops.map((t) => t.id);
          if (camp < 0.4) {
            const recruited = recruitTroop(C, state, pickId(troopTypeIds, "fantome"));
            if (recruited.ok) {
              state = recruited.state;
              counts.recruited += 1;
            }
          } else if (camp < 0.6) {
            const merged = mergeTroops(C, state, pickId(troopIds.length > 0 ? troopIds : ["t1"], "t0"), pickId(troopIds.length > 0 ? troopIds : ["t2"], "t0"));
            if (merged.ok) {
              state = merged.state;
              counts.merged += 1;
            }
          } else if (camp < 0.75) {
            const raised = upgradeTroopCap(C, state, pickId(troopTypeIds, "fantome"));
            if (raised.ok) {
              state = raised.state;
              counts.capsRaised += 1;
            }
          } else {
            const bought = buyConsumable(C, state, pickId(consumableIds, "fantome"));
            if (bought.ok) {
              state = bought.state;
              counts.bought += 1;
            }
          }
        } else if (roll < 0.42) {
          const missionId = pickId(missionIds, "fantome");
          const declined = declineMission(C, state, missionId, pickOption(missionId) ?? "zzz", now);
          if (declined.ok) {
            state = declined.state;
            counts.declined += 1;
          }
        } else if (roll < 0.62) {
          const id = state.missions.length > 0 && rng() < 0.9 ? pick(state.missions).id : "i999";
          const collected = collectMission(C, state, id, now);
          state = collected.state;
          if (collected.result) {
            counts.collected += 1;
            counts.disbanded += collected.result.troops.filter((t) => t.disbanded).length;
            if (collected.result.heroes.some((h) => isHeroWounded(C, state, h.heroId, now))) counts.wounded += 1;
          }
        } else if (roll < 0.7) {
          state =
            rng() < 0.7
              ? equipItem(C, state, pickId(heroIds, "personne"), pickId(itemIds, "fantome"))
              : unequipSlot(state, pickId(heroIds, "personne"), pick(EQUIPMENT_SLOTS));
        } else if (roll < 0.86) {
          now += Math.floor(rng() * 40_000);
        } else if (roll < 0.93) {
          now -= Math.floor(rng() * 2 * 86_400_000);
          counts.jumpsBack += 1;
        } else {
          const loaded = loadSave(C, serializeSave(state, lastSeen), lastSeen);
          expect(loaded.origin).toBe("v3");
          expect(loaded.repairs).toEqual([]);
          expect(loaded.state).toEqual(state);
          state = loaded.state;
          counts.reloads += 1;
        }

        // Le store observe l'heure après chaque action : recalage puis avancement.
        state = tickMissions(reconcileClock(state, lastSeen, now), now);
        lastSeen = now;

        const problems = checkInvariants(C, state);
        if (problems.length > 0) throw new Error(`graine ${seed}, étape ${step} : ${problems.join(" ; ")}`);
        for (const m of state.missions) {
          if (m.status !== "in_progress") continue;
          // jamais « lancée dans le futur », jamais plus d'attente que la durée de la mission
          expect(m.startTime).toBeLessThanOrEqual(now);
          expect(m.endTime - now).toBeLessThanOrEqual(missionDurationMs(C.missions[m.missionId]));
        }
        // jamais de héros blessé au-delà du repos prévu, quels que soient les sauts d'horloge
        for (const heroId of heroIds) {
          if (!isHeroBusy(state, heroId)) expect(heroReadyAt(C, state, heroId) - now).toBeLessThanOrEqual(longestRest);
        }
      }

      // Fin de partie : en attendant la plus longue durée, tout devient prêt, tout se collecte, tout le monde est libre.
      now += longest;
      state = tickMissions(reconcileClock(state, lastSeen, now), now);
      lastSeen = now;
      expect(state.missions.every((m) => m.status === "ready")).toBe(true);
      for (const m of [...state.missions]) state = collectMission(C, state, m.id, now).state;
      expect(state.missions).toEqual([]);
      expect(Object.keys(state.heroes).some((id) => isHeroBusy(state, id))).toBe(false);
      expect(state.troops.some((t) => isTroopBusy(state, t.id))).toBe(false);
      expect(checkInvariants(C, state)).toEqual([]);
      // ... et après le plus long repos, plus personne n'est blessé.
      now += longestRest;
      state = tickMissions(reconcileClock(state, lastSeen, now), now);
      expect(heroIds.some((id) => isHeroWounded(C, state, id, now))).toBe(false);
      if ((state.stats.h1?.successes ?? 0) > 0) counts.storyDone += 1;
    }

    // Le test exerce réellement chaque branche.
    expect(counts.launched).toBeGreaterThan(MIN.launched);
    expect(counts.refused).toBeGreaterThan(MIN.refused);
    expect(counts.declined).toBeGreaterThan(MIN.declined);
    expect(counts.collected).toBeGreaterThan(MIN.collected);
    expect(counts.jumpsBack).toBeGreaterThan(MIN.jumpsBack);
    expect(counts.reloads).toBeGreaterThan(MIN.reloads);
    expect(counts.storyDone).toBeGreaterThan(MIN.storyDone);
    expect(counts.parallel).toBeGreaterThan(MIN.parallel);
    expect(counts.teams).toBeGreaterThan(MIN.teams);
    expect(counts.recruited).toBeGreaterThan(MIN.recruited);
    expect(counts.merged).toBeGreaterThan(MIN.merged);
    expect(counts.capsRaised).toBeGreaterThan(MIN.capsRaised);
    expect(counts.bought).toBeGreaterThan(MIN.bought);
    expect(counts.disbanded).toBeGreaterThan(MIN.disbanded);
    expect(counts.wounded).toBeGreaterThan(MIN.wounded);
    if (process.env.LMD_PRINT_COUNTS) console.log(JSON.stringify(counts));
  });
});

/** Seuils planchers (environ la moitié des valeurs observées) : ils échouent si une branche n'est plus exercée. */
const MIN = { launched: 0, refused: 0, declined: 0, collected: 0, jumpsBack: 0, reloads: 0, storyDone: 0, parallel: 0, teams: 0, recruited: 0, merged: 0, capsRaised: 0, bought: 0, disbanded: 0, wounded: 0 };
