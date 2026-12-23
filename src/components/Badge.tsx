import React from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color, radius, size, space } from "../theme";
import { AppText } from "./AppText";

export type BadgeTone = "brass" | "verd" | "copper" | "rust" | "neutral";
export type BadgeVariant = "solid" | "soft";

export interface BadgeProps {
  label: string;
  /**
   * Laiton : à toi d'agir (« Résultat dispo », « En mission »). Vert-de-gris : positif
   * (« Succès », « Disponible »). Cuivre : nouveauté (« Nouveau »). Rouille : échec.
   * Neutre : « Verrouillé », « À venir ». Défaut : `neutral`.
   */
  tone?: BadgeTone;
  /** `solid` : aplat, texte encre. `soft` : fond teinté, texte clair, bordure. Défaut : `soft`. */
  variant?: BadgeVariant;
  style?: StyleProp<ViewStyle>;
}

interface Look {
  background: string;
  borderColor: string;
  text: string;
}

const SOLID: Record<BadgeTone, Look> = {
  brass: { background: color.brass500, borderColor: color.brass500, text: color.ink900 },
  verd: { background: color.verd500, borderColor: color.verd500, text: color.ink900 },
  copper: { background: color.copper500, borderColor: color.copper500, text: color.ink900 },
  rust: { background: color.rust500, borderColor: color.rust500, text: color.ink900 },
  neutral: { background: color.parch300, borderColor: color.parch300, text: color.ink900 },
};

const SOFT: Record<BadgeTone, Look> = {
  brass: { background: color.tintBrass, borderColor: color.brass500, text: color.brass300 },
  verd: { background: color.tintVerd, borderColor: color.verd500, text: color.verd300 },
  copper: { background: color.tintCopper, borderColor: color.copper500, text: color.copper300 },
  rust: { background: color.tintRust, borderColor: color.rust500, text: color.rust300 },
  neutral: { background: color.ink700, borderColor: color.ink600, text: color.parch300 },
};

/**
 * Badge d'état. Décoratif pour le lecteur d'écran : son texte doit figurer dans le libellé
 * du parent. Ne jamais le placer sur la même ligne qu'un titre.
 */
export function Badge({ label, tone = "neutral", variant = "soft", style }: BadgeProps): React.JSX.Element {
  const look = (variant === "solid" ? SOLID : SOFT)[tone];
  return (
    <View style={[styles.base, { backgroundColor: look.background, borderColor: look.borderColor }, style]}>
      <AppText variant="badge" color={look.text} numberOfLines={1} style={styles.label}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: size.badge,
    paddingHorizontal: space.s8,
    borderRadius: radius.badge,
    borderWidth: border.thin,
    alignSelf: "flex-start",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  label: { includeFontPadding: false },
});
