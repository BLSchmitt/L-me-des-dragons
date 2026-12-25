// Blessures et potions, sur le CONTENU D'ESSAI : h_a a 20 points de vie, en regagne 10 par minute (1 toutes les
// 6 s) et repart à partir de 8. po_petite : 10 points en 60 s ; po_grande : 20 points en 100 s ; co_cuir : blessures ÷ 2.
// Une potion s'arrête quand la vie est pleine : à 0 point, po_petite finit pile au bout de sa minute.
// Dans la SAGA, une réussite coûte 10 % de la vie, un échec 25 %.
import { FIXTURE, newTeam, withRules } from "./__fixtures__/content";
import { SAGA, swornTeam } from "./__fixtures__/saga";
import { reconcileClock } from "./clock";
import { heroLossFactor } from "./consumables";
import { checkStart, collectMission, eligibleHeroes, startMission, teamBreakdown, tickMissions } from "./missions";
import { healingUntil, heroHealth, heroHp, heroHpLoss, heroReadyAt, isHeroWounded } from "./progression";
import { checkHeal, drinkPotion, isPotion, potions, remedyFor } from "./remedies";
import { GameContent, GameState, HeroState } from "./types";
import { checkInvariants } from "./validate";

const C = FIXTURE;
const T0 = 1_800_000_000_000;
const MIN = 60_000;

/** Équipe où h_a a ces points de vie à T0, avec des potions en stock. */
function hurt(hp: number, over: Partial<GameState> = {}, content: GameContent = C): GameState {
  const state = newTeam(content);
  return { ...state, consumables: { po_petite: 3, po_grande: 1 }, ...over, heroes: { ...state.heroes, h_a: { ...state.heroes.h_a, hp, hpAt: T0 } } };
}
function drink(state: GameState, potion = "po_petite", now = T0, content: GameContent = C): GameState {
  const r = drinkPotion(content, state, "h_a", potion, now);
  if (!r.ok) throw new Error(`potion refusée : ${r.error}`);
  expect(checkInvariants(content, r.state)).toEqual([]);
  return r.state;
}
const hp = (state: GameState, now: number, content: GameContent = C) => heroHp(content, state, "h_a", now);

describe("état d'un héros", () => {
  it("intact dès 75 %, rayé dès 50 %, brisé dès 25 %, grave en dessous", () => {
    const health = (n: number) => heroHealth(C, hurt(n), "h_a", T0);
    expect([20, 15, 14, 10, 9, 5, 4, 0].map(health)).toEqual(["intact", "intact", "raye", "raye", "brise", "brise", "grave", "grave"]);
    expect(heroHealth(C, hurt(4), "h_a", T0 + 2 * MIN)).toBe("intact"); // il récupère
    expect(heroHealth(C, hurt(4), "personne", T0)).toBe("intact");
  });
});

describe("ce que coûte une mission", () => {
  it("réussite : une petite part de la vie ; échec : une grosse, et toujours au moins 1", () => {
    const losses = (success: boolean, factor?: number) => ["h_a", "h_b", "h_c"].map((id) => heroHpLoss(SAGA, id, success, factor));
    expect(losses(true)).toEqual([2, 1, 2]); // 10 % de 20, 10 et 16, arrondis au-dessus
    expect(losses(false)).toEqual([5, 3, 4]);
    expect(losses(true, 0)).toEqual([0, 0, 0]);
    expect(losses(false, 0)).toEqual([1, 1, 1]);
    expect(losses(true, NaN)).toEqual(losses(true)); // facteur illisible : ignoré
    expect(heroHpLoss(SAGA, "personne", false)).toBe(0);
  });

  /** Joue c_approches avec h_a (et ces consommables), et rend ce qu'il a perdu, avec ce que l'écran annonçait. */
  function play(optionId: string, success: boolean, consumableIds: string[] = [], startHp = 20) {
    const base = swornTeam(["ciel"]);
    const state: GameState = { ...base, consumables: { co_cuir: 1 }, heroes: { ...base.heroes, h_a: { ...base.heroes.h_a, hp: startHp, hpAt: T0 } } };
    const party = { heroIds: ["h_a"], consumableIds };
    const [risk] = teamBreakdown(SAGA, state, "c_approches", party, optionId, T0).hpRisk;
    const started = startMission(SAGA, state, "c_approches", party, optionId, T0, () => (success ? 0 : 0.999));
    if (!started.ok) throw new Error(started.error);
    const end = started.instance.endTime;
    const { state: next, result } = collectMission(SAGA, tickMissions(started.state, end), "i1", end);
    expect(checkInvariants(SAGA, next)).toEqual([]);
    const { hpLost, hpAfter } = result!.heroes[0];
    expect([risk.heroId, success ? risk.onSuccess : risk.onFailure]).toEqual(["h_a", hpLost]); // ce qui est annoncé est ce qui arrive
    expect([next.heroes.h_a.hp, next.heroes.h_a.hpAt]).toEqual([startHp - hpLost, end]);
    expect(hpAfter).toBe(startHp - hpLost);
    return hpLost;
  }

  it("l'approche et les consommables y changent quelque chose, à la réussite comme à l'échec", () => {
    expect([play("front", true), play("front", false)]).toEqual([2, 5]);
    expect([play("nuit", true), play("nuit", false)]).toEqual([1, 3]); // approche prudente : la moitié
    expect([play("foudre", true), play("foudre", false)]).toEqual([6, 15]); // approche dangereuse : le triple
    expect([play("foudre", true, ["co_cuir"]), play("foudre", false, ["co_cuir"])]).toEqual([3, 8]);
    expect(heroLossFactor(SAGA, ["co_cuir"])).toBe(0.5);
    expect(heroLossFactor(SAGA, ["co_force", "po_petite"])).toBe(1);
  });

  it("jamais plus que ce qui lui reste", () => {
    expect(play("foudre", false, [], 8)).toBe(8);
  });

  it("chaque héros de l'équipe est annoncé, une fois ; rien pour un inconnu", () => {
    const view = teamBreakdown(SAGA, newTeam(SAGA), "c_equipe", { heroIds: ["h_a", "h_b", "h_a", "personne"] }, null, T0);
    expect(view.hpRisk).toEqual([{ heroId: "h_a", onSuccess: 2, onFailure: 5 }, { heroId: "h_b", onSuccess: 1, onFailure: 3 }]);
    expect(teamBreakdown(SAGA, newTeam(SAGA), "fantome", "h_a", null, T0).hpRisk).toEqual([]);
  });
});

describe("boire une potion", () => {
  it("ce qui est une potion", () => {
    expect(potions(C).map((p) => p.id)).toEqual(["po_petite", "po_grande"]);
    expect([isPotion(C.consumables.po_petite), isPotion(C.consumables.co_force), isPotion(undefined)]).toEqual([true, false, false]);
  });

  it("rend sa part de vie peu à peu, en plus de la récupération ; la potion sort du stock", () => {
    const state = drink(hurt(0));
    expect(state.consumables).toEqual({ po_petite: 2, po_grande: 1 });
    expect(state.heroes.h_a.remedy).toEqual({ consumableId: "po_petite", hp: 10, from: T0, to: T0 + MIN });
    expect(hp(state, T0)).toBe(0);
    expect(hp(state, T0 + MIN / 2)).toBe(5 + 5); // moitié de la potion, et 30 s de repos
    expect(hp(state, T0 + MIN)).toBe(10 + 10);
    expect(healingUntil(state, "h_a", T0 + MIN - 1)).toBe(T0 + MIN);
    expect(healingUntil(state, "h_a", T0 + MIN)).toBeNull();
    expect(healingUntil(state, "h_b", T0)).toBeNull();
  });

  it("propriété : la vie ne baisse jamais pendant une potion, ne dépasse jamais le maximum, et n'est jamais NaN", () => {
    for (const potion of ["po_petite", "po_grande"]) {
      for (const start of [0, 1, 7, 13, 19]) {
        const state = drink(hurt(start), potion);
        let before = 0;
        for (let now = T0 - 5000; now < T0 + 3 * MIN; now += 333) {
          const points = hp(state, now);
          expect(Number.isInteger(points)).toBe(true);
          expect(points).toBeGreaterThanOrEqual(before);
          expect(points).toBeLessThanOrEqual(20);
          before = points;
        }
        expect(before).toBe(20);
      }
    }
  });

  it("propriété : une potion ne rend jamais moins de vie que le simple repos", () => {
    const state = hurt(0);
    const healed = drink(state);
    for (let now = T0; now < T0 + 3 * MIN; now += 1000) expect(hp(healed, now)).toBeGreaterThanOrEqual(hp(state, now));
  });

  it("il ne part pas tant qu'elle agit, même s'il va déjà assez bien ; il est prêt quand elle a fini", () => {
    const state = drink(hurt(12)); // 4 points de la potion et 4 de repos : guéri en 24 s
    const party = { heroIds: ["h_a", "h_b"] };
    const end = T0 + 24_000;
    expect(isHeroWounded(C, state, "h_a", T0)).toBe(false);
    expect(checkStart(C, state, "c_equipe", party, null, end - 1)).toBe("hero_healing");
    expect(eligibleHeroes(C, state, "c_equipe", end - 1)).toEqual(["h_b", "h_c"]);
    expect(heroReadyAt(C, state, "h_a")).toBe(end);
    expect(checkStart(C, state, "c_equipe", party, null, end)).toBeNull();
    expect(eligibleHeroes(C, state, "c_equipe", end)).toEqual(["h_a", "h_b", "h_c"]);
  });

  it("propriété : elle s'arrête à l'instant où la vie est pleine, donc jamais après le repos seul ; l'effet annoncé est l'effet reçu", () => {
    const longer = withRules({ heroHpRegenPerMinute: 0.05 });
    const faster = withRules({ heroHpRegenPerMinute: 5 }); // le repos va plus vite que la potion
    for (const content of [C, longer, faster]) {
      for (const potion of ["po_petite", "po_grande"]) {
        for (let start = 0; start < 20; start += 1) {
          const state = hurt(start, {}, content);
          const promised = remedyFor(content, state, "h_a", potion, T0)!;
          const drunk = drink(state, potion, T0, content);
          expect(drunk.heroes.h_a.remedy).toEqual(promised);
          const whole = potion === "po_petite" ? { hp: 10, ms: MIN } : { hp: 20, ms: 100_000 };
          const end = healingUntil(drunk, "h_a", T0)!;
          expect(end - T0).toBeLessThanOrEqual(whole.ms);
          expect(promised.hp).toBeLessThanOrEqual(whole.hp);
          expect(hp(drunk, end - 1, content)).toBeLessThan(20); // guéri, il n'est plus retenu
          if (end - T0 < whole.ms) expect(hp(drunk, end, content)).toBe(20);
          else expect(promised.hp).toBe(whole.hp);
          expect(hp(state, end - 1, content)).toBeLessThan(20); // sans potion, il ne serait pas guéri plus tôt
        }
      }
    }
  });

  it("remedyFor : la dose entière à qui n'est pas blessé ; null pour un inconnu ou autre chose qu'une potion", () => {
    expect(remedyFor(C, hurt(20), "h_a", "po_petite", T0)).toEqual({ consumableId: "po_petite", hp: 10, from: T0, to: T0 + MIN });
    expect(remedyFor(C, hurt(2), "h_a", "co_force", T0)).toBeNull();
    expect(remedyFor(C, hurt(2), "personne", "po_petite", T0)).toBeNull();
  });

  it("heroReadyAt : si la potion n'a pas suffi, le repos fait le reste", () => {
    const slow = withRules({ heroHpRegenPerMinute: 0.05 }); // 1 point par minute
    slow.consumables = { ...slow.consumables, po_petite: { ...slow.consumables.po_petite, effect: { type: "heal", share: 0.1, seconds: 60 } } };
    const state = drink(hurt(2, {}, slow), "po_petite", T0, slow); // 2 + 2 de la potion : il en manque 4
    const ready = heroReadyAt(slow, state, "h_a");
    expect(ready).toBe(T0 + 4 * MIN);
    expect([isHeroWounded(slow, state, "h_a", ready - 1), isHeroWounded(slow, state, "h_a", ready)]).toEqual([true, false]);
  });

  it("après la mission suivante, la potion finie est comptée une fois pour toutes, et oubliée", () => {
    const state = drink(hurt(2));
    const started = startMission(C, state, "c_simple", "h_a", null, T0 + MIN, () => 0);
    if (!started.ok) throw new Error(started.error);
    const hero: HeroState = started.state.heroes.h_a;
    expect(hero).toMatchObject({ hp: 20, hpAt: started.instance.endTime });
    expect("remedy" in hero).toBe(false);
    expect(checkInvariants(C, started.state)).toEqual([]);
  });

  it("une seconde potion après la première : rien n'est perdu", () => {
    const slow = withRules({ heroHpRegenPerMinute: 0.05 });
    const first = drink(hurt(0, {}, slow), "po_petite", T0, slow);
    const second = drink(first, "po_petite", T0 + MIN, slow);
    expect(hp(second, T0 + MIN, slow)).toBe(11); // 10 + 1 de repos
    expect(hp(second, T0 + 2 * MIN, slow)).toBe(20);
  });

  it("refusée : toutes les raisons, sans rien consommer", () => {
    const state = hurt(5);
    const why = (s: GameState, heroId = "h_a", potion = "po_petite", now = T0) => {
      const error = checkHeal(C, s, heroId, potion, now);
      const tried = drinkPotion(C, s, heroId, potion, now);
      expect(tried.ok ? null : tried.error).toBe(error);
      return error;
    };
    expect(why(state)).toBeNull();
    expect(why(state, "personne")).toBe("unknown_hero");
    expect(why(state, "h_d")).toBe("unknown_hero"); // pas dans l'équipe
    expect(why(state, "h_a", "co_force")).toBe("unknown_potion");
    expect(why(state, "h_a", "fantome")).toBe("unknown_potion");
    expect(why(state, "h_b")).toBe("full_health");
    expect(why(drink(state), "h_a", "po_grande", T0 + 1000)).toBe("already_healing");
    expect(why({ ...state, consumables: {} })).toBe("potion_missing");
    expect(why({ ...hurt(20), consumables: {} })).toBe("full_health"); // il ne manque pas QUE la potion
    const away = startMission(C, hurt(15), "c_simple", "h_a", null, T0, () => 0);
    if (!away.ok) throw new Error(away.error);
    expect(why(away.state)).toBe("hero_busy");
    for (const bad of [null, "__proto__", 42, {}] as unknown as string[]) expect(why(state, bad, bad)).toBe("unknown_hero");
  });

  it("une potion ne s'emporte pas en mission, même en stock", () => {
    const party = { heroIds: ["h_a"], consumableIds: ["po_petite"] };
    expect(checkStart(C, hurt(20), "c_equipe", party, null, T0)).toBe("not_for_mission");
    expect(checkStart(C, hurt(20, { consumables: {} }), "c_equipe", party, null, T0)).toBe("not_for_mission");
    expect(startMission(C, hurt(20), "c_equipe", party, null, T0, () => 0)).toEqual({ ok: false, error: "not_for_mission" });
  });
});

describe("horloge", () => {
  it("C10 — recul : la potion garde le temps qui lui restait, sans vie perdue ni gagnée", () => {
    const state = drink(hurt(0));
    const lastSeen = T0 + 20_000;
    for (const back of [MIN, 24 * 60 * MIN]) {
      const now = lastSeen - back;
      const next = reconcileClock(state, lastSeen, now);
      expect(healingUntil(next, "h_a", now)! - now).toBe(40_000);
      expect(hp(next, now)).toBe(hp(state, lastSeen));
      expect(reconcileClock(next, now, now)).toBe(next); // déjà recalé
    }
  });

  it("C10 — jamais bue « dans le futur », même sans dernière heure connue", () => {
    const state = drink(hurt(0));
    const next = reconcileClock(state, null, T0 - MIN);
    expect(next.heroes.h_a.remedy).toMatchObject({ from: T0 - MIN, to: T0 });
    expect(heroReadyAt(C, next, "h_a")).toBe(T0);
  });

  it("avance de l'horloge : la potion a fini d'agir, rien d'autre ne change", () => {
    const state = drink(hurt(2));
    expect(reconcileClock(state, T0, T0 + 5 * MIN)).toBe(state);
    expect(checkStart(C, state, "c_simple", "h_a", null, T0 + 5 * MIN)).toBeNull();
  });
});
