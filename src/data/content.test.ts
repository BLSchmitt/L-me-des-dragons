// Le contenu réel : intégrité, identifiants, portes, bataillons, rencontres, chroniques, registre.
// L'équilibrage est dans balance.test.ts, les textes dans texts.test.ts.
import {
  checkInvariants,
  collectMission,
  contentElements,
  declineOption,
  encounterFlag,
  exploreStory,
  heroStats,
  inventedElements,
  isChronicleRevealed,
  isTroopUnlocked,
  launchOptions,
  missionStatus,
  newGame,
  pendingEncounters,
  recruitTroop,
  resolveEncounter,
  revealedChronicles,
  startMission,
  tickMissions,
  unlockSnapshot,
  validateContent,
} from "../game/engine";
import type { GameState, HeroId } from "../game/engine";
import { ABILITIES, ARCS, CHRONICLES, CONSUMABLES, CONTRACTS, HEROES, INVENTED, ITEMS, RULES, SCENES, STORY_MISSIONS, TRAITS, TROOP_TYPES, content } from "./index";

const T0 = 1_800_000_000_000;
const CHAPTERS = STORY_MISSIONS.map((m) => m.id);
const COMPANIONS = HEROES.filter((h) => h.role === "compagnon");
const missions = Object.values(content.missions);

/** Partie où ces missions sont déjà réussies (une fois chacune). */
function after(...missionIds: string[]): GameState {
  const state = newGame(content);
  return { ...state, stats: Object.fromEntries(missionIds.map((id) => [id, { successes: 1, failures: 0, declines: 0 }])) };
}
const available = (state: GameState) => missions.filter((m) => missionStatus(content, state, m.id) === "available").map((m) => m.id);

/** Joue une mission jusqu'à la collecte (roll 0 : réussite assurée ; 0,999 : échec assuré). */
function play(state: GameState, missionId: string, heroId: HeroId, roll = 0, now = T0) {
  const mission = content.missions[missionId];
  const started = startMission(content, state, missionId, heroId, mission.choice ? launchOptions(mission)[0].id : null, now, () => roll);
  if (!started.ok) throw new Error(`${missionId} : lancement refusé (${started.error})`);
  const end = started.instance.endTime;
  const { state: next, result } = collectMission(content, tickMissions(started.state, end), started.instance.id, end);
  if (!result) throw new Error("collecte sans résultat");
  return { state: next, result };
}

describe("intégrité", () => {
  it("validateContent ne signale rien", () => {
    expect(validateContent(content)).toEqual([]);
  });

  // Toutes les histoires possibles, choix des rencontres compris : une dizaine de secondes de calcul.
  it("toutes les missions sont atteignables, quels que soient les choix, sans cul-de-sac", () => {
    expect(exploreStory(content)).toEqual([]);
  }, 120_000);

  it("aucun id en double, et les tables gardent l'ordre d'écriture", () => {
    const lists: [readonly { id: string }[], object][] = [
      [HEROES, content.heroes], [ITEMS, content.items], [CHRONICLES, content.chronicles], [[...CONTRACTS, ...STORY_MISSIONS], content.missions],
      [TRAITS, content.traits], [ABILITIES, content.abilities], [TROOP_TYPES, content.troopTypes], [CONSUMABLES, content.consumables], [SCENES, content.scenes],
    ];
    for (const [list, table] of lists) expect(Object.keys(table)).toEqual(list.map((def) => def.id));
    expect(content.rules).toBe(RULES);
  });

  it("identifiants gelés : clés de sauvegarde, jamais renommées ni retirées", () => {
    const frozen: [object, string[]][] = [
      [content.heroes, ["pierre", "chamane", "prince", "mercenaire", "eclaireuse", "champion_nuit", "gnoll", "apprentie"]],
      [content.items, ["marteau_fer", "gant_cuivre", "epee_steampunk", "armure_cuir", "fiole_poison", "totem_tempete", "dent_de_golem", "poignard_fiole", "relique_du_culte", "cape_toute_epreuve", "benediction_nuit"]],
      [content.missions, ["bandits_ravin", "golems_de_sable", "troll_montagne", "assassins_secte", "culte_ombres", "ogres_points_eau", "mille_autels", "pierre_01_serment", "pierre_02_montagnes", "pierre_03_butin", "pierre_04_rustakuchek", "pierre_05_batisseur", "pierre_06_grolls", "pierre_07_eleniusos"]],
      [content.troopTypes, ["fantassins", "archers_chasseurs", "mages"]],
    ];
    for (const [table, ids] of frozen) for (const id of ids) expect(Object.keys(table)).toContain(id);
    const options = (id: string) => content.missions[id].choice!.options.map((o) => o.id);
    expect(options("bandits_ravin")).toEqual(["front", "nuit", "encercler"]);
    expect(options("culte_ombres")).toEqual(["intervenir", "observer", "ignorer"]);
    expect(options("pierre_05_batisseur")).toEqual(["accepter", "ignorer"]);
    expect(options("pierre_07_eleniusos")).toEqual(["dans_le_tas", "tireurs"]);
    expect(missions.filter((m) => declineOption(m)).map((m) => m.id)).toEqual(["culte_ombres", "pierre_05_batisseur"]);
  });

  it("tout objet se trouve quelque part, et chaque décor sert", () => {
    const given = new Set(HEROES.flatMap((h) => Object.values(h.startingEquipment)));
    for (const mission of missions) {
      if (mission.itemReward) given.add(mission.itemReward);
      for (const option of mission.choice?.options ?? []) if (option.rewards?.itemReward) given.add(option.rewards.itemReward);
      for (const option of mission.encounter?.options ?? []) for (const effect of option.effects ?? []) if (effect.type === "giveItem") given.add(effect.itemId);
    }
    expect(ITEMS.map((i) => i.id).filter((id) => !given.has(id))).toEqual([]);
    expect(SCENES.map((s) => s.id).filter((id) => !missions.some((m) => m.scene === id))).toEqual([]);
  });
});

describe("missions", () => {
  it("une partie neuve commence avec Pierre seul et trois missions", () => {
    const state = newGame(content);
    expect(checkInvariants(content, state)).toEqual([]);
    expect(Object.keys(state.heroes)).toEqual(["pierre"]);
    expect(state.gold).toBe(RULES.startingGold);
    expect(available(state).sort()).toEqual(["bandits_ravin", "epees_sans_solde", "pierre_01_serment"]);
  });

  it("seules les missions prévues se répètent", () => {
    expect(missions.filter((m) => m.repeatable).map((m) => m.id)).toEqual(["bandits_ravin", "golems_de_sable", "gnolls_crete", "mille_autels", "gnolls_forteresse", "maree_de_sable"]);
  });

  it("une mission unique réussie est terminée ; ratée, elle se retente", () => {
    const won = play(newGame(content), "epees_sans_solde", "pierre");
    expect(missionStatus(content, won.state, "epees_sans_solde")).toBe("done");
    const lost = play(newGame(content), "epees_sans_solde", "pierre", 0.999);
    expect(missionStatus(content, lost.state, "epees_sans_solde")).toBe("available");
    expect(missionStatus(content, play(newGame(content), "bandits_ravin", "pierre").state, "bandits_ravin")).toBe("available");
  });

  it("chaque mission unique a un intérêt : un objet, un bataillon ou une rencontre", () => {
    const opensTroops = (id: string) => TROOP_TYPES.some((t) => t.requires?.type === "missionSucceeded" && t.requires.missionId === id);
    const dull = CONTRACTS.filter((m) => !m.repeatable && !m.itemReward && !m.encounter && !opensTroops(m.id));
    expect(dull.map((m) => m.id)).toEqual([]);
  });

  it("les chapitres : sept, réservés à Pierre, niveaux et portes", () => {
    expect(ARCS.map((arc) => [arc.id, arc.heroId, arc.missionIds])).toEqual([["arc_pierre", "pierre", CHAPTERS]]);
    expect(STORY_MISSIONS.map((m) => m.level)).toEqual([1, 1, 2, 3, 4, 5, 6]);
    // Le chapitre précédent est exigé par le moteur ; `requires` n'ajoute que les missions secondaires.
    const gates = [[], [], ["bandits_ravin"], ["troll_montagne"], ["mille_autels"], [], []];
    STORY_MISSIONS.forEach((mission, i) => {
      const needed = [...CHAPTERS.slice(0, i), ...gates.slice(0, i + 1).flat()];
      expect(missionStatus(content, after(...needed), mission.id)).toBe("available");
      for (const last of [...(i > 0 ? [CHAPTERS[i - 1]] : []), ...gates[i]]) {
        expect(missionStatus(content, after(...needed.filter((id) => id !== last)), mission.id)).toBe("locked");
      }
    });
  });

  it("les missions s'ouvrent peu à peu, et leur niveau monte avec l'histoire", () => {
    const seen = new Set(available(newGame(content)));
    const opened: string[][] = [];
    for (let chapter = 1; chapter <= CHAPTERS.length; chapter += 1) {
      const state = after(...CHAPTERS.slice(0, chapter), "bandits_ravin", "troll_montagne", "mille_autels", "epees_sans_solde", "chasseurs_affames");
      const fresh = available(state).filter((id) => !seen.has(id) && !CHAPTERS.includes(id));
      fresh.forEach((id) => seen.add(id));
      opened.push(fresh);
      for (const id of fresh) expect(Math.abs(content.missions[id].level - (STORY_MISSIONS[chapter]?.level ?? 7))).toBeLessThanOrEqual(1);
    }
    expect(opened[1]).toEqual(["golems_de_sable", "pont_peage"]);
    expect(opened[6]).toEqual(["ogres_points_eau"]);
  });

  it("une mission propre à un compagnon : une chacun, visible seulement s'il est dans l'équipe, un peu plus haute que la rencontre", () => {
    for (const hero of COMPANIONS) {
      const own = CONTRACTS.filter((m) => m.requiredHeroId === hero.id);
      expect(own).toHaveLength(1);
      const met = missions.find((m) => m.encounter?.heroId === hero.id)!;
      expect(own[0].level - met.level).toBe(1);
      const state = after(...missions.map((m) => m.id).filter((id) => id !== own[0].id));
      expect(missionStatus(content, state, own[0].id)).toBe("locked");
      const item = content.items[own[0].itemReward!];
      const best = Math.max(...Object.values(hero.stats));
      // L'objet sert au moins une des fortes caractéristiques du compagnon.
      expect(Object.keys(item.stats).some((stat) => hero.stats[stat as keyof typeof hero.stats] >= best - 2)).toBe(true);
    }
  });
});

describe("bataillons", () => {
  it("chacun attend sa mission : fantassins (niveau 1), archers (3), mages (5), dans cet ordre", () => {
    expect(TROOP_TYPES.map((t) => t.id)).toEqual(["fantassins", "archers_chasseurs", "mages"]);
    const gates = ["epees_sans_solde", "chasseurs_affames", "cercle_mages"];
    expect(gates.map((id) => content.missions[id].level)).toEqual([1, 3, 5]);
    TROOP_TYPES.forEach((type, i) => {
      const before = { ...newGame(content), gold: 100 };
      expect(isTroopUnlocked(content, before, type.id)).toBe(false);
      expect(recruitTroop(content, before, type.id)).toMatchObject({ ok: false, error: "locked" });
      expect(recruitTroop(content, { ...after(gates[i]), gold: 100 }, type.id).ok).toBe(true);
      expect(type.stats.meneur).toBe(0);
    });
    const everything = after(CHAPTERS[2], CHAPTERS[4]);
    expect(missionStatus(content, everything, "chasseurs_affames")).toBe("locked");
    expect(missionStatus(content, everything, "cercle_mages")).toBe("locked");
  });

  it("l'or du départ paie un premier bataillon de fantassins", () => {
    const { state, result } = play(newGame(content), "epees_sans_solde", "pierre");
    expect(result.unlocked.troopTypeIds).toEqual(["fantassins"]);
    expect(RULES.startingGold).toBeGreaterThanOrEqual(content.troopTypes.fantassins.cost);
    expect(recruitTroop(content, state, "fantassins").ok).toBe(true);
  });
});

describe("rencontres : un choix, une seule fois", () => {
  const meetings = missions.flatMap((m) => (m.encounter ? [{ mission: m, encounter: m.encounter }] : []));

  it("cinq compagnons, chacun rencontré une fois, au niveau de la mission", () => {
    expect(meetings.map((m) => m.encounter.heroId).sort()).toEqual(COMPANIONS.map((h) => h.id).sort());
    for (const { mission, encounter } of meetings) expect(encounter.level).toBe(mission.level);
  });

  it("deux tempéraments (2 points chacun, dans deux caractéristiques différentes) et un refus annoncé comme définitif", () => {
    for (const { encounter } of meetings) {
      const [a, b, refusal] = encounter.options;
      expect(encounter.options.map((o) => o.recruits)).toEqual([true, true, false]);
      expect([a, b].map((o) => Object.values(o.bonus!))).toEqual([[2], [2]]);
      expect(Object.keys(a.bonus!)).not.toEqual(Object.keys(b.bonus!));
      expect(refusal.description).toContain("Choix définitif");
      expect((refusal.xp ?? 0) > 0 || (refusal.effects ?? []).some((e) => e.type === "giveItem")).toBe(true);
    }
  });

  it.each(COMPANIONS.map((h) => h.id))("%s : accueilli il gagne ses points ; refusé il est perdu et l'avantage est donné", (heroId) => {
    const { mission, encounter } = meetings.find((m) => m.encounter.heroId === heroId)!;
    const met = after(mission.id);
    expect(pendingEncounters(content, met).map((m) => m.id)).toEqual([mission.id]);
    const [first, , refusal] = encounter.options;

    const joined = resolveEncounter(content, met, heroId, first.id, T0);
    if (!joined.ok) throw new Error("accueil refusé");
    expect(joined.state.heroes[heroId].level).toBe(encounter.level);
    expect(heroStats(content, joined.state, heroId).gift).toMatchObject(first.bonus!);
    expect(checkInvariants(content, joined.state)).toEqual([]);

    const parted = resolveEncounter(content, met, heroId, refusal.id, T0);
    if (!parted.ok) throw new Error("refus impossible");
    expect(parted.state.heroes[heroId]).toBeUndefined();
    expect(parted.state.flags[encounterFlag(heroId)]).toBe(refusal.id);
    for (const effect of refusal.effects ?? []) if (effect.type === "giveItem") expect(parted.state.inventory[effect.itemId]).toBe(1);
    if (refusal.xp) expect(parted.state.heroes.pierre.level).toBeGreaterThan(met.heroes.pierre.level);
    expect(checkInvariants(content, parted.state)).toEqual([]);
    expect(resolveEncounter(content, parted.state, heroId, first.id, T0).ok).toBe(false);
  });
});

describe("chroniques", () => {
  it("partie neuve : seul « Le pays de Pierre » est lisible ; tout finir ouvre toutes les fiches", () => {
    expect(revealedChronicles(content, newGame(content)).map((c) => c.id)).toEqual(["chr_pays_de_pierre"]);
    const state = after();
    for (const mission of missions) state.stats[mission.id] = { successes: mission.repeatable ? 2 : 1, failures: 0, declines: 0 };
    state.heroes.pierre = { ...state.heroes.pierre, level: 2 };
    expect(unlockSnapshot(content, state).chronicleIds).toEqual(CHRONICLES.map((c) => c.id));
  });

  it("aucune ne dépend de la Chamane, du Prince ou d'un compagnon présent dans l'équipe", () => {
    for (const chronicle of CHRONICLES.slice(1)) {
      const condition = chronicle.revealedWhen!;
      if (condition.type === "heroLevel") expect(condition.heroId).toBe("pierre");
      else expect(condition.type).toBe("missionSucceeded");
    }
  });

  it("le lieu d'une mission se découvre en la réussissant", () => {
    for (const mission of missions) {
      if (mission.locationId === undefined) continue;
      expect(content.chronicles[mission.locationId].category).toBe("lieu");
      expect(isChronicleRevealed(content, after(mission.id, "troll_montagne", "bandits_ravin", CHAPTERS[6]), mission.locationId)).toBe(true);
    }
  });

  it("indices : la mission par son nom, le chapitre par son numéro, rien du titre de la fiche", () => {
    for (const chronicle of CHRONICLES.slice(1)) {
      const condition = chronicle.revealedWhen!;
      expect(chronicle.hint).not.toContain(chronicle.title);
      if (condition.type === "heroLevel") expect(chronicle.hint).toBe(`Amène Pierre au niveau\u00A0${condition.atLeast}.`);
      if (condition.type !== "missionSucceeded") continue;
      const chapter = CHAPTERS.indexOf(condition.missionId) + 1;
      const twice = condition.atLeast === 2 ? "deux fois " : "";
      expect(chronicle.hint).toBe(
        chapter > 0 ? `Réussis le chapitre\u00A0${chapter} de Pierre.` : `Réussis ${twice}la mission «\u00A0${content.missions[condition.missionId].name}\u00A0».`,
      );
    }
  });
});

describe("registre des inventions (src/data/invented.ts)", () => {
  const elements = new Map(contentElements(content).map((e) => [e.ref, e]));
  const entries = new Map(INVENTED.map((e) => [e.ref, e]));

  it("toute donnée porte son origine : une page du livre (1 à 82), ou ce qui est inventé", () => {
    for (const { ref, origin } of elements.values()) {
      if (ref.startsWith("regle:") || (ref.startsWith("option:") && origin === undefined)) continue;
      if ("livre" in origin!) expect(Number.isInteger(origin.livre) && origin.livre >= 1 && origin.livre <= 82).toBe(true);
      else expect(origin!.invente.length).toBeGreaterThan(10);
    }
  });

  it("toute invention y figure, avec la raison écrite dans la donnée ; aucune entrée fantôme ni double", () => {
    const missing = inventedElements(content).filter((e) => entries.get(e.ref)?.nature !== "invente" || entries.get(e.ref)?.pourquoi !== e.reason);
    expect(missing.map((e) => e.ref)).toEqual([]);
    expect(entries.size).toBe(INVENTED.length);
    for (const entry of INVENTED) {
      const element = elements.get(entry.ref);
      if (element === undefined) throw new Error(`${entry.ref} ne désigne rien`);
      const invented = element.origin !== undefined && "invente" in element.origin;
      expect([entry.ref, entry.nature]).toEqual([entry.ref, entry.ref.startsWith("regle:") ? "regle" : invented ? "invente" : "ecart"]);
      expect(entry.quoi.length).toBeGreaterThan(10);
      expect(entry.pourquoi.length).toBeGreaterThan(10);
    }
  });

  it("chaque règle, héros, mission, rencontre, fiche à indice et objet gagné a son entrée", () => {
    const wanted = [
      ...Object.keys(RULES).map((name) => `regle:${name}`),
      ...HEROES.map((h) => `heros:${h.id}`),
      ...missions.map((m) => `mission:${m.id}`),
      ...missions.flatMap((m) => (m.encounter ? [`rencontre:${m.encounter.heroId}`] : [])),
      ...CHRONICLES.filter((c) => c.hint).map((c) => `chronique:${c.id}`),
      ...missions.flatMap((m) => (m.itemReward ? [`objet:${m.itemReward}`] : [])),
    ];
    expect(wanted.filter((ref) => !entries.has(ref))).toEqual([]);
  });
});
