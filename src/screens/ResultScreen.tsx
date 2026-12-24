// Retour d'une mission, en deux temps.
// 1. Le coffre, fermé, avec le verdict : coche verte ou croix rouge. On appuie dessus.
// 2. Il s'ouvre (secousse, éclat) : les récompenses en jetons, l'équipe qui rentre, l'histoire. Une page
//    révélée se lit tout de suite, ou plus tard dans l'onglet Histoire.
// Le résultat affiché est celui renvoyé par `collectMission` (paramètre de route) : tout est DÉJÀ crédité,
// quitter l'écran avant d'ouvrir le coffre ne perd rien. L'écran ne recalcule rien.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Platform, Pressable, StyleSheet, Vibration, View, useWindowDimensions } from "react-native";

import {
  AppText,
  Button,
  Chest,
  ChestBurst,
  Icon,
  ProgressBar,
  SceneBanner,
  ScreenFrame,
  TextButton,
  Token,
  USE_NATIVE_DRIVER,
  isSceneName,
  useReduceMotion,
} from "../components";
import { content } from "../data";
import { lookup, resultChest, splitParagraphs } from "../game/engine";
import type { GameState, MissionResult } from "../game/engine";
import { useNav, useToast } from "../nav";
import type { Route } from "../nav";
import { equip, useGame, usePrefs } from "../state/store";
import { border, color, radius, rarity as rarityLook, size, space, verdict } from "../theme";
import { rewardTone, toneOf } from "./RewardRow";
import { discoveries, extraPagesLine, resultRewards, returnViews, spokenRewardList } from "./chestView";
import type { DiscoveryView, ReturnView, RewardView } from "./chestView";
import { duplicateItemLine, gainedItemView, resultOffersRetry } from "./shared";
import { emblemOf } from "./teamView";

const SHAKE_MS = 420;
const REWARD_TOKEN = 60;
const RETURN_TOKEN = 44;
/** Décalage entre deux récompenses qui sortent du coffre. */
const STAGGER_MS = 140;
const XP_DELAY_MS = 500;

/** « closed » attend l'appui ; « shaking » le coffre tremble ; « open » tout est montré. */
type Phase = "closed" | "shaking" | "open";

/** Apparition en rebond, à son tour. Immédiate si l'ouverture est sans animation. */
function PopIn({ index, animated, children }: { index: number; animated: boolean; children: React.ReactNode }): React.JSX.Element {
  const value = useRef(new Animated.Value(animated ? 0 : 1)).current;
  useEffect(() => {
    if (!animated) return undefined;
    const run = Animated.timing(value, {
      toValue: 1,
      delay: index * STAGGER_MS,
      duration: 380,
      easing: Easing.out(Easing.back(1.8)),
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    run.start();
    return () => run.stop();
  }, [animated, index, value]);
  const transform = useMemo(
    () => [
      { translateY: value.interpolate({ inputRange: [0, 1], outputRange: [-60, 0] }) },
      { scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) },
    ],
    [value],
  );
  return <Animated.View style={{ opacity: value.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }), transform }}>{children}</Animated.View>;
}

/** Le verdict : coche verte, croix rouge. */
function Verdict({ success, big }: { success: boolean; big: boolean }): React.JSX.Element {
  const side = big ? 72 : 36;
  const tone = success ? verdict.success : verdict.failure;
  return (
    <View
      accessible
      accessibilityLabel={success ? "Mission réussie" : "Mission échouée"}
      testID={success ? "verdict-success" : "verdict-failure"}
      style={[styles.verdict, { width: side, height: side, backgroundColor: tone }]}
    >
      <Icon name={success ? "check" : "close"} size={Math.round(side * 0.6)} color={color.flash} />
    </View>
  );
}

function RewardToken({ reward, result, state }: { reward: RewardView; result: MissionResult; state: GameState }): React.JSX.Element {
  const gained = reward.itemId !== undefined ? gainedItemView(content, state, result.heroId, reward.itemId) : null;
  const tone = rewardTone(reward);
  return (
    <View style={styles.reward} testID={`reward-${reward.key}`}>
      <Token icon={reward.icon} tone={tone} size={REWARD_TOKEN} />
      <AppText variant="bodyStrong" align="center" color={tone} numberOfLines={2}>
        {reward.kind === "item" ? reward.name : reward.value}
      </AppText>
      {gained !== null && gained.canEquip && reward.itemId !== undefined && (
        <TextButton
          label={gained.buttonLabel}
          onPress={() => {
            if (reward.itemId !== undefined) equip(result.heroId, reward.itemId);
          }}
          disabled={gained.equipped}
          accessibilityLabel={gained.buttonSpoken}
          testID={`result-equip-${reward.itemId}`}
        />
      )}
    </View>
  );
}

function ReturnToken({ view, animated }: { view: ReturnView; animated: boolean }): React.JSX.Element {
  const [filled, setFilled] = useState(!animated);
  useEffect(() => {
    if (filled) return undefined;
    const timer = setTimeout(() => setFilled(true), XP_DELAY_MS);
    return () => clearTimeout(timer);
  }, [filled]);
  const member = { family: view.family, id: view.emblemId } as const;
  return (
    <View accessible accessibilityLabel={view.spoken} style={styles.member}>
      <Token emblem={emblemOf(member)} tone={toneOf(member)} size={RETURN_TOKEN} dimmed={view.loss === "Dissous"} />
      {view.family === "hero" && <ProgressBar tone="xp" value={filled ? view.xpAfter : view.xpBefore} animated={animated} style={styles.memberXp} />}
      {view.levelUp !== null && (
        <AppText variant="smallStrong" color={color.brass300} align="center">
          {view.levelUp}
        </AppText>
      )}
      {view.loss !== null && (
        <AppText variant="smallStrong" color={color.rust300} align="center">
          {view.loss}
        </AppText>
      )}
    </View>
  );
}

const DISCOVERY_LABEL: Record<DiscoveryView["kind"], string> = {
  page: "Une page à lire",
  tale: "Ton histoire",
  chapter: "La suite de l'histoire",
  contract: "Nouveau contrat",
};

function DiscoveryRow({ view, onPress }: { view: DiscoveryView; onPress: () => void }): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${DISCOVERY_LABEL[view.kind]}\u00A0: ${view.title}`}
      android_ripple={{ color: color.ripple }}
      style={styles.discovery}
      testID={`discovery-${view.key}`}
    >
      <Icon name={view.kind === "contract" ? "missions" : "story"} color={color.copper300} />
      <View style={styles.fill}>
        <AppText variant="small" color={color.parch300}>
          {DISCOVERY_LABEL[view.kind]}
        </AppText>
        <AppText variant="bodyStrong">{view.title}</AppText>
      </View>
    </Pressable>
  );
}

export interface ResultScreenProps {
  /** Paramètre de route : le résultat rendu par `collectMission`. */
  result: MissionResult;
  /** Paramètre de route informatif (écran d'où la collecte a été lancée) ; « Continuer » dépile de toute façon. */
  fromRoute?: Route;
}

export function ResultScreen({ result }: ResultScreenProps): React.JSX.Element {
  const state = useGame();
  const { chestAnimation } = usePrefs();
  const reduceMotion = useReduceMotion();
  const { nav, pop, replace } = useNav();
  const { width, height } = useWindowDimensions();
  const [phase, setPhase] = useState<Phase>("closed");
  /** Vrai dès que l'écran se ferme : un double appui ne dépile pas deux écrans. */
  const leaving = useRef(false);

  const animated = chestAnimation && !reduceMotion;
  const mission = lookup(content.missions, result.missionId);
  const chest = resultChest(content, result);
  const rewards = resultRewards(content, result);
  const isStory = mission?.kind === "histoire";
  // Un chapitre réussi se lit en plein écran (« Lire maintenant ») : son récit serait coupé ici.
  const paragraphs = result.text !== null && !(isStory && result.success) ? splitParagraphs(result.text) : [];
  const found = discoveries(content, state, result);
  const reading = found.find((view) => view.kind === "page" || view.kind === "tale");
  const extraPages = extraPagesLine(content, result);
  const duplicate = duplicateItemLine(content, result);
  const canRetry = resultOffersRetry(content, state, result);

  // L'annonce « … est de retour · Voir » parle de ce coffre-ci : elle n'a plus rien à annoncer.
  const { hide: hideToast } = useToast();
  useEffect(() => hideToast(), [hideToast]);

  useEffect(() => {
    if (phase !== "shaking") return undefined;
    const timer = setTimeout(() => {
      if (Platform.OS === "android") Vibration.vibrate(30);
      setPhase("open");
    }, SHAKE_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  const leave = (go: () => void): void => {
    if (leaving.current) return;
    leaving.current = true;
    go();
  };
  const close = (): void => leave(pop);
  const retry = (): void =>
    leave(() => {
      const below = nav.stack.length >= 2 ? nav.stack[nav.stack.length - 2] : null;
      // Le détail de cette mission est déjà juste dessous (collecte faite depuis lui) : on y retourne.
      if (below !== null && below.name === "missionDetail" && below.missionId === result.missionId) pop();
      else replace({ name: "missionDetail", missionId: result.missionId });
    });
  // La page ou la mission PREND la place du résultat : en la fermant, on revient d'où l'on venait.
  const discover = (view: DiscoveryView): void =>
    leave(() => {
      if (view.kind === "page") replace({ name: "reader", chronicleId: view.chronicleId });
      else if (view.kind === "tale") replace({ name: "reader", missionId: view.missionId });
      else replace({ name: "missionDetail", missionId: view.missionId });
    });

  const backdrop = <SceneBanner scene={isSceneName(mission?.scene) ? mission.scene : "ravin"} style={styles.backdrop} />;

  if (phase !== "open") {
    const chestSize = Math.min(width * 0.72, height * 0.42, 300);
    return (
      <ScreenFrame padded={false} contentStyle={styles.stage} testID="result-screen">
        {backdrop}
        <View style={styles.ceremony}>
          <AppText variant="h1" align="center" accessibilityRole="header">
            {mission?.name ?? "Mission"}
          </AppText>
          <Verdict success={result.success} big />
          <Pressable
            onPress={() => setPhase(animated ? "shaking" : "open")}
            disabled={phase === "shaking"}
            accessibilityRole="button"
            accessibilityLabel="Ouvrir le coffre"
            testID="result-chest"
          >
            <Chest rarity={chest} size={chestSize} idle={phase === "closed" && animated} shaking={phase === "shaking"} dimmed={!result.success} />
          </Pressable>
          <AppText variant="bodyStrong" color={rarityLook[chest].color} align="center" style={phase === "shaking" && styles.gone}>
            Touche le coffre
          </AppText>
        </View>
      </ScreenFrame>
    );
  }

  const openSize = Math.min(width * 0.46, height * 0.24, 190);
  return (
    <ScreenFrame
      padded={false}
      contentStyle={styles.stage}
      footer={
        canRetry ? (
          <>
            <Button label="Réessayer" size="lg" onPress={retry} testID="result-retry" />
            <Button label="Plus tard" variant="secondary" onPress={close} testID="result-continue" />
          </>
        ) : reading !== undefined ? (
          <>
            <Button label="Lire maintenant" icon="story" size="lg" onPress={() => discover(reading)} testID="result-read" />
            <Button label="Plus tard, dans Histoire" variant="secondary" onPress={close} testID="result-continue" />
          </>
        ) : (
          <Button label="Continuer" size="lg" onPress={close} testID="result-continue" />
        )
      }
      testID="result-screen"
    >
      {backdrop}
      <View style={styles.heading}>
        <Verdict success={result.success} big={false} />
        <AppText variant="h2" accessibilityRole="header" style={styles.shrink}>
          {mission?.name ?? "Mission"}
        </AppText>
      </View>

      <View style={styles.chest}>
        {animated && result.success && <ChestBurst rarity={chest} size={Math.min(width, 420)} />}
        {/* Échec : ni or ni objet, le coffre reste fermé. */}
        <Chest rarity={chest} size={openSize} open={result.success} dimmed={!result.success} />
      </View>

      <View accessibilityLabel={spokenRewardList(rewards)} style={styles.rewards}>
        {rewards.map((reward, index) => (
          <PopIn key={reward.key} index={index} animated={animated}>
            <RewardToken reward={reward} result={result} state={state} />
          </PopIn>
        ))}
      </View>
      {duplicate !== null && (
        <AppText variant="caption" color={color.parch300} align="center" style={styles.note} testID="result-duplicate">
          {duplicate}
        </AppText>
      )}

      <View style={styles.team} testID="result-team">
        {returnViews(content, result).map((view) => (
          <ReturnToken key={view.key} view={view} animated={animated} />
        ))}
      </View>

      {paragraphs.length > 0 && (
        <View style={styles.story}>
          {paragraphs.map((paragraph, index) => (
            <AppText key={index} variant="reading" align={isStory ? "left" : "center"} style={!isStory && styles.italic}>
              {paragraph}
            </AppText>
          ))}
        </View>
      )}

      {found.length > 0 && (
        <View style={styles.found} testID="result-unlocked">
          {found.map((view) => (
            <DiscoveryRow key={view.key} view={view} onPress={() => discover(view)} />
          ))}
          {extraPages !== null && (
            <AppText variant="caption" color={color.parch300} align="center" testID="result-extra-pages">
              {extraPages}
            </AppText>
          )}
        </View>
      )}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  gone: { opacity: 0 },
  italic: { fontStyle: "italic" },
  stage: { flexGrow: 1 },
  backdrop: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, height: "100%", opacity: 0.55 },
  ceremony: { flex: 1, alignItems: "center", justifyContent: "center", gap: space.s24, paddingHorizontal: space.s24 },
  verdict: { alignItems: "center", justifyContent: "center", borderRadius: 999, borderWidth: border.medium, borderColor: color.flash },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.s12, padding: space.s16 },
  chest: { alignItems: "center", justifyContent: "center" },
  rewards: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: space.s8, paddingTop: space.s8, paddingHorizontal: space.s16 },
  reward: { width: 104, alignItems: "center", gap: space.s4 },
  note: { paddingHorizontal: space.s24, paddingTop: space.s4 },
  team: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignSelf: "center",
    justifyContent: "center",
    gap: space.s12,
    marginTop: space.s12,
    padding: space.s12,
    borderRadius: radius.card,
    backgroundColor: color.scrim,
  },
  member: { width: 68, alignItems: "center", gap: space.s4 },
  memberXp: { alignSelf: "stretch" },
  story: { margin: size.screenMargin, padding: space.s16, gap: space.s12, borderRadius: radius.card, backgroundColor: color.scrim },
  found: { gap: space.s8, paddingHorizontal: size.screenMargin, paddingVertical: space.s12 },
  discovery: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.s12,
    minHeight: size.touch,
    padding: space.s12,
    borderRadius: radius.card,
    borderWidth: border.thin,
    borderColor: color.copper300,
    backgroundColor: color.ink800,
    overflow: "hidden",
  },
});
