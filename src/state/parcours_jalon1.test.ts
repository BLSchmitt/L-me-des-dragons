// Parcours du Jalon 1, de bout en bout, sur le CONTENU RÉEL : store pur + préférences + stockage en
// mémoire + horloge et hasard simulés (aucun import de React Native ni d'expo-*).
// Ce que le joueur VOIT est lu par les fonctions pures des écrans (src/screens/shared) : les cartes de
// contrat, l'onglet Histoire, le point sur l'onglet, l'écran Résultat. Ce fichier vérifie donc que le
// contenu (src/data), le moteur (src/game), l'état (src/state) et l'interface s'accordent :
//   - parcours officiel : gnolls de nuit, Pierre, 30 s ⇒ XP, or, armure de cuir, fiche « La route des Messagers » ;
//   - un nouveau contrat réussi ⇒ son objet + la fiche de son lieu ; un échec ⇒ ni objet ni fiche ;
//   - deuxième réussite du même héros ⇒ pas de doublon d'objet ;
//   - une sauvegarde d'AVANT le jalon (v2 des Fondations, v1 du Jalon 0) se recharge sans perte.
// Un « redémarrage » = de nouveaux stores sur le même stockage (même téléphone, mémoire neuve).
import { content } from "../data";
import v2Fondations from "../data/__fixtures__/save_v2_fondations.json";
import { checkInvariants, estimateChance, heroPower, isChronicleRevealed, missionStatus, newGame } from "../game/engine";
import type { GameState, MissionResult, SaveFile } from "../game/engine";
import v1Sample from "../game/__fixtures__/save_v1_sample.json";
import {
  chronicleList,
  contractList,
  contractSpokenLabel,
  duplicateItemLine,
  gainedItemView,
  hasItemReward,
  heroOwnsReward,
  missionLocationName,
  readerView,
  tabBadges,
  unlockLines,
} from "../screens/shared";
import { CORRUPT_BACKUP_KEY, KeyValueStorage, LEGACY_SAVE_KEY_V1, PREFS_KEY, SAVE_KEY, createGameStore } from "./createGameStore";
import { createPrefsStore } from "./prefs";

const NBSP = "\u00A0";
const T0 = 1_800_000_000_000;
/** Tirage qui fait réussir toute mission (0 < chance) et tirage qui la fait échouer (chance ≤ 95 %). */
const LUCKY = 0;
const UNLUCKY = 0.99;

/** Les six contrats dans l'ordre d'affichage, avec le nom de leur lieu (JALON1.md §2 et §4). */
const CONTRACT_PLACES: [string, string][] = [
  ["bandits_ravin", "La route des Messagers"],
  ["golems_de_sable", "Les plaines"],
  ["troll_montagne", "RustaKuchek"],
  ["assassins_secte", "Lunasplendida"],
  ["culte_ombres", "La clairière en creux"],
  ["ogres_points_eau", "Le territoire du dragon voleur"],
];

/** Les trois contrats du Jalon 1 : valeurs arrêtées par le lead, objet et fiche gagnés à la réussite. */
const NEW_CONTRACTS = [
  {
    id: "golems_de_sable",
    name: "Les golems de sable",
    seconds: 45,
    xp: 30,
    failureXp: 10,
    gold: 8,
    itemId: "dent_de_golem",
    itemName: "Dent de golem",
    itemDetail: `Bijou · +3${NBSP}Puissance`,
    chronicleId: "lieu_plaines",
    place: "Les plaines",
  },
  {
    id: "assassins_secte",
    name: "Les assassins de la secte",
    seconds: 90,
    xp: 65,
    failureXp: 21,
    gold: 18,
    itemId: "poignard_fiole",
    itemName: "Poignard à fiole",
    itemDetail: `Arme · +4${NBSP}Puissance`,
    chronicleId: "lieu_lunasplendida",
    place: "Lunasplendida",
  },
  {
    id: "ogres_points_eau",
    name: "D'un point d'eau à l'autre",
    seconds: 120,
    xp: 120,
    failureXp: 40,
    gold: 40,
    itemId: "relique_du_culte",
    itemName: "Relique du culte",
    itemDetail: `Bijou · +8${NBSP}Puissance`,
    chronicleId: "lieu_territoire_dragon_voleur",
    place: "Le territoire du dragon voleur",
  },
] as const;

/** Un téléphone : stockage, horloge, dé. `boot()` démarre l'application (partie + préférences relues). */
function phone(seed: Record<string, string> = {}) {
  const data = new Map<string, string>(Object.entries(seed));
  const storage: KeyValueStorage = {
    async getItem(key) {
      return data.get(key) ?? null;
    },
    async setItem(key, value) {
      data.set(key, value);
    },
  };
  const clock = { now: T0 };
  const dice = { value: LUCKY };
  const boot = async () => {
    const store = createGameStore({ content, storage, now: () => clock.now, rng: () => dice.value });
    const prefs = createPrefsStore({ storage });
    const loaded = await store.load();
    await prefs.load();
    return { store, prefs, loaded };
  };
  return { data, clock, dice, boot };
}

type Phone = ReturnType<typeof phone>;
type App = Awaited<ReturnType<Phone["boot"]>>;

/** Ce que montre l'onglet Histoire. */
const story = (app: App) => chronicleList(content, app.store.getState(), app.prefs.get().seenChronicleIds);
/** Les lignes de l'onglet Histoire (un seul groupe au Jalon 1 : les lieux). */
const storyRows = (app: App) => story(app).groups.flatMap((group) => group.rows);
/** Les pastilles de la barre d'onglets. */
const badges = (app: App) => tabBadges(content, app.store.getState(), app.prefs.get().seenChronicleIds);
const STORY_DOT = { dot: true, label: "du nouveau à lire" };

/** Ouvre une chronique dans le lecteur, comme `ReaderScreen` : elle doit être lisible, puis elle est notée « vue ». */
function read(app: App, chronicleId: string) {
  const view = readerView(content, app.store.getState(), chronicleId);
  if (view === null) throw new Error(`chronique illisible : ${chronicleId}`);
  app.prefs.markChronicleSeen(view.id);
  return view;
}

/**
 * Envoie un héros, attend la fin de la mission et récupère le résultat. Vérifie au passage que le héros
 * est pris pendant toute la durée et que rien ne se récupère une seconde avant la fin.
 */
function play(t: Phone, app: App, missionId: string, heroId: string, optionId: string | null = null): MissionResult {
  const launched = app.store.launchMission(missionId, heroId, optionId);
  if (!launched.ok) throw new Error(`lancement refusé (${missionId}, ${heroId}) : ${launched.error}`);
  const { instance } = launched;
  expect(instance.endTime - instance.startTime).toBe(content.missions[missionId].durationSec * 1000);
  t.clock.now = instance.endTime - 1_000;
  expect(app.store.collectMission(instance.id)).toBeNull();
  expect(app.store.launchMission(missionId, heroId, optionId)).toEqual({ ok: false, error: "hero_busy" });
  t.clock.now = instance.endTime;
  app.store.tick();
  const result = app.store.collectMission(instance.id);
  if (result === null) throw new Error(`résultat introuvable (${missionId}, ${heroId})`);
  expect(checkInvariants(content, app.store.getState())).toEqual([]);
  return result;
}

/** Écrit tout ce qui est en attente, puis redémarre l'application sur le même stockage. */
async function restart(t: Phone, app: App, later = 600_000): Promise<App> {
  await app.store.flush();
  await app.prefs.idle();
  expect(app.store.getPersistError()).toBeNull();
  t.clock.now += later;
  return t.boot();
}

describe("Jalon 1 — à l'ouverture d'une partie neuve", () => {
  it("Missions : six contrats ouverts, dans l'ordre, chacun avec le nom de son lieu et un objet à gagner", async () => {
    const t = phone();
    const app = await t.boot();
    const state = app.store.getState();
    expect(state).toEqual(newGame(content));
    const { open, locked } = contractList(content, state);
    expect(locked).toEqual([]);
    expect(open.map((mission) => [mission.id, missionLocationName(content, mission.id)])).toEqual(CONTRACT_PLACES);
    for (const mission of open) {
      expect(missionStatus(content, state, mission.id)).toBe("available");
      expect(hasItemReward(content, mission)).toBe(true);
      // Le NOM du lieu s'affiche dès le départ, alors que sa fiche est encore verrouillée.
      const place = missionLocationName(content, mission.id)!;
      expect(isChronicleRevealed(content, state, mission.locationId!)).toBe(false);
      const spoken = contractSpokenLabel(content, state, mission);
      expect(spoken.startsWith(`${mission.name}. Contrat. Lieu${NBSP}: ${place}. Durée${NBSP}: `)).toBe(true);
      expect(spoken).toContain(", un objet.");
      // Aucun héros n'a encore l'objet : pas de légende « Objet déjà obtenu ».
      for (const heroId of Object.keys(content.heroes)) expect(heroOwnsReward(content, state, mission, heroId)).toBe(false);
    }
  });

  it("Histoire : sept fiches ; « Le pays de Pierre » lisible d'emblée ; six verrouillées, « ??? » + indice, jamais leur titre", async () => {
    const t = phone();
    const app = await t.boot();
    const list = story(app);
    expect([list.counter, list.revealedCount, list.total]).toEqual([`1${NBSP}/${NBSP}7`, 1, 7]);
    expect(list.groups.map((group) => [group.category, group.heading])).toEqual([["lieu", `Lieux · 1${NBSP}/${NBSP}7`]]);

    const [first, ...lockedRows] = storyRows(app);
    expect(first).toMatchObject({ id: "chr_pays_de_pierre", revealed: true, title: "Le pays de Pierre", isNew: true });
    // Les six fiches verrouillées suivent l'ordre des contrats ; leur indice nomme le contrat à réussir.
    expect(lockedRows.map((row) => row.id)).toEqual(CONTRACT_PLACES.map(([missionId]) => content.missions[missionId].locationId));
    lockedRows.forEach((row, index) => {
      const mission = content.missions[CONTRACT_PLACES[index][0]];
      expect(row).toMatchObject({
        revealed: false,
        title: "???",
        isNew: false,
        detail: `Indice${NBSP}: Réussis le contrat «${NBSP}${mission.name}${NBSP}».`,
      });
      expect(readerView(content, app.store.getState(), row.id)).toBeNull(); // une fiche verrouillée ne se lit pas
    });
    // Rien de ce que l'onglet affiche ne trahit le titre ni le texte d'une fiche verrouillée.
    const shown = JSON.stringify(list);
    for (const [, place] of CONTRACT_PLACES) expect(shown).not.toContain(place);
    for (const row of lockedRows) expect(shown).not.toContain(content.chronicles[row.id].text.split("\n\n")[0]);
  });

  it("le point de l'onglet Histoire est allumé tant que « Le pays de Pierre » n'a pas été ouvert, et le reste après redémarrage", async () => {
    const t = phone();
    let app = await t.boot();
    expect(badges(app)).toEqual({ story: STORY_DOT });
    const page = read(app, "chr_pays_de_pierre");
    expect(page).toMatchObject({ overline: "Chronique · Lieux", title: "Le pays de Pierre" });
    expect(page.paragraphs).toHaveLength(3);
    expect(badges(app)).toEqual({});
    expect(storyRows(app)[0].isNew).toBe(false);

    app = await restart(t, app);
    expect(app.prefs.get().seenChronicleIds).toEqual(["chr_pays_de_pierre"]);
    expect(badges(app)).toEqual({});
  });
});

describe("Jalon 1 — parcours officiel : gnolls de nuit, Pierre, 30 s", () => {
  it("collecte ⇒ + 20 XP, + 5 pièces, armure de cuir à équiper, fiche « La route des Messagers » ; tout survit à un redémarrage", async () => {
    const t = phone();
    let app = await t.boot();
    read(app, "chr_pays_de_pierre");
    const gnolls = content.missions.bandits_ravin;
    expect(heroPower(content, app.store.getState(), "pierre")).toBe(15);
    expect(estimateChance(content, app.store.getState(), "bandits_ravin", "pierre", "nuit")).toBeCloseTo(15 / 18, 10); // 83 %

    const result = play(t, app, "bandits_ravin", "pierre", "nuit");
    expect(t.clock.now).toBe(T0 + 30_000);
    expect(result).toMatchObject({
      success: true,
      xpGained: 20,
      goldGained: 5,
      itemsGained: ["armure_cuir"],
      duplicateItem: null,
      unlocked: { missionIds: [], chronicleIds: ["lieu_route_des_messagers"] },
    });
    expect(app.store.getState().heroes.pierre).toEqual({
      level: 1,
      xp: 20,
      gold: 15,
      inventory: ["marteau_fer", "armure_cuir"],
      equipped: { weapon: "marteau_fer" },
    });

    // Écran Résultat : l'objet gagné, son bouton « Équiper », la ligne « Nouvelle chronique ».
    expect(unlockLines(content, result.unlocked)).toEqual([
      { key: "chronicle:lieu_route_des_messagers", kind: "chronicle", text: `Nouvelle chronique${NBSP}: La route des Messagers` },
    ]);
    expect(duplicateItemLine(content, result)).toBeNull();
    expect(gainedItemView(content, app.store.getState(), "pierre", "armure_cuir")).toMatchObject({
      name: "Armure de cuir",
      detail: `Armure · +2${NBSP}Puissance`,
      canEquip: true,
      equipped: false,
      buttonLabel: "Équiper",
    });
    expect(app.store.equip("pierre", "armure_cuir")).toBe(true);
    expect(gainedItemView(content, app.store.getState(), "pierre", "armure_cuir")).toMatchObject({
      equipped: true,
      buttonLabel: "Équipé",
      buttonSpoken: "Armure de cuir, objet équipé", // « Armure » est féminin : pas de « …, équipé »
    });
    expect(app.store.getState().heroes.pierre.equipped).toEqual({ weapon: "marteau_fer", armor: "armure_cuir" });
    expect(heroPower(content, app.store.getState(), "pierre")).toBe(17);

    // Onglet Histoire : 2 / 7, la fiche gagnée est révélée, « Nouveau », et le point de l'onglet se rallume.
    expect(story(app).counter).toBe(`2${NBSP}/${NBSP}7`);
    expect(storyRows(app).slice(0, 2)).toMatchObject([
      { id: "chr_pays_de_pierre", revealed: true, isNew: false },
      {
        id: "lieu_route_des_messagers",
        revealed: true,
        title: "La route des Messagers",
        detail: "Au-delà des montagnes, la route qui mène à Lunasplendida, la capitale.",
        isNew: true,
      },
    ]);
    expect(storyRows(app).filter((row) => !row.revealed)).toHaveLength(5);
    expect(badges(app)).toEqual({ story: STORY_DOT });
    expect(read(app, "lieu_route_des_messagers").paragraphs).toHaveLength(3);
    expect(badges(app)).toEqual({});

    // Détail du contrat : « Objet déjà obtenu » pour Pierre seulement.
    expect(Object.keys(content.heroes).filter((heroId) => heroOwnsReward(content, app.store.getState(), gnolls, heroId))).toEqual(["pierre"]);

    // Fermer, rouvrir : la partie, l'armure équipée, la fiche révélée et les fiches lues sont retrouvées.
    const before = app.store.getState();
    app = await restart(t, app);
    expect(app.loaded).toMatchObject({ origin: "v2", repairs: [] });
    expect(app.store.getState()).toEqual(before);
    expect(app.prefs.get().seenChronicleIds).toEqual(["chr_pays_de_pierre", "lieu_route_des_messagers"]);
    expect(story(app).counter).toBe(`2${NBSP}/${NBSP}7`);
    expect(badges(app)).toEqual({});
    expect(t.data.has(CORRUPT_BACKUP_KEY)).toBe(false);
  });

  it("application fermée pendant la mission : à la réouverture le résultat attend, et il donne l'armure et la fiche", async () => {
    const t = phone();
    let app = await t.boot();
    const launched = app.store.launchMission("bandits_ravin", "pierre", "nuit");
    if (!launched.ok) throw new Error(launched.error);
    app = await restart(t, app, 45_000);
    // Accueil : un résultat à récupérer ; la fiche n'est PAS révélée tant que le résultat n'est pas récupéré.
    expect(badges(app).home).toEqual({ count: 1, label: `1${NBSP}résultat à récupérer` });
    expect(story(app).counter).toBe(`1${NBSP}/${NBSP}7`);
    const result = app.store.collectMission(launched.instance.id);
    expect(result).toMatchObject({ success: true, itemsGained: ["armure_cuir"], unlocked: { chronicleIds: ["lieu_route_des_messagers"] } });
    expect(badges(app).home).toBeUndefined();
    expect(story(app).counter).toBe(`2${NBSP}/${NBSP}7`);
  });

  it("tirage défavorable : échec ⇒ 6 XP, ni or, ni armure, ni fiche", async () => {
    const t = phone();
    const app = await t.boot();
    read(app, "chr_pays_de_pierre");
    t.dice.value = UNLUCKY;
    const result = play(t, app, "bandits_ravin", "pierre", "nuit");
    expect(result).toMatchObject({ success: false, xpGained: 6, goldGained: 0, itemsGained: [], duplicateItem: null });
    expect(unlockLines(content, result.unlocked)).toEqual([]);
    expect(app.store.getState().heroes.pierre.inventory).toEqual(["marteau_fer"]);
    expect(story(app).counter).toBe(`1${NBSP}/${NBSP}7`);
    expect(badges(app)).toEqual({});
  });
});

describe.each(NEW_CONTRACTS)("Jalon 1 — nouveau contrat « $name »", (contract) => {
  const mission = content.missions[contract.id];

  it("réussite ⇒ XP, or, son objet et la fiche de son lieu ; le tout retrouvé après un redémarrage", async () => {
    const t = phone();
    let app = await t.boot();
    read(app, "chr_pays_de_pierre");
    const goldBefore = app.store.getState().heroes.prince.gold;

    const result = play(t, app, contract.id, "prince");
    expect(t.clock.now).toBe(T0 + contract.seconds * 1000);
    expect(result).toMatchObject({
      missionId: contract.id,
      heroId: "prince",
      success: true,
      xpGained: contract.xp,
      goldGained: contract.gold,
      itemsGained: [contract.itemId],
      duplicateItem: null,
      unlocked: { missionIds: [], chronicleIds: [contract.chronicleId] },
    });
    const state = app.store.getState();
    expect(state.heroes.prince.gold).toBe(goldBefore + contract.gold);
    expect(state.heroes.prince.inventory).toEqual(["epee_steampunk", contract.itemId]);
    expect(state.stats[contract.id]).toEqual({ successes: 1, failures: 0, declines: 0 });

    // Écran Résultat.
    expect(gainedItemView(content, state, "prince", contract.itemId)).toMatchObject({
      name: contract.itemName,
      detail: contract.itemDetail,
      canEquip: true,
      buttonLabel: "Équiper",
    });
    expect(unlockLines(content, result.unlocked)).toEqual([
      { key: `chronicle:${contract.chronicleId}`, kind: "chronicle", text: `Nouvelle chronique${NBSP}: ${contract.place}` },
    ]);

    // Onglet Histoire : seule la fiche de CE lieu s'ajoute ; elle se lit et porte le nom affiché sur le contrat.
    expect(story(app).counter).toBe(`2${NBSP}/${NBSP}7`);
    expect(storyRows(app).filter((row) => row.revealed).map((row) => [row.id, row.isNew])).toEqual([
      ["chr_pays_de_pierre", false],
      [contract.chronicleId, true],
    ]);
    expect(badges(app)).toEqual({ story: STORY_DOT });
    const page = read(app, contract.chronicleId);
    expect(page.title).toBe(contract.place);
    expect(page.title).toBe(missionLocationName(content, contract.id));
    expect(page.paragraphs.length).toBeGreaterThanOrEqual(2);
    expect(badges(app)).toEqual({});

    app = await restart(t, app);
    expect(app.loaded).toMatchObject({ origin: "v2", repairs: [] });
    expect(app.store.getState()).toEqual(state);
    expect(isChronicleRevealed(content, app.store.getState(), contract.chronicleId)).toBe(true);
    expect(badges(app)).toEqual({});
  });

  it("échec ⇒ un tiers de l'XP, ni or, ni objet, ni fiche ; la réussite suivante donne l'objet et la fiche", async () => {
    const t = phone();
    const app = await t.boot();
    read(app, "chr_pays_de_pierre");
    t.dice.value = UNLUCKY;
    const failed = play(t, app, contract.id, "prince");
    expect(failed).toMatchObject({
      success: false,
      xpGained: contract.failureXp,
      goldGained: 0,
      itemsGained: [],
      duplicateItem: null,
      unlocked: { missionIds: [], chronicleIds: [] },
    });
    let state = app.store.getState();
    expect(state.heroes.prince).toMatchObject({ gold: 15, inventory: ["epee_steampunk"] });
    expect(state.stats[contract.id]).toEqual({ successes: 0, failures: 1, declines: 0 });
    expect(isChronicleRevealed(content, state, contract.chronicleId)).toBe(false);
    expect(unlockLines(content, failed.unlocked)).toEqual([]);
    expect(duplicateItemLine(content, failed)).toBeNull();
    expect(heroOwnsReward(content, state, mission, "prince")).toBe(false);
    expect(story(app).counter).toBe(`1${NBSP}/${NBSP}7`);
    expect(badges(app)).toEqual({});
    // Le contrat reste ouvert : il se retente tout de suite.
    expect(missionStatus(content, state, contract.id)).toBe("available");

    t.dice.value = LUCKY;
    const won = play(t, app, contract.id, "prince");
    expect(won).toMatchObject({ success: true, itemsGained: [contract.itemId], unlocked: { chronicleIds: [contract.chronicleId] } });
    state = app.store.getState();
    expect(state.stats[contract.id]).toEqual({ successes: 1, failures: 1, declines: 0 });
    expect(story(app).counter).toBe(`2${NBSP}/${NBSP}7`);
  });

  it("deuxième réussite du même héros ⇒ pas de doublon (« déjà obtenu »), pas de nouvelle fiche ; un autre héros gagne l'objet à son tour", async () => {
    const t = phone();
    const app = await t.boot();
    play(t, app, contract.id, "prince");
    expect(heroOwnsReward(content, app.store.getState(), mission, "prince")).toBe(true);

    const again = play(t, app, contract.id, "prince");
    expect(again).toMatchObject({
      success: true,
      xpGained: contract.xp,
      goldGained: contract.gold,
      itemsGained: [],
      duplicateItem: contract.itemId,
      unlocked: { missionIds: [], chronicleIds: [] },
    });
    expect(duplicateItemLine(content, again)).toBe(`Objet déjà obtenu${NBSP}: ${contract.itemName}.`);
    expect(unlockLines(content, again.unlocked)).toEqual([]);
    expect(app.store.getState().heroes.prince.inventory).toEqual(["epee_steampunk", contract.itemId]);

    // « Objet déjà obtenu » ne concerne que le Prince ; Pierre gagne l'objet à sa première réussite, sans nouvelle fiche.
    expect(Object.keys(content.heroes).filter((heroId) => heroOwnsReward(content, app.store.getState(), mission, heroId))).toEqual(["prince"]);
    const other = play(t, app, contract.id, "pierre");
    expect(other).toMatchObject({ success: true, itemsGained: [contract.itemId], duplicateItem: null, unlocked: { chronicleIds: [] } });
    expect(app.store.getState().heroes.pierre.inventory).toEqual(["marteau_fer", contract.itemId]);
    expect(app.store.getState().stats[contract.id].successes).toBe(3);
    expect(story(app).counter).toBe(`2${NBSP}/${NBSP}7`);
  });
});

describe("Jalon 1 — deux héros sur le même contrat en même temps (règle A7)", () => {
  it("deux réussites en vol : la fiche n'est annoncée qu'à la PREMIÈRE récupérée ; chaque héros a son objet", async () => {
    const t = phone();
    const app = await t.boot();
    const pierre = app.store.launchMission("golems_de_sable", "pierre", null);
    const prince = app.store.launchMission("golems_de_sable", "prince", null);
    if (!pierre.ok || !prince.ok) throw new Error("lancement refusé");
    t.clock.now = T0 + 45_000;
    app.store.tick();
    // Les deux résultats attendent : rien n'est révélé tant qu'aucun n'est récupéré.
    expect(story(app).counter).toBe(`1${NBSP}/${NBSP}7`);

    const first = app.store.collectMission(pierre.instance.id)!;
    expect(first).toMatchObject({ success: true, itemsGained: ["dent_de_golem"], duplicateItem: null });
    // L'autre instance du MÊME contrat, encore à récupérer, ne compte pas comme une réussite déjà acquise.
    expect(unlockLines(content, first.unlocked).map((line) => line.text)).toEqual([`Nouvelle chronique${NBSP}: Les plaines`]);
    expect(story(app).counter).toBe(`2${NBSP}/${NBSP}7`);

    const second = app.store.collectMission(prince.instance.id)!;
    expect(second).toMatchObject({ success: true, itemsGained: ["dent_de_golem"], duplicateItem: null });
    expect(unlockLines(content, second.unlocked)).toEqual([]);
    expect(story(app).counter).toBe(`2${NBSP}/${NBSP}7`);
    expect(app.store.getState().stats.golems_de_sable).toEqual({ successes: 2, failures: 0, declines: 0 });
    expect(checkInvariants(content, app.store.getState())).toEqual([]);
  });

  it("le premier échoue et attend encore, le second réussit : la fiche est annoncée au second, rien au premier", async () => {
    const t = phone();
    const app = await t.boot();
    t.dice.value = UNLUCKY;
    const pierre = app.store.launchMission("ogres_points_eau", "pierre", null);
    t.dice.value = LUCKY;
    t.clock.now = T0 + 10_000;
    const prince = app.store.launchMission("ogres_points_eau", "prince", null);
    if (!pierre.ok || !prince.ok) throw new Error("lancement refusé");
    t.clock.now = T0 + 130_000;
    app.store.tick();

    // Le Prince (réussite) est récupéré d'abord, alors que le résultat de Pierre (échec) attend toujours.
    const won = app.store.collectMission(prince.instance.id)!;
    expect(won).toMatchObject({ success: true, itemsGained: ["relique_du_culte"] });
    expect(unlockLines(content, won.unlocked).map((line) => line.text)).toEqual([`Nouvelle chronique${NBSP}: Le territoire du dragon voleur`]);

    const lost = app.store.collectMission(pierre.instance.id)!;
    expect(lost).toMatchObject({ success: false, itemsGained: [], duplicateItem: null });
    expect(unlockLines(content, lost.unlocked)).toEqual([]);
    expect(heroOwnsReward(content, app.store.getState(), content.missions.ogres_points_eau, "pierre")).toBe(false);
    expect(story(app).counter).toBe(`2${NBSP}/${NBSP}7`);
  });

  it("l'échec est récupéré d'abord : ni fiche ni annonce ; la réussite récupérée ensuite l'annonce", async () => {
    const t = phone();
    const app = await t.boot();
    t.dice.value = UNLUCKY;
    const pierre = app.store.launchMission("assassins_secte", "pierre", null);
    t.dice.value = LUCKY;
    const prince = app.store.launchMission("assassins_secte", "prince", null);
    if (!pierre.ok || !prince.ok) throw new Error("lancement refusé");
    t.clock.now = T0 + 90_000;
    app.store.tick();

    const lost = app.store.collectMission(pierre.instance.id)!;
    expect(lost.success).toBe(false);
    expect(unlockLines(content, lost.unlocked)).toEqual([]);
    expect(isChronicleRevealed(content, app.store.getState(), "lieu_lunasplendida")).toBe(false);

    const won = app.store.collectMission(prince.instance.id)!;
    expect(unlockLines(content, won.unlocked).map((line) => line.text)).toEqual([`Nouvelle chronique${NBSP}: Lunasplendida`]);
    expect(isChronicleRevealed(content, app.store.getState(), "lieu_lunasplendida")).toBe(true);
  });
});

describe("Jalon 1 — les six contrats réussis", () => {
  it("les sept fiches sont révélées, dans l'ordre de l'onglet, et chaque héros garde un seul exemplaire de chaque objet", async () => {
    const t = phone();
    let app = await t.boot();
    const announced: string[] = [];
    for (const [missionId] of CONTRACT_PLACES) {
      const optionId = content.missions[missionId].choice?.options.find((option) => option.decline !== true)?.id ?? null;
      for (const heroId of ["prince", "prince", "chamane"]) {
        const result = play(t, app, missionId, heroId, optionId);
        announced.push(...unlockLines(content, result.unlocked).map((line) => line.text));
      }
    }
    // Chaque fiche n'a été annoncée qu'une fois, à la première réussite de son contrat.
    expect(announced).toEqual(CONTRACT_PLACES.map(([, place]) => `Nouvelle chronique${NBSP}: ${place}`));
    expect(story(app).counter).toBe(`7${NBSP}/${NBSP}7`);
    expect(storyRows(app).map((row) => row.title)).toEqual(["Le pays de Pierre", ...CONTRACT_PLACES.map(([, place]) => place)]);
    expect(storyRows(app).every((row) => row.revealed && row.isNew)).toBe(true);

    const rewards = CONTRACT_PLACES.map(([missionId]) => content.missions[missionId].itemReward!);
    expect(rewards).toEqual(["armure_cuir", "dent_de_golem", "totem_tempete", "poignard_fiole", "fiole_poison", "relique_du_culte"]);
    const state = app.store.getState();
    expect(state.heroes.prince.inventory).toEqual(["epee_steampunk", ...rewards]);
    expect(state.heroes.chamane.inventory).toEqual(["gant_cuivre", ...rewards]);
    expect(state.heroes.pierre.inventory).toEqual(["marteau_fer"]);

    // Tout lire éteint le point ; un redémarrage ne le rallume pas.
    for (const row of storyRows(app)) read(app, row.id);
    expect(badges(app)).toEqual({});
    app = await restart(t, app);
    expect(app.store.getState()).toEqual(state);
    expect(story(app).counter).toBe(`7${NBSP}/${NBSP}7`);
    expect(badges(app)).toEqual({});
  });
});

describe("Jalon 1 — sauvegardes d'AVANT le jalon rechargées avec le nouveau contenu", () => {
  const SAVED_AT = 1_799_000_205_000;
  const RAW_V2 = JSON.stringify(v2Fondations);
  const fondations = (v2Fondations as SaveFile).state as GameState;

  it("v2 des Fondations : chargée sans réparation ni perte ; les fiches des contrats déjà réussis sont lisibles dès l'ouverture", async () => {
    const t = phone({ [SAVE_KEY]: RAW_V2 });
    t.clock.now = SAVED_AT;
    const app = await t.boot();
    expect(app.loaded).toMatchObject({ origin: "v2", repairs: [] });
    expect(app.store.getState()).toEqual(fondations);
    // Rien n'a été réécrit ni mis de côté : la sauvegarde lue n'avait pas besoin d'être réparée.
    expect(t.data.get(SAVE_KEY)).toBe(RAW_V2);
    expect(t.data.has(CORRUPT_BACKUP_KEY)).toBe(false);

    // gnolls réussis 2 fois, troll 1 fois, rituel raté et refusé : 3 fiches sur 7, toutes « Nouveau ».
    expect(story(app).counter).toBe(`3${NBSP}/${NBSP}7`);
    expect(storyRows(app).filter((row) => row.revealed).map((row) => [row.title, row.isNew])).toEqual([
      ["Le pays de Pierre", true],
      ["La route des Messagers", true],
      ["RustaKuchek", true],
    ]);
    expect(isChronicleRevealed(content, app.store.getState(), "lieu_clairiere_en_creux")).toBe(false);
    expect(badges(app)).toEqual({ home: { count: 1, label: `1${NBSP}résultat à récupérer` }, story: STORY_DOT });
    // Les six contrats sont là, les trois nouveaux compris, tous ouverts.
    expect(contractList(content, app.store.getState()).open.map((mission) => mission.id)).toEqual(CONTRACT_PLACES.map(([id]) => id));
  });

  it("v2 des Fondations : la mission en vol donne l'armure ; Pierre, déjà vainqueur des gnolls, la gagne à sa prochaine réussite, une seule fois", async () => {
    const t = phone({ [SAVE_KEY]: RAW_V2 });
    t.clock.now = SAVED_AT;
    let app = await t.boot();
    const gnolls = content.missions.bandits_ravin;

    // Le Prince était « de retour » des gnolls, lancé avant le jalon : il reçoit l'armure ; la fiche était déjà acquise.
    const prince = app.store.collectMission("i5");
    expect(prince).toMatchObject({ success: true, xpGained: 20, goldGained: 5, itemsGained: ["armure_cuir"], unlocked: { missionIds: [], chronicleIds: [] } });
    expect(unlockLines(content, prince!.unlocked)).toEqual([]);

    // Pierre a réussi deux fois les gnolls avant le jalon, sans armure : pas de légende « Objet déjà obtenu » pour lui.
    expect(app.store.getState().stats.bandits_ravin.successes).toBe(3);
    expect(heroOwnsReward(content, app.store.getState(), gnolls, "pierre")).toBe(false);
    t.clock.now = 1_799_000_250_000; // fin de sa mission chez le troll, en cours à la sauvegarde
    app.store.tick();
    expect(app.store.collectMission("i6")).toMatchObject({ success: true, itemsGained: ["totem_tempete"], unlocked: { chronicleIds: [] } });
    expect(play(t, app, "bandits_ravin", "pierre", "nuit")).toMatchObject({ itemsGained: ["armure_cuir"], duplicateItem: null });
    const twice = play(t, app, "bandits_ravin", "pierre", "nuit");
    expect(twice).toMatchObject({ itemsGained: [], duplicateItem: "armure_cuir" });
    expect(duplicateItemLine(content, twice)).toBe(`Objet déjà obtenu${NBSP}: Armure de cuir.`);
    expect(app.store.getState().heroes.pierre.inventory).toEqual(["marteau_fer", "totem_tempete", "armure_cuir"]);

    // Un nouveau contrat sur cette ancienne partie : objet et fiche, comme sur une partie neuve.
    const golems = play(t, app, "golems_de_sable", "chamane");
    expect(golems).toMatchObject({ success: true, itemsGained: ["dent_de_golem"], unlocked: { chronicleIds: ["lieu_plaines"] } });
    expect(story(app).counter).toBe(`4${NBSP}/${NBSP}7`);

    // La partie continuée se réécrit et se relit à l'identique ; rien n'a été mis de côté comme « illisible ».
    const state = app.store.getState();
    app = await restart(t, app);
    expect(app.loaded).toMatchObject({ origin: "v2", repairs: [] });
    expect(app.store.getState()).toEqual(state);
    expect(t.data.has(CORRUPT_BACKUP_KEY)).toBe(false);
    expect(t.data.has(LEGACY_SAVE_KEY_V1)).toBe(false);
  });

  it("v1 du Jalon 0 : migrée, jamais réécrite ; fiches des réussites passées lisibles ; les nouveaux contrats se jouent", async () => {
    const RAW_V1 = JSON.stringify(v1Sample);
    const t = phone({ [LEGACY_SAVE_KEY_V1]: RAW_V1 });
    t.clock.now = 1_798_000_410_000;
    let app = await t.boot();
    expect(app.loaded?.origin).toBe("v1");
    expect(checkInvariants(content, app.store.getState())).toEqual([]);
    expect(app.store.getState().heroes.pierre).toMatchObject({ level: 2, gold: 39, inventory: ["marteau_fer", "totem_tempete"] });
    // gnolls réussis 1 fois, troll 2 fois, rituel raté et refusé.
    expect(storyRows(app).filter((row) => row.revealed).map((row) => row.title)).toEqual(["Le pays de Pierre", "La route des Messagers", "RustaKuchek"]);
    expect(badges(app)).toEqual({ home: { count: 1, label: `1${NBSP}résultat à récupérer` }, story: STORY_DOT });

    // Pierre, libre, part sur un nouveau contrat : objet et fiche.
    const ogres = play(t, app, "ogres_points_eau", "pierre");
    expect(ogres).toMatchObject({ success: true, xpGained: 120, goldGained: 40, itemsGained: ["relique_du_culte"] });
    expect(unlockLines(content, ogres.unlocked).map((line) => line.text)).toEqual([`Nouvelle chronique${NBSP}: Le territoire du dragon voleur`]);
    expect(app.store.getState().heroes.pierre).toMatchObject({ gold: 79, inventory: ["marteau_fer", "totem_tempete", "relique_du_culte"] });

    const state = app.store.getState();
    app = await restart(t, app);
    expect(app.loaded).toMatchObject({ origin: "v2", repairs: [] });
    expect(app.store.getState()).toEqual(state);
    // L'ancienne sauvegarde est intacte ; les préférences n'ont été écrites que si une fiche a été lue.
    expect(t.data.get(LEGACY_SAVE_KEY_V1)).toBe(RAW_V1);
    expect(t.data.has(PREFS_KEY)).toBe(false);
  });
});
