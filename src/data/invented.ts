// Registre de tout ce que le jeu INVENTE ou MODIFIE par rapport au livre, à faire valider par l'auteur.
// Un test échoue si une donnée d'origine « invente » manque ici, ou si une entrée ne désigne plus rien.
// Références : heros:<id> | objet:<id> | chronique:<id> | mission:<id> | option:<mission>/<option> | arc:<id>

export interface InventedEntry {
  ref: string;
  /** invente = absent du livre ; ecart = présent dans le livre, mais modifié par le jeu. */
  nature: "invente" | "ecart";
  quoi: string;
  pourquoi: string;
}

export const INVENTED: InventedEntry[] = [
  // ---------- Inventions ----------
  {
    ref: "objet:armure_cuir",
    nature: "invente",
    quoi: "L'objet « Armure de cuir » (armure, +2).",
    pourquoi: "Objet générique du Jalon 0, sans source dans le livre ; conservé car c'est une clé de sauvegarde.",
  },
  {
    ref: "option:bandits_ravin/front",
    nature: "invente",
    quoi: "L'option « Attaquer de front » du camp des gnolls.",
    pourquoi: "Alternative de jeu du Jalon 0 : le livre ne raconte que l'attaque de nuit, pendant la tempête (p. 10).",
  },

  // ---------- Écarts par rapport au livre ----------
  {
    ref: "heros:chamane",
    nature: "ecart",
    quoi: "Le sous-titre « Totems et Tempête ».",
    pourquoi: "Formule descriptive du Jalon 0 ; le livre ne donne pas de sous-titre au personnage.",
  },
  {
    ref: "heros:prince",
    nature: "ecart",
    quoi: "Le sous-titre « L'Épée à Fioles ».",
    pourquoi: "Formule descriptive du Jalon 0 ; le livre ne donne pas de sous-titre au personnage.",
  },
  {
    ref: "objet:marteau_fer",
    nature: "ecart",
    quoi: "Le nom « Marteau de fer ».",
    pourquoi: "Le livre parle du marteau de Pierre (p. 9) sans dire qu'il est « de fer ».",
  },
  {
    ref: "objet:gant_cuivre",
    nature: "ecart",
    quoi: "Le gant est rangé dans l'emplacement d'accessoire, pas dans celui de l'arme.",
    pourquoi: "Dans le livre (p. 3), le gant est l'arme de la Chamane ; l'emplacement du Jalon 0 est conservé pour ne pas modifier les sauvegardes.",
  },
  {
    ref: "objet:totem_tempete",
    nature: "ecart",
    quoi: "Le totem de tempête est le butin du troll des ruines, et sa description parle d'éclairs.",
    pourquoi: "Dans le livre (p. 14), la Chamane tient ce totem de sa sœur jumelle : ce n'est pas le butin d'un troll, et le livre ne parle pas d'éclairs.",
  },
  {
    ref: "mission:bandits_ravin",
    nature: "ecart",
    quoi: "La phrase « Les villageois réclament de l'aide » ; contrat ouvert aux trois héros et rejouable.",
    pourquoi: "Dans le livre (p. 10), Pierre met le camp en déroute en chemin, une seule fois, et personne ne le lui demande.",
  },
  {
    ref: "mission:troll_montagne",
    nature: "ecart",
    quoi: "Contrat ouvert aux trois héros et rejouable.",
    pourquoi: "Dans le livre (p. 11), la rencontre avec le troll n'arrive qu'à Pierre, une seule fois.",
  },
  {
    ref: "mission:culte_ombres",
    nature: "ecart",
    quoi: "Contrat ouvert aux trois héros et rejouable, récompensé par une fiole de poison.",
    pourquoi: "Dans le livre (p. 20), la scène n'est vécue qu'une fois ; la fiole de poison vient de l'équipement du Prince (p. 2).",
  },
];
