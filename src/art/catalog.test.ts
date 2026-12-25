// Le catalogue des illustrations : mêmes sujets que le jeu et que les illustrateurs, noms et replis,
// choix du joueur, apparences. Aucune image n'est chargée ici.
import { content } from "../data";
import {
  BASE_SKIN,
  DEFAULT_ART,
  HEALTH_BANDS,
  MAX_PICKS,
  PACKS,
  PACK_IDS,
  SKINS,
  cleanArt,
  cutoutNames,
  findArt,
  findInPack,
  foeKey,
  frameNames,
  frameTier,
  heroKey,
  isArtKey,
  isElite,
  packFor,
  portraitName,
  portraitNames,
  resolveSkin,
  sameArt,
  sceneKey,
  troopKey,
  withArtPack,
  withArtPick,
} from "./catalog";
import type { ArtChoice, ArtImages, PackId, SkinDef } from "./catalog";

// Modules de Node, déclarés à la main : le projet n'installe pas ses types (l'application n'y a pas accès).
declare const __dirname: string;
declare const process: { execPath: string };
const { execFileSync } = require("child_process") as {
  execFileSync(file: string, args: string[], options: { cwd: string; encoding: "utf8" }): string;
};

interface Subjects {
  PACK_IDS: string[];
  SUBJECTS: Record<"heroes" | "veterans" | "troops" | "foes" | "scenes", string[]>;
  HERO_SKINS: Record<string, string[]>;
  BANDS: string[];
  TIERS: string[];
}

/** Ce que les paquets savent dessiner : un module ES, lu par Node lui-même (Jest ne charge que du CommonJS). */
const subjects = JSON.parse(
  execFileSync(process.execPath, ["--input-type=module", "-e", 'import * as s from "./art/subjects.mjs"; console.log(JSON.stringify(s));'], {
    cwd: `${__dirname}/../..`,
    encoding: "utf8",
  }),
) as Subjects;

const sorted = (ids: Iterable<string>): string[] => [...ids].sort();

describe("les illustrateurs dessinent exactement ce que le jeu montre (art/subjects.mjs)", () => {
  const heroes = Object.values(content.heroes);

  it("héros et vétérans", () => {
    expect(sorted(subjects.SUBJECTS.heroes)).toEqual(sorted(heroes.filter((hero) => hero.role !== "veteran").map((hero) => hero.id)));
    expect(sorted(subjects.SUBJECTS.veterans)).toEqual(sorted(heroes.filter((hero) => hero.role === "veteran").map((hero) => hero.id)));
  });

  it("bataillons, adversaires et décors", () => {
    expect(sorted(subjects.SUBJECTS.troops)).toEqual(sorted(Object.keys(content.troopTypes)));
    expect(sorted(subjects.SUBJECTS.foes)).toEqual(sorted(Object.keys(content.foes)));
    expect(sorted(subjects.SUBJECTS.scenes)).toEqual(sorted(Object.keys(content.scenes)));
  });

  it("paquets, bandes de vie et rangs de cadre", () => {
    expect(subjects.PACK_IDS).toEqual(PACK_IDS);
    expect(subjects.BANDS).toEqual(HEALTH_BANDS);
    expect(subjects.TIERS).toEqual([frameTier(1), frameTier(99)]);
  });

  it("apparences : chaque voie d'un héros a la sienne, et chaque apparence du catalogue est dessinée", () => {
    const ofPaths = heroes.flatMap((hero) => (hero.paths ?? []).map((path) => `${hero.id}.${path.skin}`));
    expect(sorted(SKINS.filter((skin) => skin.source === "voie").map((skin) => `${skin.heroId}.${skin.id}`))).toEqual(sorted(ofPaths));
    const drawn = Object.entries(subjects.HERO_SKINS).flatMap(([heroId, skins]) => skins.filter((id) => id !== BASE_SKIN).map((id) => `${heroId}.${id}`));
    expect(sorted(drawn)).toEqual(sorted(SKINS.map((skin) => `${skin.heroId}.${skin.id}`)));
    for (const skin of SKINS) if (skin.source === "equipement") expect(Object.keys(content.items)).toContain(skin.itemId);
  });
});

describe("noms des images", () => {
  it("portrait : apparence, puis état", () => {
    expect(portraitName("pierre", { skin: "tempete", wounded: true, elite: true })).toBe("heroes/pierre.tempete.elite_blesse");
    expect(portraitName("pierre", { elite: true })).toBe("heroes/pierre.elite");
    expect(portraitName("pierre", { wounded: true })).toBe("heroes/pierre.blesse");
    expect(portraitName("pierre")).toBe("heroes/pierre.sain");
    expect(portraitName("veteran_brumes", { elite: true, wounded: true, veteran: true })).toBe("heroes/veteran_brumes.blesse");
    expect(portraitName("veteran_brumes", { elite: true, veteran: true })).toBe("heroes/veteran_brumes.sain");
  });

  it("replis : l'état absent devient « sain », l'apparence absente devient « base », puis plus rien", () => {
    const only = (...names: string[]) => (name: string): boolean => names.includes(name);
    const look = { skin: "tempete", wounded: true, elite: true };
    expect(portraitNames("pierre", look)).toHaveLength(8);
    expect(portraitName("pierre", look, only("heroes/pierre.tempete.sain", "heroes/pierre.elite_blesse"))).toBe("heroes/pierre.tempete.sain");
    expect(portraitName("pierre", look, only("heroes/pierre.elite", "heroes/pierre.blesse"))).toBe("heroes/pierre.blesse");
    expect(portraitName("pierre", look, only("heroes/pierre.sain"))).toBe("heroes/pierre.sain");
    expect(portraitName("pierre", look, only("heroes/gnoll.sain"))).toBeNull();
  });

  it("silhouette détourée et cadre", () => {
    expect(cutoutNames("pierre")).toEqual(["heroes/pierre.detoure"]);
    expect(cutoutNames("pierre", "marteau")).toEqual(["heroes/pierre.marteau.detoure", "heroes/pierre.detoure"]);
    expect(frameNames("brise", "orne")).toEqual(["frames/orne.brise", "frames/simple.brise"]);
    expect(frameNames("grave", "simple")).toEqual(["frames/simple.grave"]);
  });

  it("cadre orné à partir du niveau 4, portrait « élite » à partir du niveau 5", () => {
    expect([1, 3, 4, 5].map(frameTier)).toEqual(["simple", "simple", "orne", "orne"]);
    expect([1, 4, 5, 9].map(isElite)).toEqual([false, false, true, true]);
  });
});

describe("choix d'une image", () => {
  const images: ArtImages<string> = {
    vitrail: { "heroes/pierre.sain": "vitrail pierre", "foes/troll": "vitrail troll" },
    papier: { "heroes/pierre.sain": "papier pierre" },
    encre: { "heroes/pierre.blesse": "encre pierre blessé" },
    songe: {},
    figurine: { "foes/troll": "figurine troll" },
    affiche: {},
    aeronef: {},
    vapeur: {},
    automate: {},
    machine: {},
  };
  const art = (pack: PackId, picks: ArtChoice["picks"] = {}): ArtChoice => ({ pack, picks });

  it("le paquet choisi passe d'abord, avec ses replis ; à défaut, le premier autre paquet qui a l'image", () => {
    const wounded = portraitNames("pierre", { wounded: true });
    expect(findArt(images, art("papier"), heroKey("pierre"), wounded)).toBe("papier pierre");
    expect(findArt(images, art("encre"), heroKey("pierre"), wounded)).toBe("encre pierre blessé");
    expect(findArt(images, art("songe"), heroKey("pierre"), ["heroes/pierre.sain"])).toBe("vitrail pierre");
    expect(findArt(images, art("papier"), foeKey("golem"), ["foes/golem"])).toBeNull();
  });

  it("un choix particulier l'emporte sur le paquet général, pour son sujet seulement", () => {
    const mixed = art("vitrail", { "foe:troll": "figurine" });
    expect(findArt(images, mixed, foeKey("troll"), ["foes/troll"])).toBe("figurine troll");
    expect(findArt(images, mixed, heroKey("pierre"), ["heroes/pierre.sain"])).toBe("vitrail pierre");
  });

  it("dans un seul paquet, rien n'est emprunté ; un nom hérité d'Object n'est pas une image", () => {
    expect(findInPack(images, "songe", ["heroes/pierre.sain"])).toBeNull();
    expect(findInPack(images, "papier", ["toString", "constructor"])).toBeNull();
  });
});

describe("choix du joueur", () => {
  it("dix paquets, nommés et décrits en une ligne ; « papier » par défaut", () => {
    expect(new Set(PACKS.map((pack) => pack.name)).size).toBe(10);
    for (const pack of PACKS) expect(pack.description).toMatch(/^.{10,60}\.$/);
    expect(DEFAULT_ART).toEqual({ pack: "papier", picks: {} });
  });

  it("une clé par sujet", () => {
    expect([heroKey("pierre"), troopKey("mages"), foeKey("troll"), sceneKey("ravin")]).toEqual(["hero:pierre", "troop:mages", "foe:troll", "scene:ravin"]);
    const keys = [
      ...Object.keys(content.heroes).map(heroKey),
      ...Object.keys(content.troopTypes).map(troopKey),
      ...Object.keys(content.foes).map(foeKey),
      ...Object.keys(content.scenes).map(sceneKey),
      "frame",
      "backdrop",
    ];
    expect(keys.filter((key) => !isArtKey(key))).toEqual([]);
    expect(keys.length).toBeLessThan(MAX_PICKS);
    for (const bad of ["pierre", "hero:", "hero:Pierre", "item:epee", "__proto__", "frame:orne", 3, null]) expect(isArtKey(bad)).toBe(false);
  });

  it("choisir, puis rendre au paquet général ; changer de paquet efface tout", () => {
    const one = withArtPick(DEFAULT_ART, "hero:pierre", "encre");
    expect([packFor(one, "hero:pierre"), packFor(one, "hero:gnoll")]).toEqual(["encre", "papier"]);
    expect(withArtPick(one, "hero:pierre", null)).toEqual(DEFAULT_ART);
    expect(withArtPick(one, "hero:pierre", "papier")).toEqual(DEFAULT_ART);
    expect(withArtPack(one, "songe")).toEqual({ pack: "songe", picks: {} });
    expect(withArtPack(one, "papier")).toEqual(DEFAULT_ART);
    expect(DEFAULT_ART.picks).toEqual({});
  });

  it("même référence quand rien ne change, ou quand la demande n'a pas de sens", () => {
    const one = withArtPick(DEFAULT_ART, "frame", "encre");
    expect(withArtPick(one, "frame", "encre")).toBe(one);
    expect(withArtPick(one, "hero:pierre", null)).toBe(one);
    expect(withArtPick(one, "n_importe", "encre")).toBe(one);
    expect(withArtPick(one, "frame", "aquarelle" as PackId)).toBe(one);
    expect(withArtPack(DEFAULT_ART, "papier")).toBe(DEFAULT_ART);
    expect(withArtPack(one, "aquarelle" as PackId)).toBe(one);
    expect(sameArt(one, { pack: "papier", picks: { frame: "encre" } })).toBe(true);
    expect(sameArt(one, { pack: "papier", picks: { backdrop: "encre" } })).toBe(false);
  });

  it("un choix enregistré est nettoyé sans jamais lever", () => {
    for (const bad of [undefined, null, 4, "songe", [], { pack: 3, picks: 5 }]) expect(cleanArt(bad)).toEqual(DEFAULT_ART);
    const huge = Object.fromEntries(Array.from({ length: 5000 }, (_, i) => [`hero:h${i}`, "encre"]));
    expect(Object.keys(cleanArt({ pack: "songe", picks: huge }).picks)).toHaveLength(MAX_PICKS);
  });
});

describe("apparences", () => {
  // Rien de tout cela n'existe encore dans le jeu : ce sont des exemples de ce qu'on pourra ajouter.
  const examples: SkinDef[] = [
    ...SKINS,
    { id: "hiver", heroId: "pierre", name: "Manteau d'hiver", source: "saison" },
    { id: "dore", heroId: "pierre", name: "Habit doré", source: "boutique" },
    { id: "armure_runique", heroId: "pierre", name: "Armure runique", source: "equipement", itemId: "armure_test" },
    { id: "hiver", heroId: "chamane", name: "Fourrures", source: "saison" },
  ];
  const worn = { armor: "armure_test" };

  it("aujourd'hui : la voie de Pierre, sinon « base »", () => {
    expect(resolveSkin("pierre", { path: "tempete" })).toBe("tempete");
    expect(resolveSkin("pierre", { path: "base", equipped: { weapon: "marteau_test" } })).toBe("base");
    expect(resolveSkin("pierre", {})).toBe("base");
    expect(resolveSkin("chamane", { path: "tempete" })).toBe("base");
  });

  it("ordre : l'apparence choisie, puis l'objet porté, puis la voie, puis « base »", () => {
    expect(resolveSkin("pierre", { chosen: "hiver", equipped: worn, path: "marteau" }, examples)).toBe("hiver");
    expect(resolveSkin("pierre", { equipped: worn, path: "marteau" }, examples)).toBe("armure_runique");
    expect(resolveSkin("pierre", { equipped: { weapon: "autre" }, path: "marteau" }, examples)).toBe("marteau");
    expect(resolveSkin("pierre", { chosen: null, path: null }, examples)).toBe("base");
  });

  it("une apparence inconnue, ou celle d'un autre héros, est ignorée", () => {
    expect(resolveSkin("pierre", { chosen: "fantome", path: "batisseur" }, examples)).toBe("batisseur");
    expect(resolveSkin("chamane", { chosen: "dore" }, examples)).toBe("base");
    expect(resolveSkin("chamane", { chosen: "hiver" }, examples)).toBe("hiver");
  });
});
