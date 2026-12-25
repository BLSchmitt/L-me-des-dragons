import React, { memo, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color } from "../theme";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";
import { arcPieces, dialArcs, turnDegrees } from "./dialMath";
import type { DialArc } from "./dialMath";
import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { useReduceMotion } from "./useReduceMotion";

/** Une part de la demande : une caractéristique, sa couleur, son icône. */
export interface DialPart {
  id: string;
  icon: IconName;
  color: string;
  /** Part de la demande (0 à 1). */
  share: number;
}

export interface DemandDialProps {
  /** La principale d'abord : elle se place en haut, sous la couronne. */
  parts: readonly DialPart[];
  /** Diamètre en dp (défaut : 40). La couronne d'un grand cadran dépasse au-dessus de `CROWN` dp. */
  size?: number;
  /** Rien n'est encore choisi : l'anneau reste éteint, les icônes possibles attendent autour (défaut : faux). */
  unsure?: boolean;
  /**
   * Au centre du cadran (la chance). Avec un centre, les icônes sont posées SUR l'anneau et le cadran tourne
   * quand la demande change ; sans, c'est un petit cadran immobile, les icônes au milieu.
   */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Hauteur de la couronne de montre au-dessus d'un grand cadran. */
export const CROWN = 8;
/** Durée d'un tour vers une nouvelle demande : assez lente pour être suivie des yeux, assez courte pour comparer. */
const TURN_MS = 680;

interface Face {
  parts: readonly DialPart[];
  unsure: boolean;
}

type Angle = string | Animated.AnimatedInterpolation<string>;

const faceKey = ({ parts, unsure }: Face): string => `${unsure}|${parts.map((part) => `${part.id}:${part.share.toFixed(3)}`).join("|")}`;

const degrees = (value: number): string => `${value}deg`;

/**
 * Un morceau d'anneau d'un demi-tour au plus, sans bibliothèque de dessin : un demi-anneau que l'on tourne
 * derrière un cache en demi-disque. Le centre reste transparent.
 */
function ArcPiece({ from, sweep, size, thick, tint }: { from: number; sweep: number; size: number; thick: number; tint: string }): React.JSX.Element {
  const half = size / 2;
  const box = { width: size, height: size } as const;
  const right = { left: half, width: half, height: size } as const;
  return (
    <View style={[styles.layer, box, { transform: [{ rotate: degrees(from) }] }]}>
      <View style={[styles.clip, right]}>
        <View style={[styles.layer, box, { left: -half, transform: [{ rotate: degrees(sweep - 180) }] }]}>
          <View style={[styles.clip, right]}>
            <View style={[styles.layer, box, { left: -half, borderRadius: half, borderWidth: thick, borderColor: tint }]} />
          </View>
        </View>
      </View>
    </View>
  );
}

function Ring({ arcs, parts, unsure, size, thick }: Face & { arcs: readonly DialArc[]; size: number; thick: number }): React.JSX.Element {
  if (parts.length === 1) {
    const tint = unsure ? color.ink600 : parts[0].color;
    return <View style={[styles.layer, { width: size, height: size, borderRadius: size / 2, borderWidth: thick, borderColor: tint }]} />;
  }
  return (
    <>
      {arcs.flatMap((arc, index) =>
        arcPieces(arc).map((piece, rank) => (
          <ArcPiece key={`${parts[index].id}-${rank}`} {...piece} size={size} thick={thick} tint={unsure ? color.ink600 : parts[index].color} />
        )),
      )}
    </>
  );
}

/** Icônes d'un grand cadran : des médaillons posés sur l'anneau, qui restent droits quand il tourne. */
function Medallions({ arcs, parts, unsure, size, thick, upright }: Face & { arcs: readonly DialArc[]; size: number; thick: number; upright: (mid: number) => Angle }): React.JSX.Element {
  return (
    <>
      {parts.map((part, index) => {
        const { mid } = arcs[index];
        const big = index === 0 && !unsure;
        const side = Math.round(size * (big ? 0.26 : 0.2));
        return (
          <View key={part.id} style={[styles.layer, { width: size, height: size, transform: [{ rotate: degrees(mid) }] }]}>
            <Animated.View
              style={[
                styles.medallion,
                {
                  left: (size - side) / 2,
                  top: thick / 2 - side / 2,
                  width: side,
                  height: side,
                  borderRadius: side / 2,
                  borderColor: unsure ? color.ink600 : part.color,
                  transform: [{ rotate: upright(mid) }],
                },
              ]}
            >
              <Icon name={part.icon} size={Math.round(side * 0.66)} color={part.color} style={unsure && styles.waiting} />
            </Animated.View>
          </View>
        );
      })}
    </>
  );
}

/** Icônes d'un petit cadran : au milieu de l'anneau, la principale en grand. */
function Core({ parts, unsure, hole }: Face & { hole: number }): React.JSX.Element {
  const alone = parts.length === 1;
  return (
    <View style={[styles.layer, styles.core, { left: 0, top: 0, right: 0, bottom: 0 }]}>
      {parts.slice(0, 2).map((part, index) => (
        <Icon
          key={part.id}
          name={part.icon}
          size={Math.round(hole * (alone ? 0.68 : index === 0 ? 0.54 : 0.36))}
          color={part.color}
          style={unsure && styles.waiting}
        />
      ))}
    </View>
  );
}

/**
 * LE CADRAN DE LA DEMANDE : ce qu'une mission demande, d'un coup d'œil. Un anneau partagé en arcs, un par
 * caractéristique, à sa couleur et à sa part. La principale est en haut, sous la couronne.
 * Grand (avec un centre) : quand la demande change, il TOURNE jusqu'à la nouvelle, comme une montre qu'on
 * règle. Animations réduites : il change d'un coup. Décoratif : le bouton qui le contient est lu.
 */
export const DemandDial = memo(function DemandDial({ parts, size = 40, unsure = false, children, style, testID }: DemandDialProps): React.JSX.Element {
  const reduceMotion = useReduceMotion();
  const large = children !== undefined;
  const [face, setFace] = useState<Face>({ parts, unsure });
  /** Tour en cours : la face quittée, l'angle, et son horloge (neuve à chaque fois, elle part de 0). */
  const [change, setChange] = useState<{ from: Face; angle: number; clock: Animated.Value } | null>(null);
  if (faceKey(face) !== faceKey({ parts, unsure })) {
    setFace({ parts, unsure });
    const angle = turnDegrees(face.unsure ? undefined : face.parts[0]?.id, parts[0]?.id);
    setChange(reduceMotion || !large ? null : { from: face, angle, clock: new Animated.Value(0) });
  }

  useEffect(() => {
    if (change === null) return undefined;
    const turn = Animated.timing(change.clock, {
      toValue: 1,
      duration: TURN_MS,
      easing: Easing.out(Easing.back(1.15)), // il dépasse un peu, puis revient : un cran de rouage
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    turn.start(({ finished }) => {
      if (finished) setChange(null);
    });
    return () => turn.stop();
  }, [change]);

  const thick = Math.max(4, Math.round(size * (large ? 0.1 : 0.13)));
  const inset = large ? Math.round(size * 0.07) : border.thick;
  const ring = size - 2 * inset;

  /** Une face entière. `spin` : l'angle au début et à la fin du tour (rien : elle est au repos). */
  const draw = (shown: Face, key: string, spin?: { clock: Animated.Value; start: number; end: number; opacity: Animated.AnimatedInterpolation<number> }): React.JSX.Element => {
    const arcs = dialArcs(shown.parts.map((part) => part.share));
    const at = (offset: number): Angle =>
      spin === undefined ? degrees(offset) : spin.clock.interpolate({ inputRange: [0, 1], outputRange: [degrees(spin.start + offset), degrees(spin.end + offset)] });
    // Le médaillon tourne à l'envers du cadran : son icône reste droite.
    const upright = (mid: number): Angle =>
      spin === undefined ? degrees(-mid) : spin.clock.interpolate({ inputRange: [0, 1], outputRange: [degrees(-spin.start - mid), degrees(-spin.end - mid)] });
    return (
      <Animated.View key={key} style={[styles.layer, { left: inset, top: inset, width: ring, height: ring, opacity: spin?.opacity ?? 1, transform: [{ rotate: at(0) }] }]}>
        <Ring {...shown} arcs={arcs} size={ring} thick={thick} />
        {large ? <Medallions {...shown} arcs={arcs} size={ring} thick={thick} upright={upright} /> : <Core {...shown} hole={ring - 2 * thick} />}
      </Animated.View>
    );
  };

  return (
    <View testID={testID} style={[{ width: size, height: size + (large ? CROWN : 0), paddingTop: large ? CROWN : 0 }, style]}>
      {large && <View style={[styles.crown, { left: size / 2 - 7 }]} />}
      <View style={[styles.case, { width: size, height: size, borderRadius: size / 2 }]}>
        {large && <View style={[styles.layer, styles.bezel, { width: size, height: size, borderRadius: size / 2 }]} />}
        {/* La face quittée reste pleine jusqu'à ce que la nouvelle la couvre : l'anneau ne clignote pas. */}
        {change !== null &&
          draw(change.from, "avant", {
            clock: change.clock,
            start: 0,
            end: change.angle,
            opacity: change.clock.interpolate({ inputRange: [0, 0.6, 0.75], outputRange: [1, 1, 0], extrapolate: "clamp" }),
          })}
        {draw(
          face,
          "maintenant",
          change === null
            ? undefined
            : {
                clock: change.clock,
                start: -change.angle,
                end: 0,
                opacity: change.clock.interpolate({ inputRange: [0, 0.3, 0.65], outputRange: [0, 0, 1], extrapolate: "clamp" }),
              },
        )}
        {large && <View style={styles.center}>{children}</View>}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  layer: { position: "absolute" },
  clip: { position: "absolute", top: 0, overflow: "hidden" },
  case: { backgroundColor: color.ink950 },
  // Boîtier de laiton : une montre à gousset, discrète.
  bezel: { left: 0, top: 0, borderWidth: border.medium, borderColor: color.brass700 },
  crown: {
    position: "absolute",
    top: 0,
    width: 14,
    height: CROWN + 2,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    backgroundColor: color.brass700,
  },
  medallion: { position: "absolute", alignItems: "center", justifyContent: "center", borderWidth: border.medium, backgroundColor: color.ink900 },
  waiting: { opacity: 0.55 },
  core: { alignItems: "center", justifyContent: "center" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});
