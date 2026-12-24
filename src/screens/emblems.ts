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
  // bataillons
  archers_chasseurs: "archers",
  fantassins: "fantassins",
  mages: "mages",
  // consommables
  parchemin_raccourci: "parchemin",
  huile_affutage: "huile",
  bandages: "bandages",
};

/** Emblème d'un identifiant du contenu, ou `fallback` s'il n'en a pas. */
export function emblemForId(id: string, fallback: EmblemName): EmblemName {
  return lookup(EMBLEMS, id) ?? fallback;
}
