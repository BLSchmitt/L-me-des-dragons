import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { color } from "../theme";

export interface BrassGearProps {
  /** Diamètre hors tout, dents comprises (dp). */
  size: number;
  /** Couleur du métal (défaut : laiton). */
  tone?: string;
  /** Rayons et moyeu (défaut : faux, une couronne vide où poser un portrait). */
  spokes?: boolean;
  style?: StyleProp<ViewStyle>;
}

const TEETH = 12;
const DIAMETERS = 3;

/** Un rouage de laiton fait de vues : douze dents, une couronne, et des rayons si on les demande. Immobile et décoratif. */
export const BrassGear = memo(function BrassGear({ size, tone = color.brass500, spokes = false, style }: BrassGearProps): React.JSX.Element {
  const tooth = size * 0.1;
  const rim = size - 2 * tooth;
  const band = Math.max(2, size * (spokes ? 0.07 : 0.055));
  const hub = size * 0.24;
  const box = { width: size, height: size };
  return (
    <View aria-hidden style={[box, styles.center, styles.still, style]}>
      {Array.from({ length: TEETH }, (_, i) => (
        <View key={`dent-${i}`} style={[styles.axis, box, { transform: [{ rotate: `${(i * 360) / TEETH}deg` }] }]}>
          <View style={{ width: size * 0.105, height: tooth + 2, borderTopLeftRadius: size * 0.025, borderTopRightRadius: size * 0.025, backgroundColor: tone }} />
        </View>
      ))}
      <View style={[styles.layer, { width: rim, height: rim, borderRadius: rim / 2, borderWidth: band, borderColor: tone }]} />
      {spokes &&
        Array.from({ length: DIAMETERS }, (_, i) => (
          <View key={`rayon-${i}`} style={[styles.axis, styles.spoke, box, { paddingVertical: tooth + band - 1, transform: [{ rotate: `${(i * 180) / DIAMETERS}deg` }] }]}>
            <View style={{ width: size * 0.035, height: (rim - 2 * band - hub) / 2 + 2, backgroundColor: tone }} />
            <View style={{ width: size * 0.035, height: (rim - 2 * band - hub) / 2 + 2, backgroundColor: tone }} />
          </View>
        ))}
      {spokes && <View style={[styles.layer, { width: hub, height: hub, borderRadius: hub / 2, borderWidth: band, borderColor: tone }]} />}
    </View>
  );
});

const styles = StyleSheet.create({
  still: { pointerEvents: "none" },
  center: { alignItems: "center", justifyContent: "center" },
  axis: { position: "absolute", left: 0, top: 0, alignItems: "center" },
  spoke: { justifyContent: "space-between" },
  layer: { position: "absolute" },
});
