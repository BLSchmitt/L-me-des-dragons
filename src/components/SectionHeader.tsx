import React from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color, space } from "../theme";
import { AppText } from "./AppText";
import { TextButton } from "./TextButton";

export interface SectionHeaderProps {
  title: string;
  /** Compteur affiché après le titre (« À récupérer 2 », « 3 / 7 »). */
  count?: number | string;
  /** Action en texte à droite ; affichée seulement avec `onAction`. */
  actionLabel?: string;
  onAction?: () => void;
  /** Libellé lu par le lecteur d'écran (défaut : titre, puis compteur). */
  accessibilityLabel?: string;
  /** Les marges par défaut (24 dp avant, 12 dp après) se remplacent ici. */
  style?: StyleProp<ViewStyle>;
}

/** Titre de section : libellé laiton en capitales, compteur, filet jusqu'au bord. */
export function SectionHeader({
  title,
  count,
  actionLabel,
  onAction,
  accessibilityLabel,
  style,
}: SectionHeaderProps): React.JSX.Element {
  const hasAction = actionLabel !== undefined && onAction !== undefined;
  const spoken = accessibilityLabel ?? (count !== undefined ? `${title}, ${count}` : title);
  return (
    <View style={[styles.row, hasAction && styles.rowWithAction, style]}>
      <View accessible accessibilityRole="header" accessibilityLabel={spoken} style={styles.heading}>
        <AppText variant="section" color={color.brass300} style={styles.title}>
          {title}
        </AppText>
        {count !== undefined && (
          <AppText variant="section" color={color.parch500} style={styles.count}>
            {count}
          </AppText>
        )}
      </View>
      <View style={styles.rule} />
      {hasAction && <TextButton label={actionLabel} onPress={onAction} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: space.s24,
    marginBottom: space.s12,
    gap: space.s8,
  },
  // Avec une action de 48 dp de haut, la ligne grandit : on reprend la différence sur les marges.
  rowWithAction: { marginTop: space.s12, marginBottom: 0 },
  heading: { flexDirection: "row", alignItems: "center", gap: space.s8, flexShrink: 1 },
  title: { flexShrink: 1 },
  count: { flexShrink: 0 },
  rule: { flex: 1, minWidth: space.s16, height: border.thin, backgroundColor: color.ink600 },
});
