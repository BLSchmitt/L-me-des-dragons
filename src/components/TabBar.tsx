import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "./ui";

export type TabName = "home" | "heroes" | "missions";

const TABS: { name: TabName; label: string }[] = [
  { name: "home", label: "Accueil" },
  { name: "heroes", label: "Héros" },
  { name: "missions", label: "Missions" },
];

export function TabBar({
  active,
  onChange,
}: {
  active: TabName;
  onChange: (t: TabName) => void;
}) {
  return (
    <View style={styles.bar}>
      {TABS.map((t) => (
        <Pressable
          key={t.name}
          style={styles.tab}
          onPress={() => onChange(t.name)}
        >
          <Text
            style={[styles.label, active === t.name && styles.labelActive]}
          >
            {t.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.card,
    paddingBottom: 20,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
  },
  label: {
    color: colors.textDim,
    fontSize: 14,
    fontWeight: "600",
  },
  labelActive: {
    color: colors.accent,
  },
});
