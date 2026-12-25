import React from "react";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color, radius, space } from "../theme";

/**
 * Une carte est légèrement translucide : le décor de l'écran se devine derrière.
 * `default`   : carte ordinaire, deux coins de laiton.
 * `highlight` : mise en avant (« À récupérer ») — fond teinté laiton, bordure laiton, quatre coins.
 * `story`     : histoire — filet cuivre à gauche.
 * `plate`     : plaque vissée (identité d'un héros, résultat).
 * `locked`    : contenu verrouillé — carte en creux, sans ornement ; les textes enfants sont à mettre en `parch500`.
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

/** Branche d'une équerre, et son arrondi : celui de la carte, moins sa bordure. */
const CORNER = 14;
const CORNER_ROUND = radius.card - border.thin;

const SCREW = 8;
const SCREW_INSET = 7;
/** Chaque vis s'est arrêtée où elle a voulu. */
const SCREWS = [
  { top: SCREW_INSET, left: SCREW_INSET, transform: [{ rotate: "28deg" }] },
  { top: SCREW_INSET, right: SCREW_INSET, transform: [{ rotate: "-52deg" }] },
  { bottom: SCREW_INSET, left: SCREW_INSET, transform: [{ rotate: "81deg" }] },
  { bottom: SCREW_INSET, right: SCREW_INSET, transform: [{ rotate: "-14deg" }] },
] satisfies ViewStyle[];

function Screws(): React.JSX.Element {
  return (
    <>
      {SCREWS.map((place, i) => (
        <View key={i} style={[styles.screw, place]}>
          <View style={styles.slot} />
        </View>
      ))}
    </>
  );
}

/** Équerres de laiton, au ras de la bordure : deux en diagonale, ou les quatre. */
function Corners({ all }: { all: boolean }): React.JSX.Element {
  return (
    <>
      <View style={[styles.corner, styles.topLeft]} />
      <View style={[styles.corner, styles.bottomRight]} />
      {all && <View style={[styles.corner, styles.topRight]} />}
      {all && <View style={[styles.corner, styles.bottomLeft]} />}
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
      {variant === "plate" && <Screws />}
      {(variant === "default" || variant === "highlight") && <Corners all={variant === "highlight"} />}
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
    backgroundColor: color.card,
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
    backgroundColor: color.cardSunk,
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
  screw: {
    position: "absolute",
    width: SCREW,
    height: SCREW,
    borderRadius: SCREW / 2,
    backgroundColor: color.brass700,
    justifyContent: "center",
    pointerEvents: "none",
  },
  slot: { height: 1.5, marginHorizontal: 1, backgroundColor: color.ink900, opacity: 0.7 },
  corner: { position: "absolute", width: CORNER, height: CORNER, borderColor: color.brass700, pointerEvents: "none" },
  topLeft: { top: 0, left: 0, borderTopWidth: border.thick, borderLeftWidth: border.thick, borderTopLeftRadius: CORNER_ROUND },
  topRight: { top: 0, right: 0, borderTopWidth: border.thick, borderRightWidth: border.thick, borderTopRightRadius: CORNER_ROUND },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: border.thick, borderLeftWidth: border.thick, borderBottomLeftRadius: CORNER_ROUND },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: border.thick, borderRightWidth: border.thick, borderBottomRightRadius: CORNER_ROUND },
});

const VARIANT_STYLE: Record<CardVariant, StyleProp<ViewStyle>> = {
  default: null,
  highlight: styles.highlight,
  story: null,
  plate: styles.plate,
  locked: styles.locked,
};
