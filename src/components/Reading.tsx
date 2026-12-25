import React, { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color, motion, space } from "../theme";
import { AppText } from "./AppText";
import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { useReduceMotion } from "./useReduceMotion";

const DIAMOND = space.s8;

/** Deux filets et un losange cuivre. Décoratif. */
export function Ornament(): React.JSX.Element {
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={styles.ornament}>
      <View style={styles.rule} />
      <View style={styles.diamond} />
      <View style={styles.rule} />
    </View>
  );
}

/** Texte fixe, jamais réordonné : l'indice du paragraphe est une clé stable. */
export function Paragraphs({ paragraphs, style }: { paragraphs: readonly string[]; style?: StyleProp<ViewStyle> }): React.JSX.Element {
  return (
    <View style={[styles.body, style]}>
      {paragraphs.map((paragraph, index) => (
        <AppText key={index} variant="reading">
          {paragraph}
        </AppText>
      ))}
    </View>
  );
}

const RISE = 10;

/** Ce qu'on découvre arrive en fondu, en montant un peu. Une fois par montage : changer `key` pour rejouer. */
export function Appear({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }): React.JSX.Element {
  const reduceMotion = useReduceMotion();
  const clock = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotion) {
      clock.setValue(1);
      return undefined;
    }
    const run = Animated.timing(clock, { toValue: 1, duration: motion.appearMs, easing: Easing.out(Easing.quad), useNativeDriver: USE_NATIVE_DRIVER });
    run.start();
    return () => run.stop();
  }, [clock, reduceMotion]);
  return (
    <Animated.View style={[style, { opacity: clock, transform: [{ translateY: clock.interpolate({ inputRange: [0, 1], outputRange: [RISE, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  ornament: { flexDirection: "row", alignItems: "center", gap: space.s12 },
  rule: { flex: 1, height: border.thin, backgroundColor: color.ink600 },
  diamond: { width: DIAMOND, height: DIAMOND, backgroundColor: color.copper500, transform: [{ rotate: "45deg" }] },
  body: { gap: space.s12 },
});
