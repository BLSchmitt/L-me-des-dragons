import React from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color, radius, space } from "../theme";
import { AppText } from "./AppText";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";
import { IconButton } from "./IconButton";
import { TextButton } from "./TextButton";

/** `info` : laiton (information). `error` : rouille (erreur, annoncée comme une alerte). */
export type BannerTone = "info" | "error";

export interface BannerProps {
  title: string;
  text?: string;
  tone?: BannerTone;
  /** Pictogramme (défaut : cloche pour `info`, triangle d'alerte pour `error`). */
  icon?: IconName;
  /** Action en texte ; affichée seulement avec `onAction`. */
  actionLabel?: string;
  onAction?: () => void;
  /** Affiche une croix de fermeture. */
  onClose?: () => void;
  /** Libellé d'accessibilité de la croix (défaut : « Fermer »). */
  closeLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const LOOK: Record<BannerTone, { background: string; borderColor: string; accent: string; icon: IconName }> = {
  info: { background: color.tintBrass, borderColor: color.brass700, accent: color.brass300, icon: "bell" },
  error: { background: color.tintRust, borderColor: color.rust500, accent: color.rust300, icon: "alert" },
};

/** Bannière pleine largeur en tête d'écran (sauvegarde, notifications désactivées). */
export function Banner({
  title,
  text,
  tone = "info",
  icon,
  actionLabel,
  onAction,
  onClose,
  closeLabel = "Fermer",
  style,
  testID,
}: BannerProps): React.JSX.Element {
  const look = LOOK[tone];
  const hasAction = actionLabel !== undefined && onAction !== undefined;
  return (
    <View
      testID={testID}
      style={[
        styles.root,
        { backgroundColor: look.background, borderColor: look.borderColor },
        !hasAction && onClose === undefined && styles.rootPlain,
        style,
      ]}
    >
      <View
        accessible
        accessibilityRole={tone === "error" ? "alert" : undefined}
        accessibilityLabel={text !== undefined ? `${title}. ${text}` : title}
        style={styles.message}
      >
        <Icon name={icon ?? look.icon} size={20} color={look.accent} style={styles.icon} />
        <View style={styles.texts}>
          <AppText variant="bodyStrong">{title}</AppText>
          {text !== undefined && (
            <AppText variant="caption" color={color.parch300}>
              {text}
            </AppText>
          )}
        </View>
      </View>
      {(hasAction || onClose !== undefined) && (
        <View style={styles.actions}>
          {hasAction && <TextButton label={actionLabel} onPress={onAction} />}
          {onClose !== undefined && (
            <IconButton icon="close" onPress={onClose} accessibilityLabel={closeLabel} color={color.parch300} />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    borderRadius: radius.card,
    borderWidth: border.thin,
    paddingLeft: space.s16,
    paddingRight: space.s4,
    paddingVertical: space.s4,
    flexDirection: "row",
    alignItems: "center",
    gap: space.s4,
  },
  rootPlain: { paddingRight: space.s16 },
  message: { flex: 1, flexDirection: "row", gap: space.s12, paddingVertical: space.s8 },
  icon: { marginTop: 1 },
  texts: { flex: 1 },
  actions: { flexDirection: "row", alignItems: "center", flexShrink: 0 },
});
