import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { effectivePower } from "../game/engine";
import { HeroId } from "../game/types";
import { useGameState } from "../state/store";
import { Badge, Body, Card, Screen, Subtitle, Title, colors } from "../components/ui";

export function HeroesScreen({
  onOpenHero,
}: {
  onOpenHero: (id: HeroId) => void;
}) {
  const state = useGameState();
  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Title>Héros</Title>
        <Subtitle>Gère ton équipe et leur équipement</Subtitle>
        {Object.values(state.heroes).map((hero) => {
          const busy = hero.currentMissionId !== null;
          return (
            <Card key={hero.id} onPress={() => onOpenHero(hero.id)}>
              <View style={styles.row}>
                <Body>{hero.name}</Body>
                <Badge
                  label={busy ? "En mission" : `Niv. ${hero.level}`}
                  color={busy ? colors.accent : colors.success}
                />
              </View>
              <Body dim>{hero.title}</Body>
              <Body dim>
                Puissance {effectivePower(hero)} · XP {hero.xp}/100 · {hero.gold} or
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
