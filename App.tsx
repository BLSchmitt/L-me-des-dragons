import React, { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { TabBar, TabName } from "./src/components/TabBar";
import { colors } from "./src/components/ui";
import { HomeScreen } from "./src/screens/HomeScreen";
import { HeroesScreen } from "./src/screens/HeroesScreen";
import { HeroDetailScreen } from "./src/screens/HeroDetailScreen";
import { MissionsScreen } from "./src/screens/MissionsScreen";
import { MissionDetailScreen } from "./src/screens/MissionDetailScreen";
import { ResultScreen } from "./src/screens/ResultScreen";
import { HeroId, MissionResult } from "./src/game/types";
import { getMission } from "./src/game/engine";
import {
  collectReadyMission,
  loadGame,
  tickNow,
  useGameState,
} from "./src/state/store";
import {
  initNotifications,
  scheduleMissionEnd,
} from "./src/services/notifications";

type Screen =
  | { name: "home" }
  | { name: "heroes" }
  | { name: "heroDetail"; heroId: HeroId }
  | { name: "missions" }
  | { name: "missionDetail"; missionId: string }
  | { name: "result"; result: MissionResult };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [tab, setTab] = useState<TabName>("home");
  const [now, setNow] = useState(Date.now());
  const state = useGameState();

  useEffect(() => {
    loadGame();
    initNotifications();
    const interval = setInterval(() => {
      tickNow();
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const goTab = (t: TabName) => {
    setTab(t);
    if (t === "home") setScreen({ name: "home" });
    else if (t === "heroes") setScreen({ name: "heroes" });
    else setScreen({ name: "missions" });
  };

  const handleLaunched = (instanceId: string) => {
    const instance = state.missions.find((m) => m.id === instanceId);
    const mission = instance ? getMission(instance.missionId) : undefined;
    if (instance && mission) {
      scheduleMissionEnd(instance, mission.name);
    }
    setTab("home");
    setScreen({ name: "home" });
  };

  const handleCollect = (instanceId: string) => {
    const result = collectReadyMission(instanceId);
    if (result) {
      setScreen({ name: "result", result });
    }
  };

  const renderScreen = () => {
    switch (screen.name) {
      case "home":
        return (
          <HomeScreen
            now={now}
            onOpenMission={(missionId) => setScreen({ name: "missionDetail", missionId })}
            onCollect={handleCollect}
          />
        );
      case "heroes":
        return <HeroesScreen onOpenHero={(heroId) => setScreen({ name: "heroDetail", heroId })} />;
      case "heroDetail":
        return (
          <HeroDetailScreen heroId={screen.heroId} onBack={() => setScreen({ name: "heroes" })} />
        );
      case "missions":
        return (
          <MissionsScreen onOpenMission={(missionId) => setScreen({ name: "missionDetail", missionId })} />
        );
      case "missionDetail":
        return (
          <MissionDetailScreen
            missionId={screen.missionId}
            onBack={() => setScreen({ name: "missions" })}
            onLaunched={handleLaunched}
          />
        );
      case "result":
        return <ResultScreen result={screen.result} onClose={() => setScreen({ name: "home" })} />;
    }
  };

  const showTabBar = screen.name === "home" || screen.name === "heroes" || screen.name === "missions";

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {renderScreen()}
      {showTabBar && <TabBar active={tab} onChange={goTab} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});
