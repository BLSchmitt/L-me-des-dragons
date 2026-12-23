import { FIXTURE, cloneContent, withRules } from "./__fixtures__/content";
import { all, flagIs, not, succeeded } from "./conditions";
import { newGame } from "./save";
import { GameContent, GameState, MissionDef } from "./types";
import {
  MAX_MISSION_DURATION_SEC,
  checkInvariants,
  contentElements,
  exploreStory,
  inventedElements,
  listInvented,
  validateContent,
} from "./validate";

/** Fabrique un contenu cassé à partir du contenu d'essai. */
function broken(mutate: (content: GameContent) => void): GameContent {
  const content = cloneContent();
  mutate(content);
  return content;
}

describe("intégrité du contenu", () => {
  it("le contenu d'essai est valide et son histoire est entièrement atteignable", () => {
    expect(validateContent(FIXTURE)).toEqual([]);
    expect(exploreStory(FIXTURE)).toEqual([]);
  });

  const cases: [string, (c: GameContent) => void, string][] = [
    ["clé différente de l'id", (c) => { c.items.arme_a.id = "autre"; }, "objet arme_a : clé ≠ id (autre)"],
    ["id hors format", (c) => { c.items["Arme-B"] = { ...c.items.arme_a, id: "Arme-B" }; }, "objet Arme-B : id hors format a-z0-9_"],
    ["aucun héros", (c) => { c.heroes = {}; c.arcs = []; }, "aucun héros"],
    ["puissance de base nulle", (c) => { c.heroes.h_a.basePower = 0; }, "héros h_a : basePower doit être > 0"],
    ["or de départ négatif", (c) => { c.heroes.h_a.startingGold = -1; }, "héros h_a : or de départ invalide"],
    ["objet de départ inconnu", (c) => { c.heroes.h_c.startingItems = ["fantome"]; }, "héros h_c : objet de départ inconnu fantome"],
    ["objet de départ en double", (c) => { c.heroes.h_a.startingItems = ["arme_a", "arme_a"]; }, "héros h_a : objet de départ en double"],
    ["objet équipé non possédé", (c) => { c.heroes.h_c.startingEquipment = { armor: "armure_x" }; }, "héros h_c : armure_x équipé mais absent des objets de départ"],
    ["objet équipé au mauvais emplacement", (c) => { c.heroes.h_a.startingEquipment = { armor: "arme_a" }; }, "héros h_a : arme_a équipé dans le mauvais emplacement (armor)"],
    ["bonus d'objet négatif", (c) => { c.items.arme_a.powerBonus = -1; }, "objet arme_a : bonus invalide"],
    ["emplacement d'objet inconnu", (c) => { (c.items.arme_a as { slot: string }).slot = "tete"; }, "objet arme_a : emplacement inconnu"],
    // A5 — chroniques et lieux
    ["A5 — catégorie de chronique inconnue", (c) => { (c.chronicles.perso_x as { category: string }).category = "bestiaire"; }, "chronique perso_x : catégorie inconnue"],
    ["A5 — titre de chronique vide", (c) => { c.chronicles.perso_x.title = " "; }, "chronique perso_x : titre vide"],
    ["A5 — texte de chronique vide", (c) => { c.chronicles.perso_x.text = ""; }, "chronique perso_x : texte vide"],
    ["A5 — lieu de mission inconnu", (c) => { c.missions.c_simple.locationId = "nulle_part"; }, "mission c_simple : lieu inconnu nulle_part"],
    ["A5 — lieu de mission qui n'est pas une chronique « lieu »", (c) => { c.missions.c_simple.locationId = "perso_x"; }, "mission c_simple : perso_x n'est pas une chronique de catégorie « lieu »"],
    // A10 / A11 — durées
    ["A10 — durée nulle", (c) => { c.missions.c_simple.durationSec = 0; }, "mission c_simple : la durée doit être un entier > 0"],
    ["A10 — durée négative", (c) => { c.missions.c_simple.durationSec = -3; }, "mission c_simple : la durée doit être un entier > 0"],
    ["A10 — durée non entière", (c) => { c.missions.c_simple.durationSec = 1.5; }, "mission c_simple : la durée doit être un entier > 0"],
    ["A11 — durée au-dessus de 7 200 s", (c) => { c.missions.c_simple.durationSec = 7201; }, "mission c_simple : durée au-dessus de 7200 s"],
    ["difficulté nulle", (c) => { c.missions.c_simple.difficulty = 0; }, "mission c_simple : difficulté doit être > 0"],
    ["option qui annule la difficulté", (c) => { c.missions.c_choix.choice!.options[1].difficultyModifier = -12; }, "mission c_choix / doux : difficulté ≤ 0"],
    ["récompense négative", (c) => { c.missions.c_simple.goldReward = -1; }, "mission c_simple : récompense négative"],
    ["objet de récompense inconnu", (c) => { c.missions.c_objet.itemReward = "fantome"; }, "mission c_objet : objet inconnu fantome"],
    ["héros requis inconnu", (c) => { c.missions.c_simple.requiredHeroId = "personne"; }, "mission c_simple : héros requis inconnu"],
    ["effet giveItem sur objet inconnu", (c) => { c.missions.h4.onSuccess = [{ type: "giveItem", itemId: "fantome" }]; }, "mission h4 : effet giveItem sur objet inconnu fantome"],
    ["effet giveGold nul", (c) => { c.missions.h4.onSuccess = [{ type: "giveGold", amount: 0 }]; }, "mission h4 : giveGold doit être un entier > 0"],
    // chiffres entiers : une valeur décimale donnerait de l'or non entier et une XP affichée ≠ XP ajoutée
    ["XP de récompense non entière", (c) => { c.missions.c_simple.xpReward = 20.7; }, "mission c_simple : XP et or doivent être des entiers"],
    ["or de récompense non entier", (c) => { c.missions.c_simple.goldReward = 2.5; }, "mission c_simple : XP et or doivent être des entiers"],
    ["effet giveGold non entier", (c) => { c.missions.h4.onSuccess = [{ type: "giveGold", amount: 0.5 }]; }, "mission h4 : giveGold doit être un entier > 0"],
    // conditions
    ["condition sur mission inconnue", (c) => { c.missions.c_simple.requires = succeeded("fantome"); }, "mission c_simple : condition sur mission inconnue fantome"],
    ["réussir N fois une mission unique", (c) => { c.missions.c_simple.requires = succeeded("h1", 2); }, "mission c_simple : h1 est unique, atLeast > 1 impossible"],
    ["mission qui se requiert elle-même", (c) => { c.missions.c_simple.requires = succeeded("c_simple"); }, "mission c_simple : se requiert elle-même"],
    ["condition sur héros inconnu", (c) => { c.chronicles.magie_x.revealedWhen = { type: "heroLevel", heroId: "personne", atLeast: 2 }; }, "chronique magie_x : condition sur héros inconnu personne"],
    ["A3 — niveau requis au-dessus du niveau maximum des règles", (c) => { c.chronicles.magie_x.revealedWhen = { type: "heroLevel", heroId: "h_a", atLeast: 6 }; }, "chronique magie_x : niveau requis au-dessus du niveau maximum"],
    ["drapeau lu mais jamais écrit", (c) => { c.missions.c_drapeau.requires = flagIs("inconnu", "x"); }, "mission c_drapeau : drapeau inconnu lu mais jamais écrit"],
    ["drapeau jamais mis à cette valeur", (c) => { c.missions.c_drapeau.requires = flagIs("voie", "z"); }, 'mission c_drapeau : drapeau voie n\'est jamais mis à "z"'],
    ["all vide", (c) => { c.missions.c_drapeau.requires = { type: "all", of: [] }; }, "mission c_drapeau : all/any vide"],
    ["drapeau à plusieurs valeurs hors des options d'une mission d'histoire", (c) => { c.missions.c_simple.onSuccess = [{ type: "setFlag", key: "voie", value: "c" }]; }, "drapeau voie : plusieurs valeurs possibles hors des options d'une même mission d'histoire"],
    // choix
    ["ids d'options en double", (c) => { c.missions.c_choix.choice!.options[1].id = "dur"; }, "mission c_choix : ids d'options en double"],
    ["aucune option ne lance la mission", (c) => { c.missions.c_choix.choice!.options = [{ id: "refus", label: "Non", decline: true }]; }, "mission c_choix : aucune option ne lance la mission"],
    ["A2 — un refus n'a aucun effet (même pas un drapeau)", (c) => { c.missions.h3.choice!.options[2].effects = [{ type: "setFlag", key: "voie", value: "a" }]; }, "mission h3 / non : un refus n'a aucun effet"],
    ["A2 — un refus n'a pas de difficulté", (c) => { c.missions.c_choix.choice!.options[2].difficultyModifier = 0; }, "mission c_choix / refus : un refus n'a pas de difficulté"],
    ["A2 — une seule option de refus", (c) => { c.missions.c_choix.choice!.options.push({ id: "refus2", label: "Non plus", decline: true }); }, "mission c_choix : plusieurs options de refus"],
    // cadre : aucune récompense propre à une option de choix (seul un drapeau est permis)
    ["option qui donne de l'or", (c) => { c.missions.c_choix.choice!.options[0].effects = [{ type: "giveGold", amount: 50 }]; }, "mission c_choix / dur : une option ne donne ni or ni objet"],
    ["option qui donne un objet", (c) => { c.missions.h3.choice!.options[0].effects = [{ type: "setFlag", key: "voie", value: "a" }, { type: "giveItem", itemId: "armure_x" }]; }, "mission h3 / voie_a : une option ne donne ni or ni objet"],
    ["libellé d'option vide", (c) => { c.missions.c_choix.choice!.options[0].label = ""; }, "mission c_choix / dur : libellé vide"],
    // histoire et arcs
    ["mission d'histoire hors de tout arc", (c) => { c.arcs[0].missionIds = ["h1", "h2", "h3"]; }, "mission h4 : une mission d'histoire appartient à exactement un arc"],
    ["contrat rangé dans un arc", (c) => { c.arcs[0].missionIds.push("c_simple"); }, "mission c_simple : un contrat n'appartient à aucun arc"],
    ["mission d'histoire sans texte", (c) => { delete c.missions.h1.failureText; }, "mission h1 : intro / successText / failureText obligatoires"],
    ["arc d'un héros inconnu", (c) => { c.arcs[0].heroId = "personne"; }, "arc arc_a : héros inconnu personne"],
    ["étape d'arc non réservée au héros de l'arc", (c) => { c.missions.h2.requiredHeroId = "h_b"; }, "arc arc_a : h2 doit être réservée à h_a"],
    ["arc vide", (c) => { c.arcs.push({ id: "arc_b", title: "Vide", heroId: "h_b", missionIds: [], origin: { livre: 1 } }); }, "arc arc_b : vide"],
    ["ids d'arcs en double", (c) => { c.arcs.push({ ...c.arcs[0], missionIds: [] }); }, "ids d'arcs en double"],
    ["arc vers une mission inconnue", (c) => { c.arcs[0].missionIds.push("fantome"); }, "arc arc_a : mission inconnue fantome"],
    // A3 — règles
    ["A3 — niveau maximum nul", (c) => { c.rules.maxLevel = 0; }, "règles : maxLevel doit être un entier ≥ 1"],
    ["A3 — XP par niveau nulle", (c) => { c.rules.xpPerLevel = 0; }, "règles : xpPerLevel doit être un entier ≥ 1"],
    ["A3 — diviseur d'échec nul", (c) => { c.rules.failureXpDivisor = 0; }, "règles : failureXpDivisor doit être ≥ 1"],
    ["A3 — puissance par niveau négative", (c) => { c.rules.powerPerLevel = -1; }, "règles : powerPerLevel doit être ≥ 0"],
    ["A3 — chance minimale au-dessus de la maximale", (c) => { c.rules.minChance = 0.95; }, "règles : il faut 0 ≤ minChance ≤ maxChance ≤ 1 (et maxChance > 0)"],
    ["A3 — chance maximale au-dessus de 1", (c) => { c.rules.maxChance = 1.2; }, "règles : il faut 0 ≤ minChance ≤ maxChance ≤ 1 (et maxChance > 0)"],
    // origine
    ["origine absente", (c) => { delete (c.items.arme_a as { origin?: unknown }).origin; }, "objet arme_a : origine absente"],
    ["page du livre invalide", (c) => { c.missions.c_simple.origin = { livre: 0 }; }, "mission c_simple : page du livre invalide"],
    ["raison d'invention vide", (c) => { c.heroes.h_a.origin = { invente: " " }; }, "héros h_a : raison d'invention vide"],
    ["origine d'option invalide", (c) => { c.missions.c_choix.choice!.options[0].origin = { invente: "" }; }, "mission c_choix / dur : raison d'invention vide"],
    ["origine d'arc absente", (c) => { delete (c.arcs[0] as { origin?: unknown }).origin; }, "arc arc_a : origine absente"],
  ];
  it.each(cases)("détecte : %s", (_name, mutate, expected) => {
    expect(validateContent(broken(mutate))).toContain(expected);
  });

  it("A11 — une durée de 7 200 s exactement est permise", () => {
    expect(MAX_MISSION_DURATION_SEC).toBe(7200);
    expect(validateContent(broken((c) => { c.missions.c_simple.durationSec = 7200; }))).toEqual([]);
  });

  it("A5 — le lieu d'une mission est facultatif", () => {
    expect(validateContent(broken((c) => { delete c.missions.c_simple.locationId; delete c.missions.h2.locationId; }))).toEqual([]);
  });

  it("un contenu sans chronique ni arc est valide", () => {
    const content = broken((c) => {
      c.chronicles = {};
      c.arcs = [];
      for (const id of ["h1", "h2", "h3", "h4", "c_drapeau"]) delete c.missions[id];
      for (const m of Object.values(c.missions)) delete m.locationId;
    });
    expect(validateContent(content)).toEqual([]);
    expect(exploreStory(content)).toEqual([]);
  });
});

describe("atteignabilité de l'histoire", () => {
  it("détecte un cul-de-sac : la suite exige une voie que le joueur a pu ne pas choisir", () => {
    const content = broken((c) => { c.missions.h4.requires = flagIs("voie", "a"); });
    expect(validateContent(content)).toEqual([]);
    const problems = exploreStory(content);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("cul-de-sac : histoire bloquée avant h4");
    expect(problems[0]).toContain('"voie":"b"');
  });

  it("A2 — un refus n'ouvre ni ne ferme aucun chemin (il n'est pas exploré)", () => {
    // Si un refus pouvait clore h3, cette histoire aurait un cul-de-sac ; ce n'est pas le cas.
    expect(exploreStory(FIXTURE)).toEqual([]);
  });

  it("détecte une mission et une chronique jamais atteignables", () => {
    const never = all(succeeded("h1"), not(succeeded("h1")));
    const content = broken((c) => {
      const extra: MissionDef = { ...c.missions.c_simple, id: "c_jamais", requires: never };
      c.missions.c_jamais = extra;
      c.chronicles.perso_x.revealedWhen = never;
    });
    expect(validateContent(content)).toEqual([]);
    expect(exploreStory(content).sort()).toEqual(["chronique perso_x jamais révélée", "mission c_jamais jamais disponible"]);
  });

  it("gère une condition « réussir N fois un contrat »", () => {
    const content = broken((c) => {
      c.missions.h2.requires = succeeded("c_simple", 3);
      c.chronicles.perso_x.revealedWhen = succeeded("c_objet", 5);
    });
    expect(validateContent(content)).toEqual([]);
    expect(exploreStory(content)).toEqual([]);
  });

  it("suppose que les niveaux requis finissent par être atteints (niveau maximum des règles par défaut)", () => {
    expect(exploreStory(FIXTURE, 1)).toContain("mission h2 jamais disponible");
    expect(exploreStory(withRules({ maxLevel: 2 }))).toEqual([]);
  });

  it("reste rapide avec beaucoup de contrats sans influence sur l'histoire", () => {
    const content = broken((c) => {
      for (let i = 0; i < 300; i++) c.missions[`c_extra_${i}`] = { ...c.missions.c_simple, id: `c_extra_${i}` };
    });
    const startedAt = Date.now();
    expect(exploreStory(content)).toEqual([]);
    expect(Date.now() - startedAt).toBeLessThan(2000);
  });
});

describe("invariants de l'état", () => {
  const fresh = newGame(FIXTURE);
  const instance = { id: "i1", missionId: "c_simple", heroId: "h_a", optionId: null, startTime: 0, endTime: 10_000, status: "in_progress" as const, willSucceed: true };

  it("une partie neuve les respecte", () => {
    expect(checkInvariants(FIXTURE, fresh)).toEqual([]);
    expect(checkInvariants(FIXTURE, { ...fresh, missions: [instance], nextInstanceSeq: 2 })).toEqual([]);
  });

  const hero = (over: object): GameState => ({ ...fresh, heroes: { ...fresh.heroes, h_a: { ...fresh.heroes.h_a, ...over } } });
  const cases: [string, GameState, string][] = [
    ["héros manquant", { ...fresh, heroes: { h_a: fresh.heroes.h_a } }, "I1 : les héros sauvegardés sont exactement ceux du contenu"],
    ["objet en double", hero({ inventory: ["arme_a", "arme_a"] }), "I2 : h_a a un objet en double"],
    ["objet inconnu", hero({ inventory: ["arme_a", "fantome"] }), "I2 : h_a possède un objet inconnu"],
    ["objet équipé non possédé", hero({ equipped: { weapon: "arme_z" } }), "I3 : h_a équipe arme_z sans le posséder"],
    ["objet équipé au mauvais emplacement", hero({ equipped: { armor: "arme_a" } }), "I3 : h_a équipe arme_a dans armor"],
    ["niveau nul", hero({ level: 0 }), "I4 : niveau de h_a"],
    ["A3 — niveau au-dessus du maximum", hero({ level: 6 }), "I4 : niveau de h_a"],
    ["XP au-dessus du seuil", hero({ xp: 50 }), "I4 : xp de h_a"],
    ["A3 — XP non nulle au niveau maximum", hero({ level: 5, xp: 1 }), "I4 : xp de h_a"],
    ["or négatif", hero({ gold: -1 }), "I4 : or de h_a"],
    ["ids d'instance en double", { ...fresh, missions: [instance, { ...instance, heroId: "h_b" }], nextInstanceSeq: 2 }, "I5 : ids d'instance uniques"],
    ["deux instances pour un héros", { ...fresh, missions: [instance, { ...instance, id: "i2" }], nextInstanceSeq: 3 }, "I5 : au plus une instance par héros"],
    ["instance sur mission inconnue", { ...fresh, missions: [{ ...instance, missionId: "fantome" }], nextInstanceSeq: 2 }, "I6 : instance i1 référence mission/héros inconnus"],
    ["heure de fin avant le début", { ...fresh, missions: [{ ...instance, endTime: -1 }], nextInstanceSeq: 2 }, "I6 : horaires de i1"],
    ["option inconnue", { ...fresh, missions: [{ ...instance, optionId: "zzz" }], nextInstanceSeq: 2 }, "I6 : option de i1"],
    ["A2 — instance lancée avec une option de refus", { ...fresh, missions: [{ ...instance, missionId: "c_choix", optionId: "refus" }], nextInstanceSeq: 2 }, "I6 : option de i1"],
    ["héros non autorisé", { ...fresh, missions: [{ ...instance, missionId: "h1", heroId: "h_b" }], nextInstanceSeq: 2 }, "I6 : héros non autorisé pour i1"],
    ["A7 — mission d'histoire déjà réussie encore en vol", { ...fresh, missions: [{ ...instance, missionId: "h1" }], stats: { h1: { successes: 1, failures: 0, declines: 0 } }, nextInstanceSeq: 2 }, "I7 : mission unique h1 déjà réussie et encore en vol"],
    ["compteur d'instances en retard", { ...fresh, missions: [instance], nextInstanceSeq: 1 }, "I8 : nextInstanceSeq ≤ id existant i1"],
    ["compteur sur mission inconnue", { ...fresh, stats: { fantome: { successes: 1, failures: 0, declines: 0 } } }, "I9 : compteur sur mission inconnue fantome"],
    ["compteur négatif", { ...fresh, stats: { c_simple: { successes: -1, failures: 0, declines: 0 } } }, "I9 : compteur de c_simple"],
  ];
  it.each(cases)("détecte : %s", (_name, state, expected) => {
    expect(checkInvariants(FIXTURE, state)).toContain(expected);
  });

  it("A7 — plusieurs instances d'un même contrat (héros différents) sont permises", () => {
    const state = { ...fresh, missions: [instance, { ...instance, id: "i2", heroId: "h_b" }, { ...instance, id: "i3", heroId: "h_c" }], nextInstanceSeq: 4 };
    expect(checkInvariants(FIXTURE, state)).toEqual([]);
  });
});

describe("traçabilité vis-à-vis du livre", () => {
  it("contentElements : une référence stable par élément, options comprises", () => {
    const refs = contentElements(FIXTURE).map((e) => e.ref);
    expect(new Set(refs).size).toBe(refs.length);
    expect(refs).toEqual(expect.arrayContaining(["heros:h_a", "objet:arme_a", "chronique:lieu_depart", "mission:c_choix", "option:c_choix/dur", "option:c_choix/refus", "arc:arc_a"]));
    expect(refs).toHaveLength(3 + 5 + 5 + 8 + 6 + 1);
  });

  it("inventedElements / listInvented : tout ce qui est déclaré inventé, et rien d'autre", () => {
    expect(inventedElements(FIXTURE).map((e) => e.ref)).toEqual([
      "heros:h_a",
      "heros:h_b",
      "objet:arme_a",
      "objet:bijou_b",
      "chronique:perso_x",
      "option:c_choix/dur",
      "mission:c_drapeau",
    ]);
    expect(listInvented(FIXTURE)).toContain("mission c_choix / option dur « À la dure » — contenu d'essai des tests");
    expect(listInvented(FIXTURE)).toHaveLength(7);
  });
});
