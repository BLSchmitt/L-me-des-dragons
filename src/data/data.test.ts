// Tests des DONNÉES RÉELLES du jeu (contenu des Fondations = Jalon 0 restructuré, aucun chiffre modifié).
import {
  chanceBand,
  checkInvariants,
  checkStart,
  collectMission,
  contentElements,
  declineOption,
  eligibleHeroes,
  estimateChance,
  exploreStory,
  formatChance,
  formatDuration,
  inventedElements,
  launchOptions,
  loadSave,
  missionStatus,
  newGame,
  serializeSave,
  startMission,
  unlockSnapshot,
  validateContent,
} from "../game/engine";
import { ARCS, CHRONICLES, CONTRACTS, HEROES, INVENTED, ITEMS, RULES, STORY_MISSIONS, content } from "./index";

describe("intégrité du contenu réel", () => {
  it("validateContent ne signale aucune erreur", () => {
    expect(validateContent(content)).toEqual([]);
  });

  it("toutes les missions sont atteignables, sans cul-de-sac", () => {
    expect(exploreStory(content)).toEqual([]);
  });

  it("aucun id en double dans les listes de données", () => {
    for (const list of [HEROES, ITEMS, CHRONICLES, CONTRACTS, STORY_MISSIONS, [...CONTRACTS, ...STORY_MISSIONS], ARCS]) {
      const ids = list.map((def) => def.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
    expect(Object.keys(content.heroes)).toEqual(HEROES.map((h) => h.id));
    expect(Object.keys(content.items)).toEqual(ITEMS.map((i) => i.id));
    expect(Object.keys(content.missions)).toEqual([...CONTRACTS, ...STORY_MISSIONS].map((m) => m.id));
  });

  it("toute donnée porte son origine : une page du livre, ou ce qui est inventé et pourquoi", () => {
    for (const element of contentElements(content)) {
      if (element.ref.startsWith("option:") && element.origin === undefined) continue; // hérite de sa mission
      const origin = element.origin!;
      if ("livre" in origin) {
        expect(Number.isInteger(origin.livre) && origin.livre >= 1 && origin.livre <= 82).toBe(true);
      } else {
        expect(origin.invente.trim().length).toBeGreaterThan(10);
      }
    }
  });

  it("une partie neuve respecte les invariants", () => {
    expect(checkInvariants(content, newGame(content))).toEqual([]);
  });
});

describe("identifiants gelés (clés de sauvegarde : ne jamais renommer ni retirer)", () => {
  // Les ids d'objets sont ceux des données et des sauvegardes du Jalon 0 : « gant_cuivre » et « epee_steampunk ».
  it.each(["pierre", "chamane", "prince"])("héros %s", (id) => {
    expect(content.heroes[id]?.id).toBe(id);
  });

  it.each(["marteau_fer", "gant_cuivre", "epee_steampunk", "armure_cuir", "totem_tempete", "fiole_poison"])("objet %s", (id) => {
    expect(content.items[id]?.id).toBe(id);
  });

  it.each(["bandits_ravin", "troll_montagne", "culte_ombres"])("mission %s", (id) => {
    expect(content.missions[id]?.id).toBe(id);
    expect(content.missions[id].kind).toBe("contrat");
  });

  it("options : les ids exacts du Jalon 0, dans le même ordre", () => {
    expect(content.missions.bandits_ravin.choice?.options.map((o) => o.id)).toEqual(["front", "nuit"]);
    expect(content.missions.troll_montagne.choice).toBeUndefined();
    expect(content.missions.culte_ombres.choice?.options.map((o) => o.id)).toEqual(["intervenir", "observer", "ignorer"]);
  });

  it("« ignorer » est l'option de refus de culte_ombres, et c'est la seule option de refus du jeu", () => {
    const refusals = Object.values(content.missions).flatMap((m) => (m.choice?.options ?? []).filter((o) => o.decline).map((o) => `${m.id}/${o.id}`));
    expect(refusals).toEqual(["culte_ombres/ignorer"]);
    expect(declineOption(content.missions.culte_ombres)).toEqual({ id: "ignorer", label: "Ne pas faire cette mission", decline: true });
    expect(launchOptions(content.missions.culte_ombres).map((o) => o.id)).toEqual(["intervenir", "observer"]);
  });
});

describe("chiffres du Jalon 0 : aucun n'est modifié", () => {
  it("règles", () => {
    expect(content.rules).toEqual({ powerPerLevel: 0, maxLevel: 99, xpPerLevel: 100, failureXpDivisor: 3, minChance: 0.05, maxChance: 0.95 });
    expect(content.rules).toBe(RULES);
  });

  it("héros : base, or et objets de départ", () => {
    const rows = HEROES.map((h) => [h.id, h.basePower, h.startingGold, h.startingItems, h.startingEquipment]);
    expect(rows).toEqual([
      ["pierre", 12, 10, ["marteau_fer"], { weapon: "marteau_fer" }],
      ["chamane", 10, 8, ["gant_cuivre"], { trinket: "gant_cuivre" }],
      ["prince", 14, 15, ["epee_steampunk"], { weapon: "epee_steampunk" }],
    ]);
  });

  it("objets : emplacement et bonus", () => {
    expect(ITEMS.map((i) => [i.id, i.slot, i.powerBonus])).toEqual([
      ["marteau_fer", "weapon", 3],
      ["gant_cuivre", "trinket", 2],
      ["epee_steampunk", "weapon", 5],
      ["armure_cuir", "armor", 2],
      ["fiole_poison", "trinket", 4],
      ["totem_tempete", "trinket", 6],
    ]);
  });

  it("contrats : durée, difficulté, XP, or, objet", () => {
    expect(CONTRACTS.map((m) => [m.id, m.durationSec, m.difficulty, m.xpReward, m.goldReward, m.itemReward ?? null])).toEqual([
      ["bandits_ravin", 30, 8, 20, 5, null],
      ["troll_montagne", 60, 15, 40, 12, "totem_tempete"],
      ["culte_ombres", 120, 22, 70, 25, "fiole_poison"],
    ]);
  });

  it("choix : modificateurs de difficulté (le refus n'en a pas)", () => {
    const rows = CONTRACTS.flatMap((m) => (m.choice?.options ?? []).map((o) => [m.id, o.id, o.difficultyModifier ?? null]));
    expect(rows).toEqual([
      ["bandits_ravin", "front", 5],
      ["bandits_ravin", "nuit", -5],
      ["culte_ombres", "intervenir", 3],
      ["culte_ombres", "observer", -3],
      ["culte_ombres", "ignorer", null],
    ]);
  });

  it("aucune mission d'histoire, aucun arc, aucune chronique aux Fondations ; aucune mission ne déclare de lieu", () => {
    expect(STORY_MISSIONS).toEqual([]);
    expect(ARCS).toEqual([]);
    expect(CHRONICLES).toEqual([]);
    expect(content.arcs).toEqual([]);
    expect(content.chronicles).toEqual({});
    expect(Object.keys(content.missions)).toEqual(["bandits_ravin", "troll_montagne", "culte_ombres"]);
    for (const mission of Object.values(content.missions)) {
      expect("locationId" in mission).toBe(false);
      expect(mission.requires).toBeUndefined();
      expect(mission.requiredHeroId).toBeUndefined();
    }
  });
});

describe("textes du Jalon 0 : inchangés aux Fondations", () => {
  // À mettre à jour quand un lot corrige volontairement un texte. Seule retouche des Fondations : l'espace
  // avant « ? » est devenue insécable dans trois chaînes (mots et ponctuation inchangés).
  it("héros", () => {
    expect(HEROES.map((h) => [h.name, h.title])).toEqual([
      ["Pierre", "Le Charpentier"],
      ["La Chamane", "Totems et Tempête"],
      ["Le Prince", "L'Épée à Fioles"],
    ]);
  });

  it("objets", () => {
    expect(ITEMS.map((i) => [i.name, i.description])).toEqual([
      ["Marteau de fer", "Le fidèle marteau de charpentier de Pierre."],
      ["Gant totem en cuivre", "Relie la Chamane à la terre et à ses totems."],
      ["Épée à fioles", "Fine lame avec pompe à huile de feu intégrée."],
      ["Armure de cuir", "Cuir souple qui ne gêne pas les mouvements."],
      ["Fiole de poison", "Un poison mortel, à manier avec précaution."],
      ["Totem de tempête", "Le totem de sa sœur, chargé d'éclairs."],
    ]);
  });

  it("contrats et choix", () => {
    expect(CONTRACTS.map((m) => [m.name, m.description, m.choice?.prompt ?? null, (m.choice?.options ?? []).map((o) => o.label)])).toEqual([
      [
        "Le camp des gnolls",
        "Un camp de bandits gnolls s'est installé près du ravin. Les villageois réclament de l'aide.",
        "Comment aborder le camp des gnolls\u00A0?",
        ["Attaquer de front", "Attaquer de nuit, pendant la tempête"],
      ],
      ["Le troll des ruines", "Un troll des montagnes dort près des ruines de l'ancien temple de Zékrom.", null, []],
      [
        "Rituel dans la clairière",
        "Des sectateurs préparent un rituel de sang au cœur de la forêt. Faut-il intervenir\u00A0?",
        "Le rituel est sur le point de commencer. Que faire\u00A0?",
        ["Intervenir immédiatement", "Observer d'abord pour en savoir plus", "Ne pas faire cette mission"],
      ],
    ]);
  });
});

// ---------------------------------------------------------------------------------------------------
// Typographie des textes affichés (critic.md §4.2 ; ux_ui.md 2.0 « Rédaction »)
// ---------------------------------------------------------------------------------------------------

/**
 * Fautes d'espacement d'un texte affiché : espace insécable (ou fine insécable) obligatoire avant
 * ? ! ; : et à l'intérieur des guillemets « ». Rend une ligne par faute.
 */
function typographyFaults(text: string): string[] {
  const faults: string[] = [];
  const unbreakable = (ch: string | undefined) => ch === "\u00A0" || ch === "\u202F";
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const before = text[i - 1];
    const after = text[i + 1];
    // « ?! », « !! » : seul le premier signe est précédé de l'espace.
    if ("?!;:".includes(ch) && !unbreakable(before) && !(before !== undefined && "?!".includes(before))) {
      faults.push(`« ${ch} » sans espace insécable avant (position ${i})`);
    }
    if (ch === "»" && !unbreakable(before)) faults.push(`« » » sans espace insécable avant (position ${i})`);
    if (ch === "«" && !unbreakable(after)) faults.push(`« « » sans espace insécable après (position ${i})`);
  }
  if (text !== text.trim()) faults.push("espace en début ou en fin de texte");
  if (/ {2,}/.test(text)) faults.push("espaces doubles");
  return faults;
}

/** Tous les textes du contenu, avec leur chemin. `origin` (note de provenance, jamais affichée) est ignoré. */
function displayedTexts(value: unknown, path: string, out: [string, string][] = []): [string, string][] {
  if (typeof value === "string") out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((item, index) => displayedTexts(item, `${path}[${index}]`, out));
  else if (value !== null && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (key !== "origin") displayedTexts(child, path === "" ? key : `${path}.${key}`, out);
    }
  }
  return out;
}

describe("typographie des textes du contenu réel", () => {
  it("le contrôle voit les fautes (témoins)", () => {
    expect(typographyFaults("Que faire ?")).toHaveLength(1);
    expect(typographyFaults("Que faire?")).toHaveLength(1);
    expect(typographyFaults("Attention : danger !")).toHaveLength(2);
    expect(typographyFaults("Le contrat « Essai » est prêt.")).toHaveLength(2);
    expect(typographyFaults(" Deux  espaces")).toHaveLength(2);
    expect(typographyFaults("Que faire\u00A0?")).toEqual([]);
    expect(typographyFaults("Quoi\u00A0?!")).toEqual([]);
    expect(typographyFaults("Le contrat «\u00A0Essai\u00A0» est prêt\u00A0: bravo\u00A0!")).toEqual([]);
  });

  it("espace insécable avant ? ! ; : et dans les guillemets, dans TOUS les textes (aucune exception)", () => {
    const texts = displayedTexts(content, "");
    // Le parcours voit bien les textes affichés : noms, descriptions, questions et libellés d'options.
    const paths = texts.map(([path]) => path);
    expect(paths).toEqual(
      expect.arrayContaining([
        "heroes.pierre.name",
        "heroes.pierre.title",
        "items.marteau_fer.description",
        "missions.bandits_ravin.name",
        "missions.culte_ombres.description",
        "missions.bandits_ravin.choice.prompt",
        "missions.culte_ombres.choice.options[2].label",
      ]),
    );
    expect(paths.some((path) => path.includes("origin"))).toBe(false);
    const faults = texts.flatMap(([path, text]) => typographyFaults(text).map((fault) => `${path} : ${fault}`));
    expect(faults).toEqual([]);
  });
});

describe("parcours de test officiel : gnolls, de nuit, Pierre", () => {
  const T0 = 1_800_000_000_000;

  it("les trois contrats sont ouverts dès le départ, aux trois héros, sans rien débloquer", () => {
    const state = newGame(content);
    for (const id of ["bandits_ravin", "troll_montagne", "culte_ombres"]) {
      expect(missionStatus(content, state, id)).toBe("available");
      expect(eligibleHeroes(content, state, id)).toEqual(["pierre", "chamane", "prince"]);
    }
    expect(unlockSnapshot(content, state)).toEqual({ missionIds: ["bandits_ravin", "troll_montagne", "culte_ombres"], chronicleIds: [] });
  });

  it("chance affichée : 83 %, bande « favorable » ; durée : 30 s", () => {
    const state = newGame(content);
    const chance = estimateChance(content, state, "bandits_ravin", "pierre", "nuit");
    expect(chance).toBeCloseTo(15 / 18); // puissance 12 + 3, difficulté 8 − 5
    expect(formatChance(chance)).toBe("83\u00A0%");
    expect(chanceBand(chance)).toBe("favorable");
    expect(formatDuration(content.missions.bandits_ravin.durationSec)).toBe("30\u00A0s");
    expect(checkStart(content, state, "bandits_ravin", "pierre", "nuit")).toBeNull();
    expect(checkStart(content, state, "bandits_ravin", "pierre", null)).toBe("choice_required");
  });

  it("lancer, fermer, rouvrir 30 s plus tard, récupérer : + 20 XP et + 5 pièces en cas de réussite", () => {
    const started = startMission(content, newGame(content), "bandits_ravin", "pierre", "nuit", T0, () => 0.5);
    if (!started.ok) throw new Error(started.error);
    expect(started.instance).toMatchObject({ endTime: T0 + 30_000, status: "in_progress", willSucceed: true, optionId: "nuit" });
    const saved = serializeSave(started.state, T0 + 1000); // l'application est fermée

    const early = loadSave(content, saved, T0 + 29_000);
    expect(early.state.missions[0].status).toBe("in_progress");

    const reopened = loadSave(content, saved, T0 + 30_000);
    expect(reopened.origin).toBe("v2");
    expect(reopened.repairs).toEqual([]);
    expect(reopened.state.missions[0].status).toBe("ready");

    const { state, result } = collectMission(content, reopened.state, started.instance.id, T0 + 30_500);
    expect(result).toMatchObject({
      success: true,
      xpGained: 20,
      goldGained: 5,
      itemsGained: [],
      duplicateItem: null,
      levelBefore: 1,
      xpBefore: 0,
      levelAfter: 1,
      xpAfter: 20,
      leveledUp: false,
    });
    expect(state.heroes.pierre).toMatchObject({ level: 1, xp: 20, gold: 15 });
    expect(state.missions).toEqual([]);
    expect(checkInvariants(content, state)).toEqual([]);
  });

  it("en cas d'échec : floor(20 / 3) = 6 XP, aucune pièce", () => {
    const started = startMission(content, newGame(content), "bandits_ravin", "pierre", "nuit", T0, () => 0.9);
    if (!started.ok) throw new Error(started.error);
    expect(started.instance.willSucceed).toBe(false);
    const reopened = loadSave(content, serializeSave(started.state, T0), T0 + 30_000);
    const { state, result } = collectMission(content, reopened.state, started.instance.id, T0 + 30_000);
    expect(result).toMatchObject({ success: false, xpGained: 6, goldGained: 0, itemsGained: [] });
    expect(state.heroes.pierre).toMatchObject({ xp: 6, gold: 10 });
  });
});

describe("registre des éléments inventés (src/data/invented.ts)", () => {
  const invented = inventedElements(content);
  const registered = INVENTED.filter((e) => e.nature === "invente");

  it("ce que le contenu déclare inventé aux Fondations", () => {
    expect(invented.map((e) => e.ref)).toEqual(["objet:armure_cuir", "option:bandits_ravin/front"]);
  });

  it("tout élément d'origine « invente » figure au registre", () => {
    const refs = registered.map((e) => e.ref);
    for (const element of invented) {
      if (!refs.includes(element.ref)) throw new Error(`élément inventé absent du registre : ${element.label} — ${element.reason}`);
    }
  });

  it("le registre ne contient aucune invention fantôme, et sa raison est celle de la donnée", () => {
    for (const entry of registered) {
      const element = invented.find((e) => e.ref === entry.ref);
      if (!element) throw new Error(`le registre déclare inventé un élément qui ne l'est pas dans les données : ${entry.ref}`);
      expect(entry.pourquoi).toBe(element.reason);
    }
  });

  it("chaque entrée désigne un élément qui existe, une seule fois par nature, avec un quoi et un pourquoi", () => {
    const known = contentElements(content).map((e) => e.ref);
    const keys = INVENTED.map((e) => `${e.nature}:${e.ref}`);
    expect(new Set(keys).size).toBe(keys.length);
    for (const entry of INVENTED) {
      expect(known).toContain(entry.ref);
      expect(["invente", "ecart"]).toContain(entry.nature);
      expect(entry.quoi.trim().length).toBeGreaterThan(10);
      expect(entry.pourquoi.trim().length).toBeGreaterThan(10);
    }
  });

  it("les écarts connus du Jalon 0 par rapport au livre sont consignés", () => {
    expect(INVENTED.filter((e) => e.nature === "ecart").map((e) => e.ref)).toEqual([
      "heros:chamane",
      "heros:prince",
      "objet:marteau_fer",
      "objet:gant_cuivre",
      "objet:totem_tempete",
      "mission:bandits_ravin",
      "mission:troll_montagne",
      "mission:culte_ombres",
    ]);
  });
});
