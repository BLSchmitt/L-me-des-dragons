// Lecture d'une chronique : sur-titre de catégorie, ornement, titre en serif, paragraphes.
// La chronique est notée « vue » à l'ouverture (la pastille « Nouveau » disparaît).
// La relecture d'un chapitre (route `reader` avec `missionId`) arrive avec le récit, au Jalon 2 :
// d'ici là, cette route affiche « Contenu introuvable ».
import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";

import { AppHeader, AppText, Button, EmptyState, ScreenFrame } from "../components";
import { content } from "../data";
import { useNavActions } from "../nav";
import { markChronicleSeen, useGame } from "../state/store";
import { border, color, size, space } from "../theme";
import { readerView } from "./shared";

/** Deux filets et un losange cuivre. Décoratif. */
function Ornament(): React.JSX.Element {
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={styles.ornament}
    >
      <View style={styles.rule} />
      <View style={styles.diamond} />
      <View style={styles.rule} />
    </View>
  );
}

export interface ReaderScreenProps {
  /** Chronique à lire. */
  chronicleId?: string;
  /** Chapitre à relire (Jalon 2). */
  missionId?: string;
}

export function ReaderScreen({ chronicleId }: ReaderScreenProps): React.JSX.Element {
  const game = useGame();
  const { pop } = useNavActions();

  // null : identifiant inconnu, ou chronique encore verrouillée (elle ne se lit pas, même désignée par une route).
  const view = readerView(content, game, chronicleId);
  const readableId = view?.id;

  // Marquée « vue » dès l'ouverture : la pastille « Nouveau » et le point de l'onglet disparaissent.
  useEffect(() => {
    if (readableId !== undefined) markChronicleSeen(readableId);
  }, [readableId]);

  if (view === null) {
    return (
      <ScreenFrame header={<AppHeader title="Lecture" onBack={pop} />} testID="reader-missing">
        <EmptyState
          icon="alert"
          title="Contenu introuvable"
          text="Cet élément n'existe plus."
          actionLabel="Retour"
          onAction={pop}
        />
      </ScreenFrame>
    );
  }

  return (
    <ScreenFrame
      header={<AppHeader overline={view.overline} onBack={pop} />}
      padded={false}
      showsScrollIndicator
      contentStyle={styles.page}
      testID="reader-screen"
    >
      <Ornament />
      <AppText variant="readingTitle" align="center" accessibilityRole="header" style={styles.title}>
        {view.title}
      </AppText>
      <View style={styles.body}>
        {view.paragraphs.map((paragraph, index) => (
          // Texte fixe, jamais réordonné : l'indice du paragraphe est une clé stable.
          <AppText key={index} variant="reading">
            {paragraph}
          </AppText>
        ))}
      </View>
      <Ornament />
      <Button label="Fermer" variant="secondary" onPress={pop} style={styles.close} testID="reader-close" />
    </ScreenFrame>
  );
}

const DIAMOND = space.s8;

const styles = StyleSheet.create({
  page: { paddingHorizontal: size.readingMargin, paddingTop: space.s16 },
  ornament: { flexDirection: "row", alignItems: "center", gap: space.s12 },
  rule: { flex: 1, height: border.thin, backgroundColor: color.ink600 },
  diamond: {
    width: DIAMOND,
    height: DIAMOND,
    backgroundColor: color.copper500,
    transform: [{ rotate: "45deg" }],
  },
  title: { marginTop: space.s20, marginBottom: space.s24 },
  body: { gap: space.s12, marginBottom: space.s32 },
  close: { marginTop: space.s24 },
});
