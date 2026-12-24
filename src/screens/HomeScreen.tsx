// Onglet Accueil : qu'ai-je à récupérer, qu'est-ce qui est en cours, qui est occupé.
import React, { useState } from "react";
import type { Ref } from "react";
import { StyleSheet, View } from "react-native";

import {
  AppHeader,
  AppText,
  Badge,
  Banner,
  Card,
  Chip,
  EmptyState,
  HeroAvatar,
  HpBar,
  Icon,
  IconButton,
  ProgressBar,
  ScreenFrame,
  SectionHeader,
} from "../components";
import type { ScreenScrollRef } from "../components";
import { content } from "../data";
import { formatCountdown, heroStatus, lookup, pendingEncounters, spokenDuration } from "../game/engine";
import type { HeroId, MissionId, MissionInstance } from "../game/engine";
import { useNavActions } from "../nav";
import { playSound, soundForHero } from "../services/gameSound";
import {
  collectMission,
  dismissNotifBanner,
  openNotificationSettings,
  requestNotificationPermission,
  retrySave,
  useGame,
  useLoadResult,
  useNotificationPermission,
  useNow,
  usePrefs,
  useSaveFailed,
} from "../state/store";
import type { LoadResult } from "../state/store";
import { color, radius, size, space } from "../theme";
import { CONDITION_COLOR } from "./HeroPanel";
import { campSummary, crewBackLine, heroConditionView } from "./campView";
import { GAME_TITLE, instanceRemainingMs, missionOverline, piecesLabel, tileRows } from "./shared";
import { partyLabel } from "./teamView";

/** Chargement dont la bannière « sauvegarde illisible » a été fermée (retenu le temps de la session). */
let dismissedCorruptLoad: LoadResult | null = null;

function heroNameOf(heroId: HeroId): string {
  return lookup(content.heroes, heroId)?.name ?? "Un héros";
}

function missionNameOf(missionId: MissionId): string {
  return lookup(content.missions, missionId)?.name ?? "Mission inconnue";
}

// ---------- Une rencontre à décider ----------

/** La carte la plus voyante de l'Accueil : un compagnon attend une réponse. */
function EncounterCard({ heroId, onOpen }: { heroId: HeroId; onOpen: (heroId: HeroId) => void }): React.JSX.Element {
  const name = heroNameOf(heroId);
  return (
    <Card
      variant="highlight"
      onPress={() => onOpen(heroId)}
      accessibilityLabel={`Rencontre. ${name} attend ta réponse.`}
      accessibilityHint="Ouvre la rencontre"
      style={styles.encounter}
      testID={`home-encounter-${heroId}`}
    >
      <View style={styles.cardRow}>
        <HeroAvatar heroId={heroId} name={name} size={72} decorative />
        <View style={styles.cardTexts}>
          <AppText variant="overline" color={color.brass300}>
            Rencontre
          </AppText>
          <AppText variant="h2" numberOfLines={2}>
            {name}
          </AppText>
          <AppText variant="caption" color={color.parch100}>
            Attend ta réponse
          </AppText>
        </View>
        <Icon name="back" flip size={size.icon} color={color.brass300} />
      </View>
    </Card>
  );
}

// ---------- À récupérer ----------

interface ReadyCardProps {
  instance: MissionInstance;
  /** Première carte : mise en avant, avec l'habillage du bouton principal. */
  featured: boolean;
  onCollect: (instanceId: string) => void;
}

function ReadyCard({ instance, featured, onCollect }: ReadyCardProps): React.JSX.Element {
  const heroName = heroNameOf(instance.heroId);
  const missionName = missionNameOf(instance.missionId);
  return (
    <Card
      variant={featured ? "highlight" : "default"}
      onPress={() => onCollect(instance.id)}
      accessibilityLabel={`${missionName}. ${crewBackLine(content, instance)}. Coffre à ouvrir.`}
      accessibilityHint="Affiche le résultat de la mission"
    >
      <View style={styles.cardRow}>
        <HeroAvatar heroId={instance.heroId} name={heroName} size={featured ? 44 : 40} decorative />
        <View style={styles.cardTexts}>
          <View style={styles.overlineRow}>
            <AppText variant="overline" color={color.parch300} numberOfLines={1} style={styles.flex}>
              {missionOverline(content, instance.missionId)}
            </AppText>
            <Badge tone="brass" variant="solid" label="Coffre" />
          </View>
          <AppText variant={featured ? "h3" : "bodyStrong"} numberOfLines={2}>
            {missionName}
          </AppText>
          <AppText variant="caption" color={color.parch300}>
            {crewBackLine(content, instance)}
          </AppText>
        </View>
        {!featured && <Icon name="back" flip size={size.iconSmall} color={color.parch500} />}
      </View>
      {featured && (
        // Habillage seulement : toute la carte est le bouton (pas de zone cliquable imbriquée).
        <View style={styles.fauxButton}>
          <AppText variant="button" color={color.ink900} align="center">
            Ouvrir le coffre
          </AppText>
        </View>
      )}
    </Card>
  );
}

// ---------- En cours ----------

function RunningCard({ instance }: { instance: MissionInstance }): React.JSX.Element {
  const now = useNow();
  const remaining = instanceRemainingMs(instance, now);
  const heroName = heroNameOf(instance.heroId);
  const crew = partyLabel(content, instance);
  const missionName = missionNameOf(instance.missionId);
  return (
    <Card
      accessibilityLabel={`${missionName}. ${crew}, retour dans ${spokenDuration(Math.ceil(remaining / 1000))}.`}
    >
      <View style={styles.cardRow}>
        <HeroAvatar heroId={instance.heroId} name={heroName} size={40} busy decorative />
        <View style={styles.cardTexts}>
          <AppText variant="bodyStrong" numberOfLines={2}>
            {missionName}
          </AppText>
          <AppText variant="caption" color={color.parch300} style={styles.tabular}>
            {`${crew} · retour dans ${formatCountdown(remaining)}`}
          </AppText>
        </View>
      </View>
      <ProgressBar startAt={instance.startTime} endAt={instance.endTime} now={now} style={styles.progress} />
    </Card>
  );
}

// ---------- Tes héros ----------

interface HeroTileProps {
  heroId: HeroId;
  /** Tuiles côte à côte dans la rangée : à quatre, elles se resserrent. */
  columns: number;
  onOpen: (heroId: HeroId) => void;
}

/** Emblème, nom, points de vie, état. Bat chaque seconde : décompte de la mission, récupération. */
function HeroTile({ heroId, columns, onOpen }: HeroTileProps): React.JSX.Element {
  const now = useNow();
  const view = heroConditionView(content, useGame(), heroId, now);
  const name = heroNameOf(heroId);
  return (
    <Card
      onPress={() => onOpen(heroId)}
      accessibilityLabel={`${name}, ${view.spoken}, ${view.hp} points de vie sur ${view.maxHp}`}
      accessibilityHint="Ouvre la fiche du héros"
      style={[styles.tile, columns === 1 && styles.tileAlone, columns > 3 && styles.tileNarrow]}
    >
      <HeroAvatar heroId={heroId} name={name} size={44} busy={view.condition === "in_mission"} decorative />
      <AppText variant={columns > 3 ? "smallStrong" : "bodyStrong"} align="center" numberOfLines={2} style={styles.tileName}>
        {name}
      </AppText>
      <HpBar value={view.hp} max={view.maxHp} />
      <AppText
        variant={view.condition === "available" ? "small" : "smallStrong"}
        color={CONDITION_COLOR[view.condition]}
        align="center"
        style={styles.tabular}
      >
        {view.short}
      </AppText>
    </Card>
  );
}

// ---------- Écran ----------

export interface HomeScreenProps {
  /** Accès au défilement (l'application le remonte quand l'onglet actif est rechoisi). */
  scrollRef?: Ref<ScreenScrollRef>;
}

export function HomeScreen({ scrollRef }: HomeScreenProps): React.JSX.Element {
  const game = useGame();
  const prefs = usePrefs();
  const permission = useNotificationPermission();
  const loadResult = useLoadResult();
  const saveFailed = useSaveFailed();
  const { push, selectTab } = useNavActions();
  const [corruptDismissed, setCorruptDismissed] = useState<LoadResult | null>(dismissedCorruptLoad);

  // L'équipe seulement, dans l'ordre des données : un héros pas encore rencontré n'est pas annoncé.
  const heroIds = Object.keys(content.heroes).filter((id) => lookup(game.heroes, id) !== undefined);
  const heroRows = tileRows(heroIds);
  const encounters = pendingEncounters(content, game);
  const totalGold = game.gold; // l'or est commun
  const ready = game.missions.filter((m) => m.status === "ready").sort((a, b) => a.endTime - b.endTime);
  const running = game.missions.filter((m) => m.status === "in_progress").sort((a, b) => a.endTime - b.endTime);
  const everyoneAway = heroIds.length > 0 && heroIds.every((id) => heroStatus(game, id) === "in_mission");

  const showCorruptBanner = loadResult !== null && loadResult.origin === "corrupt" && corruptDismissed !== loadResult;
  // Permission refusée : le jeu marche quand même ; rappel discret tant qu'une mission est en route.
  const showNotifBanner = permission.status === "denied" && !prefs.notifBannerDismissed && running.length > 0;

  const collect = (instanceId: string): void => {
    const result = collectMission(instanceId);
    if (result !== null) push({ name: "result", result });
  };
  const openHero = (heroId: HeroId): void => {
    playSound(soundForHero(heroId));
    push({ name: "heroDetail", heroId });
  };
  /** Changer d'écran s'entend, comme par la barre d'onglets. */
  const go = (action: () => void) => (): void => {
    playSound("tap");
    action();
  };
  const openEncounter = (heroId: HeroId): void => {
    playSound("tap");
    push({ name: "encounter", heroId });
  };
  const enableNotifications = (): void => {
    // Tant que le système accepte de reposer la question, on la repose ; sinon, réglages du téléphone.
    if (permission.canAskAgain) void requestNotificationPermission();
    else void openNotificationSettings();
  };

  return (
    <ScreenFrame
      scrollRef={scrollRef}
      bottomInset={false}
      header={
        <AppHeader
          large
          title={GAME_TITLE}
          right={<IconButton icon="settings" onPress={go(() => push({ name: "settings" }))} accessibilityLabel="Réglages" />}
        />
      }
    >
      <Chip
        icon="coin"
        iconColor={color.brass300}
        color={color.parch100}
        label={String(totalGold)}
        accessibilityLabel={`Or commun\u00A0: ${piecesLabel(totalGold)}`}
      />

      {(saveFailed || showCorruptBanner || showNotifBanner) && (
        <View style={styles.banners}>
          {saveFailed && (
            <Banner
              tone="error"
              title="Sauvegarde impossible"
              text="Ta progression récente n'est pas encore enregistrée."
              actionLabel="Réessayer"
              onAction={() => void retrySave()}
            />
          )}
          {showCorruptBanner && (
            <Banner
              icon="alert"
              title="Ta sauvegarde était illisible"
              text="Une nouvelle partie a commencé."
              onClose={() => {
                dismissedCorruptLoad = loadResult;
                setCorruptDismissed(loadResult);
              }}
            />
          )}
          {showNotifBanner && (
            <Banner
              title="Notifications désactivées"
              text="Tu ne seras pas prévenu à la fin des missions."
              actionLabel="Activer"
              onAction={enableNotifications}
              onClose={dismissNotifBanner}
              closeLabel="Masquer"
            />
          )}
        </View>
      )}

      {encounters.map((mission) => (
        <EncounterCard key={mission.id} heroId={mission.encounter.heroId} onOpen={openEncounter} />
      ))}

      {ready.length > 0 && (
        <>
          <SectionHeader title="À récupérer" count={ready.length} />
          <View style={styles.list}>
            {ready.map((instance, index) => (
              <ReadyCard key={instance.id} instance={instance} featured={index === 0} onCollect={collect} />
            ))}
          </View>
        </>
      )}

      {running.length > 0 ? (
        <>
          <SectionHeader title="En cours" count={running.length} />
          <View style={styles.list}>
            {running.map((instance) => (
              <RunningCard key={instance.id} instance={instance} />
            ))}
          </View>
          {everyoneAway && ready.length === 0 && (
            <AppText variant="caption" color={color.parch300} align="center" style={styles.legend}>
              Rien à récupérer. Tout le monde est sur la route.
            </AppText>
          )}
        </>
      ) : (
        ready.length === 0 && (
          <>
            <SectionHeader title="En cours" />
            <Card>
              <EmptyState
                icon="missions"
                title="Aucune mission en cours"
                text="Tes héros attendent tes ordres."
                actionLabel="Choisir une mission"
                onAction={go(() => selectTab("missions"))}
              />
            </Card>
          </>
        )
      )}

      <SectionHeader title="Tes héros" />
      <View style={styles.tiles}>
        {heroRows.map((row) => (
          <View key={row[0]} style={styles.tileRow}>
            {row.map((heroId) => (
              <HeroTile key={heroId} heroId={heroId} columns={heroRows[0].length} onOpen={openHero} />
            ))}
            {/* Rangée incomplète : la place vide garde les tuiles à la même largeur que celles du dessus. */}
            {row.length < heroRows[0].length && <View style={styles.flex} />}
          </View>
        ))}
      </View>

      <Card
        onPress={go(() => selectTab("camp"))}
        accessibilityLabel={`Camp. ${campSummary(game, content)}.`}
        accessibilityHint="Ouvre le camp"
        style={styles.camp}
      >
        <Icon name="camp" color={color.brass300} />
        <View style={styles.flex}>
          <AppText variant="bodyStrong">Camp</AppText>
          <AppText variant="caption" color={color.parch300}>
            {campSummary(game, content)}
          </AppText>
        </View>
        <Icon name="back" flip size={size.iconSmall} color={color.parch500} />
      </Card>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabular: { fontVariant: ["tabular-nums"] },
  banners: { gap: space.s8, marginTop: space.s12 },
  list: { gap: space.s12 },
  cardRow: { flexDirection: "row", alignItems: "center", gap: space.s12 },
  cardTexts: { flex: 1, gap: space.s4 },
  overlineRow: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  fauxButton: {
    minHeight: size.button,
    marginTop: space.s16,
    paddingHorizontal: space.s20,
    paddingVertical: space.s8,
    borderRadius: radius.card,
    backgroundColor: color.brass500,
    justifyContent: "center",
  },
  progress: { marginTop: space.s12 },
  legend: { marginTop: space.s12 },
  camp: { marginTop: space.s12, flexDirection: "row", alignItems: "center", gap: space.s12 },
  tileName: { flexGrow: 1 },
  encounter: { marginTop: space.s12 },
  tiles: { gap: space.s8 },
  tileRow: { flexDirection: "row", gap: space.s8 },
  tileAlone: { flexGrow: 0, flexShrink: 0, flexBasis: "34%" },
  tileNarrow: { paddingHorizontal: space.s4 },
  tile: {
    flex: 1,
    minHeight: size.touch * 2,
    paddingHorizontal: space.s8,
    paddingVertical: space.s12,
    alignItems: "center",
    gap: space.s4,
  },
});
