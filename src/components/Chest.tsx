import React, { useEffect, useMemo, useRef } from "react";
import { Animated, Easing, Image, StyleSheet, View } from "react-native";
import type { ImageSourcePropType, StyleProp, ViewStyle } from "react-native";

import { Path } from "../screens/battleView";
import type { Keys } from "../screens/battleView";
import { border, color, motion, rarity as rarityLook, verdict } from "../theme";
import type { RarityKey } from "../theme";
import { noise, sparks } from "./fxMath";
import { Icon } from "./Icon";
import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { useReduceMotion } from "./useReduceMotion";

// PNG dessinés par scripts/make_chests.py : 384 × 384, fond transparent.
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

// ---------------------------------------------------------------------------------------------------
// Le verdict : la croix raye le coffre, ou le rouage s'enclenche et tout jaillit
// ---------------------------------------------------------------------------------------------------

/** À jouer (son de la croix) ce délai après le montage : ses deux coups tombent avec les deux traits. */
export const CROSS_SOUND_MS = 240;
const FAILURE_MS = 1000;
/** Les deux traits s'abattent. */
const STROKES_MS = [300, 490] as const;

const SUCCESS_MS = 2100;
/** Le rouage se bloque, puis tout part (mêmes instants que le son `verdict_triumph`). */
const LOCK_MS = 240;
const GLORY_MS = 400;

/** La roue dentée dépasse sous le coffre d'autant (en part de sa taille). */
export const COG_OVERHANG = 0.23;
const COG_SHARE = 1.22;

/** Plus le coffre est rare, plus la fête est grande : confettis, portée, rayons. */
const GLORY: Record<RarityKey, { pieces: number; reach: number; rays: number }> = {
  vert: { pieces: 14, reach: 0.85, rays: 0.2 },
  bleu: { pieces: 20, reach: 1, rays: 0.26 },
  violet: { pieces: 27, reach: 1.12, rays: 0.32 },
  or: { pieces: 34, reach: 1.25, rays: 0.4 },
};
const TEETH = 12;

export interface ChestVerdictProps extends Pick<ChestProps, "rarity" | "size" | "idle" | "shaking"> {
  success: boolean;
  /** Faux : l'état d'arrivée, sans mouvement (animations coupées, ou écran déjà vu). */
  animated: boolean;
}

type Track = Animated.AnimatedInterpolation<number>;

/**
 * Le coffre et le verdict de la mission, joué une fois au montage.
 * Échec : une croix le raye en deux traits, il se ternit. Réussite : un rouage de laiton s'enclenche derrière lui,
 * la lumière jaillit, il bondit sous une pluie de vis et d'étoiles, d'autant plus fort qu'il est rare.
 * Prend la place d'un `Chest` ; la lumière et les confettis débordent. Décoratif, comme lui : l'écran dit le verdict.
 */
export function ChestVerdict({ success, animated, rarity, size, idle, shaking }: ChestVerdictProps): React.JSX.Element {
  const total = success ? SUCCESS_MS : FAILURE_MS;
  const clock = useRef(new Animated.Value(animated ? 0 : total)).current;
  useEffect(() => {
    if (!animated) {
      clock.setValue(total);
      return undefined;
    }
    const run = Animated.timing(clock, { toValue: total, duration: total, easing: Easing.linear, useNativeDriver: USE_NATIVE_DRIVER });
    run.start();
    return () => run.stop();
  }, [animated, clock, total]);
  return (
    <View testID={success ? "verdict-success" : "verdict-failure"} style={{ width: size, height: size * CHEST_BOX.height }}>
      {success ? (
        <Triumph clock={clock} rarity={rarity} size={size} turning={animated}>
          <Chest rarity={rarity} size={size} idle={idle} shaking={shaking} />
        </Triumph>
      ) : (
        <Crossed clock={clock} size={size}>
          <Chest rarity={rarity} size={size} idle={idle} shaking={shaking} />
        </Crossed>
      )}
    </View>
  );
}

function track(clock: Animated.Value, keys: Keys): Track {
  return clock.interpolate({ inputRange: keys.map(([at]) => at), outputRange: keys.map(([, value]) => value), extrapolate: "clamp" });
}

function turn(clock: Animated.Value, keys: Keys): Animated.AnimatedInterpolation<string> {
  return clock.interpolate({ inputRange: keys.map(([at]) => at), outputRange: keys.map(([, value]) => `${value}deg`), extrapolate: "clamp" });
}

function Crossed({ clock, size, children }: { clock: Animated.Value; size: number; children: React.ReactNode }): React.JSX.Element {
  const box = size * CHEST_BOX.height;
  const length = Math.hypot(size * 0.86, box * 0.98);
  const lean = (Math.atan2(size * 0.86, box * 0.98) * 180) / Math.PI;
  const look = useMemo(() => {
    const [first, second] = STROKES_MS;
    // Il se pose, puis chaque trait l'enfonce un peu.
    const drop = new Path(-size * 0.16).to(0, 200, 0, "in").to(200, 250, -size * 0.012, "out").to(250, 290, 0, "in");
    drop.to(first, first + 40, size * 0.022, "out").to(first + 40, first + 150, 0, "soft");
    drop.to(second, second + 40, size * 0.03, "out").to(second + 40, second + 200, 0, "soft");
    const tilt = new Path(0).to(first, first + 40, -2.5, "out").to(first + 40, first + 150, 0, "soft").to(second, second + 40, 2.5, "out").to(second + 40, second + 200, 0, "soft");
    return {
      drop: track(clock, drop.keys),
      tilt: turn(clock, tilt.keys),
      arrive: track(clock, new Path(0).to(0, 110, 1, "line").keys),
      dull: track(clock, new Path(1).to(second, second + 380, 0.42, "soft").keys),
      strokes: STROKES_MS.map((at) => {
        const long = new Path(0).to(at - 70, at, 1, "in");
        return { long: track(clock, long.keys), slide: track(clock, new Path(-length / 2).to(at - 70, at, 0, "in").keys) };
      }),
    };
  }, [clock, length, size]);
  return (
    <Animated.View style={{ opacity: look.arrive, transform: [{ translateY: look.drop }, { rotate: look.tilt }] }}>
      <Animated.View style={{ opacity: look.dull }}>{children}</Animated.View>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        {look.strokes.map(({ long, slide }, index) => (
          // Le trait part du haut : il s'allonge et descend à la fois.
          <Animated.View
            key={index}
            style={[styles.stroke, { width: Math.max(4, size * 0.05), height: length, transform: [{ rotate: `${index === 0 ? -lean : lean}deg` }, { translateY: slide }, { scaleY: long }] }]}
          />
        ))}
      </View>
    </Animated.View>
  );
}

/** Roue dentée de laiton, dessinée : une couronne, douze dents, un filet clair. */
function Cog({ side }: { side: number }): React.JSX.Element {
  const rim = side * 0.88;
  return (
    <View style={{ width: side, height: side }}>
      {Array.from({ length: TEETH }, (_, index) => (
        <View key={index} style={[StyleSheet.absoluteFill, styles.tooth, { transform: [{ rotate: `${(360 / TEETH) * index}deg` }] }]}>
          <View style={{ width: side * 0.12, height: side * 0.12, borderRadius: side * 0.02, backgroundColor: color.brass500 }} />
        </View>
      ))}
      <View style={[styles.rim, { left: (side - rim) / 2, top: (side - rim) / 2, width: rim, height: rim, borderRadius: rim, borderWidth: side * 0.075, borderColor: color.brass500 }]} />
      <View style={[styles.rim, { left: side * 0.085, top: side * 0.085, width: side * 0.83, height: side * 0.83, borderRadius: side, borderWidth: border.medium, borderColor: color.brass300 }]} />
      <View style={[styles.rim, { left: side * 0.135, top: side * 0.135, width: side * 0.73, height: side * 0.73, borderRadius: side, borderWidth: border.medium, borderColor: color.brass700 }]} />
    </View>
  );
}

/** Une vis, une étoile ou un petit rouage. */
function Confetto({ index, tone }: { index: number; tone: string }): React.JSX.Element {
  const kind = index % 3;
  if (kind === 0) return <Icon name="xp" size={16 + (index % 4) * 4} color={index % 2 === 0 ? color.flash : tone} />;
  if (kind === 1) return <Icon name="settings" size={13 + (index % 3) * 3} color={color.copper300} />;
  return (
    <View style={styles.screw}>
      <View style={styles.screwHead} />
      <View style={styles.screwBody} />
    </View>
  );
}

function Triumph({ clock, rarity, size, turning, children }: { clock: Animated.Value; rarity: RarityKey; size: number; turning: boolean; children: React.ReactNode }): React.JSX.Element {
  const wheel = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!turning) return undefined;
    const loop = Animated.loop(Animated.timing(wheel, { toValue: 1, duration: 24000, easing: Easing.linear, useNativeDriver: USE_NATIVE_DRIVER }));
    loop.start();
    return () => loop.stop();
  }, [turning, wheel]);

  const tone = rarityLook[rarity].color;
  const { pieces, reach, rays } = GLORY[rarity];
  const box = size * CHEST_BOX.height;
  const cog = size * COG_SHARE;
  const sun = size * 2 * reach;
  const blaze = size * 1.6 * reach;
  const badge = size * 0.24;
  const look = useMemo(() => {
    // La roue avance cran par cran, dépasse, et se bloque.
    const cogTurn = new Path(-62);
    [0, 70, 130, 180].forEach((at, step) => cogTurn.to(at, at + 45, -62 + (step + 1) * 14, "out"));
    cogTurn.to(200, LOCK_MS, 5, "in").to(LOCK_MS, LOCK_MS + 160, 0, "soft");
    const leap = new Path(size * 0.12)
      .to(0, 200, 0, "out")
      .to(GLORY_MS, GLORY_MS + 210, -size * 0.24 * reach, "out")
      .to(GLORY_MS + 210, GLORY_MS + 400, 0, "in")
      .to(GLORY_MS + 460, GLORY_MS + 580, -size * 0.06, "out")
      .to(GLORY_MS + 580, GLORY_MS + 700, 0, "in");
    const tall = new Path(1).to(LOCK_MS, GLORY_MS - 20, 0.86, "soft").to(GLORY_MS, GLORY_MS + 110, 1.1, "out").to(GLORY_MS + 110, GLORY_MS + 380, 1, "soft");
    tall.to(GLORY_MS + 400, GLORY_MS + 450, 0.9, "out").to(GLORY_MS + 450, GLORY_MS + 640, 1, "back");
    const wide = tall.keys.map(([at, value]): [number, number] => [at, Math.round((2 - value) * 1000) / 1000]);
    const burst = new Path(0).to(GLORY_MS, GLORY_MS + 90, 1, "out").to(GLORY_MS + 90, GLORY_MS + 900, 0, "soft");
    return {
      cogTurn: turn(clock, cogTurn.keys),
      cogSize: track(clock, new Path(0.4).to(0, 200, 1, "back").to(GLORY_MS, GLORY_MS + 90, 1.08, "out").to(GLORY_MS + 90, GLORY_MS + 340, 1, "soft").keys),
      arrive: track(clock, new Path(0).to(0, 120, 1, "line").keys),
      leap: track(clock, leap.keys),
      tall: track(clock, tall.keys),
      wide: track(clock, wide),
      flash: track(clock, burst.keys),
      flashSize: track(clock, new Path(0.2).to(GLORY_MS, GLORY_MS + 420, 1.15, "out").keys),
      sun: track(clock, new Path(0).to(GLORY_MS - 10, GLORY_MS + 120, 1, "out").to(GLORY_MS + 500, GLORY_MS + 1300, 0.55, "soft").keys),
      sunSize: track(clock, new Path(0.25).to(GLORY_MS - 10, GLORY_MS + 380, 1, "back").keys),
      seal: track(clock, new Path(0).to(GLORY_MS + 60, GLORY_MS + 340, 1, "back").keys),
      sealTurn: turn(clock, new Path(-90).to(GLORY_MS + 60, GLORY_MS + 340, 0, "back").keys),
      confetti: Array.from({ length: pieces }, (_, k) => {
        // Elles montent en gerbe, puis retombent en tournoyant.
        const side = ((k + 0.5) / pieces) * 2 - 1;
        const far = side * size * (0.72 + 0.4 * noise(k, 3)) * reach;
        const high = -size * (0.62 + 0.6 * noise(k, 4)) * reach;
        const peak = GLORY_MS + 380 + 160 * noise(k, 5);
        const end = Math.min(SUCCESS_MS, peak + 850 + 260 * noise(k, 6));
        return {
          x: track(clock, new Path(0).to(GLORY_MS, end, far, "out").keys),
          y: track(clock, new Path(0).to(GLORY_MS, peak, high, "out").to(peak, end, size * (0.55 + 0.35 * noise(k, 7)), "in").keys),
          spin: turn(clock, [[GLORY_MS, 0], [end, Math.round((side < 0 ? -1 : 1) * (240 + 420 * noise(k, 8)))]]),
          opacity: track(clock, new Path(0).jump(GLORY_MS, 1).to(end - 260, end, 0, "line").keys),
        };
      }),
    };
  }, [clock, pieces, reach, size]);

  const middle = (side: number, y = box * 0.46): { position: "absolute"; left: number; top: number; width: number; height: number } => ({
    position: "absolute",
    left: (size - side) / 2,
    top: y - side / 2,
    width: side,
    height: side,
  });
  return (
    <>
      <Animated.View style={[middle(sun), { opacity: look.sun, transform: [{ scale: look.sunSize }, { rotate: wheel.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] }) }] }]}>
        {[1, 0.74, 0.5].map((share) => (
          <View key={share} style={[middle(sun * share, sun / 2), { left: (sun * (1 - share)) / 2, borderRadius: sun, backgroundColor: tone, opacity: rays * 0.55 }]} />
        ))}
        {Array.from({ length: RAYS }, (_, index) => {
          const wide = sun * (index % 2 === 0 ? 0.05 : 0.026);
          return (
            <View
              key={index}
              style={{ position: "absolute", left: (sun - wide) / 2, top: 0, width: wide, height: sun, borderRadius: wide, backgroundColor: index % 2 === 0 ? tone : color.flash, opacity: rays, transform: [{ rotate: `${(180 / RAYS) * index}deg` }] }}
            />
          );
        })}
      </Animated.View>
      <Animated.View style={[middle(cog), { opacity: look.arrive, transform: [{ scale: look.cogSize }, { rotate: look.cogTurn }] }]}>
        <Cog side={cog} />
      </Animated.View>
      <Animated.View style={[middle(blaze), { opacity: look.flash, transform: [{ scale: look.flashSize }] }]}>
        {[1, 0.8, 0.62, 0.44].map((share) => (
          <View key={share} style={[middle(blaze * share, blaze / 2), { left: (blaze * (1 - share)) / 2, borderRadius: blaze, backgroundColor: color.flash, opacity: 0.32 }]} />
        ))}
      </Animated.View>
      <Animated.View style={{ opacity: look.arrive, transform: [{ translateY: look.leap }, { translateY: box / 2 }, { scaleX: look.wide }, { scaleY: look.tall }, { translateY: -box / 2 }] }}>{children}</Animated.View>
      <Animated.View
        style={[
          middle(badge, box * 0.46 - cog * 0.47),
          styles.center,
          styles.seal,
          { opacity: look.seal, transform: [{ scale: look.seal }, { rotate: look.sealTurn }] },
        ]}
      >
        <Icon name="check" size={Math.round(badge * 0.62)} color={color.flash} />
      </Animated.View>
      <View style={[StyleSheet.absoluteFill, styles.center, styles.through]}>
        {look.confetti.map(({ x, y, spin, opacity }, index) => (
          <Animated.View key={index} style={{ position: "absolute", opacity, transform: [{ translateX: x }, { translateY: y }, { rotate: spin }] }}>
            <Confetto index={index} tone={tone} />
          </Animated.View>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  dimmed: { opacity: 0.45 },
  gone: { opacity: 0 },
  burst: { position: "absolute", pointerEvents: "none" },
  center: { alignItems: "center", justifyContent: "center" },
  through: { pointerEvents: "none" },
  stroke: { position: "absolute", borderRadius: 999, backgroundColor: verdict.failure },
  tooth: { alignItems: "center" },
  rim: { position: "absolute" },
  seal: { borderRadius: 999, borderWidth: border.medium, borderColor: color.flash, backgroundColor: verdict.success },
  screw: { width: 12, height: 18, alignItems: "center" },
  screwHead: { width: 11, height: 5, borderRadius: 2.5, backgroundColor: color.brass300 },
  screwBody: { width: 4, height: 12, borderBottomLeftRadius: 2, borderBottomRightRadius: 2, backgroundColor: color.brass500 },
});
