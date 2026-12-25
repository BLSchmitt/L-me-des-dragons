import React, { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, Vibration, View } from "react-native";
import type { DimensionValue, LayoutChangeEvent } from "react-native";

import type { PackId } from "../art/catalog";
import {
  BAND_SIZE,
  ORBS,
  PUFFS,
  SHARDS,
  actorMoves,
  bandMoves,
  bannerMoves,
  battleCues,
  battleSpots,
  boltKeys,
  contactPoint,
  decorKeys,
  foeMoves,
  lightKeys,
  lossMoves,
  orbMoves,
  pennantMoves,
  popMoves,
  puffMoves,
  shakeKeys,
  shardMoves,
  slashMoves,
  withHolds,
  zigzag,
} from "../screens/battleView";
import type { BattleActor, BattlePlan, BattleStageSpots, FoeMatter, FoeMoves, Keys, Moves, Spot } from "../screens/battleView";
import { STAT_LOOK } from "../screens/statView";
import { playSound } from "../services/gameSound";
import { border, color, heroColor, heroPalette, radius, size as sizes, space } from "../theme";
import { AppText } from "./AppText";
import { FoeArt } from "./FoeArt";
import { segmentBetween } from "./fxMath";
import type { FxPoint } from "./fxMath";
import { HeroCutout } from "./HeroCutout";
import { Icon } from "./Icon";
import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { SceneBanner, isSceneName } from "./SceneBanner";
import { TroopPortrait } from "./TroopPortrait";

export interface BattleSceneProps {
  /** Ce qui se joue, calculé par `battlePlan`. */
  plan: BattlePlan;
  /** Force un paquet d'illustrations (galerie). */
  pack?: PackId;
  /** La scène est finie, ou passée d'un appui (une seule fois) : place au verdict. */
  onDone: () => void;
}

/** Laisse aux images le temps d'être décodées avant l'entrée. */
const CURTAIN_MS = 80;
/** Le décor du verdict, sous la même image : la scène en sort et y retourne sans à-coup. */
export const VERDICT_DECOR = 0.55;
/** Un peu plus grand que l'écran : la secousse ne montre jamais le bord. */
const DECOR_ZOOM = 1.05;
/** Les cadres ont-ils pris leur état d'après ? Par contexte : seuls les visages se redessinent, la scène continue. */
const Cracked = createContext(false);

type Value = number | Animated.AnimatedInterpolation<number>;
type Track = (keys: Keys, map?: (value: number) => number) => Value;
type Turn = (keys: Keys) => string | Animated.AnimatedInterpolation<string>;

/** Les pistes du plan, branchées sur l'horloge. Une piste qui ne bouge pas ne coûte aucun nœud d'animation. */
function useTracks(clock: Animated.Value, plan: BattlePlan): { track: Track; turn: Turn } {
  return useMemo(() => {
    const build = <T extends string | number>(keys: Keys, write: (value: number) => T): T | Animated.AnimatedInterpolation<T> => {
      if (keys.every(([, value]) => value === keys[0][1])) return write(keys[0][1]);
      const held = withHolds(plan, keys);
      return clock.interpolate({ inputRange: held.map(([at]) => at), outputRange: held.map(([, value]) => write(value)), extrapolate: "clamp" });
    };
    return { track: (keys, map = (value) => value) => build(keys, map), turn: (keys) => build(keys, (value) => `${value}deg`) };
  }, [clock, plan]);
}

/**
 * La petite scène de fin de mission : l'équipe entre, affronte ce que la mission lui opposait, et l'emporte ou
 * non. Tout est calculé d'avance (src/screens/battleView) ; une seule horloge, des transformations et des opacités :
 * pilote natif sur téléphone. Un appui n'importe où la passe. Animations réduites : `onDone` tout de suite.
 */
export function BattleScene({ plan, pack, onDone }: BattleSceneProps): React.JSX.Element {
  const clock = useRef(new Animated.Value(0)).current;
  const [frame, setFrame] = useState<{ width: number; height: number } | null>(null);
  /** `null` : réglage pas encore lu. */
  const [reduced, setReduced] = useState<boolean | null>(null);
  const [cracked, setCracked] = useState(false);
  const callback = useRef(onDone);
  callback.current = onDone;
  const done = useRef(false);

  const finish = useCallback((): void => {
    if (done.current) return;
    done.current = true;
    callback.current();
  }, []);

  useEffect(() => {
    let mounted = true;
    const answer = (value: boolean): void => {
      if (mounted) setReduced(value);
    };
    AccessibilityInfo.isReduceMotionEnabled().then(answer, () => answer(false));
    return () => {
      mounted = false;
    };
  }, []);

  const ready = frame !== null && reduced === false;
  useEffect(() => {
    if (reduced === true) finish();
  }, [finish, reduced]);

  useEffect(() => {
    if (!ready) return undefined;
    clock.setValue(0);
    const run = Animated.timing(clock, { toValue: plan.durationMs, duration: plan.durationMs, delay: CURTAIN_MS, easing: Easing.linear, useNativeDriver: USE_NATIVE_DRIVER });
    run.start(({ finished }) => {
      if (finished) finish();
    });
    const timers = battleCues(plan).map((cue) =>
      setTimeout(() => {
        if (cue.sound !== null) playSound(cue.sound);
        if (cue.thud === true && Platform.OS === "android") Vibration.vibrate(25);
        if (cue.crack === true) setCracked(true);
      }, CURTAIN_MS + cue.at),
    );
    // Filet : quoi qu'il arrive à l'animation, le verdict tombe.
    timers.push(setTimeout(finish, CURTAIN_MS + plan.durationMs + 900));
    return () => {
      timers.forEach(clearTimeout);
      run.stop();
    };
  }, [clock, finish, plan, ready]);

  const onLayout = (event: LayoutChangeEvent): void => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) setFrame((previous) => previous ?? { width, height });
  };

  return (
    <Pressable onPress={finish} onLayout={onLayout} accessibilityRole="button" accessibilityLabel={`${plan.missionName}. Passer la scène`} style={StyleSheet.absoluteFill} testID="battle-scene">
      {frame !== null && reduced !== true && (
        <Cracked.Provider value={cracked}>
          <Stage plan={plan} pack={pack} clock={clock} width={frame.width} height={frame.height} />
        </Cracked.Provider>
      )}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------------------------------
// La scène
// ---------------------------------------------------------------------------------------------------

interface StageProps {
  plan: BattlePlan;
  pack?: PackId;
  clock: Animated.Value;
  width: number;
  height: number;
}

const Stage = memo(function Stage({ plan, pack, clock, width, height }: StageProps): React.JSX.Element {
  const { track, turn } = useTracks(clock, plan);
  // La piste de danse : toute la largeur, à peine plus haute que large, posée dans le bas de l'écran.
  const floor = Math.min(height * 0.72, width * 1.28);
  const top = (height - floor) * 0.56;
  const stage = useMemo(() => battleSpots(plan, width, floor), [floor, plan, width]);
  const shake = useMemo(() => track(shakeKeys(plan)), [plan, track]);
  const decor = useMemo(() => track(decorKeys(VERDICT_DECOR)), [track]);
  const loss = useMemo(() => {
    const { y, opacity } = lossMoves(plan, floor * 0.05);
    return { y: track(y), opacity: track(opacity) };
  }, [floor, plan, track]);
  const heroes = plan.actors.filter((actor) => actor.family === "hero").length;
  // Du fond vers l'avant : les compagnons, puis le chef, puis les bataillons.
  const order = [...plan.actors.keys()].sort((a, b) => (a < heroes && b < heroes ? b - a : a - b));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: shake }] }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: decor, transform: [{ scale: DECOR_ZOOM }] }]}>
        <SceneBanner scene={isSceneName(plan.scene) ? plan.scene : "ravin"} pack={pack} height={height} />
      </Animated.View>
      <Heading plan={plan} />
      <View style={{ position: "absolute", left: 0, top, width, height: floor }}>
        <Dawn plan={plan} stage={stage} track={track} />
        <Foe plan={plan} stage={stage} pack={pack} track={track} turn={turn} />
        {stage.pennants.map((spot, rank) => (
          <Figure key={`p-${rank}`} moves={pennantMoves(plan, stage, rank)} spot={spot} track={track} turn={turn}>
            <View style={[styles.pennant, { width: spot.size, height: spot.size, borderRadius: spot.size }]}>
              <Icon name="troop" size={spot.size * 0.5} color={color.brass300} />
            </View>
          </Figure>
        ))}
        {order.map((index) => {
          const actor = plan.actors[index];
          const spot = stage.actors[index];
          return (
            <Figure key={actor.key} moves={actorMoves(plan, stage, index)} spot={spot} track={track} turn={turn}>
              {index === 0 && <Flag plan={plan} size={spot.size} track={track} turn={turn} />}
              <Face actor={actor} size={spot.size} pack={pack} />
              {actor.loss !== null && (
                <Animated.View style={[styles.loss, { bottom: spot.size, opacity: loss.opacity, transform: [{ translateY: loss.y }] }]}>
                  <AppText variant="smallStrong" color={color.rust300} style={styles.lossText}>
                    {actor.loss}
                  </AppText>
                </Animated.View>
              )}
            </Figure>
          );
        })}
        <Sparks plan={plan} stage={stage} track={track} turn={turn} />
      </View>
    </Animated.View>
  );
});

/** La mission, et l'approche jouée avec ce qu'elle demandait : rien sur l'issue. */
function Heading({ plan }: { plan: BattlePlan }): React.JSX.Element {
  return (
    <View style={styles.heading}>
      <View style={styles.plate}>
        <AppText variant="h1" align="center">
          {plan.missionName}
        </AppText>
      </View>
      <View style={styles.approach}>
        {plan.demand.map((stat) => (
          <Icon key={stat} name={STAT_LOOK[stat].icon} size={sizes.iconSmall} color={STAT_LOOK[stat].color} />
        ))}
        {plan.approach !== null && (
          <AppText variant="smallStrong" numberOfLines={1} style={styles.shrink}>
            {plan.approach}
          </AppText>
        )}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Acteurs et adversaire
// ---------------------------------------------------------------------------------------------------

interface PieceProps {
  track: Track;
  turn: Turn;
}

/** Un jeton debout sur la scène : il pivote autour de son pied, son ombre reste au sol. */
function Figure({ moves, spot, track, turn, children }: PieceProps & { moves: Moves; spot: Spot; children: React.ReactNode }): React.JSX.Element {
  const x = track(moves.x);
  const opacity = track(moves.opacity);
  const { size } = spot;
  return (
    <>
      <Animated.View style={[styles.shadow, shadowBox(spot, 0.74), { opacity: track(moves.opacity, (value) => value * 0.34), transform: [{ translateX: x }, { scaleY: FLAT }] }]} />
      <Animated.View
        style={{
          position: "absolute",
          left: spot.x - size / 2,
          top: spot.y - size,
          width: size,
          height: size,
          // Une silhouette dépasse de son cadre par le haut.
          justifyContent: "flex-end",
          opacity,
          transform: [
            { translateX: x },
            { translateY: track(moves.y) },
            { translateY: size / 2 },
            { rotate: turn(moves.turn) },
            { translateY: -size / 2 },
            { scale: track(moves.scale) },
          ],
        }}
      >
        {children}
      </Animated.View>
    </>
  );
}

/** Une ombre au sol : un rond, aplati. */
const FLAT = 0.14;

function shadowBox({ x, y, size }: Spot, share: number): ReturnType<typeof disc> {
  return disc(x, y - size * 0.01, size * share);
}

function Face({ actor, size, pack }: { actor: BattleActor; size: number; pack?: PackId }): React.JSX.Element {
  const cracked = useContext(Cracked);
  if (actor.family === "troop") return <TroopPortrait typeId={actor.typeId} size={size} pack={pack} />;
  return <HeroCutout heroId={actor.heroId} skin={actor.skin} size={size} level={actor.level} health={cracked ? actor.after : actor.before} pack={pack} />;
}

/** La bannière du chef, derrière lui : une hampe, et une étoffe à la couleur du héros. */
function Flag({ plan, size, track, turn }: PieceProps & { plan: BattlePlan; size: number }): React.JSX.Element | null {
  const moves = bannerMoves(plan);
  const lead = plan.actors[0];
  if (moves === null || lead.family !== "hero") return null;
  const pole = size * 1.5;
  const { accent } = heroPalette(lead.heroId);
  return (
    <Animated.View
      style={{
        position: "absolute",
        left: size * 0.1,
        bottom: size * 0.2,
        width: size * 0.7,
        height: pole,
        opacity: track(moves.rise, (value) => Math.min(1, value * 2)),
        transform: [
          { translateY: track(moves.rise, (value) => (1 - value) * size * 0.8) },
          { translateX: -size * 0.35 },
          { translateY: pole / 2 },
          { rotate: turn(moves.turn) },
          { translateY: -pole / 2 },
          { translateX: size * 0.35 },
        ],
      }}
    >
      <View style={[styles.cloth, { left: 3, top: size * 0.05, width: size * 0.62, height: size * 0.42, backgroundColor: accent }]}>
        <Icon name="settings" size={size * 0.28} color={color.flash} />
      </View>
      <View style={[styles.pole, { height: pole }]} />
    </Animated.View>
  );
}

function Foe({ plan, stage, pack, track, turn }: PieceProps & { plan: BattlePlan; stage: BattleStageSpots; pack?: PackId }): React.JSX.Element {
  const { foe } = stage;
  const place = { position: "absolute", left: foe.x - foe.size / 2, top: foe.y - foe.size, width: foe.size, height: foe.size } as const;
  const pose = (moves: FoeMoves): React.ComponentProps<typeof Animated.View>["style"] => ({
    ...place,
    opacity: track(moves.opacity),
    transform: [
      { translateX: track(moves.x) },
      { translateY: track(moves.y) },
      { translateY: foe.size / 2 },
      { rotate: turn(moves.turn) },
      { scaleX: track(moves.scaleX) },
      { scaleY: track(moves.scaleY) },
      { translateY: -foe.size / 2 },
    ],
  });
  const main = foeMoves(plan, stage);
  const crowd = plan.foe.ending === "disperse" ? Array.from({ length: BAND_SIZE }, (_, rank) => rank) : [];
  return (
    <>
      {plan.foe.kind !== "epreuve" && (
        <Animated.View style={[styles.shadow, shadowBox(foe, 0.7), { opacity: track(main.opacity, (value) => value * 0.34), transform: [{ translateX: track(main.x) }, { scaleY: FLAT }] }]} />
      )}
      {crowd.map((rank) => (
        <Animated.View key={rank} style={pose(bandMoves(plan, stage, rank))}>
          <FoeArt foeId={plan.foe.id} size={foe.size} pack={pack} />
        </Animated.View>
      ))}
      <Animated.View style={pose(main)}>
        <FoeArt foeId={plan.foe.id} size={foe.size} pack={pack} />
      </Animated.View>
    </>
  );
}

/** L'éclaircie, derrière une épreuve qui cède. */
function Dawn({ plan, stage, track }: { plan: BattlePlan; stage: BattleStageSpots; track: Track }): React.JSX.Element | null {
  const light = lightKeys(plan);
  if (light.length === 1) return null;
  const { foe } = stage;
  const opacity = track(light);
  const scale = track(light, (value) => 0.4 + 0.6 * value);
  return (
    <Animated.View style={{ position: "absolute", left: foe.x - foe.size, top: foe.y - foe.size * 1.5, width: foe.size * 2, height: foe.size * 2, opacity, transform: [{ scale }] }}>
      <Soft size={foe.size * 2} tint={color.brass300} steps={9} opacity={0.1} />
      <Soft size={foe.size * 2} tint={color.flash} steps={5} opacity={0.14} from={0.5} />
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Effets
// ---------------------------------------------------------------------------------------------------

const MATTER_COLOR: Record<FoeMatter, string> = {
  poussiere: color.parch300,
  sable: color.brass300,
  vapeur: color.parch100,
  pluie: heroColor.pierre.accent,
  braise: color.rust300,
  pierre: color.parch500,
  etoile: color.brass300,
};

function disc(x: number, y: number, size: number): { left: number; top: number; width: number; height: number; borderRadius: number } {
  return { left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2 };
}

/** Tache douce, sans image : des disques emboîtés, à peine opaques. */
function Soft({ size, tint, steps, opacity, from = 1 }: { size: number; tint: string; steps: number; opacity: number; from?: number }): React.JSX.Element {
  return (
    <>
      {Array.from({ length: steps }, (_, index) => (
        <View key={index} style={[styles.disc, disc(size / 2, size / 2, size * from * (1 - (index / steps) * 0.85)), { backgroundColor: tint, opacity }]} />
      ))}
    </>
  );
}

/** Pièce volante, posée à l'origine de la scène puis portée par ses pistes. */
function Flying({ moves, size, tint, track, turn, children }: PieceProps & { moves: Moves; size: number; tint?: string; children?: React.ReactNode }): React.JSX.Element {
  return (
    <Animated.View
      style={[
        styles.disc,
        disc(0, 0, size),
        tint !== undefined && { backgroundColor: tint },
        {
          opacity: track(moves.opacity),
          transform: [{ translateX: track(moves.x) }, { translateY: track(moves.y) }, { rotate: turn(moves.turn) }, { scale: track(moves.scale) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

function Sparks({ plan, stage, track, turn }: PieceProps & { plan: BattlePlan; stage: BattleStageSpots }): React.JSX.Element {
  const { foe } = stage;
  const matter = MATTER_COLOR[plan.foe.matter];
  // Les étoiles brillent dans une vapeur claire, pas dans un nuage doré.
  const cloud = plan.foe.matter === "etoile" ? color.parch100 : matter;
  const styles_ = new Set(plan.beats.filter((beat) => beat.by === "team").map((beat) => beat.style));
  const hit = contactPoint(stage);
  const storm = plan.actors.findIndex((actor) => actor.key === plan.stormKey);
  const caller = storm === -1 ? null : stage.actors[storm];
  const crown = caller === null ? null : { x: caller.x, y: caller.y - caller.size * 0.98 };
  const lead = plan.actors[0];
  const accent = lead.family === "hero" ? heroPalette(lead.heroId).accent : color.brass300;
  const ring = foe.size * 0.7;
  return (
    <>
      {Array.from({ length: PUFFS }, (_, k) => (
        <Flying key={`f-${k}`} moves={puffMoves(plan, stage, k)} size={foe.size * 0.52} track={track} turn={turn}>
          <Soft size={foe.size * 0.52} tint={cloud} steps={4} opacity={0.24} />
        </Flying>
      ))}
      {styles_.has("magie") && (
        <>
          {crown !== null && <Bolt from={{ x: crown.x + foe.size * 0.18, y: -stage.height * 0.62 }} to={crown} steps={10} keys={boltKeys(plan, true)} tint={heroColor.pierre.accent} track={track} />}
          <Bolt from={crown ?? { x: hit.x - foe.size * 0.14, y: -stage.height * 0.62 }} to={hit} steps={crown === null ? 11 : 6} keys={boltKeys(plan, false)} tint={crown === null ? accent : heroColor.pierre.accent} track={track} />
          {Array.from({ length: ORBS }, (_, rank) => {
            const moves = orbMoves(plan, stage, rank);
            const glow = foe.size * 0.17;
            return (
              <Flying key={`o-${rank}`} moves={moves} size={glow} track={track} turn={turn}>
                <View style={[styles.disc, disc(glow / 2, glow / 2, glow), { backgroundColor: heroPalette(moves.heroId).accent, opacity: 0.5 }]} />
                <View style={[styles.disc, disc(glow / 2, glow / 2, glow * 0.5), { backgroundColor: color.flash }]} />
              </Flying>
            );
          })}
        </>
      )}
      {styles_.has("agilite") && [0, 1].map((k) => <Slash key={k} at={hit} length={foe.size * 0.95} moves={slashMoves(plan, k)} lean={k === 0 ? 48 : -42} tint={accent} track={track} />)}
      <Flying moves={popMoves(plan, stage, 0.2, 1.2, 340, 0.9)} size={ring} track={track} turn={turn}>
        <View style={[StyleSheet.absoluteFill, { borderRadius: ring, borderWidth: border.thick, borderColor: color.flash }]} />
      </Flying>
      <Flying moves={popMoves(plan, stage, 0.35, 1, 130, 1)} size={foe.size * 0.36} tint={color.flash} track={track} turn={turn} />
      {Array.from({ length: SHARDS }, (_, k) => {
        const moves = shardMoves(plan, stage, k);
        const cog = k % 2 === 0;
        const side = cog ? 14 + (k % 3) * 5 : 6 + (k % 3) * 2;
        return (
          <Flying key={`s-${k}`} moves={moves} size={side} tint={cog ? undefined : matter} track={track} turn={turn}>
            {cog && <Icon name="settings" size={side} color={k % 4 === 0 ? color.brass300 : color.copper300} />}
          </Flying>
        );
      })}
    </>
  );
}

/** Un éclair : des segments fixes, dont seule la lumière bat. */
function Bolt({ from, to, steps, keys, tint, track }: { from: FxPoint; to: FxPoint; steps: number; keys: Keys; tint: string; track: Track }): React.JSX.Element {
  const points = zigzag(from, to, steps, 5);
  const bar = (index: number, thickness: number, tone: string, opacity: number): React.JSX.Element => {
    const { cx, cy, length, angle } = segmentBetween(points[index], points[index + 1]);
    const long = length + thickness * 0.8;
    return (
      <View
        key={`${tone}-${index}`}
        style={{
          position: "absolute",
          left: cx - thickness / 2,
          top: cy - long / 2,
          width: thickness,
          height: long,
          borderRadius: thickness / 2,
          backgroundColor: tone,
          opacity,
          transform: [{ rotate: `${angle}rad` }],
        }}
      />
    );
  };
  const spans = points.slice(1).map((_, index) => index);
  return (
    <Animated.View style={[styles.origin, { opacity: track(keys) }]}>
      {spans.map((index) => bar(index, 13, tint, 0.4))}
      {spans.map((index) => bar(index, 4, color.flash, 1))}
    </Animated.View>
  );
}

/** Une entaille : un trait de lumière qui s'allonge d'un coup, puis s'éteint. */
function Slash({ at, length, moves, lean, tint, track }: { at: FxPoint; length: number; moves: { length: Keys; opacity: Keys }; lean: number; tint: string; track: Track }): React.JSX.Element {
  const line = (thickness: number, share: number, tone: string, opacity: number): React.JSX.Element => {
    const margin: DimensionValue = (length * (1 - share)) / 2;
    return <View style={{ position: "absolute", left: 10 - thickness / 2, top: margin, bottom: margin, width: thickness, borderRadius: thickness, backgroundColor: tone, opacity }} />;
  };
  return (
    <Animated.View
      style={{
        position: "absolute",
        left: at.x - 10,
        top: at.y - length / 2,
        width: 20,
        height: length,
        opacity: track(moves.opacity),
        transform: [{ rotate: `${lean}deg` }, { scaleY: track(moves.length) }],
      }}
    >
      {line(18, 0.72, tint, 0.45)}
      {line(9, 0.88, tint, 0.8)}
      {line(4, 1, color.flash, 1)}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shrink: { flexShrink: 1 },
  origin: { position: "absolute", left: 0, top: 0, width: 0, height: 0 },
  heading: { position: "absolute", left: space.s24, right: space.s24, top: space.s32, alignItems: "center", gap: space.s8 },
  // Certains ciels sont presque blancs : le titre, comme l'approche, a sa plaque de nuit.
  plate: { paddingHorizontal: space.s16, paddingVertical: space.s4, borderRadius: radius.card, backgroundColor: color.scrim },
  approach: { flexDirection: "row", alignItems: "center", gap: space.s4, paddingHorizontal: space.s12, paddingVertical: space.s4, borderRadius: radius.pill, backgroundColor: color.scrim },
  shadow: { position: "absolute", backgroundColor: color.ink950 },
  disc: { position: "absolute" },
  pennant: { alignItems: "center", justifyContent: "center", borderWidth: border.medium, borderColor: color.brass500, backgroundColor: color.ink800 },
  loss: { position: "absolute", left: -20, right: -20, alignItems: "center" },
  lossText: { paddingHorizontal: space.s8, borderRadius: radius.pill, backgroundColor: color.scrim, overflow: "hidden" },
  pole: { position: "absolute", left: 0, top: 0, width: 4, borderRadius: 2, backgroundColor: color.brass500 },
  cloth: { position: "absolute", alignItems: "center", justifyContent: "center", borderWidth: border.medium, borderColor: color.brass300, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
});
