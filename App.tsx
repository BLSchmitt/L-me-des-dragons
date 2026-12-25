// Racine de l'application : marges système, barre d'état, démarrage du jeu, portes (chargement, choix du
// personnage), navigation maison (onglets + pile), barre d'onglets, toasts globaux, appui sur une notification.
// Aucune logique de jeu ici : l'état vient de src/state/store, les calculs de src/game.
import React, { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { AppState, Platform, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";

import { Backdrop, TabBar } from "./src/components";
import type { ScreenScrollRef } from "./src/components";
import { content } from "./src/data";
import { needsStart } from "./src/game/engine";
import type { MissionInstance } from "./src/game/engine";
import { NavProvider, isAtRoot, mountedRoutes, topRoute, useNav, useNavActions, useToast } from "./src/nav";
import type { Route, Tab } from "./src/nav";
import { CampScreen } from "./src/screens/CampScreen";
import { EncounterScreen } from "./src/screens/EncounterScreen";
import { GalleryScreen } from "./src/screens/GalleryScreen";
import { HeroDetailScreen } from "./src/screens/HeroDetailScreen";
import { HeroesScreen } from "./src/screens/HeroesScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { LaunchFxHost } from "./src/screens/LaunchFxHost";
import { LoadingScreen } from "./src/screens/LoadingScreen";
import { MissionDetailScreen } from "./src/screens/MissionDetailScreen";
import { MissionsScreen } from "./src/screens/MissionsScreen";
import { OathScreen } from "./src/screens/OathScreen";
import { ReaderScreen } from "./src/screens/ReaderScreen";
import { ResultScreen, isChestWaiting, useOpenResult } from "./src/screens/ResultScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { StartScreen } from "./src/screens/StartScreen";
import { StoryScreen } from "./src/screens/StoryScreen";
import { permissionToast, readyToast, tabBadges } from "./src/screens/shared";
import { playSound } from "./src/services/gameSound";
import {
  initGame,
  onGameEvent,
  onNotificationPermissionNotice,
  onNotificationTap,
  useGame,
  useHydration,
  usePrefs,
} from "./src/state/store";
import { color } from "./src/theme";

const onSystemBack = (): void => playSound("back");

export default function App(): React.JSX.Element {
  // Canal de notification, écoute du premier plan, lecture des préférences et de la sauvegarde.
  // Idempotent, ne rejette jamais, ne demande aucune permission.
  useEffect(() => {
    void initGame();
  }, []);

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <StatusBar style="light" />
      <View style={styles.page}>
        <View style={[styles.root, Platform.OS === "web" && styles.webColumn]}>
          <Sky />
          <NavProvider onSystemBack={onSystemBack}>
            <Gate />
          </NavProvider>
          {/* Au-dessus de tous les écrans : l'effet continue quand l'écran de mission se ferme. */}
          <LaunchFxHost />
        </View>
      </View>
    </SafeAreaProvider>
  );
}

/** Le fond de tous les écrans, posé une seule fois : il ne se recharge pas quand on navigue. */
function Sky(): React.JSX.Element {
  return <Backdrop waiting={useHydration() === "loading"} />;
}

/**
 * Portes du jeu : aucun écran tant que la sauvegarde n'est pas lue, puis le choix du personnage tant que
 * la partie n'en a pas (partie neuve, ou remise à zéro). Le compte rendu d'une sauvegarde illisible
 * attend sur l'Accueil : il s'y affiche dès que le personnage est choisi.
 */
function Gate(): React.JSX.Element {
  const hydration = useHydration();
  const starting = needsStart(useGame());
  const { resetTo } = useNavActions();
  const playing = hydration === "ready" && !starting;

  // Hors du jeu (chargement, erreur de lecture, choix du personnage), la navigation repart de l'Accueil :
  // le Retour d'Android garde alors son comportement système.
  useEffect(() => {
    if (!playing) resetTo("home");
  }, [playing, resetTo]);

  if (hydration !== "ready") return <LoadingScreen />;
  return starting ? <StartScreen /> : <Shell />;
}

/** Le jeu : racine de l'onglet courant (gardée montée sous un écran empilé) + écrans de la pile. */
function Shell(): React.JSX.Element {
  const { nav } = useNav();
  const { resetTo, selectTab } = useNavActions();
  const toast = useToast();
  const game = useGame();
  const prefs = usePrefs();

  const openResult = useOpenResult();
  const navRef = useRef(nav);
  navRef.current = nav;

  // Appui sur une notification de mission (y compris l'appui qui a ouvert l'application) : Accueil. Sauf devant un
  // coffre encore fermé : ses gains sont déjà comptés, le quitter les ferait passer inaperçus.
  useEffect(
    () =>
      onNotificationTap(() => {
        const top = topRoute(navRef.current);
        if (top?.name !== "result" || !isChestWaiting(top.result)) resetTo("home");
      }),
    [resetTo],
  );

  // Fin de mission, jeu ouvert : pas de bannière système, un toast avec l'action « Voir ».
  useEffect(
    () =>
      onGameEvent((event) => {
        if (event.type !== "ready" || event.instances.length === 0) return;
        if (AppState.currentState === "active") playSound("ready");
        const message = readyToast(content, event.instances);
        if (event.instances.length > 1) {
          toast.show(message, {
            actionLabel: "Voir",
            onAction: () => resetTo("home"),
          });
          return;
        }
        const instance: MissionInstance = event.instances[0];
        toast.show(message, {
          actionLabel: "Voir",
          onAction: () => openResult(instance.id),
        });
      }),
    [openResult, resetTo, toast],
  );

  // Réponse à la demande de permission (premier lancement de mission, Réglages, bannière de l'Accueil)
  // ou changement fait dans les réglages du téléphone. C'est l'état applicatif qui décide de l'annonce
  // (la RÉPONSE, pas un changement d'état : sur Android un premier refus passe de « denied » à « denied »).
  useEffect(() => onNotificationPermissionNotice((notice) => toast.show(permissionToast(notice))), [toast]);

  // Pastilles de la barre d'onglets : résultats à récupérer (Accueil) ; point « du nouveau » sur Histoire
  // tant qu'une chronique révélée n'a pas été ouverte. Décision pure et testée (src/screens/shared).
  const badges = tabBadges(content, game, prefs.seenChronicleIds);

  // Appui sur l'onglet déjà affiché : son défilement remonte en haut.
  const homeScroll = useRef<ScreenScrollRef>(null);
  const heroesScroll = useRef<ScreenScrollRef>(null);
  const campScroll = useRef<ScreenScrollRef>(null);
  const missionsScroll = useRef<ScreenScrollRef>(null);
  const storyScroll = useRef<ScreenScrollRef>(null);
  const scrollOfTab: Record<Tab, RefObject<ScreenScrollRef | null>> = {
    home: homeScroll,
    heroes: heroesScroll,
    camp: campScroll,
    missions: missionsScroll,
    story: storyScroll,
  };
  const onSelectTab = (tab: Tab): void => {
    if (tab === nav.tab) scrollOfTab[tab].current?.scrollTo({ y: 0, animated: true });
    else {
      playSound("tap");
      selectTab(tab);
    }
  };

  const renderTab = (tab: Tab): React.JSX.Element => {
    switch (tab) {
      case "home":
        return <HomeScreen scrollRef={homeScroll} />;
      case "heroes":
        return <HeroesScreen scrollRef={heroesScroll} />;
      case "camp":
        return <CampScreen scrollRef={campScroll} />;
      case "missions":
        return <MissionsScreen scrollRef={missionsScroll} />;
      case "story":
        return <StoryScreen scrollRef={storyScroll} />;
      default: {
        const unreachable: never = tab;
        return unreachable;
      }
    }
  };

  const renderRoute = (route: Route): React.JSX.Element => {
    switch (route.name) {
      case "heroDetail":
        return <HeroDetailScreen heroId={route.heroId} pane={route.pane} />;
      case "missionDetail":
        return <MissionDetailScreen missionId={route.missionId} />;
      case "result":
        return <ResultScreen result={route.result} fromRoute={route.fromRoute} />;
      case "reader":
        return <ReaderScreen chronicleId={route.chronicleId} missionId={route.missionId} />;
      case "settings":
        return <SettingsScreen />;
      case "encounter":
        return <EncounterScreen heroId={route.heroId} />;
      case "oath":
        return <OathScreen oathId={route.oathId} />;
      case "gallery":
        return <GalleryScreen />;
      default: {
        const unreachable: never = route;
        return unreachable;
      }
    }
  };

  return (
    <View style={styles.fill}>
      {/* Racine de l'onglet : masquée sous un écran empilé, jamais démontée (le défilement est retrouvé au retour).
          La barre d'onglets est dessinée ici, sous l'écran : elle prend la marge basse du système, que les
          racines d'onglet ne réservent donc pas (`bottomInset={false}` dans leur cadre). */}
      <View style={isAtRoot(nav) ? styles.fill : styles.hidden}>
        <View key={nav.tab} style={styles.fill}>
          {renderTab(nav.tab)}
        </View>
        <TabBar active={nav.tab} onSelect={onSelectTab} badges={badges} />
      </View>
      {/* L'écran du sommet et, cachés dessous, ceux qu'il faut retrouver tels quels (voir `mountedRoutes`). */}
      {mountedRoutes(nav).map(({ key, route, visible }) => (
        <View key={key} style={visible ? styles.fill : styles.hidden}>
          {renderRoute(route)}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.ink950 },
  root: { flex: 1, backgroundColor: color.ink900 },
  // Navigateur d'ordinateur : le jeu reste une colonne de la largeur d'un téléphone, centrée.
  webColumn: { width: "100%", maxWidth: 520, alignSelf: "center" },
  fill: { flex: 1 },
  hidden: { display: "none" },
});
