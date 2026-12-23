import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color, radius, size, space } from "../theme";
import { AppText } from "./AppText";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export interface ButtonProps {
  label: string;
  onPress: () => void;
  /** `primary` : aplat laiton, une seule fois par écran. Défaut : `primary`. */
  variant?: ButtonVariant;
  /** `md` : 48 dp ; `lg` : 52 dp (pied fixe). Défaut : `md`. */
  size?: "md" | "lg";
  disabled?: boolean;
  /** Pictogramme à gauche du libellé. */
  icon?: IconName;
  /** Occupe toute la largeur disponible (défaut : vrai). */
  fullWidth?: boolean;
  /** Libellé lu par le lecteur d'écran (défaut : `label`). */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

interface VariantLook {
  background: string;
  pressedBackground: string;
  borderColor: string;
  text: string;
  ripple: string;
}

const LOOK: Record<ButtonVariant, VariantLook> = {
  primary: {
    background: color.brass500,
    pressedBackground: color.brass600,
    borderColor: color.brass500,
    text: color.ink900,
    ripple: color.rippleOnBrass,
  },
  secondary: {
    background: color.transparent,
    pressedBackground: color.tintBrass,
    borderColor: color.brass500,
    text: color.brass300,
    ripple: color.ripple,
  },
  ghost: {
    background: color.transparent,
    pressedBackground: color.pressed,
    borderColor: color.transparent,
    text: color.parch100,
    ripple: color.ripple,
  },
  danger: {
    background: color.transparent,
    pressedBackground: color.tintRust,
    borderColor: color.rust500,
    text: color.rust300,
    ripple: color.ripple,
  },
};

export function Button({
  label,
  onPress,
  variant = "primary",
  size: buttonSize = "md",
  disabled = false,
  icon,
  fullWidth = true,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: ButtonProps): React.JSX.Element {
  const look = LOOK[variant];
  const textColor = disabled ? color.disabled : look.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      android_ripple={disabled ? undefined : { color: look.ripple }}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        { minHeight: buttonSize === "lg" ? size.buttonLarge : size.button },
        fullWidth ? styles.fullWidth : styles.hug,
        disabled
          ? styles.disabled
          : { backgroundColor: pressed ? look.pressedBackground : look.background, borderColor: look.borderColor },
        style,
      ]}
    >
      <View style={styles.content}>
        {icon !== undefined && <Icon name={icon} size={20} color={textColor} />}
        <AppText variant="button" color={textColor} align="center" style={styles.label}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.card,
    borderWidth: border.medium,
    paddingHorizontal: space.s20,
    paddingVertical: space.s8,
    justifyContent: "center",
    overflow: "hidden",
  },
  fullWidth: { alignSelf: "stretch" },
  hug: { alignSelf: "flex-start" },
  disabled: { backgroundColor: color.ink700, borderColor: color.ink700 },
  content: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.s8 },
  label: { flexShrink: 1, includeFontPadding: false },
});
