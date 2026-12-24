// Onglet Héros, en maître-détail : les jetons des héros à gauche (toujours visibles), la fiche du héros
// choisi à droite, l'inventaire commun en bas. On change de héros d'un appui, sans navigation.
import React, { useState } from "react";
import type { Ref } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Vibration, View } from "react-native";

import { AppHeader, AppText, DragBoard, HeroAvatar, HpBar, ScreenFrame } from "../components";
import type { ScreenScrollRef } from "../components";
import { content } from "../data";
import { lookup } from "../game/engine";
import type { HeroDef, HeroId } from "../game/engine";
import { useNavActions } from "../nav";
import { collectMission, useGame, useNow } from "../state/store";
import { border, color, heroPalette, size, space } from "../theme";
import { CONDITION_COLOR, HeroBag, HeroPanel } from "./HeroPanel";
import { heroConditionView } from "./campView";
import { shortName } from "./teamView";

interface HeroTokenProps {
  def: HeroDef;
  selected: boolean;
  onSelect: (heroId: HeroId) => void;
}

/** Un jeton de la colonne : emblème, nom, points de vie, état. Bat chaque seconde (décompte, récupération). */
function HeroToken({ def, selected, onSelect }: HeroTokenProps): React.JSX.Element {
  const now = useNow();
  const view = heroConditionView(content, useGame(), def.id, now);
  return (
    <Pressable
      onPress={() => onSelect(def.id)}
      accessibilityRole="tab"
      accessibilityLabel={`${def.name}, ${view.spoken}, ${view.hp} points de vie sur ${view.maxHp}`}
      accessibilityState={{ selected }}
      android_ripple={{ color: color.ripple }}
      style={[styles.token, selected && styles.tokenSelected]}
    >
      {selected && <View style={[styles.marker, { backgroundColor: heroPalette(def.id).accent }]} />}
      <HeroAvatar heroId={def.id} name={def.name} size={44} busy={view.condition === "in_mission"} decorative />
      <AppText
        variant={selected ? "smallStrong" : "small"}
        color={selected ? color.parch100 : color.parch300}
        align="center"
        numberOfLines={1}
      >
        {shortName(def.name)}
      </AppText>
      <HpBar value={view.hp} max={view.maxHp} />
      <AppText variant="small" color={CONDITION_COLOR[view.condition]} align="center" numberOfLines={1} style={styles.tabular}>
        {view.short}
      </AppText>
    </Pressable>
  );
}

export interface HeroSplitProps {
  heroId: HeroId;
  onSelect: (heroId: HeroId) => void;
  onCollect: (instanceId: string) => void;
  /** Accès au défilement de la fiche. */
  scrollRef?: Ref<ScreenScrollRef>;
}

/** Colonne de jetons, fiche, inventaire commun : le corps commun de l'onglet Héros et de la route `heroDetail`. */
export function HeroSplit({ heroId, onSelect, onCollect, scrollRef }: HeroSplitProps): React.JSX.Element | null {
  const game = useGame();
  const def = lookup(content.heroes, heroId);
  const hero = lookup(game.heroes, heroId);
  if (def === undefined || hero === undefined) return null;
  return (
    <DragBoard onDragStart={() => Platform.OS === "android" && Vibration.vibrate(12)}>
      <View style={styles.split}>
        <ScrollView style={styles.rail} contentContainerStyle={styles.railContent} showsVerticalScrollIndicator={false}>
          <View accessibilityRole="tablist" accessibilityLabel="Tes héros">
            {Object.values(content.heroes).map((other) =>
              lookup(game.heroes, other.id) === undefined ? null : (
                <HeroToken key={other.id} def={other} selected={other.id === heroId} onSelect={onSelect} />
              ),
            )}
          </View>
        </ScrollView>
        {/* Clé = héros : la fiche d'un autre héros s'ouvre en haut, avec un état local neuf. */}
        <ScrollView
          key={heroId}
          ref={scrollRef}
          style={styles.panel}
          contentContainerStyle={styles.panelContent}
          showsVerticalScrollIndicator={false}
        >
          <HeroPanel def={def} hero={hero} onCollect={onCollect} />
        </ScrollView>
      </View>
      <HeroBag key={`bag-${heroId}`} heroId={heroId} />
    </DragBoard>
  );
}

/** Dernier héros regardé dans l'onglet (retenu le temps de la session : l'onglet est démonté quand on en change). */
let lastHeroId: HeroId | null = null;

export interface HeroesScreenProps {
  /** Accès au défilement (l'application le remonte quand l'onglet actif est rechoisi). */
  scrollRef?: Ref<ScreenScrollRef>;
}

export function HeroesScreen({ scrollRef }: HeroesScreenProps): React.JSX.Element {
  const { push } = useNavActions();
  const [heroId, setHeroId] = useState<HeroId>(lastHeroId ?? Object.keys(content.heroes)[0] ?? "");

  const select = (id: HeroId): void => {
    lastHeroId = id;
    setHeroId(id);
  };
  const collect = (instanceId: string): void => {
    const result = collectMission(instanceId);
    if (result !== null) push({ name: "result", result });
  };

  return (
    <ScreenFrame
      scroll={false}
      padded={false}
      bottomInset={false}
      header={<AppHeader large title="Héros" />}
    >
      <HeroSplit heroId={heroId} onSelect={select} onCollect={collect} scrollRef={scrollRef} />
    </ScreenFrame>
  );
}

const RAIL_WIDTH = 76;

const styles = StyleSheet.create({
  tabular: { fontVariant: ["tabular-nums"] },
  split: { flex: 1, flexDirection: "row", borderTopWidth: border.thin, borderTopColor: color.ink600 },
  rail: { width: RAIL_WIDTH, flexGrow: 0, flexShrink: 0, backgroundColor: color.ink950 },
  railContent: { flexGrow: 1 },
  token: {
    minHeight: size.touch * 2,
    paddingHorizontal: space.s8,
    paddingVertical: space.s8,
    alignItems: "center",
    gap: space.s4,
    overflow: "hidden",
  },
  tokenSelected: { backgroundColor: color.ink700 },
  marker: { position: "absolute", left: 0, top: 0, bottom: 0, width: 3 },
  panel: { flex: 1 },
  panelContent: { padding: space.s12, paddingBottom: space.s24 },
});
