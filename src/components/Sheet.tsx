import React from "react";
import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSheetBack } from "../nav/NavContext";
import { playSound } from "../services/gameSound";
import { border, color, radius, size, space } from "../theme";
import { AppText } from "./AppText";
import { IconButton } from "./IconButton";
import { useReduceMotion } from "./useReduceMotion";

export interface SheetProps {
  visible: boolean;
  /** Appui hors de la feuille, croix, ou Retour (téléphone, navigateur) : la feuille joue elle-même son bruit. */
  onClose: () => void;
  title: string;
  /** Ligne sous le titre. */
  subtitle?: string;
  /** Couleur du liseré et du titre (rareté d'un coffre, accent d'un héros). Défaut : laiton. */
  tone?: string;
  /** Boutons, sous le contenu. */
  footer?: ReactNode;
  children?: ReactNode;
  testID?: string;
}

/**
 * Feuille de détail : ce que l'écran ne dit pas d'emblée s'ouvre ici, d'un appui, et se referme de même.
 * Le contenu ne défile que s'il dépasse les trois quarts de l'écran (texte agrandi, long récit).
 */
export function Sheet({ visible, onClose, title, subtitle, tone = color.brass300, footer, children, testID }: SheetProps): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  // Fermée par le joueur ; un bouton du pied qui la referme a déjà son propre bruit.
  const dismiss = (): void => {
    playSound("back");
    onClose();
  };
  useSheetBack(visible, onClose);
  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType={reduceMotion ? "none" : "fade"}
      onRequestClose={dismiss}
    >
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} accessibilityRole="button" accessibilityLabel="Fermer" />
        <View
          accessibilityViewIsModal
          testID={testID}
          style={[styles.sheet, { borderTopColor: tone, paddingBottom: space.s16 + insets.bottom }]}
        >
          <View style={styles.head}>
            <View style={styles.fill}>
              <AppText variant="h2" color={tone} accessibilityRole="header">
                {title}
              </AppText>
              {subtitle !== undefined && (
                <AppText variant="caption" color={color.parch300}>
                  {subtitle}
                </AppText>
              )}
            </View>
            <IconButton icon="close" onPress={dismiss} accessibilityLabel="Fermer" />
          </View>
          {children !== undefined && (
            <ScrollView style={styles.scroll} contentContainerStyle={styles.body}>
              {children}
            </ScrollView>
          )}
          {footer !== undefined && footer !== null && footer !== false && <View style={styles.footer}>{footer}</View>}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  root: { flex: 1, justifyContent: "flex-end", backgroundColor: color.scrim },
  sheet: {
    width: "100%",
    maxWidth: 520,
    maxHeight: "85%",
    alignSelf: "center",
    paddingTop: space.s12,
    paddingHorizontal: size.screenMargin,
    backgroundColor: color.ink800,
    borderTopWidth: border.thick,
    borderTopLeftRadius: radius.plate,
    borderTopRightRadius: radius.plate,
  },
  head: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  body: { gap: space.s12, paddingTop: space.s12, paddingBottom: space.s4 },
  footer: { gap: space.s8, marginTop: space.s16 },
});
