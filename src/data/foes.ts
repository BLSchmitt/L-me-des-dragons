// Les adversaires et les épreuves des missions : ce qui apparaît dans la scène de fin (`MissionDef.foe`).
//   creature : un être seul, qui tombe ;
//   groupe   : une bande, qui se disperse ;
//   epreuve  : une chose à surmonter ou à délivrer, qui se dissipe.
// Le dessin de chacun est choisi d'après son id (art/subjects.mjs). Le nom sert au lecteur d'écran.
// `origin` = page du livre où on le croise, ou ce qui est inventé.
import { FoeDef } from "../game/types";

export const FOES: FoeDef[] = [
  { id: "gnolls", name: "Les gnolls", kind: "groupe", origin: { livre: 10 } },
  { id: "golem", name: "Le golem de sable", kind: "creature", origin: { livre: 17 } },
  { id: "troll", name: "Le troll des ruines", kind: "creature", origin: { livre: 11 } },
  { id: "soudards", name: "Les soudards", kind: "groupe", origin: { invente: "Adversaire de jeu : des hommes d'armes sans solde, pour l'auberge, le pont à péage et la compagnie d'Aldric. Absents du livre." } },
  { id: "loups", name: "La meute", kind: "groupe", origin: { invente: "Adversaire de jeu : les loups de la battue. Absents du livre." } },
  { id: "brume", name: "La piste perdue", kind: "epreuve", origin: { invente: "Épreuve de jeu : une piste qui s'efface dans la brume. Absente du livre." } },
  { id: "chantier", name: "Le chantier", kind: "epreuve", origin: { invente: "Épreuve de jeu : des pierres, des poutres et un palan. Le livre dit que Pierre relève des autels (p. 11), pas comment." } },
  { id: "assassins", name: "Les assassins de la secte", kind: "groupe", origin: { livre: 10 } },
  { id: "cerf", name: "Le cerf blanc", kind: "epreuve", origin: { invente: "Épreuve de jeu : on délivre le cerf, on ne le combat pas. Absent du livre." } },
  { id: "cultistes", name: "Les sectateurs", kind: "groupe", origin: { livre: 20 } },
  { id: "baton", name: "Le bâton affamé", kind: "creature", origin: { invente: "Adversaire de jeu : le bâton de Faustine, planté sur la place d'un bourg. Absent du livre." } },
  { id: "statue", name: "La statue voilée", kind: "epreuve", origin: { livre: 12 } },
  { id: "ogres", name: "Les ogres", kind: "groupe", origin: { livre: 22 } },
  { id: "grolls", name: "Les deux grolls", kind: "groupe", origin: { livre: 53 } },
  { id: "tempete", name: "La tempête", kind: "epreuve", origin: { livre: 7 } },
  { id: "incendie", name: "L'incendie", kind: "epreuve", origin: { invente: "Épreuve de jeu : l'atelier en feu du vieux maître de Faustine. Absent du livre." } },
];
