import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSheetBack } from "../nav/NavContext";
import { playSound } from "../services/gameSound";
import type { SoundId } from "../services/gameSound";
import { border, color, heroPalette, size as sizes, space, typography } from "../theme";
import { AppText } from "./AppText";
import { BrassGear } from "./BrassGear";
import { Button } from "./Button";
import { CUTOUT_RISE, HeroCutout } from "./HeroCutout";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";
import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { TroopPortrait } from "./TroopPortrait";

export interface RevealProps {
  heroId: string;
  name: string;
  title: string;
  description: string;
  level: number;
  /** Ce qu'il garde de son unité : icône, couleur, « +3 ». */
  legacy: { icon: IconName; tone: string; text: string };
  /** L'unité d'où il sort, et combien de médaillons se rejoignent. */
  typeId: string;
  soldiers: number;
  /** Tout ce qui précède, en une phrase (lecteur d'écran). */
  spoken: string;
  /** Sans animation : l'image finale, tout de suite. */
  still?: boolean;
  /** « Bienvenue ». */
  onWelcome: () => void;
  /** Retour du téléphone ou du navigateur, une fois la scène finie. */
  onClose: () => void;
  testID?: string;
}

type Track = Animated.AnimatedInterpolation<number>;
type Keys = ReadonlyArray<readonly [ms: number, value: number]>;

/** La scène dure 2,8 s ; un appui la termine. Ses temps forts : les médaillons se fondent, puis le visage apparaît. */
const TOTAL_MS = 2800;
const MERGE_MS = 1080;
const FACE_MS = 1560;
const SOUNDS: readonly (readonly [ms: number, id: SoundId])[] = [
  [0, "merge"],
  [MERGE_MS, "chest_open_or"],
  [FACE_MS, "join"],
];
const RAYS = 12;
/** Longueur des rayons, un long, un court (en rouages) ; et les trois ronds de lumière, du plus large au plus serré. */
const RAY = [1.14, 0.98] as const;
const GLOWS = [1.42, 1.16, 0.9] as const;

function track(clock: Animated.Value, keys: Keys, easing?: (value: number) => number): Track {
  return clock.interpolate({ inputRange: keys.map(([ms]) => ms / TOTAL_MS), outputRange: keys.map(([, value]) => value), extrapolate: "clamp", easing });
}

/** Un médaillon de l'unité : il tourne avec le rouage, se rapproche, et disparaît dans la lumière. */
function Soldier({ clock, index, count, reach, size, typeId }: { clock: Animated.Value; index: number; count: number; reach: number; size: number; typeId: string }): React.JSX.Element {
  const angle = (index * 360) / count;
  const spin = clock.interpolate({ inputRange: [0, MERGE_MS / TOTAL_MS], outputRange: [`${angle}deg`, `${angle + 200}deg`], extrapolate: "clamp", easing: Easing.in(Easing.quad) });
  const back = clock.interpolate({ inputRange: [0, MERGE_MS / TOTAL_MS], outputRange: [`${-angle}deg`, `${-angle - 200}deg`], extrapolate: "clamp", easing: Easing.in(Easing.quad) });
  return (
    <Animated.View
      style={[
        styles.layer,
        {
          opacity: track(clock, [[60, 0], [260, 1], [MERGE_MS - 60, 1], [MERGE_MS, 0]]),
          transform: [
            { rotate: spin },
            { translateY: track(clock, [[0, -reach], [320, -reach], [MERGE_MS, 0]], Easing.in(Easing.quad)) },
            { rotate: back },
            { scale: track(clock, [[60, 0.6], [260, 1], [560, 1], [MERGE_MS, 0.45]]) },
          ],
        },
      ]}
    >
      <TroopPortrait typeId={typeId} size={size} />
    </Animated.View>
  );
}

/**
 * Révélation plein écran : un bataillon devient un héros. Le rouage tourne, les soldats se rejoignent et se
 * fondent, un cadre vide surgit, puis un visage. Rien n'attend la fin : le héros est déjà dans l'équipe quand
 * la scène commence. Un seul usage par montage. Une seule horloge (pilote natif sur téléphone).
 */
export function Reveal({ heroId, name, title, description, level, legacy, typeId, soldiers, spoken, still = false, onWelcome, onClose, testID }: RevealProps): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const clock = useRef(new Animated.Value(still ? 1 : 0)).current;
  const [over, setOver] = useState(still);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const silence = (): void => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => {
    if (still) {
      playSound("join");
      return undefined;
    }
    timers.current = SOUNDS.map(([ms, id]) => setTimeout(() => playSound(id), ms));
    const run = Animated.timing(clock, { toValue: 1, duration: TOTAL_MS, easing: Easing.linear, useNativeDriver: USE_NATIVE_DRIVER });
    run.start(({ finished }) => {
      if (finished) setOver(true);
    });
    return () => {
      silence();
      run.stop();
    };
    // Une scène par montage.
  }, [clock, still]);

  const finish = (): void => {
    if (over) return;
    silence();
    clock.stopAnimation();
    clock.setValue(1);
    setOver(true);
    playSound("join");
  };
  // Retour : d'abord la fin de la scène, puis la sortie. Deux étages pour le navigateur : la scène passée, la
  // révélation compte encore pour un Retour, sinon le suivant changerait aussi l'écran dessous.
  const leave = (): void => (over ? onClose() : finish());
  useSheetBack(true, onClose);
  useSheetBack(!over, finish);

  // Le portrait prend ce que l'écran laisse, une fois comptés le nom, les ronds, le récit et le bouton.
  const portrait = Math.round(Math.max(128, Math.min(220, height * 0.4 - 98, width * 0.58)));
  const gear = Math.round(portrait * 1.62);
  const reach = Math.min(gear * 0.52, width / 2 - 30);
  const { accent } = heroPalette(heroId);
  const look = useMemo(
    () => ({
      gearTurn: clock.interpolate({ inputRange: [0, MERGE_MS / TOTAL_MS, 1], outputRange: ["-160deg", "40deg", "90deg"] }),
      gearIn: track(clock, [[0, 0], [260, 1], [FACE_MS, 1], [TOTAL_MS, 0.5]]),
      glow: track(clock, [[300, 0], [MERGE_MS, 0.24], [FACE_MS, 0.08], [TOTAL_MS, 0.13]]),
      burst: track(clock, [[MERGE_MS - 40, 0], [MERGE_MS, 1], [MERGE_MS + 420, 0]]),
      burstSize: track(clock, [[MERGE_MS - 40, 0.2], [MERGE_MS + 420, 1.7]]),
      rays: track(clock, [[FACE_MS - 40, 0], [FACE_MS + 60, 0.9], [FACE_MS + 700, 0.3], [TOTAL_MS, 0.3]]),
      raysSize: track(clock, [[FACE_MS - 40, 0.5], [FACE_MS + 520, 1]]),
      flash: track(clock, [[FACE_MS - 60, 0], [FACE_MS, 0.85], [FACE_MS + 340, 0]]),
      frame: track(clock, [[MERGE_MS - 1, 0], [MERGE_MS + 40, 1]]),
      frameSize: track(clock, [[MERGE_MS, 0.3], [MERGE_MS + 220, 1.1], [MERGE_MS + 340, 1], [FACE_MS - 40, 0.97], [FACE_MS + 120, 1.12], [FACE_MS + 320, 1]]),
      unknown: track(clock, [[FACE_MS - 10, 1], [FACE_MS + 40, 0]]),
      face: track(clock, [[FACE_MS - 10, 0], [FACE_MS + 30, 1]]),
      name: track(clock, [[FACE_MS + 240, 0], [FACE_MS + 480, 1]]),
      nameRise: track(clock, [[FACE_MS + 240, 14], [FACE_MS + 480, 0]], Easing.out(Easing.quad)),
      more: track(clock, [[FACE_MS + 560, 0], [FACE_MS + 820, 1]]),
      story: track(clock, [[FACE_MS + 800, 0], [FACE_MS + 1060, 1]]),
    }),
    [clock],
  );

  return (
    <Modal visible transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={leave}>
      <View accessibilityViewIsModal testID={testID} style={[styles.root, { paddingBottom: insets.bottom + space.s16 }]}>
        {/* La page va jusqu'aux bords : la lumière du rouage n'y est pas coupée. */}
        <ScrollView style={styles.scroll} contentContainerStyle={[styles.page, { paddingTop: insets.top + space.s16 }]} showsVerticalScrollIndicator={false}>
          <View style={[styles.stage, { height: gear }]}>
            {GLOWS.map((share) => (
              <Animated.View key={share} style={[styles.layer, { width: gear * share, height: gear * share, borderRadius: gear, backgroundColor: accent, opacity: look.glow }]} />
            ))}
            <Animated.View style={[styles.layer, { opacity: look.gearIn, transform: [{ rotate: look.gearTurn }] }]}>
              <BrassGear size={gear} tone={color.brass700} />
            </Animated.View>
            <Animated.View style={[styles.layer, { opacity: look.rays, transform: [{ scale: look.raysSize }] }]}>
              {Array.from({ length: RAYS }, (_, i) => (
                <View key={i} style={[styles.ray, { height: gear * RAY[i % 2], marginTop: (-gear * RAY[i % 2]) / 2, transform: [{ rotate: `${((i + 0.5) * 180) / RAYS}deg` }] }]} />
              ))}
            </Animated.View>
            {!over &&
              Array.from({ length: soldiers }, (_, i) => (
                <Soldier key={i} clock={clock} index={i} count={soldiers} reach={reach} size={Math.round(portrait * 0.3)} typeId={typeId} />
              ))}
            <Animated.View style={[styles.layer, { width: gear, height: gear, borderRadius: gear / 2, backgroundColor: color.brass300, opacity: look.burst, transform: [{ scale: look.burstSize }] }]} />
            {/* La tête dépasse du cadre : on remonte l'ensemble pour que le rond, lui, soit au centre du rouage. */}
            <Animated.View style={[styles.layer, { marginBottom: Math.round(portrait * CUTOUT_RISE), opacity: look.frame, transform: [{ scale: look.frameSize }] }]}>
              {/* Le cadre vide, puis le visage : la même place, la même taille. */}
              <Animated.View style={{ opacity: look.face }}>
                <HeroCutout heroId={heroId} size={portrait} level={level} name={name} />
              </Animated.View>
              <Animated.View style={[styles.unknown, { width: portrait, height: portrait, borderRadius: portrait / 2, opacity: look.unknown }]}>
                <AppText color={color.brass300} maxFontSizeMultiplier={1} style={[typography.readingTitle, { fontSize: portrait * 0.5, lineHeight: portrait * 0.62 }]}>
                  ?
                </AppText>
              </Animated.View>
            </Animated.View>
          </View>

          <View accessible accessibilityLabel={spoken} accessibilityLiveRegion="polite" style={styles.texts}>
            <Animated.View style={[styles.names, { opacity: look.name, transform: [{ translateY: look.nameRise }] }]}>
              <AppText variant="readingTitle" align="center">
                {name}
              </AppText>
              <AppText variant="bodyStrong" color={accent} align="center">
                {title}
              </AppText>
            </Animated.View>
            <Animated.View style={[styles.rounds, { opacity: look.more }]}>
              <Round label="Niveau" tone={color.brass500}>
                <AppText variant="stat" color={color.brass300}>
                  {level}
                </AppText>
              </Round>
              <Round label="Héritage" tone={legacy.tone}>
                <Icon name={legacy.icon} size={16} color={legacy.tone} />
                <AppText variant="bodyStrong">{legacy.text}</AppText>
              </Round>
            </Animated.View>
            <Animated.View style={{ opacity: look.story }}>
              <AppText variant="body" color={color.parch300} align="center">
                {description}
              </AppText>
            </Animated.View>
          </View>
        </ScrollView>
        <View style={styles.footer}>{over && <Button size="lg" label="Bienvenue" onPress={onWelcome} testID="reveal-welcome" />}</View>
        <Animated.View style={[StyleSheet.absoluteFill, styles.flash, { opacity: look.flash }]} />
        {!over && <Pressable style={StyleSheet.absoluteFill} onPress={finish} accessibilityRole="button" accessibilityLabel="Passer" testID="reveal-skip" />}
      </View>
    </Modal>
  );
}

function Round({ label, tone, children }: { label: string; tone: string; children: React.ReactNode }): React.JSX.Element {
  return (
    <View style={styles.round}>
      <View style={[styles.roundDisc, { borderColor: tone }]}>{children}</View>
      <AppText variant="small" color={color.parch300}>
        {label}
      </AppText>
    </View>
  );
}

const ROUND = 56;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.ink950, overflow: "hidden" },
  scroll: { flex: 1 },
  page: { flexGrow: 1, justifyContent: "center", gap: space.s8 },
  stage: { alignItems: "center", justifyContent: "center" },
  layer: { position: "absolute", alignItems: "center", justifyContent: "center", pointerEvents: "none" },
  ray: { position: "absolute", width: 5, borderRadius: 3, top: 0, left: -2.5, backgroundColor: color.brass300 },
  unknown: {
    position: "absolute",
    left: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 6,
    borderColor: color.brass500,
    backgroundColor: color.ink900,
  },
  texts: { gap: space.s12, width: "100%", maxWidth: sizes.contentMaxWidth, alignSelf: "center", paddingHorizontal: sizes.readingMargin },
  names: { alignItems: "center" },
  rounds: { flexDirection: "row", justifyContent: "center", gap: space.s32 },
  round: { alignItems: "center", gap: space.s4, minWidth: 72 },
  roundDisc: { width: ROUND, height: ROUND, borderRadius: ROUND / 2, borderWidth: border.thick, flexDirection: "row", gap: 2, alignItems: "center", justifyContent: "center", backgroundColor: color.ink800 },
  // Place gardée : rien ne bouge quand le bouton arrive.
  footer: { minHeight: sizes.buttonLarge, width: "100%", maxWidth: sizes.contentMaxWidth, alignSelf: "center", marginTop: space.s12, paddingHorizontal: sizes.readingMargin },
  flash: { backgroundColor: color.flash, pointerEvents: "none" },
});

