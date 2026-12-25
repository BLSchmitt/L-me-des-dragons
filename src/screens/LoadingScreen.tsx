// Avant le jeu : chargement de la partie, ou écran bloquant « Sauvegarde illisible » quand le
// téléphone n'a pas pu lire (ou mettre à l'abri) la sauvegarde. Rien n'est écrit tant que le joueur
// n'a pas choisi : « Réessayer » relit, « Recommencer une partie » repart de zéro après confirmation.
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { AppText, Button, Icon, ScreenFrame, confirmDestructive } from "../components";
import { BrassGear } from "../components/BrassGear";
import { Loop } from "../components/Loop";
import { resetGame, retryLoad, useHydration } from "../state/store";
import { color, space } from "../theme";
import { GAME_TITLE } from "./shared";

/** Délai avant d'afficher l'indicateur : un chargement normal est plus court et ne montre que le titre. */
const SPINNER_DELAY_MS = 400;

function Loading(): React.JSX.Element {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SPINNER_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <ScreenFrame scroll={false} toast={false} contentStyle={styles.centered}>
      <AppText variant="h1" align="center" accessibilityRole="header">
        {GAME_TITLE}
      </AppText>
      {/* Hauteur réservée : le titre ne bouge pas quand l'indicateur apparaît. */}
      <View style={styles.status}>
        {slow && (
          <>
            <Loop kind="turn">
              <BrassGear size={space.s40} spokes />
            </Loop>
            <AppText variant="caption" color={color.parch300} align="center">
              Chargement de ta partie…
            </AppText>
          </>
        )}
      </View>
    </ScreenFrame>
  );
}

function LoadError(): React.JSX.Element {
  const [busy, setBusy] = useState(false);
  const [failedAgain, setFailedAgain] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const retry = (): void => {
    if (busy) return;
    setBusy(true);
    setFailedAgain(false);
    void retryLoad().then((result) => {
      // Lecture réussie : l'écran est remplacé par le jeu, il n'y a plus rien à mettre à jour ici.
      if (!mounted.current) return;
      setBusy(false);
      setFailedAgain(result === null);
    });
  };

  const restart = (): void => {
    if (busy) return;
    setBusy(true);
    void resetGame().then(() => {
      if (mounted.current) setBusy(false);
    });
  };

  const confirmRestart = (): void => {
    confirmDestructive({
      title: "Recommencer une partie\u00A0?",
      message: "L'ancienne partie sera effacée. Cette action est définitive.",
      confirmLabel: "Recommencer",
      onConfirm: restart,
    });
  };

  return (
    <ScreenFrame toast={false} contentStyle={styles.error}>
      <View style={styles.message}>
        <Icon name="alert" size={space.s40} color={color.rust300} />
        <AppText variant="h2" align="center" accessibilityRole="header">
          Sauvegarde illisible
        </AppText>
        <AppText variant="body" color={color.parch300} align="center">
          {
            "Le téléphone n'a pas pu lire ta sauvegarde. Réessaie\u00A0; si le problème persiste, tu peux recommencer une partie."
          }
        </AppText>
        {failedAgain && !busy && (
          <AppText variant="caption" color={color.rust300} align="center" accessibilityLiveRegion="polite">
            La lecture a encore échoué.
          </AppText>
        )}
        {busy && <ActivityIndicator color={color.brass500} />}
      </View>
      <View style={styles.actions}>
        <Button label="Réessayer" onPress={retry} disabled={busy} />
        <Button label="Recommencer une partie" variant="danger" onPress={confirmRestart} disabled={busy} />
      </View>
    </ScreenFrame>
  );
}

/** Écran affiché tant que `useHydration()` ne vaut pas "ready". Sans props : il lit l'état lui-même. */
export function LoadingScreen(): React.JSX.Element {
  const hydration = useHydration();
  return hydration === "error" ? <LoadError /> : <Loading />;
}

const styles = StyleSheet.create({
  centered: { alignItems: "center", justifyContent: "center", gap: space.s24 },
  status: { minHeight: space.s40 * 2, alignItems: "center", gap: space.s12 },
  error: { flexGrow: 1, justifyContent: "center", paddingVertical: space.s32, gap: space.s32 },
  message: { alignItems: "center", gap: space.s12 },
  actions: { gap: space.s12 },
});
