import { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";

import { motion } from "../theme";
import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { useReduceMotion } from "./useReduceMotion";

/** Avancement à valeur donnée (XP, avancement d'un arc). */
export interface ProgressValue {
  /** Avancement entre 0 et 1, déjà calculé. */
  value: number;
  /** Glisse vers la nouvelle valeur au lieu d'y sauter (défaut : faux). */
  animated?: boolean;
  startAt?: undefined;
  endAt?: undefined;
  now?: undefined;
}

/** Avancement d'une mission : continu entre deux instants, par pas d'une seconde. */
export interface ProgressTime {
  /** Début et fin de la mission (ms, même horloge que `now`). */
  startAt: number;
  endAt: number;
  /** Battement courant (ms), fourni par l'écran une fois par seconde (`useNow()`). */
  now: number;
  value?: undefined;
  animated?: undefined;
}

export type ProgressSource = ProgressValue | ProgressTime;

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
 * L'avancement (0 à 1), prêt à piloter une transformation : la barre (`ProgressBar`) et la montre
 * (`PocketWatch`) le partagent. En mode mission, on n'anime jamais toute la durée d'un coup : un pas linéaire
 * d'une seconde vers la valeur du battement suivant, relancé à chaque battement. Avec « réduire les
 * animations », il saute à sa valeur. `current` est l'avancement au dernier battement (lecteur d'écran).
 */
export function useProgress(source: ProgressSource): { progress: Animated.Value; current: number } {
  const reduceMotion = useReduceMotion();
  const timed = source.startAt !== undefined;
  const now = timed ? source.now : 0;
  const current = timed ? timeRatio(source.startAt, source.endAt, source.now) : clamp01(source.value);
  const next = timed ? timeRatio(source.startAt, source.endAt, source.now + motion.progressStepMs) : current;
  const animated = !timed && source.animated === true;

  const progress = useRef(new Animated.Value(current)).current;
  const lastNow = useRef<number | null>(null);
  const mounted = useRef(false);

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
        useNativeDriver: USE_NATIVE_DRIVER,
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
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [animated, current, next, now, progress, reduceMotion, timed]);

  useEffect(() => () => progress.stopAnimation(), [progress]);

  return { progress, current };
}
