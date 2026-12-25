// Bataillons (troupes auxiliaires) sur le CONTENU D'ESSAI : « tr_a » (6 pièces, 8 soldats, puissance 4,
// limite 2 puis 3), « tr_b » (10 pièces, 5 gardes, puissance 9, limite 1) et « tr_c » (8 pièces, 4 mages,
// Magie 7, limite 1 puis 2, fermé tant que « c_unique » n'est pas réussie). Règles d'essai : +2 de
// puissance par niveau, 4 bataillons au plus, limite agrandie pour 10 pièces, niveau 3 au plus,
// pertes 20 % (réussite) / 50 % (échec), −25 % de pertes par niveau sans descendre sous 60 %.
import { cloneContent, FIXTURE, newTeam, withRules } from "./__fixtures__/content";
import { startMission } from "./missions";
import { isTroopBusy, isTroopUnlocked } from "./story";
import {
  addTroopXp,
  capUpgradePrice,
  checkMerge,
  checkRecruit,
  checkUpgradeCap,
  findTroop,
  idleTroops,
  isTroopMaxLevel,
  mergePreview,
  mergeTroops,
  recruitTroop,
  troopCap,
  troopLosses,
  troopPower,
  troopStat,
  troopTotalXp,
  troopXpForLevel,
  troopXpShare,
  troopsOfType,
  upgradeTroopCap,
} from "./troops";
import { GameContent, GameState, TroopState } from "./types";
import { checkInvariants } from "./validate";

const C = FIXTURE;
const rich = (gold = 100, content: GameContent = C): GameState => ({ ...newTeam(content), gold });
const troop = (over: Partial<TroopState> = {}): TroopState => ({ id: "t1", typeId: "tr_a", count: 8, level: 1, xp: 0, ...over });

function recruit(state: GameState, typeId: string, content: GameContent = C): GameState {
  const r = recruitTroop(content, state, typeId);
  if (!r.ok) throw new Error(`recrutement refusé : ${r.error}`);
  expect(checkInvariants(content, r.state)).toEqual([]);
  return r.state;
}
/** État avec ces bataillons, tels quels. */
const withTroops = (...troops: TroopState[]): GameState => ({ ...rich(), troops, nextTroopSeq: troops.length + 1 });

describe("recrutement", () => {
  it("une partie neuve n'a aucun bataillon ; ses limites sont celles de départ de chaque type", () => {
    const state = newTeam(C);
    expect(state.troops).toEqual([]);
    expect(state.troopCaps).toEqual({ tr_a: 2, tr_b: 1, tr_c: 1 });
    expect(state.nextTroopSeq).toBe(1);
    expect(state.gold).toBe(12); // rules.startingGold
  });

  it("recrute un bataillon COMPLET, de niveau 1, contre son coût en or commun", () => {
    const state = newTeam(C);
    const r = recruitTroop(C, state, "tr_a");
    if (!r.ok) throw new Error(r.error);
    expect(r.troop).toEqual({ id: "t1", typeId: "tr_a", count: 8, level: 1, xp: 0 });
    expect(r.state.gold).toBe(12 - 6);
    expect(r.state.troops).toEqual([r.troop]);
    expect(r.state.nextTroopSeq).toBe(2);
    expect(state.troops).toEqual([]); // l'état d'origine n'est pas modifié
    expect(findTroop(r.state, "t1")).toBe(r.troop);
    expect(findTroop(r.state, "t9")).toBeUndefined();
    expect(checkInvariants(C, r.state)).toEqual([]);
  });

  it("les ids ne sont jamais réutilisés, même après la disparition d'un bataillon", () => {
    let state = recruit(recruit(rich(), "tr_a"), "tr_b");
    expect(state.troops.map((t) => t.id)).toEqual(["t1", "t2"]);
    state = { ...state, troops: state.troops.filter((t) => t.id !== "t1") };
    expect(recruit(state, "tr_a").troops.map((t) => t.id)).toEqual(["t2", "t3"]);
  });

  it("limite par type : pas plus de bataillons que la limite actuelle du type", () => {
    const state = recruit(recruit(rich(), "tr_a"), "tr_a");
    expect(troopsOfType(state, "tr_a")).toHaveLength(2);
    expect(troopCap(C, state, "tr_a")).toBe(2);
    expect(checkRecruit(C, state, "tr_a")).toBe("cap_reached");
    expect(recruitTroop(C, state, "tr_a")).toEqual({ ok: false, error: "cap_reached" });
    expect(checkRecruit(C, state, "tr_b")).toBeNull(); // la limite est PAR type
  });

  it("limite d'ensemble : rules.maxTroopsTotal, tous types confondus", () => {
    const small = withRules({ maxTroopsTotal: 2 });
    const state = recruit(recruit(rich(100, small), "tr_a", small), "tr_b", small);
    expect(checkRecruit(small, state, "tr_a")).toBe("camp_full"); // 1 sur 2 de ce type, mais le camp est plein
    expect(checkRecruit(C, state, "tr_a")).toBeNull(); // avec la règle d'essai (4), il reste de la place
  });

  it("pas assez d'or : refus, rien ne change", () => {
    const state = rich(5);
    expect(checkRecruit(C, state, "tr_a")).toBe("not_enough_gold");
    expect(recruitTroop(C, state, "tr_a")).toEqual({ ok: false, error: "not_enough_gold" });
    expect(checkRecruit(C, rich(6), "tr_a")).toBeNull(); // le prix exact suffit
    expect(recruit(rich(6), "tr_a").gold).toBe(0);
  });

  it("type inconnu : refus, jamais d'exception", () => {
    for (const bad of ["fantome", "", "constructor", "__proto__"]) {
      expect(recruitTroop(C, rich(), bad)).toEqual({ ok: false, error: "unknown_type" });
      expect(troopCap(C, rich(), bad)).toBe(0);
      expect(capUpgradePrice(C, rich(), bad)).toBeNull();
      expect(upgradeTroopCap(C, rich(), bad)).toEqual({ ok: false, error: "unknown_type" });
    }
  });
});

describe("agrandir la limite d'un type", () => {
  it("prix = capUpgradeCost × (limite actuelle − limite de départ + 1), jusqu'à la limite maximale", () => {
    const state = rich();
    expect(capUpgradePrice(C, state, "tr_a")).toBe(10);
    const r = upgradeTroopCap(C, state, "tr_a");
    if (!r.ok) throw new Error(r.error);
    expect(r).toMatchObject({ cap: 3, price: 10 });
    expect(r.state.gold).toBe(90);
    expect(r.state.troopCaps).toEqual({ tr_a: 3, tr_b: 1, tr_c: 1 });
    expect(troopCap(C, r.state, "tr_a")).toBe(3);
    expect(checkInvariants(C, r.state)).toEqual([]);
    // limite maximale atteinte
    expect(capUpgradePrice(C, r.state, "tr_a")).toBeNull();
    expect(checkUpgradeCap(C, r.state, "tr_a")).toBe("cap_max");
    expect(upgradeTroopCap(C, r.state, "tr_a")).toEqual({ ok: false, error: "cap_max" });
  });

  it("le prix monte à chaque agrandissement (10, 20, 30…)", () => {
    const content = cloneContent();
    content.troopTypes.tr_a.maxCap = 5;
    let state = rich(100, content);
    const prices: number[] = [];
    for (;;) {
      const r = upgradeTroopCap(content, state, "tr_a");
      if (!r.ok) break;
      prices.push(r.price);
      state = r.state;
    }
    expect(prices).toEqual([10, 20, 30]);
    expect(state.gold).toBe(40);
    expect(troopCap(content, state, "tr_a")).toBe(5);
  });

  it("un type dont la limite de départ est déjà la maximale ne s'agrandit pas", () => {
    expect(checkUpgradeCap(C, rich(), "tr_b")).toBe("cap_max");
  });

  it("pas assez d'or : refus, rien ne change", () => {
    const state = rich(9);
    expect(checkUpgradeCap(C, state, "tr_a")).toBe("not_enough_gold");
    expect(upgradeTroopCap(C, state, "tr_a")).toEqual({ ok: false, error: "not_enough_gold" });
  });

  it("la limite agrandie permet de recruter un bataillon de plus", () => {
    let state = recruit(recruit(rich(), "tr_a"), "tr_a");
    expect(checkRecruit(C, state, "tr_a")).toBe("cap_reached");
    const r = upgradeTroopCap(C, state, "tr_a");
    if (!r.ok) throw new Error(r.error);
    state = recruit(r.state, "tr_a");
    expect(troopsOfType(state, "tr_a")).toHaveLength(3);
    expect(checkRecruit(C, state, "tr_a")).toBe("cap_reached");
  });

  it("une limite illisible ou hors bornes dans l'état est ramenée entre le départ et le maximum", () => {
    expect(troopCap(C, { ...rich(), troopCaps: {} }, "tr_a")).toBe(2);
    expect(troopCap(C, { ...rich(), troopCaps: { tr_a: 99 } }, "tr_a")).toBe(3);
    expect(troopCap(C, { ...rich(), troopCaps: { tr_a: 0 } }, "tr_a")).toBe(2);
    expect(troopCap(C, { ...rich(), troopCaps: { tr_a: NaN } }, "tr_a")).toBe(2);
  });
});

describe("puissance d'un bataillon", () => {
  it("round((points du type + troopPowerPerLevel × (niveau − 1)) × effectif / effectif complet)", () => {
    expect(troopPower(C, troop())).toBe(4);
    expect(troopPower(C, troop({ count: 6 }))).toBe(3);
    expect(troopPower(C, troop({ count: 3 }))).toBe(2); // 1,5 arrondi à 2
    expect(troopPower(C, troop({ level: 2 }))).toBe(4 + 2);
    expect(troopPower(C, troop({ level: 3, count: 4 }))).toBe(4); // (4 + 4) × 4 / 8 : l'expérience se perd avec les hommes
    expect(troopPower(C, troop({ typeId: "tr_b", count: 5 }))).toBe(9);
    expect(troopPower(C, troop({ typeId: "tr_b", count: 2 }))).toBe(4); // 3,6 arrondi à 4
    expect(troopPower(withRules({ troopPowerPerLevel: 0 }), troop({ level: 3 }))).toBe(4);
  });

  it("au moins 1 tant qu'il reste un homme ; 0 pour un type inconnu", () => {
    const content = cloneContent();
    content.troopTypes.tr_a.stats.force = 1;
    content.troopTypes.tr_a.stats.agilite = 0;
    expect(troopPower(content, troop({ count: 1 }))).toBe(1); // 0,125 arrondi à 0, relevé à 1
    expect(troopPower(C, troop({ typeId: "fantome" }))).toBe(0);
  });
});

describe("caractéristiques d'un bataillon", () => {
  it("il apporte ce qu'on lui demande, et rien dans une caractéristique où il n'a aucun point", () => {
    expect([troopPower(C, troop(), "force"), troopPower(C, troop(), "agilite"), troopPower(C, troop(), "magie")]).toEqual([4, 2, 0]);
    // l'expérience n'invente pas une caractéristique absente
    expect(troopPower(C, troop({ level: 3 }), "magie")).toBe(0);
    expect(troopPower(C, troop({ typeId: "tr_c", count: 4 }), "force")).toBe(1);
    expect(troopPower(C, troop({ typeId: "tr_c", count: 4 }), "magie")).toBe(7);
  });

  it("mission de Meneur (ou aucune demande) : il sert avec sa meilleure caractéristique", () => {
    expect(troopStat(C.troopTypes.tr_a, "meneur")).toBe("force");
    expect(troopStat(C.troopTypes.tr_c, "meneur")).toBe("magie");
    expect(troopStat(C.troopTypes.tr_c)).toBe("magie");
    expect(troopStat(C.troopTypes.tr_c, "agilite")).toBe("agilite");
    expect(troopPower(C, troop({ typeId: "tr_c", count: 4 }), "meneur")).toBe(7);
    expect(troopPower(C, troop({ typeId: "tr_c", count: 4 }))).toBe(7);
  });
});

describe("types verrouillés", () => {
  const opened = (): GameState => ({ ...rich(), stats: { c_unique: { successes: 1, failures: 0, declines: 0 } } });

  it("tant que sa condition n'est pas remplie : ni recrutement, ni agrandissement, même avec de l'or", () => {
    const state = rich(1000);
    expect([isTroopUnlocked(C, state, "tr_a"), isTroopUnlocked(C, state, "tr_c"), isTroopUnlocked(C, state, "fantome")]).toEqual([true, false, false]);
    expect(recruitTroop(C, state, "tr_c")).toEqual({ ok: false, error: "locked" });
    expect(upgradeTroopCap(C, state, "tr_c")).toEqual({ ok: false, error: "locked" });
    // un échec ne suffit pas
    expect(checkRecruit(C, { ...state, stats: { c_unique: { successes: 0, failures: 3, declines: 1 } } }, "tr_c")).toBe("locked");
  });

  it("« verrouillé » passe avant l'or et la limite : la raison affichée est la vraie", () => {
    expect(checkRecruit(C, rich(0), "tr_c")).toBe("locked");
    expect(checkUpgradeCap(C, rich(0), "tr_c")).toBe("locked");
  });

  it("une fois la condition remplie, il se recrute et sa limite s'agrandit", () => {
    const state = recruit(opened(), "tr_c");
    expect(state.troops).toEqual([{ id: "t1", typeId: "tr_c", count: 4, level: 1, xp: 0 }]);
    expect(checkRecruit(C, state, "tr_c")).toBe("cap_reached");
    const raised = upgradeTroopCap(C, state, "tr_c");
    expect(raised).toMatchObject({ ok: true, cap: 2, price: 10 });
  });

  it("en mode triche, tous les types sont ouverts", () => {
    expect(checkRecruit(C, { ...rich(), flags: { triche: "1" } }, "tr_c")).toBeNull();
  });
});

describe("expérience des bataillons", () => {
  it("part d'XP : floor(XP de la mission × troopXpShare)", () => {
    expect(troopXpShare(C, 30)).toBe(7); // 7,5
    expect(troopXpShare(C, 7)).toBe(1); // 1,75
    expect(troopXpShare(C, 0)).toBe(0);
    expect(troopXpShare(withRules({ troopXpShare: 0.5 }), 30)).toBe(15);
    expect(troopXpShare(C, NaN)).toBe(0);
  });

  it("leurs propres paliers (troopXpPerLevel, puis troopXpRise de plus à chaque niveau), jusqu'à troopMaxLevel où l'XP reste à 0", () => {
    expect([1, 2, 3].map((level) => troopXpForLevel(C, level))).toEqual([40, 100, 180]);
    expect(addTroopXp(C, troop(), 39)).toMatchObject({ level: 1, xp: 39 });
    expect(addTroopXp(C, troop(), 40)).toMatchObject({ level: 2, xp: 0 });
    expect(addTroopXp(C, troop(), 139)).toMatchObject({ level: 2, xp: 99 });
    expect(addTroopXp(C, troop(), 140)).toMatchObject({ level: 3, xp: 0 });
    expect(addTroopXp(C, troop(), 10_000)).toMatchObject({ level: 3, xp: 0 });
    expect(isTroopMaxLevel(C, 3)).toBe(true);
    expect(isTroopMaxLevel(C, 2)).toBe(false);
    const top = troop({ level: 3 });
    expect(addTroopXp(C, top, 500)).toBe(top);
    expect(addTroopXp(withRules({ troopMaxLevel: 2 }), troop(), 10_000)).toMatchObject({ level: 2, xp: 0 });
  });

  it("rend le même objet si rien ne change, et ne touche ni à l'effectif ni au type", () => {
    const t = troop({ count: 5, xp: 12 });
    expect(addTroopXp(C, t, 0)).toBe(t);
    expect(addTroopXp(C, t, -3)).toBe(t);
    expect(addTroopXp(C, t, NaN)).toBe(t);
    expect(addTroopXp(C, t, 10)).toEqual({ ...t, xp: 22 });
  });

  it("XP cumulée depuis le niveau 1", () => {
    expect(troopTotalXp(C, troop({ xp: 12 }))).toBe(12);
    expect(troopTotalXp(C, troop({ level: 2, xp: 10 }))).toBe(50);
    expect(troopTotalXp(C, troop({ level: 3 }))).toBe(140);
  });
});

describe("pertes d'un bataillon", () => {
  it("réussite : round(effectif × troopLossOnSuccess) ; échec : round(effectif × troopLossOnFailure)", () => {
    expect(troopLosses(C, troop(), true, 1)).toBe(2); // 8 × 0,2 = 1,6
    expect(troopLosses(C, troop(), false, 1)).toBe(4); // 8 × 0,5
    expect(troopLosses(C, troop({ count: 2 }), true, 1)).toBe(0); // 0,4 : une réussite peut ne rien coûter
    expect(troopLosses(C, troop({ typeId: "tr_b", count: 5 }), false, 1)).toBe(3); // 2,5 arrondi à 3
  });

  it("les pertes se comptent sur l'effectif ACTUEL, pas sur l'effectif complet", () => {
    expect(troopLosses(C, troop({ count: 4 }), false, 1)).toBe(2);
    expect(troopLosses(C, troop({ count: 4 }), true, 1)).toBe(1); // 0,8
  });

  it("niveau : chaque niveau au-delà du premier réduit les pertes, sans descendre sous troopLossMinFactor", () => {
    expect(troopLosses(C, troop({ level: 2 }), false, 1)).toBe(3); // 8 × 0,5 × 0,75
    expect(troopLosses(C, troop({ level: 2 }), true, 1)).toBe(1); // 8 × 0,2 × 0,75 = 1,2
    expect(troopLosses(C, troop({ level: 3 }), false, 1)).toBe(2); // plancher 0,6 (et non 0,5) : 8 × 0,5 × 0,6 = 2,4
    expect(troopLosses(withRules({ troopLossMinFactor: 0 }), troop({ level: 3 }), false, 1)).toBe(2); // 8 × 0,5 × 0,5
    expect(troopLosses(withRules({ troopLossReductionPerLevel: 0 }), troop({ level: 3 }), false, 1)).toBe(4);
  });

  it("consommable de soin : le facteur multiplie les pertes", () => {
    expect(troopLosses(C, troop(), false, 0.5)).toBe(2);
    expect(troopLosses(C, troop(), true, 0.5)).toBe(1); // 0,8
    expect(troopLosses(C, troop(), true, 0)).toBe(0);
  });

  it("échec : toujours au moins 1 perte, même avec un soin total ; jamais plus que l'effectif", () => {
    expect(troopLosses(C, troop(), false, 0)).toBe(1);
    expect(troopLosses(C, troop({ count: 1 }), false, 1)).toBe(1);
    expect(troopLosses(withRules({ troopLossOnFailure: 1 }), troop({ count: 3 }), false, 1)).toBe(3);
    expect(troopLosses(withRules({ troopLossOnFailure: 5 }), troop({ count: 3 }), false, 1)).toBe(3);
    expect(troopLosses(C, troop(), false, NaN)).toBe(4); // facteur illisible : ignoré
  });
});

describe("fusion de renfort", () => {
  it("additionne les effectifs dans la limite d'un bataillon complet ; le second disparaît, le premier garde son id", () => {
    const state = withTroops(troop({ id: "t1", count: 3 }), troop({ id: "t2", count: 4 }));
    const r = mergeTroops(C, state, "t1", "t2");
    if (!r.ok) throw new Error(r.error);
    expect(r.troop).toEqual({ id: "t1", typeId: "tr_a", count: 7, level: 1, xp: 0 });
    expect(r.state.troops).toEqual([r.troop]);
    expect(r.state.gold).toBe(state.gold); // la fusion ne coûte rien
    expect(r.state.nextTroopSeq).toBe(state.nextTroopSeq);
    expect(checkInvariants(C, r.state)).toEqual([]);
    // dans l'autre sens, c'est l'autre id qui reste
    const other = mergeTroops(C, state, "t2", "t1");
    expect(other.ok && other.troop.id).toBe("t2");
  });

  it("l'excédent est perdu : jamais plus que l'effectif complet", () => {
    const state = withTroops(troop({ id: "t1", count: 6 }), troop({ id: "t2", count: 5 }));
    const r = mergeTroops(C, state, "t1", "t2");
    expect(r.ok && r.troop.count).toBe(8);
    // un bataillon complet peut absorber un bataillon entamé (seul « tous deux complets » est refusé)
    const full = withTroops(troop({ id: "t1", count: 8 }), troop({ id: "t2", count: 1 }));
    expect(checkMerge(C, full, "t1", "t2")).toBeNull();
  });

  it("XP : moyenne des XP cumulées pondérée par les effectifs, arrondie au supérieur, reconvertie en niveau", () => {
    // t1 : 4 hommes, niveau 2 + 10 XP (50 cumulées) ; t2 : 2 recrues (0) -> (50 × 4 + 0 × 2) / 6 = 33,33 -> 34 (arrondi au supérieur)
    const state = withTroops(troop({ id: "t1", count: 4, level: 2, xp: 10 }), troop({ id: "t2", count: 2 }));
    expect(mergePreview(C, state, "t1", "t2")).toEqual({ id: "t1", typeId: "tr_a", count: 6, level: 1, xp: 34 });
    // compte rond : (51 × 1 + 0 × 2) / 3 = 17
    expect(mergePreview(C, withTroops(troop({ id: "t1", count: 1, level: 2, xp: 11 }), troop({ id: "t2", count: 2 })), "t1", "t2")).toMatchObject({ level: 1, xp: 17 });
    // deux vétérans du même niveau le restent
    const veterans = withTroops(troop({ id: "t1", count: 3, level: 3 }), troop({ id: "t2", count: 2, level: 3 }));
    expect(mergePreview(C, veterans, "t1", "t2")).toEqual({ id: "t1", typeId: "tr_a", count: 5, level: 3, xp: 0 });
  });

  it("l'aperçu est exactement ce que fait la fusion, et vaut null quand elle est refusée", () => {
    const state = withTroops(troop({ id: "t1", count: 4, level: 2, xp: 10 }), troop({ id: "t2", count: 2 }));
    const r = mergeTroops(C, state, "t1", "t2");
    expect(r.ok && r.troop).toEqual(mergePreview(C, state, "t1", "t2"));
    expect(mergePreview(C, state, "t1", "t1")).toBeNull();
  });

  it("refusée : bataillon inconnu, le même deux fois, types différents, tous deux complets", () => {
    const state = withTroops(
      troop({ id: "t1" }),
      troop({ id: "t2" }),
      troop({ id: "t3", typeId: "tr_b", count: 2 }),
      troop({ id: "t4", count: 3 })
    );
    expect(checkMerge(C, state, "t1", "t9")).toBe("unknown_troop");
    expect(checkMerge(C, state, "t9", "t1")).toBe("unknown_troop");
    expect(checkMerge(C, state, "t4", "t4")).toBe("same_troop");
    expect(checkMerge(C, state, "t4", "t3")).toBe("different_types");
    expect(checkMerge(C, state, "t1", "t2")).toBe("both_full");
    expect(mergeTroops(C, state, "t1", "t2")).toEqual({ ok: false, error: "both_full" });
    expect(checkMerge(C, state, "t1", "t4")).toBeNull();
    for (const bad of [null, undefined, 42, {}, "__proto__"] as unknown as string[]) {
      expect(() => mergeTroops(C, state, bad, "t1")).not.toThrow();
      expect(mergeTroops(C, state, bad, "t1").ok).toBe(false);
    }
  });

  it("refusée si l'un des deux est en mission ; un bataillon en mission n'est pas « au camp »", () => {
    const state = withTroops(troop({ id: "t1", count: 3 }), troop({ id: "t2", count: 4 }));
    const started = startMission(C, state, "c_equipe", { heroIds: ["h_a"], troopIds: ["t2"] }, null, 0, () => 0);
    if (!started.ok) throw new Error(started.error);
    expect(isTroopBusy(started.state, "t2")).toBe(true);
    expect(isTroopBusy(started.state, "t1")).toBe(false);
    expect(idleTroops(started.state).map((t) => t.id)).toEqual(["t1"]);
    expect(checkMerge(C, started.state, "t1", "t2")).toBe("troop_busy");
    expect(checkMerge(C, started.state, "t2", "t1")).toBe("troop_busy");
    expect(mergeTroops(C, started.state, "t1", "t2")).toEqual({ ok: false, error: "troop_busy" });
  });

  it("libère une place sous la limite du type", () => {
    let state = recruit(recruit(rich(), "tr_a"), "tr_a");
    state = { ...state, troops: state.troops.map((t) => ({ ...t, count: 3 })) };
    expect(checkRecruit(C, state, "tr_a")).toBe("cap_reached");
    const merged = mergeTroops(C, state, "t1", "t2");
    if (!merged.ok) throw new Error(merged.error);
    expect(checkRecruit(C, merged.state, "tr_a")).toBeNull();
  });
});
