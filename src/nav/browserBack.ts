// Bouton Retour du NAVIGATEUR (version web), branché sur la même table que le Retour d'Android.
// Pur : la fenêtre est injectée, un faux la remplace dans les tests.
//
// Principe : l'historique du navigateur porte autant d'entrées que le jeu a de crans à défaire
// (`backDepth` : écrans empilés, plus un si l'onglet n'est pas l'Accueil ; plus les feuilles ouvertes,
// voir ./sheets). Chaque entrée note son
// niveau. Le Retour du navigateur fait reculer le jeu d'un cran ; à la racine de l'Accueil il n'y a
// plus d'entrée du jeu, et le Retour quitte la page, comme il quitte l'application sur Android.
//
// Les entrées sont posées quand le jeu AVANCE, donc pendant un appui du joueur. Jamais en réponse à
// un Retour : Chrome saute au Retour suivant les entrées créées sans geste (« history manipulation
// intervention »), ce qui ferait quitter la page au deuxième Retour.

const LEVEL_KEY = "lmdRetour";

export interface BrowserBackWindow {
  history: {
    readonly state: unknown;
    pushState(data: unknown, unused: string): void;
    go(delta: number): void;
  };
  addEventListener(type: "popstate", listener: (event: { state: unknown }) => void): void;
  removeEventListener(type: "popstate", listener: (event: { state: unknown }) => void): void;
}

export interface BrowserBackGame {
  /** Applique le Retour dans le jeu ; renvoie `false` si rien n'a été géré. */
  back(): boolean;
  /** Nombre de Retours que le jeu saurait traiter maintenant (lu au moment de l'appel, jamais une copie). */
  depth(): number;
}

export interface BrowserBack {
  /** À appeler après chaque changement de navigation ou de feuille : aligne l'historique sur la profondeur du jeu. */
  sync(): void;
  detach(): void;
}

function levelOf(state: unknown): number {
  if (typeof state !== "object" || state === null) return 0;
  const level = (state as Record<string, unknown>)[LEVEL_KEY];
  return typeof level === "number" && Number.isInteger(level) && level > 0 ? level : 0;
}

export function attachBrowserBack(win: BrowserBackWindow, game: BrowserBackGame): BrowserBack {
  /** Niveau de l'entrée courante de l'historique (non nul d'emblée si la page a été rechargée en profondeur). */
  let level = levelOf(win.history.state);
  /** Vrai : un `history.go(-n)` demandé par le jeu est en route ; son `popstate` n'est pas un Retour du joueur. */
  let rewinding = false;

  const settle = (): void => {
    if (rewinding) return; // on réalignera à l'arrivée
    const wanted = Math.max(0, game.depth());
    if (wanted > level) {
      for (let next = level + 1; next <= wanted; next += 1) win.history.pushState({ [LEVEL_KEY]: next }, "");
      level = wanted;
    } else if (wanted < level) {
      // Le jeu a reculé de lui-même (flèche de l'en-tête, onglet Accueil, partie réinitialisée, page
      // rechargée) : les entrées en trop sont retirées, sinon un Retour « ne ferait rien ».
      rewinding = true;
      win.history.go(wanted - level);
    }
  };

  const onPopState = (event: { state: unknown }): void => {
    const arrived = levelOf(event.state);
    const steps = level - arrived;
    level = arrived;
    if (rewinding) {
      rewinding = false;
    } else {
      // Retour du navigateur : le jeu recule d'autant de crans que l'historique.
      for (let step = 0; step < steps; step += 1) {
        if (!game.back()) break;
      }
      // steps < 0 (bouton « Suivant ») : le jeu ne sait pas « refaire », l'historique est ramené à sa profondeur.
    }
    settle();
  };
  win.addEventListener("popstate", onPopState);

  return {
    sync: settle,
    detach(): void {
      win.removeEventListener("popstate", onPopState);
    },
  };
}
