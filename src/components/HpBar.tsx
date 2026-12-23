import React from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { color, size as sizes, space } from "../theme";
import { AppText } from "./AppText";
import { Icon } from "./Icon";
import { ProgressBar } from "./ProgressBar";

/**
 * `auto` : la couleur suit le niveau (vert-de-gris au-dessus de la moitié, laiton au-dessus du quart,
 * rouille en dessous). `ok`, `warn`, `danger` : couleur imposée.
 */
export type HpTone = "auto" | "ok" | "warn" | "danger";

export interface HpBarProps {
  /** Points de vie actuels. */
  value: number;
  /** Points de vie maximum. */
  max: number;
  /** Couleur du remplissage (défaut : `auto`). */
  tone?: HpTone;
  /** Écrire « 12/20 » à droite de la barre, précédé d'un cœur (défaut : faux). */
  showValue?: boolean;
  /** Glisse vers la nouvelle valeur au lieu d'y sauter (défaut : vrai). */
  animated?: boolean;
  /** Nom lu avant la valeur (défaut : « Points de vie »). */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const FILL: Record<Exclude<HpTone, "auto">, string> = {
  ok: color.verd500,
  warn: color.brass500,
  danger: color.rust500,
};

function whole(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

/** Couleur d'une barre de vie selon son niveau (0 à 1). */
function toneFor(ratio: number): Exclude<HpTone, "auto"> {
  if (ratio > 0.5) return "ok";
  if (ratio > 0.25) return "warn";
  return "danger";
}

/** Petite barre de points de vie (héros, bataillon). Lue « Points de vie : 12 sur 20 ». */
export function HpBar({
  value,
  max,
  tone = "auto",
  showValue = false,
  animated = true,
  accessibilityLabel = "Points de vie",
  style,
  testID,
}: HpBarProps): React.JSX.Element {
  const top = whole(max);
  const current = Math.min(top, whole(value));
  const ratio = top > 0 ? current / top : 0;
  const fill = FILL[tone === "auto" ? toneFor(ratio) : tone];
  return (
    <View
      accessible
      accessibilityLabel={`${accessibilityLabel} : ${current} sur ${top}`}
      testID={testID}
      style={[styles.row, style]}
    >
      <View aria-hidden style={styles.bar}>
        <ProgressBar tone="xp" value={ratio} color={fill} animated={animated} />
      </View>
      {showValue && (
        <View style={styles.value}>
          <Icon name="heart" size={sizes.iconSmall - 4} color={fill} />
          <AppText variant="smallStrong" color={color.parch300} style={styles.number}>
            {current}/{top}
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignSelf: "stretch", flexDirection: "row", alignItems: "center", gap: space.s8 },
  bar: { flex: 1 },
  value: { flexDirection: "row", alignItems: "center", gap: space.s4 },
  number: { includeFontPadding: false, fontVariant: ["tabular-nums"] },
});
