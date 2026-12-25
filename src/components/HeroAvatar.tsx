import React from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color } from "../theme";
import { HeroPortrait } from "./HeroPortrait";
import { Icon } from "./Icon";

export type HeroAvatarSize = 40 | 44 | 48 | 56 | 72 | 96 | 120 | 152;

export interface HeroAvatarProps {
  /** Identifiant du héros (`pierre`, `chamane`, `prince`…) : choisit le portrait. */
  heroId: string;
  /** Nom affichable : libellé d'accessibilité. */
  name: string;
  /** Diamètre en dp (défaut : 44). */
  size?: HeroAvatarSize;
  /** Héros en mission : voile + pastille horloge. */
  busy?: boolean;
  /** Héros sélectionné : pastille coche (laiton). Prioritaire sur `busy`. */
  checked?: boolean;
  /** Au camp, mais pas prêt : pastille cœur, rouille s'il est blessé, vert-de-gris si une potion agit. */
  care?: "wounded" | "healing";
  /** Avatar atténué (carte « À venir »). */
  dimmed?: boolean;
  /** Personnage pas encore jouable : dans l'ombre, avec une pastille cadenas. */
  locked?: boolean;
  /** À mettre quand le parent porte déjà un libellé composé : l'avatar n'est plus lu à part. */
  decorative?: boolean;
  style?: StyleProp<ViewStyle>;
}

const PIP = 18;

/** Avatar d'un héros : son portrait du moment (cadre selon sa vie, apparence selon sa voie), et une pastille d'état. */
export function HeroAvatar({
  heroId,
  name,
  size = 44,
  busy = false,
  checked = false,
  care,
  dimmed = false,
  locked = false,
  decorative = false,
  style,
}: HeroAvatarProps): React.JSX.Element {
  const veil = locked ? styles.shade : busy && !checked ? styles.veil : null;
  return (
    <View
      accessible={!decorative}
      accessibilityRole={decorative ? undefined : "image"}
      accessibilityLabel={decorative ? undefined : name}
      importantForAccessibility={decorative ? "no-hide-descendants" : "yes"}
      style={[{ width: size, height: size }, dimmed && styles.dimmed, style]}
    >
      <HeroPortrait heroId={heroId} size={size} />
      {veil !== null && <View style={[StyleSheet.absoluteFill, styles.round, veil]} />}
      {locked ? (
        <View style={[styles.pip, styles.pipBusy]}>
          <Icon name="lock" size={12} color={color.parch300} />
        </View>
      ) : checked ? (
        <View style={[styles.pip, styles.pipChecked]}>
          <Icon name="check" size={12} color={color.ink900} />
        </View>
      ) : busy ? (
        <View style={[styles.pip, styles.pipBusy]}>
          <Icon name="clock" size={12} color={color.brass300} />
        </View>
      ) : care !== undefined ? (
        <View style={[styles.pip, styles.pipBusy]}>
          <Icon name="heart" size={12} color={care === "wounded" ? color.rust500 : color.verd500} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  round: { borderRadius: 999, pointerEvents: "none" },
  veil: { backgroundColor: color.veil },
  shade: { backgroundColor: color.scrim },
  dimmed: { opacity: 0.45 },
  pip: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: PIP,
    height: PIP,
    borderRadius: PIP / 2,
    borderWidth: border.thin,
    alignItems: "center",
    justifyContent: "center",
  },
  pipBusy: { backgroundColor: color.ink950, borderColor: color.ink600 },
  pipChecked: { backgroundColor: color.brass500, borderColor: color.ink900 },
});
