// Bruitages du jeu : la liste des sons, quel son pour quel héros, bataillon, objet ou coffre, et le
// lecteur qui décide de jouer ou non. Ce fichier est PUR (aucun import d'expo-* ni de React Native) :
// la sortie audio est injectée sous la forme `SoundBackend`.
// Les écrans, eux, importent tout depuis ./gameSound (lecteur réel, branché sur le réglage « Sons »).
// Les fichiers viennent de scripts/make_sounds.py : un identifiant = un MP3 de assets/sounds.

export const SOUND_IDS = [
  // Interface
  "tap",
  "sheet_open",
  "back",
  "page",
  "deny",
  "place",
  "remove",
  // Missions
  "launch",
  "ready",
  "success",
  "failure",
  // Scène de fin de mission, puis le verdict
  "battle_enter",
  "battle_force",
  "battle_blade",
  "battle_bolt",
  "battle_banner",
  "verdict_cross",
  "verdict_triumph",
  // Coffres et récompenses
  "chest_shake",
  "chest_open_vert",
  "chest_open_bleu",
  "chest_open_violet",
  "chest_open_or",
  "coin",
  "xp",
  "level_up",
  "unlock",
  // Rencontres
  "decision",
  "join",
  // Équipement
  "equip_weapon",
  "equip_armor",
  "equip_trinket",
  "unequip",
  "consumable",
  // Bataillons
  "recruit_fantassins",
  "recruit_archers_chasseurs",
  "recruit_mages",
  "merge",
  "cap_up",
  // Signatures des héros
  "hero_pierre",
  "hero_chamane",
  "hero_prince",
  "hero_mercenaire",
  "hero_eclaireuse",
  "hero_apprentie",
  "hero_gnoll",
  "hero_champion_nuit",
  "hero_default",
] as const;

export type SoundId = (typeof SOUND_IDS)[number];

const KNOWN: ReadonlySet<string> = new Set(SOUND_IDS);

export function isSoundId(id: string): id is SoundId {
  return KNOWN.has(id);
}

/** Signature d'un héros, à jouer quand on le choisit ; signature neutre s'il n'a pas encore la sienne. */
export function soundForHero(heroId: string): SoundId {
  const id = `hero_${heroId}`;
  return isSoundId(id) ? id : "hero_default";
}

/** Recrutement d'un bataillon ; un type sans son à lui prend celui de deux groupes qui se rejoignent. */
export function soundForTroop(typeId: string): SoundId {
  const id = `recruit_${typeId}`;
  return isSoundId(id) ? id : "merge";
}

export function soundForSlot(slot: "weapon" | "armor" | "trinket"): SoundId {
  return `equip_${slot}`;
}

export function soundForChest(rarity: "vert" | "bleu" | "violet" | "or"): SoundId {
  return `chest_open_${rarity}`;
}

/** Sortie audio. `play` rend la main tout de suite et reprend le son depuis son début. */
export interface SoundBackend {
  play(id: SoundId): void;
}

export interface SoundPlayerOptions {
  /** Réglage « Sons », relu à chaque appel (défaut : toujours actif). */
  isEnabled?: () => boolean;
  now?: () => number;
  /** Diagnostic des erreurs avalées. */
  warn?: (message: string, error: unknown) => void;
}

export interface SoundPlayer {
  play(id: SoundId): void;
}

/** Le même son redemandé avant ce délai (ms) est un doublon : deux appuis, deux rendus. */
export const SAME_SOUND_GAP_MS = 40;

/**
 * Lecteur de bruitages : muet quand le réglage est coupé, sans doublon, et qui ne lève JAMAIS (un son
 * qui ne part pas ne doit rien changer au jeu). Des sons différents peuvent se superposer.
 */
export function createSoundPlayer(backend: SoundBackend, options: SoundPlayerOptions = {}): SoundPlayer {
  const { isEnabled = () => true, now = Date.now, warn = () => undefined } = options;
  const lastPlayed = new Map<SoundId, number>();
  return {
    play(id) {
      try {
        if (!isEnabled() || !isSoundId(id)) return;
        const at = now();
        const elapsed = at - (lastPlayed.get(id) ?? -Infinity);
        // `elapsed` négatif : l'heure du téléphone a reculé, ce n'est pas un doublon.
        if (elapsed >= 0 && elapsed < SAME_SOUND_GAP_MS) return;
        lastPlayed.set(id, at);
        backend.play(id);
      } catch (e) {
        warn(`Son « ${id} » : lecture impossible`, e);
      }
    },
  };
}
