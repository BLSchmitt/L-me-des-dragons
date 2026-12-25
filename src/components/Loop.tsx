import React, { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Animated, Easing, Platform, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { useReduceMotion } from "./useReduceMotion";

/** `turn` : tourne d'un sixième de tour, puis recommence (un rouage à douze dents ne le montre pas). `glow` : respire. */
export type LoopKind = "turn" | "glow";

/** Durée d'un sixième de tour, et d'une respiration. */
const DURATION_MS: Record<LoopKind, number> = { turn: 7000, glow: 1800 };
const TURN = "60deg";
const DIM = 0.35;

/**
 * Navigateur : animation CSS, qu'il déroule seul (voir Backdrop.tsx). `animationKeyframes` n'existe que dans
 * react-native-web, qui n'y comprend `transform` qu'en texte CSS.
 */
const WEB = StyleSheet.create({
  turn: {
    animationKeyframes: { "0%": { transform: "rotate(0deg)" }, "100%": { transform: `rotate(${TURN})` } },
    animationDuration: `${DURATION_MS.turn}ms`,
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
  },
  glow: {
    animationKeyframes: { "0%": { opacity: DIM }, "50%": { opacity: 1 }, "100%": { opacity: DIM } },
    animationDuration: `${DURATION_MS.glow}ms`,
    animationTimingFunction: "ease-in-out",
    animationIterationCount: "infinite",
  },
} as Record<LoopKind, ViewStyle>);

export interface LoopProps {
  kind: LoopKind;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/** Un petit mouvement sans fin, décoratif. Immobile si le joueur a demandé moins d'animations. */
export function Loop({ kind, style, children }: LoopProps): React.JSX.Element {
  const reduceMotion = useReduceMotion();
  const clock = useRef(new Animated.Value(0)).current;
  const web = Platform.OS === "web";

  useEffect(() => {
    if (web || reduceMotion) return undefined;
    const loop = Animated.loop(
      Animated.timing(clock, { toValue: 1, duration: DURATION_MS[kind], easing: Easing.linear, useNativeDriver: USE_NATIVE_DRIVER, isInteraction: false }),
    );
    loop.start();
    return () => {
      loop.stop();
      clock.setValue(0);
    };
  }, [clock, kind, reduceMotion, web]);

  if (reduceMotion) return <View style={style}>{children}</View>;
  if (web) return <View style={[style, WEB[kind]]}>{children}</View>;
  const motion =
    kind === "turn"
      ? { transform: [{ rotate: clock.interpolate({ inputRange: [0, 1], outputRange: ["0deg", TURN] }) }] }
      : { opacity: clock.interpolate({ inputRange: [0, 0.5, 1], outputRange: [DIM, 1, DIM] }) };
  return <Animated.View style={[style, motion]}>{children}</Animated.View>;
}
