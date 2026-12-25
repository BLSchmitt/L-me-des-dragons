// Les héros. Trois protagonistes (`depart` ou `bientot`), cinq compagnons qui se rencontrent en mission, et
// six vétérans (`veteran`) : le dernier survivant d'un bataillon très aguerri (src/data/troops.ts).
// `stats` = caractéristiques au niveau 1 ; `growth` = points gagnés par niveau (décimales permises).
// Un spécialiste monte vite dans SA caractéristique ; un hybride en a deux, un peu moins hautes.
// Quatre capacités chacun, aux niveaux 1, 3, 5 et 7 (src/data/abilities.ts, dans le même ordre).
// Un compagnon arrive avec un équipement modeste : des objets verts. Un vétéran arrive les mains vides, mais
// au niveau 4 au moins, avec la capacité de son bataillon et 3 points de vécu (`veteranLegacy`). Sa description
// dit ce qu'il garde des siens, jamais où ni combien sont tombés : le joueur, lui, sait ce qu'il a perdu.
// Les VOIES de Pierre (`paths`) : ce qu'il devient selon ses serments (src/data/oaths.ts). La voie dominante
// remplace sa croissance, son titre et ses capacités ; les points de tous les serments restent.
// Les points de vie, les chiffres et les capacités sont des propositions de jeu (src/data/invented.ts).
// Les ids sont des clés de sauvegarde : ne jamais les renommer.
import { HeroAbility, HeroDef, HeroPathDef } from "../game/types";
import { PATH_POINTS, STORM_COST } from "./balance";

/** Les quatre capacités d'un héros, dans l'ordre des niveaux qui les débloquent. */
const learns = (level1: string, level3: string, level5: string, level7: string): HeroAbility[] => [
  { abilityId: level1, level: 1 },
  { abilityId: level3, level: 3 },
  { abilityId: level5, level: 5 },
  { abilityId: level7, level: 7 },
];

/**
 * Les trois voies de Pierre. Chaque serment ajoute un rang à l'une d'elles.
 *   marteau   : il renforce ce qu'il est. Le plus simple, le plus solide au front ; rien de neuf ailleurs.
 *   tempete   : il change tout. Sa Force s'arrête presque de grandir, la Magie prend le relais ; faible au
 *               début, il rattrape le marteau quand ses capacités arrivent, et ouvre les missions de Magie.
 *   batisseur : il mène. Seul, il vaut moins que les deux autres ; avec des bataillons, il vaut mieux.
 * Trois serments pour une voie : 9 points et ses deux capacités. Serments partagés : des points dans deux ou
 * trois caractéristiques, ce que demandent justement les approches à 70 % et 30 %.
 */
const PIERRE_PATHS: HeroPathDef[] = [
  {
    id: "marteau",
    name: "La voie du marteau",
    title: "Le Marteau de Zékrom",
    description: "Il n'a que deux bras, et il compte bien s'en servir. Pierre devient plus fort, plus dur, plus têtu\u00A0: lui-même, en plus grand.",
    stat: "force",
    growth: { force: 1.9, agilite: 0.5, magie: 0.4, meneur: 0.4 },
    ranks: [{ bonus: { force: PATH_POINTS } }, { bonus: { force: PATH_POINTS }, abilityId: "coup_de_piston" }, { bonus: { force: PATH_POINTS }, abilityId: "mille_coups" }],
    skin: "marteau",
    origin: { invente: "Voie de Pierre du lot « Serments » : il garde sa force et la pousse plus loin. Le livre le montre brisant tout au marteau (p. 12), sans parler de voie." },
  },
  {
    id: "tempete",
    name: "La voie de la tempête",
    title: "L'Enfant de l'orage",
    description: "Le vent lui répond, puis la foudre. Pierre pose peu à peu son marteau\u00A0: ses bras faiblissent, et c'est tout le ciel qui cogne à sa place.",
    stat: "magie",
    growth: { force: 0.4, agilite: 0.7, magie: 1.8, meneur: 0.3 },
    abilities: learns("rafale", "la_main_au_vent", "foudre_apprivoisee", "oeil_du_cyclone"),
    ranks: [
      { bonus: { magie: PATH_POINTS, force: STORM_COST } },
      { bonus: { magie: PATH_POINTS }, abilityId: "qui_depasse" },
      { bonus: { magie: PATH_POINTS }, abilityId: "l_orage_c_est_lui" },
    ],
    skin: "tempete",
    origin: {
      invente:
        "Voie de Pierre du lot « Serments », demandée par le créateur : un héros de la tempête avec des pouvoirs de foudre. Dans le livre, la magie de Pierre est celle du vent (p. 9), et l'éclair est le signe de la Chamane : ici, le vent vient d'abord, la foudre ensuite.",
    },
  },
  {
    id: "batisseur",
    name: "La voie du Bâtisseur",
    title: "Le Bâtisseur",
    description: "Il a compris qu'un temple se monte à plusieurs. Pierre retient les prénoms, partage la soupe, et les gens se mettent à porter des poutres.",
    stat: "meneur",
    growth: { force: 1, agilite: 0.4, magie: 0.4, meneur: 1.4 },
    abilities: learns("brise_roc", "chef_de_chantier", "un_mot_pour_chacun", "veteran_du_maelstrom"),
    ranks: [{ bonus: { meneur: PATH_POINTS } }, { bonus: { meneur: PATH_POINTS }, abilityId: "echafaudage" }, { bonus: { meneur: PATH_POINTS }, abilityId: "on_le_suivrait" }],
    skin: "batisseur",
    origin: { invente: "Voie de Pierre du lot « Serments » : il apprend à mener. Le nom de Bâtisseur lui vient des tribuns (p. 12) ; le livre ne lui donne pas de troupes." },
  },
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
    paths: PIERRE_PATHS,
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

  // ---------- Vétérans : fantassins ----------
  {
    id: "veteran_porte_etendard",
    name: "Hermance",
    title: "Porte-étendard",
    role: "veteran",
    description: "Les uns sont tombés, les autres ont rendu leur pique et repris la charrue. Hermance a gardé l'étendard, avec tous ses accrocs, et sait dire de qui vient chacun.",
    // Hybride : Force et Meneur.
    stats: { force: 7, agilite: 3, magie: 0, meneur: 7 },
    growth: { force: 1.1, agilite: 0.4, magie: 0, meneur: 1.2 },
    maxHp: 30,
    abilities: learns("mur_de_boucliers", "etendard_haut", "hampe_ferree", "l_appel_du_soir"),
    startingEquipment: {},
    origin: { invente: "Vétérane du lot « Serments » : la dernière d'un bataillon de fantassins. Absente du livre ; les notes de l'auteur veulent qu'un bataillon aguerri devienne un héros." },
  },
  {
    id: "veteran_bouclier",
    name: "Gaspard",
    title: "Le Dernier Rempart",
    role: "veteran",
    description: "Neuf encoches sur son bouclier, une par camarade de rang. Gaspard récite les neuf prénoms dans l'ordre, tient la ligne à lui tout seul, et coupe toujours le pain en dix.",
    // Spécialiste : Force.
    stats: { force: 8, agilite: 3, magie: 0, meneur: 4 },
    growth: { force: 1.5, agilite: 0.4, magie: 0, meneur: 0.5 },
    maxHp: 36,
    abilities: learns("mur_de_boucliers", "coup_de_bouclier", "mur_a_lui_seul", "neuf_encoches"),
    startingEquipment: {},
    origin: { invente: "Vétéran du lot « Serments » : le dernier d'un bataillon de fantassins. Absent du livre." },
  },

  // ---------- Vétérans : archers-chasseurs ----------
  {
    id: "veteran_oeil_de_faucon",
    name: "Isaure",
    title: "Œil de faucon",
    role: "veteran",
    description: "Dans son carquois, il y a une flèche de chacun des siens, qu'elle ne tire jamais. Isaure guette maintenant pour toute la troupe, à travers trois lentilles de laiton.",
    // Spécialiste : Agilité.
    stats: { force: 3, agilite: 9, magie: 2, meneur: 3 },
    growth: { force: 0.4, agilite: 1.7, magie: 0.3, meneur: 0.4 },
    maxHp: 22,
    abilities: learns("pisteurs", "troisieme_lentille", "defaut_de_l_armure", "a_perte_de_vue"),
    startingEquipment: {},
    origin: { invente: "Vétérane du lot « Serments » : la dernière d'un bataillon d'archers-chasseurs. Absente du livre." },
  },
  {
    id: "veteran_braconnier",
    name: "Colin",
    title: "Le Braconnier",
    role: "veteran",
    description: "Les uns ont choisi un toit et des poules, les autres n'ont pas eu le choix. Colin a pris leurs collets, piqué leur plume à son chapeau, et continue de se lever avant l'aube.",
    // Hybride : Agilité et Meneur.
    stats: { force: 3, agilite: 8, magie: 0, meneur: 7 },
    growth: { force: 0.4, agilite: 1.2, magie: 0, meneur: 1.1 },
    maxHp: 24,
    abilities: learns("pisteurs", "collets_et_machoires", "bagou", "un_tour_d_avance"),
    startingEquipment: {},
    origin: { invente: "Vétéran du lot « Serments » : le dernier d'un bataillon d'archers-chasseurs. Absent du livre." },
  },

  // ---------- Vétérans : apprentis mages ----------
  {
    id: "veteran_horlogere",
    name: "Octavie",
    title: "L'Horlogère",
    role: "veteran",
    description: "Chaque montre qui flotte autour d'elle vient d'un apprenti de son cercle, et aucune ne donne la même heure. Octavie les remonte tous les soirs, au cas où l'un d'eux viendrait chercher la sienne.",
    // Hybride : Magie et Meneur.
    stats: { force: 1, agilite: 3, magie: 8, meneur: 7 },
    growth: { force: 0.1, agilite: 0.4, magie: 1.2, meneur: 1.1 },
    maxHp: 20,
    abilities: learns("eclats", "minute_empruntee", "mecanique_bien_reglee", "l_heure_juste"),
    startingEquipment: {},
    origin: { invente: "Vétérane du lot « Serments » : la dernière d'un bataillon d'apprentis mages, entrée au cercle sur le tard. Absente du livre." },
  },
  {
    id: "veteran_brumes",
    name: "Anselme",
    title: "Souffleur de brumes",
    role: "veteran",
    description: "Quand son cercle s'est défait, la brume est restée. Anselme l'a mise en fioles, une par compagnon, et leur raconte sa journée tous les soirs. Il jure que certaines répondent.",
    // Spécialiste : Magie.
    stats: { force: 2, agilite: 3, magie: 10, meneur: 2 },
    growth: { force: 0.2, agilite: 0.5, magie: 1.7, meneur: 0.3 },
    maxHp: 20,
    abilities: learns("eclats", "brume_en_fiole", "souffle_de_verrier", "la_grande_fiole"),
    startingEquipment: {},
    origin: { invente: "Vétéran du lot « Serments » : le dernier d'un bataillon d'apprentis mages, ancien souffleur de verre. Absent du livre." },
  },
];
