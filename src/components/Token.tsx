import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color, motion, radius, size as sizes } from "../theme";
import { AppText } from "./AppText";
import { Emblem, Icon } from "./Icon";
import type { EmblemName, IconName } from "./Icon";
import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { useReduceMotion } from "./useReduceMotion";

export interface TokenProps {
  /** Emblème dessiné dans le disque (héros, bataillon, consommable). */
  emblem?: EmblemName;
  /** À la place de l'emblème : un pictogramme (objet d'équipement, or, expérience). */
  icon?: IconName;
  /** Couleur d'identité : anneau, emblème, halo (accent du héros, couleur du type de troupe…). */
  tone: string;
  /** Diamètre en dp (défaut : 56). */
  size?: number;
  /** Jeton atténué (indisponible, déjà posé ailleurs). */
  dimmed?: boolean;
  /** Jeton saisi : agrandi, avec un halo de la couleur `tone`. */
  lifted?: boolean;
  /** Courte mention en pastille : quantité (« ×3 »), niveau (« N2 »). */
  badge?: string;
  /**
   * Nom lu par le lecteur d'écran. Le jeton n'est pas un élément à part : c'est le bouton
   * qui le contient (`Draggable`, `Pressable`) qui reprend ce libellé.
   */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

const EMBLEM_RATIO = 0.56;
const ICON_RATIO = 0.5;
/** Agrandissement d'un jeton saisi. */
const LIFT_SCALE = 1.08;
/** Débord du halo autour du disque, en fraction du diamètre. */
const HALO_OUTER = 0.3;
const HALO_INNER = 0.14;

/**
 * Jeton rond : l'emblème teinté dans un disque à l'anneau de sa couleur. Sert pour un héros,
 * un bataillon ou un consommable, dans la réserve comme dans un emplacement.
 * `lifted` : l'effet « saisi » (agrandi, halo). Le halo déborde du jeton sans changer sa place.
 */
export function Token({
  emblem,
  icon,
  tone,
  size = sizes.token,
  dimmed = false,
  lifted = false,
  badge,
  accessibilityLabel,
  style,
}: TokenProps): React.JSX.Element {
  const reduceMotion = useReduceMotion();
  const rise = useRef(new Animated.Value(lifted ? 1 : 0)).current;

  useEffect(() => {
    if (reduceMotion) {
      rise.stopAnimation();
      rise.setValue(lifted ? 1 : 0);
      return;
    }
    Animated.timing(rise, {
      toValue: lifted ? 1 : 0,
      duration: motion.dragLiftMs,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [lifted, reduceMotion, rise]);

  useEffect(() => () => rise.stopAnimation(), [rise]);

  const outer = Math.round(size * (1 + 2 * HALO_OUTER));
  const inner = Math.round(size * (1 + 2 * HALO_INNER));
  const scale = rise.interpolate({ inputRange: [0, 1], outputRange: [1, LIFT_SCALE] });

  return (
    <Animated.View
      accessibilityLabel={accessibilityLabel}
      style={[{ width: size, height: size, transform: [{ scale }] }, dimmed && styles.dimmed, style]}
    >
      {/* Halo : deux disques concentriques qui se fondent, visibles seulement quand le jeton est saisi. */}
      <Animated.View
        style={[
          styles.halo,
          { width: outer, height: outer, borderRadius: outer / 2, left: (size - outer) / 2, top: (size - outer) / 2 },
          { backgroundColor: tone, opacity: rise.interpolate({ inputRange: [0, 1], outputRange: [0, 0.16] }) },
        ]}
      />
      <Animated.View
        style={[
          styles.halo,
          { width: inner, height: inner, borderRadius: inner / 2, left: (size - inner) / 2, top: (size - inner) / 2 },
          { backgroundColor: tone, opacity: rise.interpolate({ inputRange: [0, 1], outputRange: [0, 0.3] }) },
        ]}
      />
      <View style={[styles.disc, { width: size, height: size, borderRadius: size / 2, borderColor: tone }]}>
        <View style={[StyleSheet.absoluteFill, styles.wash, { backgroundColor: tone }]} />
        {emblem !== undefined ? (
          <Emblem name={emblem} size={Math.round(size * EMBLEM_RATIO)} color={tone} />
        ) : (
          icon !== undefined && <Icon name={icon} size={Math.round(size * ICON_RATIO)} color={tone} />
        )}
      </View>
      {badge !== undefined && badge !== "" && (
        <View style={styles.badge}>
          <AppText variant="badge" color={color.parch100} maxFontSizeMultiplier={1.15} style={styles.badgeText}>
            {badge}
          </AppText>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dimmed: { opacity: 0.4 },
  halo: { position: "absolute", pointerEvents: "none" },
  disc: {
    backgroundColor: color.ink800,
    borderWidth: border.thick,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  // Teinte du fond : la couleur d'identité, très diluée dans l'encre.
  wash: { opacity: 0.16 },
  badge: {
    position: "absolute",
    right: -4,
    bottom: -4,
    minWidth: 22,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: radius.pill,
    borderWidth: border.thin,
    borderColor: color.ink600,
    backgroundColor: color.ink950,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { includeFontPadding: false, textTransform: "none" },
});
