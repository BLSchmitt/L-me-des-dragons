// Résultat d'une mission. Le résultat affiché est celui renvoyé par `collectMission` (paramètre de
// route) : les récompenses sont DÉJÀ créditées, l'écran ne recalcule rien. Il ne lit le contenu que pour
// les noms, et l'état que pour savoir si la mission peut être retentée et si un objet gagné est équipé.
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

import {
  AppText,
  Badge,
  Button,
  Card,
  HeroAvatar,
  Icon,
  ProgressBar,
  ScreenFrame,
  SectionHeader,
  StatRow,
  TextButton,
  useReduceMotion,
} from "../components";
import { content } from "../data";
import { arcOf, findOption, isMaxLevel, lookup, splitParagraphs, xpForLevel } from "../game/engine";
import type { ChronicleDef, GameState, ItemId, MissionDef, MissionResult } from "../game/engine";
import { useNav } from "../nav";
import type { Route } from "../nav";
import { equip, useGame } from "../state/store";
import { border, color, motion, space } from "../theme";
import { SLOT_LABELS, missionOverline, piecesLabel, resultOffersRetry } from "./shared";

const NBSP = "\u00A0";

/** Taille des pictogrammes de ligne (celle des lignes `StatRow` du kit). */
const ROW_ICON = 20;

/** « contrat « Le troll des ruines » », ou « chapitre 3 — Titre » pour une mission d'histoire. */
function unlockedMissionLabel(mission: MissionDef): string {
  if (mission.kind === "contrat") return `contrat «${NBSP}${mission.name}${NBSP}»`;
  const arc = arcOf(content, mission.id);
  if (arc === undefined) return `«${NBSP}${mission.name}${NBSP}»`;
  return `chapitre${NBSP}${arc.missionIds.indexOf(mission.id) + 1} — ${mission.name}`;
}

// ---------------------------------------------------------------------------------------------------
// Expérience : barre animée de l'état d'avant vers l'état d'après (valeurs fournies par le moteur)
// ---------------------------------------------------------------------------------------------------

type XpPhase = "before" | "filling" | "emptied" | "after";

const XP_START_DELAY_MS = 350;
const XP_HOLD_MS = 250;

function ratio(xp: number, needed: number): number {
  return needed > 0 ? Math.min(1, Math.max(0, xp / needed)) : 0;
}

function XpGain({ result, heroName }: { result: MissionResult; heroName: string }): React.JSX.Element {
  const reduceMotion = useReduceMotion();
  const maxedBefore = isMaxLevel(content, result.levelBefore);
  const maxedAfter = isMaxLevel(content, result.levelAfter);
  const leveled = result.levelAfter > result.levelBefore;
  const [phase, setPhase] = useState<XpPhase>(maxedBefore ? "after" : "before");
  const finished = useRef(maxedBefore);

  useEffect(() => {
    if (finished.current) return undefined;
    const finish = (): void => {
      finished.current = true;
      setPhase("after");
    };
    if (reduceMotion) {
      finish();
      return undefined;
    }
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (leveled) {
      // Montée de niveau : remplir, annoncer, vider d'un coup, puis remplir jusqu'à la nouvelle valeur.
      const emptiedAt = XP_START_DELAY_MS + motion.progressValueMs + XP_HOLD_MS;
      timers.push(setTimeout(() => setPhase("filling"), XP_START_DELAY_MS));
      timers.push(setTimeout(() => setPhase("emptied"), emptiedAt));
      timers.push(setTimeout(finish, emptiedAt + XP_HOLD_MS));
    } else {
      timers.push(setTimeout(finish, XP_START_DELAY_MS));
    }
    return () => timers.forEach(clearTimeout);
  }, [leveled, reduceMotion]);

  const neededBefore = xpForLevel(content, result.levelBefore);
  const neededAfter = xpForLevel(content, result.levelAfter);
  const showAfter = phase === "emptied" || phase === "after";
  const barValue =
    phase === "before"
      ? ratio(result.xpBefore, neededBefore)
      : phase === "filling"
        ? 1
        : phase === "emptied"
          ? 0
          : maxedAfter
            ? 1
            : ratio(result.xpAfter, neededAfter);

  const level = showAfter ? result.levelAfter : result.levelBefore;
  const maxed = showAfter ? maxedAfter : maxedBefore;
  const progressText = maxed
    ? "Niveau maximum"
    : showAfter
      ? `${result.xpAfter} / ${neededAfter}${NBSP}XP`
      : `${result.xpBefore} / ${neededBefore}${NBSP}XP`;
  const levelUpText = `${heroName} passe au niveau${NBSP}${result.levelAfter}${NBSP}!`;

  // Lu d'un bloc, avec l'état FINAL (le lecteur d'écran n'a pas à suivre l'animation).
  const spoken = [
    maxedBefore ? `Expérience${NBSP}: niveau maximum` : `Expérience${NBSP}: +${result.xpGained}${NBSP}XP`,
    maxedAfter
      ? `Niveau${NBSP}${result.levelAfter}, niveau maximum`
      : `Niveau${NBSP}${result.levelAfter}, ${result.xpAfter} sur ${neededAfter}${NBSP}XP`,
  ];
  // La phrase de montée de niveau finit déjà par « ! » : pas de point final après elle.
  const spokenLabel = leveled ? `${spoken.join(". ")}. ${levelUpText}` : `${spoken.join(". ")}.`;

  return (
    <View accessible accessibilityLabel={spokenLabel} style={styles.xp}>
      <StatRow
        label="Expérience"
        value={maxedBefore ? "Niveau maximum" : `+${result.xpGained}${NBSP}XP`}
        valueStyle={maxedBefore ? "strong" : "stat"}
        icon="xp"
        iconColor={color.verd300}
      />
      <ProgressBar tone="xp" value={barValue} animated={phase !== "emptied"} testID="result-xp-bar" />
      <View style={styles.xpLegend}>
        <AppText variant="caption" color={color.parch300}>
          {`Niveau${NBSP}${level}`}
        </AppText>
        <AppText variant="caption" color={color.parch300} style={styles.tabular}>
          {progressText}
        </AppText>
      </View>
      {leveled && showAfter && (
        <AppText variant="bodyStrong" color={color.brass300} testID="result-level-up">
          {levelUpText}
        </AppText>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Objet gagné
// ---------------------------------------------------------------------------------------------------

function GainedItem({ itemId, heroId, state }: { itemId: ItemId; heroId: string; state: GameState }): React.JSX.Element | null {
  const item = lookup(content.items, itemId);
  if (item === undefined) return null;
  const hero = lookup(state.heroes, heroId);
  const equipped = hero?.equipped[item.slot] === itemId;
  const canEquip = hero !== undefined && hero.inventory.includes(itemId);
  const detail = `${SLOT_LABELS[item.slot]} · +${item.powerBonus}${NBSP}Puissance`;
  return (
    <View style={[styles.item, styles.divider]}>
      <Icon name={item.slot} size={ROW_ICON} color={color.parch300} />
      <View accessible accessibilityLabel={`Objet gagné${NBSP}: ${item.name}, ${detail}`} style={styles.fill}>
        <AppText variant="bodyStrong">{item.name}</AppText>
        <AppText variant="caption" color={color.parch300}>
          {detail}
        </AppText>
      </View>
      {canEquip && (
        <TextButton
          label={equipped ? "Équipé" : "Équiper"}
          onPress={() => {
            equip(heroId, itemId);
          }}
          disabled={equipped}
          accessibilityLabel={equipped ? `${item.name}, équipé` : `Équiper ${item.name}`}
          testID={`result-equip-${itemId}`}
        />
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Écran
// ---------------------------------------------------------------------------------------------------

export interface ResultScreenProps {
  /** Paramètre de route : le résultat rendu par `collectMission`. */
  result: MissionResult;
  /** Paramètre de route informatif (écran d'où la collecte a été lancée) ; « Continuer » dépile de toute façon. */
  fromRoute?: Route;
}

export function ResultScreen({ result }: ResultScreenProps): React.JSX.Element {
  const state = useGame();
  const { nav, pop, replace } = useNav();
  /** Vrai dès que l'écran se ferme : un double appui sur « Continuer » ne dépile pas deux écrans. */
  const leaving = useRef(false);

  const mission = lookup(content.missions, result.missionId);
  const heroName = lookup(content.heroes, result.heroId)?.name ?? "Ton héros";
  const missionName = mission?.name ?? "Mission";
  const option = mission !== undefined ? findOption(mission, result.optionId) : undefined;
  const overline = missionOverline(content, result.missionId);
  const paragraphs = result.text !== null ? splitParagraphs(result.text) : [];
  const outcomeLabel = result.success ? "Succès" : "Échec";

  // Pied (ux_ui §2.8) : « Continuer » seul, sauf pour un CHAPITRE échoué que le moteur dit de nouveau
  // lançable : « Réessayer » (principal) et « Plus tard ». Un contrat échoué n'a que « Continuer ».
  const canRetry = resultOffersRetry(content, state, result);
  const close = (): void => {
    if (leaving.current) return;
    leaving.current = true;
    pop();
  };
  const retry = (): void => {
    if (leaving.current) return;
    leaving.current = true;
    const below = nav.stack.length >= 2 ? nav.stack[nav.stack.length - 2] : null;
    // Le détail de cette mission est déjà juste dessous (collecte faite depuis lui) : on y retourne.
    if (below !== null && below.name === "missionDetail" && below.missionId === result.missionId) pop();
    else replace({ name: "missionDetail", missionId: result.missionId });
  };

  const unlockedMissions = result.unlocked.missionIds
    .map((id) => lookup(content.missions, id))
    .filter((def): def is MissionDef => def !== undefined);
  const unlockedChronicles = result.unlocked.chronicleIds
    .map((id) => lookup(content.chronicles, id))
    .filter((def): def is ChronicleDef => def !== undefined);
  const duplicate = lookup(content.items, result.duplicateItem);

  const plateSpoken = [outcomeLabel, overline, missionName, `${heroName} est de retour`];
  if (option !== undefined) plateSpoken.push(`Ton choix${NBSP}: ${option.label}`);

  return (
    <ScreenFrame
      footer={
        <>
          {canRetry ? (
            <>
              <Button label="Réessayer" size="lg" onPress={retry} testID="result-retry" />
              <Button label="Plus tard" variant="secondary" onPress={close} testID="result-continue" />
            </>
          ) : (
            <Button label="Continuer" size="lg" onPress={close} testID="result-continue" />
          )}
        </>
      }
      testID="result-screen"
    >
      <Card variant="plate" accessibilityLabel={`${plateSpoken.join(". ")}.`} style={styles.plate}>
        <Badge label={outcomeLabel} tone={result.success ? "verd" : "rust"} variant="solid" />
        <View style={styles.plateRow}>
          <HeroAvatar heroId={result.heroId} name={heroName} size={56} decorative />
          <View style={styles.fill}>
            <AppText variant="overline" color={color.parch300}>
              {overline}
            </AppText>
            <AppText variant="h2">{missionName}</AppText>
          </View>
        </View>
        <AppText variant="body">{`${heroName} est de retour.`}</AppText>
        {option !== undefined && (
          <AppText variant="caption" color={color.parch300}>
            {`Ton choix${NBSP}: ${option.label}`}
          </AppText>
        )}
      </Card>

      {paragraphs.length > 0 && (
        <View style={styles.story}>
          {paragraphs.map((paragraph, index) => (
            <AppText
              key={index}
              variant="reading"
              align={mission?.kind === "histoire" ? "left" : "center"}
              style={mission?.kind === "histoire" ? undefined : styles.italic}
            >
              {paragraph}
            </AppText>
          ))}
        </View>
      )}

      <SectionHeader title="Récompenses" />
      <Card>
        <XpGain result={result} heroName={heroName} />
        {result.success && result.goldGained > 0 && (
          <StatRow
            label="Or"
            value={`+${result.goldGained}`}
            icon="coin"
            iconColor={color.brass300}
            divider
            accessibilityLabel={`Or${NBSP}: ${piecesLabel(result.goldGained)}`}
          />
        )}
        {result.itemsGained.map((itemId) => (
          <GainedItem key={itemId} itemId={itemId} heroId={result.heroId} state={state} />
        ))}
        {duplicate !== undefined && (
          <AppText variant="caption" color={color.parch300} style={[styles.note, styles.divider]}>
            {`${duplicate.name}${NBSP}: déjà obtenu.`}
          </AppText>
        )}
        {!result.success && (
          <AppText variant="caption" color={color.parch300} style={[styles.note, styles.divider]}>
            {`Mission échouée${NBSP}: ni or ni objet cette fois.`}
          </AppText>
        )}
      </Card>

      {(unlockedMissions.length > 0 || unlockedChronicles.length > 0) && (
        <>
          <SectionHeader title="Débloqué" />
          <Card>
            <View style={styles.unlocked}>
              {unlockedMissions.map((def) => (
                <View key={`mission:${def.id}`} style={styles.unlockedRow}>
                  <Icon name={def.kind === "histoire" ? "story" : "missions"} size={ROW_ICON} color={color.copper300} />
                  <AppText variant="body" style={styles.fill}>
                    {`Débloqué${NBSP}: ${unlockedMissionLabel(def)}`}
                  </AppText>
                </View>
              ))}
              {unlockedChronicles.map((def) => (
                <View key={`chronicle:${def.id}`} style={styles.unlockedRow}>
                  <Icon name="story" size={ROW_ICON} color={color.copper300} />
                  <AppText variant="body" style={styles.fill}>
                    {`Nouvelle chronique${NBSP}: ${def.title}`}
                  </AppText>
                </View>
              ))}
            </View>
          </Card>
        </>
      )}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tabular: { fontVariant: ["tabular-nums"] },
  italic: { fontStyle: "italic" },
  plate: { marginTop: space.s16, gap: space.s12 },
  plateRow: { flexDirection: "row", alignItems: "center", gap: space.s12 },
  story: { marginTop: space.s24, paddingHorizontal: space.s8, gap: space.s12 },
  xp: { gap: space.s8, paddingBottom: space.s8 },
  xpLegend: { flexDirection: "row", justifyContent: "space-between", gap: space.s8 },
  divider: { borderTopWidth: border.thin, borderTopColor: color.ink600 },
  item: { flexDirection: "row", alignItems: "center", gap: space.s12, paddingVertical: space.s8 },
  note: { paddingTop: space.s12, marginTop: space.s4 },
  unlocked: { gap: space.s12 },
  unlockedRow: { flexDirection: "row", alignItems: "center", gap: space.s12 },
});
