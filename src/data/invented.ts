// Registre de tout ce que le jeu INVENTE, DÉDUIT ou MODIFIE par rapport au livre, à faire valider par l'auteur.
// Chaque entrée dit QUOI s'écarte du livre et POURQUOI, page à l'appui, pour que l'auteur puisse trancher.
// Les tests échouent si une donnée d'origine « invente » manque ici, si une entrée ne désigne plus rien,
// ou s'il manque l'entrée d'un contrat, d'un objet donné par un contrat ou d'une fiche à indice.
// Vocabulaire : ce registre emploie les mots de l'interface (« Arme », « Armure », « Bijou »).
// Références : heros:<id> | objet:<id> | chronique:<id> | mission:<id> | option:<mission>/<option> | arc:<id>
// Ce fichier n'est jamais affiché dans le jeu.

export interface InventedEntry {
  ref: string;
  /** invente = absent du livre ; ecart = présent dans le livre, mais déduit, déplacé ou modifié par le jeu. */
  nature: "invente" | "ecart";
  quoi: string;
  pourquoi: string;
}

/** La convention de jeu commune aux six fiches de lieu à gagner. */
const FICHE_A_GAGNER =
  "Convention de jeu du Jalon 1 : le nom du lieu se voit dès le départ sur le contrat, la fiche se gagne à la première réussite ; l'indice est un texte d'interface, absent du livre.";

export const INVENTED: InventedEntry[] = [
  // ---------- Inventions (absentes du livre) ----------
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

  // ---------- Écarts : héros ----------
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

  // ---------- Écarts : objets ----------
  {
    ref: "objet:gant_cuivre",
    nature: "ecart",
    quoi: "Le gant est rangé dans l'emplacement « Bijou », pas dans celui de l'arme.",
    pourquoi: "Dans le livre (p. 3), le gant est l'arme de la Chamane ; l'emplacement du Jalon 0 est conservé pour ne pas modifier les sauvegardes.",
  },
  {
    ref: "objet:fiole_poison",
    nature: "ecart",
    quoi: "Une fiole de poison portée en bijou (+4) par n'importe quel héros, butin du rituel dans la clairière.",
    pourquoi: "Dans le livre (p. 2), les fioles se logent dans l'épée du Prince ou dans le poignard des assassins ; rien n'en fait un bijou, ni le butin d'un rituel. Objet, emplacement et bonus du Jalon 0, gelés (clé de sauvegarde).",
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
    quoi: "Un héros prend une dent sur les golems de sable des plaines (objet du contrat « Les golems de sable », bijou +3).",
    pourquoi: "Le livre montre des dents de golem parmi les trophées pendus chez le dragon guerrier (p. 39) ; il ne dit pas qu'un héros en prend une sur les golems des plaines (p. 17). Lien objet-contrat déduit, bonus de jeu.",
  },
  {
    ref: "objet:poignard_fiole",
    nature: "ecart",
    quoi: "Le nom « Poignard à fiole », et le fait qu'un héros en récupère un sur les assassins de la secte (arme +4).",
    pourquoi: "Le livre décrit le mécanisme (p. 2 : les assassins ont une fiole dans leurs poignards, qui change un simple couteau en arme empoisonnée) sans nommer l'objet ni le donner à un héros. Lien objet-contrat déduit, bonus de jeu.",
  },
  {
    ref: "objet:relique_du_culte",
    nature: "ecart",
    quoi: "Les ogres du contrat « D'un point d'eau à l'autre » détiennent une relique, et un héros peut la porter en bijou (+8).",
    pourquoi: "Dans le livre (p. 74), la relique est aux mains de sectateurs, lors d'un autre rituel : c'est l'objet qui leur permet de lancer un sort qui n'est pas le leur. Rien ne dit que les ogres en ont une, ni ce qu'elle apporte à qui la porte. Lien objet-contrat inventé (variante possible : aucun objet pour ce contrat).",
  },

  // ---------- Écarts : contrats ----------
  {
    ref: "mission:bandits_ravin",
    nature: "ecart",
    quoi: "Contrat ouvert aux trois héros et rejouable ; il donne l'« Armure de cuir », une fois par héros.",
    pourquoi: "Dans le livre (p. 10), Pierre met le camp en déroute en chemin, une seule fois. L'armure de cuir n'a pas de source dans le livre : la donner ici est une décision de jeu du Jalon 1, pour que cet objet du Jalon 0 soit enfin obtenable.",
  },
  {
    ref: "mission:golems_de_sable",
    nature: "ecart",
    quoi: "Contrat ouvert aux trois héros et rejouable, avec une issue (réussite ou échec) ; il donne la « Dent de golem ».",
    pourquoi: "Dans le livre (p. 16-17), c'est une scène du Prince, vécue une fois, et le chapitre s'arrête quand un second golem arrive : l'issue n'est pas écrite. Le livre dit aussi que les golems se lèvent « suite à la pluie » et sortent quand elle cesse : le texte du jeu garde cet ordre.",
  },
  {
    ref: "mission:troll_montagne",
    nature: "ecart",
    quoi: "Contrat ouvert aux trois héros et rejouable ; il donne le « Totem de tempête » (voir l'entrée de cet objet).",
    pourquoi: "Dans le livre (p. 11), la rencontre avec le troll n'arrive qu'à Pierre, une seule fois, et le livre ne prête aucun butin au troll : Pierre le renvoie à ses rêves, puis relève les ruines.",
  },
  {
    ref: "mission:assassins_secte",
    nature: "ecart",
    quoi: "L'affrontement est situé à Lunasplendida ; contrat ouvert aux trois héros et rejouable ; il donne le « Poignard à fiole » ; le texte dit « la secte », et « la guilde des assassins ».",
    pourquoi: "Le livre dit qu'à la capitale la Chamane cherche à comprendre les assassins de la secte lancés à sa poursuite, sans secours de la guilde (p. 10), et que leur troupe se fait battre plus tard, sans dire où (p. 18). Le lieu de l'affrontement est donc déduit ; il n'est pas à Obscuraluna, qui est la ville de la guilde et non de la secte. Le mot « la secte » est celui de la p. 10, pour l'organisation que le jeu appelle ailleurs « le culte » (voir l'entrée mission:ogres_points_eau, où la question est posée à l'auteur) ; « la guilde » est celle des assassins, qui gouverne Obscuraluna (p. 10).",
  },
  {
    ref: "mission:culte_ombres",
    nature: "ecart",
    quoi: "Contrat ouvert aux trois héros et rejouable ; il donne la « Fiole de poison ».",
    pourquoi: "Dans le livre (p. 20), la scène n'est vécue qu'une fois, par un seul personnage qui choisit d'observer ; la fiole de poison vient de l'équipement du Prince et des assassins (p. 2), pas de ce rituel.",
  },
  {
    ref: "mission:ogres_points_eau",
    nature: "ecart",
    quoi: "Contrat ouvert aux trois héros, rejouable, sans choix ; il donne la « Relique du culte » ; le texte dit « le culte », sans complément.",
    pourquoi: "Dans le livre (p. 21-23), c'est un épisode unique de Pierre et de l'inconnue, qui s'achève aux ruines d'Eleniusos : le contrat n'en garde que la traque des ogres, pour laisser la scène des ruines à l'histoire de Pierre. Le livre écrit ici « culte des nuits » (p. 22) et ailleurs « culte des ombres » (p. 19), « assassins du culte » (p. 13) ou « la secte » (p. 10), pour la même organisation. Le jeu dit « le culte » (ogres, relique, « sectateurs » du rituel) et « la secte » (assassins, comme à la p. 10), jamais « culte des nuits », pour ne pas le confondre avec la déesse de la nuit. À trancher par l'auteur : un seul mot dans tout le jeu, ou les deux.",
  },

  // ---------- Écarts : fiches de lieu ----------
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
    quoi: "Fiche composée pour le jeu ; elle nomme les ruines d'Eleniusos ; l'indice et la condition de révélation (réussir « D'un point d'eau à l'autre »).",
    pourquoi: `${FICHE_A_GAGNER} Le livre n'emploie « le territoire du dragon voleur » qu'une fois (p. 21) et ne le décrit pas : la fiche assemble ce que la scène en montre (p. 21-23 : forêt, points d'eau, rivière et ruines au nord-ouest, rencontre de Pierre et de l'inconnue). Elle ne dit pas si le dragon voleur est le dragon du pays cité dans la fiche de Lunasplendida. À trancher : nommer Eleniusos dès maintenant, ou attendre l'histoire de Pierre.`,
  },
];
