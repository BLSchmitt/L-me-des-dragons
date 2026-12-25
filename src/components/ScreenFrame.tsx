import React from "react";
import type { ComponentRef, ReactNode, Ref } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { border, color, size, space } from "../theme";
import { useDragActive } from "./DragBoard";
import { ToastHost } from "./Toast";

/** Instance du `ScrollView` du cadre : `useRef<ScreenScrollRef>(null)`, puis `ref.current?.scrollTo({ y: 0 })`. */
export type ScreenScrollRef = ComponentRef<typeof ScrollView>;

export interface ScreenFrameProps {
  children: ReactNode;
  /** En-tête fixe (`AppHeader`), sous la barre d'état. */
  header?: ReactNode;
  /**
   * Pied fixe : résumé + bouton principal. Le cadre fournit le fond `bar`, le filet de laiton,
   * les marges et la marge basse du système ; n'y passer que le contenu.
   */
  footer?: ReactNode;
  /** Barre du bas qui gère elle-même la marge basse du système : `<TabBar />`. */
  bottomBar?: ReactNode;
  /** Contenu défilant (défaut : vrai). Faux : le contenu occupe la hauteur restante. */
  scroll?: boolean;
  /** Marges latérales d'écran de 16 dp (défaut : vrai). Faux pour un contenu bord à bord. */
  padded?: boolean;
  /** Réserver la barre d'état (défaut : vrai). */
  topInset?: boolean;
  /**
   * Réserver la barre système du bas quand il n'y a ni `footer` ni `bottomBar` (défaut : vrai).
   * Faux si une barre d'onglets est dessinée sous le cadre par le parent.
   */
  bottomInset?: boolean;
  /**
   * Barre de défilement visible et permanente quand le contenu dépasse l'écran
   * (défaut : faux ; vrai sur les écrans de lecture).
   */
  showsScrollIndicator?: boolean;
  /** Accès au `ScrollView` (remonter en haut quand l'onglet actif est rechoisi). */
  scrollRef?: Ref<ScreenScrollRef>;
  /** Afficher les toasts de `useToast()` au-dessus du pied (défaut : vrai). */
  toast?: boolean;
  /** Style de la colonne de contenu (largeur max. 560 dp, centrée). */
  contentStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Cadre d'écran : marges système lues par `useSafeAreaInsets` (aucune valeur en dur ;
 * `SafeAreaProvider` est posé par App.tsx), en-tête et pied fixes facultatifs, contenu
 * défilant ou non, colonne centrée de 560 dp au plus, toasts.
 * Il est transparent : derrière lui, `Backdrop` est posé une seule fois par App.tsx, sous tous les écrans.
 */
export function ScreenFrame({
  children,
  header,
  footer,
  bottomBar,
  scroll = true,
  padded = true,
  topInset = true,
  bottomInset = true,
  showsScrollIndicator = false,
  scrollRef,
  toast = true,
  contentStyle,
  testID,
}: ScreenFrameProps): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const dragActive = useDragActive();
  const hasFooter = footer !== undefined && footer !== null && footer !== false;
  const hasBottomBar = bottomBar !== undefined && bottomBar !== null && bottomBar !== false;
  // Sans pied ni barre, c'est le contenu qui laisse la place de la barre système.
  const ownBottomInset = !hasFooter && !hasBottomBar && bottomInset ? insets.bottom : 0;
  const side = { paddingLeft: insets.left, paddingRight: insets.right };

  return (
    <View testID={testID} style={[styles.root, { paddingTop: topInset ? insets.top : 0 }]}>
      <View style={[styles.fill, side]}>
        {header}
        <View style={styles.fill}>
          {scroll ? (
            <ScrollView
              ref={scrollRef}
              style={styles.fill}
              contentContainerStyle={[styles.scrollContent, { paddingBottom: space.s24 + ownBottomInset }]}
              showsVerticalScrollIndicator={showsScrollIndicator}
              // Android : la barre ne s'efface pas après le défilement (écrans de lecture).
              persistentScrollbar={showsScrollIndicator}
              keyboardShouldPersistTaps="handled"
              // Dans un `DragBoard` : le contenu ne défile pas pendant qu'un élément est porté.
              scrollEnabled={!dragActive}
            >
              <View style={[styles.column, padded && styles.padded, contentStyle]}>{children}</View>
            </ScrollView>
          ) : (
            <View style={[styles.fill, { paddingBottom: ownBottomInset }]}>
              <View style={[styles.column, styles.fill, padded && styles.padded, contentStyle]}>{children}</View>
            </View>
          )}
          {toast && <ToastHost bottomOffset={space.s12 + ownBottomInset} />}
        </View>
      </View>
      {hasFooter && (
        <View
          style={[
            styles.footer,
            {
              paddingBottom: space.s12 + insets.bottom,
              paddingLeft: size.screenMargin + insets.left,
              paddingRight: size.screenMargin + insets.right,
            },
          ]}
        >
          <View style={styles.footerColumn}>{footer}</View>
        </View>
      )}
      {hasBottomBar && bottomBar}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  fill: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  column: { width: "100%", maxWidth: size.contentMaxWidth, alignSelf: "center" },
  padded: { paddingHorizontal: size.screenMargin },
  footer: {
    backgroundColor: color.bar,
    borderTopWidth: border.thin,
    borderTopColor: color.brass700,
    paddingTop: space.s12,
  },
  footerColumn: { width: "100%", maxWidth: size.contentMaxWidth, alignSelf: "center", gap: space.s8 },
});
