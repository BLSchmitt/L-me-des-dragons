// Détail d'une mission, sur UNE page, de haut en bas comme on la joue : le décor, l'adversaire et l'histoire ;
// l'approche ; ce qu'elle change (le coffre, le cadran de la demande avec la chance, la durée, les
// blessures) ; l'équipe ; la réserve et le bouton. Rien à faire défiler.
// Ce qui se lit moins souvent s'ouvre d'un appui : le coffre (récompenses exactes), le cadran (d'où vient la
// puissance), les blessures (ce que chacun risque), un adversaire (ce que c'est), l'histoire (texte entier).
// Poser : glisser, ou appuyer (première place libre). Retirer : appuyer sur le jeton posé, ou le ramener dans
// la réserve. Un blessé ne se pose pas : un appui propose d'aller le soigner.
// L'approche change ce que la mission demande : le cadran TOURNE vers la nouvelle demande, et la chance, la
// durée, le coffre, les blessures et la puissance des jetons changent avec lui. L'équipe posée reste.
// L'écran ne calcule rien : chance, durée, blessures et refus viennent de `teamBreakdown` (moteur).
// L'état local (approche, équipe) appartient à UNE mission : il repart de zéro quand `missionId` change, et reste
// quand on passe par la fiche d'un héros ou par un coffre (voir `mountedRoutes`).
import React, { useEffect, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Vibration, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  AppHeader,
  AppText,
  Button,
  CHEST_BOX,
  Chest,
  DragBoard,
  Draggable,
  DropZone,
  EmptyState,
  FoeArt,
  HeroPortrait,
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
import { BrokenHeart } from "../components/BrokenHeart";
import { CROWN } from "../components/DemandDial";
import { Pop } from "../components/Pop";
import { content } from "../data";
import {
  activeInstancesOfMission,
  chanceBand,
  checkDecline,
  declineOption,
  demandOf,
  effectiveMission,
  formatChance,
  formatCountdown,
  lookup,
  missionTexts,
  partyOfInstance,
  spokenDuration,
  splitParagraphs,
  teamBreakdown,
} from "../game/engine";
import type { FullParty, GameState, HeroId, MissionDef, MissionInstance, OptionId, Stat, TeamBreakdown } from "../game/engine";
import { useNavActions, useToast } from "../nav";
import { playSound, soundForHero, soundForTroop } from "../services/gameSound";
import type { SoundId } from "../services/gameSound";
import { declineMission, launchMission, useGame, useNow } from "../state/store";
import { border, chanceBand as chanceBandLook, color, radius, rarity as rarityLook, size, space } from "../theme";
import { playLaunchFx } from "./LaunchFxHost";
import { useOpenResult } from "./ResultScreen";
import { RewardRow, toneOf } from "./RewardRow";
import { spokenRewardList } from "./chestView";
import type { RewardView } from "./chestView";
import { Demand, LevelDisc, MissionSigns, useTimeScale } from "./missionMarks";
import {
  START_ERROR_TEXT,
  demandText,
  instanceRemainingMs,
  lockOathId,
  mainHeroLevel,
  missionLocationName,
  missionOverline,
  repeatLabel,
  scaledDurationMs,
} from "./shared";
import { STAT_LOOK } from "./statView";
import {
  acceptsMember,
  addMember,
  addRefusedText,
  answeredTraits,
  answersMission,
  approachViews,
  asMember,
  emptyReserveText,
  initialParty,
  launchFxOf,
  launchLabel,
  lossLabel,
  membersOf,
  missionFacts,
  offeredFamilies,
  partyLabel,
  placeMember,
  powerLines,
  removeMember,
  reserveTokens,
  riskViews,
  slotCount,
  slotsOpen,
  stillReady,
  teamLaunchToast,
  teamSummary,
  tokenOf,
  worstRisk,
  woundLabel,
} from "./teamView";
import type { ApproachView, Family, Member, RiskView, TokenView } from "./teamView";

const NBSP = "\u00A0";

/** Sous un jeton de la réserve : sa vie, son nom, les marges. */
const RESERVE_LABEL = 38;
const APPROACH_DIAL = 44;
const PATH_MARK = 20;
/** Au-delà, la réserve passe sur deux rangées si la hauteur le permet (une dizaine de héros d'un coup d'œil). */
const ONE_ROW_MAX = 5;
const TWO_ROWS_MIN_HEIGHT = 840;

/** Tailles de la page (dp). Tout tient sans défiler à 360 × 740, équipe complète et trois approches. */
interface Scale {
  dial: number;
  chest: number;
  foe: number;
  hero: number;
  small: number;
  /** Jetons de la réserve. */
  reserve: number;
  /** Lignes du récit, dans le bandeau. */
  story: number;
  button: "md" | "lg";
  /** Tous les emplacements sur une seule rangée. */
  oneRow: boolean;
}

const SCALES = {
  tiny: { dial: 64, chest: 58, foe: 74, hero: 40, small: 28, reserve: 36, story: 2, button: "md", oneRow: true },
  small: { dial: 74, chest: 64, foe: 74, hero: 46, small: 34, reserve: 38, story: 2, button: "md", oneRow: false },
  normal: { dial: 102, chest: 80, foe: 102, hero: 56, small: 42, reserve: 46, story: 4, button: "md", oneRow: false },
  large: { dial: 122, chest: 100, foe: 128, hero: 62, small: 48, reserve: 50, story: 5, button: "lg", oneRow: false },
} as const satisfies Record<string, Scale>;

/** Hauteur de la page : celle de l'écran, sans les barres du téléphone. */
function usePageHeight(): number {
  const insets = useSafeAreaInsets();
  return useWindowDimensions().height - insets.top - insets.bottom;
}

/** En dessous, la question des approches ne s'écrit plus : elle est seulement lue. */
const PROMPT_MIN_HEIGHT = 664;

/** Sans approche à montrer, la page a de la place : elle passe plus tôt à la taille du dessus. */
function useScale(withChoice: boolean): Scale {
  const height = usePageHeight();
  const [small, normal, large] = withChoice ? [640, 740, 820] : [530, 630, 730];
  return height < small ? SCALES.tiny : height < normal ? SCALES.small : height < large ? SCALES.normal : SCALES.large;
}

const FAMILY_LOOK: Record<Family, { slot: string; tab: string; icon: IconName }> = {
  hero: { slot: "Héros", tab: "Héros", icon: "heroes" },
  troop: { slot: "Bataillon", tab: "Troupes", icon: "troop" },
  consumable: { slot: "Consommable", tab: "Objets", icon: "scroll" },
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
        style={styles.pillTouch}
      >
        <View style={[styles.pill, styles.pillReady]}>
          <AppText variant="smallStrong" color={color.ink900} numberOfLines={1}>
            {`Coffre à ouvrir · ${name}`}
          </AppText>
        </View>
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

/** Le bruit d'un membre qu'on pose : celui du héros, celui du bataillon, celui d'un consommable. */
function placeSound(state: GameState, member: Member): SoundId {
  if (member.family === "hero") return soundForHero(member.id);
  if (member.family === "consumable") return "consumable";
  const typeId = state.troops.find((troop) => troop.id === member.id)?.typeId;
  return typeId !== undefined ? soundForTroop(typeId) : "place";
}

interface TeamProps {
  /** La mission telle que l'approche choisie la fait (voir `effectiveMission`). */
  mission: MissionDef;
  state: GameState;
  party: FullParty;
  now: number;
  onChange: (next: FullParty) => void;
  /** Famille montrée par la réserve. */
  onFamily: (family: Family) => void;
}

interface SlotsProps extends TeamProps {
  scale: Scale;
  /** Ce que risque chaque héros posé ; vide tant que l'approche n'est pas choisie. */
  risks: readonly RiskView[];
}

/** Pastille d'un jeton : sa puissance dans la caractéristique demandée, ou le stock d'un consommable. */
function badgeOf(view: TokenView): string | undefined {
  return view.badge ?? (view.power !== null ? String(view.power) : undefined);
}

/** Ce qu'un échec coûterait à ce héros, en coin de son jeton. Rouille : il devrait ensuite se reposer. */
function RiskBadge({ risk }: { risk: RiskView }): React.JSX.Element {
  const tint = risk.grounded ? color.rust300 : color.parch100;
  return (
    <Pop value={risk.onFailure} style={styles.risk}>
      <BrokenHeart size={11} tint={tint} />
      <AppText variant="badge" color={tint} maxFontSizeMultiplier={1.15} style={styles.tabular}>
        {risk.onFailure}
      </AppText>
    </Pop>
  );
}

function TeamSlot({ family, index, mission, state, party, now, onChange, onFamily, scale, risks }: SlotsProps & { family: Family; index: number }): React.JSX.Element {
  const look = FAMILY_LOOK[family];
  const big = family === "hero";
  const id: string | undefined = membersOf(party, family)[index];
  const view = id !== undefined ? tokenOf(content, state, { family, id }, now, demandOf(mission)) : null;
  const risk = big ? risks.find((other) => other.heroId === id) : undefined;
  const side = big ? scale.hero : scale.small;
  const open = slotsOpen(party, family);
  const label = open ? look.slot : `${look.slot}, pose d'abord un héros`;
  return (
    <DropZone
      id={`${family}-${index}`}
      accepts={(payload) => acceptsMember(content, state, mission, party, family, payload, now)}
      onDrop={(payload) => {
        const member = asMember(payload);
        if (member === null) return;
        const next = placeMember(mission, party, member, index);
        if (next === party) return; // reposé dans son propre rond
        playSound(membersOf(party, family).includes(member.id) ? "place" : placeSound(state, member));
        onChange(next);
      }}
      style={scale.oneRow && styles.slotClose}
      testID={`slot-${family}-${index}`}
    >
      {({ active, over }) => {
        const slot = (
          <Slot
            size={side}
            state={over ? "over" : active ? "active" : view !== null ? "filled" : open ? "empty" : "locked"}
            label={view?.name ?? label}
            icon={big ? "plus" : look.icon}
            hideLabel
          >
            {view !== null && (
              <Draggable
                id={`placed-${family}-${view.member.id}`}
                payload={view.member}
                scrollAxis="none"
                onTap={() => {
                  playSound("remove");
                  onChange(removeMember(party, view.member));
                }}
                accessibilityLabel={[view.spoken, "dans l'équipe", ...(risk !== undefined ? [risk.spoken] : [])].join(", ")}
                accessibilityHint="Appuie pour retirer"
                testID={`placed-${view.member.id}`}
              >
                {({ dragging }) => (
                  <View>
                    <Token
                      emblem={view.emblem}
                      portrait={view.portrait}
                      tone={toneOf(view.member)}
                      size={side - 4}
                      badge={badgeOf(view)}
                      lifted={dragging}
                    />
                    {/* Sur un petit jeton, la pastille cacherait le visage : le risque se lit sur la plaque. */}
                    {risk !== undefined && !dragging && !scale.oneRow && <RiskBadge risk={risk} />}
                  </View>
                )}
              </Draggable>
            )}
          </Slot>
        );
        // Un emplacement vide montre, d'un appui, qui peut y aller.
        return view !== null ? (
          slot
        ) : (
          <Pressable
            onPress={() => {
              playSound("tap");
              onFamily(family);
            }}
            accessibilityRole="button"
            accessibilityLabel={open ? `${label}, emplacement libre` : label}
          >
            {slot}
          </Pressable>
        );
      }}
    </DropZone>
  );
}

function Slots({ family, ...team }: SlotsProps & { family: Family }): React.JSX.Element {
  return (
    <>
      {Array.from({ length: slotCount(team.mission, family) }, (_, index) => (
        <TeamSlot key={index} family={family} index={index} {...team} />
      ))}
    </>
  );
}

// ---------------------------------------------------------------------------------------------------
// Ce que l'approche change : coffre, cadran, durée, blessures
// ---------------------------------------------------------------------------------------------------

/** La chance, au centre du cadran. Un tiret tant qu'elle n'a pas de sens (pas de héros, pas d'approche). */
function Chance({ chance, wide }: { chance: number | null; wide: boolean }): React.JSX.Element {
  if (chance === null) {
    return (
      <AppText variant="h2" color={color.parch500}>
        —
      </AppText>
    );
  }
  const look = chanceBandLook[chanceBand(chance)];
  return (
    <Pop value={formatChance(chance)} style={styles.chance}>
      <AppText variant={wide ? "stat" : "bodyStrong"} color={look.color} maxFontSizeMultiplier={1.15} style={styles.tabular}>
        {formatChance(chance)}
      </AppText>
      {wide && (
        <AppText variant="small" color={look.color} maxFontSizeMultiplier={1} style={styles.bandText}>
          {look.label}
        </AppText>
      )}
    </Pop>
  );
}

/** Sous le coffre : l'or et l'expérience. */
function RewardStrip({ rewards }: { rewards: readonly RewardView[] }): React.JSX.Element {
  return (
    <View style={styles.strip}>
      {rewards
        .filter((reward) => reward.rarity === null)
        .map((reward) => (
          <View key={reward.key} style={styles.stripItem}>
            <Icon name={reward.icon} size={14} color={reward.kind === "gold" ? color.brass300 : color.verd300} />
            <AppText variant="smallStrong" style={styles.tabular}>
              {reward.value}
            </AppText>
          </View>
        ))}
    </View>
  );
}

/** Sur le coffre : l'objet promis, par sa seule icône (ses points sont dans la feuille du coffre). */
function RewardGear({ rewards }: { rewards: readonly RewardView[] }): React.JSX.Element {
  return (
    <View style={styles.gears}>
      {rewards.map(
        (reward) =>
          reward.rarity !== null && (
            <View key={reward.key} style={[styles.gear, { borderColor: rarityLook[reward.rarity].color }]}>
              <Icon name={reward.icon} size={16} color={rarityLook[reward.rarity].color} />
            </View>
          ),
      )}
    </View>
  );
}

/** Points de vie perdus : la coche (réussite), puis la croix (échec). */
function Losses({ risk }: { risk: { onSuccess: number; onFailure: number } | null }): React.JSX.Element {
  if (risk === null) {
    return (
      <AppText variant="bodyStrong" color={color.parch500}>
        —
      </AppText>
    );
  }
  return (
    <Pop value={`${risk.onSuccess}/${risk.onFailure}`} style={styles.losses}>
      <Icon name="check" size={12} color={color.verd300} />
      <AppText variant="smallStrong" color={color.verd300} style={styles.tabular}>
        {lossLabel(risk.onSuccess)}
      </AppText>
      <Icon name="close" size={12} color={color.rust300} style={styles.lossGap} />
      <AppText variant="smallStrong" color={color.rust300} style={styles.tabular}>
        {lossLabel(risk.onFailure)}
      </AppText>
    </Pop>
  );
}

// ---------------------------------------------------------------------------------------------------
// Approches : deux ou trois cartes courtes. Le refus est à part, au pied.
// ---------------------------------------------------------------------------------------------------

function Approach({ view, chosen, onSelect }: { view: ApproachView; chosen: boolean; onSelect: (id: OptionId) => void }): React.JSX.Element {
  const { path } = view;
  const wounds = view.wounds < 1 ? color.verd300 : view.wounds > 1 ? color.rust300 : color.parch300;
  return (
    <View style={styles.fill}>
      <Pressable
        onPress={() => onSelect(view.id)}
        accessibilityRole="radio"
        accessibilityState={{ checked: chosen }}
        accessibilityLabel={view.spoken}
        android_ripple={{ color: color.ripple }}
        testID={`option-${view.id}`}
        style={[styles.choice, path !== null && [styles.choicePath, { borderColor: STAT_LOOK[path.stat].color }], chosen && styles.choiceOn]}
      >
        <View style={styles.choiceTop}>
          <Demand demand={view.demand} size={APPROACH_DIAL} />
          <View>
            <AppText variant="bodyStrong" color={view.band !== null ? chanceBandLook[view.band].color : color.parch500} numberOfLines={1} style={[styles.tabular, styles.choiceChance]}>
              {view.chance !== null ? formatChance(view.chance) : "—"}
            </AppText>
            <View style={styles.choiceFact}>
              <Icon name="clock" size={11} color={color.parch300} />
              <AppText variant="small" color={color.parch300} numberOfLines={1} style={styles.tabular}>
                {formatCountdown(view.durationMs)}
              </AppText>
            </View>
            <View style={styles.choiceFact}>
              <BrokenHeart size={11} tint={wounds} />
              <AppText variant="small" color={wounds} numberOfLines={1}>
                {woundLabel(view.wounds)}
              </AppText>
            </View>
          </View>
        </View>
        <AppText variant="smallStrong" align="center" numberOfLines={3} color={chosen ? color.brass300 : color.parch100} style={styles.choiceLabel}>
          {view.label}
        </AppText>
      </Pressable>
      {/* La marque de la voie : c'est ce que ce héros est devenu qui ouvre cette porte. */}
      {path !== null && (
        <View style={[styles.pathMark, { borderColor: STAT_LOOK[path.stat].color }]}>
          <HeroPortrait heroId={path.heroId} size={PATH_MARK} />
        </View>
      )}
    </View>
  );
}

interface ChoicesProps {
  /** La question, puis l'approche choisie en toutes lettres ; null sur un petit écran. */
  line: string | null;
  prompt: string;
  approaches: readonly ApproachView[];
  selected: OptionId | null;
  onSelect: (id: OptionId) => void;
}

function Choices({ line, prompt, approaches, selected, onSelect }: ChoicesProps): React.JSX.Element {
  return (
    <View style={styles.choices}>
      {line !== null && (
        <AppText variant="small" align="center" color={selected !== null ? color.brass300 : color.parch300} numberOfLines={1} style={styles.italic}>
          {line}
        </AppText>
      )}
      <View accessibilityRole="radiogroup" accessibilityLabel={prompt} style={styles.choiceRow}>
        {approaches.map((view) => (
          <Approach key={view.id} view={view} chosen={view.id === selected} onSelect={onSelect} />
        ))}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Réserve (pied) : une famille à la fois
// ---------------------------------------------------------------------------------------------------

/** Signe en coin d'un jeton de la réserve : efficace ici, blessé, ou en train de se soigner. */
function CornerSign({ view, answers }: { view: TokenView; answers: boolean }): React.JSX.Element | null {
  if (view.rest !== undefined) {
    return (
      <View style={[styles.corner, styles.cornerRest]}>
        {view.rest === "healing" ? <Icon name="heart" size={11} color={color.verd300} /> : <BrokenHeart size={11} />}
      </View>
    );
  }
  if (!answers) return null;
  return (
    <View style={[styles.corner, styles.cornerAnswer]}>
      <Icon name="power" size={12} color={color.ink900} />
    </View>
  );
}

function ReserveToken({ view, answers, side, onTap }: { view: TokenView; answers: boolean; side: number; onTap: () => void }): React.JSX.Element {
  const resting = view.rest !== undefined;
  return (
    <Draggable
      id={`reserve-${view.member.family}-${view.member.id}`}
      payload={view.member}
      scrollAxis="horizontal"
      disabled={!view.available && !resting}
      locked={resting}
      onTap={onTap}
      accessibilityLabel={answers ? `${view.spoken}, efficace ici` : view.spoken}
      accessibilityHint={resting ? "Appuie pour aller le soigner" : "Appuie pour l'ajouter à l'équipe, ou glisse-le sur un emplacement"}
      testID={`reserve-${view.member.id}`}
    >
      {({ dragging }) => (
        <View style={[styles.reserveItem, view.member.family === "troop" && styles.reserveTroop]}>
          <View>
            <Token
              emblem={view.emblem}
              portrait={view.portrait}
              tone={toneOf(view.member)}
              size={side}
              badge={resting ? undefined : badgeOf(view)}
              dimmed={!view.available && !resting}
              lifted={dragging}
            />
            {!dragging && <CornerSign view={view} answers={answers} />}
          </View>
          {!dragging && (
            <>
              {view.hp !== null && <HpBar value={view.hp.value} max={view.hp.max} style={styles.reserveHp} />}
              <AppText
                variant="small"
                color={view.available ? color.parch100 : view.rest === "wounded" ? color.rust300 : view.rest === "healing" ? color.verd300 : color.parch500}
                align="center"
                numberOfLines={1}
                style={styles.reserveName}
              >
                {view.label}
              </AppText>
            </>
          )}
        </View>
      )}
    </Draggable>
  );
}

function Reserve({ family, onFamily, onRest, scale, ...team }: TeamProps & { family: Family; scale: Scale; onRest: (heroId: HeroId) => void }): React.JSX.Element {
  const { mission, state, party, now, onChange } = team;
  const toast = useToast();
  const dragActive = useDragActive();
  const height = usePageHeight();
  const reserve = reserveTokens(content, state, mission, party, now);
  const views = reserve[family];
  const families = offeredFamilies(mission);
  const twoRows = views.length > ONE_ROW_MAX && height >= TWO_ROWS_MIN_HEIGHT;
  const half = Math.ceil(views.length / 2);
  const rows = twoRows ? [views.slice(0, half), views.slice(half)] : [views];

  const add = (member: Member): void => {
    const next = addMember(mission, party, member);
    if (next === party) {
      playSound("deny");
      toast.show(addRefusedText(party, family));
      return;
    }
    playSound(placeSound(state, member));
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
              onPress={() => {
                if (!on) playSound("tap");
                onFamily(other);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${look.tab}, ${count} dans l'équipe`}
              testID={`family-${other}`}
              style={styles.tabTouch}
            >
              <View style={[styles.tab, on && styles.tabOn]}>
                <Icon name={look.icon} size={size.iconSmall} color={on ? color.brass300 : color.parch500} />
                <AppText variant="smallStrong" color={on ? color.brass300 : color.parch500} numberOfLines={1} style={[styles.tabular, styles.shrink]}>
                  {`${look.tab} ${count}`}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
      {views.length === 0 ? (
        <View style={[styles.reserve, { minHeight: scale.reserve + RESERVE_LABEL }, styles.reserveEmpty]}>
          <AppText variant="caption" color={color.parch500} align="center">
            {emptyReserveText(content, state, mission, party, family)}
          </AppText>
        </View>
      ) : (
        <ScrollView
          key={family}
          horizontal
          scrollEnabled={!dragActive}
          showsHorizontalScrollIndicator={false}
          style={[styles.reserve, { minHeight: scale.reserve + RESERVE_LABEL }]}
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
                    side={scale.reserve}
                    onTap={() => (view.rest !== undefined ? onRest(view.member.id) : add(view.member))}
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
  const goBack = (): void => {
    playSound("back");
    pop();
  };
  const mission = lookup(content.missions, missionId);
  if (mission === undefined) {
    return (
      <ScreenFrame header={<AppHeader title="Mission" onBack={pop} />} testID="mission-detail-missing">
        <EmptyState icon="alert" title="Contenu introuvable" text="Cet élément n'existe plus." actionLabel="Retour" onAction={goBack} />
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

const CHEST_LABEL = { vert: rarityLook.vert.label, bleu: rarityLook.bleu.label, violet: rarityLook.violet.label, or: rarityLook.or.label } as const;

/** La feuille ouverte : une seule à la fois. */
type Panel = { kind: "chest" } | { kind: "power" } | { kind: "risk" } | { kind: "story" } | { kind: "trait"; traitId: string } | { kind: "rest"; heroId: HeroId };

function MissionDetailBody({ mission }: { mission: MissionDef }): React.JSX.Element {
  const state = useGame();
  // Un héros blessé redevient disponible avec le temps : la réserve et le pied dépendent de l'heure.
  const now = useNow();
  const { pop, push } = useNavActions();
  const openResult = useOpenResult();
  const toast = useToast();
  const [optionId, setOptionId] = useState<OptionId | null>(null); // jamais présélectionnée
  const [picked, setParty] = useState<FullParty>(() => initialParty(content, state, mission, now));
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

  const timeScale = useTimeScale();
  const scale = useScale(mission.choice !== undefined);
  const promptShown = usePageHeight() >= PROMPT_MIN_HEIGHT;
  const isStory = mission.kind === "histoire";
  const location = missionLocationName(content, mission.id);
  const foe = lookup(content.foes, mission.foe);
  const refusal = declineOption(mission);
  const refusing = refusal !== undefined && optionId === refusal.id;
  const awaitingOption = mission.choice !== undefined && optionId === null;
  const instances = activeInstancesOfMission(state, mission.id);
  const ready = instances.find((instance) => instance.status === "ready");
  // La mission telle que l'approche choisie la fait : elle range la réserve et compte la puissance.
  const played = effectiveMission(mission, optionId);
  const party = stillReady(content, state, played, picked, now);
  const text = isStory ? (missionTexts(content, state, mission).intro ?? mission.description) : mission.description;

  const real = teamBreakdown(content, state, mission.id, party, optionId, now);
  const breakdown: TeamBreakdown = { ...real, durationMs: scaledDurationMs(real.durationMs, timeScale) }; // celle du lancement
  // Ce qui s'affiche : tant que l'approche n'est pas choisie, seulement ce que toutes ont en commun.
  const facts = missionFacts(content, state, mission, optionId, party.consumableIds, timeScale);
  const { rewards, demand } = facts;
  const chestName = facts.chests.map((rarity) => rarityLook[rarity].label).join(" ou ");
  const onlyChest = facts.chests.length === 1 ? rarityLook[facts.chests[0]] : null;
  const summary = teamSummary(content, state, mission, party, breakdown, awaitingOption);
  const known = party.heroIds.length > 0 && !awaitingOption && !refusing;
  const lines = powerLines(content, breakdown, demandOf(played));
  const answered = answeredTraits(content, breakdown);
  const approaches = approachViews(content, state, mission, party, CHEST_LABEL, timeScale);
  const risks = known ? riskViews(content, state, breakdown, now) : [];
  const worst = worstRisk(risks);
  const lockText = breakdown.error === "locked" ? summary.summary : undefined;
  const oathId = breakdown.error === "locked" ? lockOathId(content, state, mission) : null;
  const team: TeamProps = { mission: played, state, party, now, onChange: setParty, onFamily: setFamily };

  const onLaunch = (): void => {
    if (leaving.current || !summary.canLaunch) return;
    leaving.current = true;
    playSound("launch");
    // L'effet du chef couvre l'écran ; au plus fort, la mission part et l'écran se ferme dessous.
    playLaunchFx(launchFxOf(party.heroIds[0]), () => {
      // La permission de notification est demandée par l'état applicatif à la première mission lancée.
      const launched = launchMission(mission.id, party, optionId);
      if (!launched.ok) {
        leaving.current = false;
        playSound("deny");
        toast.show(`Lancement impossible. ${launched.notHydrated === true ? "Ta partie n'est pas encore chargée." : START_ERROR_TEXT[launched.error]}`);
        return;
      }
      if (mounted.current) pop(); // sinon le joueur est déjà sorti avec le bouton Retour
      toast.show(teamLaunchToast(content, party, breakdown.durationMs));
    });
  };

  const goBack = (): void => {
    playSound("back");
    pop();
  };

  const canDecline = refusal !== undefined && checkDecline(content, state, mission.id, refusal.id) === null;
  const onDecline = (): void => {
    if (leaving.current || refusal === undefined) return;
    if (!declineMission(mission.id, refusal.id)) {
      playSound("deny");
      toast.show("Impossible pour le moment.");
      return;
    }
    leaving.current = true;
    goBack();
    toast.show(isStory ? "Chapitre laissé de côté. Il reste ouvert." : "Mission laissée de côté. Elle reste disponible.");
  };

  const closePanel = (): void => setPanel(null);
  const openPanel = (next: Panel): void => {
    playSound("sheet_open");
    setPanel(next);
  };
  const selectOption = (id: OptionId | null): void => {
    if (id === optionId) return;
    playSound(id === null || id === refusal?.id ? "tap" : "decision");
    setOptionId(id);
  };
  const openOath = (): void => {
    if (oathId === null) return;
    playSound("tap");
    push({ name: "oath", oathId });
  };
  const openHero = (heroId: HeroId): void => {
    closePanel();
    push({ name: "heroDetail", heroId });
  };

  const trait = panel?.kind === "trait" ? lookup(content.traits, panel.traitId) : undefined;
  const resting = panel?.kind === "rest" ? tokenOf(content, state, { family: "hero", id: panel.heroId }, now, demandOf(played)) : null;
  /** Le cadran attend : une face éteinte où patientent les caractéristiques possibles, à parts égales. */
  const waitingDemand = facts.stats.map((stat: Stat) => ({ stat, share: 1 / facts.stats.length }));
  const chance = known ? breakdown.chance : null;
  const others = mission.troopSlots + mission.consumableSlots;
  const chosenLabel = refusing ? refusal.label : approaches.find((view) => view.id === optionId)?.label;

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
              if (member === null) return;
              playSound("remove");
              setParty(removeMember(party, member));
            }}
          >
            <Reserve {...team} family={family} scale={scale} onRest={(heroId) => openPanel({ kind: "rest", heroId })} />
          </DropZone>
          <View style={styles.actions}>
            {refusal !== undefined && oathId === null && (
              <Pressable
                onPress={() => selectOption(refusing ? null : refusal.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: refusing }}
                accessibilityLabel={refusal.label}
                android_ripple={{ color: color.ripple }}
                testID={`option-${refusal.id}`}
                style={[styles.refusal, refusing && styles.choiceOn]}
              >
                <Icon name="close" size={size.iconSmall} color={refusing ? color.brass300 : color.parch300} />
              </Pressable>
            )}
            <View style={styles.fill}>
              {refusing ? (
                <Button label="Laisser cette mission" variant="secondary" size={scale.button} disabled={!canDecline} onPress={onDecline} testID="mission-decline" />
              ) : oathId !== null ? (
                <Button label="Prononcer le serment" size={scale.button} accessibilityLabel={lockText} onPress={openOath} testID="mission-oath" />
              ) : ready !== undefined && !summary.canLaunch ? (
                // Une équipe est revenue et aucune autre n'est prête à partir : le coffre d'abord.
                <Button label="Ouvrir le coffre" size={scale.button} onPress={() => openResult(ready.id)} testID="mission-open-chest" />
              ) : (
                <Button
                  label={launchLabel(breakdown, summary)}
                  accessibilityLabel={summary.canLaunch ? `Lancer la mission. ${summary.summary}` : summary.summary}
                  size={scale.button}
                  disabled={!summary.canLaunch}
                  onPress={onLaunch}
                  testID="mission-launch"
                />
              )}
            </View>
          </View>
        </>
      }
      testID="mission-detail-screen"
    >
      {/* ----- Le bandeau : décor, adversaire, histoire ----- */}
      <View style={styles.band}>
        <SceneBanner scene={isSceneName(mission.scene) ? mission.scene : "ravin"} style={styles.backdrop} />
        <View style={styles.title}>
          <IconButton icon="back" onPress={goBack} accessibilityLabel="Retour" testID="mission-back" />
          <View style={styles.fill}>
            <AppText variant="h2" accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
              {mission.name}
            </AppText>
            {lockText !== undefined ? (
              <Pressable onPress={openOath} disabled={oathId === null} accessibilityRole={oathId !== null ? "button" : undefined} hitSlop={space.s12} style={styles.lock}>
                <Icon name="lock" size={size.iconSmall} color={color.rust300} />
                <AppText variant="small" color={color.parch100} numberOfLines={2} style={styles.fill}>
                  {lockText}
                </AppText>
              </Pressable>
            ) : (
              location !== undefined &&
              location !== mission.name && (
                <AppText variant="small" color={color.parch300} numberOfLines={1}>
                  {location}
                </AppText>
              )
            )}
          </View>
          <View
            accessible
            accessibilityLabel={[missionOverline(content, mission.id), `Niveau${NBSP}${mission.level}`, ...(isStory ? [] : [repeatLabel(mission)])].join(". ")}
            style={styles.signs}
          >
            <MissionSigns mission={mission} />
            <LevelDisc level={mission.level} heroLevel={mainHeroLevel(state)} />
          </View>
        </View>

        <View style={styles.scene}>
          <View style={styles.tale}>
            <Pressable onPress={() => openPanel({ kind: "story" })} accessibilityRole="button" accessibilityLabel={text} accessibilityHint="Ouvre le texte entier" style={styles.story}>
              <AppText variant="small" color={color.parch100} numberOfLines={Math.max(2, scale.story - instances.length * 2)} style={styles.italic}>
                {text}
              </AppText>
            </Pressable>
            {instances.map((instance) => (
              <InstancePill key={instance.id} instance={instance} onCollect={openResult} />
            ))}
            {mission.traits.length > 0 && (
              <View style={styles.pills}>
                {mission.traits.map((traitId) => {
                  const def = lookup(content.traits, traitId);
                  if (def === undefined) return null;
                  const ok = answered.includes(traitId);
                  return (
                    <Pressable
                      key={traitId}
                      onPress={() => openPanel({ kind: "trait", traitId })}
                      accessibilityRole="button"
                      accessibilityLabel={`${def.name}. ${ok ? "Ton équipe sait y répondre." : def.description}`}
                      style={styles.pillTouch}
                    >
                      <View style={[styles.pill, ok && styles.pillOk]}>
                        <Icon name={ok ? "check" : "alert"} size={12} color={ok ? color.verd300 : color.rust300} />
                        <AppText variant="small" color={ok ? color.verd300 : color.parch100} numberOfLines={1}>
                          {def.name}
                        </AppText>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
          {foe !== undefined && (
            <View accessible accessibilityRole="image" accessibilityLabel={foe.name} style={[styles.foe, { width: scale.foe + space.s8 }]} testID="mission-foe">
              <FoeArt foeId={foe.id} size={scale.foe} />
              <View style={styles.foePlate}>
                <View style={styles.foeName}>
                  <AppText variant="small" align="center" color={color.parch100} numberOfLines={2} maxFontSizeMultiplier={1.15}>
                    {foe.name}
                  </AppText>
                </View>
              </View>
            </View>
          )}
        </View>
      </View>

      {mission.choice !== undefined && (
        <Choices line={promptShown ? (chosenLabel ?? mission.choice.prompt) : null} prompt={mission.choice.prompt} approaches={approaches} selected={optionId} onSelect={selectOption} />
      )}

      {/* ----- Ce que l'approche change, d'un même mouvement ----- */}
      <View style={styles.center}>
        <Pressable
          onPress={() => openPanel({ kind: "chest" })}
          accessibilityRole="button"
          accessibilityLabel={[chestName, spokenRewardList(rewards), facts.partial ? "Le reste dépend de l'approche" : ""].filter((part) => part !== "").join(". ")}
          accessibilityHint="Montre les récompenses"
          style={styles.wing}
          testID="mission-chest"
        >
          {/* Plusieurs coffres possibles : ils se partagent la place d'un seul. */}
          <Pop value={facts.chests.join()} style={[styles.chest, { width: scale.chest, height: scale.chest * CHEST_BOX.height }]}>
            {facts.chests.map((rarity) => (
              <Chest key={rarity} rarity={rarity} size={scale.chest / facts.chests.length} idle />
            ))}
            <RewardGear rewards={rewards} />
          </Pop>
          <RewardStrip rewards={rewards} />
        </Pressable>

        <Pressable
          onPress={() => openPanel({ kind: "power" })}
          accessibilityRole="button"
          accessibilityLabel={[
            demand !== null ? `Demande${NBSP}: ${demandText(demand)}` : "La demande dépend de l'approche",
            chance !== null ? `${formatChance(chance)} de réussite, ${chanceBandLook[chanceBand(chance)].label}` : "Chance de réussite inconnue",
          ].join(". ")}
          accessibilityHint="Montre d'où vient la puissance"
          testID="mission-chance"
        >
          <Demand demand={demand ?? waitingDemand} unsure={demand === null} size={scale.dial} style={styles.dial} testID="mission-stat">
            <Chance chance={chance} wide={scale.dial >= SCALES.normal.dial} />
          </Demand>
        </Pressable>

        <View style={styles.wing}>
          <View
            accessible
            accessibilityLabel={`Durée${NBSP}: ${facts.durationMs !== null ? spokenDuration(Math.round(facts.durationMs / 1000)) : "selon l'approche"}`}
            style={[styles.plate, styles.plateThin]}
            testID="mission-duration"
          >
            <Icon name="clock" size={18} color={color.parch300} />
            <Pop value={facts.durationMs ?? 0}>
              <AppText
                variant="bodyStrong"
                color={facts.durationMs === null ? color.parch500 : real.durationMs < played.durationSec * 1000 ? color.verd300 : color.parch100}
                numberOfLines={1}
                style={styles.tabular}
              >
                {facts.durationMs !== null ? formatCountdown(facts.durationMs) : "—"}
              </AppText>
            </Pop>
          </View>
          <Pressable
            onPress={() => openPanel({ kind: "risk" })}
            accessibilityRole="button"
            accessibilityLabel={worst !== null ? `Blessures${NBSP}: jusqu'à ${worst.onSuccess} en cas de réussite, ${worst.onFailure} en cas d'échec` : "Blessures inconnues"}
            accessibilityHint="Montre ce que chacun risque"
            style={styles.plate}
            testID="mission-risk"
          >
            <BrokenHeart size={18} />
            <Losses risk={worst} />
          </Pressable>
        </View>
      </View>

      <View style={[styles.slots, others === 0 && styles.slotsAlone, scale.oneRow && styles.slotsTiny]}>
        <View style={styles.slotRow}>
          <Slots family="hero" {...team} scale={scale} risks={risks} />
        </View>
        {others > 0 && (
          <View style={[styles.slotRow, !scale.oneRow && styles.slotRowTight]}>
            <Slots family="troop" {...team} scale={scale} risks={risks} />
            {!scale.oneRow && mission.troopSlots > 0 && mission.consumableSlots > 0 && <View style={styles.slotGap} />}
            <Slots family="consumable" {...team} scale={scale} risks={risks} />
          </View>
        )}
      </View>

      <Sheet
        visible={panel?.kind === "chest"}
        onClose={closePanel}
        title={onlyChest?.label ?? "Coffre"}
        subtitle={facts.partial ? "Le reste dépend de l'approche." : undefined}
        tone={onlyChest?.color}
        testID="sheet-chest"
      >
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
        title={demand !== null ? `Puissance ${breakdown.power}` : "Puissance"}
        tone={demand !== null ? STAT_LOOK[demand[0].stat].color : undefined}
        subtitle={known ? `${formatChance(breakdown.chance)} de réussite` : undefined}
        testID="sheet-power"
      >
        {demand !== null && (
          <View style={styles.demandLine}>
            <Demand demand={demand} size={36} />
            <AppText variant="bodyStrong">{demandText(demand)}</AppText>
          </View>
        )}
        {demand === null || lines.length === 0 ? (
          <AppText variant="body" color={color.parch300}>
            {demand === null ? "Choisis une approche pour voir ta puissance." : "Pose un héros pour voir ta puissance."}
          </AppText>
        ) : (
          lines.map((line) => (
            <View key={line.key} style={styles.sheetLine}>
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

      <Sheet visible={panel?.kind === "risk"} onClose={closePanel} title="Blessures" tone={color.rust300} testID="sheet-risk">
        {risks.length === 0 ? (
          <AppText variant="body" color={color.parch300}>
            {awaitingOption ? "Choisis une approche pour voir ce que ton équipe risque." : "Pose un héros pour voir ce qu'il risque."}
          </AppText>
        ) : (
          risks.map((risk) => (
            <View key={risk.heroId} accessible accessibilityLabel={`${risk.name}, ${risk.spoken}`} style={styles.sheetLine}>
              <HeroPortrait heroId={risk.heroId} size={48} />
              <View style={styles.fill}>
                <AppText variant="bodyStrong">{risk.name}</AppText>
                <HpBar value={risk.hp.value} max={risk.hp.max} showValue />
                <Losses risk={risk} />
              </View>
            </View>
          ))
        )}
        <AppText variant="caption" color={color.parch500}>
          Trop blessé, un héros reste au camp, le temps de se remettre.
        </AppText>
      </Sheet>

      <Sheet
        visible={resting !== null}
        onClose={closePanel}
        title={resting?.name ?? ""}
        subtitle={resting?.note}
        tone={resting?.rest === "healing" ? color.verd300 : color.rust300}
        footer={
          resting !== null && (
            <Button label={resting.rest === "wounded" ? "Soigner" : "Voir sa fiche"} icon="heart" onPress={() => openHero(resting.member.id)} testID="rest-heal" />
          )
        }
        testID="sheet-rest"
      >
        {resting !== null && resting.hp !== null && (
          <View style={styles.sheetLine}>
            <HeroPortrait heroId={resting.member.id} size={64} />
            <View style={[styles.fill, styles.restTexts]}>
              <HpBar value={resting.hp.value} max={resting.hp.max} showValue />
              <AppText variant="body" color={color.parch300}>
                {resting.rest === "wounded" ? "Le repos suffit. Une potion va plus vite." : resting.rest === "healing" ? "La potion fait son effet." : `De nouveau d'attaque${NBSP}!`}
              </AppText>
            </View>
          </View>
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
  shrink: { flexShrink: 1 },
  tabular: { fontVariant: ["tabular-nums"] },
  italic: { fontStyle: "italic" },
  // Toute la hauteur libre ; la page ne défile que si un texte agrandi la fait déborder. La marge basse du
  // cadre n'a pas d'emploi ici : le pied est juste dessous.
  stage: { flexGrow: 1, marginBottom: -space.s24 },
  // ----- Bandeau -----
  band: { overflow: "hidden", borderBottomWidth: border.thin, borderBottomColor: color.brass700 },
  backdrop: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, height: "100%" },
  title: { flexDirection: "row", alignItems: "center", minHeight: 48, paddingRight: space.s12, backgroundColor: color.scrim },
  lock: { flexDirection: "row", alignItems: "center", gap: space.s4 },
  signs: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  scene: { flexDirection: "row", gap: space.s4, paddingLeft: space.s12, paddingRight: space.s4 },
  tale: { flex: 1, justifyContent: "center", gap: 6, paddingVertical: 6 },
  story: { paddingHorizontal: space.s8, paddingVertical: 6, minHeight: 44, justifyContent: "center", borderRadius: radius.card, backgroundColor: color.scrim },
  // Posé au sol, au bas du bandeau : la scène de fin le reprend au même endroit.
  foe: { alignItems: "center", justifyContent: "flex-end" },
  // Un peu plus large que l'adversaire : son nom tient sur une ligne et ne lui couvre que les pieds.
  foePlate: { position: "absolute", bottom: 2, left: -28, right: -2, alignItems: "center" },
  foeName: { paddingHorizontal: space.s4, borderRadius: radius.tile, backgroundColor: color.scrim },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: space.s4 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.s4,
    minHeight: 24,
    maxWidth: "100%",
    paddingHorizontal: space.s8,
    borderRadius: radius.pill,
    borderWidth: border.thin,
    borderColor: color.ink600,
    backgroundColor: color.scrim,
  },
  pillOk: { borderColor: color.verd500 },
  // Zone tactile de 44 sans pousser la page (`hitSlop` est ignoré par la version web).
  pillTouch: { minHeight: 44, marginVertical: -10, maxWidth: "100%", justifyContent: "center", alignItems: "flex-start" },
  pillReady: { borderColor: color.brass500, backgroundColor: color.brass500 },
  // ----- Approches -----
  choices: { gap: space.s4, paddingHorizontal: space.s12, paddingTop: 2 },
  choiceRow: { flexDirection: "row", gap: 6 },
  choice: {
    flex: 1,
    alignItems: "center",
    gap: 2,
    padding: space.s4,
    borderRadius: radius.card,
    borderWidth: border.medium,
    borderColor: color.ink600,
    backgroundColor: color.card,
    overflow: "hidden",
  },
  choicePath: { borderWidth: border.thick, borderStyle: "dashed" },
  choiceOn: { borderColor: color.brass500, borderStyle: "solid", backgroundColor: color.tintBrass },
  choiceTop: { flexDirection: "row", alignItems: "center", gap: 6 },
  choiceChance: { lineHeight: 18 },
  choiceFact: { flexDirection: "row", alignItems: "center", gap: 3 },
  choiceLabel: { flexGrow: 1, textAlignVertical: "center", lineHeight: 15 },
  // Dans le coin laissé libre par le petit cadran : il ne cache aucun chiffre.
  pathMark: { position: "absolute", top: -7, left: -5, borderRadius: radius.pill, borderWidth: border.medium, backgroundColor: color.ink900, pointerEvents: "none" },
  // ----- Ce que l'approche change -----
  center: { flexGrow: 1, flexDirection: "row", alignItems: "center", paddingHorizontal: space.s12, paddingTop: space.s4 },
  wing: { flex: 1, minHeight: size.touch, alignItems: "center", justifyContent: "center", gap: space.s4 },
  dial: { marginHorizontal: space.s4, marginBottom: CROWN / 2 },
  chance: { alignItems: "center" },
  bandText: { includeFontPadding: false, marginTop: -2 },
  chest: { flexDirection: "row", alignItems: "flex-end", justifyContent: "center" },
  gears: { position: "absolute", right: -2, bottom: -4, flexDirection: "row", gap: 2 },
  gear: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center", borderWidth: border.medium, backgroundColor: color.ink950 },
  strip: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "center", columnGap: space.s8, minHeight: 18 },
  stripItem: { flexDirection: "row", alignItems: "center", gap: 3 },
  plate: {
    alignSelf: "stretch",
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: radius.card,
    backgroundColor: color.cardSunk,
  },
  plateThin: { minHeight: 36 }, // rien à y toucher
  losses: { flexDirection: "row", alignItems: "center", gap: 2 },
  lossGap: { marginLeft: 3 },
  // ----- Emplacements -----
  slots: { paddingBottom: 2 },
  slotsAlone: { paddingBottom: space.s16 }, // la place du halo d'un grand jeton
  // Huit emplacements sur 320 de large : leurs marges se recouvrent, pas leurs ronds.
  slotClose: { marginHorizontal: -6 },
  slotsTiny: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "center" },
  slotRow: { flexDirection: "row", justifyContent: "center" },
  slotRowTight: { marginTop: -space.s8 },
  slotGap: { width: space.s12 },
  risk: {
    position: "absolute",
    top: -5,
    left: -8,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: radius.pill,
    borderWidth: border.thin,
    borderColor: color.ink600,
    backgroundColor: color.ink950,
  },
  // ----- Feuilles -----
  demandLine: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  sheetLine: { flexDirection: "row", alignItems: "center", gap: space.s12 },
  restTexts: { gap: space.s8 },
  // ----- Pied -----
  actions: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  refusal: {
    width: size.touch,
    height: size.touch,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: size.touch / 2,
    borderWidth: border.medium,
    borderColor: color.ink600,
    backgroundColor: color.ink800,
    overflow: "hidden",
  },
  tabs: { flexDirection: "row", justifyContent: "center", gap: space.s4, marginBottom: space.s4 },
  // Voir `pillTouch`.
  tabTouch: { flex: 1, minHeight: 44, marginVertical: -6, justifyContent: "center" },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.s4,
    minHeight: 32,
    borderRadius: radius.pill,
    backgroundColor: color.ink800,
  },
  tabOn: { backgroundColor: color.tintBrass },
  reserve: { flexGrow: 0, marginHorizontal: -space.s16 },
  reserveEmpty: { alignItems: "center", justifyContent: "center", paddingHorizontal: space.s24 },
  reserveContent: { paddingHorizontal: space.s12, paddingTop: space.s4, flexGrow: 1, justifyContent: "center" },
  reserveRow: { flexDirection: "row", paddingBottom: space.s4 },
  reserveItem: { width: 67, alignItems: "center", gap: space.s4 },
  reserveTroop: { width: 78 }, // « 8 fantassins » en entier
  reserveName: { marginHorizontal: -space.s4 }, // un nom long déborde un peu sur la marge du voisin
  reserveHp: { alignSelf: "stretch", marginHorizontal: space.s8 },
  corner: { position: "absolute", top: -4, right: -4, width: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  cornerAnswer: { backgroundColor: color.verd500 },
  cornerRest: { borderWidth: border.thin, borderColor: color.ink600, backgroundColor: color.ink950 },
});
