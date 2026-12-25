// Aides pures des écrans Héros, Camp et Accueil, sur un petit contenu à elles (aucun chiffre du vrai jeu) :
// les règles sont testées avec le moteur. Les états sont fabriqués par le moteur chaque fois que possible.
import {
  STATS,
  addHero,
  buyConsumable,
  drinkPotion,
  encounterFlag,
  equipItem,
  heroMaxHp,
  heroReadyAt,
  heroStats,
  mergePreview,
  minHpToStart,
  newGame,
  promoteTroop,
  recruitTroop,
  startMission,
  tickMissions,
  troopPower,
  troopXpForLevel,
  upgradeTroopCap,
} from "../game/engine";
import { SAGA, swornTeam } from "../game/__fixtures__/saga";
import type { GameContent, GameState, HeroDef, HeroId, ItemDef, MissionDef, Party, TroopState, TroopTypeDef } from "../game/engine";
import {
  MERGE_ERROR_TEXT,
  PROMOTE_ERROR_TEXT,
  abilityRows,
  boughtToast,
  buyErrorText,
  campSummary,
  capUpgradeErrorText,
  consumableRows,
  crewBackLine,
  gainsText,
  healErrorText,
  heroConditionView,
  heroItemRows,
  heroStatBars,
  itemDetail,
  leadershipLine,
  levelLadder,
  mergePreviewView,
  mergeTargets,
  mergedToast,
  pathView,
  potionViews,
  promotionView,
  recruitErrorText,
  recruitedToast,
  reservedLabel,
  restingTeam,
  revealView,
  statSources,
  teamOrder,
  toHero,
  troopGroups,
  troopLockLine,
  troopTitle,
  upgradedToast,
} from "./campView";
import type { TroopGroup } from "./campView";

const ESSAI = { invente: "contenu d'essai" } as const;

function byId<T extends { id: string }>(defs: readonly T[]): Record<string, T> {
  return Object.fromEntries(defs.map((def) => [def.id, def]));
}

const HEROES: HeroDef[] = [
  {
    id: "pierre", name: "Pierre", title: "Essai", role: "depart", description: "Essai.", maxHp: 30,
    stats: { force: 6, agilite: 2, magie: 0, meneur: 1 }, growth: { force: 1.5, agilite: 0.5, magie: 0, meneur: 0.5 },
    abilities: [{ abilityId: "brise_roc", level: 1 }, { abilityId: "general", level: 3 }],
    startingEquipment: { weapon: "marteau" }, origin: ESSAI,
  },
  {
    id: "chamane", name: "La Chamane", title: "Essai", role: "compagnon", description: "Essai.", maxHp: 24,
    stats: { force: 1, agilite: 2, magie: 6, meneur: 0 }, growth: { force: 0, agilite: 0.5, magie: 2, meneur: 0 },
    abilities: [], startingEquipment: { trinket: "gant" }, origin: ESSAI,
  },
  {
    id: "prince", name: "Le Prince", title: "Essai", role: "compagnon", description: "Essai.", maxHp: 28,
    stats: { force: 4, agilite: 4, magie: 0, meneur: 5 }, growth: { force: 1, agilite: 1, magie: 0, meneur: 1 },
    abilities: [], startingEquipment: { weapon: "epee" }, origin: ESSAI,
  },
];

const ITEMS: ItemDef[] = [
  { id: "marteau", name: "Marteau", slot: "weapon", stats: { force: 3 }, rarity: "vert", description: "Essai.", exclusiveTo: "pierre", origin: ESSAI },
  { id: "epee", name: "Épée", slot: "weapon", stats: { force: 5 }, rarity: "vert", description: "Essai.", exclusiveTo: "prince", origin: ESSAI },
  { id: "gant", name: "Gant", slot: "trinket", stats: { magie: 3 }, rarity: "vert", description: "Essai.", exclusiveTo: "chamane", origin: ESSAI },
  { id: "lance", name: "Lance", slot: "weapon", stats: { force: 4 }, rarity: "bleu", description: "Essai.", origin: ESSAI },
  { id: "dague", name: "Dague", slot: "weapon", stats: { force: 1, agilite: 2 }, rarity: "bleu", description: "Essai.", origin: ESSAI },
  { id: "cuir", name: "Cuir", slot: "armor", stats: { agilite: 2 }, rarity: "vert", description: "Essai.", origin: ESSAI },
  { id: "fiole", name: "Fiole", slot: "trinket", stats: { agilite: 1 }, rarity: "vert", description: "Essai.", origin: ESSAI },
];

const TROOPS: TroopTypeDef[] = [
  { id: "archers_chasseurs", name: "Archers", unitName: "archer", cost: 15, size: 10, stats: { force: 0, agilite: 5, magie: 0, meneur: 0 }, startCap: 3, maxCap: 5, veterans: [], abilities: ["pisteurs"], emblem: "", origin: ESSAI },
  { id: "fantassins", name: "Fantassins", unitName: "fantassin", cost: 12, size: 10, stats: { force: 6, agilite: 0, magie: 0, meneur: 0 }, startCap: 3, maxCap: 5, veterans: [], abilities: [], emblem: "", origin: ESSAI },
  { id: "mages", name: "Mages", unitName: "apprenti", cost: 25, size: 6, stats: { force: 0, agilite: 2, magie: 7, meneur: 0 }, startCap: 2, maxCap: 4, veterans: [], abilities: [], emblem: "", origin: ESSAI, requires: { type: "missionSucceeded", missionId: "tournoi" } },
];

const SOLO = { kind: "contrat", level: 1, stat: "force", description: "Essai.", durationSec: 60, difficulty: 5, xpReward: 10, goldReward: 5, heroSlots: 3, troopSlots: 3, consumableSlots: 1, traits: [], scene: "s", foe: "f", origin: ESSAI } as const;
const MISSIONS: MissionDef[] = [
  { ...SOLO, traits: [], id: "sortie", name: "La sortie", repeatable: true },
  { ...SOLO, traits: [], id: "tournoi", name: "Le tournoi" },
];

const content: GameContent = {
  rules: {
    leadershipPerPoint: 0.04, maxLevel: 4, xpPerLevel: 100, failureXpDivisor: 2, minChance: 0.05, maxChance: 0.95, startingGold: 33,
    heroHpLossOnFailure: 0.4, heroHpLossOnSuccess: 0.1, troopXpPerLevel: 40, troopXpRise: 20,
    troopHeroLevel: 6, veteranMinLevel: 2, veteranLegacy: 3, heroHpRegenPerMinute: 0.2, heroMinHpToStart: 0.5, troopPowerPerLevel: 1, maxTroopsTotal: 10, capUpgradeCost: 40,
    troopXpShare: 0.5, troopMaxLevel: 6, troopLossOnSuccess: 0.1, troopLossOnFailure: 0.4, troopLossReductionPerLevel: 0.1, troopLossMinFactor: 0.5,
    minBoostedDurationSec: 5, chestGold: { bleu: 12, violet: 25, or: 60 },
  },
  heroes: byId(HEROES),
  items: byId(ITEMS),
  chronicles: {},
  missions: byId(MISSIONS),
  arcs: [],
  traits: { solide: { id: "solide", name: "Solides", description: "Essai.", origin: ESSAI } },
  abilities: byId([
    { id: "brise_roc", name: "Brise-roc", description: "Essai.", effect: { type: "vsTrait", trait: "solide", power: 6 }, origin: ESSAI },
    { id: "general", name: "Général", description: "Essai.", effect: { type: "perTroop", power: 2 }, origin: ESSAI },
    { id: "pisteurs", name: "Pisteurs", description: "Essai.", effect: { type: "onStat", stat: "agilite", power: 4 }, origin: ESSAI },
    { id: "veille", name: "Veille", description: "Essai.", effect: { type: "always", power: 1 }, origin: ESSAI },
    { id: "duo", name: "Duo", description: "Essai.", effect: { type: "withHero", heroId: "chamane", power: 3 }, origin: ESSAI },
  ]),
  troopTypes: byId(TROOPS),
  consumables: byId([
    { id: "parchemin", name: "Parchemin", description: "Essai.", cost: 8, effect: { type: "duration", factor: 0.7 }, emblem: "", origin: ESSAI },
    { id: "huile", name: "Huile", description: "Essai.", cost: 8, effect: { type: "weapons", perHero: 3 }, emblem: "", origin: ESSAI },
    { id: "bandages", name: "Bandages", description: "Essai.", cost: 6, effect: { type: "troopLosses", factor: 0.5 }, emblem: "", origin: ESSAI },
  ]),
  foes: { f: { id: "f", name: "Essai", kind: "epreuve", origin: ESSAI } },
  scenes: { s: { id: "s", name: "Essai", origin: ESSAI } },
};

const NBSP = "\u00A0";
const T0 = 1_000_000;

/** Les trois héros d'essai dans l'équipe, 33 pièces. */
function fresh(patch: Partial<GameState> = {}): GameState {
  const empty: GameState = { ...newGame(content), heroes: {}, inventory: {} };
  return { ...["pierre", "chamane", "prince"].reduce((state, id) => addHero(content, state, id, T0), empty), ...patch };
}

/** Mission « Le tournoi » réussie : les mages se recrutent. */
function mageReady(patch: Partial<GameState> = {}): GameState {
  return fresh({ stats: { tournoi: { successes: 1, failures: 0, declines: 0 } }, ...patch });
}

function troop(id: string, count: number, patch: Partial<TroopState> = {}): TroopState {
  return { id, typeId: "archers_chasseurs", count, level: 1, xp: 0, ...patch };
}

function withHp(state: GameState, heroId: HeroId, hp: number): GameState {
  return { ...state, heroes: { ...state.heroes, [heroId]: { ...state.heroes[heroId], hp, hpAt: T0 } } };
}

function launch(state: GameState, party: Party): GameState {
  const started = startMission(content, state, "sortie", party, null, T0, () => 0);
  if (!started.ok) throw new Error(`lancement refusé : ${started.error}`);
  return started.state;
}

function group(state: GameState, typeId = "archers_chasseurs"): TroopGroup {
  const found = troopGroups(content, state).find((g) => g.typeId === typeId);
  if (found === undefined) throw new Error("type absent");
  return found;
}

describe("tournures", () => {
  test("« à » se contracte devant « Le »", () => {
    expect(toHero(content, "pierre")).toBe("à Pierre");
    expect(toHero(content, "chamane")).toBe("à la Chamane");
    expect(toHero(content, "prince")).toBe("au Prince");
    expect(reservedLabel(content, "pierre")).toBe("Réservé à Pierre");
    expect(toHero(content, "constructor")).toBe("à un héros");
  });

  test("titre d'un bataillon : son numéro", () => {
    expect(troopTitle("t12")).toBe(`Bataillon nº${NBSP}12`);
    expect(troopTitle("bizarre")).toBe("Bataillon");
  });
});

describe("état d'un héros", () => {
  test("disponible, en pleine forme", () => {
    expect(heroConditionView(content, fresh(), "pierre", T0)).toMatchObject({
      condition: "available",
      short: "Disponible",
      hp: 30,
      maxHp: 30,
      hpNote: null,
    });
  });

  test("entamé mais capable de partir : il récupère", () => {
    const state = withHp(fresh(), "pierre", minHpToStart(content, "pierre"));
    expect(heroConditionView(content, state, "pierre", T0)).toMatchObject({
      condition: "available",
      hpNote: "Récupère avec le temps",
    });
  });

  test("au repos : le délai vient du moteur, la formule est neutre en genre", () => {
    const state = withHp(withHp(fresh(), "pierre", 0), "chamane", 0);
    const wait = heroReadyAt(content, state, "pierre") - T0;
    expect(wait).toBe(150_000);
    const pierre = heroConditionView(content, state, "pierre", T0);
    expect(pierre).toMatchObject({ condition: "wounded", short: "Au repos", hpNote: `Repos${NBSP}: 2:30` });
    expect(pierre.spoken).toBe(`au repos, de nouveau en forme dans 2${NBSP}minutes 30${NBSP}secondes`);
    expect(heroConditionView(content, state, "chamane", T0).short).toBe("Au repos");
    // Au moment annoncé, il est prêt.
    expect(heroConditionView(content, state, "pierre", T0 + wait).condition).toBe("available");
  });

  test("au repos sans récupération possible : aucun délai n'est promis", () => {
    const frozen: GameContent = { ...content, rules: { ...content.rules, heroHpRegenPerMinute: 0 } };
    const view = heroConditionView(frozen, withHp(fresh(), "pierre", 0), "pierre", T0);
    expect(view.hpNote).toBe("Au repos");
    expect(view.spoken).toBe("au repos");
  });

  test("en mission puis de retour, pour tous les membres de l'équipe", () => {
    const away = launch(fresh(), { heroIds: ["pierre", "chamane"] });
    const { endTime } = away.missions[0];
    for (const id of ["pierre", "chamane"]) {
      const view = heroConditionView(content, away, id, endTime - 5000);
      expect(view).toMatchObject({ condition: "in_mission", short: "0:05", badge: "En mission · 0:05" });
    }
    const back = tickMissions(away, endTime);
    expect(heroConditionView(content, back, "chamane", endTime)).toMatchObject({ condition: "returned", short: "De retour" });
    expect(heroConditionView(content, back, "prince", endTime).condition).toBe("available");
  });

  test("chef et équipe", () => {
    const solo = launch(fresh(), { heroIds: ["pierre"] });
    expect(crewBackLine(content, solo.missions[0])).toBe("Pierre est de retour");
    const pair = launch(fresh(), { heroIds: ["pierre", "prince"] });
    expect(crewBackLine(content, pair.missions[0])).toBe("Pierre et son équipe sont de retour");
    const escorted = launch(fresh({ troops: [troop("t1", 10)] }), { heroIds: ["pierre"], troopIds: ["t1"] });
    expect(crewBackLine(content, escorted.missions[0])).toBe("Pierre et son équipe sont de retour");
  });
});

describe("capacités", () => {
  test("effet en clair et en chiffres, identifiants inconnus ignorés", () => {
    expect(abilityRows(content, ["brise_roc", "general", "inconnue"]).map((a) => a.effect)).toEqual([
      `+6 de puissance · mission «${NBSP}Solides${NBSP}»`,
      "+2 de puissance par bataillon présent",
    ]);
  });

  test("chaque capacité du contenu a une ligne", () => {
    const ids = Object.keys(content.abilities);
    expect(abilityRows(content, ids)).toHaveLength(ids.length);
  });
});

describe("pastilles", () => {
  test("une capacité tient en quelques signes", () => {
    const short = (id: string) => abilityRows(content, [id])[0].short;
    expect(short("brise_roc")).toBe("+6 · Solides");
    expect(short("general")).toBe("+2 par bataillon");
    expect(short("pisteurs")).toBe("+4 · Agilité");
    expect(short("veille")).toBe("+1");
    expect(short("duo")).toBe("+3 avec la Chamane");
  });
});

describe("caractéristiques", () => {
  test("quatre barres sur une même échelle : la plus haute valeur du niveau maximal", () => {
    const bars = heroStatBars(content, fresh(), "pierre");
    expect(bars.map((b) => [b.stat, b.total, b.equipment, b.best])).toEqual([
      ["force", 9, 3, true],
      ["agilite", 2, 0, false],
      ["magie", 0, 0, false],
      ["meneur", 1, 0, false],
    ]);
    // Force au niveau 4 : 6 + 4 (1,5 × 3 arrondi en dessous) = 10.
    expect(bars[0].ownShare).toBeCloseTo(0.6);
    expect(bars[0].gearShare).toBeCloseTo(0.3);
    expect(bars[0].spoken).toBe(`Force${NBSP}: 9, dont 3 par l'équipement, son point fort`);
    expect(heroStatBars(content, fresh(), "personne")).toEqual([]);
  });

  test("une barre ne déborde jamais, même au niveau maximal avec un objet", () => {
    const base = fresh();
    const top = { ...base, heroes: { ...base.heroes, pierre: { ...base.heroes.pierre, level: 4 } } };
    for (const bar of heroStatBars(content, top, "pierre")) expect(bar.ownShare + bar.gearShare).toBeLessThanOrEqual(1);
  });

  test("d'où viennent les points : la somme des parts est le total", () => {
    const base = fresh();
    const state = { ...base, heroes: { ...base.heroes, pierre: { ...base.heroes.pierre, level: 3 } } };
    const [force, , magie] = statSources(content, state, "pierre");
    expect(force.detail).toBe(`Départ${NBSP}6 · Niveau${NBSP}+3 · Équipement${NBSP}+3`);
    expect(force.total).toBe(heroStats(content, state, "pierre").total.force);
    expect(magie.detail).toBe(`Départ${NBSP}0`);
    expect(leadershipLine(content)).toBe(`Meneur${NBSP}: +4${NBSP}% aux bataillons par point.`);
  });
});

describe("échelle des niveaux", () => {
  const base = fresh();
  const state = { ...base, heroes: { ...base.heroes, pierre: { ...base.heroes.pierre, level: 2, xp: 50 } } };
  const ladder = levelLadder(content, state, "pierre");

  test("un palier par niveau, atteints allumés, le prochain désigné", () => {
    expect(ladder.map((s) => [s.level, s.reached, s.current, s.next])).toEqual([
      [1, true, false, false],
      [2, true, true, false],
      [3, false, false, true],
      [4, false, false, false],
    ]);
  });

  test("XP qui manque : le reste du niveau actuel, puis les niveaux suivants en entier", () => {
    expect(ladder.map((s) => s.xpLeft)).toEqual([0, 0, 150, 450]);
  });

  test("points gagnés à chaque palier : leur somme mène au niveau maximal", () => {
    expect(ladder.map((s) => gainsText(s.gains))).toEqual(["+6 Force · +2 Agilité · +1 Meneur", "+1 Force", "+2 Force · +1 Agilité · +1 Meneur", "+1 Force"]);
    const force = ladder.reduce((sum, s) => sum + (s.gains.find((g) => g.stat === "force")?.amount ?? 0), 0);
    expect(force).toBe(ladder[3].totals.find((t) => t.stat === "force")?.amount);
  });

  test("les capacités sont au niveau qui les débloque", () => {
    expect(ladder.map((s) => s.abilities.map((a) => a.name))).toEqual([["Brise-roc"], [], ["Général"], []]);
    expect(ladder[2].spoken).toBe(`Niveau${NBSP}3, encore 150${NBSP}XP, capacité Général, +2 Force, +1 Agilité, +1 Meneur`);
  });

  test("le don du tempérament est compris : au niveau actuel, le total est celui du héros sans équipement", () => {
    const options = [{ id: "sage", label: "Sage", description: "Essai.", recruits: true, bonus: { magie: 2 }, resultText: "Essai." }];
    const met: MissionDef = { ...MISSIONS[0], id: "rencontre", encounter: { heroId: "chamane", text: "Essai.", level: 1, options, origin: ESSAI } };
    const withGift: GameContent = { ...content, missions: { ...content.missions, rencontre: met } };
    const gifted = fresh({ flags: { [encounterFlag("chamane")]: "sage" } });
    const { total, equipment, gift } = heroStats(withGift, gifted, "chamane");
    expect(gift.magie).toBe(2);
    const steps = levelLadder(withGift, gifted, "chamane");
    expect(steps[0].totals).toEqual(STATS.map((stat) => ({ stat, amount: total[stat] - equipment[stat] })));
    expect(steps.map((s) => gainsText(s.gains))).toEqual(levelLadder(content, fresh(), "chamane").map((s) => gainsText(s.gains)));
  });

  test("au niveau maximal, plus de prochain palier", () => {
    const top = { ...base, heroes: { ...base.heroes, pierre: { ...base.heroes.pierre, level: 4 } } };
    expect(levelLadder(content, top, "pierre").some((s) => s.next || !s.reached)).toBe(false);
    expect(levelLadder(content, fresh(), "personne")).toEqual([]);
  });
});

describe("inventaire commun", () => {
  test("départ : les exclusifs des autres sont réservés, ce que le héros porte n'est pas répété", () => {
    const rows = heroItemRows(content, fresh(), "chamane");
    expect(rows.map((r) => [r.id, r.canEquip, r.note, r.deltas])).toEqual([
      ["epee", false, "Réservé au Prince", []],
      ["marteau", false, "Réservé à Pierre", []],
    ]);
  });

  test("les objets équipables d'abord, avec l'écart par caractéristique ; un objet pris est « Porté par »", () => {
    const base = fresh();
    const stocked = { ...base, inventory: { ...base.inventory, lance: 1, dague: 1, cuir: 2, fiole: 1 } };
    const rows = heroItemRows(content, stocked, "pierre");
    const of = (id: string) => rows.find((r) => r.id === id);
    const instead = `Au lieu de «${NBSP}Marteau${NBSP}»`;
    expect(of("lance")).toMatchObject({ canEquip: true, note: instead, tone: "better", deltas: [{ stat: "force", amount: 1 }] });
    // Du pour et du contre : ni meilleur, ni moins bon.
    expect(of("dague")).toMatchObject({ canEquip: true, note: instead, tone: "same" });
    expect(gainsText(of("dague")?.deltas ?? [])).toBe("+2 Agilité · \u22122 Force");
    expect(of("cuir")).toMatchObject({ note: "Emplacement vide", tone: "better", detail: `Armure · +2 Agilité · 2${NBSP}libres` });
    expect(rows.filter((r) => !r.canEquip).map((r) => [r.id, r.note, r.tone])).toEqual([
      ["epee", "Réservé au Prince", "blocked"],
      ["gant", "Réservé à la Chamane", "blocked"],
    ]);

    const taken = equipItem(content, stocked, "prince", "fiole");
    expect(heroItemRows(content, taken, "pierre").find((r) => r.id === "fiole")).toMatchObject({ canEquip: false, note: "Porté par le Prince" });
    // Le Prince, lui, perdrait un point avec la lance.
    expect(heroItemRows(content, stocked, "prince").find((r) => r.id === "lance")).toMatchObject({ tone: "worse", deltas: [{ stat: "force", amount: -1 }] });
  });

  test("un objet en signes : son emplacement et ses points, du plus fort au plus faible", () => {
    expect(itemDetail(content.items.dague)).toBe("Arme · +2 Agilité · +1 Force");
  });

  test("héros inconnu : liste vide", () => {
    expect(heroItemRows(content, fresh(), "personne")).toEqual([]);
  });
});

describe("bataillons", () => {
  test("un groupe par type, même vide ; prix et gains", () => {
    const groups = troopGroups(content, fresh());
    expect(groups.map((g) => g.typeId)).toEqual(Object.keys(content.troopTypes));
    expect(groups[0]).toMatchObject({
      counter: `0${NBSP}/${NBSP}3`,
      locked: null,
      gains: [{ stat: "agilite", amount: 5 }],
      recruit: { price: 15, gain: `10${NBSP}archers · +5 Agilité`, reason: null },
      upgrade: { price: 40, gain: `Limite${NBSP}: 3 → 4${NBSP}bataillons`, reason: `Il te manque 7${NBSP}pièces.` },
      troops: [],
    });
  });

  test("ligne d'un bataillon : effectif, niveau, XP, puissance du moteur, état", () => {
    const t = troop("t4", 7, { level: 2, xp: 40 });
    const row = group(fresh({ troops: [t] })).troops[0];
    expect(row).toMatchObject({ title: `Bataillon nº${NBSP}4`, level: 2, count: 7, size: 10, away: null });
    expect(row.stats).toBe(`Niveau${NBSP}2 · 40${NBSP}/${NBSP}${troopXpForLevel(content, 2)}${NBSP}XP · +${troopPower(content, t, "agilite")} Agilité`);
    expect(row.spoken).toContain(`7${NBSP}archers sur 10`);
    const veteran = troop("t1", 10, { level: content.rules.troopMaxLevel });
    expect(group(fresh({ troops: [veteran] })).troops[0].stats).toContain("niveau maximum");
  });

  test("en mission puis de retour", () => {
    const away = launch(fresh({ troops: [troop("t1", 10)] }), { heroIds: ["pierre"], troopIds: ["t1"] });
    expect(group(away).troops[0].away).toBe("En mission");
    expect(group(tickMissions(away, away.missions[0].endTime)).troops[0].away).toBe("De retour");
  });

  test("raisons d'un refus de recrutement", () => {
    expect(group(fresh({ gold: 14 })).recruit.reason).toBe(`Il te manque 1${NBSP}pièce.`);
    const full = fresh({ gold: 500, troops: [troop("t1", 10), troop("t2", 10), troop("t3", 10)] });
    expect(group(full).recruit.reason).toBe(`Limite atteinte${NBSP}: agrandis-la, ou fusionne deux bataillons.`);
    const maxed: GameState = {
      ...full,
      troops: [1, 2, 3, 4, 5].map((n) => troop(`t${n}`, 10)),
      troopCaps: { ...full.troopCaps, archers_chasseurs: content.troopTypes.archers_chasseurs.maxCap },
    };
    expect(group(maxed).recruit.reason).toBe(`Limite atteinte${NBSP}: fusionne deux bataillons pour faire de la place.`);
    expect(group(maxed).upgrade).toMatchObject({ price: null, reason: "Limite maximale atteinte." });
    const crowded = fresh({
      gold: 500,
      troops: Array.from({ length: content.rules.maxTroopsTotal }, (_, i) => troop(`t${i + 1}`, 10, { typeId: "fantassins" })),
    });
    expect(group(crowded).recruit.reason).toBe(`Le camp est plein${NBSP}: 10${NBSP}bataillons au plus.`);
  });

  test("type verrouillé : ce qui l'ouvre, et le même refus partout", () => {
    const line = `Réussis «${NBSP}Le tournoi${NBSP}»`;
    const mages = group(fresh({ gold: 500 }), "mages");
    expect(mages).toMatchObject({ locked: line, spokenHeading: `Mages, pas encore débloqué. ${line}` });
    // Ce qu'ils apporteraient se voit déjà.
    expect(gainsText(mages.gains)).toBe("+7 Magie · +2 Agilité");
    expect(mages.recruit.reason).toBe(`Pas encore débloqué. ${line}.`);
    expect(mages.upgrade.reason).toBe(`Pas encore débloqué. ${line}.`);
    expect(recruitTroop(content, fresh({ gold: 500 }), "mages")).toEqual({ ok: false, error: "locked" });
    expect(group(mageReady({ gold: 500 }), "mages")).toMatchObject({ locked: null, recruit: { reason: null } });
  });

  test("autres verrous : un niveau, un compagnon, ou rien de précis", () => {
    const line = (requires: TroopTypeDef["requires"]) =>
      troopLockLine({ ...content, troopTypes: { mages: { ...content.troopTypes.mages, requires } } }, fresh(), "mages");
    expect(line({ type: "heroLevel", heroId: "pierre", atLeast: 3 })).toBe(`Pierre, niveau${NBSP}3`);
    expect(line({ type: "all", of: [{ type: "heroOwned", heroId: "pierre" }, { type: "missionSucceeded", missionId: "tournoi" }] })).toBe(`Réussis «${NBSP}Le tournoi${NBSP}»`);
    expect(line({ type: "flag", key: "inconnu" })).toBe("Plus loin dans l'histoire");
    expect(line(undefined)).toBeNull();
  });

  test("sauvegarde non chargée : une phrase pour chaque action", () => {
    const text = "Ta partie n'est pas encore chargée.";
    expect(recruitErrorText(content, fresh(), "mages", "not_hydrated")).toBe(text);
    expect(capUpgradeErrorText(content, fresh(), "mages", "not_hydrated")).toBe(text);
    expect(buyErrorText(content, fresh(), "bandages", "not_hydrated")).toBe(text);
    expect(MERGE_ERROR_TEXT.not_hydrated).toBe(text);
  });

  test("ligne « Camp » de l'Accueil", () => {
    const two = fresh({ troops: [troop("t1", 10), troop("t2", 10)] });
    expect(campSummary(fresh())).toBe("Recrute des bataillons avec ton or");
    expect(campSummary(fresh(), content)).toBe("Recrute des bataillons avec ton or");
    const closed = { ...content, troopTypes: { mages: content.troopTypes.mages } };
    expect(campSummary(fresh(), closed)).toBe("Aucun bataillon à recruter");
    expect(campSummary(two)).toBe(`2${NBSP}bataillons au camp`);
    expect(campSummary(launch(two, { heroIds: ["pierre"], troopIds: ["t1"] }))).toBe(`1${NBSP}bataillon au camp · 1 en mission`);
    expect(campSummary(launch(two, { heroIds: ["pierre"], troopIds: ["t1", "t2"] }))).toBe(`2${NBSP}bataillons en mission`);
  });

  test("toasts", () => {
    const recruited = recruitTroop(content, mageReady(), "mages");
    if (!recruited.ok) throw new Error(recruited.error);
    expect(recruitedToast(content, recruited.troop)).toBe(`Bataillon nº${NBSP}1 recruté${NBSP}: 6${NBSP}apprentis.`);
    const upgraded = upgradeTroopCap(content, mageReady({ gold: 40 }), "mages");
    if (!upgraded.ok) throw new Error(upgraded.error);
    expect(upgradedToast(content, "mages", upgraded.cap)).toBe(`Mages${NBSP}: 3${NBSP}bataillons au plus.`);
  });
});

describe("fusion", () => {
  const camp = fresh({
    troops: [troop("t1", 7), troop("t2", 5, { xp: 60 }), troop("t3", 10), troop("t4", 10), troop("t5", 10, { typeId: "fantassins" })],
  });

  test("cibles : même type, au camp, pas tous deux complets", () => {
    expect(mergeTargets(content, camp, "t1")).toEqual(["t2", "t3", "t4"]);
    expect(mergeTargets(content, camp, "t3")).toEqual(["t1", "t2"]);
    expect(mergeTargets(content, camp, "t5")).toEqual([]);
    expect(mergeTargets(content, camp, "t99")).toEqual([]);
  });

  test("un bataillon en mission n'est ni source ni cible", () => {
    const away = launch(camp, { heroIds: ["pierre"], troopIds: ["t2"] });
    expect(mergeTargets(content, away, "t2")).toEqual([]);
    expect(mergeTargets(content, away, "t1")).toEqual(["t3", "t4"]);
  });

  test("aperçu : celui du moteur, avec les hommes en trop", () => {
    const merged = mergePreview(content, camp, "t1", "t2");
    if (merged === null) throw new Error("fusion refusée");
    const view = mergePreviewView(content, camp, "t1", "t2");
    expect(view).toMatchObject({ count: 10, size: 10, warning: `2${NBSP}archers en trop quitteront le camp.` });
    expect(view?.stats).toContain(`+${troopPower(content, merged, "agilite")} Agilité`);
    expect(mergedToast(content, merged)).toBe(`Fusion faite${NBSP}: Bataillon nº${NBSP}1, 10${NBSP}archers.`);
    const exact = fresh({ troops: [troop("t1", 5), troop("t2", 5)] });
    expect(mergePreviewView(content, exact, "t1", "t2")?.warning).toBeNull();
    const one = fresh({ troops: [troop("t1", 5), troop("t2", 6)] });
    expect(mergePreviewView(content, one, "t1", "t2")?.warning).toBe(`1${NBSP}archer en trop quittera le camp.`);
    expect(mergePreviewView(content, camp, "t3", "t4")).toBeNull();
  });
});

describe("consommables", () => {
  test("effet en clair, stock, prix, raison", () => {
    const bought = buyConsumable(content, fresh({ gold: 7 }), "bandages");
    if (!bought.ok) throw new Error(bought.error);
    const rows = consumableRows(content, bought.state);
    expect(rows.map((r) => r.effect)).toEqual([
      `Durée \u221230${NBSP}%`,
      "+3 de puissance par héros armé",
      `Pertes des bataillons \u221250${NBSP}%`,
    ]);
    expect(rows[2]).toMatchObject({ stock: 1, stockLabel: `En stock${NBSP}: 1`, price: 6, reason: `Il te manque 5${NBSP}pièces.` });
    expect(rows[0].stockLabel).toBe("Aucun en stock");
    expect(boughtToast(content, "bandages", bought.count)).toBe(`Bandages${NBSP}: 1 en stock.`);
  });
});

test("les points de vie affichés ne dépassent jamais le maximum", () => {
  for (const id of Object.keys(content.heroes)) {
    const view = heroConditionView(content, fresh(), id, Number.MAX_SAFE_INTEGER);
    expect(view.hp).toBe(heroMaxHp(content, id));
  }
});

// ---------- Sur la saga d'essai du moteur : voies, serments, potions, vétérans ----------

const NOW = 1_800_000_000_000;

function hurt(state: GameState, heroId: HeroId, hp: number): GameState {
  return { ...state, heroes: { ...state.heroes, [heroId]: { ...state.heroes[heroId], hp, hpAt: NOW } } };
}

function atLevel(state: GameState, heroId: HeroId, level: number): GameState {
  return { ...state, heroes: { ...state.heroes, [heroId]: { ...state.heroes[heroId], level } } };
}

describe("potions", () => {
  const wounded = { ...hurt(swornTeam(), "h_a", 4), gold: 5, consumables: { po_grande: 1 } };

  // À 4 sur 20, le repos fait sa part : la potion s'arrête dès que la vie est pleine.
  test("en stock : on boit ; sinon le même geste achète et boit, si l'or suffit", () => {
    const [small, big] = potionViews(SAGA, wounded, "h_a", NOW);
    expect(small).toMatchObject({ id: "po_petite", stock: 0, price: 3, buys: true, hp: 8, reason: null });
    expect(big).toMatchObject({ id: "po_grande", stock: 1, buys: false, hp: 9, reason: null });
    expect(small.spoken).toBe(`Petite potion, 8${NBSP}points de vie en 48${NBSP}secondes. Aucune en stock, 3${NBSP}pièces pour l'acheter et la boire.`);
    const poor = potionViews(SAGA, { ...wounded, gold: 2 }, "h_a", NOW);
    expect(poor.map((p) => p.reason)).toEqual([`Il te manque 1${NBSP}pièce.`, null]);
    expect(poor[0].spoken).toContain(`Il te manque 1${NBSP}pièce.`);
    expect(poor.map((p) => p.tooDear)).toEqual([true, false]);
  });

  test("fermées en pleine forme et pendant un soin, avec la raison ; l'or ne passe pas devant", () => {
    const reasons = (state: GameState) => potionViews(SAGA, state, "h_a", NOW).map((p) => p.reason);
    expect(reasons({ ...swornTeam(), gold: 0 })).toEqual(["En pleine forme.", "En pleine forme."]);
    // Sans or non plus : ce n'est pas l'or qui manque, la potion reste fermée.
    expect(potionViews(SAGA, { ...swornTeam(), gold: 0 }, "h_a", NOW).map((p) => p.tooDear)).toEqual([false, false]);
    const drunk = drinkPotion(SAGA, wounded, "h_a", "po_grande", NOW);
    if (!drunk.ok) throw new Error(drunk.error);
    expect(reasons({ ...drunk.state, gold: 0 })).toEqual(["Une potion agit déjà.", "Une potion agit déjà."]);
    expect(potionViews(SAGA, wounded, "personne", NOW)[0].reason).toBe("Ce héros n'est pas dans l'équipe.");
  });

  test("pendant un soin : un compte à rebours et les bornes de la montre, puis de nouveau disponible", () => {
    const drunk = drinkPotion(SAGA, wounded, "h_a", "po_grande", NOW);
    if (!drunk.ok) throw new Error(drunk.error);
    const { to } = drunk.remedy; // quand elle finit, c'est le moteur qui le sait
    const view = heroConditionView(SAGA, drunk.state, "h_a", to - 5_000);
    expect(view).toMatchObject({ condition: "healing", short: "0:05", badge: `Soins${NBSP}: 0:05`, hpNote: `Soins${NBSP}: 0:05`, remedy: { from: NOW, to } });
    expect(view.hp).toBeGreaterThan(4);
    expect(heroConditionView(SAGA, drunk.state, "h_a", to).condition).toBe("available");
  });

  test("chaque refus a sa phrase", () => {
    const errors = ["unknown_hero", "unknown_potion", "hero_busy", "already_healing", "full_health", "potion_missing", "unknown_consumable", "not_enough_gold", "not_hydrated"] as const;
    const texts = errors.map((error) => healErrorText(SAGA, wounded, "po_petite", error));
    expect(new Set(texts).size).toBe(errors.length);
  });
});

describe("toute l'équipe au repos", () => {
  const spent = ["pierre", "chamane", "prince"].reduce((state, id) => withHp(state, id, 0), fresh());

  test("le premier prêt est annoncé, avec son délai et de quoi le soigner", () => {
    const wait = (id: HeroId): number => heroReadyAt(content, spent, id);
    const first = ["pierre", "chamane", "prince"].reduce((a, b) => (wait(b) < wait(a) ? b : a));
    const view = restingTeam(content, spent, T0);
    expect(view?.heroId).toBe(first);
    expect(view?.line).toBe(`${content.heroes[first].name} · ${heroConditionView(content, spent, first, T0).hpNote}`);
    expect(view?.action).toMatch(/^Soigner /);
    expect(restingTeam(content, spent, wait(first))).toBeNull();
  });

  test("rien si un seul peut partir, est en route ou revient", () => {
    expect(restingTeam(content, fresh(), T0)).toBeNull();
    expect(restingTeam(content, withHp(fresh(), "pierre", 0), T0)).toBeNull();
    const away = launch(withHp(withHp(fresh(), "pierre", 0), "chamane", 0), { heroIds: ["prince"] });
    expect(restingTeam(content, away, T0)).toBeNull();
    expect(restingTeam(content, tickMissions(away, away.missions[0].endTime), away.missions[0].endTime)).toBeNull();
  });

  test("une potion agit déjà : on va le voir, il n'y a plus rien à lui donner", () => {
    const team = Object.keys(swornTeam().heroes).reduce<GameState>((state, id) => hurt(state, id, 1), { ...swornTeam(), consumables: { po_petite: 1 } });
    const [id] = Object.keys(team.heroes);
    const drunk = drinkPotion(SAGA, team, id, "po_petite", NOW);
    if (!drunk.ok) throw new Error(drunk.error);
    const view = restingTeam(SAGA, drunk.state, NOW);
    const healing = view !== null && heroConditionView(SAGA, drunk.state, view.heroId, NOW).condition === "healing";
    expect(view?.action).toMatch(healing ? /^Voir / : /^Soigner /);
  });
});

describe("ordre de la colonne", () => {
  test("ceux qui peuvent partir, puis ceux qu'on soigne, les blessés, les absents ; un retour passe devant tout", () => {
    const ids = Object.keys(content.heroes);
    expect(teamOrder(content, fresh(), T0)).toEqual(ids);
    const state = withHp(fresh(), "pierre", 0);
    expect(teamOrder(content, state, T0)).toEqual(["chamane", "prince", "pierre"]);
    const away = launch(state, { heroIds: ["chamane"] });
    expect(teamOrder(content, away, T0)).toEqual(["prince", "pierre", "chamane"]);
    expect(teamOrder(content, tickMissions(away, away.missions[0].endTime), away.missions[0].endTime)[0]).toBe("chamane");
  });
});

describe("voies", () => {
  test("un cran par serment, dans l'ordre du récit ; la voie dominante et ses rangs", () => {
    const view = pathView(SAGA, swornTeam(["ciel", "roc", "ciel"]), "h_a");
    expect(view?.notches.map((n) => [n.oathId, n.state, n.path?.stat, n.choice])).toEqual([
      ["s_un", "sworn", "magie", "Monter"],
      ["s_deux", "sworn", "force", "Tenir"],
      ["s_trois", "sworn", "magie", "Monter"],
    ]);
    expect(view?.dominant).toMatchObject({ id: "ciel", title: "Foudre d'essai", rank: 2 });
    expect(view?.dominant?.ranks.map((r) => [r.rank, r.reached, r.gains[0].amount, r.ability?.id ?? null])).toEqual([
      [1, true, 3, null],
      [2, true, 4, "cap_rare"],
      [3, false, 5, null],
    ]);
    expect(view?.pendingOathId).toBeNull();
    expect(view?.spoken).toContain(`Voie${NBSP}: Le Ciel, rang${NBSP}2 sur 3`);
  });

  test("un serment attend : c'est lui que la marque ouvre ; les suivants sont plus loin", () => {
    const base = swornTeam(["lien"]);
    const waiting = pathView(SAGA, { ...base, stats: { h1: base.stats.h1, h2: base.stats.h2 } }, "h_a");
    expect(waiting?.notches.map((n) => n.state)).toEqual(["sworn", "pending", "ahead"]);
    expect(waiting?.pendingOathId).toBe("s_deux");
    expect(waiting?.spoken).toContain("Un serment t'attend");
    const none = pathView(SAGA, { ...base, stats: {}, flags: {} }, "h_a");
    expect(none).toMatchObject({ dominant: null, pendingOathId: null });
    expect(pathView(SAGA, base, "h_b")).toBeNull();
    expect(pathView(SAGA, base, "personne")).toBeNull();
  });

  test("les niveaux suivent la voie : croissance, capacités, et points des serments dans les totaux", () => {
    const plain = levelLadder(SAGA, swornTeam(), "h_a");
    const state = atLevel(swornTeam(["ciel", "ciel"]), "h_a", 3);
    const ladder = levelLadder(SAGA, state, "h_a");
    expect(gainsText(ladder[1].gains)).toBe("+3 Magie");
    expect(gainsText(plain[1].gains)).not.toBe("+3 Magie");
    expect(ladder[1].abilities.map((a) => a.id)).toEqual(["cap_magie"]);
    // Les capacités des rangs se lisent dans la marque de voie, pas au niveau 1.
    expect(ladder[0].abilities.map((a) => a.id)).toEqual(["cap_avec_a"]);
    const { total, equipment } = heroStats(SAGA, state, "h_a");
    expect(ladder[2].totals).toEqual(STATS.map((stat) => ({ stat, amount: total[stat] - equipment[stat] })));
  });

  test("les barres et leur détail comptent la voie, et la somme des parts est le total", () => {
    const state = atLevel(swornTeam(["ciel", "ciel", "ciel"]), "h_a", 5);
    for (const bar of heroStatBars(SAGA, state, "h_a")) expect(bar.ownShare + bar.gearShare).toBeLessThanOrEqual(1);
    const magic = statSources(SAGA, state, "h_a").find((row) => row.stat === "magie");
    expect(magic?.detail).toContain(`Voie${NBSP}+12`);
    const parts = [...(magic?.detail ?? "").matchAll(/[+\u2212]?\d+/g)].map(([n]) => Number(n.replace("\u2212", "-")));
    expect(parts.reduce((sum, n) => sum + n, 0)).toBe(magic?.total);
  });
});

describe("un bataillon devient un héros", () => {
  const soldiers = (patch: Partial<TroopState> = {}): TroopState => ({ id: "t1", typeId: "tr_a", count: 5, level: 3, xp: 0, deeds: { force: 1, agilite: 3 }, ...patch });
  const camp = (...troops: TroopState[]): GameState => ({ ...swornTeam(), gold: 100, troops });
  const row = (state: GameState, id = "t1") => troopGroups(SAGA, state).flatMap((g) => g.troops).find((t) => t.id === id);

  test("avant : ce qu'il garde, ce qu'il hérite, ce qu'on perd", () => {
    const view = promotionView(SAGA, camp(soldiers()), "t1");
    expect(view).toMatchObject({ typeId: "tr_a", count: 5, leaving: `5${NBSP}soldats`, level: 2, legacy: { stat: "agilite", amount: 4 } });
    // Seulement ce que TOUS ses vétérans savent faire en arrivant : on ne promet rien d'autre.
    const { veterans, abilities } = SAGA.troopTypes.tr_a;
    const known = abilities.filter((id) => veterans.every((v) => SAGA.heroes[v].abilities.some((a) => a.abilityId === id && a.level <= 2)));
    expect(view?.bonus.map((b) => b.id)).toEqual(known);
    expect(view?.spoken).toContain(`Tu perds 5${NBSP}soldats`);
  });

  test("refusé trop tôt, en mission, ou quand tous ses héros sont là : pas d'aperçu, une ligne qui dit pourquoi", () => {
    expect(promotionView(SAGA, camp(soldiers({ level: 2 })), "t1")).toBeNull();
    expect(row(camp(soldiers({ level: 2 })))).toMatchObject({ promotable: false, starLine: `Au niveau${NBSP}3, l'un d'eux devient un héros.` });
    expect(row(camp(soldiers()))).toMatchObject({ promotable: true, starLine: null });
    expect(row(camp(soldiers()))?.spoken).toContain("Un héros peut en sortir.");
    const both = ["v_a1", "v_a2"].reduce((state, id) => addHero(SAGA, state, id, NOW), camp(soldiers()));
    expect(promotionView(SAGA, both, "t1")).toBeNull();
    expect(row(both)?.starLine).toBe(PROMOTE_ERROR_TEXT.no_veteran_left);
    expect(promotionView(SAGA, both, "t99")).toBeNull();
  });

  test("la barre d'expérience mène à l'étoile au dernier niveau, pas avant, ni quand il n'y a plus personne à nommer", () => {
    expect(row(camp(soldiers({ level: 1 })))?.xp.next).toBe(2);
    const near = row(camp(soldiers({ level: 2, xp: 1 })));
    expect(near?.xp.next).toBe("star");
    expect(near?.xp.ratio).toBeGreaterThan(0);
    const both = ["v_a1", "v_a2"].reduce((state, id) => addHero(SAGA, state, id, NOW), camp(soldiers({ level: 2 })));
    expect(row(both)?.xp.next).toBe(3);
    expect(row(camp(soldiers({ level: SAGA.rules.troopMaxLevel })))?.xp).toEqual({ ratio: 1, next: null });
  });

  test("après : le héros que le moteur a tiré, avec son héritage ; ses points se retrouvent dans le détail", () => {
    const promoted = promoteTroop(SAGA, camp(soldiers()), "t1", NOW, () => 0);
    if (!promoted.ok) throw new Error(promoted.error);
    const view = revealView(SAGA, promoted);
    expect(view).toMatchObject({ heroId: "v_a1", name: SAGA.heroes.v_a1.name, level: 2, legacy: { stat: "agilite", amount: 4 }, typeId: "tr_a", soldiers: 5 });
    expect(revealView(SAGA, { ...promoted, troop: { ...promoted.troop, count: 1 } })?.soldiers).toBe(3);
    expect(revealView(SAGA, { ...promoted, heroId: "personne" })).toBeNull();
    const agility = statSources(SAGA, promoted.state, "v_a1").find((r) => r.stat === "agilite");
    expect(agility?.detail).toContain(`Héritage${NBSP}+4`);
    expect(agility?.detail).not.toContain("Don");
    expect(pathView(SAGA, promoted.state, "v_a1")).toBeNull();
  });
});
