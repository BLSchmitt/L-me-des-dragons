import React, { memo, useEffect, useState } from "react";
import { Animated, Easing, Image, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { useArt } from "../art/art";
import { frameTier, isElite } from "../art/catalog";
import type { HealthBand, PackId } from "../art/catalog";
import { border, color, heroPalette, motion, radius, typography } from "../theme";
import { AppText } from "./AppText";
import { Emblem, isEmblemName } from "./Icon";
import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { useReduceMotion } from "./useReduceMotion";

/** Le trou d'un cadre : l'image tient dans un rond de 83 % du diamètre (212 / 256, voir art/README.md). */
export const FRAME_HOLE = 0.83;
const EMBLEM_RATIO = 0.56;

/** Anneau de remplacement, quand le paquet n'a pas de cadre : la vie s'y lit encore. */
const RING_COLOR: Record<HealthBand, string> = {
  intact: color.brass500,
  raye: color.brass700,
  brise: color.copper500,
  grave: color.rust500,
};

export interface PortraitProps {
  heroId: string;
  /** Diamètre du cadre en dp (défaut : 56). */
  size?: number;
  /** Bande de points de vie : elle choisit le cadre (défaut : `intact`). */
  health?: HealthBand;
  /** Niveau : cadre orné à partir de 4, portrait « élite » à partir de 5 (défaut : 1). */
  level?: number;
  /** Apparence (défaut : « base »). */
  skin?: string;
  /** Portrait « blessé ». */
  wounded?: boolean;
  /** Né d'un bataillon : pas de version « élite ». */
  veteran?: boolean;
  /** Pastille avec le niveau, en bas à droite (défaut : faux). */
  showLevel?: boolean;
  /** Nom lu par le lecteur d'écran. Absent : le portrait est décoratif (le parent parle). */
  name?: string;
  /** Lettre de repli d'un héros sans image ni emblème (défaut : celle de `name`, sinon de l'identifiant). */
  initial?: string;
  /** Force un paquet d'illustrations (galerie) ; défaut : celui des préférences. */
  pack?: PackId;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

type Opacity = number | Animated.AnimatedInterpolation<number>;

interface FrameProps {
  size: number;
  health: HealthBand;
  level: number;
  pack?: PackId;
}

/**
 * Le cadre. Quand la vie change de bande, le nouveau se pose en fondu sur l'ancien, qui ne s'efface qu'ensuite :
 * l'anneau ne disparaît jamais, rien ne clignote. Avec « réduire les animations », il change d'un coup.
 */
export function PortraitFrame({ size, health, level, pack }: FrameProps): React.JSX.Element {
  const art = useArt(pack);
  const reduceMotion = useReduceMotion();
  const [shown, setShown] = useState(health);
  /** Changement en cours : la bande quittée, et son horloge (neuve à chaque fois, elle part de 0). */
  const [change, setChange] = useState<{ from: HealthBand; clock: Animated.Value } | null>(null);
  if (shown !== health) {
    setShown(health);
    setChange(reduceMotion ? null : { from: shown, clock: new Animated.Value(0) });
  }

  useEffect(() => {
    if (change === null) return undefined;
    const fade = Animated.timing(change.clock, {
      toValue: 1,
      duration: motion.frameChangeMs,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    fade.start(({ finished }) => {
      if (finished) setChange(null);
    });
    return () => fade.stop();
  }, [change]);

  const tier = frameTier(level);
  const layer = (band: HealthBand, opacity: Opacity): React.JSX.Element => {
    const source = art.frame(band, tier);
    return source !== null ? (
      <Animated.Image key={band} source={source} fadeDuration={0} style={[styles.frame, { width: size, height: size, opacity }]} />
    ) : (
      <Animated.View
        key={band}
        style={[
          styles.frame,
          { width: size, height: size, borderRadius: size / 2, borderWidth: Math.max(border.thick, Math.round(size * 0.05)), borderColor: RING_COLOR[band], opacity },
        ]}
      />
    );
  };
  return (
    <>
      {change !== null && change.from !== health && layer(change.from, change.clock.interpolate({ inputRange: [0.5, 1], outputRange: [1, 0], extrapolate: "clamp" }))}
      {layer(health, change === null ? 1 : change.clock.interpolate({ inputRange: [0, 0.6], outputRange: [0, 1], extrapolate: "clamp" }))}
    </>
  );
}

/** Repli d'un portrait sans image : l'emblème du héros (ou son initiale) dans un disque à sa teinte. */
function EmblemDisc({ heroId, initial, size }: { heroId: string; initial: string; size: number }): React.JSX.Element {
  const palette = heroPalette(heroId);
  return (
    <View style={[styles.disc, { width: size, height: size, borderRadius: size / 2, backgroundColor: palette.tint }]}>
      {isEmblemName(heroId) ? (
        <Emblem name={heroId} size={Math.round(size * EMBLEM_RATIO)} color={palette.accent} />
      ) : (
        <AppText
          color={palette.accent}
          maxFontSizeMultiplier={1}
          style={[typography.h2, { fontSize: Math.round(size * 0.5), lineHeight: Math.round(size * 0.66) }]}
        >
          {initial.trim().charAt(0).toUpperCase()}
        </AppText>
      )}
    </View>
  );
}

/**
 * Portrait rond dans son cadre. Il ne lit pas la partie : il montre ce qu'on lui donne. Pour un héros de
 * l'équipe, `HeroPortrait` lit lui-même sa vie, son niveau et son apparence.
 */
export const Portrait = memo(function Portrait({
  heroId,
  size = 56,
  health = "intact",
  level = 1,
  skin,
  wounded = false,
  veteran = false,
  showLevel = false,
  name,
  initial,
  pack,
  style,
  testID,
}: PortraitProps): React.JSX.Element {
  const source = useArt(pack).portrait(heroId, { skin, wounded, elite: isElite(level), veteran });
  const inner = Math.round(size * FRAME_HOLE) + 1;
  const edge = (size - inner) / 2;
  const spoken = name !== undefined;
  return (
    <View
      accessible={spoken}
      accessibilityRole={spoken ? "image" : undefined}
      accessibilityLabel={name}
      importantForAccessibility={spoken ? "yes" : "no-hide-descendants"}
      testID={testID}
      style={[{ width: size, height: size }, style]}
    >
      <View style={[styles.hole, { left: edge, top: edge, width: inner, height: inner, borderRadius: inner / 2 }]}>
        {source !== null ? (
          <Image source={source} resizeMode="cover" fadeDuration={0} accessible={false} style={{ width: inner, height: inner }} />
        ) : (
          <EmblemDisc heroId={heroId} initial={initial ?? name ?? heroId} size={inner} />
        )}
      </View>
      <PortraitFrame size={size} health={health} level={level} pack={pack} />
      {showLevel && (
        <View style={styles.level}>
          <AppText variant="badge" color={color.parch100} maxFontSizeMultiplier={1.15} style={styles.levelText}>
            {String(level)}
          </AppText>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  hole: { position: "absolute", overflow: "hidden", backgroundColor: color.ink700 },
  disc: { alignItems: "center", justifyContent: "center" },
  frame: { position: "absolute", left: 0, top: 0, pointerEvents: "none" },
  level: {
    position: "absolute",
    right: -2,
    bottom: -2,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    borderWidth: border.thin,
    borderColor: color.brass700,
    backgroundColor: color.ink950,
    alignItems: "center",
    justifyContent: "center",
  },
  levelText: { includeFontPadding: false, textTransform: "none" },
});
