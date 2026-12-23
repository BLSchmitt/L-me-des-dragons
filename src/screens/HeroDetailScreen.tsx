// Détail d'un héros : plaque, mission en cours ou résultat à récupérer, progression, points de vie,
// équipement, et les objets de l'inventaire COMMUN que ce héros peut équiper.
import React, { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";

import {
  AppHeader,
  AppText,
  Button,
  Card,
  EmptyState,
  HeroAvatar,
  Icon,
  ProgressBar,
  ScreenFrame,
  SectionHeader,
  StatRow,
  TextButton,
} from "../components";
import { content } from "../data";
import {
  EQUIPMENT_SLOTS,
  activeInstanceOfHero,
  formatCountdown,
  heroHp,
  heroMaxHp,
  heroPowerBreakdown,
  isHeroWounded,
  isMaxLevel,
  lookup,
  spokenDuration,
  xpForLevel,
} from "../game/engine";
import type { EquipmentSlot, HeroId, ItemDef, MissionInstance } from "../game/engine";
import { useNavActions, useToast } from "../nav";
import { collectMission, equip, unequip, useGame, useNow } from "../state/store";
import { border, color, size, space } from "../theme";
import { HeroStatusBadge } from "./HeroesScreen";
import { SLOT_LABELS, heroReserve, instanceRemainingMs, piecesLabel, xpRatio } from "./shared";

const MINUS = "\u2212";

/** Écart de bonus entre un objet en réserve et l'objet équipé au même emplacement. */
function comparison(item: ItemDef, equipped: ItemDef | undefined): { text: string; tone: string } {
  if (equipped === undefined) {
    return { text: `Emplacement vide\u00A0: +${item.powerBonus} de puissance`, tone: color.verd300 };
  }
  const delta = item.powerBonus - equipped.powerBonus;
  if (delta > 0) return { text: `+${delta} par rapport à l'objet équipé`, tone: color.verd300 };
  if (delta < 0) return { text: `${MINUS}${-delta} par rapport à l'objet équipé`, tone: color.rust300 };
  return { text: "Même puissance", tone: color.parch300 };
}

/** Points de vie du héros : ils remontent avec le temps, la ligne bat donc chaque seconde, seule. */
function HpRow({ heroId }: { heroId: HeroId }): React.JSX.Element {
  const now = useNow();
  const game = useGame();
  const hp = heroHp(content, game, heroId, now);
  const maxHp = heroMaxHp(content, heroId);
  const wounded = isHeroWounded(content, game, heroId, now);
  return (
    <StatRow
      icon="heart"
      iconColor={wounded ? color.rust300 : undefined}
      label="Points de vie"
      value={`${hp} / ${maxHp}`}
      sublabel={wounded ? "Blessé · a besoin de repos avant de repartir" : undefined}
      accessibilityLabel={`Points de vie\u00A0: ${hp} sur ${maxHp}${wounded ? ", blessé, a besoin de repos avant de repartir" : ""}`}
      divider
    />
  );
}

/** Bandeau « {Mission} · retour dans m:ss » + barre : seul composant de l'écran à battre chaque seconde. */
function RunningMission({ instance, heroName }: { instance: MissionInstance; heroName: string }): React.JSX.Element {
  const now = useNow();
  const remaining = instanceRemainingMs(instance, now);
  const missionName = lookup(content.missions, instance.missionId)?.name ?? "Mission inconnue";
  return (
    <Card
      accessibilityLabel={`${missionName}. ${heroName}, retour dans ${spokenDuration(Math.ceil(remaining / 1000))}.`}
    >
      <AppText variant="overline" color={color.brass300}>
        En mission
      </AppText>
      <AppText variant="bodyStrong" style={styles.tabular}>
        {`${missionName} · retour dans ${formatCountdown(remaining)}`}
      </AppText>
      <ProgressBar startAt={instance.startTime} endAt={instance.endTime} now={now} style={styles.missionBar} />
    </Card>
  );
}

function NotFound({ onBack }: { onBack: () => void }): React.JSX.Element {
  return (
    <ScreenFrame header={<AppHeader title="Héros" onBack={onBack} />}>
      <EmptyState
        icon="alert"
        title="Contenu introuvable"
        text="Cet élément n'existe plus."
        actionLabel="Retour"
        onAction={onBack}
      />
    </ScreenFrame>
  );
}

export interface HeroDetailScreenProps {
  heroId: HeroId;
}

export function HeroDetailScreen({ heroId }: HeroDetailScreenProps): React.JSX.Element {
  const game = useGame();
  const { pop, push } = useNavActions();
  const toast = useToast();

  const def = lookup(content.heroes, heroId);
  const hero = lookup(game.heroes, heroId);
  const power = heroPowerBreakdown(content, game, heroId);

  // Toast après « Équiper » ou « Retirer » : affiché une fois l'état mis à jour, avec la nouvelle puissance.
  const announceEquipment = useRef(false);
  const equipped = hero?.equipped;
  useEffect(() => {
    if (!announceEquipment.current) return;
    announceEquipment.current = false;
    toast.show(`Équipement mis à jour · Puissance\u00A0${power.total}`);
    // Dépendance voulue : l'équipement seul. La puissance lue est celle du rendu qui suit le changement.
  }, [equipped]);

  if (def === undefined || hero === undefined) return <NotFound onBack={pop} />;

  const instance = activeInstanceOfHero(game, heroId);
  const maxLevel = isMaxLevel(content, hero.level);

  const breakdown: string[] = [`Base ${power.base}`];
  if (power.level !== 0) breakdown.push(`Niveau +${power.level}`);
  if (power.equipment !== 0) breakdown.push(`Équipement +${power.equipment}`);

  // Inventaire commun : seuls les objets libres que ce héros a le droit de porter.
  const reserve = heroReserve(content, game, heroId);

  const collect = (instanceId: string): void => {
    const result = collectMission(instanceId);
    if (result !== null) push({ name: "result", result, fromRoute: { name: "heroDetail", heroId } });
  };
  const onEquip = (itemId: string): void => {
    if (equip(heroId, itemId)) announceEquipment.current = true;
  };
  const onUnequip = (slot: EquipmentSlot): void => {
    if (unequip(heroId, slot)) announceEquipment.current = true;
  };

  return (
    <ScreenFrame header={<AppHeader title="Héros" onBack={pop} />}>
      <View style={styles.blocks}>
        <Card variant="plate">
          <View style={styles.plate}>
            <HeroAvatar heroId={heroId} name={def.name} size={72} decorative />
            <View style={styles.plateTexts}>
              <HeroStatusBadge instance={instance} />
              <AppText variant="h1" accessibilityRole="header">
                {def.name}
              </AppText>
              <AppText variant="caption" color={color.parch300}>
                {def.title}
              </AppText>
            </View>
          </View>
        </Card>

        {instance !== undefined && instance.status === "in_progress" && (
          <RunningMission instance={instance} heroName={def.name} />
        )}
        {instance !== undefined && instance.status === "ready" && (
          <Card variant="highlight">
            <AppText variant="body" color={color.parch100}>
              {`${def.name} est de retour\u00A0: «\u00A0${lookup(content.missions, instance.missionId)?.name ?? "Mission inconnue"}\u00A0».`}
            </AppText>
            <Button label="Voir le résultat" onPress={() => collect(instance.id)} style={styles.collect} />
          </Card>
        )}

        <Card>
          <View style={styles.levelRow}>
            <AppText variant="h3" style={styles.flex}>
              {`Niveau ${hero.level}`}
            </AppText>
            <AppText variant="caption" color={color.parch300} style={styles.tabular}>
              {maxLevel ? "Niveau maximum" : `${hero.xp} / ${xpForLevel(content, hero.level)}\u00A0XP`}
            </AppText>
          </View>
          <ProgressBar
            tone="xp"
            value={xpRatio(content, hero.level, hero.xp)}
            accessibilityLabel="Expérience"
            style={styles.xpBar}
          />
          <StatRow
            icon="power"
            label="Puissance"
            value={power.total}
            sublabel={breakdown.length > 1 ? breakdown.join(" · ") : undefined}
            divider
          />
          <HpRow heroId={heroId} />
          <StatRow
            icon="coin"
            iconColor={color.brass300}
            label="Or commun"
            value={game.gold}
            accessibilityLabel={`Or commun\u00A0: ${piecesLabel(game.gold)}`}
            divider
          />
        </Card>
      </View>

      <SectionHeader title="Équipement" />
      {instance !== undefined && instance.status === "in_progress" && (
        <AppText variant="caption" color={color.parch300} style={styles.legend}>
          {"Sans effet sur la mission en cours\u00A0: sa chance a été fixée au départ."}
        </AppText>
      )}
      <Card style={styles.slots}>
        {EQUIPMENT_SLOTS.map((slot, index) => {
          // Le pictogramme d'un emplacement porte le nom de l'emplacement (vérifié à la compilation).
          const label = SLOT_LABELS[slot];
          const item = lookup(content.items, hero.equipped[slot]);
          return (
            <View key={slot} style={[styles.slotRow, index > 0 && styles.divider]}>
              <Icon name={slot} color={item !== undefined ? color.parch100 : color.parch500} />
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
                  {label}
                </AppText>
                {item !== undefined ? (
                  <AppText variant="bodyStrong">{item.name}</AppText>
                ) : (
                  <AppText variant="body" color={color.parch500}>
                    Emplacement vide
                  </AppText>
                )}
              </View>
              {item !== undefined && (
                <>
                  <AppText variant="bodyStrong" color={color.brass300} style={styles.tabular}>
                    {`+${item.powerBonus}`}
                  </AppText>
                  <TextButton
                    label="Retirer"
                    onPress={() => onUnequip(slot)}
                    accessibilityLabel={`Retirer ${item.name}`}
                  />
                </>
              )}
            </View>
          );
        })}
      </Card>

      <SectionHeader title="Inventaire commun" count={reserve.length} />
      {reserve.length === 0 ? (
        <EmptyState
          icon="trinket"
          title="Aucun objet libre"
          text="Réussis des missions pour trouver de l'équipement."
        />
      ) : (
        <View style={styles.blocks}>
          {reserve.map((item) => {
            const compared = comparison(item, lookup(content.items, hero.equipped[item.slot]));
            return (
              <Card key={item.id}>
                <View style={styles.itemHead}>
                  <Icon name={item.slot} color={color.parch300} />
                  <View style={styles.flex}>
                    <AppText variant="h3">{item.name}</AppText>
                    <AppText variant="caption" color={color.parch300}>
                      {`${SLOT_LABELS[item.slot]} · +${item.powerBonus}\u00A0Puissance`}
                    </AppText>
                  </View>
                </View>
                <AppText variant="body" color={color.parch300} style={styles.itemText}>
                  {item.description}
                </AppText>
                <AppText variant="caption" color={compared.tone} style={styles.itemText}>
                  {compared.text}
                </AppText>
                <Button
                  label="Équiper"
                  variant="secondary"
                  onPress={() => onEquip(item.id)}
                  accessibilityLabel={`Équiper ${item.name}`}
                  style={styles.equip}
                />
              </Card>
            );
          })}
        </View>
      )}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabular: { fontVariant: ["tabular-nums"] },
  blocks: { gap: space.s12 },
  plate: { flexDirection: "row", alignItems: "center", gap: space.s16 },
  plateTexts: { flex: 1, gap: space.s4 },
  missionBar: { marginTop: space.s12 },
  collect: { marginTop: space.s12 },
  levelRow: { flexDirection: "row", alignItems: "baseline", gap: space.s8 },
  xpBar: { marginTop: space.s8, marginBottom: space.s8 },
  legend: { marginBottom: space.s12 },
  slots: { paddingVertical: space.s4 },
  slotRow: { minHeight: size.listRow, flexDirection: "row", alignItems: "center", gap: space.s12 },
  slotTexts: { flex: 1, paddingVertical: space.s8 },
  divider: { borderTopWidth: border.thin, borderTopColor: color.ink600 },
  itemHead: { flexDirection: "row", alignItems: "center", gap: space.s12 },
  itemText: { marginTop: space.s8 },
  equip: { marginTop: space.s12 },
});
