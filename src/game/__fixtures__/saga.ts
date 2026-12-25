// SAGA D'ESSAI : le contenu d'essai, plus tout ce qui dépend des choix du héros principal.
//   h_a a trois voies ; h1, h2 et h3 ouvrent chacun un serment, qui propose les trois.
//   Voie « roc » : Force, avec des malus d'Agilité ; « ciel » : Magie, sa propre croissance et ses capacités ;
//   « lien » : Meneur, sans capacités propres.
//   c_simple demande aussi de l'Agilité (30 %) ; c_approches a une approche propre au ciel ; h4 a deux variantes.
// Règles : une réussite coûte 10 % de la vie.
import { heroLevel, onPath } from "../conditions";
import { swearOath } from "../oaths";
import { GameContent, GameState, HeroPathDef, OathDef } from "../types";
import { cloneContent, newTeam } from "./content";

const TEST = { invente: "contenu d'essai des tests" } as const;

const PATHS: HeroPathDef[] = [
  {
    id: "roc", name: "Le Roc", title: "Colosse d'essai", description: "Essai.", stat: "force", skin: "peau_roc",
    growth: { force: 3, agilite: 0, magie: 0, meneur: 0 },
    abilities: [{ abilityId: "cap_gros", level: 1 }],
    ranks: [{ bonus: { force: 2 } }, { bonus: { force: 3, agilite: -1 } }, { bonus: { force: 4, agilite: -6 }, abilityId: "cap_foule" }],
    origin: TEST,
  },
  {
    id: "ciel", name: "Le Ciel", title: "Foudre d'essai", description: "Essai.", stat: "magie", skin: "peau_ciel",
    growth: { force: 0.5, agilite: 0, magie: 3, meneur: 0 },
    abilities: [{ abilityId: "cap_avec_a", level: 1 }, { abilityId: "cap_magie", level: 2 }],
    ranks: [{ bonus: { magie: 3 } }, { bonus: { magie: 4 }, abilityId: "cap_rare" }, { bonus: { magie: 5 } }],
    origin: TEST,
  },
  {
    id: "lien", name: "Le Lien", title: "Meneur d'essai", description: "Essai.", stat: "meneur", skin: "peau_lien",
    growth: { force: 1, agilite: 0, magie: 0, meneur: 2 },
    ranks: [{ bonus: { meneur: 2 } }, { bonus: { meneur: 3 } }, { bonus: { meneur: 4 } }],
    origin: TEST,
  },
];

const oath = (id: string): OathDef => ({
  id, heroId: "h_a", title: `Serment ${id}`, text: "Il faut choisir.\n\nMaintenant.",
  options: [
    { id: "o_roc", label: "Tenir", description: "Essai.", pathId: "roc", resultText: "Le roc." },
    { id: "o_ciel", label: "Monter", description: "Essai.", pathId: "ciel", resultText: "Le ciel." },
    { id: "o_lien", label: "Unir", description: "Essai.", pathId: "lien", resultText: "Le lien." },
  ],
  origin: TEST,
});

function build(): GameContent {
  const saga = cloneContent();
  saga.rules.heroHpLossOnSuccess = 0.1;
  saga.heroes.h_a.paths = PATHS;
  saga.missions.h1.oath = oath("s_un");
  saga.missions.h2.oath = oath("s_deux");
  saga.missions.h3.oath = oath("s_trois");
  // Ce serment-là donne aussi un objet, selon le choix.
  saga.missions.h3.oath.options[1].effects = [{ type: "giveItem", itemId: "arme_nuit" }, { type: "giveGold", amount: 7 }];
  saga.missions.c_simple.second = { stat: "agilite", share: 0.3 };
  saga.missions.c_approches.second = { stat: "meneur", share: 0.2 };
  const ways = saga.missions.c_approches.choice!.options;
  ways[1].second = { stat: "force", share: 0.25 };
  ways[1].hpFactor = 0.5;
  ways.push({ id: "foudre", label: "Par la foudre", stat: "magie", second: { stat: "force", share: 0.4 }, hpFactor: 3, when: onPath("h_a", "ciel") });
  saga.missions.h4.variants = [
    { when: onPath("h_a", "ciel", 2), intro: "Intro du ciel.", successText: "Réussite du ciel." },
    { when: heroLevel("h_a", 1), failureText: "Échec de tous." },
  ];
  return JSON.parse(JSON.stringify(saga)) as GameContent;
}

/** La saga d'essai. Ne jamais la modifier dans un test : `cloneContent(SAGA)`. */
export const SAGA: GameContent = build();

/** Équipe d'essai qui a réussi h1, h2 et h3, et prononcé ces serments (dans l'ordre du récit ; null = pas encore). */
export function swornTeam(choices: (string | null)[] = [], content: GameContent = SAGA): GameState {
  const done = { successes: 1, failures: 0, declines: 0 };
  let state: GameState = { ...newTeam(content), stats: { h1: done, h2: done, h3: done } };
  choices.forEach((choice, i) => {
    if (choice === null) return;
    const result = swearOath(content, state, ["s_un", "s_deux", "s_trois"][i], `o_${choice}`, 0);
    if (!result.ok) throw new Error(`serment refusé : ${result.error}`);
    state = result.state;
  });
  return state;
}
