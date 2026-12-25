import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { useToastState } from "../nav/NavContext";
import type { ToastState } from "../nav/NavContext";
import { border, color, motion, radius, size, space } from "../theme";
import { AppText } from "./AppText";
import { TextButton } from "./TextButton";
import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { useReduceMotion } from "./useReduceMotion";

export interface ToastProps {
  message: string;
  /** Vrai : le toast monte et apparaît. Faux : il s'efface puis se démonte. */
  visible: boolean;
  /** Action en texte (« Voir ») ; affichée seulement avec `onAction`. */
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Toast : message court, flottant. Présentation seule ; l'affichage est piloté par `ToastHost`
 * (service `useToast()`), qui se charge aussi de l'annonce au lecteur d'écran.
 */
export function Toast({ message, visible, actionLabel, onAction, style }: ToastProps): React.JSX.Element | null {
  const reduceMotion = useReduceMotion();
  const appear = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(appear, {
        toValue: 1,
        duration: motion.toastInMs,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start();
      return;
    }
    Animated.timing(appear, {
      toValue: 0,
      duration: motion.toastOutMs,
      easing: Easing.in(Easing.quad),
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start(({ finished }) => {
      if (finished) setMounted(false);
    });
  }, [appear, visible]);

  useEffect(() => () => appear.stopAnimation(), [appear]);

  if (!mounted) return null;

  const hasAction = actionLabel !== undefined && onAction !== undefined;
  const translateY = reduceMotion
    ? 0
    : appear.interpolate({ inputRange: [0, 1], outputRange: [motion.toastRise, 0] });

  return (
    <Animated.View
      pointerEvents={visible ? "box-none" : "none"}
      style={[styles.toast, hasAction && styles.toastWithAction, { opacity: appear, transform: [{ translateY }] }, style]}
    >
      <View accessible accessibilityLabel={message} style={styles.message}>
        <AppText variant="body">{message}</AppText>
      </View>
      {hasAction && <TextButton label={actionLabel} onPress={onAction} />}
    </Animated.View>
  );
}

export interface ToastHostProps {
  /** Distance au bas du conteneur, en dp (défaut : 12). */
  bottomOffset?: number;
}

/**
 * Affiche le toast courant du service `useToast()`, en bas de son conteneur.
 * `ScreenFrame` en contient déjà un, placé au-dessus de la barre d'onglets ou du pied fixe :
 * n'en ajouter un à la main que sur un écran qui n'utilise pas `ScreenFrame`.
 */
export function ToastHost({ bottomOffset = space.s12 }: ToastHostProps): React.JSX.Element | null {
  const current = useToastState();
  // Le dernier toast reste affiché le temps du fondu de sortie.
  const [last, setLast] = useState<ToastState | null>(current);
  useEffect(() => {
    if (current !== null) setLast(current);
  }, [current]);

  const shown = current ?? last;
  if (shown === null) return null;

  const { onAction, dismiss } = shown;
  return (
    <View pointerEvents="box-none" style={[styles.host, { bottom: bottomOffset }]}>
      <Toast
        message={shown.message}
        visible={current !== null}
        actionLabel={shown.actionLabel}
        onAction={
          onAction !== undefined
            ? () => {
                dismiss();
                onAction();
              }
            : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: "absolute",
    left: space.s16,
    right: space.s16,
    alignItems: "center",
  },
  toast: {
    width: "100%",
    maxWidth: size.contentMaxWidth - 2 * space.s16,
    minHeight: size.touch,
    borderRadius: radius.card,
    borderWidth: border.thin,
    borderColor: color.brass700,
    backgroundColor: color.ink700,
    paddingHorizontal: space.s16,
    paddingVertical: space.s4,
    flexDirection: "row",
    alignItems: "center",
    gap: space.s8,
  },
  toastWithAction: { paddingRight: space.s8 },
  message: { flex: 1, paddingVertical: space.s8 },
});
