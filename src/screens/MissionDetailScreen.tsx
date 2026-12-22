import React, { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { MISSIONS } from "../data/missions";
import { NARRATIVE_CHOICES } from "../data/narrative";
import {
  applyChoiceDifficulty,
  availableHeroes,
  effectivePower,
  getNarrativeChoice,
  successChance,
} from "../game/engine";
import { HeroId } from "../game/types";
import { launchMission, skipMission, useGameState } from "../state/store";
import { Badge, Body, Button, Card, Screen, Title, colors } from "../components/ui";

export function MissionDetailScreen({
  missionId,
  onBack,
  onLaunched,
}: {
  missionId: string;
  onBack: () => void;
  onLaunched: (instanceId: string) => void;
}) {
  const state = useGameState();
  const mission = MISSIONS.find((m) => m.id === missionId);
  const choice = getNarrativeChoice(mission?.narrativeChoiceId ?? null);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(
    choice?.options[0]?.id ?? null
  );
  const [selectedHero, setSelectedHero] = useState<HeroId | null>(null);
  const available = availableHeroes(state);

  if (!mission) return null;

  const difficulty = applyChoiceDifficulty(mission, selectedChoice);
  const hero = selectedHero ? state.heroes[selectedHero] : null;
  const chance = hero ? successChance(effectivePower(hero), difficulty) : 0;

  const isSkip = selectedChoice === "ignorer";

  const handleLaunch = () => {
    if (!selectedHero) return;
    if (isSkip) {
      skipMission(missionId, selectedChoice!);
      onBack();
      return;
    }
    const instanceId = launchMission(missionId, selectedHero, selectedChoice);
    onLaunched(instanceId);
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Button label="← Retour" variant="ghost" onPress={onBack} />
        <View style={{ height: 8 }} />
        <Title>{mission.name}</Title>
        <Body dim>{mission.description}</Body>

        <Card>
          <Body>Durée : {mission.durationSec < 60 ? `${mission.durationSec}s` : `${mission.durationSec / 60}min`}</Body>
          <Body>Difficulté de base : {mission.difficulty}</Body>
          <Body>Récompenses : +{mission.xpReward} XP · +{mission.goldReward} or</Body>
          {mission.itemReward && <Body>Objet : récompense spéciale</Body>}
        </Card>

        {choice && (
          <>
            <Body>{choice.prompt}</Body>
            <View style={{ height: 6 }} />
            {choice.options.map((opt) => (
              <Card
                key={opt.id}
                onPress={() => setSelectedChoice(opt.id)}
                accent={selectedChoice === opt.id}
              >
                <View style={styles.row}>
                  <Body>{opt.label}</Body>
                  {selectedChoice === opt.id && <Badge label="Choisi" color={colors.accent} />}
                </View>
                {opt.difficultyModifier !== 0 && (
                  <Body dim>
                    Difficulté {opt.difficultyModifier > 0 ? "+" : ""}
                    {opt.difficultyModifier}
                  </Body>
                )}
              </Card>
            ))}
          </>
        )}

        <Body>Héros disponible :</Body>
        <View style={{ height: 6 }} />
        {available.length === 0 && <Body dim>Aucun héros disponible.</Body>}
        {available.map((id) => {
          const h = state.heroes[id];
          return (
            <Card key={id} onPress={() => setSelectedHero(id)} accent={selectedHero === id}>
              <View style={styles.row}>
                <Body>{h.name} — {h.title}</Body>
                {selectedHero === id && <Badge label="Choisi" color={colors.success} />}
              </View>
              <Body dim>
                Puissance {effectivePower(h)} · Niv. {h.level}
              </Body>
            </Card>
          );
        })}

        {hero && !isSkip && (
          <Card>
            <Body>
              Chance de réussite estimée : {Math.round(chance * 100)}%
            </Body>
          </Card>
        )}

        <Button
          label={isSkip ? "Ne pas faire cette mission" : "Lancer la mission"}
          variant={isSkip ? "danger" : "primary"}
          disabled={!isSkip && !selectedHero}
          onPress={handleLaunch}
        />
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
