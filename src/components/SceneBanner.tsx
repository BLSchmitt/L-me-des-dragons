import React from "react";
import type { ReactNode } from "react";
import { Image, StyleSheet, View } from "react-native";
import type { ImageSourcePropType, StyleProp, ViewStyle } from "react-native";

import { useArt } from "../art/art";
import type { PackId } from "../art/catalog";
import { color, size as sizes, space } from "../theme";

// Décors de repli, quand le paquet d'illustrations choisi n'a pas le sien (src/art) : PNG générés par
// scripts/make_scenes.py, 960 × 540, opaques.
// require() statiques : Metro doit pouvoir les résoudre à la compilation.
const CONTRACT_SCENES = {
  ravin: require("../../assets/scenes/ravin.png"),
  sable: require("../../assets/scenes/sable.png"),
  ruines: require("../../assets/scenes/ruines.png"),
  ville: require("../../assets/scenes/ville.png"),
  clairiere: require("../../assets/scenes/clairiere.png"),
  oasis: require("../../assets/scenes/oasis.png"),
} satisfies Record<string, ImageSourcePropType>;

/** Décors ajoutés par l'histoire de Pierre (Jalon 2). */
const STORY_SCENES = {
  temple_tempete: require("../../assets/scenes/temple_tempete.png"),
  montagnes: require("../../assets/scenes/montagnes.png"),
  temple_nuit: require("../../assets/scenes/temple_nuit.png"),
} satisfies Record<string, ImageSourcePropType>;

const SCENE_SOURCES = { ...CONTRACT_SCENES, ...STORY_SCENES };

/**
 * Décor d'une mission : `ravin` (camp de pillards), `sable` (golems dans les dunes), `ruines` (troll
 * endormi), `ville` (toits la nuit, silhouettes encapuchonnées), `clairiere` (cercle de pierres),
 * `oasis` (ogres au point d'eau).
 */
export type SceneName = keyof typeof CONTRACT_SCENES;

/**
 * Décor d'un chapitre : `temple_tempete` (temple en ruine au bord de la falaise), `montagnes` (Pierre face
 * aux pics, sous la pluie), `temple_nuit` (la statue au plâtre éclaté).
 */
export type StorySceneName = keyof typeof STORY_SCENES;

/** Décors des contrats, dans l'ordre (écran de démonstration). */
export const SCENE_NAMES = Object.keys(CONTRACT_SCENES) as SceneName[];

/** Vrai pour tout décor connu, de contrat ou d'histoire. */
export function isSceneName(value: unknown): value is SceneName | StorySceneName {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(SCENE_SOURCES, value);
}

export interface SceneBannerProps {
  scene: SceneName | StorySceneName;
  /** Hauteur du bandeau en dp (défaut : 184). */
  height?: number;
  /** Force un paquet d'illustrations (galerie) ; défaut : celui des préférences. */
  pack?: PackId;
  /** Description du décor pour le lecteur d'écran ; sans elle, l'image est décorative. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Posés par-dessus, en bas du bandeau (titre de la mission, pastilles). */
  children?: ReactNode;
}

/** Bandes du voile, du haut (léger) vers le bas (dense) : un dégradé sans dépendance. */
const VEIL_BANDS = 14;
const VEIL_MAX = 0.62;
const VEIL_STEPS = Array.from({ length: VEIL_BANDS }, (_, band) => VEIL_MAX * ((band + 1) / VEIL_BANDS) ** 1.6);
/** Part du bandeau couverte par le voile. */
const VEIL_SHARE = 0.5;

/**
 * Bandeau de décor, dans le paquet d'illustrations choisi : l'image remplit le bandeau (recadrée, jamais déformée), un voile sombre
 * monte du bas pour la lisibilité, les enfants se posent dessus, alignés en bas.
 */
export function SceneBanner({
  scene,
  height = sizes.sceneBanner,
  pack,
  accessibilityLabel,
  style,
  children,
}: SceneBannerProps): React.JSX.Element {
  const described = accessibilityLabel !== undefined;
  const drawn = useArt(pack).scene(scene);
  return (
    <View style={[styles.root, { height }, style]}>
      <Image
        source={drawn ?? SCENE_SOURCES[scene]}
        resizeMode="cover"
        fadeDuration={0}
        accessible={described}
        accessibilityLabel={accessibilityLabel}
        importantForAccessibility={described ? "yes" : "no"}
        style={styles.image}
      />
      <View style={[styles.veil, { height: `${VEIL_SHARE * 100}%` }]}>
        {VEIL_STEPS.map((opacity) => (
          <View key={opacity} style={[styles.veilBand, { opacity }]} />
        ))}
      </View>
      {children !== undefined && children !== null && <View style={styles.content}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignSelf: "stretch", overflow: "hidden", backgroundColor: color.ink900, justifyContent: "flex-end" },
  image: { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" },
  veil: { position: "absolute", left: 0, right: 0, bottom: 0, pointerEvents: "none" },
  veilBand: { flex: 1, backgroundColor: color.ink900 },
  content: { paddingHorizontal: sizes.screenMargin, paddingBottom: space.s12, gap: space.s4 },
});
