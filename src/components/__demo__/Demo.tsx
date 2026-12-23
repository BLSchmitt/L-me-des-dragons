// Écran de démonstration des briques visuelles : décor, emplacements, glisser-déposer, effets de lancement.
// Autonome : données en dur, aucun import du jeu. Il n'est branché nulle part ; pour le voir,
// le rendre temporairement à la place de l'application (`export default Demo` depuis App.tsx).
import React, { useCallback, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { color, heroColor, size, space } from "../../theme";
import { AppText } from "../AppText";
import { Button } from "../Button";
import { DragBoard, Draggable, DropZone, useDragActive } from "../DragBoard";
import { HpBar } from "../HpBar";
import type { EmblemName } from "../Icon";
import { LAUNCH_FX_KINDS, LaunchFx } from "../LaunchFx";
import type { LaunchFxKind } from "../LaunchFx";
import { SCENE_NAMES, SceneBanner } from "../SceneBanner";
import type { SceneName } from "../SceneBanner";
import { Slot } from "../Slot";
import { TextButton } from "../TextButton";
import { Token } from "../Token";

type DemoKind = "heros" | "renfort";

interface DemoToken {
  id: string;
  name: string;
  kind: DemoKind;
  emblem: EmblemName;
  tone: string;
  hp: number;
  hpMax: number;
  badge?: string;
}

const TOKENS: readonly DemoToken[] = [
  { id: "pierre", name: "Pierre", kind: "heros", emblem: "pierre", tone: heroColor.pierre.accent, hp: 34, hpMax: 40 },
  { id: "chamane", name: "La Chamane", kind: "heros", emblem: "chamane", tone: heroColor.chamane.accent, hp: 12, hpMax: 30 },
  { id: "prince", name: "Le Prince", kind: "heros", emblem: "prince", tone: heroColor.prince.accent, hp: 6, hpMax: 36 },
  { id: "archers", name: "Archers", kind: "renfort", emblem: "archers", tone: color.verd300, hp: 18, hpMax: 24, badge: "N2" },
  { id: "fantassins", name: "Fantassins", kind: "renfort", emblem: "fantassins", tone: color.copper300, hp: 9, hpMax: 30, badge: "N1" },
  { id: "mages", name: "Mages", kind: "renfort", emblem: "mages", tone: color.brass300, hp: 20, hpMax: 20, badge: "N1" },
  { id: "parchemin", name: "Parchemin", kind: "renfort", emblem: "parchemin", tone: color.parch300, hp: 1, hpMax: 1, badge: "×3" },
  { id: "huile", name: "Huile", kind: "renfort", emblem: "huile", tone: color.rust300, hp: 1, hpMax: 1, badge: "×1" },
  { id: "bandages", name: "Bandages", kind: "renfort", emblem: "bandages", tone: color.verd500, hp: 1, hpMax: 1, badge: "×2" },
];

interface DemoSlot {
  id: string;
  label: string;
  takes: DemoKind;
}

const SLOTS: readonly DemoSlot[] = [
  { id: "s1", label: "Héros", takes: "heros" },
  { id: "s2", label: "Héros", takes: "heros" },
  { id: "s3", label: "Renfort", takes: "renfort" },
];

const SCENE_TITLE: Record<SceneName, string> = {
  ravin: "Le camp du ravin",
  sable: "Les golems des dunes",
  ruines: "Le troll des ruines",
  ville: "Les toits de la ville",
  clairiere: "Le cercle de la clairière",
  oasis: "Les ogres de l'oasis",
};

const FX_LABEL: Record<LaunchFxKind, string> = { pluie: "Pluie", foudre: "Foudre", lame: "Lame", neutre: "Fondu" };

function tokenOf(payload: unknown): DemoToken | undefined {
  return TOKENS.find((token) => token.id === payload);
}

/** Écran de démonstration : enveloppé de son propre `DragBoard`. */
export function Demo(): React.JSX.Element {
  const [fx, setFx] = useState<LaunchFxKind | null>(null);
  return (
    <DragBoard style={styles.board}>
      <DemoBody onLaunch={setFx} />
      {fx !== null && <LaunchFx key={fx} kind={fx} onDone={() => setFx(null)} />}
    </DragBoard>
  );
}

function DemoBody({ onLaunch }: { onLaunch: (kind: LaunchFxKind) => void }): React.JSX.Element {
  const dragActive = useDragActive();
  const [sceneIndex, setSceneIndex] = useState(0);
  /** Jeton posé dans chaque emplacement (identifiant du jeton, ou rien). */
  const [placed, setPlaced] = useState<Record<string, string | undefined>>({});
  const scene = SCENE_NAMES[sceneIndex % SCENE_NAMES.length];

  const place = useCallback((slotId: string, tokenId: string): void => {
    setPlaced((current) => {
      const next: Record<string, string | undefined> = {};
      for (const slot of SLOTS) next[slot.id] = current[slot.id] === tokenId ? undefined : current[slot.id];
      next[slotId] = tokenId;
      return next;
    });
  }, []);

  const remove = useCallback((slotId: string): void => {
    setPlaced((current) => ({ ...current, [slotId]: undefined }));
  }, []);

  /** Repli sans glisser : un appui pose le jeton dans le premier emplacement libre qui l'accepte. */
  const placeFirstFree = (token: DemoToken): void => {
    const free = SLOTS.find((slot) => slot.takes === token.kind && placed[slot.id] === undefined);
    if (free !== undefined) place(free.id, token.id);
  };

  const placedIds = SLOTS.map((slot) => placed[slot.id]);
  const reserve = TOKENS.filter((token) => !placedIds.includes(token.id));

  return (
    <View style={styles.screen}>
      <SceneBanner scene={scene} accessibilityLabel={`Décor : ${SCENE_TITLE[scene]}`}>
        <AppText variant="overline" color={color.brass300}>
          Mission
        </AppText>
        <AppText variant="h1">{SCENE_TITLE[scene]}</AppText>
      </SceneBanner>

      <View style={styles.body}>
        <TextButton label="Décor suivant" onPress={() => setSceneIndex((index) => index + 1)} />

        <AppText variant="section" color={color.parch300}>
          Équipe
        </AppText>
        <View style={styles.slots}>
          {SLOTS.map((slot) => {
            const token = tokenOf(placed[slot.id]);
            return (
              <DropZone
                key={slot.id}
                id={slot.id}
                accepts={(payload) => tokenOf(payload)?.kind === slot.takes}
                onDrop={(payload) => {
                  const dropped = tokenOf(payload);
                  if (dropped !== undefined) place(slot.id, dropped.id);
                }}
                style={styles.slot}
              >
                {({ active, over }) => (
                  <>
                    <Slot
                      label={token?.name ?? slot.label}
                      state={over ? "over" : active ? "active" : token !== undefined ? "filled" : "empty"}
                    >
                      {token !== undefined && (
                        <Draggable
                          id={`pose-${token.id}`}
                          payload={token.id}
                          scrollAxis="none"
                          onTap={() => remove(slot.id)}
                          accessibilityLabel={`${token.name}, dans l'équipe`}
                          accessibilityHint="Appuyer pour retirer"
                        >
                          {({ dragging }) => (
                            <Token emblem={token.emblem} tone={token.tone} badge={token.badge} lifted={dragging} />
                          )}
                        </Draggable>
                      )}
                    </Slot>
                    {token !== undefined && token.hpMax > 1 && (
                      <HpBar value={token.hp} max={token.hpMax} showValue style={styles.hp} />
                    )}
                  </>
                )}
              </DropZone>
            );
          })}
        </View>

        <AppText variant="section" color={color.parch300}>
          Réserve
        </AppText>
        <ScrollView
          horizontal
          scrollEnabled={!dragActive}
          showsHorizontalScrollIndicator={false}
          style={styles.reserve}
          contentContainerStyle={styles.reserveContent}
        >
          {reserve.map((token) => (
            <Draggable
              key={token.id}
              id={`reserve-${token.id}`}
              payload={token.id}
              scrollAxis="horizontal"
              onTap={() => placeFirstFree(token)}
              accessibilityLabel={`${token.name}, en réserve`}
              accessibilityHint="Appuyer pour poser dans un emplacement libre, ou glisser vers un emplacement"
              style={styles.reserveItem}
            >
              {({ dragging }) => (
                <View style={styles.reserveToken}>
                  <Token emblem={token.emblem} tone={token.tone} badge={token.badge} lifted={dragging} />
                  <AppText variant="small" color={color.parch300} align="center" numberOfLines={1}>
                    {token.name}
                  </AppText>
                </View>
              )}
            </Draggable>
          ))}
        </ScrollView>

        <AppText variant="section" color={color.parch300}>
          Effets de lancement
        </AppText>
        <View style={styles.fxGrid}>
          {LAUNCH_FX_KINDS.map((kind) => (
            <Button
              key={kind}
              label={FX_LABEL[kind]}
              variant="secondary"
              fullWidth={false}
              onPress={() => onLaunch(kind)}
              style={styles.fxButton}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  board: { flex: 1, backgroundColor: color.ink900 },
  screen: { flex: 1, width: "100%", maxWidth: size.contentMaxWidth, alignSelf: "center" },
  body: { paddingHorizontal: size.screenMargin, paddingTop: space.s8, gap: space.s12 },
  slots: { flexDirection: "row", justifyContent: "space-around", alignItems: "flex-start" },
  slot: { alignItems: "center", width: 104 },
  hp: { marginTop: space.s4 },
  reserve: { flexGrow: 0, marginHorizontal: -size.screenMargin },
  reserveContent: { paddingHorizontal: size.screenMargin, paddingVertical: space.s12, gap: space.s12 },
  reserveItem: { minWidth: 72 },
  reserveToken: { alignItems: "center", gap: space.s8, minWidth: 72, minHeight: size.touch },
  fxGrid: { flexDirection: "row", flexWrap: "wrap", gap: space.s8 },
  fxButton: { flexGrow: 1, flexBasis: "40%" },
});

export default Demo;
