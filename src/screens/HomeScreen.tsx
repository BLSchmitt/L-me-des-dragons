import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { formatRemaining, getMission } from "../game/engine";
import { useGameState } from "../state/store";
import { Badge, Body, Card, Screen, Subtitle, Title, colors } from "../components/ui";

export function HomeScreen({
  onOpenMission,
  onCollect,
  now,
}: {
  onOpenMission: (missionId: string) => void;
  onCollect: (instanceId: string) => void;
  now: number;
}) {
  const state = useGameState();
  const active = state.missions.filter((m) => m.status === "in_progress");
  const ready = state.missions.filter((m) => m.status === "ready");
  const totalGold = Object.values(state.heroes).reduce((s, h) => s + h.gold, 0);

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Title>L'me des Dragons</Title>
        <Subtitle>Compagnie de héros — univers steampunk</Subtitle>

        <Card accent>
          <Body dim>Or de la compagnie</Body>
          <Text style={styles.gold}>{totalGold} pièces</Text>
        </Card>

        {ready.length > 0 && (
          <>
            <Text style={styles.section}>Missions terminées</Text>
            {ready.map((m) => {
              const mission = getMission(m.missionId);
              return (
                <Card key={m.id} onPress={() => onCollect(m.id)}>
                  <View style={styles.row}>
                    <Body>{mission?.name ?? m.missionId}</Body>
                    <Badge label="Résultat dispo" color={colors.gold} />
                  </View>
                  <Body dim>Appuie pour récupérer les récompenses</Body>
                </Card>
              );
            })}
          </>
        )}

        <Text style={styles.section}>Missions en cours</Text>
        {active.length === 0 && (
          <Card>
            <Body dim>Aucune mission en cours. Envoie un héros !</Body>
          </Card>
        )}
        {active.map((m) => {
          const mission = getMission(m.missionId);
          const hero = state.heroes[m.heroId];
          return (
            <Card key={m.id}>
              <View style={styles.row}>
                <Body>{mission?.name ?? m.missionId}</Body>
                <Badge label={formatRemaining(m.endTime, now)} color={colors.accent} />
              </View>
              <Body dim>
                {hero.name} — retour dans {formatRemaining(m.endTime, now)}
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
  gold: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.gold,
    marginTop: 2,
  },
  section: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginTop: 12,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
