import React from "react";
import { Pressable, StyleSheet } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { color, radius, size, space } from "../theme";
import { AppText } from "./AppText";

export type TextButtonTone = "brass" | "danger" | "neutral";

export interface TextButtonProps {
  label: string;
  onPress: () => void;
  /** `brass` : action (défaut) ; `danger` : rouille ; `neutral` : parchemin. */
  tone?: TextButtonTone;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const TONE: Record<TextButtonTone, string> = {
  brass: color.brass300,
  danger: color.rust300,
  neutral: color.parch100,
};

/** Action en texte seul (« Retirer », « Équiper », « Voir »…) dans une cible de 48 dp. */
export function TextButton({
  label,
  onPress,
  tone = "brass",
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: TextButtonProps): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      android_ripple={disabled ? undefined : { color: color.ripple }}
      testID={testID}
      style={[styles.base, style]}
    >
      <AppText variant="bodyStrong" color={disabled ? color.disabled : TONE[tone]} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: size.touch,
    minWidth: size.touch,
    paddingHorizontal: space.s8,
    borderRadius: radius.tile,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  label: { includeFontPadding: false },
});
