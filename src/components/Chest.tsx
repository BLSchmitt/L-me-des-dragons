import React, { useEffect, useMemo, useRef } from "react";
import { Animated, Easing, Image, StyleSheet, View } from "react-native";
import type { ImageSourcePropType, StyleProp, ViewStyle } from "react-native";

import { color, motion, rarity as rarityLook } from "../theme";
import type { RarityKey } from "../theme";
import { sparks } from "./fxMath";
import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { useReduceMotion } from "./useReduceMotion";

// PNG générés par scripts/make_chests.py : 384 × 384, fond transparent.
const SOURCES: Record<RarityKey, { closed: ImageSourcePropType; open: ImageSourcePropType }> = {
  vert: { closed: require("../../assets/chests/vert_ferme.png"), open: require("../../assets/chests/vert_ouvert.png") },
  bleu: { closed: require("../../assets/chests/bleu_ferme.png"), open: require("../../assets/chests/bleu_ouvert.png") },
  violet: { closed: require("../../assets/chests/violet_ferme.png"), open: require("../../assets/chests/violet_ouvert.png") },
  or: { closed: require("../../assets/chests/or_ferme.png"), open: require("../../assets/chests/or_ouvert.png") },
};

/** Le dessin laisse de l'air autour du coffre : part utile de l'image (haut, hauteur). */
export const CHEST_BOX = { top: 0.14, height: 0.72 } as const;

export interface ChestProps {
  rarity: RarityKey;
  /** Côté de l'image en dp ; la place prise est `size` × `size × CHEST_BOX.height`. */
  size: number;
  open?: boolean;
  /** Respire doucement : « touche-moi ». Immobile si les animations sont réduites. */
  idle?: boolean;
  /** Secousse avant l'ouverture. */
  shaking?: boolean;
  dimmed?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Coffre de récompense, à la couleur de sa rareté. Décoratif : c'est le bouton qui le contient qui est lu. */
export function Chest({ rarity, size, open = false, idle = false, shaking = false, dimmed = false, style }: ChestProps): React.JSX.Element {
  const reduceMotion = useReduceMotion();
  const clock = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    clock.stopAnimation();
    clock.setValue(0);
    if (reduceMotion || (!idle && !shaking)) return undefined;
    const loop = Animated.loop(
      Animated.timing(clock, {
        toValue: 1,
        duration: shaking ? 180 : motion.chestIdleMs,
        easing: Easing.linear,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [clock, idle, reduceMotion, shaking]);

  const transform = useMemo(() => {
    if (shaking) {
      return [{ rotate: clock.interpolate({ inputRange: [0, 0.25, 0.75, 1], outputRange: ["0deg", "-4deg", "4deg", "0deg"] }) }];
    }
    return [
      { translateY: clock.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -size * 0.03, 0] }) },
      { scale: clock.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.03, 1] }) },
    ];
  }, [clock, shaking, size]);

  const box = { width: size, height: size * CHEST_BOX.height };
  const image = { position: "absolute", left: 0, top: -size * CHEST_BOX.top, width: size, height: size } as const;
  return (
    <Animated.View style={[box, { transform }, dimmed && styles.dimmed, style]}>
      {/* Les deux images restent montées : aucun clignotement au moment de l'ouverture. */}
      <Image source={SOURCES[rarity].closed} fadeDuration={0} accessible={false} style={[image, open && styles.gone]} />
      <Image source={SOURCES[rarity].open} fadeDuration={0} accessible={false} style={[image, !open && styles.gone]} />
    </Animated.View>
  );
}

export interface ChestBurstProps {
  rarity: RarityKey;
  /** Diamètre de l'éclat. */
  size: number;
}

const RAYS = 12;
const SPARKS = sparks(26);

/**
 * L'éclat qui jaillit d'un coffre : halo, rayons, étincelles à la couleur de la rareté. Joué une fois au
 * montage ; se pose centré derrière le coffre. Purement décoratif (ne bloque aucun appui).
 */
export function ChestBurst({ rarity, size }: ChestBurstProps): React.JSX.Element {
  const clock = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const run = Animated.timing(clock, {
      toValue: 1,
      duration: motion.chestOpenMs,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    run.start();
    return () => run.stop();
  }, [clock]);

  const tone = rarityLook[rarity].color;
  const mid = size / 2;
  const fade = clock.interpolate({ inputRange: [0, 0.12, 0.6, 1], outputRange: [0, 1, 0.5, 0] });
  return (
    <View aria-hidden style={[styles.burst, { width: size, height: size }]}>
      {[1, 0.66, 0.4].map((share, index) => (
        <Animated.View
          key={share}
          style={{
            position: "absolute",
            left: mid - (size * share) / 2,
            top: mid - (size * share) / 2,
            width: size * share,
            height: size * share,
            borderRadius: size,
            backgroundColor: index === 2 ? color.flash : tone,
            opacity: clock.interpolate({ inputRange: [0, 0.1, 0.55, 1], outputRange: [0, 0.3 + index * 0.12, 0.14, 0] }),
            transform: [{ scale: clock.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0.15, 1, 1.12] }) }],
          }}
        />
      ))}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: fade,
            transform: [
              { rotate: clock.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "50deg"] }) },
              { scale: clock.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.2, 1, 1.1] }) },
            ],
          },
        ]}
      >
        {Array.from({ length: RAYS }, (_, index) => (
          <View
            key={index}
            style={{
              position: "absolute",
              left: mid - (index % 2 === 0 ? 5 : 2.5),
              top: 0,
              width: index % 2 === 0 ? 10 : 5,
              height: size,
              transform: [{ rotate: `${(180 / RAYS) * index}deg` }],
              backgroundColor: tone,
              opacity: 0.32,
            }}
          />
        ))}
      </Animated.View>
      {SPARKS.map((spark, index) => (
        <Animated.View
          key={index}
          style={{
            position: "absolute",
            left: mid - spark.size / 2,
            top: mid - spark.size / 2,
            width: spark.size,
            height: spark.size,
            borderRadius: spark.size,
            backgroundColor: index % 3 === 0 ? color.flash : tone,
            opacity: clock.interpolate({ inputRange: [0, 0.08, 0.7, 1], outputRange: [0, 1, 0.9, 0] }),
            transform: [
              { translateX: clock.interpolate({ inputRange: [0, 1], outputRange: [0, spark.x * mid] }) },
              {
                translateY: clock.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0, spark.y * mid, spark.y * mid * 0.8 + mid * 0.22],
                }),
              },
            ],
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dimmed: { opacity: 0.45 },
  gone: { opacity: 0 },
  burst: { position: "absolute", pointerEvents: "none" },
});
