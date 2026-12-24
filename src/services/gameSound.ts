// Bruitages, côté application : c'est CE module que les écrans importent.
// Il branche le lecteur pur (sound.ts) sur la vraie sortie audio et sur le réglage « Sons ».
// Il dépend d'expo-audio : ne jamais l'importer depuis un fichier que les tests chargent.
import { getPrefs } from "../state/store";
import { createSoundPlayer } from "./sound";
import type { SoundId } from "./sound";
import { createSoundBackend } from "./soundBackend";

export { soundForChest, soundForHero, soundForSlot, soundForTroop } from "./sound";
export type { SoundId } from "./sound";

const player = createSoundPlayer(createSoundBackend(), {
  isEnabled: () => getPrefs().sound,
  warn: (message, error) => {
    if (__DEV__) console.warn(message, error);
  },
});

/** Joue un bruitage. Ne lève jamais, n'attend rien, ne fait rien si le réglage « Sons » est coupé. */
export function playSound(id: SoundId): void {
  player.play(id);
}
