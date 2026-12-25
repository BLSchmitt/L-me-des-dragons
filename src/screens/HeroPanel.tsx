// Fiche d'un héros, sur une page : son nom, son titre et son niveau, puis deux volets.
//   - Équipement : le héros sort de son cadre, entouré de ses emplacements ; dessous sa vie et ses potions, ses
//     quatre caractéristiques, et l'inventaire COMMUN dans `HeroBag`. On glisse un objet sur le héros pour
//     l'équiper, on le ramène dans l'inventaire pour le retirer ; un appui ouvre la feuille de l'objet, avec le
//     même geste en bouton. Un appui sur une potion la fait boire ; s'il n'en reste pas, il l'achète d'abord.
//   - Progression : la marque de voie (ses serments), puis l'échelle des niveaux, avec ce que chacun apporte.
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";

import {
  AppText,
  Button,
  Draggable,
  DropZone,
  HeroCutout,
  HpBar,
  Icon,
  ProgressBar,
  Sheet,
  Slot,
  StatRow,
  Token,
  useDragActive,
  useHeroLook,
} from "../components";
import { HealDial } from "../components/HealDial";
import { PathMark } from "../components/PathMark";
import { StatMarks } from "../components/StatRow";
import type { StatMark } from "../components/StatRow";
import { content } from "../data";
import { EQUIPMENT_SLOTS, activeInstanceOfHero, heroTitle, isMaxLevel, lookup, xpForLevel } from "../game/engine";
import type { EquipmentSlot, HeroDef, HeroId, HeroState, ItemId, OathId } from "../game/engine";
import { useToast } from "../nav";
import { playSound, soundForSlot } from "../services/gameSound";
import { buyConsumable, drinkPotion, equip, unequip, useGame, useNow } from "../state/store";
import { border, color, radius, rarity as rarityLook, size, space } from "../theme";
import {
  gainsText,
  healErrorText,
  heroConditionView,
  heroItemRows,
  heroStatBars,
  itemDetail,
  leadershipLine,
  levelLadder,
  pathView,
  potionViews,
  signed,
  statSources,
} from "./campView";
import type { Gain, HeroCondition, HeroConditionView, HeroItemRow, LevelStep, NoteTone, PathView, PotionView } from "./campView";
import { SLOT_LABELS, xpRatio } from "./shared";
import { STAT_LOOK, statGains } from "./statView";
import { emblemOf } from "./teamView";

/** Couleur de la mention d'état d'un héros (jetons de l'onglet Héros, tuiles de l'Accueil). */
export const CONDITION_COLOR: Record<HeroCondition, string> = {
  available: color.verd300,
  healing: color.verd300,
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
const GEAR_TOKEN = size.touch;
const BAG_TOKEN = 48;
const POTION_TOKEN = 42;
/** Ce que l'écran prend autour du portrait : colonne des héros, marges, et la moitié de deux emplacements. */
const PORTRAIT_SIDES = 208;
const LEVEL_DISC = 36;
/** Sous cette largeur, les crans de la marque de voie se resserrent : son nom se lit en entier. */
const NARROW_SCREEN = 360;
/** Marge d'un emplacement, réservée à son halo : son cercle s'aligne sur le bord de la fiche. */
const HALO = 8;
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

// ---------- Vie et potions ----------

/** Une potion : ce qu'il en reste, ou son prix. Un appui la fait boire. */
function PotionCircle({ potion, onDrink }: { potion: PotionView; onDrink: () => void }): React.JSX.Element {
  // Sans or, le geste reste permis : c'est lui qui dit combien il manque.
  const { tooDear } = potion;
  const closed = potion.reason !== null && !tooDear;
  return (
    <Pressable
      onPress={onDrink}
      disabled={closed}
      accessibilityRole="button"
      accessibilityLabel={potion.spoken}
      accessibilityState={{ disabled: closed }}
      style={styles.potion}
      testID={`potion-${potion.id}`}
    >
      <Token
        emblem={emblemOf({ family: "consumable", id: potion.id })}
        tone={color.verd300}
        size={POTION_TOKEN}
        dimmed={closed}
        badge={potion.buys ? undefined : `×${potion.stock}`}
      />
      {potion.buys && (
        <View style={[styles.price, closed && styles.priceOff]}>
          <Icon name="coin" size={11} color={tooDear ? color.rust300 : color.brass300} />
          <AppText variant="smallStrong" color={tooDear ? color.rust300 : color.brass300} style={[styles.tight, styles.tabular]}>
            {potion.price}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

/** Ce qui se passe pour lui : une montre pendant un soin, un sablier sinon. Vide s'il n'a besoin de rien. */
function CareLine({ view, now }: { view: HeroConditionView; now: number }): React.JSX.Element {
  const text = view.hpNote ?? (view.condition === "available" ? "En pleine forme" : view.badge);
  const calm = view.condition === "available";
  return (
    <View accessible accessibilityLabel={view.condition === "available" ? text : view.spoken} style={styles.careLine} testID="hero-care">
      {view.remedy !== undefined ? (
        <HealDial from={view.remedy.from} to={view.remedy.to} now={now} />
      ) : (
        !calm && <Icon name="clock" size={18} color={CONDITION_COLOR[view.condition]} />
      )}
      <AppText variant={calm ? "small" : "smallStrong"} color={calm ? color.parch300 : CONDITION_COLOR[view.condition]} style={[styles.tabular, styles.careText]}>
        {text}
      </AppText>
    </View>
  );
}

// ---------- Marque de voie ----------

function crans(view: PathView): React.ComponentProps<typeof PathMark>["crans"] {
  return view.notches.map((notch) => ({
    id: notch.oathId,
    state: notch.state,
    icon: notch.path === null ? undefined : STAT_LOOK[notch.path.stat].icon,
    tone: notch.path === null ? undefined : STAT_LOOK[notch.path.stat].color,
    strong: notch.path !== null && notch.path.id === view.dominant?.id,
  }));
}

function PathButton({ view, onPress }: { view: PathView; onPress: () => void }): React.JSX.Element {
  const narrow = useWindowDimensions().width < NARROW_SCREEN;
  const waiting = view.pendingOathId !== null;
  const { dominant } = view;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={view.spoken}
      accessibilityHint={waiting ? "Ouvre le serment" : "Montre la voie et les serments"}
      android_ripple={{ color: color.ripple }}
      style={[styles.path, waiting && styles.pathWaiting]}
      testID="path-mark"
    >
      <PathMark crans={crans(view)} size={narrow ? 24 : undefined} />
      {/* La couleur de la voie est dans les crans : à même le décor, elle ne se lirait pas en petit. */}
      <AppText variant="smallStrong" color={waiting ? color.brass300 : dominant === null ? color.parch300 : color.parch100} style={styles.flex} numberOfLines={3}>
        {waiting ? "Un serment t'attend" : (dominant?.name ?? "Aucun serment")}
      </AppText>
      <Icon name="back" flip size={size.iconSmall} color={waiting ? color.brass300 : color.parch300} />
    </Pressable>
  );
}

/** La voie dominante, rang par rang, puis les serments prononcés. */
function PathDetails({ view, name }: { view: PathView; name: string }): React.JSX.Element {
  const { dominant } = view;
  const said = view.notches.filter((notch) => notch.path !== null);
  if (dominant === null) {
    return <AppText variant="body">{`Certains chapitres finissent sur un choix. Chaque réponse pousse ${name} un peu plus loin sur une voie.`}</AppText>;
  }
  const tone = STAT_LOOK[dominant.stat].color;
  return (
    <>
      {dominant.ranks.map((rank) => (
        <View key={rank.rank} style={[styles.rank, !rank.reached && styles.stepFar]}>
          <View style={[styles.rankDisc, rank.reached && { borderColor: tone, backgroundColor: tone }]}>
            <AppText variant="smallStrong" color={rank.reached ? color.ink900 : color.parch300} style={styles.tight}>
              {rank.rank}
            </AppText>
          </View>
          <View style={styles.flex}>
            <StatMarks marks={gainMarks(rank.gains)} accessibilityLabel={gainsText(rank.gains)} style={styles.left} />
            {rank.ability !== null && (
              <>
                <AppText variant="smallStrong" color={color.verd300}>
                  {rank.ability.name}
                </AppText>
                <AppText variant="small" color={color.parch300}>
                  {rank.ability.effect}
                </AppText>
              </>
            )}
          </View>
        </View>
      ))}
      <View style={styles.rule} />
      {said.map(({ oathId, title, choice, description, path }) => (
        <View key={oathId} style={styles.rank}>
          <View style={[styles.rankDisc, path !== null && { borderColor: STAT_LOOK[path.stat].color }]}>
            {path !== null && <Icon name={STAT_LOOK[path.stat].icon} size={size.iconSmall} color={STAT_LOOK[path.stat].color} />}
          </View>
          <View style={styles.flex}>
            <AppText variant="small" color={color.parch300}>
              {title}
            </AppText>
            <AppText variant="body">{description ?? choice ?? ""}</AppText>
          </View>
        </View>
      ))}
    </>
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
          <AppText variant="smallStrong" color={color.verd300} numberOfLines={2}>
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
  /** Un serment attend : on va le prononcer. */
  onOath: (oathId: OathId) => void;
}

type Panel = { kind: "worn"; slot: EquipmentSlot } | { kind: "stats" } | { kind: "level"; level: number } | { kind: "path" };

/** À monter avec `key={def.id}` : la feuille ouverte est propre à un héros. */
export function HeroPanel({ def, hero, pane, onPane, onCollect, onOath }: HeroPanelProps): React.JSX.Element {
  const game = useGame();
  const now = useNow();
  const look = useHeroLook(def.id);
  const toast = useToast();
  const { width, height } = useWindowDimensions();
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
  const title = heroTitle(content, game, def.id);
  const path = pathView(content, game, def.id);
  // Grand, sans pousser les caractéristiques hors de l'écran ; sur un écran étroit, il laisse la place aux objets.
  const portrait = Math.round(Math.max(104, Math.min(width - PORTRAIT_SIDES, height * 0.2, 184)));
  const open = (slot: EquipmentSlot) => () => openPanel({ kind: "worn", slot });
  const openPath = (): void => {
    if (path === null) return;
    if (path.pendingOathId === null) return openPanel({ kind: "path" });
    onOath(path.pendingOathId);
  };
  /** Un seul geste : la potion du stock, ou celle qu'on achète à l'instant. */
  const drink = (potion: PotionView): void => {
    const bought = potion.buys ? buyConsumable(potion.id) : null;
    const outcome = bought !== null && !bought.ok ? bought : drinkPotion(def.id, potion.id);
    playSound(outcome.ok ? "consumable" : "deny");
    if (!outcome.ok) toast.show(healErrorText(content, game, potion.id, outcome.error));
  };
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
          {title}
        </AppText>
      </View>

      <View style={styles.bar}>
        <AppText variant="smallStrong">{`Niv.\u00A0${hero.level}`}</AppText>
        <View style={styles.flex}>
          <ProgressBar tone="xp" color={color.brass500} value={xpRatio(content, hero.level, hero.xp)} accessibilityLabel="Expérience" />
        </View>
        <AppText variant="small" color={color.parch300} align="right" style={styles.tabular}>
          {maxed ? "Max" : `${hero.xp}/${xpForLevel(content, hero.level)}`}
        </AppText>
      </View>

      <View accessibilityRole="tablist" style={styles.tabs}>
        {PANES.map((tab) => (
          <Pressable
            key={tab.pane}
            onPress={() => show(tab.pane)}
            accessibilityRole="tab"
            accessibilityLabel={tab.pane === "growth" && path !== null && path.pendingOathId !== null ? `${tab.label}, un serment t'attend` : tab.label}
            accessibilityState={{ selected: tab.pane === pane }}
            style={[styles.tab, tab.pane === pane && styles.tabOn]}
            testID={`pane-${tab.pane}`}
          >
            <AppText variant="smallStrong" color={tab.pane === pane ? color.brass300 : color.parch300} numberOfLines={1}>
              {tab.label}
            </AppText>
            {tab.pane === "growth" && path !== null && path.pendingOathId !== null && <View style={styles.tabDot} testID="oath-waiting" />}
          </Pressable>
        ))}
      </View>

      {pane === "gear" ? (
        <>
          <View style={styles.figure}>
            {/* Lâcher un objet sur le portrait suffit : il va tout seul à son emplacement. */}
            <DropZone
              id="portrait"
              accepts={(payload) => heroItemRows(content, game, def.id).some((r) => r.id === draggedItem(payload) && r.canEquip)}
              onDrop={(payload) => {
                const itemId = draggedItem(payload);
                if (itemId !== null) wear(def.id, itemId);
              }}
            >
              {({ over }) => (
                <View>
                  {over && <View style={[styles.portraitLit, { width: portrait + 8, height: portrait + 8 }]} />}
                  <HeroCutout heroId={def.id} skin={look.skin} size={portrait} health={look.health} level={look.level} name={`${def.name}, ${title}`} />
                </View>
              )}
            </DropZone>
            <View style={[styles.side, styles.sideLeft]}>
              <GearSlot heroId={def.id} hero={hero} slot="weapon" onOpen={open("weapon")} />
              <GearSlot heroId={def.id} hero={hero} slot="armor" onOpen={open("armor")} />
            </View>
            <View style={[styles.side, styles.sideRight]}>
              <GearSlot heroId={def.id} hero={hero} slot="trinket" onOpen={open("trinket")} />
            </View>
          </View>
          <HpBar value={condition.hp} max={condition.maxHp} showValue />
          {instance !== undefined && instance.status === "ready" ? (
            <Button label="Ouvrir le coffre" onPress={() => onCollect(instance.id)} testID="hero-collect" />
          ) : (
            <View style={styles.care}>
              <CareLine view={condition} now={now} />
              {potionViews(content, game, def.id, now).map((potion) => (
                <PotionCircle key={potion.id} potion={potion} onDrink={() => drink(potion)} />
              ))}
            </View>
          )}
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
        <>
          {path !== null && <PathButton view={path} onPress={openPath} />}
          <View>
            {ladder.map((s, index) => (
              <LadderRow key={s.level} step={s} last={index === ladder.length - 1} onOpen={() => openPanel({ kind: "level", level: s.level })} />
            ))}
          </View>
        </>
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
      <Sheet visible={panel?.kind === "stats"} onClose={close} title={def.name} subtitle={title} testID="sheet-stats">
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
        visible={panel?.kind === "path" && path !== null}
        onClose={close}
        title={path?.dominant?.name ?? "Serments"}
        subtitle={path?.dominant == null ? undefined : `${path.dominant.title} · rang\u00A0${path.dominant.rank}`}
        tone={path?.dominant == null ? undefined : STAT_LOOK[path.dominant.stat].color}
        testID="sheet-path"
      >
        {path !== null && <PathDetails view={path} name={def.name} />}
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
  bar: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  figure: { alignItems: "center", justifyContent: "flex-end" },
  // Les emplacements mordent sur les coins vides autour du portrait rond.
  side: { position: "absolute", bottom: 0, top: 0, justifyContent: "space-between" },
  sideLeft: { left: -HALO },
  sideRight: { right: -HALO, justifyContent: "center" },
  portraitLit: { position: "absolute", left: -4, bottom: -4, borderRadius: radius.pill, borderWidth: border.thick, borderColor: color.brass300, backgroundColor: color.tintBrass },
  care: { flexDirection: "row", alignItems: "center", gap: space.s4, minHeight: 52 },
  careLine: { flex: 1, flexDirection: "row", alignItems: "center", gap: space.s8 },
  careText: { flexShrink: 1 },
  potion: { width: 52, height: 52, alignItems: "center" },
  price: {
    position: "absolute",
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 6,
    borderRadius: radius.pill,
    borderWidth: border.thin,
    borderColor: color.brass700,
    backgroundColor: color.ink950,
  },
  priceOff: { opacity: 0.4 },
  path: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: space.s12, paddingHorizontal: space.s8, borderRadius: radius.card, borderWidth: border.thin, borderColor: color.ink600, overflow: "hidden" },
  pathWaiting: { borderColor: color.brass500, backgroundColor: color.tintBrass },
  rank: { flexDirection: "row", alignItems: "center", gap: space.s12 },
  rankDisc: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", borderWidth: border.thick, borderColor: color.ink600, backgroundColor: color.ink900 },
  rule: { height: border.thin, backgroundColor: color.ink600 },
  tabs: { flexDirection: "row", borderBottomWidth: border.thin, borderBottomColor: color.ink600 },
  tab: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderBottomWidth: border.thick, borderBottomColor: color.transparent },
  tabOn: { borderBottomColor: color.brass300 },
  tabDot: { position: "absolute", top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: color.copper500 },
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
