// Onglet Missions : la quête principale en grand, puis les missions secondaires, à portée d'abord.
// Le rangement et tout ce qui est affiché viennent de `missionBoard` et `missionOffer` : aucun calcul de jeu ici.
// Une seule règle visuelle : plus une mission compte maintenant, plus sa carte est grande.
import React, { useState } from "react";
import type { ReactNode, Ref } from "react";
import { StyleSheet, View } from "react-native";

import { AppHeader, AppText, Card, Chest, EmptyState, Icon, SceneBanner, ScreenFrame, SectionHeader, isSceneName } from "../components";
import type { ScreenScrollRef } from "../components";
import { content } from "../data";
import { activeInstancesOfMission, chanceBand, formatChance, formatCountdown, lookup, missionStatus } from "../game/engine";
import type { GameState, MissionDef, MissionInstance } from "../game/engine";
import { useNavActions } from "../nav";
import { playSound } from "../services/gameSound";
import { useGame, useNow } from "../state/store";
import { border, chanceBand as chanceBandLook, color, rarity as rarityLook, size, space } from "../theme";
import { Demand, LevelDisc, MissionSigns, useTimeScale } from "./missionMarks";
import {
  contractSpokenLabel,
  instanceRemainingMs,
  lockOathId,
  lockReason,
  lockedContractSpokenLabel,
  missionBoard,
  missionOffer,
  missionOverline,
  soonestInstance,
} from "./shared";
import type { MissionOffer } from "./shared";

const NBSP = "\u00A0";

const HEIGHT = { main: 148, near: 96 } as const;
const CHEST_SIZE = { main: 100, near: 72, below: 40 } as const;
const DIAL_SIZE = { main: 46, near: 40, below: 30 } as const;

interface MissionCardProps {
  mission: MissionDef;
  state: GameState;
  heroLevel: number;
  onOpen: (missionId: string) => void;
  onOath: (oathId: string) => void;
}

/** « 0:24 » — le retour d'une équipe, redessiné chaque seconde. */
function Countdown({ instance }: { instance: MissionInstance }): React.JSX.Element {
  const now = useNow();
  return (
    <AppText variant="smallStrong" color={color.brass300} style={styles.tabular}>
      {`En cours · ${formatCountdown(instanceRemainingMs(instance, now))}`}
    </AppText>
  );
}

/** Durée et chance d'une même approche, la chance n'est jamais coupée ; ou le coffre qui attend ; ou le retour de l'équipe partie. */
function StatusLine({ instances, offer }: { instances: readonly MissionInstance[]; offer: MissionOffer }): React.JSX.Element {
  if (instances.some((instance) => instance.status === "ready")) {
    return (
      <AppText variant="smallStrong" color={color.brass300}>
        Coffre à ouvrir
      </AppText>
    );
  }
  const next = soonestInstance(instances);
  if (next !== undefined) return <Countdown instance={next} />;
  return (
    <View style={styles.status}>
      <AppText variant="smallStrong" color={color.parch100} numberOfLines={1} style={[styles.tabular, styles.shrink]}>
        {offer.duration}
      </AppText>
      {offer.chance !== null && (
        <AppText variant="smallStrong" color={chanceBandLook[chanceBand(offer.chance)].color} numberOfLines={1} style={[styles.tabular, styles.whole]}>
          {`${NBSP}· ${formatChance(offer.chance)}`}
        </AppText>
      )}
    </View>
  );
}

/** Ce que toutes les cartes ouvertes partagent : l'offre, les équipes parties, le libellé lu. */
function useCard(mission: MissionDef, state: GameState): { offer: MissionOffer; instances: MissionInstance[]; ready: boolean; spoken: string } {
  // Un héros blessé ne part pas tant qu'il n'a pas récupéré : la meilleure chance dépend de l'heure.
  const now = useNow();
  const timeScale = useTimeScale();
  const offer = missionOffer(content, state, mission, now, timeScale);
  const instances = activeInstancesOfMission(state, mission.id);
  const traits = mission.traits.flatMap((id) => lookup(content.traits, id)?.name ?? []);
  const spoken = [contractSpokenLabel(content, state, mission, now, timeScale)];
  if (traits.length > 0) spoken.push(`Adversaires${NBSP}: ${traits.join(", ")}.`);
  spoken.push(`${rarityLook[offer.chest].label}.`);
  return { offer, instances, ready: instances.some((instance) => instance.status === "ready"), spoken: spoken.join(" ") };
}

/** Le bord du voile s'efface en bandes fines : pas de cassure dans le décor. */
const VEIL_EDGE = Array.from({ length: 16 }, (_, band) => 1 - (band + 1) / 17);

/** Voile qui vient de la gauche, sous les textes : un décor clair (le sable, la neige) ne les mange pas. */
function SideVeil(): React.JSX.Element {
  return (
    <View style={styles.veil}>
      <View style={styles.veilFull} />
      {VEIL_EDGE.map((opacity) => (
        <View key={opacity} style={[styles.veilBand, { opacity }]} />
      ))}
    </View>
  );
}

const sceneOf = (mission: MissionDef) => (isSceneName(mission.scene) ? mission.scene : "ravin");

/**
 * Quête principale : la plus grande carte, cerclée de cuivre. Un chapitre verrouillé dit ce qui l'ouvre ; s'il
 * attend un serment, la carte y mène.
 */
function MainQuestCard({ mission, state, heroLevel, onOpen, onOath }: MissionCardProps): React.JSX.Element {
  const { offer, instances, ready, spoken } = useCard(mission, state);
  const locked = missionStatus(content, state, mission.id) === "locked";
  const oathId = locked ? lockOathId(content, state, mission) : null;
  return (
    <Card
      onPress={() => (oathId !== null ? onOath(oathId) : onOpen(mission.id))}
      accessibilityLabel={`Quête principale. ${locked ? lockedContractSpokenLabel(content, state, mission) : spoken}`}
      accessibilityHint={oathId !== null ? "Ouvre le serment" : "Ouvre la fiche du chapitre"}
      style={[styles.bare, styles.main, ready && styles.ready]}
      testID={`quest-${mission.id}`}
    >
      <SceneBanner scene={sceneOf(mission)} style={[styles.scene, { minHeight: HEIGHT.main }]}>
        <SideVeil />
        <View style={[styles.row, { minHeight: HEIGHT.main }]}>
          <View style={styles.texts}>
            <View style={styles.signs}>
              <Icon name="main_quest" size={size.icon} color={color.copper300} />
              <AppText variant="overline" color={color.copper300} numberOfLines={1} style={styles.shrink}>
                {missionOverline(content, mission.id)}
              </AppText>
            </View>
            <AppText variant="h2" numberOfLines={2}>
              {mission.name}
            </AppText>
            <View style={[styles.signs, !locked && styles.wrap]}>
              {/* Un serment à prononcer : ce n'est pas le niveau qui retient. */}
              {oathId === null && <LevelDisc level={mission.level} heroLevel={heroLevel} small />}
              {locked ? (
                <>
                  <Icon name={oathId !== null ? "main_quest" : "lock"} size={size.iconSmall} color={oathId !== null ? color.brass300 : color.parch300} />
                  <AppText variant="small" color={oathId !== null ? color.brass300 : color.parch300} numberOfLines={3} style={styles.shrink}>
                    {lockReason(content, state, mission)}
                  </AppText>
                </>
              ) : (
                <>
                  <Demand demand={offer.demand} size={DIAL_SIZE.main} />
                  <StatusLine instances={instances} offer={offer} />
                </>
              )}
            </View>
          </View>
          <Chest rarity={offer.chest} size={CHEST_SIZE.main} idle={ready} dimmed={locked} />
        </View>
      </SceneBanner>
    </Card>
  );
}

/** Mission secondaire à portée : son décor, son niveau, ses signes et son coffre. */
function MissionCard({ mission, state, heroLevel, onOpen }: MissionCardProps): React.JSX.Element {
  const { offer, instances, ready, spoken } = useCard(mission, state);
  return (
    <Card
      onPress={() => onOpen(mission.id)}
      accessibilityLabel={spoken}
      accessibilityHint="Ouvre la fiche de la mission"
      style={[styles.bare, ready && styles.ready]}
      testID={`contract-${mission.id}`}
    >
      <SceneBanner scene={sceneOf(mission)} style={[styles.scene, { minHeight: HEIGHT.near }]}>
        <SideVeil />
        <View style={[styles.row, { minHeight: HEIGHT.near }]}>
          <Demand demand={offer.demand} size={DIAL_SIZE.near} />
          <View style={styles.texts}>
            <AppText variant="h3" numberOfLines={2}>
              {mission.name}
            </AppText>
            <View style={[styles.signs, styles.wrap]}>
              <LevelDisc level={mission.level} heroLevel={heroLevel} small />
              <MissionSigns mission={mission} />
              <StatusLine instances={instances} offer={offer} />
            </View>
          </View>
          <Chest rarity={offer.chest} size={CHEST_SIZE.near} idle={ready} />
        </View>
      </SceneBanner>
    </Card>
  );
}

/** Mission d'un niveau plus bas, ou déjà faite : une ligne, sans décor. */
function SmallMissionCard({ mission, state, heroLevel, onOpen }: MissionCardProps): React.JSX.Element {
  const { offer, instances, ready, spoken } = useCard(mission, state);
  return (
    <Card
      onPress={() => onOpen(mission.id)}
      accessibilityLabel={spoken}
      accessibilityHint="Ouvre la fiche de la mission"
      style={[styles.small, ready && styles.ready]}
      testID={`contract-${mission.id}`}
    >
      <LevelDisc level={mission.level} heroLevel={heroLevel} small />
      <View style={styles.fill}>
        <AppText variant="smallStrong" color={color.parch300} numberOfLines={2}>
          {mission.name}
        </AppText>
        {instances.length > 0 && <StatusLine instances={instances} offer={offer} />}
      </View>
      <MissionSigns mission={mission} />
      <Demand demand={offer.demand} size={DIAL_SIZE.below} />
      <Chest rarity={offer.chest} size={CHEST_SIZE.below} idle={ready} />
    </Card>
  );
}

/** Mission verrouillée : ce qui l'ouvre. Sa fiche se consulte quand même. */
function LockedMissionCard({ mission, state, heroLevel, onOpen }: MissionCardProps): React.JSX.Element {
  return (
    <Card
      variant="locked"
      onPress={() => onOpen(mission.id)}
      accessibilityLabel={lockedContractSpokenLabel(content, state, mission)}
      accessibilityHint="Ouvre la fiche de la mission"
      style={styles.small}
      testID={`contract-${mission.id}`}
    >
      <LevelDisc level={mission.level} heroLevel={heroLevel} small />
      <View style={styles.fill}>
        <AppText variant="bodyStrong" color={color.parch500} numberOfLines={1}>
          {mission.name}
        </AppText>
        <AppText variant="small" color={color.parch500} numberOfLines={2}>
          {lockReason(content, state, mission)}
        </AppText>
      </View>
      <MissionSigns mission={mission} />
      <Icon name="lock" size={size.iconSmall} color={color.parch500} />
    </Card>
  );
}

/** Groupes repliés, retenus le temps de la session (l'écran est démonté quand on ouvre une fiche). */
const foldedGroups = new Set<string>(["Verrouillées"]);

/** Un groupe discret qui se replie d'un appui ; absent s'il est vide. */
function FoldingGroup({ title, count, children }: { title: string; count: number; children: ReactNode }): React.JSX.Element | null {
  const [folded, setFolded] = useState(foldedGroups.has(title));
  if (count === 0) return null;
  const toggle = (): void => {
    if (folded) foldedGroups.delete(title);
    else foldedGroups.add(title);
    playSound("tap");
    setFolded(!folded);
  };
  return (
    <>
      <SectionHeader title={title} count={count} actionLabel={folded ? "Voir" : "Replier"} onAction={toggle} />
      {!folded && <View style={styles.list}>{children}</View>}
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
  const { push } = useNavActions();
  const board = missionBoard(content, state);

  const card = {
    state,
    heroLevel: board.level,
    onOpen: (missionId: string): void => {
      playSound("tap");
      push({ name: "missionDetail", missionId });
    },
    onOath: (oathId: string): void => {
      playSound("tap");
      push({ name: "oath", oathId });
    },
  };
  const nothing = board.main.length + board.near.length + board.below.length + board.locked.length + board.replay.length === 0;

  return (
    <ScreenFrame header={<AppHeader large title="Missions" />} bottomInset={false} scrollRef={scrollRef} testID="missions-screen">
      {nothing && <EmptyState icon="missions" title="Aucune mission" text="Rien à faire pour l'instant." />}

      <View style={styles.list}>
        {board.main.map((mission) => (
          <MainQuestCard key={mission.id} mission={mission} {...card} />
        ))}
      </View>

      {board.near.length > 0 && (
        <>
          <SectionHeader title="Missions secondaires" count={board.near.length} />
          <View style={styles.list}>
            {board.near.map((mission) => (
              <MissionCard key={mission.id} mission={mission} {...card} />
            ))}
          </View>
        </>
      )}

      <FoldingGroup title="Plus faciles" count={board.below.length}>
        {board.below.map((mission) => (
          <SmallMissionCard key={mission.id} mission={mission} {...card} />
        ))}
      </FoldingGroup>

      <FoldingGroup title="Verrouillées" count={board.locked.length}>
        {board.locked.map((mission) => (
          <LockedMissionCard key={mission.id} mission={mission} {...card} />
        ))}
      </FoldingGroup>

      <FoldingGroup title="Déjà faites" count={board.replay.length}>
        {board.replay.map((mission) => (
          <SmallMissionCard key={mission.id} mission={mission} {...card} />
        ))}
      </FoldingGroup>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.s8 },
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  whole: { flexShrink: 0 },
  status: { flexDirection: "row", alignItems: "center", flexShrink: 1 },
  tabular: { fontVariant: ["tabular-nums"] },
  // Bord à bord : la carte coupe ce qui dépasse de son rayon.
  bare: { padding: 0 },
  // Hauteur minimale : avec un texte agrandi, le décor grandit au lieu de couper le haut de la carte.
  scene: { width: "100%", height: "auto" },
  main: { borderColor: color.copper500, borderWidth: border.thick },
  ready: { borderColor: color.brass500 },
  // Le bandeau garde sa marge du bas pour ses enfants : on la reprend, le contenu est centré.
  row: { flexDirection: "row", alignItems: "center", gap: space.s8, marginBottom: -space.s12, paddingVertical: space.s8 },
  texts: { flex: 1, gap: space.s4 },
  // Bord à bord malgré les marges du bandeau.
  veil: { position: "absolute", left: 0, right: "14%", top: 0, bottom: 0, flexDirection: "row", pointerEvents: "none" },
  veilFull: { flex: 1, backgroundColor: color.scrim },
  veilBand: { width: 5, backgroundColor: color.scrim },
  signs: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  // Trop d'icônes pour la largeur : la durée et la chance passent ensemble à la ligne.
  wrap: { flexWrap: "wrap", rowGap: space.s4 },
  small: { flexDirection: "row", alignItems: "center", gap: space.s8, minHeight: size.touch, paddingVertical: space.s4, paddingHorizontal: space.s12 },
});
