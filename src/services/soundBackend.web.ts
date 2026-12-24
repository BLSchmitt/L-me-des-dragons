// Sortie audio du navigateur (Metro choisit ce fichier pour la cible « web ») : Web Audio plutôt
// qu'expo-audio, dont les balises <audio> partent en retard sur Safari. expo-audio reste hors du bundle web.
//
// Un navigateur refuse tout son avant le premier geste sur la page : jusque-là, les sons demandés sont
// abandonnés en silence, jamais mis en attente (ils partiraient tous d'un coup). Rien n'est téléchargé
// tant qu'aucun son n'est joué : réglage coupé, le joueur ne paie rien.
import { Asset } from "expo-asset";

import { SOUND_IDS } from "./sound";
import type { SoundBackend, SoundId } from "./sound";
import { SOUND_ASSETS } from "./soundAssets";

/** Au-delà de ce délai (ms : téléchargement, réveil de la sortie audio), le son n'a plus de sens. */
const TOO_LATE_MS = 400;
/** Gestes que les navigateurs acceptent comme autorisation. */
const GESTURES = ["pointerup", "touchend", "mousedown", "click", "keydown"] as const;

interface Clip {
  buffer: AudioBuffer;
  /** Silence ajouté au début par l'encodeur MP3 (s) : certains navigateurs le laissent, on le saute. */
  offset: number;
}

type AudioContextClass = typeof AudioContext;

function audioContextClass(): AudioContextClass | undefined {
  if (typeof window === "undefined") return undefined;
  return window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextClass }).webkitAudioContext;
}

function leadingSilence(buffer: AudioBuffer): number {
  const samples = buffer.getChannelData(0);
  const first = samples.findIndex((v) => Math.abs(v) > 0.002);
  return Math.max(0, first / buffer.sampleRate - 0.001);
}

export function createSoundBackend(): SoundBackend {
  const Context = audioContextClass();
  if (!Context) return { play: () => undefined };

  let context: AudioContext | null = null;
  let touched = false;
  let preloaded = false;
  const clips = new Map<SoundId, Clip>();
  const loading = new Map<SoundId, Promise<Clip>>();

  for (const gesture of GESTURES) {
    window.addEventListener(
      gesture,
      () => {
        touched = true;
        // Safari suspend la sortie après un appel ou un changement d'application : un geste la réveille.
        if (context && context.state !== "running") context.resume().catch(() => undefined);
      },
      { capture: true, passive: true },
    );
  }

  function load(ctx: AudioContext, id: SoundId): Promise<Clip> {
    const pending = loading.get(id);
    if (pending) return pending;
    const task = (async () => {
      const response = await fetch(Asset.fromModule(SOUND_ASSETS[id]).uri);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const bytes = await response.arrayBuffer();
      // Forme à rappels : la seule que connaissent les anciens Safari.
      const buffer = await new Promise<AudioBuffer>((resolve, reject) => {
        ctx.decodeAudioData(bytes, resolve, reject)?.catch(reject);
      });
      const clip = { buffer, offset: leadingSilence(buffer) };
      clips.set(id, clip);
      return clip;
    })();
    loading.set(id, task);
    task.catch(() => loading.delete(id)); // coupure de réseau : on réessaiera la prochaine fois
    return task;
  }

  /** Au premier son joué, on va chercher les autres, un par un, pour qu'ils partent ensuite sans attente. */
  async function preload(ctx: AudioContext): Promise<void> {
    if (preloaded) return;
    preloaded = true;
    for (const id of SOUND_IDS) await load(ctx, id).catch(() => undefined);
  }

  function start(ctx: AudioContext, clip: Clip): void {
    const source = ctx.createBufferSource();
    source.buffer = clip.buffer;
    source.connect(ctx.destination);
    source.start(0, clip.offset);
  }

  return {
    play(id) {
      if (!touched) return;
      const ctx = (context ??= new Context());
      const clip = clips.get(id);
      if (clip && ctx.state === "running") {
        start(ctx, clip);
        return;
      }
      const askedAt = performance.now();
      const awake = ctx.state === "running" ? Promise.resolve() : ctx.resume();
      Promise.all([clip ?? load(ctx, id), awake])
        .then(([loaded]) => {
          if (performance.now() - askedAt <= TOO_LATE_MS) start(ctx, loaded);
          return preload(ctx);
        })
        .catch(() => undefined);
    },
  };
}
