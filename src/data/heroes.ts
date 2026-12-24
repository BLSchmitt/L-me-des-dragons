// Les héros. Trois protagonistes (`depart` ou `bientot`), et cinq compagnons qui se rencontrent en mission.
// `stats` = caractéristiques au niveau 1 ; `growth` = points gagnés par niveau (décimales permises).
// Un spécialiste monte vite dans SA caractéristique ; un hybride en a deux, un peu moins hautes.
// Quatre capacités chacun, aux niveaux 1, 3, 5 et 7 (src/data/abilities.ts, dans le même ordre).
// Un compagnon arrive avec un équipement modeste : des objets verts.
// Les points de vie, les chiffres et les capacités sont des propositions de jeu (src/data/invented.ts).
// Les ids sont des clés de sauvegarde : ne jamais les renommer.
import { HeroAbility, HeroDef } from "../game/types";

/** Les quatre capacités d'un héros, dans l'ordre des niveaux qui les débloquent. */
const learns = (level1: string, level3: string, level5: string, level7: string): HeroAbility[] => [
  { abilityId: level1, level: 1 },
  { abilityId: level3, level: 3 },
  { abilityId: level5, level: 5 },
  { abilityId: level7, level: 7 },
];

export const HEROES: HeroDef[] = [
  // ---------- Protagonistes ----------
  {
    id: "pierre",
    name: "Pierre",
    title: "Le Charpentier",
    role: "depart",
    description: "Un charpentier au grand cœur et à la main lourde. Il a promis mille autels au Dieu des tempêtes, et l'orage le suit partout pour vérifier.",
    // Spécialiste : Force.
    stats: { force: 9, agilite: 4, magie: 3, meneur: 3 },
    growth: { force: 1.6, agilite: 0.5, magie: 0.6, meneur: 0.4 },
    maxHp: 30,
    abilities: learns("brise_roc", "porte_par_les_vents", "frappe_double", "veteran_du_maelstrom"),
    startingEquipment: { weapon: "marteau_fer" },
    origin: { livre: 5 },
  },
  {
    id: "chamane",
    name: "La Chamane",
    title: "Totems et Tempête",
    role: "bientot",
    description: "Elle porte un message que personne ne veut entendre, et des totems que personne n'ose toucher. Des assassins la suivent. Elle avance quand même.",
    // Spécialiste : Magie.
    stats: { force: 3, agilite: 4, magie: 10, meneur: 4 },
    growth: { force: 0.4, agilite: 0.5, magie: 1.7, meneur: 0.5 },
    maxHp: 24,
    abilities: learns("foudre_en_chaine", "totem_de_force", "souffle_des_ancetres", "dechainement_primordial"),
    startingEquipment: { trinket: "gant_cuivre" },
    origin: { livre: 3 },
  },
  {
    id: "prince",
    name: "Le Prince",
    title: "L'Épée à Fioles",
    role: "bientot",
    description: "Il observe, il calcule, puis il frappe une seule fois. Son frère a disparu à la guerre\u00A0: le Prince remonte sa trace, l'épée à la main.",
    // Hybride : Force et Meneur.
    stats: { force: 8, agilite: 6, magie: 1, meneur: 8 },
    growth: { force: 1.1, agilite: 0.7, magie: 0.2, meneur: 1.2 },
    maxHp: 28,
    abilities: learns("general", "duelliste", "maitre_d_arme", "au_nom_du_sanglier"),
    startingEquipment: { weapon: "epee_steampunk" },
    origin: { livre: 2 },
  },

  // ---------- Compagnons ----------
  {
    id: "mercenaire",
    name: "Aldric",
    title: "Lame à louer",
    role: "compagnon",
    description: "Vingt ans de solde, trois drapeaux différents, et toujours les mêmes bottes. Aldric se bat pour de l'argent, mais il tient parole gratuitement.",
    // Hybride : Force et Meneur.
    stats: { force: 8, agilite: 4, magie: 0, meneur: 6 },
    growth: { force: 1.2, agilite: 0.5, magie: 0, meneur: 1 },
    maxHp: 30,
    abilities: learns("rangs_serres", "coup_d_estoc", "voix_de_sergent", "dernier_debout"),
    startingEquipment: { weapon: "epee_courte" },
    origin: { invente: "Compagnon du lot « Compagnons » : un mercenaire ordinaire, absent du livre." },
  },
  {
    id: "eclaireuse",
    name: "Ysaline",
    title: "Éclaireuse à gages",
    role: "compagnon",
    description: "Fille de garde-chasse, elle loue ses yeux et ses jambes aux caravanes. Ysaline parle peu, voit tout, et compte ses flèches deux fois.",
    // Spécialiste : Agilité.
    stats: { force: 4, agilite: 10, magie: 1, meneur: 3 },
    growth: { force: 0.5, agilite: 1.7, magie: 0.2, meneur: 0.4 },
    maxHp: 22,
    abilities: learns("oeil_vif", "tir_tendu", "pied_sur", "fleche_unique"),
    startingEquipment: { weapon: "arc_de_chasse" },
    origin: { invente: "Compagne du lot « Compagnons » : une éclaireuse ordinaire, absente du livre." },
  },
  {
    id: "champion_nuit",
    name: "Le Champion",
    title: "Au service de la nuit",
    role: "compagnon",
    description: "Le champion de la déesse de la nuit ne donne pas son nom. Il aide sans rien demander, disparaît sans prévenir, et n'allume jamais de bougie.",
    // Hybride : Agilité et Magie.
    stats: { force: 5, agilite: 8, magie: 6, meneur: 2 },
    growth: { force: 0.7, agilite: 1.2, magie: 1.1, meneur: 0.3 },
    maxHp: 26,
    abilities: learns("pas_de_velours", "dette_d_honneur", "nuit_sans_lune", "justice_de_la_nuit"),
    startingEquipment: { armor: "manteau_de_tribun" },
    origin: { livre: 12 },
  },
  {
    id: "gnoll",
    name: "Grands-Yeux",
    title: "Le Gnoll du ravin",
    role: "compagnon",
    description: "Pierre l'a poussé dans un ravin. Il est remonté. Depuis, ce gnoll aux yeux tout ronds tient Pierre pour le meilleur chef qu'il ait jamais eu.",
    // Hybride : Agilité et Force.
    stats: { force: 6, agilite: 7, magie: 1, meneur: 1 },
    growth: { force: 1, agilite: 1.2, magie: 0.1, meneur: 0.2 },
    maxHp: 26,
    abilities: learns("flair_de_gnoll", "coup_aux_genoux", "a_quatre_pattes", "meme_pas_mal"),
    startingEquipment: { weapon: "massue_cloutee" },
    origin: { livre: 10 },
  },
  {
    id: "apprentie",
    name: "Faustine",
    title: "Apprentie sans maître",
    role: "compagnon",
    description: "Renvoyée de trois ateliers pour trois incendies. Faustine a du talent, des sourcils roussis, et toujours une explication toute prête.",
    // Spécialiste : Magie.
    stats: { force: 1, agilite: 3, magie: 10, meneur: 3 },
    growth: { force: 0.1, agilite: 0.5, magie: 1.8, meneur: 0.4 },
    maxHp: 18,
    abilities: learns("etincelle", "gerbe_de_feu", "contrecoup_dompte", "mur_de_flammes"),
    startingEquipment: { weapon: "baton_de_noisetier" },
    origin: { invente: "Compagne du lot « Compagnons » : une apprentie magicienne ordinaire, absente du livre." },
  },
];
