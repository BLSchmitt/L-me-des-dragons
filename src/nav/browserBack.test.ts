import { attachBrowserBack } from "./browserBack";
import type { BrowserBackWindow } from "./browserBack";
import { INITIAL_NAV, back, backDepth, push, selectTab } from "./nav";
import type { Nav } from "./nav";
import { createSheetStack } from "./sheets";

interface Entry {
  state: unknown;
  /** Chrome saute au Retour une entrée qui en a créé une autre sans geste du joueur. */
  skippable: boolean;
}

/**
 * Faux historique de navigateur, avec les deux comportements de Chrome qui comptent ici :
 *  - `history.go` est ASYNCHRONE (appliqué par `flush`) ;
 *  - une entrée qui pose une autre entrée sans geste du joueur est sautée par le bouton Retour, et un
 *    geste ne vaut que jusqu'au prochain changement d'entrée.
 * L'entrée 0 est une AUTRE page (sauf `alone`) : y arriver, c'est avoir quitté le jeu.
 */
function fakeWindow({ initialState = null as unknown, alone = false } = {}) {
  const entries: Entry[] = alone ? [{ state: initialState, skippable: false }] : [
    { state: "page-precedente", skippable: false },
    { state: initialState, skippable: false },
  ];
  const first = alone ? 0 : 1;
  let index = first;
  let left = false;
  let gesture = false;
  const pending: number[] = [];
  const listeners = new Set<(event: { state: unknown }) => void>();
  const arrive = (to: number): void => {
    index = to;
    gesture = false;
    if (!alone && index === 0) {
      left = true; // autre page : aucun événement pour le jeu
      return;
    }
    for (const listener of [...listeners]) listener({ state: entries[index]!.state });
  };
  const win: BrowserBackWindow = {
    history: {
      get state() {
        return entries[index]!.state;
      },
      pushState(data: unknown): void {
        if (!gesture) entries[index]!.skippable = true;
        entries.splice(index + 1); // comme un navigateur : les entrées « Suivant » sont perdues
        entries.push({ state: data, skippable: false });
        index += 1;
        gesture = false;
      },
      go: (delta: number) => void pending.push(delta),
    },
    addEventListener: (_type, listener) => void listeners.add(listener),
    removeEventListener: (_type, listener) => void listeners.delete(listener),
  };
  return {
    win,
    /** Le joueur touche la page (ce qui précède toute action du jeu). */
    tap: () => {
      gesture = true;
    },
    /** Bouton Retour du navigateur ou du téléphone : saute les entrées marquées. `false` : rien avant. */
    pressBack: (): boolean => {
      let to = index - 1;
      while (to > first - (alone ? 0 : 1) && entries[to]!.skippable) to -= 1;
      if (to < 0) return false; // rien avant : Android fermerait l'onglet
      arrive(to);
      return true;
    },
    pressForward: () => {
      if (index + 1 < entries.length) arrive(index + 1);
    },
    /** Applique les `history.go` en attente. */
    flush: () => {
      while (pending.length > 0) {
        const to = index + pending.shift()!;
        if (to >= 0 && to < entries.length) arrive(to);
      }
    },
    /** Nombre d'entrées du jeu sous l'entrée courante. */
    depth: () => index - first,
    hasLeft: () => left,
    listenerCount: () => listeners.size,
  };
}

/** Le jeu, réduit à sa navigation : même câblage que NavContext (profondeur lue dans l'état courant). */
function fakeGame(browser: ReturnType<typeof fakeWindow>) {
  let nav: Nav = INITIAL_NAV;
  const sheets = createSheetStack(() => handle.sync());
  const handle = attachBrowserBack(browser.win, {
    back: () => {
      if (sheets.closeTop()) return true;
      const result = back(nav);
      if (result.handled) nav = result.nav;
      return result.handled;
    },
    depth: () => backDepth(nav) + sheets.count(),
  });
  handle.sync();
  return {
    get nav() {
      return nav;
    },
    /** Un appui du joueur qui change la navigation, puis l'effet React qui aligne l'historique. */
    tapTo: (next: Nav, { flush = true } = {}): void => {
      browser.tap();
      nav = next;
      handle.sync();
      if (flush) browser.flush();
    },
    handle,
    sheets,
    /** Un appui qui ouvre ou ferme des feuilles, puis l'alignement (différé) de l'historique. */
    tapSheets: async (change: () => void): Promise<void> => {
      browser.tap();
      change();
      await Promise.resolve();
      browser.flush();
    },
  };
}

describe("backDepth", () => {
  test("vaut le nombre de Retours que `back` traite", () => {
    const deep = push(push(selectTab(INITIAL_NAV, "missions"), { name: "missionDetail", missionId: "bandits_ravin" }), { name: "settings" });
    for (const start of [INITIAL_NAV, selectTab(INITIAL_NAV, "heroes"), push(INITIAL_NAV, { name: "settings" }), deep]) {
      let nav = start;
      let handled = 0;
      for (let result = back(nav); result.handled; result = back(nav)) {
        nav = result.nav;
        handled += 1;
      }
      expect(backDepth(start)).toBe(handled);
    }
  });
});

describe("Retour du navigateur", () => {
  test("à la racine de l'Accueil, aucune entrée n'est ajoutée et le Retour quitte la page", () => {
    const browser = fakeWindow();
    fakeGame(browser);
    expect(browser.depth()).toBe(0);
    browser.pressBack();
    expect(browser.hasLeft()).toBe(true);
  });

  test("un écran empilé est dépilé par le Retour, sans quitter la page", () => {
    const browser = fakeWindow();
    const game = fakeGame(browser);
    game.tapTo(push(game.nav, { name: "settings" }));
    expect(browser.depth()).toBe(1);
    browser.pressBack();
    expect(game.nav).toEqual(INITIAL_NAV);
    expect(browser.hasLeft()).toBe(false);
    expect(browser.depth()).toBe(0);
  });

  test("plusieurs Retours DE SUITE, sans toucher la page : un cran chacun, puis la sortie", () => {
    const browser = fakeWindow();
    const game = fakeGame(browser);
    game.tapTo(selectTab(game.nav, "missions"));
    game.tapTo(push(game.nav, { name: "missionDetail", missionId: "bandits_ravin" }));
    game.tapTo(push(game.nav, { name: "settings" }));
    expect(game.nav.stack).toHaveLength(2);
    expect(browser.depth()).toBe(3);

    browser.pressBack();
    expect(game.nav.stack).toHaveLength(1);
    browser.pressBack();
    expect(game.nav).toEqual({ tab: "missions", stack: [] });
    browser.pressBack();
    expect(game.nav).toEqual(INITIAL_NAV);
    expect(browser.hasLeft()).toBe(false);
    browser.pressBack();
    expect(browser.hasLeft()).toBe(true);
  });

  test("aucune entrée n'est posée en réponse à un Retour (Chrome la sauterait au Retour suivant)", () => {
    const browser = fakeWindow();
    const game = fakeGame(browser);
    game.tapTo(selectTab(game.nav, "heroes"));
    game.tapTo(push(game.nav, { name: "heroDetail", heroId: "pierre" }));
    const pushState = jest.spyOn(browser.win.history, "pushState");
    browser.pressBack();
    browser.pressBack();
    expect(pushState).not.toHaveBeenCalled();
    expect(game.nav).toEqual(INITIAL_NAV);
  });

  test("changer d'onglet sans passer par l'Accueil ne creuse pas l'historique", () => {
    const browser = fakeWindow();
    const game = fakeGame(browser);
    game.tapTo(selectTab(game.nav, "missions"));
    game.tapTo(selectTab(game.nav, "heroes"));
    game.tapTo(selectTab(game.nav, "story"));
    expect(browser.depth()).toBe(1);
    browser.pressBack();
    expect(game.nav).toEqual(INITIAL_NAV);
    expect(browser.hasLeft()).toBe(false);
  });

  test("revenu à la racine par un bouton du jeu : l'entrée en trop est retirée, un seul Retour quitte", () => {
    const browser = fakeWindow();
    const game = fakeGame(browser);
    game.tapTo(push(game.nav, { name: "settings" }));
    game.tapTo(INITIAL_NAV); // flèche « Retour » de l'en-tête
    expect(browser.depth()).toBe(0);
    expect(game.nav).toEqual(INITIAL_NAV); // le retrait n'est pas pris pour un Retour du joueur
    browser.pressBack();
    expect(browser.hasLeft()).toBe(true);
  });

  test("même chose sans page précédente (lien ouvert depuis une messagerie) : le Retour n'a plus rien à défaire", () => {
    const browser = fakeWindow({ alone: true });
    const game = fakeGame(browser);
    game.tapTo(selectTab(game.nav, "heroes"));
    game.tapTo(INITIAL_NAV); // onglet Accueil
    expect(browser.depth()).toBe(0);
    expect(browser.pressBack()).toBe(false); // le navigateur ferme l'onglet, comme Android quitte l'application
  });

  test("bouton « Suivant » du navigateur après un Retour : le jeu ne bouge pas, l'historique est réaligné", () => {
    const browser = fakeWindow();
    const game = fakeGame(browser);
    game.tapTo(push(game.nav, { name: "settings" }));
    browser.pressBack();
    browser.pressForward();
    browser.flush();
    expect(game.nav).toEqual(INITIAL_NAV);
    expect(browser.depth()).toBe(0);
    expect(browser.hasLeft()).toBe(false);
  });

  test("page rechargée en profondeur : le jeu repart de l'Accueil et l'historique est vidé de ses entrées", () => {
    const browser = fakeWindow();
    const first = fakeGame(browser);
    first.tapTo(selectTab(first.nav, "missions"));
    first.tapTo(push(first.nav, { name: "settings" }));
    first.handle.detach();
    // rechargement : même historique, jeu neuf
    const reloaded = fakeGame(browser);
    browser.flush();
    expect(reloaded.nav).toEqual(INITIAL_NAV);
    expect(browser.depth()).toBe(0);
    reloaded.tapTo(push(reloaded.nav, { name: "settings" }));
    expect(browser.depth()).toBe(1);
  });

  test("un appui pendant qu'un retrait est en route : l'historique finit à la bonne profondeur", () => {
    const browser = fakeWindow();
    const game = fakeGame(browser);
    game.tapTo(selectTab(game.nav, "missions"));
    game.tapTo(push(game.nav, { name: "settings" }));
    // Retour par la flèche de l'en-tête, puis nouvel écran AVANT que le navigateur ait appliqué le retrait
    game.tapTo(INITIAL_NAV, { flush: false });
    game.tapTo(push(game.nav, { name: "heroDetail", heroId: "pierre" }), { flush: false });
    browser.flush();
    expect(game.nav.stack).toHaveLength(1); // le retrait n'a pas été pris pour un Retour du joueur
    expect(browser.depth()).toBe(1);
    expect(browser.hasLeft()).toBe(false);
  });

  test("detach retire l'écoute", () => {
    const browser = fakeWindow();
    const game = fakeGame(browser);
    expect(browser.listenerCount()).toBe(1);
    game.handle.detach();
    expect(browser.listenerCount()).toBe(0);
  });
});

describe("Retour du navigateur, feuille ouverte", () => {
  test("il ferme la feuille et rien d'autre ; le suivant quitte l'écran", async () => {
    const browser = fakeWindow();
    const game = fakeGame(browser);
    game.tapTo(push(game.nav, { name: "missionDetail", missionId: "bandits_ravin" }));
    const close = jest.fn();
    await game.tapSheets(() => game.sheets.open(close));
    expect(browser.depth()).toBe(2);

    const pushState = jest.spyOn(browser.win.history, "pushState");
    browser.pressBack();
    await Promise.resolve();
    expect(close).toHaveBeenCalledTimes(1);
    expect(game.nav.stack).toHaveLength(1);
    expect(browser.depth()).toBe(1);
    expect(pushState).not.toHaveBeenCalled(); // Chrome sauterait une entrée posée sans geste

    browser.pressBack();
    expect(game.nav).toEqual(INITIAL_NAV);
    expect(browser.hasLeft()).toBe(false);
  });

  test("à la racine de l'Accueil aussi : la page n'est pas quittée", async () => {
    const browser = fakeWindow();
    const game = fakeGame(browser);
    await game.tapSheets(() => game.sheets.open(() => undefined));
    browser.pressBack();
    expect(browser.hasLeft()).toBe(false);
    browser.pressBack();
    expect(browser.hasLeft()).toBe(true);
  });

  test("fermée par la croix : son entrée est retirée, l'écran ne bouge pas", async () => {
    const browser = fakeWindow();
    const game = fakeGame(browser);
    game.tapTo(selectTab(game.nav, "camp"));
    let shut = (): void => undefined;
    await game.tapSheets(() => {
      shut = game.sheets.open(() => undefined);
    });
    await game.tapSheets(shut);
    expect(browser.depth()).toBe(1);
    expect(game.nav.tab).toBe("camp");
    shut(); // démontage après coup : sans effet
    expect(game.sheets.count()).toBe(0);
  });

  test("une révélation : un Retour passe la scène, le suivant ferme la révélation, l'onglet n'a pas changé", async () => {
    const browser = fakeWindow();
    const game = fakeGame(browser);
    game.tapTo(selectTab(game.nav, "camp"));
    const [finish, close] = [jest.fn(), jest.fn()];
    let shut = (): void => undefined;
    await game.tapSheets(() => {
      shut = game.sheets.open(() => undefined); // la feuille « Nommer un héros »
    });
    // Comme src/components/Reveal.tsx : la révélation, et sa scène par-dessus, inscrites dès l'ouverture.
    await game.tapSheets(() => {
      shut();
      game.sheets.open(close);
      game.sheets.open(finish);
    });
    browser.pressBack();
    await Promise.resolve();
    expect([finish, close].map((fn) => fn.mock.calls.length)).toEqual([1, 0]);
    browser.pressBack();
    await Promise.resolve();
    expect([finish, close].map((fn) => fn.mock.calls.length)).toEqual([1, 1]);
    expect(game.nav).toEqual({ tab: "camp", stack: [] });
    browser.pressBack();
    expect(game.nav).toEqual(INITIAL_NAV);
    expect(browser.hasLeft()).toBe(false);
  });

  test("une feuille en remplace une autre : l'historique ne bouge pas, le Retour ferme la seconde", async () => {
    const browser = fakeWindow();
    const game = fakeGame(browser);
    const first = jest.fn();
    const second = jest.fn();
    let shut = (): void => undefined;
    await game.tapSheets(() => {
      shut = game.sheets.open(first);
    });
    const go = jest.spyOn(browser.win.history, "go");
    const pushState = jest.spyOn(browser.win.history, "pushState");
    await game.tapSheets(() => {
      shut();
      game.sheets.open(second);
    });
    expect(go).not.toHaveBeenCalled();
    expect(pushState).not.toHaveBeenCalled();
    browser.pressBack();
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    expect(game.sheets.closeTop()).toBe(false);
  });
});
