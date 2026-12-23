import React from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color, radius, size, space } from "../theme";
import { AppText } from "./AppText";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";

export interface ChipProps {
  label: string;
  icon?: IconName;
  /** Teinte de l'icône (défaut : celle du texte). */
  iconColor?: string;
  /** Couleur du texte (défaut : `parch300`). */
  color?: string;
  /** Libellé lu par le lecteur d'écran quand la pastille n'est pas dans une carte à libellé composé. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Pastille d'information non interactive : durée, palier, « +20 XP », pièce « +5 », « Objet »… */
export function Chip({
  label,
  icon,
  iconColor,
  color: textColor = color.parch300,
  accessibilityLabel,
  style,
}: ChipProps): React.JSX.Element {
  return (
    <View
      accessible={accessibilityLabel !== undefined}
      accessibilityLabel={accessibilityLabel}
      style={[styles.base, style]}
    >
      {icon !== undefined && <Icon name={icon} size={size.iconSmall} color={iconColor ?? textColor} />}
      <AppText variant="caption" color={textColor} style={styles.label}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: size.chip,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: radius.pill,
    borderWidth: border.thin,
    borderColor: color.ink600,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: space.s4,
  },
  label: { includeFontPadding: false, flexShrink: 1 },
});
