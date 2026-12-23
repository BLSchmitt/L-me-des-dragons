// Onglet Missions : la liste des contrats (et, à partir du Jalon 2, le rappel du prochain chapitre).
// Tout ce qui est affiché est DÉRIVÉ par le moteur (statut, chance, compteurs) : aucun calcul de jeu ici.
// Seules les lignes « En cours » s'abonnent au battement d'une seconde (décompte).
import React from "react";
import type { Ref } from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { AppHeader, AppText, Badge, Card, Chip, EmptyState, Icon, SceneBanner, ScreenFrame, SectionHeader, isSceneName } from "../components";
import type { ScreenScrollRef } from "../components";
import { content } from "../data";
import {
  CHANCE_BAND_LABELS,
  activeInstancesOfMission,
  arcSteps,
  chanceBand,
  formatChance,
  formatCountdown,
  formatDuration,
  lookup,
  partyOfInstance,
  statsOf,
} from "../game/engine";
import type { GameState, MissionDef, MissionInstance } from "../game/engine";
import { useNavActions } from "../nav";
import { useGame, useNow } from "../state/store";
import { border, chanceBand as chanceBandLook, color, radius, size, space, typography } from "../theme";
import {
  bestChance,
  contractList,
  contractSpokenLabel,
  hasItemReward,
  instanceRemainingMs,
  lockReason,
  lockedContractSpokenLabel,
  missionLocationName,
} from "./shared";
import { partyLabel, slotsLabel } from "./teamView";

const NBSP = "\u00A0";

export interface MissionChipsProps {
  mission: MissionDef;
  /** Ajoute « Un choix à faire » quand la mission a un choix (liste seulement). */
  showChoice?: boolean;
  /**
   * Libellé lu d'un bloc : les pastilles deviennent UN élément pour le lecteur d'écran (détail d'une
   * mission). À omettre dans une carte cliquable, dont le libellé composé les dit déjà.
   */
  accessibilityLabel?: string;
}

/** Pastilles d'une mission : durée, XP, or, objet, choix, héros imposé. Jamais la difficulté en chiffre. */
export function MissionChips({ mission, showChoice = false, accessibilityLabel }: MissionChipsProps): React.JSX.Element {
  const requiredHero = lookup(content.heroes, mission.requiredHeroId);
  const hasItem = hasItemReward(content, mission);
  return (
    <View
      accessible={accessibilityLabel !== undefined ? true : undefined}
      accessibilityLabel={accessibilityLabel}
      style={styles.chips}
    >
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

/** « En cours : Pierre · 0:24 » — seul élément de la liste redessiné chaque seconde. */
function RunningLine({ instance, heroName }: { instance: MissionInstance; heroName: string }): React.JSX.Element {
  const now = useNow();
  return (
    <AppText variant="caption" color={color.brass300} style={styles.tabular}>
      {`En cours${NBSP}: ${heroName} · ${formatCountdown(instanceRemainingMs(instance, now))}`}
    </AppText>
  );
}

export interface LocationLineProps {
  /** Nom du lieu (titre de sa chronique), affiché dans sa graphie : jamais en capitales. */
  name: string;
  /** Couleur du texte et de l'épingle (défaut : `parch300`). */
  tint?: string;
  /**
   * Libellé lu (« Lieu : Les plaines ») : la ligne devient UN élément pour le lecteur d'écran (détail
   * d'une mission). À omettre dans une carte cliquable, dont le libellé composé dit déjà le lieu.
   */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Ligne du lieu d'une mission : épingle + nom, sur autant de lignes qu'il faut (texte agrandi). */
export function LocationLine({ name, tint = color.parch300, accessibilityLabel, style }: LocationLineProps): React.JSX.Element {
  return (
    <View
      accessible={accessibilityLabel !== undefined ? true : undefined}
      accessibilityLabel={accessibilityLabel}
      style={[styles.location, style]}
    >
      <Icon name="pin" size={size.iconSmall} color={tint} style={styles.pin} />
      <AppText variant="caption" color={tint} style={styles.shrink}>
        {name}
      </AppText>
    </View>
  );
}

/** Hauteur du décor en tête de carte. */
const SCENE_HEIGHT = 104;

function ContractCard({ mission, state, onOpen }: { mission: MissionDef; state: GameState; onOpen: (missionId: string) => void }): React.JSX.Element {
  // Un héros blessé ne part pas tant qu'il n'a pas récupéré : la meilleure chance dépend de l'heure.
  const now = useNow();
  const location = missionLocationName(content, mission.id);
  const instances = activeInstancesOfMission(state, mission.id);
  const hasReady = instances.some((instance) => instance.status === "ready");
  const successes = statsOf(state, mission.id).successes;
  const best = bestChance(content, state, mission, now);
  const band = best !== null ? chanceBand(best) : null;
  const team = (instance: MissionInstance): string => partyLabel(content, partyOfInstance(instance));
  const traits = mission.traits.flatMap((id) => lookup(content.traits, id) ?? []);
  const spoken = [contractSpokenLabel(content, state, mission, now)];
  if (traits.length > 0) spoken.push(`Adversaires${NBSP}: ${traits.map((trait) => trait.name).join(", ")}.`);

  return (
    <Card
      onPress={() => onOpen(mission.id)}
      accessibilityLabel={spoken.join(" ")}
      accessibilityHint="Ouvre le détail du contrat"
      testID={`contract-${mission.id}`}
    >
      <SceneBanner scene={isSceneName(mission.scene) ? mission.scene : "ravin"} height={SCENE_HEIGHT} style={styles.scene}>
        <AppText variant="h3" numberOfLines={2}>
          {mission.name}
        </AppText>
      </SceneBanner>
      {(location !== undefined || instances.length > 0) && (
        <View style={styles.overlineRow}>
          {location !== undefined ? <LocationLine name={location} style={styles.fill} /> : <View style={styles.fill} />}
          {instances.length > 0 && (
            <Badge label={hasReady ? "Résultat dispo" : "En cours"} tone="brass" variant={hasReady ? "solid" : "soft"} />
          )}
        </View>
      )}
      <AppText variant="caption" color={color.parch300} numberOfLines={2} style={styles.description}>
        {mission.description}
      </AppText>
      <View style={styles.chips}>
        {traits.map((trait) => (
          <Chip key={trait.id} icon="alert" iconColor={color.rust300} color={color.parch100} label={trait.name} />
        ))}
        <Chip icon="heroes" label={slotsLabel(mission)} />
      </View>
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
                {`Résultat dispo${NBSP}: ${team(instance)}`}
              </AppText>
            ) : (
              <RunningLine key={instance.id} instance={instance} heroName={team(instance)} />
            ),
          )}
        </View>
      )}
    </Card>
  );
}

function LockedContractCard({ mission, state }: { mission: MissionDef; state: GameState }): React.JSX.Element {
  const reason = lockReason(content, state, mission);
  const location = missionLocationName(content, mission.id);
  return (
    <Card variant="locked" accessibilityLabel={lockedContractSpokenLabel(content, state, mission)} testID={`contract-${mission.id}`}>
      {location !== undefined && (
        <View style={styles.overlineRow}>
          <LocationLine name={location} tint={color.parch500} style={styles.fill} />
        </View>
      )}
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
  const { open, locked } = contractList(content, state);
  const contractCount = open.length + locked.length;

  const openMission = (missionId: string): void => push({ name: "missionDetail", missionId });

  return (
    <ScreenFrame
      header={<AppHeader large title="Missions" subtitle="Envoie tes héros remplir des contrats" />}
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
  list: { gap: space.s12 },
  // Bord à bord : la carte a 16 dp de marge intérieure et coupe ce qui dépasse de son rayon.
  scene: { marginTop: -space.s16, marginHorizontal: -space.s16, marginBottom: space.s12, borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card },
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
  // L'épingle reste sur la première ligne quand le nom du lieu passe à la ligne (texte agrandi).
  location: { flexDirection: "row", alignItems: "flex-start", gap: space.s4 },
  pin: { marginTop: (typography.caption.lineHeight - size.iconSmall) / 2 },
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
