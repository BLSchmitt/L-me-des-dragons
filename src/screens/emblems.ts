// Emblème de chaque héros, bataillon et consommable (images de `assets/emblems/`).
// Type seul depuis `Icon` : ce fichier se charge sous node, sans React Native.
import type { EmblemName } from "../components/Icon";
import { lookup } from "../game/lookup";

export const EMBLEMS: Readonly<Record<string, EmblemName>> = {
  // héros et compagnons
  pierre: "pierre",
  chamane: "chamane",
  prince: "prince",
  mercenaire: "mercenaire",
  eclaireuse: "eclaireuse",
  apprentie: "apprentie",
  gnoll: "gnoll",
  champion_nuit: "champion_nuit",
  // vétérans : l'emblème de leur bataillon
  veteran_porte_etendard: "fantassins",
  veteran_bouclier: "fantassins",
  veteran_oeil_de_faucon: "archers",
  veteran_braconnier: "archers",
  veteran_horlogere: "mages",
  veteran_brumes: "mages",
  // bataillons
  archers_chasseurs: "archers",
  fantassins: "fantassins",
  mages: "mages",
  // consommables
  parchemin_raccourci: "parchemin",
  huile_affutage: "huile",
  bandages: "bandages",
  potion_soin: "potion",
  grande_potion_soin: "grande_potion",
  potion_robustesse: "robustesse",
};

/** Emblème d'un identifiant du contenu, ou `fallback` s'il n'en a pas. */
export function emblemForId(id: string, fallback: EmblemName): EmblemName {
  return lookup(EMBLEMS, id) ?? fallback;
}
