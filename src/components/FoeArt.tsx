import React from "react";
import { Image, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { useArt } from "../art/art";
import type { PackId } from "../art/catalog";
import { border, color } from "../theme";
import { Icon } from "./Icon";

export interface FoeArtProps {
  foeId: string;
  /** Côté en dp (défaut : 160). L'adversaire est détouré, posé au sol, tourné vers la gauche. */
  size?: number;
  /** Nom lu par le lecteur d'écran. Absent : décoratif. */
  name?: string;
  /** Force un paquet d'illustrations (galerie). */
  pack?: PackId;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Adversaire ou épreuve d'une mission. Sans image : un sceau de rouille, pour que la scène garde un centre. */
export function FoeArt({ foeId, size = 160, name, pack, style, testID }: FoeArtProps): React.JSX.Element {
  const source = useArt(pack).foe(foeId);
  const spoken = name !== undefined;
  const seal = Math.round(size * 0.5);
  return (
    <View
      accessible={spoken}
      accessibilityRole={spoken ? "image" : undefined}
      accessibilityLabel={name}
      importantForAccessibility={spoken ? "yes" : "no-hide-descendants"}
      testID={testID}
      style={[styles.box, { width: size, height: size }, style]}
    >
      {source !== null ? (
        <Image source={source} resizeMode="contain" fadeDuration={0} accessible={false} style={{ width: size, height: size }} />
      ) : (
        <View style={[styles.seal, { width: seal, height: seal, borderRadius: seal / 2 }]}>
          <Icon name="alert" size={Math.round(seal * 0.5)} color={color.rust300} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", justifyContent: "center" },
  seal: { alignItems: "center", justifyContent: "center", borderWidth: border.thick, borderColor: color.rust500, backgroundColor: color.tintRust },
});
