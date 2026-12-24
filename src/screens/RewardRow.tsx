// Une récompense, en ligne : jeton à la couleur de sa rareté, nom, points ou précision, valeur.
import React from "react";
import { StyleSheet, View } from "react-native";

import { AppText, Icon, Token } from "../components";
import { color, heroPalette, rarity, size, space } from "../theme";
import type { RewardView, StatGain } from "./chestView";
import { STAT_LOOK } from "./statView";
import type { Member } from "./teamView";

/** Couleur d'un jeton : celle du héros ; cuivre pour un bataillon, vert-de-gris pour un consommable. */
export function toneOf(member: Member): string {
  if (member.family === "hero") return heroPalette(member.id).accent;
  return member.family === "troop" ? color.copper300 : color.verd300;
}

export function rewardTone(reward: RewardView): string {
  if (reward.rarity !== null) return rarity[reward.rarity].color;
  return reward.kind === "gold" ? color.brass300 : color.verd300;
}

/** Points de caractéristique : pictogramme et nombre, sans un mot. Décoratif : le parent porte le libellé lu. */
export function StatGains({ gains }: { gains: readonly StatGain[] }): React.JSX.Element {
  return (
    <View style={styles.gains}>
      {gains.map(({ stat, amount }) => (
        <View key={stat} style={styles.gain}>
          <Icon name={STAT_LOOK[stat].icon} size={size.iconSmall} color={STAT_LOOK[stat].color} />
          <AppText variant="smallStrong" color={STAT_LOOK[stat].color}>
            {`${amount > 0 ? "+" : "−"}${Math.abs(amount)}`}
          </AppText>
        </View>
      ))}
    </View>
  );
}

export function RewardRow({ reward }: { reward: RewardView }): React.JSX.Element {
  const tone = rewardTone(reward);
  return (
    <View accessible accessibilityLabel={`${reward.name}, ${reward.detail ?? reward.value}`} style={styles.row}>
      <Token icon={reward.icon} tone={tone} size={48} />
      <View style={styles.fill}>
        <AppText variant="bodyStrong" color={reward.rarity !== null ? tone : color.parch100}>
          {reward.name}
        </AppText>
        {reward.gains !== undefined && reward.gains.length > 0 && <StatGains gains={reward.gains} />}
        {reward.gains === undefined && reward.detail !== undefined && (
          <AppText variant="caption" color={color.parch300}>
            {reward.detail}
          </AppText>
        )}
      </View>
      {reward.kind !== "item" && (
        <AppText variant="stat" color={tone}>
          {reward.value}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.s12 },
  fill: { flex: 1 },
  gains: { flexDirection: "row", flexWrap: "wrap", gap: space.s8 },
  gain: { flexDirection: "row", alignItems: "center", gap: 2 },
});
