// Le contenu réel : intégrité, identifiants, portes, bataillons, rencontres, chroniques, registre.
// L'équilibrage est dans balance.test.ts, les textes dans texts.test.ts.
import {
  STATS,
  addHero,
  checkInvariants,
  collectMission,
  contentElements,
  declineOption,
  effectiveMission,
  encounterFlag,
  exploreStory,
  heroPath,
  heroSkin,
  heroStats,
  heroTitle,
  inventedElements,
  isChronicleRevealed,
  isPotion,
  isTroopUnlocked,
  launchOptions,
  missionStatus,
  missionTexts,
  newGame,
  oathFlag,
  optionsFor,
  pendingEncounters,
  pendingOaths,
  promoteTroop,
  recruitTroop,
  resolveEncounter,
  revealedChronicles,
  startMission,
  swearOath,
  tickMissions,
  unlockSnapshot,
  validateContent,
} from "../game/engine";
import type { Condition, GameContent, GameState, HeroId, MissionDef } from "../game/engine";
import { ABILITIES, ARCS, CHRONICLES, CONSUMABLES, CONTRACTS, FOES, HEROES, INVENTED, ITEMS, OATHS, RULES, SCENES, STORY_MISSIONS, TRAITS, TROOP_TYPES, content } from "./index";

const T0 = 1_800_000_000_000;
const CHAPTERS = STORY_MISSIONS.map((m) => m.id);
const COMPANIONS = HEROES.filter((h) => h.role === "compagnon");
const VETERANS = HEROES.filter((h) => h.role === "veteran");
const PATHS = content.heroes.pierre.paths!;
const SWORN = [OATHS.pierre_vent, OATHS.pierre_autel, OATHS.pierre_foudre];
const missions = Object.values(content.missions);

/** La même partie, où Pierre a juré ces voies, dans l'ordre des trois serments. */
function swear(state: GameState, ...paths: string[]): GameState {
  const flags = paths.map((path, i) => [oathFlag(SWORN[i].id), SWORN[i].options.find((o) => o.pathId === path)!.id]);
  return { ...state, flags: { ...state.flags, ...Object.fromEntries(flags) } };
}
/** Partie où ces missions sont déjà réussies (une fois chacune) ; les serments de ces chapitres vont au marteau. */
function after(...missionIds: string[]): GameState {
  const state = newGame(content);
  const flags = missionIds.flatMap((id) => (content.missions[id].oath ? [[oathFlag(content.missions[id].oath!.id), content.missions[id].oath!.options[0].id]] : []));
  return {
    ...state,
    stats: Object.fromEntries(missionIds.map((id) => [id, { successes: 1, failures: 0, declines: 0 }])),
    flags: { ...state.flags, ...Object.fromEntries(flags) },
  };
}
/** Vrai si cette condition parle d'une voie. */
const readsPath = (cond: Condition | undefined): boolean => JSON.stringify(cond ?? null).includes('"heroPath"');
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

  // Toutes les histoires possibles, choix des rencontres et des serments compris.
  it("toutes les missions, approches et fiches sont atteignables, quels que soient les choix, sans cul-de-sac", () => {
    // Aucune mission ni aucun bataillon ne dépend d'une voie : choisir ne ferme jamais une porte de l'histoire.
    for (const def of [...missions, ...TROOP_TYPES]) expect([def.id, readsPath(def.requires)]).toEqual([def.id, false]);
    expect(exploreStory(content)).toEqual([]);
  }, 20_000);

  it("aucun id en double, et les tables gardent l'ordre d'écriture", () => {
    const lists: [readonly { id: string }[], object][] = [
      [HEROES, content.heroes], [ITEMS, content.items], [CHRONICLES, content.chronicles], [[...CONTRACTS, ...STORY_MISSIONS], content.missions],
      [TRAITS, content.traits], [ABILITIES, content.abilities], [TROOP_TYPES, content.troopTypes], [CONSUMABLES, content.consumables], [SCENES, content.scenes], [FOES, content.foes],
    ];
    for (const [list, table] of lists) expect(Object.keys(table)).toEqual(list.map((def) => def.id));
    expect(content.rules).toBe(RULES);
  });

  it("identifiants gelés : clés de sauvegarde, jamais renommées ni retirées", () => {
    const frozen: [object, string[]][] = [
      [content.heroes, ["pierre", "chamane", "prince", "mercenaire", "eclaireuse", "champion_nuit", "gnoll", "apprentie", "veteran_porte_etendard", "veteran_bouclier", "veteran_oeil_de_faucon", "veteran_braconnier", "veteran_horlogere", "veteran_brumes"]],
      [content.items, ["marteau_fer", "gant_cuivre", "epee_steampunk", "armure_cuir", "fiole_poison", "totem_tempete", "dent_de_golem", "poignard_fiole", "relique_du_culte", "cape_toute_epreuve", "benediction_nuit", "marteau_a_piston", "paratonnerre_de_cuivre", "compas_du_batisseur"]],
      [content.missions, ["bandits_ravin", "golems_de_sable", "troll_montagne", "assassins_secte", "culte_ombres", "ogres_points_eau", "mille_autels", "pierre_01_serment", "pierre_02_montagnes", "pierre_03_butin", "pierre_04_rustakuchek", "pierre_05_batisseur", "pierre_06_grolls", "pierre_07_eleniusos"]],
      [content.troopTypes, ["fantassins", "archers_chasseurs", "mages"]],
      [content.consumables, ["parchemin_raccourci", "huile_affutage", "bandages", "potion_soin", "grande_potion_soin", "potion_robustesse"]],
      [content.foes, ["gnolls", "golem", "troll", "soudards", "loups", "brume", "chantier", "assassins", "cerf", "cultistes", "baton", "statue", "ogres", "grolls", "tempete", "incendie"]],
    ];
    for (const [table, ids] of frozen) for (const id of ids) expect(Object.keys(table)).toContain(id);
    // Une approche peut s'ajouter ; aucune de celles-ci ne doit changer d'id : le journal et les missions en cours les citent.
    const options: Record<string, string[]> = {
      bandits_ravin: ["front", "nuit", "encercler"], gnolls_crete: ["front", "nuit", "encercler"], gnolls_forteresse: ["front", "nuit", "encercler"],
      epees_sans_solde: ["bras_de_fer", "embaucher"], golems_de_sable: ["lame", "gourdes"], pont_peage: ["duel", "gue"],
      chasseurs_affames: ["affut", "rabattre"], pistes_effacees: ["suivre", "pluie"], assassins_secte: ["toits", "porte"],
      culte_ombres: ["intervenir", "observer", "ignorer"], gnoll_grands_yeux: ["poursuivre", "piege"], baton_affame: ["nourrir", "arracher"],
      cercle_mages: ["relayer", "etayer"], statue_voilee: ["sans_lune", "releve"], retour_au_clan: ["filer", "defier"],
      maree_de_sable: ["digue", "averse"], ogres_points_eau: ["rattraper", "crue"],
      pierre_03_butin: ["d_un_coup", "deux_voyages", "embaucher"], pierre_04_rustakuchek: ["vite", "sans_bruit", "village"],
      pierre_05_batisseur: ["accepter", "ignorer"], pierre_07_eleniusos: ["dans_le_tas", "tireurs"],
    };
    for (const [id, ids] of Object.entries(options)) expect(content.missions[id].choice!.options.map((o) => o.id)).toEqual(expect.arrayContaining(ids));
    expect(SWORN.map((oath) => [oath.id, oath.options.map((o) => o.id)])).toEqual([
      ["pierre_vent", ["mains", "vent", "corde"]], ["pierre_autel", ["muraille", "pointe", "seuil"]], ["pierre_foudre", ["tenir", "appeler", "chaine"]],
    ]);
    expect(PATHS.map((p) => p.id)).toEqual(["marteau", "tempete", "batisseur"]);
    expect(missions.filter((m) => declineOption(m)).map((m) => m.id)).toEqual(["culte_ombres", "pierre_05_batisseur"]);
  });

  it("tout objet se trouve quelque part, chaque décor, adversaire et capacité sert", () => {
    const given = new Set(HEROES.flatMap((h) => Object.values(h.startingEquipment)));
    for (const mission of missions) {
      if (mission.itemReward) given.add(mission.itemReward);
      for (const option of mission.choice?.options ?? []) if (option.rewards?.itemReward) given.add(option.rewards.itemReward);
      for (const option of [...(mission.encounter?.options ?? []), ...(mission.oath?.options ?? [])]) for (const effect of option.effects ?? []) if (effect.type === "giveItem") given.add(effect.itemId);
    }
    expect(ITEMS.map((i) => i.id).filter((id) => !given.has(id))).toEqual([]);
    expect(SCENES.map((s) => s.id).filter((id) => !missions.some((m) => m.scene === id))).toEqual([]);
    expect(FOES.map((f) => f.id).filter((id) => !missions.some((m) => m.foe === id))).toEqual([]);
    const learnt = new Set([
      ...TROOP_TYPES.flatMap((t) => t.abilities),
      ...HEROES.flatMap((h) => [h, ...(h.paths ?? [])].flatMap((owner) => (owner.abilities ?? []).map((a) => a.abilityId))),
      ...PATHS.flatMap((p) => p.ranks.flatMap((r) => r.abilityId ?? [])),
    ]);
    expect(ABILITIES.map((a) => a.id).filter((id) => !learnt.has(id))).toEqual([]);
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

  it("le chapitre qui suit un serment attend qu'il soit prononcé", () => {
    expect(STORY_MISSIONS.flatMap((m) => (m.oath ? [[m.id, m.oath.id]] : []))).toEqual([
      ["pierre_02_montagnes", "pierre_vent"], ["pierre_04_rustakuchek", "pierre_autel"], ["pierre_06_grolls", "pierre_foudre"],
    ]);
    for (const [mission, next] of [[1, 2], [3, 4], [5, 6]].map(([a, b]) => [STORY_MISSIONS[a], STORY_MISSIONS[b]])) {
      const state = after(...missions.map((m) => m.id).filter((id) => id !== next.id));
      const flags = Object.fromEntries(Object.entries(state.flags).filter(([key]) => key !== oathFlag(mission.oath!.id)));
      expect(missionStatus(content, { ...state, flags }, next.id)).toBe("locked");
      expect(pendingOaths(content, { ...state, flags }).map((p) => p.oath.id)).toEqual([mission.oath!.id]);
      expect(missionStatus(content, state, next.id)).toBe("available");
    }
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

describe("approches : ce que la mission demande dépend de la façon de s'y prendre", () => {
  const ways = (mission: MissionDef) => launchOptions(mission).map((option) => ({ option, played: effectiveMission(mission, option.id), hp: option.hpFactor ?? 1 }));

  it("deux ou trois au choix partout, sauf au premier chapitre ; une de plus au plus selon la voie de Pierre, et jamais plus de trois en tout", () => {
    expect(missions.filter((m) => !m.choice).map((m) => m.id)).toEqual(["pierre_01_serment"]);
    for (const mission of missions) {
      if (!mission.choice) continue;
      const open = launchOptions(mission).filter((o) => o.when === undefined).length;
      expect([mission.id, open >= 2 && open <= 3]).toEqual([mission.id, true]);
      for (const path of PATHS) expect(optionsFor(content, swear(newGame(content), path.id), mission).length).toBeLessThanOrEqual(Math.min(3, open + 1));
    }
  });

  it("elles ne demandent pas la même chose : dans une mission, deux approches ouvertes à tous diffèrent toujours", () => {
    for (const mission of missions) {
      const asked = ways(mission).filter(({ option }) => option.when === undefined).map(({ played }) => `${played.stat}/${played.second?.stat ?? ""}`);
      expect([mission.id, new Set(asked).size]).toEqual([mission.id, asked.length]);
    }
  });

  it("la prudence a un prix : une approche qui blesse moins est plus longue, moins payée ou plus difficile", () => {
    for (const mission of missions) {
      for (const soft of ways(mission)) for (const hard of ways(mission)) {
        if (soft.hp >= hard.hp) continue;
        const paid = soft.played.durationSec > hard.played.durationSec || soft.played.goldReward < hard.played.goldReward || soft.played.difficulty > hard.played.difficulty;
        expect([mission.id, soft.option.id, hard.option.id, paid]).toEqual([mission.id, soft.option.id, hard.option.id, true]);
      }
    }
  });

  it("chaque voie de Pierre ouvre une approche à tous les chapitres qui suivent un serment et dans trois missions secondaires, dans sa caractéristique", () => {
    const wanted = ["mille_autels", "maree_de_sable", "ogres_points_eau", ...CHAPTERS.slice(2)];
    expect(missions.filter((m) => (m.choice?.options ?? []).some((o) => o.when)).map((m) => m.id)).toEqual(wanted);
    for (const id of wanted) {
      const mission = content.missions[id];
      for (const path of PATHS) {
        const own = optionsFor(content, swear(newGame(content), path.id), mission).filter((o) => o.when);
        expect([id, own.map((o) => effectiveMission(mission, o.id).stat)]).toEqual([id, [path.stat]]);
      }
    }
  });
});

describe("les serments de Pierre", () => {
  const vow = (state: GameState, oathId: string, optionId: string) => {
    const result = swearOath(content, state, oathId, optionId, T0);
    if (!result.ok) throw new Error(result.error);
    return result;
  };

  it("trois serments, trois voies chacun, toujours dans le même ordre ; l'objet de la voie au deuxième, ou au troisième", () => {
    const gift: Record<string, string> = { marteau: "marteau_a_piston", tempete: "paratonnerre_de_cuivre", batisseur: "compas_du_batisseur" };
    SWORN.forEach((oath, i) => {
      expect(oath.heroId).toBe("pierre");
      expect(oath.options.map((o) => o.pathId)).toEqual(PATHS.map((p) => p.id));
      for (const option of oath.options) expect(option.effects ?? []).toEqual(i === 0 ? [] : [{ type: "giveItem", itemId: gift[option.pathId] }]);
    });
    for (const path of PATHS) {
      const item = content.items[gift[path.id]];
      expect([item.exclusiveTo, item.rarity, Object.keys(item.stats)]).toEqual(["pierre", "violet", [path.stat]]);
    }
    // Le jeu ne donne jamais deux fois le même : trois serments pour une voie, un seul objet.
    let state = after(CHAPTERS[1], CHAPTERS[3], CHAPTERS[5]);
    state = { ...state, flags: {} };
    const gained = [["pierre_vent", "vent"], ["pierre_autel", "pointe"], ["pierre_foudre", "appeler"]].map(([oathId, optionId]) => {
      const result = vow(state, oathId, optionId);
      state = result.state;
      return result.itemsGained;
    });
    expect(gained).toEqual([[], ["paratonnerre_de_cuivre"], []]);
    expect(checkInvariants(content, state)).toEqual([]);
  });

  it("chaque voie change son titre, son apparence et ses points ; la tempête change aussi ses quatre capacités", () => {
    const own = content.heroes.pierre;
    for (const path of PATHS) {
      expect(path.ranks).toHaveLength(3);
      path.ranks.forEach((rank, i) => {
        expect(rank.bonus[path.stat]).toBe(3);
        expect(rank.abilityId !== undefined).toBe(i > 0);
      });
      expect(path.skin).toBe(path.id);
      const state = swear(newGame(content), path.id);
      expect(heroPath(content, state, "pierre")).toMatchObject({ def: { id: path.id }, rank: 1 });
      expect([heroTitle(content, state, "pierre"), heroSkin(content, state, "pierre")]).toEqual([path.title, path.skin]);
      // Au dernier niveau, la caractéristique de la voie est la meilleure de Pierre.
      const last = swear(newGame(content), path.id, path.id, path.id);
      last.heroes.pierre = { ...last.heroes.pierre, level: RULES.maxLevel, equipped: {} };
      const { total } = heroStats(content, last, "pierre");
      expect([path.id, STATS.filter((stat) => total[stat] === Math.max(...Object.values(total)))]).toEqual([path.id, [path.stat]]);
    }
    const changed = (id: string) => (PATHS.find((p) => p.id === id)!.abilities ?? own.abilities).filter((a) => !own.abilities.some((b) => b.abilityId === a.abilityId)).length;
    expect(PATHS.map((p) => changed(p.id))).toEqual([0, 4, 2]);
    expect(PATHS.find((p) => p.id === "tempete")!.growth.force).toBeLessThan(own.growth.force / 2);
  });

  it("l'histoire en porte la trace : aux chapitres 3 à 7, chaque voie a son introduction et sa fin, toutes différentes", () => {
    STORY_MISSIONS.forEach((mission, i) => {
      expect([mission.id, (mission.variants ?? []).map((v) => v.when)]).toEqual([mission.id, i < 2 ? [] : PATHS.map((p) => ({ type: "heroPath", heroId: "pierre", pathId: p.id }))]);
      if (i < 2) return;
      const reached = [2, 3, 5].filter((n) => n <= i).length;
      const told = [newGame(content), ...PATHS.map((p) => swear(newGame(content), ...Array(reached).fill(p.id)))].map((state) => missionTexts(content, state, mission));
      expect([mission.id, new Set(told.map((t) => t.intro)).size, new Set(told.map((t) => t.successText)).size]).toEqual([mission.id, 4, 4]);
      // Un texte d'approche cacherait la variante : un chapitre n'en a pas.
      expect((mission.choice?.options ?? []).filter((o) => o.resultText).map((o) => o.id)).toEqual([]);
    });
  });
});

describe("vétérans : un bataillon devient un héros", () => {
  it("deux par type de bataillon, un spécialiste et un hybride ; la capacité du bataillon d'abord, puis trois à eux", () => {
    expect(TROOP_TYPES.map((t) => t.veterans)).toEqual([
      ["veteran_porte_etendard", "veteran_bouclier"], ["veteran_oeil_de_faucon", "veteran_braconnier"], ["veteran_horlogere", "veteran_brumes"],
    ]);
    expect(TROOP_TYPES.flatMap((t) => t.veterans).sort()).toEqual(VETERANS.map((h) => h.id).sort());
    for (const type of TROOP_TYPES) {
      const pair = type.veterans.map((id) => content.heroes[id]);
      for (const hero of pair) {
        expect([hero.id, hero.abilities[0].abilityId]).toEqual([hero.id, type.abilities[0]]);
        expect(Object.keys(hero.startingEquipment)).toEqual([]);
      }
      const second = pair.map((hero) => Object.values(hero.stats).sort((a, b) => b - a)[1]);
      expect([type.id, second.filter((n) => n >= 7).length]).toEqual([type.id, 1]);
    }
  });

  it.each(TROOP_TYPES.map((t) => t.id))("%s : un bataillon au niveau 6 donne l'un puis l'autre, chacun avec son héritage", (typeId) => {
    const troop = (id: string) => ({ id, typeId, count: 1, level: RULES.troopHeroLevel, xp: 0 });
    let state: GameState = { ...newGame(content), troops: [troop("t1"), troop("t2")], nextTroopSeq: 3 };
    const risen: string[] = [];
    for (const id of ["t1", "t2"]) {
      const result = promoteTroop(content, state, id, T0, () => 0);
      if (!result.ok) throw new Error(result.error);
      expect([result.level, result.legacy.points]).toEqual([RULES.veteranMinLevel, RULES.veteranLegacy]);
      expect(checkInvariants(content, result.state)).toEqual([]);
      risen.push(result.heroId);
      state = result.state;
    }
    expect(risen).toEqual(content.troopTypes[typeId].veterans);
    expect(state.troops).toEqual([]);
  });
});

describe("consommables et adversaires", () => {
  it("deux potions de soin à boire au camp, bien plus rapides que le repos, la grande moins chère au point rendu", () => {
    expect(CONSUMABLES.filter(isPotion).map((c) => c.id)).toEqual(["potion_soin", "grande_potion_soin"]);
    const [small, big] = CONSUMABLES.filter(isPotion).map((c) => ({ cost: c.cost, ...(c.effect as { share: number; seconds: number }) }));
    for (const potion of [small, big]) expect(potion.share / potion.seconds).toBeGreaterThan((3 * RULES.heroHpRegenPerMinute) / 60);
    expect(big.cost).toBeGreaterThan(small.cost);
    expect(big.cost / big.share).toBeLessThan(small.cost / small.share);
    expect(big.seconds).toBeGreaterThan(small.seconds);
    expect(content.consumables.potion_robustesse.effect).toMatchObject({ type: "heroLosses" });
  });

  it("chaque adversaire est du bon genre : on ne tue ni le cerf ni la statue, une bande se disperse", () => {
    const kinds = (kind: string) => FOES.filter((f) => f.kind === kind).map((f) => f.id);
    expect(kinds("creature")).toEqual(["golem", "troll", "baton"]);
    expect(kinds("epreuve")).toEqual(["brume", "chantier", "cerf", "statue", "tempete", "incendie"]);
    // « En grand nombre » : jamais un être seul, sauf la marée de sable, qui est toute la plaine.
    for (const m of missions) if (m.traits.includes("nombreux") && m.id !== "maree_de_sable") expect([m.id, content.foes[m.foe].kind !== "creature"]).toEqual([m.id, true]);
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
  it("partie neuve : seul « Le pays de Pierre » est lisible ; tout finir ouvre toutes les fiches, sauf celles des deux autres voies", () => {
    expect(revealedChronicles(content, newGame(content)).map((c) => c.id)).toEqual(["chr_pays_de_pierre"]);
    const state = newGame(content);
    for (const mission of missions) state.stats[mission.id] = { successes: mission.repeatable ? 2 : 1, failures: 0, declines: 0 };
    state.heroes.pierre = { ...state.heroes.pierre, level: 2 };
    const ofPath = (id: string) => CHRONICLES.filter((c) => c.revealedWhen?.type === "heroPath" && c.revealedWhen.pathId === id).map((c) => c.id);
    for (const path of PATHS) {
      expect(ofPath(path.id)).toEqual([`chr_${path.id}_2`, `chr_${path.id}_3`]);
      const others = PATHS.filter((p) => p !== path).flatMap((p) => ofPath(p.id));
      expect(unlockSnapshot(content, swear(state, path.id, path.id, path.id)).chronicleIds).toEqual(CHRONICLES.map((c) => c.id).filter((id) => !others.includes(id)));
      expect(isChronicleRevealed(content, swear(state, path.id), `chr_${path.id}_2`)).toBe(false);
      expect(isChronicleRevealed(content, swear(state, path.id, path.id), `chr_${path.id}_2`)).toBe(true);
      expect(isChronicleRevealed(content, swear(state, path.id, path.id), `chr_${path.id}_3`)).toBe(false);
    }
  });

  it("aucune ne dépend de la Chamane, du Prince ou d'un compagnon présent dans l'équipe", () => {
    for (const chronicle of CHRONICLES.slice(1)) {
      const condition = chronicle.revealedWhen!;
      if (condition.type === "heroLevel" || condition.type === "heroPath") expect(condition.heroId).toBe("pierre");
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
      if (condition.type === "heroPath") {
        const path = PATHS.find((p) => p.id === condition.pathId)!;
        expect(chronicle.hint).toBe(`Prononce ${condition.rank === 2 ? "deux" : "trois"} serments pour ${path.name.replace(/^La/, "la")}.`);
      }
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

  it("chaque règle, héros, voie, serment, mission, rencontre, fiche à indice et objet gagné a son entrée", () => {
    const wanted = [
      ...Object.keys(RULES).map((name) => `regle:${name}`),
      ...HEROES.map((h) => `heros:${h.id}`),
      ...PATHS.map((p) => `voie:pierre/${p.id}`),
      ...SWORN.map((o) => `serment:${o.id}`),
      ...CONSUMABLES.map((c) => `consommable:${c.id}`),
      ...missions.map((m) => `mission:${m.id}`),
      ...missions.flatMap((m) => (m.encounter ? [`rencontre:${m.encounter.heroId}`] : [])),
      ...CHRONICLES.filter((c) => c.hint).map((c) => `chronique:${c.id}`),
      ...missions.flatMap((m) => (m.itemReward ? [`objet:${m.itemReward}`] : [])),
    ];
    expect(wanted.filter((ref) => !entries.has(ref))).toEqual([]);
  });

  it("l'auteur sait d'où vient la foudre de Pierre : le vent d'abord, l'éclair à la demande du créateur", () => {
    const { pourquoi } = entries.get("voie:pierre/tempete")!;
    for (const words of ["créateur", "vent", "Chamane"]) expect(pourquoi).toContain(words);
  });
});
