import React, { memo, useEffect, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { Animated, AppState, Easing, Image, Platform, StyleSheet, View } from "react-native";
import type { ImageStyle, StyleProp, ViewStyle } from "react-native";

import { useArt } from "../art/art";
import { packFor } from "../art/catalog";
import type { PackId } from "../art/catalog";
import { usePrefs } from "../state/store";
import { color, motion, size } from "../theme";
import { DECOR } from "./decor";
import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { useReduceMotion } from "./useReduceMotion";

export interface BackdropProps {
  /** Force un paquet d'illustrations (galerie). */
  pack?: PackId;
  /** Sans mouvement (vignette de la galerie). */
  still?: boolean;
  /** Pas encore d'image : les préférences ne sont pas lues, on ne sait pas quel paquet montrer. */
  waiting?: boolean;
  style?: StyleProp<ViewStyle>;
}

// ---------- L'image et sa lampe ----------

/** Les fonds sont peints en 360 × 720. */
const PAINTED = { width: 360, height: 720 };

/**
 * L'endroit le plus clair de chaque fond (la lune, l'horloge) : une ombre douce l'éteint un peu, pour que le
 * reste de l'image puisse rester vif sous un voile léger. Centre, diamètre (dans l'image peinte) et force,
 * réglés sur des mesures : voir « contrastes » dans src/theme.test.ts.
 */
const LAMP: Record<PackId, { x: number; y: number; size: number; dim: number }> = {
  vitrail: { x: 250, y: 280, size: 230, dim: 0.5 },
  papier: { x: 250, y: 210, size: 130, dim: 0.34 },
  encre: { x: 234, y: 165, size: 230, dim: 0.52 },
  songe: { x: 236, y: 192, size: 220, dim: 0.34 },
  figurine: { x: 126, y: 262, size: 150, dim: 0.2 },
  // Les cinq fonds « steampunk » sont peints assez sombres : mesurés, ils se passent d'ombre.
  affiche: { x: 180, y: 240, size: 200, dim: 0 },
  aeronef: { x: 180, y: 240, size: 200, dim: 0 },
  vapeur: { x: 180, y: 240, size: 200, dim: 0 },
  automate: { x: 180, y: 240, size: 200, dim: 0 },
  machine: { x: 180, y: 240, size: 200, dim: 0 },
};

// ---------- Mouvements : très lents, et un dragon qui passe ----------

/** Deux roues qui s'engrènent : 40 et 20 dents, cinq bras chacune. Un cinquième de tour les ramène à la même image. */
const TURN = 72;
const GEAR = 236;
const PINION = GEAR * 0.5283; // même module que la grande roue : les dents tombent dans les creux
const AXIS = GEAR * 0.709; // distance entre les deux axes
/** Direction du pignon vu de la roue (degrés, depuis la droite, vers le bas), et le calage des dents qui en découle. */
const MESH = -52;
const GEAR_SET = (MESH + 90) % 9;
const PINION_SET = (MESH + 90 + 180 + 9) % 18;

const CLOUD_WIDTH = 260;
const CLOUD_FROM = -CLOUD_WIDTH;
const CLOUD_TO = size.contentMaxWidth;
/** Les nuages sont déjà en chemin quand l'écran s'ouvre. */
const CLOUD_START = { high: 0.42, low: 0.78 };

const DRAGON = { width: 168, height: 126 };
const DRAGON_FROM = size.contentMaxWidth;
const DRAGON_TO = -DRAGON.width;
/** Part de la boucle pendant laquelle le dragon traverse ; le reste du temps, le ciel est vide. */
const DRAGON_IN = 0.02;
const DRAGON_OUT = 0.3;
/** Il monte un peu en traversant. */
const DRAGON_RISE = -46;
const WING_DOWN = -0.42;

type Motion = "turn" | "turnBack" | "cloudHigh" | "cloudLow" | "dragon" | "flap" | "bob";

const DURATION: Record<Motion, number> = {
  turn: motion.backdropGearMs,
  turnBack: motion.backdropGearMs,
  cloudHigh: motion.backdropCloudMs,
  cloudLow: motion.backdropCloudMs,
  dragon: motion.backdropDragonMs,
  flap: motion.backdropWingMs,
  bob: motion.backdropWingMs,
};
/** Aller et retour, au lieu de repartir du début. */
const SWINGS: readonly Motion[] = ["flap", "bob"];

/**
 * Navigateur : animations CSS, que le navigateur déroule seul et suspend quand l'onglet est caché (`Animated` y
 * travaillerait en JavaScript soixante fois par seconde). `animationKeyframes` n'existe que dans react-native-web,
 * qui n'y comprend `transform` qu'en texte CSS : écrit en tableau, il disparaît sans erreur.
 */
const css = (kind: Motion, keyframes: Record<string, { transform: string }>, startAt = 0) => ({
  animationKeyframes: keyframes,
  animationDuration: `${DURATION[kind]}ms`,
  animationDelay: `${-startAt * DURATION[kind]}ms`,
  animationTimingFunction: SWINGS.includes(kind) ? "ease-in-out" : "linear",
  animationDirection: SWINGS.includes(kind) ? "alternate" : "normal",
  animationIterationCount: "infinite",
});
const drift = { "0%": { transform: `translateX(${CLOUD_FROM}px)` }, "100%": { transform: `translateX(${CLOUD_TO}px)` } };
const WEB = StyleSheet.create({
  turn: css("turn", { "0%": { transform: "rotate(0deg)" }, "100%": { transform: `rotate(${TURN}deg)` } }),
  turnBack: css("turnBack", { "0%": { transform: "rotate(0deg)" }, "100%": { transform: `rotate(${-2 * TURN}deg)` } }),
  cloudHigh: css("cloudHigh", drift, CLOUD_START.high),
  cloudLow: css("cloudLow", drift, CLOUD_START.low),
  dragon: css("dragon", {
    "0%": { transform: `translate(${DRAGON_FROM}px, 0px)` },
    [`${DRAGON_IN * 100}%`]: { transform: `translate(${DRAGON_FROM}px, 0px)` },
    [`${DRAGON_OUT * 100}%`]: { transform: `translate(${DRAGON_TO}px, ${DRAGON_RISE}px)` },
    "100%": { transform: `translate(${DRAGON_TO}px, ${DRAGON_RISE}px)` },
  }),
  flap: css("flap", { "0%": { transform: "scaleY(1)" }, "100%": { transform: `scaleY(${WING_DOWN})` } }),
  bob: css("bob", { "0%": { transform: "translateY(3px)" }, "100%": { transform: "translateY(-5px)" } }),
} as Record<Motion, ViewStyle>);

/** Position au repos (animations réduites, jeu en arrière-plan sur le navigateur). Le dragon, lui, n'est pas là. */
const cloudAt = (progress: number): number => CLOUD_FROM + (CLOUD_TO - CLOUD_FROM) * progress;
const REST: Record<Motion, ViewStyle> = {
  turn: {},
  turnBack: {},
  cloudHigh: { transform: [{ translateX: cloudAt(CLOUD_START.high) }] },
  cloudLow: { transform: [{ translateX: cloudAt(CLOUD_START.low) }] },
  dragon: { transform: [{ translateX: DRAGON_TO }], opacity: 0 },
  flap: {},
  bob: {},
};

/** Les mêmes mouvements sur le pilote natif (téléphone). */
function nativeStyle(kind: Motion, clock: Animated.Value): ComponentProps<typeof Animated.View>["style"] {
  const between = (from: number, to: number) => clock.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  const degrees = (to: number) => clock.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${to}deg`] });
  const cloud = (start: number) =>
    // À `1 - start`, le nuage sort à droite et revient par la gauche.
    clock.interpolate({ inputRange: [0, 1 - start, 1 - start + 0.0001, 1], outputRange: [cloudAt(start), CLOUD_TO, CLOUD_FROM, cloudAt(start)] });
  const crossing = (from: number, to: number) =>
    clock.interpolate({ inputRange: [0, DRAGON_IN, DRAGON_OUT, 1], outputRange: [from, from, to, to] });
  switch (kind) {
    case "turn":
      return { transform: [{ rotate: degrees(TURN) }] };
    case "turnBack":
      return { transform: [{ rotate: degrees(-2 * TURN) }] };
    case "cloudHigh":
      return { transform: [{ translateX: cloud(CLOUD_START.high) }] };
    case "cloudLow":
      return { transform: [{ translateX: cloud(CLOUD_START.low) }] };
    case "dragon":
      return { transform: [{ translateX: crossing(DRAGON_FROM, DRAGON_TO) }, { translateY: crossing(0, DRAGON_RISE) }] };
    case "flap":
      return { transform: [{ scaleY: between(1, WING_DOWN) }] };
    case "bob":
      return { transform: [{ translateY: between(3, -5) }] };
  }
}

/** Vrai tant que l'application est au premier plan. */
function useForeground(): boolean {
  const [active, setActive] = useState(AppState.currentState !== "background");
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => setActive(state === "active"));
    return () => subscription.remove();
  }, []);
  return active;
}

interface MovingProps {
  kind: Motion;
  moving: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** Un mouvement sans fin, sur le pilote natif (téléphone) ou en CSS (navigateur). Immobile si `moving` est faux. */
function Moving({ kind, moving, style, children }: MovingProps): React.JSX.Element {
  const clock = useRef(new Animated.Value(0)).current;
  const web = Platform.OS === "web";

  useEffect(() => {
    if (web || !moving) return undefined;
    const swing = SWINGS.includes(kind);
    const step = (toValue: number) =>
      Animated.timing(clock, {
        toValue,
        duration: DURATION[kind],
        easing: swing ? Easing.inOut(Easing.sin) : Easing.linear,
        useNativeDriver: USE_NATIVE_DRIVER,
        isInteraction: false,
      });
    const loop = Animated.loop(swing ? Animated.sequence([step(1), step(0)]) : step(1));
    loop.start();
    return () => loop.stop();
  }, [clock, kind, moving, web]);

  if (web || !moving) return <View style={[style, web && moving ? WEB[kind] : REST[kind]]}>{children}</View>;
  return (
    <Animated.View renderToHardwareTextureAndroid style={[style, nativeStyle(kind, clock)]}>
      {children}
    </Animated.View>
  );
}

// ---------- Ce qui passe devant le ciel ----------

function Picture({ source, style }: { source: number; style: StyleProp<ImageStyle> }): React.JSX.Element {
  return <Image source={source} fadeDuration={0} accessible={false} style={style} />;
}

/** Tout ce qui vit devant l'image : deux nuages, deux roues qui s'engrènent, et parfois un dragon. */
const Life = memo(function Life({ moving }: { moving: boolean }): React.JSX.Element {
  return (
    <>
      <Moving kind="cloudHigh" moving={moving} style={[styles.cloudPlace, styles.cloudHigh]}>
        <Picture source={DECOR.cloud} style={styles.cloud} />
      </Moving>
      <Moving kind="dragon" moving={moving} style={styles.dragonPlace}>
        <Moving kind="bob" moving={moving} style={styles.dragon}>
          <Moving kind="flap" moving={moving} style={styles.wing}>
            <Picture source={DECOR.dragonFarWing} style={styles.dragon} />
          </Moving>
          <Picture source={DECOR.dragonBody} style={styles.dragonLayer} />
          <Moving kind="flap" moving={moving} style={styles.wing}>
            <Picture source={DECOR.dragonWing} style={styles.dragon} />
          </Moving>
        </Moving>
      </Moving>
      <View style={styles.gears}>
        <Moving kind="turnBack" moving={moving} style={styles.pinionPlace}>
          <Picture source={DECOR.pinion} style={styles.pinion} />
        </Moving>
        <Moving kind="turn" moving={moving} style={styles.gearPlace}>
          <Picture source={DECOR.gear} style={styles.gear} />
        </Moving>
      </View>
      <Moving kind="cloudLow" moving={moving} style={[styles.cloudPlace, styles.cloudLow]}>
        <Picture source={DECOR.cloud} style={styles.cloud} />
      </Moving>
    </>
  );
});

/** Bandes de l'aube, du milieu de l'écran (rien) jusqu'en bas (rose) : un dégradé sans dépendance. */
const DAWN = Array.from({ length: 18 }, (_, band) => 0.2 * ((band + 1) / 18) ** 1.5);

/**
 * Le fond de tous les écrans : l'image du paquet (à défaut, un ciel d'aube), des roues de montre qui tournent
 * dans un coin, des nuages qui dérivent, un dragon qui traverse de temps en temps, et un voile léger pour que
 * tout texte posé dessus se lise. Purement décoratif.
 *
 * App.tsx le pose UNE fois, sous tous les écrans (`ScreenFrame` est transparent, et aucune vue opaque ne doit
 * s'intercaler) : l'image reste chargée et les mouvements ne repartent pas de zéro quand on change d'onglet. Ils
 * s'arrêtent si le joueur a demandé moins d'animations et quand le jeu passe en arrière-plan.
 */
export const Backdrop = memo(function Backdrop({ pack, still = false, waiting = false, style }: BackdropProps): React.JSX.Element {
  const source = useArt(pack).backdrop();
  const { art } = usePrefs();
  const reduceMotion = useReduceMotion();
  const foreground = useForeground();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const moving = !still && !reduceMotion && foreground;

  // L'image couvre l'écran sans se déformer : la lampe suit le même agrandissement.
  const scale = Math.max(box.width / PAINTED.width, box.height / PAINTED.height);
  const lamp = LAMP[pack ?? packFor(art, "backdrop")];
  const shade = lamp.size * scale;
  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      onLayout={({ nativeEvent: { layout } }) => {
        if (layout.width !== box.width || layout.height !== box.height) setBox({ width: layout.width, height: layout.height });
      }}
      style={[StyleSheet.absoluteFill, styles.root, style]}
    >
      {source === null || waiting ? (
        <View style={styles.dawn}>
          {DAWN.map((opacity) => (
            <View key={opacity} style={[styles.dawnBand, { opacity }]} />
          ))}
        </View>
      ) : (
        <>
          {/* `fadeDuration` (Android) : l'image arrive en fondu au démarrage et quand on change de paquet. */}
          <Image source={source} resizeMode="cover" fadeDuration={400} accessible={false} style={styles.image} />
          {!still && scale > 0 && (
            <Picture
              source={DECOR.shade}
              style={{
                position: "absolute",
                width: shade,
                height: shade,
                left: box.width / 2 + (lamp.x - PAINTED.width / 2) * scale - shade / 2,
                top: box.height / 2 + (lamp.y - PAINTED.height / 2) * scale - shade / 2,
                opacity: lamp.dim,
              }}
            />
          )}
        </>
      )}
      {!still && (
        <>
          <Life moving={moving} />
          <View style={[StyleSheet.absoluteFill, styles.veil]} />
        </>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  root: { overflow: "hidden", backgroundColor: color.ink900, pointerEvents: "none" },
  image: { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" },
  dawn: { position: "absolute", left: 0, right: 0, bottom: 0, height: "62%" },
  dawnBand: { flex: 1, backgroundColor: color.dawn500 },
  veil: { backgroundColor: color.backdropVeil },
  cloudPlace: { position: "absolute", left: 0 },
  cloudHigh: { top: "15%", opacity: 0.18 },
  cloudLow: { top: "52%", opacity: 0.16 },
  cloud: { width: CLOUD_WIDTH, height: (CLOUD_WIDTH * 180) / 420 },
  // Le point de repère est l'axe de la grande roue, au bord gauche.
  gears: { position: "absolute", left: -10, top: "69%", opacity: 0.28 },
  gearPlace: { position: "absolute", left: -GEAR / 2, top: -GEAR / 2, width: GEAR, height: GEAR },
  gear: { width: GEAR, height: GEAR, transform: [{ rotate: `${GEAR_SET}deg` }] },
  pinionPlace: {
    position: "absolute",
    left: AXIS * Math.cos((MESH * Math.PI) / 180) - PINION / 2,
    top: AXIS * Math.sin((MESH * Math.PI) / 180) - PINION / 2,
    width: PINION,
    height: PINION,
  },
  pinion: { width: PINION, height: PINION, transform: [{ rotate: `${PINION_SET}deg` }] },
  dragonPlace: { position: "absolute", left: 0, top: "13%", opacity: 0.62 },
  dragon: DRAGON,
  dragonLayer: { position: "absolute", left: 0, top: 0, ...DRAGON },
  // L'aile tourne autour de l'épaule.
  wing: { position: "absolute", left: 0, top: 0, ...DRAGON, transformOrigin: "46.5% 56%" },
});
