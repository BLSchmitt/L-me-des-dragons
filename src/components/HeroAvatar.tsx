import React from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color, heroPalette, typography } from "../theme";
import { AppText } from "./AppText";
import { Emblem, Icon, isEmblemName } from "./Icon";

export type HeroAvatarSize = 40 | 44 | 56 | 72 | 96 | 120 | 152;

export interface HeroAvatarProps {
  /** Identifiant du héros (`pierre`, `chamane`, `prince`) : choisit l'accent et l'emblème. */
  heroId: string;
  /** Nom affichable : libellé d'accessibilité, et initiale de repli si le héros n'a pas d'emblème. */
  name: string;
  /** Diamètre en dp (défaut : 44). */
  size?: HeroAvatarSize;
  /** Héros en mission : voile + pastille horloge. */
  busy?: boolean;
  /** Héros sélectionné : pastille coche (laiton). Prioritaire sur `busy`. */
  checked?: boolean;
  /** Avatar atténué (carte « À venir »). */
  dimmed?: boolean;
  /** Personnage pas encore jouable : gris, avec une pastille cadenas. */
  locked?: boolean;
  /** À mettre quand le parent porte déjà un libellé composé : l'avatar n'est plus lu à part. */
  decorative?: boolean;
  style?: StyleProp<ViewStyle>;
}

const EMBLEM_RATIO = 0.56;
const PIP = 18;

/** Avatar d'un héros : disque teinté, anneau à son accent, emblème. Aucun portrait. */
export function HeroAvatar({
  heroId,
  name,
  size = 44,
  busy = false,
  checked = false,
  dimmed = false,
  locked = false,
  decorative = false,
  style,
}: HeroAvatarProps): React.JSX.Element {
  const palette = locked ? { accent: color.disabled, tint: color.ink800 } : heroPalette(heroId);
  const emblemSize = Math.round(size * EMBLEM_RATIO);
  const veiled = busy && !checked;
  return (
    <View
      accessible={!decorative}
      accessibilityRole={decorative ? undefined : "image"}
      accessibilityLabel={decorative ? undefined : name}
      importantForAccessibility={decorative ? "no-hide-descendants" : "yes"}
      style={[{ width: size, height: size }, dimmed && styles.dimmed, style]}
    >
      <View
        style={[
          styles.disc,
          { width: size, height: size, borderRadius: size / 2, backgroundColor: palette.tint, borderColor: palette.accent },
        ]}
      >
        {isEmblemName(heroId) ? (
          <Emblem name={heroId} size={emblemSize} color={palette.accent} />
        ) : (
          <AppText
            color={palette.accent}
            maxFontSizeMultiplier={1}
            style={[typography.h2, { fontSize: Math.round(size * 0.45), lineHeight: Math.round(size * 0.6) }]}
          >
            {name.trim().charAt(0).toUpperCase()}
          </AppText>
        )}
        {veiled && <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.veil]} />}
      </View>
      {locked ? (
        <View style={[styles.pip, styles.pipBusy]}>
          <Icon name="lock" size={12} color={color.parch300} />
        </View>
      ) : checked ? (
        <View style={[styles.pip, styles.pipChecked]}>
          <Icon name="check" size={12} color={color.ink900} />
        </View>
      ) : busy ? (
        <View style={[styles.pip, styles.pipBusy]}>
          <Icon name="clock" size={12} color={color.brass300} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  disc: {
    borderWidth: border.thick,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  veil: { backgroundColor: color.veil },
  dimmed: { opacity: 0.45 },
  pip: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: PIP,
    height: PIP,
    borderRadius: PIP / 2,
    borderWidth: border.thin,
    alignItems: "center",
    justifyContent: "center",
  },
  pipBusy: { backgroundColor: color.ink950, borderColor: color.ink600 },
  pipChecked: { backgroundColor: color.brass500, borderColor: color.ink900 },
});
