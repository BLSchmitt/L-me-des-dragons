import React, { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from "react-native";
import type { LayoutChangeEvent } from "react-native";

import { color, heroColor, motion } from "../theme";
import { boltPath, rainStreaks, segmentBetween } from "./fxMath";
import type { FxPoint, FxSegment } from "./fxMath";
import { USE_NATIVE_DRIVER } from "./nativeDriver";

/**
 * `pluie` : des traits d'eau tombent en diagonale sur tout l'écran, puis fondu bleu-nuit (Pierre).
 * `foudre` : flash, un éclair en zigzag traverse l'écran de haut en bas, second flash (la Chamane).
 * `lame` : un trait de lumière tranche l'écran en diagonale (le Prince).
 * `neutre` : simple fondu.
 */
export type LaunchFxKind = "pluie" | "foudre" | "lame" | "neutre";

export const LAUNCH_FX_KINDS: readonly LaunchFxKind[] = ["pluie", "foudre", "lame", "neutre"];

export interface LaunchFxProps {
  kind: LaunchFxKind;
  /** Couleur de l'effet (défaut : l'accent du héros associé — bleu, jaune, rose — ou le laiton). */
  color?: string;
  /**
   * L'écran est entièrement masqué (une seule fois, vers le milieu de l'effet) : le bon moment
   * pour changer ce qu'il y a dessous sans que cela se voie.
   */
  onCovered?: () => void;
  /** L'effet est fini (une seule fois) : le parent le démonte. */
  onDone: () => void;
  testID?: string;
}

interface Frame {
  width: number;
  height: number;
}

type Track = Animated.AnimatedInterpolation<number>;
type Keys = ReadonlyArray<readonly [ms: number, value: number]>;

const TOTAL_MS = motion.launchFxMs;

/** Instant (ms) où l'écran est entièrement masqué, par effet. */
const COVER_MS: Record<LaunchFxKind, number> = { pluie: 820, foudre: 600, lame: 560, neutre: 420 };
/** Repli « animations réduites » : fondu court, masqué à 40 % de sa durée. */
const REDUCED_COVER = 0.4;

const DEFAULT_COLOR: Record<LaunchFxKind, string> = {
  pluie: heroColor.pierre.accent,
  foudre: heroColor.chamane.accent,
  lame: heroColor.prince.accent,
  neutre: color.brass500,
};

/** Valeur pilotée par l'horloge de l'effet : images clés (ms, valeur), linéaire entre deux, bornée. */
function track(clock: Animated.Value, keys: Keys, total: number = TOTAL_MS): Track {
  return clock.interpolate({
    inputRange: keys.map(([ms]) => ms / total),
    outputRange: keys.map(([, value]) => value),
    extrapolate: "clamp",
  });
}

/**
 * Effet plein écran joué une fois au lancement d'une mission (environ 1,1 s), puis `onDone`.
 * À poser en dernier enfant de la racine de l'écran : il la recouvre et bloque les appuis
 * tant qu'il joue. Un effet par montage : le parent le monte pour le jouer (avec une `key`
 * s'il peut en enchaîner deux) et le démonte dans `onDone`.
 * Tout est piloté par une seule horloge (opacités et transformations : pilote natif sur Android,
 * JavaScript dans un navigateur). Si l'utilisateur a demandé moins d'animations, un fondu court.
 */
export function LaunchFx({ kind, color: accent, onCovered, onDone, testID }: LaunchFxProps): React.JSX.Element {
  const clock = useRef(new Animated.Value(0)).current;
  const [frame, setFrame] = useState<Frame | null>(null);
  /** `null` : réglage pas encore lu. */
  const [reduced, setReduced] = useState<boolean | null>(null);
  const callbacks = useRef({ onCovered, onDone });
  callbacks.current = { onCovered, onDone };
  const progress = useRef({ covered: false, done: false, alive: true }).current;

  useEffect(() => {
    progress.alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (progress.alive) setReduced(enabled);
      })
      .catch(() => {
        // Réglage illisible : on joue l'effet.
        if (progress.alive) setReduced(false);
      });
    // Filet : quoi qu'il arrive à l'animation, l'écran est rendu.
    const guard = setTimeout(() => {
      if (!progress.alive || progress.done) return;
      if (!progress.covered) {
        progress.covered = true;
        callbacks.current.onCovered?.();
      }
      progress.done = true;
      callbacks.current.onDone();
    }, TOTAL_MS + 900);
    return () => {
      progress.alive = false;
      clearTimeout(guard);
    };
  }, [progress]);

  const ready = frame !== null && reduced !== null;
  const total = reduced === true ? motion.launchFxReducedMs : TOTAL_MS;
  const coverAt = reduced === true ? REDUCED_COVER : COVER_MS[kind] / TOTAL_MS;

  useEffect(() => {
    if (!ready) return undefined;
    let current = true;
    clock.setValue(0);
    Animated.timing(clock, {
      toValue: coverAt,
      duration: total * coverAt,
      easing: Easing.linear,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start(() => {
      if (!current || !progress.alive || progress.done) return;
      if (!progress.covered) {
        progress.covered = true;
        callbacks.current.onCovered?.();
      }
      Animated.timing(clock, {
        toValue: 1,
        duration: total * (1 - coverAt),
        easing: Easing.linear,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start(() => {
        if (!current || !progress.alive || progress.done) return;
        progress.done = true;
        callbacks.current.onDone();
      });
    });
    return () => {
      current = false;
      clock.stopAnimation();
    };
    // Un effet par montage : `kind` et la durée ne sont lus qu'au départ.
  }, [clock, progress, ready]);

  const onLayout = (event: LayoutChangeEvent): void => {
    const { width, height } = event.nativeEvent.layout;
    if (width <= 0 || height <= 0) return;
    setFrame((previous) => (previous !== null && previous.width === width && previous.height === height ? previous : { width, height }));
  };

  const tint = accent ?? DEFAULT_COLOR[kind];
  return (
    <View
      onLayout={onLayout}
      // Tant que l'effet joue, aucun appui n'atteint l'écran.
      onStartShouldSetResponder={() => true}
      aria-hidden
      testID={testID}
      style={[StyleSheet.absoluteFill, styles.root]}
    >
      {ready && frame !== null && reduced === true && <ReducedFade clock={clock} />}
      {ready && frame !== null && reduced === false && kind === "pluie" && <Rain clock={clock} frame={frame} tint={tint} />}
      {ready && frame !== null && reduced === false && kind === "foudre" && <Lightning clock={clock} frame={frame} tint={tint} />}
      {ready && frame !== null && reduced === false && kind === "lame" && <Blade clock={clock} frame={frame} tint={tint} />}
      {ready && frame !== null && reduced === false && kind === "neutre" && <Fade clock={clock} />}
    </View>
  );
}

interface LayerProps {
  clock: Animated.Value;
  frame: Frame;
  tint: string;
}

function Veil({ opacity, tone }: { opacity: Track; tone: string }): React.JSX.Element {
  return <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: tone, opacity }]} />;
}

// ---------- neutre, et repli « animations réduites » ----------

function Fade({ clock }: { clock: Animated.Value }): React.JSX.Element {
  const opacity = useMemo(() => track(clock, [[0, 0], [COVER_MS.neutre, 1], [620, 1], [TOTAL_MS, 0]]), [clock]);
  return <Veil opacity={opacity} tone={color.ink950} />;
}

function ReducedFade({ clock }: { clock: Animated.Value }): React.JSX.Element {
  const opacity = useMemo(
    () => clock.interpolate({ inputRange: [0, REDUCED_COVER, 0.55, 1], outputRange: [0, 1, 1, 0], extrapolate: "clamp" }),
    [clock],
  );
  return <Veil opacity={opacity} tone={color.ink950} />;
}

// ---------- pluie ----------

/** Inclinaison de la pluie (radians) : elle tombe vers la gauche. */
const RAIN_ANGLE = 0.25;
/** Trois nappes, de la plus lointaine à la plus proche : départ (ms), durée (ms), chute (en hauteurs d'écran). */
const RAIN_SHEETS = [
  { start: 0, duration: 760, fall: 0.8, dim: 0.6 },
  { start: 60, duration: 720, fall: 1.05, dim: 0.8 },
  { start: 120, duration: 680, fall: 1.3, dim: 1 },
] as const;
/** Surface d'écran (dp²) par trait de pluie, dans une nappe. */
const RAIN_CELL = 17000;

function Rain({ clock, frame, tint }: LayerProps): React.JSX.Element {
  const sheets = useMemo(() => {
    const slope = Math.tan(RAIN_ANGLE);
    return RAIN_SHEETS.map((sheet, index) => {
      const fall = frame.height * sheet.fall;
      const drift = fall * slope;
      const width = frame.width + drift + 80;
      const height = frame.height + fall + 160;
      const count = Math.min(120, Math.max(36, Math.round((width * height) / RAIN_CELL)));
      const span: Keys = [
        [sheet.start, 0],
        [sheet.start + sheet.duration, 1],
      ];
      return {
        key: index,
        dim: sheet.dim,
        width,
        height,
        top: -fall - 80,
        streaks: rainStreaks(width, height, count, index * 10),
        translateX: clock.interpolate({
          inputRange: span.map(([ms]) => ms / TOTAL_MS),
          outputRange: [0, -drift],
          extrapolate: "clamp",
        }),
        translateY: clock.interpolate({
          inputRange: span.map(([ms]) => ms / TOTAL_MS),
          outputRange: [0, fall],
          extrapolate: "clamp",
        }),
      };
    });
  }, [clock, frame.height, frame.width]);

  const dusk = useMemo(() => track(clock, [[0, 0], [200, 0.5], [540, 0.56], [COVER_MS.pluie, 1], [900, 1], [TOTAL_MS, 0]]), [clock]);
  const shower = useMemo(() => track(clock, [[0, 0], [90, 1], [600, 1], [800, 0]]), [clock]);

  return (
    <>
      <Veil opacity={dusk} tone={color.night} />
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: shower }]}>
        {sheets.map((sheet) => (
          <Animated.View
            key={sheet.key}
            style={[
              styles.sheet,
              { top: sheet.top, width: sheet.width, height: sheet.height, opacity: sheet.dim },
              { transform: [{ translateX: sheet.translateX }, { translateY: sheet.translateY }] },
            ]}
          >
            {sheet.streaks.map((streak, index) => (
              <View
                key={index}
                style={[
                  styles.streak,
                  {
                    left: streak.x,
                    top: streak.y,
                    width: streak.thickness,
                    height: streak.length,
                    borderRadius: streak.thickness / 2,
                    backgroundColor: tint,
                    opacity: streak.opacity,
                  },
                ]}
              />
            ))}
          </Animated.View>
        ))}
      </Animated.View>
    </>
  );
}

// ---------- foudre ----------

const BOLT_STEPS = 9;
/** L'éclair se dessine de haut en bas : premier segment (ms), puis un segment toutes les … ms. */
const BOLT_START = 110;
const BOLT_STAGGER = 26;
const BOLT_CORE = 5;
const BOLT_GLOW = 18;

interface BoltPiece {
  key: string;
  segment: FxSegment;
  /** Instant d'apparition (ms). */
  at: number;
  /** Épaisseur relative (les ramifications sont plus fines). */
  weight: number;
}

function boltPieces(frame: Frame): BoltPiece[] {
  const main = boltPath(frame.width, frame.height, BOLT_STEPS, 0);
  const pieces: BoltPiece[] = [];
  for (let k = 0; k + 1 < main.length; k += 1) {
    pieces.push({ key: `m${k}`, segment: segmentBetween(main[k], main[k + 1]), at: BOLT_START + k * BOLT_STAGGER, weight: 1 });
  }
  // Deux ramifications courtes, qui partent vers l'extérieur du zigzag.
  for (const [origin, side] of [
    [3, 1],
    [6, -1],
  ] as const) {
    const from = main[origin];
    if (from === undefined) continue;
    const reach = frame.width * 0.2;
    const elbow: FxPoint = { x: from.x + side * reach * 0.55, y: from.y + frame.height * 0.07 };
    const tip: FxPoint = { x: from.x + side * reach, y: from.y + frame.height * 0.16 };
    const at = BOLT_START + origin * BOLT_STAGGER;
    pieces.push({ key: `b${origin}a`, segment: segmentBetween(from, elbow), at, weight: 0.6 });
    pieces.push({ key: `b${origin}b`, segment: segmentBetween(elbow, tip), at: at + BOLT_STAGGER, weight: 0.45 });
  }
  return pieces;
}

function Lightning({ clock, frame, tint }: LayerProps): React.JSX.Element {
  const pieces = useMemo(
    () =>
      boltPieces(frame).map((piece) => ({
        ...piece,
        opacity: track(clock, [
          [piece.at, 0],
          [piece.at + 24, 1],
        ]),
      })),
    [clock, frame],
  );
  const gloom = useMemo(() => track(clock, [[0, 0], [110, 0.5], [500, 0.5], [COVER_MS.foudre, 0]]), [clock]);
  const flash = useMemo(
    () => track(clock, [[0, 0], [50, 0.8], [150, 0], [500, 0], [COVER_MS.foudre, 1], [680, 1], [TOTAL_MS, 0]]),
    [clock],
  );
  const flicker = useMemo(() => track(clock, [[0, 1], [390, 1], [420, 0.3], [455, 1], [560, 1], [620, 0]]), [clock]);

  return (
    <>
      <Veil opacity={gloom} tone={color.ink950} />
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: flicker }]}>
        {pieces.map((piece) => (
          <BoltSegment key={piece.key} segment={piece.segment} weight={piece.weight} opacity={piece.opacity} tint={tint} />
        ))}
      </Animated.View>
      <Veil opacity={flash} tone={color.flash} />
    </>
  );
}

function BoltSegment({
  segment,
  weight,
  opacity,
  tint,
}: {
  segment: FxSegment;
  weight: number;
  opacity: Track;
  tint: string;
}): React.JSX.Element {
  const glow = BOLT_GLOW * weight;
  const core = Math.max(2, BOLT_CORE * weight);
  // La barre dépasse d'une épaisseur à chaque bout : les coudes du zigzag se recouvrent.
  const length = segment.length + core;
  const rotate = `${segment.angle}rad`;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
      <View
        style={[
          styles.bar,
          { left: segment.cx - glow / 2, top: segment.cy - length / 2, width: glow, height: length, borderRadius: glow / 2 },
          { backgroundColor: tint, opacity: 0.4, transform: [{ rotate }] },
        ]}
      />
      <View
        style={[
          styles.bar,
          { left: segment.cx - core / 2, top: segment.cy - length / 2, width: core, height: length, borderRadius: core / 2 },
          { backgroundColor: color.flash, transform: [{ rotate }] },
        ]}
      />
    </Animated.View>
  );
}

// ---------- lame ----------

const BLADE_START = 140;
const BLADE_END = 300;
const BLADE_CORE = 6;
const BLADE_GLOW = 30;

function Blade({ clock, frame, tint }: LayerProps): React.JSX.Element {
  const cut = useMemo(() => {
    // Du coin haut droit au coin bas gauche, en débordant un peu de l'écran.
    const from: FxPoint = { x: frame.width * 1.06, y: -frame.height * 0.06 };
    const to: FxPoint = { x: -frame.width * 0.06, y: frame.height * 1.06 };
    const segment = segmentBetween(from, to);
    const half = segment.length / 2;
    const span = [BLADE_START / TOTAL_MS, BLADE_END / TOTAL_MS];
    // Le trait grandit depuis son point de départ : mise à l'échelle autour du centre + recul du centre.
    return {
      segment,
      translateX: clock.interpolate({ inputRange: span, outputRange: [(from.x - to.x) / 2, 0], extrapolate: "clamp" }),
      translateY: clock.interpolate({ inputRange: span, outputRange: [(from.y - to.y) / 2, 0], extrapolate: "clamp" }),
      scaleY: clock.interpolate({ inputRange: span, outputRange: [0.001, 1], extrapolate: "clamp" }),
      half,
    };
  }, [clock, frame.height, frame.width]);

  const gloom = useMemo(() => track(clock, [[0, 0], [140, 0.5], [480, 0.5], [COVER_MS.lame, 0]]), [clock]);
  const edge = useMemo(() => track(clock, [[0, 0], [BLADE_START, 1], [470, 1], [COVER_MS.lame, 0]]), [clock]);
  const glowOpacity = useMemo(() => track(clock, [[0, 0], [BLADE_START, 0.55], [BLADE_END, 0.6], [COVER_MS.lame, 0]]), [clock]);
  const glowSpread = useMemo(() => track(clock, [[0, 1], [BLADE_END, 1], [COVER_MS.lame, 6]]), [clock]);
  const flash = useMemo(
    () => track(clock, [[0, 0], [BLADE_END, 0], [335, 0.45], [420, 0.12], [480, 0.12], [COVER_MS.lame, 1], [640, 1], [TOTAL_MS, 0]]),
    [clock],
  );

  const { segment } = cut;
  const rotate = `${segment.angle}rad`;
  const place = [{ translateX: cut.translateX }, { translateY: cut.translateY }, { rotate }];
  return (
    <>
      <Veil opacity={gloom} tone={color.ink950} />
      <Animated.View
        style={[
          styles.bar,
          {
            left: segment.cx - BLADE_GLOW / 2,
            top: segment.cy - cut.half,
            width: BLADE_GLOW,
            height: segment.length,
            borderRadius: BLADE_GLOW / 2,
            backgroundColor: tint,
            opacity: glowOpacity,
            transform: [...place, { scaleY: cut.scaleY }, { scaleX: glowSpread }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.bar,
          {
            left: segment.cx - BLADE_CORE / 2,
            top: segment.cy - cut.half,
            width: BLADE_CORE,
            height: segment.length,
            borderRadius: BLADE_CORE / 2,
            backgroundColor: color.flash,
            opacity: edge,
            transform: [...place, { scaleY: cut.scaleY }],
          },
        ]}
      />
      <Veil opacity={flash} tone={color.flash} />
    </>
  );
}

const styles = StyleSheet.create({
  // Au-dessus de tout (y compris les vues à élévation, sur Android) ; rien ne dépasse.
  root: { zIndex: 2000, elevation: 2000, overflow: "hidden" },
  sheet: { position: "absolute", left: -40 },
  streak: { position: "absolute", transform: [{ rotate: `${RAIN_ANGLE}rad` }] },
  bar: { position: "absolute" },
});
