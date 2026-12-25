// Les objets. Aucun point n'est écrit à la main : `itemOf(couleur, parts)` partage le budget de la couleur
// (vert 2, bleu 4, violet 6, or 14) entre les caractéristiques. Tout se règle dans src/data/balance.ts.
//   itemOf("bleu", { force: 1 })               : 4 en Force
//   itemOf("violet", { force: 1, meneur: 1 })  : 3 en Force, 3 en Meneur
// L'inventaire est commun ; `exclusiveTo` réserve un objet à un héros. Chaque objet n'est donné qu'une fois.
// Les ids sont des clés de sauvegarde : ne jamais les renommer.
// `origin` = page du livre relue pour écrire le nom et la description, ou ce qui est inventé.
import { ItemDef } from "../game/types";
import { itemOf } from "./balance";

export const ITEMS: ItemDef[] = [
  // ---------- Objets de départ des protagonistes, puis objets de mission ----------
  {
    id: "marteau_fer",
    // Livre p. 9 : le marteau hérité de Pierre. L'id garde son nom du Jalon 0.
    name: "Fidèle marteau",
    slot: "weapon",
    ...itemOf("bleu", { force: 1 }),
    description: "Le marteau de charpentier de Pierre. Un long héritage.",
    exclusiveTo: "pierre",
    origin: { livre: 9 },
  },
  {
    id: "gant_cuivre",
    name: "Gant totem en cuivre",
    slot: "trinket",
    ...itemOf("bleu", { magie: 1 }),
    description: "Relie la Chamane à la terre et à ses totems.",
    exclusiveTo: "chamane",
    origin: { livre: 3 },
  },
  {
    id: "epee_steampunk",
    name: "Épée à fioles",
    slot: "weapon",
    ...itemOf("violet", { force: 1, meneur: 1 }),
    description: "Fine lame avec pompe à huile de feu intégrée.",
    exclusiveTo: "prince",
    origin: { livre: 2 },
  },
  {
    id: "armure_cuir",
    name: "Armure de cuir",
    slot: "armor",
    ...itemOf("vert", { force: 1, agilite: 1 }),
    description: "Cuir souple qui ne gêne pas les mouvements.",
    origin: { invente: "Objet générique du Jalon 0, sans source dans le livre ; conservé car c'est une clé de sauvegarde." },
  },
  {
    id: "fiole_poison",
    name: "Fiole de poison",
    slot: "trinket",
    ...itemOf("violet", { agilite: 1 }),
    description: "Un poison mortel, à manier avec précaution.",
    origin: { livre: 2 },
  },
  {
    id: "totem_tempete",
    name: "Totem de tempête",
    slot: "trinket",
    ...itemOf("violet", { magie: 1 }),
    // Description volontairement neutre (voir le registre, src/data/invented.ts).
    // Le nom est celui de la p. 14 ; la ficelle au cou est à la p. 15 (où il s'appelle « totem de vent »).
    description: "Un totem de chamane. Il se porte au cou, au bout d'une ficelle.",
    origin: { livre: 14 },
  },

  {
    id: "dent_de_golem",
    name: "Dent de golem",
    slot: "trinket",
    ...itemOf("bleu", { force: 1 }),
    description: "Un trophée, de ceux qui pendent aux murs chez le dragon guerrier.",
    origin: { livre: 39 },
  },
  {
    id: "poignard_fiole",
    name: "Poignard à fiole",
    slot: "weapon",
    ...itemOf("bleu", { agilite: 1 }),
    description: "Le poignard des assassins. Sans sa fiole, un couteau à saucisson\u00A0; avec, une arme mortelle.",
    origin: { livre: 2 },
  },
  {
    id: "relique_du_culte",
    name: "Relique du culte",
    slot: "trinket",
    ...itemOf("or", { magie: 1, meneur: 1 }),
    description: "Les sectateurs tirent d'elle une magie qu'ils n'ont pas apprise.",
    origin: { livre: 74 },
  },

  // ---------- L'histoire de Pierre ----------
  {
    id: "cape_toute_epreuve",
    name: "Cape à toute épreuve",
    slot: "armor",
    ...itemOf("violet", { force: 1, agilite: 1 }),
    description: "Toute la famille en est fière. Pierre ne partira plus sans elle.",
    exclusiveTo: "pierre",
    origin: { livre: 9 },
  },
  {
    id: "benediction_nuit",
    name: "Bénédiction de la nuit",
    // Une armure, pas un bijou : elle s'ajoute au totem ou à la fiole au lieu de les remplacer.
    slot: "armor",
    ...itemOf("or", { agilite: 1, magie: 1 }),
    description: "Un don de la déesse de la nuit\u00A0: un morceau d'ombre, taillé pour Pierre.",
    exclusiveTo: "pierre",
    origin: { livre: 12 },
  },

  // ---------- Les serments de Pierre : un objet par voie (src/data/oaths.ts) ----------
  {
    id: "marteau_a_piston",
    name: "Marteau à piston",
    slot: "weapon",
    ...itemOf("violet", { force: 1 }),
    description: "Un tour de manivelle, et il cogne tout seul. Pierre choisit seulement où.",
    exclusiveTo: "pierre",
    origin: { invente: "Objet du lot « Serments » : donné à Pierre quand il choisit la voie du marteau. Le livre ne lui connaît que son vieux marteau (p. 9)." },
  },
  {
    id: "paratonnerre_de_cuivre",
    name: "Paratonnerre de cuivre",
    slot: "weapon",
    ...itemOf("violet", { magie: 1 }),
    description: "La pointe d'un vieux temple, sur un manche de marteau. Elle attire l'éclair.",
    exclusiveTo: "pierre",
    origin: { invente: "Objet du lot « Serments » : donné à Pierre quand il choisit la voie de la tempête. Absent du livre." },
  },
  {
    id: "compas_du_batisseur",
    name: "Compas du Bâtisseur",
    slot: "trinket",
    ...itemOf("violet", { meneur: 1 }),
    description: "Il trace des cercles parfaits. Les gens finissent toujours par s'asseoir dedans, ensemble.",
    exclusiveTo: "pierre",
    origin: { invente: "Objet du lot « Serments » : donné à Pierre quand il choisit la voie du Bâtisseur. Absent du livre." },
  },

  // ---------- Équipement de départ des compagnons ----------
  {
    id: "epee_courte",
    name: "Épée courte",
    slot: "weapon",
    ...itemOf("vert", { force: 1, meneur: 1 }),
    description: "Une lame de régiment, aiguisée si souvent qu'elle a raccourci.",
    origin: { invente: "Équipement de départ d'Aldric." },
  },
  {
    id: "arc_de_chasse",
    name: "Arc de chasse",
    slot: "weapon",
    ...itemOf("vert", { agilite: 1 }),
    description: "Un arc à lapins. Les lapins ne s'en plaignent plus.",
    origin: { invente: "Équipement de départ d'Ysaline." },
  },
  {
    id: "manteau_de_tribun",
    name: "Manteau de tribun",
    slot: "armor",
    ...itemOf("vert", { agilite: 1, magie: 1 }),
    description: "Du drap noir, sans bouton qui brille.",
    origin: { invente: "Équipement de départ du Champion ; le livre cite les tribuns de la nuit (p. 12), pas leur tenue." },
  },
  {
    id: "massue_cloutee",
    name: "Massue cloutée",
    slot: "weapon",
    ...itemOf("vert", { force: 1, agilite: 1 }),
    description: "Un pied de table, trois clous, beaucoup de fierté.",
    origin: { invente: "Équipement de départ de Grands-Yeux." },
  },
  {
    id: "baton_de_noisetier",
    name: "Bâton de noisetier",
    slot: "weapon",
    ...itemOf("vert", { magie: 1 }),
    description: "Il fait encore des feuilles au printemps.",
    origin: { invente: "Équipement de départ de Faustine." },
  },

  // ---------- Dons des compagnons qu'on laisse partir ----------
  {
    id: "espadon",
    name: "Espadon du pont",
    slot: "weapon",
    ...itemOf("or", { force: 2, meneur: 1 }),
    description: "Une épée à deux mains. Quand elle se lève, les rangs se taisent.",
    origin: { invente: "Don d'Aldric si le joueur le laisse partir." },
  },
  {
    id: "cape_d_ombre",
    name: "Cape d'ombre",
    slot: "armor",
    ...itemOf("violet", { agilite: 1 }),
    description: "Quand elle ne bouge pas, on jurerait un buisson.",
    origin: { invente: "Don d'Ysaline si le joueur la laisse partir." },
  },
  {
    id: "grimoire_roussi",
    name: "Grimoire roussi",
    // Une arme : la seule arme de Magie que Pierre puisse trouver, à la place du marteau.
    slot: "weapon",
    ...itemOf("violet", { magie: 1 }),
    description: "Les pages du milieu manquent. Elles ont pris feu.",
    origin: { invente: "Don de Faustine si le joueur la laisse partir." },
  },

  // ---------- Missions secondaires ----------
  {
    id: "cor_de_chasse",
    name: "Cor de chasse",
    slot: "trinket",
    ...itemOf("bleu", { meneur: 1 }),
    description: "On l'entend de l'autre côté de la forêt, même sans le vouloir.",
    origin: { invente: "Objet de la mission « La battue » ; il sert la caractéristique Meneur." },
  },
  {
    id: "cotte_de_mailles",
    name: "Cotte de mailles",
    slot: "armor",
    ...itemOf("bleu", { force: 1 }),
    description: "Lourde, froide, et bien plus sûre qu'une chemise.",
    origin: { invente: "Butin d'un camp de gnolls attaqué de front." },
  },
  {
    id: "banniere_rapiecee",
    name: "Bannière rapiécée",
    slot: "weapon",
    ...itemOf("bleu", { meneur: 1 }),
    description: "Un drap cousu au bout d'une lance. Derrière elle, on marche droit.",
    origin: { invente: "Butin d'un camp de gnolls encerclé ; il sert la caractéristique Meneur." },
  },
  {
    id: "sifflet_en_os",
    name: "Sifflet en os",
    slot: "trinket",
    ...itemOf("vert", { meneur: 1 }),
    description: "Un coup, on avance. Deux coups, les gnolls rentrent dîner.",
    origin: { invente: "Butin du camp de gnolls du ravin, encerclé ; il sert la caractéristique Meneur." },
  },
  {
    id: "tambour_de_guerre",
    name: "Tambour de guerre gnoll",
    slot: "trinket",
    ...itemOf("violet", { meneur: 1 }),
    description: "Tendu d'une peau que personne n'a voulu identifier.",
    origin: { invente: "Butin de la forteresse des gnolls, encerclée ; il sert la caractéristique Meneur." },
  },
  {
    id: "plastron_du_chef",
    name: "Plastron du chef gnoll",
    slot: "armor",
    ...itemOf("violet", { force: 1, meneur: 1 }),
    description: "Des casseroles martelées ensemble. L'effet est plutôt réussi.",
    origin: { invente: "Butin de la forteresse des gnolls, attaquée de front." },
  },
  {
    id: "robe_des_veilleurs",
    name: "Robe des veilleurs",
    slot: "armor",
    ...itemOf("violet", { magie: 1 }),
    description: "Le tissu tiédit quand on y pense très fort.",
    origin: { invente: "Objet de la mission « Le cercle des veilleurs » ; il sert la caractéristique Magie." },
  },

  // ---------- Missions des compagnons ----------
  {
    id: "epee_de_capitaine",
    name: "Épée de capitaine",
    slot: "weapon",
    ...itemOf("violet", { force: 1, meneur: 1 }),
    description: "Le pommeau porte vingt-deux encoches, une par homme ramené vivant.",
    origin: { invente: "Objet de la mission propre à Aldric." },
  },
  {
    id: "arc_long",
    name: "Arc long en if",
    slot: "weapon",
    ...itemOf("violet", { agilite: 1 }),
    description: "Plus grand que celle qui s'en sert. Il porte à trois cents pas.",
    origin: { invente: "Objet de la mission propre à Ysaline." },
  },
  {
    id: "lame_de_minuit",
    name: "Lame de minuit",
    slot: "weapon",
    ...itemOf("violet", { agilite: 1, magie: 1 }),
    description: "On la voit seulement quand toutes les lampes sont éteintes.",
    origin: { invente: "Objet de la mission propre au Champion." },
  },
  {
    id: "os_de_geant",
    name: "Os de géant",
    slot: "weapon",
    ...itemOf("or", { force: 1, agilite: 1 }),
    description: "Le trésor du clan. Personne n'a demandé au géant.",
    origin: { invente: "Objet de la mission propre à Grands-Yeux." },
  },
  {
    id: "baton_des_cendres",
    name: "Bâton des cendres",
    slot: "weapon",
    ...itemOf("or", { magie: 2, meneur: 1 }),
    description: "Noir d'un bout à l'autre, et tiède comme un pain.",
    origin: { invente: "Objet de la mission propre à Faustine." },
  },
];
