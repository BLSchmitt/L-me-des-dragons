// Fiche d'un héros, sur une page : son portrait entouré de ronds (arme, armure, bijou, puissance), son niveau,
// ses points de vie, ses capacités en pastilles. L'inventaire COMMUN est dans `HeroBag`, dessous : on glisse
// un objet sur le héros pour l'équiper, on le ramène dans l'inventaire pour le retirer. Un appui ouvre la
// feuille de l'objet (ce qu'il fait, pourquoi il est pris ou réservé), avec le même geste en bouton.
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";

import {
  AppText,
  Button,
  Draggable,
  DropZone,
  Emblem,
  HpBar,
  Icon,
  ProgressBar,
  Sheet,
  Slot,
  Token,
  isEmblemName,
  useDragActive,
} from "../components";
import { content } from "../data";
import {
  EQUIPMENT_SLOTS,
  activeInstanceOfHero,
  heroPowerBreakdown,
  isMaxLevel,
  lookup,
  xpForLevel,
} from "../game/engine";
import type { EquipmentSlot, HeroDef, HeroId, HeroState, ItemId } from "../game/engine";
import { equip, unequip, useGame, useNow } from "../state/store";
import { border, color, heroPalette, radius, rarity as rarityLook, size, space } from "../theme";
import { abilityRows, heroConditionView, heroItemRows } from "./campView";
import type { AbilityRow, HeroCondition, HeroItemRow, NoteTone } from "./campView";
import { SLOT_LABELS, xpRatio } from "./shared";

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
/** Le portrait prend cette part de la hauteur de l'écran, et son emblème cette part du portrait. */
const PORTRAIT_SHARE = 0.3;
const PORTRAIT_EMBLEM = 0.55;
/** Au-delà, l'inventaire passe sur deux rangées. */
const BAG_ROW_MAX = 6;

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

// ---------- Portrait ----------

/** L'image du personnage. En attendant les dessins : son emblème en grand, sur sa couleur. */
function Portrait({ def, lit }: { def: HeroDef; lit: boolean }): React.JSX.Element {
  const palette = heroPalette(def.id);
  const height = Math.round(useWindowDimensions().height * PORTRAIT_SHARE);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${def.name}, ${def.title}`}
      style={[
        styles.portrait,
        {
          height,
          backgroundColor: palette.tint,
          borderColor: lit ? color.brass300 : palette.accent,
        },
      ]}
    >
      {isEmblemName(def.id) ? (
        <Emblem name={def.id} size={Math.min(130, Math.round(height * PORTRAIT_EMBLEM))} color={palette.accent} />
      ) : (
        <Icon name="heroes" size={80} color={palette.accent} />
      )}
    </View>
  );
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
        if (itemId !== null) equip(heroId, itemId);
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
              accessibilityLabel={`${label}\u00A0: ${item.name}, plus ${item.powerBonus} de puissance`}
              accessibilityHint="Appuie pour les détails"
              testID={`worn-${slot}`}
            >
              {({ dragging }) => (
                <Token icon={slot} tone={rarityLook[item.rarity].color} size={GEAR_TOKEN} badge={`+${item.powerBonus}`} lifted={dragging} />
              )}
            </Draggable>
          )}
        </Slot>
      )}
    </DropZone>
  );
}

// ---------- Fiche ----------

export interface HeroPanelProps {
  def: HeroDef;
  hero: HeroState;
  /** « Ouvrir le coffre » d'une mission terminée. */
  onCollect: (instanceId: string) => void;
}

type Panel = { kind: "worn"; slot: EquipmentSlot } | { kind: "power" } | { kind: "ability"; ability: AbilityRow };

/** À monter avec `key={def.id}` : la feuille ouverte est propre à un héros. */
export function HeroPanel({ def, hero, onCollect }: HeroPanelProps): React.JSX.Element {
  const game = useGame();
  const now = useNow();
  const [panel, setPanel] = useState<Panel | null>(null);
  const close = (): void => setPanel(null);

  const power = heroPowerBreakdown(content, game, def.id);
  const condition = heroConditionView(content, game, def.id, now);
  const instance = activeInstanceOfHero(game, def.id);
  const abilities = abilityRows(content, def.abilities);
  const worn = panel?.kind === "worn" ? lookup(content.items, hero.equipped[panel.slot]) : undefined;
  const ability = panel?.kind === "ability" ? panel.ability : undefined;
  const maxed = isMaxLevel(content, hero.level);
  const open = (slot: EquipmentSlot) => () => setPanel({ kind: "worn", slot });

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
            if (itemId !== null) equip(def.id, itemId);
          }}
          style={styles.flex}
        >
          {({ over }) => <Portrait def={def} lit={over} />}
        </DropZone>
        <View style={styles.side}>
          <GearSlot heroId={def.id} hero={hero} slot="trinket" onOpen={open("trinket")} />
          <Pressable
            onPress={() => setPanel({ kind: "power" })}
            accessibilityRole="button"
            accessibilityLabel={`Puissance ${power.total}`}
            accessibilityHint="Montre le détail"
            style={styles.power}
            testID="hero-power"
          >
            <Icon name="power" size={size.iconSmall} color={color.brass300} />
            <AppText variant="bodyStrong" color={color.brass300} style={styles.tabular}>
              {power.total}
            </AppText>
          </Pressable>
        </View>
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

      <View style={styles.chips}>
        {abilities.map((row) => (
          <Pressable
            key={row.id}
            onPress={() => setPanel({ kind: "ability", ability: row })}
            accessibilityRole="button"
            accessibilityLabel={`${row.name}. ${row.effect}`}
            hitSlop={space.s8}
            style={styles.chip}
          >
            <AppText variant="smallStrong" color={color.verd300}>
              {row.short}
            </AppText>
          </Pressable>
        ))}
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

      <Sheet
        visible={worn !== undefined}
        onClose={close}
        title={worn?.name ?? ""}
        subtitle={worn !== undefined ? `${SLOT_LABELS[worn.slot]} · +${worn.powerBonus} de puissance` : undefined}
        tone={worn !== undefined ? rarityLook[worn.rarity].color : undefined}
        testID="sheet-worn"
        footer={
          <Button
            label="Retirer"
            variant="secondary"
            onPress={() => {
              if (worn !== undefined) unequip(def.id, worn.slot);
              close();
            }}
            testID="unequip"
          />
        }
      >
        <AppText variant="body">{worn?.description ?? ""}</AppText>
      </Sheet>
      <Sheet visible={panel?.kind === "power"} onClose={close} title={`Puissance ${power.total}`} testID="sheet-hero-power">
        <AppText variant="body">{`Base ${power.base} · Niveau +${power.level} · Équipement +${power.equipment}`}</AppText>
      </Sheet>
      <Sheet visible={ability !== undefined} onClose={close} title={ability?.name ?? ""} subtitle={ability?.effect} tone={color.verd300} testID="sheet-ability">
        <AppText variant="body">{ability?.description ?? ""}</AppText>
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
      disabled={!row.canEquip}
      onTap={onOpen}
      accessibilityLabel={`${row.name}, ${row.detail}, ${row.note}`}
      accessibilityHint="Appuie pour les détails, ou glisse-le sur le héros"
      testID={`bag-${row.id}`}
    >
      {({ dragging }) => (
        <View style={styles.bagItem}>
          <Token
            icon={row.canEquip ? row.slot : "lock"}
            tone={rarityLook[row.rarity].color}
            size={BAG_TOKEN}
            badge={`+${row.powerBonus}`}
            dimmed={!row.canEquip}
            lifted={dragging}
          />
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
  const half = rows.length > BAG_ROW_MAX ? Math.ceil(rows.length / 2) : rows.length;
  const lines = [rows.slice(0, half), rows.slice(half)].filter((line) => line.length > 0);
  const close = (): void => setOpenId(null);

  return (
    <DropZone
      id="bag"
      accepts={(payload) => wornSlotOf(payload) !== null}
      onDrop={(payload) => {
        const slot = wornSlotOf(payload);
        if (slot !== null) unequip(heroId, slot);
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
                      <BagToken key={row.id} row={row} onOpen={() => setOpenId(row.id)} />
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
                    equip(heroId, opened.id);
                    close();
                  }}
                  testID="equip"
                />
              )
            }
          >
            <AppText variant="body">{opened?.description ?? ""}</AppText>
            <AppText variant="bodyStrong" color={NOTE_COLOR[opened?.tone ?? "same"]}>
              {opened?.note ?? ""}
            </AppText>
          </Sheet>
        </View>
      )}
    </DropZone>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabular: { fontVariant: ["tabular-nums"] },
  panel: { gap: space.s12 },
  names: { alignItems: "center" },
  figure: { flexDirection: "row", alignItems: "center", gap: space.s4 },
  side: { alignItems: "center", gap: space.s8 },
  portrait: { alignItems: "center", justifyContent: "center", borderWidth: border.medium, borderRadius: radius.plate },
  power: {
    width: GEAR_SLOT,
    height: GEAR_SLOT,
    borderRadius: GEAR_SLOT / 2,
    margin: space.s8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: border.medium,
    borderColor: color.brass500,
    backgroundColor: color.tintBrass,
  },
  bars: { gap: space.s8 },
  bar: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  barLabel: { width: 44 },
  barValue: { width: 52 },
  chips: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: space.s8 },
  chip: {
    minHeight: size.chip,
    justifyContent: "center",
    paddingHorizontal: space.s12,
    borderRadius: radius.pill,
    borderWidth: border.thin,
    borderColor: color.verd500,
  },
  bag: { paddingVertical: space.s8, borderTopWidth: border.thin, borderTopColor: color.ink600, backgroundColor: color.ink950 },
  bagActive: { borderTopColor: color.brass500 },
  bagOver: { backgroundColor: color.tintBrass },
  bagTitle: { paddingHorizontal: space.s16, paddingBottom: space.s4 },
  bagEmpty: { paddingVertical: space.s16 },
  bagContent: { paddingHorizontal: space.s8 },
  bagRow: { flexDirection: "row" },
  bagItem: { padding: space.s4 },
});
