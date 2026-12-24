import React from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color, radius, space } from "../theme";
import { AppText } from "./AppText";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";

export interface StatRowProps {
  label: string;
  icon: IconName;
  /** Couleur de la caractéristique : icône et barre. */
  tint: string;
  value: number;
  /** Part de la barre propre au héros, puis part venant de son équipement (0 à 1, l'une après l'autre). */
  share: number;
  gearShare?: number;
  /** Points venant de l'équipement, écrits à côté de la valeur (déjà compris dedans). */
  gear?: number;
  /** Point fort du héros : ligne mise en valeur. */
  best?: boolean;
  /** Libellé lu par le lecteur d'écran (défaut : « Libellé : valeur »). */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

function clamp01(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

/**
 * Une caractéristique : icône, nom, barre, valeur. La barre a deux parts : pleine pour le héros
 * lui-même, claire et cerclée pour ce que son équipement ajoute. Un seul élément lu.
 */
export function StatRow({
  label,
  icon,
  tint,
  value,
  share,
  gearShare = 0,
  gear = 0,
  best = false,
  accessibilityLabel,
  style,
}: StatRowProps): React.JSX.Element {
  const own = clamp01(share);
  const extra = Math.min(1 - own, clamp01(gearShare));
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel ?? `${label}\u00A0: ${value}`}
      style={[styles.row, best && { borderColor: tint, backgroundColor: color.ink800 }, style]}
    >
      <Icon name={icon} size={18} color={tint} />
      <AppText variant={best ? "smallStrong" : "small"} color={best ? color.parch100 : color.parch300} numberOfLines={1} style={styles.label}>
        {label}
      </AppText>
      <View style={styles.track}>
        <View style={{ width: `${own * 100}%`, backgroundColor: tint }} />
        {extra > 0 && (
          <View style={[styles.gear, { width: `${extra * 100}%`, borderColor: tint }]}>
            <View style={[StyleSheet.absoluteFill, styles.gearWash, { backgroundColor: tint }]} />
          </View>
        )}
      </View>
      <AppText variant="small" color={color.verd300} align="right" numberOfLines={1} style={styles.gearValue}>
        {gear !== 0 ? (gear > 0 ? `+${gear}` : `\u2212${-gear}`) : ""}
      </AppText>
      <AppText variant="bodyStrong" color={best ? tint : color.parch100} align="right" numberOfLines={1} style={styles.value}>
        {value}
      </AppText>
    </View>
  );
}

export interface StatMark {
  icon: IconName;
  tint: string;
  /** « +3 », « −1 », « 12 ». */
  text: string;
  /** Couleur du nombre (défaut : `parch100`). */
  textColor?: string;
}

export interface StatMarksProps {
  marks: readonly StatMark[];
  /** `sm` : sous un jeton. `md` : dans une feuille ou une ligne. Défaut : `md`. */
  size?: "sm" | "md";
  /** Lu par le lecteur d'écran ; absent, c'est le parent qui porte le libellé. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Suite de points de caractéristiques, en signes : icône et nombre, sans un mot. */
export function StatMarks({ marks, size = "md", accessibilityLabel, style }: StatMarksProps): React.JSX.Element | null {
  if (marks.length === 0) return null;
  const small = size === "sm";
  return (
    <View accessible={accessibilityLabel !== undefined} accessibilityLabel={accessibilityLabel} style={[styles.marks, !small && styles.marksWide, style]}>
      {marks.map((mark, index) => (
        <View key={index} style={styles.mark}>
          <Icon name={mark.icon} size={small ? 12 : 18} color={mark.tint} />
          <AppText variant={small ? "smallStrong" : "bodyStrong"} color={mark.textColor ?? color.parch100} style={styles.markText}>
            {mark.text}
          </AppText>
        </View>
      ))}
    </View>
  );
}

export interface StatDisc {
  label: string;
  icon: IconName;
  color: string;
  value: number;
  /** Part apportée par le choix en cours : la valeur s'allume. */
  bonus?: number;
  best?: boolean;
}

/** Les caractéristiques en ronds, sur une ligne : la valeur dans le cercle, l'icône et le nom dessous. */
export function StatDiscs({ discs, accessibilityLabel, style }: { discs: readonly StatDisc[]; accessibilityLabel: string; style?: StyleProp<ViewStyle> }): React.JSX.Element {
  return (
    <View accessible accessibilityLabel={accessibilityLabel} style={[styles.discs, style]}>
      {discs.map((disc) => {
        const raised = (disc.bonus ?? 0) > 0;
        return (
          <View key={disc.label} style={styles.discColumn}>
            <View style={[styles.disc, { borderColor: disc.color }, disc.best && styles.discBest, raised && styles.discRaised]}>
              <AppText variant="stat" color={raised ? color.verd300 : disc.best ? disc.color : color.parch100} maxFontSizeMultiplier={1.15}>
                {disc.value}
              </AppText>
            </View>
            <View style={styles.discName}>
              <Icon name={disc.icon} size={14} color={disc.color} />
              <AppText variant="small" color={color.parch300} numberOfLines={1} style={styles.markText}>
                {disc.label}
              </AppText>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  discs: { flexDirection: "row", justifyContent: "space-evenly" },
  discColumn: { minWidth: 68, alignItems: "center", gap: space.s4 },
  disc: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: border.medium,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: color.ink800,
  },
  discBest: { borderWidth: 3 },
  discRaised: { backgroundColor: color.tintVerd },
  discName: { flexDirection: "row", alignItems: "center", gap: 3 },
  row: {
    minHeight: 26,
    flexDirection: "row",
    alignItems: "center",
    gap: space.s4,
    paddingHorizontal: space.s4,
    borderRadius: radius.badge,
    borderWidth: border.thin,
    borderColor: color.transparent,
  },
  label: { width: 50, includeFontPadding: false },
  track: { flex: 1, height: 8, flexDirection: "row", borderRadius: radius.bar, backgroundColor: color.ink700, overflow: "hidden" },
  gear: { borderWidth: border.thin, overflow: "hidden" },
  gearWash: { opacity: 0.4 },
  gearValue: { width: 24, includeFontPadding: false, fontVariant: ["tabular-nums"] },
  value: { width: 26, includeFontPadding: false, fontVariant: ["tabular-nums"] },
  marks: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", columnGap: 6 },
  marksWide: { columnGap: space.s12, rowGap: space.s4 },
  mark: { flexDirection: "row", alignItems: "center", gap: 2 },
  markText: { includeFontPadding: false, fontVariant: ["tabular-nums"] },
});
