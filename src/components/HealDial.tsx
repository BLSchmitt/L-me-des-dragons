import React from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color } from "../theme";

export interface HealDialProps {
  /** Début et fin du soin, et l'heure qu'il est (ms, même horloge). */
  from: number;
  to: number;
  now: number;
  /** Diamètre du boîtier (défaut : 36). La couronne dépasse au-dessus d'un sixième. */
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/** Ce qui est passé, de 0 à 1. */
const elapsed = (from: number, to: number, now: number): number => Math.min(1, Math.max(0, (now - from) / Math.max(1, to - from)));

/**
 * Montre à gousset : un tour de cadran pour un soin entier. Son aiguille saute d'une seconde à l'autre, comme sur
 * une vraie (l'écran bat déjà chaque seconde). Décorative : le temps restant s'écrit à côté.
 */
export function HealDial({ from, to, now, size = 36, style }: HealDialProps): React.JSX.Element {
  const turn = elapsed(from, to, now) * 360;
  const crown = Math.round(size / 6);
  const rim = Math.max(2, Math.round(size * 0.08));
  const inner = size - 2 * rim;
  const hand = inner * 0.36;
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={[{ width: size, height: size + crown }, style]}>
      <View style={[styles.crown, { width: crown * 1.4, height: crown + 1, left: size / 2 - crown * 0.7, borderTopLeftRadius: crown / 2, borderTopRightRadius: crown / 2 }]} />
      <View style={[styles.face, { top: crown, width: size, height: size, borderRadius: size / 2, borderWidth: rim }]}>
        {[0, 90, 180, 270].map((angle) => (
          <View key={angle} style={[styles.axis, { transform: [{ rotate: `${angle}deg` }] }]}>
            <View style={styles.tick} />
          </View>
        ))}
        <View style={[styles.axis, { transform: [{ rotate: `${turn}deg` }] }]}>
          <View style={[styles.hand, { height: hand, marginTop: inner / 2 - hand }]} />
        </View>
        <View style={styles.pivot} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  crown: { position: "absolute", top: 0, backgroundColor: color.brass700 },
  face: { position: "absolute", left: 0, alignItems: "center", justifyContent: "center", borderColor: color.brass500, backgroundColor: color.parch100 },
  axis: { position: "absolute", left: 0, top: 0, right: 0, bottom: 0, alignItems: "center" },
  tick: { width: border.medium, height: 3, marginTop: 1, backgroundColor: color.ink600 },
  hand: { width: border.thick, borderRadius: 1, backgroundColor: color.ink900 },
  pivot: { width: 4, height: 4, borderRadius: 2, backgroundColor: color.rust500 },
});
