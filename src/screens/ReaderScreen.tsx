// Lecture d'une chronique ou relecture d'une mission terminée : sur-titre, ornement, titre en serif, paragraphes.
// Une chronique est notée « vue » à l'ouverture (la pastille « Nouveau » disparaît).
// Une mission se relit d'un trait : introduction, ornement, choix fait s'il y en a un, texte de réussite.
// Fermer la lecture ne ferme qu'elle : on retrouve l'écran d'où elle a été ouverte, tel quel.
import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";

import { AppHeader, AppText, Button, EmptyState, ScreenFrame } from "../components";
import { content } from "../data";
import { useNavActions } from "../nav";
import { playSound } from "../services/gameSound";
import { markChronicleSeen, useGame } from "../state/store";
import { border, color, size, space } from "../theme";
import { readerView } from "./shared";
import { chapterReading } from "./storyView";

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

/** Texte fixe, jamais réordonné : l'indice du paragraphe est une clé stable. */
function Paragraphs({ paragraphs }: { paragraphs: string[] }): React.JSX.Element {
  return (
    <View style={styles.body}>
      {paragraphs.map((paragraph, index) => (
        <AppText key={index} variant="reading">
          {paragraph}
        </AppText>
      ))}
    </View>
  );
}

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
      {chronicle !== null && <Paragraphs paragraphs={chronicle.paragraphs} />}
      {chronicle === null && chapter !== null && (
        <>
          {chapter.intro.length > 0 && (
            <>
              <Paragraphs paragraphs={chapter.intro} />
              <Ornament />
            </>
          )}
          <View style={styles.outcome}>
            {chapter.choice !== undefined && (
              <AppText variant="caption" color={color.copper300} align="center" style={styles.choice}>
                {chapter.choice}
              </AppText>
            )}
            <Paragraphs paragraphs={chapter.outcome} />
          </View>
        </>
      )}
      <Ornament />
      <Button label="Fermer" variant="secondary" onPress={close} style={styles.close} testID="reader-close" />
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
  outcome: { marginTop: space.s24 },
  choice: { marginBottom: space.s16 },
  close: { marginTop: space.s24 },
});
