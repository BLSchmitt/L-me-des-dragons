// Galerie des illustrations (Réglages, développement) : les paquets côte à côte, puis chaque sujet dans ses
// versions. Une colonne = un paquet, sur toutes les pages ; cinq à la fois, on glisse d'un volet à l'autre. Ce que l'on touche est gardé aussitôt,
// partout dans le jeu. Ce qui se décide (sujets, états, résumé) est dans ./galleryView, testé.
// Mémoire : une seule famille montée à la fois, et sa liste ne monte que les rangées visibles.
import React, { memo, useCallback, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Animated, Easing, FlatList, Image, Modal, PanResponder, Platform, Pressable, Share, StyleSheet, View, useWindowDimensions } from "react-native";
import type { GestureResponderHandlers, StyleProp, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { artOfPack, useArt } from "../art/art";
import { PACKS } from "../art/catalog";
import type { ArtChoice, ArtKey, HealthBand, PackDef, PackId } from "../art/catalog";
import { ART_IMAGES } from "../art/images";
import {
  AppHeader,
  AppText,
  Backdrop,
  Button,
  FoeArt,
  HeroCutout,
  Icon,
  IconButton,
  Portrait,
  SceneBanner,
  ScreenFrame,
  Sheet,
  TroopPortrait,
  USE_NATIVE_DRIVER,
  isSceneName,
  useReduceMotion,
} from "../components";
import { BattleScene } from "../components/BattleScene";
import { FRAME_HOLE, PortraitFrame } from "../components/Portrait";
import { content } from "../data";
import { useNavActions, useToast } from "../nav";
import { useSheetBack } from "../nav/NavContext";
import { playSound } from "../services/gameSound";
import { getPrefs, setArtPack, setArtPick, usePrefs } from "../state/store";
import { border, color, motion, radius, size, space, typography, verdict } from "../theme";
import { battlePlan } from "./battleView";
import type { BattlePlan } from "./battleView";
import {
  GALLERY_PAGES,
  PACK_SETS,
  PLAIN_LOOK,
  SKINNED_HERO,
  VIGNETTE_FOE,
  VIGNETTE_SCENE,
  adoptedText,
  choicesSummary,
  galleryFamilies,
  hasChanged,
  isDrawn,
  isKept,
  levelOf,
  nextPack,
  packName,
  pickViews,
  playTrial,
  portraitState,
  restoreArt,
  scarredLook,
  setOf,
  switchView,
  trialFoes,
  trialMission,
  turnSwitch,
  versionLabel,
  vignetteCompanion,
} from "./galleryView";
import type { GalleryLook, GalleryPage, LookSwitch, PageId, Subject } from "./galleryView";

const FAMILIES = galleryFamilies(content);
const COMPANION = vignetteCompanion(ART_IMAGES);
const FOES = trialFoes(content);

/** Marge de la page : plus étroite qu'ailleurs, les images d'abord. */
const MARGIN = space.s8;
const GAP = space.s4;
/** Bord d'une case autour de son image. */
const CELL_PAD = 3;
/** Colonnes d'un volet. */
const COLUMNS = Math.max(...PACK_SETS.map((set) => set.packs.length));

const SWIPE = 40;

/**
 * Glisser vers la gauche avance (1), vers la droite recule (-1). `go` rend faux au bout : rien ne bouge alors.
 * Rend les gestes à poser, le décalage à suivre, et `step` pour les flèches.
 */
function useSwipe(go: (step: 1 | -1) => boolean): { handlers: GestureResponderHandlers; shift: Animated.Value; step: (by: 1 | -1) => void } {
  const reduceMotion = useReduceMotion();
  const shift = useRef(new Animated.Value(0)).current;
  const step = (by: 1 | -1 | 0): void => {
    if (by !== 0 && go(by)) {
      playSound("page");
      if (!reduceMotion) shift.setValue(by * SWIPE);
    }
    Animated.timing(shift, { toValue: 0, duration: reduceMotion ? 0 : motion.dragReturnMs, easing: Easing.out(Easing.cubic), useNativeDriver: USE_NATIVE_DRIVER }).start();
  };
  // Le geste lit toujours le dernier rendu.
  const latest = useRef(step);
  latest.current = step;
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, move) => Math.abs(move.dx) > 8 && Math.abs(move.dx) > Math.abs(move.dy) * 1.3,
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_event, move) => shift.setValue(move.dx / 2),
        onPanResponderRelease: (_event, move) => latest.current(move.dx <= -SWIPE ? 1 : move.dx >= SWIPE ? -1 : 0),
        onPanResponderTerminate: () => latest.current(0),
      }),
    [shift],
  );
  return { handlers: pan.panHandlers, shift, step };
}

/** Largeur d'une des cinq colonnes, d'après celle de l'écran (colonne du jeu : 520 au plus sur le web). */
function useColumn(): { cell: number; art: number } {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const page = Math.min(width - insets.left - insets.right, Platform.OS === "web" ? 520 : size.contentMaxWidth);
  const cell = Math.floor((page - 2 * MARGIN - (COLUMNS - 1) * GAP) / COLUMNS);
  return { cell, art: cell - 2 * CELL_PAD };
}

/** Nom d'un paquet sur sa colonne : « Automates » doit tenir dans 57 points, sans être coupé. */
function PackName({ pack, on, cell }: { pack: PackId; on: boolean; cell: number }): React.JSX.Element {
  const fontSize = Math.min(typography.smallStrong.fontSize, cell * 0.152);
  return (
    <AppText variant="smallStrong" color={on ? color.brass300 : color.parch100} align="center" numberOfLines={2} maxFontSizeMultiplier={1} style={{ fontSize }}>
      {packName(pack)}
    </AppText>
  );
}

/** Part de steampunk d'un paquet, sur cinq crans ; rien pour les premiers styles. */
function SteamGauge({ steam }: { steam: PackDef["steam"] }): React.JSX.Element | null {
  if (steam === undefined) return null;
  return (
    <View style={styles.gauge}>
      {[1, 2, 3, 4, 5].map((notch) => (
        <View key={notch} style={[styles.notch, notch <= steam && styles.notchOn]} />
      ))}
    </View>
  );
}

/** Les volets : on en change d'un appui ici, ou en glissant la page. */
function SetBar({ index, onSelect }: { index: number; onSelect: (index: number) => void }): React.JSX.Element {
  return (
    <View accessibilityRole="tablist" style={styles.sets}>
      {PACK_SETS.map((set, at) => (
        <Pressable
          key={set.id}
          onPress={() => onSelect(at)}
          accessibilityRole="tab"
          accessibilityLabel={`${set.name}, ${set.packs.length} styles`}
          accessibilityState={{ selected: at === index }}
          android_ripple={{ color: color.ripple }}
          style={[styles.set, at === index && styles.setOn]}
          testID={`gallery-set-${set.id}`}
        >
          <AppText variant="bodyStrong" color={at === index ? color.brass300 : color.parch300} numberOfLines={1} maxFontSizeMultiplier={1.15}>
            {set.name}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

// ---------- Une version ----------

/** Pas encore peinte : une case claire, jamais un trou. */
function Later({ width, height = width, round = false }: { width: number; height?: number; round?: boolean }): React.JSX.Element {
  return (
    <View style={[styles.later, { width, height, borderRadius: round ? width / 2 : radius.tile }]}>
      <AppText variant="small" color={color.parch300} align="center" maxFontSizeMultiplier={1}>
        à venir
      </AppText>
    </View>
  );
}

/** Hauteur d'une image dans sa case : les ronds et les adversaires sont carrés, un décor et le ciel non. */
function artHeight(subject: Subject, width: number, large: boolean): number {
  if (subject.kind === "scene") return Math.round(large ? (width * 9) / 16 : width * 1.2);
  return subject.kind === "backdrop" ? width * 2 : width;
}

/** Le cadre d'un paquet, autour du Pierre que l'on a déjà choisi : c'est ensemble qu'on les verra. */
function FrameVersion({ health, level, pack, size: diameter }: { health: HealthBand; level: number; pack: PackId; size: number }): React.JSX.Element {
  const source = useArt().portrait(SKINNED_HERO, { wounded: health === "grave" });
  const inner = Math.round(diameter * FRAME_HOLE) + 1;
  const edge = (diameter - inner) / 2;
  return (
    <View style={{ width: diameter, height: diameter }}>
      <View style={[styles.hole, { left: edge, top: edge, width: inner, height: inner, borderRadius: inner / 2 }]}>
        {source !== null && <Image source={source} resizeMode="cover" fadeDuration={0} accessible={false} style={{ width: inner, height: inner }} />}
      </View>
      <PortraitFrame size={diameter} health={health} level={level} pack={pack} />
    </View>
  );
}

interface VersionProps {
  subject: Subject;
  pack: PackId;
  look: GalleryLook;
  /** Largeur de l'image. */
  width: number;
  /** Vue en grand : un décor s'y montre en entier. */
  large?: boolean;
}

/** Un sujet dessiné par UN paquet, comme le jeu le montrera. */
const Version = memo(function Version({ subject, pack, look, width, large = false }: VersionProps): React.JSX.Element {
  const height = artHeight(subject, width, large);
  if (!isDrawn(ART_IMAGES, pack, subject, look)) return <Later width={width} height={height} round={height === width} />;
  switch (subject.kind) {
    case "hero":
      return <Portrait heroId={subject.heroId} size={width} pack={pack} {...portraitState(subject.heroId, look, subject.veteran)} />;
    case "troop":
      return <TroopPortrait typeId={subject.typeId} size={width} pack={pack} />;
    case "foe":
      return (
        <View style={{ width, height }}>
          <View style={[styles.ground, { left: width * 0.08, bottom: 0, width: width * 0.84, height: width * 0.84, borderRadius: width }]} />
          <FoeArt foeId={subject.foeId} size={width} pack={pack} />
        </View>
      );
    case "scene": {
      const source = artOfPack(pack).scene(subject.sceneId);
      // Dans sa petite case, un décor est cadré vers la gauche : son centre est laissé libre pour l'adversaire.
      const full = Math.round((height * 16) / 9);
      return (
        <View style={[styles.tile, { width, height }]}>
          {source !== null && <Image source={source} resizeMode="cover" fadeDuration={0} accessible={false} style={{ width: full, height, marginLeft: -Math.round((full - width) * 0.1) }} />}
        </View>
      );
    }
    case "frame":
      return <FrameVersion health={subject.health} level={levelOf(look)} pack={pack} size={width} />;
    case "backdrop":
      return (
        <View style={[styles.tile, { width, height }]}>
          <Backdrop pack={pack} still />
        </View>
      );
    default: {
      const unreachable: never = subject;
      return unreachable;
    }
  }
});

/** La marque de laiton de la version gardée. */
function KeptMark({ style }: { style?: StyleProp<ViewStyle> }): React.JSX.Element {
  return (
    <View style={[styles.mark, style]}>
      <Icon name="check" size={14} color={color.ink900} />
    </View>
  );
}

/** Une loupe : le jeu n'en a pas dans ses pictogrammes. */
function Loupe({ tint = color.brass300 }: { tint?: string }): React.JSX.Element {
  return (
    <View style={styles.loupe}>
      <View style={[styles.lens, { borderColor: tint }]} />
      <View style={[styles.handle, { backgroundColor: tint }]} />
    </View>
  );
}

// ---------- États montrés ----------

interface LookBarProps {
  look: GalleryLook;
  switches: readonly LookSwitch[];
  onTurn: (which: LookSwitch) => void;
}

/** Interrupteurs ronds : chaque appui passe à la position suivante, pour toute la page. */
function LookBar({ look, switches, onTurn }: LookBarProps): React.JSX.Element | null {
  if (switches.length === 0) return null;
  const face: Record<LookSwitch, () => ReactNode> = {
    wounded: () => (
      <View style={[styles.face, look.wounded ? styles.faceHurt : styles.faceSound]}>
        <Icon name="heart" color={look.wounded ? color.rust300 : color.verd300} />
      </View>
    ),
    level: () => (
      <View style={[styles.face, look.high && styles.faceHigh]}>
        <Icon name="stat_meneur" color={look.high ? color.brass300 : color.parch500} />
      </View>
    ),
    health: () => (
      <View style={styles.faceBare}>
        <PortraitFrame size={size.touch} health={look.health} level={levelOf(look)} />
      </View>
    ),
    skin: () => <Portrait heroId={SKINNED_HERO} size={size.touch} skin={look.skin} />,
  };
  return (
    <View style={styles.lookBar}>
      {switches.map((which) => {
        const view = switchView(content, look, which);
        return (
          <Pressable
            key={which}
            onPress={() => onTurn(which)}
            accessibilityRole="button"
            accessibilityLabel={view.label}
            accessibilityHint="Montre l'état suivant sur toute la page."
            android_ripple={{ color: color.ripple, borderless: true, radius: 40 }}
            style={styles.look}
            testID={`gallery-look-${which}`}
          >
            {face[which]()}
            <AppText variant="small" color={color.parch300} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              {view.caption}
            </AppText>
            <View style={styles.pips}>
              {Array.from({ length: view.steps }, (_, step) => (
                <View key={step} style={[styles.pip, step === view.step && styles.pipOn]} />
              ))}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------- Les paquets d'un volet ----------

interface PacksPageProps {
  packs: readonly PackDef[];
  art: ArtChoice;
  look: GalleryLook;
  cell: number;
  onAdopt: (pack: PackId) => void;
}

/** Cinq marque-pages, tous composés de même : le troll dans ses ruines, Pierre, un compagnon au cadre abîmé. */
function PackMarks({ packs, art, look, cell, onAdopt }: PacksPageProps): React.JSX.Element {
  const inner = cell - 2 * border.thick;
  const face = inner - 4;
  const scarred = scarredLook(look);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Paquet d'illustrations" style={styles.columns}>
      {packs.map((pack) => {
        const kept = art.pack === pack.id;
        const scene = artOfPack(pack.id).scene(VIGNETTE_SCENE);
        return (
          <Pressable
            key={pack.id}
            onPress={() => onAdopt(pack.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: kept }}
            accessibilityLabel={pack.name}
            accessibilityHint={pack.description}
            style={[styles.packMark, { width: cell }, kept && styles.packMarkOn]}
            testID={`gallery-pack-${pack.id}`}
          >
            <Backdrop pack={pack.id} still />
            <View style={{ width: inner, height: inner * 1.12, overflow: "hidden", justifyContent: "flex-end" }}>
              {scene !== null && <Image source={scene} resizeMode="cover" fadeDuration={0} accessible={false} style={styles.cover} />}
              <FoeArt foeId={VIGNETTE_FOE} size={inner} pack={pack.id} />
            </View>
            <Portrait heroId={SKINNED_HERO} size={face} pack={pack.id} {...portraitState(SKINNED_HERO, look)} style={styles.overlap} />
            <Portrait heroId={COMPANION} size={face} pack={pack.id} {...portraitState(COMPANION, scarred)} />
            <View style={styles.packName}>
              <PackName pack={pack.id} on={kept} cell={cell} />
              <SteamGauge steam={pack.steam} />
            </View>
            {kept && <KeptMark style={styles.packKept} />}
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------- Essai en vrai ----------

interface TrialStageProps {
  foeId: string;
  look: GalleryLook;
  onFoe: () => void;
  onPlay: (success: boolean) => void;
}

const STAGE_BAR = 60;

/** Le mélange choisi, en situation : on touche l'image pour changer d'adversaire, un verdict pour jouer la scène. */
function TrialStage({ foeId, look, onFoe, onPlay }: TrialStageProps): React.JSX.Element {
  const [height, setHeight] = useState(0);
  const drawn = useArt().foe(foeId) !== null;
  const scene = trialMission(content, foeId)?.scene;
  const foeName = content.foes[foeId]?.name ?? "";
  // Tout ce monde se tient au-dessus de la barre du bas, les pieds un peu cachés par elle.
  const room = height - STAGE_BAR;
  const foe = Math.min(room * 0.98, 210);
  const hero = Math.min(room * 0.52, 104);
  const health = look.health;
  const level = levelOf(look);
  return (
    <View style={styles.stage} onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>
      {height > 0 && (
        <>
          <Pressable onPress={onFoe} accessibilityRole="button" accessibilityLabel={`Adversaire\u00A0: ${foeName}`} accessibilityHint="En choisir un autre." style={StyleSheet.absoluteFill} testID="gallery-trial-foe">
            <SceneBanner scene={isSceneName(scene) ? scene : "ruines"} height={height} />
            {drawn ? (
              <FoeArt foeId={foeId} size={foe} style={[styles.standing, { right: space.s8 }]} />
            ) : (
              <View style={[styles.standing, { right: space.s16, bottom: STAGE_BAR + space.s12 }]}>
                <Later width={Math.round(foe * 0.7)} round />
              </View>
            )}
            <HeroCutout heroId={COMPANION} size={hero * 0.86} health={health} level={level} style={[styles.standing, { left: space.s8, bottom: STAGE_BAR + room * 0.16 }]} />
            <HeroCutout heroId={SKINNED_HERO} skin={look.skin} size={hero} health={health} level={level} style={[styles.standing, { left: space.s8 + hero * 0.66, bottom: STAGE_BAR + space.s4 }]} />
          </Pressable>
          <View style={styles.stageBar}>
            <View style={styles.stageTexts}>
              <AppText variant="h3" numberOfLines={1}>
                Essai en vrai
              </AppText>
              <AppText variant="small" color={color.parch300} numberOfLines={1}>
                {foeName}
              </AppText>
            </View>
            {[true, false].map((success) => (
              <Pressable
                key={String(success)}
                onPress={() => onPlay(success)}
                accessibilityRole="button"
                accessibilityLabel={success ? "Jouer la scène, mission réussie" : "Jouer la scène, mission échouée"}
                android_ripple={{ color: color.ripple, borderless: true, radius: 30 }}
                style={[styles.issue, { borderColor: success ? verdict.success : verdict.failure }]}
                testID={success ? "gallery-trial-success" : "gallery-trial-failure"}
              >
                <Icon name={success ? "check" : "close"} size={26} color={success ? verdict.success : verdict.failure} />
              </Pressable>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

/** La scène de fin de mission, en plein écran ; elle rend la main toute seule, ou d'un appui. */
function TrialPlayer({ plan, onDone }: { plan: BattlePlan | null; onDone: () => void }): React.JSX.Element {
  useSheetBack(plan !== null, onDone);
  return (
    <Modal visible={plan !== null} transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={onDone}>
      <View style={styles.theatre}>
        <View style={styles.theatreColumn}>{plan !== null && <BattleScene plan={plan} onDone={onDone} />}</View>
      </View>
    </Modal>
  );
}

interface FoeSheetProps {
  visible: boolean;
  foeId: string;
  onPick: (foeId: string) => void;
  onClose: () => void;
}

function FoeSheet({ visible, foeId, onPick, onClose }: FoeSheetProps): React.JSX.Element {
  const art = useArt();
  return (
    <Sheet visible={visible} onClose={onClose} title="Adversaire" subtitle={content.foes[foeId]?.name} testID="gallery-foes">
      <View accessibilityRole="radiogroup" style={styles.foes}>
        {FOES.map((foe) => (
          <Pressable
            key={foe.id}
            onPress={() => onPick(foe.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: foe.id === foeId }}
            accessibilityLabel={foe.name}
            style={[styles.foe, foe.id === foeId && styles.cellOn]}
          >
            {art.foe(foe.id) === null ? <Later width={60} round /> : <FoeArt foeId={foe.id} size={60} />}
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}

// ---------- Une famille ----------

/** Les noms des paquets, au-dessus de leur colonne. */
function ColumnHeads({ packs, art, cell }: { packs: readonly PackDef[]; art: ArtChoice; cell: number }): React.JSX.Element {
  return (
    <View style={[styles.columns, styles.heads]}>
      {packs.map((pack) => (
        <View key={pack.id} style={[styles.head, { width: cell }]}>
          <PackName pack={pack.id} on={art.pack === pack.id} cell={cell} />
          <SteamGauge steam={pack.steam} />
        </View>
      ))}
    </View>
  );
}

interface SubjectRowProps {
  packs: readonly PackDef[];
  subject: Subject;
  art: ArtChoice;
  look: GalleryLook;
  cell: number;
  onKeep: (key: ArtKey, pack: PackId) => void;
  onZoom: (subject: Subject, pack: PackId) => void;
}

/** Un sujet et ses versions : un appui garde, un appui long (ou la ligne du nom) montre en grand. Gardé dans l'autre volet, son paquet est écrit à côté du nom. */
const SubjectRow = memo(function SubjectRow({ packs, subject, art, look, cell, onKeep, onZoom }: SubjectRowProps): React.JSX.Element {
  const kept = PACKS.find((pack) => isKept(art, subject.key, pack.id))?.id ?? art.pack;
  const here = packs.some((pack) => pack.id === kept);
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => onZoom(subject, here ? kept : (packs[0]?.id ?? kept))}
        accessibilityRole="button"
        accessibilityLabel={`Voir en grand\u00A0: ${subject.name}`}
        android_ripple={{ color: color.ripple }}
        style={styles.rowHead}
      >
        <AppText variant="bodyStrong" numberOfLines={1} style={styles.rowName}>
          {subject.name}
        </AppText>
        {!here && (
          <AppText variant="small" color={color.brass300} numberOfLines={1} maxFontSizeMultiplier={1.15}>
            {packName(kept)}
          </AppText>
        )}
        <Loupe />
      </Pressable>
      <View accessibilityRole="radiogroup" accessibilityLabel={subject.name} style={styles.columns}>
        {packs.map(({ id }) => {
          const drawn = isDrawn(ART_IMAGES, id, subject, look);
          const on = kept === id;
          return (
            <Pressable
              key={id}
              onPress={() => onKeep(subject.key, id)}
              onLongPress={() => onZoom(subject, id)}
              disabled={!drawn}
              accessibilityRole="radio"
              accessibilityState={{ checked: on, disabled: !drawn }}
              accessibilityLabel={versionLabel(subject, id, on, drawn)}
              style={[styles.cell, { width: cell }, on && styles.cellOn]}
            >
              <Version subject={subject} pack={id} look={look} width={cell - 2 * CELL_PAD} />
              {on && <KeptMark style={styles.cellKept} />}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});

// ---------- En grand ----------

interface ZoomSheetProps {
  subject: Subject | null;
  pack: PackId;
  art: ArtChoice;
  look: GalleryLook;
  onPack: (pack: PackId) => void;
  onKeep: (key: ArtKey, pack: PackId) => void;
  onClose: () => void;
}

/** Une version en grand ; on passe au paquet voisin en glissant, ou par les flèches : tous les paquets, sans volets. */
function ZoomSheet({ subject, pack, art, look, onPack, onKeep, onClose }: ZoomSheetProps): React.JSX.Element {
  const { width, height } = useWindowDimensions();
  const { handlers, shift, step } = useSwipe((by) => {
    const to = nextPack(pack, by);
    if (to !== null) onPack(to);
    return to !== null;
  });

  const room = Math.min(width, 520) - 2 * size.screenMargin;
  const wide = subject?.kind === "scene" ? room : subject?.kind === "backdrop" ? Math.min(room, height * 0.23) : Math.min(room, height * 0.42);
  const drawn = subject !== null && isDrawn(ART_IMAGES, pack, subject, look);
  const kept = subject !== null && isKept(art, subject.key, pack);
  return (
    <Sheet
      visible={subject !== null}
      onClose={onClose}
      title={subject?.name ?? ""}
      footer={
        subject !== null && (
          <Button
            label={kept ? "Version gardée" : drawn ? "Garder cette version" : "À venir"}
            icon={kept ? "check" : undefined}
            disabled={kept || !drawn}
            onPress={() => onKeep(subject.key, pack)}
            testID="gallery-zoom-keep"
          />
        )
      }
      testID="gallery-zoom"
    >
      {subject !== null && (
        <>
          <View {...handlers} accessible accessibilityRole="image" accessibilityLabel={versionLabel(subject, pack, kept, drawn)} style={styles.zoom}>
            <Animated.View style={{ transform: [{ translateX: shift }] }}>
              <Version subject={subject} pack={pack} look={look} width={Math.round(wide)} large />
            </Animated.View>
          </View>
          <View style={styles.zoomBar}>
            <IconButton icon="back" onPress={() => step(-1)} disabled={nextPack(pack, -1) === null} accessibilityLabel="Paquet précédent" />
            <View accessible accessibilityLiveRegion="polite" accessibilityLabel={packName(pack)} style={styles.zoomName}>
              <AppText variant="h3" align="center" color={kept ? color.brass300 : color.parch100}>
                {packName(pack)}
              </AppText>
              <View style={styles.pips}>
                {PACKS.map(({ id }) => (
                  <View key={id} style={[styles.pip, id === pack && styles.pipOn]} />
                ))}
              </View>
            </View>
            <IconButton icon="back" onPress={() => step(1)} disabled={nextPack(pack, 1) === null} accessibilityLabel="Paquet suivant" style={styles.flip} />
          </View>
        </>
      )}
    </Sheet>
  );
}

// ---------- Mes choix ----------

/** Partage, ou copie dans un navigateur qui ne sait pas partager. Rend ce qu'il faut annoncer, s'il y a lieu. */
async function shareText(message: string): Promise<string | null> {
  const web = Platform.OS === "web" ? (globalThis as { navigator?: { share?: unknown; clipboard?: { writeText(text: string): Promise<void> } } }).navigator : undefined;
  try {
    if (Platform.OS === "web" && web?.share === undefined) {
      if (web?.clipboard === undefined) return "Copie impossible ici. Le texte se sélectionne à la main.";
      await web.clipboard.writeText(message);
      return "Résumé copié.";
    }
    await Share.share({ message });
    return null;
  } catch (error) {
    // Refermer la fenêtre de partage n'est pas une erreur.
    return (error as { name?: string } | null)?.name === "AbortError" ? null : "Partage impossible. Le texte se sélectionne à la main.";
  }
}

interface ChoicesSheetProps {
  visible: boolean;
  art: ArtChoice;
  look: GalleryLook;
  before: ArtChoice;
  onRestore: () => void;
  onClose: () => void;
}

function ChoicesSheet({ visible, art, look, before, onRestore, onClose }: ChoicesSheetProps): React.JSX.Element {
  const [answer, setAnswer] = useState<string | null>(null);
  const summary = choicesSummary(content, art);
  const picks = pickViews(content, art);
  const close = (): void => {
    setAnswer(null);
    onClose();
  };
  return (
    <Sheet
      visible={visible}
      onClose={close}
      title="Mes choix"
      footer={
        <>
          <Button
            label="Partager"
            onPress={() => {
              playSound("tap");
              void shareText(summary).then(setAnswer);
            }}
            testID="gallery-share"
          />
          <Button label="Tout remettre comme avant" variant="secondary" disabled={!hasChanged(before, art)} onPress={onRestore} testID="gallery-restore" />
        </>
      }
      testID="gallery-choices"
    >
      {picks.length > 0 && (
        <View style={styles.picks}>
          {picks.map(({ subject, pack }) => (
            <Version key={subject.key} subject={subject} pack={pack} look={look} width={subject.kind === "backdrop" ? 26 : 52} />
          ))}
        </View>
      )}
      <AppText selectable>{summary}</AppText>
      {answer !== null && (
        <AppText variant="caption" color={color.verd300} accessibilityLiveRegion="polite">
          {answer}
        </AppText>
      )}
    </Sheet>
  );
}

// ---------- Barre des pages ----------

const TAB = 40;
const firstOf = (id: PageId): Subject | undefined => {
  const page = GALLERY_PAGES.find((candidate) => candidate.id === id);
  return FAMILIES.find((family) => family.id === page?.families[0])?.subjects[0];
};
const VETERAN = firstOf("veterans");
const TROOP = firstOf("bataillons");

/** Chaque page a pour bouton une image de sa famille, dans le mélange choisi. */
function TabFace({ id }: { id: PageId }): React.JSX.Element {
  const art = useArt();
  switch (id) {
    case "paquets":
      return (
        <View style={styles.fan}>
          {[color.verd500, color.copper500, color.brass500].map((tint, i) => (
            <View key={tint} style={[styles.fanCard, { backgroundColor: tint, transform: [{ rotate: `${(i - 1) * 24}deg` }, { translateX: (i - 1) * 7 }] }]} />
          ))}
        </View>
      );
    case "heros":
      return <Portrait heroId={SKINNED_HERO} size={TAB} />;
    case "veterans":
      return VETERAN?.kind === "hero" ? <Portrait heroId={VETERAN.heroId} initial={VETERAN.name} size={TAB} /> : <Icon name="heroes" />;
    case "bataillons":
      return TROOP?.kind === "troop" ? <TroopPortrait typeId={TROOP.typeId} size={TAB} /> : <Icon name="troop" />;
    case "adversaires":
      return <FoeArt foeId={VIGNETTE_FOE} size={TAB} />;
    case "decors": {
      const scene = art.scene(VIGNETTE_SCENE);
      return scene === null ? <Icon name="pin" /> : <Image source={scene} resizeMode="cover" fadeDuration={0} accessible={false} style={styles.tabScene} />;
    }
    case "cadre_fond":
      return (
        <View style={{ width: TAB, height: TAB }}>
          <View style={[styles.hole, styles.tabSky]}>
            <Backdrop still />
          </View>
          <PortraitFrame size={TAB} health="grave" level={levelOf({ ...PLAIN_LOOK, high: true })} />
        </View>
      );
    default: {
      const unreachable: never = id;
      return unreachable;
    }
  }
}

const PageBar = memo(function PageBar({ page, onSelect }: { page: PageId; onSelect: (page: PageId) => void }): React.JSX.Element {
  const insets = useSafeAreaInsets();
  return (
    <View accessibilityRole="tablist" style={[styles.bar, { paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right }]}>
      {GALLERY_PAGES.map(({ id, name }) => (
        <Pressable
          key={id}
          onPress={() => onSelect(id)}
          accessibilityRole="tab"
          accessibilityLabel={id === "paquets" ? "Tous les paquets" : name}
          accessibilityState={{ selected: page === id }}
          android_ripple={{ color: color.ripple, borderless: true, radius: size.tabBar / 2 }}
          style={styles.tab}
          testID={`gallery-page-${id}`}
        >
          {page === id && <View style={styles.tooth} />}
          <View style={page !== id && styles.tabOff}>
            <TabFace id={id} />
          </View>
        </Pressable>
      ))}
    </View>
  );
});

// ---------- Écran ----------

export function GalleryScreen(): React.JSX.Element {
  const { pop } = useNavActions();
  const toast = useToast();
  const { art } = usePrefs();
  const { cell } = useColumn();
  /** Les choix tels qu'ils étaient en entrant. */
  const [before] = useState<ArtChoice>(() => getPrefs().art);
  const [pageId, setPageId] = useState<PageId>("paquets");
  const [look, setLook] = useState<GalleryLook>(PLAIN_LOOK);
  const [zoom, setZoom] = useState<{ subject: Subject; pack: PackId } | null>(null);
  const [choicesOpen, setChoicesOpen] = useState(false);
  const [foeId, setFoeId] = useState(VIGNETTE_FOE);
  const [foesOpen, setFoesOpen] = useState(false);
  const [plan, setPlan] = useState<BattlePlan | null>(null);
  const reduceMotion = useReduceMotion();
  // On arrive sur le volet du paquet choisi ; il reste le même d'une page à l'autre.
  const [setIndex, setSetIndex] = useState(() => setOf(art.pack));
  const { packs } = PACK_SETS[setIndex];
  const swipe = useSwipe((by) => {
    const there = PACK_SETS[setIndex + by] !== undefined;
    if (there) setSetIndex(setIndex + by);
    return there;
  });

  const page: GalleryPage = GALLERY_PAGES.find((candidate) => candidate.id === pageId) ?? GALLERY_PAGES[0];
  const subjects = useMemo(() => page.families.flatMap((id) => FAMILIES.find((family) => family.id === id)?.subjects ?? []), [page]);
  const picks = pickViews(content, art).length;

  const restore = useCallback((choice: ArtChoice) => restoreArt(choice, setArtPack, setArtPick), []);

  const adopt = (pack: PackId): void => {
    if (art.pack === pack && picks === 0) return;
    playSound("decision");
    const previous = art;
    setArtPack(pack);
    // Un appui efface un mélange patiemment choisi : il doit pouvoir se reprendre.
    toast.show(adoptedText(pack, picks), picks > 0 ? { actionLabel: "Annuler", onAction: () => restore(previous) } : undefined);
  };
  const keep = useCallback((key: ArtKey, pack: PackId): void => {
    playSound("place");
    setArtPick(key, pack);
  }, []);
  const openZoom = useCallback((subject: Subject, pack: PackId): void => {
    playSound("sheet_open");
    setZoom({ subject, pack });
  }, []);
  const turn = (which: LookSwitch): void => {
    playSound("tap");
    setLook((current) => turnSwitch(current, which));
  };
  const selectPage = useCallback((id: PageId): void => {
    playSound("tap");
    setPageId(id);
  }, []);

  const play = (success: boolean): void => {
    playSound("tap");
    if (reduceMotion) {
      toast.show("Ton téléphone demande moins d'animations\u00A0: la scène ne se joue pas.");
      return;
    }
    const trial = playTrial(content, foeId, success, look, COMPANION, Date.now());
    setPlan(trial === null ? null : battlePlan(content, trial.state, trial.result));
  };

  return (
    <ScreenFrame
      scroll={false}
      padded={false}
      header={
        <AppHeader
          title={page.name}
          onBack={pop}
          right={
            <View>
              <IconButton
                icon="scroll"
                onPress={() => {
                  playSound("sheet_open");
                  setChoicesOpen(true);
                }}
                accessibilityLabel={picks === 0 ? "Mes choix" : `Mes choix, ${picks} ${picks === 1 ? "exception" : "exceptions"}`}
                testID="gallery-choices-open"
              />
              {picks > 0 && (
                <View style={styles.count}>
                  <AppText variant="smallStrong" color={color.ink900} maxFontSizeMultiplier={1} style={styles.countText}>
                    {String(picks)}
                  </AppText>
                </View>
              )}
            </View>
          }
        />
      }
      bottomBar={<PageBar page={pageId} onSelect={selectPage} />}
      contentStyle={styles.page}
      testID="gallery"
    >
      <LookBar look={look} switches={page.switches} onTurn={turn} />
      <SetBar index={setIndex} onSelect={(index) => index !== setIndex && swipe.step(index > setIndex ? 1 : -1)} />
      <Animated.View {...swipe.handlers} style={[styles.swiped, { transform: [{ translateX: swipe.shift }] }]}>
        {pageId === "paquets" ? (
          <View style={styles.packs}>
            <PackMarks packs={packs} art={art} look={look} cell={cell} onAdopt={adopt} />
            <TrialStage
              foeId={foeId}
              look={look}
              onFoe={() => {
                playSound("sheet_open");
                setFoesOpen(true);
              }}
              onPlay={play}
            />
          </View>
        ) : (
          <>
            <ColumnHeads packs={packs} art={art} cell={cell} />
            <FlatList
              key={pageId}
              data={subjects}
              keyExtractor={(subject) => subject.id}
              renderItem={({ item }) => <SubjectRow packs={packs} subject={item} art={art} look={look} cell={cell} onKeep={keep} onZoom={openZoom} />}
              initialNumToRender={5}
              maxToRenderPerBatch={2}
              windowSize={3}
              removeClippedSubviews={Platform.OS === "android"}
              showsVerticalScrollIndicator={false}
              style={styles.list}
              contentContainerStyle={styles.listContent}
            />
          </>
        )}
      </Animated.View>
      <ZoomSheet
        subject={zoom?.subject ?? null}
        pack={zoom?.pack ?? art.pack}
        art={art}
        look={look}
        onPack={(pack) => setZoom((current) => (current === null ? null : { ...current, pack }))}
        onKeep={keep}
        onClose={() => setZoom(null)}
      />
      <ChoicesSheet
        visible={choicesOpen}
        art={art}
        look={look}
        before={before}
        onRestore={() => {
          playSound("remove");
          restore(before);
        }}
        onClose={() => setChoicesOpen(false)}
      />
      <FoeSheet
        visible={foesOpen}
        foeId={foeId}
        onPick={(id) => {
          playSound("place");
          setFoeId(id);
          setFoesOpen(false);
        }}
        onClose={() => setFoesOpen(false)}
      />
      <TrialPlayer plan={plan} onDone={() => setPlan(null)} />
    </ScreenFrame>
  );
}

const LENS = 14;

const styles = StyleSheet.create({
  page: { paddingHorizontal: MARGIN },
  swiped: { flex: 1 },
  sets: { flexDirection: "row", marginTop: space.s8, borderBottomWidth: border.thin, borderBottomColor: color.ink600 },
  set: { flex: 1, minHeight: size.touch, alignItems: "center", justifyContent: "center", borderBottomWidth: border.thick, borderBottomColor: color.transparent },
  setOn: { borderBottomColor: color.brass500 },
  gauge: { flexDirection: "row", justifyContent: "center", gap: 3, marginTop: 2 },
  notch: { width: 6, height: 6, borderRadius: 3, backgroundColor: color.ink600 },
  notchOn: { backgroundColor: color.copper500 },
  list: { flex: 1 },
  listContent: { paddingBottom: space.s24 },
  packs: { flex: 1, paddingTop: space.s8, paddingBottom: space.s8, gap: space.s8 },
  columns: { flexDirection: "row", justifyContent: "space-between" },

  // Une version
  later: { alignItems: "center", justifyContent: "center", borderWidth: border.thin, borderStyle: "dashed", borderColor: color.parch500, backgroundColor: color.ink700 },
  tile: { overflow: "hidden", borderRadius: radius.tile, backgroundColor: color.ink800 },
  hole: { position: "absolute", overflow: "hidden", backgroundColor: color.ink700 },
  ground: { position: "absolute", backgroundColor: color.ink700 },
  mark: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: color.brass500, borderWidth: border.medium, borderColor: color.ink900 },

  // États
  lookBar: { flexDirection: "row", justifyContent: "center", paddingTop: space.s12 },
  look: { flex: 1, maxWidth: 120, alignItems: "center", gap: space.s4 },
  face: { width: size.touch, height: size.touch, borderRadius: size.touch / 2, borderWidth: border.thick, borderColor: color.ink600, backgroundColor: color.ink800, alignItems: "center", justifyContent: "center" },
  faceBare: { width: size.touch, height: size.touch },
  faceSound: { borderColor: color.verd500, backgroundColor: color.tintVerd },
  faceHurt: { borderColor: color.rust500, backgroundColor: color.tintRust },
  faceHigh: { borderColor: color.brass500, backgroundColor: color.tintBrass },
  pips: { flexDirection: "row", justifyContent: "center", gap: space.s4 },
  pip: { width: 5, height: 5, borderRadius: 3, backgroundColor: color.ink600 },
  pipOn: { backgroundColor: color.brass500 },

  // Les paquets
  packMark: { alignItems: "center", overflow: "hidden", borderRadius: radius.card, borderWidth: border.thick, borderColor: color.ink600 },
  packMarkOn: { borderColor: color.brass500 },
  packKept: { position: "absolute", top: 2, right: 2 },
  packName: { alignSelf: "stretch", minHeight: 40, justifyContent: "center", paddingBottom: space.s4, marginTop: space.s4, backgroundColor: color.bar },
  cover: { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" },
  overlap: { marginTop: -space.s8 },

  // Essai en vrai
  stage: { flex: 1, minHeight: 150, overflow: "hidden", borderRadius: radius.plate, borderWidth: border.medium, borderColor: color.brass700, backgroundColor: color.ink900 },
  stageBar: { position: "absolute", left: 0, right: 0, bottom: 0, height: STAGE_BAR, paddingLeft: space.s12, paddingRight: space.s8, flexDirection: "row", alignItems: "center", gap: space.s12, backgroundColor: color.bar },
  stageTexts: { flex: 1 },
  standing: { position: "absolute", bottom: STAGE_BAR - space.s4 },
  issue: { width: size.touch, height: size.touch, borderRadius: size.touch / 2, borderWidth: border.thick, alignItems: "center", justifyContent: "center", backgroundColor: color.ink950 },
  theatre: { flex: 1, alignItems: "center", backgroundColor: color.ink950 },
  theatreColumn: { flex: 1, width: "100%", maxWidth: Platform.OS === "web" ? 520 : undefined, backgroundColor: color.ink900 },
  foes: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: space.s8 },
  foe: { padding: space.s4, borderRadius: radius.card, borderWidth: border.medium, borderColor: color.transparent },

  // Une famille
  heads: { paddingTop: space.s12, paddingBottom: space.s4 },
  head: { minHeight: 32, justifyContent: "center" },
  row: { marginBottom: space.s4 },
  rowHead: { minHeight: 44, paddingHorizontal: space.s4, flexDirection: "row", alignItems: "center", gap: space.s8 },
  rowName: { flex: 1 },
  cell: { alignItems: "center", padding: CELL_PAD - border.medium, borderWidth: border.medium, borderRadius: radius.card, borderColor: color.transparent },
  cellOn: { borderColor: color.brass500, backgroundColor: color.tintBrass },
  cellKept: { position: "absolute", right: -2, bottom: -2 },
  loupe: { width: 24, height: 24 },
  lens: { position: "absolute", left: 3, top: 3, width: LENS, height: LENS, borderRadius: LENS / 2, borderWidth: border.thick },
  handle: { position: "absolute", left: 14, top: 17, width: 8, height: 2.5, borderRadius: 2, transform: [{ rotate: "45deg" }] },

  // En grand
  zoom: { alignItems: "center", overflow: "hidden" },
  zoomBar: { flexDirection: "row", alignItems: "center" },
  zoomName: { flex: 1, gap: space.s8 },
  flip: { transform: [{ scaleX: -1 }] },

  // Mes choix
  picks: { flexDirection: "row", flexWrap: "wrap", gap: space.s8, alignItems: "center" },
  count: { position: "absolute", top: 2, right: 2, minWidth: 20, height: 20, paddingHorizontal: 4, borderRadius: 10, alignItems: "center", justifyContent: "center", backgroundColor: color.brass500, pointerEvents: "none" },
  countText: { includeFontPadding: false },

  // Barre des pages
  bar: { flexDirection: "row", backgroundColor: color.bar, borderTopWidth: border.thin, borderTopColor: color.brass700 },
  tab: { flex: 1, minHeight: size.tabBar, alignItems: "center", justifyContent: "center" },
  tabOff: { opacity: 0.62 },
  tabScene: { width: TAB, height: TAB, borderRadius: TAB / 2 },
  tabSky: { left: TAB * 0.08, top: TAB * 0.08, width: TAB * 0.84, height: TAB * 0.84, borderRadius: TAB / 2 },
  tooth: {
    position: "absolute",
    top: 0,
    width: 30,
    height: 0,
    borderTopWidth: 6,
    borderTopColor: color.brass500,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderLeftColor: color.transparent,
    borderRightColor: color.transparent,
  },
  fan: { width: TAB, height: TAB, alignItems: "center", justifyContent: "center" },
  fanCard: { position: "absolute", width: 17, height: 27, borderRadius: 4, borderWidth: border.thin, borderColor: color.ink950 },
});
