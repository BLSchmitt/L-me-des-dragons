import React from "react";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color, radius, space } from "../theme";

/**
 * `default`   : carte ordinaire.
 * `highlight` : mise en avant (« À récupérer ») — fond teinté laiton, bordure laiton.
 * `story`     : histoire — filet cuivre à gauche.
 * `plate`     : plaque rivetée (identité d'un héros, résultat).
 * `locked`    : contenu verrouillé — carte en creux ; les textes enfants sont à mettre en `parch500`.
 */
export type CardVariant = "default" | "highlight" | "story" | "plate" | "locked";

export interface CardProps {
  children: ReactNode;
  variant?: CardVariant;
  /** Rend toute la carte cliquable (un seul élément pour le lecteur d'écran). */
  onPress?: () => void;
  disabled?: boolean;
  /** Libellé composé, obligatoire en pratique dès que la carte est cliquable. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const RIVET = 6;
const RIVET_INSET = 8;

function Rivets(): React.JSX.Element {
  return (
    <>
      <View pointerEvents="none" style={[styles.rivet, { top: RIVET_INSET, left: RIVET_INSET }]} />
      <View pointerEvents="none" style={[styles.rivet, { top: RIVET_INSET, right: RIVET_INSET }]} />
      <View pointerEvents="none" style={[styles.rivet, { bottom: RIVET_INSET, left: RIVET_INSET }]} />
      <View pointerEvents="none" style={[styles.rivet, { bottom: RIVET_INSET, right: RIVET_INSET }]} />
    </>
  );
}

export function Card({
  children,
  variant = "default",
  onPress,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: CardProps): React.JSX.Element {
  const variantStyle = VARIANT_STYLE[variant];
  const decorations = (
    <>
      {variant === "story" && <View pointerEvents="none" style={styles.storyRule} />}
      {variant === "plate" && <Rivets />}
    </>
  );

  if (onPress === undefined) {
    return (
      <View
        accessible={accessibilityLabel !== undefined ? true : undefined}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        style={[styles.base, variantStyle, style]}
      >
        {decorations}
        {children}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessible
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      android_ripple={disabled ? undefined : { color: color.ripple }}
      testID={testID}
      style={[styles.base, variantStyle, style]}
    >
      {decorations}
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: color.ink800,
    borderColor: color.ink600,
    borderWidth: border.thin,
    borderRadius: radius.card,
    padding: space.s16,
    overflow: "hidden", // l'onde Android suit le rayon de la carte
  },
  highlight: {
    backgroundColor: color.tintBrass,
    borderColor: color.brass500,
    borderWidth: border.medium,
  },
  plate: {
    borderRadius: radius.plate,
    borderColor: color.brass700,
  },
  locked: {
    backgroundColor: color.ink900,
  },
  storyRule: {
    position: "absolute",
    left: 0,
    top: space.s12,
    bottom: space.s12,
    width: 3,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
    backgroundColor: color.copper500,
  },
  rivet: {
    position: "absolute",
    width: RIVET,
    height: RIVET,
    borderRadius: RIVET / 2,
    backgroundColor: color.brass700,
  },
});

const VARIANT_STYLE: Record<CardVariant, StyleProp<ViewStyle>> = {
  default: null,
  highlight: styles.highlight,
  story: null,
  plate: styles.plate,
  locked: styles.locked,
};
