// Tout ce qu'un paquet d'illustrations doit savoir dessiner. Lu par scripts/render_art.mjs ;
// src/art/catalog.test.ts vérifie que ces listes sont celles du jeu.

/** Les cinq premiers paquets, puis les cinq paquets steampunk, du plus discret au plus prononcé. */
export const PACK_IDS = ["vitrail", "papier", "encre", "songe", "figurine", "affiche", "aeronef", "vapeur", "automate", "machine"];

export const SUBJECTS = {
  heroes: ["pierre", "chamane", "prince", "mercenaire", "eclaireuse", "champion_nuit", "gnoll", "apprentie"],
  /** Bataillons devenus héros : deux survivants par type de bataillon. */
  veterans: ["veteran_porte_etendard", "veteran_bouclier", "veteran_oeil_de_faucon", "veteran_braconnier", "veteran_horlogere", "veteran_brumes"],
  troops: ["fantassins", "archers_chasseurs", "mages"],
  foes: [
    "gnolls",
    "golem",
    "troll",
    "soudards",
    "loups",
    "brume",
    "chantier",
    "assassins",
    "cerf",
    "cultistes",
    "baton",
    "statue",
    "ogres",
    "grolls",
    "tempete",
    "incendie",
  ],
  scenes: ["ravin", "sable", "ruines", "ville", "clairiere", "oasis", "temple_tempete", "montagnes", "temple_nuit"],
};

export const FAMILIES = ["heroes", "veterans", "troops", "foes", "scenes", "frames", "backdrop"];

/** Apparences d'un héros au-delà de « base » (voies de Pierre ; plus tard : saisons, équipement). */
export const HERO_SKINS = { pierre: ["base", "marteau", "tempete", "batisseur"] };

/** États d'un portrait, tous tirés du même dessin. */
export const HERO_STATES = [
  { id: "sain", wounded: false, elite: false },
  { id: "blesse", wounded: true, elite: false },
  { id: "elite", wounded: false, elite: true },
  { id: "elite_blesse", wounded: true, elite: true },
];
/** Un vétéran arrive déjà aguerri : pas de version « élite ». */
export const VETERAN_STATES = HERO_STATES.slice(0, 2);

/** Cadre : bandes de points de vie, du plein au plus bas, et rang du héros. */
export const BANDS = ["intact", "raye", "brise", "grave"];
export const TIERS = ["simple", "orne"];
