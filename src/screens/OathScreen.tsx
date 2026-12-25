// Serment d'un héros principal : on lit, puis on décide, une fois pour toutes.
//   1. Le récit, un paragraphe à la fois : un appui, n'importe où, montre la suite.
//   2. Trois réponses. Aucun chiffre avant qu'on en touche une ; elle s'ouvre alors sur ce qu'elle change.
//      Confirmer, c'est MAINTENIR le doigt pendant que la montre fait un tour (deux appuis au clavier ou au
//      lecteur d'écran, qui ne savent pas maintenir).
//   3. La métamorphose, et la suite du récit.
// Quitter avant de confirmer ne décide rien : le serment attend à l'Accueil. Rouvert ensuite, il se relit.
import React, { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Animated, Easing, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import type { GestureResponderEvent, LayoutChangeEvent, StyleProp, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  AppHeader,
  AppText,
  Button,
  Card,
  EmptyState,
  HeroCutout,
  Icon,
  IconButton,
  SceneBanner,
  ScreenFrame,
  Sheet,
  TextButton,
  Token,
  USE_NATIVE_DRIVER,
  isSceneName,
  useHeroLook,
  useReduceMotion,
} from "../components";
import type { ScreenScrollRef } from "../components";
import { BrassGear } from "../components/BrassGear";
import { Loop } from "../components/Loop";
import { PathMark } from "../components/PathMark";
import { PocketWatch } from "../components/PocketWatch";
import { Appear, Ornament, Paragraphs } from "../components/Reading";
import { StatMarks } from "../components/StatRow";
import { content } from "../data";
import type { HeroId, MissionId, OathId, Unlocks } from "../game/engine";
import { useNav, useNavActions, useToast } from "../nav";
import { playSound, soundForSlot } from "../services/gameSound";
import { swearOath, useGame } from "../state/store";
import { border, color, motion, radius, rarity as rarityLook, size, space } from "../theme";
import { gainMarks } from "./HeroPanel";
import { DiscoveryChip } from "./ResultScreen";
import { pathView } from "./campView";
import type { AbilityRow } from "./campView";
import { unlockedDiscoveries } from "./chestView";
import type { DiscoveryView } from "./chestView";
import { chapterAfter, isAssistedPress, oathView } from "./oathView";
import type { OathEffect, OathOptionView, OathView } from "./oathView";
import { STAT_LOOK } from "./statView";

/** Sous cette hauteur, décor et portraits se resserrent : le récit d'abord. */
const TALL_SCREEN = 700;
/** Un double appui sur « Choisir » ou une main qui traîne ne doit ni ouvrir une réponse, ni fermer la suite. */
const GUARD_MS = 600;
/** Le nom d'une capacité, dans sa pastille ; le doigt, lui, a droit à toute la hauteur d'un bouton. */
const ABILITY_HEIGHT = 24;
/** Les bruits de la métamorphose : la décision, le changement, puis ce qui est reçu. */
const CHANGE_SOUND_MS = 1000;
const ITEM_SOUND_MS = 1900;

// ---------- Le décor et le héros ----------

interface StageProps {
  view: OathView;
  height: number;
  portrait: number;
  children?: ReactNode;
}

/** Le portrait dépasse du décor de trois dixièmes. */
const stageHeight = ({ height, portrait }: Pick<StageProps, "height" | "portrait">): number => height + portrait * 0.3;

/** Le décor de la scène, d'un bord à l'autre, et le héros qui en sort. */
function Stage({ view, height, portrait, children }: StageProps): React.JSX.Element {
  const look = useHeroLook(view.heroId);
  return (
    <View style={{ height: stageHeight({ height, portrait }) }}>
      {isSceneName(view.scene) && <SceneBanner scene={view.scene} height={height} style={styles.scene} />}
      <HeroCutout heroId={view.heroId} name={view.heroName} skin={look.skin} size={portrait} health={look.health} level={look.level} style={styles.portrait} />
      {children}
    </View>
  );
}

/** Boutons posés sur le décor : plus tard, relire. */
function StageButton({ side, ...button }: { side: "left" | "right" } & React.ComponentProps<typeof IconButton>): React.JSX.Element {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.stageButton, { top: insets.top + space.s4, [side]: space.s8 }]}>
      <IconButton {...button} />
    </View>
  );
}

// ---------- 1. Le récit ----------

function Dots({ count, current }: { count: number; current: number }): React.JSX.Element {
  return (
    <View accessible accessibilityLabel={`Page ${current + 1} sur ${count}`} style={styles.dots}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.dot, i <= current && styles.dotRead]} />
      ))}
    </View>
  );
}

function Tale({ view, page, onTurn, onChoose, onLater }: { view: OathView; page: number; onTurn: (page: number) => void; onChoose: () => void; onLater: () => void }): React.JSX.Element {
  const { height } = useWindowDimensions();
  const tall = height >= TALL_SCREEN;
  const last = page === view.paragraphs.length - 1;
  const next = (): void => {
    if (last) return onChoose();
    playSound("page");
    onTurn(page + 1);
  };
  return (
    <ScreenFrame
      scroll={false}
      padded={false}
      topInset={false}
      footer={
        <View style={styles.turn}>
          <View style={styles.previous}>
            {page > 0 && <IconButton icon="back" onPress={() => onTurn(page - 1)} accessibilityLabel="Page précédente" />}
          </View>
          <Dots count={view.paragraphs.length} current={page} />
          <Button label={last ? "Choisir" : "Suite"} variant={last ? "primary" : "secondary"} fullWidth={false} onPress={next} testID="oath-next" />
        </View>
      }
      testID="oath-tale"
    >
      <Stage view={view} height={Math.round(height * (tall ? 0.33 : 0.24))} portrait={tall ? 148 : 112}>
        <StageButton side="left" icon="close" onPress={onLater} accessibilityLabel="Plus tard" />
      </Stage>
      <ScrollView style={styles.fill} contentContainerStyle={styles.grow} showsVerticalScrollIndicator={false}>
        {/* Toute la page se touche ; le lecteur d'écran, lui, a le bouton « Suite ». */}
        <Pressable accessible={false} focusable={false} onPress={() => !last && next()} style={styles.tale}>
          <AppText variant="readingTitle" align="center" accessibilityRole="header">
            {view.title}
          </AppText>
          <Appear key={page}>
            <AppText variant={tall ? "readingLarge" : "reading"} accessibilityLiveRegion="polite">
              {view.paragraphs[page]}
            </AppText>
          </Appear>
        </Pressable>
      </ScrollView>
    </ScreenFrame>
  );
}

// ---------- 2. Les réponses ----------

const HOLD_WATCH = 78;

/** Vrai pour un appui de clavier : le navigateur le fait passer par les mêmes événements qu'un doigt. */
const fromKeyboard = (event: GestureResponderEvent): boolean => String((event.nativeEvent as { type?: unknown } | undefined)?.type ?? "").startsWith("key");

/**
 * Confirmer : la montre fait un tour pendant qu'on la tient, et tout s'annule si on lâche. Un clavier ou un
 * lecteur d'écran ne peut pas maintenir : un premier appui prépare, le second confirme.
 */
function HoldToSwear({ option, heroName, onSworn }: { option: OathOptionView; heroName: string; onSworn: () => void }): React.JSX.Element {
  const progress = useRef(new Animated.Value(0)).current;
  const holding = useRef(false);
  const releasedAt = useRef<number | null>(null);
  const done = useRef(false);
  const [hint, setHint] = useState<"hold" | "holding" | "again">("hold");
  const look = STAT_LOOK[option.effect.stat];

  useEffect(() => () => progress.stopAnimation(), [progress]);

  const swear = (): void => {
    if (done.current) return;
    done.current = true;
    onSworn();
  };
  const press = (event: GestureResponderEvent): void => {
    if (done.current || fromKeyboard(event)) return;
    holding.current = true;
    setHint("holding");
    playSound("place");
    Animated.timing(progress, { toValue: 1, duration: motion.oathHoldMs, easing: Easing.linear, useNativeDriver: USE_NATIVE_DRIVER }).start(({ finished }) => {
      if (finished && holding.current) swear();
    });
  };
  const release = (): void => {
    if (!holding.current) return;
    holding.current = false;
    releasedAt.current = Date.now();
    if (done.current) return;
    setHint("hold");
    Animated.timing(progress, { toValue: 0, duration: motion.oathReleaseMs, easing: Easing.out(Easing.quad), useNativeDriver: USE_NATIVE_DRIVER }).start();
  };
  const tap = (): void => {
    if (!isAssistedPress(holding.current, releasedAt.current, Date.now())) return;
    if (hint === "again") return swear();
    setHint("again");
    playSound("tap");
  };

  return (
    <Pressable
      onPressIn={press}
      onPressOut={release}
      onPress={tap}
      // Sans lui, un doigt posé longtemps ouvre le menu du navigateur, qui interrompt le geste.
      onLongPress={() => undefined}
      accessibilityRole="button"
      accessibilityLabel={hint === "again" ? `Appuie encore pour jurer\u00A0: ${option.label}` : `Jurer\u00A0: ${option.label}. ${heroName} ne pourra plus changer d'avis.`}
      accessibilityHint={hint === "again" ? undefined : "Deux appuis pour confirmer"}
      style={styles.hold}
      testID="oath-hold"
    >
      <PocketWatch size={HOLD_WATCH} progress={progress} tone={look.color}>
        <Icon name={look.icon} size={HOLD_WATCH * 0.3} color={look.color} />
      </PocketWatch>
      <View style={styles.holdTexts}>
        <AppText variant="h3">Pour toujours</AppText>
        <AppText variant="caption" color={hint === "hold" ? color.parch300 : color.brass300} accessibilityLiveRegion="polite">
          {hint === "again" ? "Appuie encore pour jurer" : hint === "holding" ? "Tiens bon…" : "Maintiens ton doigt ici"}
        </AppText>
      </View>
    </Pressable>
  );
}

/** Une ligne de l'effet : « Il gagne », « Il laisse », puis des signes et des noms. */
function EffectLine({ title, children }: { title: string; children: ReactNode }): React.JSX.Element {
  return (
    <View style={styles.effectLine}>
      <Silent style={styles.effectTitle}>
        <AppText variant="overline" color={color.parch300}>
          {title}
        </AppText>
      </Silent>
      <View style={styles.effectMarks}>{children}</View>
    </View>
  );
}

/** Déjà dit d'un bloc par l'en-tête de l'effet : le lecteur d'écran passe. */
function Silent({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }): React.JSX.Element {
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={style}>
      {children}
    </View>
  );
}

/** Des capacités gagnées ou laissées : un appui dit ce que chacune fait. */
function Abilities({ rows, tone, onOpen }: { rows: readonly AbilityRow[]; tone: string; onOpen: (ability: AbilityRow) => void }): React.JSX.Element {
  return (
    <>
      {rows.map((ability) => (
        <Pressable
          key={ability.id}
          onPress={() => onOpen(ability)}
          accessibilityRole="button"
          accessibilityLabel={ability.name}
          accessibilityHint="Montre ce que fait cette capacité"
          style={styles.abilityTouch}
          testID={`oath-ability-${ability.id}`}
        >
          <View style={[styles.ability, { borderColor: tone }]}>
            <AppText variant="smallStrong" color={tone}>
              {ability.name}
            </AppText>
          </View>
        </Pressable>
      ))}
    </>
  );
}

/** Les objets d'une réponse, avec l'icône de leur emplacement et la couleur de leur rareté. */
function Items({ items }: { items: OathEffect["items"] }): React.JSX.Element {
  return (
    <>
      {items.map((item) => (
        <View key={item.id} style={styles.item}>
          <Icon name={item.slot} size={size.iconSmall} color={rarityLook[item.rarity].color} />
          <AppText variant="smallStrong">{item.name}</AppText>
        </View>
      ))}
    </>
  );
}

function Effect({ option, heroName, onAbility }: { option: OathOptionView; heroName: string; onAbility: (ability: AbilityRow) => void }): React.JSX.Element {
  const { effect } = option;
  const look = STAT_LOOK[effect.stat];
  const leaves = effect.losses.length + effect.abilitiesLost.length > 0;
  return (
    <View style={styles.effect}>
      <View accessible accessibilityLabel={option.spokenEffect} style={styles.path}>
        <Token icon={look.icon} tone={look.color} size={44} />
        <View style={styles.flex}>
          <AppText variant="h3">{effect.title}</AppText>
          {effect.stays !== null && (
            <AppText variant="small" color={color.parch300}>
              {`${heroName} reste ${effect.stays}`}
            </AppText>
          )}
          {effect.titleLost !== null && (
            <AppText variant="small" color={color.parch300}>
              {`Fini, ${effect.titleLost}`}
            </AppText>
          )}
        </View>
        <View style={styles.ranks}>
          {Array.from({ length: effect.ranks }, (_, i) => (
            <View key={i} style={[styles.rank, { borderColor: look.color }, i < effect.rank && { backgroundColor: look.color }]} />
          ))}
        </View>
      </View>
      <EffectLine title="Il gagne">
        <Silent>
          <StatMarks size="sm" marks={gainMarks(effect.gains, color.verd300)} />
        </Silent>
        {effect.items.length > 0 && (
          <Silent>
            <Items items={effect.items} />
          </Silent>
        )}
        <Abilities rows={effect.abilitiesGained} tone={color.verd300} onOpen={onAbility} />
      </EffectLine>
      {leaves && (
        <EffectLine title="Il laisse">
          {effect.losses.length > 0 && (
            <Silent>
              <StatMarks size="sm" marks={gainMarks(effect.losses, color.rust300)} />
            </Silent>
          )}
          <Abilities rows={effect.abilitiesLost} tone={color.rust300} onOpen={onAbility} />
        </EffectLine>
      )}
    </View>
  );
}

interface OptionCardProps {
  option: OathOptionView;
  heroName: string;
  open: boolean;
  /** Une autre réponse est ouverte : celle-ci se fait petite. */
  aside: boolean;
  onOpen: () => void;
  /** Bas de la carte ouverte, dans la liste des réponses. */
  onReach: (bottom: number) => void;
  onAbility: (ability: AbilityRow) => void;
  onSworn: () => void;
}

function OptionCard({ option, heroName, open, aside, onOpen, onReach, onAbility, onSworn }: OptionCardProps): React.JSX.Element {
  const measure = ({ nativeEvent: { layout } }: LayoutChangeEvent): void => {
    if (open) onReach(layout.y + layout.height);
  };
  return (
    <View onLayout={measure}>
      <Card variant={open ? "highlight" : "default"} style={styles.option}>
        <Pressable
          onPress={onOpen}
          accessibilityRole="button"
          accessibilityLabel={option.spoken}
          accessibilityHint={open ? undefined : "Montre ce que ce serment change"}
          accessibilityState={{ expanded: open }}
          aria-expanded={open}
          android_ripple={{ color: color.ripple }}
          style={[styles.answer, aside && styles.answerAside]}
          testID={`oath-option-${option.id}`}
        >
          <AppText variant="h3" color={open ? color.brass300 : color.parch100}>
            {option.label}
          </AppText>
          {!aside && (
            <AppText variant="body" color={color.parch300}>
              {option.voice}
            </AppText>
          )}
        </Pressable>
        {open && (
          <Appear style={styles.opened}>
            <Effect option={option} heroName={heroName} onAbility={onAbility} />
            <HoldToSwear option={option} heroName={heroName} onSworn={onSworn} />
          </Appear>
        )}
      </Card>
    </View>
  );
}

function Choice({ view, onReread, onLater, onSworn }: { view: OathView; onReread: () => void; onLater: () => void; onSworn: (option: OathOptionView) => void }): React.JSX.Element {
  const { height } = useWindowDimensions();
  const [openId, setOpenId] = useState<string | null>(null);
  const [ability, setAbility] = useState<AbilityRow | null>(null);
  const shownAt = useRef(Date.now());
  const open = (id: string): void => {
    if (Date.now() - shownAt.current < GUARD_MS) return;
    playSound("tap");
    setOpenId(id === openId ? null : id);
  };
  const tall = height >= TALL_SCREEN;
  const stage = { height: Math.round(height * (tall ? 0.175 : 0.15)), portrait: tall ? 116 : 92 };
  const scroll = useRef<ScreenScrollRef>(null);
  /** Petit écran : la montre de la réponse ouverte ne reste pas sous le bord. */
  const reveal = (bottom: number): void => {
    const hidden = stageHeight(stage) + bottom + space.s16 - height;
    if (hidden > 0) scroll.current?.scrollTo({ y: hidden, animated: true });
  };
  return (
    <ScreenFrame padded={false} topInset={false} scrollRef={scroll} testID="oath-choice">
      <Stage view={view} {...stage}>
        <StageButton side="left" icon="close" onPress={onLater} accessibilityLabel="Plus tard" />
        <StageButton side="right" icon="scroll" onPress={onReread} accessibilityLabel="Relire le récit" />
      </Stage>
      <Appear style={styles.answers}>
        <AppText variant="h2" align="center" accessibilityRole="header">
          {view.title}
        </AppText>
        {view.options.map((option) => (
          <OptionCard
            key={option.id}
            option={option}
            heroName={view.heroName}
            open={option.id === openId}
            aside={openId !== null && option.id !== openId}
            onOpen={() => open(option.id)}
            onReach={reveal}
            onAbility={(row) => {
              playSound("sheet_open");
              setAbility(row);
            }}
            onSworn={() => onSworn(option)}
          />
        ))}
      </Appear>
      <Sheet visible={ability !== null} onClose={() => setAbility(null)} title={ability?.name ?? ""} testID="sheet-ability">
        <AppText variant="body">{ability?.description ?? ""}</AppText>
        <AppText variant="caption" color={color.verd300}>
          {ability?.effect ?? ""}
        </AppText>
      </Sheet>
    </ScreenFrame>
  );
}

// ---------- 3. La métamorphose ----------

type Keys = ReadonlyArray<readonly [ms: number, value: number]>;
const track = (clock: Animated.Value, keys: Keys): Animated.AnimatedInterpolation<number> =>
  clock.interpolate({ inputRange: keys.map(([ms]) => ms / motion.oathChangeMs), outputRange: keys.map(([, value]) => value), extrapolate: "clamp" });

/** Une seule horloge pour toute la scène ; à la fin tout de suite si le joueur a demandé moins d'animations. */
function useChange(): Animated.Value {
  const reduceMotion = useReduceMotion();
  const clock = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotion) {
      clock.setValue(1);
      return undefined;
    }
    const run = Animated.timing(clock, { toValue: 1, duration: motion.oathChangeMs, easing: Easing.linear, useNativeDriver: USE_NATIVE_DRIVER });
    run.start();
    return () => run.stop();
  }, [clock, reduceMotion]);
  return clock;
}

/** L'ancien portrait se charge de lumière et se fond dans le nouveau, au milieu d'un rouage. */
function Metamorphosis({ clock, view, effect, portrait }: { clock: Animated.Value; view: OathView; effect: OathEffect; portrait: number }): React.JSX.Element {
  const hero = useHeroLook(view.heroId);
  const tone = STAT_LOOK[effect.stat].color;
  const gear = Math.round(portrait * 1.72);
  const same = effect.skinBefore === effect.skinAfter;
  const look = useMemo(
    () => ({
      glow: track(clock, [[0, 0], [1000, 0.75], [1500, 0.5], [2600, 0.26]]),
      glowSize: track(clock, [[0, 0.5], [1100, 1.05], [2600, 0.92]]),
      old: track(clock, [[0, 1], [900, 1], [1250, 0]]),
      oldSize: track(clock, [[0, 1], [220, 1.03], [420, 0.985], [620, 1.04], [780, 0.99], [1250, 1.14]]),
      fresh: track(clock, [[850, 0], [1200, 1]]),
      freshSize: track(clock, [[850, 0.94], [1250, 1.14], [1650, 0.98], [1900, 1]]),
      flash: track(clock, [[780, 0], [1080, 0.9], [1600, 0]]),
      flashSize: track(clock, [[780, 0.3], [1600, 1.35]]),
      wave: track(clock, [[1050, 0], [1150, 0.9], [2200, 0]]),
      waveSize: track(clock, [[1050, 0.7], [2200, 1.9]]),
    }),
    [clock],
  );
  const cutout = { heroId: view.heroId, size: portrait, health: hero.health, level: hero.level } as const;
  const disc = { width: portrait * 1.3, height: portrait * 1.3, borderRadius: portrait } as const;
  return (
    <View style={[styles.change, { height: gear }]}>
      <Loop kind="turn" style={styles.gear}>
        <BrassGear size={gear} tone={color.brass700} />
      </Loop>
      <Animated.View style={[styles.layer, disc, { backgroundColor: tone, opacity: look.glow, transform: [{ scale: look.glowSize }] }]} />
      <Animated.View style={[styles.layer, disc, styles.wave, { borderColor: tone, opacity: look.wave, transform: [{ scale: look.waveSize }] }]} />
      <Animated.View style={[styles.layer, { opacity: look.fresh, transform: [{ scale: look.freshSize }] }]}>
        <HeroCutout {...cutout} name={view.heroName} skin={effect.skinAfter} style={{ marginBottom: portrait * 0.125 }} />
      </Animated.View>
      <Animated.View style={[styles.layer, { opacity: look.old, transform: [{ scale: look.oldSize }] }]}>
        <HeroCutout {...cutout} skin={effect.skinBefore} style={{ marginBottom: portrait * 0.125 }} />
      </Animated.View>
      {!same && <Animated.View style={[styles.layer, disc, styles.flash, { opacity: look.flash, transform: [{ scale: look.flashSize }] }]} />}
    </View>
  );
}

function Crans({ heroId }: { heroId: HeroId }): React.JSX.Element | null {
  const view = pathView(content, useGame(), heroId);
  if (view === null) return null;
  return (
    <PathMark
      crans={view.notches.map((notch) => ({
        id: notch.oathId,
        state: notch.state,
        icon: notch.path === null ? undefined : STAT_LOOK[notch.path.stat].icon,
        tone: notch.path === null ? undefined : STAT_LOOK[notch.path.stat].color,
        strong: notch.path !== null && notch.path.id === view.dominant?.id,
      }))}
    />
  );
}

interface Sworn {
  effect: OathEffect;
  spokenEffect: string;
  unlocked: Unlocks;
}

function Outcome({ view, sworn }: { view: OathView; sworn: Sworn }): React.JSX.Element {
  const game = useGame();
  const { nav, pop, push, resetTo, selectTab } = useNav();
  const { height } = useWindowDimensions();
  const clock = useChange();
  const shownAt = useRef(Date.now());
  const leaving = useRef(false);
  const { effect } = sworn;
  const next = chapterAfter(content, game, view.oathId);
  // Le chapitre suivant a son bouton.
  const found = unlockedDiscoveries(content, game, sworn.unlocked).filter((item) => item.kind !== "chapter");

  /** Prononcé depuis un coffre ouvert : on y revient, il invite alors à lire le chapitre. */
  const fromChest = nav.stack[nav.stack.length - 2]?.name === "result";

  /** Un double appui ne ferme pas la suite, et l'on ne part qu'une fois. */
  const leave = (go: () => void): void => {
    if (leaving.current || Date.now() - shownAt.current < GUARD_MS) return;
    leaving.current = true;
    playSound("tap");
    go();
  };
  const goHome = (): void => leave(() => resetTo("home"));
  const goOn = (missionId: MissionId): void =>
    leave(() => {
      resetTo("home");
      push({ name: "missionDetail", missionId });
    });
  const discover = (item: DiscoveryView): void => {
    // La lecture a son propre bruit de page.
    if (item.kind === "page") return push({ name: "reader", chronicleId: item.chronicleId });
    playSound("tap");
    if (item.kind === "contract" || item.kind === "chapter") return push({ name: "missionDetail", missionId: item.missionId });
    return selectTab("camp");
  };
  const arrive = { opacity: track(clock, [[1500, 0], [1950, 1]]), transform: [{ translateY: track(clock, [[1500, 12], [1950, 0]]) }] };
  const read = { opacity: track(clock, [[1900, 0], [2400, 1]]) };
  return (
    <ScreenFrame
      footer={
        next === null ? (
          <Button size="lg" label="Continuer" onPress={fromChest ? () => leave(pop) : goHome} testID="oath-home" />
        ) : fromChest ? (
          <View style={styles.leave}>
            <TextButton label={`Chapitre\u00A0${next.number}`} accessibilityHint={next.name} tone="neutral" onPress={() => goOn(next.missionId)} testID="oath-chapter" />
            <Button size="lg" label="Continuer" fullWidth={false} style={styles.flexButton} onPress={() => leave(pop)} testID="oath-back" />
          </View>
        ) : (
          <View style={styles.leave}>
            <TextButton label="Accueil" tone="neutral" onPress={goHome} testID="oath-home" />
            <Button
              size="lg"
              label={`Chapitre\u00A0${next.number}`}
              accessibilityLabel={`Chapitre\u00A0${next.number}, ${next.name}`}
              fullWidth={false}
              style={styles.flexButton}
              onPress={() => goOn(next.missionId)}
              testID="oath-chapter"
            />
          </View>
        )
      }
      contentStyle={styles.outcome}
      testID="oath-outcome"
    >
      <Metamorphosis clock={clock} view={view} effect={effect} portrait={height >= TALL_SCREEN ? 124 : 100} />
      <Animated.View style={[styles.became, arrive]}>
        <AppText variant="h1" align="center" accessibilityRole="header">
          {effect.becomes.title}
        </AppText>
        <Crans heroId={view.heroId} />
        <Card accessibilityLabel={sworn.spokenEffect} style={styles.won}>
          <StatMarks marks={gainMarks(effect.gains, color.verd300)} />
          {effect.abilitiesGained.map((ability) => (
            <AppText key={ability.id} variant="smallStrong" color={color.verd300}>
              {ability.name}
            </AppText>
          ))}
          <Items items={effect.items} />
        </Card>
      </Animated.View>
      <Animated.View style={read}>
        <Paragraphs paragraphs={view.chosen?.paragraphs ?? []} />
      </Animated.View>
      {found.length > 0 && (
        <Animated.View style={[styles.found, read]} testID="oath-unlocked">
          {found.map((item) => (
            <DiscoveryChip key={item.key} view={item} onPress={() => discover(item)} />
          ))}
        </Animated.View>
      )}
    </ScreenFrame>
  );
}

// ---------- Plus tard : on relit ----------

function Reread({ view, onClose }: { view: OathView; onClose: () => void }): React.JSX.Element {
  const { height } = useWindowDimensions();
  const { chosen } = view;
  return (
    <ScreenFrame header={<AppHeader overline={`${view.heroName} · Serment`} onBack={onClose} />} padded={false} showsScrollIndicator testID="oath-reread">
      <Stage view={view} height={Math.round(height * 0.2)} portrait={116} />
      <View style={styles.page}>
        <AppText variant="readingTitle" align="center" accessibilityRole="header">
          {view.title}
        </AppText>
        <Card style={styles.sheet}>
          <Paragraphs paragraphs={view.paragraphs} />
        </Card>
        {chosen !== null && (
          <>
            <Card variant="plate" accessibilityLabel={`Serment prononcé\u00A0: ${chosen.label}. ${chosen.voice}`} style={styles.said}>
              <Token icon={STAT_LOOK[chosen.stat].icon} tone={STAT_LOOK[chosen.stat].color} size={48} />
              <View style={styles.flex}>
                <AppText variant="h3">{chosen.label}</AppText>
                <AppText variant="body">{chosen.voice}</AppText>
              </View>
            </Card>
            <Card style={styles.sheet}>
              <Paragraphs paragraphs={chosen.paragraphs} />
            </Card>
          </>
        )}
        <Ornament />
        <Button label="Fermer" variant="secondary" onPress={onClose} testID="oath-close" />
      </View>
    </ScreenFrame>
  );
}

// ---------- Écran ----------

export interface OathScreenProps {
  oathId: OathId;
}

export function OathScreen({ oathId }: OathScreenProps): React.JSX.Element {
  const game = useGame();
  const { pop } = useNavActions();
  const toast = useToast();
  const [page, setPage] = useState(0);
  const [choosing, setChoosing] = useState(false);
  /** Prononcé ici, à l'instant : la métamorphose se joue et l'on sait ce qui a été reçu. */
  const [sworn, setSworn] = useState<Sworn | null>(null);
  const view = oathView(content, game, oathId);

  const sounds = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => sounds.current.forEach(clearTimeout), []);
  useEffect(() => playSound("page"), []);

  const close = (): void => {
    playSound("back");
    pop();
  };

  if (view === null) {
    return (
      <ScreenFrame header={<AppHeader title="Serment" onBack={close} />} testID="oath-missing">
        <EmptyState icon="lock" title="Pas encore" text="Ce serment attend la fin d'un chapitre." actionLabel="Retour" onAction={close} />
      </ScreenFrame>
    );
  }
  if (sworn !== null) return <Outcome view={view} sworn={sworn} />;
  if (view.chosen !== null) return <Reread view={view} onClose={close} />;

  const swear = (option: OathOptionView): void => {
    const outcome = swearOath(oathId, option.id);
    if (!outcome.ok) {
      playSound("deny");
      toast.show("Ce serment ne peut pas être prononcé.");
      return;
    }
    playSound("decision");
    sounds.current.push(setTimeout(() => playSound("level_up"), CHANGE_SOUND_MS));
    option.effect.items.slice(0, 1).forEach(({ slot }) => sounds.current.push(setTimeout(() => playSound(soundForSlot(slot)), ITEM_SOUND_MS)));
    setSworn({ effect: option.effect, spokenEffect: option.spokenEffect, unlocked: outcome.unlocked });
  };

  if (choosing) {
    return (
      <Choice
        view={view}
        onReread={() => {
          playSound("page");
          setPage(0);
          setChoosing(false);
        }}
        onLater={close}
        onSworn={swear}
      />
    );
  }
  return (
    <Tale
      view={view}
      page={page}
      onTurn={setPage}
      onChoose={() => {
        playSound("sheet_open");
        setChoosing(true);
      }}
      onLater={close}
    />
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  // Décor et portrait
  scene: { borderBottomWidth: border.thin, borderBottomColor: color.brass700 },
  portrait: { position: "absolute", bottom: 0, alignSelf: "center" },
  stageButton: { position: "absolute", borderRadius: radius.pill, backgroundColor: color.scrim },
  // Récit
  tale: { flexGrow: 1, paddingHorizontal: size.readingMargin, paddingTop: space.s12, paddingBottom: space.s16, gap: space.s16 },
  turn: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.s8 },
  previous: { width: size.touch, height: size.touch },
  dots: { flexDirection: "row", gap: space.s8 },
  dot: { width: 8, height: 8, borderRadius: 4, borderWidth: border.thin, borderColor: color.brass500 },
  dotRead: { backgroundColor: color.brass500 },
  // Réponses
  answers: { paddingHorizontal: size.screenMargin, paddingTop: space.s8, gap: space.s8 },
  option: { padding: 0 },
  answer: { minHeight: size.touch, paddingHorizontal: space.s16, paddingVertical: space.s12, gap: space.s4, justifyContent: "center" },
  answerAside: { paddingVertical: space.s8 },
  opened: { paddingHorizontal: space.s16, paddingBottom: space.s8, gap: space.s8 },
  effect: { gap: space.s8, paddingTop: space.s8, borderTopWidth: border.thin, borderTopColor: color.brass700 },
  path: { flexDirection: "row", alignItems: "center", gap: space.s12 },
  ranks: { flexDirection: "row", gap: space.s4 },
  rank: { width: 10, height: 10, borderRadius: 5, borderWidth: border.medium },
  effectLine: { flexDirection: "row", gap: space.s8 },
  effectTitle: { width: 64, minHeight: ABILITY_HEIGHT, alignSelf: "flex-start", justifyContent: "center" },
  effectMarks: { flex: 1, minHeight: ABILITY_HEIGHT, flexDirection: "row", flexWrap: "wrap", columnGap: space.s8, rowGap: space.s4, alignItems: "center", alignContent: "center" },
  abilityTouch: { minHeight: size.touch, marginVertical: (ABILITY_HEIGHT - size.touch) / 2, justifyContent: "center" },
  ability: { minHeight: ABILITY_HEIGHT, justifyContent: "center", paddingHorizontal: space.s8, borderRadius: radius.pill, borderWidth: border.thin },
  item: { flexDirection: "row", alignItems: "center", gap: space.s4 },
  // Rien à sélectionner sous un doigt qui reste posé.
  hold: { flexDirection: "row", alignItems: "center", gap: space.s16, userSelect: "none" },
  holdTexts: { flex: 1 },
  // Métamorphose
  outcome: { flexGrow: 1, justifyContent: "center", gap: space.s16, paddingTop: space.s12 },
  change: { alignItems: "center", justifyContent: "center" },
  gear: { position: "absolute", opacity: 0.5 },
  layer: { position: "absolute" },
  wave: { borderWidth: border.thick },
  flash: { backgroundColor: color.flash },
  became: { alignItems: "center", gap: space.s8 },
  won: { paddingVertical: space.s8, flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "center", columnGap: space.s16, rowGap: space.s4 },
  found: { flexDirection: "row", flexWrap: "wrap", gap: space.s8 },
  leave: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  flexButton: { flex: 1, alignSelf: "auto" },
  // Relecture
  page: { paddingHorizontal: size.readingMargin, paddingTop: space.s12, gap: space.s16 },
  sheet: { marginHorizontal: -space.s16, paddingVertical: space.s20 },
  said: { marginHorizontal: -space.s16, flexDirection: "row", alignItems: "center", gap: space.s12 },
});
