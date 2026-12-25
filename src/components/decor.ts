/**
 * Les petites images de l'interface, dessinées par scripts/make_decor.mjs.
 * require() statiques : Metro doit pouvoir les résoudre à la compilation.
 */
export const DECOR = {
  /** Deux roues de montre qui s'engrènent (40 et 20 dents), à cinq bras. */
  gear: require("../../assets/decor/rouage.webp"),
  pinion: require("../../assets/decor/rouage_petit.webp"),
  cloud: require("../../assets/decor/nuage.webp"),
  shade: require("../../assets/decor/ombre.webp"),
  dragonBody: require("../../assets/decor/dragon_corps.webp"),
  dragonWing: require("../../assets/decor/dragon_aile.webp"),
  dragonFarWing: require("../../assets/decor/dragon_aile_loin.webp"),
  /** La montre à gousset, en trois calques de 288 × 336 ; le cadran est centré en (144, 192), de rayon 114. */
  watch: require("../../assets/decor/montre.webp"),
  watchMarks: require("../../assets/decor/montre_graduations.webp"),
  watchHand: require("../../assets/decor/montre_aiguille.webp"),
} satisfies Record<string, number>;
