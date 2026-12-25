// Retour d'une mission, en trois temps.
// 1. La scène : l'équipe affronte ce que la mission lui opposait (`BattleScene`). Un appui, ou Retour, la passe.
// 2. Le verdict, sur le coffre fermé : une croix le raye, ou tout s'illumine. On appuie dessus (Retour l'ouvre aussi).
// 3. Il s'ouvre (secousse, éclat). Au premier plan, les héros et leur barre d'expérience ; dessous, plus
//    petits, les bataillons dont les barres montent en même temps ; puis ce que ce retour vient d'ouvrir.
// Le résultat affiché est celui renvoyé par `collectMission` (paramètre de route) : tout est DÉJÀ crédité, et
// l'écran ne recalcule rien. Un coffre fermé ne se quitte pas pour autant : le joueur ne saurait jamais ce qu'il a gagné.
// Page, rencontre et mission s'ouvrent PAR-DESSUS : cet écran reste monté (voir `mountedRoutes`), et on le
// retrouve coffre ouvert. Un résultat déjà vu ne se rejoue jamais, même si l'écran est remonté (`seen`).
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Animated, BackHandler, Easing, Platform, Pressable, StyleSheet, Vibration, View, useWindowDimensions } from "react-native";

import {
  AppText,
  Button,
  Chest,
  ChestBurst,
  HeroPortrait,
  Icon,
  ProgressBar,
  SceneBanner,
  ScreenFrame,
  Token,
  USE_NATIVE_DRIVER,
  isSceneName,
  useReduceMotion,
} from "../components";
import { BattleScene, VERDICT_DECOR } from "../components/BattleScene";
import { COG_OVERHANG, CROSS_SOUND_MS, ChestVerdict } from "../components/Chest";
import { content } from "../data";
import { lookup, resultChest, splitParagraphs } from "../game/engine";
import type { GameState, HeroId, MissionInstance, MissionResult, OathId } from "../game/engine";
import { topRoute, useNav, useToast } from "../nav";
import type { Route } from "../nav";
import { useSheetBack } from "../nav/NavContext";
import { playSound, soundForChest, soundForSlot } from "../services/gameSound";
import type { SoundId } from "../services/gameSound";
import type { IconName } from "../components";
import { collectMission, equip, useGame, usePrefs } from "../state/store";
import { border, color, motion, radius, size, space, verdict } from "../theme";
import { StatGains, rewardTone, toneOf } from "./RewardRow";
import { battlePlan } from "./battleView";
import { arcEnding, discoveries, encounterPrompt, extraPagesLine, oathPrompt, resultRewards, returnViews, someoneLeveled, spokenRewardList } from "./chestView";
import type { ArcEnding, ReturnDiscovery, ReturnView, RewardView, XpStep } from "./chestView";
import { duplicateItemLine, endsMission, gainedItemView, resultOffersRetry } from "./shared";
import { altarsAfter } from "./storyView";

const NBSP = "\u00A0";
const SHAKE_MS = 420;
const LOOT_TOKEN = 44;
const HERO_TOKEN = 48;
/** Un héros parti seul a toute la place. */
const LONE_HERO_TOKEN = 72;
const TROOP_TOKEN = 32;
/** Décalage entre deux récompenses qui sortent du coffre. */
const STAGGER_MS = 140;
/** Toutes les barres d'expérience partent au même instant. */
const XP_DELAY_MS = 500;
/** Une barre pleine s'arrête un instant avant de repartir de zéro au niveau suivant. */
const XP_STEP_MS = motion.progressValueMs + 120;
/** L'appui qui passe la scène ne doit pas, doublé, ouvrir aussi le coffre. */
const OPEN_GUARD_MS = 350;

/** « scene » se joue ; « closed » le verdict, on attend l'appui ; « shaking » le coffre tremble ; « open » tout est montré. */
type Phase = "scene" | "closed" | "shaking" | "open";

/** Où en est chaque résultat déjà montré. */
const seen = new WeakMap<MissionResult, "closed" | "open">();

/** Vrai tant que le joueur n'a pas ouvert ce coffre : rien ne doit fermer son écran. */
export const isChestWaiting = (result: MissionResult): boolean => seen.get(result) !== "open";

/**
 * Récupère une mission et ouvre son coffre. Si sa fiche est à l'écran et que la mission ne se refait pas, le
 * coffre PREND sa place : on ne revient pas sur une page où il n'y a plus rien à faire.
 */
export function useOpenResult(): (instanceId: MissionInstance["id"]) => void {
  const { nav, push, replace } = useNav();
  const top = useRef<Route | null>(null);
  top.current = topRoute(nav);
  return useCallback(
    (instanceId) => {
      const result = collectMission(instanceId);
      if (result === null) return;
      const from = top.current;
      const over = from?.name === "missionDetail" && from.missionId === result.missionId && endsMission(content, result);
      if (over) replace({ name: "result", result });
      else push({ name: "result", result, ...(from !== null ? { fromRoute: from } : {}) });
    },
    [push, replace],
  );
}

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
      { translateY: value.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) },
      { scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) },
    ],
    [value],
  );
  return <Animated.View style={{ opacity: value.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }), transform }}>{children}</Animated.View>;
}

const verdictText = (success: boolean): string => (success ? "Mission réussie" : "Mission échouée");

/** Rappel du verdict, coffre ouvert : coche verte, croix rouge. */
function Verdict({ success }: { success: boolean }): React.JSX.Element {
  return (
    <View accessible accessibilityLabel={verdictText(success)} style={[styles.verdict, { backgroundColor: success ? verdict.success : verdict.failure }]}>
      <Icon name={success ? "check" : "close"} size={20} color={color.flash} />
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Butin
// ---------------------------------------------------------------------------------------------------

/** Or ou objet sorti du coffre. Un objet qui rend quelqu'un de l'équipe plus fort s'équipe d'un appui sur sa ligne. */
function LootRow({ reward, result, state }: { reward: RewardView; result: MissionResult; state: GameState }): React.JSX.Element {
  const { itemId } = reward;
  const gained = itemId !== undefined ? gainedItemView(content, state, result.heroes.map((hero) => hero.heroId), itemId) : null;
  const tone = rewardTone(reward);
  const body = (
    <>
      <Token icon={reward.icon} tone={tone} size={LOOT_TOKEN} />
      <View style={styles.shrink}>
        <AppText variant={reward.kind === "item" ? "smallStrong" : "stat"} color={tone} numberOfLines={2}>
          {reward.kind === "item" ? reward.name : reward.value}
        </AppText>
        {reward.gains !== undefined && <StatGains gains={reward.gains} />}
        {gained !== null && gained.wearerId !== null && (
          <AppText variant="smallStrong" color={gained.equipped ? color.parch300 : color.brass300} numberOfLines={1}>
            {gained.buttonLabel}
          </AppText>
        )}
      </View>
    </>
  );
  const wearerId = gained?.wearerId ?? null;
  if (gained === null || wearerId === null) {
    return (
      <View accessible accessibilityLabel={spokenRewardList([reward])} style={styles.loot} testID={`reward-${reward.key}`}>
        {body}
      </View>
    );
  }
  return (
    <Pressable
      onPress={() => {
        if (equip(wearerId, gained.itemId)) playSound(soundForSlot(gained.slot));
      }}
      disabled={gained.equipped}
      accessibilityRole="button"
      accessibilityState={{ disabled: gained.equipped }}
      accessibilityLabel={`${spokenRewardList([reward])}. ${gained.buttonSpoken}`}
      android_ripple={{ color: color.ripple }}
      style={styles.loot}
      testID={`result-equip-${gained.itemId}`}
    >
      {body}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------------------------------
// Expérience : héros au premier plan, bataillons dessous
// ---------------------------------------------------------------------------------------------------

/** Où en est la montée : l'étape en cours, et si sa barre a déjà reçu sa valeur d'arrivée. */
function useClimb(steps: readonly XpStep[], animated: boolean): { index: number; filled: boolean; done: boolean } {
  const last = steps.length - 1;
  const [at, setAt] = useState(animated ? { index: 0, filled: false } : { index: last, filled: true });
  useEffect(() => {
    if (at.filled && at.index >= last) return undefined;
    const wait = at.filled ? XP_STEP_MS : at.index === 0 ? XP_DELAY_MS : 40;
    const timer = setTimeout(() => setAt(at.filled ? { index: at.index + 1, filled: false } : { index: at.index, filled: true }), wait);
    return () => clearTimeout(timer);
  }, [at, last]);
  return { ...at, done: at.index >= last };
}

/** Barre d'une étape. Une barre par étape : au niveau suivant, la nouvelle part de zéro. */
function ClimbBar({ steps, index, filled, animated, height }: { steps: readonly XpStep[]; index: number; filled: boolean; animated: boolean; height: number }): React.JSX.Element {
  const step = steps[index];
  return <ProgressBar key={index} tone="xp" value={filled ? step.to : step.from} animated={animated} style={{ height }} />;
}

function HeroReturn({ view, alone, animated }: { view: ReturnView; alone: boolean; animated: boolean }): React.JSX.Element {
  const { index, filled, done } = useClimb(view.steps, animated);
  const member = { family: "hero", id: view.emblemId } as const;
  const leveled = view.steps.length > 1;
  // La place de ce que le niveau apporte est prise dès le début : rien ne bouge quand il arrive.
  const later = leveled && !done && styles.gone;
  return (
    <View accessible accessibilityLabel={view.spoken} style={styles.hero} testID={`return-${view.key}`}>
      <Token portrait={{ heroId: view.emblemId }} tone={toneOf(member)} size={alone ? LONE_HERO_TOKEN : HERO_TOKEN} />
      <View style={styles.heroTexts}>
        <View style={styles.line}>
          <AppText variant="bodyStrong" numberOfLines={1} style={styles.fill}>
            {view.name}
          </AppText>
          <PopIn key={index} index={0} animated={animated && index > 0}>
            <AppText variant={index > 0 ? "bodyStrong" : "smallStrong"} color={index > 0 ? color.brass300 : color.parch300}>
              {`Niveau${NBSP}${view.steps[index].level}${index > 0 ? `${NBSP}!` : ""}`}
            </AppText>
          </PopIn>
        </View>
        <ClimbBar steps={view.steps} index={index} filled={filled} animated={animated} height={10} />
        <View style={styles.line}>
          {view.gain !== null && (
            <AppText variant="smallStrong" color={color.verd300}>
              {view.gain}
            </AppText>
          )}
          {view.loss !== null && (
            <AppText variant="smallStrong" color={color.rust300}>
              {view.loss}
            </AppText>
          )}
          <View style={styles.fill} />
          <View style={later}>
            <StatGains gains={view.gains} />
          </View>
        </View>
        {view.abilities.length > 0 && (
          <View style={[styles.line, later]}>
            <Icon name="power" size={size.iconSmall} color={color.brass300} />
            <AppText variant="smallStrong" color={color.brass300} numberOfLines={1} style={styles.fill}>
              {view.abilities.join(", ")}
            </AppText>
          </View>
        )}
      </View>
    </View>
  );
}

function TroopReturn({ view, animated }: { view: ReturnView; animated: boolean }): React.JSX.Element {
  const { index, filled } = useClimb(view.steps, animated);
  const member = { family: "troop", id: view.emblemId } as const;
  return (
    <View accessible accessibilityLabel={view.spoken} style={styles.troop} testID={`return-${view.key}`}>
      <Token portrait={{ typeId: view.emblemId }} tone={toneOf(member)} size={TROOP_TOKEN} dimmed={view.loss === "Dissous"} />
      <ClimbBar steps={view.steps} index={index} filled={filled} animated={animated} height={5} />
      <View style={styles.troopLine}>
        <AppText variant="smallStrong" color={index > 0 ? color.brass300 : color.parch500}>
          {`N${view.steps[index].level}${index > 0 ? `${NBSP}!` : ""}`}
        </AppText>
        {view.loss !== null && (
          <AppText variant="smallStrong" color={color.rust300}>
            {view.loss}
          </AppText>
        )}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Découvertes
// ---------------------------------------------------------------------------------------------------

const DISCOVERY: Record<ReturnDiscovery["kind"], { icon: IconName; spoken: string }> = {
  page: { icon: "story", spoken: "Une page à lire" },
  tale: { icon: "story", spoken: "Ton histoire" },
  chapter: { icon: "missions", spoken: "La suite de l'histoire" },
  contract: { icon: "missions", spoken: "Nouvelle mission" },
  troop: { icon: "troop", spoken: "À recruter au camp" },
  promotion: { icon: "power", spoken: "Au camp" },
};

/** Une découverte, sur une ligne à toucher (aussi montrée par la rencontre). */
export function DiscoveryChip({ view, onPress }: { view: ReturnDiscovery; onPress: () => void }): React.JSX.Element {
  const look = DISCOVERY[view.kind];
  const tone = view.kind === "contract" || view.kind === "troop" || view.kind === "promotion" ? color.brass300 : color.copper300;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${look.spoken}${NBSP}: ${view.title}`}
      android_ripple={{ color: color.ripple }}
      style={[styles.discovery, { borderColor: tone }]}
      testID={`discovery-${view.key}`}
    >
      <Icon name={look.icon} size={20} color={tone} />
      <AppText variant="smallStrong" numberOfLines={2} style={styles.fill}>
        {view.title}
      </AppText>
    </Pressable>
  );
}

/** Dernier chapitre réussi : ce que le héros est devenu, ce qu'il a tenu, et qui vient après lui. */
function Ending({ ending }: { ending: ArcEnding }): React.JSX.Element {
  return (
    <View accessible accessibilityLabel={`${[ending.heading, ending.title, ...ending.lines].join(". ")}.`} style={styles.ending} testID="result-ending">
      <HeroPortrait heroId={ending.heroId} size={LONE_HERO_TOKEN} />
      <View style={styles.fill}>
        <AppText variant="overline" color={color.copper300} numberOfLines={1}>
          {ending.heading}
        </AppText>
        <AppText variant="h3">{ending.title}</AppText>
        {ending.lines.map((line) => (
          <AppText key={line} variant="small" color={color.parch300}>
            {line}
          </AppText>
        ))}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Écran
// ---------------------------------------------------------------------------------------------------

export interface ResultScreenProps {
  /** Paramètre de route : le résultat rendu par `collectMission`. */
  result: MissionResult;
  /** Paramètre de route informatif (écran d'où la collecte a été lancée) ; « Continuer » dépile de toute façon. */
  fromRoute?: Route;
}

/** Côté du coffre ouvert : il laisse la place aux héros quand ils sont nombreux. */
function openChestSize(width: number, heroCount: number): number {
  if (heroCount <= 1) return Math.min(width * 0.48, 190);
  return Math.min(width * (heroCount === 2 ? 0.4 : 0.34), 160);
}

export function ResultScreen({ result }: ResultScreenProps): React.JSX.Element {
  const state = useGame();
  const { chestAnimation } = usePrefs();
  const reduceMotion = useReduceMotion();
  const { nav, push, pop, replace, selectTab } = useNav();
  const { width, height } = useWindowDimensions();
  /** Le plan est figé à l'ouverture : la partie peut changer (un autre retour), pas ce qui s'est passé là-bas. */
  const [plan] = useState(() => battlePlan(content, state, result));
  /** Où l'on en était si ce résultat a déjà été montré : rien ne se rejoue, ni image ni son. */
  const [again] = useState(() => seen.get(result));
  const [phase, setPhase] = useState<Phase>(() => again ?? (chestAnimation && plan !== null ? "scene" : "closed"));
  /** Découvertes déjà ouvertes depuis cet écran : une lecture faite, on n'y invite plus. */
  const [visited, setVisited] = useState<string[]>([]);
  /** Vrai dès que l'écran se ferme : un double appui ne dépile pas deux écrans. */
  const leaving = useRef(false);

  const animated = chestAnimation && !reduceMotion && again === undefined;
  const mission = lookup(content.missions, result.missionId);
  const chest = resultChest(content, result);
  // L'expérience se lit sur les barres : ici, seulement l'or et les objets.
  const loot = useMemo(() => resultRewards(content, result).filter((reward) => reward.kind !== "xp"), [result]);
  // Figé, comme le plan : un serment prêté ensuite ne change pas ce que cette mission a apporté.
  const [views] = useState(() => returnViews(content, result, state));
  const heroes = views.filter((view) => view.family === "hero");
  const troops = views.filter((view) => view.family === "troop");
  // Un chapitre réussi se lit en plein écran (« Lire maintenant ») : son récit serait coupé ici.
  const tale = mission?.kind === "histoire" && result.success;
  const text = result.text !== null && !tale ? splitParagraphs(result.text).join("\n") : "";
  const found = discoveries(content, state, result);
  // Une seule invitation à lire : après une première lecture, « Continuer » reprend la main.
  const readable = found.filter((view) => view.kind === "page" || view.kind === "tale");
  const reading = readable.some((view) => visited.includes(view.key)) ? undefined : readable[0];
  const extraPages = extraPagesLine(content, result);
  const altars = altarsAfter(state, result);
  const duplicate = duplicateItemLine(content, result);
  const canRetry = resultOffersRetry(content, state, result);
  const encounter = encounterPrompt(content, state, result);
  const oath = oathPrompt(content, state, result);
  const ending = arcEnding(content, state, result);

  // L'annonce « … est de retour · Voir » parle de ce coffre-ci : elle n'a plus rien à annoncer.
  const { hide: hideToast } = useToast();
  useEffect(() => hideToast(), [hideToast]);

  // ----- Bruitages : une petite partition jouée une seule fois, coupée si l'on ouvre autre chose -----
  const pending = useRef<ReturnType<typeof setTimeout>[]>([]);
  const silence = (): void => {
    pending.current.forEach(clearTimeout);
    pending.current = [];
  };
  useEffect(() => silence, []);

  // ----- La scène, puis le verdict -----
  const inScene = phase === "scene";
  const toVerdict = useCallback(() => setPhase((current) => (current === "scene" ? "closed" : current)), []);
  const verdictAt = useRef(0);
  const judge = (): void => {
    verdictAt.current = Date.now();
    if (again !== undefined) return;
    if (!animated) playSound(result.success ? "success" : "failure");
    else if (result.success) playSound("verdict_triumph");
    else pending.current.push(setTimeout(() => playSound("verdict_cross"), CROSS_SOUND_MS));
    // L'issue n'est dite qu'ici, jamais pendant la scène.
    if (plan !== null) AccessibilityInfo.announceForAccessibility(plan.spoken);
  };
  const judgeRef = useRef(judge);
  judgeRef.current = judge;
  useEffect(() => {
    if (phase === "closed") judgeRef.current();
    // Dès l'ouverture de l'écran, la scène compte comme vue : partir au milieu ne la fera pas rejouer.
    seen.set(result, phase === "open" ? "open" : "closed");
  }, [phase, result]);

  const open = (): void => {
    silence();
    setPhase("open");
    const later = (id: SoundId, ms: number): void => {
      pending.current.push(setTimeout(() => playSound(id), ms));
    };
    if (result.success) playSound(soundForChest(chest));
    if (loot.length > 0) later("coin", 2 * STAGGER_MS);
    // Sans animation, tout est déjà en place : les sons se resserrent.
    const xpAt = animated ? XP_DELAY_MS : 400;
    const levelAt = animated ? XP_DELAY_MS + XP_STEP_MS : 700;
    if (views.some((view) => view.gain !== null)) later("xp", xpAt);
    if (someoneLeveled(views)) later("level_up", levelAt);
    if (found.some((view) => view.kind !== "tale")) later("unlock", levelAt + 600);
  };
  const openChest = (): void => {
    if (phase !== "closed") return;
    if (animated) setPhase("shaking");
    else open();
  };
  const touchChest = (): void => {
    if (Date.now() - verdictAt.current >= OPEN_GUARD_MS) openChest();
  };

  const openRef = useRef(open);
  openRef.current = open;
  useEffect(() => {
    if (phase !== "shaking") return undefined;
    playSound("chest_shake");
    const timer = setTimeout(() => {
      if (Platform.OS === "android") Vibration.vibrate(30);
      openRef.current();
    }, SHAKE_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  // ----- Retour : il passe la scène, puis ouvre le coffre. L'écran ne se quitte qu'une fois tout montré. -----
  const top = topRoute(nav);
  const waiting = phase !== "open" && top?.name === "result" && top.result === result;
  const goBack = useRef((): void => undefined);
  goBack.current = inScene ? toVerdict : openChest;
  useEffect(() => {
    if (!waiting) return undefined;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      goBack.current();
      return true;
    });
    return () => subscription.remove();
  }, [waiting]);
  // Navigateur : les deux crans sont posés dès l'arrivée, le coffre sous la scène. Ajoutés en réponse à un
  // Retour, ils seraient sautés par le suivant (voir src/nav/browserBack).
  useSheetBack(waiting, openChest);
  useSheetBack(waiting && inScene, toVerdict);

  // ----- Sorties -----
  const leave = (go: () => void): void => {
    if (leaving.current) return;
    leaving.current = true;
    silence();
    go();
  };
  const close = (): void =>
    leave(() => {
      playSound("back");
      pop();
    });
  const retry = (): void =>
    leave(() => {
      playSound("tap");
      const below = nav.stack.length >= 2 ? nav.stack[nav.stack.length - 2] : null;
      // Le détail de cette mission est déjà juste dessous (collecte faite depuis lui) : on y retourne.
      if (below !== null && below.name === "missionDetail" && below.missionId === result.missionId) pop();
      else replace({ name: "missionDetail", missionId: result.missionId });
    });
  /** Ouvre un écran par-dessus : en le fermant, on retrouve ce coffre ouvert. */
  const openOver = (route: Route): void => {
    silence();
    push(route);
  };
  const meet = (heroId: HeroId): void => {
    playSound("tap");
    openOver({ name: "encounter", heroId });
  };
  const swear = (oathId: OathId): void => {
    playSound("tap");
    openOver({ name: "oath", oathId });
  };
  const discover = (view: ReturnDiscovery): void => {
    setVisited((keys) => (keys.includes(view.key) ? keys : [...keys, view.key]));
    // La lecture a son propre bruit de page.
    if (view.kind === "page") return openOver({ name: "reader", chronicleId: view.chronicleId });
    if (view.kind === "tale") return openOver({ name: "reader", missionId: view.missionId });
    playSound("tap");
    // Le camp est un onglet : y aller ferme le résultat, dont tout est déjà crédité.
    if (view.kind === "troop" || view.kind === "promotion") return leave(() => selectTab("camp"));
    return openOver({ name: "missionDetail", missionId: view.missionId });
  };

  const backdrop = <SceneBanner scene={isSceneName(mission?.scene) ? mission.scene : "ravin"} style={styles.backdrop} />;
  const name = mission?.name ?? "Mission";

  if (phase === "scene" && plan !== null) {
    return (
      <ScreenFrame scroll={false} padded={false} toast={false} testID="result-screen">
        <BattleScene plan={plan} onDone={toVerdict} />
      </ScreenFrame>
    );
  }

  if (phase !== "open") {
    const chestSize = Math.min(width * 0.62, height * 0.36, 280);
    return (
      // Pas d'annonce ici : son « Voir » fermerait un coffre qu'on n'a pas encore ouvert.
      <ScreenFrame scroll={false} padded={false} toast={false} testID="result-screen">
        {backdrop}
        <View style={styles.ceremony}>
          <AppText variant="h1" align="center" accessibilityRole="header" accessibilityLabel={`${name}. ${verdictText(result.success)}`} style={styles.title}>
            {name}
          </AppText>
          <Pressable onPress={touchChest} disabled={phase === "shaking"} accessibilityRole="button" accessibilityLabel="Ouvrir le coffre" testID="result-chest">
            <ChestVerdict success={result.success} animated={animated} rarity={chest} size={chestSize} idle={phase === "closed" && animated} shaking={phase === "shaking"} />
          </Pressable>
          <AppText variant="bodyStrong" color={color.parch100} align="center" style={[styles.hint, { marginTop: chestSize * COG_OVERHANG + space.s16 }, phase === "shaking" && styles.gone]}>
            Touche le coffre
          </AppText>
        </View>
      </ScreenFrame>
    );
  }

  /** Bouton principal et sa remise à plus tard ; sans rien à faire, « Continuer » seul. */
  const main =
    encounter !== null
      ? { label: encounter.label, onPress: () => meet(encounter.heroId), testID: "result-encounter", later: "Plus tard" }
      : oath !== null
        ? { label: oath.label, icon: "main_quest" as const, onPress: () => swear(oath.oathId), testID: "result-oath", later: "Plus tard" }
        : canRetry
          ? { label: "Réessayer", onPress: retry, testID: "result-retry", later: "Plus tard" }
          : reading !== undefined
            ? { label: "Lire maintenant", icon: "story" as const, onPress: () => discover(reading), testID: "result-read", later: "Plus tard, dans Histoire" }
            : null;

  return (
    <ScreenFrame
      padded={false}
      contentStyle={styles.stage}
      footer={
        main !== null ? (
          <View style={styles.footer}>
            <Button label="Plus tard" accessibilityLabel={main.later} variant="secondary" size="lg" onPress={close} style={styles.footerLater} testID="result-continue" />
            <Button label={main.label} icon={main.icon} size="lg" onPress={main.onPress} style={styles.footerMain} testID={main.testID} />
          </View>
        ) : (
          <Button label="Continuer" size="lg" onPress={close} testID="result-continue" />
        )
      }
      testID="result-screen"
    >
      {backdrop}
      <View style={styles.open}>
        <View style={styles.heading}>
          <Verdict success={result.success} />
          <AppText variant="h2" accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={styles.shrink}>
            {name}
          </AppText>
        </View>

        <View style={styles.treasure}>
          <View style={styles.chest}>
            {animated && result.success && <ChestBurst rarity={chest} size={Math.min(width, 420)} />}
            {/* Échec : ni or ni objet, le coffre reste fermé, et rayé. */}
            {result.success ? (
              <Chest rarity={chest} size={openChestSize(width, heroes.length)} open />
            ) : (
              <ChestVerdict success={false} animated={false} rarity={chest} size={openChestSize(width, heroes.length)} />
            )}
          </View>
          {loot.length > 0 && (
            <View style={styles.loots}>
              {loot.map((reward, index) => (
                <PopIn key={reward.key} index={index} animated={animated}>
                  <LootRow reward={reward} result={result} state={state} />
                </PopIn>
              ))}
            </View>
          )}
        </View>
        {duplicate !== null && (
          <AppText variant="caption" color={color.parch300} align="center" testID="result-duplicate">
            {duplicate}
          </AppText>
        )}

        <View testID="result-team">
          <View style={styles.heroes}>
            {heroes.map((view) => (
              <HeroReturn key={view.key} view={view} alone={heroes.length === 1} animated={animated} />
            ))}
          </View>
          {troops.length > 0 && (
            <View style={styles.troops}>
              {troops.map((view) => (
                <TroopReturn key={view.key} view={view} animated={animated} />
              ))}
            </View>
          )}
        </View>

        {found.length > 0 && (
          <View style={styles.found} testID="result-unlocked">
            {found.map((view) => (
              <DiscoveryChip key={view.key} view={view} onPress={() => discover(view)} />
            ))}
          </View>
        )}
        {ending !== null && <Ending ending={ending} />}
        {altars !== null && (
          <AppText variant="small" color={color.parch300} align="center" testID="result-altars">
            {altars}
          </AppText>
        )}
        {extraPages !== null && (
          <AppText variant="small" color={color.parch300} align="center" testID="result-extra-pages">
            {extraPages}
          </AppText>
        )}

        {text !== "" && (
          <View style={styles.story}>
            <AppText variant="caption" align="center" style={styles.italic} testID="result-text">
              {text}
            </AppText>
          </View>
        )}
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  gone: { opacity: 0 },
  // Sur une pastille : lisible aussi par-dessus les rayons.
  hint: { paddingHorizontal: space.s16, paddingVertical: space.s4, borderRadius: radius.pill, backgroundColor: color.scrim, overflow: "hidden" },
  // Le décor descend jusqu'au pied : la marge basse du cadre n'a pas d'emploi ici.
  stage: { flexGrow: 1, marginBottom: -space.s24 },
  backdrop: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, height: "100%", opacity: VERDICT_DECOR },
  ceremony: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: space.s24 },
  // À la même place que pendant la scène : le titre ne bouge pas quand le verdict tombe.
  title: { position: "absolute", left: space.s24, right: space.s24, top: space.s32 },
  verdict: { width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: 999, borderWidth: border.medium, borderColor: color.flash },
  open: { flexGrow: 1, justifyContent: "center", gap: space.s8, paddingHorizontal: size.screenMargin, paddingVertical: space.s8 },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.s12 },
  // Le coffre et ce qui en sort, côte à côte.
  treasure: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.s12 },
  chest: { alignItems: "center", justifyContent: "center" },
  loots: { flexShrink: 1, gap: space.s4 },
  // Sur un fond sombre : la couleur d'une rareté se perdrait dans un décor clair.
  loot: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.s8,
    minHeight: size.touch,
    padding: space.s4,
    paddingRight: space.s8,
    borderRadius: radius.card,
    backgroundColor: color.scrim,
    overflow: "hidden",
  },
  heroes: { gap: space.s8, padding: space.s12, borderRadius: radius.card, borderWidth: border.thin, borderColor: color.brass700, backgroundColor: color.scrim },
  hero: { flexDirection: "row", alignItems: "center", gap: space.s12 },
  heroTexts: { flex: 1, gap: space.s4 },
  line: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  // Second plan : plus étroit, accroché sous les héros.
  troops: {
    flexDirection: "row",
    justifyContent: "center",
    gap: space.s12,
    marginHorizontal: space.s16,
    paddingHorizontal: space.s12,
    paddingVertical: space.s8,
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
    backgroundColor: color.veil,
  },
  troop: { flex: 1, maxWidth: 96, alignItems: "center", gap: space.s4 },
  troopLine: { flexDirection: "row", gap: space.s4 },
  found: { flexDirection: "row", flexWrap: "wrap", gap: space.s8 },
  discovery: {
    flexGrow: 1,
    flexBasis: "45%",
    flexDirection: "row",
    alignItems: "center",
    gap: space.s8,
    minHeight: size.touch,
    paddingHorizontal: space.s12,
    borderRadius: radius.card,
    borderWidth: border.thin,
    backgroundColor: color.ink800,
    overflow: "hidden",
  },
  ending: { flexDirection: "row", alignItems: "center", gap: space.s12, padding: space.s12, borderRadius: radius.card, borderWidth: border.medium, borderColor: color.copper500, backgroundColor: color.scrim },
  story: { padding: space.s8, borderRadius: radius.card, backgroundColor: color.scrim },
  italic: { fontStyle: "italic" },
  footer: { flexDirection: "row", gap: space.s8 },
  footerLater: { flex: 1, paddingHorizontal: space.s8 },
  footerMain: { flex: 2, paddingHorizontal: space.s8 },
});
