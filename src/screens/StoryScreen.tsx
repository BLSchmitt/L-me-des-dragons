// Onglet Histoire : deux segments. « Récit » : les chapitres de chaque arc sur une ligne verticale (numéro,
// titre, état), et entre deux chapitres le serment qui les sépare (un losange) ; les missions secondaires à relire, les autels relevés, la carte « À venir ». « Chroniques » : les fiches par catégorie ; une
// fiche verrouillée ne montre jamais son titre (« ??? » + indice), une fiche jamais ouverte est « Nouveau ».
// Tout est dérivé du contenu et de l'état par ./storyView et ./shared (purs, testés) : ici, on dessine.
import React, { useState } from "react";
import type { Ref } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppHeader, AppText, Badge, Card, EmptyState, HeroAvatar, Icon, ScreenFrame } from "../components";
import type { ScreenScrollRef } from "../components";
import { Loop } from "../components/Loop";
import { content } from "../data";
import { useNavActions } from "../nav";
import type { GameState } from "../game/engine";
import { playSound } from "../services/gameSound";
import { useGame, useNow, usePrefs } from "../state/store";
import { border, color, radius, size, space } from "../theme";
import { NEW_BADGE_LABEL, STORY_EMPTY_TEXT, chronicleList, hasUnreadChronicle, storySubtitle } from "./shared";
import type { ChronicleList, ChronicleRow } from "./shared";
import { STAT_LOOK } from "./statView";
import { altarsLine, arcViews, comingHeroes, runningLabel, shownRows, sideTales, storySegments } from "./storyView";
import type { ArcView, ChapterOath, ChapterRow, ChapterState, SideTaleRow, StorySegment, StorySegmentView } from "./storyView";

// ---------------------------------------------------------------------------------------------------
// Segments
// ---------------------------------------------------------------------------------------------------

function Segments({ segments, onSelect }: { segments: StorySegmentView[]; onSelect: (id: StorySegment) => void }): React.JSX.Element {
  return (
    <View accessibilityRole="tablist" style={styles.segments}>
      {segments.map((segment) => (
        <Pressable
          key={segment.id}
          onPress={() => onSelect(segment.id)}
          accessibilityRole="tab"
          accessibilityState={{ selected: segment.selected }}
          accessibilityLabel={segment.spoken}
          android_ripple={{ color: color.ripple }}
          testID={`story-segment-${segment.id}`}
          style={[styles.segment, segment.selected && styles.segmentSelected]}
        >
          <AppText variant="smallStrong" color={segment.selected ? color.brass300 : color.parch300} numberOfLines={1}>
            {segment.label}
          </AppText>
          {segment.dot && <View style={styles.dot} />}
        </Pressable>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Récit
// ---------------------------------------------------------------------------------------------------

/** Pastille du numéro (ou coche, ou cadenas) : fond, bord et contenu selon l'état du chapitre. */
const NODE: Record<ChapterState, { background: string; border: string; content: string }> = {
  done: { background: color.tintVerd, border: color.verd500, content: color.verd300 },
  ready: { background: color.brass500, border: color.brass500, content: color.ink900 },
  running: { background: color.tintBrass, border: color.brass500, content: color.brass300 },
  open: { background: color.tintBrass, border: color.brass500, content: color.brass300 },
  next: { background: color.ink800, border: color.ink600, content: color.parch500 },
  hidden: { background: color.ink900, border: color.ink600, content: color.parch500 },
};

/** Badge « En cours · 0:32 » : seul élément redessiné chaque seconde. */
function RunningBadge({ state, missionId, fallback }: { state: GameState; missionId: string; fallback: string }): React.JSX.Element {
  const now = useNow();
  return <Badge tone="brass" label={runningLabel(state, missionId, now) ?? fallback} />;
}

function ChapterStatus({ row, state }: { row: ChapterRow; state: GameState }): React.JSX.Element | null {
  if (row.detail === undefined) return null;
  if (row.state === "running") return <RunningBadge state={state} missionId={row.missionId} fallback={row.detail} />;
  if (row.state === "ready" || row.state === "open") {
    return <Badge tone="brass" variant={row.state === "ready" ? "solid" : "soft"} label={row.detail} />;
  }
  return (
    <AppText variant="caption" color={color.parch500}>
      {row.detail}
    </AppText>
  );
}

interface ChapterLineProps {
  row: ChapterRow;
  first: boolean;
  last: boolean;
  state: GameState;
  onOpen: (row: ChapterRow) => void;
}

function ChapterLine({ row, first, last, state, onOpen }: ChapterLineProps): React.JSX.Element {
  const look = NODE[row.state];
  const muted = row.state === "next" || row.state === "hidden";
  const body = (
    <>
      <View style={styles.track}>
        <View style={[styles.thread, first && styles.threadNone]} />
        <View style={[styles.node, { backgroundColor: look.background, borderColor: look.border }]}>
          {row.state === "done" ? (
            <Icon name="check" size={size.iconSmall} color={look.content} />
          ) : row.state === "next" ? (
            <Icon name="lock" size={size.iconSmall} color={look.content} />
          ) : (
            <AppText variant="smallStrong" color={look.content} maxFontSizeMultiplier={1}>
              {row.number}
            </AppText>
          )}
        </View>
        <View style={[styles.thread, last && styles.threadNone]} />
      </View>
      <View style={styles.chapterTexts}>
        <AppText variant="bodyStrong" color={muted ? color.parch500 : color.parch100}>
          {row.title}
        </AppText>
        <ChapterStatus row={row} state={state} />
      </View>
      {row.opens !== null && <Icon name="back" flip size={size.iconSmall} color={color.parch500} />}
    </>
  );
  if (row.opens === null) {
    return (
      <View accessible accessibilityLabel={row.spoken} testID={`chapter-${row.number}`} style={[styles.chapter, row.state === "hidden" && styles.chapterHidden]}>
        {body}
      </View>
    );
  }
  return (
    <Pressable
      onPress={() => onOpen(row)}
      accessibilityRole="button"
      accessibilityLabel={row.spoken}
      accessibilityHint={row.hint}
      android_ripple={{ color: color.ripple }}
      testID={`chapter-${row.number}`}
      style={styles.chapter}
    >
      {body}
    </Pressable>
  );
}

/** Le serment entre deux chapitres : un losange sur le fil. Il brille s'il attend ; prononcé, il porte sa voie. */
function OathLine({ oath, last, onOpen }: { oath: ChapterOath; last: boolean; onOpen: (oathId: string) => void }): React.JSX.Element {
  const pending = oath.state === "pending";
  const look = oath.stat === null ? null : STAT_LOOK[oath.stat];
  const tone = look?.color ?? color.brass300;
  return (
    <Pressable
      onPress={() => onOpen(oath.oathId)}
      accessibilityRole="button"
      accessibilityLabel={oath.spoken}
      accessibilityHint={oath.hint}
      android_ripple={{ color: color.ripple }}
      testID={`oath-${oath.oathId}`}
      style={[styles.chapter, styles.oath]}
    >
      <View style={styles.track}>
        <View style={styles.thread} />
        <View style={styles.oathNode}>
          {pending && (
            <Loop kind="glow" style={styles.oathHalo}>
              <View style={[styles.diamond, styles.diamondHalo]} />
            </Loop>
          )}
          <View style={[styles.diamond, pending ? styles.diamondPending : { borderColor: tone }]} />
          <Icon name={look?.icon ?? "xp"} size={size.iconSmall} color={pending ? color.ink900 : tone} />
        </View>
        <View style={[styles.thread, last && styles.threadNone]} />
      </View>
      <AppText variant="smallStrong" color={tone} style={styles.fill}>
        {oath.title}
      </AppText>
      <Icon name="back" flip size={size.iconSmall} color={color.parch500} />
    </Pressable>
  );
}

interface ArcBlockProps {
  arc: ArcView;
  state: GameState;
  onOpen: (row: ChapterRow) => void;
  onOath: (oathId: string) => void;
}

function ArcBlock({ arc, state, onOpen, onOath }: ArcBlockProps): React.JSX.Element {
  return (
    <View>
      <View accessible accessibilityRole="header" accessibilityLabel={arc.spoken} style={styles.arcHeader}>
        <HeroAvatar heroId={arc.heroId} name={arc.heroName} decorative />
        <AppText variant="h3" style={styles.fill}>
          {arc.title}
        </AppText>
        <AppText variant="smallStrong" color={color.parch300}>
          {arc.counter}
        </AppText>
      </View>
      <Card style={styles.chapterCard}>
        {arc.rows.map((row, index) => {
          const last = index === arc.rows.length - 1;
          return (
            <React.Fragment key={row.missionId}>
              <ChapterLine row={row} first={index === 0} last={last && row.oath === undefined} state={state} onOpen={onOpen} />
              {row.oath !== undefined && <OathLine oath={row.oath} last={last} onOpen={onOath} />}
            </React.Fragment>
          );
        })}
      </Card>
    </View>
  );
}

function SideTales({ rows, onRead }: { rows: SideTaleRow[]; onRead: (missionId: string) => void }): React.JSX.Element {
  return (
    <View>
      <AppText variant="overline" color={color.brass300} accessibilityRole="header" style={styles.groupTitle}>
        Missions secondaires
      </AppText>
      <Card style={styles.groupCard}>
        {rows.map((row, index) => (
          <Pressable
            key={row.missionId}
            onPress={() => onRead(row.missionId)}
            accessibilityRole="button"
            accessibilityLabel={row.title}
            accessibilityHint="Relit la mission"
            android_ripple={{ color: color.ripple }}
            testID={`side-tale-${row.missionId}`}
            style={[styles.row, index > 0 && styles.divider]}
          >
            <Icon name="check" size={size.iconSmall} color={color.verd300} />
            <AppText variant="bodyStrong" style={styles.fill}>
              {row.title}
            </AppText>
            <Icon name="back" flip size={size.iconSmall} color={color.parch500} />
          </Pressable>
        ))}
      </Card>
    </View>
  );
}

interface TaleProps {
  state: GameState;
  onOpen: (row: ChapterRow) => void;
  onOath: (oathId: string) => void;
  onRead: (missionId: string) => void;
}

function Tale({ state, onOpen, onOath, onRead }: TaleProps): React.JSX.Element {
  const arcs = arcViews(content, state);
  const altars = altarsLine(state);
  const coming = comingHeroes(content, state);
  const tales = sideTales(content, state);
  return (
    <View style={styles.groups}>
      {arcs.map((arc) => (
        <ArcBlock key={arc.arcId} arc={arc} state={state} onOpen={onOpen} onOath={onOath} />
      ))}
      {altars !== null && (
        <AppText variant="small" color={color.parch300} align="center" testID="story-altars">
          {altars}
        </AppText>
      )}
      {tales.length > 0 && <SideTales rows={tales} onRead={onRead} />}
      {coming !== null && (
        <Card variant="locked" accessibilityLabel={`${coming.names}, à venir.`} style={styles.coming} testID="story-coming">
          {coming.heroes.map((hero) => (
            <HeroAvatar key={hero.id} heroId={hero.id} name={hero.name} size={40} dimmed decorative />
          ))}
          <AppText variant="small" color={color.parch500} style={styles.fill}>
            {coming.names}
          </AppText>
          {/* Un badge se cale en haut de sa ligne : l'enveloppe le centre. */}
          <View>
            <Badge label="À venir" />
          </View>
        </Card>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Chroniques
// ---------------------------------------------------------------------------------------------------

interface RowProps {
  row: ChronicleRow;
  divider: boolean;
}

function RevealedRow({ row, divider, onOpen }: RowProps & { onOpen: (chronicleId: string) => void }): React.JSX.Element {
  return (
    <Pressable
      onPress={() => onOpen(row.id)}
      accessibilityRole="button"
      accessibilityLabel={row.spoken}
      accessibilityHint="Ouvre la chronique"
      android_ripple={{ color: color.ripple }}
      testID={`chronicle-${row.id}`}
      style={[styles.row, divider && styles.divider]}
    >
      <View style={styles.rowTexts}>
        {row.isNew && <Badge tone="copper" variant="solid" label={NEW_BADGE_LABEL} />}
        <AppText variant="bodyStrong">{row.title}</AppText>
        {row.detail !== undefined && (
          <AppText variant="caption" color={color.parch300} numberOfLines={1}>
            {row.detail}
          </AppText>
        )}
      </View>
      <Icon name="back" flip size={size.iconSmall} color={color.parch500} />
    </Pressable>
  );
}

/** Chronique verrouillée : cadenas, « ??? », indice. Jamais le titre ; pas d'appui. */
function LockedRow({ row, divider }: RowProps): React.JSX.Element {
  return (
    <View
      accessible
      accessibilityLabel={row.spoken}
      testID={`chronicle-locked-${row.id}`}
      style={[styles.row, styles.rowStatic, divider && styles.divider]}
    >
      <Icon name="lock" size={size.iconSmall} color={color.parch500} />
      <View style={styles.rowTexts}>
        <AppText variant="bodyStrong" color={color.parch500}>
          {row.title}
        </AppText>
        {row.detail !== undefined && (
          <AppText variant="caption" color={color.parch500}>
            {row.detail}
          </AppText>
        )}
      </View>
    </View>
  );
}

function Chronicles({ list, onOpen }: { list: ChronicleList; onOpen: (chronicleId: string) => void }): React.JSX.Element {
  if (list.total === 0) {
    return (
      <EmptyState
        icon="story"
        title="Rien à lire pour l'instant"
        text="Les chroniques de l'aventure s'ajouteront ici."
        style={styles.empty}
      />
    );
  }
  return (
    <>
      {list.revealedCount === 0 && (
        <AppText variant="caption" color={color.parch300} style={styles.note}>
          {STORY_EMPTY_TEXT}
        </AppText>
      )}
      <View style={styles.groups}>
        {list.groups.map((group) => (
          <View key={group.category}>
            <AppText
              variant="overline"
              color={color.brass300}
              accessibilityRole="header"
              accessibilityLabel={group.spokenHeading}
              style={styles.groupTitle}
            >
              {group.heading}
            </AppText>
            <Card style={styles.groupCard}>
              {shownRows(content, group.rows).map((row, index) =>
                row.revealed ? (
                  <RevealedRow key={row.id} row={row} divider={index > 0} onOpen={onOpen} />
                ) : (
                  <LockedRow key={row.id} row={row} divider={index > 0} />
                ),
              )}
            </Card>
          </View>
        ))}
      </View>
    </>
  );
}

// ---------------------------------------------------------------------------------------------------
// Écran
// ---------------------------------------------------------------------------------------------------

export interface StoryScreenProps {
  /** Accès au défilement (l'application le remonte quand l'onglet actif est rechoisi). */
  scrollRef?: Ref<ScreenScrollRef>;
}

export function StoryScreen({ scrollRef }: StoryScreenProps): React.JSX.Element {
  const game = useGame();
  const prefs = usePrefs();
  const { push } = useNavActions();
  const [segment, setSegment] = useState<StorySegment>("recit");

  // Le bruit de page vient de la lecture (ou du serment) elle-même.
  const read = (missionId: string): void => push({ name: "reader", missionId });
  const openChapter = (row: ChapterRow): void => {
    if (row.opens === "missionDetail") {
      playSound("tap");
      push({ name: "missionDetail", missionId: row.missionId });
    } else if (row.opens === "reader") read(row.missionId);
  };
  const selectSegment = (id: StorySegment): void => {
    if (id !== segment) playSound("tap");
    setSegment(id);
  };

  // Sans aucun récit dans le contenu, l'onglet se réduit aux chroniques.
  const hasTale = content.arcs.length > 0;
  return (
    <ScreenFrame
      scrollRef={scrollRef}
      bottomInset={false}
      header={<AppHeader large title="Histoire" subtitle={storySubtitle(content)} />}
      testID="story-screen"
    >
      {hasTale && (
        <Segments segments={storySegments(segment, hasUnreadChronicle(content, game, prefs.seenChronicleIds))} onSelect={selectSegment} />
      )}
      {hasTale && segment === "recit" ? (
        <Tale state={game} onOpen={openChapter} onOath={(oathId) => push({ name: "oath", oathId })} onRead={read} />
      ) : (
        <Chronicles
          list={chronicleList(content, game, prefs.seenChronicleIds)}
          onOpen={(chronicleId) => push({ name: "reader", chronicleId })}
        />
      )}
    </ScreenFrame>
  );
}

/** Diamètre de la pastille d'un chapitre. */
const NODE_SIZE = space.s32;
/** Côté du losange d'un serment : sur la pointe, il est aussi large que la pastille. */
const DIAMOND = 22;

const styles = StyleSheet.create({
  fill: { flex: 1 },
  segments: {
    flexDirection: "row",
    gap: space.s4,
    marginBottom: space.s16,
    padding: space.s4,
    borderRadius: radius.card,
    backgroundColor: color.ink950,
  },
  segment: {
    flex: 1,
    minHeight: size.touch,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.s8,
    borderRadius: radius.tile,
    overflow: "hidden",
  },
  segmentSelected: { backgroundColor: color.ink700 },
  dot: { width: space.s8, height: space.s8, borderRadius: radius.pill, backgroundColor: color.copper500 },
  arcHeader: { flexDirection: "row", alignItems: "center", gap: space.s12, marginBottom: space.s12 },
  chapterCard: { padding: 0, paddingVertical: space.s8 },
  // Sept chapitres et leurs serments : l'arc entier tient presque sur un écran.
  chapter: {
    minHeight: size.touch,
    paddingHorizontal: space.s16,
    flexDirection: "row",
    alignItems: "center",
    gap: space.s12,
  },
  chapterHidden: { minHeight: size.listRowStatic },
  chapterTexts: { flex: 1, gap: space.s4, paddingVertical: space.s8 },
  // Le fil passe derrière les pastilles : une moitié au-dessus, une moitié au-dessous.
  track: { alignSelf: "stretch", width: NODE_SIZE, alignItems: "center" },
  thread: { flex: 1, width: border.thick, backgroundColor: color.ink600 },
  threadNone: { backgroundColor: color.transparent },
  node: {
    width: NODE_SIZE,
    height: NODE_SIZE,
    borderRadius: NODE_SIZE / 2,
    borderWidth: border.medium,
    alignItems: "center",
    justifyContent: "center",
  },
  oath: { minHeight: size.listRowStatic },
  oathNode: { width: NODE_SIZE, height: NODE_SIZE, alignItems: "center", justifyContent: "center" },
  oathHalo: { position: "absolute" },
  diamond: { position: "absolute", width: DIAMOND, height: DIAMOND, borderWidth: border.medium, borderRadius: 3, backgroundColor: color.ink900, transform: [{ rotate: "45deg" }] },
  diamondPending: { backgroundColor: color.brass500, borderColor: color.brass300 },
  diamondHalo: { position: "relative", width: DIAMOND + 8, height: DIAMOND + 8, borderWidth: 0, backgroundColor: color.brass300, opacity: 0.45 },
  coming: { flexDirection: "row", alignItems: "center", gap: space.s8, paddingVertical: space.s12 },
  empty: { paddingTop: space.s40 },
  note: { marginBottom: space.s12 },
  groups: { gap: space.s16 },
  groupTitle: { marginBottom: space.s8 },
  // Les lignes vont d'un bord à l'autre de la carte : l'onde d'appui et les filets aussi.
  groupCard: { padding: 0 },
  row: {
    minHeight: size.listRow,
    paddingHorizontal: space.s16,
    paddingVertical: space.s8,
    flexDirection: "row",
    alignItems: "center",
    gap: space.s12,
  },
  rowStatic: { minHeight: size.listRowStatic },
  rowTexts: { flex: 1, gap: space.s4 },
  divider: { borderTopWidth: border.thin, borderTopColor: color.ink600 },
});
