import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { color, motion, radius } from "../theme";
import { useReduceMotion } from "./useReduceMotion";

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
export interface ProgressBarValueProps extends ProgressBarBaseProps {
  /** Avancement entre 0 et 1, déjà calculé. */
  value: number;
  /** Glisse vers la nouvelle valeur au lieu d'y sauter (défaut : faux). */
  animated?: boolean;
  startAt?: undefined;
  endAt?: undefined;
  now?: undefined;
}

/** Barre de mission : avance en continu entre deux instants, par pas d'une seconde. */
export interface ProgressBarTimedProps extends ProgressBarBaseProps {
  /** Début et fin de la mission (ms, même horloge que `now`). */
  startAt: number;
  endAt: number;
  /** Battement courant (ms), fourni par l'écran une fois par seconde (`useNow()`). */
  now: number;
  value?: undefined;
  animated?: undefined;
}

export type ProgressBarProps = ProgressBarValueProps | ProgressBarTimedProps;

const TONE: Record<ProgressTone, { height: number; fill: string }> = {
  mission: { height: 8, fill: color.brass500 },
  xp: { height: 6, fill: color.verd500 },
  arc: { height: 6, fill: color.brass500 },
};

/** Au-delà de cet écart entre deux battements (retour au premier plan, horloge corrigée), on recale. */
const MAX_CONTINUOUS_GAP_MS = 1500;

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function timeRatio(startAt: number, endAt: number, at: number): number {
  return clamp01((at - startAt) / Math.max(1, endAt - startAt));
}

/**
 * Barre de progression. Le remplissage est une vue pleine largeur déplacée par `translateX`
 * (pilote natif). En mode mission, on n'anime jamais toute la durée d'un coup : un pas linéaire
 * d'une seconde vers la valeur du battement suivant, relancé à chaque battement.
 * Avec « réduire les animations », la barre saute à sa valeur.
 */
export function ProgressBar(props: ProgressBarProps): React.JSX.Element {
  const { tone = "mission", color: fillColor, accessibilityLabel, style, testID } = props;
  const reduceMotion = useReduceMotion();

  const timed = props.startAt !== undefined;
  const now = timed ? props.now : 0;
  const current = timed ? timeRatio(props.startAt, props.endAt, props.now) : clamp01(props.value);
  const next = timed ? timeRatio(props.startAt, props.endAt, props.now + motion.progressStepMs) : current;
  const animated = !timed && props.animated === true;

  const progress = useRef(new Animated.Value(current)).current;
  const lastNow = useRef<number | null>(null);
  const mounted = useRef(false);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const firstRun = !mounted.current;
    mounted.current = true;

    if (timed) {
      const previous = lastNow.current;
      lastNow.current = now;
      const gap = previous === null ? Number.POSITIVE_INFINITY : now - previous;
      const continuous = gap > 0 && gap <= MAX_CONTINUOUS_GAP_MS;
      if (reduceMotion || next <= current) {
        progress.stopAnimation();
        progress.setValue(current);
        return;
      }
      if (!continuous) {
        progress.stopAnimation();
        progress.setValue(current);
      }
      Animated.timing(progress, {
        toValue: next,
        duration: motion.progressStepMs,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start();
      return;
    }

    if (firstRun || !animated || reduceMotion) {
      progress.stopAnimation();
      progress.setValue(current);
      return;
    }
    Animated.timing(progress, {
      toValue: current,
      duration: motion.progressValueMs,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [animated, current, next, now, progress, reduceMotion, timed]);

  useEffect(() => () => progress.stopAnimation(), [progress]);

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
