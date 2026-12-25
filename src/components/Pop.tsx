import React, { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Animated, Easing } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { useReduceMotion } from "./useReduceMotion";

const POP_MS = 420;
const POP_SCALE = 1.16;

export interface PopProps {
  /** Ce qui est montré, en un mot : quand il change, le contenu sursaute. Rien au premier affichage. */
  value: string | number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** Un petit sursaut à chaque nouvelle valeur : on voit ce qui vient de changer sans le chercher. */
export function Pop({ value, style, children }: PopProps): React.JSX.Element {
  const reduceMotion = useReduceMotion();
  const clock = useRef(new Animated.Value(1)).current;
  const last = useRef(value);

  useEffect(() => {
    if (last.current === value) return undefined;
    last.current = value;
    if (reduceMotion) return undefined;
    clock.setValue(0);
    const jump = Animated.timing(clock, { toValue: 1, duration: POP_MS, easing: Easing.out(Easing.quad), useNativeDriver: USE_NATIVE_DRIVER });
    jump.start();
    return () => {
      jump.stop();
      clock.setValue(1); // interrompu : le contenu reprend sa taille
    };
  }, [clock, reduceMotion, value]);

  const scale = clock.interpolate({ inputRange: [0, 0.35, 1], outputRange: [1, POP_SCALE, 1] });
  return <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>;
}
