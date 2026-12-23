// Détail d'une mission. En haut, fixe : le décor et les emplacements ronds de l'équipe. Au milieu, défilant :
// approche, caractéristiques, détail de la puissance, récompenses. En bas, fixe : la réserve et « Lancer la
// mission ». Emplacements et réserve restent ainsi visibles ensemble pendant qu'on glisse un jeton.
// Poser : glisser, ou appuyer (première place libre). Retirer : appuyer sur le jeton posé, ou le glisser dehors.
// L'écran ne calcule rien : chance, durée et refus viennent de `teamBreakdown` (moteur).
// L'état local (approche, équipe) appartient à UNE mission : il repart de zéro quand `missionId` change.
import React, { useEffect, useRef, useState } from "react";
import { Platform, ScrollView, StyleSheet, Vibration, View } from "react-native";

import {
  AppHeader,
  AppText,
  Button,
  Card,
  ChoiceCard,
  ChoiceGroup,
  Chip,
  DragBoard,
  Draggable,
  DropZone,
  EmptyState,
  HpBar,
  IconButton,
  ProgressBar,
  SceneBanner,
  ScreenFrame,
  SectionHeader,
  Slot,
  TextButton,
  Token,
  isSceneName,
  useDragActive,
} from "../components";
import type { IconName } from "../components";
import { content } from "../data";
import {
  activeInstancesOfMission,
  chanceBand,
  checkDecline,
  declineOption,
  formatChance,
  formatCountdown,
  formatDuration,
  launchOptions,
  lookup,
  partyOfInstance,
  spokenDuration,
  teamBreakdown,
} from "../game/engine";
import type { FullParty, GameState, MissionDef, MissionInstance, OptionId, TeamBreakdown } from "../game/engine";
import { useNavActions, useToast } from "../nav";
import { collectMission, declineMission, launchMission, useGame, useNow } from "../state/store";
import { border, chanceBand as chanceBandLook, color, heroPalette, space } from "../theme";
import { playLaunchFx } from "./LaunchFxHost";
import { LocationLine, MissionChips } from "./MissionsScreen";
import {
  ITEM_ONCE_NOTE,
  START_ERROR_TEXT,
  hasItemReward as hasItemRewardOf,
  instanceRemainingMs,
  missionLocationName,
  optionHint,
  spokenLocation,
  spokenRewards,
} from "./shared";
import {
  acceptsMember,
  addMember,
  asMember,
  initialParty,
  launchFxOf,
  membersOf,
  partyLabel,
  placeMember,
  powerLines,
  removeMember,
  reserveTokens,
  slotCount,
  slotsOpen,
  teamLaunchToast,
  teamSummary,
  tokenOf,
} from "./teamView";
import type { Family, Member, TokenView } from "./teamView";

const NBSP = "\u00A0";

const SLOT_SIZE = { hero: 60, small: 42 } as const;
const TOKEN_SIZE = { hero: 54, small: 38, reserve: 48 } as const;
const SCENE_HEIGHT = 224;

const SLOT_LOOK: Record<Family, { label: string; icon: IconName }> = {
  hero: { label: "Héros", icon: "plus" },
  troop: { label: "Bataillon", icon: "troop" },
  consumable: { label: "Consommable", icon: "scroll" },
};

/** Couleur d'un jeton : celle du héros ; cuivre pour un bataillon, vert-de-gris pour un consommable. */
function toneOf(member: Member): string {
  if (member.family === "hero") return heroPalette(member.id).accent;
  return member.family === "troop" ? color.copper300 : color.verd300;
}

// ---------------------------------------------------------------------------------------------------
// Instances en vol de cette mission
// ---------------------------------------------------------------------------------------------------

/** « En cours : Pierre et son équipe · retour dans 0:24 » + barre ; s'abonne au battement d'une seconde. */
function RunningInstance({ instance }: { instance: MissionInstance }): React.JSX.Element {
  const now = useNow();
  const remaining = instanceRemainingMs(instance, now);
  const name = partyLabel(content, partyOfInstance(instance));
  return (
    <View
      accessible
      accessibilityLabel={`En cours${NBSP}: ${name}, retour dans ${spokenDuration(Math.ceil(remaining / 1000))}.`}
      style={styles.instance}
    >
      <AppText variant="caption" color={color.brass300} style={styles.tabular}>
        {`En cours${NBSP}: ${name} · retour dans ${formatCountdown(remaining)}`}
      </AppText>
      <ProgressBar startAt={instance.startTime} endAt={instance.endTime} now={now} />
    </View>
  );
}

function ReadyInstance({ instance, onCollect }: { instance: MissionInstance; onCollect: (instanceId: string) => void }): React.JSX.Element {
  const name = partyLabel(content, partyOfInstance(instance));
  return (
    <View style={styles.readyRow}>
      <AppText variant="bodyStrong" color={color.brass300} style={styles.fill}>
        {`Résultat dispo${NBSP}: ${name}`}
      </AppText>
      <TextButton
        label="Voir le résultat"
        onPress={() => onCollect(instance.id)}
        accessibilityLabel={`Voir le résultat, ${name}`}
        testID={`collect-${instance.id}`}
      />
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Emplacements (sur le décor)
// ---------------------------------------------------------------------------------------------------

interface TeamProps {
  mission: MissionDef;
  state: GameState;
  party: FullParty;
  now: number;
  onChange: (next: FullParty) => void;
}

function TeamSlot({ family, index, mission, state, party, now, onChange }: TeamProps & { family: Family; index: number }): React.JSX.Element {
  const look = SLOT_LOOK[family];
  const big = family === "hero";
  const id: string | undefined = membersOf(party, family)[index];
  const view = id !== undefined ? tokenOf(content, state, { family, id }, now) : null;
  const open = slotsOpen(party, family);
  return (
    <DropZone
      id={`${family}-${index}`}
      accepts={(payload) => acceptsMember(content, state, mission, party, family, payload, now)}
      onDrop={(payload) => {
        const member = asMember(payload);
        if (member !== null) onChange(placeMember(mission, party, member, index));
      }}
      testID={`slot-${family}-${index}`}
    >
      {({ active, over }) => (
        <Slot
          size={big ? SLOT_SIZE.hero : SLOT_SIZE.small}
          state={over ? "over" : active ? "active" : view !== null ? "filled" : open ? "empty" : "locked"}
          label={view?.name ?? (open ? look.label : `${look.label}, pose d'abord un héros`)}
          icon={look.icon}
          hideLabel
        >
          {view !== null && (
            <Draggable
              id={`placed-${family}-${view.member.id}`}
              payload={view.member}
              scrollAxis="none"
              onTap={() => onChange(removeMember(party, view.member))}
              accessibilityLabel={`${view.spoken}, dans l'équipe`}
              accessibilityHint="Appuie pour retirer"
              testID={`placed-${view.member.id}`}
            >
              {({ dragging }) => (
                <Token
                  emblem={view.emblem}
                  tone={toneOf(view.member)}
                  size={big ? TOKEN_SIZE.hero : TOKEN_SIZE.small}
                  lifted={dragging}
                />
              )}
            </Draggable>
          )}
        </Slot>
      )}
    </DropZone>
  );
}

function SlotRow({ family, ...team }: TeamProps & { family: Family }): React.JSX.Element | null {
  const count = slotCount(team.mission, family);
  if (count <= 0) return null;
  return (
    <View style={styles.slotRow}>
      {Array.from({ length: count }, (_, index) => (
        <TeamSlot key={index} family={family} index={index} {...team} />
      ))}
    </View>
  );
}

/** La chance en grand, à droite des héros. Un tiret tant qu'elle n'a pas de sens (pas de héros, pas d'approche). */
function ChanceGauge({ breakdown, known }: { breakdown: TeamBreakdown; known: boolean }): React.JSX.Element {
  const look = chanceBandLook[chanceBand(breakdown.chance)];
  return (
    <View
      accessible
      accessibilityLabel={known ? `${formatChance(breakdown.chance)} de réussite, ${look.label}` : "Chance de réussite inconnue"}
      style={styles.gauge}
      testID="mission-chance"
    >
      <AppText variant="h1" color={known ? look.color : color.parch500} style={styles.tabular}>
        {known ? formatChance(breakdown.chance) : "—"}
      </AppText>
      <AppText variant="small" color={known ? look.color : color.parch300}>
        {known ? look.label : "Réussite"}
      </AppText>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Réserve (pied)
// ---------------------------------------------------------------------------------------------------

function ReserveToken({ view, onTap }: { view: TokenView; onTap: () => void }): React.JSX.Element {
  return (
    <Draggable
      id={`reserve-${view.member.family}-${view.member.id}`}
      payload={view.member}
      scrollAxis="horizontal"
      disabled={!view.available}
      onTap={onTap}
      accessibilityLabel={view.spoken}
      accessibilityHint="Appuie pour l'ajouter à l'équipe, ou glisse-le sur un emplacement"
      testID={`reserve-${view.member.id}`}
    >
      {({ dragging }) => (
        <View style={styles.reserveItem}>
          <Token
            emblem={view.emblem}
            tone={toneOf(view.member)}
            size={TOKEN_SIZE.reserve}
            badge={view.badge}
            dimmed={!view.available}
            lifted={dragging}
          />
          {!dragging && (
            <>
              {view.hp !== null && <HpBar value={view.hp.value} max={view.hp.max} style={styles.reserveHp} />}
              <AppText variant="small" color={view.available ? color.parch100 : color.parch500} align="center" numberOfLines={2}>
                {view.note ?? view.name}
              </AppText>
            </>
          )}
        </View>
      )}
    </Draggable>
  );
}

function Reserve({ mission, state, party, now, onChange }: TeamProps): React.JSX.Element {
  const dragActive = useDragActive();
  const reserve = reserveTokens(content, state, mission, party, now);
  const families = (["hero", "troop", "consumable"] as const).filter((family) => reserve[family].length > 0);
  if (families.length === 0) {
    return (
      <AppText variant="caption" color={color.parch500} align="center">
        Toute ta réserve est dans l'équipe.
      </AppText>
    );
  }
  return (
    <ScrollView
      horizontal
      scrollEnabled={!dragActive}
      showsHorizontalScrollIndicator={false}
      style={styles.reserve}
      contentContainerStyle={styles.reserveContent}
      testID="reserve"
    >
      {families.map((family, index) => (
        <View key={family} style={[styles.reserveFamily, index > 0 && styles.reserveDivider]}>
          {reserve[family].map((view) => (
            <ReserveToken key={view.member.id} view={view} onTap={() => onChange(addMember(mission, party, view.member))} />
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------------------------------
// Écran
// ---------------------------------------------------------------------------------------------------

export interface MissionDetailScreenProps {
  /** Paramètre de route. */
  missionId: string;
}

export function MissionDetailScreen({ missionId }: MissionDetailScreenProps): React.JSX.Element {
  const { pop } = useNavActions();
  const mission = lookup(content.missions, missionId);
  if (mission === undefined) {
    return (
      <ScreenFrame header={<AppHeader title="Mission" onBack={pop} />} testID="mission-detail-missing">
        <EmptyState icon="alert" title="Contenu introuvable" text="Cet élément n'existe plus." actionLabel="Retour" onAction={pop} />
      </ScreenFrame>
    );
  }
  // La clé remonte le corps quand la mission change : approche et équipe repartent de zéro.
  return (
    <DragBoard onDragStart={onGrab}>
      <MissionDetailBody key={mission.id} mission={mission} />
    </DragBoard>
  );
}

/** Saisir un jeton se sent : une vibration brève (Android ; un navigateur n'en a pas besoin). */
function onGrab(): void {
  if (Platform.OS === "android") Vibration.vibrate(12);
}

function MissionDetailBody({ mission }: { mission: MissionDef }): React.JSX.Element {
  const state = useGame();
  // Un héros blessé redevient disponible avec le temps : la réserve et le pied dépendent de l'heure.
  const now = useNow();
  const { pop, push } = useNavActions();
  const toast = useToast();
  const [optionId, setOptionId] = useState<OptionId | null>(null); // jamais présélectionnée
  const [party, setParty] = useState<FullParty>(() => initialParty(content, state, mission, now));
  /** Vrai dès que l'écran est en train de se fermer (lancement ou refus) : un double appui ne refait rien. */
  const leaving = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const isStory = mission.kind === "histoire";
  const location = missionLocationName(content, mission.id);
  const options = launchOptions(mission);
  const refusal = declineOption(mission);
  const awaitingOption = mission.choice !== undefined && optionId === null;
  const instances = activeInstancesOfMission(state, mission.id);
  const hasItemReward = hasItemRewardOf(content, mission);

  const breakdown = teamBreakdown(content, state, mission.id, party, optionId, now);
  const { summary, canLaunch } = teamSummary(content, mission, party, breakdown, awaitingOption);
  const lines = powerLines(content, breakdown);
  const team: TeamProps = { mission, state, party, now, onChange: setParty };

  const onLaunch = (): void => {
    if (leaving.current || !canLaunch) return;
    leaving.current = true;
    // L'effet du chef couvre l'écran ; au plus fort, la mission part et l'écran se ferme dessous.
    playLaunchFx(launchFxOf(party.heroIds[0]), () => {
      // La permission de notification est demandée par l'état applicatif à la première mission lancée.
      const launched = launchMission(mission.id, party, optionId);
      if (!launched.ok) {
        leaving.current = false;
        toast.show(`Lancement impossible. ${launched.notHydrated === true ? "Ta partie n'est pas encore chargée." : START_ERROR_TEXT[launched.error]}`);
        return;
      }
      if (mounted.current) pop(); // sinon le joueur est déjà sorti avec le bouton Retour
      toast.show(teamLaunchToast(content, party, breakdown.durationMs));
    });
  };

  const canDecline = refusal !== undefined && checkDecline(content, state, mission.id, refusal.id) === null;
  const onDecline = (): void => {
    if (leaving.current || refusal === undefined) return;
    if (!declineMission(mission.id, refusal.id)) {
      toast.show("Impossible pour le moment.");
      return;
    }
    leaving.current = true;
    pop();
    toast.show(isStory ? "Chapitre laissé de côté. Il reste ouvert." : "Contrat laissé de côté. Il reste disponible.");
  };

  const onCollect = (instanceId: string): void => {
    const result = collectMission(instanceId);
    if (result !== null) push({ name: "result", result, fromRoute: { name: "missionDetail", missionId: mission.id } });
  };

  return (
    <ScreenFrame
      header={
        <SceneBanner
          scene={isSceneName(mission.scene) ? mission.scene : "ravin"}
          height={SCENE_HEIGHT}
          accessibilityLabel={`Décor${NBSP}: ${lookup(content.scenes, mission.scene)?.name ?? mission.name}`}
        >
          <View style={styles.sceneBody}>
            <View style={styles.sceneTitle}>
              <IconButton icon="back" onPress={pop} accessibilityLabel="Retour" testID="mission-back" />
              <View style={styles.fill}>
                <AppText variant="overline" color={color.brass300}>
                  {isStory ? "Chapitre" : "Contrat"}
                </AppText>
                <AppText variant="h3" accessibilityRole="header" numberOfLines={2}>
                  {mission.name}
                </AppText>
              </View>
            </View>
            <View style={styles.teamRow}>
              <SlotRow family="hero" {...team} />
              <ChanceGauge breakdown={breakdown} known={party.heroIds.length > 0 && !awaitingOption} />
            </View>
            <View style={styles.supportRow}>
              <SlotRow family="troop" {...team} />
              <SlotRow family="consumable" {...team} />
            </View>
          </View>
        </SceneBanner>
      }
      footer={
        <>
          <Reserve {...team} />
          <AppText
            variant="caption"
            color={canLaunch ? color.parch100 : color.parch300}
            align="center"
            accessibilityLiveRegion="polite"
            testID="mission-summary"
          >
            {summary}
          </AppText>
          <Button label="Lancer la mission" size="lg" disabled={!canLaunch} onPress={onLaunch} testID="mission-launch" />
        </>
      }
      testID="mission-detail-screen"
    >
      {instances.length > 0 && (
        <Card style={styles.first}>
          {instances.map((instance, index) => (
            <View key={instance.id} style={index > 0 ? styles.instanceDivider : undefined}>
              {instance.status === "ready" ? (
                <ReadyInstance instance={instance} onCollect={onCollect} />
              ) : (
                <RunningInstance instance={instance} />
              )}
            </View>
          ))}
        </Card>
      )}

      <AppText variant="body" color={color.parch300} style={styles.description}>
        {mission.description}
      </AppText>
      {location !== undefined && (
        <LocationLine name={location} accessibilityLabel={spokenLocation(location)} style={styles.location} />
      )}
      <View style={styles.traits}>
        {mission.traits.map((traitId) => {
          const trait = lookup(content.traits, traitId);
          if (trait === undefined) return null;
          return (
            <Chip
              key={traitId}
              icon="alert"
              iconColor={color.rust300}
              color={color.parch100}
              label={trait.name}
              accessibilityLabel={`${trait.name}. ${trait.description}`}
            />
          );
        })}
      </View>

      {mission.choice !== undefined && (
        <>
          <SectionHeader title="Ton approche" />
          <AppText variant="bodyStrong" style={styles.prompt}>
            {mission.choice.prompt}
          </AppText>
          <ChoiceGroup accessibilityLabel={mission.choice.prompt}>
            {options.map((option) => {
              const { hint, tone } = optionHint(option);
              return (
                <ChoiceCard
                  key={option.id}
                  label={option.label}
                  hint={hint}
                  hintTone={tone}
                  selected={optionId === option.id}
                  onPress={() => setOptionId(option.id)}
                  testID={`option-${option.id}`}
                />
              );
            })}
          </ChoiceGroup>
          {refusal !== undefined && (
            <View style={styles.refusal}>
              <Button
                label={refusal.label}
                variant="ghost"
                onPress={onDecline}
                disabled={!canDecline}
                accessibilityHint="Aucun héros n'est envoyé. La mission reste disponible."
                testID="mission-decline"
              />
              <AppText variant="caption" color={color.parch500} align="center">
                Aucun héros envoyé. Tu pourras y revenir plus tard.
              </AppText>
            </View>
          )}
        </>
      )}

      <SectionHeader title="Puissance de l'équipe" />
      <Card>
        {lines.length === 0 ? (
          <AppText variant="caption" color={color.parch300}>
            Glisse un héros de la réserve vers un emplacement, ou appuie dessus.
          </AppText>
        ) : (
          <>
            {lines.map((line) => (
              <View key={line.key} style={styles.powerLine}>
                <View style={styles.fill}>
                  <AppText variant="bodyStrong" color={line.kind === "ability" ? color.brass300 : color.parch100}>
                    {line.label}
                  </AppText>
                  {line.detail !== undefined && (
                    <AppText variant="caption" color={color.parch300}>
                      {line.detail}
                    </AppText>
                  )}
                </View>
                {line.amount !== null && (
                  <AppText variant="bodyStrong" style={styles.tabular}>
                    {line.amount}
                  </AppText>
                )}
              </View>
            ))}
            <View style={[styles.powerLine, styles.powerTotal]}>
              <AppText variant="bodyStrong" style={styles.fill}>
                Puissance totale
              </AppText>
              <AppText variant="stat" color={color.brass300} testID="mission-power">
                {breakdown.power}
              </AppText>
            </View>
          </>
        )}
        {mission.troopSlots > 0 && state.troops.length === 0 && (
          <AppText variant="caption" color={color.parch500} style={styles.legend}>
            Pas encore de bataillon. Recrutes-en au Camp, avec ton or.
          </AppText>
        )}
      </Card>

      <SectionHeader title="Récompenses" />
      <Card>
        <MissionChips mission={mission} accessibilityLabel={`${spokenRewards(content, mission)}.`} />
        {breakdown.durationMs < mission.durationSec * 1000 && (
          <AppText variant="caption" color={color.verd300} style={styles.legend}>
            {`Durée raccourcie${NBSP}: ${formatDuration(breakdown.durationMs / 1000)}.`}
          </AppText>
        )}
        <AppText variant="caption" color={color.parch300} style={styles.legend}>
          {mission.heroSlots > 1 ? "L'XP est partagée entre les héros. " : ""}
          {`En cas d'échec${NBSP}: un peu d'XP, ni or ni objet, et des blessés.`}
        </AppText>
        {hasItemReward && (
          <AppText variant="caption" color={color.parch300}>
            {ITEM_ONCE_NOTE}
          </AppText>
        )}
      </Card>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tabular: { fontVariant: ["tabular-nums"] },
  // ----- Décor et emplacements -----
  // Toute la hauteur du décor : `SceneBanner` aligne ses enfants en bas, avec 12 dp de marge.
  sceneBody: { height: SCENE_HEIGHT - space.s4, marginHorizontal: -space.s12, marginBottom: -space.s8 },
  sceneTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.s4,
    marginHorizontal: -space.s4,
    paddingRight: space.s12,
    paddingVertical: space.s4,
    backgroundColor: color.scrim,
  },
  teamRow: { flex: 1, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  supportRow: { flexDirection: "row", justifyContent: "space-between" },
  slotRow: { flexDirection: "row" },
  gauge: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 84,
    marginBottom: space.s8,
    marginRight: space.s8,
    paddingVertical: space.s4,
    paddingHorizontal: space.s8,
    borderRadius: 12,
    backgroundColor: color.scrim,
  },
  // ----- Contenu -----
  first: { marginTop: space.s12 },
  description: { marginTop: space.s12 },
  location: { marginTop: space.s8 },
  traits: { flexDirection: "row", flexWrap: "wrap", gap: space.s8, marginTop: space.s12 },
  legend: { marginTop: space.s12 },
  prompt: { marginBottom: space.s12 },
  refusal: { marginTop: space.s8, gap: space.s4 },
  instance: { gap: space.s8 },
  instanceDivider: {
    marginTop: space.s12,
    paddingTop: space.s12,
    borderTopWidth: border.thin,
    borderTopColor: color.ink600,
  },
  readyRow: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  powerLine: { flexDirection: "row", alignItems: "center", gap: space.s12, paddingVertical: space.s4 },
  powerTotal: { marginTop: space.s8, paddingTop: space.s8, borderTopWidth: border.thin, borderTopColor: color.ink600 },
  // ----- Réserve -----
  reserve: { flexGrow: 0, marginHorizontal: -space.s16 },
  reserveContent: { paddingHorizontal: space.s12, flexGrow: 1 },
  reserveFamily: { flexDirection: "row" },
  reserveDivider: { marginLeft: space.s8, paddingLeft: space.s8, borderLeftWidth: border.thin, borderLeftColor: color.ink600 },
  reserveItem: { width: 82, alignItems: "center", gap: space.s4 },
  reserveHp: { alignSelf: "stretch", marginHorizontal: space.s8 },
});
