import React from "react";
import { Image, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { useArt } from "../art/art";
import type { HealthBand, PackId } from "../art/catalog";
import { heroPalette } from "../theme";
import { FRAME_HOLE, Portrait, PortraitFrame } from "./Portrait";

export interface HeroCutoutProps {
  heroId: string;
  /** Apparence (défaut : « base »). */
  skin?: string;
  /** Diamètre du cadre en dp (défaut : 152). La silhouette dépasse au-dessus, d'un huitième de plus. */
  size?: number;
  /** Bande de points de vie : elle choisit le cadre (défaut : `intact`). */
  health?: HealthBand;
  /** Niveau : cadre orné à partir de 4 (défaut : 1). */
  level?: number;
  /** Nom lu par le lecteur d'écran. Absent : décoratif. */
  name?: string;
  /** Force un paquet d'illustrations (galerie). */
  pack?: PackId;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Ce qui dépasse au-dessus du cadre, en fraction du diamètre. Le composant mesure `size` × `size × (1 + CUTOUT_RISE)`. */
export const CUTOUT_RISE = 0.125;
/** Côté de l'image détourée, en fraction du diamètre : la tête, le marteau, l'étendard passent l'anneau. */
const FIGURE = 1.45;
/** L'image descend un peu sous le cadre. */
const DROP = 0.135;

/**
 * Héros qui « sort du cadre » : le bas de la silhouette est découpé par le rond et passe derrière l'anneau ;
 * le haut passe devant et dépasse, y compris un peu hors du composant. La découpe est déjà dans l'image
 * (`outOfFrame`, scripts/render_art.mjs). Sans image détourée : le portrait rond ordinaire, à la même place.
 */
export function HeroCutout({ heroId, skin, size = 152, health = "intact", level = 1, name, pack, style, testID }: HeroCutoutProps): React.JSX.Element {
  const source = useArt(pack).cutout(heroId, skin);
  const rise = Math.round(size * CUTOUT_RISE);
  const spoken = name !== undefined;
  const hole = Math.round(size * FRAME_HOLE) + 1;
  const figure = Math.round(size * FIGURE);
  const palette = heroPalette(heroId);
  const frame = <PortraitFrame size={size} health={health} level={level} pack={pack} />;
  return (
    <View
      accessible={spoken}
      accessibilityRole={spoken ? "image" : undefined}
      accessibilityLabel={name}
      importantForAccessibility={spoken ? "yes" : "no-hide-descendants"}
      testID={testID}
      style={[{ width: size, height: size + rise }, style]}
    >
      {source === null ? (
        <Portrait heroId={heroId} initial={name} skin={skin} size={size} health={health} level={level} pack={pack} style={{ marginTop: rise }} />
      ) : (
        <>
          <View style={[styles.layer, { top: rise, width: size, height: size }]}>
            <View style={[styles.hole, { left: (size - hole) / 2, top: (size - hole) / 2, width: hole, height: hole, borderRadius: hole / 2, backgroundColor: palette.tint }]}>
              <View style={[styles.glow, { width: hole * 0.78, height: hole * 0.78, borderRadius: hole, backgroundColor: palette.accent }]} />
            </View>
            {frame}
          </View>
          <Image
            source={source}
            resizeMode="contain"
            fadeDuration={0}
            accessible={false}
            style={{ position: "absolute", left: (size - figure) / 2, bottom: -Math.round(size * DROP), width: figure, height: figure }}
          />
          {/* La moitié basse du cadre, une seconde fois, devant la silhouette (même image : elle n'est pas rechargée). */}
          <View style={[styles.front, { width: size, height: size / 2 }]}>
            <View style={{ position: "absolute", left: 0, bottom: 0, width: size, height: size }}>{frame}</View>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: "absolute", left: 0 },
  hole: { position: "absolute", overflow: "hidden", alignItems: "center", justifyContent: "center" },
  glow: { opacity: 0.22 },
  front: { position: "absolute", left: 0, bottom: 0, overflow: "hidden" },
});
