import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TABS } from "../nav/nav";
import type { Tab } from "../nav/nav";
import { border, color, size } from "../theme";
import { AppText } from "./AppText";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";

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

const PILL = 18;
const DOT = 10;

/**
 * Barre d'onglets : 64 dp + marge basse du système (fond `ink950` jusqu'au bord de l'écran).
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
            {selected && <View style={styles.indicator} />}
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
    backgroundColor: color.ink950,
    borderTopWidth: border.thin,
    borderTopColor: color.ink600,
  },
  tab: {
    flex: 1,
    minHeight: size.tabBar,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  indicator: {
    position: "absolute",
    top: 0,
    width: 32,
    height: 3,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    backgroundColor: color.brass500,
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
