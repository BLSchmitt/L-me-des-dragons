// ============================================================================
// Navigation : fournisseur React + bouton Retour d'Android + service de toast.
// Le modèle (push, pop, back…) est pur et testé dans ./nav.ts ; ici, seulement le câblage.
// ============================================================================

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AccessibilityInfo, BackHandler, Platform } from "react-native";

import { toastDuration } from "../theme";
import { attachBrowserBack } from "./browserBack";
import type { BrowserBack } from "./browserBack";
import { INITIAL_NAV, back as navBack, backDepth, pop as navPop, push as navPush, replace as navReplace, resetTo as navResetTo, selectTab as navSelectTab } from "./nav";
import type { Nav, Route, Tab } from "./nav";
import { createSheetStack } from "./sheets";
import type { SheetStack } from "./sheets";

// ---------- Navigation ----------

export interface NavApi {
  /** État courant : onglet + pile. */
  nav: Nav;
  push: (route: Route) => void;
  pop: () => void;
  replace: (route: Route) => void;
  resetTo: (tab: Tab) => void;
  selectTab: (tab: Tab) => void;
  /** Applique la table du Retour Android ; renvoie `false` si rien n'a été géré. */
  back: () => boolean;
}

type NavActions = Omit<NavApi, "nav">;

// ---------- Toast ----------

export interface ToastOptions {
  /** Libellé de l'action (« Voir »). Sans `onAction`, il n'est pas affiché. */
  actionLabel?: string;
  onAction?: () => void;
  /** Durée d'affichage en ms (défaut : 3 500, ou 5 000 avec une action). */
  durationMs?: number;
}

export interface ToastApi {
  /** Affiche un toast ; un seul à la fois, le nouveau remplace l'ancien. */
  show: (message: string, options?: ToastOptions) => void;
  hide: () => void;
}

export interface ToastState {
  /** Change à chaque appel de `show`. */
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Ferme ce toast (même effet que `hide()`). */
  dismiss: () => void;
}

const NavStateContext = createContext<Nav | null>(null);
const NavActionsContext = createContext<NavActions | null>(null);
const SheetStackContext = createContext<SheetStack | null>(null);
const ToastApiContext = createContext<ToastApi | null>(null);
const ToastStateContext = createContext<ToastState | null>(null);

export interface NavProviderProps {
  children: ReactNode;
  /** État de départ (défaut : racine de l'Accueil). */
  initialNav?: Nav;
  /** Prévenu quand le Retour du téléphone ou du navigateur a fait reculer le jeu (bruitage). */
  onSystemBack?: () => void;
}

export function NavProvider({ children, initialNav = INITIAL_NAV, onSystemBack }: NavProviderProps): React.JSX.Element {
  const [nav, setNav] = useState<Nav>(initialNav);
  // La navigation est lue dans une ref : le gestionnaire du Retour Android et deux actions
  // enchaînées dans le même appui (pop puis push) voient toujours l'état le plus récent.
  const navRef = useRef<Nav>(initialNav);

  const apply = useCallback((next: Nav) => {
    if (next === navRef.current) return;
    navRef.current = next;
    setNav(next);
  }, []);

  const actions = useMemo<NavActions>(
    () => ({
      push: (route) => apply(navPush(navRef.current, route)),
      pop: () => apply(navPop(navRef.current)),
      replace: (route) => apply(navReplace(navRef.current, route)),
      resetTo: (tab) => apply(navResetTo(navRef.current, tab)),
      selectTab: (tab) => apply(navSelectTab(navRef.current, tab)),
      back: () => {
        const result = navBack(navRef.current);
        if (result.handled) apply(result.nav);
        return result.handled;
      },
    }),
    [apply],
  );

  const onSystemBackRef = useRef(onSystemBack);
  useEffect(() => {
    onSystemBackRef.current = onSystemBack;
  }, [onSystemBack]);

  // Feuilles ouvertes (version web) : chacune compte pour un Retour, avant l'écran qui la porte.
  const browserBack = useRef<BrowserBack | null>(null);
  const [sheets] = useState(() => createSheetStack(() => browserBack.current?.sync()));

  const systemBack = useCallback((): boolean => {
    const handled = sheets.closeTop() || actions.back();
    if (handled) onSystemBackRef.current?.();
    return handled;
  }, [actions, sheets]);

  // Bouton Retour matériel / geste Retour (Android). Non géré ⇒ comportement système.
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", systemBack);
    return () => subscription.remove();
  }, [systemBack]);

  // Version web : le bouton Retour du navigateur suit la même table (./browserBack, testé).
  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return undefined;
    const handle = attachBrowserBack(window, { back: systemBack, depth: () => backDepth(navRef.current) + sheets.count() });
    browserBack.current = handle;
    return () => {
      handle.detach();
      browserBack.current = null;
    };
  }, [sheets, systemBack]);
  useEffect(() => {
    browserBack.current?.sync();
  }, [nav]);

  // ----- Toast -----
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastId = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearToastTimer = useCallback(() => {
    if (toastTimer.current !== null) {
      clearTimeout(toastTimer.current);
      toastTimer.current = null;
    }
  }, []);

  const toastApi = useMemo<ToastApi>(() => {
    const hide = (): void => {
      clearToastTimer();
      setToast(null);
    };
    return {
      show: (message, options) => {
        clearToastTimer();
        toastId.current += 1;
        const hasAction = options?.actionLabel !== undefined && options.onAction !== undefined;
        setToast({
          id: toastId.current,
          message,
          actionLabel: hasAction ? options?.actionLabel : undefined,
          onAction: hasAction ? options?.onAction : undefined,
          dismiss: hide,
        });
        AccessibilityInfo.announceForAccessibility(message);
        const duration = options?.durationMs ?? (hasAction ? toastDuration.withAction : toastDuration.plain);
        toastTimer.current = setTimeout(() => {
          toastTimer.current = null;
          setToast(null);
        }, duration);
      },
      hide,
    };
  }, [clearToastTimer]);

  useEffect(() => clearToastTimer, [clearToastTimer]);

  return (
    <NavActionsContext.Provider value={actions}>
      <NavStateContext.Provider value={nav}>
        <SheetStackContext.Provider value={sheets}>
          <ToastApiContext.Provider value={toastApi}>
            <ToastStateContext.Provider value={toast}>{children}</ToastStateContext.Provider>
          </ToastApiContext.Provider>
        </SheetStackContext.Provider>
      </NavStateContext.Provider>
    </NavActionsContext.Provider>
  );
}

function missingProvider(hook: string): Error {
  return new Error(`${hook} doit être appelé sous <NavProvider>.`);
}

/** Navigation : état courant + actions (identités stables). */
export function useNav(): NavApi {
  const nav = useContext(NavStateContext);
  const actions = useContext(NavActionsContext);
  if (nav === null || actions === null) throw missingProvider("useNav");
  return useMemo(() => ({ nav, ...actions }), [nav, actions]);
}

/** Actions de navigation seules : ne redessine pas le composant quand la navigation change. */
export function useNavActions(): NavActions {
  const actions = useContext(NavActionsContext);
  if (actions === null) throw missingProvider("useNavActions");
  return actions;
}

/**
 * Version web : tant que `visible`, le Retour du navigateur appelle `close` au lieu de quitter l'écran.
 * Réservé à `Sheet`. Sans effet sur téléphone (la feuille y reçoit le Retour) et hors de <NavProvider>.
 */
export function useSheetBack(visible: boolean, close: () => void): void {
  const sheets = useContext(SheetStackContext);
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  }, [close]);
  useEffect(() => {
    if (!visible || sheets === null || Platform.OS !== "web") return undefined;
    return sheets.open(() => closeRef.current());
  }, [sheets, visible]);
}

/** Service de toast : `show(message, options?)` et `hide()` (identités stables). */
export function useToast(): ToastApi {
  const api = useContext(ToastApiContext);
  if (api === null) throw missingProvider("useToast");
  return api;
}

/**
 * Toast à afficher, ou `null`. Réservé à l'hôte d'affichage (`ToastHost`, déjà inclus dans
 * `ScreenFrame`). Hors de <NavProvider> : `null`, sans erreur.
 */
export function useToastState(): ToastState | null {
  return useContext(ToastStateContext);
}
