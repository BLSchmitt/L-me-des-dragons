// Réglages : état des notifications (et accès aux réglages du téléphone), remise à zéro de la partie
// avec confirmation native, à propos (version).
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
import { useNavActions, useToast } from "../nav";
import {
  openNotificationSettings,
  refreshNotificationPermission,
  requestNotificationPermission,
  resetGame,
  setChestAnimation,
  useNotificationPermission,
  usePrefs,
} from "../state/store";
import type { NotificationPermissionStatus } from "../state/store";
import { color, space } from "../theme";
import { GAME_TITLE, aboutStorageText, notificationStatusText } from "./shared";

/** Couleur du titre et de la cloche selon l'état AFFICHÉ de la permission (textes : ./shared, testés). */
const STATUS_TONE: Record<NotificationPermissionStatus, string> = {
  granted: color.verd300,
  denied: color.rust300,
  undetermined: color.brass300,
  unknown: color.parch300,
  unsupported: color.parch300,
};

export function SettingsScreen(): React.JSX.Element {
  const { pop, resetTo } = useNavActions();
  const toast = useToast();
  const { chestAnimation } = usePrefs();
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
    void resetGame().then(() => {
      if (mounted.current) setResetting(false);
      resetTo("home");
      toast.show("Partie réinitialisée.");
    });
  };

  const confirmReset = (): void => {
    confirmDestructive({
      title: "Réinitialiser la partie\u00A0?",
      message:
        "Toute ta progression sera effacée\u00A0: héros, objets, missions en cours et histoire. Cette action est définitive.",
      confirmLabel: "Tout effacer",
      onConfirm: doReset,
    });
  };

  return (
    <ScreenFrame header={<AppHeader title="Réglages" onBack={pop} />}>
      <SectionHeader title="Notifications" style={styles.firstSection} />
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
            onPress={() => void requestNotificationPermission()}
            style={styles.action}
          />
        )}
        {settingsAsButton ? (
          <Button
            label="Ouvrir les réglages du téléphone"
            variant="secondary"
            onPress={() => void openNotificationSettings()}
            style={styles.action}
          />
        ) : (
          permission.status !== "unknown" &&
          permission.status !== "unsupported" && (
            <TextButton
              label="Ouvrir les réglages du téléphone"
              onPress={() => void openNotificationSettings()}
              style={styles.link}
            />
          )
        )}
      </Card>

      <SectionHeader title="Coffres" />
      <Card>
        <Pressable
          onPress={() => setChestAnimation(!chestAnimation)}
          accessibilityRole="switch"
          accessibilityState={{ checked: chestAnimation }}
          accessibilityLabel="Ouverture animée des coffres"
          style={styles.switchRow}
          testID="setting-chest-animation"
        >
          <View style={styles.statusTexts}>
            <AppText variant="bodyStrong">Ouverture animée</AppText>
            <AppText variant="caption" color={color.parch300}>
              Sans elle, un appui montre tout de suite les récompenses.
            </AppText>
          </View>
          {/* Le bouton entier bascule : l'interrupteur n'en est que l'image. */}
          <View style={styles.switch}>
            <Switch value={chestAnimation} trackColor={{ false: color.ink600, true: color.brass500 }} thumbColor={color.parch100} />
          </View>
        </Pressable>
      </Card>

      <SectionHeader title="Partie" />
      <Card>
        <AppText variant="body" color={color.parch300}>
          {"Efface toute ta progression\u00A0: héros, objets, missions et histoire."}
        </AppText>
        <Button
          label="Réinitialiser la partie"
          variant="danger"
          onPress={confirmReset}
          disabled={resetting}
          style={styles.action}
        />
      </Card>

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
  switchRow: { flexDirection: "row", alignItems: "center", gap: space.s12 },
  switch: { pointerEvents: "none" },
  action: { marginTop: space.s16 },
  link: { marginTop: space.s4, alignSelf: "flex-start" },
  aboutLine: { marginTop: space.s4 },
});
