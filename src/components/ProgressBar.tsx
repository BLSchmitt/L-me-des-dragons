import React, { useMemo, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { color, radius } from "../theme";
import { useProgress } from "./useProgress";
import type { ProgressTime, ProgressValue } from "./useProgress";

/** `mission` : 8 dp, laiton. `xp` : 6 dp, vert-de-gris. `arc` : 6 dp, accent du héros (prop `color`). */
export type ProgressTone = "mission" | "xp" | "arc";

interface ProgressBarBaseProps {
  tone?: ProgressTone;
  /** Couleur du remplissage (défaut : selon `tone`). */
  color?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Barre à valeur donnée (XP, avancement d'un arc). */
export type ProgressBarValueProps = ProgressBarBaseProps & ProgressValue;

/** Barre de mission : avance en continu entre deux instants, par pas d'une seconde. */
export type ProgressBarTimedProps = ProgressBarBaseProps & ProgressTime;

export type ProgressBarProps = ProgressBarValueProps | ProgressBarTimedProps;

const TONE: Record<ProgressTone, { height: number; fill: string }> = {
  mission: { height: 8, fill: color.brass500 },
  xp: { height: 6, fill: color.verd500 },
  arc: { height: 6, fill: color.brass500 },
};

/**
 * Barre de progression. Le remplissage est une vue pleine largeur déplacée par `translateX` (pilote natif),
 * au rythme de `useProgress`.
 */
export function ProgressBar(props: ProgressBarProps): React.JSX.Element {
  const { tone = "mission", color: fillColor, accessibilityLabel, style, testID } = props;
  const { progress, current } = useProgress(props);
  const [width, setWidth] = useState(0);

  const translateX = useMemo(
    () => progress.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] }),
    [progress, width],
  );

  const look = TONE[tone];
  return (
    <View
      onLayout={(event) => {
        // Navigateur : un écran caché (display: none) annonce une largeur 0. Le remplissage reste monté,
        // sinon son animation s'arrêterait à mi-course pour toujours.
        const measured = event.nativeEvent.layout.width;
        if (measured > 0) setWidth(measured);
      }}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(current * 100) }}
      testID={testID}
      style={[styles.track, { height: look.height }, style]}
    >
      {width > 0 && (
        <Animated.View
          style={[styles.fill, { backgroundColor: fillColor ?? look.fill, transform: [{ translateX }] }]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    alignSelf: "stretch",
    borderRadius: radius.bar,
    backgroundColor: color.ink700,
    overflow: "hidden",
  },
  fill: {
    width: "100%",
    height: "100%",
    borderRadius: radius.bar,
  },
});
