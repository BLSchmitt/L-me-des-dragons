// Lecture d'une chronique : sur-titre de catégorie, ornement, titre en serif, paragraphes.
// La chronique est notée « vue » à l'ouverture (la pastille « Nouveau » disparaît).
// La relecture d'un chapitre (route `reader` avec `missionId`) arrive avec le récit, au Jalon 2 :
// d'ici là, cette route affiche « Contenu introuvable ».
import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";

import { AppHeader, AppText, Button, EmptyState, ScreenFrame } from "../components";
import { content } from "../data";
import { isChronicleRevealed, lookup, splitParagraphs } from "../game/engine";
import { useNavActions } from "../nav";
import { markChronicleSeen, useGame } from "../state/store";
import { border, color, size, space } from "../theme";
import { CHRONICLE_CATEGORY_LABELS } from "./shared";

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

  const chronicle = lookup(content.chronicles, chronicleId);
  // Une chronique verrouillée ne se lit pas, même si une route la désigne.
  const readable = chronicle !== undefined && isChronicleRevealed(content, game, chronicle.id);
  const readableId = readable ? chronicle.id : undefined;

  useEffect(() => {
    if (readableId !== undefined) markChronicleSeen(readableId);
  }, [readableId]);

  if (!readable) {
    return (
      <ScreenFrame header={<AppHeader title="Lecture" onBack={pop} />}>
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
      header={<AppHeader overline={`Chronique · ${CHRONICLE_CATEGORY_LABELS[chronicle.category]}`} onBack={pop} />}
      padded={false}
      showsScrollIndicator
      contentStyle={styles.page}
    >
      <Ornament />
      <AppText variant="readingTitle" align="center" accessibilityRole="header" style={styles.title}>
        {chronicle.title}
      </AppText>
      <View style={styles.body}>
        {splitParagraphs(chronicle.text).map((paragraph, index) => (
          // Texte fixe, jamais réordonné : l'indice du paragraphe est une clé stable.
          <AppText key={index} variant="reading">
            {paragraph}
          </AppText>
        ))}
      </View>
      <Ornament />
      <Button label="Fermer" variant="secondary" onPress={pop} style={styles.close} />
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
