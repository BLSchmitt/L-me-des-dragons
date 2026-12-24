// Aides pures des écrans : testées sur le contenu d'essai du moteur (verrous, arc, niveaux), sur le
// contenu d'essai des écrans du Jalon 1 (chroniques, lieux, objets : ./__fixtures__/storyContent) et,
// pour quelques libellés gelés du Jalon 0, sur le contenu réel. Aucun import de React Native.
import appConfig from "../../app.json";
import { content as realContent } from "../data";
import { FIXTURE } from "../game/__fixtures__/content";
import {
  CHRONICLE_CATEGORIES,
  EQUIPMENT_SLOTS,
  checkStart,
  collectMission,
  diffUnlocks,
  equipItem,
  estimateChance,
  launchOptions,
  missionStatus,
  newGame,
  startMission,
  tickMissions,
  unlockSnapshot,
  validateContent,
} from "../game/engine";
import { GameContent, GameState, MissionInstance, MissionResult } from "../game/types";
import { STORY_FIXTURE } from "./__fixtures__/storyContent";
import {
  CHRONICLE_CATEGORY_LABELS,
  GAME_TITLE,
  HEROES_SUBTITLE,
  ITEM_ALREADY_OWNED_NOTE,
  ITEM_ONCE_NOTE,
  LOCKED_CHRONICLE_TITLE,
  NEW_BADGE_LABEL,
  SLOT_LABELS,
  START_ERROR_TEXT,
  STORY_EMPTY_TEXT,
  STORY_TAB_NEW_LABEL,
  allowedHeroes,
  bestChance,
  chronicleExcerpt,
  chronicleHintLine,
  chronicleList,
  contractList,
  contractSpokenLabel,
  countLabel,
  describeLock,
  duplicateItemLine,
  gainedItemView,
  hasItemReward,
  hasUnreadChronicle,
  heroLabel,
  heroReserve,
  instanceRemainingMs,
  launchSummary,
  launchToast,
  lockReason,
  lockedContractSpokenLabel,
  missionLocationName,
  missionOverline,
  notificationStatusText,
  optionHint,
  permissionToast,
  piecesLabel,
  readerView,
  readyToast,
  resultOffersRetry,
  resultsLabel,
  rewardAlreadyOwned,
  spokenGold,
  spokenLocation,
  spokenRewards,
  storySubtitle,
  tabBadges,
  unlockLines,
  woundedLine,
  xpRatio,
} from "./shared";

const NBSP = "\u00A0";

function withSuccess(state: GameState, missionId: string, successes = 1): GameState {
  return { ...state, stats: { ...state.stats, [missionId]: { successes, failures: 0, declines: 0 } } };
}

describe("libellés", () => {
  it("le nom affiché est celui d'app.json", () => {
    expect(GAME_TITLE).toBe("L'Âme des Dragons");
    expect(appConfig.expo.name).toBe(GAME_TITLE);
  });

  it("sous-titre de l'onglet Héros : « leur » renvoie à un pluriel", () => {
    expect(HEROES_SUBTITLE).toBe("Gère tes héros et leur équipement");
  });

  it("sous-titre de l'onglet Histoire : des chapitres seulement s'il y a un récit", () => {
    expect(FIXTURE.arcs.length).toBeGreaterThan(0);
    expect(storySubtitle(FIXTURE)).toBe("Le livre, chapitre après chapitre");
    expect(storySubtitle({ ...FIXTURE, arcs: [] })).toBe("Le livre, fiche après fiche");
    expect(storySubtitle({ ...FIXTURE, arcs: [] })).not.toMatch(/chapitre/i);
    // Contenu réel, depuis le Jalon 2 : l'arc de Pierre.
    expect(realContent.arcs.map((arc) => arc.id)).toEqual(["arc_pierre"]);
    expect(storySubtitle(realContent)).toBe("Le livre, chapitre après chapitre");
  });

  it("chaque emplacement et chaque catégorie de chronique a son libellé", () => {
    expect(Object.keys(SLOT_LABELS).sort()).toEqual([...EQUIPMENT_SLOTS].sort());
    expect(SLOT_LABELS).toEqual({ weapon: "Arme", armor: "Armure", trinket: "Bijou" });
    expect(Object.keys(CHRONICLE_CATEGORY_LABELS).sort()).toEqual([...CHRONICLE_CATEGORIES].sort());
  });

  it("pièces : le pluriel commence à deux, espace insécable entre le nombre et le nom", () => {
    expect(piecesLabel(0)).toBe(`0${NBSP}pièce`);
    expect(piecesLabel(1)).toBe(`1${NBSP}pièce`);
    expect(piecesLabel(2)).toBe(`2${NBSP}pièces`);
    expect(spokenGold(5)).toBe(`5${NBSP}pièces d'or`);
    expect(spokenGold(1)).toBe(`1${NBSP}pièce d'or`);
  });
});

describe("instanceRemainingMs", () => {
  const instance: MissionInstance = {
    id: "i1",
    missionId: "c_simple",
    heroId: "h_a",
    heroIds: ["h_a"],
    troopIds: [],
    consumableIds: [],
    optionId: null,
    startTime: 1_000,
    endTime: 11_000,
    status: "in_progress",
    willSucceed: true,
  };

  it("décompte entre le début et la fin", () => {
    expect(instanceRemainingMs(instance, 1_000)).toBe(10_000);
    expect(instanceRemainingMs(instance, 6_500)).toBe(4_500);
    expect(instanceRemainingMs(instance, 11_000)).toBe(0);
  });

  it("jamais négatif, jamais supérieur à la durée de l'instance (horloge reculée)", () => {
    expect(instanceRemainingMs(instance, 99_000)).toBe(0);
    expect(instanceRemainingMs(instance, -50_000)).toBe(10_000);
    expect(instanceRemainingMs({ ...instance, endTime: 500 }, 0)).toBe(0); // fin avant le début : rien à attendre
  });
});

describe("xpRatio", () => {
  it("part de l'XP requise par les règles du contenu, bornée entre 0 et 1", () => {
    // contenu d'essai : 50 XP × niveau
    expect(xpRatio(FIXTURE, 1, 0)).toBe(0);
    expect(xpRatio(FIXTURE, 1, 25)).toBe(0.5);
    expect(xpRatio(FIXTURE, 2, 25)).toBe(0.25);
    expect(xpRatio(FIXTURE, 1, 999)).toBe(1);
    expect(xpRatio(FIXTURE, 1, -5)).toBe(0);
    // contenu réel : 100 XP × niveau
    expect(xpRatio(realContent, 1, 20)).toBe(0.2);
  });

  it("pleine au niveau maximum", () => {
    expect(xpRatio(FIXTURE, FIXTURE.rules.maxLevel, 0)).toBe(1);
  });
});

describe("missionOverline", () => {
  it("contrat, mission inconnue", () => {
    expect(missionOverline(FIXTURE, "c_simple")).toBe("Contrat");
    expect(missionOverline(FIXTURE, "inconnue")).toBe("Contrat");
    for (const mission of Object.values(realContent.missions)) {
      if (mission.kind === "contrat") expect(missionOverline(realContent, mission.id)).toBe("Contrat");
      else expect(missionOverline(realContent, mission.id)).toMatch(/^Pierre · Chapitre\u00A0[1-7]$/);
    }
  });

  it("mission d'histoire : héros de l'arc et rang du chapitre", () => {
    expect(missionOverline(FIXTURE, "h1")).toBe(`Héros A · Chapitre${NBSP}1`);
    expect(missionOverline(FIXTURE, "h3")).toBe(`Héros A · Chapitre${NBSP}3`);
  });

  it("mission d'histoire hors de tout arc", () => {
    const orphan = { ...FIXTURE, arcs: [] };
    expect(missionOverline(orphan, "h1")).toBe("Histoire");
  });
});

describe("describeLock", () => {
  const fresh = newGame(FIXTURE);

  it("null quand la mission n'a pas de condition, ou que sa condition est remplie", () => {
    expect(describeLock(FIXTURE, fresh, FIXTURE.missions.c_simple)).toBeNull();
    expect(describeLock(FIXTURE, fresh, FIXTURE.missions.h1)).toBeNull();
    expect(describeLock(FIXTURE, withSuccess(fresh, "h1"), FIXTURE.missions.c_simple)).toBeNull();
  });

  it("contenu réel, partie neuve : six contrats et le premier chapitre sont ouverts ; tout le reste dit son verrou en clair", () => {
    const state = newGame(realContent);
    const open = Object.values(realContent.missions).filter((mission) => missionStatus(realContent, state, mission.id) === "available");
    expect(open).toHaveLength(7);
    for (const mission of Object.values(realContent.missions)) {
      const lock = describeLock(realContent, state, mission);
      if (open.includes(mission)) expect(lock).toBeNull();
      else expect(lock).toMatch(/^Pour (continuer|débloquer)\u00A0: réussir «\u00A0.+\u00A0»\.$/);
    }
    expect(describeLock(realContent, state, realContent.missions.mille_autels)).toBe(`Pour débloquer${NBSP}: réussir «${NBSP}L'autel de RustaKuchek${NBSP}».`);
  });

  it("chapitre : l'étape précédente de l'arc, citée par son nom", () => {
    expect(describeLock(FIXTURE, fresh, FIXTURE.missions.h2)).toBe(`Pour continuer${NBSP}: réussir «${NBSP}Étape 1${NBSP}».`);
  });

  it("chapitre : étape précédente réussie, il reste la condition propre à la mission (niveau du héros)", () => {
    const state = withSuccess(fresh, "h1");
    expect(describeLock(FIXTURE, state, FIXTURE.missions.h2)).toBe(`Pour continuer${NBSP}: amener Héros A au niveau${NBSP}2.`);
    const leveled: GameState = { ...state, heroes: { ...state.heroes, h_a: { ...state.heroes.h_a, level: 2 } } };
    expect(describeLock(FIXTURE, leveled, FIXTURE.missions.h2)).toBeNull();
  });

  it("contrat verrouillé par un drapeau : formule générale, sans éventer la condition", () => {
    expect(describeLock(FIXTURE, fresh, FIXTURE.missions.c_drapeau)).toBe(`Pour débloquer${NBSP}: avancer dans l'histoire.`);
    const flagged: GameState = { ...fresh, flags: { voie: "b" } };
    expect(describeLock(FIXTURE, flagged, FIXTURE.missions.c_drapeau)).toBeNull();
  });

  it("nombre de réussites exigé, nom du héros en milieu de phrase, branche « any »", () => {
    const times = { ...FIXTURE.missions.c_simple, requires: { type: "missionSucceeded" as const, missionId: "c_objet", atLeast: 3 } };
    expect(describeLock(FIXTURE, fresh, times)).toBe(`Pour débloquer${NBSP}: réussir 3${NBSP}fois «${NBSP}Contrat à objet${NBSP}».`);
    expect(describeLock(FIXTURE, withSuccess(fresh, "c_objet", 3), times)).toBeNull();

    const level = { ...FIXTURE.missions.c_simple, requires: { type: "heroLevel" as const, heroId: "h_c", atLeast: 4 } };
    expect(describeLock(FIXTURE, fresh, level)).toBe(`Pour débloquer${NBSP}: amener le Héros C au niveau${NBSP}4.`);

    const either = {
      ...FIXTURE.missions.c_simple,
      requires: {
        type: "any" as const,
        of: [
          { type: "missionSucceeded" as const, missionId: "c_objet" },
          { type: "missionSucceeded" as const, missionId: "c_choix" },
        ],
      },
    };
    expect(describeLock(FIXTURE, fresh, either)).toBe(`Pour débloquer${NBSP}: réussir «${NBSP}Contrat à objet${NBSP}».`);
    expect(describeLock(FIXTURE, withSuccess(fresh, "c_choix"), either)).toBeNull();
  });

  it("condition qui cite une mission ou un héros inconnu : formule générale, jamais d'exception", () => {
    const ghost = { ...FIXTURE.missions.c_simple, requires: { type: "missionSucceeded" as const, missionId: "fantome" } };
    expect(describeLock(FIXTURE, fresh, ghost)).toBe(`Pour débloquer${NBSP}: avancer dans l'histoire.`);
  });
});

// ---------------------------------------------------------------------------------------------------
// Décisions et textes des écrans (extraits des composants pour être exécutés sous node)
// ---------------------------------------------------------------------------------------------------

const T0 = 1_800_000_000_000;

/** Lance une mission du contenu d'essai (issue réussie : hasard à 0) et rend l'état. */
function launched(state: GameState, missionId: string, heroId: string, optionId: string | null, now = T0): GameState {
  const started = startMission(FIXTURE, state, missionId, heroId, optionId, now, () => 0);
  if (!started.ok) throw new Error(`lancement refusé : ${started.error}`);
  return started.state;
}

describe("optionHint — indice d'une approche", () => {
  it("modificateur négatif : « Plus sûr » ; positif : « Plus risqué » ; nul ou absent : rien", () => {
    const base = { id: "o", label: "Option" };
    expect(optionHint({ ...base, difficultyModifier: -6 })).toEqual({ hint: "Plus sûr", tone: "safer" });
    expect(optionHint({ ...base, difficultyModifier: 8 })).toEqual({ hint: "Plus risqué", tone: "riskier" });
    expect(optionHint({ ...base, difficultyModifier: 0 })).toEqual({ tone: "neutral" });
    expect(optionHint(base)).toEqual({ tone: "neutral" });
  });

  it("parcours de test officiel : « Attaquer de nuit » est l'approche la plus sûre, l'attaque de front la plus risquée", () => {
    const hints = launchOptions(realContent.missions.bandits_ravin).map((option) => [option.id, optionHint(option).hint]);
    expect(hints).toEqual([
      ["front", "Plus risqué"],
      ["nuit", "Plus sûr"],
    ]);
  });
});

describe("launchSummary — pied du détail d'une mission", () => {
  const fresh = newGame(FIXTURE);
  const simple = FIXTURE.missions.c_simple;
  const choix = FIXTURE.missions.c_choix;

  it("le bouton est actif si et seulement si le moteur accepte le lancement (toutes missions, tous héros, toutes options)", () => {
    const states = [fresh, launched(fresh, "c_simple", "h_a", null), launched(fresh, "h1", "h_a", null)];
    for (const state of states) {
      for (const mission of Object.values(FIXTURE.missions)) {
        const optionIds = [null, ...launchOptions(mission).map((option) => option.id)];
        for (const heroId of [null, ...Object.keys(FIXTURE.heroes)]) {
          for (const optionId of optionIds) {
            const { summary, canLaunch } = launchSummary(FIXTURE, state, mission, heroId, optionId, T0);
            const accepted = heroId !== null && checkStart(FIXTURE, state, mission.id, heroId, optionId, T0) === null;
            expect([mission.id, heroId, optionId, canLaunch]).toEqual([mission.id, heroId, optionId, accepted]);
            expect(summary.length).toBeGreaterThan(0); // une raison est toujours écrite
          }
        }
      }
    }
  });

  it("guide le joueur : approche et héros, puis approche, puis héros", () => {
    expect(launchSummary(FIXTURE, fresh, choix, null, null, T0)).toEqual({ summary: "Choisis une approche et un héros.", canLaunch: false });
    expect(launchSummary(FIXTURE, fresh, choix, "h_a", null, T0)).toEqual({ summary: "Choisis une approche.", canLaunch: false });
    expect(launchSummary(FIXTURE, fresh, choix, null, "doux", T0)).toEqual({ summary: "Choisis un héros.", canLaunch: false });
    expect(launchSummary(FIXTURE, fresh, simple, null, null, T0)).toEqual({ summary: "Choisis un héros.", canLaunch: false });
  });

  it("prêt à lancer : héros, chance et durée du retour", () => {
    // contenu d'essai : Héros A (puissance 14) contre la difficulté 10 ; 10 s
    const ready = launchSummary(FIXTURE, fresh, simple, "h_a", null, T0);
    expect(ready.canLaunch).toBe(true);
    expect(ready.summary).toMatch(new RegExp(`^Héros A · \\d+${NBSP}% de réussite · retour dans 10${NBSP}s$`));
  });

  it("héros occupé, mission en vol, mission prête, mission verrouillée, mission close", () => {
    const busy = launched(fresh, "c_simple", "h_a", null);
    expect(launchSummary(FIXTURE, busy, FIXTURE.missions.c_objet, "h_a", null, T0)).toEqual({
      summary: "Héros A est déjà en mission.",
      canLaunch: false,
    });
    // Chapitre en vol (héros imposé) : « est en route », puis « est de retour » une fois prête.
    const flying = launched(fresh, "h1", "h_a", null);
    expect(launchSummary(FIXTURE, flying, FIXTURE.missions.h1, "h_a", null, T0)).toEqual({ summary: "Héros A est en route.", canLaunch: false });
    const back = tickMissions(flying, T0 + 10_000);
    expect(launchSummary(FIXTURE, back, FIXTURE.missions.h1, "h_a", null, T0)).toEqual({ summary: "Héros A est de retour.", canLaunch: false });
    // Chapitre verrouillé : la condition est écrite en clair.
    expect(launchSummary(FIXTURE, fresh, FIXTURE.missions.h2, "h_a", null, T0)).toEqual({
      summary: `Pour continuer${NBSP}: réussir «${NBSP}Étape 1${NBSP}».`,
      canLaunch: false,
    });
    // Chapitre réussi : terminé.
    const done = collectMission(FIXTURE, back, "i1", T0 + 10_000).state;
    expect(launchSummary(FIXTURE, done, FIXTURE.missions.h1, "h_a", null, T0)).toEqual({ summary: START_ERROR_TEXT.done, canLaunch: false });
  });

  it("tous les héros autorisés occupés : un seul (chapitre) ou tous (contrat)", () => {
    const one = launched(fresh, "c_simple", "h_a", null);
    expect(launchSummary(FIXTURE, one, FIXTURE.missions.h1, "h_a", null, T0).summary).toBe("Héros A est déjà en mission.");
    const all = launched(launched(launched(fresh, "c_simple", "h_a", null), "c_objet", "h_b", null), "c_choix", "h_c", "doux");
    expect(launchSummary(FIXTURE, all, FIXTURE.missions.c_drapeau, null, null, T0).canLaunch).toBe(false);
    const flagged: GameState = { ...all, flags: { voie: "b" } };
    expect(launchSummary(FIXTURE, flagged, FIXTURE.missions.c_drapeau, null, null, T0)).toEqual({
      summary: "Tous tes héros sont en mission.",
      canLaunch: false,
    });
  });

  it("héros blessé : la phrase le dit, le bouton s'éteint, et il repart dès qu'il a récupéré", () => {
    // contenu d'essai : seuil 40 %, récupération de 50 % par minute ; Héros A a 20 points de vie.
    const hurt = (heroIds: string[]): GameState => ({
      ...fresh,
      heroes: Object.fromEntries(Object.entries(fresh.heroes).map(([id, hero]) => [id, heroIds.includes(id) ? { ...hero, hp: 2, hpAt: T0 } : hero])),
    });
    expect(woundedLine(FIXTURE, "h_a")).toBe("Héros A a besoin de repos avant de repartir.");
    const one = hurt(["h_a"]);
    expect(launchSummary(FIXTURE, one, simple, "h_a", null, T0)).toEqual({ summary: woundedLine(FIXTURE, "h_a"), canLaunch: false });
    expect(launchSummary(FIXTURE, one, simple, "h_b", null, T0).canLaunch).toBe(true); // les autres peuvent partir
    // 2 + 6 points = 8, soit 40 % de 20 : le repos dure 36 s, pas une de plus.
    expect(launchSummary(FIXTURE, one, simple, "h_a", null, T0 + 35_999).canLaunch).toBe(false);
    expect(launchSummary(FIXTURE, one, simple, "h_a", null, T0 + 36_000).canLaunch).toBe(true);
    // Chapitre réservé au héros blessé, puis toute l'équipe blessée : dit avant même de choisir.
    expect(launchSummary(FIXTURE, one, FIXTURE.missions.h1, null, null, T0)).toEqual({ summary: woundedLine(FIXTURE, "h_a"), canLaunch: false });
    expect(launchSummary(FIXTURE, hurt(["h_a", "h_b", "h_c"]), simple, null, null, T0)).toEqual({
      summary: "Tes héros ont besoin de repos avant de repartir.",
      canLaunch: false,
    });
  });

  it("allowedHeroes : le héros imposé seul, sinon tous, dans l'ordre des données", () => {
    expect(allowedHeroes(FIXTURE, fresh, FIXTURE.missions.h1)).toEqual(["h_a"]);
    expect(allowedHeroes(FIXTURE, fresh, simple)).toEqual(["h_a", "h_b", "h_c"]);
    const { h_b: _absent, ...others } = fresh.heroes;
    expect(allowedHeroes(FIXTURE, { ...fresh, heroes: others }, simple)).toEqual(["h_a", "h_c"]);
  });

  it("chaque raison de refus du moteur a un texte, en français, terminé par un point", () => {
    for (const text of Object.values(START_ERROR_TEXT)) expect(text).toMatch(/^[A-ZÀ-Ý].*\.$/);
  });
});

describe("toasts", () => {
  it("lancement : « Mission lancée — {héros} · retour dans {durée} » (parcours de test officiel : Pierre, 30 s)", () => {
    expect(launchToast(realContent, "pierre", realContent.missions.bandits_ravin)).toBe(
      `Mission lancée — Pierre · retour dans 30${NBSP}s`,
    );
    expect(launchToast(FIXTURE, "h_c", FIXTURE.missions.c_choix)).toBe(`Mission lancée — Le Héros C · retour dans 20${NBSP}s`);
    expect(launchToast(FIXTURE, "inconnu", FIXTURE.missions.c_simple)).toBe(`Mission lancée — Ce héros · retour dans 10${NBSP}s`);
    expect(heroLabel(FIXTURE, "h_a")).toBe("Héros A");
  });

  it("fin de mission, jeu ouvert : « {héros} est de retour · {Mission} », ou le nombre de héros", () => {
    const one = launched(newGame(FIXTURE), "c_simple", "h_a", null);
    const two = launched(one, "c_objet", "h_b", null);
    expect(readyToast(FIXTURE, one.missions)).toBe("Héros A est de retour · Contrat simple");
    expect(readyToast(FIXTURE, two.missions)).toBe(`2${NBSP}héros sont de retour.`);
    expect(readyToast(FIXTURE, [{ ...one.missions[0], heroId: "disparu" }])).toBe("Un héros est de retour.");
    expect(readyToast(FIXTURE, [])).toBe("Un héros est de retour.");
    // Une équipe : c'est le chef qui est nommé ; avec d'autres retours, on compte tous les héros.
    const team = startMission(FIXTURE, newGame(FIXTURE), "c_equipe", { heroIds: ["h_c", "h_a"] }, null, T0, () => 0);
    if (!team.ok) throw new Error(team.error);
    expect(readyToast(FIXTURE, team.state.missions)).toBe("Le Héros C et son équipe sont de retour · Contrat d'équipe");
    expect(readyToast(FIXTURE, launched(team.state, "c_simple", "h_b", null).missions)).toBe(`3${NBSP}héros sont de retour.`);
    const real = startMission(realContent, newGame(realContent), "bandits_ravin", "pierre", "nuit", T0, () => 0);
    expect(real.ok && readyToast(realContent, real.state.missions)).toBe("Pierre est de retour · Le camp des gnolls");
  });

  it("permission : un texte par réponse", () => {
    expect(permissionToast("granted")).toBe("Notifications activées.");
    expect(permissionToast("denied")).toBe("Notifications désactivées. Tu peux changer d'avis dans Réglages.");
  });
});

describe("notificationStatusText — carte « Notifications » des Réglages", () => {
  it("pas encore demandée : « Pas encore activées », bouton d'activation", () => {
    expect(notificationStatusText({ status: "undetermined", canAskAgain: true })).toEqual({
      title: "Pas encore activées",
      text: "Active-les pour être prévenu quand un héros est de retour.",
      canAsk: true,
      settingsOnly: false,
    });
  });

  it("refusée : redemandable, ou seulement par les réglages du téléphone", () => {
    expect(notificationStatusText({ status: "denied", canAskAgain: true })).toMatchObject({
      title: "Désactivées",
      canAsk: true,
      settingsOnly: false,
    });
    expect(notificationStatusText({ status: "denied", canAskAgain: false })).toMatchObject({
      title: "Désactivées",
      text: "Pour les activer, passe par les réglages du téléphone.",
      canAsk: false,
      settingsOnly: true,
    });
  });

  it("accordée ou pas encore lue : rien à demander", () => {
    expect(notificationStatusText({ status: "granted", canAskAgain: true })).toMatchObject({ title: "Activées", canAsk: false, settingsOnly: false });
    expect(notificationStatusText({ status: "unknown", canAskAgain: true })).toMatchObject({ title: "Vérification…", canAsk: false, settingsOnly: false });
  });
});

describe("resultOffersRetry — pied de l'écran Résultat", () => {
  /** Lance, termine et collecte une mission avec un hasard donné (1 = échec, 0 = réussite). */
  function played(missionId: string, heroId: string, optionId: string | null, rng: number): { state: GameState; result: MissionResult } {
    const started = startMission(FIXTURE, newGame(FIXTURE), missionId, heroId, optionId, T0, () => rng);
    if (!started.ok) throw new Error(started.error);
    const end = started.instance.endTime;
    const collected = collectMission(FIXTURE, tickMissions(started.state, end), started.instance.id, end);
    if (collected.result === null) throw new Error("collecte refusée");
    return { state: collected.state, result: collected.result };
  }

  it("contrat échoué : « Continuer » seul (pas de second bouton), même s'il est de nouveau lançable", () => {
    const failed = played("c_simple", "h_a", null, 0.999);
    expect(failed.result.success).toBe(false);
    expect(missionStatus(FIXTURE, failed.state, "c_simple")).toBe("available");
    expect(resultOffersRetry(FIXTURE, failed.state, failed.result)).toBe(false);
  });

  it("chapitre échoué et de nouveau lançable : « Réessayer » / « Plus tard »", () => {
    const failed = played("h1", "h_a", null, 0.999);
    expect(failed.result.success).toBe(false);
    expect(resultOffersRetry(FIXTURE, failed.state, failed.result)).toBe(true);
    // Relancé entre-temps (plus « available ») : seulement « Continuer ».
    const relaunched = launched(failed.state, "h1", "h_a", null, T0 + 60_000);
    expect(resultOffersRetry(FIXTURE, relaunched, failed.result)).toBe(false);
  });

  it("réussite (contrat ou chapitre), mission inconnue : « Continuer » seul", () => {
    const contract = played("c_simple", "h_a", null, 0);
    expect(contract.result.success).toBe(true);
    expect(resultOffersRetry(FIXTURE, contract.state, contract.result)).toBe(false);
    const chapter = played("h1", "h_a", null, 0);
    expect(resultOffersRetry(FIXTURE, chapter.state, chapter.result)).toBe(false);
    const failed = played("h1", "h_a", null, 0.999);
    expect(resultOffersRetry(FIXTURE, failed.state, { ...failed.result, missionId: "disparue" })).toBe(false);
  });
});

// ===================================================================================================
// Jalon 1 — Histoire (chroniques), lieux et objets des contrats, section « Débloqué »
// Contenu d'essai LOCAL (./__fixtures__/storyContent) : aucune attente ne dépend du contenu réel.
// ===================================================================================================

const S = STORY_FIXTURE;

/** Joue une mission du contenu d'essai des écrans jusqu'à la collecte (hasard 0 = réussite, 0,999 = échec). */
function playStory(
  state: GameState,
  missionId: string,
  heroId: string,
  optionId: string | null,
  rng: number,
  now = T0,
): { before: GameState; state: GameState; result: MissionResult } {
  const started = startMission(S, state, missionId, heroId, optionId, now, () => rng);
  if (!started.ok) throw new Error(`lancement refusé : ${started.error}`);
  const end = started.instance.endTime;
  const ready = tickMissions(started.state, end);
  const collected = collectMission(S, ready, started.instance.id, end);
  if (collected.result === null) throw new Error("collecte refusée");
  return { before: ready, state: collected.state, result: collected.result };
}

describe("contenu d'essai des écrans", () => {
  it("est un contenu valide pour le moteur", () => {
    expect(validateContent(S)).toEqual([]);
  });

  it("couvre les cas du Jalon 1 : six contrats, le premier sans verrou, un verrouillé, un sans lieu, deux à objet", () => {
    const contracts = Object.values(S.missions);
    expect(contracts.map((m) => m.id)).toEqual(["c_premier", "c_plaine", "c_verrou", "c_tour", "c_gue", "c_sans_lieu"]);
    expect(contracts.filter((m) => m.locationId === undefined).map((m) => m.id)).toEqual(["c_sans_lieu"]);
    expect(contracts.filter((m) => m.itemReward !== undefined).map((m) => m.id)).toEqual(["c_plaine", "c_tour"]);
    expect(contracts.filter((m) => m.requires !== undefined).map((m) => m.id)).toEqual(["c_verrou"]);
  });
});

describe("chronicleList — bloc « Chroniques » de l'onglet Histoire", () => {
  const fresh = newGame(S);

  it("compteur général « n / total », insécable, et sa version lue", () => {
    const list = chronicleList(S, fresh, []);
    expect([list.revealedCount, list.total]).toEqual([2, 6]);
    expect(list.counter).toBe(`2${NBSP}/${NBSP}6`);
    expect(list.spokenCounter).toBe("Chroniques, 2 sur 6");
    expect(countLabel(0, 7)).toBe(`0${NBSP}/${NBSP}7`);
  });

  it("un groupe par catégorie dans l'ordre du moteur ; une catégorie sans chronique est masquée", () => {
    const list = chronicleList(S, fresh, []);
    expect(list.groups.map((group) => group.category)).toEqual(["lieu", "personnage", "magie"]); // pas de « culte »
    expect(list.groups.map((group) => group.heading)).toEqual([
      `Lieux · 1${NBSP}/${NBSP}4`,
      `Personnages et créatures · 1${NBSP}/${NBSP}1`,
      `Magie et dragons · 0${NBSP}/${NBSP}1`,
    ]);
    expect(list.groups.map((group) => group.spokenHeading)).toEqual([
      "Lieux, 1 sur 4",
      "Personnages et créatures, 1 sur 1",
      "Magie et dragons, 0 sur 1",
    ]);
    expect(list.groups.map((group) => [group.revealedCount, group.total])).toEqual([[1, 4], [1, 1], [0, 1]]);
  });

  it("lignes révélées d'abord (même déclarées après une verrouillée), puis verrouillées dans l'ordre des données", () => {
    const places = chronicleList(S, fresh, []).groups[0];
    expect(Object.keys(S.chronicles).slice(0, 2)).toEqual(["lieu_plaine", "lieu_depart"]); // la verrouillée est déclarée avant
    expect(places.rows.map((row) => [row.id, row.revealed])).toEqual([
      ["lieu_depart", true],
      ["lieu_plaine", false],
      ["lieu_tour", false],
      ["lieu_gue", false],
    ]);
  });

  it("ligne révélée : titre, première ligne du texte, pastille « Nouveau » tant qu'elle n'a pas été ouverte", () => {
    const row = chronicleList(S, fresh, []).groups[0].rows[0];
    expect(row).toEqual({
      id: "lieu_depart",
      revealed: true,
      title: "Le lieu de départ",
      detail: "Premier paragraphe du lieu de départ.",
      isNew: true,
      spoken: "Le lieu de départ, nouveau",
    });
    const seen = chronicleList(S, fresh, ["lieu_depart"]).groups[0].rows[0];
    expect([seen.isNew, seen.spoken]).toEqual([false, "Le lieu de départ"]);
    // l'autre chronique visible n'est pas concernée ; un identifiant inconnu des préférences est sans effet
    expect(chronicleList(S, fresh, ["lieu_depart", "disparue"]).groups[1].rows[0].isNew).toBe(true);
    expect(NEW_BADGE_LABEL).toBe("Nouveau");
  });

  it("ligne verrouillée : « ??? » et « Indice : … », jamais le titre ni le texte, jamais « Nouveau »", () => {
    const list = chronicleList(S, fresh, []);
    const locked = list.groups.flatMap((group) => group.rows).filter((row) => !row.revealed);
    expect(locked.map((row) => row.id)).toEqual(["lieu_plaine", "lieu_tour", "lieu_gue", "magie_secret"]);
    expect(locked[0]).toEqual({
      id: "lieu_plaine",
      revealed: false,
      title: "???",
      detail: `Indice${NBSP}: Réussis «${NBSP}Le contrat des plaines${NBSP}».`,
      isNew: false,
      spoken: `Chronique verrouillée. Indice${NBSP}: Réussis «${NBSP}Le contrat des plaines${NBSP}».`,
    });
    expect(LOCKED_CHRONICLE_TITLE).toBe("???");
    for (const row of locked) {
      const chronicle = S.chronicles[row.id];
      expect(row.title).toBe("???");
      expect(row.isNew).toBe(false);
      const shown = JSON.stringify({ ...row, id: "" });
      expect(shown).not.toContain(chronicle.title);
      expect(shown).not.toContain(chronicle.text.slice(0, 12));
    }
  });

  it("chronique verrouillée sans indice : « ??? » seul", () => {
    const row = chronicleList(S, fresh, []).groups[0].rows[3];
    expect(row).toMatchObject({ id: "lieu_gue", title: "???", isNew: false, spoken: "Chronique verrouillée." });
    expect(row.detail).toBeUndefined();
    expect(chronicleHintLine(S.chronicles.lieu_gue)).toBeUndefined();
    expect(chronicleHintLine({ ...S.chronicles.lieu_gue, hint: "   " })).toBeUndefined();
    expect(chronicleHintLine(S.chronicles.lieu_tour)).toBe(`Indice${NBSP}: Réussis «${NBSP}Le contrat de la tour${NBSP}».`);
  });

  it("première ligne : le premier paragraphe ; rien si le texte est vide", () => {
    expect(chronicleExcerpt(S.chronicles.lieu_plaine)).toBe("La plaine s'étend à perte de vue.");
    expect(chronicleExcerpt({ ...S.chronicles.lieu_plaine, text: "\n\n  " })).toBeUndefined();
  });

  it("une réussite révèle la fiche du lieu : elle passe en tête, « Nouveau », et les compteurs montent", () => {
    const won = playStory(fresh, "c_plaine", "h_a", null, 0).state;
    const list = chronicleList(S, won, ["lieu_depart"]);
    expect(list.counter).toBe(`3${NBSP}/${NBSP}6`);
    const places = list.groups[0];
    expect(places.heading).toBe(`Lieux · 2${NBSP}/${NBSP}4`);
    // révélées dans l'ordre des données (la plaine est déclarée avant le lieu de départ), puis verrouillées
    expect(places.rows.map((row) => [row.id, row.revealed, row.isNew])).toEqual([
      ["lieu_plaine", true, true],
      ["lieu_depart", true, false],
      ["lieu_tour", false, false],
      ["lieu_gue", false, false],
    ]);
    expect(places.rows[0]).toMatchObject({ title: "La plaine d'essai", detail: "La plaine s'étend à perte de vue.", spoken: "La plaine d'essai, nouveau" });
  });

  it("un échec ne révèle rien", () => {
    const lost = playStory(fresh, "c_plaine", "h_a", null, 0.999);
    expect(lost.result.success).toBe(false);
    expect(chronicleList(S, lost.state, []).counter).toBe(`2${NBSP}/${NBSP}6`);
  });

  it("contenu sans chronique : aucun groupe (état vide) ; aucune chronique révélée : la phrase d'attente", () => {
    const none: GameContent = { ...S, chronicles: {}, missions: { c_sans_lieu: S.missions.c_sans_lieu } };
    expect(chronicleList(none, newGame(none), [])).toEqual({ revealedCount: 0, total: 0, counter: `0${NBSP}/${NBSP}0`, spokenCounter: "Chroniques, 0 sur 0", groups: [] });
    const { lieu_depart: _a, perso_guide: _b, ...lockedOnly } = S.chronicles;
    const allLocked: GameContent = { ...S, chronicles: lockedOnly, missions: { ...S.missions, c_premier: { ...S.missions.c_premier, locationId: undefined } } };
    const list = chronicleList(allLocked, newGame(allLocked), []);
    expect([list.revealedCount, list.total]).toEqual([0, 4]);
    expect(list.groups.flatMap((group) => group.rows).every((row) => !row.revealed)).toBe(true);
    expect(STORY_EMPTY_TEXT).toBe(`Rien à lire pour l'instant. Envoie un héros${NBSP}: il reviendra avec des histoires.`);
  });
});

describe("point « du nouveau » de l'onglet Histoire et pastilles des onglets", () => {
  const fresh = newGame(S);

  it("vrai tant qu'une chronique révélée n'a pas été ouverte", () => {
    expect(hasUnreadChronicle(S, fresh, [])).toBe(true);
    expect(hasUnreadChronicle(S, fresh, ["lieu_depart"])).toBe(true); // il reste « Le guide d'essai »
    expect(hasUnreadChronicle(S, fresh, ["lieu_depart", "perso_guide"])).toBe(false);
  });

  it("une chronique verrouillée ne compte pas ; révélée par une réussite, elle rallume le point jusqu'à sa lecture", () => {
    const seen = ["lieu_depart", "perso_guide"];
    expect(hasUnreadChronicle(S, fresh, seen)).toBe(false); // quatre chroniques verrouillées, jamais vues : pas de point
    const won = playStory(fresh, "c_plaine", "h_b", null, 0).state;
    expect(hasUnreadChronicle(S, won, seen)).toBe(true);
    expect(hasUnreadChronicle(S, won, [...seen, "lieu_plaine"])).toBe(false);
    const lost = playStory(fresh, "c_plaine", "h_b", null, 0.999).state;
    expect(hasUnreadChronicle(S, lost, seen)).toBe(false);
  });

  it("le point suit exactement les pastilles « Nouveau » de la liste", () => {
    const won = playStory(fresh, "c_tour", "h_c", null, 0).state;
    for (const state of [fresh, won]) {
      for (const seen of [[], ["lieu_depart"], ["lieu_depart", "perso_guide"], ["lieu_depart", "perso_guide", "lieu_tour"]]) {
        const anyNew = chronicleList(S, state, seen).groups.some((group) => group.rows.some((row) => row.isNew));
        expect(hasUnreadChronicle(S, state, seen)).toBe(anyNew);
      }
    }
  });

  it("tabBadges : point et libellé lu sur Histoire, nombre de résultats sur l'Accueil, rien sinon", () => {
    expect(tabBadges(S, fresh, [])).toEqual({ story: { dot: true, label: "du nouveau à lire" } });
    expect(STORY_TAB_NEW_LABEL).toBe("du nouveau à lire");
    expect(tabBadges(S, fresh, ["lieu_depart", "perso_guide"])).toEqual({});
    const one = startMission(S, fresh, "c_sans_lieu", "h_a", null, T0, () => 0);
    const two = one.ok ? startMission(S, one.state, "c_sans_lieu", "h_b", null, T0, () => 0) : one;
    if (!two.ok) throw new Error("lancement refusé");
    expect(tabBadges(S, two.state, ["lieu_depart", "perso_guide"])).toEqual({}); // en cours : pas de pastille
    const ready = tickMissions(two.state, T0 + 15_000);
    expect(tabBadges(S, ready, ["lieu_depart", "perso_guide"])).toEqual({ home: { count: 2, label: `2${NBSP}résultats à récupérer` } });
    expect(tabBadges(S, ready, [])).toEqual({
      home: { count: 2, label: `2${NBSP}résultats à récupérer` },
      story: { dot: true, label: "du nouveau à lire" },
    });
    expect(resultsLabel(1)).toBe(`1${NBSP}résultat à récupérer`);
  });
});

describe("readerView — lecteur d'une chronique", () => {
  const fresh = newGame(S);

  it("chronique révélée : sur-titre « Chronique · {catégorie} », titre, un paragraphe par ligne vide", () => {
    expect(readerView(S, fresh, "lieu_depart")).toEqual({
      id: "lieu_depart",
      overline: "Chronique · Lieux",
      title: "Le lieu de départ",
      paragraphs: ["Premier paragraphe du lieu de départ.", "Second paragraphe du lieu de départ."],
    });
    expect(readerView(S, fresh, "perso_guide")?.overline).toBe("Chronique · Personnages et créatures");
  });

  it("chronique verrouillée, inconnue ou absente : rien à lire (même si une route la désigne)", () => {
    expect(readerView(S, fresh, "lieu_plaine")).toBeNull();
    expect(readerView(S, fresh, "inconnue")).toBeNull();
    expect(readerView(S, fresh, "constructor")).toBeNull();
    expect(readerView(S, fresh, undefined)).toBeNull();
    const won = playStory(fresh, "c_plaine", "h_a", null, 0).state;
    expect(readerView(S, won, "lieu_plaine")).toMatchObject({ title: "La plaine d'essai", overline: "Chronique · Lieux" });
  });
});

describe("contrats — lieu, objet, libellés lus", () => {
  const fresh = newGame(S);

  it("le nom du lieu s'affiche dès le départ, même si sa fiche est encore verrouillée", () => {
    expect(missionLocationName(S, "c_plaine")).toBe("La plaine d'essai");
    expect(chronicleList(S, fresh, []).groups[0].rows.find((row) => row.id === "lieu_plaine")?.title).toBe("???");
    expect(missionLocationName(S, "c_premier")).toBe("Le lieu de départ");
    expect(missionLocationName(S, "c_sans_lieu")).toBeUndefined();
    expect(missionLocationName(S, "inconnue")).toBeUndefined();
    expect(spokenLocation("La plaine d'essai")).toBe(`Lieu${NBSP}: La plaine d'essai`);
  });

  it("pastille « Objet » : seulement si la récompense existe dans le contenu", () => {
    expect(hasItemReward(S, S.missions.c_plaine)).toBe(true);
    expect(hasItemReward(S, S.missions.c_gue)).toBe(false);
    expect(hasItemReward(S, { ...S.missions.c_gue, itemReward: "disparu" })).toBe(false);
  });

  it("légende « Objet déjà obtenu » : pour toute l'équipe, dès la première réussite d'un héros (inventaire commun)", () => {
    expect(ITEM_ALREADY_OWNED_NOTE).toBe("Objet déjà obtenu");
    expect(ITEM_ONCE_NOTE).toBe(`Objet${NBSP}: une seule fois.`); // l'inventaire est commun : une fois pour l'équipe
    const plaine = S.missions.c_plaine;
    expect(rewardAlreadyOwned(S, fresh, plaine)).toBe(false);
    const won = playStory(fresh, "c_plaine", "h_b", null, 0).state;
    expect(rewardAlreadyOwned(S, won, plaine)).toBe(true);
    expect(rewardAlreadyOwned(S, equipItem(S, won, "h_a", "bijou_plaine"), plaine)).toBe(true); // porté par un héros, il est toujours à l'équipe
    const lost = playStory(fresh, "c_plaine", "h_b", null, 0.999).state;
    expect(rewardAlreadyOwned(S, lost, plaine)).toBe(false);
    // contrat sans objet, objet disparu du contenu : jamais de légende
    expect(rewardAlreadyOwned(S, won, S.missions.c_gue)).toBe(false);
    expect(rewardAlreadyOwned(S, { ...won, inventory: { ...won.inventory, disparu: 1 } }, { ...plaine, itemReward: "disparu" })).toBe(false);
    // un objet de départ compte aussi (l'équipe ne le recevrait pas une seconde fois)
    expect(rewardAlreadyOwned(S, fresh, { ...plaine, itemReward: "arme_a" })).toBe(true);
  });

  it("meilleure chance : le meilleur héros libre et la meilleure approche, d'après le moteur", () => {
    // sans choix : Le Héros C (puissance 20) contre la difficulté 5
    expect(bestChance(S, fresh, S.missions.c_plaine, T0)).toBe(estimateChance(S, fresh, "c_plaine", "h_c", null));
    // avec choix : la meilleure approche (« En douceur ») ; le refus n'est pas une approche
    expect(bestChance(S, fresh, S.missions.c_premier, T0)).toBe(estimateChance(S, fresh, "c_premier", "h_c", "doux"));
    // Le Héros C parti : le meilleur des héros restants (Héros A, 10 + 2)
    const away = startMission(S, fresh, "c_sans_lieu", "h_c", null, T0, () => 0);
    if (!away.ok) throw new Error(away.error);
    expect(bestChance(S, away.state, S.missions.c_plaine, T0)).toBe(estimateChance(S, away.state, "c_plaine", "h_a", null));
    // personne de libre
    let busy = away.state;
    for (const heroId of ["h_a", "h_b"]) {
      const next = startMission(S, busy, "c_sans_lieu", heroId, null, T0, () => 0);
      if (!next.ok) throw new Error(next.error);
      busy = next.state;
    }
    expect(bestChance(S, busy, S.missions.c_plaine, T0)).toBeNull();
  });

  it("durée et récompenses lues : XP, or (singulier, pluriel, absent), objet", () => {
    expect(spokenRewards(S, S.missions.c_plaine)).toBe(
      `Durée${NBSP}: 45${NBSP}secondes. Récompenses${NBSP}: 30${NBSP}XP, 8${NBSP}pièces d'or, un objet`,
    );
    expect(spokenRewards(S, S.missions.c_tour)).toBe(
      `Durée${NBSP}: 1${NBSP}minute 30${NBSP}secondes. Récompenses${NBSP}: 60${NBSP}XP, 1${NBSP}pièce d'or, un objet`,
    );
    expect(spokenRewards(S, S.missions.c_gue)).toBe(`Durée${NBSP}: 1${NBSP}minute. Récompenses${NBSP}: 25${NBSP}XP`);
  });

  it("libellé lu d'une carte : nom, « Contrat », lieu, durée, récompenses, choix, meilleure chance", () => {
    // 20 / (20 + 5) = 80 %
    expect(contractSpokenLabel(S, fresh, S.missions.c_plaine, T0)).toBe(
      `Le contrat des plaines. Contrat. Lieu${NBSP}: La plaine d'essai. Durée${NBSP}: 45${NBSP}secondes. ` +
        `Récompenses${NBSP}: 30${NBSP}XP, 8${NBSP}pièces d'or, un objet. Meilleure chance${NBSP}: 80${NBSP}%, Favorable.`,
    );
    // 20 / (20 + 8 − 5) = 87 %
    expect(contractSpokenLabel(S, fresh, S.missions.c_premier, T0)).toBe(
      `Le premier contrat. Contrat. Lieu${NBSP}: Le lieu de départ. Durée${NBSP}: 30${NBSP}secondes. ` +
        `Récompenses${NBSP}: 20${NBSP}XP, 5${NBSP}pièces d'or. Un choix à faire. Meilleure chance${NBSP}: 87${NBSP}%, Favorable.`,
    );
    // sans lieu : pas de mention de lieu ; 20 / (20 + 4) = 83 %
    expect(contractSpokenLabel(S, fresh, S.missions.c_sans_lieu, T0)).toBe(
      `Le contrat sans lieu. Contrat. Durée${NBSP}: 15${NBSP}secondes. Récompenses${NBSP}: 10${NBSP}XP, 3${NBSP}pièces d'or. ` +
        `Meilleure chance${NBSP}: 83${NBSP}%, Favorable.`,
    );
  });

  it("libellé lu d'une carte : réussites, instance en cours puis prête, aucun héros libre", () => {
    const won = playStory(fresh, "c_plaine", "h_a", null, 0).state;
    expect(contractSpokenLabel(S, won, S.missions.c_plaine, T0)).toContain(`Favorable. Réussi 1${NBSP}fois.`);
    const flying = startMission(S, won, "c_plaine", "h_c", null, T0 + 100_000, () => 0);
    if (!flying.ok) throw new Error(flying.error);
    // Le Héros C est parti : meilleure chance = Héros A, 12 / (12 + 5) = 71 %
    expect(contractSpokenLabel(S, flying.state, S.missions.c_plaine, T0 + 100_000)).toMatch(
      new RegExp(`Meilleure chance${NBSP}: 71${NBSP}%, Favorable\\. Réussi 1${NBSP}fois\\. En cours${NBSP}: Le Héros C\\.$`),
    );
    const ready = tickMissions(flying.state, T0 + 200_000);
    expect(contractSpokenLabel(S, ready, S.missions.c_plaine, T0 + 200_000)).toMatch(new RegExp(`Résultat disponible${NBSP}: Le Héros C\\.$`));
    let busy = ready;
    for (const heroId of ["h_a", "h_b"]) {
      const next = startMission(S, busy, "c_sans_lieu", heroId, null, T0 + 200_000, () => 0);
      if (!next.ok) throw new Error(next.error);
      busy = next.state;
    }
    expect(contractSpokenLabel(S, busy, S.missions.c_gue, T0 + 200_000)).toBe(
      `Le contrat du gué. Contrat. Lieu${NBSP}: Le gué d'essai. Durée${NBSP}: 1${NBSP}minute. Récompenses${NBSP}: 25${NBSP}XP. ` +
        "Aucun héros libre pour l'instant.",
    );
  });

  it("contrat verrouillé : nom, lieu, condition écrite en clair", () => {
    expect(lockReason(S, fresh, S.missions.c_verrou)).toBe(`Pour débloquer${NBSP}: réussir «${NBSP}Le contrat de la tour${NBSP}».`);
    expect(lockedContractSpokenLabel(S, fresh, S.missions.c_verrou)).toBe(
      `Le contrat verrouillé. Contrat verrouillé. Lieu${NBSP}: La tour d'essai. ` +
        `Pour débloquer${NBSP}: réussir «${NBSP}Le contrat de la tour${NBSP}».`,
    );
    // phrase de repli si le moteur ne donne pas de condition (cas limite)
    expect(lockReason(S, fresh, S.missions.c_sans_lieu)).toBe("Ce contrat n'est pas encore disponible.");
  });

  it("liste : ordre des données, le premier contrat reste en tête, les verrouillés passent en dernier", () => {
    const list = contractList(S, fresh);
    expect(list.open.map((m) => m.id)).toEqual(["c_premier", "c_plaine", "c_tour", "c_gue", "c_sans_lieu"]);
    expect(list.locked.map((m) => m.id)).toEqual(["c_verrou"]);
    // débloqué : il reprend sa place dans l'ordre des données
    const won = playStory(fresh, "c_tour", "h_c", null, 0).state;
    const after = contractList(S, won);
    expect(after.open.map((m) => m.id)).toEqual(["c_premier", "c_plaine", "c_verrou", "c_tour", "c_gue", "c_sans_lieu"]);
    expect(after.locked).toEqual([]);
    // mission en vol : un contrat reste dans la liste ouverte
    const flying = startMission(S, fresh, "c_premier", "h_a", "doux", T0, () => 0);
    expect(flying.ok && contractList(S, flying.state).open[0].id).toBe("c_premier");
  });
});

describe("résultat — objet gagné, objet déjà obtenu, section « Débloqué »", () => {
  const fresh = newGame(S);

  it("première réussite : l'objet est gagné, « Équiper » puis « Équipé », et la fiche du lieu est annoncée", () => {
    const first = playStory(fresh, "c_plaine", "h_a", null, 0);
    expect(first.result.success).toBe(true);
    expect(first.result.itemsGained).toEqual(["bijou_plaine"]);
    expect(duplicateItemLine(S, first.result)).toBeNull();
    expect(unlockLines(S, first.result.unlocked)).toEqual([
      { key: "chronicle:lieu_plaine", kind: "chronicle", text: `Nouvelle chronique${NBSP}: La plaine d'essai` },
    ]);
    expect(gainedItemView(S, first.state, "h_a", "bijou_plaine")).toEqual({
      itemId: "bijou_plaine",
      name: "Bijou des plaines",
      slot: "trinket",
      detail: `Bijou · +3${NBSP}Puissance`,
      spoken: `Objet gagné${NBSP}: Bijou des plaines, Bijou · +3${NBSP}Puissance`,
      canEquip: true,
      equipped: false,
      buttonLabel: "Équiper",
      buttonSpoken: "Équiper Bijou des plaines",
    });
    const equipped = equipItem(S, first.state, "h_a", "bijou_plaine");
    expect(gainedItemView(S, equipped, "h_a", "bijou_plaine")).toMatchObject({
      canEquip: true,
      equipped: true,
      buttonLabel: "Équipé",
      buttonSpoken: "Bijou des plaines, objet équipé",
    });
  });

  it("le calcul avant / après du moteur donne la même annonce que le résultat de la collecte", () => {
    const first = playStory(fresh, "c_plaine", "h_a", null, 0);
    const diff = diffUnlocks(unlockSnapshot(S, first.before), unlockSnapshot(S, first.state));
    expect(diff).toEqual(first.result.unlocked);
    expect(diff).toEqual({ missionIds: [], chronicleIds: ["lieu_plaine"] });
    expect(unlockLines(S, diff).map((line) => line.text)).toEqual([`Nouvelle chronique${NBSP}: La plaine d'essai`]);
  });

  it("libellés d'objet neutres en genre : justes avec les noms féminins du contenu réel", () => {
    // « Armure », « Dent », « Fiole », « Relique », « Épée » sont féminins : ni « …, équipé », ni « … : déjà obtenu ».
    const result = (duplicateItem: string): MissionResult => ({ ...playStory(fresh, "c_plaine", "h_a", null, 0).result, duplicateItem });
    expect(duplicateItemLine(realContent, result("armure_cuir"))).toBe(`Objet déjà obtenu${NBSP}: Armure de cuir.`);
    expect(duplicateItemLine(realContent, result("dent_de_golem"))).toBe(`Objet déjà obtenu${NBSP}: Dent de golem.`);
    expect(duplicateItemLine(realContent, result("relique_du_culte"))).toBe(`Objet déjà obtenu${NBSP}: Relique du culte.`);
    const armored = equipItem(realContent, { ...newGame(realContent), inventory: { ...newGame(realContent).inventory, armure_cuir: 1 } }, "pierre", "armure_cuir");
    expect(gainedItemView(realContent, armored, "pierre", "armure_cuir")).toMatchObject({ equipped: true, buttonLabel: "Équipé", buttonSpoken: "Armure de cuir, objet équipé" });
    for (const item of Object.values(realContent.items)) {
      const line = duplicateItemLine(realContent, result(item.id))!;
      expect(line.startsWith(`${ITEM_ALREADY_OWNED_NOTE}${NBSP}: `)).toBe(true);
      expect(line.endsWith(`${item.name}.`)).toBe(true);
    }
  });

  it("deuxième réussite du même héros : « déjà obtenu », pas d'objet, plus d'annonce de chronique", () => {
    const first = playStory(fresh, "c_plaine", "h_a", null, 0);
    const second = playStory(first.state, "c_plaine", "h_a", null, 0, T0 + 100_000);
    expect(second.result.success).toBe(true);
    expect(second.result.itemsGained).toEqual([]);
    expect(duplicateItemLine(S, second.result)).toBe(`Objet déjà obtenu${NBSP}: Bijou des plaines.`);
    expect(unlockLines(S, second.result.unlocked)).toEqual([]);
  });

  it("réussite d'un autre héros : l'équipe a déjà l'objet, il n'est pas redonné ; la fiche est déjà révélée", () => {
    const first = playStory(fresh, "c_plaine", "h_a", null, 0);
    const other = playStory(first.state, "c_plaine", "h_b", null, 0, T0 + 100_000);
    expect(other.result.success).toBe(true);
    expect(other.result.itemsGained).toEqual([]);
    expect(duplicateItemLine(S, other.result)).toBe(`Objet déjà obtenu${NBSP}: Bijou des plaines.`);
    expect(other.state.inventory).toEqual({ arme_a: 1, bijou_plaine: 1 });
    expect(unlockLines(S, other.result.unlocked)).toEqual([]);
  });

  it("un seul exemplaire pour l'équipe : gagné par l'un, un autre peut l'équiper ; une fois porté, il n'est plus proposé", () => {
    const won = playStory(fresh, "c_plaine", "h_a", null, 0).state;
    const reserve = (state: GameState, heroId: string) => heroReserve(S, state, heroId).map((item) => item.id);
    expect(gainedItemView(S, won, "h_b", "bijou_plaine")).toMatchObject({ canEquip: true, equipped: false });
    expect([reserve(won, "h_a"), reserve(won, "h_b")]).toEqual([["bijou_plaine"], ["bijou_plaine"]]);
    const worn = equipItem(S, won, "h_b", "bijou_plaine");
    expect(gainedItemView(S, worn, "h_b", "bijou_plaine")).toMatchObject({ canEquip: true, equipped: true });
    expect(gainedItemView(S, worn, "h_a", "bijou_plaine")).toMatchObject({ canEquip: false, equipped: false });
    expect([reserve(worn, "h_a"), reserve(worn, "h_b"), reserve(worn, "inconnu")]).toEqual([[], [], []]);
  });

  it("objet exclusif : proposé à son seul héros, même s'il est libre (contenu réel : le marteau de Pierre)", () => {
    const start = newGame(realContent);
    const bare: GameState = { ...start, heroes: { ...start.heroes, pierre: { ...start.heroes.pierre, equipped: {} } } };
    const heroIds = Object.keys(realContent.heroes);
    expect(heroIds.map((id) => gainedItemView(realContent, bare, id, "marteau_fer")?.canEquip)).toEqual([true, false, false]);
    expect(heroIds.map((id) => heroReserve(realContent, bare, id).map((item) => item.id))).toEqual([["marteau_fer"], [], []]);
  });

  it("échec : ni objet, ni « déjà obtenu », ni chronique", () => {
    const failed = playStory(fresh, "c_plaine", "h_a", null, 0.999);
    expect(failed.result.success).toBe(false);
    expect(failed.result.itemsGained).toEqual([]);
    expect(duplicateItemLine(S, failed.result)).toBeNull();
    expect(unlockLines(S, failed.result.unlocked)).toEqual([]);
    // l'échec ne consomme pas la révélation : la réussite suivante l'annonce
    const retry = playStory(failed.state, "c_plaine", "h_a", null, 0, T0 + 100_000);
    expect(unlockLines(S, retry.result.unlocked).map((line) => line.text)).toEqual([`Nouvelle chronique${NBSP}: La plaine d'essai`]);
  });

  it("contrat débloqué et chronique révélée par la même collecte : le contrat d'abord, la chronique ensuite", () => {
    const tower = playStory(fresh, "c_tour", "h_c", null, 0);
    expect(unlockLines(S, tower.result.unlocked)).toEqual([
      { key: "mission:c_verrou", kind: "contract", text: `Débloqué${NBSP}: contrat «${NBSP}Le contrat verrouillé${NBSP}»` },
      { key: "chronicle:lieu_tour", kind: "chronicle", text: `Nouvelle chronique${NBSP}: La tour d'essai` },
    ]);
  });

  it("contrat sans lieu ni objet : aucune section « Débloqué »", () => {
    const plain = playStory(fresh, "c_sans_lieu", "h_a", null, 0);
    expect(plain.result.success).toBe(true);
    expect(unlockLines(S, plain.result.unlocked)).toEqual([]);
    expect(duplicateItemLine(S, plain.result)).toBeNull();
  });

  it("chapitre débloqué (contenu d'essai du moteur), identifiants disparus du contenu ignorés", () => {
    expect(unlockLines(FIXTURE, { missionIds: ["h2", "inconnue"], chronicleIds: ["inconnue", "lieu_cache"] })).toEqual([
      { key: "mission:h2", kind: "chapter", text: `Débloqué${NBSP}: chapitre${NBSP}2 — Étape 2` },
      { key: "chronicle:lieu_cache", kind: "chronicle", text: `Nouvelle chronique${NBSP}: Lieu caché` },
    ]);
    expect(unlockLines(S, { missionIds: [], chronicleIds: [] })).toEqual([]);
  });

  it("objet disparu du contenu, héros inconnu : pas de ligne, pas de bouton", () => {
    const first = playStory(fresh, "c_plaine", "h_a", null, 0);
    expect(gainedItemView(S, first.state, "h_a", "disparu")).toBeNull();
    expect(gainedItemView(S, first.state, "inconnu", "bijou_plaine")).toMatchObject({ canEquip: false, equipped: false });
    expect(gainedItemView(S, fresh, "h_b", "bijou_plaine")).toMatchObject({ canEquip: false }); // pas dans l'inventaire commun
    expect(duplicateItemLine(S, { ...first.result, duplicateItem: "disparu" })).toBeNull();
  });
});
