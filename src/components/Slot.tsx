import React from "react";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color, size as sizes } from "../theme";
import { AppText } from "./AppText";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";

/**
 * `empty` : libre, rien en cours. `filled` : occupé (les enfants sont le jeton posé).
 * `active` : un élément acceptable est en cours de glissement. `over` : il survole l'emplacement.
 * `locked` : pas encore débloqué.
 */
export type SlotState = "empty" | "filled" | "active" | "over" | "locked";

export interface SlotProps {
  /** Diamètre du cercle en dp (défaut : 64). L'emplacement occupe `size` + 16 dp (place du halo). */
  size?: number;
  state: SlotState;
  /** Nature de l'emplacement (« Héros », « Bataillon », « Objet ») : écrite dessous, et lue avec l'état. */
  label: string;
  /** Pictogramme discret d'un emplacement libre (défaut : `plus`). */
  icon?: IconName;
  /** Cacher le libellé écrit (il reste lu par le lecteur d'écran). Défaut : faux. */
  hideLabel?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Le jeton posé (`Token`, lui-même dans un `Draggable` ou un bouton). */
  children?: ReactNode;
}

/** Marge autour du cercle, réservée au halo : l'emplacement ne bouge pas quand il s'allume. */
const HALO = 8;

const STATE_WORD: Record<SlotState, string> = {
  empty: "emplacement libre",
  filled: "emplacement occupé",
  active: "emplacement libre, peut recevoir l'élément",
  over: "emplacement survolé",
  locked: "emplacement verrouillé",
};

/**
 * Emplacement rond d'une mission. Présentation seule : à poser dans une `DropZone` qui lui
 * donne son état, par exemple `state={over ? "over" : active ? "active" : token ? "filled" : "empty"}`.
 * Vide : cercle pointillé. `active` : surbrillance laiton. `over` : halo plein.
 */
export function Slot({
  size = sizes.slot,
  state,
  label,
  icon = "plus",
  hideLabel = false,
  style,
  children,
}: SlotProps): React.JSX.Element {
  const box = size + 2 * HALO;
  const hasToken = children !== undefined && children !== null && children !== false;
  const lit = state === "active" || state === "over";
  return (
    <View
      // Occupé : c'est le jeton (un bouton) qui est lu. Sinon l'emplacement se décrit lui-même.
      accessible={!hasToken}
      accessibilityLabel={hasToken ? undefined : `${label}, ${STATE_WORD[state]}`}
      style={[styles.root, { width: Math.max(box, sizes.touch) }, style]}
    >
      <View style={{ width: box, height: box }}>
        {state === "over" && <View style={[styles.halo, { width: box, height: box, borderRadius: box / 2 }]} />}
        <View
          style={[
            styles.ring,
            { left: HALO, top: HALO, width: size, height: size, borderRadius: size / 2 },
            state === "empty" && styles.empty,
            state === "filled" && styles.filled,
            state === "active" && styles.active,
            state === "over" && styles.over,
            state === "locked" && styles.locked,
          ]}
        >
          {hasToken ? (
            <View style={lit && styles.underLit}>{children}</View>
          ) : state === "locked" ? (
            <Icon name="lock" size={sizes.icon} color={color.disabled} />
          ) : (
            <Icon name={icon} size={sizes.icon} color={lit ? color.brass300 : color.parch300} />
          )}
        </View>
      </View>
      {!hideLabel && (
        <AppText
          variant="small"
          align="center"
          numberOfLines={2}
          color={state === "locked" ? color.disabled : lit ? color.brass300 : color.parch300}
          style={styles.label}
        >
          {label}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: "center" },
  halo: { position: "absolute", backgroundColor: color.brass500, opacity: 0.32 },
  ring: { position: "absolute", alignItems: "center", justifyContent: "center", borderWidth: border.thick },
  // Fond translucide : posé sur un décor, l'emplacement laisse deviner la scène.
  empty: { borderStyle: "dashed", borderColor: color.parch300, backgroundColor: color.scrim },
  filled: { borderWidth: border.thin, borderColor: color.ink600, backgroundColor: color.ink900 },
  active: { borderStyle: "dashed", borderColor: color.brass500, backgroundColor: color.tintBrass },
  over: { borderStyle: "solid", borderColor: color.brass300, backgroundColor: color.tintBrass },
  locked: { borderStyle: "dashed", borderColor: color.disabled, backgroundColor: color.scrim },
  // Jeton déjà posé, pendant qu'un autre peut le remplacer : il s'efface un peu.
  underLit: { opacity: 0.55 },
  label: { includeFontPadding: false },
});
