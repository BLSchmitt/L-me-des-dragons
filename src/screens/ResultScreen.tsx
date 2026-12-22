import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { getMission } from "../game/engine";
import { MissionResult } from "../game/types";
import { Badge, Body, Button, Card, Screen, Title, colors } from "../components/ui";

export function ResultScreen({
  result,
  onClose,
}: {
  result: MissionResult;
  onClose: () => void;
}) {
  const mission = getMission(result.instance.missionId);
  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Title>Résultat de la mission</Title>
        <View style={{ height: 8 }} />
        <Card accent>
          <View style={styles.row}>
            <Text style={styles.missionName}>{mission?.name ?? "Mission"}</Text>
            <Badge
              label={result.success ? "SUCCÈS" : "ÉCHEC"}
              color={result.success ? colors.success : colors.danger}
            />
          </View>
        </Card>
        <Card>
          <Body>Expérience gagnée : +{result.xpGained} XP</Body>
          <Body>Or gagné : +{result.goldGained} pièces</Body>
          {result.itemGained && (
            <Body>Objet reçu : {result.itemGained.name} (+{result.itemGained.powerBonus})</Body>
          )}
          {!result.success && (
            <Body dim>Mission échouée : récompenses réduites.</Body>
          )}
        </Card>
        <Button label="Continuer" onPress={onClose} />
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
  missionName: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
});
