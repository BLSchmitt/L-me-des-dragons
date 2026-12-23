// Onglet Histoire (Jalon 1) : le bloc « Chroniques », groupé par catégorie, avec compteur n / total.
// Dans un groupe, les chroniques révélées d'abord ; une chronique verrouillée ne montre jamais son titre
// (« ??? » + indice) ; une chronique révélée et jamais ouverte porte la pastille « Nouveau ».
// Tout est dérivé du contenu et de l'état. Pas de récit, pas de segments, pas de cartes « À venir ».
import React from "react";
import type { Ref } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppHeader, AppText, Badge, Card, EmptyState, Icon, ScreenFrame, SectionHeader } from "../components";
import type { ScreenScrollRef } from "../components";
import { content } from "../data";
import { useNavActions } from "../nav";
import { useGame, usePrefs } from "../state/store";
import { border, color, size, space } from "../theme";
import { NEW_BADGE_LABEL, STORY_EMPTY_TEXT, chronicleList, storySubtitle } from "./shared";
import type { ChronicleRow } from "./shared";

// Les lignes (titre ou « ??? », première ligne ou indice, pastille, libellé lu) sont calculées par
// `chronicleList` (./shared, pur et testé) : ce fichier ne fait que les dessiner.

interface RowProps {
  row: ChronicleRow;
  divider: boolean;
}

function RevealedRow({ row, divider, onOpen }: RowProps & { onOpen: (chronicleId: string) => void }): React.JSX.Element {
  return (
    <Pressable
      onPress={() => onOpen(row.id)}
      accessibilityRole="button"
      accessibilityLabel={row.spoken}
      accessibilityHint="Ouvre la chronique"
      android_ripple={{ color: color.ripple }}
      testID={`chronicle-${row.id}`}
      style={[styles.row, divider && styles.divider]}
    >
      <View style={styles.rowTexts}>
        {row.isNew && <Badge tone="copper" variant="solid" label={NEW_BADGE_LABEL} />}
        <AppText variant="bodyStrong">{row.title}</AppText>
        {row.detail !== undefined && (
          <AppText variant="caption" color={color.parch300} numberOfLines={1}>
            {row.detail}
          </AppText>
        )}
      </View>
      <Icon name="back" flip size={size.iconSmall} color={color.parch500} />
    </Pressable>
  );
}

/** Chronique verrouillée : cadenas, « ??? », indice. Jamais le titre ; pas d'appui. */
function LockedRow({ row, divider }: RowProps): React.JSX.Element {
  return (
    <View
      accessible
      accessibilityLabel={row.spoken}
      testID={`chronicle-locked-${row.id}`}
      style={[styles.row, styles.rowStatic, divider && styles.divider]}
    >
      <Icon name="lock" size={size.iconSmall} color={color.parch500} />
      <View style={styles.rowTexts}>
        <AppText variant="bodyStrong" color={color.parch500}>
          {row.title}
        </AppText>
        {row.detail !== undefined && (
          <AppText variant="caption" color={color.parch500}>
            {row.detail}
          </AppText>
        )}
      </View>
    </View>
  );
}

export interface StoryScreenProps {
  /** Accès au défilement (l'application le remonte quand l'onglet actif est rechoisi). */
  scrollRef?: Ref<ScreenScrollRef>;
}

export function StoryScreen({ scrollRef }: StoryScreenProps): React.JSX.Element {
  const game = useGame();
  const prefs = usePrefs();
  const { push } = useNavActions();

  const list = chronicleList(content, game, prefs.seenChronicleIds);
  const open = (chronicleId: string): void => push({ name: "reader", chronicleId });

  return (
    <ScreenFrame
      scrollRef={scrollRef}
      bottomInset={false}
      header={<AppHeader large title="Histoire" subtitle={storySubtitle(content)} />}
      testID="story-screen"
    >
      {list.total === 0 ? (
        <EmptyState
          icon="story"
          title="Rien à lire pour l'instant"
          text="Les chroniques de l'aventure s'ajouteront ici."
          style={styles.empty}
        />
      ) : (
        <>
          <SectionHeader title="Chroniques" count={list.counter} accessibilityLabel={list.spokenCounter} />
          {list.revealedCount === 0 && (
            <AppText variant="caption" color={color.parch300} style={styles.note}>
              {STORY_EMPTY_TEXT}
            </AppText>
          )}
          <View style={styles.groups}>
            {list.groups.map((group) => (
              <View key={group.category}>
                <AppText
                  variant="overline"
                  color={color.copper300}
                  accessibilityRole="header"
                  accessibilityLabel={group.spokenHeading}
                  style={styles.groupTitle}
                >
                  {group.heading}
                </AppText>
                <Card style={styles.groupCard}>
                  {group.rows.map((row, index) =>
                    row.revealed ? (
                      <RevealedRow key={row.id} row={row} divider={index > 0} onOpen={open} />
                    ) : (
                      <LockedRow key={row.id} row={row} divider={index > 0} />
                    ),
                  )}
                </Card>
              </View>
            ))}
          </View>
        </>
      )}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  empty: { paddingTop: space.s40 },
  note: { marginBottom: space.s12 },
  groups: { gap: space.s16 },
  groupTitle: { marginBottom: space.s8 },
  // Les lignes vont d'un bord à l'autre de la carte : l'onde d'appui et les filets aussi.
  groupCard: { padding: 0 },
  row: {
    minHeight: size.listRow,
    paddingHorizontal: space.s16,
    paddingVertical: space.s8,
    flexDirection: "row",
    alignItems: "center",
    gap: space.s12,
  },
  rowStatic: { minHeight: size.listRowStatic },
  rowTexts: { flex: 1, gap: space.s4 },
  divider: { borderTopWidth: border.thin, borderTopColor: color.ink600 },
});
