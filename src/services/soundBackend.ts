// Sortie audio du téléphone : expo-audio. La logique (réglage, doublons, choix du son) vit dans sound.ts.
// Le jeu ne fait que LIRE des sons courts : jamais de micro (la permission est retirée dans app.json),
// jamais de lecture en arrière-plan, et la musique du joueur continue par-dessous.
import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import type { AudioPlayer } from "expo-audio";
import { AppState, Platform } from "react-native";

import type { SoundBackend, SoundId } from "./sound";
import { SOUND_ASSETS } from "./soundAssets";

/** Lecteurs gardés prêts. Chacun occupe un décodeur du téléphone : on libère le moins récemment utilisé. */
const MAX_PLAYERS = 12;

export function createSoundBackend(): SoundBackend {
  /** Du moins récemment au plus récemment utilisé (ordre d'insertion d'une Map). */
  const players = new Map<SoundId, AudioPlayer>();
  let modeReady = false;
  let modeSetting: Promise<void> | null = null;

  // À faire AVANT le premier son : sans « mixWithOthers », Android couperait la musique du joueur.
  function setMode(): Promise<void> {
    modeSetting ??= setAudioModeAsync({
      interruptionMode: "mixWithOthers",
      shouldPlayInBackground: false,
      // iPhone : l'interrupteur « silencieux » fait taire le jeu. Android : le volume des médias suffit.
      playsInSilentMode: Platform.OS === "android",
    })
      .catch(() => undefined)
      .then(() => {
        modeReady = true;
      });
    return modeSetting;
  }

  function makeRoom(): void {
    while (players.size >= MAX_PLAYERS) {
      const idle = [...players].find(([, player]) => !player.playing) ?? [...players][0];
      players.delete(idle[0]);
      idle[1].remove();
    }
  }

  function start(id: SoundId): void {
    const ready = players.get(id);
    if (ready) {
      players.delete(id);
      players.set(id, ready);
      ready.seekTo(0).catch(() => undefined);
      ready.play();
      return;
    }
    makeRoom();
    const player = createAudioPlayer(SOUND_ASSETS[id]);
    players.set(id, player);
    player.play();
  }

  return {
    play(id) {
      if (AppState.currentState !== "active") return;
      if (modeReady) {
        start(id);
        return;
      }
      setMode()
        .then(() => start(id))
        .catch((e: unknown) => {
          if (__DEV__) console.warn(`Son « ${id} » : lecture impossible`, e);
        });
    },
  };
}
