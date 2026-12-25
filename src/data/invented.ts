// Registre de tout ce que le jeu INVENTE, DÉDUIT ou MODIFIE par rapport au livre, à faire valider par l'auteur.
// Chaque entrée dit QUOI s'écarte du livre et POURQUOI, page à l'appui, pour que l'auteur puisse trancher.
// Les tests échouent si une donnée d'origine « invente » manque ici, si une entrée ne désigne plus rien,
// ou s'il manque l'entrée d'une mission secondaire, d'un objet qu'elle donne, d'une rencontre, d'une fiche
// à indice ou d'une règle chiffrée. Pour une invention, `pourquoi` reprend mot pour mot l'origine écrite
// dans la donnée.
// Vocabulaire : ce registre emploie les mots de l'interface (« Arme », « Armure », « Bijou »).
// Références : heros:<id> | objet:<id> | chronique:<id> | mission:<id> | option:<mission>/<option> | arc:<id>
//   | rencontre:<héros> | serment:<id> | voie:<héros>/<voie> | caracteristique:<id> | capacite:<id> | troupe:<id>
//   | consommable:<id> | decor:<id> | adversaire:<id> | regle:<nom dans RULES>
// Tout ce qui touche aux équipes, aux caractéristiques, aux compagnons, aux serments et aux vétérans est une
// proposition de jeu. Les chiffres se lisent dans src/data/balance.ts : ce registre ne les répète que s'ils
// disent quelque chose à l'auteur.
// Ce fichier n'est jamais affiché dans le jeu.

export interface InventedEntry {
  ref: string;
  /**
   * invente = absent du livre ; ecart = présent dans le livre, mais déduit, déplacé ou modifié par le jeu ;
   * regle = un chiffre des règles du jeu (src/data/balance.ts), que le livre ne donne pas.
   */
  nature: "invente" | "ecart" | "regle";
  quoi: string;
  pourquoi: string;
}

/** La convention de jeu commune aux fiches de lieu à gagner. */
const FICHE_A_GAGNER =
  "Convention de jeu du Jalon 1 : le nom du lieu se voit sur la mission, la fiche se gagne à la première réussite ; l'indice est un texte d'interface, absent du livre.";

/** La convention de jeu commune aux fiches ouvertes au Jalon 2. */
const FICHE_JALON_2 = "Convention de jeu du Jalon 2 : la fiche s'ouvre par l'histoire, une mission ou un niveau ; l'indice est un texte d'interface, absent du livre.";

export const INVENTED: InventedEntry[] = [
  // ---------- Inventions : objets ----------
  {
    ref: "objet:armure_cuir",
    nature: "invente",
    quoi: "L'objet « Armure de cuir » (vert ; Force et Agilité).",
    pourquoi: "Objet générique du Jalon 0, sans source dans le livre ; conservé car c'est une clé de sauvegarde.",
  },
  {
    ref: "objet:epee_courte",
    nature: "invente",
    quoi: "L'objet « Épée courte » (vert ; Force et Meneur).",
    pourquoi: "Équipement de départ d'Aldric.",
  },
  {
    ref: "objet:arc_de_chasse",
    nature: "invente",
    quoi: "L'objet « Arc de chasse » (vert ; Agilité).",
    pourquoi: "Équipement de départ d'Ysaline.",
  },
  {
    ref: "objet:manteau_de_tribun",
    nature: "invente",
    quoi: "L'objet « Manteau de tribun » (vert ; Agilité et Magie).",
    pourquoi: "Équipement de départ du Champion ; le livre cite les tribuns de la nuit (p. 12), pas leur tenue.",
  },
  {
    ref: "objet:massue_cloutee",
    nature: "invente",
    quoi: "L'objet « Massue cloutée » (vert ; Force et Agilité).",
    pourquoi: "Équipement de départ de Grands-Yeux.",
  },
  {
    ref: "objet:baton_de_noisetier",
    nature: "invente",
    quoi: "L'objet « Bâton de noisetier » (vert ; Magie).",
    pourquoi: "Équipement de départ de Faustine.",
  },
  {
    ref: "objet:espadon",
    nature: "invente",
    quoi: "L'objet « Espadon du pont » (or ; Force et Meneur).",
    pourquoi: "Don d'Aldric si le joueur le laisse partir.",
  },
  {
    ref: "objet:cape_d_ombre",
    nature: "invente",
    quoi: "L'objet « Cape d'ombre » (violet ; Agilité).",
    pourquoi: "Don d'Ysaline si le joueur la laisse partir.",
  },
  {
    ref: "objet:grimoire_roussi",
    nature: "invente",
    quoi: "L'objet « Grimoire roussi » (arme violette ; Magie).",
    pourquoi: "Don de Faustine si le joueur la laisse partir.",
  },
  {
    ref: "objet:cor_de_chasse",
    nature: "invente",
    quoi: "L'objet « Cor de chasse » (bleu ; Meneur).",
    pourquoi: "Objet de la mission « La battue » ; il sert la caractéristique Meneur.",
  },
  {
    ref: "objet:cotte_de_mailles",
    nature: "invente",
    quoi: "L'objet « Cotte de mailles » (bleu ; Force).",
    pourquoi: "Butin d'un camp de gnolls attaqué de front.",
  },
  {
    ref: "objet:banniere_rapiecee",
    nature: "invente",
    quoi: "L'objet « Bannière rapiécée » (bleu ; Meneur).",
    pourquoi: "Butin d'un camp de gnolls encerclé ; il sert la caractéristique Meneur.",
  },
  {
    ref: "objet:plastron_du_chef",
    nature: "invente",
    quoi: "L'objet « Plastron du chef gnoll » (violet ; Force et Meneur).",
    pourquoi: "Butin de la forteresse des gnolls, attaquée de front.",
  },
  {
    ref: "objet:sifflet_en_os",
    nature: "invente",
    quoi: "L'objet « Sifflet en os » (vert ; Meneur).",
    pourquoi: "Butin du camp de gnolls du ravin, encerclé ; il sert la caractéristique Meneur.",
  },
  {
    ref: "objet:tambour_de_guerre",
    nature: "invente",
    quoi: "L'objet « Tambour de guerre gnoll » (violet ; Meneur).",
    pourquoi: "Butin de la forteresse des gnolls, encerclée ; il sert la caractéristique Meneur.",
  },
  {
    ref: "objet:robe_des_veilleurs",
    nature: "invente",
    quoi: "L'objet « Robe des veilleurs » (violet ; Magie).",
    pourquoi: "Objet de la mission « Le cercle des veilleurs » ; il sert la caractéristique Magie.",
  },
  {
    ref: "objet:epee_de_capitaine",
    nature: "invente",
    quoi: "L'objet « Épée de capitaine » (violet ; Force et Meneur).",
    pourquoi: "Objet de la mission propre à Aldric.",
  },
  {
    ref: "objet:arc_long",
    nature: "invente",
    quoi: "L'objet « Arc long en if » (violet ; Agilité).",
    pourquoi: "Objet de la mission propre à Ysaline.",
  },
  {
    ref: "objet:lame_de_minuit",
    nature: "invente",
    quoi: "L'objet « Lame de minuit » (violet ; Agilité et Magie).",
    pourquoi: "Objet de la mission propre au Champion.",
  },
  {
    ref: "objet:os_de_geant",
    nature: "invente",
    quoi: "L'objet « Os de géant » (or ; Force et Agilité).",
    pourquoi: "Objet de la mission propre à Grands-Yeux.",
  },
  {
    ref: "objet:baton_des_cendres",
    nature: "invente",
    quoi: "L'objet « Bâton des cendres » (or ; Magie et Meneur).",
    pourquoi: "Objet de la mission propre à Faustine.",
  },
  {
    ref: "objet:marteau_a_piston",
    nature: "invente",
    quoi: "L'objet « Marteau à piston » (violet ; Force).",
    pourquoi: "Objet du lot « Serments » : donné à Pierre quand il choisit la voie du marteau. Le livre ne lui connaît que son vieux marteau (p. 9).",
  },
  {
    ref: "objet:paratonnerre_de_cuivre",
    nature: "invente",
    quoi: "L'objet « Paratonnerre de cuivre » (violet ; Magie).",
    pourquoi: "Objet du lot « Serments » : donné à Pierre quand il choisit la voie de la tempête. Absent du livre.",
  },
  {
    ref: "objet:compas_du_batisseur",
    nature: "invente",
    quoi: "L'objet « Compas du Bâtisseur » (violet ; Meneur).",
    pourquoi: "Objet du lot « Serments » : donné à Pierre quand il choisit la voie du Bâtisseur. Absent du livre.",
  },

  // ---------- Inventions : approches ----------
  {
    ref: "option:bandits_ravin/front",
    nature: "invente",
    quoi: "L'approche « Attaquer de front » de la mission « Le camp des gnolls ».",
    pourquoi: "Alternative de jeu : le livre ne raconte que l'attaque de nuit, pendant la tempête (p. 10).",
  },
  {
    ref: "option:bandits_ravin/encercler",
    nature: "invente",
    quoi: "L'approche « Encercler le camp » de la mission « Le camp des gnolls ».",
    pourquoi: "Alternative de jeu : une approche pour le Meneur et ses bataillons ; le livre ne raconte que l'attaque de nuit (p. 10).",
  },
  {
    ref: "option:assassins_secte/porte",
    nature: "invente",
    quoi: "L'approche « Enfoncer la porte » de la mission « Les assassins de la secte ».",
    pourquoi: "Approche de jeu : le livre dit que la troupe des assassins se fait battre (p. 18), sans dire comment.",
  },
  {
    ref: "option:ogres_points_eau/crue",
    nature: "invente",
    quoi: "L'approche « Attendre l'orage et la crue » de la mission « D'un point d'eau à l'autre ».",
    pourquoi: "Approche de jeu : dans le livre (p. 22), l'orage accompagne la traque sans arrêter les ogres.",
  },
  {
    ref: "option:troll_montagne/filet",
    nature: "invente",
    quoi: "L'approche « Tendre un filet entre les ruines » de la mission « Le troll des ruines » (Agilité et Force).",
    pourquoi: "Approche de jeu du lot « Serments » : elle change ce que la mission demande. Le livre ne la raconte pas.",
  },
  {
    ref: "option:troll_montagne/berceuse",
    nature: "invente",
    quoi: "L'approche « Lui chanter une berceuse » de la mission « Le troll des ruines » (Magie et Meneur).",
    pourquoi: "Approche de jeu du lot « Serments » : elle change ce que la mission demande. Le livre ne la raconte pas.",
  },
  {
    ref: "option:mille_autels/tailler",
    nature: "invente",
    quoi: "L'approche « Un petit, bien taillé » de la mission « Un millier d'autels » (Agilité et Force).",
    pourquoi: "Approche de jeu du lot « Serments » : elle change ce que la mission demande. Le livre ne la raconte pas.",
  },
  {
    ref: "option:mille_autels/d_une_traite",
    nature: "invente",
    quoi: "L'approche « Deux d'un coup, sans dormir » de la mission « Un millier d'autels » (Force).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du marteau. Absente du livre.",
  },
  {
    ref: "option:mille_autels/coiffer",
    nature: "invente",
    quoi: "L'approche « Un autel qui attire la foudre » de la mission « Un millier d'autels » (Magie et Agilité).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie de la tempête. Absente du livre.",
  },
  {
    ref: "option:mille_autels/fete",
    nature: "invente",
    quoi: "L'approche « Un autel pour tout le village » de la mission « Un millier d'autels » (Meneur et Force).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du Bâtisseur. Absente du livre.",
  },
  {
    ref: "option:maree_de_sable/tranchee",
    nature: "invente",
    quoi: "L'approche « Fendre la plaine en deux » de la mission « La marée de sable » (Force).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du marteau. Absente du livre.",
  },
  {
    ref: "option:maree_de_sable/cyclone",
    nature: "invente",
    quoi: "L'approche « Souffler le sable chez lui » de la mission « La marée de sable » (Magie et Agilité).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie de la tempête. Absente du livre.",
  },
  {
    ref: "option:maree_de_sable/sacs_de_sable",
    nature: "invente",
    quoi: "L'approche « Remplir des sacs, tous ensemble » de la mission « La marée de sable » (Meneur et Force).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du Bâtisseur. Absente du livre.",
  },
  {
    ref: "option:ogres_points_eau/arbres",
    nature: "invente",
    quoi: "L'approche « Leur faire tomber les arbres » de la mission « D'un point d'eau à l'autre » (Force).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du marteau. Absente du livre.",
  },
  {
    ref: "option:ogres_points_eau/mare",
    nature: "invente",
    quoi: "L'approche « Attirer la foudre sur la mare » de la mission « D'un point d'eau à l'autre » (Magie et Agilité).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie de la tempête. Absente du livre.",
  },
  {
    ref: "option:ogres_points_eau/guetteurs",
    nature: "invente",
    quoi: "L'approche « Quelqu'un à chaque point d'eau » de la mission « D'un point d'eau à l'autre » (Meneur et Agilité).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du Bâtisseur. Absente du livre.",
  },
  {
    ref: "option:pierre_02_montagnes/pitons",
    nature: "invente",
    quoi: "L'approche « Planter des pitons » de la mission « Franchir l'infranchissable » (Force et Agilité).",
    pourquoi: "Approche de jeu du lot « Serments » : elle change ce que la mission demande. Le livre ne la raconte pas.",
  },
  {
    ref: "option:pierre_03_butin/deux_voyages",
    nature: "invente",
    quoi: "L'approche « Faire deux voyages » de la mission « Le butin rendu » (Agilité et Force).",
    pourquoi: "Approche de jeu du lot « Serments » : elle change ce que la mission demande. Le livre ne la raconte pas.",
  },
  {
    ref: "option:pierre_03_butin/charrette",
    nature: "invente",
    quoi: "L'approche « S'atteler à la charrette » de la mission « Le butin rendu » (Force).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du marteau. Absente du livre.",
  },
  {
    ref: "option:pierre_03_butin/brise",
    nature: "invente",
    quoi: "L'approche « Confier les sacs au vent » de la mission « Le butin rendu » (Magie et Agilité).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie de la tempête. Absente du livre.",
  },
  {
    ref: "option:pierre_03_butin/embaucher",
    nature: "invente",
    quoi: "L'approche « Embaucher des bras » de la mission « Le butin rendu » (Meneur et Force).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du Bâtisseur. Absente du livre.",
  },
  {
    ref: "option:pierre_04_rustakuchek/sur_son_dos",
    nature: "invente",
    quoi: "L'approche « Tout monter sur son dos » de la mission « L'autel de RustaKuchek » (Force).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du marteau. Absente du livre.",
  },
  {
    ref: "option:pierre_04_rustakuchek/bercer",
    nature: "invente",
    quoi: "L'approche « Laisser le vent bercer le troll » de la mission « L'autel de RustaKuchek » (Magie et Agilité).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie de la tempête. Absente du livre.",
  },
  {
    ref: "option:pierre_04_rustakuchek/village",
    nature: "invente",
    quoi: "L'approche « Faire la chaîne avec le village » de la mission « L'autel de RustaKuchek » (Meneur et Force).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du Bâtisseur. Absente du livre.",
  },
  {
    ref: "option:pierre_05_batisseur/cloitre",
    nature: "invente",
    quoi: "L'approche « Se glisser par le cloître » de la mission « Le Bâtisseur » (Agilité et Force).",
    pourquoi: "Approche de jeu du lot « Serments » : elle change ce que la mission demande. Le livre ne la raconte pas.",
  },
  {
    ref: "option:pierre_05_batisseur/mur_porteur",
    nature: "invente",
    quoi: "L'approche « Frapper le mur porteur » de la mission « Le Bâtisseur » (Force).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du marteau. Absente du livre.",
  },
  {
    ref: "option:pierre_05_batisseur/nef",
    nature: "invente",
    quoi: "L'approche « Ouvrir la nef à l'orage » de la mission « Le Bâtisseur » (Magie et Agilité).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie de la tempête. Absente du livre.",
  },
  {
    ref: "option:pierre_05_batisseur/tribuns",
    nature: "invente",
    quoi: "L'approche « Rallier les tribuns » de la mission « Le Bâtisseur » (Meneur et Force).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du Bâtisseur. Absente du livre.",
  },
  {
    ref: "option:pierre_06_grolls/bras_le_corps",
    nature: "invente",
    quoi: "L'approche « Les prendre à bras-le-corps » de la mission « Les deux grolls » (Force).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du marteau. Absente du livre.",
  },
  {
    ref: "option:pierre_06_grolls/precipice",
    nature: "invente",
    quoi: "L'approche « Les souffler dans le vide » de la mission « Les deux grolls » (Magie et Agilité).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie de la tempête. Absente du livre.",
  },
  {
    ref: "option:pierre_06_grolls/bergers",
    nature: "invente",
    quoi: "L'approche « Lever les bergers » de la mission « Les deux grolls » (Meneur et Agilité).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du Bâtisseur. Absente du livre.",
  },
  {
    ref: "option:pierre_07_eleniusos/autel_noir",
    nature: "invente",
    quoi: "L'approche « Marcher droit sur l'autel » de la mission « Avant le crépuscule » (Force).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du marteau. Absente du livre.",
  },
  {
    ref: "option:pierre_07_eleniusos/orage",
    nature: "invente",
    quoi: "L'approche « Faire descendre l'orage » de la mission « Avant le crépuscule » (Magie et Agilité).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie de la tempête. Absente du livre.",
  },
  {
    ref: "option:pierre_07_eleniusos/lanternes",
    nature: "invente",
    quoi: "L'approche « Encercler les ruines » de la mission « Avant le crépuscule » (Meneur et Force).",
    pourquoi: "Approche de jeu du lot « Serments », ouverte par la voie du Bâtisseur. Absente du livre.",
  },

  // ---------- Inventions : compagnons ----------
  {
    ref: "heros:mercenaire",
    nature: "invente",
    quoi: "Le personnage « Aldric » : son nom, son histoire, ses caractéristiques et ses capacités.",
    pourquoi: "Compagnon du lot « Compagnons » : un mercenaire ordinaire, absent du livre.",
  },
  {
    ref: "heros:eclaireuse",
    nature: "invente",
    quoi: "Le personnage « Ysaline » : son nom, son histoire, ses caractéristiques et ses capacités.",
    pourquoi: "Compagne du lot « Compagnons » : une éclaireuse ordinaire, absente du livre.",
  },
  {
    ref: "heros:apprentie",
    nature: "invente",
    quoi: "Le personnage « Faustine » : son nom, son histoire, ses caractéristiques et ses capacités.",
    pourquoi: "Compagne du lot « Compagnons » : une apprentie magicienne ordinaire, absente du livre.",
  },

  // ---------- Inventions : les voies de Pierre et ses serments (lot « Serments ») ----------
  {
    ref: "voie:pierre/marteau",
    nature: "invente",
    quoi: "« La voie du marteau » (Force) : son titre « Le Marteau de Zékrom », sa croissance, ses points et ses capacités.",
    pourquoi: "Voie de Pierre du lot « Serments » : il garde sa force et la pousse plus loin. Le livre le montre brisant tout au marteau (p. 12), sans parler de voie.",
  },
  {
    ref: "voie:pierre/tempete",
    nature: "invente",
    quoi: "« La voie de la tempête » (Magie) : son titre « L'Enfant de l'orage », sa croissance, ses points et ses capacités.",
    pourquoi: "Voie de Pierre du lot « Serments », demandée par le créateur : un héros de la tempête avec des pouvoirs de foudre. Dans le livre, la magie de Pierre est celle du vent (p. 9), et l'éclair est le signe de la Chamane : ici, le vent vient d'abord, la foudre ensuite.",
  },
  {
    ref: "voie:pierre/batisseur",
    nature: "invente",
    quoi: "« La voie du Bâtisseur » (Meneur) : son titre « Le Bâtisseur », sa croissance, ses points et ses capacités.",
    pourquoi: "Voie de Pierre du lot « Serments » : il apprend à mener. Le nom de Bâtisseur lui vient des tribuns (p. 12) ; le livre ne lui donne pas de troupes.",
  },
  {
    ref: "serment:pierre_vent",
    nature: "invente",
    quoi: "Le serment « La rafale » : son récit, ses trois réponses (« À ses deux mains », « Au vent », « À qui tient la corde ») et leurs suites.",
    pourquoi: "Premier serment du lot « Serments » : la nuit d'après les montagnes, Pierre se demande qui l'a sauvé. Dans le livre, il ne remarque pas le vent qui l'aide (p. 9) ; ici, le doute lui vient au village, et le joueur choisit.",
  },
  {
    ref: "serment:pierre_autel",
    nature: "invente",
    quoi: "Le serment « Le premier autel » : son récit, ses trois réponses (« Un mur qui tient », « Une pointe vers le ciel », « Une porte ouverte ») et leurs suites.",
    pourquoi: "Deuxième serment du lot « Serments » : une vieille femme demande à quoi sert un autel. Le livre dit que les gens de RustaKuchek ne savent plus à quoi servent ces roches (p. 11) ; la scène, la pointe de cuivre et les enfants sont inventés.",
  },
  {
    ref: "serment:pierre_foudre",
    nature: "invente",
    quoi: "Le serment « La nuit du toit » : son récit, ses trois réponses (« Tenir la poutre », « Appeler l'éclair », « Crier à l'aide ») et leurs suites.",
    pourquoi: "Troisième serment du lot « Serments » : un apprenti couvreur sur un toit, dans l'orage, chez les prêtres du soleil. Le temple est dans le livre (p. 54), pas cette nuit-là. La foudre y vient après le vent, parce que l'éclair est le signe de la Chamane.",
  },

  // ---------- Inventions : vétérans (un bataillon devenu héros) ----------
  {
    ref: "heros:veteran_porte_etendard",
    nature: "invente",
    quoi: "« Hermance », Porte-étendard (Meneur et Force) : son nom, son histoire, ses chiffres et ses capacités.",
    pourquoi: "Vétérane du lot « Serments » : la dernière d'un bataillon de fantassins. Absente du livre ; les notes de l'auteur veulent qu'un bataillon aguerri devienne un héros.",
  },
  {
    ref: "heros:veteran_bouclier",
    nature: "invente",
    quoi: "« Gaspard », le Dernier Rempart (Force) : son nom, son histoire, ses chiffres et ses capacités.",
    pourquoi: "Vétéran du lot « Serments » : le dernier d'un bataillon de fantassins. Absent du livre.",
  },
  {
    ref: "heros:veteran_oeil_de_faucon",
    nature: "invente",
    quoi: "« Isaure », Œil de faucon (Agilité) : son nom, son histoire, ses chiffres et ses capacités.",
    pourquoi: "Vétérane du lot « Serments » : la dernière d'un bataillon d'archers-chasseurs. Absente du livre.",
  },
  {
    ref: "heros:veteran_braconnier",
    nature: "invente",
    quoi: "« Colin », le Braconnier (Agilité et Meneur) : son nom, son histoire, ses chiffres et ses capacités.",
    pourquoi: "Vétéran du lot « Serments » : le dernier d'un bataillon d'archers-chasseurs. Absent du livre.",
  },
  {
    ref: "heros:veteran_horlogere",
    nature: "invente",
    quoi: "« Octavie », l'Horlogère (Magie et Meneur) : son nom, son histoire, ses chiffres et ses capacités.",
    pourquoi: "Vétérane du lot « Serments » : la dernière d'un bataillon d'apprentis mages, entrée au cercle sur le tard. Absente du livre.",
  },
  {
    ref: "heros:veteran_brumes",
    nature: "invente",
    quoi: "« Anselme », Souffleur de brumes (Magie) : son nom, son histoire, ses chiffres et ses capacités.",
    pourquoi: "Vétéran du lot « Serments » : le dernier d'un bataillon d'apprentis mages, ancien souffleur de verre. Absent du livre.",
  },

  // ---------- Inventions : rencontres ----------
  {
    ref: "rencontre:mercenaire",
    nature: "invente",
    quoi: "La rencontre avec « Aldric », à la fin de « Le pont à péage » : deux façons d'accueillir, ou un avantage à la place. Le choix est définitif.",
    pourquoi: "Rencontre du lot « Compagnons » : un mercenaire impayé, au bout d'un pont. Absente du livre.",
  },
  {
    ref: "rencontre:eclaireuse",
    nature: "invente",
    quoi: "La rencontre avec « Ysaline », à la fin de « Les pistes effacées » : deux façons d'accueillir, ou un avantage à la place. Le choix est définitif.",
    pourquoi: "Rencontre du lot « Compagnons » : une éclaireuse qui efface des traces. Absente du livre.",
  },
  {
    ref: "rencontre:gnoll",
    nature: "invente",
    quoi: "La rencontre avec « Grands-Yeux », à la fin de « Le voleur de jambons » : deux façons d'accueillir, ou un avantage à la place. Le choix est définitif.",
    pourquoi: "Rencontre du lot « Compagnons » : le livre montre le gnoll aux grands yeux au bord du ravin (p. 10) ; qu'il en remonte et s'attache à Pierre est inventé.",
  },
  {
    ref: "rencontre:apprentie",
    nature: "invente",
    quoi: "La rencontre avec « Faustine », à la fin de « Le bâton affamé » : deux façons d'accueillir, ou un avantage à la place. Le choix est définitif.",
    pourquoi: "Rencontre du lot « Compagnons » : une apprentie et un bâton qui avale les flammes. Absente du livre, qui parle seulement d'apprentis (p. 68) et d'objets nourris de magie (p. 63).",
  },
  {
    ref: "rencontre:champion_nuit",
    nature: "invente",
    quoi: "La rencontre avec « Le Champion », à la fin de « Le Bâtisseur » : deux façons d'accueillir, ou un avantage à la place. Le choix est définitif.",
    pourquoi: "Rencontre du lot « Compagnons » : dans le livre (p. 12), Pierre reçoit la bénédiction ; que le champion propose de l'accompagner est inventé.",
  },

  // ---------- Inventions : missions secondaires ----------
  {
    ref: "mission:epees_sans_solde",
    nature: "invente",
    quoi: "La mission secondaire « Des épées sans solde » (niveau 1) : son histoire, ses approches et ses gains.",
    pourquoi: "Mission du lot « Compagnons » : elle débloque les fantassins. Absente du livre.",
  },
  {
    ref: "mission:pont_peage",
    nature: "invente",
    quoi: "La mission secondaire « Le pont à péage » (niveau 2) : son histoire, ses approches et ses gains.",
    pourquoi: "Mission du lot « Compagnons » : elle fait rencontrer Aldric. Absente du livre.",
  },
  {
    ref: "mission:gnolls_crete",
    nature: "invente",
    quoi: "La mission secondaire « Les gnolls de la crête » (niveau 3) : son histoire, ses approches et ses gains.",
    pourquoi: "Mission du lot « Compagnons » : un autre camp de gnolls, comme celui du ravin (p. 10).",
  },
  {
    ref: "mission:chasseurs_affames",
    nature: "invente",
    quoi: "La mission secondaire « La battue » (niveau 3) : son histoire, ses approches et ses gains.",
    pourquoi: "Mission du lot « Compagnons » : elle débloque les archers-chasseurs. Absente du livre.",
  },
  {
    ref: "mission:pistes_effacees",
    nature: "invente",
    quoi: "La mission secondaire « Les pistes effacées » (niveau 3) : son histoire, ses approches et ses gains.",
    pourquoi: "Mission du lot « Compagnons » : elle fait rencontrer Ysaline. Absente du livre.",
  },
  {
    ref: "mission:compagnie_perdue",
    nature: "invente",
    quoi: "La mission secondaire « La compagnie perdue » (niveau 3) : son histoire, ses approches et ses gains.",
    pourquoi: "Mission propre à Aldric, lot « Compagnons ». Absente du livre.",
  },
  {
    ref: "mission:cerf_blanc",
    nature: "invente",
    quoi: "La mission secondaire « Le cerf blanc » (niveau 4) : son histoire, ses approches et ses gains.",
    pourquoi: "Mission propre à Ysaline, lot « Compagnons ». Absente du livre.",
  },
  {
    ref: "mission:gnolls_forteresse",
    nature: "invente",
    quoi: "La mission secondaire « La forteresse des gnolls » (niveau 5) : son histoire, ses approches et ses gains.",
    pourquoi: "Mission du lot « Compagnons » : un camp de gnolls plus grand que celui du ravin (p. 10).",
  },
  {
    ref: "mission:baton_affame",
    nature: "invente",
    quoi: "La mission secondaire « Le bâton affamé » (niveau 5) : son histoire, ses approches et ses gains.",
    pourquoi: "Mission du lot « Compagnons » : elle fait rencontrer Faustine. L'idée d'un objet qui boit la magie vient de l'alchimiste (p. 63).",
  },
  {
    ref: "mission:statue_voilee",
    nature: "invente",
    quoi: "La mission secondaire « La statue voilée » (niveau 5) : son histoire, ses approches et ses gains.",
    pourquoi: "Mission propre au Champion, lot « Compagnons ». Le livre parle des statues cachées par les prêtres de la lune (p. 12), pas de celle-ci.",
  },
  {
    ref: "mission:cercle_mages",
    nature: "invente",
    quoi: "La mission secondaire « Le cercle des veilleurs » (niveau 5) : son histoire, ses approches et ses gains.",
    pourquoi: "Mission du lot « Compagnons » : elle débloque les apprentis mages. Absente du livre, qui dit que la magie a un contrecoup (p. 68).",
  },
  {
    ref: "mission:retour_au_clan",
    nature: "invente",
    quoi: "La mission secondaire « Le retour au clan » (niveau 6) : son histoire, ses approches et ses gains.",
    pourquoi: "Mission propre à Grands-Yeux, lot « Compagnons ». Absente du livre.",
  },
  {
    ref: "mission:maree_de_sable",
    nature: "invente",
    quoi: "La mission secondaire répétable « La marée de sable » (niveau 6) : son histoire, ses approches et ses gains.",
    pourquoi: "Mission du lot « Compagnons » : des golems de sable en grand nombre, à combattre avec des mages. Le livre n'en montre que deux, dans les plaines (p. 17).",
  },
  {
    ref: "mission:quatrieme_incendie",
    nature: "invente",
    quoi: "La mission secondaire « Le quatrième incendie » (niveau 6) : son histoire, ses approches et ses gains.",
    pourquoi: "Mission propre à Faustine, lot « Compagnons ». Absente du livre.",
  },

  // ---------- Inventions : fiches des compagnons ----------
  {
    ref: "chronique:chr_aldric",
    nature: "invente",
    quoi: "La fiche « Aldric, lame à louer ».",
    pourquoi: "Fiche d'un compagnon inventé, lot « Compagnons ».",
  },
  {
    ref: "chronique:chr_ysaline",
    nature: "invente",
    quoi: "La fiche « Ysaline, l'éclaireuse ».",
    pourquoi: "Fiche d'une compagne inventée, lot « Compagnons ».",
  },
  {
    ref: "chronique:chr_grands_yeux",
    nature: "invente",
    quoi: "La fiche « Le gnoll qui est remonté ».",
    pourquoi: "Fiche d'un compagnon, lot « Compagnons » : le livre montre ce gnoll (p. 10), pas sa remontée.",
  },
  {
    ref: "chronique:chr_faustine",
    nature: "invente",
    quoi: "La fiche « Les trois incendies de Faustine ».",
    pourquoi: "Fiche d'une compagne inventée, lot « Compagnons ».",
  },

  // ---------- Inventions : fiches des voies de Pierre ----------
  {
    ref: "chronique:chr_marteau_2",
    nature: "invente",
    quoi: "La fiche « Les cals de Pierre », son texte, son indice et sa condition (prononce deux serments pour la voie du marteau).",
    pourquoi: "Fiche du lot « Serments » : ce que devient Pierre au rang 2 de la voie du marteau. Absente du livre.",
  },
  {
    ref: "chronique:chr_marteau_3",
    nature: "invente",
    quoi: "La fiche « L'empreinte de deux mains », son texte, son indice et sa condition (prononce trois serments pour la voie du marteau).",
    pourquoi: "Fiche du lot « Serments » : ce que devient Pierre au rang 3 de la voie du marteau. Absente du livre.",
  },
  {
    ref: "chronique:chr_tempete_2",
    nature: "invente",
    quoi: "La fiche « Les girouettes », son texte, son indice et sa condition (prononce deux serments pour la voie de la tempête).",
    pourquoi: "Fiche du lot « Serments » : ce que devient Pierre au rang 2 de la voie de la tempête. Absente du livre.",
  },
  {
    ref: "chronique:chr_tempete_3",
    nature: "invente",
    quoi: "La fiche « Celui que l'orage écoute », son texte, son indice et sa condition (prononce trois serments pour la voie de la tempête).",
    pourquoi: "Fiche du lot « Serments » : ce que devient Pierre au rang 3 de la voie de la tempête. Absente du livre.",
  },
  {
    ref: "chronique:chr_batisseur_2",
    nature: "invente",
    quoi: "La fiche « Le banc devant l'autel », son texte, son indice et sa condition (prononce deux serments pour la voie du Bâtisseur).",
    pourquoi: "Fiche du lot « Serments » : ce que devient Pierre au rang 2 de la voie du Bâtisseur. Absente du livre.",
  },
  {
    ref: "chronique:chr_batisseur_3",
    nature: "invente",
    quoi: "La fiche « La route aux mille mains », son texte, son indice et sa condition (prononce trois serments pour la voie du Bâtisseur).",
    pourquoi: "Fiche du lot « Serments » : ce que devient Pierre au rang 3 de la voie du Bâtisseur. Absente du livre.",
  },

  // ---------- Inventions : adversaires et épreuves ----------
  {
    ref: "adversaire:soudards",
    nature: "invente",
    quoi: "« Les soudards », dans la scène de fin de : « Des épées sans solde », « Le pont à péage », « La compagnie perdue ».",
    pourquoi: "Adversaire de jeu : des hommes d'armes sans solde, pour l'auberge, le pont à péage et la compagnie d'Aldric. Absents du livre.",
  },
  {
    ref: "adversaire:loups",
    nature: "invente",
    quoi: "« La meute », dans la scène de fin de : « La battue ».",
    pourquoi: "Adversaire de jeu : les loups de la battue. Absents du livre.",
  },
  {
    ref: "adversaire:brume",
    nature: "invente",
    quoi: "« La piste perdue », dans la scène de fin de : « Les pistes effacées ».",
    pourquoi: "Épreuve de jeu : une piste qui s'efface dans la brume. Absente du livre.",
  },
  {
    ref: "adversaire:chantier",
    nature: "invente",
    quoi: "« Le chantier », dans la scène de fin de : « Un millier d'autels », « Le cercle des veilleurs ».",
    pourquoi: "Épreuve de jeu : des pierres, des poutres et un palan. Le livre dit que Pierre relève des autels (p. 11), pas comment.",
  },
  {
    ref: "adversaire:cerf",
    nature: "invente",
    quoi: "« Le cerf blanc », dans la scène de fin de : « Le cerf blanc ».",
    pourquoi: "Épreuve de jeu : on délivre le cerf, on ne le combat pas. Absent du livre.",
  },
  {
    ref: "adversaire:baton",
    nature: "invente",
    quoi: "« Le bâton affamé », dans la scène de fin de : « Le bâton affamé ».",
    pourquoi: "Adversaire de jeu : le bâton de Faustine, planté sur la place d'un bourg. Absent du livre.",
  },
  {
    ref: "adversaire:incendie",
    nature: "invente",
    quoi: "« L'incendie », dans la scène de fin de : « Le quatrième incendie ».",
    pourquoi: "Épreuve de jeu : l'atelier en feu du vieux maître de Faustine. Absent du livre.",
  },

  // ---------- Inventions : caractéristiques des affrontements ----------
  {
    ref: "caracteristique:nombreux",
    nature: "invente",
    quoi: "La caractéristique d'affrontement « En grand nombre ».",
    pourquoi: "Caractéristique de jeu du lot « Équipes » : elle distingue les affrontements contre une bande (gnolls, sectateurs, ogres).",
  },
  {
    ref: "caracteristique:solide",
    nature: "invente",
    quoi: "La caractéristique d'affrontement « Solides ».",
    pourquoi: "Caractéristique de jeu du lot « Équipes » : elle distingue les affrontements contre des monstres résistants (golems, troll, ogres).",
  },
  {
    ref: "caracteristique:furtif",
    nature: "invente",
    quoi: "La caractéristique d'affrontement « Furtifs ».",
    pourquoi: "Caractéristique de jeu du lot « Équipes » : elle distingue les affrontements contre des ennemis cachés (assassins, sectateurs).",
  },
  {
    ref: "caracteristique:montagne",
    nature: "invente",
    quoi: "La caractéristique d'affrontement « En montagne ».",
    pourquoi: "Caractéristique de jeu du lot « Équipes » : elle décrit le terrain escarpé (troll, grolls, crêtes) ; l'éclaireuse y est à son aise.",
  },

  // ---------- Inventions : capacités des héros et des bataillons ----------
  {
    ref: "capacite:brise_roc",
    nature: "invente",
    quoi: "La capacité « Brise-roc » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre, apprise au niveau 1. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:porte_par_les_vents",
    nature: "invente",
    quoi: "La capacité « Porté par les vents » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre, apprise au niveau 3. Le nom vient des notes de l'auteur ; l'effet et son chiffre sont inventés.",
  },
  {
    ref: "capacite:frappe_double",
    nature: "invente",
    quoi: "La capacité « Frappe toujours deux fois » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre, apprise au niveau 5. Le nom vient des notes de l'auteur ; l'effet et son chiffre sont inventés.",
  },
  {
    ref: "capacite:veteran_du_maelstrom",
    nature: "invente",
    quoi: "La capacité « Vétéran du maelström » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre, apprise au niveau 7. Le nom vient des notes de l'auteur ; l'effet et son chiffre sont inventés.",
  },
  {
    ref: "capacite:foudre_en_chaine",
    nature: "invente",
    quoi: "La capacité « Foudre en chaîne » : son effet et son chiffre.",
    pourquoi: "Capacité de la Chamane, apprise au niveau 1. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:totem_de_force",
    nature: "invente",
    quoi: "La capacité « Totem de force » : son effet et son chiffre.",
    pourquoi: "Capacité de la Chamane, apprise au niveau 3. Le nom vient des notes de l'auteur ; l'effet et son chiffre sont inventés.",
  },
  {
    ref: "capacite:souffle_des_ancetres",
    nature: "invente",
    quoi: "La capacité « Souffle des ancêtres » : son effet et son chiffre.",
    pourquoi: "Capacité de la Chamane, apprise au niveau 5. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:dechainement_primordial",
    nature: "invente",
    quoi: "La capacité « Déchaînement primordial » : son effet et son chiffre.",
    pourquoi: "Capacité de la Chamane, apprise au niveau 7. Le nom vient des notes de l'auteur ; l'effet et son chiffre sont inventés.",
  },
  {
    ref: "capacite:general",
    nature: "invente",
    quoi: "La capacité « Général » : son effet et son chiffre.",
    pourquoi: "Capacité du Prince, apprise au niveau 1. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:duelliste",
    nature: "invente",
    quoi: "La capacité « Duelliste » : son effet et son chiffre.",
    pourquoi: "Capacité du Prince, apprise au niveau 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:maitre_d_arme",
    nature: "invente",
    quoi: "La capacité « Maître d'arme » : son effet et son chiffre.",
    pourquoi: "Capacité du Prince, apprise au niveau 5. Le nom vient des notes de l'auteur ; l'effet et son chiffre sont inventés.",
  },
  {
    ref: "capacite:au_nom_du_sanglier",
    nature: "invente",
    quoi: "La capacité « Au nom du sanglier » : son effet et son chiffre.",
    pourquoi: "Capacité du Prince, apprise au niveau 7. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:rangs_serres",
    nature: "invente",
    quoi: "La capacité « Rangs serrés » : son effet et son chiffre.",
    pourquoi: "Capacité d'Aldric, apprise au niveau 1. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:coup_d_estoc",
    nature: "invente",
    quoi: "La capacité « Coup d'estoc » : son effet et son chiffre.",
    pourquoi: "Capacité d'Aldric, apprise au niveau 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:voix_de_sergent",
    nature: "invente",
    quoi: "La capacité « Voix de sergent » : son effet et son chiffre.",
    pourquoi: "Capacité d'Aldric, apprise au niveau 5. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:dernier_debout",
    nature: "invente",
    quoi: "La capacité « Dernier debout » : son effet et son chiffre.",
    pourquoi: "Capacité d'Aldric, apprise au niveau 7. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:oeil_vif",
    nature: "invente",
    quoi: "La capacité « Œil vif » : son effet et son chiffre.",
    pourquoi: "Capacité d'Ysaline, apprise au niveau 1. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:tir_tendu",
    nature: "invente",
    quoi: "La capacité « Tir tendu » : son effet et son chiffre.",
    pourquoi: "Capacité d'Ysaline, apprise au niveau 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:pied_sur",
    nature: "invente",
    quoi: "La capacité « Pied sûr » : son effet et son chiffre.",
    pourquoi: "Capacité d'Ysaline, apprise au niveau 5. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:fleche_unique",
    nature: "invente",
    quoi: "La capacité « Une seule flèche » : son effet et son chiffre.",
    pourquoi: "Capacité d'Ysaline, apprise au niveau 7. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:pas_de_velours",
    nature: "invente",
    quoi: "La capacité « Pas de velours » : son effet et son chiffre.",
    pourquoi: "Capacité du Champion, apprise au niveau 1. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:dette_d_honneur",
    nature: "invente",
    quoi: "La capacité « Dette d'honneur » : son effet et son chiffre.",
    pourquoi: "Capacité du Champion, apprise au niveau 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:nuit_sans_lune",
    nature: "invente",
    quoi: "La capacité « Nuit sans lune » : son effet et son chiffre.",
    pourquoi: "Capacité du Champion, apprise au niveau 5. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:justice_de_la_nuit",
    nature: "invente",
    quoi: "La capacité « Justice de la nuit » : son effet et son chiffre.",
    pourquoi: "Capacité du Champion, apprise au niveau 7. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:flair_de_gnoll",
    nature: "invente",
    quoi: "La capacité « Flair de gnoll » : son effet et son chiffre.",
    pourquoi: "Capacité de Grands-Yeux, apprise au niveau 1. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:coup_aux_genoux",
    nature: "invente",
    quoi: "La capacité « Coup aux genoux » : son effet et son chiffre.",
    pourquoi: "Capacité de Grands-Yeux, apprise au niveau 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:a_quatre_pattes",
    nature: "invente",
    quoi: "La capacité « À quatre pattes » : son effet et son chiffre.",
    pourquoi: "Capacité de Grands-Yeux, apprise au niveau 5. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:meme_pas_mal",
    nature: "invente",
    quoi: "La capacité « Même pas mal » : son effet et son chiffre.",
    pourquoi: "Capacité de Grands-Yeux, apprise au niveau 7. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:etincelle",
    nature: "invente",
    quoi: "La capacité « Étincelle » : son effet et son chiffre.",
    pourquoi: "Capacité de Faustine, apprise au niveau 1. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:gerbe_de_feu",
    nature: "invente",
    quoi: "La capacité « Gerbe de feu » : son effet et son chiffre.",
    pourquoi: "Capacité de Faustine, apprise au niveau 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:contrecoup_dompte",
    nature: "invente",
    quoi: "La capacité « Contrecoup dompté » : son effet et son chiffre.",
    pourquoi: "Capacité de Faustine, apprise au niveau 5. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:mur_de_flammes",
    nature: "invente",
    quoi: "La capacité « Mur de flammes » : son effet et son chiffre.",
    pourquoi: "Capacité de Faustine, apprise au niveau 7. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:pisteurs",
    nature: "invente",
    quoi: "La capacité « Pisteurs » : son effet et son chiffre.",
    pourquoi: "Capacité de jeu du lot « Équipes », donnée aux archers-chasseurs : +4 de puissance contre les ennemis « Furtifs ».",
  },
  {
    ref: "capacite:mur_de_boucliers",
    nature: "invente",
    quoi: "La capacité « Mur de boucliers » : son effet et son chiffre.",
    pourquoi: "Capacité de jeu du lot « Équipes », donnée aux fantassins : +4 de puissance contre les ennemis « En grand nombre ».",
  },
  {
    ref: "capacite:eclats",
    nature: "invente",
    quoi: "La capacité « Éclats » : son effet et son chiffre.",
    pourquoi: "Capacité de jeu du lot « Équipes », donnée aux apprentis mages : +4 de puissance contre les adversaires « Solides ».",
  },
  {
    ref: "capacite:coup_de_piston",
    nature: "invente",
    quoi: "La capacité « Coup de piston » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre sur la voie du marteau, gagnée au rang 2. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:mille_coups",
    nature: "invente",
    quoi: "La capacité « Mille autels, mille coups » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre sur la voie du marteau, gagnée au rang 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:rafale",
    nature: "invente",
    quoi: "La capacité « Rafale » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre sur la voie de la tempête, apprise au niveau 1. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:la_main_au_vent",
    nature: "invente",
    quoi: "La capacité « La main au vent » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre sur la voie de la tempête, apprise au niveau 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:foudre_apprivoisee",
    nature: "invente",
    quoi: "La capacité « Foudre apprivoisée » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre sur la voie de la tempête, apprise au niveau 5. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:oeil_du_cyclone",
    nature: "invente",
    quoi: "La capacité « Œil du cyclone » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre sur la voie de la tempête, apprise au niveau 7. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:qui_depasse",
    nature: "invente",
    quoi: "La capacité « Tout ce qui dépasse » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre sur la voie de la tempête, gagnée au rang 2. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:l_orage_c_est_lui",
    nature: "invente",
    quoi: "La capacité « L'orage, c'est lui » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre sur la voie de la tempête, gagnée au rang 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:chef_de_chantier",
    nature: "invente",
    quoi: "La capacité « Chef de chantier » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre sur la voie du Bâtisseur, apprise au niveau 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:un_mot_pour_chacun",
    nature: "invente",
    quoi: "La capacité « Un mot pour chacun » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre sur la voie du Bâtisseur, apprise au niveau 5. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:echafaudage",
    nature: "invente",
    quoi: "La capacité « Échafaudage » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre sur la voie du Bâtisseur, gagnée au rang 2. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:on_le_suivrait",
    nature: "invente",
    quoi: "La capacité « On le suivrait n'importe où » : son effet et son chiffre.",
    pourquoi: "Capacité de Pierre sur la voie du Bâtisseur, gagnée au rang 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:etendard_haut",
    nature: "invente",
    quoi: "La capacité « Étendard haut » : son effet et son chiffre.",
    pourquoi: "Capacité d'Hermance, apprise au niveau 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:hampe_ferree",
    nature: "invente",
    quoi: "La capacité « Hampe ferrée » : son effet et son chiffre.",
    pourquoi: "Capacité d'Hermance, apprise au niveau 5. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:l_appel_du_soir",
    nature: "invente",
    quoi: "La capacité « L'appel du soir » : son effet et son chiffre.",
    pourquoi: "Capacité d'Hermance, apprise au niveau 7. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:coup_de_bouclier",
    nature: "invente",
    quoi: "La capacité « Coup de bouclier » : son effet et son chiffre.",
    pourquoi: "Capacité de Gaspard, apprise au niveau 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:mur_a_lui_seul",
    nature: "invente",
    quoi: "La capacité « Un mur à lui seul » : son effet et son chiffre.",
    pourquoi: "Capacité de Gaspard, apprise au niveau 5. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:neuf_encoches",
    nature: "invente",
    quoi: "La capacité « Neuf encoches » : son effet et son chiffre.",
    pourquoi: "Capacité de Gaspard, apprise au niveau 7. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:troisieme_lentille",
    nature: "invente",
    quoi: "La capacité « Troisième lentille » : son effet et son chiffre.",
    pourquoi: "Capacité d'Isaure, apprise au niveau 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:defaut_de_l_armure",
    nature: "invente",
    quoi: "La capacité « Le défaut de l'armure » : son effet et son chiffre.",
    pourquoi: "Capacité d'Isaure, apprise au niveau 5. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:a_perte_de_vue",
    nature: "invente",
    quoi: "La capacité « À perte de vue » : son effet et son chiffre.",
    pourquoi: "Capacité d'Isaure, apprise au niveau 7. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:collets_et_machoires",
    nature: "invente",
    quoi: "La capacité « Collets et mâchoires » : son effet et son chiffre.",
    pourquoi: "Capacité de Colin, apprise au niveau 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:bagou",
    nature: "invente",
    quoi: "La capacité « Un sacré bagou » : son effet et son chiffre.",
    pourquoi: "Capacité de Colin, apprise au niveau 5. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:un_tour_d_avance",
    nature: "invente",
    quoi: "La capacité « Un tour d'avance » : son effet et son chiffre.",
    pourquoi: "Capacité de Colin, apprise au niveau 7. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:minute_empruntee",
    nature: "invente",
    quoi: "La capacité « Une minute empruntée » : son effet et son chiffre.",
    pourquoi: "Capacité d'Octavie, apprise au niveau 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:mecanique_bien_reglee",
    nature: "invente",
    quoi: "La capacité « Mécanique bien réglée » : son effet et son chiffre.",
    pourquoi: "Capacité d'Octavie, apprise au niveau 5. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:l_heure_juste",
    nature: "invente",
    quoi: "La capacité « L'heure juste » : son effet et son chiffre.",
    pourquoi: "Capacité d'Octavie, apprise au niveau 7. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:brume_en_fiole",
    nature: "invente",
    quoi: "La capacité « Brume en fiole » : son effet et son chiffre.",
    pourquoi: "Capacité d'Anselme, apprise au niveau 3. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:souffle_de_verrier",
    nature: "invente",
    quoi: "La capacité « Souffle de verrier » : son effet et son chiffre.",
    pourquoi: "Capacité d'Anselme, apprise au niveau 5. Nom, effet et chiffre inventés pour le jeu.",
  },
  {
    ref: "capacite:la_grande_fiole",
    nature: "invente",
    quoi: "La capacité « La grande fiole » : son effet et son chiffre.",
    pourquoi: "Capacité d'Anselme, apprise au niveau 7. Nom, effet et chiffre inventés pour le jeu.",
  },

  // ---------- Inventions : bataillons ----------
  {
    ref: "troupe:fantassins",
    nature: "invente",
    quoi: "Le bataillon « Fantassins » : tous ses chiffres, et la mission qui le débloque.",
    pourquoi: "Bataillon de jeu du lot « Équipes » : 12 pièces, 10 fantassins, Force 6 et Agilité 1, limite de 3 bataillons (5 au plus), capacité « Mur de boucliers ».",
  },
  {
    ref: "troupe:archers_chasseurs",
    nature: "invente",
    quoi: "Le bataillon « Archers-chasseurs » : tous ses chiffres, et la mission qui le débloque.",
    pourquoi: "Bataillon de jeu du lot « Équipes » : 15 pièces, 10 archers, Agilité 5 et Force 2, limite de 3 bataillons (5 au plus), capacité « Pisteurs ».",
  },
  {
    ref: "troupe:mages",
    nature: "invente",
    quoi: "Le bataillon « Apprentis mages » : tous ses chiffres, et la mission qui le débloque.",
    pourquoi: "Bataillon de jeu du lot « Équipes » : 25 pièces, 10 apprentis, Magie 7, limite de 2 bataillons (4 au plus), capacité « Éclats ».",
  },

  // ---------- Inventions : consommables ----------
  {
    ref: "consommable:parchemin_raccourci",
    nature: "invente",
    quoi: "Le consommable « Parchemin du raccourci », son prix (8 pièces) et son effet.",
    pourquoi: "Consommable de jeu du lot « Équipes » : 8 pièces, durée de la mission × 0,7.",
  },
  {
    ref: "consommable:huile_affutage",
    nature: "invente",
    quoi: "Le consommable « Huile d'affûtage », son prix (8 pièces) et son effet.",
    pourquoi: "Consommable de jeu du lot « Équipes » : 8 pièces, +3 de puissance par héros qui porte une arme.",
  },
  {
    ref: "consommable:bandages",
    nature: "invente",
    quoi: "Le consommable « Bandages », son prix (6 pièces) et son effet.",
    pourquoi: "Consommable de jeu du lot « Équipes » : 6 pièces, pertes des bataillons × 0,5.",
  },
  {
    ref: "consommable:potion_robustesse",
    nature: "invente",
    quoi: "Le consommable « Potion de robustesse » : son prix et son effet.",
    pourquoi: "Potion citée dans les notes de l'auteur ; son prix et son effet (moins de points de vie perdus par les héros) sont inventés.",
  },
  {
    ref: "consommable:potion_soin",
    nature: "invente",
    quoi: "Le consommable « Potion de soin » : son prix et son effet.",
    pourquoi: "Potion citée dans les notes de l'auteur ; son prix et son effet (une partie des points de vie, peu à peu) sont inventés.",
  },
  {
    ref: "consommable:grande_potion_soin",
    nature: "invente",
    quoi: "Le consommable « Grande potion de soin » : son prix et son effet.",
    pourquoi: "Variante de la potion de soin, inventée : plus chère, plus lente, et presque tous les points de vie.",
  },

  // ---------- Inventions : décors ----------
  {
    ref: "decor:ravin",
    nature: "invente",
    quoi: "Le décor « Le ravin » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du lot « Équipes » : il illustre la mission « Le camp des gnolls » (p. 10).",
  },
  {
    ref: "decor:sable",
    nature: "invente",
    quoi: "Le décor « Les sables » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du lot « Équipes » : il illustre la mission « Les golems de sable » (p. 17), que le livre situe dans les plaines.",
  },
  {
    ref: "decor:ruines",
    nature: "invente",
    quoi: "Le décor « Les ruines » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du lot « Équipes » : il illustre la mission « Le troll des ruines » (p. 11).",
  },
  {
    ref: "decor:ville",
    nature: "invente",
    quoi: "Le décor « La ville » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du lot « Équipes » : il illustre la mission « Les assassins de la secte » (p. 10).",
  },
  {
    ref: "decor:clairiere",
    nature: "invente",
    quoi: "Le décor « La clairière » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du lot « Équipes » : il illustre la mission « Rituel dans la clairière » (p. 20).",
  },
  {
    ref: "decor:oasis",
    nature: "invente",
    quoi: "Le décor « Le point d'eau » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du lot « Équipes » : il illustre la mission « D'un point d'eau à l'autre » (p. 22), que le livre situe en forêt.",
  },
  {
    ref: "decor:temple_tempete",
    nature: "invente",
    quoi: "Le décor « Le temple sous l'orage » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du Jalon 2 : il illustre le chapitre « Le serment sous l'orage » (p. 6-7) et la mission « Un millier d'autels ».",
  },
  {
    ref: "decor:montagnes",
    nature: "invente",
    quoi: "Le décor « Les montagnes » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du Jalon 2 : il illustre les chapitres « Franchir l'infranchissable » (p. 7-9) et « Les deux grolls » (p. 53-54).",
  },
  {
    ref: "decor:temple_nuit",
    nature: "invente",
    quoi: "Le décor « Le temple de la nuit » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du Jalon 2 : il illustre le chapitre « Le Bâtisseur » (p. 12).",
  },

  // ---------- Règles chiffrées (src/data/balance.ts) ----------
  {
    ref: "regle:startingGold",
    nature: "regle",
    quoi: "L'or est commun à toute l'équipe ; la partie commence avec 24 pièces.",
    pourquoi: "Proposition de jeu, absente du livre : de quoi recruter un premier bataillon de fantassins, une fois la mission « Des épées sans solde » réussie, et soigner Pierre s'il rate ses débuts.",
  },
  {
    ref: "regle:heroHpLossOnSuccess",
    nature: "regle",
    quoi: "Un héros perd 12 % de ses points de vie même quand la mission réussit ; l'approche choisie et une potion changent cette perte.",
    pourquoi: "Demande du créateur : on revient toujours un peu abîmé, surtout d'un échec, un peu d'une réussite.",
  },
  {
    ref: "regle:heroHpLossOnFailure",
    nature: "regle",
    quoi: "Un héros perd 65 % de ses points de vie quand la mission échoue ; l'approche choisie et une potion changent cette perte. Il ne meurt jamais.",
    pourquoi: "Proposition de jeu, absente du livre : un échec doit se sentir, et imposer un repos ou une potion, sans jamais retirer le héros du jeu.",
  },
  {
    ref: "regle:heroHpRegenPerMinute",
    nature: "regle",
    quoi: "Un héros au repos récupère 10 % de ses points de vie par minute.",
    pourquoi: "Demande du créateur : un blessé ne repart pas tout de suite. À ce rythme, il attend quatre minutes au plus pour repartir, et dix pour tout retrouver ; une potion va plus vite.",
  },
  {
    ref: "regle:heroMinHpToStart",
    nature: "regle",
    quoi: "Sous 40 % de ses points de vie, un héros est « blessé » et ne peut pas partir en mission.",
    pourquoi: "Proposition de jeu, absente du livre : après un échec, on se repose un peu, ou l'on boit une potion.",
  },
  {
    ref: "regle:troopPowerPerLevel",
    nature: "regle",
    quoi: "Un bataillon gagne 1 de puissance par niveau au-delà du premier.",
    pourquoi: "Proposition de jeu, absente du livre : un bataillon aguerri vaut un peu plus qu'une recrue, sans rattraper un héros.",
  },
  {
    ref: "regle:maxTroopsTotal",
    nature: "regle",
    quoi: "Le camp accueille 10 bataillons au plus, tous types confondus.",
    pourquoi: "Proposition de jeu, absente du livre : une limite d'ensemble, en plus de la limite par type.",
  },
  {
    ref: "regle:capUpgradeCost",
    nature: "regle",
    quoi: "Agrandir de 1 la limite d'un type de bataillon coûte 40 pièces, puis 80, puis 120.",
    pourquoi: "Proposition de jeu, absente du livre : un second usage de l'or, de plus en plus cher.",
  },
  {
    ref: "regle:troopXpShare",
    nature: "regle",
    quoi: "Chaque bataillon présent reçoit la moitié de l'XP de la mission (le tiers de cette moitié en cas d'échec).",
    pourquoi: "Proposition de jeu, absente du livre : les bataillons progressent moins vite que les héros.",
  },
  {
    ref: "regle:troopMaxLevel",
    nature: "regle",
    quoi: "Un bataillon ne dépasse pas le niveau 6.",
    pourquoi: "Proposition de jeu, absente du livre : au niveau 6, la réduction des pertes atteint son plancher.",
  },
  {
    ref: "regle:troopXpPerLevel",
    nature: "regle",
    quoi: "Un bataillon quitte le niveau 1 avec 20 points d'expérience, puis 45, 75, 110 et 150 (avec `troopXpRise`).",
    pourquoi: "Proposition de jeu, absente du livre : des paliers plus bas que ceux d'un héros, pour qu'un bataillon emmené partout devienne un héros vers le chapitre 5 ou 6, et un deuxième vers la fin.",
  },
  {
    ref: "regle:troopXpRise",
    nature: "regle",
    quoi: "Chaque niveau d'un bataillon creuse de 5 points l'écart avec le suivant.",
    pourquoi: "Proposition de jeu, absente du livre : les derniers niveaux d'un bataillon se méritent.",
  },
  {
    ref: "regle:troopHeroLevel",
    nature: "regle",
    quoi: "Au niveau 6, un bataillon peut devenir un héros : son dernier survivant. Le bataillon disparaît ; son bonus reste.",
    pourquoi: "Demande du créateur, et idée de ses notes : une troupe au niveau 6 devient un héros, tiré au hasard. Le jeu en compte deux par type de bataillon, chacun unique.",
  },
  {
    ref: "regle:veteranMinLevel",
    nature: "regle",
    quoi: "Un vétéran arrive au niveau 4 au moins, ou un niveau sous le meilleur héros de l'équipe.",
    pourquoi: "Proposition de jeu, absente du livre : le survivant d'une troupe aguerrie n'est pas une recrue.",
  },
  {
    ref: "regle:veteranLegacy",
    nature: "regle",
    quoi: "Un vétéran garde 3 points dans la caractéristique que son bataillon a le plus servie.",
    pourquoi: "Demande du créateur : le héros hérite de l'histoire de son bataillon.",
  },
  {
    ref: "regle:troopLossOnSuccess",
    nature: "regle",
    quoi: "Un bataillon perd définitivement 10 % de son effectif quand la mission réussit.",
    pourquoi: "Proposition de jeu, absente du livre : même une victoire coûte des hommes, mais peu.",
  },
  {
    ref: "regle:troopLossOnFailure",
    nature: "regle",
    quoi: "Un bataillon perd définitivement 40 % de son effectif quand la mission échoue (au moins un homme) ; à 0, il est dissous.",
    pourquoi: "Proposition de jeu, absente du livre : contrairement aux héros, les bataillons peuvent disparaître.",
  },
  {
    ref: "regle:troopLossReductionPerLevel",
    nature: "regle",
    quoi: "Chaque niveau d'un bataillon au-delà du premier retire 10 % à ses pertes.",
    pourquoi: "Proposition de jeu, absente du livre : un bataillon aguerri perd moins d'hommes.",
  },
  {
    ref: "regle:troopLossMinFactor",
    nature: "regle",
    quoi: "La réduction des pertes par le niveau ne descend pas sous la moitié.",
    pourquoi: "Proposition de jeu, absente du livre : un bataillon, même au niveau maximum, perd toujours des hommes.",
  },
  {
    ref: "regle:minBoostedDurationSec",
    nature: "regle",
    quoi: "Une mission raccourcie par un consommable dure au moins 5 secondes.",
    pourquoi: "Proposition de jeu, absente du livre : un plancher technique, pour qu'une mission ne soit jamais instantanée.",
  },
  {
    ref: "regle:chestGold",
    nature: "regle",
    quoi: "Les coffres de récompense et leurs couleurs : vert, bleu, violet, or. La couleur est celle de la meilleure récompense : la rareté de l'objet encore à gagner (champ `rarity` de src/data/items.ts), ou l'or (12, 40 et 150 pièces).",
    pourquoi: "Règle absente du livre. Demande de l'auteur (coffre coloré selon la récompense) ; la répartition des objets et les seuils d'or sont des propositions.",
  },
  {
    ref: "regle:leadershipPerPoint",
    nature: "regle",
    quoi: "Chaque point de Meneur du meilleur meneur de l'équipe rend ses bataillons 4 % plus forts.",
    pourquoi: "Proposition de jeu, absente du livre : un héros doué pour commander doit se sentir sur ses troupes.",
  },
  {
    ref: "regle:maxLevel",
    nature: "regle",
    quoi: "Un héros ne dépasse pas le niveau 7.",
    pourquoi: "Proposition de jeu, absente du livre : le lot s'arrête à la fin de l'histoire de Pierre ; les capacités s'apprennent aux niveaux 1, 3, 5 et 7.",
  },
  {
    ref: "regle:xpPerLevel",
    nature: "regle",
    quoi: "Quitter le niveau 1 demande 70 points d'expérience, puis 210, 420, 700, 1 050 et 1 470 (avec `xpRise`).",
    pourquoi: "Proposition de jeu, absente du livre : Pierre a ainsi à peu près le niveau de chaque chapitre.",
  },
  {
    ref: "regle:xpRise",
    nature: "regle",
    quoi: "Chaque niveau creuse de 70 points l'écart avec le suivant : les hauts niveaux coûtent de plus en plus cher.",
    pourquoi: "Proposition de jeu, absente du livre : même en faisant tout le reste d'abord, Pierre progresse jusqu'au dernier chapitre.",
  },
  {
    ref: "regle:goldPerExtraXp",
    nature: "regle",
    quoi: "Compagnon affronté plutôt qu'accueilli : l'expérience va au premier héros de l'équipe qui peut encore progresser ; si personne ne peut, 2 points deviennent 1 pièce d'or.",
    pourquoi: "Proposition de jeu, absente du livre : une récompense choisie pour toujours ne doit jamais être sans effet.",
  },
  {
    ref: "regle:failureXpDivisor",
    nature: "regle",
    quoi: "Un échec rapporte le tiers de l'expérience.",
    pourquoi: "Proposition de jeu, absente du livre : perdre doit rester utile, sans valoir une victoire.",
  },
  {
    ref: "regle:minChance",
    nature: "regle",
    quoi: "Une mission n'a jamais moins de 5 % de chance de réussir.",
    pourquoi: "Proposition de jeu, absente du livre : rien n'est tout à fait perdu.",
  },
  {
    ref: "regle:maxChance",
    nature: "regle",
    quoi: "Une mission n'a jamais plus de 95 % de chance de réussir.",
    pourquoi: "Proposition de jeu, absente du livre : rien n'est tout à fait gagné.",
  },

  // ---------- Écarts : héros ----------
  {
    ref: "heros:pierre",
    nature: "ecart",
    quoi: "Ses quatre caractéristiques (spécialiste de la Force) et leur croissance, 30 points de vie, ses quatre capacités ; et, selon ses serments, l'une de ses trois voies.",
    pourquoi: "Le livre ne chiffre rien. Les capacités sont consignées à part (capacite:…) ; les noms de celles des niveaux 3, 5 et 7 viennent des notes de l'auteur.",
  },
  {
    ref: "heros:chamane",
    nature: "ecart",
    quoi: "Le sous-titre « Totems et Tempête » ; ses caractéristiques (spécialiste de la Magie), 24 points de vie, ses quatre capacités ; elle est annoncée « bientôt » et ne se joue pas encore.",
    pourquoi: "Formule descriptive du Jalon 0 : le livre ne donne pas de sous-titre et ne chiffre rien. Le lot commence avec Pierre seul, à la demande de l'auteur.",
  },
  {
    ref: "heros:prince",
    nature: "ecart",
    quoi: "Le sous-titre « L'Épée à Fioles » ; ses caractéristiques (hybride de Force et de Meneur), 28 points de vie, ses quatre capacités ; il est annoncé « bientôt » et ne se joue pas encore.",
    pourquoi: "Formule descriptive du Jalon 0 : le livre ne donne pas de sous-titre et ne chiffre rien. Le lot commence avec Pierre seul, à la demande de l'auteur.",
  },
  {
    ref: "heros:champion_nuit",
    nature: "ecart",
    quoi: "Le champion devient un compagnon jouable : sous-titre, caractéristiques (hybride d'Agilité et de Magie), points de vie, capacités ; il « n'allume jamais de bougie ».",
    pourquoi: "Dans le livre (p. 12), il aide Pierre puis lui demande justice ; son nom n'est pas dit, et le jeu n'en invente aucun. Le reste est une proposition de jeu, à valider par l'auteur.",
  },
  {
    ref: "heros:gnoll",
    nature: "ecart",
    quoi: "Le gnoll aux yeux tout ronds devient un compagnon : son surnom « Grands-Yeux », son caractère, ses caractéristiques (hybride d'Agilité et de Force), ses capacités.",
    pourquoi: "Dans le livre (p. 10), il n'a qu'un regard surpris avant de tomber. Tout le reste est une proposition de jeu, à valider par l'auteur.",
  },

  // ---------- Écarts : objets ----------
  {
    ref: "objet:marteau_fer",
    nature: "ecart",
    quoi: "Le marteau ne peut être équipé que par Pierre, alors que l'inventaire est commun à tous les héros.",
    pourquoi: "Dans le livre (p. 9), c'est le marteau de charpentier de Pierre ; en faire un objet exclusif est une règle de jeu, comme l'inventaire commun lui-même.",
  },
  {
    ref: "objet:gant_cuivre",
    nature: "ecart",
    quoi: "Le gant est rangé dans l'emplacement « Bijou », pas dans celui de l'arme ; il ne peut être équipé que par la Chamane.",
    pourquoi: "Dans le livre (p. 3), le gant est l'arme de la Chamane ; l'emplacement du Jalon 0 est conservé pour ne pas modifier les sauvegardes. En faire un objet exclusif est une règle de jeu, l'inventaire étant désormais commun.",
  },
  {
    ref: "objet:epee_steampunk",
    nature: "ecart",
    quoi: "L'épée ne peut être équipée que par le Prince, alors que l'inventaire est commun à tous les héros.",
    pourquoi: "Dans le livre (p. 2), c'est l'épée du Prince ; en faire un objet exclusif est une règle de jeu, comme l'inventaire commun lui-même.",
  },
  {
    ref: "objet:fiole_poison",
    nature: "ecart",
    quoi: "Une fiole de poison portée en bijou par n'importe quel héros, butin du rituel dans la clairière.",
    pourquoi: "Dans le livre (p. 2), les fioles se logent dans l'épée du Prince ou dans le poignard des assassins ; rien n'en fait un bijou, ni le butin d'un rituel. L'emplacement vient du Jalon 0.",
  },
  {
    ref: "objet:totem_tempete",
    nature: "ecart",
    quoi: "Le totem de tempête est le butin du troll des ruines, et n'importe quel héros peut le porter.",
    pourquoi: "Dans le livre (p. 14), la Chamane tient ce totem de sa sœur : ce n'est pas le butin d'un troll. Le lien avec le troll vient du Jalon 0 (récompense gelée) ; depuis le Jalon 1 la description ne dit plus d'où vient le totem, pour ne plus contredire le livre. À trancher : le laisser au troll, ou le réserver à la Chamane.",
  },
  {
    ref: "objet:dent_de_golem",
    nature: "ecart",
    quoi: "Un héros prend une dent sur les golems de sable des plaines (objet de la mission « Les golems de sable », bijou).",
    pourquoi: "Le livre montre des dents de golem parmi les trophées pendus chez le dragon guerrier (p. 39) ; il ne dit pas qu'un héros en prend une sur les golems des plaines (p. 17). Lien objet-mission déduit, bonus de jeu.",
  },
  {
    ref: "objet:poignard_fiole",
    nature: "ecart",
    quoi: "Le nom « Poignard à fiole », et le fait qu'un héros en récupère un sur les assassins de la secte (arme).",
    pourquoi: "Le livre décrit le mécanisme (p. 2 : les assassins ont une fiole dans leurs poignards, qui change un simple couteau en arme empoisonnée) sans nommer l'objet ni le donner à un héros. Lien objet-mission déduit, bonus de jeu.",
  },
  {
    ref: "objet:relique_du_culte",
    nature: "ecart",
    quoi: "Les ogres de la mission « D'un point d'eau à l'autre » détiennent une relique, et un héros peut la porter en bijou.",
    pourquoi: "Dans le livre (p. 74), la relique est aux mains de sectateurs, lors d'un autre rituel : c'est l'objet qui leur permet de lancer un sort qui n'est pas le leur. Rien ne dit que les ogres en ont une, ni ce qu'elle apporte à qui la porte. Lien objet-mission inventé (variante possible : aucun objet pour cette mission).",
  },
  {
    ref: "objet:cape_toute_epreuve",
    nature: "ecart",
    quoi: "La cape est une armure (coffre violet), gagnée au premier chapitre ; elle ne peut être équipée que par Pierre.",
    pourquoi: "Dans le livre (p. 9), Pierre met la cape, orgueil de sa famille, avant de repartir vers le temple ; elle n'est la récompense de rien et n'a pas de chiffre. Le bonus et le choix d'en faire un objet exclusif sont des règles de jeu du Jalon 2.",
  },
  {
    ref: "objet:benediction_nuit",
    nature: "ecart",
    quoi: "La bénédiction de la déesse de la nuit est une armure (coffre or), reçue si le joueur laisse partir le Champion à la fin du chapitre « Le Bâtisseur » ; elle ne peut être équipée que par Pierre.",
    pourquoi: "Dans le livre (p. 12), c'est un don et non un objet : Pierre y gagne de voir un peu dans le noir. En faire une armure, la chiffrer (Agilité et Magie), la réserver à Pierre et la mettre en balance avec le Champion sont des règles de jeu.",
  },

  // ---------- Écarts : l'histoire de Pierre ----------
  {
    ref: "arc:arc_pierre",
    nature: "ecart",
    quoi: "L'histoire de Pierre en sept chapitres, tous réservés à Pierre, dans cet ordre ; son titre, « Le marteau et la pierre » ; la ligne « Autels relevés : n / 1 000 ».",
    pourquoi: "Le titre est celui d'une partie du livre (p. 32) ; le découpage, l'ordre des chapitres 6 et 7 et les missions secondaires à réussir entre deux chapitres sont des choix du jeu. Le compte des autels additionne les réussites du chapitre « L'autel de RustaKuchek » et de la mission « Un millier d'autels » : le livre promet mille autels (p. 7) sans les compter.",
  },

  // ---------- Écarts : missions ----------
  {
    ref: "mission:bandits_ravin",
    nature: "ecart",
    quoi: "Mission secondaire répétable, ouverte à tous les héros ; il donne l'« Armure de cuir » (ou le « Sifflet en os » si on l'encercle), une seule fois. Une équipe de 2 héros, 2 bataillons et 2 consommables au plus ; affrontement « En grand nombre » ; décor « Le ravin ». Trois approches : de front (Force), de nuit (Agilité, plus sûre et plus longue), en encerclant le camp (Meneur). La phrase d'échec est inventée.",
    pourquoi: "Dans le livre (p. 10), Pierre met le camp en déroute en chemin, une seule fois. L'armure de cuir n'a pas de source dans le livre : la donner ici est une décision de jeu du Jalon 1, pour que cet objet du Jalon 0 soit enfin obtenable. Les emplacements de l'équipe, les caractéristiques de l'affrontement et le décor sont des propositions de jeu, absentes du livre. Le livre ne raconte que l'attaque de nuit ; il y a d'autres camps, donc la mission se refait.",
  },
  {
    ref: "mission:golems_de_sable",
    nature: "ecart",
    quoi: "Mission secondaire répétable, ouverte à tous les héros, avec une issue (réussite ou échec) ; il donne la « Dent de golem ». Une équipe de 2 héros, 2 bataillons et 2 consommables au plus ; affrontement « Solides » ; décor « Les sables ». Deux approches : frapper d'abord (Force), ou vider les gourdes (Agilité, plus longue et plus sûre). La phrase d'échec est inventée.",
    pourquoi: "Dans le livre (p. 16-17), c'est une scène du Prince, vécue une fois, et le chapitre s'arrête quand un second golem arrive : l'issue n'est pas écrite. Le livre dit aussi que les golems se lèvent « suite à la pluie » et sortent quand elle cesse : le texte du jeu garde cet ordre. Les emplacements de l'équipe, les caractéristiques de l'affrontement et le décor sont des propositions de jeu, absentes du livre. Que l'eau ramollisse les golems vient du livre ; en faire un choix est une règle de jeu.",
  },
  {
    ref: "mission:troll_montagne",
    nature: "ecart",
    quoi: "Mission secondaire unique, ouverte à tous les héros ; il donne le « Totem de tempête » (voir l'entrée de cet objet). Une équipe de 2 héros, 2 bataillons et 2 consommables au plus ; affrontement « Solides » et « En montagne » ; décor « Les ruines ». Trois approches : cogner (Force), tendre un filet (Agilité), chanter une berceuse (Magie). Les phrases de fin, réussite et échec, sont inventées.",
    pourquoi: "Dans le livre (p. 11), la rencontre avec le troll n'arrive qu'à Pierre, une seule fois, et le livre ne prête aucun butin au troll : Pierre le renvoie à ses rêves, puis relève les ruines. Les emplacements de l'équipe, les caractéristiques de l'affrontement et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:assassins_secte",
    nature: "ecart",
    quoi: "L'affrontement est situé à Lunasplendida ; mission secondaire unique, ouverte à tous les héros ; il donne le « Poignard à fiole » ; le texte dit « la secte », et « la guilde des assassins ». Une équipe de 2 héros, 2 bataillons et 2 consommables au plus ; affrontement « Furtifs » ; décor « La ville ». Les phrases de fin, réussite et échec, sont inventées.",
    pourquoi: "Le livre dit qu'à la capitale la Chamane cherche à comprendre les assassins de la secte lancés à sa poursuite, sans secours de la guilde (p. 10), et que leur troupe se fait battre plus tard, sans dire où (p. 18). Le lieu de l'affrontement est donc déduit ; il n'est pas à Obscuraluna, qui est la ville de la guilde et non de la secte. Le mot « la secte » est celui de la p. 10, pour l'organisation que le jeu appelle ailleurs « le culte » (voir l'entrée mission:ogres_points_eau, où la question est posée à l'auteur) ; « la guilde » est celle des assassins, qui gouverne Obscuraluna (p. 10). Les emplacements de l'équipe, les caractéristiques de l'affrontement et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:culte_ombres",
    nature: "ecart",
    quoi: "Mission secondaire unique, ouverte à tous les héros ; il donne la « Fiole de poison ». Une équipe de 3 héros, 3 bataillons et 2 consommables au plus ; affrontement « En grand nombre » et « Furtifs » ; décor « La clairière ». Intervenir demande la Force ; observer demande l'Agilité, et prend plus de temps. Les phrases de fin, réussite et échec, sont inventées.",
    pourquoi: "Dans le livre (p. 20), la scène n'est vécue qu'une fois, par un seul personnage qui choisit d'observer ; la fiole de poison vient de l'équipement du Prince et des assassins (p. 2), pas de ce rituel. Les emplacements de l'équipe, les caractéristiques de l'affrontement et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:ogres_points_eau",
    nature: "ecart",
    quoi: "Mission secondaire unique (niveau 7, après le chapitre 7), avec une approche inventée ; les ogres y sont les survivants d'Eleniusos, en fuite ; il donne la « Relique du culte » ; le texte dit « le culte », sans complément. Une équipe de 3 héros, 3 bataillons et 2 consommables au plus ; affrontement « Solides » et « En grand nombre » ; décor « Le point d'eau ». Les phrases de fin, réussite et échec, sont inventées.",
    pourquoi: "Dans le livre (p. 21-23), c'est un épisode unique de Pierre et de l'inconnue, qui s'achève aux ruines d'Eleniusos : la mission raconte une suite inventée (des survivants fuient de mare en mare), pour laisser la scène des ruines à l'histoire de Pierre. Le livre écrit ici « culte des nuits » (p. 22) et ailleurs « culte des ombres » (p. 19), « assassins du culte » (p. 13) ou « la secte » (p. 10), pour la même organisation. Le jeu dit « le culte » (ogres, relique, « sectateurs » du rituel) et « la secte » (assassins, comme à la p. 10), jamais « culte des nuits », pour ne pas le confondre avec la déesse de la nuit. À trancher par l'auteur : un seul mot dans tout le jeu, ou les deux. Les emplacements de l'équipe, les caractéristiques de l'affrontement et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:pierre_01_serment",
    nature: "ecart",
    quoi: "Chapitre 1 de l'histoire de Pierre. Le texte resserre en une seule prière les trois promesses ; le texte d'échec et la réplique finale sur la cape.",
    pourquoi: "Dans le livre (p. 5-9), Pierre surenchérit trois fois avant que l'éclair ne tombe, puis rentre après trois jours et trois nuits ; le jeu garde l'ordre et la voix (« je »), et regroupe. Le livre ne raconte aucun échec : ici, Pierre se relève et recommence. Les emplacements de l'équipe, les caractéristiques, le niveau, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:pierre_02_montagnes",
    nature: "ecart",
    quoi: "Chapitre 2. La glissade rattrapée par une rafale, l'étape au premier village racontée comme une scène, et le texte d'échec (un sentier effondré). Deux approches : grimper tout droit (Agilité) ou planter des pitons (Force). Il finit par un serment (serment:pierre_vent).",
    pourquoi: "Le livre (p. 7-9) dit seulement que le pouvoir de Pierre se réveille dans les montagnes sans qu'il le remarque, puis que la tempête se calme au premier village : la glissade est inventée pour le montrer. Les emplacements de l'équipe, les caractéristiques, le niveau, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:pierre_03_butin",
    nature: "ecart",
    quoi: "Chapitre 3, ouvert par la réussite de la mission « Le camp des gnolls ». Le retour au village devient une mission, avec ses gains en pièces et un texte d'échec (la sangle qui casse) ; le passage à Obscuraluna suit aussitôt. Deux approches et une par voie, une place de bataillon, et des textes qui changent selon la voie de Pierre.",
    pourquoi: "Dans le livre (p. 10), la bataille et le butin rendu tiennent en quelques lignes ; le jeu laisse la bataille à la mission. Pierre y reçoit de l'argent, que le jeu compte en or. La rencontre du nécromancien, située entre les deux, est renvoyée à une chronique. Les emplacements de l'équipe, les caractéristiques, le niveau, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:pierre_04_rustakuchek",
    nature: "ecart",
    quoi: "Chapitre 4, ouvert par la réussite de la mission « Le troll des ruines » ; il ouvre la mission « Un millier d'autels ». Le troll s'y est rendormi ; le compte « neuf cent quatre-vingt-dix-neuf » ; le texte d'échec. Deux approches et une par voie, une place de bataillon, des textes qui changent selon la voie de Pierre, et un serment (serment:pierre_autel).",
    pourquoi: "Dans le livre (p. 11), la rencontre du troll et la réparation du temple forment une seule scène ; le jeu en fait une mission secondaire puis un chapitre, d'où un troll qui se réveille une seconde fois. Le livre ne dit pas que cet autel est le premier des mille : c'est la ligne « Autels relevés » du jeu qui commence là. Les emplacements de l'équipe, les caractéristiques, le niveau, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:pierre_05_batisseur",
    nature: "ecart",
    quoi: "Chapitre 5, ouvert par une réussite de la mission « Un millier d'autels ». Le joueur peut refuser (« Ne pas faire cette mission ») sans rien perdre ; un second héros et des bataillons peuvent accompagner Pierre ; le texte d'échec. La bénédiction n'est plus un gain automatique : à la fin, le joueur choisit entre elle et la compagnie du Champion. Deux approches et une par voie ; l'introduction et la fin changent selon la voie de Pierre : il fait tomber le mur, il appelle l'orage, ou il entre avec toute une rue.",
    pourquoi: "Dans le livre (p. 12), Pierre accepte, et ce sont les tribuns de la nuit qui se battent avec lui. Le refus est une règle de jeu demandée pour toutes les propositions. Le nom de la déesse de la nuit, provisoire dans le livre, n'est jamais écrit : le jeu garde cette périphrase, et dit « les prêtres de la lune » et « le champion ». Les emplacements de l'équipe, les caractéristiques, le niveau, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre. Le choix final est consigné à part (rencontre:champion_nuit).",
  },
  {
    ref: "mission:pierre_06_grolls",
    nature: "ecart",
    quoi: "Chapitre 6, placé entre le temple de la nuit et les ruines d'Eleniusos. Deux approches (la montagne, ou attendre la pluie) et une par voie ; une place de bataillon ; l'introduction et la fin changent selon la voie de Pierre. Il finit par un serment (serment:pierre_foudre) : le temple est donc encore en chantier. Le texte d'échec.",
    pourquoi: "Dans le livre, l'épisode est raconté bien plus loin (p. 53-54), sans date : sa place dans l'arc est un choix du jeu, à valider par l'auteur. Le livre précise que l'odorat des grolls ne les sert que par temps sec ; le jeu en tire l'idée d'attendre la pluie. Les emplacements de l'équipe, les caractéristiques, le niveau, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:pierre_07_eleniusos",
    nature: "ecart",
    quoi: "Chapitre 7, dernier de l'arc. Le choix « Sauter dans le tas » (Force, plus rapide), « S'occuper des tireurs » (Agilité, plus long et moins difficile), ou une approche propre à la voie de Pierre ; un second héros et des bataillons peuvent l'accompagner. Trois autres fins selon sa voie : il casse tout et perd la moitié des réponses ; il use de la foudre, et l'inconnue y reconnaît la sienne ; ou tous ceux qu'il a aidés viennent, et les ogres parlent. Le texte d'échec.",
    pourquoi: "Dans le livre (p. 21-23), c'est l'inconnue qui saute dans la mêlée et Pierre qui s'occupe des tireurs : l'autre option est inventée. Pierre et elle y sont seuls. Le jeu ne dit rien de plus sur l'inconnue, dont l'identité est réservée à la suite. Finir l'arc sur cette scène est un choix du jeu, à valider par l'auteur. Les emplacements de l'équipe, les caractéristiques, le niveau, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:mille_autels",
    nature: "ecart",
    quoi: "Mission secondaire réservée à Pierre et répétable, ouverte par le chapitre « L'autel de RustaKuchek » ; il ne donne aucun objet. Une équipe de 1 héros, sans bataillon, et 1 consommable au plus ; décor « Le temple sous l'orage ». Deux approches (un gros autel, un petit bien taillé) et une par voie de Pierre. La phrase d'échec est inventée.",
    pourquoi: "Dans le livre, Pierre promet mille autels (p. 7) et relève d'anciens temples à la lisière des villages (p. 11) : le jeu en fait une mission qu'on peut refaire. Elle se passe toujours à RustaKuchek, faute d'autre village nommé par le livre. Les emplacements de l'équipe, les caractéristiques, le niveau, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:gnoll_grands_yeux",
    nature: "ecart",
    quoi: "Le gnoll aux yeux tout ronds a survécu, suit Pierre et vole des jambons ; mission secondaire unique de niveau 5, avec une rencontre. La phrase d'échec est inventée.",
    pourquoi: "Dans le livre (p. 10), Pierre pousse ce gnoll dans le ravin et on ne le revoit pas. Sa survie, son vol et les approches (lui courir après, ou construire un piège) sont des propositions de jeu.",
  },

  // ---------- Écarts : chroniques ----------
  {
    ref: "chronique:chr_pays_de_pierre",
    nature: "ecart",
    quoi: "Le titre « Le pays de Pierre » est une périphrase.",
    pourquoi: "Le livre décrit ce lieu reculé sans le nommer (p. 8). Le jeu n'écrit pas qu'il s'appelle Telenore : ce nom n'apparaît qu'une fois (p. 5), sans dire s'il désigne une région, un pays ou le monde. À trancher par l'auteur.",
  },
  {
    ref: "chronique:lieu_route_des_messagers",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Le camp des gnolls ») ; la majuscule de « Messagers » ; « Au-delà des montagnes ».",
    pourquoi: `${FICHE_A_GAGNER} Le livre écrit « la route des messagers », tout en minuscules (p. 10). « Au-delà des montagnes » est déduit : Pierre franchit la chaîne qui coupe son pays du monde (p. 8-9) avant de demander son chemin pour la capitale (p. 10). La précision évite de lire « la capitale » comme celle du pays de Pierre. À valider par l'auteur.`,
  },
  {
    ref: "chronique:lieu_plaines",
    nature: "ecart",
    quoi: "Le titre « Les plaines », sans nom de pays ; l'indice et la condition de révélation (réussir « Les golems de sable ») ; les « rôdeurs de sable » y sont dits golems.",
    pourquoi: `${FICHE_A_GAGNER} Le livre dit seulement que le Prince « arpente les plaines » (p. 16) ; le jeu n'y accole pas le nom de son pays, dont le livre hésite encore sur la graphie (p. 16 et 33). Le livre appelle les mêmes créatures « rôdeurs de sable » (p. 16) puis « golems de sable » (p. 17) : la fiche emploie les deux mots, pour que le joueur y retrouve ce qu'il vient d'affronter.`,
  },
  {
    ref: "chronique:lieu_rustakuchek",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Le troll des ruines ») ; « au nord du pays que Pierre traverse », sans nommer ce pays ; « Pierre, venu de loin ».",
    pourquoi: `${FICHE_A_GAGNER} Le livre situe le village « dans le nord du pays » (p. 11) sans nommer ce pays. D'après les p. 8 à 11, c'est celui où Pierre voyage après avoir franchi les montagnes, et non le lieu reculé d'où il vient : il s'étonne d'y découvrir d'anciens temples (p. 11). La fiche le dit pour qu'on ne lise pas « le pays de Pierre » ; à valider par l'auteur. Le livre parle des temples « du dieu des tempêtes », que la fiche appelle aussi Zékrom (nom donné p. 6).`,
  },
  {
    ref: "chronique:lieu_lunasplendida",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Les assassins de la secte ») ; « au-delà des montagnes ».",
    pourquoi: `${FICHE_A_GAGNER} Le texte de la fiche suit la p. 10 et nomme Obscuraluna, décrite sur la même page ; il n'en garde que la capitale, la Chamane et ses poursuivants. « Au-delà des montagnes » est déduit des p. 8 à 10 (voir la fiche de la route des Messagers) : la capitale n'est pas celle du pays de Pierre. À valider par l'auteur.`,
  },
  {
    ref: "chronique:lieu_clairiere_en_creux",
    nature: "ecart",
    quoi: "Le titre « La clairière en creux » est une périphrase ; l'indice et la condition de révélation (réussir « Rituel dans la clairière »).",
    pourquoi: `${FICHE_A_GAGNER} Le livre ne donne pas de nom à cette clairière (p. 20) ; la fiche s'arrête aux flammes vertes et ne raconte pas la fin du rituel.`,
  },
  {
    ref: "chronique:lieu_territoire_dragon_voleur",
    nature: "ecart",
    quoi: "Fiche composée pour le jeu ; elle nomme les ruines d'Eleniusos ; l'indice et la condition de révélation (réussir le chapitre 7 de Pierre).",
    pourquoi: `${FICHE_A_GAGNER} Le livre n'emploie « le territoire du dragon voleur » qu'une fois (p. 21) et ne le décrit pas : la fiche assemble ce que la scène en montre (p. 21-23 : forêt, points d'eau, rivière et ruines au nord-ouest, rencontre de Pierre et de l'inconnue). Elle ne dit pas si le dragon voleur est le dragon du pays cité dans la fiche de Lunasplendida. À trancher : nommer Eleniusos dès maintenant, ou attendre l'histoire de Pierre.`,
  },
  {
    ref: "chronique:lieu_temple_de_zekrom",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 1) ; le titre est une périphrase.",
    pourquoi: `${FICHE_JALON_2} Le livre ne nomme pas ce temple (p. 6) ; qu'il soit le dernier sanctuaire du dieu vient de la p. 8.`,
  },
  {
    ref: "chronique:lieu_montagnes_bleues",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 2).",
    pourquoi: `${FICHE_JALON_2} Le texte assemble la réputation des montagnes (p. 7) et la traversée (p. 9).`,
  },
  {
    ref: "chronique:chr_obscuraluna",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 3).",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 10 ; les signes par lesquels la guilde se comprend viennent des p. 52 et 71.`,
  },
  {
    ref: "chronique:chr_anciens_temples",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 4) ; la fiche est rangée dans les lieux.",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 11 : des tas de roche que les habitants ne s'expliquent plus.`,
  },
  {
    ref: "chronique:lieu_temple_de_la_nuit",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 5) ; le titre est une périphrase.",
    pourquoi: `${FICHE_JALON_2} Le livre ne nomme ni le temple ni la ville (p. 12).`,
  },
  {
    ref: "chronique:lieu_ville_des_pretres_du_soleil",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 6) ; le titre est une périphrase.",
    pourquoi: `${FICHE_JALON_2} Le livre ne nomme pas cette ville du nord-ouest (p. 53).`,
  },
  {
    ref: "chronique:lieu_ruines_eleniusos",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 7) ; les ruines sont dites sur les terres du dragon voleur.",
    pourquoi: `${FICHE_JALON_2} Le livre situe la scène de la forêt chez le dragon voleur (p. 21) et les ruines au nord-ouest, vers la rivière (p. 22) : le rapprochement est déduit.`,
  },
  {
    ref: "chronique:chr_serment",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 1).",
    pourquoi: `${FICHE_JALON_2} Le texte récapitule les trois promesses des p. 6 et 7.`,
  },
  {
    ref: "chronique:chr_gnolls",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Le camp des gnolls »).",
    pourquoi: `${FICHE_JALON_2} Le texte assemble l'attaque du camp (p. 10) et la description des gnolls (p. 74).`,
  },
  {
    ref: "chronique:chr_necromancien",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 3) ; le silence de Pierre, et l'annonce que l'histoire n'est pas finie.",
    pourquoi: `${FICHE_JALON_2} Le livre ne lui consacre que deux phrases (p. 10), sans raconter l'issue : la fiche reste en attente de la suite.`,
  },
  {
    ref: "chronique:chr_vent_de_face",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 4) ; la fiche est rangée dans les personnages.",
    pourquoi: `${FICHE_JALON_2} Le livre en fait une courte scène (p. 11), après la séparation d'avec la Chamane.`,
  },
  {
    ref: "chronique:chr_lothaire",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Les golems de sable ») ; le frère est dit retrouvé.",
    pourquoi: `${FICHE_JALON_2} Le texte assemble les p. 15, 16 et 34. Le livre laisse planer le doute sur ce qui lui est arrivé : la fiche aussi.`,
  },
  {
    ref: "chronique:chr_ulbear",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir deux fois « Les golems de sable »).",
    pourquoi: `${FICHE_JALON_2} Le texte résume la légende de la p. 17, sans nommer le pays, dont la graphie n'est pas arrêtée.`,
  },
  {
    ref: "chronique:chr_deux_soeurs",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Les assassins de la secte »).",
    pourquoi: `${FICHE_JALON_2} Le texte suit les p. 13 et 14. Dans le livre, la Chamane cache la mort de sa jumelle à Pierre (p. 10) : la fiche n'est donc pas liée à l'histoire de Pierre, et dit seulement qu'une seule a continué. À valider par l'auteur.`,
  },
  {
    ref: "chronique:chr_grolls",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 6).",
    pourquoi: `${FICHE_JALON_2} Le texte suit les p. 53 et 54.`,
  },
  {
    ref: "chronique:chr_inconnue",
    nature: "ecart",
    quoi: "Le titre « L'inconnue de la forêt » est une périphrase ; l'indice et la condition de révélation (chapitre 7).",
    pourquoi: `${FICHE_JALON_2} Le texte suit les p. 21 à 23 et s'arrête à ce que Pierre a vu ; l'identité de l'inconnue est réservée à la suite.`,
  },
  {
    ref: "chronique:chr_zekrom",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 1).",
    pourquoi: `${FICHE_JALON_2} Le texte assemble les p. 8, 9 et 12 (un dieu qui ne venge que les injustices).`,
  },
  {
    ref: "chronique:chr_deesse_de_la_nuit",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 5) ; la déesse de la nuit n'est pas nommée.",
    pourquoi: `${FICHE_JALON_2} Le nom de la p. 12 est provisoire, l'auteur l'a noté : le jeu attend le nom définitif.`,
  },
  {
    ref: "chronique:chr_temple_des_tempetes",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 6).",
    pourquoi: `${FICHE_JALON_2} Le texte suit les p. 53 et 54 ; « quelqu'un à revoir » reste sans nom, comme dans le livre.`,
  },
  {
    ref: "chronique:chr_culte",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Rituel dans la clairière »).",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 20 et dit « le culte », sans complément ; il ne dit pas qui le dirige.`,
  },
  {
    ref: "chronique:chr_double_rituel",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Rituel dans la clairière », quel que soit le choix).",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 20. Dans le livre, il faut avoir observé pour comprendre : le jeu ne l'exige pas, pour qu'aucune fiche ne se perde.`,
  },
  {
    ref: "chronique:chr_pieces_manquantes",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 7).",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 23 : des informations incomplètes, et chacun repart de son côté.`,
  },
  {
    ref: "chronique:chr_magie_du_vent",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 2).",
    pourquoi: `${FICHE_JALON_2} Le texte assemble la p. 80 (la magie du vent) et la p. 9 (Pierre ne s'aperçoit de rien).`,
  },
  {
    ref: "chronique:chr_dragon_du_pays",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Les assassins de la secte »).",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 36 ; il dit que la guilde paierait pour connaître le nom du dragon, sans donner ce nom.`,
  },
  {
    ref: "chronique:chr_chevaliers_dragons",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « D'un point d'eau à l'autre »).",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 24 et ne nomme aucun des sept chevaliers.`,
  },
  {
    ref: "chronique:chr_chamanisme",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Le troll des ruines », qui donne un totem).",
    pourquoi: `${FICHE_JALON_2} Le texte assemble les p. 3 (le fil de cuivre et les crampons) et 69 (le prix du chamanisme).`,
  },
  {
    ref: "chronique:chr_necromancie",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 3).",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 70 ; il s'ouvre avec la fiche du nécromancien.`,
  },
  {
    ref: "chronique:chr_contrecoup",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (Pierre au niveau 2).",
    pourquoi: `${FICHE_JALON_2} Le texte assemble les p. 68 à 71.`,
  },
  {
    ref: "chronique:chr_champion",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 5) ; ses visites du soir sur les chantiers, et son malaise devant les bougies.",
    pourquoi: `${FICHE_JALON_2} Le livre dit seulement qu'il a aidé Pierre et cherche à rendre ses temples à la nuit (p. 12) ; les détails sont inventés.`,
  },
];
