// Caractéristiques des affrontements et capacités qui y répondent.
// Une mission déclare ses caractéristiques (`MissionDef.traits`) ; chaque héros et chaque type de
// bataillon déclare ses capacités (`abilities`). Le moteur ne connaît aucun identifiant : il évalue
// l'effet de chaque capacité de chaque participant, une fois.
// Un héros apprend une capacité aux niveaux 1, 3, 5 et 7 (src/data/heroes.ts) ; sa puissance vient de
// `abilityPower` (src/data/balance.ts) : plus elle s'apprend tard, plus elle est forte.
// Les serments de Pierre lui en donnent d'autres : celles d'une voie ne servent que tant qu'elle domine
// (`HeroPathDef`) ; celles de rang 2 et 3 tirent leur puissance de `pathPower`.
// Au niveau 1, un vétéran garde la capacité de son bataillon.
// Tout ici est une proposition de jeu (voir src/data/invented.ts). Quelques noms sont ceux de l'auteur.
// Les ids sont des clés du contenu : ne jamais les renommer.
import { AbilityDef, Origin, TraitDef } from "../game/types";
import { abilityPower, pathPower } from "./balance";

export const TRAITS: TraitDef[] = [
  {
    id: "nombreux",
    name: "En grand nombre",
    description: "Ils sont nombreux. Qui sait en frapper plusieurs à la fois prend l'avantage.",
    origin: { invente: "Caractéristique de jeu du lot « Équipes » : elle distingue les affrontements contre une bande (gnolls, sectateurs, ogres)." },
  },
  {
    id: "solide",
    name: "Solides",
    description: "Des adversaires massifs, durs à entamer.",
    origin: { invente: "Caractéristique de jeu du lot « Équipes » : elle distingue les affrontements contre des monstres résistants (golems, troll, ogres)." },
  },
  {
    id: "furtif",
    name: "Furtifs",
    description: "Ils frappent sans se montrer. Il faut d'abord les débusquer.",
    origin: { invente: "Caractéristique de jeu du lot « Équipes » : elle distingue les affrontements contre des ennemis cachés (assassins, sectateurs)." },
  },
  {
    id: "montagne",
    name: "En montagne",
    description: "L'affrontement se passe en terrain escarpé.",
    origin: { invente: "Caractéristique de jeu du lot « Équipes » : elle décrit le terrain escarpé (troll, grolls, crêtes) ; l'éclaireuse y est à son aise." },
  },
];

/** Origine d'une capacité de héros. Le nom vient parfois des notes de l'auteur ; l'effet est toujours une proposition de jeu. */
const learnt = (hero: string, level: number, author = false): Origin => ({
  invente: `Capacité ${hero}, apprise au niveau ${level}. ${author ? "Le nom vient des notes de l'auteur ; l'effet et son chiffre sont inventés." : "Nom, effet et chiffre inventés pour le jeu."}`,
});

/** Origine d'une capacité que Pierre doit à ses serments. */
const sworn = (path: string, how: string): Origin => ({
  invente: `Capacité de Pierre sur la voie ${path}, ${how}. Nom, effet et chiffre inventés pour le jeu.`,
});

export const ABILITIES: AbilityDef[] = [
  // ---------- Pierre : niveaux 1, 3, 5, 7 ----------
  {
    id: "brise_roc",
    name: "Brise-roc",
    description: "Ses coups fendent ce qui est dur\u00A0: un avantage contre les adversaires solides.",
    effect: { type: "vsTrait", trait: "solide", power: abilityPower(1, "adversaire") },
    origin: learnt("de Pierre", 1),
  },
  {
    id: "porte_par_les_vents",
    name: "Porté par les vents",
    description: "Le vent le pousse là où il faut\u00A0: un avantage dans les missions d'Agilité.",
    effect: { type: "onStat", stat: "agilite", power: abilityPower(3, "caracteristique") },
    origin: learnt("de Pierre", 3, true),
  },
  {
    id: "frappe_double",
    name: "Frappe toujours deux fois",
    description: "Le marteau, puis la rafale\u00A0: un avantage dans les missions de Force.",
    effect: { type: "onStat", stat: "force", power: abilityPower(5, "caracteristique") },
    origin: learnt("de Pierre", 5, true),
  },
  {
    id: "veteran_du_maelstrom",
    name: "Vétéran du maelström",
    description: "Il ne marche plus dans la tempête, c'est elle qui le suit\u00A0: un avantage partout.",
    effect: { type: "always", power: abilityPower(7, "toujours") },
    origin: learnt("de Pierre", 7, true),
  },

  // ---------- La Chamane : niveaux 1, 3, 5, 7 ----------
  {
    id: "foudre_en_chaine",
    name: "Foudre en chaîne",
    description: "La foudre saute d'un ennemi à l'autre\u00A0: un avantage contre les ennemis en grand nombre.",
    effect: { type: "vsTrait", trait: "nombreux", power: abilityPower(1, "adversaire") },
    origin: learnt("de la Chamane", 1),
  },
  {
    id: "totem_de_force",
    name: "Totem de force",
    description: "Un totem planté au milieu des siens\u00A0: un avantage dans les missions de Force.",
    effect: { type: "onStat", stat: "force", power: abilityPower(3, "caracteristique") },
    origin: learnt("de la Chamane", 3, true),
  },
  {
    id: "souffle_des_ancetres",
    name: "Souffle des ancêtres",
    description: "Les anciens lui soufflent le bon geste\u00A0: un avantage dans les missions de Magie.",
    effect: { type: "onStat", stat: "magie", power: abilityPower(5, "caracteristique") },
    origin: learnt("de la Chamane", 5),
  },
  {
    id: "dechainement_primordial",
    name: "Déchaînement primordial",
    description: "La terre, l'eau, l'air et le feu à la fois\u00A0: un grand avantage dans les missions de Magie.",
    effect: { type: "onStat", stat: "magie", power: abilityPower(7, "caracteristique") },
    origin: learnt("de la Chamane", 7, true),
  },

  // ---------- Le Prince : niveaux 1, 3, 5, 7 ----------
  {
    id: "general",
    name: "Général",
    description: "Il sait commander\u00A0: chaque bataillon qui l'accompagne le rend plus fort.",
    effect: { type: "perTroop", power: abilityPower(1, "bataillon") },
    origin: learnt("du Prince", 1),
  },
  {
    id: "duelliste",
    name: "Duelliste",
    description: "Une fine lame, qu'on ne prend pas de court\u00A0: un avantage contre les ennemis furtifs.",
    effect: { type: "vsTrait", trait: "furtif", power: abilityPower(3, "adversaire") },
    origin: learnt("du Prince", 3),
  },
  {
    id: "maitre_d_arme",
    name: "Maître d'arme",
    description: "Il connaît la parade à chaque coup\u00A0: un avantage dans les missions de Force.",
    effect: { type: "onStat", stat: "force", power: abilityPower(5, "caracteristique") },
    origin: learnt("du Prince", 5, true),
  },
  {
    id: "au_nom_du_sanglier",
    name: "Au nom du sanglier",
    description: "Son blason fait tenir les rangs\u00A0: chaque bataillon le rend bien plus fort.",
    effect: { type: "perTroop", power: abilityPower(7, "bataillon") },
    origin: learnt("du Prince", 7),
  },

  // ---------- Aldric : niveaux 1, 3, 5, 7 ----------
  {
    id: "rangs_serres",
    name: "Rangs serrés",
    description: "Il place ses hommes épaule contre épaule\u00A0: chaque bataillon présent le rend plus fort.",
    effect: { type: "perTroop", power: abilityPower(1, "bataillon") },
    origin: learnt("d'Aldric", 1),
  },
  {
    id: "coup_d_estoc",
    name: "Coup d'estoc",
    description: "Un seul coup, bien droit\u00A0: un avantage dans les missions de Force.",
    effect: { type: "onStat", stat: "force", power: abilityPower(3, "caracteristique") },
    origin: learnt("d'Aldric", 3),
  },
  {
    id: "voix_de_sergent",
    name: "Voix de sergent",
    description: "On l'entend par-dessus la bataille\u00A0: un avantage dans les missions de Meneur.",
    effect: { type: "onStat", stat: "meneur", power: abilityPower(5, "caracteristique") },
    origin: learnt("d'Aldric", 5),
  },
  {
    id: "dernier_debout",
    name: "Dernier debout",
    description: "Vingt ans de métier, et toujours là\u00A0: un avantage partout.",
    effect: { type: "always", power: abilityPower(7, "toujours") },
    origin: learnt("d'Aldric", 7),
  },

  // ---------- Ysaline : niveaux 1, 3, 5, 7 ----------
  {
    id: "oeil_vif",
    name: "Œil vif",
    description: "Rien ne se cache longtemps devant elle\u00A0: un avantage contre les ennemis furtifs.",
    effect: { type: "vsTrait", trait: "furtif", power: abilityPower(1, "adversaire") },
    origin: learnt("d'Ysaline", 1),
  },
  {
    id: "tir_tendu",
    name: "Tir tendu",
    description: "La flèche part avant le bruit\u00A0: un avantage dans les missions d'Agilité.",
    effect: { type: "onStat", stat: "agilite", power: abilityPower(3, "caracteristique") },
    origin: learnt("d'Ysaline", 3),
  },
  {
    id: "pied_sur",
    name: "Pied sûr",
    description: "Elle grimpe comme on descend\u00A0: un avantage en montagne.",
    effect: { type: "vsTrait", trait: "montagne", power: abilityPower(5, "adversaire") },
    origin: learnt("d'Ysaline", 5),
  },
  {
    id: "fleche_unique",
    name: "Une seule flèche",
    description: "Elle n'en tire qu'une, et c'est la bonne\u00A0: un grand avantage dans les missions d'Agilité.",
    effect: { type: "onStat", stat: "agilite", power: abilityPower(7, "caracteristique") },
    origin: learnt("d'Ysaline", 7),
  },

  // ---------- Le Champion : niveaux 1, 3, 5, 7 ----------
  {
    id: "pas_de_velours",
    name: "Pas de velours",
    description: "Même les chiens ne lèvent pas la tête\u00A0: un avantage dans les missions d'Agilité.",
    effect: { type: "onStat", stat: "agilite", power: abilityPower(1, "caracteristique") },
    origin: learnt("du Champion", 1),
  },
  {
    id: "dette_d_honneur",
    name: "Dette d'honneur",
    description: "Il veille sur le Bâtisseur\u00A0: un avantage quand Pierre est dans l'équipe.",
    effect: { type: "withHero", heroId: "pierre", power: abilityPower(3, "adversaire") },
    origin: learnt("du Champion", 3),
  },
  {
    id: "nuit_sans_lune",
    name: "Nuit sans lune",
    description: "Il éteint le ciel\u00A0: un avantage dans les missions de Magie.",
    effect: { type: "onStat", stat: "magie", power: abilityPower(5, "caracteristique") },
    origin: learnt("du Champion", 5),
  },
  {
    id: "justice_de_la_nuit",
    name: "Justice de la nuit",
    description: "Personne ne lui échappe quand le soir tombe\u00A0: un avantage partout.",
    effect: { type: "always", power: abilityPower(7, "toujours") },
    origin: learnt("du Champion", 7),
  },

  // ---------- Grands-Yeux : niveaux 1, 3, 5, 7 ----------
  {
    id: "flair_de_gnoll",
    name: "Flair de gnoll",
    description: "Il sent les gens de loin, et c'est réciproque\u00A0: un avantage contre les ennemis furtifs.",
    effect: { type: "vsTrait", trait: "furtif", power: abilityPower(1, "adversaire") },
    origin: learnt("de Grands-Yeux", 1),
  },
  {
    id: "coup_aux_genoux",
    name: "Coup aux genoux",
    description: "Plus ils sont grands, mieux il vise\u00A0: un avantage contre les adversaires solides.",
    effect: { type: "vsTrait", trait: "solide", power: abilityPower(3, "adversaire") },
    origin: learnt("de Grands-Yeux", 3),
  },
  {
    id: "a_quatre_pattes",
    name: "À quatre pattes",
    description: "Il va plus vite sans se tenir droit\u00A0: un avantage dans les missions d'Agilité.",
    effect: { type: "onStat", stat: "agilite", power: abilityPower(5, "caracteristique") },
    origin: learnt("de Grands-Yeux", 5),
  },
  {
    id: "meme_pas_mal",
    name: "Même pas mal",
    description: "Il est déjà tombé de bien plus haut\u00A0: un avantage partout.",
    effect: { type: "always", power: abilityPower(7, "toujours") },
    origin: learnt("de Grands-Yeux", 7),
  },

  // ---------- Faustine : niveaux 1, 3, 5, 7 ----------
  {
    id: "etincelle",
    name: "Étincelle",
    description: "Une flamme au bout des doigts\u00A0: un avantage dans les missions de Magie.",
    effect: { type: "onStat", stat: "magie", power: abilityPower(1, "caracteristique") },
    origin: learnt("de Faustine", 1),
  },
  {
    id: "gerbe_de_feu",
    name: "Gerbe de feu",
    description: "Elle vise mal, mais large\u00A0: un avantage contre les ennemis en grand nombre.",
    effect: { type: "vsTrait", trait: "nombreux", power: abilityPower(3, "adversaire") },
    origin: learnt("de Faustine", 3),
  },
  {
    id: "contrecoup_dompte",
    name: "Contrecoup dompté",
    description: "Elle a enfin appris à lâcher à temps\u00A0: un avantage dans les missions de Magie.",
    effect: { type: "onStat", stat: "magie", power: abilityPower(5, "caracteristique") },
    origin: learnt("de Faustine", 5),
  },
  {
    id: "mur_de_flammes",
    name: "Mur de flammes",
    description: "Un sort de maître, et cette fois volontaire\u00A0: un grand avantage dans les missions de Magie.",
    effect: { type: "onStat", stat: "magie", power: abilityPower(7, "caracteristique") },
    origin: learnt("de Faustine", 7),
  },

  // ---------- Pierre, voie du marteau : il garde ses quatre capacités, et en gagne deux ----------
  {
    id: "coup_de_piston",
    name: "Coup de piston",
    description: "Le sol saute, et tout le monde avec\u00A0: un avantage contre les ennemis en grand nombre.",
    effect: { type: "vsTrait", trait: "nombreux", power: pathPower(2, "adversaire") },
    origin: sworn("du marteau", "gagnée au rang 2"),
  },
  {
    id: "mille_coups",
    name: "Mille autels, mille coups",
    description: "À force de planter des clous, on apprend à cogner juste\u00A0: un grand avantage dans les missions de Force.",
    effect: { type: "onStat", stat: "force", power: pathPower(3, "caracteristique") },
    origin: sworn("du marteau", "gagnée au rang 3"),
  },

  // ---------- Pierre, voie de la tempête : quatre autres capacités (le vent d'abord, la foudre ensuite), et deux ----------
  {
    id: "rafale",
    name: "Rafale",
    description: "Il souffle, et les chapeaux partent avec les gens\u00A0: un avantage contre les ennemis en grand nombre.",
    effect: { type: "vsTrait", trait: "nombreux", power: abilityPower(1, "adversaire") },
    origin: sworn("de la tempête", "apprise au niveau 1"),
  },
  {
    id: "la_main_au_vent",
    name: "La main au vent",
    description: "Il ouvre la paume, et l'air s'y couche\u00A0: un avantage dans les missions de Magie.",
    effect: { type: "onStat", stat: "magie", power: abilityPower(3, "caracteristique") },
    origin: sworn("de la tempête", "apprise au niveau 3"),
  },
  {
    id: "foudre_apprivoisee",
    name: "Foudre apprivoisée",
    description: "Elle tombe où il montre, le plus souvent\u00A0: un avantage dans les missions de Magie.",
    effect: { type: "onStat", stat: "magie", power: abilityPower(5, "caracteristique") },
    origin: sworn("de la tempête", "apprise au niveau 5"),
  },
  {
    id: "oeil_du_cyclone",
    name: "Œil du cyclone",
    description: "Autour de lui tout vole, sauf lui\u00A0: un avantage partout.",
    effect: { type: "always", power: abilityPower(7, "toujours") },
    origin: sworn("de la tempête", "apprise au niveau 7"),
  },
  {
    id: "qui_depasse",
    name: "Tout ce qui dépasse",
    description: "L'éclair choisit toujours le plus haut\u00A0: un avantage contre les adversaires solides.",
    effect: { type: "vsTrait", trait: "solide", power: pathPower(2, "adversaire") },
    origin: sworn("de la tempête", "gagnée au rang 2"),
  },
  {
    id: "l_orage_c_est_lui",
    name: "L'orage, c'est lui",
    description: "On ne sait plus lequel des deux suit l'autre\u00A0: un grand avantage dans les missions de Magie.",
    effect: { type: "onStat", stat: "magie", power: pathPower(3, "caracteristique") },
    origin: sworn("de la tempête", "gagnée au rang 3"),
  },

  // ---------- Pierre, voie du Bâtisseur : deux capacités changent, et il en gagne deux ----------
  {
    id: "chef_de_chantier",
    name: "Chef de chantier",
    description: "Chacun sait où poser les pieds\u00A0: chaque bataillon présent le rend plus fort.",
    effect: { type: "perTroop", power: abilityPower(3, "bataillon") },
    origin: sworn("du Bâtisseur", "apprise au niveau 3"),
  },
  {
    id: "un_mot_pour_chacun",
    name: "Un mot pour chacun",
    description: "Il a retenu tous les prénoms\u00A0: un avantage dans les missions de Meneur.",
    effect: { type: "onStat", stat: "meneur", power: abilityPower(5, "caracteristique") },
    origin: sworn("du Bâtisseur", "apprise au niveau 5"),
  },
  {
    id: "echafaudage",
    name: "Échafaudage",
    description: "Ils montent les uns sur les autres, et ça tient\u00A0: chaque bataillon présent le rend plus fort.",
    effect: { type: "perTroop", power: pathPower(2, "bataillon") },
    origin: sworn("du Bâtisseur", "gagnée au rang 2"),
  },
  {
    id: "on_le_suivrait",
    name: "On le suivrait n'importe où",
    description: "Même sous la pluie, surtout sous la pluie\u00A0: un grand avantage dans les missions de Meneur.",
    effect: { type: "onStat", stat: "meneur", power: pathPower(3, "caracteristique") },
    origin: sworn("du Bâtisseur", "gagnée au rang 3"),
  },

  // ---------- Hermance : niveaux 3, 5, 7 (au niveau 1, « Mur de boucliers ») ----------
  {
    id: "etendard_haut",
    name: "Étendard haut",
    description: "On le voit de loin, et l'on tient pour lui\u00A0: chaque bataillon présent la rend plus forte.",
    effect: { type: "perTroop", power: abilityPower(3, "bataillon") },
    origin: learnt("d'Hermance", 3),
  },
  {
    id: "hampe_ferree",
    name: "Hampe ferrée",
    description: "Un drapeau, c'est aussi un très long bâton\u00A0: un avantage dans les missions de Force.",
    effect: { type: "onStat", stat: "force", power: abilityPower(5, "caracteristique") },
    origin: learnt("d'Hermance", 5),
  },
  {
    id: "l_appel_du_soir",
    name: "L'appel du soir",
    description: "Elle dit chaque nom, même ceux qui ne répondent plus\u00A0: un avantage partout.",
    effect: { type: "always", power: abilityPower(7, "toujours") },
    origin: learnt("d'Hermance", 7),
  },

  // ---------- Gaspard : niveaux 3, 5, 7 (au niveau 1, « Mur de boucliers ») ----------
  {
    id: "coup_de_bouclier",
    name: "Coup de bouclier",
    description: "Un bouclier, ça se lance aussi vers l'avant\u00A0: un avantage dans les missions de Force.",
    effect: { type: "onStat", stat: "force", power: abilityPower(3, "caracteristique") },
    origin: learnt("de Gaspard", 3),
  },
  {
    id: "mur_a_lui_seul",
    name: "Un mur à lui seul",
    description: "On cogne dessus, et c'est l'autre qui recule\u00A0: un avantage contre les adversaires solides.",
    effect: { type: "vsTrait", trait: "solide", power: abilityPower(5, "adversaire") },
    origin: learnt("de Gaspard", 5),
  },
  {
    id: "neuf_encoches",
    name: "Neuf encoches",
    description: "Il pousse comme ils poussaient à dix\u00A0: un grand avantage dans les missions de Force.",
    effect: { type: "onStat", stat: "force", power: abilityPower(7, "caracteristique") },
    origin: learnt("de Gaspard", 7),
  },

  // ---------- Isaure : niveaux 3, 5, 7 (au niveau 1, « Pisteurs ») ----------
  {
    id: "troisieme_lentille",
    name: "Troisième lentille",
    description: "Un clic, et le lointain devient proche\u00A0: un avantage dans les missions d'Agilité.",
    effect: { type: "onStat", stat: "agilite", power: abilityPower(3, "caracteristique") },
    origin: learnt("d'Isaure", 3),
  },
  {
    id: "defaut_de_l_armure",
    name: "Le défaut de l'armure",
    description: "Il y en a toujours un, il suffit de bien regarder\u00A0: un avantage contre les adversaires solides.",
    effect: { type: "vsTrait", trait: "solide", power: abilityPower(5, "adversaire") },
    origin: learnt("d'Isaure", 5),
  },
  {
    id: "a_perte_de_vue",
    name: "À perte de vue",
    description: "Elle tire sur ce que les autres devinent\u00A0: un grand avantage dans les missions d'Agilité.",
    effect: { type: "onStat", stat: "agilite", power: abilityPower(7, "caracteristique") },
    origin: learnt("d'Isaure", 7),
  },

  // ---------- Colin : niveaux 3, 5, 7 (au niveau 1, « Pisteurs ») ----------
  {
    id: "collets_et_machoires",
    name: "Collets et mâchoires",
    description: "Plus ils sont, plus il en attrape\u00A0: un avantage contre les ennemis en grand nombre.",
    effect: { type: "vsTrait", trait: "nombreux", power: abilityPower(3, "adversaire") },
    origin: learnt("de Colin", 3),
  },
  {
    id: "bagou",
    name: "Un sacré bagou",
    description: "Il vendrait un collet à un lapin\u00A0: un avantage dans les missions de Meneur.",
    effect: { type: "onStat", stat: "meneur", power: abilityPower(5, "caracteristique") },
    origin: learnt("de Colin", 5),
  },
  {
    id: "un_tour_d_avance",
    name: "Un tour d'avance",
    description: "Il était déjà là hier, au cas où\u00A0: un avantage partout.",
    effect: { type: "always", power: abilityPower(7, "toujours") },
    origin: learnt("de Colin", 7),
  },

  // ---------- Octavie : niveaux 3, 5, 7 (au niveau 1, « Éclats ») ----------
  {
    id: "minute_empruntee",
    name: "Une minute empruntée",
    description: "Elle la rend toujours, un peu usée\u00A0: un avantage dans les missions de Magie.",
    effect: { type: "onStat", stat: "magie", power: abilityPower(3, "caracteristique") },
    origin: learnt("d'Octavie", 3),
  },
  {
    id: "mecanique_bien_reglee",
    name: "Mécanique bien réglée",
    description: "Tout le monde part à l'heure, et du bon pied\u00A0: chaque bataillon présent la rend plus forte.",
    effect: { type: "perTroop", power: abilityPower(5, "bataillon") },
    origin: learnt("d'Octavie", 5),
  },
  {
    id: "l_heure_juste",
    name: "L'heure juste",
    description: "Elle sait quand frapper, à la seconde près\u00A0: un avantage partout.",
    effect: { type: "always", power: abilityPower(7, "toujours") },
    origin: learnt("d'Octavie", 7),
  },

  // ---------- Anselme : niveaux 3, 5, 7 (au niveau 1, « Éclats ») ----------
  {
    id: "brume_en_fiole",
    name: "Brume en fiole",
    description: "Dans son brouillard, c'est lui qui est caché\u00A0: un avantage contre les ennemis furtifs.",
    effect: { type: "vsTrait", trait: "furtif", power: abilityPower(3, "adversaire") },
    origin: learnt("d'Anselme", 3),
  },
  {
    id: "souffle_de_verrier",
    name: "Souffle de verrier",
    description: "Long, chaud, et sans trembler\u00A0: un avantage dans les missions de Magie.",
    effect: { type: "onStat", stat: "magie", power: abilityPower(5, "caracteristique") },
    origin: learnt("d'Anselme", 5),
  },
  {
    id: "la_grande_fiole",
    name: "La grande fiole",
    description: "Il ne l'ouvre que s'il n'y a plus le choix\u00A0: un grand avantage dans les missions de Magie.",
    effect: { type: "onStat", stat: "magie", power: abilityPower(7, "caracteristique") },
    origin: learnt("d'Anselme", 7),
  },

  // ---------- Bataillons ----------
  {
    id: "pisteurs",
    name: "Pisteurs",
    description: "Ils lisent les traces\u00A0: un avantage contre les ennemis furtifs.",
    effect: { type: "vsTrait", trait: "furtif", power: 4 },
    origin: { invente: "Capacité de jeu du lot « Équipes », donnée aux archers-chasseurs : +4 de puissance contre les ennemis « Furtifs »." },
  },
  {
    id: "mur_de_boucliers",
    name: "Mur de boucliers",
    description: "Ils tiennent la ligne\u00A0: un avantage contre les ennemis en grand nombre.",
    effect: { type: "vsTrait", trait: "nombreux", power: 4 },
    origin: { invente: "Capacité de jeu du lot « Équipes », donnée aux fantassins : +4 de puissance contre les ennemis « En grand nombre »." },
  },
  {
    id: "eclats",
    name: "Éclats",
    description: "Leurs sorts font éclater ce qui est dur\u00A0: un avantage contre les adversaires solides.",
    effect: { type: "vsTrait", trait: "solide", power: 4 },
    origin: { invente: "Capacité de jeu du lot « Équipes », donnée aux apprentis mages : +4 de puissance contre les adversaires « Solides »." },
  },
];
