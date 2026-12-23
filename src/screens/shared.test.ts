// Aides pures des écrans : testées sur le contenu d'essai du moteur (verrous, arc, niveaux) et,
// pour les libellés, sur le contenu réel. Aucun import de React Native.
import appConfig from "../../app.json";
import { content as realContent } from "../data";
import { FIXTURE } from "../game/__fixtures__/content";
import {
  CHRONICLE_CATEGORIES,
  EQUIPMENT_SLOTS,
  checkStart,
  collectMission,
  launchOptions,
  missionStatus,
  newGame,
  startMission,
  tickMissions,
} from "../game/engine";
import { GameState, MissionInstance, MissionResult } from "../game/types";
import {
  CHRONICLE_CATEGORY_LABELS,
  GAME_TITLE,
  SLOT_LABELS,
  START_ERROR_TEXT,
  allowedHeroes,
  describeLock,
  heroLabel,
  instanceRemainingMs,
  launchSummary,
  launchToast,
  missionOverline,
  notificationStatusText,
  optionHint,
  permissionToast,
  piecesLabel,
  readyToast,
  resultOffersRetry,
  spokenGold,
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
    for (const id of Object.keys(realContent.missions)) expect(missionOverline(realContent, id)).toBe("Contrat");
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

  it("aucun contrat du contenu réel n'est verrouillé aux Fondations", () => {
    const state = newGame(realContent);
    for (const mission of Object.values(realContent.missions)) {
      expect(missionStatus(realContent, state, mission.id)).toBe("available");
      expect(describeLock(realContent, state, mission)).toBeNull();
    }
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
            const { summary, canLaunch } = launchSummary(FIXTURE, state, mission, heroId, optionId);
            const accepted = heroId !== null && checkStart(FIXTURE, state, mission.id, heroId, optionId) === null;
            expect([mission.id, heroId, optionId, canLaunch]).toEqual([mission.id, heroId, optionId, accepted]);
            expect(summary.length).toBeGreaterThan(0); // une raison est toujours écrite
          }
        }
      }
    }
  });

  it("guide le joueur : approche et héros, puis approche, puis héros", () => {
    expect(launchSummary(FIXTURE, fresh, choix, null, null)).toEqual({ summary: "Choisis une approche et un héros.", canLaunch: false });
    expect(launchSummary(FIXTURE, fresh, choix, "h_a", null)).toEqual({ summary: "Choisis une approche.", canLaunch: false });
    expect(launchSummary(FIXTURE, fresh, choix, null, "doux")).toEqual({ summary: "Choisis un héros.", canLaunch: false });
    expect(launchSummary(FIXTURE, fresh, simple, null, null)).toEqual({ summary: "Choisis un héros.", canLaunch: false });
  });

  it("prêt à lancer : héros, chance et durée du retour", () => {
    // contenu d'essai : Héros A (puissance 14) contre la difficulté 10 ; 10 s
    const ready = launchSummary(FIXTURE, fresh, simple, "h_a", null);
    expect(ready.canLaunch).toBe(true);
    expect(ready.summary).toMatch(new RegExp(`^Héros A · \\d+${NBSP}% de réussite · retour dans 10${NBSP}s$`));
  });

  it("héros occupé, mission en vol, mission prête, mission verrouillée, mission close", () => {
    const busy = launched(fresh, "c_simple", "h_a", null);
    expect(launchSummary(FIXTURE, busy, FIXTURE.missions.c_objet, "h_a", null)).toEqual({
      summary: "Héros A est déjà en mission.",
      canLaunch: false,
    });
    // Chapitre en vol (héros imposé) : « est en route », puis « est de retour » une fois prête.
    const flying = launched(fresh, "h1", "h_a", null);
    expect(launchSummary(FIXTURE, flying, FIXTURE.missions.h1, "h_a", null)).toEqual({ summary: "Héros A est en route.", canLaunch: false });
    const back = tickMissions(flying, T0 + 10_000);
    expect(launchSummary(FIXTURE, back, FIXTURE.missions.h1, "h_a", null)).toEqual({ summary: "Héros A est de retour.", canLaunch: false });
    // Chapitre verrouillé : la condition est écrite en clair.
    expect(launchSummary(FIXTURE, fresh, FIXTURE.missions.h2, "h_a", null)).toEqual({
      summary: `Pour continuer${NBSP}: réussir «${NBSP}Étape 1${NBSP}».`,
      canLaunch: false,
    });
    // Chapitre réussi : terminé.
    const done = collectMission(FIXTURE, back, "i1", T0 + 10_000).state;
    expect(launchSummary(FIXTURE, done, FIXTURE.missions.h1, "h_a", null)).toEqual({ summary: START_ERROR_TEXT.done, canLaunch: false });
  });

  it("tous les héros autorisés occupés : un seul (chapitre) ou tous (contrat)", () => {
    const one = launched(fresh, "c_simple", "h_a", null);
    expect(launchSummary(FIXTURE, one, FIXTURE.missions.h1, "h_a", null).summary).toBe("Héros A est déjà en mission.");
    const all = launched(launched(launched(fresh, "c_simple", "h_a", null), "c_objet", "h_b", null), "c_choix", "h_c", "doux");
    expect(launchSummary(FIXTURE, all, FIXTURE.missions.c_drapeau, null, null).canLaunch).toBe(false);
    const flagged: GameState = { ...all, flags: { voie: "b" } };
    expect(launchSummary(FIXTURE, flagged, FIXTURE.missions.c_drapeau, null, null)).toEqual({
      summary: "Tous tes héros sont en mission.",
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
