// Rencontre d'un compagnon : qui il est, puis le choix, en ronds. L'accueillir avec un tempérament (qui lui
// donne des points pour toujours), ou le refuser et recevoir autre chose. Le choix est définitif : toucher
// un rond le montre, le bouton le confirme. « Plus tard » : la rencontre attend à l'Accueil.
import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";

import {
  AppHeader,
  AppText,
  Button,
  EmptyState,
  HeroCutout,
  ScreenFrame,
  TextButton,
  Token,
  USE_NATIVE_DRIVER,
  useReduceMotion,
} from "../components";
import type { IconName, ScreenScrollRef } from "../components";
import { BrassGear } from "../components/BrassGear";
import { CUTOUT_RISE } from "../components/HeroCutout";
import { Loop } from "../components/Loop";
import { StatDiscs, StatMarks } from "../components/StatRow";
import type { StatMark } from "../components/StatRow";
import { content } from "../data";
import { splitParagraphs } from "../game/engine";
import type { HeroId } from "../game/engine";
import { useNavActions, useToast } from "../nav";
import { playSound } from "../services/gameSound";
import { resolveEncounter, useGame } from "../state/store";
import { border, color, heroPalette, rarity as rarityLook, space } from "../theme";
import { gainMarks } from "./HeroPanel";
import { DiscoveryChip } from "./ResultScreen";
import { unlockedDiscoveries } from "./chestView";
import type { DiscoveryView } from "./chestView";
import {
  ENCOUNTER_ERROR_TEXT,
  confirmLabel,
  encounterDiscs,
  encounterView,
  outcomeSounds,
  outcomeTitle,
  receivedRewards,
  spokenStats,
} from "./companionView";
import type { EncounterGain, EncounterOptionView, EncounterReward, ReceivedReward } from "./companionView";
import { STAT_LOOK } from "./statView";

const PORTRAIT = 152;
const PORTRAIT_SIDE = 112;
const PORTRAIT_SMALL = 84;
/** À l'arrivée, il se tient dans un rouage, comme un héros sorti d'un bataillon (voir ../components/Reveal). */
const ARRIVAL_PORTRAIT = 168;
const ARRIVAL_GEAR = 264;
/** Sous cette hauteur, le portrait passe à côté du nom et le récit se resserre : les ronds restent à l'écran. */
const TALL_SCREEN = 780;
const SMALL_SCREEN = 700;
const OPTION_TOKEN = 60;
const REWARD_TOKEN = 64;
const ARRIVAL_MS = 900;
/** Le bruit de la décision d'abord, puis ce qu'elle apporte, un bruit après l'autre. */
const OUTCOME_SOUND_MS = 400;
const SOUND_STEP_MS = 500;
/** « Continuer » prend la place du bouton qui vient de décider : un double appui ne doit pas fermer la suite. */
const CONTINUE_GUARD_MS = 600;

// ---------- Ronds ----------

/** L'or et l'expérience, en signes ; un objet, lui, dit ses points. */
function rewardMarks(reward: EncounterReward): StatMark[] {
  if (reward.kind === "item") return gainMarks(reward.gains);
  const { icon, tone } = rewardLook(reward);
  return [{ icon, tint: tone, text: reward.label }];
}

function rewardLook(reward: EncounterReward): { icon: IconName; tone: string } {
  if (reward.kind === "item") return { icon: reward.slot, tone: rarityLook[reward.rarity].color };
  return reward.kind === "gold" ? { icon: "coin", tone: color.brass300 } : { icon: "xp", tone: color.verd300 };
}

/** Un tempérament prend l'icône de la caractéristique qu'il renforce ; un refus, celle de ce qu'il donne. */
function optionLook(option: EncounterOptionView, heroId: HeroId): { icon: IconName; tone: string } {
  if (option.recruits) {
    const stat = option.gains[0]?.stat;
    return stat === undefined ? { icon: "heroes", tone: heroPalette(heroId).accent } : { icon: STAT_LOOK[stat].icon, tone: STAT_LOOK[stat].color };
  }
  return option.rewards.length > 0 ? rewardLook(option.rewards[0]) : { icon: "close", tone: color.parch500 };
}

interface OptionCircleProps {
  option: EncounterOptionView;
  heroId: HeroId;
  selected: boolean;
  onSelect: () => void;
}

function OptionCircle({ option, heroId, selected, onSelect }: OptionCircleProps): React.JSX.Element {
  return (
    <Pressable
      onPress={onSelect}
      accessibilityRole="radio"
      accessibilityLabel={option.spoken}
      accessibilityState={{ checked: selected }}
      style={styles.option}
      testID={`option-${option.id}`}
    >
      <View style={[styles.optionRing, selected && styles.optionOn]}>
        <Token {...optionLook(option, heroId)} size={OPTION_TOKEN} lifted={selected} />
      </View>
      <AppText variant="smallStrong" color={selected ? color.brass300 : color.parch100} align="center" numberOfLines={2}>
        {option.label}
      </AppText>
      <StatMarks size="sm" marks={gainMarks(option.gains, color.verd300)} />
      {option.rewards.map((reward) => (
        <View key={reward.key} style={styles.offered}>
          {reward.kind === "item" && (
            <AppText variant="small" color={color.parch300} align="center" numberOfLines={2}>
              {reward.label}
            </AppText>
          )}
          <StatMarks size="sm" marks={rewardMarks(reward)} />
        </View>
      ))}
    </Pressable>
  );
}

function OptionGroup({ title, options, children }: { title: string; options: number; children: React.ReactNode }): React.JSX.Element {
  return (
    <View style={{ flex: options }}>
      <AppText variant="overline" color={color.parch500} align="center" style={styles.groupTitle}>
        {title}
      </AppText>
      <View style={styles.groupRow}>{children}</View>
    </View>
  );
}

// ---------- Arrivée ----------

/** Le héros sort de son cadre avec un rebond, et deux anneaux à sa couleur s'élargissent. Joué une fois. */
function Arrival({ heroId, name, level, play }: { heroId: HeroId; name: string; level: number; play: boolean }): React.JSX.Element {
  const reduceMotion = useReduceMotion();
  const clock = useRef(new Animated.Value(play ? 0 : 1)).current;
  useEffect(() => {
    if (!play || reduceMotion) {
      clock.setValue(1);
      return undefined;
    }
    const run = Animated.timing(clock, { toValue: 1, duration: ARRIVAL_MS, easing: Easing.out(Easing.cubic), useNativeDriver: USE_NATIVE_DRIVER });
    run.start();
    return () => run.stop();
  }, [clock, play, reduceMotion]);
  const { accent } = heroPalette(heroId);
  return (
    <View style={styles.arrival}>
      <Loop kind="turn" style={styles.gear}>
        <BrassGear size={ARRIVAL_GEAR} tone={color.brass700} />
      </Loop>
      {[1.5, 2].map((reach) => (
        <Animated.View
          key={reach}
          style={[
            styles.wave,
            {
              borderColor: accent,
              opacity: clock.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.8, 0] }),
              transform: [{ scale: clock.interpolate({ inputRange: [0, 1], outputRange: [0.8, reach] }) }],
            },
          ]}
        />
      ))}
      <Animated.View style={{ transform: [{ scale: clock.interpolate({ inputRange: [0, 0.45, 0.75, 1], outputRange: [0.5, 1.12, 0.97, 1] }) }] }}>
        <HeroCutout heroId={heroId} name={name} size={ARRIVAL_PORTRAIT} level={level} style={styles.arrived} />
      </Animated.View>
    </View>
  );
}

/** Ce qu'un refus a donné : l'objet et ses points, l'or, ou l'expérience de qui l'a reçue. */
function Received({ received }: { received: ReceivedReward }): React.JSX.Element {
  const { reward, heroName, levelUp } = received;
  return (
    <View accessible accessibilityLabel={received.spoken} style={styles.reward} testID={`received-${reward.key}`}>
      <Token {...rewardLook(reward)} size={REWARD_TOKEN} />
      <AppText variant="smallStrong" align="center" numberOfLines={2}>
        {reward.label}
      </AppText>
      {reward.kind === "item" && <StatMarks size="sm" marks={gainMarks(reward.gains)} />}
      {heroName !== null && (
        <AppText variant="small" color={color.parch300} align="center">
          {heroName}
        </AppText>
      )}
      {levelUp !== null && (
        <>
          <AppText variant="bodyStrong" color={color.brass300} align="center">
            {`Niveau\u00A0${levelUp.level}\u00A0!`}
          </AppText>
          <StatMarks size="sm" marks={gainMarks(levelUp.gains, color.verd300)} />
          {levelUp.abilities.map((name) => (
            <AppText key={name} variant="smallStrong" color={color.verd300} align="center">
              {name}
            </AppText>
          ))}
        </>
      )}
    </View>
  );
}

// ---------- Écran ----------

export interface EncounterScreenProps {
  heroId: HeroId;
}

export function EncounterScreen({ heroId }: EncounterScreenProps): React.JSX.Element {
  const game = useGame();
  const { pop, push, selectTab } = useNavActions();
  const toast = useToast();
  const { height } = useWindowDimensions();
  const tall = height >= TALL_SCREEN;
  const portrait = tall ? PORTRAIT : height >= SMALL_SCREEN ? PORTRAIT_SIDE : PORTRAIT_SMALL;
  const reduceMotion = useReduceMotion();
  const scroll = useRef<ScreenScrollRef>(null);
  const [optionId, setOptionId] = useState<string | null>(null);
  // Petit écran : ce que dit la réponse touchée ne reste pas sous le pied.
  useEffect(() => {
    if (optionId !== null) scroll.current?.scrollToEnd({ animated: !reduceMotion });
  }, [optionId, reduceMotion]);
  /** Décidé ici, à l'instant : l'arrivée est animée et l'on sait ce qui a été reçu. */
  const [decided, setDecided] = useState<EncounterGain | null>(null);
  const view = encounterView(content, game, heroId);

  const guarded = useRef(false);
  const leaving = useRef(false);
  const sounds = useRef<ReturnType<typeof setTimeout>[]>([]);
  const silence = (): void => {
    sounds.current.forEach(clearTimeout);
    sounds.current = [];
  };
  useEffect(() => silence, []);

  const close = (): void => {
    if (guarded.current || leaving.current) return;
    leaving.current = true;
    silence();
    playSound("back");
    pop();
  };

  if (view === null || view.status === "unmet") {
    return (
      <ScreenFrame header={<AppHeader title="Rencontre" onBack={pop} />}>
        <EmptyState icon="heroes" title="Personne ici" text="Cette rencontre n'a pas encore eu lieu." actionLabel="Retour" onAction={close} />
      </ScreenFrame>
    );
  }

  // ----- La suite : le choix est fait -----
  if (view.chosen !== null) {
    const { chosen } = view;
    const rewards = receivedRewards(content, game, chosen, decided);
    const found = decided === null ? [] : unlockedDiscoveries(content, game, decided.unlocked);
    const discover = (item: DiscoveryView): void => {
      silence();
      // La lecture a son propre bruit de page.
      if (item.kind === "page") return push({ name: "reader", chronicleId: item.chronicleId });
      playSound("tap");
      return item.kind === "troop" ? selectTab("camp") : push({ name: "missionDetail", missionId: item.missionId });
    };
    return (
      <ScreenFrame footer={<Button size="lg" label="Continuer" onPress={close} testID="encounter-continue" />} contentStyle={styles.outcome} testID="encounter-outcome">
        {chosen.recruits && <Arrival heroId={heroId} name={view.name} level={view.level} play={decided !== null} />}
        {rewards.length > 0 && (
          <View style={styles.rewards}>
            {rewards.map((received) => (
              <Received key={received.reward.key} received={received} />
            ))}
          </View>
        )}
        <AppText variant="h1" align="center" accessibilityRole="header">
          {outcomeTitle(view, chosen)}
        </AppText>
        <View style={styles.paragraphs}>
          {splitParagraphs(chosen.resultText).map((paragraph, index) => (
            <AppText key={index} variant="reading" align="center">
              {paragraph}
            </AppText>
          ))}
        </View>
        {found.length > 0 && (
          <View style={styles.found} testID="encounter-unlocked">
            {found.map((item) => (
              <DiscoveryChip key={item.key} view={item} onPress={() => discover(item)} />
            ))}
          </View>
        )}
      </ScreenFrame>
    );
  }

  // ----- Le choix -----
  const option = [...view.welcome, ...view.refuse].find((o) => o.id === optionId) ?? null;
  const discs = encounterDiscs(view, option);
  const select = (id: string): void => {
    playSound("tap");
    setOptionId(id);
  };
  const confirm = (): void => {
    if (option === null) return;
    const outcome = resolveEncounter(heroId, option.id);
    if (!outcome.ok) {
      playSound("deny");
      toast.show(ENCOUNTER_ERROR_TEXT[outcome.error]);
      return;
    }
    playSound("decision");
    const unlocks = [outcome.unlocked.missionIds, outcome.unlocked.chronicleIds, outcome.unlocked.troopTypeIds].some((ids) => ids.length > 0);
    outcomeSounds(option, receivedRewards(content, game, option, outcome), unlocks).forEach((id, index) => {
      sounds.current.push(setTimeout(() => playSound(id), OUTCOME_SOUND_MS + index * SOUND_STEP_MS));
    });
    guarded.current = true;
    setTimeout(() => {
      guarded.current = false;
    }, CONTINUE_GUARD_MS);
    setDecided(outcome);
  };
  const circles = (options: readonly EncounterOptionView[]): React.JSX.Element[] =>
    options.map((o) => <OptionCircle key={o.id} option={o} heroId={heroId} selected={o.id === optionId} onSelect={() => select(o.id)} />);

  return (
    <ScreenFrame
      footer={
        <>
          <AppText variant="caption" color={color.parch300} align="center">
            Choix définitif
          </AppText>
          <View style={styles.actions}>
            <TextButton label="Plus tard" tone="neutral" onPress={close} accessibilityHint="La rencontre t'attend à l'Accueil" testID="encounter-later" />
            <Button size="lg" label={confirmLabel(view, option)} disabled={option === null} fullWidth={false} style={styles.confirm} onPress={confirm} testID="encounter-confirm" />
          </View>
        </>
      }
      contentStyle={styles.content}
      scrollRef={scroll}
      testID="encounter-screen"
    >
      <View style={[styles.who, !tall && styles.whoRow]}>
        <HeroCutout heroId={heroId} name={view.name} size={portrait} level={view.level} />
        <View style={tall ? styles.names : styles.namesSide}>
          <AppText variant="h1" accessibilityRole="header">
            {view.name}
          </AppText>
          <AppText variant="caption" color={color.parch300}>
            {`${view.title} · Niveau\u00A0${view.level}`}
          </AppText>
        </View>
      </View>
      <View style={tall ? styles.paragraphs : styles.paragraphsTight}>
        {splitParagraphs(view.text).map((paragraph, index) => (
          <AppText key={index} variant={tall ? "body" : "caption"} align="center">
            {paragraph}
          </AppText>
        ))}
      </View>
      <StatDiscs discs={discs} accessibilityLabel={spokenStats(discs)} />
      <View accessibilityRole="radiogroup" style={styles.options}>
        <OptionGroup title="Accueillir" options={view.welcome.length}>
          {circles(view.welcome)}
        </OptionGroup>
        <View style={styles.divider} />
        <OptionGroup title="Refuser" options={view.refuse.length}>
          {circles(view.refuse)}
        </OptionGroup>
      </View>
      {/* Hauteur réservée : la page ne bouge pas quand on touche un rond. */}
      <AppText variant="caption" color={color.parch300} align="center" style={styles.description}>
        {option?.description ?? ""}
      </AppText>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  content: { gap: space.s12, paddingTop: space.s12 },
  who: { alignItems: "center", gap: space.s4 },
  whoRow: { flexDirection: "row", justifyContent: "center", gap: space.s16 },
  names: { alignItems: "center" },
  namesSide: { flexShrink: 1 },
  paragraphs: { gap: space.s12 },
  paragraphsTight: { gap: space.s8 },
  options: { flexDirection: "row" },
  divider: { width: border.thin, marginHorizontal: space.s4, backgroundColor: color.ink600 },
  groupTitle: { paddingBottom: space.s4 },
  groupRow: { flexDirection: "row", justifyContent: "space-evenly" },
  option: { flex: 1, alignItems: "center", gap: 2 },
  offered: { alignItems: "center" },
  optionRing: { padding: 4, borderRadius: 999, borderWidth: border.thick, borderColor: color.transparent },
  optionOn: { borderColor: color.brass300 },
  description: { minHeight: 36 },
  actions: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  confirm: { flex: 1, alignSelf: "auto" },
  outcome: { flexGrow: 1, justifyContent: "center", gap: space.s24, paddingTop: space.s32 },
  arrival: { height: ARRIVAL_GEAR, alignItems: "center", justifyContent: "center" },
  gear: { position: "absolute", opacity: 0.5 },
  // La tête dépasse du cadre : on remonte l'ensemble pour que le rond, lui, soit au centre du rouage.
  arrived: { marginBottom: Math.round(ARRIVAL_PORTRAIT * CUTOUT_RISE) },
  wave: { position: "absolute", width: ARRIVAL_PORTRAIT, height: ARRIVAL_PORTRAIT, borderRadius: ARRIVAL_PORTRAIT / 2, borderWidth: border.thick, pointerEvents: "none" },
  rewards: { flexDirection: "row", justifyContent: "center", gap: space.s20 },
  reward: { width: 96, alignItems: "center", gap: space.s4 },
  found: { flexDirection: "row", flexWrap: "wrap", gap: space.s8 },
});
