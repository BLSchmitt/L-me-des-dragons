// Détail d'une mission : description, récompenses, approche (sans présélection), héros à envoyer,
// pied fixe avec le résumé et « Lancer la mission ». Le bouton suit `checkStart` du moteur : tant
// qu'il renvoie une raison, il reste désactivé et la raison est écrite au-dessus.
// L'état local (approche, héros) appartient à UNE mission : il repart de zéro quand `missionId` change.
import React, { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

import {
  AppHeader,
  AppText,
  Button,
  Card,
  ChoiceCard,
  ChoiceGroup,
  EmptyState,
  HeroRow,
  Icon,
  ProgressBar,
  ScreenFrame,
  SectionHeader,
  TextButton,
} from "../components";
import { content } from "../data";
import {
  activeInstanceOfHero,
  activeInstancesOfMission,
  chanceBand,
  chancePercent,
  checkDecline,
  checkStart,
  declineOption,
  estimateChance,
  formatCountdown,
  heroPower,
  isHeroBusy,
  launchOptions,
  lookup,
  missionLocation,
  spokenDuration,
} from "../game/engine";
import type { ChanceBand, GameState, HeroId, MissionDef, MissionInstance, OptionId } from "../game/engine";
import { useNavActions, useToast } from "../nav";
import { collectMission, declineMission, launchMission, useGame, useNow } from "../state/store";
import { border, color, size, space } from "../theme";
import { MissionChips } from "./MissionsScreen";
import {
  START_ERROR_TEXT,
  allowedHeroes,
  heroLabel as heroLabelOf,
  instanceRemainingMs,
  launchSummary,
  launchToast,
  optionHint,
} from "./shared";

const NBSP = "\u00A0";

// Les textes et décisions de cet écran (raisons de refus, indice d'approche, résumé du pied, toast de
// lancement) sont des fonctions pures de ./shared, testées sous node.
function heroLabel(heroId: HeroId): string {
  return heroLabelOf(content, heroId);
}

// ---------------------------------------------------------------------------------------------------
// Instances en vol de cette mission
// ---------------------------------------------------------------------------------------------------

/** « En cours : Pierre · retour dans 0:24 » + barre ; s'abonne au battement d'une seconde. */
function RunningInstance({ instance }: { instance: MissionInstance }): React.JSX.Element {
  const now = useNow();
  const remaining = instanceRemainingMs(instance, now);
  const name = heroLabel(instance.heroId);
  return (
    <View
      accessible
      accessibilityLabel={`En cours${NBSP}: ${name}, retour dans ${spokenDuration(Math.ceil(remaining / 1000))}.`}
      style={styles.instance}
    >
      <AppText variant="caption" color={color.brass300} style={styles.tabular}>
        {`En cours${NBSP}: ${name} · retour dans ${formatCountdown(remaining)}`}
      </AppText>
      <ProgressBar startAt={instance.startTime} endAt={instance.endTime} now={now} />
    </View>
  );
}

function ReadyInstance({ instance, onCollect }: { instance: MissionInstance; onCollect: (instanceId: string) => void }): React.JSX.Element {
  const name = heroLabel(instance.heroId);
  return (
    <View style={styles.readyRow}>
      <AppText variant="bodyStrong" color={color.brass300} style={styles.fill}>
        {`Résultat dispo${NBSP}: ${name}`}
      </AppText>
      <TextButton
        label="Voir le résultat"
        onPress={() => onCollect(instance.id)}
        accessibilityLabel={`Voir le résultat, ${name}`}
        testID={`collect-${instance.id}`}
      />
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------
// « Qui envoyer ? »
// ---------------------------------------------------------------------------------------------------

interface HeroChoiceProps {
  heroId: HeroId;
  mission: MissionDef;
  state: GameState;
  optionId: OptionId | null;
  /** La mission a un choix et aucune approche n'est encore choisie : la chance n'est pas connue. */
  awaitingOption: boolean;
  selected: boolean;
  /** Absent : héros imposé, ligne non sélectionnable. */
  onSelect?: (heroId: HeroId) => void;
}

/** Ce qui s'affiche pour un héros, hors statut d'occupation. */
function heroRowBase({ heroId, mission, state, optionId, awaitingOption }: HeroChoiceProps): {
  name: string;
  detail: string;
  chance: number | null;
  band: ChanceBand | undefined;
  ownsReward: boolean;
} {
  const level = lookup(state.heroes, heroId)?.level ?? 1;
  const chance = awaitingOption ? null : estimateChance(content, state, mission.id, heroId, optionId);
  return {
    name: heroLabel(heroId),
    detail: `Niv.${NBSP}${level} · Puissance${NBSP}${heroPower(content, state, heroId)}`,
    chance: chance === null ? null : chancePercent(chance),
    band: chance === null ? undefined : chanceBand(chance),
    ownsReward:
      mission.itemReward !== undefined && (lookup(state.heroes, heroId)?.inventory.includes(mission.itemReward) ?? false),
  };
}

/** Héros en mission : ligne désactivée avec son retour ; seule ligne redessinée chaque seconde. */
function AwayHeroRow(props: HeroChoiceProps & { instance: MissionInstance }): React.JSX.Element {
  const now = useNow();
  const base = heroRowBase(props);
  const remaining = instanceRemainingMs(props.instance, now);
  return (
    <HeroRow
      heroId={props.heroId}
      name={base.name}
      detail={base.detail}
      note={`En mission · retour dans ${formatCountdown(remaining)}`}
      chancePercent={base.chance}
      band={base.band}
      onPress={noop}
      disabled
      busy
      accessibilityLabel={`${base.name}, ${base.detail}, en mission, retour dans ${spokenDuration(Math.ceil(remaining / 1000))}`}
      testID={`hero-${props.heroId}`}
    />
  );
}

function HeroChoice(props: HeroChoiceProps): React.JSX.Element {
  const { heroId, state, selected, onSelect } = props;
  const instance = activeInstanceOfHero(state, heroId);
  if (instance !== undefined && instance.status === "in_progress") return <AwayHeroRow {...props} instance={instance} />;
  const base = heroRowBase(props);
  if (instance !== undefined) {
    return (
      <HeroRow
        heroId={heroId}
        name={base.name}
        detail={base.detail}
        note="De retour · résultat à récupérer"
        chancePercent={base.chance}
        band={base.band}
        onPress={noop}
        disabled
        busy
        testID={`hero-${heroId}`}
      />
    );
  }
  return (
    <HeroRow
      heroId={heroId}
      name={base.name}
      detail={base.detail}
      note={base.ownsReward ? "Objet déjà obtenu" : undefined}
      chancePercent={base.chance}
      band={base.band}
      selected={selected}
      onPress={onSelect !== undefined ? () => onSelect(heroId) : undefined}
      testID={`hero-${heroId}`}
    />
  );
}

function noop(): void {
  // Ligne désactivée : garde le rôle « radio » et son état pour le lecteur d'écran.
}

// ---------------------------------------------------------------------------------------------------
// Écran
// ---------------------------------------------------------------------------------------------------

export interface MissionDetailScreenProps {
  /** Paramètre de route. */
  missionId: string;
}

export function MissionDetailScreen({ missionId }: MissionDetailScreenProps): React.JSX.Element {
  const { pop } = useNavActions();
  const mission = lookup(content.missions, missionId);
  if (mission === undefined) {
    return (
      <ScreenFrame header={<AppHeader title="Mission" onBack={pop} />} testID="mission-detail-missing">
        <EmptyState icon="alert" title="Contenu introuvable" text="Cet élément n'existe plus." actionLabel="Retour" onAction={pop} />
      </ScreenFrame>
    );
  }
  // La clé remonte le corps quand la mission change : approche et héros choisis repartent de zéro.
  return <MissionDetailBody key={mission.id} mission={mission} />;
}

function MissionDetailBody({ mission }: { mission: MissionDef }): React.JSX.Element {
  const state = useGame();
  const { pop, push } = useNavActions();
  const toast = useToast();
  const [optionId, setOptionId] = useState<OptionId | null>(null); // jamais présélectionnée
  const [pickedHeroId, setPickedHeroId] = useState<HeroId | null>(null);
  /** Vrai dès que l'écran est en train de se fermer (lancement ou refus) : un double appui ne refait rien. */
  const leaving = useRef(false);

  const isStory = mission.kind === "histoire";
  const location = missionLocation(content, mission.id);
  const options = launchOptions(mission);
  const refusal = declineOption(mission);
  const awaitingOption = mission.choice !== undefined && optionId === null;
  const instances = activeInstancesOfMission(state, mission.id);

  // Tous les héros autorisés (un héros non autorisé est masqué), libres d'abord, ordre des données.
  const allowed = allowedHeroes(content, state, mission);
  const heroIds = [...allowed.filter((id) => !isHeroBusy(state, id)), ...allowed.filter((id) => isHeroBusy(state, id))];
  // Héros imposé : sélectionné d'office.
  const imposed = mission.requiredHeroId !== undefined;
  const heroId: HeroId | null = imposed ? (allowed[0] ?? null) : pickedHeroId;

  // ----- Pied : résumé + raison (le bouton suit `checkStart`) -----
  const { summary, canLaunch } = launchSummary(content, state, mission, heroId, optionId);

  const onLaunch = (): void => {
    if (leaving.current || heroId === null) return;
    if (checkStart(content, state, mission.id, heroId, optionId) !== null) return;
    // La permission de notification est demandée par l'état applicatif à la première mission lancée.
    const launched = launchMission(mission.id, heroId, optionId);
    if (!launched.ok) {
      toast.show(`Lancement impossible. ${launched.notHydrated === true ? "Ta partie n'est pas encore chargée." : START_ERROR_TEXT[launched.error]}`);
      return;
    }
    leaving.current = true;
    pop();
    toast.show(launchToast(content, heroId, mission));
  };

  const canDecline = refusal !== undefined && checkDecline(content, state, mission.id, refusal.id) === null;
  const onDecline = (): void => {
    if (leaving.current || refusal === undefined) return;
    if (!declineMission(mission.id, refusal.id)) {
      toast.show("Impossible pour le moment.");
      return;
    }
    leaving.current = true;
    pop();
    toast.show(isStory ? "Chapitre laissé de côté. Il reste ouvert." : "Contrat laissé de côté. Il reste disponible.");
  };

  const onCollect = (instanceId: string): void => {
    const result = collectMission(instanceId);
    if (result !== null) push({ name: "result", result, fromRoute: { name: "missionDetail", missionId: mission.id } });
  };

  const hasItemReward = lookup(content.items, mission.itemReward) !== undefined;

  return (
    <ScreenFrame
      header={<AppHeader title={isStory ? "Chapitre" : "Contrat"} onBack={pop} />}
      footer={
        <>
          <AppText
            variant="caption"
            color={canLaunch ? color.parch100 : color.parch300}
            align="center"
            accessibilityLiveRegion="polite"
            testID="mission-summary"
          >
            {summary}
          </AppText>
          <Button label="Lancer la mission" size="lg" disabled={!canLaunch} onPress={onLaunch} testID="mission-launch" />
        </>
      }
      testID="mission-detail-screen"
    >
      <AppText variant="h1" accessibilityRole="header" style={styles.title}>
        {mission.name}
      </AppText>
      {location !== undefined && (
        <View style={styles.location}>
          <Icon name="pin" size={size.iconSmall} color={color.parch300} />
          <AppText variant="caption" color={color.parch300} style={styles.fill}>
            {location.title}
          </AppText>
        </View>
      )}
      <AppText variant="body" color={color.parch300} style={styles.description}>
        {mission.description}
      </AppText>

      <SectionHeader title="Récompenses" />
      <Card>
        <MissionChips mission={mission} />
        <AppText variant="caption" color={color.parch300} style={styles.legend}>
          {`En cas d'échec${NBSP}: un peu d'XP, ni or ni objet.`}
        </AppText>
        {hasItemReward && (
          <AppText variant="caption" color={color.parch300}>
            {`Objet${NBSP}: une seule fois par héros.`}
          </AppText>
        )}
      </Card>

      {instances.length > 0 && (
        <>
          <SectionHeader title="En ce moment" />
          <Card>
            {instances.map((instance, index) => (
              <View key={instance.id} style={index > 0 ? styles.instanceDivider : undefined}>
                {instance.status === "ready" ? (
                  <ReadyInstance instance={instance} onCollect={onCollect} />
                ) : (
                  <RunningInstance instance={instance} />
                )}
              </View>
            ))}
          </Card>
        </>
      )}

      {mission.choice !== undefined && (
        <>
          <SectionHeader title="Ton approche" />
          <AppText variant="bodyStrong" style={styles.prompt}>
            {mission.choice.prompt}
          </AppText>
          <ChoiceGroup accessibilityLabel={mission.choice.prompt}>
            {options.map((option) => {
              const { hint, tone } = optionHint(option);
              return (
                <ChoiceCard
                  key={option.id}
                  label={option.label}
                  hint={hint}
                  hintTone={tone}
                  selected={optionId === option.id}
                  onPress={() => setOptionId(option.id)}
                  testID={`option-${option.id}`}
                />
              );
            })}
          </ChoiceGroup>
          {refusal !== undefined && (
            <View style={styles.refusal}>
              <Button
                label={refusal.label}
                variant="ghost"
                onPress={onDecline}
                disabled={!canDecline}
                accessibilityHint="Aucun héros n'est envoyé. La mission reste disponible."
                testID="mission-decline"
              />
              <AppText variant="caption" color={color.parch500} align="center">
                Aucun héros envoyé. Tu pourras y revenir plus tard.
              </AppText>
            </View>
          )}
        </>
      )}

      <SectionHeader title={`Qui envoyer${NBSP}?`} />
      {heroIds.length === 0 ? (
        <AppText variant="caption" color={color.parch300}>
          Aucun héros ne peut mener cette mission.
        </AppText>
      ) : (
        <ChoiceGroup accessibilityLabel={`Qui envoyer${NBSP}?`}>
          {heroIds.map((id) => (
            <HeroChoice
              key={id}
              heroId={id}
              mission={mission}
              state={state}
              optionId={optionId}
              awaitingOption={awaitingOption}
              selected={heroId === id}
              onSelect={imposed ? undefined : setPickedHeroId}
            />
          ))}
        </ChoiceGroup>
      )}
      {awaitingOption && heroIds.length > 0 && (
        <AppText variant="caption" color={color.parch500} style={styles.legend}>
          Choisis une approche pour voir les chances de réussite.
        </AppText>
      )}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tabular: { fontVariant: ["tabular-nums"] },
  title: { marginTop: space.s8 },
  location: { flexDirection: "row", alignItems: "center", gap: space.s4, marginTop: space.s4 },
  description: { marginTop: space.s8 },
  legend: { marginTop: space.s12 },
  prompt: { marginBottom: space.s12 },
  refusal: { marginTop: space.s8, gap: space.s4 },
  instance: { gap: space.s8 },
  instanceDivider: {
    marginTop: space.s12,
    paddingTop: space.s12,
    borderTopWidth: border.thin,
    borderTopColor: color.ink600,
  },
  readyRow: { flexDirection: "row", alignItems: "center", gap: space.s8 },
});
