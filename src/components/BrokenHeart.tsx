import React from "react";
import { StyleSheet, View } from "react-native";

import { color } from "../theme";
import { Icon } from "./Icon";

/** Écart entre les deux moitiés, et leur penchant : le cœur se lit fendu dès 12 dp. */
const TILT = 9;

/** Cœur fendu : ce qu'une mission coûte aux héros. Le cœur du jeu, coupé en deux moitiés qui s'écartent. Décoratif. */
export function BrokenHeart({ size = 16, tint = color.rust300 }: { size?: number; tint?: string }): React.JSX.Element {
  const half = size / 2;
  const apart = Math.max(0.75, size * 0.05);
  return (
    <View style={{ width: size, height: size }}>
      <View style={[styles.half, { left: -apart, width: half, height: size, transform: [{ rotate: `-${TILT}deg` }] }]}>
        <Icon name="heart" size={size} color={tint} />
      </View>
      <View style={[styles.half, { left: half + apart, width: half, height: size, transform: [{ rotate: `${TILT}deg` }] }]}>
        <Icon name="heart" size={size} color={tint} style={{ marginLeft: -half }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  half: { position: "absolute", top: 0, overflow: "hidden" },
});
