// Onglet Accueil : qu'ai-je à récupérer, qu'est-ce qui est en cours, qui est occupé.
import React, { useState } from "react";
import type { Ref } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import {
  AppHeader,
  AppText,
  Badge,
  Banner,
  Card,
  Chip,
  EmptyState,
  HeroAvatar,
  HeroCutout,
  HeroPortrait,
  HpBar,
  Icon,
  IconButton,
  ScreenFrame,
  SectionHeader,
  TroopPortrait,
  useHeroLook,
} from "../components";
import type { ScreenScrollRef } from "../components";
import { Loop } from "../components/Loop";
import { PocketWatch } from "../components/PocketWatch";
import { content } from "../data";
import { checkPromote, formatCountdown, heroStatus, lookup, pendingEncounters, pendingOaths, spokenDuration } from "../game/engine";
import type { HeroId, MissionId, MissionInstance, OathId, OathStep } from "../game/engine";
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
import { campSummary, crewBackLine, heroConditionView, restingTeam } from "./campView";
import { GAME_TITLE, instanceRemainingMs, missionOverline, piecesLabel } from "./shared";
import { partyLabel } from "./teamView";

/** Chargement dont la bannière « sauvegarde illisible » a été fermée (retenu le temps de la session). */
let dismissedCorruptLoad: LoadResult | null = null;

function heroNameOf(heroId: HeroId): string {
  return lookup(content.heroes, heroId)?.name ?? "Un héros";
}

function missionNameOf(missionId: MissionId): string {
  return lookup(content.missions, missionId)?.name ?? "Mission inconnue";
}

/** Ce que la carte Camp annonce quand un bataillon est prêt. */
const PROMOTION = "Un soldat peut devenir un héros";

// ---------- Un serment qui attend ----------

const OATH_PORTRAIT = 84;
const OATH_HALO = 5;

/** Ce qui compte le plus : le héros doit choisir ce qu'il devient, et l'histoire s'est arrêtée pour lui. */
function OathCard({ step, others, onOpen }: { step: OathStep; others: number; onOpen: (oathId: OathId) => void }): React.JSX.Element {
  const { oath } = step;
  const look = useHeroLook(oath.heroId);
  const name = heroNameOf(oath.heroId);
  const after = others > 0 ? ` · ${others === 1 ? "un autre" : `${others} autres`} ensuite` : "";
  return (
    <Card
      variant="highlight"
      onPress={() => onOpen(oath.id)}
      accessibilityLabel={`Serment. ${name} doit choisir\u00A0: ${oath.title}${after}.`}
      accessibilityHint="Ouvre le récit et ses trois réponses"
      style={styles.first}
      testID={`home-oath-${oath.id}`}
    >
      <View style={styles.cardRow}>
        <View>
          <Loop kind="glow" style={styles.halo} />
          <HeroCutout heroId={oath.heroId} skin={look.skin} size={OATH_PORTRAIT} health={look.health} level={look.level} />
        </View>
        <View style={styles.cardTexts}>
          <AppText variant="overline" color={color.brass300}>
            Serment
          </AppText>
          <AppText variant="h2" numberOfLines={2}>
            {`${name} doit choisir`}
          </AppText>
          <AppText variant="caption" color={color.parch100} numberOfLines={2}>
            {`${oath.title}${after}`}
          </AppText>
        </View>
        <Icon name="back" flip size={size.icon} color={color.brass300} />
      </View>
    </Card>
  );
}

// ---------- Une rencontre à décider ----------

/** Un compagnon attend une réponse. */
function EncounterCard({ heroId, onOpen }: { heroId: HeroId; onOpen: (heroId: HeroId) => void }): React.JSX.Element {
  const name = heroNameOf(heroId);
  return (
    <Card
      variant="highlight"
      onPress={() => onOpen(heroId)}
      accessibilityLabel={`Rencontre. ${name} attend ta réponse.`}
      accessibilityHint="Ouvre la rencontre"
      style={styles.first}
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

const WATCH = 60;
const CREW = 34;
/** Au-delà, un nombre. */
const CREW_SHOWN = 5;

/** L'équipe en route : ses portraits, qui se chevauchent un peu. */
function Crew({ instance }: { instance: MissionInstance }): React.JSX.Element {
  const { troops } = useGame();
  const typeOf = (troopId: string) => troops.find((troop) => troop.id === troopId)?.typeId ?? "";
  const faces = [
    ...instance.heroIds.map((id) => <HeroPortrait key={id} heroId={id} size={CREW} />),
    ...instance.troopIds.map((id) => <TroopPortrait key={id} typeId={typeOf(id)} size={CREW} />),
  ];
  const shown = faces.length > CREW_SHOWN ? faces.slice(0, CREW_SHOWN - 1) : faces;
  return (
    <View style={styles.crew}>
      {shown.map((face, i) => (
        <View key={face.key} style={i > 0 && styles.crewNext}>
          {face}
        </View>
      ))}
      {shown.length < faces.length && (
        <AppText variant="smallStrong" color={color.parch300} style={styles.crewMore}>
          {`+${faces.length - shown.length}`}
        </AppText>
      )}
    </View>
  );
}

/** Une montre à gousset dont l'aiguille fait un tour, du départ au retour. */
function RunningCard({ instance }: { instance: MissionInstance }): React.JSX.Element {
  const now = useNow();
  const remaining = instanceRemainingMs(instance, now);
  const missionName = missionNameOf(instance.missionId);
  return (
    <Card
      accessibilityLabel={`${missionName}. ${partyLabel(content, instance)}, retour dans ${spokenDuration(Math.ceil(remaining / 1000))}.`}
      style={styles.running}
    >
      <PocketWatch size={WATCH} startAt={instance.startTime} endAt={instance.endTime} now={now} />
      <View style={styles.cardTexts}>
        <AppText variant="bodyStrong" numberOfLines={2}>
          {missionName}
        </AppText>
        <View style={styles.crewRow}>
          <Crew instance={instance} />
          <AppText variant="stat" color={color.brass300} style={styles.tabular}>
            {formatCountdown(remaining)}
          </AppText>
        </View>
      </View>
    </Card>
  );
}

/**
 * Personne sur la route. Si l'équipe peut partir : choisir une mission. Si tout le monde est blessé : qui sera
 * prêt le premier, et sa fiche, où l'attendent les potions. `compact` : quelqu'un attend déjà une réponse, juste
 * au-dessus ; une ligne suffit, sans lui voler la place.
 */
function Idle({ compact, onMission, onHero }: { compact: boolean; onMission: () => void; onHero: (heroId: HeroId) => void }): React.JSX.Element {
  const resting = restingTeam(content, useGame(), useNow());
  const act = resting === null ? onMission : () => onHero(resting.heroId);
  const title = resting === null ? "Aucune mission en cours" : "Tes héros se reposent";
  const action = resting === null ? "Choisir une mission" : resting.action;
  const icon = resting === null ? "missions" : "heart";
  if (compact) {
    return (
      <Card onPress={act} accessibilityLabel={`${title}. ${action}.`} style={styles.line}>
        <Icon name={icon} color={color.brass300} />
        <AppText variant="bodyStrong" style={styles.flex}>
          {action}
        </AppText>
        <Icon name="back" flip size={size.iconSmall} color={color.parch500} />
      </Card>
    );
  }
  return (
    <Card>
      <EmptyState icon={icon} title={title} text={resting === null ? "Tes héros attendent tes ordres." : resting.line} actionLabel={action} onAction={act} style={styles.empty} />
    </Card>
  );
}

// ---------- Tes héros ----------

/** Jusqu'à quatre héros, des tuiles ; au-delà, une rangée de portraits qui défile de côté. */
const TILES = 4;

interface HeroTileProps {
  heroId: HeroId;
  /** Tuiles côte à côte : à quatre, elles se resserrent. */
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
      <View style={[styles.tileGauge, columns > 3 && styles.tileBar]}>
        <HpBar value={view.hp} max={view.maxHp} />
      </View>
      <AppText variant={view.condition === "available" ? "small" : "smallStrong"} color={CONDITION_COLOR[view.condition]} align="center" style={styles.tabular}>
        {view.short}
      </AppText>
    </Card>
  );
}

const FACE = 64;

/** Dans une grande équipe : le portrait (son cadre dit sa vie), le nom, et l'attente s'il y en a une. */
function HeroFace({ heroId, onOpen }: { heroId: HeroId; onOpen: (heroId: HeroId) => void }): React.JSX.Element {
  const now = useNow();
  const view = heroConditionView(content, useGame(), heroId, now);
  const name = heroNameOf(heroId);
  const care = view.condition === "wounded" || view.condition === "healing" ? view.condition : undefined;
  return (
    <Pressable
      onPress={() => onOpen(heroId)}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${view.spoken}, ${view.hp} points de vie sur ${view.maxHp}`}
      accessibilityHint="Ouvre la fiche du héros"
      android_ripple={{ color: color.ripple, borderless: true, radius: FACE * 0.7 }}
      style={styles.face}
    >
      <HeroAvatar heroId={heroId} name={name} size={56} busy={view.condition === "in_mission"} care={care} decorative />
      <AppText variant="smallStrong" align="center" numberOfLines={2}>
        {name}
      </AppText>
      {(view.condition === "in_mission" || view.condition === "healing" || view.condition === "returned") && (
        <AppText variant="small" color={color.parch300} align="center" numberOfLines={1} style={styles.tabular}>
          {view.short}
        </AppText>
      )}
    </Pressable>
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
  const oaths = pendingOaths(content, game);
  const encounters = pendingEncounters(content, game);
  const waiting = oaths.length + encounters.length > 0;
  /** Un bataillon aguerri dont un soldat peut sortir du rang. */
  const promotable = game.troops.find((troop) => checkPromote(content, game, troop.id) === null);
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
  const openOath = (oathId: OathId): void => {
    playSound("page");
    push({ name: "oath", oathId });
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

      {oaths.length > 0 && <OathCard step={oaths[0]} others={oaths.length - 1} onOpen={openOath} />}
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
            <Idle compact={waiting} onMission={go(() => selectTab("missions"))} onHero={openHero} />
          </>
        )
      )}

      <SectionHeader title="Tes héros" />
      {heroIds.length <= TILES ? (
        <View style={styles.tileRow}>
          {heroIds.map((heroId) => (
            <HeroTile key={heroId} heroId={heroId} columns={heroIds.length} onOpen={openHero} />
          ))}
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.faces} contentContainerStyle={styles.facesContent}>
          {heroIds.map((heroId) => (
            <HeroFace key={heroId} heroId={heroId} onOpen={openHero} />
          ))}
        </ScrollView>
      )}

      <Card
        variant={promotable !== undefined ? "highlight" : "default"}
        onPress={go(() => selectTab("camp"))}
        accessibilityLabel={`Camp. ${promotable !== undefined ? `${PROMOTION}. ` : ""}${campSummary(game, content)}.`}
        accessibilityHint="Ouvre le camp"
        style={[styles.line, styles.camp]}
      >
        {promotable !== undefined ? <TroopPortrait typeId={promotable.typeId} size={size.slot - 20} tone={color.brass300} /> : <Icon name="camp" color={color.brass300} />}
        <View style={styles.flex}>
          <AppText variant="bodyStrong">Camp</AppText>
          <AppText variant="caption" color={promotable !== undefined ? color.brass300 : color.parch300}>
            {promotable !== undefined ? PROMOTION : campSummary(game, content)}
          </AppText>
        </View>
        <Icon name="back" flip size={size.iconSmall} color={promotable !== undefined ? color.brass300 : color.parch500} />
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
  legend: { marginTop: space.s12 },
  camp: { marginTop: space.s12 },
  line: { flexDirection: "row", alignItems: "center", gap: space.s12 },
  empty: { paddingVertical: space.s4 },
  tileName: { flexGrow: 1 },
  first: { marginTop: space.s12 },
  halo: {
    position: "absolute",
    left: -OATH_HALO,
    right: -OATH_HALO,
    bottom: -OATH_HALO,
    height: OATH_PORTRAIT + 2 * OATH_HALO,
    borderRadius: OATH_PORTRAIT,
    backgroundColor: color.brass500,
  },
  running: { flexDirection: "row", alignItems: "center", gap: space.s16, paddingVertical: space.s12 },
  crewRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.s8 },
  crew: { flexDirection: "row", alignItems: "center" },
  crewNext: { marginLeft: -8 },
  crewMore: { marginLeft: space.s4 },
  // La rangée va d'un bord à l'autre de l'écran : le portrait coupé dit qu'il y en a d'autres.
  faces: { marginHorizontal: -size.screenMargin },
  facesContent: { paddingHorizontal: size.screenMargin - 4 },
  face: { width: FACE, alignItems: "center", gap: 2 },
  tileRow: { flexDirection: "row", gap: space.s8 },
  tileAlone: { flexGrow: 0, flexShrink: 0, flexBasis: "34%" },
  // Les mots vont d'un bord à l'autre : « Champion » tient sur une ligne à 320 de large. La jauge garde sa marge.
  tileNarrow: { paddingHorizontal: 0 },
  tileGauge: { alignSelf: "stretch" },
  tileBar: { paddingHorizontal: space.s4 },
  tile: {
    flex: 1,
    minHeight: size.touch * 2,
    paddingHorizontal: space.s8,
    paddingVertical: space.s12,
    alignItems: "center",
    gap: space.s4,
  },
});
