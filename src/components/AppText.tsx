import React from "react";
import { Text } from "react-native";
import type { TextProps } from "react-native";

import { color, fontScaleFor, typography } from "../theme";
import type { TypographyKey } from "../theme";

export interface AppTextProps extends TextProps {
  /** Style typographique du thème (défaut : `body`). */
  variant?: TypographyKey;
  /** Couleur du texte (défaut : `parch100`). */
  color?: string;
  align?: "left" | "center" | "right";
}

/**
 * Texte du thème : applique le style typographique, la couleur et le plafond
 * d'agrandissement système qui va avec. Toutes les props de `Text` passent.
 */
export function AppText({
  variant = "body",
  color: textColor = color.parch100,
  align,
  style,
  maxFontSizeMultiplier,
  ...rest
}: AppTextProps): React.JSX.Element {
  return (
    <Text
      {...rest}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? fontScaleFor[variant]}
      style={[typography[variant], { color: textColor }, align !== undefined && { textAlign: align }, style]}
    />
  );
}
