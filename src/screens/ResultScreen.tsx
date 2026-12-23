// Résultat d'une mission. Le résultat affiché est celui renvoyé par `collectMission` (paramètre de
// route) : les récompenses sont DÉJÀ créditées, l'écran ne recalcule rien. Il ne lit le contenu que pour
// les noms, et l'état que pour savoir si la mission peut être retentée et si un objet gagné est équipé.
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

import type { IconName } from "../components";
import {
  AppText,
  Badge,
  Button,
  Card,
  HeroAvatar,
  HpBar,
  Icon,
  ProgressBar,
  ScreenFrame,
  SectionHeader,
  StatRow,
  TextButton,
  Token,
  useReduceMotion,
} from "../components";
import { content } from "../data";
import { findOption, heroMaxHp, isMaxLevel, lookup, splitParagraphs, xpForLevel } from "../game/engine";
import type { GameState, ItemId, MissionResult } from "../game/engine";
import { useNav } from "../nav";
import type { Route } from "../nav";
import { equip, useGame } from "../state/store";
import { border, color, motion, space } from "../theme";
import { duplicateItemLine, gainedItemView, missionOverline, piecesLabel, resultOffersRetry, unlockLines } from "./shared";
import type { UnlockLineKind } from "./shared";
import { emblemOf, hasTeamReport, partyLabel, troopReportLine } from "./teamView";

const NBSP = "\u00A0";

/** Taille des pictogrammes de ligne (celle des lignes `StatRow` du kit). */
const ROW_ICON = 20;

/** Pictogramme d'une ligne « Débloqué » : livre pour un chapitre ou une chronique, fanion pour un contrat. */
const UNLOCK_ICON: Record<UnlockLineKind, IconName> = { chapter: "story", chronicle: "story", contract: "missions" };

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

  // Un seul élément lu : le bloc porte le libellé complet, et son contenu (ligne « Expérience » et barre,
  // eux-mêmes accessibles ailleurs) est retiré de l'arbre d'accessibilité pour ne pas être lu une seconde fois.
  return (
    <View accessible accessibilityLabel={spokenLabel} testID="result-xp">
      <View importantForAccessibility="no-hide-descendants" style={styles.xp}>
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
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Objet gagné
// ---------------------------------------------------------------------------------------------------

function GainedItem({ itemId, heroId, state }: { itemId: ItemId; heroId: string; state: GameState }): React.JSX.Element | null {
  const view = gainedItemView(content, state, heroId, itemId);
  if (view === null) return null;
  return (
    <View style={[styles.item, styles.divider]} testID={`result-item-${itemId}`}>
      <Icon name={view.slot} size={ROW_ICON} color={color.parch300} />
      <View accessible accessibilityLabel={view.spoken} style={styles.fill}>
        <AppText variant="bodyStrong">{view.name}</AppText>
        <AppText variant="caption" color={color.parch300}>
          {view.detail}
        </AppText>
      </View>
      {view.canEquip && (
        <TextButton
          label={view.buttonLabel}
          onPress={() => {
            equip(heroId, itemId);
          }}
          disabled={view.equipped}
          accessibilityLabel={view.buttonSpoken}
          testID={`result-equip-${itemId}`}
        />
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// Bilan de l'équipe : une ligne par héros, une par bataillon, les consommables utilisés
// ---------------------------------------------------------------------------------------------------

const REPORT_TOKEN = 40;

function TeamReport({ result }: { result: MissionResult }): React.JSX.Element {
  const used = result.consumableIds.flatMap((id) => lookup(content.consumables, id)?.name ?? []);
  return (
    <Card testID="result-team">
      {result.heroes.map((hero, index) => {
        const name = lookup(content.heroes, hero.heroId)?.name ?? "Un héros";
        const maxHp = heroMaxHp(content, hero.heroId);
        const line = [`+${hero.xpGained}${NBSP}XP`];
        if (hero.leveledUp) line.push(`niveau${NBSP}${hero.levelAfter}${NBSP}!`);
        line.push(hero.hpLost > 0 ? `−${hero.hpLost} points de vie` : "indemne");
        return (
          <View key={hero.heroId} style={[styles.member, index > 0 && styles.divider]}>
            <HeroAvatar heroId={hero.heroId} name={name} size={REPORT_TOKEN} decorative />
            <View style={styles.fill}>
              <AppText variant="bodyStrong">{name}</AppText>
              <AppText variant="caption" color={hero.hpLost > 0 ? color.rust300 : color.parch300}>
                {line.join(" · ")}
              </AppText>
              <HpBar value={hero.hpAfter} max={maxHp} showValue accessibilityLabel={`Points de vie, ${name}`} style={styles.memberHp} />
            </View>
          </View>
        );
      })}
      {result.troops.map((troop) => {
        const type = lookup(content.troopTypes, troop.typeId);
        const name = type?.name ?? "Bataillon";
        const line = [`+${troop.xpGained}${NBSP}XP`];
        if (troop.levelAfter > troop.levelBefore && !troop.disbanded) line.push(`niveau${NBSP}${troop.levelAfter}${NBSP}!`);
        line.push(troopReportLine(content, troop));
        return (
          <View key={troop.troopId} style={[styles.member, styles.divider]}>
            <Token
              emblem={emblemOf({ family: "troop", id: troop.typeId })}
              tone={color.copper300}
              size={REPORT_TOKEN}
              dimmed={troop.disbanded}
            />
            <View style={styles.fill}>
              <AppText variant="bodyStrong">{name}</AppText>
              <AppText variant="caption" color={troop.losses > 0 ? color.rust300 : color.parch300}>
                {line.join(" · ")}
              </AppText>
              <HpBar
                value={troop.countAfter}
                max={type?.size ?? troop.countBefore}
                showValue
                accessibilityLabel={`Effectif, ${name}`}
                style={styles.memberHp}
              />
            </View>
          </View>
        );
      })}
      {used.length > 0 && (
        <AppText variant="caption" color={color.parch300} style={[styles.note, styles.divider]}>
          {`Utilisé${NBSP}: ${used.join(", ")}.`}
        </AppText>
      )}
    </Card>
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

  // « Débloqué » : la différence avant / après calculée par le moteur à la collecte, mise en phrases.
  const unlocked = unlockLines(content, result.unlocked);
  const duplicateLine = duplicateItemLine(content, result);

  const party = { heroIds: result.heroes.map((hero) => hero.heroId), troopIds: result.troops.map((troop) => troop.troopId) };
  const alone = party.heroIds.length + party.troopIds.length <= 1;
  const backLine = alone ? `${heroName} est de retour` : `${partyLabel(content, party)} sont de retour`;
  const plateSpoken = [outcomeLabel, overline, missionName, backLine];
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
        <AppText variant="body">{`${backLine}.`}</AppText>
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
        {duplicateLine !== null && (
          <AppText variant="caption" color={color.parch300} style={[styles.note, styles.divider]} testID="result-duplicate">
            {duplicateLine}
          </AppText>
        )}
        {!result.success && (
          <AppText variant="caption" color={color.parch300} style={[styles.note, styles.divider]}>
            {`Mission échouée${NBSP}: ni or ni objet cette fois.`}
          </AppText>
        )}
      </Card>

      {hasTeamReport(result) && (
        <>
          <SectionHeader title="Ton équipe" />
          <TeamReport result={result} />
        </>
      )}

      {unlocked.length > 0 && (
        <>
          <SectionHeader title="Débloqué" />
          <Card testID="result-unlocked">
            <View style={styles.unlocked}>
              {unlocked.map((line) => (
                <View key={line.key} accessible accessibilityLabel={line.text} style={styles.unlockedRow}>
                  <Icon name={UNLOCK_ICON[line.kind]} size={ROW_ICON} color={color.copper300} />
                  <AppText variant="body" style={styles.fill}>
                    {line.text}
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
  member: { flexDirection: "row", alignItems: "center", gap: space.s12, paddingVertical: space.s8 },
  memberHp: { marginTop: space.s4 },
  unlocked: { gap: space.s12 },
  unlockedRow: { flexDirection: "row", alignItems: "center", gap: space.s12 },
});
