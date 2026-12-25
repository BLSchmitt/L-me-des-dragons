import React from "react";
import type { ReactNode } from "react";
import { Image, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { playSound } from "../services/gameSound";
import { border, color, size, space } from "../theme";
import { AppText } from "./AppText";
import { DECOR } from "./decor";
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

/** Filet de laiton sous l'en-tête : une vis à chaque bout, et une roue à demi cachée derrière, au milieu. */
function Rule(): React.JSX.Element {
  return (
    <View style={styles.rule}>
      <View style={styles.line} />
      <View style={[styles.end, { left: 0 }]} />
      <View style={[styles.end, { right: 0 }]} />
      <View style={styles.halfWheel}>
        <Image source={DECOR.pinion} fadeDuration={0} accessible={false} style={styles.wheel} />
      </View>
    </View>
  );
}

const WHEEL = 22;
const END = 5;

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
      <View style={[styles.bar, styles.barLarge, !hasRight && styles.barLargePlain, subtitle !== undefined && styles.barSubtitle, style]}>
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
        <Rule />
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
      <Rule />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: size.header,
    paddingHorizontal: space.s4,
    flexDirection: "row",
    alignItems: "center",
  },
  barLarge: { paddingLeft: size.screenMargin, paddingRight: space.s4, paddingVertical: space.s8, gap: space.s8 },
  barLargePlain: { paddingRight: size.screenMargin },
  // La dernière ligne du sous-titre ne touche pas le filet.
  barSubtitle: { paddingBottom: space.s12 },
  largeTitles: { flex: 1 },
  title: { flex: 1, includeFontPadding: false },
  // Sans retour : le titre s'aligne sur la marge d'écran (16 dp).
  lead: { width: space.s12 },
  trail: { width: space.s12 },
  // Sur-titre centré : même largeur des deux côtés pour un centrage exact.
  side: { width: size.iconButton },
  rule: {
    position: "absolute",
    left: size.screenMargin,
    right: size.screenMargin,
    bottom: 0,
    height: WHEEL / 2,
    alignItems: "center",
    pointerEvents: "none",
  },
  line: { alignSelf: "stretch", height: border.thin, backgroundColor: color.brass700, opacity: 0.8 },
  end: { position: "absolute", top: -(END - 1) / 2, width: END, height: END, borderRadius: END / 2, backgroundColor: color.brass700 },
  halfWheel: { width: WHEEL, height: WHEEL / 2, overflow: "hidden" },
  wheel: { width: WHEEL, height: WHEEL, marginTop: -WHEEL / 2 },
  right: { minWidth: size.iconButton, minHeight: size.iconButton, alignItems: "center", justifyContent: "center" },
});
