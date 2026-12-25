import React, { memo } from "react";
import { Image, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { useArt } from "../art/art";
import type { PackId } from "../art/catalog";
import { emblemForId } from "../screens/emblems";
import { border, color } from "../theme";
import { Emblem } from "./Icon";

export interface TroopPortraitProps {
  typeId: string;
  /** Diamètre en dp (défaut : 56). */
  size?: number;
  /** Couleur de l'anneau, et de l'emblème de repli (défaut : cuivre). */
  tone?: string;
  /** Nom lu par le lecteur d'écran. Absent : décoratif. */
  name?: string;
  /** Force un paquet d'illustrations (galerie). */
  pack?: PackId;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Portrait d'un bataillon : plusieurs silhouettes dans un double anneau, sans le cadre à la vie des héros
 * (on ne confond pas les deux d'un coup d'œil ; l'effectif, lui, s'écrit).
 */
export const TroopPortrait = memo(function TroopPortrait({
  typeId,
  size = 56,
  tone = color.copper300,
  name,
  pack,
  style,
  testID,
}: TroopPortraitProps): React.JSX.Element {
  const source = useArt(pack).troop(typeId);
  const gap = Math.max(1, Math.round(size * 0.035));
  const inner = size - 2 * (border.thick + gap);
  const spoken = name !== undefined;
  return (
    <View
      accessible={spoken}
      accessibilityRole={spoken ? "image" : undefined}
      accessibilityLabel={name}
      importantForAccessibility={spoken ? "yes" : "no-hide-descendants"}
      testID={testID}
      style={[styles.ring, { width: size, height: size, borderRadius: size / 2, borderColor: tone }, style]}
    >
      <View style={[styles.hole, { width: inner, height: inner, borderRadius: inner / 2 }]}>
        {source !== null ? (
          <Image source={source} resizeMode="cover" fadeDuration={0} accessible={false} style={{ width: inner, height: inner }} />
        ) : (
          <Emblem name={emblemForId(typeId, "fantassins")} size={Math.round(size * 0.56)} color={tone} />
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  ring: { borderWidth: border.thick, backgroundColor: color.ink950, alignItems: "center", justifyContent: "center" },
  hole: { overflow: "hidden", backgroundColor: color.ink800, alignItems: "center", justifyContent: "center" },
});
