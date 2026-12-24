// Une récompense, en ligne : jeton à la couleur de sa rareté, nom, précision, valeur.
import React from "react";
import { StyleSheet, View } from "react-native";

import { AppText, Token } from "../components";
import { color, heroPalette, rarity, space } from "../theme";
import type { RewardView } from "./chestView";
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

export function RewardRow({ reward }: { reward: RewardView }): React.JSX.Element {
  const tone = rewardTone(reward);
  return (
    <View accessible accessibilityLabel={`${reward.name}, ${reward.detail ?? reward.value}`} style={styles.row}>
      <Token icon={reward.icon} tone={tone} size={48} />
      <View style={styles.fill}>
        <AppText variant="bodyStrong" color={reward.rarity !== null ? tone : color.parch100}>
          {reward.name}
        </AppText>
        {reward.detail !== undefined && (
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
});
