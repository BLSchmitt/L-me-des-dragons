import React from "react";
import { Pressable, StyleSheet } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { color, size } from "../theme";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";

export interface IconButtonProps {
  icon: IconName;
  onPress: () => void;
  /** Obligatoire : un bouton d'icône n'a pas de texte visible. */
  accessibilityLabel: string;
  /** Teinte de l'icône (défaut : `parch100`). */
  color?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Bouton d'icône : icône de 24 dp dans une cible de 48 × 48 dp, onde sans bord. */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  color: tint = color.parch100,
  disabled = false,
  style,
  testID,
}: IconButtonProps): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      android_ripple={disabled ? undefined : { color: color.ripple, borderless: true, radius: size.iconButton / 2 }}
      testID={testID}
      style={[styles.base, style]}
    >
      <Icon name={icon} size={size.icon} color={disabled ? color.disabled : tint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: size.iconButton,
    height: size.iconButton,
    alignItems: "center",
    justifyContent: "center",
  },
});
