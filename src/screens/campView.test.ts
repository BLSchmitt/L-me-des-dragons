// Aides pures des écrans Héros, Camp et Accueil, sur le contenu réel (les phrases) : les règles elles-mêmes
// sont testées avec le moteur. Les états sont fabriqués par le moteur chaque fois que c'est possible.
import { content } from "../data";
import {
  buyConsumable,
  equipItem,
  heroMaxHp,
  heroReadyAt,
  mergePreview,
  minHpToStart,
  newGame,
  recruitTroop,
  startMission,
  tickMissions,
  troopPower,
  unequipSlot,
  upgradeTroopCap,
} from "../game/engine";
import type { GameContent, GameState, HeroId, Party, TroopState } from "../game/engine";
import {
  MERGE_ERROR_TEXT,
  abilityRows,
  boughtToast,
  buyErrorText,
  campItemRows,
  campSummary,
  capUpgradeErrorText,
  consumableRows,
  crewBackLine,
  heroConditionView,
  heroItemRows,
  mergePreviewView,
  mergeStep,
  mergedToast,
  recruitErrorText,
  recruitedToast,
  reservedLabel,
  toHero,
  troopGroups,
  troopTitle,
  upgradedToast,
  validDraft,
} from "./campView";
import type { TroopGroup } from "./campView";

const NBSP = "\u00A0";
const T0 = 1_000_000;

function fresh(patch: Partial<GameState> = {}): GameState {
  return { ...newGame(content), ...patch };
}

function troop(id: string, count: number, patch: Partial<TroopState> = {}): TroopState {
  return { id, typeId: "archers_chasseurs", count, level: 1, xp: 0, ...patch };
}

function withHp(state: GameState, heroId: HeroId, hp: number): GameState {
  return { ...state, heroes: { ...state.heroes, [heroId]: { ...state.heroes[heroId], hp, hpAt: T0 } } };
}

function launch(state: GameState, party: Party): GameState {
  const started = startMission(content, state, "bandits_ravin", party, content.missions.bandits_ravin.choice?.options[0].id ?? null, T0, () => 0);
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

  test("blessé : le délai vient du moteur, l'accord suit le nom", () => {
    const state = withHp(withHp(fresh(), "pierre", 0), "chamane", 0);
    const wait = heroReadyAt(content, state, "pierre") - T0;
    expect(wait).toBe(150_000);
    const pierre = heroConditionView(content, state, "pierre", T0);
    expect(pierre).toMatchObject({ condition: "wounded", short: "Blessé", hpNote: "Blessé · prêt dans 2:30" });
    expect(pierre.spoken).toBe(`blessé, prêt dans 2${NBSP}minutes 30${NBSP}secondes`);
    expect(heroConditionView(content, state, "chamane", T0)).toMatchObject({
      short: "Blessée",
      hpNote: "Blessée · prête dans 2:30",
    });
    // Au moment annoncé, il est prêt.
    expect(heroConditionView(content, state, "pierre", T0 + wait).condition).toBe("available");
  });

  test("blessé sans récupération possible : aucun délai n'est promis", () => {
    const frozen: GameContent = { ...content, rules: { ...content.rules, heroHpRegenPerMinute: 0 } };
    const view = heroConditionView(frozen, withHp(fresh(), "pierre", 0), "pierre", T0);
    expect(view.hpNote).toBe("Blessé · a besoin de repos");
    expect(view.spoken).toBe("blessé");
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

describe("inventaire commun", () => {
  test("départ : les exclusifs des autres sont réservés, ce que le héros porte n'est pas répété", () => {
    const rows = heroItemRows(content, fresh(), "chamane");
    expect(rows.map((r) => [r.id, r.canEquip, r.note])).toEqual([
      ["epee_steampunk", false, "Réservé au Prince"],
      ["marteau_fer", false, "Réservé à Pierre"],
    ]);
  });

  test("les objets équipables d'abord, avec l'écart ; un objet pris est « Porté par »", () => {
    const base = fresh();
    const stocked = { ...base, inventory: { ...base.inventory, poignard_fiole: 1, armure_cuir: 2, fiole_poison: 1 } };
    const rows = heroItemRows(content, stocked, "pierre");
    expect(rows.map((r) => [r.id, r.canEquip, r.note, r.tone])).toEqual([
      ["poignard_fiole", true, "+1 par rapport à l'objet équipé", "better"],
      ["armure_cuir", true, "Emplacement vide", "better"],
      ["fiole_poison", true, "Emplacement vide", "better"],
      ["epee_steampunk", false, "Réservé au Prince", "blocked"],
      ["gant_cuivre", false, "Réservé à la Chamane", "blocked"],
    ]);
    expect(rows[1].detail).toBe(`Armure · +2 de puissance · 2${NBSP}libres`);

    const taken = equipItem(content, stocked, "chamane", "fiole_poison");
    expect(heroItemRows(content, taken, "pierre").find((r) => r.id === "fiole_poison")).toMatchObject({
      canEquip: false,
      note: "Porté par la Chamane",
    });
    // Le Prince, lui, perdrait un point avec le poignard.
    expect(heroItemRows(content, stocked, "prince")[0]).toMatchObject({ note: "\u22121 par rapport à l'objet équipé", tone: "worse" });
  });

  test("héros inconnu : liste vide", () => {
    expect(heroItemRows(content, fresh(), "personne")).toEqual([]);
  });

  test("vu du camp : qui porte quoi, ce qui est libre, à qui c'est réservé", () => {
    const base = fresh();
    let state: GameState = { ...base, inventory: { ...base.inventory, armure_cuir: 3 } };
    state = unequipSlot(state, "pierre", "weapon");
    state = equipItem(content, equipItem(content, state, "pierre", "armure_cuir"), "chamane", "armure_cuir");
    const rows = campItemRows(content, state);
    expect(rows.map((r) => [r.id, r.whereabouts, r.reserved])).toEqual([
      ["epee_steampunk", "Porté par le Prince", "Réservé au Prince"],
      ["marteau_fer", "Libre", "Réservé à Pierre"],
      ["armure_cuir", `Porté par Pierre et la Chamane · 1${NBSP}libre`, null],
      ["gant_cuivre", "Porté par la Chamane", "Réservé à la Chamane"],
    ]);
    expect(campItemRows(content, fresh({ inventory: {} }))).toEqual([]);
  });
});

describe("bataillons", () => {
  test("un groupe par type, même vide ; prix et gains", () => {
    const groups = troopGroups(content, fresh());
    expect(groups.map((g) => g.typeId)).toEqual(Object.keys(content.troopTypes));
    expect(groups[0]).toMatchObject({
      counter: `0${NBSP}/${NBSP}3`,
      recruit: { price: 15, gain: `10${NBSP}archers · Puissance${NBSP}5`, reason: null },
      upgrade: { price: 40, gain: `Limite${NBSP}: 3 → 4${NBSP}bataillons`, reason: `Il te manque 7${NBSP}pièces.` },
      troops: [],
    });
  });

  test("ligne d'un bataillon : effectif, niveau, XP, puissance du moteur, état", () => {
    const t = troop("t4", 7, { level: 2, xp: 40 });
    const row = group(fresh({ troops: [t] })).troops[0];
    expect(row).toMatchObject({ title: `Bataillon nº${NBSP}4`, count: 7, size: 10, away: null });
    expect(row.stats).toBe(`Niveau${NBSP}2 · 40${NBSP}/${NBSP}200${NBSP}XP · Puissance${NBSP}${troopPower(content, t)}`);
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
    expect(campSummary(two)).toBe(`2${NBSP}bataillons au camp`);
    expect(campSummary(launch(two, { heroIds: ["pierre"], troopIds: ["t1"] }))).toBe(`1${NBSP}bataillon au camp · 1 en mission`);
    expect(campSummary(launch(two, { heroIds: ["pierre"], troopIds: ["t1", "t2"] }))).toBe(`2${NBSP}bataillons en mission`);
  });

  test("toasts", () => {
    const recruited = recruitTroop(content, fresh(), "mages");
    if (!recruited.ok) throw new Error(recruited.error);
    expect(recruitedToast(content, recruited.troop)).toBe(`Bataillon nº${NBSP}1 recruté${NBSP}: 6${NBSP}apprentis.`);
    const upgraded = upgradeTroopCap(content, fresh({ gold: 40 }), "mages");
    if (!upgraded.ok) throw new Error(upgraded.error);
    expect(upgradedToast(content, "mages", upgraded.cap)).toBe(`Apprentis mages${NBSP}: 3${NBSP}bataillons au plus.`);
  });
});

describe("fusion", () => {
  const camp = fresh({
    troops: [troop("t1", 7), troop("t2", 5, { xp: 60 }), troop("t3", 10), troop("t4", 10), troop("t5", 10, { typeId: "fantassins" })],
  });

  test("sans brouillon : proposée s'il y a un autre bataillon du type", () => {
    expect(mergeStep(content, camp, null, "t1")).toEqual({ step: "start" });
    expect(mergeStep(content, camp, null, "t5")).toEqual({ step: "none" });
    expect(mergeStep(content, camp, null, "t99")).toEqual({ step: "none" });
  });

  test("premier appui, second appui, refus du moteur", () => {
    const draft = { aId: "t3", bId: null };
    expect(mergeStep(content, camp, draft, "t3")).toEqual({ step: "source" });
    expect(mergeStep(content, camp, draft, "t1")).toEqual({ step: "target" });
    expect(mergeStep(content, camp, { aId: "t3", bId: "t1" }, "t1")).toEqual({ step: "chosen" });
    expect(mergeStep(content, camp, draft, "t4")).toEqual({ step: "refused", reason: MERGE_ERROR_TEXT.both_full });
    // Un autre type garde son propre état : la fusion en cours ne le concerne pas.
    expect(mergeStep(content, camp, draft, "t5")).toEqual({ step: "none" });
  });

  test("un bataillon en mission : ni départ de fusion, ni cible", () => {
    const away = launch(camp, { heroIds: ["pierre"], troopIds: ["t2"] });
    expect(mergeStep(content, away, null, "t2")).toEqual({ step: "none" });
    expect(mergeStep(content, away, { aId: "t1", bId: null }, "t2")).toEqual({ step: "refused", reason: MERGE_ERROR_TEXT.troop_busy });
    expect(validDraft(content, away, { aId: "t2", bId: null })).toBeNull();
    expect(validDraft(content, away, { aId: "t1", bId: "t2" })).toEqual({ aId: "t1", bId: null });
  });

  test("brouillon : gardé tant qu'il est permis, abandonné si le bataillon a disparu", () => {
    const draft = { aId: "t1", bId: "t2" };
    expect(validDraft(content, camp, draft)).toBe(draft);
    expect(validDraft(content, camp, null)).toBeNull();
    expect(validDraft(content, camp, { aId: "t99", bId: null })).toBeNull();
  });

  test("aperçu : celui du moteur, avec les hommes en trop", () => {
    const merged = mergePreview(content, camp, "t1", "t2");
    if (merged === null) throw new Error("fusion refusée");
    const view = mergePreviewView(content, camp, "t1", "t2");
    expect(view).toMatchObject({ count: 10, size: 10, warning: `2${NBSP}archers en trop quitteront le camp.` });
    expect(view?.stats).toContain(`Puissance${NBSP}${troopPower(content, merged)}`);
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
