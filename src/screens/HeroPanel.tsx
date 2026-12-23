// Fiche d'un héros : identité, mission en cours ou résultat à récupérer, niveau, points de vie, puissance,
// capacités, équipement, et l'inventaire COMMUN vu par ce héros. Partagée par l'onglet Héros et par la
// route `heroDetail` (voir HeroSplit). Dessinée pour une colonne étroite : 250 dp sur un écran de 360 dp.
import React, { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";

import {
  AppText,
  Badge,
  Button,
  Card,
  EmptyState,
  HpBar,
  Icon,
  ProgressBar,
  SectionHeader,
  StatRow,
  TextButton,
} from "../components";
import type { BadgeProps } from "../components";
import { content } from "../data";
import {
  EQUIPMENT_SLOTS,
  activeInstanceOfHero,
  formatCountdown,
  heroPowerBreakdown,
  isMaxLevel,
  lookup,
  spokenDuration,
  xpForLevel,
} from "../game/engine";
import type { EquipmentSlot, HeroDef, HeroState, ItemId, MissionInstance } from "../game/engine";
import { useToast } from "../nav";
import { equip, unequip, useGame, useNow } from "../state/store";
import { border, color, size, space } from "../theme";
import { abilityRows, crewBackLine, heroConditionView, heroItemRows } from "./campView";
import type { HeroCondition, HeroItemRow, NoteTone } from "./campView";
import { SLOT_LABELS, instanceRemainingMs, xpRatio } from "./shared";

const CONDITION_BADGE: Record<HeroCondition, Pick<BadgeProps, "tone" | "variant">> = {
  available: { tone: "verd" },
  wounded: { tone: "rust" },
  in_mission: { tone: "brass" },
  returned: { tone: "brass", variant: "solid" },
};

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

// ---------- Morceaux qui battent chaque seconde ----------

function ConditionBadge({ def }: { def: HeroDef }): React.JSX.Element {
  const now = useNow();
  const view = heroConditionView(content, useGame(), def.id, now);
  return (
    <View accessible accessibilityLabel={`${def.name}, ${view.spoken}`}>
      <Badge label={view.badge} {...CONDITION_BADGE[view.condition]} />
    </View>
  );
}

function HpBlock({ def }: { def: HeroDef }): React.JSX.Element {
  const now = useNow();
  const view = heroConditionView(content, useGame(), def.id, now);
  return (
    <View style={[styles.hp, styles.divider]}>
      <AppText variant="body" color={color.parch300}>
        Points de vie
      </AppText>
      <HpBar value={view.hp} max={view.maxHp} showValue />
      {view.hpNote !== null && (
        <AppText
          variant="caption"
          color={view.condition === "wounded" ? color.rust300 : color.parch500}
          style={styles.tabular}
        >
          {view.hpNote}
        </AppText>
      )}
    </View>
  );
}

function RunningMission({ instance }: { instance: MissionInstance }): React.JSX.Element {
  const now = useNow();
  const remaining = instanceRemainingMs(instance, now);
  const missionName = lookup(content.missions, instance.missionId)?.name ?? "Mission inconnue";
  return (
    <Card
      accessibilityLabel={`En mission\u00A0: ${missionName}, retour dans ${spokenDuration(Math.ceil(remaining / 1000))}.`}
      style={styles.card}
    >
      <AppText variant="overline" color={color.brass300}>
        En mission
      </AppText>
      <AppText variant="bodyStrong">{missionName}</AppText>
      <AppText variant="caption" color={color.parch300} style={styles.tabular}>
        {`Retour dans ${formatCountdown(remaining)}`}
      </AppText>
      <ProgressBar startAt={instance.startTime} endAt={instance.endTime} now={now} style={styles.missionBar} />
    </Card>
  );
}

// ---------- Inventaire commun ----------

function ItemCard({ row, onEquip }: { row: HeroItemRow; onEquip: (itemId: ItemId) => void }): React.JSX.Element {
  return (
    <Card variant={row.canEquip ? "default" : "locked"} style={styles.card}>
      <View accessible accessibilityLabel={`${row.name}, ${row.detail}. ${row.description} ${row.note}.`}>
        <View style={styles.itemHead}>
          <Icon name={row.slot} size={20} color={row.canEquip ? color.parch300 : color.parch500} />
          <AppText variant="bodyStrong" color={row.canEquip ? color.parch100 : color.parch500} style={styles.flex}>
            {row.name}
          </AppText>
          {!row.canEquip && <Icon name="lock" size={size.iconSmall} color={color.parch500} />}
        </View>
        <AppText variant="caption" color={row.canEquip ? color.parch300 : color.parch500}>
          {row.detail}
        </AppText>
        {row.canEquip && (
          <AppText variant="caption" color={color.parch300} style={styles.itemText}>
            {row.description}
          </AppText>
        )}
        <AppText variant="caption" color={NOTE_COLOR[row.tone]} style={styles.itemText}>
          {row.note}
        </AppText>
      </View>
      {row.canEquip && (
        <Button
          label="Équiper"
          variant="secondary"
          onPress={() => onEquip(row.id)}
          accessibilityLabel={`Équiper ${row.name}`}
          style={styles.equip}
        />
      )}
    </Card>
  );
}

// ---------- Fiche ----------

export interface HeroPanelProps {
  def: HeroDef;
  hero: HeroState;
  /** « Voir le résultat » d'une mission terminée. */
  onCollect: (instanceId: string) => void;
}

/** À monter avec `key={def.id}` : l'état local (annonce d'équipement) est propre à un héros. */
export function HeroPanel({ def, hero, onCollect }: HeroPanelProps): React.JSX.Element {
  const game = useGame();
  const toast = useToast();
  const power = heroPowerBreakdown(content, game, def.id);

  // Toast après « Équiper » ou « Retirer » : affiché une fois l'état mis à jour, avec la nouvelle puissance.
  const announceEquipment = useRef(false);
  const equipped = hero.equipped;
  useEffect(() => {
    if (!announceEquipment.current) return;
    announceEquipment.current = false;
    toast.show(`Équipement mis à jour · Puissance\u00A0${power.total}`);
    // Dépendance voulue : l'équipement seul. La puissance lue est celle du rendu qui suit le changement.
  }, [equipped]);

  const onEquip = (itemId: ItemId): void => {
    if (equip(def.id, itemId)) announceEquipment.current = true;
  };
  const onUnequip = (slot: EquipmentSlot): void => {
    if (unequip(def.id, slot)) announceEquipment.current = true;
  };

  const instance = activeInstanceOfHero(game, def.id);
  const breakdown: string[] = [`Base ${power.base}`];
  if (power.level !== 0) breakdown.push(`Niveau +${power.level}`);
  if (power.equipment !== 0) breakdown.push(`Équipement +${power.equipment}`);
  const abilities = abilityRows(content, def.abilities);
  const items = heroItemRows(content, game, def.id);

  return (
    <View>
      <View style={styles.blocks}>
        <Card variant="plate" style={styles.plate}>
          <AppText variant="h1" accessibilityRole="header">
            {def.name}
          </AppText>
          <AppText variant="caption" color={color.parch300}>
            {def.title}
          </AppText>
          <ConditionBadge def={def} />
        </Card>

        {instance !== undefined && instance.status === "in_progress" && <RunningMission instance={instance} />}
        {instance !== undefined && instance.status === "ready" && (
          <Card variant="highlight" style={styles.card}>
            <AppText variant="body">
              {`${crewBackLine(content, instance)}\u00A0: «\u00A0${lookup(content.missions, instance.missionId)?.name ?? "Mission inconnue"}\u00A0».`}
            </AppText>
            <Button label="Voir le résultat" onPress={() => onCollect(instance.id)} style={styles.equip} />
          </Card>
        )}

        <Card style={styles.card}>
          <View style={styles.levelRow}>
            <AppText variant="h3" style={styles.flex}>
              {`Niveau ${hero.level}`}
            </AppText>
            <AppText variant="caption" color={color.parch300} style={styles.tabular}>
              {isMaxLevel(content, hero.level)
                ? "Niveau maximum"
                : `${hero.xp}\u00A0/\u00A0${xpForLevel(content, hero.level)}\u00A0XP`}
            </AppText>
          </View>
          <ProgressBar
            tone="xp"
            color={color.brass500}
            value={xpRatio(content, hero.level, hero.xp)}
            accessibilityLabel="Expérience"
            style={styles.xpBar}
          />
          <HpBlock def={def} />
          <StatRow
            icon="power"
            label="Puissance"
            value={power.total}
            sublabel={breakdown.length > 1 ? breakdown.join(" · ") : undefined}
            divider
          />
        </Card>
      </View>

      {abilities.length > 0 && (
        <>
          <SectionHeader title="Capacités" />
          <Card style={styles.list}>
            {abilities.map((ability, index) => (
              <View
                key={ability.id}
                accessible
                accessibilityLabel={`${ability.name}. ${ability.description} ${ability.effect}.`}
                style={[styles.ability, index > 0 && styles.divider]}
              >
                <AppText variant="bodyStrong">{ability.name}</AppText>
                <AppText variant="caption" color={color.parch300}>
                  {ability.description}
                </AppText>
                <AppText variant="caption" color={color.verd300}>
                  {ability.effect}
                </AppText>
              </View>
            ))}
          </Card>
        </>
      )}

      <SectionHeader title="Équipement" />
      {instance !== undefined && instance.status === "in_progress" && (
        <AppText variant="caption" color={color.parch300} style={styles.legend}>
          {"Sans effet sur la mission en cours\u00A0: sa chance a été fixée au départ."}
        </AppText>
      )}
      <Card style={styles.list}>
        {EQUIPMENT_SLOTS.map((slot, index) => {
          // Le pictogramme d'un emplacement porte le nom de l'emplacement (vérifié à la compilation).
          const label = SLOT_LABELS[slot];
          const item = lookup(content.items, hero.equipped[slot]);
          return (
            <View key={slot} style={[styles.slotRow, index > 0 && styles.divider]}>
              <Icon name={slot} size={20} color={item !== undefined ? color.parch100 : color.parch500} />
              <View
                accessible
                accessibilityLabel={
                  item !== undefined
                    ? `${label}\u00A0: ${item.name}, plus ${item.powerBonus} de puissance`
                    : `${label}\u00A0: emplacement vide`
                }
                style={styles.slotTexts}
              >
                <AppText variant="overline" color={color.parch300}>
                  {item !== undefined ? `${label} · +${item.powerBonus}` : label}
                </AppText>
                <AppText
                  variant={item !== undefined ? "bodyStrong" : "body"}
                  color={item !== undefined ? color.parch100 : color.parch500}
                >
                  {item !== undefined ? item.name : "Vide"}
                </AppText>
              </View>
              {item !== undefined && (
                <TextButton label="Retirer" onPress={() => onUnequip(slot)} accessibilityLabel={`Retirer ${item.name}`} />
              )}
            </View>
          );
        })}
      </Card>

      <SectionHeader title="Inventaire commun" />
      {items.length === 0 ? (
        <EmptyState
          icon="trinket"
          title="Rien d'autre à porter"
          text="Réussis des missions pour trouver de l'équipement."
        />
      ) : (
        <View style={styles.blocks}>
          {items.map((row) => (
            <ItemCard key={row.id} row={row} onEquip={onEquip} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabular: { fontVariant: ["tabular-nums"] },
  blocks: { gap: space.s12 },
  card: { padding: space.s12 },
  plate: { gap: space.s4 },
  missionBar: { marginTop: space.s8 },
  levelRow: { flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", gap: space.s8 },
  xpBar: { marginTop: space.s8, marginBottom: space.s12 },
  hp: { gap: space.s4, paddingVertical: space.s8 },
  legend: { marginBottom: space.s12 },
  list: { paddingHorizontal: space.s12, paddingVertical: space.s4 },
  ability: { paddingVertical: space.s8, gap: space.s4 },
  slotRow: { minHeight: size.listRow, flexDirection: "row", alignItems: "center", gap: space.s8 },
  slotTexts: { flex: 1, paddingVertical: space.s8 },
  divider: { borderTopWidth: border.thin, borderTopColor: color.ink600 },
  itemHead: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  itemText: { marginTop: space.s4 },
  equip: { marginTop: space.s12 },
});
