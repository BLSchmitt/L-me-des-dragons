// Lecture d'une chronique ou relecture d'une mission terminée : sur-titre, ornement, titre en serif, paragraphes.
// Une chronique est notée « vue » à l'ouverture (la pastille « Nouveau » disparaît).
// Une mission se relit d'un trait : introduction, choix fait s'il y en a un, texte de réussite.
// Fermer la lecture ne ferme qu'elle : on retrouve l'écran d'où elle a été ouverte, tel quel.
import React, { useEffect } from "react";
import { StyleSheet } from "react-native";

import { AppHeader, AppText, Button, Card, EmptyState, ScreenFrame } from "../components";
import { Ornament, Paragraphs } from "../components/Reading";
import { content } from "../data";
import { useNavActions } from "../nav";
import { playSound } from "../services/gameSound";
import { markChronicleSeen, useGame } from "../state/store";
import { color, size, space } from "../theme";
import { readerView } from "./shared";
import { chapterReading } from "./storyView";

export interface ReaderScreenProps {
  /** Chronique à lire. */
  chronicleId?: string;
  /** Mission terminée à relire. */
  missionId?: string;
}

export function ReaderScreen({ chronicleId, missionId }: ReaderScreenProps): React.JSX.Element {
  const game = useGame();
  const { pop } = useNavActions();
  const close = (): void => {
    playSound("back");
    pop();
  };

  // null : identifiant inconnu, chronique encore verrouillée ou mission pas encore réussie (rien ne se lit
  // en avance, même désigné par une route).
  const chronicle = readerView(content, game, chronicleId);
  const chapter = chapterReading(content, game, missionId);
  const view = chronicle ?? chapter;
  const readableId = chronicle?.id;

  useEffect(() => playSound("page"), []);

  // Marquée « vue » dès l'ouverture : la pastille « Nouveau » et le point de l'onglet disparaissent.
  useEffect(() => {
    if (readableId !== undefined) markChronicleSeen(readableId);
  }, [readableId]);

  if (view === null) {
    return (
      <ScreenFrame header={<AppHeader title="Lecture" onBack={close} />} testID="reader-missing">
        <EmptyState
          icon="alert"
          title="Contenu introuvable"
          text="Cet élément n'existe plus."
          actionLabel="Retour"
          onAction={close}
        />
      </ScreenFrame>
    );
  }

  return (
    <ScreenFrame
      header={<AppHeader overline={view.overline} onBack={close} />}
      padded={false}
      showsScrollIndicator
      contentStyle={styles.page}
      testID="reader-screen"
    >
      <Ornament />
      <AppText variant="readingTitle" align="center" accessibilityRole="header" style={styles.title}>
        {view.title}
      </AppText>
      {chronicle !== null && (
        <Card style={styles.sheet}>
          <Paragraphs paragraphs={chronicle.paragraphs} />
        </Card>
      )}
      {chronicle === null && chapter !== null && (
        <>
          {chapter.intro.length > 0 && (
            <Card style={styles.sheet}>
              <Paragraphs paragraphs={chapter.intro} />
            </Card>
          )}
          {chapter.choice !== undefined && (
            <AppText variant="smallStrong" color={color.brass300} align="center">
              {chapter.choice}
            </AppText>
          )}
          {chapter.outcome.length > 0 && (
            <Card style={styles.sheet}>
              <Paragraphs paragraphs={chapter.outcome} />
            </Card>
          )}
        </>
      )}
      <Ornament />
      <Button label="Fermer" variant="secondary" onPress={close} testID="reader-close" />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: size.readingMargin, paddingTop: space.s16, gap: space.s16 },
  title: { marginVertical: space.s4 },
  // Le texte garde la marge de lecture ; la feuille, elle, déborde un peu.
  sheet: { marginHorizontal: -space.s16, paddingVertical: space.s20 },
});
