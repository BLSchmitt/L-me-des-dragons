import React from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { border, color } from "../theme";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";
import { Loop } from "./Loop";

/** Un cran : un serment. `sworn` : prononcé. `pending` : il attend, le cran brille. `ahead` : plus tard. */
export interface PathCran {
  id: string;
  state: "sworn" | "pending" | "ahead";
  /** Icône et couleur de la voie choisie (serment prononcé). */
  icon?: IconName;
  tone?: string;
  /** Il compte pour la voie qui domine : plein. Sinon, seulement cerclé. */
  strong?: boolean;
}

export interface PathMarkProps {
  crans: readonly PathCran[];
  /** Diamètre d'un cran (défaut : 32). */
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/** Marque de voie : les serments d'un héros, en ronds sur un fil. Décorative : c'est le bouton autour qui parle. */
export function PathMark({ crans, size = 32, style }: PathMarkProps): React.JSX.Element {
  const box = { width: size, height: size, borderRadius: size / 2 };
  const halo = size + 12;
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.row, style]}>
      {crans.map((cran, index) => {
        const tone = cran.tone ?? color.brass300;
        return (
          <React.Fragment key={cran.id}>
            {index > 0 && <View style={[styles.wire, cran.state === "sworn" && styles.wireLit]} />}
            <View style={box}>
              {cran.state === "pending" && (
                <Loop kind="glow" style={{ position: "absolute", left: -6, top: -6 }}>
                  <View style={[styles.halo, { width: halo, height: halo, borderRadius: halo / 2 }]} />
                </Loop>
              )}
              <View
                style={[
                  styles.disc,
                  box,
                  cran.state === "ahead" && styles.ahead,
                  cran.state === "pending" && styles.pending,
                  cran.state === "sworn" && { borderColor: tone, backgroundColor: cran.strong ? tone : color.ink900 },
                ]}
              >
                {cran.state === "sworn" && cran.icon !== undefined && <Icon name={cran.icon} size={Math.round(size * 0.58)} color={cran.strong ? color.ink900 : tone} />}
                {cran.state === "pending" && <Icon name="xp" size={Math.round(size * 0.58)} color={color.ink900} />}
              </View>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  wire: { width: 10, height: border.thick, backgroundColor: color.ink600 },
  wireLit: { backgroundColor: color.brass500 },
  disc: { alignItems: "center", justifyContent: "center", borderWidth: border.thick, backgroundColor: color.ink900 },
  ahead: { borderStyle: "dashed", borderColor: color.ink600 },
  pending: { borderColor: color.brass300, backgroundColor: color.brass500 },
  halo: { backgroundColor: color.brass300, opacity: 0.45 },
});
