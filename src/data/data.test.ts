// Tests des DONNÉES RÉELLES du jeu : socle commun (intégrité, ids gelés, chiffres et textes du Jalon 0,
// typographie, parcours de test officiel, registre des inventions). Ce que le Jalon 1 AJOUTE (3 contrats,
// 3 objets, 7 fiches de lieu) est vérifié dans jalon1.test.ts ; les sauvegardes dans migration.test.ts ;
// ce que le lot « Équipes » ajoute (points de vie, capacités, bataillons, consommables) dans equipes.test.ts.
import {
  chanceBand,
  checkInvariants,
  checkStart,
  collectMission,
  contentElements,
  declineOption,
  eligibleHeroes,
  estimateChance,
  teamBreakdown,
  exploreStory,
  formatChance,
  formatDuration,
  inventedElements,
  isChronicleRevealed,
  launchOptions,
  loadSave,
  missionStatus,
  newGame,
  serializeSave,
  startMission,
  unlockSnapshot,
  validateContent,
} from "../game/engine";
import { ABILITIES, ARCS, CHRONICLES, CONSUMABLES, CONTRACTS, HEROES, INVENTED, ITEMS, RULES, SCENES, STORY_MISSIONS, TRAITS, TROOP_TYPES, content } from "./index";

describe("intégrité du contenu réel", () => {
  it("validateContent ne signale aucune erreur", () => {
    expect(validateContent(content)).toEqual([]);
  });

  it("toutes les missions sont atteignables, sans cul-de-sac", () => {
    expect(exploreStory(content)).toEqual([]);
  });

  it("aucun id en double dans les listes de données", () => {
    for (const list of [HEROES, ITEMS, CHRONICLES, CONTRACTS, STORY_MISSIONS, [...CONTRACTS, ...STORY_MISSIONS], ARCS, TRAITS, ABILITIES, TROOP_TYPES, CONSUMABLES, SCENES]) {
      const ids = list.map((def) => def.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
    expect(Object.keys(content.heroes)).toEqual(HEROES.map((h) => h.id));
    expect(Object.keys(content.items)).toEqual(ITEMS.map((i) => i.id));
    expect(Object.keys(content.missions)).toEqual([...CONTRACTS, ...STORY_MISSIONS].map((m) => m.id));
    expect(Object.keys(content.traits)).toEqual(TRAITS.map((t) => t.id));
    expect(Object.keys(content.abilities)).toEqual(ABILITIES.map((a) => a.id));
    expect(Object.keys(content.troopTypes)).toEqual(TROOP_TYPES.map((t) => t.id));
    expect(Object.keys(content.consumables)).toEqual(CONSUMABLES.map((c) => c.id));
    expect(Object.keys(content.scenes)).toEqual(SCENES.map((s) => s.id));
  });

  it("toute donnée porte son origine : une page du livre, ou ce qui est inventé et pourquoi", () => {
    for (const element of contentElements(content)) {
      if (element.ref.startsWith("option:") && element.origin === undefined) continue; // hérite de sa mission
      if (element.ref.startsWith("regle:")) {
        expect(element.origin).toBeUndefined(); // un chiffre de règle n'a pas d'origine propre : il se justifie au registre
        continue;
      }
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

  it("« ignorer » est l'option de refus de culte_ombres, et la seule des contrats ; le chapitre « Le Bâtisseur » a la même (règle A2)", () => {
    const refusals = Object.values(content.missions).flatMap((m) => (m.choice?.options ?? []).filter((o) => o.decline).map((o) => `${m.id}/${o.id}`));
    expect(refusals).toEqual(["culte_ombres/ignorer", "pierre_05_batisseur/ignorer"]);
    expect(declineOption(content.missions.pierre_05_batisseur)).toEqual(declineOption(content.missions.culte_ombres));
    expect(declineOption(content.missions.culte_ombres)).toEqual({ id: "ignorer", label: "Ne pas faire cette mission", decline: true });
    expect(launchOptions(content.missions.culte_ombres).map((o) => o.id)).toEqual(["intervenir", "observer"]);
  });
});

describe("identifiants du Jalon 1 : gelés à leur tour (ils sont écrits dans les sauvegardes et les préférences)", () => {
  it.each(["dent_de_golem", "poignard_fiole", "relique_du_culte"])("objet %s", (id) => {
    expect(content.items[id]?.id).toBe(id);
  });

  it.each(["golems_de_sable", "assassins_secte", "ogres_points_eau"])("mission %s", (id) => {
    expect(content.missions[id]?.id).toBe(id);
    expect(content.missions[id].kind).toBe("contrat");
  });

  it.each([
    "chr_pays_de_pierre",
    "lieu_route_des_messagers",
    "lieu_plaines",
    "lieu_rustakuchek",
    "lieu_lunasplendida",
    "lieu_clairiere_en_creux",
    "lieu_territoire_dragon_voleur",
  ])("chronique %s", (id) => {
    expect(content.chronicles[id]?.id).toBe(id);
  });
});

/** Les trois contrats du Jalon 0, dans leur ordre d'origine. */
const J0_CONTRACT_IDS = ["bandits_ravin", "troll_montagne", "culte_ombres"];
const j0Contracts = () => J0_CONTRACT_IDS.map((id) => content.missions[id]);
/** Les six objets du Jalon 0 : ils restent en tête de la liste, dans leur ordre d'origine. */
const j0Items = () => ITEMS.slice(0, 6);

describe("chiffres du Jalon 0 : aucun n'est modifié (une seule exception décidée, l'armure de cuir)", () => {
  it("règles du Jalon 0 : inchangées (le lot « Équipes » en ajoute, voir equipes.test.ts)", () => {
    expect(content.rules).toMatchObject({ powerPerLevel: 0, maxLevel: 99, xpPerLevel: 100, failureXpDivisor: 3, minChance: 0.05, maxChance: 0.95 });
    expect(content.rules).toBe(RULES);
  });

  it("héros : base et objets de départ ; l'or de départ est devenu commun, pour la même somme", () => {
    const rows = HEROES.map((h) => [h.id, h.basePower, h.startingEquipment]);
    expect(rows).toEqual([
      ["pierre", 12, { weapon: "marteau_fer" }],
      ["chamane", 10, { trinket: "gant_cuivre" }],
      ["prince", 14, { weapon: "epee_steampunk" }],
    ]);
    expect(content.rules.startingGold).toBe(10 + 8 + 15); // l'or des trois héros du Jalon 0, mis en commun
    const fresh = newGame(content);
    expect(fresh.gold).toBe(33);
    expect(fresh.inventory).toEqual({ marteau_fer: 1, gant_cuivre: 1, epee_steampunk: 1 });
  });

  it("objets : emplacement et bonus", () => {
    expect(j0Items().map((i) => [i.id, i.slot, i.powerBonus])).toEqual([
      ["marteau_fer", "weapon", 3],
      ["gant_cuivre", "trinket", 2],
      ["epee_steampunk", "weapon", 5],
      ["armure_cuir", "armor", 2],
      ["fiole_poison", "trinket", 4],
      ["totem_tempete", "trinket", 6],
    ]);
  });

  it("contrats : durée, difficulté, XP, or, objet", () => {
    // SEULE exception aux chiffres gelés, décidée par le lead (JALON1.md §1) : `bandits_ravin` donne
    // désormais `armure_cuir` (le Jalon 0 ne donnait aucun objet ici, et l'armure était introuvable en jeu).
    // Durée, difficulté, XP et or du camp des gnolls ne bougent pas : le parcours de test reste le même.
    expect(j0Contracts().map((m) => [m.id, m.durationSec, m.difficulty, m.xpReward, m.goldReward, m.itemReward ?? null])).toEqual([
      ["bandits_ravin", 30, 8, 20, 5, "armure_cuir"],
      ["troll_montagne", 60, 15, 40, 12, "totem_tempete"],
      ["culte_ombres", 120, 22, 70, 25, "fiole_poison"],
    ]);
  });

  it("choix : modificateurs de difficulté (le refus n'en a pas)", () => {
    const rows = j0Contracts().flatMap((m) => (m.choice?.options ?? []).map((o) => [m.id, o.id, o.difficultyModifier ?? null]));
    expect(rows).toEqual([
      ["bandits_ravin", "front", 5],
      ["bandits_ravin", "nuit", -5],
      ["culte_ombres", "intervenir", 3],
      ["culte_ombres", "observer", -3],
      ["culte_ombres", "ignorer", null],
    ]);
  });

  it("les contrats du Jalon 0 gardent leur ordre relatif, et le camp des gnolls reste en tête de liste", () => {
    expect(CONTRACTS[0].id).toBe("bandits_ravin");
    expect(CONTRACTS.map((m) => m.id).filter((id) => J0_CONTRACT_IDS.includes(id))).toEqual(J0_CONTRACT_IDS);
  });

  it("les six contrats des Jalons 0 et 1 restent libres : ni condition d'accès, ni héros imposé, ni effet, ni texte de chapitre", () => {
    const open = CONTRACTS.filter((m) => m.id !== "mille_autels");
    expect(open.map((m) => m.id)).toEqual([...J0_CONTRACT_IDS, "golems_de_sable", "assassins_secte", "ogres_points_eau"].sort((x, y) => CONTRACTS.findIndex((m) => m.id === x) - CONTRACTS.findIndex((m) => m.id === y)));
    expect(open).toHaveLength(6);
    for (const mission of open) {
      expect(mission.kind).toBe("contrat");
      expect(mission.requires).toBeUndefined();
      expect(mission.requiredHeroId).toBeUndefined();
      expect(mission.intro).toBeUndefined();
      expect(mission.onSuccess).toBeUndefined();
    }
  });
});

describe("textes du Jalon 0 : figés, avec les retouches voulues du Jalon 1 (JALON1.md §3)", () => {
  // À mettre à jour quand un lot corrige volontairement un texte. Retouches du Jalon 1, livre à l'appui :
  //  - marteau_fer : nom « Fidèle marteau » (p. 9 : « son fidèle marteau (un long héritage) ») et description ;
  //  - totem_tempete : description neutre, qui ne dit plus d'où vient le totem (voir le registre) ;
  //  - bandits_ravin : « Les villageois réclament de l'aide » (absent du livre) laisse la place à la route
  //    des Messagers et à la mise en déroute (p. 10) ;
  //  - troll_montagne : RustaKuchek, et un troll qu'on renvoie à ses rêves au lieu de le tuer (p. 11).
  // Les héros, les quatre autres objets, le rituel, les questions et TOUS les libellés d'options sont intacts.
  it("héros", () => {
    expect(HEROES.map((h) => [h.name, h.title])).toEqual([
      ["Pierre", "Le Charpentier"],
      ["La Chamane", "Totems et Tempête"],
      ["Le Prince", "L'Épée à Fioles"],
    ]);
  });

  it("objets", () => {
    expect(j0Items().map((i) => [i.name, i.description])).toEqual([
      ["Fidèle marteau", "Le marteau de charpentier de Pierre. Un long héritage."],
      ["Gant totem en cuivre", "Relie la Chamane à la terre et à ses totems."],
      ["Épée à fioles", "Fine lame avec pompe à huile de feu intégrée."],
      ["Armure de cuir", "Cuir souple qui ne gêne pas les mouvements."],
      ["Fiole de poison", "Un poison mortel, à manier avec précaution."],
      ["Totem de tempête", "Un totem de chamane. Il se porte au cou, au bout d'une ficelle."],
    ]);
  });

  it("contrats et choix", () => {
    expect(j0Contracts().map((m) => [m.name, m.description, m.choice?.prompt ?? null, (m.choice?.options ?? []).map((o) => o.label)])).toEqual([
      [
        "Le camp des gnolls",
        "Un camp de bandits gnolls s'est installé près du ravin, sur la route des Messagers. Il faut le mettre en déroute.",
        "Comment aborder le camp des gnolls\u00A0?",
        ["Attaquer de front", "Attaquer de nuit, pendant la tempête"],
      ],
      [
        "Le troll des ruines",
        "À côté du village de RustaKuchek, un troll des montagnes dort derrière les ruines d'un ancien temple de Zékrom. S'il se réveille, il faudra le renvoyer à ses rêves.",
        null,
        [],
      ],
      [
        "Rituel dans la clairière",
        "Des sectateurs préparent un rituel de sang au cœur de la forêt. Faut-il intervenir\u00A0?",
        "Le rituel est sur le point de commencer. Que faire\u00A0?",
        ["Intervenir immédiatement", "Observer d'abord pour en savoir plus", "Ne pas faire cette mission"],
      ],
    ]);
  });

  it("le parcours de test officiel cite toujours « Le camp des gnolls » et « Attaquer de nuit »", () => {
    expect(content.missions.bandits_ravin.name).toBe("Le camp des gnolls");
    expect(content.missions.bandits_ravin.choice?.options.find((o) => o.id === "nuit")?.label.startsWith("Attaquer de nuit")).toBe(true);
  });

  it("le troll est rendormi, jamais tué ni vaincu ; le totem ne dit plus d'où il vient", () => {
    const troll = content.missions.troll_montagne.description;
    expect(troll).toContain("RustaKuchek");
    expect(troll).toContain("renvoyer à ses rêves");
    expect(/tu[eé]|vainc|abatt|mort/i.test(troll)).toBe(false);
    // Égalité stricte : la description neutre du Jalon 1, et rien d'autre.
    expect(content.items.totem_tempete.name).toBe("Totem de tempête");
    expect(content.items.totem_tempete.description).toBe("Un totem de chamane. Il se porte au cou, au bout d'une ficelle.");
    expect(content.items.marteau_fer.name).toBe("Fidèle marteau");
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
        "missions.golems_de_sable.description",
        "items.poignard_fiole.description",
        "chronicles.chr_pays_de_pierre.title",
        "chronicles.chr_pays_de_pierre.text",
        "chronicles.lieu_territoire_dragon_voleur.text",
        "chronicles.lieu_route_des_messagers.hint",
      ]),
    );
    expect(paths.some((path) => path.includes("origin"))).toBe(false);
    const faults = texts.flatMap(([path, text]) => typographyFaults(text).map((fault) => `${path} : ${fault}`));
    expect(faults).toEqual([]);
  });

  it("les textes à insécables en contiennent bien (le contrôle ne passe pas à vide)", () => {
    const all = displayedTexts(content, "").map(([, text]) => text).join("\n");
    expect(all).toContain("\u00A0?");
    expect(all).toContain("\u00A0:");
    expect(all).toContain("\u00A0;");
    expect(all).toContain("«\u00A0");
    expect(all).toContain("\u00A0»");
  });

  it("guillemets français appariés, apostrophes droites, pas de guillemets droits ni de points de suspension tapés", () => {
    for (const [path, text] of displayedTexts(content, "")) {
      const open = (text.match(/«/g) ?? []).length;
      const close = (text.match(/»/g) ?? []).length;
      if (open !== close) throw new Error(`${path} : guillemets non appariés`);
      if (/["“”’‘]|\.\.\./.test(text)) throw new Error(`${path} : guillemet droit, apostrophe courbe ou « ... »`);
    }
  });

  it("une chronique est faite de paragraphes séparés par UNE ligne vide, sans espace perdue", () => {
    for (const chronicle of CHRONICLES) {
      const paragraphs = chronicle.text.split("\n\n");
      expect(paragraphs.length).toBeGreaterThanOrEqual(2);
      for (const paragraph of paragraphs) {
        expect(paragraph).toBe(paragraph.trim());
        expect(paragraph.length).toBeGreaterThan(0);
        expect(paragraph.includes("\n")).toBe(false);
      }
    }
  });
});

describe("parcours de test officiel : gnolls, de nuit, Pierre", () => {
  const T0 = 1_800_000_000_000;

  it("les six contrats sont ouverts dès le départ, aux trois héros, sans rien débloquer", () => {
    const state = newGame(content);
    const ids = ["bandits_ravin", "golems_de_sable", "troll_montagne", "assassins_secte", "culte_ombres", "ogres_points_eau"];
    for (const id of ids) {
      expect(missionStatus(content, state, id)).toBe("available");
      expect(eligibleHeroes(content, state, id, T0)).toEqual(["pierre", "chamane", "prince"]);
    }
    // Seule fiche lisible d'emblée : « Le pays de Pierre ». Seul chapitre ouvert : le premier.
    expect(unlockSnapshot(content, state)).toEqual({ missionIds: [...ids, "pierre_01_serment"], chronicleIds: ["chr_pays_de_pierre"] });
  });

  it("chance affichée : 83 %, bande « favorable » ; durée : 30 s", () => {
    const state = newGame(content);
    const chance = estimateChance(content, state, "bandits_ravin", "pierre", "nuit");
    expect(chance).toBeCloseTo(15 / 18); // puissance 12 + 3, difficulté 8 − 5
    expect(formatChance(chance)).toBe("83\u00A0%");
    expect(chanceBand(chance)).toBe("favorable");
    expect(formatDuration(content.missions.bandits_ravin.durationSec)).toBe("30\u00A0s");
    expect(checkStart(content, state, "bandits_ravin", "pierre", "nuit", T0)).toBeNull();
    expect(checkStart(content, state, "bandits_ravin", "pierre", null, T0)).toBe("choice_required");
    // Aucune capacité de Pierre ne s'applique aux gnolls (« nombreux ») : sa chance est celle d'avant les équipes.
    expect(teamBreakdown(content, state, "bandits_ravin", "pierre", "nuit", T0)).toMatchObject({ power: 15, difficulty: 3, durationMs: 30_000 });
  });

  it("lancer, fermer, rouvrir 30 s plus tard, récupérer : + 20 XP, + 5 pièces, l'armure de cuir et la fiche du lieu", () => {
    const started = startMission(content, newGame(content), "bandits_ravin", "pierre", "nuit", T0, () => 0.5);
    if (!started.ok) throw new Error(started.error);
    expect(started.instance).toMatchObject({ endTime: T0 + 30_000, status: "in_progress", willSucceed: true, optionId: "nuit" });
    const saved = serializeSave(started.state, T0 + 1000); // l'application est fermée

    const early = loadSave(content, saved, T0 + 29_000);
    expect(early.state.missions[0].status).toBe("in_progress");

    const reopened = loadSave(content, saved, T0 + 30_000);
    expect(reopened.origin).toBe("v3");
    expect(reopened.repairs).toEqual([]);
    expect(reopened.state.missions[0].status).toBe("ready");

    const { state, result } = collectMission(content, reopened.state, started.instance.id, T0 + 30_500);
    expect(result).toMatchObject({
      success: true,
      xpGained: 20,
      goldGained: 5,
      itemsGained: ["armure_cuir"],
      duplicateItem: null,
      levelBefore: 1,
      xpBefore: 0,
      levelAfter: 1,
      xpAfter: 20,
      leveledUp: false,
      unlocked: { missionIds: [], chronicleIds: ["lieu_route_des_messagers", "chr_gnolls"] },
    });
    expect(result!.heroes).toEqual([
      { heroId: "pierre", xpGained: 20, levelBefore: 1, xpBefore: 0, levelAfter: 1, xpAfter: 20, leveledUp: false, hpLost: 0, hpAfter: 30 },
    ]);
    expect(result!.troops).toEqual([]);
    expect(result!.consumableIds).toEqual([]);
    expect(state.heroes.pierre).toMatchObject({ level: 1, xp: 20, hp: 30 });
    expect(state.gold).toBe(33 + 5); // or commun
    expect(state.inventory).toEqual({ marteau_fer: 1, gant_cuivre: 1, epee_steampunk: 1, armure_cuir: 1 }); // inventaire commun
    expect(state.heroes.pierre.equipped).toEqual({ weapon: "marteau_fer" }); // l'armure est reçue, pas équipée d'office
    expect(isChronicleRevealed(content, state, "lieu_route_des_messagers")).toBe(true);
    expect(state.missions).toEqual([]);
    expect(checkInvariants(content, state)).toEqual([]);
  });

  it("en cas d'échec : floor(20 / 3) = 6 XP, aucune pièce, ni armure ni fiche", () => {
    const started = startMission(content, newGame(content), "bandits_ravin", "pierre", "nuit", T0, () => 0.9);
    if (!started.ok) throw new Error(started.error);
    expect(started.instance.willSucceed).toBe(false);
    const reopened = loadSave(content, serializeSave(started.state, T0), T0 + 30_000);
    const { state, result } = collectMission(content, reopened.state, started.instance.id, T0 + 30_000);
    expect(result).toMatchObject({ success: false, xpGained: 6, goldGained: 0, itemsGained: [], unlocked: { missionIds: [], chronicleIds: [] } });
    expect(state.heroes.pierre).toMatchObject({ xp: 6, hp: 30 - 12 }); // un échec coûte 40 % des points de vie
    expect(state.gold).toBe(33);
    expect(state.inventory).toEqual({ marteau_fer: 1, gant_cuivre: 1, epee_steampunk: 1 });
    expect(isChronicleRevealed(content, state, "lieu_route_des_messagers")).toBe(false);
  });
});

describe("registre des éléments inventés, déduits ou modifiés (src/data/invented.ts)", () => {
  const invented = inventedElements(content);
  const registered = INVENTED.filter((e) => e.nature === "invente");
  const refsOf = (nature: "invente" | "ecart" | "regle") => INVENTED.filter((e) => e.nature === nature).map((e) => e.ref);

  it("ce que le contenu déclare inventé (origine « invente ») : rien de neuf au Jalon 1 ; tout le lot « Équipes » ; trois décors au Jalon 2", () => {
    expect(invented.map((e) => e.ref)).toEqual([
      "objet:armure_cuir",
      "option:bandits_ravin/front",
      // Lot « Équipes » : le livre ne connaît ni caractéristique d'affrontement, ni capacité, ni bataillon,
      // ni consommable ; les décors sont des noms de fonds d'écran.
      "caracteristique:nombreux",
      "caracteristique:solide",
      "caracteristique:furtif",
      "caracteristique:montagne",
      "capacite:brise_roc",
      "capacite:foudre_en_chaine",
      "capacite:general",
      "capacite:duelliste",
      "capacite:pisteurs",
      "capacite:mur_de_boucliers",
      "capacite:eclats",
      "troupe:archers_chasseurs",
      "troupe:fantassins",
      "troupe:mages",
      "consommable:parchemin_raccourci",
      "consommable:huile_affutage",
      "consommable:bandages",
      "decor:ravin",
      "decor:sable",
      "decor:ruines",
      "decor:ville",
      "decor:clairiere",
      "decor:oasis",
      // Jalon 2 : trois décors, rien d'autre (les textes et les objets de l'histoire viennent du livre).
      "decor:temple_tempete",
      "decor:montagnes",
      "decor:temple_nuit",
    ]);
    expect(refsOf("invente")).toEqual(invented.map((e) => e.ref)); // le registre les liste tous, dans le même ordre
  });

  it("chaque règle chiffrée du lot « Équipes » a son entrée « regle » (le livre ne donne aucun de ces chiffres)", () => {
    const J0_RULES = ["powerPerLevel", "maxLevel", "xpPerLevel", "failureXpDivisor", "minChance", "maxChance"];
    const added = Object.keys(content.rules).filter((key) => !J0_RULES.includes(key));
    expect(added).toHaveLength(15);
    expect([...refsOf("regle")].sort()).toEqual(added.map((key) => `regle:${key}`).sort());
    for (const entry of INVENTED.filter((e) => e.nature === "regle")) expect(entry.pourquoi).toContain("absente du livre");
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
      expect(["invente", "ecart", "regle"]).toContain(entry.nature);
      expect(entry.quoi.trim().length).toBeGreaterThan(10);
      expect(entry.pourquoi.trim().length).toBeGreaterThan(10);
    }
  });

  it("un élément dont l'origine est une page du livre n'est jamais déclaré « invente » (et inversement)", () => {
    const origins = new Map(contentElements(content).map((e) => [e.ref, e.origin]));
    for (const entry of INVENTED) {
      const origin = origins.get(entry.ref);
      if (entry.nature === "invente") expect(origin !== undefined && "invente" in origin).toBe(true);
      else if (entry.nature === "regle") expect(origin).toBeUndefined();
      else expect(origin === undefined || "livre" in origin).toBe(true);
    }
  });

  it("les écarts consignés : la liste exacte, à relire par l'auteur", () => {
    // « objet:marteau_fer » avait quitté le registre au Jalon 1 (son nom affiché est celui du livre) ; il y
    // revient avec le lot « Équipes », comme « heros:pierre » et « objet:epee_steampunk » : points de vie,
    // capacités et objets exclusifs sont des règles de jeu que le livre ne chiffre pas.
    expect(refsOf("ecart")).toEqual([
      "heros:pierre",
      "heros:chamane",
      "heros:prince",
      "objet:marteau_fer",
      "objet:gant_cuivre",
      "objet:epee_steampunk",
      "objet:fiole_poison",
      "objet:totem_tempete",
      "objet:dent_de_golem",
      "objet:poignard_fiole",
      "objet:relique_du_culte",
      "objet:cape_toute_epreuve",
      "objet:benediction_nuit",
      "mission:bandits_ravin",
      "mission:golems_de_sable",
      "mission:troll_montagne",
      "mission:assassins_secte",
      "mission:culte_ombres",
      "mission:ogres_points_eau",
      "arc:arc_pierre",
      ...STORY_MISSIONS.map((m) => `mission:${m.id}`), // les sept chapitres, dans l'ordre (liste exacte : jalon2.test.ts)
      "mission:mille_autels",
      "chronique:chr_pays_de_pierre",
      "chronique:lieu_route_des_messagers",
      "chronique:lieu_plaines",
      "chronique:lieu_rustakuchek",
      "chronique:lieu_lunasplendida",
      "chronique:lieu_clairiere_en_creux",
      "chronique:lieu_territoire_dragon_voleur",
      ...CHRONICLES.slice(7).map((c) => `chronique:${c.id}`), // Jalon 2, dans l'ordre (liste exacte : jalon2.test.ts)
    ]);
  });

  it("lot « Équipes » : chaque héros dit ses points de vie et ses capacités, chaque objet exclusif dit à qui il est réservé", () => {
    for (const hero of HEROES) {
      mustHave(`heros:${hero.id}`, "points de vie et capacités");
      const entry = entryOf(`heros:${hero.id}`)!;
      expect(entry.quoi).toContain(String(hero.maxHp));
      for (const abilityId of hero.abilities) expect(entry.quoi).toContain(`« ${content.abilities[abilityId].name} »`);
    }
    const exclusive = ITEMS.filter((i) => i.exclusiveTo !== undefined);
    expect(exclusive.map((i) => [i.id, i.exclusiveTo])).toEqual([
      ["marteau_fer", "pierre"],
      ["gant_cuivre", "chamane"],
      ["epee_steampunk", "prince"],
      ["cape_toute_epreuve", "pierre"],
      ["benediction_nuit", "pierre"],
    ]);
    for (const item of exclusive) {
      mustHave(`objet:${item.id}`, "objet exclusif");
      expect(entryOf(`objet:${item.id}`)!.quoi).toMatch(/ne peut être équipée? que par/);
      expect(entryOf(`objet:${item.id}`)!.pourquoi).toContain("objet exclusif");
    }
  });

  it("lot « Équipes » : chaque contrat dit la taille de son équipe, ses caractéristiques et son décor", () => {
    for (const mission of CONTRACTS) {
      const entry = entryOf(`mission:${mission.id}`)!;
      expect(entry.quoi).toContain("Lot « Équipes »");
      expect(entry.quoi).toContain(`${mission.heroSlots} héros`);
      for (const traitId of mission.traits) expect(entry.quoi).toContain(`« ${content.traits[traitId].name} »`);
      expect(entry.quoi).toContain(`« ${content.scenes[mission.scene].name} »`);
    }
  });

  // --- Complétude : ce que le jeu déduit ou décide sans que les données le marquent « invente ».
  const entryOf = (ref: string) => INVENTED.find((e) => e.ref === ref);
  const mustHave = (ref: string, why: string) => {
    if (!entryOf(ref)) throw new Error(`registre incomplet : ${ref} manque (${why})`);
  };

  it("tout contrat y figure : le livre ne connaît ni contrat rejouable, ni scène ouverte aux trois héros (ou le contrat dit à qui il est réservé)", () => {
    for (const mission of CONTRACTS) {
      mustHave(`mission:${mission.id}`, "contrat ouvert aux trois héros et rejouable");
      const entry = entryOf(`mission:${mission.id}`)!;
      if (mission.requiredHeroId === undefined) expect(entry.quoi).toMatch(/ouvert aux trois héros/);
      else expect(entry.quoi).toContain(`réservé à ${content.heroes[mission.requiredHeroId].name}`);
      expect(entry.quoi).toMatch(/rejouable/);
      expect(entry.pourquoi).toMatch(/p\. \d+/); // la page du livre, pour que l'auteur puisse trancher
    }
  });

  it("tout lien objet-contrat est dit dans l'entrée du contrat, et tout objet donné par un contrat a sa propre entrée", () => {
    for (const mission of CONTRACTS) {
      if (mission.itemReward === undefined) continue;
      const item = content.items[mission.itemReward];
      const entry = entryOf(`mission:${mission.id}`)!;
      if (!entry.quoi.includes(`« ${item.name} »`)) throw new Error(`registre : l'entrée de ${mission.id} ne dit pas qu'il donne « ${item.name} »`);
    }
    // La liste vient des contrats eux-mêmes : aucun objet de récompense ne peut manquer au registre.
    const rewards = CONTRACTS.flatMap((m) => (m.itemReward === undefined ? [] : [m.itemReward]));
    expect(rewards).toEqual(["armure_cuir", "dent_de_golem", "totem_tempete", "poignard_fiole", "fiole_poison", "relique_du_culte"]);
    for (const id of rewards) mustHave(`objet:${id}`, "objet donné par un contrat");
    expect(entryOf("objet:fiole_poison")!.quoi).toContain("bijou");
    expect(entryOf("objet:fiole_poison")!.pourquoi).toContain("p. 2");
    expect(entryOf("objet:totem_tempete")!.quoi).toContain("troll");
    expect(entryOf("objet:totem_tempete")!.pourquoi).toContain("p. 14");
    // Depuis le Jalon 1, chaque contrat ouvert dès le départ a son objet ; « Un millier d'autels » n'en donne pas, et le registre le dit.
    expect(CONTRACTS.filter((m) => m.itemReward === undefined).map((m) => m.id)).toEqual(["mille_autels"]);
    expect(entryOf("mission:mille_autels")!.quoi).toContain("ne donne aucun objet");
  });

  it("les assassins situés à Lunasplendida : la déduction est consignée, pages à l'appui", () => {
    const entry = entryOf("mission:assassins_secte")!;
    expect(entry.quoi).toContain("Lunasplendida");
    expect(entry.pourquoi).toContain("p. 10");
    expect(entry.pourquoi).toContain("p. 18");
    expect(entry.pourquoi).toContain("déduit");
  });

  it("le registre parle avec les mots du jeu : « Bijou » (jamais « accessoire »), « le culte » ET « la secte » pour la même organisation", () => {
    const registry = INVENTED.map((e) => `${e.quoi} ${e.pourquoi}`).join("\n");
    expect(/accessoire/i.test(registry)).toBe(false);
    expect(entryOf("objet:gant_cuivre")!.quoi).toContain("« Bijou »");
    // Les deux mots sont employés par les textes affichés : le registre le dit aux deux endroits, et demande à l'auteur de trancher.
    const shown = [...CONTRACTS.map((m) => `${m.name} ${m.description}`), ...ITEMS.map((i) => `${i.name} ${i.description}`), ...CHRONICLES.map((c) => c.text)].join("\n");
    expect(shown).toContain("la secte");
    expect(shown).toContain("du culte");
    for (const ref of ["mission:ogres_points_eau", "mission:assassins_secte"]) {
      expect(entryOf(ref)!.pourquoi).toContain("« la secte »");
      expect(entryOf(ref)!.pourquoi).toContain("« le culte »");
    }
    expect(entryOf("mission:ogres_points_eau")!.pourquoi).toContain("À trancher");
  });

  it("toute fiche à indice y figure (indice et condition de révélation sont des conventions de jeu), ainsi que les titres en périphrase", () => {
    for (const chronicle of CHRONICLES) {
      if (chronicle.hint === undefined && chronicle.revealedWhen === undefined) continue;
      mustHave(`chronique:${chronicle.id}`, "indice et condition de révélation");
      const entry = entryOf(`chronique:${chronicle.id}`)!;
      expect(entry.quoi).toMatch(/indice/i);
      expect(entry.pourquoi).toMatch(/p\. \d+/);
    }
    for (const id of ["chr_pays_de_pierre", "lieu_clairiere_en_creux"]) expect(entryOf(`chronique:${id}`)!.quoi).toContain("périphrase");
    expect(entryOf("chronique:lieu_territoire_dragon_voleur")!.quoi).toContain("Eleniusos");
  });
});
