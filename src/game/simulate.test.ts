import { FIXTURE, newTeam, withRules } from "./__fixtures__/content";
import { SAGA } from "./__fixtures__/saga";
import { reconcileClock } from "./clock";
import { addHero, cheatMax, chooseStart, needsStart, pendingEncounters, resolveEncounter } from "./companions";
import { encounterFlag, isCheating } from "./conditions";
import { collectMission, declineMission, missionDurationMs, startMission, tickMissions } from "./missions";
import { buyConsumable } from "./consumables";
import { pendingOaths, swearOath } from "./oaths";
import { pathRanks } from "./paths";
import { equipItem, heroReadyAt, isHeroWounded, unequipSlot } from "./progression";
import { drinkPotion, potionMs, potions } from "./remedies";
import { loadSave, newGame, serializeSave } from "./save";
import { equipFor, seededRng, simulate } from "./simulate";
import { canLaunch, effectiveMission, isHeroBusy, isRepeatable, isTroopBusy, launchOptions } from "./story";
import { mergeTroops, recruitTroop, upgradeTroopCap } from "./troops";
import { EQUIPMENT_SLOTS, GameState, MissionDef, PartyInput } from "./types";
import { checkInvariants } from "./validate";
import { promoteTroop } from "./veterans";

const C = FIXTURE;
/** Règles dures : chaque échec coûte cher aux héros comme aux bataillons, et le repos est lent. */
const HARSH = withRules({ heroHpLossOnFailure: 0.6, heroHpRegenPerMinute: 0.1, troopLossOnFailure: 0.9, troopLossMinFactor: 1 });
/** La saga (voies, serments, réussites payantes) avec un repos lent : les potions y servent vraiment. */
const HARD_SAGA = withRules({ heroHpLossOnFailure: 0.5, heroHpLossOnSuccess: 0.25, heroHpRegenPerMinute: 0.05 }, SAGA);

/** Le contenu d'essai sans histoire : toutes les missions secondaires sont ouvertes dès le départ, la partie ne s'arrête qu'au plafond de temps. */
const SIDE_ONLY = {
  ...C,
  arcs: [],
  missions: Object.fromEntries(Object.entries(C.missions).flatMap(([id, m]) => (m.kind === "contrat" ? [[id, { ...m, requires: undefined }]] : []))),
};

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

  it("« secondaires d'abord » : les missions uniques passent avant l'histoire, qui se termine quand même", () => {
    const once = Object.values(C.missions).filter((m) => m.kind === "contrat" && !isRepeatable(m));
    const done = (sideFirst: boolean) => {
      const reports = [1, 2, 3, 4, 5, 6].map((seed) => simulate(C, seed, 3600, { sideFirst }));
      for (const report of reports) expect(report.arcDoneAt.arc_a).not.toBeNull();
      return reports.reduce((sum, report) => sum + once.filter((m) => report.successes[m.id] === 1).length, 0);
    };
    expect(done(true)).toBeGreaterThan(done(false));
    expect(simulate(C, 2, 3600, { sideFirst: false })).toEqual(simulate(C, 2, 3600));
  });

  it("equipFor : le plus doué prend le meilleur objet, le héros nommé passe avant lui, et les héros occupés gardent le leur", () => {
    const state: GameState = { ...addHero(C, newGame(C), "h_b", 0), inventory: { arme_a: 1, arme_z: 1, bijou_b: 1 } };
    const weapons = (s: GameState) => [s.heroes.h_a.equipped.weapon, s.heroes.h_b.equipped.weapon];
    expect(weapons(equipFor(C, state, "force", 0))).toEqual(["arme_z", "arme_a"]);
    expect(weapons(equipFor(C, state, "force", 0, "h_b"))).toEqual(["arme_a", "arme_z"]);
    const started = startMission(C, equipFor(C, state, "force", 0, "h_b"), "c_simple", { heroIds: ["h_b"] }, null, 0, () => 0);
    if (!started.ok) throw new Error(started.error);
    expect(weapons(equipFor(C, started.state, "force", 0))).toEqual(["arme_a", "arme_z"]);
    expect(checkInvariants(C, equipFor(C, state, "agilite", 0))).toEqual([]);
  });

  it("la chance au premier essai reste dans les bornes des règles", () => {
    const report = simulate(C, 3, 3600);
    expect(Object.keys(report.firstChance).sort()).toEqual(Object.keys(report.launches).sort());
    for (const chance of Object.values(report.firstChance)) {
      expect(chance).toBeGreaterThanOrEqual(C.rules.minChance);
      expect(chance).toBeLessThanOrEqual(C.rules.maxChance);
    }
    for (const level of Object.values(report.firstLevel)) {
      expect(level).toBeGreaterThanOrEqual(1);
      expect(level).toBeLessThanOrEqual(C.rules.maxLevel);
    }
  });

  it("A3 — le niveau des héros ne dépasse jamais le maximum des règles, même sur une très longue partie", () => {
    const report = simulate(SIDE_ONLY, 11, 20_000);
    expect(report.seconds).toBeGreaterThanOrEqual(20_000);
    expect(report.levels).toEqual({ h_a: 5, h_b: 5, h_d: 5 }); // h_c, « bientôt », ne rejoint jamais l'équipe
    expect(Object.values(report.finalState.heroes).every((h) => h.xp === 0)).toBe(true);
  });

  it("le joueur simulé fait chaque mission unique une fois au plus, et décide de chaque rencontre", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const { finalState, successes } = simulate(C, seed, 3600);
      for (const mission of Object.values(C.missions)) if (!isRepeatable(mission)) expect(successes[mission.id] ?? 0).toBeLessThanOrEqual(1);
      expect(pendingEncounters(C, finalState)).toEqual([]);
      expect(needsStart(finalState)).toBe(false);
    }
  });

  it("recruits : le joueur simulé accueille tous les compagnons, ou les refuse tous", () => {
    for (let seed = 1; seed <= 10; seed++) {
      const yes = simulate(SIDE_ONLY, seed, 3600).finalState;
      expect(Object.keys(yes.heroes).sort()).toEqual(["h_a", "h_b", "h_d"]);
      expect([yes.flags[encounterFlag("h_b")], yes.flags[encounterFlag("h_d")]]).toEqual(["ruse", "chef"]);
      const no = simulate(SIDE_ONLY, seed, 3600, { recruits: false }).finalState;
      expect(Object.keys(no.heroes)).toEqual(["h_a"]);
      expect([no.flags[encounterFlag("h_b")], no.flags[encounterFlag("h_d")]]).toEqual(["adieu", "bourse"]);
      expect(checkInvariants(SIDE_ONLY, no)).toEqual([]);
      // le bataillon verrouillé est débloqué en route, et les missions uniques ne sont faites qu'une fois
      expect(yes.stats.c_unique.successes).toBe(1);
    }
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

describe("simulation de la saga : serments, potions, vétérans", () => {
  const seeds = Array.from({ length: 12 }, (_, i) => i + 1);

  it("prononce tous ses serments, toujours pour la même voie ou en les partageant", () => {
    for (const seed of seeds) {
      const ranks = (oaths?: string) => {
        const report = simulate(SAGA, seed, 3600, oaths === undefined ? {} : { oaths });
        expect(report.arcDoneAt.arc_a).not.toBeNull();
        expect(pendingOaths(SAGA, report.finalState)).toEqual([]);
        expect(checkInvariants(SAGA, report.finalState)).toEqual([]);
        return pathRanks(SAGA, report.finalState, "h_a");
      };
      expect(ranks("roc")).toEqual({ roc: 3, ciel: 0, lien: 0 });
      expect(ranks("lien")).toEqual({ roc: 0, ciel: 0, lien: 3 });
      expect(ranks("partage")).toEqual({ roc: 1, ciel: 1, lien: 1 });
      expect(ranks()).toEqual(ranks("partage"));
      expect(ranks("inconnue")).toEqual({ roc: 3, ciel: 0, lien: 0 }); // à défaut, le premier choix
    }
  });

  it("mesure l'attente due aux blessures ; les potions la réduisent, et leur or est compté", () => {
    const total = (heals: boolean) =>
      seeds.map((seed) => simulate(HARD_SAGA, seed, 20_000, { heals })).reduce(
        (sum, r) => {
          expect(r.stoppedSeconds).toBeLessThanOrEqual(r.woundedSeconds + 1e-6);
          expect(checkInvariants(HARD_SAGA, r.finalState)).toEqual([]);
          return { wounded: sum.wounded + r.woundedSeconds, stopped: sum.stopped + r.stoppedSeconds, drunk: sum.drunk + r.potionsDrunk, gold: sum.gold + r.potionGold, end: sum.end + r.arcDoneAt.arc_a! };
        },
        { wounded: 0, stopped: 0, drunk: 0, gold: 0, end: 0 }
      );
    const rest = total(false);
    const healed = total(true);
    expect([rest.drunk, rest.gold]).toEqual([0, 0]);
    expect(rest.wounded).toBeGreaterThan(0);
    expect(healed.drunk).toBeGreaterThan(5);
    expect(healed.gold).toBeGreaterThanOrEqual(3 * healed.drunk); // la moins chère coûte 3
    expect(healed.stopped).toBeLessThan(rest.stopped);
    expect(healed.end).toBeLessThan(rest.end);
  });

  it("une partie sans blessure n'attend personne", () => {
    const soft = withRules({ heroMinHpToStart: 0, heroHpLossOnFailure: 0 });
    for (const seed of seeds) expect(simulate(soft, seed, 3600)).toMatchObject({ woundedSeconds: 0, stoppedSeconds: 0, potionsDrunk: 0, potionGold: 0 });
  });

  it("fait des héros de ses bataillons expérimentés, et note l'instant du premier", () => {
    // Des bataillons qui durent, sur une seule mission qui apprend beaucoup : ils ont le temps de monter.
    const c_equipe = { ...C.missions.c_equipe, xpReward: 120 };
    const tough = withRules({ troopLossOnSuccess: 0, troopLossOnFailure: 0.1 }, { ...SIDE_ONLY, missions: { c_equipe } });
    let promoted = 0;
    for (const seed of seeds.slice(0, 6)) {
      const report = simulate(tough, seed, 1800);
      const joined = Object.keys(report.finalState.heroes).filter((id) => C.heroes[id].role === "veteran");
      expect(joined).toHaveLength(report.promotions);
      expect(report.firstPromotionAt === null).toBe(report.promotions === 0);
      if (report.firstPromotionAt !== null) expect(report.firstPromotionAt).toBeLessThanOrEqual(report.seconds);
      promoted += report.promotions;
      expect(simulate(tough, seed, 1800, { promotes: false })).toMatchObject({ promotions: 0, firstPromotionAt: null });
    }
    expect(promoted).toBeGreaterThan(3);
  });

  it("le joueur prudent suit les mêmes règles, et tient un compte exact de ses arrêts, de ses promotions et de son or", () => {
    for (const seed of seeds) {
      const report = simulate(HARD_SAGA, seed, 20_000, { careful: true });
      expect(simulate(HARD_SAGA, seed, 20_000, { careful: true })).toEqual(report);
      expect(checkInvariants(HARD_SAGA, report.finalState)).toEqual([]);
      expect(report.arcDoneAt.arc_a).not.toBeNull();
      expect(report.stops.reduce((sum, stop) => sum + stop.seconds, 0)).toBeCloseTo(report.stoppedSeconds, 6);
      for (const [i, stop] of report.stops.entries()) if (i > 0) expect(stop.at).toBeGreaterThan(report.stops[i - 1].at + report.stops[i - 1].seconds);
      expect(report.promotedAt).toHaveLength(report.promotions);
      expect(report.promotedAt[0] ?? null).toBe(report.firstPromotionAt);
      // Tout l'or restant vient du départ ou des gains.
      expect(report.finalState.gold).toBeLessThanOrEqual(HARD_SAGA.rules.startingGold + report.goldEarned);
    }
  });
});

describe("robustesse : 300 parties d'actions aléatoires", () => {
  it("toute suite d'actions laisse un état valide, qui se sauvegarde et se recharge à l'identique, sans héros bloqué", () => {
    const missionIds = Object.keys(C.missions);
    const heroIds = Object.keys(C.heroes);
    const itemIds = Object.keys(C.items);
    const troopTypeIds = Object.keys(C.troopTypes);
    const consumableIds = Object.keys(C.consumables);
    const played = (m: MissionDef): MissionDef[] => [m, ...launchOptions(m).map((o) => effectiveMission(m, o.id))];
    const longest = Math.max(...Object.values(SAGA.missions).flatMap(played).map(missionDurationMs));
    const longestPotion = Math.max(...potions(C).map((p) => (p.effect.type === "heal" ? potionMs(p.effect.seconds) : 0)));
    /** Repos le plus long possible : une potion entière, ou de 0 PV au seuil de départ pour le héros le plus lent à récupérer. */
    const restOf = (content: typeof C): number => {
      const fresh = heroIds.reduce((s, id) => addHero(content, s, id, 0), newTeam(content));
      return Math.max(longestPotion, ...heroIds.map((id) => heroReadyAt(content, { ...fresh, heroes: { ...fresh.heroes, [id]: { ...fresh.heroes[id], hp: 0, hpAt: 0 } } }, id)));
    };
    const counts = { launched: 0, teams: 0, refused: 0, declined: 0, collected: 0, jumpsBack: 0, reloads: 0, storyDone: 0, parallel: 0, recruited: 0, merged: 0, capsRaised: 0, bought: 0, disbanded: 0, wounded: 0, joined: 0, lost: 0, cheated: 0, replayed: 0, drunk: 0, promoted: 0, sworn: 0 };

    for (let seed = 1; seed <= 300; seed++) {
      // Une partie sur trois se joue avec des règles dures (échecs coûteux, repos lent) : blessures et
      // bataillons dissous y sont fréquents. Une sur sept suit la saga, avec ses voies et ses serments.
      const G = seed % 7 === 0 ? HARD_SAGA : seed % 3 === 0 ? HARSH : C;
      const longestRest = restOf(G);
      const rng = seededRng(seed);
      const pick = <T>(list: readonly T[]): T => list[Math.floor(rng() * list.length)];
      /** Un id valide, ou de temps en temps (5 %) un id qui n'existe pas. */
      const pickId = (list: readonly string[], junk: string): string => (rng() < 0.05 ? junk : pick(list));
      /** Une option de la mission (refus compris), ou de temps en temps une valeur fausse. */
      const pickOption = (missionId: string): string | null => {
        const options = G.missions[missionId]?.choice?.options.map((o) => o.id) ?? [];
        if (rng() < 0.05) return pick<string | null>(["zzz", null, ...options]);
        return options.length > 0 ? pick(options) : null;
      };
      let now = 1_800_000_000_000;
      let lastSeen = now;
      // Une partie sur trois part d'un seul héros ; les autres, d'une équipe déjà réunie.
      let state: GameState = chooseStart(G, newGame(G), "h_a", now);
      if (seed % 3 !== 1) state = ["h_b", "h_c"].reduce((s, id) => addHero(G, s, id, now), state);
      /** Une partie sur cinq bascule en mode triche à un moment quelconque. */
      const cheatAt = seed % 5 === 0 ? Math.floor(rng() * 150) : -1;
      /** Une partie sur quatre joue avec les missions dix fois plus courtes. */
      const timeScale = seed % 4 === 0 ? 0.1 : 1;

      for (let step = 0; step < 150; step++) {
        if (step === cheatAt) {
          state = cheatMax(G, state, now);
          counts.cheated += 1;
        }
        // Une rencontre se décide tôt ou tard, dans un sens ou dans l'autre ; parfois avec un id faux.
        if (rng() < 0.2) {
          const waiting = pendingEncounters(G, state);
          const encounter = waiting.length > 0 ? pick(waiting).encounter : undefined;
          const decided = resolveEncounter(G, state, encounter?.heroId ?? pickId(heroIds, "personne"), encounter ? pickId(encounter.options.map((o) => o.id), "zzz") : "zzz", now);
          if (encounter === undefined) expect(decided.ok).toBe(false);
          if (decided.ok) {
            state = decided.state;
            counts[decided.recruited ? "joined" : "lost"] += 1;
          }
        }
        // Un serment ouvert se prononce tôt ou tard ; parfois avec un id faux.
        if (G === HARD_SAGA && rng() < 0.2) {
          const oath = pendingOaths(G, state)[0]?.oath;
          const decided = swearOath(G, state, oath?.id ?? "s_un", oath ? pickId(oath.options.map((o) => o.id), "zzz") : "o_roc", now);
          if (oath === undefined) expect(decided.ok).toBe(false);
          if (decided.ok) {
            state = decided.state;
            counts.sworn += 1;
          }
        }
        // Les bataillons d'essai montent trop lentement pour ce test : de temps en temps, l'un d'eux a fait la guerre.
        if (rng() < 0.03) {
          state = { ...state, troops: state.troops.map((t) => (isTroopBusy(state, t.id) || rng() < 0.5 ? t : { ...t, level: G.rules.troopMaxLevel, xp: 0 })) };
          const promoted = promoteTroop(G, state, pickId(state.troops.map((t) => t.id).concat("t0"), "t999"), now, rng);
          if (promoted.ok) {
            state = promoted.state;
            counts.promoted += 1;
          }
        }
        if (rng() < 0.1) {
          const drunk = drinkPotion(G, state, pickId(Object.keys(state.heroes), "personne"), pickId(["po_petite", "po_grande"], "co_force"), now);
          if (drunk.ok) {
            state = drunk.state;
            counts.drunk += 1;
          }
        }
        const roll = rng();
        if (roll < 0.3) {
          // Le plus souvent une mission ouverte, parfois n'importe laquelle.
          const open = missionIds.filter((id) => canLaunch(G, state, id));
          let missionId = pickId(rng() < 0.6 && open.length > 0 ? open : missionIds, "fantome");
          // Une fois sur deux un héros seul (forme d'avant les équipes), sinon une équipe : le plus souvent
          // composée de héros libres, de bataillons au camp et de consommables en stock, parfois au hasard.
          let party: PartyInput = pickId(rng() < 0.8 ? Object.keys(state.heroes) : heroIds, "personne");
          if (rng() < 0.5) {
            const some = (list: readonly string[], junk: string, max: number): string[] => {
              const pool = [...list];
              const chosen: string[] = [];
              for (let n = Math.floor(rng() * (max + 1)); n > 0 && pool.length > 0; n--) {
                chosen.push(rng() < 0.03 ? junk : pool.splice(Math.floor(rng() * pool.length), 1)[0]);
              }
              return chosen;
            };
            const sloppy = rng() < 0.15;
            const freeHeroes = sloppy ? heroIds : Object.keys(state.heroes).filter((id) => !isHeroBusy(state, id));
            const idle = state.troops.filter((t) => sloppy || !isTroopBusy(state, t.id)).map((t) => t.id);
            const stocked = sloppy ? consumableIds : Object.keys(state.consumables);
            party = { heroIds: some(freeHeroes, "personne", 3), troopIds: some(idle, "t999", 2), consumableIds: some(stocked, "fantome", 2) };
            if (rng() < 0.7) missionId = "c_equipe";
          }
          // Une rencontre ouverte tente le joueur (sinon elles seraient trop rares pour ce test).
          const meeting = open.find((id) => G.missions[id].encounter !== undefined && !isCheating(state));
          if (meeting !== undefined && rng() < 0.5) {
            missionId = meeting;
            party = pick(Object.keys(state.heroes));
          }
          const alreadyDone = G.missions[missionId] !== undefined && !isRepeatable(G.missions[missionId]) && (state.stats[missionId]?.successes ?? 0) > 0;
          const started = startMission(G, state, missionId, party, pickOption(missionId), now, rng, timeScale);
          if (started.ok) {
            if (alreadyDone) {
              expect(isCheating(state)).toBe(true); // sans triche, une mission unique réussie ne repart jamais
              counts.replayed += 1;
            }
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
            const recruited = recruitTroop(G, state, pickId(troopTypeIds, "fantome"));
            if (recruited.ok) {
              state = recruited.state;
              counts.recruited += 1;
            }
          } else if (camp < 0.6) {
            // Le plus souvent deux bataillons du même type ; parfois n'importe lesquels.
            const a = pickId(troopIds.length > 0 ? troopIds : ["t1"], "t0");
            const typeId = state.troops.find((t) => t.id === a)?.typeId;
            const same = state.troops.filter((t) => t.id !== a && t.typeId === typeId).map((t) => t.id);
            const b = same.length > 0 && rng() < 0.8 ? pick(same) : pickId(troopIds.length > 0 ? troopIds : ["t2"], "t0");
            const merged = mergeTroops(G, state, a, b);
            if (merged.ok) {
              state = merged.state;
              counts.merged += 1;
            }
          } else if (camp < 0.75) {
            const raised = upgradeTroopCap(G, state, pickId(troopTypeIds, "fantome"));
            if (raised.ok) {
              state = raised.state;
              counts.capsRaised += 1;
            }
          } else {
            const bought = buyConsumable(G, state, pickId(consumableIds, "fantome"));
            if (bought.ok) {
              state = bought.state;
              counts.bought += 1;
            }
          }
        } else if (roll < 0.42) {
          const missionId = pickId(missionIds, "fantome");
          const declined = declineMission(G, state, missionId, pickOption(missionId) ?? "zzz", now);
          if (declined.ok) {
            state = declined.state;
            counts.declined += 1;
          }
        } else if (roll < 0.62) {
          const id = state.missions.length > 0 && rng() < 0.9 ? pick(state.missions).id : "i999";
          const collected = collectMission(G, state, id, now);
          state = collected.state;
          if (collected.result) {
            counts.collected += 1;
            counts.disbanded += collected.result.troops.filter((t) => t.disbanded).length;
            if (collected.result.heroes.some((h) => isHeroWounded(G, state, h.heroId, now))) counts.wounded += 1;
          }
        } else if (roll < 0.7) {
          state =
            rng() < 0.7
              ? equipItem(G, state, pickId(heroIds, "personne"), pickId(itemIds, "fantome"))
              : unequipSlot(state, pickId(heroIds, "personne"), pick(EQUIPMENT_SLOTS));
        } else if (roll < 0.86) {
          now += Math.floor(rng() * 40_000);
        } else if (roll < 0.93) {
          now -= Math.floor(rng() * 2 * 86_400_000);
          counts.jumpsBack += 1;
        } else {
          const loaded = loadSave(G, serializeSave(state, lastSeen), lastSeen);
          expect(loaded.origin).toBe("v4");
          expect(loaded.repairs).toEqual([]);
          expect(loaded.state).toEqual(state);
          state = loaded.state;
          counts.reloads += 1;
        }

        // Le store observe l'heure après chaque action : recalage puis avancement.
        state = tickMissions(reconcileClock(state, lastSeen, now), now);
        lastSeen = now;

        const problems = checkInvariants(G, state);
        if (problems.length > 0) throw new Error(`graine ${seed}, étape ${step} : ${problems.join(" ; ")}`);
        for (const m of state.missions) {
          if (m.status !== "in_progress") continue;
          // jamais « lancée dans le futur », jamais plus d'attente que la durée de la mission
          expect(m.startTime).toBeLessThanOrEqual(now);
          expect(m.endTime - now).toBeLessThanOrEqual(missionDurationMs(effectiveMission(G.missions[m.missionId], m.optionId)));
        }
        // jamais de héros blessé au-delà du repos prévu, quels que soient les sauts d'horloge
        for (const heroId of Object.keys(state.heroes)) {
          if (!isHeroBusy(state, heroId)) expect(heroReadyAt(G, state, heroId) - now).toBeLessThanOrEqual(longestRest);
        }
      }

      // Fin de partie : en attendant la plus longue durée, tout devient prêt, tout se collecte, tout le monde est libre.
      now += longest;
      state = tickMissions(reconcileClock(state, lastSeen, now), now);
      lastSeen = now;
      expect(state.missions.every((m) => m.status === "ready")).toBe(true);
      for (const m of [...state.missions]) state = collectMission(G, state, m.id, now).state;
      expect(state.missions).toEqual([]);
      expect(Object.keys(state.heroes).some((id) => isHeroBusy(state, id))).toBe(false);
      expect(state.troops.some((t) => isTroopBusy(state, t.id))).toBe(false);
      expect(checkInvariants(G, state)).toEqual([]);
      // ... et après le plus long repos, plus personne n'est blessé.
      now += longestRest;
      state = tickMissions(reconcileClock(state, lastSeen, now), now);
      expect(Object.keys(state.heroes).some((id) => isHeroWounded(G, state, id, now))).toBe(false);
      if ((state.stats.h1?.successes ?? 0) > 0) counts.storyDone += 1;
    }

    if (process.env.LMD_PRINT_COUNTS) console.log(JSON.stringify(counts));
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
    expect(counts.joined).toBeGreaterThan(MIN.joined);
    expect(counts.lost).toBeGreaterThan(MIN.lost);
    expect(counts.cheated).toBe(60);
    expect(counts.replayed).toBeGreaterThan(MIN.replayed);
    expect(counts.drunk).toBeGreaterThan(MIN.drunk);
    expect(counts.promoted).toBeGreaterThan(MIN.promoted);
    expect(counts.sworn).toBeGreaterThan(MIN.sworn);
  });
});

/** Seuils planchers (environ la moitié des valeurs observées) : ils échouent si une branche n'est plus exercée. */
const MIN = {
  launched: 1300, refused: 5000, declined: 39, collected: 1100, jumpsBack: 1500, reloads: 1500, storyDone: 70, parallel: 280,
  teams: 450, recruited: 230, merged: 4, capsRaised: 32, bought: 270, disbanded: 9, wounded: 95, joined: 11, lost: 3, replayed: 27,
  drunk: 36, promoted: 60, sworn: 12,
};
