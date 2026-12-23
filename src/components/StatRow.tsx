import React from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color, size, space } from "../theme";
import { AppText } from "./AppText";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";

export interface StatRowProps {
  label: string;
  /** Valeur déjà mise en forme (« 15 », « +20 XP », « 40 / 200 XP »). */
  value: string | number;
  /** Détail sous le libellé (« Base 12 · Équipement +3 »). */
  sublabel?: string;
  icon?: IconName;
  /** Teinte de l'icône (défaut : `parch300`). */
  iconColor?: string;
  /** `stat` : grand chiffre tabulaire (défaut). `strong` : texte fort. */
  valueStyle?: "stat" | "strong";
  /** Couleur de la valeur (défaut : `parch100`). */
  valueColor?: string;
  /** Filet au-dessus de la ligne, pour séparer deux lignes d'une même carte. */
  divider?: boolean;
  /** Libellé lu par le lecteur d'écran (défaut : « Libellé : valeur »). */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Ligne libellé + valeur d'une fiche (puissance, or, expérience…). Un seul élément lu. */
export function StatRow({
  label,
  value,
  sublabel,
  icon,
  iconColor = color.parch300,
  valueStyle = "stat",
  valueColor = color.parch100,
  divider = false,
  accessibilityLabel,
  style,
}: StatRowProps): React.JSX.Element {
  const spoken = accessibilityLabel ?? `${label}\u00A0: ${value}${sublabel !== undefined ? `, ${sublabel}` : ""}`;
  return (
    <View accessible accessibilityLabel={spoken} style={[styles.row, divider && styles.divider, style]}>
      {icon !== undefined && <Icon name={icon} size={20} color={iconColor} />}
      <View style={styles.labels}>
        <AppText variant="body" color={color.parch300}>
          {label}
        </AppText>
        {sublabel !== undefined && (
          <AppText variant="caption" color={color.parch500}>
            {sublabel}
          </AppText>
        )}
      </View>
      <AppText variant={valueStyle === "stat" ? "stat" : "bodyStrong"} color={valueColor} style={styles.value}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: size.listRowStatic,
    paddingVertical: space.s8,
    flexDirection: "row",
    alignItems: "center",
    gap: space.s12,
  },
  divider: { borderTopWidth: border.thin, borderTopColor: color.ink600 },
  labels: { flex: 1 },
  value: { flexShrink: 0, textAlign: "right", fontVariant: ["tabular-nums"] },
});
