import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { ITEMS } from "../data/items";
import { effectivePower, xpForLevel } from "../game/engine";
import { HeroId } from "../game/types";
import { equip, unequip, useGameState } from "../state/store";
import { Badge, Body, Button, Card, Screen, Subtitle, Title, colors } from "../components/ui";

export function HeroDetailScreen({
  heroId,
  onBack,
}: {
  heroId: HeroId;
  onBack: () => void;
}) {
  const state = useGameState();
  const hero = state.heroes[heroId];
  const busy = hero.currentMissionId !== null;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Button label="← Retour" variant="ghost" onPress={onBack} />
        <View style={{ height: 8 }} />
        <Title>{hero.name}</Title>
        <Subtitle>{hero.title}</Subtitle>
        {busy && <Badge label="En mission — indisponible" color={colors.accent} />}

        <Card>
          <Body>Niveau {hero.level}</Body>
          <Body dim>
            XP {hero.xp} / {xpForLevel(hero.level)}
          </Body>
          <Body dim>Puissance effective : {effectivePower(hero)}</Body>
          <Body dim>Or : {hero.gold} pièces</Body>
        </Card>

        <Text style={styles.section}>Équipement</Text>
        {(["weapon", "armor", "trinket"] as const).map((slot) => {
          const itemId = hero.equipped[slot];
          const item = itemId ? ITEMS[itemId] : null;
          return (
            <Card key={slot}>
              <View style={styles.row}>
                <Body dim>{slot}</Body>
                {item && <Badge label={`+${item.powerBonus}`} color={colors.gold} />}
              </View>
              <Body>{item ? item.name : "—"}</Body>
              {item && (
                <Button
                  label="Déséquiper"
                  variant="ghost"
                  onPress={() => unequip(heroId, slot)}
                />
              )}
            </Card>
          );
        })}

        <Text style={styles.section}>Inventaire</Text>
        {hero.inventory.length === 0 && <Body dim>Inventaire vide.</Body>}
        {hero.inventory.map((itemId) => {
          const item = ITEMS[itemId];
          if (!item) return null;
          const isEquipped = Object.values(hero.equipped).includes(itemId);
          return (
            <Card key={itemId}>
              <View style={styles.row}>
                <Body>{item.name}</Body>
                <Badge label={`+${item.powerBonus} ${item.slot}`} color={colors.card} />
              </View>
              <Body dim>{item.description}</Body>
              {!isEquipped && (
                <Button label="Équiper" onPress={() => equip(heroId, itemId)} />
              )}
              {isEquipped && <Body dim>Équipé</Body>}
            </Card>
          );
        })}
        <View style={{ height: 24 }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
