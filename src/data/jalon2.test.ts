// Jalon 2 — l'histoire de Pierre dans le contenu réel : sept chapitres, le contrat qu'ils ouvrent, deux objets,
// les chroniques. Portes, chaînage, chances (calculées par le moteur), arc jouable jusqu'au bout, textes, secrets.
// Le socle commun est dans data.test.ts, l'écran dans src/screens/storyView.test.ts.
import {
  accessCondition,
  arcSteps,
  checkInvariants,
  chancePercent,
  collectMission,
  declineMission,
  equipItem,
  isArcComplete,
  isChronicleRevealed,
  launchOptions,
  loadSave,
  missionChest,
  missionStatus,
  newGame,
  recruitTroop,
  resultText,
  revealedChronicles,
  serializeSave,
  simulate,
  splitParagraphs,
  startMission,
  teamBreakdown,
  tickMissions,
  unlockSnapshot,
} from "../game/engine";
import type { GameState, HeroId, PartyInput } from "../game/engine";
import { ARCS, CHRONICLES, CONTRACTS, INVENTED, ITEMS, STORY_MISSIONS, content } from "./index";

// Modules de node, typés à la main : le projet ne charge pas les types de node (ils changeraient ceux de l'application).
declare const require: (name: string) => unknown;
const { createHash } = require("crypto") as { createHash(name: string): { update(text: string): { digest(format: "hex"): string } } };
const { statSync } = require("fs") as { statSync(path: string): { size: number } };

const T0 = 1_800_000_000_000;
const CHAPTERS = [
  "pierre_01_serment",
  "pierre_02_montagnes",
  "pierre_03_butin",
  "pierre_04_rustakuchek",
  "pierre_05_batisseur",
  "pierre_06_grolls",
  "pierre_07_eleniusos",
];

/** Partie où ces missions sont déjà réussies (une fois chacune). */
function after(...missionIds: string[]): GameState {
  const state = newGame(content);
  return { ...state, stats: Object.fromEntries(missionIds.map((id) => [id, { successes: 1, failures: 0, declines: 0 }])) };
}

/** Joue une mission jusqu'à la collecte (roll 0 : réussite assurée ; 0,999 : échec assuré). */
function play(state: GameState, missionId: string, party: PartyInput, optionId: string | null, roll: number, now = T0) {
  const started = startMission(content, state, missionId, party, optionId, now, () => roll);
  if (!started.ok) throw new Error(`${missionId} : lancement refusé (${started.error})`);
  const end = started.instance.endTime;
  const { state: next, result } = collectMission(content, tickMissions(started.state, end), started.instance.id, end);
  if (!result) throw new Error("collecte sans résultat");
  return { state: next, result, end };
}
const optionOf = (missionId: string): string | null => {
  const mission = content.missions[missionId];
  return mission.choice ? launchOptions(mission)[0].id : null;
};

describe("Jalon 2 — l'arc de Pierre : valeurs arrêtées (DECISIONS, « Jalon 2 »)", () => {
  it("un arc, sept chapitres dans l'ordre, tous réservés à Pierre", () => {
    expect(ARCS.map((arc) => [arc.id, arc.title, arc.heroId, arc.missionIds])).toEqual([["arc_pierre", "Le marteau et la pierre", "pierre", CHAPTERS]]);
    expect(STORY_MISSIONS.map((m) => m.id)).toEqual(CHAPTERS);
    for (const mission of STORY_MISSIONS) {
      expect(mission.kind).toBe("histoire");
      expect(mission.requiredHeroId).toBe("pierre");
    }
  });

  it("durée, difficulté, XP, or, objet, places (héros, bataillons, consommables)", () => {
    const rows = STORY_MISSIONS.map((m) => [m.durationSec, m.difficulty, m.xpReward, m.goldReward, m.itemReward ?? null, m.heroSlots, m.troopSlots, m.consumableSlots]);
    expect(rows).toEqual([
      [20, 5, 40, 0, "cape_toute_epreuve", 1, 0, 0],
      [45, 8, 60, 0, null, 1, 0, 1],
      [45, 9, 110, 15, null, 1, 0, 1],
      [60, 16, 170, 0, null, 1, 0, 1],
      [90, 26, 220, 25, "benediction_nuit", 2, 2, 2],
      [90, 20, 280, 30, null, 1, 0, 2],
      [90, 34, 340, 60, null, 2, 2, 2],
    ]);
  });

  it("choix : accepter ou refuser au chapitre 5 ; un simple modificateur de difficulté au chapitre 7", () => {
    expect(STORY_MISSIONS.filter((m) => m.choice).map((m) => [m.id, m.choice!.options.map((o) => [o.id, o.decline ?? false, o.difficultyModifier ?? 0])])).toEqual([
      ["pierre_05_batisseur", [["accepter", false, 0], ["ignorer", true, 0]]],
      ["pierre_07_eleniusos", [["dans_le_tas", false, 10], ["tireurs", false, -6]]],
    ]);
    for (const mission of STORY_MISSIONS) for (const option of mission.choice?.options ?? []) expect(option.effects).toBeUndefined();
  });

  it("« Un millier d'autels » : contrat répétable de Pierre, en fin de liste, sans objet", () => {
    expect(CONTRACTS[CONTRACTS.length - 1].id).toBe("mille_autels");
    expect(content.missions.mille_autels).toMatchObject({
      kind: "contrat", requiredHeroId: "pierre", durationSec: 60, difficulty: 9, xpReward: 40, goldReward: 10, heroSlots: 1, troopSlots: 0, consumableSlots: 1,
    });
    expect(content.missions.mille_autels.itemReward).toBeUndefined();
  });

  it("objets : un objet d'histoire vaut au moins tout objet de contrat du même emplacement (plafond +8), et colore son coffre", () => {
    const story = ITEMS.slice(9);
    expect(story.map((i) => [i.id, i.slot, i.powerBonus, i.rarity])).toEqual([
      ["cape_toute_epreuve", "armor", 4, "violet"],
      ["benediction_nuit", "trinket", 8, "or"],
    ]);
    const contractItems = CONTRACTS.flatMap((m) => (m.itemReward ? [content.items[m.itemReward]] : []));
    for (const item of story) {
      for (const other of contractItems.filter((i) => i.slot === item.slot)) expect(item.powerBonus).toBeGreaterThanOrEqual(other.powerBonus);
      expect(item.powerBonus).toBeLessThanOrEqual(8);
    }
    expect(STORY_MISSIONS.map((m) => missionChest(content, newGame(content), m))).toEqual(["violet", "vert", "bleu", "vert", "or", "violet", "or"]);
  });
});

describe("Jalon 2 — portes et chaînage", () => {
  const succeeded = (missionId: string) => ({ type: "missionSucceeded", missionId });

  it("chaque chapitre attend le précédent ; les chapitres 3, 4 et 5 attendent aussi un contrat", () => {
    expect(STORY_MISSIONS.map((m) => accessCondition(content, m))).toEqual([
      undefined,
      succeeded(CHAPTERS[0]),
      { type: "all", of: [succeeded(CHAPTERS[1]), succeeded("bandits_ravin")] },
      { type: "all", of: [succeeded(CHAPTERS[2]), succeeded("troll_montagne")] },
      { type: "all", of: [succeeded(CHAPTERS[3]), succeeded("mille_autels")] },
      succeeded(CHAPTERS[4]),
      succeeded(CHAPTERS[5]),
    ]);
    expect(content.missions.mille_autels.requires).toEqual(succeeded(CHAPTERS[3]));
  });

  it.each([
    [2, "bandits_ravin"],
    [3, "troll_montagne"],
    [4, "mille_autels"],
  ])("le chapitre d'indice %i reste fermé sans « %s », et s'ouvre avec", (index, contract) => {
    const before = CHAPTERS.slice(0, index);
    expect(missionStatus(content, after(...before), CHAPTERS[index])).toBe("locked");
    expect(missionStatus(content, after(contract), CHAPTERS[index])).toBe("locked");
    expect(missionStatus(content, after(...before, contract), CHAPTERS[index])).toBe("available");
  });

  it("partie neuve : seul le premier chapitre est ouvert, et Pierre seul peut le mener", () => {
    const state = newGame(content);
    expect(arcSteps(content, state, "arc_pierre").map((s) => s.status)).toEqual(["available", ...Array(6).fill("locked")]);
    expect(startMission(content, state, CHAPTERS[0], "prince", null, T0, () => 0)).toEqual({ ok: false, error: "wrong_hero" });
  });

  it("chapitre raté : il se retente ; réussi : il est terminé et ne se rejoue pas", () => {
    const failed = play(newGame(content), CHAPTERS[0], "pierre", null, 0.999);
    expect(failed.result).toMatchObject({ success: false, xpGained: 13, itemsGained: [] });
    expect(missionStatus(content, failed.state, CHAPTERS[0])).toBe("available");
    const done = play(failed.state, CHAPTERS[0], "pierre", null, 0, failed.end);
    expect(done.result).toMatchObject({ success: true, xpGained: 40, itemsGained: ["cape_toute_epreuve"] });
    expect(missionStatus(content, done.state, CHAPTERS[0])).toBe("done");
    expect(startMission(content, done.state, CHAPTERS[0], "pierre", null, done.end, () => 0)).toEqual({ ok: false, error: "done" });
  });

  it("refuser la demande du champion ne ferme rien : le chapitre 5 reste à lancer", () => {
    const state = after(...CHAPTERS.slice(0, 4), "mille_autels");
    const declined = declineMission(content, state, CHAPTERS[4], "ignorer", T0);
    if (!declined.ok) throw new Error(declined.error);
    expect(missionStatus(content, declined.state, CHAPTERS[4])).toBe("available");
    expect(missionStatus(content, declined.state, CHAPTERS[5])).toBe("locked");
  });
});

// ---------------------------------------------------------------------------------------------------
// Chances : l'équipement est celui qu'un joueur possède à ce moment de l'histoire.
// ---------------------------------------------------------------------------------------------------

interface Gear {
  pierre?: string[];
  /** Bataillons recrutés avant le départ. */
  troops?: string[];
}

function chance(index: number, gear: Gear, heroIds: HeroId[], optionId: string | null): number {
  const gates = ["bandits_ravin", "troll_montagne", "mille_autels"];
  let state = after(...CHAPTERS.slice(0, index), ...gates);
  state = { ...state, gold: 200 };
  for (const itemId of gear.pierre ?? []) {
    state = { ...state, inventory: { ...state.inventory, [itemId]: 1 } };
    state = equipItem(content, state, "pierre", itemId);
    if (state.heroes.pierre.equipped[content.items[itemId].slot] !== itemId) throw new Error(`équipement refusé : ${itemId}`);
  }
  const troopIds: string[] = [];
  for (const typeId of gear.troops ?? []) {
    const recruited = recruitTroop(content, state, typeId);
    if (!recruited.ok) throw new Error(recruited.error);
    state = recruited.state;
    troopIds.push(recruited.troop.id);
  }
  const view = teamBreakdown(content, state, CHAPTERS[index], { heroIds, troopIds, consumableIds: [] }, optionId, T0);
  expect(view.error).toBeNull(); // l'équipe est vraiment permise
  return chancePercent(view.chance);
}

describe("Jalon 2 — chances : un chapitre se réussit en quelques essais", () => {
  const CAPE = "cape_toute_epreuve";
  const TOTEM = "totem_tempete";
  const NIGHT = "benediction_nuit";
  const SPEARS = ["fantassins", "fantassins"];

  // Chapitre, équipement de Pierre, équipe, option, chance attendue (%).
  const REASONABLE: [number, Gear, HeroId[], string | null, number][] = [
    [0, {}, ["pierre"], null, 75],
    [1, { pierre: [CAPE] }, ["pierre"], null, 70],
    [2, { pierre: [CAPE] }, ["pierre"], null, 68],
    [3, { pierre: [CAPE, TOTEM] }, ["pierre"], null, 66],
    [4, { pierre: [CAPE, TOTEM] }, ["pierre", "chamane"], "accepter", 65],
    [4, { pierre: [CAPE, TOTEM], troops: SPEARS }, ["pierre", "prince"], "accepter", 74],
    [5, { pierre: [CAPE, NIGHT] }, ["pierre"], null, 62],
    [6, { pierre: [CAPE, NIGHT] }, ["pierre", "prince"], "tireurs", 65],
    [6, { pierre: [CAPE, NIGHT], troops: SPEARS }, ["pierre", "prince"], "tireurs", 73],
    [6, { pierre: [CAPE, NIGHT], troops: SPEARS }, ["pierre", "prince"], "dans_le_tas", 63],
  ];

  it.each(REASONABLE)("chapitre d'indice %i, équipement %j, équipe %j, option %s : %i %%", (index, gear, heroIds, optionId, expected) => {
    const value = chance(index, gear, heroIds, optionId);
    expect(value).toBe(expected);
    expect(value).toBeGreaterThanOrEqual(55);
    expect(value).toBeLessThanOrEqual(80);
  });

  it("même mal préparé, Pierre seul garde une chance sur quatre au moins partout", () => {
    CHAPTERS.forEach((id, index) => expect(chance(index, {}, ["pierre"], optionOf(id))).toBeGreaterThanOrEqual(25));
  });
});

describe("Jalon 2 — tout l'arc se joue jusqu'au bout", () => {
  it("chapitre après chapitre, avec les seules portes prévues : tout s'ouvre, tout se relit, la sauvegarde tient", () => {
    let state = newGame(content);
    let now = T0;
    const go = (missionId: string) => {
      const played = play(state, missionId, "pierre", optionOf(missionId), 0, now);
      state = played.state;
      now = played.end;
      expect(checkInvariants(content, state)).toEqual([]);
      return played.result;
    };
    for (const id of ["pierre_01_serment", "pierre_02_montagnes", "bandits_ravin", "pierre_03_butin", "troll_montagne"]) go(id);
    expect(go("pierre_04_rustakuchek").unlocked.missionIds).toEqual(["mille_autels"]);
    expect(go("mille_autels").unlocked.missionIds).toEqual(["pierre_05_batisseur"]);
    for (const id of ["pierre_05_batisseur", "pierre_06_grolls", "pierre_07_eleniusos"]) go(id);
    expect(isArcComplete(content, state, "arc_pierre")).toBe(true);
    expect(state.inventory).toMatchObject({ cape_toute_epreuve: 1, benediction_nuit: 1 });
    const again = loadSave(content, serializeSave(state, now), now);
    expect(again.repairs).toEqual([]);
    expect(again.state).toEqual(state);
  });

  it("joueur simulé, sans objet équipé ni renfort : l'arc se termine pour 30 graines sur 30, en moins de deux heures de jeu", () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const report = simulate(content, seed, 2 * 3600);
      if (report.arcDoneAt.arc_pierre === null) throw new Error(`graine ${seed} : arc inachevé`);
      expect(report.successes.pierre_07_eleniusos).toBe(1);
    }
  });
});

describe("Jalon 2 — décors", () => {
  it("les trois nouveaux décors servent à l'histoire, et chaque image pèse moins de 150 Ko", () => {
    expect(STORY_MISSIONS.map((m) => m.scene)).toEqual(["temple_tempete", "montagnes", "ravin", "ruines", "temple_nuit", "montagnes", "clairiere"]);
    for (const mission of [...STORY_MISSIONS, ...CONTRACTS]) {
      const { size } = statSync(`assets/scenes/${mission.scene}.png`);
      expect(size).toBeGreaterThan(5_000);
      expect(size).toBeLessThan(150 * 1024);
    }
  });
});

describe("Jalon 2 — chroniques", () => {
  const by = (missionId: string, atLeast?: number) => ({ type: "missionSucceeded", missionId, ...(atLeast ? { atLeast } : {}) });
  const level = (heroId: string, atLeast: number) => ({ type: "heroLevel", heroId, atLeast });

  it("les vingt-huit fiches : id, catégorie, condition", () => {
    expect(CHRONICLES.slice(7).map((c) => [c.id, c.category, c.revealedWhen])).toEqual([
      ["lieu_temple_de_zekrom", "lieu", by(CHAPTERS[0])],
      ["lieu_montagnes_bleues", "lieu", by(CHAPTERS[1])],
      ["chr_obscuraluna", "lieu", by(CHAPTERS[2])],
      ["chr_anciens_temples", "lieu", by(CHAPTERS[3])],
      ["lieu_temple_de_la_nuit", "lieu", by(CHAPTERS[4])],
      ["lieu_ville_des_pretres_du_soleil", "lieu", by(CHAPTERS[5])],
      ["lieu_ruines_eleniusos", "lieu", by(CHAPTERS[6])],
      ["chr_serment", "personnage", by(CHAPTERS[0])],
      ["chr_gnolls", "personnage", by("bandits_ravin")],
      ["chr_necromancien", "personnage", by(CHAPTERS[2])],
      ["chr_vent_de_face", "personnage", by(CHAPTERS[3])],
      ["chr_lothaire", "personnage", { type: "any", of: [by("golems_de_sable"), level("prince", 2)] }],
      ["chr_ulbear", "personnage", { type: "any", of: [by("golems_de_sable", 2), level("prince", 3)] }],
      ["chr_deux_soeurs", "personnage", level("chamane", 3)],
      ["chr_grolls", "personnage", by(CHAPTERS[5])],
      ["chr_inconnue", "personnage", by(CHAPTERS[6])],
      ["chr_zekrom", "culte", by(CHAPTERS[0])],
      ["chr_deesse_de_la_nuit", "culte", by(CHAPTERS[4])],
      ["chr_temple_des_tempetes", "culte", by(CHAPTERS[5])],
      ["chr_culte", "culte", by("culte_ombres")],
      ["chr_double_rituel", "culte", by("culte_ombres")],
      ["chr_pieces_manquantes", "culte", by(CHAPTERS[6])],
      ["chr_magie_du_vent", "magie", by(CHAPTERS[1])],
      ["chr_dragon_du_pays", "magie", by("assassins_secte")],
      ["chr_chevaliers_dragons", "magie", by("assassins_secte", 2)],
      ["chr_chamanisme", "magie", level("chamane", 2)],
      ["chr_necromancie", "magie", by(CHAPTERS[2])],
      ["chr_contrecoup", "magie", { type: "any", of: [level("pierre", 2), level("chamane", 2), level("prince", 2)] }],
    ]);
  });

  it("chaque chapitre a son lieu, et la fiche de ce lieu est lisible une fois le chapitre réussi", () => {
    const state = after(...CHAPTERS, "bandits_ravin", "troll_montagne");
    for (const mission of STORY_MISSIONS) {
      expect(content.chronicles[mission.locationId!].category).toBe("lieu");
      expect(isChronicleRevealed(content, state, mission.locationId!)).toBe(true);
    }
  });

  it("un contrat réussi une première fois ouvre exactement ces fiches (héros de niveau 1, une seule réussite)", () => {
    const opened = (id: string) => revealedChronicles(content, after(id)).map((c) => c.id).slice(1);
    expect(opened("bandits_ravin")).toEqual(["lieu_route_des_messagers", "chr_gnolls"]);
    expect(opened("golems_de_sable")).toEqual(["lieu_plaines", "chr_lothaire"]);
    expect(opened("troll_montagne")).toEqual(["lieu_rustakuchek"]);
    expect(opened("assassins_secte")).toEqual(["lieu_lunasplendida", "chr_dragon_du_pays"]);
    expect(opened("culte_ombres")).toEqual(["lieu_clairiere_en_creux", "chr_culte", "chr_double_rituel"]);
    expect(opened("ogres_points_eau")).toEqual(["lieu_territoire_dragon_voleur"]);
    expect(opened("mille_autels")).toEqual([]);
  });

  it("aucune fiche n'est perdue : tout réussir deux fois, avec des héros de niveau 3, les ouvre toutes", () => {
    const state = after();
    for (const id of Object.keys(content.missions)) state.stats[id] = { successes: 2, failures: 0, declines: 0 };
    for (const id of Object.keys(state.heroes)) state.heroes[id] = { ...state.heroes[id], level: 3 };
    expect(unlockSnapshot(content, state).chronicleIds).toEqual(CHRONICLES.map((c) => c.id));
  });

  it("indices : tutoiement, contrat par son nom, chapitre par son numéro (jamais son titre), rien du titre de la fiche", () => {
    for (const chronicle of CHRONICLES.slice(7)) {
      const hint = chronicle.hint!;
      expect(hint).toMatch(/^(Réussis|Amène) .+\.$/);
      expect(hint).not.toContain(chronicle.title);
      for (const mission of STORY_MISSIONS) expect(hint).not.toContain(mission.name);
      const condition = chronicle.revealedWhen!;
      if (condition.type !== "missionSucceeded") continue;
      const chapter = CHAPTERS.indexOf(condition.missionId) + 1;
      if (chapter > 0) expect(hint).toBe(`Réussis le chapitre\u00A0${chapter} de Pierre.`);
      else expect(hint).toBe(`Réussis ${condition.atLeast === 2 ? "deux fois " : ""}le contrat «\u00A0${content.missions[condition.missionId].name}\u00A0».`);
    }
  });
});

describe("Jalon 2 — textes des chapitres", () => {
  const words = (text: string) => text.split(/[\s\u00A0]+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
  const sentences = (text: string) => (text.match(/[.!?](?=\s|$)/g) ?? []).length;

  it("rien de vide, rien de bavard : introduction 2 à 4 phrases, réussite 1 à 3 petits paragraphes, échec 1 ou 2 phrases", () => {
    for (const mission of STORY_MISSIONS) {
      const problem = (what: string) => new Error(`${mission.id} : ${what}`);
      const intro = sentences(mission.intro!);
      if (intro < 2 || intro > 4 || words(mission.intro!) > 80) throw problem(`introduction de ${intro} phrases, ${words(mission.intro!)} mots`);
      const failure = sentences(mission.failureText!);
      if (failure < 1 || failure > 2) throw problem(`échec de ${failure} phrases`);
      if (words(mission.description) < 8 || words(mission.description) > 25) throw problem(`description de ${words(mission.description)} mots`);
      const outcomes = [resultText(mission, null, "success")!, ...(mission.choice?.options ?? []).flatMap((o) => (o.resultText ? [o.resultText] : []))];
      for (const outcome of outcomes) {
        const paragraphs = splitParagraphs(outcome);
        if (paragraphs.length < 1 || paragraphs.length > 3) throw problem(`réussite de ${paragraphs.length} paragraphes`);
        for (const paragraph of paragraphs) if (words(paragraph) > 60) throw problem(`paragraphe de ${words(paragraph)} mots`);
      }
    }
  });

  it("voix : « je » au premier chapitre, « il » ensuite", () => {
    const FIRST = /(^|[\s\u00A0'])(je|j|moi|mon|ma|mes)([\s\u00A0']|$)/i;
    for (const mission of STORY_MISSIONS) {
      for (const text of [mission.description, mission.intro!, mission.successText!, mission.failureText!]) {
        const first = FIRST.test(text);
        if (first !== (mission.id === CHAPTERS[0]) && !(mission.id === CHAPTERS[0] && text === mission.failureText)) throw new Error(`${mission.id} : ${text}`);
      }
    }
  });
});

describe("Jalon 2 — rien n'est éventé", () => {
  /** Toutes les chaînes du contenu et du registre, notes et identifiants compris : le dépôt est public. */
  function strings(value: unknown, out: string[] = []): string[] {
    if (typeof value === "string") out.push(value);
    else if (Array.isArray(value)) value.forEach((item) => strings(item, out));
    else if (value !== null && typeof value === "object") Object.values(value).forEach((child) => strings(child, out));
    return out;
  }
  const everything = [...strings(content), ...strings(INVENTED), ...Object.keys(content.chronicles), ...Object.keys(content.missions)];

  // Un nom réservé à la suite du livre. Il n'est pas écrit ici, seulement son empreinte.
  const RESERVED_NAME = "29a8f6eb938c2230842b9cb1c6f13b13dc1343f467ff4f309dc3860205c59e3e";
  const digest = (word: string) => createHash("sha256").update(word.toLowerCase()).digest("hex");

  it("le nom réservé n'apparaît nulle part", () => {
    const seen = new Set(everything.flatMap((text) => text.match(/\p{L}+/gu) ?? []).map((word) => word.toLowerCase()));
    expect(seen.size).toBeGreaterThan(1000);
    expect([...seen].filter((word) => digest(word) === RESERVED_NAME)).toEqual([]);
  });

  it("l'inconnue reste une inconnue : ni nom, ni titre, ni nature, jusque dans les notes", () => {
    const REVEALING = /druid|survol|planait|au-dessus des nuages|lancebo/i;
    expect(everything.filter((text) => REVEALING.test(text))).toEqual([]);
    expect(content.missions.pierre_07_eleniusos.intro).toContain("une inconnue");
    expect(content.chronicles.chr_inconnue.text).toContain("ne sait toujours pas son nom");
  });

  it("l'histoire de Pierre ne dit rien de la sœur de la Chamane ; le culte n'a pas de chef connu", () => {
    const arc = strings(STORY_MISSIONS).filter((text) => /(?<!frères et )sœur|jumelle/i.test(text));
    expect(arc).toEqual([]);
    expect(everything.filter((text) => /esprit de (la|sa) sœur|(chef|maître|tête) du culte/i.test(text))).toEqual([]);
    expect(content.chronicles.chr_deux_soeurs.text).not.toMatch(/totem|esprit/i);
  });
});
