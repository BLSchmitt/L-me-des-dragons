// Onglet Missions : la liste des contrats (et, à partir du Jalon 2, le rappel du prochain chapitre).
// Tout ce qui est affiché est DÉRIVÉ par le moteur (statut, chance, compteurs) : aucun calcul de jeu ici.
// Seules les lignes « En cours » s'abonnent au battement d'une seconde (décompte).
import React from "react";
import type { Ref } from "react";
import { StyleSheet, View } from "react-native";

import { AppHeader, AppText, Card, Chest, EmptyState, Icon, SceneBanner, ScreenFrame, SectionHeader, isSceneName } from "../components";
import type { ScreenScrollRef } from "../components";
import { content } from "../data";
import {
  activeInstancesOfMission,
  arcSteps,
  chanceBand,
  formatChance,
  formatCountdown,
  formatDuration,
  lookup,
  missionChest,
} from "../game/engine";
import type { GameState, MissionDef, MissionInstance } from "../game/engine";
import { useNavActions } from "../nav";
import { useGame, useNow } from "../state/store";
import { chanceBand as chanceBandLook, color, rarity as rarityLook, size, space } from "../theme";
import { bestChance, contractList, contractSpokenLabel, instanceRemainingMs, lockReason, lockedContractSpokenLabel } from "./shared";

const NBSP = "\u00A0";

/** Hauteur d'une carte : une demi-douzaine de contrats sur un écran. */
const CARD_HEIGHT = 104;
const CHEST_SIZE = 84;

/** « 0:24 » — le retour d'une équipe, redessiné chaque seconde. */
function Countdown({ instance }: { instance: MissionInstance }): React.JSX.Element {
  const now = useNow();
  return (
    <AppText variant="smallStrong" color={color.brass300} style={styles.tabular}>
      {`En cours · ${formatCountdown(instanceRemainingMs(instance, now))}`}
    </AppText>
  );
}

/** Un contrat : son décor, son nom, ses adversaires, durée et chance, et le coffre à gagner. */
function ContractCard({ mission, state, onOpen }: { mission: MissionDef; state: GameState; onOpen: (missionId: string) => void }): React.JSX.Element {
  // Un héros blessé ne part pas tant qu'il n'a pas récupéré : la meilleure chance dépend de l'heure.
  const now = useNow();
  const instances = activeInstancesOfMission(state, mission.id);
  const ready = instances.some((instance) => instance.status === "ready");
  const best = bestChance(content, state, mission, now);
  const chest = missionChest(content, state, mission);
  const traits = mission.traits.flatMap((id) => lookup(content.traits, id)?.name ?? []);
  const spoken = [contractSpokenLabel(content, state, mission, now)];
  if (traits.length > 0) spoken.push(`Adversaires${NBSP}: ${traits.join(", ")}.`);
  spoken.push(`${rarityLook[chest].label}.`);

  return (
    <Card
      onPress={() => onOpen(mission.id)}
      accessibilityLabel={spoken.join(" ")}
      accessibilityHint="Ouvre le détail du contrat"
      style={[styles.contract, { borderColor: ready ? color.brass500 : color.ink600 }]}
      testID={`contract-${mission.id}`}
    >
      <SceneBanner scene={isSceneName(mission.scene) ? mission.scene : "ravin"} height={CARD_HEIGHT} style={styles.scene}>
        <View style={styles.contractRow}>
          <View style={styles.fill}>
            <AppText variant="h3" numberOfLines={1}>
              {mission.name}
            </AppText>
            {traits.length > 0 && (
              <AppText variant="small" color={color.parch100} numberOfLines={1}>
                {traits.join(" · ")}
              </AppText>
            )}
            {ready ? (
              <AppText variant="smallStrong" color={color.brass300}>
                Coffre à ouvrir
              </AppText>
            ) : instances.length > 0 ? (
              <Countdown instance={instances[0]} />
            ) : (
              <AppText variant="smallStrong" color={color.parch100} style={styles.tabular}>
                {formatDuration(mission.durationSec)}
                {best !== null && (
                  <AppText variant="smallStrong" color={chanceBandLook[chanceBand(best)].color}>
                    {` · ${formatChance(best)}`}
                  </AppText>
                )}
              </AppText>
            )}
          </View>
          <Chest rarity={chest} size={CHEST_SIZE} idle={ready} />
        </View>
      </SceneBanner>
    </Card>
  );
}

function LockedContractCard({ mission, state }: { mission: MissionDef; state: GameState }): React.JSX.Element {
  return (
    <Card variant="locked" accessibilityLabel={lockedContractSpokenLabel(content, state, mission)} testID={`contract-${mission.id}`}>
      <AppText variant="h3" color={color.parch500} numberOfLines={1}>
        {mission.name}
      </AppText>
      <View style={styles.lockRow}>
        <Icon name="lock" size={size.iconSmall} color={color.parch500} />
        <AppText variant="caption" color={color.parch500} style={styles.fill}>
          {lockReason(content, state, mission)}
        </AppText>
      </View>
    </Card>
  );
}

// ---------------------------------------------------------------------------------------------------
// Histoire (Jalon 2) : rien n'est affiché tant que le contenu ne déclare aucun arc
// ---------------------------------------------------------------------------------------------------

/** Premier chapitre disponible parmi les arcs (numéro = rang dans son arc), ou null. */
function nextChapter(state: GameState): { number: number; mission: MissionDef } | null {
  for (const arc of content.arcs) {
    const steps = arcSteps(content, state, arc.id);
    const index = steps.findIndex((step) => step.status === "available");
    if (index >= 0) return { number: index + 1, mission: steps[index].mission };
  }
  return null;
}

function StoryReminder({ state, onOpenStory }: { state: GameState; onOpenStory: () => void }): React.JSX.Element | null {
  if (content.arcs.length === 0) return null;
  const chapter = nextChapter(state);
  if (chapter === null) return null;
  const title = `Chapitre${NBSP}${chapter.number} — ${chapter.mission.name}`;
  return (
    <>
      <SectionHeader title="Histoire" />
      <Card
        variant="story"
        onPress={onOpenStory}
        accessibilityLabel={`À suivre. ${title}.`}
        accessibilityHint="Ouvre l'onglet Histoire"
        testID="missions-story-reminder"
      >
        <AppText variant="overline" color={color.copper300}>
          À suivre
        </AppText>
        <AppText variant="h3" numberOfLines={2}>
          {title}
        </AppText>
        <AppText variant="caption" color={color.brass300} style={styles.line}>
          Voir l'histoire
        </AppText>
      </Card>
    </>
  );
}

// ---------------------------------------------------------------------------------------------------
// Écran
// ---------------------------------------------------------------------------------------------------

export interface MissionsScreenProps {
  /** Accès au défilement (remonter en haut quand l'onglet actif est rechoisi). */
  scrollRef?: Ref<ScreenScrollRef>;
}

export function MissionsScreen({ scrollRef }: MissionsScreenProps): React.JSX.Element {
  const state = useGame();
  const { push, selectTab } = useNavActions();

  // Ordre des données ; les contrats verrouillés passent en dernier.
  const { open, locked } = contractList(content, state);
  const contractCount = open.length + locked.length;

  const openMission = (missionId: string): void => push({ name: "missionDetail", missionId });

  return (
    <ScreenFrame
      header={<AppHeader large title="Missions" />}
      bottomInset={false}
      scrollRef={scrollRef}
      testID="missions-screen"
    >
      <StoryReminder state={state} onOpenStory={() => selectTab("story")} />
      <SectionHeader title="Contrats" count={contractCount} />
      {contractCount === 0 ? (
        <EmptyState icon="missions" title="Aucun contrat" text="Aucun contrat n'est proposé pour l'instant." />
      ) : (
        <View style={styles.list}>
          {open.map((mission) => (
            <ContractCard key={mission.id} mission={mission} state={state} onOpen={openMission} />
          ))}
          {locked.map((mission) => (
            <LockedContractCard key={mission.id} mission={mission} state={state} />
          ))}
        </View>
      )}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.s8 },
  fill: { flex: 1 },
  tabular: { fontVariant: ["tabular-nums"] },
  contract: { padding: 0 },
  // Bord à bord : la carte coupe ce qui dépasse de son rayon.
  scene: { width: "100%" },
  contractRow: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  line: { marginTop: space.s12 },
  lockRow: { flexDirection: "row", alignItems: "center", gap: space.s8, marginTop: space.s4 },
});
