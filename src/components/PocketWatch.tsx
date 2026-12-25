import React, { useMemo } from "react";
import type { ReactNode } from "react";
import { Animated, Image, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { color } from "../theme";
import { DECOR } from "./decor";
import { useProgress } from "./useProgress";
import type { ProgressSource, ProgressTime, ProgressValue } from "./useProgress";

// Les trois calques de la montre (scripts/make_decor.mjs) : 288 × 336, cadran centré en (144, 192).
const DRAWN = { width: 288, height: 336, x: 144, y: 192, case: 264, dial: 228 };
/** Rond posé au centre, en part du cadran : l'aiguille dépasse autour. */
const CENTER = 0.5;

interface PocketWatchBaseProps {
  /** Diamètre du boîtier en dp (défaut : 64). La couronne et l'anneau dépassent au-dessus, d'un quart de plus. */
  size?: number;
  /** Couleur du temps écoulé (défaut : laiton). */
  tone?: string;
  /** Posé au centre du cadran, à la place de l'axe (une icône). */
  children?: ReactNode;
  /** Présent : la montre est lue comme une progression. Absent : décorative. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Avancement déjà animé par l'appelant (un doigt maintenu). */
interface PocketWatchDrivenProps {
  progress: Animated.Value;
}

export type PocketWatchProps = PocketWatchBaseProps & (ProgressValue | ProgressTime | PocketWatchDrivenProps);

/** Hauteur de la montre pour un boîtier de `size` dp. */
export const watchHeight = (size: number): number => Math.round((DRAWN.height * size) / DRAWN.case);

/** Le cadran et ce qui y tourne : deux demi-disques derrière deux volets, puis l'aiguille. */
function Face({ progress, size = 64, tone = color.brass500, children, style, testID }: PocketWatchBaseProps & PocketWatchDrivenProps): React.JSX.Element {
  const unit = size / DRAWN.case;
  const box = { width: DRAWN.width * unit, height: DRAWN.height * unit };
  const dial = DRAWN.dial * unit;
  const half = dial / 2;
  const [left, top] = [DRAWN.x * unit - half, DRAWN.y * unit - half];
  const center = dial * CENTER;
  const turns = useMemo(
    () => ({
      first: progress.interpolate({ inputRange: [0, 0.5, 1], outputRange: ["0deg", "180deg", "180deg"] }),
      second: progress.interpolate({ inputRange: [0, 0.5, 1], outputRange: ["0deg", "0deg", "180deg"] }),
      hand: progress.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] }),
    }),
    [progress],
  );
  return (
    <View testID={testID} style={[box, styles.still, style]}>
      <Image source={DECOR.watch} fadeDuration={0} accessible={false} style={[styles.layer, box]} />
      {/* Le temps écoulé : la première moitié du tour se découvre à droite, la seconde à gauche. */}
      <View style={[styles.shutter, { left: left + half, top, width: half, height: dial }]}>
        <Animated.View style={[styles.layer, { left: -half, width: dial, height: dial, transform: [{ rotate: turns.first }] }]}>
          <View style={[styles.elapsed, { width: half, height: dial, borderTopLeftRadius: half, borderBottomLeftRadius: half, backgroundColor: tone }]} />
        </Animated.View>
      </View>
      <View style={[styles.shutter, { left, top, width: half, height: dial }]}>
        <Animated.View style={[styles.layer, { width: dial, height: dial, transform: [{ rotate: turns.second }] }]}>
          <View style={[styles.elapsed, { marginLeft: half, width: half, height: dial, borderTopRightRadius: half, borderBottomRightRadius: half, backgroundColor: tone }]} />
        </Animated.View>
      </View>
      <Image source={DECOR.watchMarks} fadeDuration={0} accessible={false} style={[styles.layer, box]} />
      <Animated.View style={[styles.layer, { left, top, width: dial, height: dial, transform: [{ rotate: turns.hand }] }]}>
        <Image source={DECOR.watchHand} fadeDuration={0} accessible={false} style={[styles.layer, box, { left: -left, top: -top }]} />
      </Animated.View>
      {children !== undefined && children !== null && (
        <View style={[styles.center, { left: left + (dial - center) / 2, top: top + (dial - center) / 2, width: center, height: center, borderRadius: center / 2 }]}>
          {children}
        </View>
      )}
    </View>
  );
}

function SelfDriven(props: PocketWatchBaseProps & ProgressSource): React.JSX.Element {
  const { progress, current } = useProgress(props);
  const { accessibilityLabel, size, tone, children, style, testID } = props;
  const spoken = accessibilityLabel !== undefined;
  return (
    <View
      accessible={spoken}
      accessibilityRole={spoken ? "progressbar" : undefined}
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={spoken ? { min: 0, max: 100, now: Math.round(current * 100) } : undefined}
      importantForAccessibility={spoken ? "yes" : "no-hide-descendants"}
      testID={testID}
      style={style}
    >
      <Face progress={progress} size={size} tone={tone}>
        {children}
      </Face>
    </View>
  );
}

/**
 * Montre à gousset : le temps qui passe. L'aiguille fait UN tour du début à la fin, et le cadran se remplit
 * derrière elle. Trois images superposées et des rotations seulement (pilote natif sur téléphone).
 */
export function PocketWatch(props: PocketWatchProps): React.JSX.Element {
  return "progress" in props ? <Face {...props} /> : <SelfDriven {...props} />;
}

const styles = StyleSheet.create({
  still: { pointerEvents: "none" },
  layer: { position: "absolute", left: 0, top: 0 },
  shutter: { position: "absolute", overflow: "hidden" },
  elapsed: { opacity: 0.72 },
  center: { position: "absolute", alignItems: "center", justifyContent: "center", backgroundColor: color.ink900 },
});
