// Réglages, sur une page : le jeu et sa version, trois réglages ronds (sons, coffres, notifications), la remise
// à zéro de la partie avec confirmation native. À part, tant que DEV_TOOLS est vrai : les outils de développement.
import React, { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import Constants from "expo-constants";

import { AppHeader, AppText, Button, Chest, HeroPortrait, Icon, ScreenFrame, SectionHeader, confirmDestructive } from "../components";
import type { IconName } from "../components";
import { content } from "../data";
import { DEV_TOOLS } from "../devTools";
import { START_FLAG, lookup } from "../game/engine";
import { useNavActions, useToast } from "../nav";
import { playSound } from "../services/gameSound";
import {
  cheatMax,
  openNotificationSettings,
  refreshNotificationPermission,
  requestNotificationPermission,
  resetGame,
  setChestAnimation,
  setFastMissions,
  setSound,
  useGame,
  useNotificationPermission,
  usePrefs,
} from "../state/store";
import type { NotificationPermissionStatus } from "../state/store";
import { border, color, size, space } from "../theme";
import { GAME_TITLE, aboutStorageText, notificationStatusText } from "./shared";

const DISC = 64;
const PORTRAIT = 88;

type RoundTone = "on" | "off" | "alert" | "plain";

const ROUND: Record<RoundTone, { ring: string; fill: string; icon: string }> = {
  on: { ring: color.brass500, fill: color.brass500, icon: color.ink900 },
  off: { ring: color.ink600, fill: color.ink800, icon: color.parch500 },
  alert: { ring: color.rust500, fill: color.tintRust, icon: color.rust300 },
  plain: { ring: color.brass500, fill: color.tintBrass, icon: color.brass300 },
};

interface RoundProps {
  label: string;
  /** Mot sous le nom : la position d'un réglage. Absent pour une action. */
  state?: string;
  tone: RoundTone;
  icon?: IconName;
  /** À la place du pictogramme. */
  children?: ReactNode;
  /** Présent : c'est un interrupteur. */
  checked?: boolean;
  /** Phrase lue par le lecteur d'écran (défaut : nom et position). */
  spoken?: string;
  hint?: string;
  disabled?: boolean;
  onPress: () => void;
  testID: string;
}

/** Réglage rond. Allumé : disque de laiton plein ; éteint : disque sombre, et le mot le dit. */
function Round({ label, state, tone, icon, children, checked, spoken, hint, disabled = false, onPress, testID }: RoundProps): React.JSX.Element {
  const look = ROUND[tone];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={checked !== undefined ? "switch" : "button"}
      accessibilityState={checked !== undefined ? { checked, disabled } : { disabled }}
      accessibilityLabel={spoken ?? (state !== undefined && checked === undefined ? `${label}\u00A0: ${state}` : label)}
      accessibilityHint={hint}
      android_ripple={disabled ? undefined : { color: color.ripple, borderless: true, radius: 48 }}
      style={styles.round}
      testID={testID}
    >
      <View style={[styles.disc, { borderColor: look.ring, backgroundColor: look.fill }]}>{children ?? (icon !== undefined && <Icon name={icon} size={30} color={look.icon} />)}</View>
      <AppText variant="smallStrong" align="center" numberOfLines={2}>
        {label}
      </AppText>
      {state !== undefined && (
        <AppText variant="small" align="center" color={tone === "on" ? color.brass300 : tone === "alert" ? color.rust300 : color.parch300} numberOfLines={1}>
          {state}
        </AppText>
      )}
    </Pressable>
  );
}

/** Rond et mot des notifications, selon l'état AFFICHÉ de la permission (textes : ./shared, testés). */
const NOTIFICATIONS: Record<NotificationPermissionStatus, { tone: RoundTone; state: string }> = {
  granted: { tone: "on", state: "Activées" },
  denied: { tone: "alert", state: "Coupées" },
  undetermined: { tone: "plain", state: "À activer" },
  unknown: { tone: "off", state: "…" },
  unsupported: { tone: "off", state: "Indisponibles" },
};

/** Outils de développement : absents du jeu final (voir src/devTools.ts). */
function DevSection(): React.JSX.Element {
  const toast = useToast();
  const { push } = useNavActions();
  const { fastMissions } = usePrefs();

  const confirmCheat = (): void => {
    playSound("tap");
    confirmDestructive({
      title: "Tout au maximum\u00A0?",
      message:
        "Cela remplace ta progression en cours\u00A0: héros, objets, bataillons et histoire au maximum. Toute mission devient relançable. Seule une remise à zéro permet de revenir en arrière.",
      confirmLabel: "Tout au maximum",
      onConfirm: () => {
        if (!cheatMax()) return;
        playSound("level_up");
        toast.show("Tout est au maximum.");
      },
    });
  };

  return (
    <>
      <SectionHeader title="Développement" style={styles.section} />
      <View style={styles.rounds} testID="settings-dev">
        <Round
          label="Illustrations"
          tone="plain"
          hint="Voir les cinq paquets et choisir."
          onPress={() => {
            playSound("tap");
            push({ name: "gallery" });
          }}
          testID="setting-gallery"
        >
          <HeroPortrait heroId="pierre" size={DISC} />
        </Round>
        <Round
          label="Missions 10× plus courtes"
          tone={fastMissions ? "on" : "off"}
          icon="clock"
          checked={fastMissions}
          hint="Pour les prochains départs."
          onPress={() => {
            setFastMissions(!fastMissions);
            playSound("tap");
          }}
          testID="setting-fast-missions"
        />
        <Round label="Tout au maximum" tone="plain" icon="power" onPress={confirmCheat} testID="setting-cheat-max" />
      </View>
    </>
  );
}

export function SettingsScreen(): React.JSX.Element {
  const { pop, resetTo } = useNavActions();
  const toast = useToast();
  const { chestAnimation, sound } = usePrefs();
  const { flags } = useGame();
  const permission = useNotificationPermission();
  const [resetting, setResetting] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    // Relecture sans rien demander : l'état a pu changer dans les réglages du téléphone.
    void refreshNotificationPermission();
    return () => {
      mounted.current = false;
    };
  }, []);

  // État affiché : « À activer » tant que le jeu n'a rien demandé (Android répond pourtant « denied » dès
  // l'installation : voir useNotificationPermission).
  const notice = notificationStatusText(permission);
  const bell = NOTIFICATIONS[permission.status];
  const bellWorks = permission.status !== "unknown" && permission.status !== "unsupported";
  const version = Constants.expoConfig?.version;
  const started = flags[START_FLAG];
  const heroId = typeof started === "string" && lookup(content.heroes, started) !== undefined ? started : "pierre";

  const doReset = (): void => {
    if (resetting) return;
    setResetting(true);
    playSound("decision"); // avant la remise à zéro, qui rétablit aussi le réglage « Sons »
    void resetGame().then(() => {
      if (mounted.current) setResetting(false);
      resetTo("home");
      toast.show("Partie réinitialisée.");
    });
  };

  const pressBell = (): void => {
    playSound("tap");
    // Après un refus définitif, ou pour les couper, la seule issue est la page du jeu dans les réglages du téléphone.
    if (notice.canAsk) void requestNotificationPermission();
    else void openNotificationSettings();
  };

  const confirmReset = (): void => {
    playSound("tap");
    confirmDestructive({
      title: "Réinitialiser la partie\u00A0?",
      message:
        "Toute ta progression sera effacée\u00A0: héros, objets, bataillons, missions en cours et histoire. Tu choisiras de nouveau ton personnage. Cette action est définitive.",
      confirmLabel: "Tout effacer",
      onConfirm: doReset,
    });
  };

  return (
    <ScreenFrame header={<AppHeader title="Réglages" onBack={pop} />} contentStyle={styles.page}>
      <View style={styles.identity}>
        <HeroPortrait heroId={heroId} size={PORTRAIT} />
        <View style={styles.texts}>
          <AppText variant="h2">{GAME_TITLE}</AppText>
          {version !== undefined && version !== "" && (
            <AppText variant="caption" color={color.brass300}>
              {`Version ${version}`}
            </AppText>
          )}
          <AppText variant="small" color={color.parch300}>
            {aboutStorageText(Platform.OS)}
          </AppText>
        </View>
      </View>

      <View style={styles.rounds}>
        <Round
          label="Sons"
          state={sound ? "Activés" : "Coupés"}
          tone={sound ? "on" : "off"}
          icon="sound"
          checked={sound}
          onPress={() => {
            // Le réglage d'abord : couper les sons se fait en silence, les remettre s'entend.
            setSound(!sound);
            playSound("tap");
          }}
          testID="setting-sound"
        />
        <Round
          label="Coffres animés"
          state={chestAnimation ? "Oui" : "Non"}
          tone={chestAnimation ? "on" : "off"}
          checked={chestAnimation}
          hint="Sans animation, un appui montre tout de suite les récompenses."
          onPress={() => {
            setChestAnimation(!chestAnimation);
            playSound("tap");
          }}
          testID="setting-chest-animation"
        >
          <Chest rarity="or" size={46} open={chestAnimation} dimmed={!chestAnimation} />
        </Round>
        <Round
          label="Notifications"
          state={bell.state}
          tone={bell.tone}
          icon="bell"
          spoken={`Notifications\u00A0: ${notice.title}`}
          hint={bellWorks ? (notice.canAsk ? "Demande la permission." : "Ouvre les réglages du téléphone.") : undefined}
          disabled={!bellWorks}
          onPress={pressBell}
          testID="setting-notifications"
        />
      </View>
      {permission.status !== "granted" && (
        <AppText variant="small" color={color.parch300} align="center">
          {notice.text}
        </AppText>
      )}

      {DEV_TOOLS && <DevSection />}

      <Button
        label="Réinitialiser la partie"
        variant="danger"
        onPress={confirmReset}
        disabled={resetting}
        accessibilityHint="Efface toute ta progression."
        style={styles.reset}
        testID="setting-reset"
      />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, gap: space.s16, paddingTop: space.s16 },
  identity: { flexDirection: "row", alignItems: "center", gap: space.s16 },
  texts: { flex: 1, gap: space.s4 },
  section: { marginTop: space.s8, marginBottom: 0 },
  rounds: { flexDirection: "row", alignItems: "flex-start" },
  round: { flex: 1, minHeight: size.touch, paddingHorizontal: 2, alignItems: "center", gap: space.s4 },
  disc: { width: DISC, height: DISC, borderRadius: DISC / 2, borderWidth: border.thick, alignItems: "center", justifyContent: "center" },
  reset: { marginTop: "auto" },
});
