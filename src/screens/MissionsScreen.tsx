// Onglet Missions : la liste des contrats (et, à partir du Jalon 2, le rappel du prochain chapitre).
// Tout ce qui est affiché est DÉRIVÉ par le moteur (statut, chance, compteurs) : aucun calcul de jeu ici.
// Seules les lignes « En cours » s'abonnent au battement d'une seconde (décompte).
import React from "react";
import type { Ref } from "react";
import { StyleSheet, View } from "react-native";

import { AppHeader, AppText, Badge, Card, Chip, EmptyState, Icon, ScreenFrame, SectionHeader } from "../components";
import type { ScreenScrollRef } from "../components";
import { content } from "../data";
import {
  CHANCE_BAND_LABELS,
  activeInstancesOfMission,
  arcSteps,
  chanceBand,
  eligibleHeroes,
  estimateChance,
  formatChance,
  formatCountdown,
  formatDuration,
  launchOptions,
  lookup,
  missionLocation,
  missionStatus,
  spokenDuration,
  statsOf,
} from "../game/engine";
import type { GameState, MissionDef, MissionInstance, OptionId } from "../game/engine";
import { useNavActions } from "../nav";
import { useGame, useNow } from "../state/store";
import { border, chanceBand as chanceBandLook, color, size, space } from "../theme";
import { describeLock, instanceRemainingMs, spokenGold } from "./shared";

const NBSP = "\u00A0";

export interface MissionChipsProps {
  mission: MissionDef;
  /** Ajoute « Un choix à faire » quand la mission a un choix (liste seulement). */
  showChoice?: boolean;
}

/** Pastilles d'une mission : durée, XP, or, objet, choix, héros imposé. Jamais la difficulté en chiffre. */
export function MissionChips({ mission, showChoice = false }: MissionChipsProps): React.JSX.Element {
  const requiredHero = lookup(content.heroes, mission.requiredHeroId);
  const hasItem = lookup(content.items, mission.itemReward) !== undefined;
  return (
    <View style={styles.chips}>
      <Chip icon="clock" label={formatDuration(mission.durationSec)} />
      <Chip icon="xp" iconColor={color.verd300} label={`+${mission.xpReward}${NBSP}XP`} />
      {mission.goldReward > 0 && <Chip icon="coin" iconColor={color.brass300} label={`+${mission.goldReward}`} />}
      {hasItem && <Chip label="Objet" />}
      {showChoice && mission.choice !== undefined && <Chip label="Un choix à faire" />}
      {requiredHero !== undefined && <Chip label={`${requiredHero.name} uniquement`} />}
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Vue d'un contrat
// ---------------------------------------------------------------------------------------------------

/**
 * Meilleure chance de réussite parmi les héros libres (et, s'il y a un choix, parmi les approches) :
 * c'est le calcul du moteur, simplement comparé. null si aucun héros libre ne peut mener la mission.
 */
function bestChance(state: GameState, mission: MissionDef): number | null {
  const heroIds = eligibleHeroes(content, state, mission.id);
  const optionIds: (OptionId | null)[] =
    mission.choice !== undefined ? launchOptions(mission).map((option) => option.id) : [null];
  let best: number | null = null;
  for (const heroId of heroIds) {
    for (const optionId of optionIds) {
      const chance = estimateChance(content, state, mission.id, heroId, optionId);
      if (best === null || chance > best) best = chance;
    }
  }
  return best;
}

/** « En cours : Pierre · 0:24 » — seul élément de la liste redessiné chaque seconde. */
function RunningLine({ instance, heroName }: { instance: MissionInstance; heroName: string }): React.JSX.Element {
  const now = useNow();
  return (
    <AppText variant="caption" color={color.brass300} style={styles.tabular}>
      {`En cours${NBSP}: ${heroName} · ${formatCountdown(instanceRemainingMs(instance, now))}`}
    </AppText>
  );
}

function ContractCard({ mission, state, onOpen }: { mission: MissionDef; state: GameState; onOpen: (missionId: string) => void }): React.JSX.Element {
  const location = missionLocation(content, mission.id);
  const instances = activeInstancesOfMission(state, mission.id);
  const hasReady = instances.some((instance) => instance.status === "ready");
  const successes = statsOf(state, mission.id).successes;
  const best = bestChance(state, mission);
  const band = best !== null ? chanceBand(best) : null;
  const heroName = (heroId: string): string => lookup(content.heroes, heroId)?.name ?? "Un héros";

  const spoken: string[] = [mission.name, "Contrat"];
  if (location !== undefined) spoken.push(location.title);
  spoken.push(`Durée${NBSP}: ${spokenDuration(mission.durationSec)}`);
  const rewards = [`${mission.xpReward}${NBSP}XP`];
  if (mission.goldReward > 0) rewards.push(spokenGold(mission.goldReward));
  if (lookup(content.items, mission.itemReward) !== undefined) rewards.push("un objet");
  spoken.push(`Récompenses${NBSP}: ${rewards.join(", ")}`);
  if (mission.choice !== undefined) spoken.push("Un choix à faire");
  spoken.push(
    best !== null && band !== null
      ? `Meilleure chance${NBSP}: ${formatChance(best)}, ${CHANCE_BAND_LABELS[band]}`
      : "Aucun héros libre pour l'instant",
  );
  if (successes > 0) spoken.push(`Réussi ${successes}${NBSP}fois`);
  for (const instance of instances) {
    spoken.push(`${instance.status === "ready" ? "Résultat disponible" : "En cours"}${NBSP}: ${heroName(instance.heroId)}`);
  }

  return (
    <Card
      onPress={() => onOpen(mission.id)}
      accessibilityLabel={`${spoken.join(". ")}.`}
      accessibilityHint="Ouvre le détail du contrat"
      testID={`contract-${mission.id}`}
    >
      {(location !== undefined || instances.length > 0) && (
        <View style={styles.overlineRow}>
          <View style={styles.location}>
            {location !== undefined && (
              <>
                <Icon name="pin" size={size.iconSmall} color={color.parch300} />
                <AppText variant="overline" color={color.parch300} numberOfLines={1} style={styles.shrink}>
                  {location.title}
                </AppText>
              </>
            )}
          </View>
          {instances.length > 0 && (
            <Badge label={hasReady ? "Résultat dispo" : "En cours"} tone="brass" variant={hasReady ? "solid" : "soft"} />
          )}
        </View>
      )}
      <AppText variant="h3" numberOfLines={2}>
        {mission.name}
      </AppText>
      <AppText variant="caption" color={color.parch300} numberOfLines={2} style={styles.description}>
        {mission.description}
      </AppText>
      <MissionChips mission={mission} showChoice />
      {best !== null && band !== null ? (
        <AppText variant="caption" color={color.parch300} style={styles.line}>
          {`Meilleure chance${NBSP}: `}
          <AppText variant="caption" color={chanceBandLook[band].color} style={styles.strong}>
            {`${formatChance(best)} · ${CHANCE_BAND_LABELS[band]}`}
          </AppText>
        </AppText>
      ) : (
        <AppText variant="caption" color={color.parch500} style={styles.line}>
          Aucun héros libre pour l'instant.
        </AppText>
      )}
      {successes > 0 && (
        <AppText variant="caption" color={color.parch500}>
          {`Réussi ${successes}${NBSP}fois`}
        </AppText>
      )}
      {instances.length > 0 && (
        <View style={styles.instances}>
          {instances.map((instance) =>
            instance.status === "ready" ? (
              <AppText key={instance.id} variant="caption" color={color.brass300} style={styles.strong}>
                {`Résultat dispo${NBSP}: ${heroName(instance.heroId)}`}
              </AppText>
            ) : (
              <RunningLine key={instance.id} instance={instance} heroName={heroName(instance.heroId)} />
            ),
          )}
        </View>
      )}
    </Card>
  );
}

function LockedContractCard({ mission, state }: { mission: MissionDef; state: GameState }): React.JSX.Element {
  const reason = describeLock(content, state, mission) ?? "Ce contrat n'est pas encore disponible.";
  return (
    <Card variant="locked" accessibilityLabel={`${mission.name}. Contrat verrouillé. ${reason}`} testID={`contract-${mission.id}`}>
      <AppText variant="h3" color={color.parch500} numberOfLines={2}>
        {mission.name}
      </AppText>
      <View style={styles.lockRow}>
        <Icon name="lock" size={size.iconSmall} color={color.parch500} />
        <AppText variant="caption" color={color.parch500} style={styles.fill}>
          {reason}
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
  const contracts = Object.values(content.missions).filter((mission) => mission.kind === "contrat");
  const isLocked = (mission: MissionDef): boolean => missionStatus(content, state, mission.id) === "locked";
  const open = contracts.filter((mission) => !isLocked(mission));
  const locked = contracts.filter(isLocked);

  const openMission = (missionId: string): void => push({ name: "missionDetail", missionId });

  return (
    <ScreenFrame
      header={<AppHeader large title="Missions" subtitle="Envoie tes héros remplir des contrats" />}
      bottomInset={false}
      scrollRef={scrollRef}
      testID="missions-screen"
    >
      <StoryReminder state={state} onOpenStory={() => selectTab("story")} />
      <SectionHeader title="Contrats" count={contracts.length} />
      {contracts.length === 0 ? (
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
  list: { gap: space.s12 },
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  strong: { fontWeight: "700" },
  tabular: { fontVariant: ["tabular-nums"] },
  overlineRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.s8,
    marginBottom: space.s8,
  },
  location: { flex: 1, flexDirection: "row", alignItems: "center", gap: space.s4 },
  description: { marginTop: space.s4 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.s8, marginTop: space.s12 },
  line: { marginTop: space.s12 },
  instances: {
    marginTop: space.s12,
    paddingTop: space.s12,
    borderTopWidth: border.thin,
    borderTopColor: color.ink600,
    gap: space.s4,
  },
  lockRow: { flexDirection: "row", alignItems: "center", gap: space.s8, marginTop: space.s8 },
});
