// Réglages : sons et coffres, état des notifications (et accès aux réglages du téléphone), remise à zéro de
// la partie avec confirmation native, à propos (version). À part, tant que DEV_TOOLS est vrai : les outils
// de développement.
import React, { useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Switch, View } from "react-native";
import Constants from "expo-constants";

import {
  AppHeader,
  AppText,
  Button,
  Card,
  Icon,
  ScreenFrame,
  SectionHeader,
  TextButton,
  confirmDestructive,
} from "../components";
import { DEV_TOOLS } from "../devTools";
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
  useNotificationPermission,
  usePrefs,
} from "../state/store";
import type { NotificationPermissionStatus } from "../state/store";
import { color, size, space } from "../theme";
import { GAME_TITLE, aboutStorageText, notificationStatusText } from "./shared";

/** Couleur du titre et de la cloche selon l'état AFFICHÉ de la permission (textes : ./shared, testés). */
const STATUS_TONE: Record<NotificationPermissionStatus, string> = {
  granted: color.verd300,
  denied: color.rust300,
  undetermined: color.brass300,
  unknown: color.parch300,
  unsupported: color.parch300,
};

interface SwitchRowProps {
  title: string;
  /** Précision sous le titre, seulement si le titre ne suffit pas. */
  text?: string;
  value: boolean;
  onChange: (on: boolean) => void;
  testID: string;
}

/** Interrupteur : la ligne entière bascule. */
function SwitchRow({ title, text, value, onChange, testID }: SwitchRowProps): React.JSX.Element {
  return (
    <Pressable
      onPress={() => {
        // Le réglage d'abord : couper les sons se fait en silence, les remettre s'entend.
        onChange(!value);
        playSound("tap");
      }}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={text !== undefined ? `${title}. ${text}` : title}
      style={styles.switchRow}
      testID={testID}
    >
      <View style={styles.statusTexts}>
        <AppText variant="bodyStrong">{title}</AppText>
        {text !== undefined && (
          <AppText variant="caption" color={color.parch300}>
            {text}
          </AppText>
        )}
      </View>
      {/* L'interrupteur n'est que l'image de la ligne. */}
      <View style={styles.switch}>
        <Switch value={value} trackColor={{ false: color.ink600, true: color.brass500 }} thumbColor={color.parch100} />
      </View>
    </Pressable>
  );
}

/** Outils de développement : absents du jeu final (voir src/devTools.ts). */
function DevSection(): React.JSX.Element {
  const toast = useToast();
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
      <SectionHeader title="Développement" />
      <Card variant="locked" style={styles.dev} testID="settings-dev">
        <SwitchRow
          title="Missions 10× plus courtes"
          text="Pour les prochains départs."
          value={fastMissions}
          onChange={setFastMissions}
          testID="setting-fast-missions"
        />
        <Button label="Tout au maximum" variant="secondary" onPress={confirmCheat} testID="setting-cheat-max" />
      </Card>
    </>
  );
}

export function SettingsScreen(): React.JSX.Element {
  const { pop, resetTo } = useNavActions();
  const toast = useToast();
  const { chestAnimation, sound } = usePrefs();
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

  // État affiché : « Pas encore activées » tant que le jeu n'a rien demandé (Android répond pourtant
  // « denied » dès l'installation : voir useNotificationPermission).
  const look = { ...notificationStatusText(permission), tone: STATUS_TONE[permission.status] };
  // Refus définitif : la seule issue est la page de l'application dans les réglages du téléphone.
  const settingsAsButton = look.settingsOnly;
  const version = Constants.expoConfig?.version;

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

  const close = (): void => {
    playSound("back");
    pop();
  };

  const openSystemSettings = (): void => {
    playSound("tap");
    void openNotificationSettings();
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
    <ScreenFrame header={<AppHeader title="Réglages" onBack={close} />}>
      <SectionHeader title="Sons et coffres" style={styles.firstSection} />
      <Card style={styles.switches}>
        <SwitchRow title="Sons" value={sound} onChange={setSound} testID="setting-sound" />
        <SwitchRow
          title="Ouverture animée des coffres"
          text="Sans elle, un appui montre tout de suite les récompenses."
          value={chestAnimation}
          onChange={setChestAnimation}
          testID="setting-chest-animation"
        />
      </Card>

      <SectionHeader title="Notifications" />
      <Card>
        <View style={styles.statusRow}>
          <Icon name="bell" color={look.tone} />
          <View
            accessible
            accessibilityLabel={`Notifications\u00A0: ${look.title}. ${look.text}`}
            style={styles.statusTexts}
          >
            <AppText variant="bodyStrong" color={look.tone}>
              {look.title}
            </AppText>
            <AppText variant="caption" color={color.parch300}>
              {look.text}
            </AppText>
          </View>
        </View>
        {look.canAsk && (
          <Button
            label="Activer les notifications"
            onPress={() => {
              playSound("tap");
              void requestNotificationPermission();
            }}
            style={styles.action}
          />
        )}
        {settingsAsButton ? (
          <Button
            label="Ouvrir les réglages du téléphone"
            variant="secondary"
            onPress={openSystemSettings}
            style={styles.action}
          />
        ) : (
          permission.status !== "unknown" &&
          permission.status !== "unsupported" && (
            <TextButton
              label="Ouvrir les réglages du téléphone"
              onPress={openSystemSettings}
              style={styles.link}
            />
          )
        )}
      </Card>

      <SectionHeader title="Partie" />
      <Card>
        <AppText variant="body" color={color.parch300}>
          {"Efface toute ta progression\u00A0: héros, objets, bataillons, missions et histoire."}
        </AppText>
        <Button
          label="Réinitialiser la partie"
          variant="danger"
          onPress={confirmReset}
          disabled={resetting}
          style={styles.action}
        />
      </Card>

      {DEV_TOOLS && <DevSection />}

      <SectionHeader title="À propos" />
      <Card>
        <AppText variant="h3">{GAME_TITLE}</AppText>
        {version !== undefined && version !== "" && (
          <AppText variant="caption" color={color.parch300} style={styles.aboutLine}>
            {`Version ${version}`}
          </AppText>
        )}
        <AppText variant="caption" color={color.parch300} style={styles.aboutLine}>
          {aboutStorageText(Platform.OS)}
        </AppText>
      </Card>

    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  firstSection: { marginTop: space.s8 },
  statusRow: { flexDirection: "row", alignItems: "flex-start", gap: space.s12 },
  statusTexts: { flex: 1, gap: space.s4 },
  switches: { paddingVertical: space.s4 },
  dev: { gap: space.s12 },
  switchRow: { minHeight: size.touch, paddingVertical: space.s8, flexDirection: "row", alignItems: "center", gap: space.s12 },
  switch: { pointerEvents: "none" },
  action: { marginTop: space.s16 },
  link: { marginTop: space.s4, alignSelf: "flex-start" },
  aboutLine: { marginTop: space.s4 },
});
