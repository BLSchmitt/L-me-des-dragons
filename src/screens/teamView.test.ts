// L'équipe d'une mission, sur le contenu d'essai des écrans (./__fixtures__/storyContent), élargi ici d'une
// mission à plusieurs places. Le contenu réel ne sert qu'à ce qui doit tenir quel qu'il soit.
import { content as realContent } from "../data";
import {
  CHEAT_FLAG,
  demandOf,
  drinkPotion,
  effectiveMission,
  estimateChance,
  formatDuration,
  heroPower,
  newGame,
  optionsFor,
  recruitTroop,
  startMission,
  teamBreakdown,
} from "../game/engine";
import type { FullParty, GameContent, GameState, MissionDef } from "../game/engine";
import { STORY_FIXTURE, storyStart, storySworn, storyTeam } from "./__fixtures__/storyContent";
import {
  EMPTY_PARTY,
  acceptsMember,
  addMember,
  addRefusedText,
  answeredTraits,
  answersMission,
  approachViews,
  asMember,
  consumableEffectText,
  emblemOf,
  emptyReserveText,
  initialParty,
  launchFxOf,
  launchLabel,
  lossLabel,
  missionFacts,
  offeredFamilies,
  partyLabel,
  placeMember,
  powerLines,
  removeMember,
  reserveTokens,
  riskViews,
  shortName,
  slotsOpen,
  stillReady,
  teamLaunchToast,
  teamSummary,
  tokenOf,
  unitsLabel,
  worstRisk,
  woundLabel,
} from "./teamView";
import type { Member } from "./teamView";

const NBSP = "\u00A0";
const NOW = 1_000_000;
const CHEST_LABEL = { vert: "Coffre vert", bleu: "Coffre bleu", violet: "Coffre violet", or: "Coffre d'or" };

/** « Le premier contrat », à deux héros, deux bataillons et deux consommables : Force, ou Agilité en douceur. */
const camp: MissionDef = { ...STORY_FIXTURE.missions.c_premier, heroSlots: 2, troopSlots: 2, consumableSlots: 2, traits: ["nombreux"] };
const C: GameContent = { ...STORY_FIXTURE, missions: { ...STORY_FIXTURE.missions, c_premier: camp } };
const softly = effectiveMission(camp, "doux");

const hero = (id: string): Member => ({ family: "hero", id });
const troop = (id: string): Member => ({ family: "troop", id });
const party = (over: Partial<FullParty>): FullParty => ({ ...EMPTY_PARTY, ...over });

/** Les trois héros, 100 pièces, un bataillon d'épées « t1 » et deux huiles. */
function richGame(): GameState {
  const recruited = recruitTroop(C, { ...storyTeam(C), gold: 100, consumables: { huile_essai: 2 } }, "t_epees");
  if (!recruited.ok) throw new Error(recruited.error);
  return recruited.state;
}

function wounded(state: GameState, heroId: string, hp: number): GameState {
  return { ...state, heroes: { ...state.heroes, [heroId]: { ...state.heroes[heroId], hp, hpAt: NOW } } };
}

describe("charge du glisser-déposer", () => {
  test("seul un jeton bien formé est reconnu", () => {
    expect(asMember({ family: "hero", id: "h_a" })).toEqual(hero("h_a"));
    for (const bad of [null, undefined, "h_a", 3, {}, { family: "hero" }, { family: "dragon", id: "x" }]) {
      expect(asMember(bad)).toBeNull();
    }
  });
});

describe("poser, déplacer, retirer", () => {
  test("un appui pose dans la première place libre, puis plus rien quand c'est plein", () => {
    const one = addMember(camp, EMPTY_PARTY, hero("h_a"));
    const two = addMember(camp, one, hero("h_b"));
    expect(two.heroIds).toEqual(["h_a", "h_b"]);
    expect(addMember(camp, two, hero("h_c"))).toBe(two);
    expect(addMember(camp, two, hero("h_a"))).toBe(two);
  });

  test("déposer sur une place occupée remplace ; déposer un membre de l'équipe échange", () => {
    const two = party({ heroIds: ["h_a", "h_b"] });
    expect(placeMember(camp, two, hero("h_c"), 0).heroIds).toEqual(["h_c", "h_b"]);
    expect(placeMember(camp, two, hero("h_b"), 0).heroIds).toEqual(["h_b", "h_a"]);
    expect(placeMember(camp, two, hero("h_a"), 0)).toBe(two);
  });

  test("une place hors de la mission ne fait rien", () => {
    expect(placeMember(camp, EMPTY_PARTY, hero("h_a"), 2)).toBe(EMPTY_PARTY);
    expect(placeMember(camp, EMPTY_PARTY, hero("h_a"), -1)).toBe(EMPTY_PARTY);
  });

  test("pas de bataillon sans héros ; retirer le dernier héros renvoie les bataillons", () => {
    expect(slotsOpen(EMPTY_PARTY, "troop")).toBe(false);
    expect(addMember(camp, EMPTY_PARTY, troop("t1"))).toBe(EMPTY_PARTY);
    const both = addMember(camp, party({ heroIds: ["h_a", "h_c"] }), troop("t1"));
    expect(both.troopIds).toEqual(["t1"]);
    const one = removeMember(both, hero("h_a"));
    expect(one).toEqual(party({ heroIds: ["h_c"], troopIds: ["t1"] }));
    expect(removeMember(one, hero("h_c"))).toEqual(EMPTY_PARTY);
    expect(removeMember(one, hero("h_a"))).toBe(one);
  });

  test("équipe à l'ouverture : le héros imposé, ou le seul de l'équipe, s'il peut partir ; sinon vide", () => {
    const imposed = { ...camp, requiredHeroId: "h_b" };
    const team = storyTeam(C);
    expect(initialParty(C, team, camp, NOW)).toEqual(EMPTY_PARTY);
    expect(initialParty(C, team, imposed, NOW).heroIds).toEqual(["h_b"]);
    expect(initialParty(C, wounded(team, "h_b", 1), imposed, NOW)).toEqual(EMPTY_PARTY);
    expect(initialParty(C, storyStart(C), camp, NOW).heroIds).toEqual(["h_a"]);
    expect(initialParty(C, storyStart(C), imposed, NOW)).toEqual(EMPTY_PARTY);
  });
});

describe("équipe gardée pendant qu'on regarde ailleurs", () => {
  test("tout le monde est encore là : la même équipe ; un blessé ou une huile bue en sort", () => {
    const state = richGame();
    const all = party({ heroIds: ["h_a", "h_c"], troopIds: ["t1"], consumableIds: ["huile_essai"] });
    expect(stillReady(C, state, camp, all, NOW)).toBe(all);
    expect(stillReady(C, wounded(state, "h_a", 1), camp, all, NOW)).toEqual({ ...all, heroIds: ["h_c"] });
    expect(stillReady(C, { ...state, consumables: {} }, camp, all, NOW)).toEqual({ ...all, consumableIds: [] });
    expect(stillReady(C, wounded(state, "h_a", 1), camp, party({ heroIds: ["h_a"], troopIds: ["t1"] }), NOW)).toEqual(EMPTY_PARTY);
  });
});

describe("réserve", () => {
  test("l'équipe seulement, sans ce qui est déjà posé ni les consommables épuisés", () => {
    const state = richGame();
    const reserve = reserveTokens(C, state, camp, party({ heroIds: ["h_a"] }), NOW);
    expect(reserve.hero.map((v) => v.member.id)).toEqual(["h_c", "h_b"]);
    expect(reserve.troop.map((v) => v.name)).toEqual([`10${NBSP}épées`]);
    expect(reserve.consumable.map((v) => [v.member.id, v.badge, v.power])).toEqual([["huile_essai", "×2", null]]);
    expect(reserveTokens(C, { ...state, consumables: { huile_essai: 0 } }, camp, EMPTY_PARTY, NOW).consumable).toEqual([]);
    // un héros pas encore rencontré n'est jamais proposé
    expect(reserveTokens(C, storyStart(C), camp, EMPTY_PARTY, NOW).hero.map((v) => v.member.id)).toEqual(["h_a"]);
  });

  test("la puissance des jetons est celle de la caractéristique demandée, et range la réserve", () => {
    const state = richGame();
    const powers = (mission: MissionDef) => {
      const { hero: heroes, troop: troops } = reserveTokens(C, state, mission, EMPTY_PARTY, NOW);
      return [...heroes, ...troops].map((v) => [v.member.id, v.power]);
    };
    // Force (l'arme du Héros A compte), puis Agilité avec l'approche « En douceur ».
    expect(powers(camp)).toEqual([["h_c", 20], ["h_a", 12], ["h_b", 8], ["t1", 4]]);
    expect(powers(softly)).toEqual([["h_b", 9], ["h_a", 4], ["h_c", 1], ["t1", 1]]);
    expect(tokenOf(C, state, hero("h_a"), NOW, "force")?.spoken).toContain(`12${NBSP}en Force`);
    expect(tokenOf(C, state, troop("t1"), NOW, "agilite")?.spoken).toContain(`1${NBSP}en Agilité`);
  });

  test("deux caractéristiques demandées : la puissance les compte toutes les deux, et se lit ainsi", () => {
    const state = richGame();
    const both = { ...camp, second: { stat: "agilite" as const, share: 0.5 } };
    const { hero: heroes } = reserveTokens(C, state, both, EMPTY_PARTY, NOW);
    for (const view of heroes) expect(view.power).toBe(heroPower(C, state, view.member.id, demandOf(both)));
    // moitié Force, moitié Agilité : B (8 et 9) passe devant A (12 et 4)
    expect(heroes.map((v) => v.member.id)).toEqual(["h_c", "h_b", "h_a"]);
    expect(tokenOf(C, state, hero("h_b"), NOW, demandOf(both))?.spoken).toContain(`${NBSP}en Force et Agilité`);
  });

  test("héros et bataillons montrent leur portrait, un vétéran compris ; un consommable garde son emblème", () => {
    const state = richGame();
    expect(tokenOf(C, state, hero("h_b"), NOW, "force")?.portrait).toEqual({ heroId: "h_b" });
    expect(tokenOf(C, state, troop("t1"), NOW, "force")?.portrait).toEqual({ typeId: "t_epees" });
    expect(tokenOf(C, state, { family: "consumable", id: "huile_essai" }, NOW, "force")?.portrait).toBeUndefined();
  });

  test("une potion se boit au camp : jamais dans la réserve, jamais acceptée ; un baume, si", () => {
    const state: GameState = { ...richGame(), consumables: { huile_essai: 1, baume_essai: 1, potion_essai: 3 } };
    expect(reserveTokens(C, state, camp, EMPTY_PARTY, NOW).consumable.map((v) => v.member.id).sort()).toEqual(["baume_essai", "huile_essai"]);
    const accepts = (id: string) => acceptsMember(C, state, camp, EMPTY_PARTY, "consumable", { family: "consumable", id }, NOW);
    expect([accepts("baume_essai"), accepts("potion_essai")]).toEqual([true, false]);
  });

  test("un héros qui se soigne reste au camp jusqu'à la fin de la potion, même en forme", () => {
    const drunk = drinkPotion(C, { ...wounded(richGame(), "h_b", 15), consumables: { potion_essai: 1 } }, "h_b", "potion_essai", NOW);
    if (!drunk.ok) throw new Error(drunk.error);
    const { state } = drunk;
    const end = state.heroes.h_b.remedy?.to ?? 0;
    const left = formatDuration(Math.ceil((end - NOW) / 1000));
    expect(end).toBeGreaterThan(NOW);
    expect(tokenOf(C, state, hero("h_b"), NOW, "force")).toMatchObject({ available: false, rest: "healing", note: `Soins${NBSP}: ${left}`, label: left });
    expect(initialParty(C, state, { ...camp, requiredHeroId: "h_b" }, NOW)).toEqual(EMPTY_PARTY);
    expect(tokenOf(C, state, hero("h_b"), end, "force")).toMatchObject({ available: true, rest: undefined });
    const alone = party({ heroIds: ["h_b"] });
    expect(teamSummary(C, state, camp, alone, teamBreakdown(C, state, camp.id, alone, "dur", NOW), false)).toEqual({ summary: "La Héroïne B se soigne encore.", canLaunch: false });
  });

  test("un héros blessé passe en dernier, avec son temps de repos, et n'est pas accepté", () => {
    const hurt = wounded(richGame(), "h_c", 1);
    const views = reserveTokens(C, hurt, camp, EMPTY_PARTY, NOW).hero;
    expect(views.map((v) => v.member.id)).toEqual(["h_a", "h_b", "h_c"]);
    expect(views[2]).toMatchObject({ available: false, rest: "wounded", hp: { value: 1, max: 20 } });
    expect(views[2].note).toMatch(new RegExp(`^Repos${NBSP}: `));
    expect(acceptsMember(C, hurt, camp, EMPTY_PARTY, "hero", hero("h_c"), NOW)).toBe(false);
    expect(acceptsMember(C, hurt, camp, EMPTY_PARTY, "hero", hero("h_c"), NOW + 3_600_000)).toBe(true);
  });

  test("un emplacement n'accepte que sa famille, et un bataillon qu'avec un héros", () => {
    const state = richGame();
    const accepts = (p: FullParty, family: Member["family"], payload: unknown) => acceptsMember(C, state, camp, p, family, payload, NOW);
    expect(accepts(EMPTY_PARTY, "hero", hero("h_a"))).toBe(true);
    expect(accepts(EMPTY_PARTY, "hero", hero("h_d"))).toBe(false); // pas dans l'équipe
    expect(accepts(EMPTY_PARTY, "consumable", hero("h_a"))).toBe(false);
    expect(accepts(EMPTY_PARTY, "troop", troop("t1"))).toBe(false);
    expect(accepts(party({ heroIds: ["h_a"] }), "troop", troop("t1"))).toBe(true);
    expect(accepts(party({ heroIds: ["h_a"] }), "troop", troop("t99"))).toBe(false);
    expect(accepts(EMPTY_PARTY, "hero", "n'importe quoi")).toBe(false);
  });

  test("chaque type de bataillon et chaque consommable du jeu a son propre emblème", () => {
    const troopEmblems = Object.keys(realContent.troopTypes).map((id) => emblemOf(troop(id)));
    const items = Object.keys(realContent.consumables).map((id) => emblemOf({ family: "consumable", id }));
    expect(new Set([...troopEmblems, ...items]).size).toBe(troopEmblems.length + items.length);
  });

  test("un membre disparu n'a pas de jeton", () => {
    expect(tokenOf(C, storyStart(C), troop("t1"), NOW, "force")).toBeNull();
    expect(tokenOf(C, storyStart(C), hero("inconnu"), NOW, "force")).toBeNull();
    expect(tokenOf(C, storyStart(C), hero("h_b"), NOW, "force")).toBeNull();
  });
});

describe("approches : tout se compare d'un coup d'œil", () => {
  const views = (state: GameState, p: FullParty, scale?: number) => approachViews(C, state, camp, p, CHEST_LABEL, scale);

  test("demande, durée, coffre et blessures de chacune, sans équipe ; le refus n'en est pas une", () => {
    expect(views(storyTeam(C), EMPTY_PARTY).map(({ spoken: _spoken, ...view }) => view)).toEqual([
      { id: "dur", label: "À la dure", demand: [{ stat: "force", share: 1 }], chance: null, band: null, durationMs: 15_000, chest: "bleu", wounds: 1, path: null },
      { id: "doux", label: "En douceur", demand: [{ stat: "agilite", share: 1 }], chance: null, band: null, durationMs: 60_000, chest: "bleu", wounds: 1, path: null },
    ]);
  });

  test("la chance est celle de l'équipe posée, approche par approche : c'est le moteur qui la donne", () => {
    const state = storyTeam(C);
    for (const heroId of ["h_b", "h_c"]) {
      const p = party({ heroIds: [heroId] });
      for (const view of views(state, p)) expect(view.chance).toBe(estimateChance(C, state, camp.id, p, view.id));
    }
    const [hard, soft] = views(state, party({ heroIds: ["h_b"] }));
    expect(soft.chance!).toBeGreaterThan(hard.chance!); // 9 en Agilité, 8 en Force
    const [front, side] = views(state, party({ heroIds: ["h_c"] }));
    expect(front.chance!).toBeGreaterThan(side.chance!); // 20 en Force, 1 en Agilité
  });

  test("durée affichée : celle du lancement, réglage « plus courtes » compris", () => {
    const p = party({ heroIds: ["h_a"] });
    for (const scale of [1, 0.1]) {
      for (const view of views(storyTeam(C), p, scale)) {
        const started = startMission(C, storyTeam(C), camp.id, p, view.id, NOW, () => 0, scale);
        if (!started.ok) throw new Error(started.error);
        expect(view.durationMs).toBe(started.instance.endTime - NOW);
      }
    }
  });

  test("phrase lue", () => {
    const [hard] = views(storyTeam(C), EMPTY_PARTY);
    expect(hard.spoken).toBe(`À la dure. demande${NBSP}: Force. 15${NBSP}secondes. Coffre bleu. Plus risqué, plus court`);
    expect(views(storyTeam(C), party({ heroIds: ["h_a"] }))[1].spoken).toMatch(new RegExp(`\\d+${NBSP}% de réussite`));
  });
});

describe("l'approche change la mission", () => {
  const last = C.missions.h_trois;
  const crew = party({ heroIds: ["h_a", "h_b"] });
  const views = (state: GameState) => approachViews(C, state, last, crew, CHEST_LABEL);

  test("plus prudente : plus d'Agilité et moins de Force, plus longue, moins de blessures", () => {
    const [front, shadow] = views(storySworn("roc"));
    expect(front).toMatchObject({ id: "front", demand: [{ stat: "force", share: 0.7 }, { stat: "agilite", share: 0.3 }], durationMs: 60_000, wounds: 1.3 });
    expect(shadow).toMatchObject({ id: "ombre", demand: [{ stat: "agilite", share: 0.7 }, { stat: "force", share: 0.3 }], durationMs: 120_000, wounds: 0.5 });
    expect(shadow.spoken).toContain(`demande${NBSP}: Agilité 70${NBSP}% et Force 30${NBSP}%`);
    expect(shadow.spoken).toContain("blessures ×½");
  });

  test("une approche de voie : cachée à qui ne la suit pas, marquée pour les autres", () => {
    expect(views(storySworn("roc")).map((view) => view.id)).toEqual(["front", "ombre"]);
    const all = views(storySworn("vent"));
    expect(all.map((view) => [view.id, view.path?.heroId])).toEqual([["front", undefined], ["ombre", undefined], ["souffle", "h_a"]]);
    const name = C.heroes.h_a.paths!.find((path) => path.id === "voie_vent")!.name;
    expect(all[2].path).toEqual({ heroId: "h_a", name, stat: "magie" });
    expect(all[2].spoken).toContain(`ouverte par «${NBSP}${name}${NBSP}»`);
  });

  test("la même équipe pèse autrement : les jetons suivent l'approche", () => {
    const state = storySworn("vent");
    const power = (optionId: string) => tokenOf(C, state, hero("h_a"), NOW, demandOf(effectiveMission(last, optionId)))!.power;
    for (const id of ["front", "ombre", "souffle"]) {
      expect(power(id)).toBe(heroPower(C, state, "h_a", demandOf(effectiveMission(last, id))));
    }
    expect(power("front")).toBeGreaterThan(power("ombre")!);
  });
});

describe("blessures attendues", () => {
  const last = C.missions.h_trois;
  const crew = party({ heroIds: ["h_a", "h_b"] });
  const risks = (state: GameState, optionId: string, consumableIds: string[] = []) =>
    riskViews(C, state, teamBreakdown(C, state, last.id, { ...crew, consumableIds }, optionId, NOW), NOW);

  test("un héros par ligne ; l'approche et le baume se voient dans le chiffre", () => {
    const state: GameState = { ...storySworn("roc"), consumables: { baume_essai: 1 } };
    const front = risks(state, "front");
    const shadow = risks(state, "ombre");
    expect(front.map((risk) => risk.heroId)).toEqual(["h_a", "h_b"]);
    for (const [i, risk] of front.entries()) {
      expect(risk.onFailure).toBeGreaterThan(risk.onSuccess);
      expect(risk.onFailure).toBeGreaterThan(shadow[i].onFailure);
      expect(risk.onFailure).toBeGreaterThan(risks(state, "front", ["baume_essai"])[i].onFailure);
    }
    expect(front[0].spoken).toBe(`risque ${front[0].onSuccess}${NBSP}points de vie en cas de réussite, ${front[0].onFailure} en cas d'échec`);
    expect(worstRisk(front)?.onFailure).toBe(Math.max(...front.map((risk) => risk.onFailure)));
    expect(worstRisk([])).toBeNull();
  });

  test("jamais plus que ce qui reste ; trop bas après un échec, il devra se reposer", () => {
    const base = storySworn("roc");
    const state = wounded(base, "h_b", 7);
    const [, weak] = risks(state, "front");
    expect(weak.hp.value).toBe(7);
    expect(weak.onFailure).toBeLessThanOrEqual(7);
    expect(weak.grounded).toBe(true);
    expect(risks(base, "ombre")[1].grounded).toBe(false);
  });

  test("chiffres courts", () => {
    expect([lossLabel(13), lossLabel(0)]).toEqual(["−13", "0"]);
    expect([0.5, 0.25, 0.75, 1.5, 1, 1.3, 0.6].map(woundLabel)).toEqual(["×½", "×¼", "×¾", "×1½", "×1", "×1,3", "×0,6"]);
  });
});

describe("ce que la fiche promet", () => {
  const facts = (optionId: string | null, mission: MissionDef = camp, consumableIds: string[] = [], scale?: number) =>
    missionFacts(C, storyTeam(C), mission, optionId, consumableIds, scale);
  const values = (optionId: string | null) => facts(optionId).rewards.map((r) => [r.key, r.value]);

  test("approche pas encore choisie, ou refus : seulement ce que toutes ont en commun", () => {
    for (const optionId of [null, "refus"]) {
      expect(facts(optionId)).toEqual({ stats: ["force", "agilite"], demand: null, durationMs: null, chests: ["bleu"], rewards: [], partial: true });
    }
    // Même XP partout, or et objet différents : l'XP seule est promise, et les coffres possibles sont tous montrés.
    const mixed: MissionDef = {
      ...camp,
      choice: { prompt: "?", options: [{ id: "a", label: "A", rewards: { gold: 60 } }, { id: "b", label: "B", rewards: { gold: 3 } }, { id: "c", label: "C", rewards: { itemReward: "arme_tour" } }] },
    };
    const shown = facts(null, mixed);
    expect(shown.rewards.map((r) => r.key)).toEqual(["xp"]);
    expect(shown).toMatchObject({ stats: ["force"], demand: [{ stat: "force", share: 1 }], durationMs: 30_000, chests: ["vert", "bleu", "or"], partial: true });
  });

  test("contenu réel : tout ce qui est promis avant le choix est tenu par chaque approche", () => {
    const state = newGame(realContent);
    for (const mission of Object.values(realContent.missions)) {
      const before = missionFacts(realContent, state, mission, null, []);
      for (const option of optionsFor(realContent, state, mission)) {
        const after = missionFacts(realContent, state, mission, option.id, []);
        expect(after.stats).toEqual(before.stats);
        expect(after.demand).toEqual(demandOf(effectiveMission(mission, option.id)));
        for (const reward of before.rewards) expect(after.rewards).toContainEqual(reward);
        expect(before.chests).toContain(after.chests[0]);
        if (before.durationMs !== null) expect(after.durationMs).toBe(before.durationMs);
      }
    }
  });

  test("approche choisie : la sienne", () => {
    expect(facts("dur")).toMatchObject({ stats: ["force", "agilite"], demand: [{ stat: "force", share: 1 }], durationMs: 15_000, chests: ["bleu"], partial: false });
    expect(values("dur")).toEqual([["gold", "+14"], ["xp", "+20"]]);
    expect(facts("doux")).toMatchObject({ demand: [{ stat: "agilite", share: 1 }], durationMs: 60_000, partial: false });
    expect(values("doux")).toEqual([["item-arme_tour", `+3${NBSP}Agilité, +1${NBSP}Force`], ["gold", "+5"], ["xp", "+25"]]);
  });

  test("sans approche, ou avec des approches toutes pareilles : rien n'est caché", () => {
    expect(facts(null, C.missions.c_gue)).toMatchObject({ stats: ["force"], demand: [{ stat: "force", share: 1 }], durationMs: 60_000, chests: ["vert"], partial: false });
    const same: MissionDef = { ...camp, choice: { prompt: "?", options: [{ id: "a", label: "A" }, { id: "b", label: "B" }] } };
    expect(facts(null, same)).toEqual(facts("a", same));
  });

  test("durée : celle du lancement, réglage « plus courtes » compris", () => {
    const p = party({ heroIds: ["h_a"] });
    for (const scale of [1, 0.1]) {
      const started = startMission(C, storyTeam(C), camp.id, p, "doux", NOW, () => 0, scale);
      if (!started.ok) throw new Error(started.error);
      expect(facts("doux", camp, [], scale).durationMs).toBe(started.instance.endTime - NOW);
    }
  });
});

describe("la réserve s'explique", () => {
  test("un appui refusé dit pourquoi", () => {
    expect(addRefusedText(EMPTY_PARTY, "troop")).toBe("Pose d'abord un héros.");
    expect(addRefusedText(party({ heroIds: ["h_a", "h_b"] }), "hero")).toBe("Plus de place.");
    expect(addRefusedText(party({ heroIds: ["h_a"], troopIds: ["t1", "t2"] }), "troop")).toBe("Plus de place.");
  });

  test("famille vide : le héros imposé part seul ; le Camp n'est proposé que si un bataillon s'y recrute", () => {
    const state = storyTeam(C);
    const text = (family: Member["family"], mission: MissionDef = camp, p: FullParty = EMPTY_PARTY, content: GameContent = C) =>
      emptyReserveText(content, state, mission, p, family);
    expect(text("hero")).toBe("Tous tes héros sont en place.");
    expect(text("hero", { ...camp, requiredHeroId: "h_c" })).toBe("Tous tes héros sont en place.");
    expect(text("hero", { ...camp, requiredHeroId: "h_c", heroSlots: 1 })).toBe("Une seule place, pour le Héros C.");
    expect(text("troop")).toBe("Aucun bataillon. Recrutes-en au Camp.");
    const closed: GameContent = { ...C, troopTypes: { t_arcs: C.troopTypes.t_arcs } };
    expect(text("troop", camp, EMPTY_PARTY, closed)).toBe("Aucun bataillon. Une mission secondaire en débloque.");
    expect(text("troop", camp, party({ heroIds: ["h_a"], troopIds: ["t1"] }))).toBe("Tout est dans l'équipe.");
    expect(text("consumable")).toBe("Rien en stock. Achètes-en au Camp.");
  });
});

describe("pied et détail de la puissance", () => {
  const summaryOf = (state: GameState, p: FullParty, optionId: string | null, mission: MissionDef = camp) =>
    teamSummary(C, state, mission, p, teamBreakdown(C, state, mission.id, p, optionId, NOW), optionId === null && mission.choice !== undefined);

  test("guide pas à pas, puis chance et durée réelles", () => {
    const state = richGame();
    expect(summaryOf(state, EMPTY_PARTY, null)).toEqual({ summary: "Choisis une approche", canLaunch: false });
    expect(summaryOf(state, EMPTY_PARTY, "doux").summary).toBe("Pose un héros");
    expect(summaryOf(state, party({ heroIds: ["h_a"] }), null).summary).toBe("Choisis une approche.");
    const ready = summaryOf(state, party({ heroIds: ["h_a"] }), "doux");
    expect(ready.canLaunch).toBe(true);
    expect(ready.summary).toMatch(new RegExp(`^Héros A · \\d+${NBSP}% de réussite · retour dans 1${NBSP}min$`));
    expect(summaryOf(state, party({ heroIds: ["h_a", "h_b"] }), "dur").summary).toContain("Héros A et son équipe");
  });

  test("mission verrouillée ou déjà réussie : la fiche s'ouvre, dit pourquoi, et ne lance rien", () => {
    const state = storyTeam(C);
    const { c_verrou: closed, c_tour: tower } = C.missions;
    const p = party({ heroIds: ["h_a"] });
    expect(summaryOf(state, p, null, closed)).toEqual({ summary: `Pour débloquer${NBSP}: réussir «${NBSP}Le contrat de la tour${NBSP}».`, canLaunch: false });
    expect(launchLabel(teamBreakdown(C, state, closed.id, p, null, NOW), summaryOf(state, p, null, closed))).toBe("Verrouillée");
    const done: GameState = { ...state, stats: { c_tour: { successes: 1, failures: 0, declines: 0 } } };
    expect(launchLabel(teamBreakdown(C, done, tower.id, p, null, NOW), summaryOf(done, p, null, tower))).toBe("Déjà réussie");
    // en mode triche, elle se relance
    const cheating: GameState = { ...done, flags: { ...done.flags, [CHEAT_FLAG]: "1" } };
    expect(summaryOf(cheating, p, null, tower).canLaunch).toBe(true);
  });

  test("chaque part de la puissance a sa ligne ; une capacité sans effet ici n'est pas montrée", () => {
    const state = richGame();
    const lines = (p: FullParty, optionId: string) => powerLines(C, teamBreakdown(C, state, camp.id, p, optionId, NOW));
    const duo = party({ heroIds: ["h_a", "h_c"], troopIds: ["t1"], consumableIds: ["huile_essai"] });
    const shown = lines(duo, "dur");
    expect(shown.filter((l) => l.kind !== "leader").map((l) => [l.label, l.detail, l.amount])).toEqual([
      ["Héros A", `Force, dont équipement +2`, "+12"],
      ["Le Héros C", "Force", "+20"],
      ["Épées d'essai", undefined, "+4"],
      ["Balayage", `Héros A · contre «${NBSP}En grand nombre${NBSP}»`, "+3"],
      ["Huile d'essai", consumableEffectText(C.consumables.huile_essai), "+2"],
    ]);
    // Deux caractéristiques demandées : la ligne d'un héros nomme les deux.
    const named = powerLines(C, teamBreakdown(C, state, camp.id, duo, "dur", NOW), demandOf({ stat: "force", second: { stat: "agilite", share: 0.3 } }));
    expect(named.find((l) => l.label === "Le Héros C")?.detail).toBe("Force et Agilité");
    // « Brise-pierre » (niveau 3) n'est pas encore acquise.
    expect(shown.map((l) => l.label)).not.toContain("Brise-pierre");
  });

  test("bonus du meneur : sa ligne nomme le héros, seulement s'il y a un bataillon à mener", () => {
    const state = richGame();
    const leader = (p: FullParty) => powerLines(C, teamBreakdown(C, state, camp.id, p, "dur", NOW)).filter((l) => l.kind === "leader");
    const [line] = leader(party({ heroIds: ["h_a", "h_c"], troopIds: ["t1"] }));
    expect(line).toMatchObject({ label: "Meneur", detail: "Le Héros C renforce les bataillons" });
    expect(line.amount).toMatch(/^\+[1-9]\d*$/);
    expect(leader(party({ heroIds: ["h_a", "h_c"] }))).toEqual([]);
  });

  test("la somme des lignes montrées est la puissance totale", () => {
    const state = richGame();
    const p = party({ heroIds: ["h_c", "h_a"], troopIds: ["t1"], consumableIds: ["huile_essai"] });
    for (const mission of Object.values(C.missions)) {
      for (const optionId of [null, ...(mission.choice?.options.map((o) => o.id) ?? [])]) {
        const breakdown = teamBreakdown(C, state, mission.id, p, optionId, NOW);
        const sum = powerLines(C, breakdown).reduce((total, line) => total + Number(line.amount ?? 0), 0);
        expect(sum).toBe(breakdown.power);
      }
    }
  });

  test("textes courts", () => {
    expect(unitsLabel("archer", 1)).toBe(`1${NBSP}archer`);
    expect(partyLabel(C, party({ heroIds: ["h_c"] }))).toBe("Le Héros C");
    expect(teamLaunchToast(C, party({ heroIds: ["h_a"] }), 21_000)).toBe(`Mission lancée — Héros A · retour dans 21${NBSP}s`);
    for (const def of Object.values(realContent.consumables)) expect(consumableEffectText(def)).toMatch(/\d/);
  });
});

test("chaque héros de départ a son effet de lancement", () => {
  expect(launchFxOf("pierre")).toBe("pluie");
  expect(launchFxOf("chamane")).toBe("foudre");
  expect(launchFxOf("prince")).toBe("lame");
  expect(launchFxOf("inconnu")).toBe("neutre");
  expect(launchFxOf(undefined)).toBe("neutre");
});

describe("réserve et bouton, version courte", () => {
  test("familles proposées : celles qui ont une place", () => {
    expect(offeredFamilies(camp)).toEqual(["hero", "troop", "consumable"]);
    expect(offeredFamilies({ ...camp, troopSlots: 0 })).toEqual(["hero", "consumable"]);
  });

  test("qui a une capacité utile ici : contre les adversaires, ou dans la caractéristique demandée", () => {
    const state = storyTeam(C);
    expect(answersMission(C, state, camp, hero("h_a"))).toBe(true);
    expect(answersMission(C, state, camp, hero("h_c"))).toBe(false);
    expect(answersMission(C, state, camp, { family: "consumable", id: "huile_essai" })).toBe(false);
    // Capacité du niveau 3 : pas au niveau 1, puis acquise.
    const golem = { ...camp, traits: ["solides"] };
    expect(answersMission(C, state, golem, hero("h_a"))).toBe(false);
    const grown: GameState = { ...state, heroes: { ...state.heroes, h_a: { ...state.heroes.h_a, level: 3 } } };
    expect(answersMission(C, grown, golem, hero("h_a"))).toBe(true);
    // « Ruse » des arcs : seulement quand l'approche demande l'Agilité.
    const archers: GameState = { ...state, troops: [{ id: "t9", typeId: "t_arcs", count: 10, level: 1, xp: 0 }] };
    expect(answersMission(C, archers, camp, troop("t9"))).toBe(false);
    expect(answersMission(C, archers, softly, troop("t9"))).toBe(true);
    // demandée en second, elle compte aussi
    expect(answersMission(C, archers, { ...camp, second: { stat: "agilite", share: 0.3 } }, troop("t9"))).toBe(true);
    const breakdown = teamBreakdown(C, state, camp.id, party({ heroIds: ["h_a"] }), "dur", 0);
    expect(answeredTraits(C, breakdown)).toEqual(["nombreux"]);
  });

  test("bouton : la durée quand on peut partir, sinon ce qu'il manque", () => {
    const breakdown = teamBreakdown(C, storyTeam(C), camp.id, party({ heroIds: ["h_a"] }), "dur", 0);
    expect(launchLabel(breakdown, { summary: "…", canLaunch: true })).toBe(`Lancer · 15${NBSP}s`);
    expect(launchLabel(breakdown, { summary: "Pose un héros", canLaunch: false })).toBe("Pose un héros");
    expect(launchLabel(breakdown, { summary: "Choisis une approche.", canLaunch: false })).toBe("Choisis une approche"); // sans point final
  });

  test("nom court sous un jeton", () => {
    expect(shortName("La Chamane")).toBe("Chamane");
    expect(shortName("Le Prince")).toBe("Prince");
    expect(shortName("Pierre")).toBe("Pierre");
    expect(shortName("Léandre")).toBe("Léandre");
  });
});

test("contenu réel : la partie neuve a de quoi remplir l'écran de chaque mission, sans exception", () => {
  const state = newGame(realContent);
  for (const mission of Object.values(realContent.missions)) {
    const p = initialParty(realContent, state, mission, NOW);
    expect(() => reserveTokens(realContent, state, mission, p, NOW)).not.toThrow();
    expect(approachViews(realContent, state, mission, p, CHEST_LABEL)).toHaveLength(optionsFor(realContent, state, mission).length);
  }
});
