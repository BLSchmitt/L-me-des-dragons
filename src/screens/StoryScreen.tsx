// Onglet Histoire : les chroniques, groupées par catégorie, avec compteur n / m. Une chronique
// verrouillée ne montre jamais son titre (« ??? » + indice) ; une chronique révélée et jamais ouverte
// porte la pastille « Nouveau ». Tout est dérivé du contenu et de l'état : aux Fondations la liste
// est vide et l'écran affiche son état vide.
import React from "react";
import type { Ref } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppHeader, AppText, Badge, Card, EmptyState, Icon, ScreenFrame, SectionHeader } from "../components";
import type { ScreenScrollRef } from "../components";
import { content } from "../data";
import { CHRONICLE_CATEGORIES, chroniclesOfCategory, isChronicleRevealed, splitParagraphs } from "../game/engine";
import type { ChronicleDef } from "../game/engine";
import { useNavActions } from "../nav";
import { useGame, usePrefs } from "../state/store";
import { border, color, size, space } from "../theme";
import { CHRONICLE_CATEGORY_LABELS } from "./shared";

interface RevealedRowProps {
  chronicle: ChronicleDef;
  isNew: boolean;
  divider: boolean;
  onOpen: (chronicleId: string) => void;
}

function RevealedRow({ chronicle, isNew, divider, onOpen }: RevealedRowProps): React.JSX.Element {
  const excerpt = splitParagraphs(chronicle.text)[0];
  return (
    <Pressable
      onPress={() => onOpen(chronicle.id)}
      accessibilityRole="button"
      accessibilityLabel={isNew ? `${chronicle.title}, nouveau` : chronicle.title}
      accessibilityHint="Ouvre la chronique"
      android_ripple={{ color: color.ripple }}
      style={[styles.row, divider && styles.divider]}
    >
      <View style={styles.rowTexts}>
        {isNew && <Badge tone="copper" variant="solid" label="Nouveau" />}
        <AppText variant="bodyStrong">{chronicle.title}</AppText>
        {excerpt !== undefined && (
          <AppText variant="caption" color={color.parch300} numberOfLines={1}>
            {excerpt}
          </AppText>
        )}
      </View>
      <Icon name="back" flip size={size.iconSmall} color={color.parch500} />
    </Pressable>
  );
}

function LockedRow({ chronicle, divider }: { chronicle: ChronicleDef; divider: boolean }): React.JSX.Element {
  const hint = chronicle.hint !== undefined && chronicle.hint !== "" ? `Indice\u00A0: ${chronicle.hint}` : undefined;
  return (
    <View
      accessible
      accessibilityLabel={hint !== undefined ? `Chronique verrouillée. ${hint}` : "Chronique verrouillée."}
      style={[styles.row, styles.rowStatic, divider && styles.divider]}
    >
      <Icon name="lock" size={size.iconSmall} color={color.parch500} />
      <View style={styles.rowTexts}>
        <AppText variant="bodyStrong" color={color.parch500}>
          ???
        </AppText>
        {hint !== undefined && (
          <AppText variant="caption" color={color.parch500}>
            {hint}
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

  // Un groupe par catégorie, dans l'ordre du moteur ; dans un groupe, les chroniques révélées d'abord.
  const groups = CHRONICLE_CATEGORIES.map((category) => {
    const all = chroniclesOfCategory(content, category);
    const revealed = all.filter((chronicle) => isChronicleRevealed(content, game, chronicle.id));
    const locked = all.filter((chronicle) => !revealed.includes(chronicle));
    return { category, total: all.length, revealed, locked };
  }).filter((group) => group.total > 0);

  const total = groups.reduce((sum, group) => sum + group.total, 0);
  const revealedCount = groups.reduce((sum, group) => sum + group.revealed.length, 0);
  const open = (chronicleId: string): void => push({ name: "reader", chronicleId });

  return (
    <ScreenFrame
      scrollRef={scrollRef}
      bottomInset={false}
      header={<AppHeader large title="Histoire" subtitle="Le livre, chapitre après chapitre" />}
    >
      {total === 0 ? (
        <EmptyState
          icon="story"
          title="Rien à lire pour l'instant"
          text="Les chroniques de l'aventure s'ajouteront ici."
          style={styles.empty}
        />
      ) : (
        <>
          <SectionHeader
            title="Chroniques"
            count={`${revealedCount} / ${total}`}
            accessibilityLabel={`Chroniques, ${revealedCount} sur ${total}`}
          />
          {revealedCount === 0 && (
            <AppText variant="caption" color={color.parch300} style={styles.note}>
              {"Rien à lire pour l'instant. Envoie un héros\u00A0: il reviendra avec des histoires."}
            </AppText>
          )}
          <View style={styles.groups}>
            {groups.map((group) => (
              <View key={group.category}>
                <AppText
                  variant="overline"
                  color={color.copper300}
                  accessibilityRole="header"
                  accessibilityLabel={`${CHRONICLE_CATEGORY_LABELS[group.category]}, ${group.revealed.length} sur ${group.total}`}
                  style={styles.groupTitle}
                >
                  {`${CHRONICLE_CATEGORY_LABELS[group.category]} · ${group.revealed.length} / ${group.total}`}
                </AppText>
                <Card style={styles.groupCard}>
                  {group.revealed.map((chronicle, index) => (
                    <RevealedRow
                      key={chronicle.id}
                      chronicle={chronicle}
                      isNew={!prefs.seenChronicleIds.includes(chronicle.id)}
                      divider={index > 0}
                      onOpen={open}
                    />
                  ))}
                  {group.locked.map((chronicle, index) => (
                    <LockedRow
                      key={chronicle.id}
                      chronicle={chronicle}
                      divider={index + group.revealed.length > 0}
                    />
                  ))}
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
