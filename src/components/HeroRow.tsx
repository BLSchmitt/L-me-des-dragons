import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, chanceBand, color, radius, size, space } from "../theme";
import type { ChanceBand } from "../theme";
import { AppText } from "./AppText";
import { HeroAvatar } from "./HeroAvatar";

export interface HeroRowProps {
  heroId: string;
  name: string;
  /** Ligne secondaire déjà mise en forme (« Niv. 1 · Puissance 15 »). */
  detail?: string;
  /** Légende ou statut (« Objet déjà obtenu », « En mission · retour dans 0:24 »). */
  note?: string;
  /**
   * Chance de réussite en pour cent, déjà arrondie (83). `null` : « — » (aucune approche
   * choisie). Absente : rien à droite.
   */
  chancePercent?: number | null;
  /** Bande calculée par l'écran : Favorable ≥ 70 %, Incertain 45–69 %, Périlleux < 45 %. */
  band?: ChanceBand;
  selected?: boolean;
  /**
   * Absent : ligne non sélectionnable (héros imposé d'un chapitre). Si elle est `selected`, elle garde
   * l'aspect et l'état « coché » d'une ligne choisie, pour l'œil comme pour le lecteur d'écran.
   */
  onPress?: () => void;
  /** Ligne désactivée (héros occupé). */
  disabled?: boolean;
  /** Voile et pastille horloge sur l'avatar. */
  busy?: boolean;
  /** Libellé lu par le lecteur d'écran (défaut : composé des champs ci-dessus). */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

function spokenLabel(props: HeroRowProps): string {
  const parts: string[] = [props.name];
  if (props.detail !== undefined) parts.push(props.detail);
  if (typeof props.chancePercent === "number") {
    parts.push(`${props.chancePercent}\u00A0% de réussite`);
    if (props.band !== undefined) parts.push(chanceBand[props.band].label);
  }
  if (props.note !== undefined) parts.push(props.note);
  return parts.join(", ");
}

/** Ligne de héros de « Qui envoyer ? » : avatar, nom, chance chiffrée et bande. Dans un `ChoiceGroup`. */
export function HeroRow(props: HeroRowProps): React.JSX.Element {
  const {
    heroId,
    name,
    detail,
    note,
    chancePercent,
    band,
    selected = false,
    onPress,
    disabled = false,
    busy = false,
    accessibilityLabel,
    style,
    testID,
  } = props;
  const label = accessibilityLabel ?? spokenLabel(props);
  const bandLook = band !== undefined ? chanceBand[band] : undefined;

  const content = (
    <>
      <HeroAvatar heroId={heroId} name={name} size={44} busy={busy} checked={selected} decorative />
      <View style={styles.texts}>
        <AppText variant="bodyStrong" color={disabled ? color.parch500 : color.parch100}>
          {name}
        </AppText>
        {detail !== undefined && (
          <AppText variant="caption" color={disabled ? color.parch500 : color.parch300}>
            {detail}
          </AppText>
        )}
        {note !== undefined && (
          <AppText variant="caption" color={color.parch300}>
            {note}
          </AppText>
        )}
      </View>
      {chancePercent !== undefined && (
        <View style={styles.chance}>
          <AppText variant="stat" color={chancePercent === null ? color.parch300 : (bandLook?.color ?? color.parch100)}>
            {chancePercent === null ? "—" : `${chancePercent}\u00A0%`}
          </AppText>
          {chancePercent !== null && bandLook !== undefined && (
            <AppText variant="small" color={bandLook.color}>
              {bandLook.label}
            </AppText>
          )}
        </View>
      )}
    </>
  );

  if (onPress === undefined) {
    return (
      <View
        accessible
        accessibilityRole={selected ? "radio" : undefined}
        accessibilityLabel={label}
        accessibilityState={selected ? { checked: true } : undefined}
        testID={testID}
        style={[styles.row, selected && styles.rowSelected, style]}
      >
        {content}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected, disabled }}
      android_ripple={disabled ? undefined : { color: color.ripple }}
      testID={testID}
      style={[styles.row, selected && styles.rowSelected, style]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: size.heroRow,
    borderRadius: radius.card,
    borderWidth: border.thick,
    borderColor: color.ink600,
    backgroundColor: color.ink800,
    paddingHorizontal: space.s12,
    paddingVertical: space.s8,
    flexDirection: "row",
    alignItems: "center",
    gap: space.s12,
    overflow: "hidden",
  },
  rowSelected: { backgroundColor: color.tintBrass, borderColor: color.brass500 },
  texts: { flex: 1 },
  chance: { alignItems: "flex-end", flexShrink: 0 },
});
