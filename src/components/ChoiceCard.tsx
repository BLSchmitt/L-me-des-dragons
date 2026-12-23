import React from "react";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color, radius, size, space } from "../theme";
import { AppText } from "./AppText";

/** `safer` : « Plus sûr » (vert-de-gris). `riskier` : « Plus risqué » (rouille). */
export type ChoiceHintTone = "neutral" | "safer" | "riskier";

export interface ChoiceCardProps {
  /** Libellé de l'option, tel que fourni par les données. */
  label: string;
  /** Indice sous le libellé (« Plus sûr », « Aucun héros envoyé »…), déjà calculé. */
  hint?: string;
  hintTone?: ChoiceHintTone;
  /** Jamais vrai par défaut : un choix narratif n'est pas présélectionné. */
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  /** Libellé lu par le lecteur d'écran (défaut : libellé, puis indice). */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const HINT_COLOR: Record<ChoiceHintTone, string> = {
  neutral: color.parch300,
  safer: color.verd300,
  riskier: color.rust300,
};

const RING = 22;
const DOT = 10;

/** Carte radio d'une option de choix. À placer dans un `ChoiceGroup`. */
export function ChoiceCard({
  label,
  hint,
  hintTone = "neutral",
  selected,
  onPress,
  disabled = false,
  accessibilityLabel,
  style,
  testID,
}: ChoiceCardProps): React.JSX.Element {
  const ringColor = disabled ? color.disabled : selected ? color.brass500 : color.parch500;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel ?? (hint !== undefined ? `${label}, ${hint}` : label)}
      accessibilityState={{ checked: selected, disabled }}
      android_ripple={disabled ? undefined : { color: color.ripple }}
      testID={testID}
      style={[styles.card, selected && styles.cardSelected, style]}
    >
      <View style={[styles.ring, { borderColor: ringColor }]}>
        {selected && <View style={[styles.dot, { backgroundColor: ringColor }]} />}
      </View>
      <View style={styles.texts}>
        <AppText variant="bodyStrong" color={disabled ? color.disabled : color.parch100}>
          {label}
        </AppText>
        {hint !== undefined && (
          <AppText variant="caption" color={disabled ? color.disabled : HINT_COLOR[hintTone]}>
            {hint}
          </AppText>
        )}
      </View>
    </Pressable>
  );
}

export interface ChoiceGroupProps {
  children: ReactNode;
  /** Question posée, lue à l'entrée dans le groupe. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Groupe radio : conteneur de `ChoiceCard` ou de `HeroRow` (8 dp entre deux options). */
export function ChoiceGroup({ children, accessibilityLabel, style }: ChoiceGroupProps): React.JSX.Element {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel} style={[styles.group, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: space.s8 },
  card: {
    minHeight: size.heroRow,
    borderRadius: radius.card,
    borderWidth: border.thick, // même épaisseur au repos et en sélection : aucun saut de mise en page
    borderColor: color.ink600,
    backgroundColor: color.ink800,
    paddingHorizontal: space.s12,
    paddingVertical: space.s12,
    flexDirection: "row",
    alignItems: "center",
    gap: space.s12,
    overflow: "hidden",
  },
  cardSelected: { backgroundColor: color.tintBrass, borderColor: color.brass500 },
  ring: {
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    borderWidth: border.thick,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2 },
  texts: { flex: 1, gap: 2 },
});
