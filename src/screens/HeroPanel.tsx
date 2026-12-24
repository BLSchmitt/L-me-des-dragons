// Fiche d'un héros, sur une page : son nom, son niveau et ses points de vie, puis deux volets.
//   - Équipement : le portrait entouré de ses emplacements, ses quatre caractéristiques, et l'inventaire
//     COMMUN dans `HeroBag`, dessous. On glisse un objet sur le héros pour l'équiper, on le ramène dans
//     l'inventaire pour le retirer ; un appui ouvre la feuille de l'objet, avec le même geste en bouton.
//   - Progression : l'échelle des niveaux, avec ce que chacun apporte.
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";

import {
  AppText,
  Button,
  Draggable,
  DropZone,
  HeroAvatar,
  HpBar,
  ProgressBar,
  Sheet,
  Slot,
  StatRow,
  Token,
  useDragActive,
} from "../components";
import { StatMarks } from "../components/StatRow";
import type { StatMark } from "../components/StatRow";
import { content } from "../data";
import { EQUIPMENT_SLOTS, activeInstanceOfHero, isMaxLevel, lookup, xpForLevel } from "../game/engine";
import type { EquipmentSlot, HeroDef, HeroId, HeroState, ItemId } from "../game/engine";
import { playSound, soundForSlot } from "../services/gameSound";
import { equip, unequip, useGame, useNow } from "../state/store";
import { border, color, radius, rarity as rarityLook, size, space } from "../theme";
import {
  gainsText,
  heroConditionView,
  heroItemRows,
  heroStatBars,
  itemDetail,
  leadershipLine,
  levelLadder,
  signed,
  statSources,
} from "./campView";
import type { Gain, HeroCondition, HeroItemRow, LevelStep, NoteTone } from "./campView";
import { SLOT_LABELS, xpRatio } from "./shared";
import { STAT_LOOK, statGains } from "./statView";

/** Couleur de la mention d'état d'un héros (jetons de l'onglet Héros, tuiles de l'Accueil). */
export const CONDITION_COLOR: Record<HeroCondition, string> = {
  available: color.verd300,
  wounded: color.rust300,
  in_mission: color.brass300,
  returned: color.brass300,
};

const NOTE_COLOR: Record<NoteTone, string> = {
  better: color.verd300,
  worse: color.rust300,
  same: color.parch300,
  blocked: color.parch500,
};

const GEAR_SLOT = 48;
const GEAR_TOKEN = 42;
const BAG_TOKEN = 48;
const PORTRAIT = 120;
const LEVEL_DISC = 36;
/** Au-delà, l'inventaire passe sur deux rangées, si l'écran est assez haut pour garder la fiche entière. */
const BAG_ROW_MAX = 6;
const BAG_TWO_ROWS_HEIGHT = 820;

/** Ce qu'on fait glisser : un objet libre de l'inventaire, ou l'objet porté à un emplacement. */
type GearPayload = { itemId: ItemId } | { wornSlot: EquipmentSlot };

function draggedItem(payload: unknown): ItemId | null {
  const id = (payload as { itemId?: unknown } | null)?.itemId;
  return typeof id === "string" ? id : null;
}

function wornSlotOf(payload: unknown): EquipmentSlot | null {
  const slot = (payload as { wornSlot?: unknown } | null)?.wornSlot;
  return EQUIPMENT_SLOTS.find((known) => known === slot) ?? null;
}

/** Équipe, avec le bruit de l'objet : « tong » pour une arme, « ting » pour un bijou. */
function wear(heroId: HeroId, itemId: ItemId): void {
  const slot = lookup(content.items, itemId)?.slot;
  playSound(equip(heroId, itemId) && slot !== undefined ? soundForSlot(slot) : "deny");
}

function takeOff(heroId: HeroId, slot: EquipmentSlot): void {
  if (unequip(heroId, slot)) playSound("unequip");
}

/** Points écrits en signes : « +3 » et l'icône de la caractéristique. */
export function gainMarks(gains: readonly Gain[], textColor?: string): StatMark[] {
  return gains.map((gain) => ({
    icon: STAT_LOOK[gain.stat].icon,
    tint: STAT_LOOK[gain.stat].color,
    text: signed(gain.amount),
    textColor,
  }));
}

/** Écarts : chaque nombre en vert s'il monte, en rouille s'il baisse. */
function deltaMarks(deltas: readonly Gain[]): StatMark[] {
  return deltas.flatMap((delta) => gainMarks([delta], delta.amount > 0 ? color.verd300 : color.rust300));
}

// ---------- Équipement ----------

function GearSlot({ heroId, hero, slot, onOpen }: { heroId: HeroId; hero: HeroState; slot: EquipmentSlot; onOpen: () => void }): React.JSX.Element {
  const game = useGame();
  const label = SLOT_LABELS[slot];
  const item = lookup(content.items, hero.equipped[slot]);
  return (
    <DropZone
      id={`gear-${slot}`}
      accepts={(payload) => {
        const row = heroItemRows(content, game, heroId).find((r) => r.id === draggedItem(payload));
        return row !== undefined && row.canEquip && row.slot === slot;
      }}
      onDrop={(payload) => {
        const itemId = draggedItem(payload);
        if (itemId !== null) wear(heroId, itemId);
      }}
      testID={`gear-${slot}`}
    >
      {({ active, over }) => (
        <Slot
          size={GEAR_SLOT}
          state={over ? "over" : active ? "active" : item !== undefined ? "filled" : "empty"}
          label={label}
          icon={slot}
          hideLabel
        >
          {item !== undefined && (
            <Draggable
              id={`worn-${slot}`}
              payload={{ wornSlot: slot } satisfies GearPayload}
              scrollAxis="none"
              onTap={onOpen}
              accessibilityLabel={`${item.name}, ${itemDetail(item)}`}
              accessibilityHint="Appuie pour les détails"
              testID={`worn-${slot}`}
            >
              {({ dragging }) => <Token icon={slot} tone={rarityLook[item.rarity].color} size={GEAR_TOKEN} lifted={dragging} />}
            </Draggable>
          )}
        </Slot>
      )}
    </DropZone>
  );
}

// ---------- Échelle des niveaux ----------

function LadderRow({ step, last, onOpen }: { step: LevelStep; last: boolean; onOpen: () => void }): React.JSX.Element {
  const lit = step.reached;
  const names = step.abilities.map((ability) => ability.name).join(", ");
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={step.spoken}
      accessibilityHint="Montre le détail de ce niveau"
      android_ripple={{ color: color.ripple }}
      style={[styles.step, step.next && styles.stepNext]}
      testID={`level-${step.level}`}
    >
      <View style={styles.rung}>
        <View style={[styles.wire, step.level > 1 && lit && styles.wireLit, step.level === 1 && styles.wireNone]} />
        <View style={[styles.levelDisc, lit && styles.levelLit, step.current && styles.levelCurrent, step.next && styles.levelNext]}>
          <AppText variant="bodyStrong" color={step.current ? color.ink900 : lit || step.next ? color.brass300 : color.disabled} style={styles.tight}>
            {step.level}
          </AppText>
        </View>
        <View style={[styles.wire, lit && !step.current && styles.wireLit, last && styles.wireNone]} />
      </View>
      <View style={[styles.stepBody, !lit && !step.next && styles.stepFar]}>
        {names !== "" && (
          <AppText variant="smallStrong" color={color.verd300} numberOfLines={1}>
            {names}
          </AppText>
        )}
        <StatMarks
          size="sm"
          style={styles.stepMarks}
          marks={gainMarks(step.gains).map((mark) => (step.level === 1 ? { ...mark, text: mark.text.replace("+", "") } : mark))}
        />
      </View>
      {step.next && (
        <AppText variant="smallStrong" color={color.brass300} style={styles.tabular}>
          {`${step.xpLeft}\u00A0XP`}
        </AppText>
      )}
    </Pressable>
  );
}

// ---------- Fiche ----------

/** Les deux volets de la fiche. */
export type HeroPane = "gear" | "growth";

const PANES: readonly { pane: HeroPane; label: string }[] = [
  { pane: "gear", label: "Équipement" },
  { pane: "growth", label: "Progression" },
];

export interface HeroPanelProps {
  def: HeroDef;
  hero: HeroState;
  /** Volet affiché : gardé par le parent, il reste le même d'un héros à l'autre. */
  pane: HeroPane;
  onPane: (pane: HeroPane) => void;
  /** « Ouvrir le coffre » d'une mission terminée. */
  onCollect: (instanceId: string) => void;
}

type Panel = { kind: "worn"; slot: EquipmentSlot } | { kind: "stats" } | { kind: "level"; level: number };

/** À monter avec `key={def.id}` : la feuille ouverte est propre à un héros. */
export function HeroPanel({ def, hero, pane, onPane, onCollect }: HeroPanelProps): React.JSX.Element {
  const game = useGame();
  const now = useNow();
  const [panel, setPanel] = useState<Panel | null>(null);
  const openPanel = (next: Panel): void => {
    playSound("sheet_open");
    setPanel(next);
  };
  const close = (): void => setPanel(null);

  const condition = heroConditionView(content, game, def.id, now);
  const instance = activeInstanceOfHero(game, def.id);
  const maxed = isMaxLevel(content, hero.level);
  const bars = heroStatBars(content, game, def.id);
  const ladder = pane === "growth" ? levelLadder(content, game, def.id) : [];
  const worn = panel?.kind === "worn" ? lookup(content.items, hero.equipped[panel.slot]) : undefined;
  const step = panel?.kind === "level" ? ladder.find((s) => s.level === panel.level) : undefined;
  const open = (slot: EquipmentSlot) => () => openPanel({ kind: "worn", slot });
  const show = (next: HeroPane): void => {
    if (next === pane) return;
    playSound("tap");
    onPane(next);
  };

  return (
    <View style={styles.panel}>
      <View style={styles.names}>
        <AppText variant="h2" align="center" accessibilityRole="header">
          {def.name}
        </AppText>
        <AppText variant="small" color={color.parch300} align="center">
          {def.title}
        </AppText>
      </View>

      <View style={styles.bars}>
        <View style={styles.bar}>
          <AppText variant="smallStrong" style={styles.barLabel}>{`Niv.\u00A0${hero.level}`}</AppText>
          <View style={styles.flex}>
            <ProgressBar tone="xp" color={color.brass500} value={xpRatio(content, hero.level, hero.xp)} accessibilityLabel="Expérience" />
          </View>
          <AppText variant="small" color={color.parch300} align="right" style={[styles.tabular, styles.barValue]}>
            {maxed ? "Max" : `${hero.xp}/${xpForLevel(content, hero.level)}`}
          </AppText>
        </View>
        <View style={styles.bar}>
          <AppText variant="smallStrong" style={styles.barLabel}>
            PV
          </AppText>
          <HpBar value={condition.hp} max={condition.maxHp} style={styles.flex} />
          <AppText variant="small" color={color.parch300} align="right" style={[styles.tabular, styles.barValue]}>
            {`${condition.hp}/${condition.maxHp}`}
          </AppText>
        </View>
      </View>

      {instance !== undefined && instance.status === "ready" ? (
        <Button label="Ouvrir le coffre" onPress={() => onCollect(instance.id)} testID="hero-collect" />
      ) : (
        condition.condition !== "available" && (
          <AppText variant="smallStrong" color={CONDITION_COLOR[condition.condition]} align="center" style={styles.tabular}>
            {condition.hpNote ?? condition.badge}
          </AppText>
        )
      )}

      <View accessibilityRole="tablist" style={styles.tabs}>
        {PANES.map((tab) => (
          <Pressable
            key={tab.pane}
            onPress={() => show(tab.pane)}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab.pane === pane }}
            style={[styles.tab, tab.pane === pane && styles.tabOn]}
            testID={`pane-${tab.pane}`}
          >
            <AppText variant="smallStrong" color={tab.pane === pane ? color.brass300 : color.parch300} numberOfLines={1}>
              {tab.label}
            </AppText>
          </Pressable>
        ))}
      </View>

      {pane === "gear" ? (
        <>
          <View style={styles.figure}>
            <View style={styles.side}>
              <GearSlot heroId={def.id} hero={hero} slot="weapon" onOpen={open("weapon")} />
              <GearSlot heroId={def.id} hero={hero} slot="armor" onOpen={open("armor")} />
            </View>
            {/* Lâcher un objet sur le portrait suffit : il va tout seul à son emplacement. */}
            <DropZone
              id="portrait"
              accepts={(payload) => heroItemRows(content, game, def.id).some((r) => r.id === draggedItem(payload) && r.canEquip)}
              onDrop={(payload) => {
                const itemId = draggedItem(payload);
                if (itemId !== null) wear(def.id, itemId);
              }}
              style={styles.portrait}
            >
              {({ over }) => (
                <View style={[styles.portraitRing, over && styles.portraitLit]}>
                  <HeroAvatar heroId={def.id} name={`${def.name}, ${def.title}`} size={PORTRAIT} />
                </View>
              )}
            </DropZone>
            <View style={styles.side}>
              <GearSlot heroId={def.id} hero={hero} slot="trinket" onOpen={open("trinket")} />
            </View>
          </View>
          <Pressable
            onPress={() => openPanel({ kind: "stats" })}
            accessibilityRole="button"
            accessibilityLabel={bars.map((bar) => bar.spoken).join(". ")}
            accessibilityHint="Montre qui il est et d'où viennent ses points"
            testID="hero-stats"
          >
            {bars.map((bar) => (
              <StatRow
                key={bar.stat}
                label={bar.label}
                icon={bar.icon}
                tint={bar.color}
                value={bar.total}
                share={bar.ownShare}
                gearShare={bar.gearShare}
                gear={bar.equipment}
                best={bar.best}
              />
            ))}
          </Pressable>
        </>
      ) : (
        <View>
          {ladder.map((s, index) => (
            <LadderRow key={s.level} step={s} last={index === ladder.length - 1} onOpen={() => openPanel({ kind: "level", level: s.level })} />
          ))}
        </View>
      )}

      <Sheet
        visible={worn !== undefined}
        onClose={close}
        title={worn?.name ?? ""}
        subtitle={worn !== undefined ? SLOT_LABELS[worn.slot] : undefined}
        tone={worn !== undefined ? rarityLook[worn.rarity].color : undefined}
        testID="sheet-worn"
        footer={
          <Button
            label="Retirer"
            variant="secondary"
            onPress={() => {
              if (worn !== undefined) takeOff(def.id, worn.slot);
              close();
            }}
            testID="unequip"
          />
        }
      >
        <StatMarks marks={gainMarks(statGains(worn?.stats))} accessibilityLabel={gainsText(statGains(worn?.stats))} style={styles.left} />
        <AppText variant="body">{worn?.description ?? ""}</AppText>
      </Sheet>
      <Sheet visible={panel?.kind === "stats"} onClose={close} title={def.name} subtitle={def.title} testID="sheet-stats">
        <AppText variant="body">{def.description}</AppText>
        {statSources(content, game, def.id).map((row) => (
          <View key={row.stat}>
            <StatMarks marks={[{ icon: row.icon, tint: row.color, text: `${row.label}\u00A0${row.total}` }]} style={styles.left} />
            <AppText variant="caption" color={color.parch300}>
              {row.detail}
            </AppText>
          </View>
        ))}
        {leadershipLine(content) !== null && (
          <AppText variant="caption" color={color.parch500}>
            {leadershipLine(content)}
          </AppText>
        )}
      </Sheet>
      <Sheet
        visible={step !== undefined}
        onClose={close}
        title={`Niveau\u00A0${step?.level ?? ""}`}
        subtitle={step === undefined ? undefined : step.current ? "Niveau actuel" : step.reached ? "Atteint" : `Encore ${step.xpLeft}\u00A0XP`}
        testID="sheet-level"
      >
        {step !== undefined && step.level > 1 && <StatMarks marks={gainMarks(step.gains)} accessibilityLabel={gainsText(step.gains)} style={styles.left} />}
        {step?.abilities.map((ability) => (
          <View key={ability.id}>
            <AppText variant="bodyStrong" color={color.verd300}>
              {ability.name}
            </AppText>
            <AppText variant="body">{ability.description}</AppText>
            <AppText variant="caption" color={color.verd300}>
              {ability.effect}
            </AppText>
          </View>
        ))}
        {step !== undefined && (
          <View style={styles.totals}>
            <AppText variant="caption" color={color.parch300}>
              Sans équipement
            </AppText>
            <StatMarks
              marks={gainMarks(step.totals).map((mark) => ({ ...mark, text: mark.text.replace("+", "") }))}
              accessibilityLabel={step.totals.map((total) => `${STAT_LOOK[total.stat].label} ${total.amount}`).join(", ")}
              style={styles.left}
            />
          </View>
        )}
      </Sheet>
    </View>
  );
}

// ---------- Inventaire commun ----------

function BagToken({ row, onOpen }: { row: HeroItemRow; onOpen: () => void }): React.JSX.Element {
  return (
    <Draggable
      id={`bag-${row.id}`}
      payload={{ itemId: row.id } satisfies GearPayload}
      scrollAxis="horizontal"
      locked={!row.canEquip}
      onTap={onOpen}
      accessibilityLabel={[row.name, row.detail, row.note, gainsText(row.deltas)].filter((part) => part !== "").join(", ")}
      accessibilityHint={row.canEquip ? "Appuie pour les détails, ou glisse-le sur le héros" : "Appuie pour les détails"}
      testID={`bag-${row.id}`}
    >
      {({ dragging }) => (
        <View style={styles.bagItem}>
          <Token
            icon={row.canEquip ? row.slot : "lock"}
            tone={rarityLook[row.rarity].color}
            size={BAG_TOKEN}
            dimmed={!row.canEquip}
            lifted={dragging}
          />
          {/* La couleur dit déjà si l'échange est bon : vert, rouille, ou parchemin s'il y a du pour et du contre. */}
          {!dragging && <StatMarks size="sm" marks={gainMarks(row.gains, NOTE_COLOR[row.tone])} style={styles.bagMarks} />}
        </View>
      )}
    </Draggable>
  );
}

/** L'inventaire commun, vu par le héros affiché : d'abord ce qu'il peut porter. */
export function HeroBag({ heroId }: { heroId: HeroId }): React.JSX.Element {
  const game = useGame();
  const dragActive = useDragActive();
  const [openId, setOpenId] = useState<ItemId | null>(null);
  const rows = heroItemRows(content, game, heroId);
  const opened = rows.find((row) => row.id === openId);
  const tall = useWindowDimensions().height >= BAG_TWO_ROWS_HEIGHT;
  const half = tall && rows.length > BAG_ROW_MAX ? Math.ceil(rows.length / 2) : rows.length;
  const lines = [rows.slice(0, half), rows.slice(half)].filter((line) => line.length > 0);
  const close = (): void => setOpenId(null);

  return (
    <DropZone
      id="bag"
      accepts={(payload) => wornSlotOf(payload) !== null}
      onDrop={(payload) => {
        const slot = wornSlotOf(payload);
        if (slot !== null) takeOff(heroId, slot);
      }}
    >
      {({ active, over }) => (
        <View style={[styles.bag, active && styles.bagActive, over && styles.bagOver]} testID="bag">
          <AppText variant="smallStrong" color={color.parch300} accessibilityRole="header" style={styles.bagTitle}>
            {active ? "Lâche ici pour retirer" : "Inventaire commun"}
          </AppText>
          {rows.length === 0 ? (
            <AppText variant="caption" color={color.parch500} align="center" style={styles.bagEmpty}>
              Rien d'autre à porter.
            </AppText>
          ) : (
            <ScrollView horizontal scrollEnabled={!dragActive} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bagContent}>
              <View>
                {lines.map((line, index) => (
                  <View key={index} style={styles.bagRow}>
                    {line.map((row) => (
                      <BagToken
                        key={row.id}
                        row={row}
                        onOpen={() => {
                          playSound("sheet_open");
                          setOpenId(row.id);
                        }}
                      />
                    ))}
                  </View>
                ))}
              </View>
            </ScrollView>
          )}
          <Sheet
            visible={opened !== undefined}
            onClose={close}
            title={opened?.name ?? ""}
            subtitle={opened?.detail}
            tone={opened !== undefined ? rarityLook[opened.rarity].color : undefined}
            testID="sheet-item"
            footer={
              opened !== undefined &&
              opened.canEquip && (
                <Button
                  label="Équiper"
                  onPress={() => {
                    wear(heroId, opened.id);
                    close();
                  }}
                  testID="equip"
                />
              )
            }
          >
            <AppText variant="body">{opened?.description ?? ""}</AppText>
            {opened !== undefined && (
              <View style={styles.compare}>
                <AppText variant="bodyStrong" color={NOTE_COLOR[opened.tone]} style={styles.compareNote}>
                  {opened.note}
                </AppText>
                <StatMarks marks={deltaMarks(opened.deltas)} accessibilityLabel={gainsText(opened.deltas)} />
              </View>
            )}
          </Sheet>
        </View>
      )}
    </DropZone>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  left: { justifyContent: "flex-start" },
  tight: { includeFontPadding: false },
  tabular: { fontVariant: ["tabular-nums"] },
  panel: { gap: space.s8 },
  names: { alignItems: "center" },
  figure: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  side: { alignItems: "center", gap: space.s8 },
  portrait: { flex: 1, alignItems: "center" },
  portraitRing: { borderRadius: radius.pill, borderWidth: border.thick, borderColor: color.transparent },
  portraitLit: { borderColor: color.brass300, backgroundColor: color.tintBrass },
  bars: { gap: space.s4 },
  bar: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  barLabel: { width: 44 },
  barValue: { width: 52 },
  tabs: { flexDirection: "row", borderBottomWidth: border.thin, borderBottomColor: color.ink600 },
  tab: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderBottomWidth: border.thick, borderBottomColor: color.transparent },
  tabOn: { borderBottomColor: color.brass300 },
  step: { flexDirection: "row", alignItems: "center", gap: space.s8, paddingRight: space.s8, borderRadius: radius.tile, overflow: "hidden" },
  stepNext: { backgroundColor: color.tintBrass },
  stepBody: { flex: 1, gap: 2 },
  stepFar: { opacity: 0.55 },
  stepMarks: { justifyContent: "flex-start" },
  rung: { width: LEVEL_DISC + space.s8, minHeight: size.touch, alignItems: "center" },
  wire: { flex: 1, minHeight: 6, width: 2, backgroundColor: color.ink600 },
  wireLit: { backgroundColor: color.brass500 },
  wireNone: { backgroundColor: color.transparent },
  levelDisc: {
    width: LEVEL_DISC,
    height: LEVEL_DISC,
    borderRadius: LEVEL_DISC / 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: border.thick,
    borderColor: color.ink600,
    backgroundColor: color.ink900,
  },
  levelLit: { borderColor: color.brass500, backgroundColor: color.tintBrass },
  levelCurrent: { borderColor: color.brass300, backgroundColor: color.brass500 },
  levelNext: { borderStyle: "dashed", borderColor: color.brass300 },
  totals: { gap: space.s4 },
  compare: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: space.s8 },
  compareNote: { flexShrink: 1 },
  bag: { paddingVertical: space.s8, borderTopWidth: border.thin, borderTopColor: color.ink600, backgroundColor: color.ink950 },
  bagActive: { borderTopColor: color.brass500 },
  bagOver: { backgroundColor: color.tintBrass },
  bagTitle: { paddingHorizontal: space.s16, paddingBottom: space.s4 },
  bagEmpty: { paddingVertical: space.s16 },
  bagContent: { paddingHorizontal: space.s8 },
  bagRow: { flexDirection: "row" },
  bagItem: { minWidth: BAG_TOKEN + space.s8, padding: space.s4, alignItems: "center", gap: 2 },
  bagMarks: { flexWrap: "nowrap" },
});
