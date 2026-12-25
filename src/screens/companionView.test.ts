// Choix du personnage de départ et rencontres, sur un petit contenu à elles : les règles (qui rejoint
// l'équipe, ce que l'on reçoit) sont testées avec le moteur ; ici, ce que les écrans en montrent.
import { addHero, heroStats, newGame, resolveEncounter } from "../game/engine";
import type { EncounterOptionDef, GameContent, GameState, HeroDef, HeroRole, MissionDef } from "../game/engine";
import {
  ENCOUNTER_ERROR_TEXT,
  confirmLabel,
  encounterDiscs,
  encounterView,
  outcomeSounds,
  outcomeTitle,
  receivedRewards,
  spokenStats,
  startCards,
  statDiscs,
} from "./companionView";
import type { EncounterGain, EncounterOptionView, EncounterView, ReceivedReward } from "./companionView";

const NBSP = "\u00A0";
const T0 = 1_000_000;
const ESSAI = { invente: "contenu d'essai" } as const;

function hero(id: string, name: string, role: HeroRole): HeroDef {
  return {
    id, name, role, title: "Essai", description: `Qui est ${name}.`, maxHp: 20,
    stats: { force: 5, agilite: 3, magie: 1, meneur: 0 }, growth: { force: 1, agilite: 0.5, magie: 0, meneur: 0 },
    abilities: [], startingEquipment: { weapon: "lame" }, origin: ESSAI,
  };
}

const OPTIONS: EncounterOptionDef[] = [
  { id: "fougueux", label: "Fougueux", description: "Il frappe fort.", recruits: true, bonus: { force: 2 }, resultText: "Il prend son sac." },
  { id: "rase", label: "Rusé", description: "Il voit tout.", recruits: true, bonus: { agilite: 1, meneur: 3 }, resultText: "Il sourit." },
  { id: "objet", label: "Son arme", description: "Il te laisse sa lame.", recruits: false, effects: [{ type: "giveItem", itemId: "lame" }, { type: "giveGold", amount: 40 }], resultText: "Il part." },
  { id: "lecon", label: "Une leçon", description: "Il t'apprend un coup.", recruits: false, xp: 60, resultText: "Il s'éloigne." },
];

const MISSION: MissionDef = {
  id: "auberge", kind: "contrat", level: 1, stat: "force", name: "L'auberge", description: "Essai.", durationSec: 60, difficulty: 5, xpReward: 10, goldReward: 5,
  heroSlots: 1, troopSlots: 0, consumableSlots: 0, traits: [], scene: "s", foe: "f", origin: ESSAI,
  encounter: { heroId: "champion", text: "Il attend.\n\nIl parle.", level: 3, options: OPTIONS, origin: ESSAI },
};

const content: GameContent = {
  rules: {
    leadershipPerPoint: 0.04, maxLevel: 5, xpPerLevel: 100, failureXpDivisor: 2, minChance: 0.05, maxChance: 0.95, startingGold: 10,
    heroHpLossOnFailure: 0.4, heroHpLossOnSuccess: 0.1, troopXpPerLevel: 40, troopXpRise: 20,
    troopHeroLevel: 6, veteranMinLevel: 2, veteranLegacy: 3, heroHpRegenPerMinute: 0.2, heroMinHpToStart: 0.5, troopPowerPerLevel: 1, maxTroopsTotal: 10, capUpgradeCost: 40,
    troopXpShare: 0.5, troopMaxLevel: 6, troopLossOnSuccess: 0.1, troopLossOnFailure: 0.4, troopLossReductionPerLevel: 0.1, troopLossMinFactor: 0.5,
    minBoostedDurationSec: 5, chestGold: { bleu: 12, violet: 25, or: 60 },
  },
  // « Bientôt » déclaré avant le héros jouable : l'écran de départ montre quand même le jouable d'abord.
  heroes: {
    prince: hero("prince", "Le Prince", "bientot"),
    pierre: hero("pierre", "Pierre", "depart"),
    champion: hero("champion", "Le Champion", "compagnon"),
  },
  items: { lame: { id: "lame", name: "Lame", slot: "weapon", stats: { force: 2 }, rarity: "bleu", description: "Essai.", origin: ESSAI } },
  chronicles: {},
  missions: { auberge: MISSION },
  arcs: [],
  traits: {},
  abilities: {},
  troopTypes: {},
  consumables: {},
  foes: { f: { id: "f", name: "Essai", kind: "epreuve", origin: ESSAI } },
  scenes: { s: { id: "s", name: "Essai", origin: ESSAI } },
};

function met(): GameState {
  const empty: GameState = { ...newGame(content), heroes: {}, inventory: {} };
  return { ...addHero(content, empty, "pierre", T0), stats: { auberge: { successes: 1, failures: 0, declines: 0 } } };
}

function viewOf(state: GameState): EncounterView {
  const view = encounterView(content, state, "champion");
  if (view === null) throw new Error("rencontre absente");
  return view;
}

describe("choix du personnage", () => {
  const cards = startCards(content);

  test("le jouable d'abord, puis « Bientôt » ; jamais un compagnon", () => {
    expect(cards.map((c) => [c.heroId, c.playable, c.buttonLabel])).toEqual([
      ["pierre", true, "Jouer avec Pierre"],
      ["prince", false, "Bientôt"],
    ]);
    expect(cards[1].spoken).toBe("Le Prince, Essai, bientôt");
  });

  test("les caractéristiques montrées sont celles du héros une fois en jeu, équipement compris", () => {
    const { total } = heroStats(content, met(), "pierre");
    expect(cards[0].discs.map((d) => d.value)).toEqual([total.force, total.agilite, total.magie, total.meneur]);
    expect(spokenStats(cards[0].discs)).toBe("Force 7, Agilité 3, Magie 1, Meneur 0");
  });
});

describe("ronds", () => {
  test("le bonus est compris dans la valeur, et peut changer le point fort", () => {
    const discs = statDiscs({ force: 3, agilite: 2, magie: 0, meneur: 0 }, { agilite: 4 });
    expect(discs.map((d) => [d.stat, d.value, d.bonus, d.best])).toEqual([
      ["force", 3, 0, false],
      ["agilite", 6, 4, true],
      ["magie", 0, 0, false],
      ["meneur", 0, 0, false],
    ]);
  });
});

describe("rencontre", () => {
  test("à décider : les tempéraments d'un côté, les refus de l'autre", () => {
    const view = viewOf(met());
    expect(view).toMatchObject({ name: "Le Champion", level: 3, status: "pending", chosen: null });
    expect(view.welcome.map((o) => o.id)).toEqual(["fougueux", "rase"]);
    expect(view.refuse.map((o) => o.id)).toEqual(["objet", "lecon"]);
    expect(view.welcome[1].spoken).toBe("Rusé, +3 Meneur · +1 Agilité, Il voit tout.");
  });

  test("un refus dit ce qu'il donne", () => {
    const [objet, lecon] = viewOf(met()).refuse;
    expect(objet.rewards.map((r) => [r.kind, r.label])).toEqual([["item", "Lame"], ["gold", "+40"]]);
    expect(objet.spoken).toBe(`Son arme, Lame, Arme · +2 Force, 40${NBSP}pièces d'or, Il te laisse sa lame.`);
    expect(lecon.rewards.map((r) => [r.kind, r.label])).toEqual([["xp", `+60${NBSP}XP`]]);
    expect(lecon.gains).toEqual([]);
  });

  test("les ronds annoncent exactement le compagnon que l'on aura", () => {
    const state = met();
    const view = viewOf(state);
    const decided = resolveEncounter(content, state, "champion", "rase", T0);
    if (!decided.ok) throw new Error(decided.error);
    const { total } = heroStats(content, decided.state, "champion");
    expect(encounterDiscs(view, view.welcome[1]).map((d) => d.value)).toEqual([total.force, total.agilite, total.magie, total.meneur]);
  });

  test("bouton et suite", () => {
    const view = viewOf(met());
    expect(confirmLabel(view, null)).toBe("Choisis");
    expect(confirmLabel(view, view.welcome[0])).toBe("Accueillir le Champion");
    expect(confirmLabel(view, view.refuse[0])).toBe("Refuser");
    expect(outcomeTitle(view, view.welcome[0])).toBe("Le Champion rejoint ton équipe");
    expect(outcomeTitle(view, view.refuse[0])).toBe("Le Champion s'en va");
  });

  test("décidée : le choix fait, pour de bon ; pas encore rencontré ; inconnu", () => {
    const refused = resolveEncounter(content, met(), "champion", "objet", T0);
    if (!refused.ok) throw new Error(refused.error);
    expect(viewOf(refused.state)).toMatchObject({ status: "decided", chosen: { id: "objet", resultText: "Il part." } });
    const again = resolveEncounter(content, refused.state, "champion", "fougueux", T0);
    expect(again.ok).toBe(false);
    if (!again.ok) expect(ENCOUNTER_ERROR_TEXT[again.error]).toBe("Ton choix est déjà fait.");
    expect(viewOf({ ...met(), stats: {} }).status).toBe("unmet");
    expect(encounterView(content, met(), "pierre")).toBeNull();
    expect(encounterView(content, met(), "constructor")).toBeNull();
  });
});

describe("ce qui a été vraiment reçu", () => {
  const rules = { ...content.rules, goldPerExtraXp: 0.5 };
  const abilities = { garde: { id: "garde", name: "Garde", description: "Essai.", effect: { type: "always", power: 1 }, origin: ESSAI } } as const;
  const pierre: HeroDef = { ...content.heroes.pierre, abilities: [{ abilityId: "garde", level: 2 }] };
  const rich: GameContent = { ...content, rules, abilities, heroes: { ...content.heroes, pierre } };

  function decide(optionId: string, level: number, xp: number): { option: EncounterOptionView; gain: EncounterGain; received: ReceivedReward[] } {
    const base = met();
    const state = { ...base, heroes: { pierre: { ...base.heroes.pierre, level, xp } } };
    const gain = resolveEncounter(rich, state, "champion", optionId, T0);
    if (!gain.ok) throw new Error(gain.error);
    const option = encounterView(rich, gain.state, "champion")?.chosen;
    if (!option) throw new Error("choix absent");
    return { option, gain, received: receivedRewards(rich, gain.state, option, gain) };
  }

  test("expérience sans niveau gagné : le montant et qui l'a reçue", () => {
    const { option, received } = decide("lecon", 1, 0);
    expect(received).toMatchObject([{ reward: { kind: "xp", label: `+60${NBSP}XP` }, heroName: "Pierre", levelUp: null, spoken: "60 points d'expérience, pour Pierre" }]);
    expect(outcomeSounds(option, received, false)).toEqual(["xp"]);
  });

  test("niveau gagné : dit, avec ses points et sa capacité, et sonné après l'expérience", () => {
    const { option, received } = decide("lecon", 1, 50);
    expect(received[0].levelUp).toEqual({ level: 2, gains: [{ stat: "force", amount: 1 }], abilities: ["Garde"] });
    expect(received[0].spoken).toBe(`60 points d'expérience, pour Pierre, niveau${NBSP}2, +1 Force, nouvelle capacité${NBSP}: Garde`);
    expect(outcomeSounds(option, received, false)).toEqual(["xp", "level_up"]);
  });

  test("tous au niveau maximal : l'expérience n'est plus annoncée, l'or qui la remplace l'est", () => {
    const { option, received } = decide("lecon", 5, 0);
    expect(received.map((r) => [r.reward.kind, r.reward.label])).toEqual([["gold", "+30"]]);
    expect(outcomeSounds(option, received, false)).toEqual(["coin"]);
  });

  test("avant de décider : l'écran annonce ce que le refus donnera vraiment", () => {
    const shown = (level: number) => {
      const base = met();
      const state = { ...base, heroes: { pierre: { ...base.heroes.pierre, level, xp: 0 } } };
      return encounterView(rich, state, "champion")?.refuse.find((o) => o.id === "lecon")?.rewards.map((r) => r.label);
    };
    expect(shown(1)).toEqual([`+60${NBSP}XP`]);
    expect(shown(rich.rules.maxLevel)).toEqual(["+30"]);
  });

  test("objet et or : le bruit de l'objet, puis les pièces ; choix ancien : l'objet seul", () => {
    const { option, received } = decide("objet", 1, 0);
    expect(received.map((r) => r.reward.label)).toEqual(["Lame", "+40"]);
    expect(outcomeSounds(option, received, false)).toEqual(["equip_weapon", "coin"]);
    expect(receivedRewards(rich, met(), option, null).map((r) => r.reward.label)).toEqual(["Lame"]);
  });

  test("accueil : rien d'autre que l'arrivée, et ce qu'elle ouvre", () => {
    const { option, received } = decide("rase", 1, 0);
    expect(received).toEqual([]);
    expect(outcomeSounds(option, received, true)).toEqual(["join", "unlock"]);
  });
});
