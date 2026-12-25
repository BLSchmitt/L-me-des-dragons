import React, { useEffect, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TABS } from "../nav/nav";
import type { Tab } from "../nav/nav";
import { border, color, motion, size } from "../theme";
import { AppText } from "./AppText";
import { DECOR } from "./decor";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";
import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { useReduceMotion } from "./useReduceMotion";

export interface TabBadge {
  /** Pastille chiffrée laiton (résultats à récupérer). 0 ou absent : pas de pastille. */
  count?: number;
  /** Point cuivre (nouveauté). Ignoré si `count` est affiché. */
  dot?: boolean;
  /** Complément lu après le nom de l'onglet (« 1 résultat à récupérer », « du nouveau »). */
  label?: string;
}

export interface TabBarProps {
  active: Tab;
  /** Appelé aussi sur l'onglet déjà actif (l'écran peut alors remonter son défilement). */
  onSelect: (tab: Tab) => void;
  badges?: Partial<Record<Tab, TabBadge>>;
}

const TAB_LOOK: Record<Tab, { label: string; icon: IconName }> = {
  home: { label: "Accueil", icon: "home" },
  heroes: { label: "Héros", icon: "heroes" },
  camp: { label: "Camp", icon: "camp" },
  missions: { label: "Missions", icon: "missions" },
  story: { label: "Histoire", icon: "story" },
};

/** La roue derrière l'onglet affiché ; elle a cinq bras, un cinquième de tour la ramène à la même image. */
const WHEEL = 52;
const WHEEL_TURN = 72;

/** Elle se met en place d'un cran quand on arrive sur l'onglet. */
function Wheel(): React.JSX.Element {
  const reduceMotion = useReduceMotion();
  const turn = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotion) return undefined;
    const animation = Animated.timing(turn, {
      toValue: 1,
      duration: motion.tabWheelMs,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    animation.start();
    return () => animation.stop();
  }, [turn, reduceMotion]);
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${WHEEL_TURN}deg`] });
  return <Animated.Image source={DECOR.pinion} fadeDuration={0} accessible={false} style={[styles.wheel, { transform: [{ rotate }] }]} />;
}

const PILL = 18;
const DOT = 10;

/**
 * Barre d'onglets : 64 dp + marge basse du système (fond `bar` jusqu'au bord de l'écran), sous un filet de
 * laiton ; une dent en descend sur l'onglet affiché, devant une roue qui avance d'un cran.
 * Dessinée par App.tsx sous la racine d'onglet (dont le cadre est alors en `bottomInset={false}`) ;
 * peut aussi être passée à `ScreenFrame` par la prop `bottomBar`.
 */
export function TabBar({ active, onSelect, badges }: TabBarProps): React.JSX.Element {
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right }]}
    >
      {TABS.map((tab) => {
        const look = TAB_LOOK[tab];
        const selected = tab === active;
        const badge = badges?.[tab];
        const count = badge?.count !== undefined && badge.count > 0 ? badge.count : 0;
        const tint = selected ? color.brass500 : color.parch500;
        return (
          <Pressable
            key={tab}
            onPress={() => onSelect(tab)}
            accessibilityRole="tab"
            accessibilityLabel={badge?.label !== undefined ? `${look.label}, ${badge.label}` : look.label}
            accessibilityState={{ selected }}
            android_ripple={{ color: color.ripple, borderless: true, radius: size.tabBar / 2 + 8 }}
            style={styles.tab}
          >
            {selected && <Wheel />}
            {selected && <View style={styles.tooth} />}
            <View style={styles.iconBox}>
              <Icon name={look.icon} size={size.icon} color={tint} />
              {count > 0 ? (
                <View style={styles.pill}>
                  <AppText variant="smallStrong" color={color.ink900} maxFontSizeMultiplier={1} style={styles.pillText}>
                    {count > 9 ? "9+" : String(count)}
                  </AppText>
                </View>
              ) : badge?.dot === true ? (
                <View style={styles.dot} />
              ) : null}
            </View>
            <AppText
              variant={selected ? "smallStrong" : "small"}
              color={tint}
              numberOfLines={1}
              style={styles.label}
            >
              {look.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: color.bar,
    borderTopWidth: border.thin,
    borderTopColor: color.brass700,
  },
  wheel: { position: "absolute", top: (size.tabBar - WHEEL) / 2 - 6, width: WHEEL, height: WHEEL, opacity: 0.34 },
  tab: {
    flex: 1,
    minHeight: size.tabBar,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  // Trapèze renversé (bord haut plein, côtés transparents) : une dent accrochée au filet.
  tooth: {
    position: "absolute",
    top: 0,
    width: 30,
    height: 0,
    borderTopWidth: 6,
    borderTopColor: color.brass500,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderLeftColor: color.transparent,
    borderRightColor: color.transparent,
  },
  iconBox: { width: size.icon, height: size.icon },
  pill: {
    position: "absolute",
    top: -7,
    left: 14,
    minWidth: PILL + 4,
    height: PILL + 4,
    paddingHorizontal: 3,
    borderRadius: (PILL + 4) / 2,
    borderWidth: border.thick,
    borderColor: color.ink950,
    backgroundColor: color.brass500,
    alignItems: "center",
    justifyContent: "center",
  },
  pillText: { fontSize: 11, lineHeight: 14, includeFontPadding: false },
  dot: {
    position: "absolute",
    top: -5,
    left: 17,
    width: DOT + 4,
    height: DOT + 4,
    borderRadius: (DOT + 4) / 2,
    borderWidth: border.thick,
    borderColor: color.ink950,
    backgroundColor: color.copper500,
  },
  label: { includeFontPadding: false },
});
