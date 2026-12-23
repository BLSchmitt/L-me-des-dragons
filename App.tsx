// Racine de l'application : marges système, barre d'état, démarrage du jeu, porte de chargement,
// navigation maison (onglets + pile), barre d'onglets, toasts globaux, appui sur une notification.
// Aucune logique de jeu ici : l'état vient de src/state/store, les calculs de src/game.
import React, { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";

import { TabBar } from "./src/components";
import type { ScreenScrollRef, TabBadge } from "./src/components";
import { content } from "./src/data";
import { revealedChronicles } from "./src/game/engine";
import type { MissionInstance } from "./src/game/engine";
import { NavProvider, routeKey, topRoute, useNav, useNavActions, useToast } from "./src/nav";
import type { Route, Tab } from "./src/nav";
import { HeroDetailScreen } from "./src/screens/HeroDetailScreen";
import { HeroesScreen } from "./src/screens/HeroesScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { LoadingScreen } from "./src/screens/LoadingScreen";
import { MissionDetailScreen } from "./src/screens/MissionDetailScreen";
import { MissionsScreen } from "./src/screens/MissionsScreen";
import { ReaderScreen } from "./src/screens/ReaderScreen";
import { ResultScreen } from "./src/screens/ResultScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { StoryScreen } from "./src/screens/StoryScreen";
import { permissionToast, readyToast } from "./src/screens/shared";
import {
  collectMission,
  initGame,
  onGameEvent,
  onNotificationPermissionNotice,
  onNotificationTap,
  useGame,
  useHydration,
  usePrefs,
} from "./src/state/store";
import { color } from "./src/theme";

export default function App(): React.JSX.Element {
  // Canal de notification, écoute du premier plan, lecture des préférences et de la sauvegarde.
  // Idempotent, ne rejette jamais, ne demande aucune permission.
  useEffect(() => {
    void initGame();
  }, []);

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <StatusBar style="light" />
      <View style={styles.root}>
        <NavProvider>
          <Gate />
        </NavProvider>
      </View>
    </SafeAreaProvider>
  );
}

/** Porte de chargement : aucun écran de jeu tant que la sauvegarde n'est pas lue. */
function Gate(): React.JSX.Element {
  const hydration = useHydration();
  const { resetTo } = useNavActions();

  // Hors du jeu (chargement, erreur de lecture), la navigation repart de l'Accueil : le Retour
  // d'Android garde alors son comportement système.
  useEffect(() => {
    if (hydration !== "ready") resetTo("home");
  }, [hydration, resetTo]);

  return hydration === "ready" ? <Shell /> : <LoadingScreen />;
}

function resultsLabel(count: number): string {
  return count === 1 ? "1 résultat à récupérer" : `${count} résultats à récupérer`;
}

/** Le jeu : racine de l'onglet courant (gardée montée sous un écran empilé) + écran du sommet de la pile. */
function Shell(): React.JSX.Element {
  const { nav } = useNav();
  const { push, resetTo, selectTab } = useNavActions();
  const toast = useToast();
  const game = useGame();
  const prefs = usePrefs();

  // Appui sur une notification de mission (y compris l'appui qui a ouvert l'application) : Accueil.
  useEffect(() => onNotificationTap(() => resetTo("home")), [resetTo]);

  // Fin de mission, jeu ouvert : pas de bannière système, un toast avec l'action « Voir ».
  useEffect(
    () =>
      onGameEvent((event) => {
        if (event.type !== "ready" || event.instances.length === 0) return;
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
          onAction: () => {
            const result = collectMission(instance.id);
            if (result !== null) push({ name: "result", result });
          },
        });
      }),
    [push, resetTo, toast],
  );

  // Réponse à la demande de permission (premier lancement de mission, Réglages, bannière de l'Accueil)
  // ou changement fait dans les réglages du téléphone. C'est l'état applicatif qui décide de l'annonce
  // (la RÉPONSE, pas un changement d'état : sur Android un premier refus passe de « denied » à « denied »).
  useEffect(() => onNotificationPermissionNotice((notice) => toast.show(permissionToast(notice))), [toast]);

  // Pastilles de la barre d'onglets : résultats à récupérer (Accueil), chronique révélée non lue (Histoire).
  const readyCount = game.missions.filter((m) => m.status === "ready").length;
  const hasUnreadChronicle = revealedChronicles(content, game).some(
    (chronicle) => !prefs.seenChronicleIds.includes(chronicle.id),
  );
  const badges: Partial<Record<Tab, TabBadge>> = {};
  if (readyCount > 0) badges.home = { count: readyCount, label: resultsLabel(readyCount) };
  if (hasUnreadChronicle) badges.story = { dot: true, label: "du nouveau à lire" };

  // Appui sur l'onglet déjà affiché : son défilement remonte en haut.
  const homeScroll = useRef<ScreenScrollRef>(null);
  const heroesScroll = useRef<ScreenScrollRef>(null);
  const missionsScroll = useRef<ScreenScrollRef>(null);
  const storyScroll = useRef<ScreenScrollRef>(null);
  const scrollOfTab: Record<Tab, RefObject<ScreenScrollRef | null>> = {
    home: homeScroll,
    heroes: heroesScroll,
    missions: missionsScroll,
    story: storyScroll,
  };
  const onSelectTab = (tab: Tab): void => {
    if (tab === nav.tab) scrollOfTab[tab].current?.scrollTo({ y: 0, animated: true });
    else selectTab(tab);
  };

  const renderTab = (tab: Tab): React.JSX.Element => {
    switch (tab) {
      case "home":
        return <HomeScreen scrollRef={homeScroll} />;
      case "heroes":
        return <HeroesScreen scrollRef={heroesScroll} />;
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
        return <HeroDetailScreen heroId={route.heroId} />;
      case "missionDetail":
        return <MissionDetailScreen missionId={route.missionId} />;
      case "result":
        return <ResultScreen result={route.result} fromRoute={route.fromRoute} />;
      case "reader":
        return <ReaderScreen chronicleId={route.chronicleId} missionId={route.missionId} />;
      case "settings":
        return <SettingsScreen />;
      default: {
        const unreachable: never = route;
        return unreachable;
      }
    }
  };

  const top = topRoute(nav);
  const stacked = top !== null;

  return (
    <View style={styles.root}>
      {/* Racine de l'onglet : masquée sous un écran empilé, jamais démontée (le défilement est retrouvé au retour).
          La barre d'onglets est dessinée ici, sous l'écran : elle prend la marge basse du système, que les
          racines d'onglet ne réservent donc pas (`bottomInset={false}` dans leur cadre). */}
      <View style={stacked ? styles.hidden : styles.fill}>
        <View key={nav.tab} style={styles.fill}>
          {renderTab(nav.tab)}
        </View>
        <TabBar active={nav.tab} onSelect={onSelectTab} badges={badges} />
      </View>
      {top !== null && (
        // Clé = profondeur + route : un écran remplacé ou rouvert repart d'un état local neuf.
        <View key={`${nav.stack.length}:${routeKey(top)}`} style={styles.fill}>
          {renderRoute(top)}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.ink900 },
  fill: { flex: 1 },
  hidden: { display: "none" },
});
