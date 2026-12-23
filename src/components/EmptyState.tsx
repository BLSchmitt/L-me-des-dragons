import React from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { color, space } from "../theme";
import { AppText } from "./AppText";
import { Button } from "./Button";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";

export interface EmptyStateProps {
  title: string;
  text?: string;
  /** Pictogramme dans le disque (défaut : aucun disque). */
  icon?: IconName;
  /** Bouton secondaire ; affiché seulement avec `onAction`. */
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

const DISC = 64;

/** État vide d'une section ou d'un écran (« Aucune mission en cours », « Contenu introuvable »…). */
export function EmptyState({ title, text, icon, actionLabel, onAction, style }: EmptyStateProps): React.JSX.Element {
  return (
    <View style={[styles.root, style]}>
      {icon !== undefined && (
        <View style={styles.disc}>
          <Icon name={icon} size={36} color={color.parch300} />
        </View>
      )}
      <AppText variant="h3" align="center">
        {title}
      </AppText>
      {text !== undefined && (
        <AppText variant="caption" color={color.parch300} align="center">
          {text}
        </AppText>
      )}
      {actionLabel !== undefined && onAction !== undefined && (
        <Button label={actionLabel} onPress={onAction} variant="secondary" fullWidth={false} style={styles.action} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: "center", paddingVertical: space.s24, paddingHorizontal: space.s16, gap: space.s8 },
  disc: {
    width: DISC,
    height: DISC,
    borderRadius: DISC / 2,
    backgroundColor: color.ink700,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: space.s4,
  },
  action: { alignSelf: "center", marginTop: space.s8 },
});
