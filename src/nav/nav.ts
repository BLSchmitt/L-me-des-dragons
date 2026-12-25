// ============================================================================
// Navigation maison — modèle PUR (aucun import de React ni de React Native).
//
// Un onglet courant + UNE pile d'écrans par-dessus (pas une pile par onglet).
//   - pile vide     : racine de l'onglet `tab`, barre d'onglets visible ;
//   - pile non vide : écran du sommet, barre d'onglets masquée, en-tête avec retour.
// La navigation n'est jamais sauvegardée : démarrage toujours sur Accueil.
//
// Toutes les fonctions renvoient un NOUVEL objet quand quelque chose change et
// la MÊME référence quand rien ne change (un setState React s'en contente).
// ============================================================================

import type { MissionResult } from "../game/types";

export type Tab = "home" | "heroes" | "camp" | "missions" | "story";

/** Onglets dans l'ordre d'affichage. */
export const TABS: readonly Tab[] = ["home", "heroes", "camp", "missions", "story"];

/** `pane` : volet ouvert en arrivant (absent : l'équipement). Au retour d'un serment, on retrouve la marque de voie. */
export type HeroDetailRoute = { name: "heroDetail"; heroId: string; pane?: "growth" };

/** Contrat ou chapitre, selon la mission. */
export type MissionDetailRoute = { name: "missionDetail"; missionId: string };

/**
 * Résultat d'une collecte. Les récompenses sont déjà créditées quand cette route est empilée.
 * `fromRoute` : écran d'où la collecte a été lancée (absent = racine d'onglet) ; informatif,
 * `pop()` y retourne de toute façon.
 */
export type ResultRoute = { name: "result"; result: MissionResult; fromRoute?: Route };

/** Lecture : une chronique OU la relecture d'une mission réussie, jamais les deux. */
export type ReaderRoute =
  | { name: "reader"; chronicleId: string; missionId?: undefined }
  | { name: "reader"; missionId: string; chronicleId?: undefined };

export type SettingsRoute = { name: "settings" };

/** Rencontre d'un compagnon : le joueur choisit, une fois pour toutes. */
export type EncounterRoute = { name: "encounter"; heroId: string };

/** Serment d'un héros principal : un récit à lire, puis un choix définitif. */
export type OathRoute = { name: "oath"; oathId: string };

/** Galerie des illustrations (Réglages, développement) : voir et choisir les paquets. */
export type GalleryRoute = { name: "gallery" };

export type Route =
  | HeroDetailRoute
  | MissionDetailRoute
  | ResultRoute
  | ReaderRoute
  | SettingsRoute
  | EncounterRoute
  | OathRoute
  | GalleryRoute;

export type RouteName = Route["name"];

export interface Nav {
  readonly tab: Tab;
  readonly stack: readonly Route[];
}

export interface BackResult {
  readonly nav: Nav;
  /** `false` : laisser faire le système (quitter l'application). */
  readonly handled: boolean;
}

/** État de départ : racine de l'Accueil. */
export const INITIAL_NAV: Nav = { tab: "home", stack: [] };

export function isTab(value: unknown): value is Tab {
  return typeof value === "string" && (TABS as readonly string[]).includes(value);
}

/** Écran du sommet de la pile, ou `null` à la racine d'un onglet. */
export function topRoute(nav: Nav): Route | null {
  return nav.stack.length > 0 ? nav.stack[nav.stack.length - 1] : null;
}

/** Vrai à la racine d'un onglet (barre d'onglets visible). */
export function isAtRoot(nav: Nav): boolean {
  return nav.stack.length === 0;
}

/**
 * Clé React d'un écran : nom + identifiant. Changer d'identifiant remonte l'écran et remet
 * son état local à zéro (audit D29). Garde `never` : une route ajoutée sans clé ne compile pas.
 */
export function routeKey(route: Route): string {
  switch (route.name) {
    case "heroDetail":
      return `heroDetail:${route.heroId}`;
    case "missionDetail":
      return `missionDetail:${route.missionId}`;
    case "result":
      return "result";
    case "reader":
      return route.chronicleId !== undefined
        ? `reader:chronicle:${route.chronicleId}`
        : `reader:chapter:${route.missionId}`;
    case "settings":
      return "settings";
    case "encounter":
      return `encounter:${route.heroId}`;
    case "oath":
      return `oath:${route.oathId}`;
    case "gallery":
      return "gallery";
    default: {
      const unreachable: never = route;
      return unreachable;
    }
  }
}

/** Un écran de la pile à garder monté : visible (le sommet) ou caché dessous. */
export interface MountedRoute {
  /** Clé React : profondeur + route. Un écran remplacé ou rouvert repart d'un état local neuf. */
  readonly key: string;
  readonly route: Route;
  readonly visible: boolean;
}

/**
 * Les écrans montés, du plus profond au sommet. Fermer un écran ne ferme QUE lui : celui d'en dessous
 * doit reparaître tel quel. Restent donc montés, cachés :
 *   - un résultat (coffre ouvert), quoi qu'on ouvre par-dessus : page, rencontre, mission ;
 *   - une rencontre ou un serment décidés (ce qu'on vient de recevoir), pendant qu'on regarde la mission qu'elle ouvre ;
 *   - une fiche de mission (approche et équipe en préparation), quoi qu'on ouvre par-dessus ;
 *   - l'écran d'où l'on a ouvert une lecture (son défilement).
 * Les autres écrans recouverts sont démontés et repartent à neuf.
 */
export function mountedRoutes(nav: Nav): MountedRoute[] {
  const last = nav.stack.length - 1;
  return nav.stack.flatMap((route, index) => {
    const visible = index === last;
    const kept = route.name === "result" || route.name === "encounter" || route.name === "oath" || route.name === "missionDetail" || nav.stack[index + 1]?.name === "reader";
    return visible || kept ? [{ key: `${index + 1}:${routeKey(route)}`, route, visible }] : [];
  });
}

/** Deux routes désignent-elles le même écran ? (un résultat : le même objet résultat) */
export function sameRoute(a: Route, b: Route): boolean {
  if (a.name === "result" || b.name === "result") {
    return a.name === "result" && b.name === "result" && a.result === b.result;
  }
  return routeKey(a) === routeKey(b);
}

/**
 * Empile un écran. Empiler l'écran déjà au sommet ne fait rien (double appui).
 */
export function push(nav: Nav, route: Route): Nav {
  const top = topRoute(nav);
  if (top !== null && sameRoute(top, route)) return nav;
  return { tab: nav.tab, stack: [...nav.stack, route] };
}

/** Dépile le sommet. À la racine d'un onglet : ne fait rien. */
export function pop(nav: Nav): Nav {
  if (nav.stack.length === 0) return nav;
  return { tab: nav.tab, stack: nav.stack.slice(0, -1) };
}

/** Remplace le sommet de la pile (à la racine d'un onglet : empile). */
export function replace(nav: Nav, route: Route): Nav {
  if (nav.stack.length === 0) return push(nav, route);
  return { tab: nav.tab, stack: [...nav.stack.slice(0, -1), route] };
}

/** Vide la pile et affiche la racine de `tab` (appui sur une notification, remise à zéro). */
export function resetTo(nav: Nav, tab: Tab): Nav {
  if (nav.tab === tab && nav.stack.length === 0) return nav;
  return { tab, stack: [] };
}

/**
 * Choisit un onglet. On ne change d'onglet que pile vide : si un écran est empilé, la pile
 * est vidée. Rechoisir l'onglet déjà affiché à sa racine renvoie la même référence
 * (l'écran peut alors remonter son défilement).
 */
export function selectTab(nav: Nav, tab: Tab): Nav {
  return resetTo(nav, tab);
}

/**
 * Bouton Retour d'Android (DECISIONS §4) :
 *   - un écran est empilé (détail, résultat, lecture, rencontre, réglages) ⇒ dépile ;
 *   - racine d'un onglet autre qu'Accueil ⇒ Accueil ;
 *   - racine de l'Accueil ⇒ non géré : comportement système.
 */
export function back(nav: Nav): BackResult {
  if (nav.stack.length > 0) return { nav: pop(nav), handled: true };
  if (nav.tab !== "home") return { nav: { tab: "home", stack: [] }, handled: true };
  return { nav, handled: false };
}

/** Nombre de Retours que `back` saurait traiter depuis cet état (0 à la racine de l'Accueil). */
export function backDepth(nav: Nav): number {
  return nav.stack.length + (nav.tab !== "home" ? 1 : 0);
}
