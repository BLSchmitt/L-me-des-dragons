import React from "react";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { playSound } from "../services/gameSound";
import { color, size, space } from "../theme";
import { AppText } from "./AppText";
import { IconButton } from "./IconButton";

export interface AppHeaderProps {
  /** Titre à gauche, après le retour (« Contrat », « Héros », « Réglages »). */
  title?: string;
  /** Sur-titre centré en capitales, à la place du titre (écrans de lecture). */
  overline?: string;
  /**
   * Titre de racine d'onglet : `h1` aligné sur la marge d'écran, sur une ligne (réduit au besoin),
   * sans retour. Défaut : faux (en-tête d'écran empilé, titre `h2`).
   */
  large?: boolean;
  /** Sous-titre d'une ligne sous le titre (`large` seulement). */
  subtitle?: string;
  /** Affiche le bouton Retour (48 × 48 dp). */
  onBack?: () => void;
  /** Libellé d'accessibilité du retour (défaut : « Retour »). */
  backLabel?: string;
  /** Emplacement de droite (un `IconButton`, par exemple). */
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * En-tête fixe d'un écran empilé : 56 dp. La marge haute du système est posée par `ScreenFrame`
 * (prop `header`), pas ici.
 */
export function AppHeader({
  title,
  overline,
  large = false,
  subtitle,
  onBack,
  backLabel = "Retour",
  right,
  style,
}: AppHeaderProps): React.JSX.Element {
  if (large) {
    const hasRight = right !== undefined && right !== null;
    return (
      <View style={[styles.bar, styles.barLarge, !hasRight && styles.barLargePlain, style]}>
        <View style={styles.largeTitles}>
          <AppText variant="h1" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} accessibilityRole="header">
            {title ?? ""}
          </AppText>
          {subtitle !== undefined && (
            <AppText variant="caption" color={color.parch300} numberOfLines={2}>
              {subtitle}
            </AppText>
          )}
        </View>
        {hasRight && <View style={styles.right}>{right}</View>}
      </View>
    );
  }
  const centered = overline !== undefined;
  return (
    <View style={[styles.bar, style]}>
      {onBack !== undefined ? (
        <IconButton icon="back" onPress={() => {
            playSound("back");
            onBack();
          }} accessibilityLabel={backLabel} />
      ) : (
        <View style={centered ? styles.side : styles.lead} />
      )}
      {centered ? (
        <AppText
          variant="overline"
          color={color.parch300}
          align="center"
          numberOfLines={2}
          accessibilityRole="header"
          style={styles.title}
        >
          {overline}
        </AppText>
      ) : (
        <AppText variant="h2" numberOfLines={1} accessibilityRole="header" style={styles.title}>
          {title ?? ""}
        </AppText>
      )}
      {right !== undefined && right !== null ? (
        <View style={styles.right}>{right}</View>
      ) : (
        <View style={centered ? styles.side : styles.trail} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: size.header,
    paddingHorizontal: space.s4,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: color.ink900,
  },
  barLarge: { paddingLeft: size.screenMargin, paddingRight: space.s4, paddingVertical: space.s8, gap: space.s8 },
  barLargePlain: { paddingRight: size.screenMargin },
  largeTitles: { flex: 1 },
  title: { flex: 1, includeFontPadding: false },
  // Sans retour : le titre s'aligne sur la marge d'écran (16 dp).
  lead: { width: space.s12 },
  trail: { width: space.s12 },
  // Sur-titre centré : même largeur des deux côtés pour un centrage exact.
  side: { width: size.iconButton },
  right: { minWidth: size.iconButton, minHeight: size.iconButton, alignItems: "center", justifyContent: "center" },
});
