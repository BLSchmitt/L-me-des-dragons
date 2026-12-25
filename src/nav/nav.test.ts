import type { MissionResult } from "../game/types";
import {
  INITIAL_NAV,
  TABS,
  back,
  backDepth,
  isAtRoot,
  isTab,
  mountedRoutes,
  pop,
  push,
  replace,
  resetTo,
  routeKey,
  sameRoute,
  selectTab,
  topRoute,
} from "./nav";
import type { Nav, Route, Tab } from "./nav";

// Le modèle ne lit jamais le contenu d'un résultat : un objet opaque suffit.
function fakeResult(): MissionResult {
  return {} as unknown as MissionResult;
}

function deepFreeze<T>(value: T): T {
  if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

const heroPierre: Route = { name: "heroDetail", heroId: "pierre" };
const heroChamane: Route = { name: "heroDetail", heroId: "chamane" };
const missionGnolls: Route = { name: "missionDetail", missionId: "bandits_ravin" };
const missionTroll: Route = { name: "missionDetail", missionId: "troll_montagne" };
const settings: Route = { name: "settings" };
const encounter: Route = { name: "encounter", heroId: "mercenaire" };
const readerChronicle: Route = { name: "reader", chronicleId: "c1" };
const readerChapter: Route = { name: "reader", missionId: "m1" };

function at(tab: Tab, ...stack: Route[]): Nav {
  return deepFreeze({ tab, stack });
}

describe("état de départ", () => {
  test("démarre à la racine de l'Accueil", () => {
    expect(INITIAL_NAV).toEqual({ tab: "home", stack: [] });
    expect(isAtRoot(INITIAL_NAV)).toBe(true);
    expect(topRoute(INITIAL_NAV)).toBeNull();
  });

  test("cinq onglets, dans l'ordre Accueil / Héros / Camp / Missions / Histoire", () => {
    expect(TABS).toEqual(["home", "heroes", "camp", "missions", "story"]);
  });

  test("isTab ne reconnaît que les cinq onglets", () => {
    for (const tab of TABS) expect(isTab(tab)).toBe(true);
    expect(isTab("settings")).toBe(false);
    expect(isTab("")).toBe(false);
    expect(isTab(undefined)).toBe(false);
    expect(isTab(3)).toBe(false);
  });
});

describe("push", () => {
  test("empile un écran sans changer d'onglet", () => {
    const nav = push(at("missions"), missionGnolls);
    expect(nav).toEqual({ tab: "missions", stack: [missionGnolls] });
    expect(topRoute(nav)).toBe(missionGnolls);
    expect(isAtRoot(nav)).toBe(false);
  });

  test("empile par-dessus un écran déjà empilé", () => {
    const nav = push(at("heroes", heroPierre), settings);
    expect(nav.stack).toEqual([heroPierre, settings]);
  });

  test("double appui : empiler l'écran déjà au sommet renvoie la même référence", () => {
    const nav = at("missions", missionGnolls);
    expect(push(nav, { name: "missionDetail", missionId: "bandits_ravin" })).toBe(nav);
    expect(push(at("home", settings), { name: "settings" }).stack).toHaveLength(1);
  });

  test("un écran de même nom mais d'identifiant différent est bien empilé", () => {
    const nav = push(at("missions", missionGnolls), missionTroll);
    expect(nav.stack).toEqual([missionGnolls, missionTroll]);
  });

  test("le même écran peut revenir plus haut dans la pile s'il n'est pas au sommet", () => {
    const nav = push(at("home", heroPierre, missionGnolls), heroPierre);
    expect(nav.stack).toEqual([heroPierre, missionGnolls, heroPierre]);
  });

  test("deux résultats distincts s'empilent, le même résultat non", () => {
    const first: Route = { name: "result", result: fakeResult() };
    const second: Route = { name: "result", result: fakeResult() };
    const nav = at("home", first);
    expect(push(nav, first)).toBe(nav);
    expect(push(nav, { name: "result", result: first.result })).toBe(nav);
    expect(push(nav, second).stack).toHaveLength(2);
  });
});

describe("pop", () => {
  test("dépile le sommet", () => {
    const nav = pop(at("heroes", heroPierre, settings));
    expect(nav).toEqual({ tab: "heroes", stack: [heroPierre] });
  });

  test("retour à la racine de l'onglet d'origine", () => {
    const nav = pop(at("missions", missionGnolls));
    expect(nav).toEqual({ tab: "missions", stack: [] });
    expect(isAtRoot(nav)).toBe(true);
  });

  test("à la racine : même référence, rien ne change", () => {
    const nav = at("story");
    expect(pop(nav)).toBe(nav);
  });
});

describe("replace", () => {
  test("remplace le sommet sans toucher au reste de la pile", () => {
    const result: Route = { name: "result", result: fakeResult() };
    const nav = replace(at("home", heroPierre, result), missionGnolls);
    expect(nav).toEqual({ tab: "home", stack: [heroPierre, missionGnolls] });
  });

  test("à la racine d'un onglet : empile", () => {
    expect(replace(at("heroes"), heroPierre)).toEqual({ tab: "heroes", stack: [heroPierre] });
  });

  test("puis pop revient à l'écran d'avant l'écran remplacé", () => {
    const nav = pop(replace(at("missions", missionGnolls), missionTroll));
    expect(nav).toEqual({ tab: "missions", stack: [] });
  });
});

describe("resetTo et selectTab", () => {
  test("resetTo vide la pile et change d'onglet", () => {
    expect(resetTo(at("missions", missionGnolls, settings), "home")).toEqual({ tab: "home", stack: [] });
  });

  test("resetTo sur l'onglet courant vide quand même la pile", () => {
    expect(resetTo(at("home", settings), "home")).toEqual({ tab: "home", stack: [] });
  });

  test("resetTo déjà à destination : même référence", () => {
    const nav = at("home");
    expect(resetTo(nav, "home")).toBe(nav);
  });

  test("selectTab change d'onglet à la racine", () => {
    for (const tab of TABS) {
      expect(selectTab(at("home"), tab)).toEqual({ tab, stack: [] });
    }
  });

  test("selectTab sur l'onglet déjà affiché : même référence (l'écran remonte son défilement)", () => {
    const nav = at("missions");
    expect(selectTab(nav, "missions")).toBe(nav);
  });

  test("selectTab ne laisse jamais d'écran empilé sous un autre onglet", () => {
    expect(selectTab(at("heroes", heroPierre), "story")).toEqual({ tab: "story", stack: [] });
    expect(selectTab(at("heroes", heroPierre), "heroes")).toEqual({ tab: "heroes", stack: [] });
  });
});

describe("bouton Retour d'Android (DECISIONS §4)", () => {
  const stacked: Array<[string, Route]> = [
    ["Détail héros", heroPierre],
    ["Détail mission", missionGnolls],
    ["Résultat", { name: "result", result: fakeResult() }],
    ["Lecture d'une chronique", readerChronicle],
    ["Relecture d'un chapitre", readerChapter],
    ["Réglages", settings],
    ["Rencontre", encounter],
  ];

  test.each(stacked)("écran empilé (%s) ⇒ dépile, géré", (_label, route) => {
    for (const tab of TABS) {
      const r = back(at(tab, route));
      expect(r.handled).toBe(true);
      expect(r.nav).toEqual({ tab, stack: [] });
    }
  });

  test("ne dépile qu'un écran à la fois", () => {
    const r = back(at("heroes", heroPierre, missionGnolls, settings));
    expect(r.handled).toBe(true);
    expect(r.nav).toEqual({ tab: "heroes", stack: [heroPierre, missionGnolls] });
  });

  test.each<Tab>(["heroes", "camp", "missions", "story"])("racine de l'onglet %s ⇒ Accueil, géré", (tab) => {
    const r = back(at(tab));
    expect(r.handled).toBe(true);
    expect(r.nav).toEqual({ tab: "home", stack: [] });
  });

  test("backDepth compte un Retour de plus hors de l'Accueil, pour chaque onglet", () => {
    for (const tab of TABS) {
      const root = tab === "home" ? 0 : 1;
      expect(backDepth(at(tab))).toBe(root);
      expect(backDepth(at(tab, heroPierre, settings))).toBe(root + 2);
    }
  });

  test("racine de l'Accueil ⇒ non géré, état inchangé (comportement système)", () => {
    const nav = at("home");
    const r = back(nav);
    expect(r.handled).toBe(false);
    expect(r.nav).toBe(nav);
  });

  test("depuis n'importe quel état, des Retours répétés finissent par rendre la main au système", () => {
    let nav: Nav = at("story", readerChronicle, settings, heroChamane);
    let presses = 0;
    for (;;) {
      const r = back(nav);
      if (!r.handled) break;
      nav = r.nav;
      presses += 1;
      expect(presses).toBeLessThan(10);
    }
    expect(presses).toBe(4); // trois écrans dépilés, puis Histoire → Accueil
    expect(nav).toEqual(INITIAL_NAV);
  });
});

describe("routes", () => {
  test("le résultat garde son origine", () => {
    const result = fakeResult();
    const nav = push(at("heroes", heroPierre), { name: "result", result, fromRoute: heroPierre });
    const top = topRoute(nav);
    expect(top).not.toBeNull();
    if (top === null || top.name !== "result") throw new Error("route inattendue");
    expect(top.result).toBe(result);
    expect(top.fromRoute).toBe(heroPierre);
    expect(pop(nav).stack).toEqual([heroPierre]);
  });

  test("routeKey : nom + identifiant, distincte pour chaque écran", () => {
    expect(routeKey(heroPierre)).toBe("heroDetail:pierre");
    expect(routeKey(heroChamane)).toBe("heroDetail:chamane");
    expect(routeKey(missionGnolls)).toBe("missionDetail:bandits_ravin");
    expect(routeKey(settings)).toBe("settings");
    expect(routeKey(encounter)).toBe("encounter:mercenaire");
    expect(routeKey({ name: "result", result: fakeResult() })).toBe("result");
    expect(routeKey(readerChronicle)).toBe("reader:chronicle:c1");
    expect(routeKey(readerChapter)).toBe("reader:chapter:m1");
  });

  test("une chronique et un chapitre de même identifiant ne partagent pas leur clé", () => {
    const chronicle: Route = { name: "reader", chronicleId: "x" };
    const chapter: Route = { name: "reader", missionId: "x" };
    expect(routeKey(chronicle)).not.toBe(routeKey(chapter));
    expect(sameRoute(chronicle, chapter)).toBe(false);
  });

  test("sameRoute compare l'écran, pas la référence", () => {
    expect(sameRoute(heroPierre, { name: "heroDetail", heroId: "pierre" })).toBe(true);
    expect(sameRoute(heroPierre, heroChamane)).toBe(false);
    expect(sameRoute(heroPierre, settings)).toBe(false);
    const result = fakeResult();
    expect(sameRoute({ name: "result", result }, { name: "result", result })).toBe(true);
    expect(sameRoute({ name: "result", result }, { name: "result", result: fakeResult() })).toBe(false);
    expect(sameRoute({ name: "result", result }, settings)).toBe(false);
  });
});

describe("écrans gardés montés", () => {
  const result: Route = { name: "result", result: fakeResult() };
  const shown = (nav: Nav): [string, boolean][] => mountedRoutes(nav).map((m) => [m.key, m.visible]);

  test("rien à la racine ; un seul écran : le sommet, visible", () => {
    expect(shown(at("home"))).toEqual([]);
    expect(shown(at("home", settings))).toEqual([["1:settings", true]]);
  });

  test.each<[string, Route]>([
    ["une page", readerChapter],
    ["une rencontre", encounter],
    ["une mission", missionGnolls],
  ])("%s ouverte sur un résultat : le coffre reste monté, sous la même clé, et reparaît", (_label, route) => {
    const before = at("home", result);
    const over = push(before, route);
    expect(shown(over)).toEqual([
      ["1:result", false],
      [`2:${routeKey(route)}`, true],
    ]);
    expect(back(over).nav).toEqual(before);
    expect(shown(pop(over))).toEqual([["1:result", true]]);
  });

  test("une lecture garde l'écran d'où elle vient ; un autre écran recouvert est démonté", () => {
    expect(shown(at("missions", missionGnolls, readerChronicle))).toEqual([
      ["1:missionDetail:bandits_ravin", false],
      ["2:reader:chronicle:c1", true],
    ]);
    expect(shown(at("heroes", heroPierre, missionGnolls))).toEqual([["2:missionDetail:bandits_ravin", true]]);
  });

  test("soigner un héros depuis la fiche de mission : l'équipe en préparation attend dessous", () => {
    expect(shown(at("missions", missionGnolls, heroPierre))).toEqual([
      ["1:missionDetail:bandits_ravin", false],
      ["2:heroDetail:pierre", true],
    ]);
  });

  test("une rencontre décidée reste montée sous la mission qu'elle vient d'ouvrir", () => {
    const over = push(at("home", encounter), missionGnolls);
    expect(shown(over)).toEqual([
      ["1:encounter:mercenaire", false],
      ["2:missionDetail:bandits_ravin", true],
    ]);
    expect(shown(pop(over))).toEqual([["1:encounter:mercenaire", true]]);
  });

  test("deux résultats superposés ne partagent pas leur clé", () => {
    expect(shown(at("home", result, { name: "result", result: fakeResult() }))).toEqual([
      ["1:result", false],
      ["2:result", true],
    ]);
  });
});

describe("pureté", () => {
  test("aucune fonction ne modifie l'état reçu (états gelés en profondeur)", () => {
    const nav = at("missions", missionGnolls, settings);
    expect(() => {
      push(nav, heroPierre);
      pop(nav);
      replace(nav, heroPierre);
      resetTo(nav, "home");
      selectTab(nav, "story");
      back(nav);
      back(at("heroes"));
      back(at("home"));
    }).not.toThrow();
    expect(nav).toEqual({ tab: "missions", stack: [missionGnolls, settings] });
  });

  test("un changement renvoie un nouvel objet et une nouvelle pile", () => {
    const nav = at("missions", missionGnolls);
    const pushed = push(nav, settings);
    expect(pushed).not.toBe(nav);
    expect(pushed.stack).not.toBe(nav.stack);
    expect(pop(pushed)).not.toBe(pushed);
  });
});

describe("parcours", () => {
  test("parcours de test officiel : Missions → détail → lancement → retour à la liste", () => {
    let nav: Nav = INITIAL_NAV;
    nav = selectTab(nav, "missions");
    nav = push(nav, missionGnolls);
    expect(topRoute(nav)).toEqual(missionGnolls);
    nav = pop(nav); // « Lancer la mission » : retour à l'écran d'origine (+ toast)
    expect(nav).toEqual({ tab: "missions", stack: [] });
    let r = back(nav);
    expect(r).toEqual({ nav: { tab: "home", stack: [] }, handled: true });
    r = back(r.nav);
    expect(r.handled).toBe(false);
  });

  test("lancement depuis le détail d'un héros : retour au détail du héros", () => {
    let nav: Nav = selectTab(INITIAL_NAV, "heroes");
    nav = push(nav, heroPierre);
    nav = push(nav, missionGnolls);
    nav = pop(nav);
    expect(nav).toEqual({ tab: "heroes", stack: [heroPierre] });
  });

  test("collecte depuis l'Accueil : Résultat puis « Continuer » revient à l'Accueil", () => {
    let nav: Nav = push(INITIAL_NAV, { name: "result", result: fakeResult() });
    expect(isAtRoot(nav)).toBe(false);
    nav = pop(nav);
    expect(nav).toEqual(INITIAL_NAV);
  });

  test("appui sur une notification : Accueil, quelle que soit la profondeur", () => {
    const deep = at("story", readerChronicle, settings);
    expect(resetTo(deep, "home")).toEqual(INITIAL_NAV);
  });
});
