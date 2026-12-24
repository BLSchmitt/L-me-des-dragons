// Tests des bruitages : lecteur pur avec une fausse sortie audio, et présence des fichiers du dépôt.
// Aucun import de React Native ni d'expo-*.
import {
  SAME_SOUND_GAP_MS,
  SOUND_IDS,
  SoundId,
  createSoundPlayer,
  isSoundId,
  soundForChest,
  soundForHero,
  soundForSlot,
  soundForTroop,
} from "./sound";

// Modules de Node, déclarés à la main : le projet n'installe pas ses types (l'application n'y a pas accès).
declare const __dirname: string;
const { readFileSync, readdirSync, statSync } = require("fs") as {
  readFileSync(path: string): Uint8Array;
  readdirSync(path: string): string[];
  statSync(path: string): { size: number };
};
const { createHash } = require("crypto") as {
  createHash(name: "sha256"): { update(data: Uint8Array): { digest(encoding: "hex"): string } };
};

const FOLDER = `${__dirname}/../../assets/sounds`;
const MAX_TOTAL_BYTES = 700 * 1024;

function setup() {
  const clock = { now: 1_000 };
  const settings = { sound: true };
  const played: SoundId[] = [];
  const warnings: string[] = [];
  const output = { broken: false };
  const player = createSoundPlayer(
    {
      play(id) {
        if (output.broken) throw new Error("sortie audio perdue");
        played.push(id);
      },
    },
    { isEnabled: () => settings.sound, now: () => clock.now, warn: (message) => warnings.push(message) },
  );
  return { clock, settings, played, warnings, output, player };
}

describe("choix du son", () => {
  it("chaque héros a sa signature ; un héros sans signature prend la neutre", () => {
    for (const id of ["pierre", "chamane", "prince", "mercenaire", "eclaireuse", "apprentie", "gnoll", "champion_nuit"]) {
      expect(soundForHero(id)).toBe(`hero_${id}`);
    }
    expect(soundForHero("inconnu")).toBe("hero_default");
    expect(soundForHero("")).toBe("hero_default");
  });

  it("chaque type de bataillon a son recrutement ; un type inconnu prend « merge »", () => {
    for (const id of ["fantassins", "archers_chasseurs", "mages"]) expect(soundForTroop(id)).toBe(`recruit_${id}`);
    expect(soundForTroop("griffons")).toBe("merge");
  });

  it("emplacements d'équipement et raretés de coffre donnent tous un son existant", () => {
    const ids = [
      ...(["weapon", "armor", "trinket"] as const).map(soundForSlot),
      ...(["vert", "bleu", "violet", "or"] as const).map(soundForChest),
    ];
    expect(ids.every(isSoundId)).toBe(true);
    expect(new Set(ids).size).toBe(7);
  });
});

describe("lecteur", () => {
  it("joue le son demandé, et superpose des sons différents", () => {
    const t = setup();
    t.player.play("tap");
    t.player.play("launch");
    expect(t.played).toEqual(["tap", "launch"]);
  });

  it("le même son redemandé aussitôt est un doublon ; passé le délai, il repart", () => {
    const t = setup();
    t.player.play("tap");
    t.clock.now += SAME_SOUND_GAP_MS - 1;
    t.player.play("tap");
    expect(t.played).toHaveLength(1);
    t.clock.now += 1;
    t.player.play("tap");
    expect(t.played).toHaveLength(2);
  });

  it("l'heure du téléphone recule : le son n'est pas bloqué", () => {
    const t = setup();
    t.player.play("tap");
    t.clock.now -= 3_600_000;
    t.player.play("tap");
    expect(t.played).toHaveLength(2);
  });

  it("réglage coupé : silence ; remis, le son repart tout de suite", () => {
    const t = setup();
    t.settings.sound = false;
    t.player.play("tap");
    expect(t.played).toEqual([]);
    t.settings.sound = true;
    t.player.play("tap");
    expect(t.played).toEqual(["tap"]);
  });

  it("une sortie audio en panne ne lève jamais et n'empêche pas le son suivant", () => {
    const t = setup();
    t.output.broken = true;
    expect(() => t.player.play("coin")).not.toThrow();
    expect(t.warnings).toEqual(["Son « coin » : lecture impossible"]);
    t.output.broken = false;
    t.player.play("xp");
    expect(t.played).toEqual(["xp"]);
  });

  it("un identifiant inconnu (venu d'une donnée) est ignoré", () => {
    const t = setup();
    t.player.play("licorne" as SoundId);
    expect(t.played).toEqual([]);
  });
});

describe("fichiers de assets/sounds", () => {
  const manifest = JSON.parse(String(readFileSync(`${FOLDER}/manifest.json`))) as Record<string, { ms: number; mp3: string }>;

  it("un fichier par identifiant, aucun en trop", () => {
    const files = readdirSync(FOLDER).filter((name) => name.endsWith(".mp3"));
    expect(files.sort()).toEqual(SOUND_IDS.map((id) => `${id}.mp3`).sort());
    expect(Object.keys(manifest).sort()).toEqual([...SOUND_IDS].sort());
  });

  it.each([...SOUND_IDS])("%s : durée prévue, fichier intact, déclaré pour Metro", (id) => {
    expect(manifest[id].ms).toBeGreaterThanOrEqual(80);
    expect(manifest[id].ms).toBeLessThanOrEqual(1600);
    expect(createHash("sha256").update(readFileSync(`${FOLDER}/${id}.mp3`)).digest("hex")).toBe(manifest[id].mp3);
    const assets = String(readFileSync(`${__dirname}/soundAssets.ts`));
    expect(assets).toContain(`  ${id}: require("../../assets/sounds/${id}.mp3"),`);
  });

  it("l'ensemble reste léger", () => {
    const total = SOUND_IDS.reduce((sum, id) => sum + statSync(`${FOLDER}/${id}.mp3`).size, 0);
    expect(total).toBeLessThan(MAX_TOTAL_BYTES);
  });
});
