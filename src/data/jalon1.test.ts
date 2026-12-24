// Jalon 1 — ce que le lot AJOUTE au contenu réel : 3 contrats, 3 objets, 7 fiches de lieu.
// Valeurs arrêtées par le lead (JALON1.md §2), lieux et chroniques (§4), tests attendus (§7).
// Le socle (ids gelés, chiffres et textes du Jalon 0, typographie, registre) est dans data.test.ts.
import {
  chancePercent,
  checkInvariants,
  checkStart,
  chroniclesOfCategory,
  collectMission,
  eligibleHeroes,
  estimateChance,
  heroPower,
  isChronicleRevealed,
  isRepeatable,
  launchOptions,
  missionLocation,
  missionStatus,
  newGame,
  revealedChronicles,
  startMission,
  tickMissions,
  validateContent,
} from "../game/engine";
import { GameContent, GameState, MissionDef } from "../game/types";
import { CHRONICLES, CONTRACTS, INVENTED, ITEMS, content } from "./index";

/**
 * Le contenu réel SANS les capacités des héros : ce sont les règles sous lesquelles le Jalon 1 a été
 * équilibré. Les capacités (lot « Équipes ») changent la chance de certains héros sur certains contrats :
 * les repères « avec capacités » sont donnés à côté.
 */
const BARE: GameContent = {
  ...content,
  heroes: Object.fromEntries(Object.entries(content.heroes).map(([id, hero]) => [id, { ...hero, abilities: [] }])),
};

const HERO_IDS = ["pierre", "chamane", "prince"];
const J0_IDS = ["bandits_ravin", "troll_montagne", "culte_ombres"];
const J1_IDS = ["golems_de_sable", "assassins_secte", "ogres_points_eau"];
const T0 = 1_800_000_000_000;

/** Les six contrats ouverts dès le départ. (`mille_autels`, ouvert par l'histoire : jalon2.test.ts.) */
const OPEN_IDS = ["bandits_ravin", "golems_de_sable", "troll_montagne", "assassins_secte", "culte_ombres", "ogres_points_eau"];
const OPEN_CONTRACTS = CONTRACTS.filter((m) => OPEN_IDS.includes(m.id));
/** Les sept fiches du Jalon 1, en tête de liste ; celles que les mêmes contrats ouvrent en plus : jalon2.test.ts. */
const PLACES = CHRONICLES.slice(0, 7);
const placesAmong = (ids: string[]) => ids.filter((id) => PLACES.some((place) => place.id === id));

/** Joue une mission jusqu'à la collecte. `roll` = tirage du hasard (0 : réussite assurée ; 0,999 : échec assuré). */
function play(state: GameState, missionId: string, heroId: string, optionId: string | null, roll: number, now = T0) {
  const started = startMission(content, state, missionId, heroId, optionId, now, () => roll);
  if (!started.ok) throw new Error(`lancement refusé : ${started.error}`);
  const end = started.instance.endTime;
  const collected = collectMission(content, tickMissions(started.state, end), started.instance.id, end);
  if (!collected.result) throw new Error("collecte sans résultat");
  return { state: collected.state, result: collected.result, instance: started.instance };
}

/** Première option qui lance la mission (null pour un contrat sans choix). */
const anyOption = (mission: MissionDef): string | null => (mission.choice ? launchOptions(mission)[0].id : null);

describe("Jalon 1 — table des valeurs arrêtées par le lead (JALON1.md §2)", () => {
  it("contrats : durée, difficulté, XP, or, objet, lieu", () => {
    const rows = J1_IDS.map((id) => content.missions[id]).map((m) => [m.id, m.durationSec, m.difficulty, m.xpReward, m.goldReward, m.itemReward, m.locationId]);
    expect(rows).toEqual([
      ["golems_de_sable", 45, 11, 30, 8, "dent_de_golem", "lieu_plaines"],
      ["assassins_secte", 90, 19, 65, 18, "poignard_fiole", "lieu_lunasplendida"],
      ["ogres_points_eau", 120, 28, 120, 40, "relique_du_culte", "lieu_territoire_dragon_voleur"],
    ]);
  });

  it("objets : emplacement, bonus, nom affiché", () => {
    expect(ITEMS.slice(6, 9).map((i) => [i.id, i.slot, i.powerBonus, i.name])).toEqual([
      ["dent_de_golem", "trinket", 3, "Dent de golem"],
      ["poignard_fiole", "weapon", 4, "Poignard à fiole"],
      ["relique_du_culte", "trinket", 8, "Relique du culte"],
    ]);
  });

  it("échelle des bijoux après ce jalon : gant +2, dent +3, fiole +4, totem +6, relique +8", () => {
    const trinkets = ITEMS.slice(0, 9).filter((i) => i.slot === "trinket").sort((a, b) => a.powerBonus - b.powerBonus);
    expect(trinkets.map((i) => [i.id, i.powerBonus])).toEqual([
      ["gant_cuivre", 2],
      ["dent_de_golem", 3],
      ["fiole_poison", 4],
      ["totem_tempete", 6],
      ["relique_du_culte", 8],
    ]);
  });

  it("armes : le poignard à fiole (+4) reste sous l'épée du Prince (+5), mais dépasse le marteau de Pierre (+3)", () => {
    // Conséquence des valeurs arrêtées, signalée à l'auteur : Pierre gagne 1 point à troquer son marteau.
    const weapons = ITEMS.filter((i) => i.slot === "weapon").sort((a, b) => a.powerBonus - b.powerBonus);
    expect(weapons.map((i) => [i.id, i.powerBonus])).toEqual([
      ["marteau_fer", 3],
      ["poignard_fiole", 4],
      ["epee_steampunk", 5],
    ]);
  });

  it("ordre d'affichage de OPEN_CONTRACTS : les gnolls en tête, puis du plus facile au plus difficile", () => {
    expect(CONTRACTS.slice(0, 6).map((m) => m.id)).toEqual(OPEN_IDS);
    expect(Object.keys(content.missions).slice(0, 6)).toEqual(OPEN_IDS);
    const difficulties = OPEN_CONTRACTS.map((m) => m.difficulty);
    expect(difficulties).toEqual([...difficulties].sort((a, b) => a - b));
  });

  it("tous : contrats sans choix, visibles dès le départ, ouverts aux trois héros, répétables", () => {
    const state = newGame(content);
    for (const id of J1_IDS) {
      const mission = content.missions[id];
      expect(mission.kind).toBe("contrat");
      expect(isRepeatable(mission)).toBe(true);
      expect(mission.choice).toBeUndefined();
      expect(mission.requires).toBeUndefined();
      expect(mission.requiredHeroId).toBeUndefined();
      expect(missionStatus(content, state, id)).toBe("available");
      expect(eligibleHeroes(content, state, id, T0)).toEqual(HERO_IDS);
      for (const heroId of HERO_IDS) expect(checkStart(content, state, id, heroId, null, T0)).toBeNull();
    }
  });

  it("durées de test : de quelques dizaines de secondes à 2 minutes au plus", () => {
    for (const mission of CONTRACTS) {
      expect(mission.durationSec).toBeGreaterThanOrEqual(20);
      expect(mission.durationSec).toBeLessThanOrEqual(120);
    }
  });

  it("repères de chance au départ (puissance : Pierre 15, Chamane 12, Prince 19)", () => {
    const state = newGame(content);
    expect(HERO_IDS.map((id) => heroPower(content, state, id))).toEqual([15, 12, 19]);
    // Hors capacités : les repères du Jalon 1, inchangés.
    const bare = (missionId: string) => HERO_IDS.map((heroId) => chancePercent(estimateChance(BARE, state, missionId, heroId, null)));
    expect(bare("golems_de_sable")).toEqual([58, 52, 63]);
    expect(bare("assassins_secte")).toEqual([44, 39, 50]);
    expect(bare("ogres_points_eau")).toEqual([35, 30, 40]);
    // Avec les capacités (lot « Équipes ») : « Brise-roc » de Pierre contre le solide (+6), « Foudre en
    // chaîne » de la Chamane contre le grand nombre (+6), « Duelliste » du Prince contre le furtif (+4).
    const percents = (missionId: string) => HERO_IDS.map((heroId) => chancePercent(estimateChance(content, state, missionId, heroId, null)));
    expect(percents("golems_de_sable")).toEqual([66, 52, 63]); // solide : Pierre 21 / (21 + 11)
    expect(percents("assassins_secte")).toEqual([44, 39, 55]); // furtif : Prince 23 / (23 + 19)
    expect(percents("ogres_points_eau")).toEqual([43, 39, 40]); // solide et nombreux : Pierre 21 / 49, Chamane 18 / 46
  });

  it("lot « Équipes » — chances des contrats du Jalon 0 : seules celles où une capacité s'applique ont bougé", () => {
    const state = newGame(content);
    const row = (source: GameContent, missionId: string, optionId: string | null) =>
      HERO_IDS.map((heroId) => chancePercent(estimateChance(source, state, missionId, heroId, optionId)));
    // gnolls (en grand nombre) : la Chamane gagne 6
    expect([row(BARE, "bandits_ravin", "nuit"), row(content, "bandits_ravin", "nuit")]).toEqual([[83, 80, 86], [83, 86, 86]]);
    expect([row(BARE, "bandits_ravin", "front"), row(content, "bandits_ravin", "front")]).toEqual([[54, 48, 59], [54, 58, 59]]);
    // troll (solide) : Pierre gagne 6
    expect([row(BARE, "troll_montagne", null), row(content, "troll_montagne", null)]).toEqual([[50, 44, 56], [58, 44, 56]]);
    // rituel (en grand nombre, furtif) : la Chamane gagne 6, le Prince 4
    expect([row(BARE, "culte_ombres", "intervenir"), row(content, "culte_ombres", "intervenir")]).toEqual([[38, 32, 43], [38, 42, 48]]);
    expect([row(BARE, "culte_ombres", "observer"), row(content, "culte_ombres", "observer")]).toEqual([[44, 39, 50], [44, 49, 55]]);
  });

  it("le contenu réel passe validateContent sans erreur", () => {
    expect(validateContent(content)).toEqual([]);
  });
});

describe("Jalon 1 — équilibrage : aucun nouveau contrat ne domine (règles du Jalon 0, hors capacités des héros)", () => {
  const start = newGame(content);
  const divisor = content.rules.failureXpDivisor;

  /** XP attendue par minute au départ : chance × XP + (1 − chance) × floor(XP / 3), ramenée à la minute. */
  function expectedXpPerMinute(missionId: string, heroId: string, optionId: string | null, source: GameContent = BARE): number {
    const mission = content.missions[missionId];
    const chance = estimateChance(source, start, missionId, heroId, optionId);
    const expected = chance * mission.xpReward + (1 - chance) * Math.floor(mission.xpReward / divisor);
    return (expected * 60) / mission.durationSec;
  }
  /** Meilleur rendement d'un contrat : meilleur héros, meilleure option (hors refus). */
  function best(missionId: string): number {
    const mission = content.missions[missionId];
    const options: (string | null)[] = mission.choice ? launchOptions(mission).map((o) => o.id) : [null];
    return Math.max(...HERO_IDS.flatMap((heroId) => options.map((optionId) => expectedXpPerMinute(missionId, heroId, optionId))));
  }

  it("XP et or entiers, et XP d'échec = floor(XP / 3)", () => {
    for (const mission of CONTRACTS) {
      expect(Number.isInteger(mission.xpReward) && mission.xpReward > 0).toBe(true);
      expect(Number.isInteger(mission.goldReward) && mission.goldReward > 0).toBe(true);
      expect(Number.isInteger(mission.difficulty) && Number.isInteger(mission.durationSec)).toBe(true);
    }
    expect(J1_IDS.map((id) => Math.floor(content.missions[id].xpReward / divisor))).toEqual([10, 21, 40]);
  });

  it("le meilleur contrat du Jalon 0 au départ : les gnolls de nuit par le Prince, 36,2 XP attendue par minute", () => {
    expect(expectedXpPerMinute("bandits_ravin", "prince", "nuit")).toBeCloseTo(36.18, 2);
    expect(Math.max(...J0_IDS.map(best))).toBeCloseTo(36.18, 2);
    expect(best("bandits_ravin")).toBe(Math.max(...J0_IDS.map(best)));
  });

  it("XP attendue par minute du Prince sur les nouveaux contrats : golems 30,22 ; assassins 28,67 ; ogres 36,17 (plafond 36,18)", () => {
    // Valeurs exactes des données arrêtées par le lead. JALON1.md §2 arrondit à 30,1 et 36,0 : ce sont les
    // repères du cahier des charges qui sont approximatifs, pas les données. La marge des ogres sous le
    // plafond du Jalon 0 n'est que de 0,01 XP/min, et ne vaut qu'à la puissance de DÉPART (signalé au lead).
    expect(expectedXpPerMinute("golems_de_sable", "prince", null)).toBeCloseTo(30.22, 2);
    expect(expectedXpPerMinute("assassins_secte", "prince", null)).toBeCloseTo(28.67, 2);
    expect(expectedXpPerMinute("ogres_points_eau", "prince", null)).toBeCloseTo(36.17, 2);
    const margin = expectedXpPerMinute("bandits_ravin", "prince", "nuit") - expectedXpPerMinute("ogres_points_eau", "prince", null);
    expect(margin).toBeGreaterThan(0);
    expect(margin).toBeLessThan(0.02);
  });

  it("INVARIANT : aucun nouveau contrat ne dépasse le meilleur contrat du Jalon 0 (meilleur héros, meilleure option)", () => {
    const ceiling = Math.max(...J0_IDS.map(best));
    for (const id of J1_IDS) {
      for (const heroId of HERO_IDS) {
        const value = expectedXpPerMinute(id, heroId, null);
        if (value > ceiling) throw new Error(`${id} par ${heroId} : ${value.toFixed(2)} XP/min attendue, au-dessus du plafond du Jalon 0 (${ceiling.toFixed(2)})`);
      }
      expect(best(id)).toBeLessThanOrEqual(ceiling);
    }
  });

  it("lot « Équipes » — avec les capacités, un héros seul bien choisi fait un peu mieux : le plafond est dépassé par Pierre chez les ogres", () => {
    const real = (missionId: string, heroId: string, optionId: string | null) => expectedXpPerMinute(missionId, heroId, optionId, content);
    // Le meilleur contrat du Jalon 0 reste les gnolls de nuit par le Prince (la Chamane le talonne : 36,00).
    expect(real("bandits_ravin", "prince", "nuit")).toBeCloseTo(36.18, 2);
    expect(real("bandits_ravin", "chamane", "nuit")).toBeCloseTo(36.0, 2);
    // « Brise-roc » : Pierre devient le meilleur choix contre les golems et les ogres.
    expect(real("golems_de_sable", "pierre", null)).toBeCloseTo(30.83, 2);
    expect(real("assassins_secte", "prince", null)).toBeCloseTo(30.06, 2);
    // Écart voulu par le lot (les capacités récompensent le bon héros), SIGNALÉ AU LEAD : au départ, Pierre
    // chez les ogres rapporte 37,14 XP attendue par minute, soit 0,96 de plus que le plafond du Jalon 0.
    expect(real("ogres_points_eau", "pierre", null)).toBeCloseTo(37.14, 2);
    expect(real("ogres_points_eau", "pierre", null) - real("bandits_ravin", "prince", "nuit")).toBeCloseTo(0.96, 2);
    expect(real("ogres_points_eau", "chamane", null)).toBeLessThan(real("bandits_ravin", "prince", "nuit"));
  });

  it("XP nominale par minute : 40, 43, 60 — un nouveau contrat plus dur ne paie jamais moins qu'un plus facile", () => {
    const nominal = J1_IDS.map((id) => (content.missions[id].xpReward * 60) / content.missions[id].durationSec);
    expect(nominal.map((n) => Math.round(n))).toEqual([40, 43, 60]);
    expect(nominal).toEqual([...nominal].sort((a, b) => a - b));
    const gold = J1_IDS.map((id) => (content.missions[id].goldReward * 60) / content.missions[id].durationSec);
    expect(gold).toEqual([...gold].sort((a, b) => a - b));
    expect(J1_IDS.map((id) => content.missions[id].difficulty)).toEqual([11, 19, 28]);
  });

  it("le contrat le plus dur offre le meilleur gain nominal de tous les contrats", () => {
    const ogres = content.missions.ogres_points_eau;
    for (const mission of CONTRACTS) {
      expect(ogres.xpReward).toBeGreaterThanOrEqual(mission.xpReward);
      expect(ogres.goldReward).toBeGreaterThanOrEqual(mission.goldReward);
    }
  });
});

describe("Jalon 1 — lieux : sept chroniques de catégorie « lieu », un lieu par contrat", () => {
  it("les sept fiches : id, titre, mission qui la révèle", () => {
    const rows = PLACES.map((c) => [c.id, c.category, c.title, c.revealedWhen ?? null]);
    expect(rows).toEqual([
      ["chr_pays_de_pierre", "lieu", "Le pays de Pierre", null],
      ["lieu_route_des_messagers", "lieu", "La route des Messagers", { type: "missionSucceeded", missionId: "bandits_ravin" }],
      ["lieu_plaines", "lieu", "Les plaines", { type: "missionSucceeded", missionId: "golems_de_sable" }],
      ["lieu_rustakuchek", "lieu", "RustaKuchek", { type: "missionSucceeded", missionId: "troll_montagne" }],
      ["lieu_lunasplendida", "lieu", "Lunasplendida", { type: "missionSucceeded", missionId: "assassins_secte" }],
      ["lieu_clairiere_en_creux", "lieu", "La clairière en creux", { type: "missionSucceeded", missionId: "culte_ombres" }],
      ["lieu_territoire_dragon_voleur", "lieu", "Le territoire du dragon voleur", { type: "missionSucceeded", missionId: "ogres_points_eau" }],
    ]);
    expect(Object.keys(content.chronicles)).toEqual(CHRONICLES.map((c) => c.id));
    expect(chroniclesOfCategory(content, "lieu").slice(0, 7)).toEqual(PLACES); // en tête de leur catégorie
  });

  it("chaque contrat a un locationId qui désigne une chronique « lieu »", () => {
    expect(OPEN_CONTRACTS.map((m) => [m.id, m.locationId])).toEqual([
      ["bandits_ravin", "lieu_route_des_messagers"],
      ["golems_de_sable", "lieu_plaines"],
      ["troll_montagne", "lieu_rustakuchek"],
      ["assassins_secte", "lieu_lunasplendida"],
      ["culte_ombres", "lieu_clairiere_en_creux"],
      ["ogres_points_eau", "lieu_territoire_dragon_voleur"],
    ]);
    for (const mission of OPEN_CONTRACTS) {
      const place = missionLocation(content, mission.id);
      expect(place?.category).toBe("lieu");
      expect(place?.id).toBe(mission.locationId);
    }
  });

  it("chaque lieu, hors « Le pays de Pierre », est le lieu d'UN contrat et se révèle par la réussite de CE contrat (une fois suffit)", () => {
    for (const chronicle of PLACES) {
      const missions = OPEN_CONTRACTS.filter((m) => m.locationId === chronicle.id);
      if (chronicle.id === "chr_pays_de_pierre") {
        expect(missions).toEqual([]);
        expect(chronicle.revealedWhen).toBeUndefined();
        expect(chronicle.hint).toBeUndefined();
        continue;
      }
      expect(missions).toHaveLength(1);
      // Pas de `atLeast`, pas de condition composée : une seule réussite, n'importe quel héros.
      expect(chronicle.revealedWhen).toEqual({ type: "missionSucceeded", missionId: missions[0].id });
    }
  });

  it("les fiches suivent l'ordre des contrats (les fiches verrouillées se lisent du plus facile au plus difficile)", () => {
    expect(PLACES.slice(1).map((c) => c.id)).toEqual(OPEN_CONTRACTS.map((m) => m.locationId));
  });

  it("partie neuve : seule « Le pays de Pierre » est lisible ; toutes les autres attendent", () => {
    const state = newGame(content);
    expect(revealedChronicles(content, state).map((c) => c.id)).toEqual(["chr_pays_de_pierre"]);
    for (const chronicle of CHRONICLES.slice(1)) expect(isChronicleRevealed(content, state, chronicle.id)).toBe(false);
  });

  it("indice d'une fiche verrouillée : il tutoie et nomme le contrat à réussir, entre guillemets", () => {
    for (const chronicle of PLACES.slice(1)) {
      const mission = OPEN_CONTRACTS.find((m) => m.locationId === chronicle.id)!;
      expect(chronicle.hint).toBe(`Réussis le contrat «\u00A0${mission.name}\u00A0».`);
      // L'écran affiche « Indice : … » devant, et « ??? » à la place du titre : l'indice ne doit ni
      // commencer par « Indice », ni donner le titre de la fiche.
      expect(chronicle.hint!.startsWith("Indice")).toBe(false);
      expect(chronicle.hint!.includes(chronicle.title)).toBe(false);
    }
  });
});

describe("Jalon 1 — révélation par la réussite de SA mission, objet donné une seule fois (inventaire commun)", () => {
  const cases = OPEN_CONTRACTS.flatMap((mission) => HERO_IDS.map((heroId): [string, string] => [mission.id, heroId]));

  it.each(cases)("%s réussi par %s : l'objet du contrat et la fiche de son lieu, aucun autre lieu", (missionId, heroId) => {
    const mission = content.missions[missionId];
    const { state, result } = play(newGame(content), missionId, heroId, anyOption(mission), 0);
    expect(result.success).toBe(true);
    expect(result.xpGained).toBe(mission.xpReward);
    expect(result.goldGained).toBe(mission.goldReward);
    expect(result.itemsGained).toEqual([mission.itemReward]);
    expect(result.duplicateItem).toBeNull();
    expect(result.unlocked.missionIds).toEqual([]);
    expect(placesAmong(result.unlocked.chronicleIds)).toEqual([mission.locationId]);
    expect(placesAmong(revealedChronicles(content, state).map((c) => c.id))).toEqual(["chr_pays_de_pierre", mission.locationId]);
    expect(state.inventory[mission.itemReward!]).toBe(1);
    expect(state.gold).toBe(33 + mission.goldReward);
    expect(checkInvariants(content, state)).toEqual([]);
  });

  it.each(cases)("%s raté par %s : ni objet, ni or, ni fiche ; floor(XP / 3) seulement", (missionId, heroId) => {
    const mission = content.missions[missionId];
    const before = newGame(content);
    const { state, result } = play(before, missionId, heroId, anyOption(mission), 0.999);
    expect(result.success).toBe(false);
    expect(result.xpGained).toBe(Math.floor(mission.xpReward / 3));
    expect(result.goldGained).toBe(0);
    expect(result.itemsGained).toEqual([]);
    expect(result.unlocked).toEqual({ missionIds: [], chronicleIds: [] });
    expect(state.inventory).toEqual(before.inventory);
    expect(state.gold).toBe(before.gold);
    expect(state.heroes[heroId].hp).toBe(content.heroes[heroId].maxHp - Math.ceil(content.heroes[heroId].maxHp * 0.4)); // un échec blesse (arrondi au supérieur)
    expect(isChronicleRevealed(content, state, mission.locationId!)).toBe(false);
    expect(state.stats[missionId]).toEqual({ successes: 0, failures: 1, declines: 0 });
  });

  it("refuser le rituel ne révèle pas sa clairière", () => {
    // A2 : un refus n'envoie personne et ne débloque rien ; seule une réussite compte.
    const state: GameState = { ...newGame(content), stats: { culte_ombres: { successes: 0, failures: 3, declines: 5 } } };
    expect(isChronicleRevealed(content, state, "lieu_clairiere_en_creux")).toBe(false);
  });

  it("deuxième réussite du même héros : pas de doublon d'objet (« déjà obtenu »), pas de nouvelle fiche", () => {
    for (const mission of OPEN_CONTRACTS) {
      const first = play(newGame(content), mission.id, "prince", anyOption(mission), 0);
      const second = play(first.state, mission.id, "prince", anyOption(mission), 0, T0 + 600_000);
      expect(second.result).toMatchObject({ success: true, itemsGained: [], duplicateItem: mission.itemReward, unlocked: { missionIds: [] } });
      expect(placesAmong(second.result.unlocked.chronicleIds)).toEqual([]);
      expect(second.state.inventory[mission.itemReward!]).toBe(1);
      expect(second.state.stats[mission.id].successes).toBe(2);
    }
  });

  it("l'objet est donné UNE SEULE FOIS, quel que soit le héros (inventaire commun) : un autre héros ne le reçoit pas à son tour", () => {
    // Remplace la règle du Jalon 1 « une fois par héros » : l'équipe n'a qu'un inventaire.
    for (const mission of OPEN_CONTRACTS) {
      const first = play(newGame(content), mission.id, "pierre", anyOption(mission), 0);
      const second = play(first.state, mission.id, "chamane", anyOption(mission), 0, T0 + 600_000);
      expect(second.result).toMatchObject({ itemsGained: [], duplicateItem: mission.itemReward, unlocked: { missionIds: [] } });
      expect(placesAmong(second.result.unlocked.chronicleIds)).toEqual([]);
      expect(second.state.inventory[mission.itemReward!]).toBe(1);
      expect(isChronicleRevealed(content, second.state, mission.locationId!)).toBe(true);
    }
  });

  it("tout réussir une fois : les sept fiches sont lisibles, l'inventaire commun contient les six objets des contrats", () => {
    let state = newGame(content);
    let now = T0;
    for (const mission of OPEN_CONTRACTS) {
      state = play(state, mission.id, "prince", anyOption(mission), 0, now).state;
      now += 600_000;
    }
    expect(placesAmong(revealedChronicles(content, state).map((c) => c.id))).toEqual(PLACES.map((c) => c.id));
    expect(state.inventory).toEqual({
      marteau_fer: 1,
      gant_cuivre: 1,
      epee_steampunk: 1,
      armure_cuir: 1,
      dent_de_golem: 1,
      totem_tempete: 1,
      poignard_fiole: 1,
      fiole_poison: 1,
      relique_du_culte: 1,
    });
    expect(state.gold).toBe(33 + OPEN_CONTRACTS.reduce((sum, m) => sum + m.goldReward, 0));
    expect(checkInvariants(content, state)).toEqual([]);
  });

  it("un seul héros par mission : pendant un nouveau contrat, le héros envoyé est indisponible partout", () => {
    const started = startMission(content, newGame(content), "ogres_points_eau", "prince", null, T0, () => 0);
    if (!started.ok) throw new Error(started.error);
    expect(started.instance.endTime).toBe(T0 + 120_000);
    for (const mission of OPEN_CONTRACTS) expect(checkStart(content, started.state, mission.id, "prince", anyOption(mission), T0)).toBe("hero_busy");
    expect(eligibleHeroes(content, started.state, "ogres_points_eau", T0)).toEqual(["pierre", "chamane"]);
  });
});

// ---------------------------------------------------------------------------------------------------
// Textes : fidélité au livre et au cadre de l'auteur
// ---------------------------------------------------------------------------------------------------

/** Champs que le joueur peut lire à l'écran. Les ids, les notes `origin` et les mots-clés techniques n'en sont pas. */
const DISPLAYED_KEYS = ["name", "title", "description", "text", "hint", "prompt", "label", "intro", "successText", "failureText", "resultText", "unitName"];

/** Tous les textes AFFICHÉS du contenu, avec leur chemin. */
function displayedTexts(value: unknown, path = "", key = "", out: [string, string][] = []): [string, string][] {
  if (typeof value === "string") {
    if (DISPLAYED_KEYS.includes(key)) out.push([path, value]);
  } else if (Array.isArray(value)) value.forEach((item, index) => displayedTexts(item, `${path}[${index}]`, key, out));
  else if (value !== null && typeof value === "object") {
    for (const [childKey, child] of Object.entries(value)) {
      if (childKey !== "origin") displayedTexts(child, path === "" ? childKey : `${path}.${childKey}`, childKey, out);
    }
  }
  return out;
}

/** Toutes les chaînes d'une valeur, notes de provenance comprises. */
function allStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => allStrings(item, out));
  else if (value !== null && typeof value === "object") Object.values(value).forEach((child) => allStrings(child, out));
  return out;
}

/** Nombre de mots d'un texte (la ponctuation isolée par une espace insécable ne compte pas). */
function wordCount(text: string): number {
  return text.split(/[\s\u00A0]+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

describe("Jalon 1 — mots interdits et noms propres", () => {
  it("le relevé des textes affichés voit tous les champs lisibles, et aucun identifiant", () => {
    const texts = displayedTexts(content);
    const paths = texts.map(([path]) => path);
    expect(paths).toEqual(
      expect.arrayContaining([
        "heroes.pierre.name",
        "heroes.pierre.title",
        "items.relique_du_culte.name",
        "items.relique_du_culte.description",
        "chronicles.lieu_plaines.title",
        "chronicles.lieu_plaines.text",
        "chronicles.lieu_plaines.hint",
        "missions.ogres_points_eau.name",
        "missions.ogres_points_eau.description",
        "missions.bandits_ravin.choice.prompt",
        "missions.bandits_ravin.choice.options[1].label",
        // Lot « Équipes »
        "traits.montagne.description",
        "abilities.general.name",
        "troopTypes.mages.name",
        "troopTypes.mages.unitName",
        "consumables.bandages.description",
        "scenes.oasis.name",
      ]),
    );
    // 3 héros × 2 + 11 objets × 2 + 35 fiches × 2 + 34 indices + 7 contrats × 2 + 2 questions + 5 libellés d'options.
    // Lot « Équipes » : 4 caractéristiques × 2 + 7 capacités × 2 + 3 bataillons × 2 (nom, nom d'une unité) + 3 consommables × 2 + 9 décors.
    // Jalon 2 : 7 chapitres × 5 (nom, description, introduction, réussite, échec) + 2 questions + 4 options + 1 texte d'option + 1 titre d'arc.
    expect(texts).toHaveLength(6 + 22 + 70 + 34 + 14 + 2 + 5 + (8 + 14 + 6 + 6 + 9) + (35 + 2 + 4 + 1 + 1));
    expect(paths.some((path) => /\.(id|origin|kind|slot|category|locationId|itemReward|missionId|type)$/.test(path))).toBe(false);
  });


  // Le nom provisoire de la déesse (l'auteur veut le remplacer, livre p. 12) et le nom du pays du Prince
  // (graphie non arrêtée, livre p. 16 et 33) ne doivent apparaître NULLE PART : ni dans les textes affichés,
  // ni dans les notes de provenance, ni dans le registre.
  const FORBIDDEN = /\bshar\b|\bavall?[ao]n\b|\bavalien(ne)?s?\b|\bagalon\b|\bavgalon\b/i;

  it("le contrôle voit les mots interdits, et eux seuls (témoins)", () => {
    for (const sample of ["le champion de Shar", "Les plaines d'Avalan", "un prince avalien", "SHAR.", "Avalon", "avallon"]) expect(FORBIDDEN.test(sample)).toBe(true);
    for (const sample of ["sans partage", "en avalant l'espace", "le charpentier", "Les plaines", "une écharpe"]) expect(FORBIDDEN.test(sample)).toBe(false);
  });

  it("« Shar » et « Avalan » sont absents du contenu, des notes de provenance et du registre", () => {
    const hits = [...allStrings(content), ...allStrings(INVENTED)].filter((text) => FORBIDDEN.test(text));
    expect(hits).toEqual([]);
  });

  it("la déesse n'est jamais nommée : si elle est citée, c'est « la déesse de la nuit »", () => {
    const NAMED = /déesse(?! de la nuit)/i;
    expect(NAMED.test("la déesse Shar")).toBe(true);
    expect(NAMED.test("la déesse de l'ombre")).toBe(true);
    expect(NAMED.test("la déesse de la nuit")).toBe(false);
    const hits = [...allStrings(content), ...allStrings(INVENTED)].filter((text) => NAMED.test(text));
    expect(hits).toEqual([]);
  });

  // Noms propres : liste BLANCHE. Tout mot à majuscule d'un texte affiché est soit un nom de la liste
  // PROPER (noms du livre que le jeu emploie, à faire valider par l'auteur), soit un mot commun en tête
  // de phrase, de paragraphe ou de citation (liste OPENERS). Un nom du livre absent de PROPER ne peut
  // donc entrer dans un texte du jeu sans faire échouer ce test.
  const PROPER = ["Bleues", "Bâtisseur", "Chamane", "Charpentier", "Dieu", "Eleniusos", "Fioles", "Lothaire", "Lunasplendida", "Messagers", "Obscuraluna", "Pierre", "Prince", "RustaKuchek", "Tempête", "Ulbear", "Zékrom", "Épée"];
  // Mots communs relevés en tête de phrase, de titre ou de citation (« C », « D », « L », « S » : élisions).
  const OPENERS: string[] = [
    "Alors", "Armure", "Attaquer", "Au", "C", "Ce", "Comment", "Cuir", "D", "Dans", "Dent", "Derrière", "Des",
    "Elle", "Faut", "Fidèle", "Fine", "Fiole", "Gant", "Il", "Ils", "Intervenir", "L", "La", "Le", "Les",
    "Mais", "Ne", "Observer", "On", "Poignard", "Pour", "Puis", "Quand", "Que", "Relie", "Relique", "Rituel", "Réussis",
    "S", "Sans", "Totem", "Totems", "Un", "Une", "Viennent", "À",
    // Lot « Équipes » : caractéristiques, capacités, bataillons, consommables.
    "Apprentis", "Archers", "Bandages", "Brise", "Chaque", "De", "Duelliste", "En", "Fantassins", "Foudre", "Furtifs", "Général", "Huile",
    "Leurs", "Mur", "Parchemin", "Pisteurs", "Qui", "Ses", "Solides", "Éclats",
    // Jalon 2 : chapitres de Pierre, chroniques, deux objets.
    "Accepter", "Amène", "Appeler", "Après", "Aujourd", "Aux", "Avant", "Bientôt", "Bénédiction", "Cape", "Cela", "Celui", "Cette", "Ceux", "Chacun",
    "Dessous", "Deux", "Devant", "Elles", "Ensuite", "Et", "Flèches", "Franchir", "J", "Je", "Leur", "Par", "Personne", "Plus",
    "Restent", "Rien", "Sa", "Sauter", "Sept", "Son", "Surtout", "Tous", "Tout", "Toute", "Trois", "Voilà",
  ];

  /** Mots à majuscule d'un texte, avec leur place : en tête (de texte, de phrase, de paragraphe, de citation) ou non. */
  function capitalizedWords(text: string): { word: string; opening: boolean }[] {
    const found: { word: string; opening: boolean }[] = [];
    for (const match of text.matchAll(/\p{L}+/gu)) {
      if (!/^\p{Lu}/u.test(match[0])) continue;
      const head = text.slice(0, match.index);
      const before = head.replace(/[\s\u00A0]+$/u, "");
      const opening = before === "" || /\n[\s\u00A0]*$/u.test(head) || /(?:[.?!«]|[.?!][\s\u00A0]*»)$/u.test(before);
      found.push({ word: match[0], opening });
    }
    return found;
  }

  it("le relevé des mots à majuscule distingue la tête de phrase du reste (témoins)", () => {
    expect(capitalizedWords("Un soir, Untel arrive. Machin le suit\u00A0: «\u00A0Le voilà\u00A0!\u00A0» Et d'Autre aussi.")).toEqual([
      { word: "Un", opening: true },
      { word: "Untel", opening: false },
      { word: "Machin", opening: true },
      { word: "Le", opening: true },
      { word: "Et", opening: true },
      { word: "Autre", opening: false },
    ]);
    expect(capitalizedWords("L'Épée à Fioles\n\nÀ l'aube")).toEqual([
      { word: "L", opening: true },
      { word: "Épée", opening: false },
      { word: "Fioles", opening: false },
      { word: "À", opening: true },
    ]);
  });

  it("aucun nom propre hors liste dans les textes affichés", () => {
    const inside = new Set<string>();
    for (const [path, text] of displayedTexts(content)) {
      for (const { word, opening } of capitalizedWords(text)) {
        if (PROPER.includes(word)) continue;
        if (!opening) inside.add(`${path} : ${word}`);
        else if (!OPENERS.includes(word)) inside.add(`${path} : ${word} (en tête de phrase)`);
      }
    }
    // Un mot signalé ici : nom commun en tête de phrase ⇒ l'ajouter à OPENERS ; nom propre ⇒ le faire valider, puis PROPER.
    expect([...inside]).toEqual([]);
  });

  it("la liste des noms propres n'a pas d'entrée morte : chacun est employé par un texte affiché", () => {
    const seen = new Set(displayedTexts(content).flatMap(([, text]) => capitalizedWords(text).map(({ word }) => word)));
    expect(PROPER.filter((word) => !seen.has(word))).toEqual([]);
    expect(OPENERS.filter((word) => !seen.has(word))).toEqual([]);
    expect(PROPER.filter((word) => OPENERS.includes(word))).toEqual([]);
  });

  it("mots réservés à la suite de l'histoire : absents des textes affichés", () => {
    // La sœur de la Chamane n'est dite que dans SA fiche, ouverte par son niveau (jamais par l'arc de Pierre,
    // à qui elle la cache : livre p. 10). « Frères et sœurs » : la famille de Pierre.
    const ALLOWED = ["chronicles.chr_deux_soeurs.title", "chronicles.chr_deux_soeurs.text"];
    const RESERVED = /druide?|(?<!frères et )s(œ|oe)ur|jumelle/i;
    expect(RESERVED.test("la Druide")).toBe(true);
    expect(RESERVED.test("sa sœur")).toBe(true);
    expect(RESERVED.test("mes frères et sœurs")).toBe(false);
    const hits = displayedTexts(content).filter(([, text]) => RESERVED.test(text)).map(([path]) => path);
    expect(hits).toEqual(ALLOWED);
    expect(content.chronicles.lieu_territoire_dragon_voleur.text).toContain("une inconnue");
  });

  it("aucun texte affiché n'écrit « Telenore » (le livre ne dit pas ce que le nom désigne ; jamais « le pays de Pierre »)", () => {
    // Liste blanche vide au Jalon 1 : y ajouter un chemin seulement avec la page du livre qui justifie l'emploi.
    const ALLOWED: string[] = [];
    const hits = displayedTexts(content).filter(([path, text]) => /telenore/i.test(text) && !ALLOWED.includes(path)).map(([path]) => path);
    expect(hits).toEqual([]);
  });

  it("graphies du livre : RustaKuchek, Lunasplendida, Obscuraluna, Eleniusos, Zékrom, « route des Messagers »", () => {
    const SPELLINGS: [RegExp, string][] = [
      [/rusta\s?kuchek/gi, "RustaKuchek"],
      [/luna\s?splendida/gi, "Lunasplendida"],
      [/obscura\s?luna/gi, "Obscuraluna"],
      [/eleniusos/gi, "Eleniusos"],
      [/z[ée]krom/gi, "Zékrom"],
      [/route des messagers/gi, "route des Messagers"],
      [/dieu des tempêtes?/gi, "Dieu des tempêtes"],
    ];
    const seen = new Set<string>();
    for (const [path, text] of displayedTexts(content)) {
      for (const [pattern, spelling] of SPELLINGS) {
        for (const match of text.matchAll(pattern)) {
          if (match[0] !== spelling) throw new Error(`${path} : « ${match[0]} » au lieu de « ${spelling} »`);
          seen.add(spelling);
        }
      }
    }
    // Les noms de lieux du livre que le Jalon 1 fait découvrir au joueur.
    expect([...seen].sort()).toEqual(["Dieu des tempêtes", "Eleniusos", "Lunasplendida", "Obscuraluna", "RustaKuchek", "Zékrom", "route des Messagers"]);
  });
});

describe("Jalon 1 — longueur et voix des textes", () => {
  it("fiches : 50 à 90 mots environ (borne large : 45 à 95), troisième personne", () => {
    for (const chronicle of CHRONICLES) {
      const words = wordCount(chronicle.text);
      if (words < 45 || words > 95) throw new Error(`${chronicle.id} : ${words} mots`);
      // Ni « je », ni « tu », ni « vous » : les chroniques sont à la troisième personne.
      expect(/(^|[\s\u00A0'])(je|j|tu|t|te|toi|vous|nous|mon|ma|mes|ton|ta|tes)([\s\u00A0']|$)/i.test(chronicle.text)).toBe(false);
    }
    expect(wordCount("Que faire\u00A0? Rien\u00A0: «\u00A0attendre\u00A0».")).toBe(4);
  });

  it("la première ligne d'une fiche (l'extrait de la liste) est une phrase courte", () => {
    for (const chronicle of CHRONICLES) {
      const first = chronicle.text.split("\n\n")[0];
      expect(wordCount(first)).toBeLessThanOrEqual(12);
      expect(first.endsWith(".")).toBe(true);
    }
  });

  it("descriptions des contrats : de 10 à 45 mots ; descriptions des objets : une ligne (16 mots au plus)", () => {
    for (const mission of CONTRACTS) {
      const words = wordCount(mission.description);
      if (words < 10 || words > 45) throw new Error(`${mission.id} : ${words} mots`);
    }
    for (const item of ITEMS) {
      const words = wordCount(item.description);
      if (words < 4 || words > 16) throw new Error(`${item.id} : ${words} mots`);
      expect(item.description.endsWith(".")).toBe(true);
    }
  });

  it("noms affichés : courts, sans point final, tous différents", () => {
    const names = [...Object.values(content.missions).map((m) => m.name), ...ITEMS.map((i) => i.name), ...CHRONICLES.map((c) => c.title)];
    for (const name of names) {
      expect(name.length).toBeLessThanOrEqual(32);
      expect(/[.!?]$/.test(name)).toBe(false);
    }
    expect(new Set(names).size).toBe(names.length);
  });

  it("les assassins sont situés à Lunasplendida, pas à Obscuraluna ; ils sont « de la secte, pas de la guilde » (JALON1.md §2)", () => {
    const mission = content.missions.assassins_secte;
    expect(mission.description.startsWith("À Lunasplendida")).toBe(true);
    expect(mission.description).not.toContain("Obscuraluna");
    expect(mission.locationId).toBe("lieu_lunasplendida");
    expect(mission.description).toContain("à la secte, pas à la guilde");
    // « La guilde » est dite en entier là où le joueur la rencontre pour la première fois (la fiche est encore verrouillée).
    expect(mission.description).toContain("la guilde des assassins");
    expect(content.chronicles.lieu_lunasplendida.text).toContain("de la secte, pas de la guilde");
  });

  it("consignes de texte de JALON1.md §4 : RustaKuchek « au nord du pays » ; Lunasplendida sans la phrase sur l'officière", () => {
    expect(content.chronicles.lieu_rustakuchek.text).toContain("au nord du pays");
    expect(/offici[eè]r/i.test(allStrings(content).join("\n"))).toBe(false);
    expect(/offici[eè]r/i.test("une officière de la guilde")).toBe(true);
  });

  it("le pays des fiches n'est pas celui de Pierre : chaque fiche qui dit « le pays » ou « la capitale » le situe", () => {
    // « Le pays de Pierre » est le seul pays nommé de l'onglet : sans précision, « au nord du pays » et
    // « la capitale » se liraient comme les siens, à l'inverse du livre (p. 8 à 11).
    const firstLine = (id: string) => content.chronicles[id].text.split("\n\n")[0];
    expect(firstLine("lieu_rustakuchek")).toBe("Un petit village, au nord du pays que Pierre traverse.");
    expect(firstLine("lieu_route_des_messagers")).toBe("Au-delà des montagnes, la route qui mène à Lunasplendida, la capitale.");
    expect(firstLine("lieu_lunasplendida")).toBe("La capitale, au-delà des montagnes.");
    expect(content.chronicles.chr_pays_de_pierre.text).toContain("une chaîne de montagnes le coupe de tout le reste");
  });

  it("la fiche gagnée sur « Les golems de sable » nomme les golems, avec le mot du livre pour les mêmes créatures", () => {
    const text = content.chronicles.lieu_plaines.text;
    expect(text).toContain("golems");
    expect(text).toContain("rôdeurs de sable");
  });

  it("« Les plaines » ne reçoivent aucun nom de pays ; les ogres sont ceux « du culte », sans complément", () => {
    expect(content.chronicles.lieu_plaines.title).toBe("Les plaines");
    expect(/plaines? d['e]/i.test(allStrings(content).join("\n"))).toBe(false);
    expect(content.missions.ogres_points_eau.description).toContain("ogres du culte traversent");
    expect(/culte des (nuits|ombres)/i.test(displayedTexts(content).map(([, text]) => text).join("\n"))).toBe(false);
  });
});

describe("Jalon 1 — provenance : la page du livre relue pour chaque élément nouveau ou retouché", () => {
  it("contrats", () => {
    expect(OPEN_CONTRACTS.map((m) => [m.id, m.origin])).toEqual([
      ["bandits_ravin", { livre: 10 }],
      ["golems_de_sable", { livre: 17 }],
      ["troll_montagne", { livre: 11 }],
      ["assassins_secte", { livre: 10 }],
      ["culte_ombres", { livre: 20 }],
      ["ogres_points_eau", { livre: 22 }],
    ]);
  });

  it("objets nouveaux ou retouchés", () => {
    const pages = (id: string) => content.items[id].origin;
    expect(pages("marteau_fer")).toEqual({ livre: 9 });
    expect(pages("totem_tempete")).toEqual({ livre: 14 });
    expect(pages("dent_de_golem")).toEqual({ livre: 39 });
    expect(pages("poignard_fiole")).toEqual({ livre: 2 });
    expect(pages("relique_du_culte")).toEqual({ livre: 74 });
  });

  it("fiches de lieu", () => {
    expect(PLACES.map((c) => [c.id, c.origin])).toEqual([
      ["chr_pays_de_pierre", { livre: 8 }],
      ["lieu_route_des_messagers", { livre: 10 }],
      ["lieu_plaines", { livre: 16 }],
      ["lieu_rustakuchek", { livre: 11 }],
      ["lieu_lunasplendida", { livre: 10 }],
      ["lieu_clairiere_en_creux", { livre: 20 }],
      ["lieu_territoire_dragon_voleur", { livre: 21 }],
    ]);
  });
});
