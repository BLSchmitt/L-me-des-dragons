// Onglet Camp : un grand rond par type de troupe, un petit rond par bataillon (niveau, effectif), un rond
// « + » pour recruter, un cadenas pour agrandir la limite. Dessous, les consommables. Le reste s'ouvre d'un
// appui, dans une feuille. Un type pas encore débloqué est montré grisé, avec un cadenas et ce qui l'ouvre.
// Fusionner : glisser un bataillon sur un autre du même type, ou passer par sa feuille.
// Prix, refus et aperçus viennent du moteur ; leurs phrases de ./campView.
import React, { useState } from "react";
import type { Ref } from "react";
import { Platform, Pressable, StyleSheet, Vibration, View } from "react-native";

import {
  AppHeader,
  AppText,
  Button,
  Card,
  Chip,
  DragBoard,
  Draggable,
  DropZone,
  HpBar,
  Icon,
  ScreenFrame,
  Sheet,
  Slot,
  Token,
} from "../components";
import type { ScreenScrollRef } from "../components";
import { StatMarks } from "../components/StatRow";
import { content } from "../data";
import type { TroopTypeId } from "../game/engine";
import { useToast } from "../nav";
import { playSound, soundForTroop } from "../services/gameSound";
import { buyConsumable, mergeTroops, recruitTroop, upgradeTroopCap, useGame } from "../state/store";
import { border, color, radius, size, space } from "../theme";
import {
  MERGE_ERROR_TEXT,
  boughtToast,
  buyErrorText,
  capUpgradeErrorText,
  consumableRows,
  gainsText,
  mergePreviewView,
  mergeTargets,
  mergedToast,
  recruitErrorText,
  recruitedToast,
  troopGroups,
  upgradedToast,
} from "./campView";
import type { ConsumableRow, TroopGroup, TroopRow } from "./campView";
import { gainMarks } from "./HeroPanel";
import { piecesLabel, spokenGold } from "./shared";
import { emblemOf } from "./teamView";

const TYPE_TOKEN = 72;
const LOCKED_TOKEN = 56;
const TROOP_SLOT = 46;
const TROOP_TOKEN = 42;
const ITEM_TOKEN = 56;

/** Un bataillon en cours de glissement. */
interface TroopPayload {
  troopId: string;
}

function draggedTroop(payload: unknown): string | null {
  const id = (payload as Partial<TroopPayload> | null)?.troopId;
  return typeof id === "string" ? id : null;
}

/** La feuille ouverte : une seule à la fois. */
type Panel =
  | { kind: "troop"; troopId: string }
  | { kind: "merge"; aId: string; bId: string }
  | { kind: "type"; typeId: TroopTypeId }
  | { kind: "consumable"; consumableId: string };

function Price({ amount, short }: { amount: number; short: boolean }): React.JSX.Element {
  return (
    <View style={styles.price}>
      <Icon name="coin" size={12} color={short ? color.rust300 : color.brass300} />
      <AppText variant="smallStrong" color={short ? color.rust300 : color.brass300} style={styles.tabular}>
        {amount}
      </AppText>
    </View>
  );
}

function TroopCircle({ row, onOpen, onMerge }: { row: TroopRow; onOpen: () => void; onMerge: (otherId: string) => void }): React.JSX.Element {
  const game = useGame();
  return (
    <DropZone
      id={`troop-${row.id}`}
      accepts={(payload) => {
        const other = draggedTroop(payload);
        return other !== null && mergeTargets(content, game, other).includes(row.id);
      }}
      onDrop={(payload) => {
        const other = draggedTroop(payload);
        if (other !== null) onMerge(other);
      }}
    >
      {({ active, over }) => (
        <View style={styles.troop}>
          <Slot size={TROOP_SLOT} state={over ? "over" : active ? "active" : "filled"} label={row.title} hideLabel>
            <Draggable
              id={`troop-${row.id}`}
              payload={{ troopId: row.id } satisfies TroopPayload}
              locked={row.away !== null}
              onTap={onOpen}
              accessibilityLabel={row.spoken}
              accessibilityHint={row.away !== null ? "Appuie pour les détails" : "Appuie pour les détails, ou glisse-le sur un autre pour fusionner"}
              testID={`troop-${row.id}`}
            >
              {({ dragging }) => (
                <Token
                  emblem={emblemOf({ family: "troop", id: troopType(game, row.id) })}
                  tone={color.copper300}
                  size={TROOP_TOKEN}
                  badge={String(row.level)}
                  dimmed={row.away !== null}
                  lifted={dragging}
                />
              )}
            </Draggable>
          </Slot>
          <HpBar value={row.count} max={row.size} style={styles.troopHp} />
          <AppText variant="small" color={row.away !== null ? color.brass300 : color.parch300} style={styles.tabular} numberOfLines={1}>
            {row.away !== null ? "Parti" : `${row.count}/${row.size}`}
          </AppText>
        </View>
      )}
    </DropZone>
  );
}

function troopType(game: ReturnType<typeof useGame>, troopId: string): TroopTypeId {
  return game.troops.find((troop) => troop.id === troopId)?.typeId ?? "";
}

/** Un type pas encore débloqué : son emblème éteint, un cadenas, ce qui l'ouvre. */
function LockedGroup({ group, onOpen }: { group: TroopGroup; onOpen: () => void }): React.JSX.Element {
  return (
    <Card variant="locked" onPress={onOpen} accessibilityLabel={group.spokenHeading} accessibilityHint="Montre ses capacités" style={styles.group} testID={`type-${group.typeId}`}>
      <View style={styles.type}>
        <Token emblem={emblemOf({ family: "troop", id: group.typeId })} tone={color.disabled} size={LOCKED_TOKEN} dimmed />
      </View>
      <View style={styles.lockText}>
        <AppText variant="smallStrong" color={color.parch300}>
          {group.name}
        </AppText>
        <View style={styles.lockLine}>
          <Icon name="lock" size={size.iconSmall} color={color.brass300} />
          <AppText variant="small" color={color.parch300} style={styles.lockReason}>
            {group.locked}
          </AppText>
        </View>
      </View>
    </Card>
  );
}

interface GroupCardProps {
  group: TroopGroup;
  gold: number;
  onPanel: (panel: Panel) => void;
  onRecruit: () => void;
}

function GroupCard({ group, gold, onPanel, onRecruit }: GroupCardProps): React.JSX.Element {
  const { recruit, upgrade } = group;
  const full = group.troops.length >= group.cap;
  return (
    <Card style={styles.group}>
      <Pressable
        onPress={() => onPanel({ kind: "type", typeId: group.typeId })}
        accessibilityRole="button"
        accessibilityLabel={group.spokenHeading}
        accessibilityHint="Montre les capacités et la limite"
        style={styles.type}
        testID={`type-${group.typeId}`}
      >
        <Token emblem={emblemOf({ family: "troop", id: group.typeId })} tone={color.copper300} size={TYPE_TOKEN} />
        <AppText variant="smallStrong" align="center" numberOfLines={2}>
          {group.name}
        </AppText>
        <StatMarks size="sm" marks={gainMarks(group.gains)} />
        {group.abilities.map((ability) => (
          <AppText key={ability.id} variant="small" color={color.verd300} align="center">
            {ability.short}
          </AppText>
        ))}
      </Pressable>
      <View style={styles.troops}>
        {group.troops.map((row) => (
          <TroopCircle
            key={row.id}
            row={row}
            onOpen={() => onPanel({ kind: "troop", troopId: row.id })}
            onMerge={(otherId) => onPanel({ kind: "merge", aId: row.id, bId: otherId })}
          />
        ))}
        {!full && recruit.price !== null && (
          <Pressable
            onPress={onRecruit}
            accessibilityRole="button"
            accessibilityLabel={`Recruter un bataillon, ${group.name}, ${spokenGold(recruit.price)}`}
            accessibilityHint={recruit.reason ?? undefined}
            style={styles.troop}
            testID={`recruit-${group.typeId}`}
          >
            <Slot size={TROOP_SLOT} state="empty" label="Recruter" icon="plus" hideLabel />
            <Price amount={recruit.price} short={gold < recruit.price} />
          </Pressable>
        )}
        {full && upgrade.price !== null && (
          <Pressable
            onPress={() => onPanel({ kind: "type", typeId: group.typeId })}
            accessibilityRole="button"
            accessibilityLabel={`Agrandir la limite, ${group.name}, ${spokenGold(upgrade.price)}`}
            style={styles.troop}
            testID={`upgrade-${group.typeId}`}
          >
            <Slot size={TROOP_SLOT} state="locked" label="Agrandir la limite" hideLabel />
            <Price amount={upgrade.price} short={gold < upgrade.price} />
          </Pressable>
        )}
      </View>
    </Card>
  );
}

export interface CampScreenProps {
  /** Accès au défilement (l'application le remonte quand l'onglet actif est rechoisi). */
  scrollRef?: Ref<ScreenScrollRef>;
}

export function CampScreen({ scrollRef }: CampScreenProps): React.JSX.Element {
  const game = useGame();
  const toast = useToast();
  const [panel, setPanel] = useState<Panel | null>(null);
  const openPanel = (next: Panel): void => {
    playSound("sheet_open");
    setPanel(next);
  };
  const close = (): void => setPanel(null);

  const groups = troopGroups(content, game);
  const consumables = consumableRows(content, game);

  const recruit = (typeId: TroopTypeId): void => {
    const outcome = recruitTroop(typeId);
    playSound(outcome.ok ? soundForTroop(typeId) : "deny");
    toast.show(outcome.ok ? recruitedToast(content, outcome.troop) : recruitErrorText(content, game, typeId, outcome.error));
  };
  const upgrade = (typeId: TroopTypeId): void => {
    const outcome = upgradeTroopCap(typeId);
    playSound(outcome.ok ? "cap_up" : "deny");
    close();
    toast.show(outcome.ok ? upgradedToast(content, typeId, outcome.cap) : capUpgradeErrorText(content, game, typeId, outcome.error));
  };
  const buy = (row: ConsumableRow): void => {
    const outcome = buyConsumable(row.id);
    playSound(outcome.ok ? "consumable" : "deny");
    toast.show(outcome.ok ? boughtToast(content, row.id, outcome.count) : buyErrorText(content, game, row.id, outcome.error));
  };
  const merge = (aId: string, bId: string): void => {
    const outcome = mergeTroops(aId, bId);
    playSound(outcome.ok ? "merge" : "deny");
    close();
    toast.show(outcome.ok ? mergedToast(content, outcome.troop) : MERGE_ERROR_TEXT[outcome.error]);
  };

  // Chaque feuille relit l'état : un bataillon parti ou fondu la referme toute seule.
  const rows = groups.flatMap((group) => group.troops);
  const troop = panel?.kind === "troop" ? rows.find((row) => row.id === panel.troopId) : undefined;
  const type = panel?.kind === "type" ? groups.find((group) => group.typeId === panel.typeId) : undefined;
  const item = panel?.kind === "consumable" ? consumables.find((row) => row.id === panel.consumableId) : undefined;
  const preview = panel?.kind === "merge" ? mergePreviewView(content, game, panel.aId, panel.bId) : null;
  const partners = troop === undefined ? [] : mergeTargets(content, game, troop.id).flatMap((id) => rows.find((row) => row.id === id) ?? []);

  return (
    <DragBoard onDragStart={() => Platform.OS === "android" && Vibration.vibrate(12)}>
      <ScreenFrame
        scrollRef={scrollRef}
        bottomInset={false}
        header={
          <AppHeader
            large
            title="Camp"
            right={
              <Chip
                icon="coin"
                iconColor={color.brass300}
                color={color.parch100}
                label={String(game.gold)}
                accessibilityLabel={`Or commun\u00A0: ${piecesLabel(game.gold)}`}
                style={styles.gold}
              />
            }
          />
        }
        testID="camp-screen"
      >
        <View style={styles.groups}>
          {groups.map((group) =>
            group.locked !== null ? (
              <LockedGroup key={group.typeId} group={group} onOpen={() => openPanel({ kind: "type", typeId: group.typeId })} />
            ) : (
              <GroupCard key={group.typeId} group={group} gold={game.gold} onPanel={openPanel} onRecruit={() => recruit(group.typeId)} />
            ),
          )}
          <Card style={styles.items}>
            {consumables.map((row) => (
              <Pressable
                key={row.id}
                onPress={() => openPanel({ kind: "consumable", consumableId: row.id })}
                accessibilityRole="button"
                accessibilityLabel={`${row.name}. ${row.effect}. ${row.stockLabel}. ${spokenGold(row.price)}.`}
                style={styles.item}
                testID={`consumable-${row.id}`}
              >
                <Token
                  emblem={emblemOf({ family: "consumable", id: row.id })}
                  tone={color.verd300}
                  size={ITEM_TOKEN}
                  dimmed={row.stock === 0}
                  badge={row.stock > 0 ? `×${row.stock}` : undefined}
                />
                <AppText variant="small" align="center" numberOfLines={2}>
                  {row.name}
                </AppText>
                <Price amount={row.price} short={row.reason !== null} />
              </Pressable>
            ))}
          </Card>
        </View>

        <Sheet
          visible={troop !== undefined}
          onClose={close}
          title={troop?.title ?? ""}
          subtitle={troop?.away ?? undefined}
          tone={color.copper300}
          testID="sheet-troop"
          footer={partners.map((other) => (
            <Button
              key={other.id}
              label={`Fusionner avec le nº\u00A0${other.id.slice(1)} (${other.count}/${other.size})`}
              icon="merge"
              variant="secondary"
              onPress={() => troop !== undefined && openPanel({ kind: "merge", aId: troop.id, bId: other.id })}
              testID={`merge-with-${other.id}`}
            />
          ))}
        >
          {troop !== undefined && (
            <>
              <HpBar value={troop.count} max={troop.size} showValue accessibilityLabel="Effectif" />
              <AppText variant="body">{troop.stats}</AppText>
              {groups
                .find((group) => group.troops.includes(troop))
                ?.abilities.map((ability) => (
                  <AppText key={ability.id} variant="body" color={color.verd300}>
                    {`${ability.name}\u00A0: ${ability.effect}`}
                  </AppText>
                ))}
            </>
          )}
        </Sheet>

        <Sheet
          visible={preview !== null}
          onClose={close}
          title="Fusionner"
          subtitle={preview?.title}
          testID="sheet-merge"
          footer={
            <Button
              label="Confirmer la fusion"
              icon="merge"
              onPress={() => panel?.kind === "merge" && merge(panel.aId, panel.bId)}
              testID="merge-confirm"
            />
          }
        >
          {preview !== null && (
            <View accessible accessibilityLabel={preview.spoken} style={styles.preview}>
              <HpBar value={preview.count} max={preview.size} showValue />
              <AppText variant="body">{preview.stats}</AppText>
              {preview.warning !== null && (
                <AppText variant="body" color={color.rust300}>
                  {preview.warning}
                </AppText>
              )}
            </View>
          )}
        </Sheet>

        <Sheet
          visible={type !== undefined}
          onClose={close}
          title={type?.name ?? ""}
          subtitle={type === undefined ? undefined : (type.locked ?? `Bataillons\u00A0: ${type.counter}`)}
          tone={color.copper300}
          testID="sheet-type"
          footer={
            type !== undefined && type.locked === null && type.upgrade.price !== null ? (
              <Button
                label={`Agrandir la limite · ${type.upgrade.price}`}
                icon="coin"
                variant="secondary"
                disabled={type.upgrade.reason !== null}
                onPress={() => upgrade(type.typeId)}
                testID="upgrade-confirm"
              />
            ) : undefined
          }
        >
          {type !== undefined && <StatMarks marks={gainMarks(type.gains)} accessibilityLabel={gainsText(type.gains)} style={styles.left} />}
          {type?.abilities.map((ability) => (
            <View key={ability.id}>
              <AppText variant="bodyStrong">{ability.name}</AppText>
              <AppText variant="caption" color={color.parch300}>
                {ability.description}
              </AppText>
              <AppText variant="caption" color={color.verd300}>
                {ability.effect}
              </AppText>
            </View>
          ))}
          {type !== undefined && type.locked === null && (
            <AppText variant="body" color={color.parch300}>
              {type.upgrade.price === null || type.upgrade.reason !== null ? type.upgrade.reason : type.upgrade.gain}
            </AppText>
          )}
        </Sheet>

        <Sheet
          visible={item !== undefined}
          onClose={close}
          title={item?.name ?? ""}
          subtitle={item?.stockLabel}
          tone={color.verd300}
          testID="sheet-consumable"
          footer={
            item !== undefined && (
              <Button
                label={`Acheter · ${item.price}`}
                icon="coin"
                disabled={item.reason !== null}
                onPress={() => buy(item)}
                testID="buy-confirm"
              />
            )
          }
        >
          <AppText variant="bodyStrong" color={color.verd300}>
            {item?.effect ?? ""}
          </AppText>
          <AppText variant="body">{item?.description ?? ""}</AppText>
          {item !== undefined && item.reason !== null && (
            <AppText variant="caption" color={color.rust300}>
              {item.reason}
            </AppText>
          )}
        </Sheet>
      </ScreenFrame>
    </DragBoard>
  );
}

const styles = StyleSheet.create({
  tabular: { fontVariant: ["tabular-nums"] },
  gold: { marginRight: space.s4 },
  groups: { gap: space.s8, paddingBottom: space.s12 },
  group: { flexDirection: "row", alignItems: "center", gap: space.s8, padding: space.s8 },
  type: { width: 96, alignItems: "center", gap: 2 },
  left: { justifyContent: "flex-start" },
  lockText: { flex: 1, gap: space.s4 },
  lockLine: { flexDirection: "row", alignItems: "center", gap: space.s4 },
  lockReason: { flexShrink: 1 },
  troops: { flex: 1, flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start" },
  troop: { width: 64, alignItems: "center", paddingBottom: space.s4 },
  troopHp: { width: 44, alignSelf: "center" },
  price: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.s4,
    paddingHorizontal: space.s8,
    borderRadius: radius.pill,
    borderWidth: border.thin,
    borderColor: color.ink600,
    backgroundColor: color.ink900,
  },
  items: { flexDirection: "row", padding: space.s8 },
  item: { flex: 1, minHeight: size.touch, alignItems: "center", gap: space.s4 },
  preview: { gap: space.s8 },
});
