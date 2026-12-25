// Onglet Camp : un grand rond par type de troupe, un petit rond par bataillon (niveau, effectif), un rond
// « + » pour recruter, un cadenas pour agrandir la limite. Dessous, les consommables. Le reste s'ouvre d'un
// appui, dans une feuille. Un type pas encore débloqué est montré grisé, avec un cadenas et ce qui l'ouvre.
// Fusionner : glisser un bataillon sur un autre du même type, ou passer par sa feuille.
// Un bataillon assez aguerri rayonne : un rouage tourne autour de lui, et un appui propose d'en faire un héros
// (voir ../components/Reveal, la scène où il apparaît).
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
  ProgressBar,
  ScreenFrame,
  Sheet,
  Slot,
  TextButton,
  Token,
  TroopPortrait,
  useReduceMotion,
} from "../components";
import type { ScreenScrollRef } from "../components";
import { BrassGear } from "../components/BrassGear";
import { Loop } from "../components/Loop";
import { Reveal } from "../components/Reveal";
import { StatMarks } from "../components/StatRow";
import { content } from "../data";
import type { TroopTypeId } from "../game/engine";
import { useNavActions, useToast } from "../nav";
import { playSound, soundForTroop } from "../services/gameSound";
import { buyConsumable, mergeTroops, promoteTroop, recruitTroop, upgradeTroopCap, useGame } from "../state/store";
import { border, color, radius, size, space } from "../theme";
import {
  MERGE_ERROR_TEXT,
  PROMOTE_ERROR_TEXT,
  boughtToast,
  buyErrorText,
  capUpgradeErrorText,
  consumableRows,
  gainsText,
  mergePreviewView,
  mergeTargets,
  mergedToast,
  promotionView,
  recruitErrorText,
  recruitedToast,
  revealView,
  troopGroups,
  upgradedToast,
} from "./campView";
import type { ConsumableRow, PromotionView, RevealView, TroopGroup, TroopRow } from "./campView";
import { gainMarks } from "./HeroPanel";
import { piecesLabel, spokenGold } from "./shared";
import { STAT_LOOK } from "./statView";
import { emblemOf } from "./teamView";

const TYPE_TOKEN = 60;
const LOCKED_TOKEN = 52;
const TROOP_SLOT = 48;
const TROOP_TOKEN = size.touch;
const ITEM_TOKEN = 44;
/** Le rouage d'un bataillon prêt à donner un héros, autour de son médaillon ; et celui de sa feuille. */
const TROOP_GEAR = 76;
const SHEET_GEAR = 132;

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
  | { kind: "promote"; troopId: string }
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
          {row.promotable && (
            <View style={styles.gear}>
              <Loop kind="glow">
                <View style={styles.gearGlow} />
              </Loop>
              <Loop kind="turn" style={StyleSheet.absoluteFill}>
                <BrassGear size={TROOP_GEAR} />
              </Loop>
            </View>
          )}
          <Slot size={TROOP_SLOT} state={over ? "over" : active ? "active" : "filled"} label={row.title} hideLabel>
            <Draggable
              id={`troop-${row.id}`}
              payload={{ troopId: row.id } satisfies TroopPayload}
              locked={row.away !== null}
              onTap={onOpen}
              accessibilityLabel={row.spoken}
              accessibilityHint={
                row.promotable
                  ? "Appuie pour nommer un héros"
                  : row.away !== null
                    ? "Appuie pour les détails"
                    : "Appuie pour les détails, ou glisse-le sur un autre pour fusionner"
              }
              testID={`troop-${row.id}`}
            >
              {({ dragging }) => (
                <Token
                  portrait={{ typeId: row.typeId }}
                  tone={row.promotable ? color.brass300 : color.copper300}
                  size={TROOP_TOKEN}
                  badge={row.promotable ? undefined : String(row.level)}
                  dimmed={row.away !== null}
                  lifted={dragging}
                />
              )}
            </Draggable>
          </Slot>
          {row.promotable && (
            <View style={styles.star}>
              <Icon name="xp" size={16} color={color.ink900} />
            </View>
          )}
          {row.promotable ? <View style={styles.troopHp} /> : <HpBar value={row.count} max={row.size} accessibilityLabel="Effectif" style={styles.troopHp} />}
          <AppText variant="small" color={row.away !== null ? color.brass300 : color.parch300} style={styles.tabular} numberOfLines={1}>
            {row.away !== null ? "Parti" : `${row.count}/${row.size}`}
          </AppText>
          {row.xp.next === "star" && <StarGauge ratio={row.xp.ratio} />}
        </View>
      )}
    </DropZone>
  );
}

/** Son prochain niveau en fera un héros : la jauge d'expérience se remplit vers une étoile. */
function StarGauge({ ratio, wide = false }: { ratio: number; wide?: boolean }): React.JSX.Element {
  return (
    <View style={[styles.starGauge, wide && styles.starGaugeWide]}>
      <View style={styles.fill}>
        <ProgressBar tone="xp" color={color.brass500} value={ratio} accessibilityLabel="Expérience, avant un héros" />
      </View>
      <Icon name="xp" size={wide ? 22 : 14} color={color.brass300} />
    </View>
  );
}

/** Un type pas encore débloqué : son emblème éteint, un cadenas, ce qui l'ouvre. */
function LockedGroup({ group, onOpen }: { group: TroopGroup; onOpen: () => void }): React.JSX.Element {
  return (
    <Card variant="locked" onPress={onOpen} accessibilityLabel={group.spokenHeading} accessibilityHint="Montre ses capacités" style={styles.group} testID={`type-${group.typeId}`}>
      <View style={styles.type}>
        <TroopPortrait typeId={group.typeId} tone={color.disabled} size={LOCKED_TOKEN} style={styles.locked} />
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
        <TroopPortrait typeId={group.typeId} size={TYPE_TOKEN} />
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
            onOpen={() => onPanel({ kind: row.promotable ? "promote" : "troop", troopId: row.id })}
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

/** Un rond de la feuille de promotion : ce qu'on garde, ce qu'on hérite, ce qu'on perd. */
function Outcome({ tone, label, children }: { tone: string; label: string; children: React.ReactNode }): React.JSX.Element {
  return (
    <View style={styles.outcome}>
      <View style={[styles.outcomeDisc, { borderColor: tone }]}>{children}</View>
      <AppText variant="small" color={color.parch300} align="center">
        {label}
      </AppText>
    </View>
  );
}

/** Avant de nommer un héros : l'unité qui s'en va, le cadre vide qui l'attend, et le compte exact. */
function PromotionBody({ view }: { view: PromotionView }): React.JSX.Element {
  const stat = STAT_LOOK[view.legacy.stat];
  return (
    <>
      <View aria-hidden style={styles.passage}>
        <TroopPortrait typeId={view.typeId} size={72} />
        <Icon name="back" flip size={size.icon} color={color.brass300} />
        <View style={styles.frame}>
          <Loop kind="turn" style={StyleSheet.absoluteFill}>
            <BrassGear size={SHEET_GEAR} />
          </Loop>
          <Icon name="xp" size={48} color={color.brass300} />
        </View>
      </View>
      <AppText variant="bodyStrong" align="center">
        L'unité disparaît. Un nom reste.
      </AppText>
      <View accessible accessibilityLabel={`${view.spoken}.`} style={styles.outcomes}>
        <Outcome tone={stat.color} label="Héritage">
          <Icon name={stat.icon} size={18} color={stat.color} />
          <AppText variant="bodyStrong">{`+${view.legacy.amount}`}</AppText>
        </Outcome>
        <Outcome tone={color.brass500} label="Niveau">
          <AppText variant="bodyStrong">{view.level}</AppText>
        </Outcome>
        <Outcome tone={color.rust500} label="Effectif">
          <AppText variant="bodyStrong" color={color.rust300}>{`−${view.count}`}</AppText>
        </Outcome>
      </View>
      {view.bonus.map((ability) => (
        <View key={ability.id} importantForAccessibility="no-hide-descendants" aria-hidden style={styles.kept}>
          <Icon name="check" size={size.iconSmall} color={color.verd300} />
          <AppText variant="small" color={color.verd300} style={styles.lockReason}>
            {`${ability.name}\u00A0: ${ability.effect}`}
          </AppText>
        </View>
      ))}
    </>
  );
}

export interface CampScreenProps {
  /** Accès au défilement (l'application le remonte quand l'onglet actif est rechoisi). */
  scrollRef?: Ref<ScreenScrollRef>;
}

export function CampScreen({ scrollRef }: CampScreenProps): React.JSX.Element {
  const game = useGame();
  const toast = useToast();
  const { push } = useNavActions();
  const reduceMotion = useReduceMotion();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [reveal, setReveal] = useState<RevealView | null>(null);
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

  const promote = (troopId: string): void => {
    const outcome = promoteTroop(troopId);
    close();
    if (!outcome.ok) {
      playSound("deny");
      toast.show(PROMOTE_ERROR_TEXT[outcome.error]);
      return;
    }
    setReveal(revealView(content, outcome));
  };

  // Chaque feuille relit l'état : un bataillon parti ou fondu la referme toute seule.
  const rows = groups.flatMap((group) => group.troops);
  const troop = panel?.kind === "troop" ? rows.find((row) => row.id === panel.troopId) : undefined;
  const type = panel?.kind === "type" ? groups.find((group) => group.typeId === panel.typeId) : undefined;
  const item = panel?.kind === "consumable" ? consumables.find((row) => row.id === panel.consumableId) : undefined;
  const promotion = panel?.kind === "promote" ? promotionView(content, game, panel.troopId) : null;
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
              {troop.xp.next === "star" && <StarGauge ratio={troop.xp.ratio} wide />}
              <AppText variant="body">{troop.stats}</AppText>
              {troop.starLine !== null && (
                <View style={[styles.kept, styles.left]}>
                  <Icon name="xp" size={size.iconSmall} color={color.brass300} />
                  <AppText variant="body" color={color.brass300} style={styles.lockReason}>
                    {troop.starLine}
                  </AppText>
                </View>
              )}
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
          visible={promotion !== null}
          onClose={close}
          title="Un héros parmi eux"
          subtitle={promotion?.title}
          testID="sheet-promote"
          footer={
            promotion !== null && (
              <>
                <Button size="lg" label="Nommer un héros" icon="xp" onPress={() => promote(promotion.troopId)} testID="promote-confirm" />
                {mergeTargets(content, game, promotion.troopId).length > 0 && (
                  <TextButton
                    label="Fusionner plutôt"
                    tone="neutral"
                    onPress={() => openPanel({ kind: "troop", troopId: promotion.troopId })}
                    style={styles.centered}
                    testID="promote-merge"
                  />
                )}
              </>
            )
          }
        >
          {promotion !== null && <PromotionBody view={promotion} />}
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
              <HpBar value={preview.count} max={preview.size} showValue accessibilityLabel="Effectif" />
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

        {reveal !== null && (
          <Reveal
            heroId={reveal.heroId}
            name={reveal.name}
            title={reveal.title}
            description={reveal.description}
            level={reveal.level}
            legacy={{ icon: STAT_LOOK[reveal.legacy.stat].icon, tone: STAT_LOOK[reveal.legacy.stat].color, text: `+${reveal.legacy.amount}` }}
            typeId={reveal.typeId}
            soldiers={reveal.soldiers}
            spoken={reveal.spoken}
            still={reduceMotion}
            onWelcome={() => {
              playSound("tap");
              setReveal(null);
              push({ name: "heroDetail", heroId: reveal.heroId });
            }}
            onClose={() => setReveal(null)}
            testID="reveal"
          />
        )}
      </ScreenFrame>
    </DragBoard>
  );
}

const styles = StyleSheet.create({
  tabular: { fontVariant: ["tabular-nums"] },
  fill: { flex: 1 },
  centered: { alignSelf: "center" },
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
  troopHp: { width: 44, minHeight: 6, alignSelf: "center" },
  // Le rouage déborde du médaillon sans en changer la place (boîte du `Slot` : TROOP_SLOT + 16).
  gear: { position: "absolute", top: (TROOP_SLOT + 16 - TROOP_GEAR) / 2, left: (64 - TROOP_GEAR) / 2, width: TROOP_GEAR, height: TROOP_GEAR, pointerEvents: "none" },
  gearGlow: { width: TROOP_GEAR, height: TROOP_GEAR, borderRadius: TROOP_GEAR / 2, backgroundColor: color.brass500, opacity: 0.4 },
  star: {
    position: "absolute",
    top: -2,
    right: 2,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: border.medium,
    borderColor: color.ink900,
    backgroundColor: color.brass300,
    pointerEvents: "none",
  },
  starGauge: { width: 56, flexDirection: "row", alignItems: "center", gap: 2 },
  starGaugeWide: { width: "100%", gap: space.s8 },
  locked: { opacity: 0.6 },
  passage: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.s16 },
  frame: { width: SHEET_GEAR, height: SHEET_GEAR, alignItems: "center", justifyContent: "center" },
  outcomes: { flexDirection: "row", justifyContent: "center", gap: space.s24 },
  outcome: { minWidth: 72, alignItems: "center", gap: space.s4 },
  outcomeDisc: {
    width: 56,
    height: 56,
    borderRadius: 28,
    flexDirection: "row",
    gap: 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: border.thick,
    backgroundColor: color.ink900,
  },
  kept: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.s8 },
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
