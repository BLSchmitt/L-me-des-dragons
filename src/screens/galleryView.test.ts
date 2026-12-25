// Galerie des illustrations : les sujets du vrai contenu, les états, la version gardée, le résumé.
import { DEFAULT_ART, HEALTH_BANDS, PACK_IDS, SKINS, isArtKey, withArtPack, withArtPick } from "../art/catalog";
import type { ArtChoice, ArtImages, PackId } from "../art/catalog";
import { content } from "../data";
import { battlePlan } from "./battleView";
import {
  GALLERY_PAGES,
  PACK_SETS,
  PLAIN_LOOK,
  VIGNETTE_FOE,
  VIGNETTE_SCENE,
  adoptedText,
  choicesSummary,
  galleryFamilies,
  hasChanged,
  isDrawn,
  isKept,
  levelOf,
  nextPack,
  pickViews,
  playTrial,
  portraitState,
  restoreArt,
  scarredLook,
  setOf,
  subjectNames,
  switchView,
  trialFoes,
  trialMission,
  turnSwitch,
  versionLabel,
  vignetteCompanion,
} from "./galleryView";
import type { FamilyId, GalleryLook, LookSwitch, Subject } from "./galleryView";

const NBSP = "\u00A0";
const families = galleryFamilies(content);
const subjects = families.flatMap((family) => family.subjects);
const of = (id: FamilyId): readonly Subject[] => families.find((family) => family.id === id)?.subjects ?? [];
const look = (change: Partial<GalleryLook> = {}): GalleryLook => ({ ...PLAIN_LOOK, ...change });

const pictures = (tables: Partial<Record<PackId, string[]>>): ArtImages<string> => {
  const table = (pack: PackId): Record<string, string> => Object.fromEntries((tables[pack] ?? []).map((name) => [name, `${pack} ${name}`]));
  return Object.fromEntries(PACK_IDS.map((pack) => [pack, table(pack)])) as unknown as ArtImages<string>;
};

describe("sujets", () => {
  it("tout ce que le jeu dessine est là, une fois, sous une clé que les préférences acceptent", () => {
    const counts = Object.fromEntries(families.map((family) => [family.id, family.subjects.length]));
    const heroes = Object.values(content.heroes);
    const veterans = heroes.filter((hero) => hero.role === "veteran").length;
    expect(counts).toEqual({
      heros: heroes.length - veterans,
      veterans,
      bataillons: Object.keys(content.troopTypes).length,
      adversaires: Object.keys(content.foes).length,
      decors: Object.keys(content.scenes).length,
      cadres: HEALTH_BANDS.length,
      fond: 1,
    });
    expect(new Set(subjects.map((subject) => subject.id)).size).toBe(subjects.length);
    expect(subjects.filter((subject) => !isArtKey(subject.key) || subject.name === "")).toEqual([]);
  });

  it("les quatre cadres se gardent ensemble", () => {
    expect(new Set(of("cadres").map((subject) => subject.key))).toEqual(new Set(["frame"]));
    expect(of("cadres").map((subject) => subject.name)).toEqual(["Intact", "Rayé", "Brisé", "Grave"]);
  });

  it("chaque famille a sa page, et une seule", () => {
    expect(GALLERY_PAGES.flatMap((page) => page.families)).toEqual(families.map((family) => family.id));
    // Sept ronds d'au moins 44 points dans 320.
    expect(320 / GALLERY_PAGES.length).toBeGreaterThanOrEqual(44);
  });

  it("une page ne montre que les interrupteurs qui y changent une image", () => {
    const turns: LookSwitch[] = ["wounded", "level", "health", "skin"];
    for (const page of GALLERY_PAGES.filter((candidate) => candidate.families.length > 0)) {
      const shown = page.families.flatMap(of);
      const changes = (which: LookSwitch): boolean => shown.some((subject) => subjectNames(subject, PLAIN_LOOK).join() !== subjectNames(subject, turnSwitch(PLAIN_LOOK, which)).join());
      // La vie et, pour un vétéran, le niveau ne changent que le cadre du portrait.
      const framed = shown.some((subject) => subject.kind === "hero");
      expect([page.id, turns.filter((which) => changes(which) || (framed && (which === "health" || which === "level")))]).toEqual([page.id, page.switches]);
    }
  });
});

describe("volets", () => {
  it("chaque paquet est dans un volet, un seul, et cinq au plus tiennent de front", () => {
    expect(PACK_SETS.flatMap((set) => set.packs.map((pack) => pack.id))).toEqual(PACK_IDS);
    for (const [index, set] of PACK_SETS.entries()) {
      expect(set.packs.length).toBe(5);
      for (const pack of set.packs) expect(setOf(pack.id)).toBe(index);
    }
  });

  it("le volet steampunk va du plus discret au plus prononcé", () => {
    expect(PACK_SETS[setOf("affiche")].packs.map((pack) => pack.steam)).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("états", () => {
  it("chaque interrupteur fait le tour de ses positions et revient", () => {
    const steps: Record<LookSwitch, number> = { wounded: 2, level: 2, health: HEALTH_BANDS.length, skin: 1 + SKINS.filter((skin) => skin.heroId === "pierre").length };
    for (const which of Object.keys(steps) as LookSwitch[]) {
      let current = PLAIN_LOOK;
      const captions = new Set<string>();
      for (let step = 0; step < steps[which]; step += 1) {
        const view = switchView(content, current, which);
        expect([view.step, view.steps]).toEqual([step, steps[which]]);
        captions.add(view.caption);
        current = turnSwitch(current, which);
      }
      expect(captions.size).toBe(steps[which]);
      expect(current).toEqual(PLAIN_LOOK);
    }
  });

  it("dit ce qu'il montre", () => {
    expect(switchView(content, look({ skin: "tempete" }), "skin")).toMatchObject({ caption: "Tempête", label: `Apparence de Pierre${NBSP}: La Tempête` });
    expect(switchView(content, PLAIN_LOOK, "skin").label).toBe(`Apparence de Pierre${NBSP}: ${content.heroes.pierre.title}`);
    expect(switchView(content, look({ health: "brise" }), "health").label).toBe(`Vie du cadre${NBSP}: brisé`);
  });

  it("niveau haut : cadre orné et portrait élite", () => {
    const frame = of("cadres")[0];
    const pierre = of("heros")[0];
    expect(subjectNames(frame, look({ high: true }))[0]).toBe("frames/orne.intact");
    expect(subjectNames(frame, PLAIN_LOOK)).toEqual(["frames/simple.intact"]);
    expect(subjectNames(pierre, look({ high: true, wounded: true, skin: "marteau" }))[0]).toBe("heroes/pierre.marteau.elite_blesse");
  });

  it("l'apparence réglée ne va qu'à son héros", () => {
    expect(portraitState("pierre", look({ skin: "tempete", high: true }))).toEqual({ skin: "tempete", wounded: false, level: levelOf(look({ high: true })), health: "intact", veteran: false });
    expect(portraitState("chamane", look({ skin: "tempete" })).skin).toBe("base");
  });

  it("le compagnon de la vignette a toujours un cadre abîmé", () => {
    expect(scarredLook(PLAIN_LOOK).health).toBe("brise");
    expect(scarredLook(look({ health: "grave" })).health).toBe("grave");
  });
});

describe("versions", () => {
  const troll = of("adversaires").find((subject) => subject.id === "foe:troll") as Subject;

  it("« à venir » si le paquet n'a rien, même quand un autre a l'image ; un état manquant montre le portrait sain", () => {
    const images = pictures({ papier: ["heroes/pierre.sain"], encre: ["foes/troll"] });
    expect(PACK_IDS.filter((pack) => isDrawn(images, pack, troll, PLAIN_LOOK))).toEqual(["encre"]);
    expect(PACK_IDS.filter((pack) => isDrawn(images, pack, of("heros")[0], look({ wounded: true, high: true, skin: "marteau" })))).toEqual(["papier"]);
  });

  it("gardée : le choix du sujet, sinon le paquet général", () => {
    const art = withArtPick(DEFAULT_ART, "foe:troll", "figurine");
    expect(PACK_IDS.filter((pack) => isKept(art, "foe:troll", pack))).toEqual(["figurine"]);
    expect(PACK_IDS.filter((pack) => isKept(art, "foe:golem", pack))).toEqual([DEFAULT_ART.pack]);
  });

  it("libellé pour le lecteur d'écran", () => {
    expect(versionLabel(troll, "encre", true, true)).toBe("Le troll des ruines, Encre vive, gardée");
    expect(versionLabel(troll, "songe", false, false)).toBe("Le troll des ruines, Songe étoilé, à venir");
  });

  it("d'un paquet au voisin, sans tourner en rond", () => {
    expect(PACK_IDS.map((pack) => nextPack(pack, 1))).toEqual([...PACK_IDS.slice(1), null]);
    expect(PACK_IDS.map((pack) => nextPack(pack, -1))).toEqual([null, ...PACK_IDS.slice(0, -1)]);
  });

  it("vignette : un compagnon peint partout, et des sujets qui existent", () => {
    const everywhere = (...names: string[]): ArtImages<string> => pictures(Object.fromEntries(PACK_IDS.map((pack) => [pack, names])));
    expect(vignetteCompanion(everywhere("heroes/chamane.sain", "heroes/mercenaire.sain"))).toBe("mercenaire");
    expect(vignetteCompanion(pictures({ papier: ["heroes/gnoll.sain"] }))).toBe("chamane");
    expect(content.foes[VIGNETTE_FOE]).toBeDefined();
    expect(content.scenes[VIGNETTE_SCENE]).toBeDefined();
  });
});

describe("mes choix", () => {
  const mixed: ArtChoice = { pack: "encre", picks: { "scene:ville": "vitrail", frame: "figurine", "foe:troll": "figurine", "hero:disparu": "songe" } };

  it("résumé court : le paquet, puis les exceptions réunies par paquet", () => {
    expect(choicesSummary(content, withArtPack(DEFAULT_ART, "encre"))).toBe(`Paquet${NBSP}: Encre vive, partout.`);
    expect(choicesSummary(content, { pack: "encre", picks: { "foe:troll": "figurine" } })).toBe(`Paquet${NBSP}: Encre vive. Exceptions${NBSP}: Le troll des ruines → Figurines.`);
    expect(choicesSummary(content, mixed)).toBe(`Paquet${NBSP}: Encre vive. Exceptions${NBSP}: La ville → Vitrail${NBSP}; Le troll des ruines, Le cadre → Figurines.`);
  });

  it("le cadre ne compte qu'une fois ; un sujet disparu du jeu n'est pas cité", () => {
    expect(pickViews(content, mixed).map((view) => view.subject.key)).toEqual(["foe:troll", "scene:ville", "frame"]);
  });

  it("adopter un paquet dit ce qu'il efface", () => {
    expect(adoptedText("songe", 0)).toBe("Songe étoilé, partout.");
    expect(adoptedText("songe", 1)).toBe("Songe étoilé, partout. Une exception effacée.");
    expect(adoptedText("songe", 3)).toBe("Songe étoilé, partout. 3 exceptions effacées.");
  });

  it("tout remettre comme avant : le mélange d'entrée revient, exceptions comprises", () => {
    const before = withArtPick(withArtPick(DEFAULT_ART, "foe:troll", "encre"), "frame", "songe");
    let art = withArtPick(withArtPack(before, "vitrail"), "hero:pierre", "papier");
    expect(hasChanged(before, art)).toBe(true);
    restoreArt(
      before,
      (pack) => (art = withArtPack(art, pack)),
      (key, pack) => (art = withArtPick(art, key, pack)),
    );
    expect(art).toEqual(before);
    expect(hasChanged(before, art)).toBe(false);
  });
});

describe("essai en vrai", () => {
  it("chaque adversaire proposé a une mission à rejouer", () => {
    const foes = trialFoes(content);
    expect(foes.length).toBeGreaterThan(10);
    for (const foe of foes) expect(trialMission(content, foe.id)?.foe).toBe(foe.id);
    expect(trialMission(content, "inconnu")).toBeUndefined();
  });

  it("un contrat plutôt qu'un chapitre qui impose son héros", () => {
    expect(trialMission(content, "troll")?.requiredHeroId).toBeUndefined();
  });

  const NOW = 1_700_000_000_000;

  it("tous les adversaires se rejouent, en réussite comme en échec, avec une scène", () => {
    for (const foe of trialFoes(content)) {
      for (const success of [true, false]) {
        const trial = playTrial(content, foe.id, success, PLAIN_LOOK, "chamane", NOW);
        const plan = trial === null ? null : battlePlan(content, trial.state, trial.result);
        expect([foe.id, plan?.foe.id, plan?.success]).toEqual([foe.id, foe.id, success]);
        // Quelques missions imposent leur héros ; Pierre mène toutes les autres.
        expect(plan?.actors[0].key).toBe(`h-${trialMission(content, foe.id)?.requiredHeroId ?? "pierre"}`);
      }
    }
  });

  it("l'équipe a l'allure réglée : apparence, niveau, vie", () => {
    for (const { id: skin } of SKINS) {
      const trial = playTrial(content, "troll", true, look({ skin, high: true, health: "raye" }), "chamane", NOW);
      const pierre = trial === null ? undefined : battlePlan(content, trial.state, trial.result)?.actors[0];
      expect(pierre).toMatchObject({ heroId: "pierre", skin, level: levelOf(look({ high: true })), before: "raye" });
    }
  });

  it("un adversaire inconnu ne donne rien", () => {
    expect(playTrial(content, "inconnu", true, PLAIN_LOOK, "chamane", NOW)).toBeNull();
  });
});
