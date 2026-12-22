import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { MISSIONS } from "../data/missions";
import { getNarrativeChoice } from "../game/engine";
import { useGameState } from "../state/store";
import { Badge, Body, Card, Screen, Subtitle, Title, colors } from "../components/ui";

function formatDuration(sec: number): string {
  if (sec < 60) return `${sec}s`;
  return `${Math.floor(sec / 60)}min`;
}

export function MissionsScreen({
  onOpenMission,
}: {
  onOpenMission: (missionId: string) => void;
}) {
  const state = useGameState();
  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Title>Missions</Title>
        <Subtitle>Envoie tes héros accomplir des quêtes</Subtitle>
        {MISSIONS.map((m) => {
          const inProgress = state.missions.some(
            (i) => i.missionId === m.id && i.status === "in_progress"
          );
          const choice = getNarrativeChoice(m.narrativeChoiceId);
          return (
            <Card key={m.id} onPress={() => onOpenMission(m.id)}>
              <View style={styles.row}>
                <Body>{m.name}</Body>
                <Badge
                  label={inProgress ? "En cours" : formatDuration(m.durationSec)}
                  color={inProgress ? colors.accent : colors.success}
                />
              </View>
              <Body dim>{m.description}</Body>
              <Body dim>
                Difficulté {m.difficulty} · +{m.xpReward} XP · +{m.goldReward} or
                {choice ? " · choix narratif" : ""}
              </Body>
            </Card>
          );
        })}
        <View style={{ height: 24 }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
