// Détail d'une mission, sur UNE page : le décor et l'histoire, le coffre au milieu avec la durée et la
// chance, les emplacements ronds, l'approche, la réserve par famille, le bouton. Rien à faire défiler.
// Ce qui se lit moins souvent s'ouvre d'un appui : le coffre (récompenses exactes), la chance (d'où vient
// la puissance), un adversaire (ce que c'est), l'histoire (texte entier).
// Poser : glisser, ou appuyer (première place libre). Retirer : appuyer sur le jeton posé, ou le ramener dans la réserve.
// L'écran ne calcule rien : chance, durée et refus viennent de `teamBreakdown` (moteur).
// L'état local (approche, équipe) appartient à UNE mission : il repart de zéro quand `missionId` change.
import React, { useEffect, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Vibration, View, useWindowDimensions } from "react-native";

import {
  AppHeader,
  AppText,
  Button,
  Chest,
  DragBoard,
  Draggable,
  DropZone,
  EmptyState,
  HpBar,
  Icon,
  IconButton,
  SceneBanner,
  ScreenFrame,
  Sheet,
  Slot,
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
  lookup,
  missionChest,
  partyOfInstance,
  spokenDuration,
  splitParagraphs,
  teamBreakdown,
} from "../game/engine";
import type { ChoiceDef, FullParty, GameState, MissionDef, MissionInstance, OptionId, TeamBreakdown } from "../game/engine";
import { useNavActions, useToast } from "../nav";
import { collectMission, declineMission, launchMission, useGame, useNow } from "../state/store";
import { border, chanceBand as chanceBandLook, color, radius, rarity as rarityLook, size, space } from "../theme";
import { playLaunchFx } from "./LaunchFxHost";
import { RewardRow, toneOf } from "./RewardRow";
import { missionRewards, spokenRewardList } from "./chestView";
import type { RewardView } from "./chestView";
import { START_ERROR_TEXT, instanceRemainingMs, missionLocationName, optionHint } from "./shared";
import {
  acceptsMember,
  addMember,
  answeredTraits,
  answersMission,
  asMember,
  initialParty,
  launchFxOf,
  launchLabel,
  membersOf,
  offeredFamilies,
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

const SLOT_SIZE = { hero: 58, small: 42 } as const;
const TOKEN_SIZE = { hero: 52, small: 38, reserve: 46 } as const;
const CHEST_SIZE = { normal: 128, compact: 88 } as const;
/** Sous cette hauteur (petits téléphones), coffre et histoire se resserrent : tout reste sur la page. */
const COMPACT_HEIGHT = 700;
/** Au-delà, la réserve passe sur deux rangées si la hauteur le permet (une dizaine de héros d'un coup d'œil). */
const ONE_ROW_MAX = 5;
const TWO_ROWS_MIN_HEIGHT = 800;

const FAMILY_LOOK: Record<Family, { slot: string; tab: string; icon: IconName; none: string }> = {
  hero: { slot: "Héros", tab: "Héros", icon: "heroes", none: "Tous tes héros sont de l'équipe." },
  troop: { slot: "Bataillon", tab: "Troupes", icon: "troop", none: "Aucun bataillon. Recrutes-en au Camp." },
  consumable: { slot: "Consommable", tab: "Objets", icon: "scroll", none: "Rien en stock. Achètes-en au Camp." },
};

// ---------------------------------------------------------------------------------------------------
// Équipes déjà parties sur cette mission
// ---------------------------------------------------------------------------------------------------

function InstancePill({ instance, onCollect }: { instance: MissionInstance; onCollect: (instanceId: string) => void }): React.JSX.Element {
  const now = useNow();
  const name = partyLabel(content, partyOfInstance(instance));
  if (instance.status === "ready") {
    return (
      <Pressable
        onPress={() => onCollect(instance.id)}
        accessibilityRole="button"
        accessibilityLabel={`Ouvrir le coffre, ${name}`}
        testID={`collect-${instance.id}`}
        style={[styles.pill, styles.pillReady]}
      >
        <AppText variant="smallStrong" color={color.ink900} numberOfLines={1}>
          {`Coffre à ouvrir · ${name}`}
        </AppText>
      </Pressable>
    );
  }
  const remaining = instanceRemainingMs(instance, now);
  return (
    <View
      accessible
      accessibilityLabel={`En cours${NBSP}: ${name}, retour dans ${spokenDuration(Math.ceil(remaining / 1000))}.`}
      style={styles.pill}
    >
      <Icon name="clock" size={size.iconSmall} color={color.brass300} />
      <AppText variant="smallStrong" color={color.brass300} numberOfLines={1} style={styles.tabular}>
        {`${name} · ${formatCountdown(remaining)}`}
      </AppText>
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
  /** Famille montrée par la réserve. */
  onFamily: (family: Family) => void;
}

function TeamSlot({ family, index, mission, state, party, now, onChange, onFamily }: TeamProps & { family: Family; index: number }): React.JSX.Element {
  const look = FAMILY_LOOK[family];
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
      {({ active, over }) => {
        const slot = (
          <Slot
            size={big ? SLOT_SIZE.hero : SLOT_SIZE.small}
            state={over ? "over" : active ? "active" : view !== null ? "filled" : open ? "empty" : "locked"}
            label={view?.name ?? (open ? look.slot : `${look.slot}, pose d'abord un héros`)}
            icon={big ? "plus" : look.icon}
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
        );
        // Un emplacement vide montre, d'un appui, qui peut y aller.
        return view !== null ? (
          slot
        ) : (
          <Pressable onPress={() => onFamily(family)} accessibilityRole="button" accessibilityLabel={`${look.slot}, emplacement libre`}>
            {slot}
          </Pressable>
        );
      }}
    </DropZone>
  );
}

function Slots({ family, ...team }: TeamProps & { family: Family }): React.JSX.Element {
  return (
    <>
      {Array.from({ length: slotCount(team.mission, family) }, (_, index) => (
        <TeamSlot key={index} family={family} index={index} {...team} />
      ))}
    </>
  );
}

// ---------------------------------------------------------------------------------------------------
// Durée, coffre, chance
// ---------------------------------------------------------------------------------------------------

/** La chance en grand. Un tiret tant qu'elle n'a pas de sens (pas de héros, pas d'approche). */
function ChanceGauge({ breakdown, known, onPress }: { breakdown: TeamBreakdown; known: boolean; onPress: () => void }): React.JSX.Element {
  const look = chanceBandLook[chanceBand(breakdown.chance)];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={known ? `${formatChance(breakdown.chance)} de réussite, ${look.label}` : "Chance de réussite inconnue"}
      accessibilityHint="Montre d'où vient la puissance"
      style={styles.plate}
      testID="mission-chance"
    >
      <AppText variant="h2" color={known ? look.color : color.parch500} style={styles.tabular}>
        {known ? formatChance(breakdown.chance) : "—"}
      </AppText>
      <AppText variant="small" color={known ? look.color : color.parch300}>
        {known ? look.label : "Réussite"}
      </AppText>
    </Pressable>
  );
}

function RewardStrip({ rewards }: { rewards: readonly RewardView[] }): React.JSX.Element {
  return (
    <View style={styles.strip}>
      {rewards.map((reward) => (
        <View key={reward.key} style={styles.stripItem}>
          <Icon
            name={reward.icon}
            size={size.iconSmall}
            color={reward.rarity !== null ? rarityLook[reward.rarity].color : reward.kind === "gold" ? color.brass300 : color.verd300}
          />
          <AppText variant="smallStrong" style={styles.tabular}>
            {reward.value}
          </AppText>
        </View>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Approche : une rangée de choix, refus compris
// ---------------------------------------------------------------------------------------------------

function Choices({ choice, selected, onSelect }: { choice: ChoiceDef; selected: OptionId | null; onSelect: (id: OptionId) => void }): React.JSX.Element {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={choice.prompt} style={styles.choices}>
      {choice.options.map((option) => {
        const { hint, tone } = option.decline === true ? { hint: undefined, tone: "neutral" as const } : optionHint(option);
        const chosen = option.id === selected;
        return (
          <Pressable
            key={option.id}
            onPress={() => onSelect(option.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: chosen }}
            accessibilityLabel={hint !== undefined ? `${option.label}. ${hint}` : option.label}
            android_ripple={{ color: color.ripple }}
            testID={`option-${option.id}`}
            style={[styles.choice, chosen && styles.choiceOn]}
          >
            <AppText variant="smallStrong" align="center" numberOfLines={3} color={chosen ? color.brass300 : color.parch100}>
              {option.label}
            </AppText>
            {hint !== undefined && (
              <AppText
                variant="small"
                align="center"
                numberOfLines={1}
                color={tone === "safer" ? color.verd300 : tone === "riskier" ? color.rust300 : color.parch300}
              >
                {hint}
              </AppText>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Réserve (pied) : une famille à la fois
// ---------------------------------------------------------------------------------------------------

function ReserveToken({ view, answers, onTap }: { view: TokenView; answers: boolean; onTap: () => void }): React.JSX.Element {
  return (
    <Draggable
      id={`reserve-${view.member.family}-${view.member.id}`}
      payload={view.member}
      scrollAxis="horizontal"
      disabled={!view.available}
      onTap={onTap}
      accessibilityLabel={answers ? `${view.spoken}, efficace contre ces adversaires` : view.spoken}
      accessibilityHint="Appuie pour l'ajouter à l'équipe, ou glisse-le sur un emplacement"
      testID={`reserve-${view.member.id}`}
    >
      {({ dragging }) => (
        <View style={styles.reserveItem}>
          <View>
            <Token
              emblem={view.emblem}
              tone={toneOf(view.member)}
              size={TOKEN_SIZE.reserve}
              badge={view.badge}
              dimmed={!view.available}
              lifted={dragging}
            />
            {answers && !dragging && (
              <View style={styles.answer}>
                <Icon name="power" size={12} color={color.ink900} />
              </View>
            )}
          </View>
          {!dragging && (
            <>
              {view.hp !== null && <HpBar value={view.hp.value} max={view.hp.max} style={styles.reserveHp} />}
              <AppText variant="small" color={view.available ? color.parch100 : color.parch500} align="center" numberOfLines={1}>
                {view.label}
              </AppText>
            </>
          )}
        </View>
      )}
    </Draggable>
  );
}

function Reserve({ family, onFamily, ...team }: TeamProps & { family: Family }): React.JSX.Element {
  const { mission, state, party, now, onChange } = team;
  const dragActive = useDragActive();
  const { height } = useWindowDimensions();
  const reserve = reserveTokens(content, state, mission, party, now);
  const views = reserve[family];
  const families = offeredFamilies(mission);
  const twoRows = views.length > ONE_ROW_MAX && height >= TWO_ROWS_MIN_HEIGHT;
  const half = Math.ceil(views.length / 2);
  const rows = twoRows ? [views.slice(0, half), views.slice(half)] : [views];

  const add = (member: Member): void => {
    const next = addMember(mission, party, member);
    if (next === party) return;
    onChange(next);
    // Famille au complet : la réserve passe à la suivante qui a une place et quelqu'un à proposer.
    if (membersOf(next, family).length < slotCount(mission, family)) return;
    const following = families
      .slice(families.indexOf(family) + 1)
      .find((other) => membersOf(next, other).length < slotCount(mission, other) && reserve[other].some((v) => v.available));
    if (following !== undefined) onFamily(following);
  };

  return (
    <View>
      <View accessibilityRole="tablist" style={styles.tabs}>
        {families.map((other) => {
          const look = FAMILY_LOOK[other];
          const on = other === family;
          const count = `${membersOf(party, other).length}/${slotCount(mission, other)}`;
          return (
            <Pressable
              key={other}
              onPress={() => onFamily(other)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${look.tab}, ${count} dans l'équipe`}
              testID={`family-${other}`}
              hitSlop={space.s8}
              style={[styles.tab, on && styles.tabOn]}
            >
              <Icon name={look.icon} size={size.iconSmall} color={on ? color.brass300 : color.parch500} />
              <AppText variant="smallStrong" color={on ? color.brass300 : color.parch500} style={styles.tabular}>
                {`${look.tab} ${count}`}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {views.length === 0 ? (
        <View style={[styles.reserve, styles.reserveEmpty]}>
          <AppText variant="caption" color={color.parch500} align="center">
            {membersOf(party, family).length > 0 && family !== "hero" ? "Tout est dans l'équipe." : FAMILY_LOOK[family].none}
          </AppText>
        </View>
      ) : (
        <ScrollView
          key={family}
          horizontal
          scrollEnabled={!dragActive}
          showsHorizontalScrollIndicator={false}
          style={styles.reserve}
          contentContainerStyle={styles.reserveContent}
          testID="reserve"
        >
          <View>
            {rows.map((row, index) => (
              <View key={index} style={styles.reserveRow}>
                {row.map((view) => (
                  <ReserveToken
                    key={view.member.id}
                    view={view}
                    answers={answersMission(content, state, mission, view.member)}
                    onTap={() => add(view.member)}
                  />
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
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

/** La feuille ouverte : une seule à la fois. */
type Panel = { kind: "chest" } | { kind: "power" } | { kind: "story" } | { kind: "trait"; traitId: string };

function MissionDetailBody({ mission }: { mission: MissionDef }): React.JSX.Element {
  const state = useGame();
  // Un héros blessé redevient disponible avec le temps : la réserve et le pied dépendent de l'heure.
  const now = useNow();
  const { pop, push } = useNavActions();
  const toast = useToast();
  const [optionId, setOptionId] = useState<OptionId | null>(null); // jamais présélectionnée
  const [party, setParty] = useState<FullParty>(() => initialParty(content, state, mission, now));
  const [family, setFamily] = useState<Family>("hero");
  const [panel, setPanel] = useState<Panel | null>(null);
  /** Vrai dès que l'écran est en train de se fermer (lancement ou refus) : un double appui ne refait rien. */
  const leaving = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const compact = useWindowDimensions().height < COMPACT_HEIGHT;
  const isStory = mission.kind === "histoire";
  const location = missionLocationName(content, mission.id);
  const refusal = declineOption(mission);
  const refusing = refusal !== undefined && optionId === refusal.id;
  const awaitingOption = mission.choice !== undefined && optionId === null;
  const instances = activeInstancesOfMission(state, mission.id);
  const ready = instances.find((instance) => instance.status === "ready");
  const chest = missionChest(content, state, mission);
  const rewards = missionRewards(content, state, mission);
  const text = isStory ? (mission.intro ?? mission.description) : mission.description;

  const breakdown = teamBreakdown(content, state, mission.id, party, optionId, now);
  const summary = teamSummary(content, mission, party, breakdown, awaitingOption);
  const known = party.heroIds.length > 0 && !awaitingOption && !refusing;
  const lines = powerLines(content, breakdown);
  const answered = answeredTraits(content, breakdown);
  const team: TeamProps = { mission, state, party, now, onChange: setParty, onFamily: setFamily };

  const onLaunch = (): void => {
    if (leaving.current || !summary.canLaunch) return;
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

  const trait = panel?.kind === "trait" ? lookup(content.traits, panel.traitId) : undefined;
  const closePanel = (): void => setPanel(null);

  return (
    <ScreenFrame
      padded={false}
      contentStyle={styles.stage}
      footer={
        <>
          {/* Un jeton posé qu'on ramène à la réserve quitte l'équipe. */}
          <DropZone
            id="reserve"
            accepts={(payload) => {
              const member = asMember(payload);
              return member !== null && membersOf(party, member.family).includes(member.id);
            }}
            onDrop={(payload) => {
              const member = asMember(payload);
              if (member !== null) setParty(removeMember(party, member));
            }}
          >
            <Reserve {...team} family={family} />
          </DropZone>
          {refusing ? (
            <Button label="Laisser cette mission" variant="secondary" size="lg" disabled={!canDecline} onPress={onDecline} testID="mission-decline" />
          ) : ready !== undefined && !summary.canLaunch ? (
            // Une équipe est revenue et aucune autre n'est prête à partir : le coffre d'abord.
            <Button label="Ouvrir le coffre" size={compact ? "md" : "lg"} onPress={() => onCollect(ready.id)} testID="mission-open-chest" />
          ) : (
            <Button
              label={launchLabel(breakdown, summary)}
              accessibilityLabel={summary.canLaunch ? `Lancer la mission. ${summary.summary}` : summary.summary}
              size={compact ? "md" : "lg"}
              disabled={!summary.canLaunch}
              onPress={onLaunch}
              testID="mission-launch"
            />
          )}
        </>
      }
      testID="mission-detail-screen"
    >
      <SceneBanner scene={isSceneName(mission.scene) ? mission.scene : "ravin"} style={styles.backdrop} />

      <View style={styles.title}>
        <IconButton icon="back" onPress={pop} accessibilityLabel="Retour" testID="mission-back" />
        <View style={styles.fill}>
          <AppText variant="h2" accessibilityRole="header" numberOfLines={2}>
            {mission.name}
          </AppText>
          {location !== undefined && location !== mission.name && (
            <AppText variant="small" color={color.parch300} numberOfLines={1}>
              {location}
            </AppText>
          )}
        </View>
      </View>

      <View style={styles.pills}>
        {mission.traits.map((traitId) => {
          const def = lookup(content.traits, traitId);
          if (def === undefined) return null;
          const ok = answered.includes(traitId);
          return (
            <Pressable
              key={traitId}
              onPress={() => setPanel({ kind: "trait", traitId })}
              accessibilityRole="button"
              accessibilityLabel={`${def.name}. ${ok ? "Ton équipe sait y répondre." : def.description}`}
              hitSlop={space.s8}
              style={[styles.pill, ok && styles.pillOk]}
            >
              <Icon name={ok ? "check" : "alert"} size={size.iconSmall} color={ok ? color.verd300 : color.rust300} />
              <AppText variant="smallStrong" color={ok ? color.verd300 : color.parch100}>
                {def.name}
              </AppText>
            </Pressable>
          );
        })}
        {instances.map((instance) => (
          <InstancePill key={instance.id} instance={instance} onCollect={onCollect} />
        ))}
      </View>

      <Pressable
        onPress={() => setPanel({ kind: "story" })}
        accessibilityRole="button"
        accessibilityLabel={text}
        accessibilityHint="Ouvre le texte entier"
        style={styles.story}
      >
        <AppText variant="caption" color={color.parch100} numberOfLines={(isStory ? 4 : 2) - (compact ? 1 : 0)} style={styles.italic}>
          {text}
        </AppText>
      </Pressable>

      <View style={styles.center}>
        <View accessible accessibilityLabel={`Durée${NBSP}: ${spokenDuration(Math.round(breakdown.durationMs / 1000))}`} style={styles.plate}>
          <AppText
            variant="h2"
            color={breakdown.durationMs < mission.durationSec * 1000 ? color.verd300 : color.parch100}
            style={styles.tabular}
          >
            {formatDuration(breakdown.durationMs / 1000)}
          </AppText>
          <AppText variant="small" color={color.parch300}>
            Durée
          </AppText>
        </View>
        <Pressable
          onPress={() => setPanel({ kind: "chest" })}
          accessibilityRole="button"
          accessibilityLabel={`${rarityLook[chest].label}${NBSP}: ${spokenRewardList(rewards)}`}
          accessibilityHint="Montre les récompenses"
          style={styles.chest}
          testID="mission-chest"
        >
          <Chest rarity={chest} size={compact ? CHEST_SIZE.compact : CHEST_SIZE.normal} idle />
          <RewardStrip rewards={rewards} />
        </Pressable>
        <ChanceGauge breakdown={breakdown} known={known} onPress={() => setPanel({ kind: "power" })} />
      </View>

      <View style={styles.slots}>
        <View style={styles.slotRow}>
          <Slots family="hero" {...team} />
        </View>
        {(mission.troopSlots > 0 || mission.consumableSlots > 0) && (
          <View style={styles.slotRow}>
            <Slots family="troop" {...team} />
            {mission.troopSlots > 0 && mission.consumableSlots > 0 && <View style={styles.slotGap} />}
            <Slots family="consumable" {...team} />
          </View>
        )}
      </View>

      {mission.choice !== undefined && <Choices choice={mission.choice} selected={optionId} onSelect={setOptionId} />}

      <Sheet visible={panel?.kind === "chest"} onClose={closePanel} title={rarityLook[chest].label} tone={rarityLook[chest].color} testID="sheet-chest">
        {rewards.map((reward) => (
          <RewardRow key={reward.key} reward={reward} />
        ))}
        <AppText variant="caption" color={color.parch500}>
          {`Échec${NBSP}: un peu d'expérience, et des blessés.`}
        </AppText>
      </Sheet>

      <Sheet
        visible={panel?.kind === "power"}
        onClose={closePanel}
        title={`Puissance ${breakdown.power}`}
        subtitle={known ? `${formatChance(breakdown.chance)} de réussite` : undefined}
        testID="sheet-power"
      >
        {lines.length === 0 ? (
          <AppText variant="body" color={color.parch300}>
            Pose un héros pour voir ta puissance.
          </AppText>
        ) : (
          lines.map((line) => (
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
                <AppText variant="stat" style={styles.tabular}>
                  {line.amount}
                </AppText>
              )}
            </View>
          ))
        )}
      </Sheet>

      <Sheet visible={panel?.kind === "story"} onClose={closePanel} title={mission.name} subtitle={location} tone={color.copper300} testID="sheet-story">
        {splitParagraphs(text).map((paragraph, index) => (
          <AppText key={index} variant="reading">
            {paragraph}
          </AppText>
        ))}
      </Sheet>

      <Sheet visible={trait !== undefined} onClose={closePanel} title={trait?.name ?? ""} tone={color.rust300} testID="sheet-trait">
        <AppText variant="body">{trait?.description ?? ""}</AppText>
      </Sheet>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tabular: { fontVariant: ["tabular-nums"] },
  italic: { fontStyle: "italic" },
  // Toute la hauteur libre ; la page ne défile que si un texte agrandi la fait déborder.
  stage: { flexGrow: 1 },
  backdrop: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, height: "100%" },
  title: { flexDirection: "row", alignItems: "center", paddingRight: space.s16, paddingVertical: space.s4, backgroundColor: color.scrim },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: space.s8, paddingHorizontal: size.screenMargin, paddingTop: space.s8 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.s4,
    minHeight: size.chip,
    maxWidth: "100%",
    paddingHorizontal: space.s12,
    borderRadius: radius.pill,
    borderWidth: border.thin,
    borderColor: color.ink600,
    backgroundColor: color.scrim,
  },
  pillOk: { borderColor: color.verd500 },
  pillReady: { borderColor: color.brass500, backgroundColor: color.brass500 },
  story: { marginHorizontal: size.screenMargin, marginTop: space.s8, paddingHorizontal: space.s12, paddingVertical: space.s8, borderRadius: radius.card, backgroundColor: color.scrim },
  center: { flexGrow: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.s8, paddingVertical: space.s4 },
  plate: {
    width: 88,
    minHeight: size.touch,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: space.s4,
    borderRadius: radius.card,
    backgroundColor: color.scrim,
  },
  chest: { alignItems: "center" },
  strip: {
    flexDirection: "row",
    gap: space.s8,
    minHeight: size.chip,
    alignItems: "center",
    paddingHorizontal: space.s12,
    borderRadius: radius.pill,
    backgroundColor: color.scrim,
  },
  stripItem: { flexDirection: "row", alignItems: "center", gap: 3 },
  slots: { paddingBottom: space.s4 },
  slotRow: { flexDirection: "row", justifyContent: "center" },
  slotGap: { width: space.s16 },
  choices: { flexDirection: "row", gap: space.s8, paddingHorizontal: size.screenMargin, paddingBottom: space.s8 },
  choice: {
    flex: 1,
    minHeight: size.touch,
    justifyContent: "center",
    paddingHorizontal: space.s8,
    paddingVertical: space.s4,
    borderRadius: radius.card,
    borderWidth: border.medium,
    borderColor: color.ink600,
    backgroundColor: color.ink800,
    overflow: "hidden",
  },
  choiceOn: { borderColor: color.brass500, backgroundColor: color.tintBrass },
  powerLine: { flexDirection: "row", alignItems: "center", gap: space.s12 },
  // ----- Réserve -----
  tabs: { flexDirection: "row", justifyContent: "center", gap: space.s8, marginBottom: space.s8 },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.s4,
    flex: 1,
    minHeight: 32,
    borderRadius: radius.pill,
    backgroundColor: color.ink800,
  },
  tabOn: { backgroundColor: color.tintBrass },
  reserve: { flexGrow: 0, minHeight: 78, marginHorizontal: -space.s16 },
  reserveEmpty: { alignItems: "center", justifyContent: "center", paddingHorizontal: space.s24 },
  reserveContent: { paddingHorizontal: space.s12, paddingTop: space.s4, flexGrow: 1, justifyContent: "center" },
  reserveRow: { flexDirection: "row", paddingBottom: space.s4 },
  reserveItem: { width: 67, alignItems: "center", gap: space.s4 },
  reserveHp: { alignSelf: "stretch", marginHorizontal: space.s8 },
  answer: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: color.verd500,
  },
});
