// Onglet Camp : ce que l'or commun achète. Bataillons (recruter, agrandir la limite, fusionner),
// consommables, et l'inventaire commun en lecture. Les prix, les refus et l'aperçu d'une fusion viennent
// du moteur ; leurs phrases de ./campView.
import React, { useState } from "react";
import type { Ref } from "react";
import { StyleSheet, View } from "react-native";

import {
  AppHeader,
  AppText,
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  HpBar,
  Icon,
  ScreenFrame,
  SectionHeader,
  TextButton,
  Token,
} from "../components";
import type { ScreenScrollRef } from "../components";
import { content } from "../data";
import type { ConsumableId, TroopTypeId } from "../game/engine";
import { useNavActions, useToast } from "../nav";
import { buyConsumable, mergeTroops, recruitTroop, upgradeTroopCap, useGame } from "../state/store";
import { border, color, size, space } from "../theme";
import {
  MERGE_ERROR_TEXT,
  boughtToast,
  buyErrorText,
  campItemRows,
  capUpgradeErrorText,
  consumableRows,
  mergePreviewView,
  mergeStep,
  mergedToast,
  recruitErrorText,
  recruitedToast,
  troopGroups,
  upgradedToast,
  validDraft,
} from "./campView";
import type { CampItemRow, ConsumableRow, MergeDraft, MergePreviewView, MergeStep, PaidAction, TroopRow } from "./campView";
import { countLabel, piecesLabel, spokenGold } from "./shared";
import { emblemOf } from "./teamView";

// ---------- Une action payante ----------

interface PaidRowProps {
  verb: string;
  /** Ce qui est acheté, pour le lecteur d'écran : « un bataillon Archers-chasseurs ». */
  spokenObject: string;
  action: PaidAction;
  onPress: () => void;
}

/** « 10 archers · Puissance 5 » à gauche, « Recruter · 15 » à droite ; la raison écrite si c'est impossible. */
function PaidRow({ verb, spokenObject, action, onPress }: PaidRowProps): React.JSX.Element {
  const { price, gain, reason } = action;
  if (price === null) {
    return (
      <View style={[styles.paidRow, styles.divider]}>
        <AppText variant="caption" color={color.parch500} style={styles.flex}>
          {reason ?? gain}
        </AppText>
      </View>
    );
  }
  return (
    <View style={[styles.paidRow, styles.divider]}>
      <View style={styles.flex}>
        <AppText variant="caption" color={color.parch300}>
          {gain}
        </AppText>
        {reason !== null && (
          <AppText variant="caption" color={color.rust300}>
            {reason}
          </AppText>
        )}
      </View>
      <Button
        label={`${verb} · ${price}`}
        icon="coin"
        variant="secondary"
        fullWidth={false}
        disabled={reason !== null}
        onPress={onPress}
        accessibilityLabel={`${verb} ${spokenObject}, ${spokenGold(price)}`}
        accessibilityHint={reason ?? undefined}
        style={styles.paidButton}
      />
    </View>
  );
}

// ---------- Bataillons ----------

interface MergeHandlers {
  onStart: (troopId: string) => void;
  onTarget: (troopId: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}

/** L'action de fusion d'une ligne : premier appui, second appui, ou la raison d'un refus. */
function MergeAction({ row, step, merge }: { row: TroopRow; step: MergeStep; merge: MergeHandlers }): React.JSX.Element | null {
  switch (step.step) {
    case "none":
      return null;
    case "start":
      return (
        <TextButton label="Fusionner" onPress={() => merge.onStart(row.id)} accessibilityLabel={`Fusionner ${row.title}`} />
      );
    case "source":
      return (
        <TextButton
          label="Annuler"
          tone="neutral"
          onPress={merge.onCancel}
          accessibilityLabel={`Annuler la fusion de ${row.title}`}
        />
      );
    case "target":
      return (
        <TextButton
          label="Avec lui"
          onPress={() => merge.onTarget(row.id)}
          accessibilityLabel={`Fusionner avec ${row.title}`}
          accessibilityHint="Affiche l'aperçu de la fusion"
        />
      );
    case "chosen":
      return <Badge tone="brass" label="Choisi" />;
    case "refused":
      return null;
    default: {
      const unreachable: never = step;
      return unreachable;
    }
  }
}

function TroopLine({ row, step, merge }: { row: TroopRow; step: MergeStep; merge: MergeHandlers }): React.JSX.Element {
  const picked = step.step === "source" || step.step === "chosen";
  return (
    <View style={[styles.troop, styles.divider, picked && styles.troopPicked]}>
      <View style={styles.troopHead}>
        <View accessible accessibilityLabel={row.spoken} style={styles.troopName}>
          <AppText variant="bodyStrong">{row.title}</AppText>
          {row.away !== null && (
            <Badge tone="brass" variant={row.away === "De retour" ? "solid" : "soft"} label={row.away} />
          )}
        </View>
        <MergeAction row={row} step={step} merge={merge} />
      </View>
      <HpBar value={row.count} max={row.size} showValue accessibilityLabel="Effectif" />
      <AppText variant="caption" color={color.parch300} style={styles.tabular}>
        {row.stats}
      </AppText>
      {step.step === "source" && (
        <AppText variant="caption" color={color.brass300}>
          Choisis le bataillon qui le rejoint.
        </AppText>
      )}
      {step.step === "refused" && (
        <AppText variant="caption" color={color.rust300}>
          {step.reason}
        </AppText>
      )}
    </View>
  );
}

/** Aperçu de la fusion et confirmation, juste sous le second bataillon choisi. */
function MergeCard({ view, merge }: { view: MergePreviewView; merge: MergeHandlers }): React.JSX.Element {
  return (
    <View style={styles.preview}>
      <View accessible accessibilityLabel={view.spoken} style={styles.previewTexts}>
        <View style={styles.previewTitle}>
          <Icon name="merge" size={20} color={color.brass300} />
          <AppText variant="bodyStrong" style={styles.flex}>
            {view.title}
          </AppText>
        </View>
        <HpBar value={view.count} max={view.size} showValue />
        <AppText variant="caption" color={color.parch300}>
          {view.stats}
        </AppText>
        {view.warning !== null && (
          <AppText variant="caption" color={color.rust300}>
            {view.warning}
          </AppText>
        )}
      </View>
      <Button label="Confirmer la fusion" onPress={merge.onConfirm} />
      <Button label="Annuler" variant="ghost" onPress={merge.onCancel} accessibilityLabel="Annuler la fusion" />
    </View>
  );
}

// ---------- Consommables et inventaire ----------

function ConsumableCard({ row, onBuy }: { row: ConsumableRow; onBuy: (id: ConsumableId) => void }): React.JSX.Element {
  return (
    <Card style={styles.card}>
      <View
        accessible
        accessibilityLabel={`${row.name}. ${row.description} ${row.effect}. ${row.stockLabel}.`}
        style={styles.head}
      >
        <Token
          emblem={emblemOf({ family: "consumable", id: row.id })}
          tone={color.verd300}
          size={TOKEN}
          dimmed={row.stock === 0}
          badge={row.stock > 0 ? `×${row.stock}` : undefined}
        />
        <View style={styles.flex}>
          <AppText variant="h3">{row.name}</AppText>
          <AppText variant="caption" color={color.verd300}>
            {row.effect}
          </AppText>
          <AppText variant="caption" color={color.parch300}>
            {row.description}
          </AppText>
        </View>
      </View>
      <PaidRow
        verb="Acheter"
        spokenObject={row.name}
        action={{ price: row.price, gain: row.stockLabel, reason: row.reason }}
        onPress={() => onBuy(row.id)}
      />
    </Card>
  );
}

function ItemLine({ row, first }: { row: CampItemRow; first: boolean }): React.JSX.Element {
  return (
    <View accessible accessibilityLabel={row.spoken} style={[styles.itemRow, !first && styles.divider]}>
      <Icon name={row.slot} size={20} color={color.parch300} />
      <View style={styles.flex}>
        <AppText variant="bodyStrong">{row.name}</AppText>
        <AppText variant="caption" color={color.parch300}>
          {row.detail}
        </AppText>
        <AppText variant="caption" color={row.isFree ? color.verd300 : color.parch300}>
          {row.whereabouts}
        </AppText>
        {row.reserved !== null && (
          <AppText variant="caption" color={color.copper300}>
            {row.reserved}
          </AppText>
        )}
      </View>
    </View>
  );
}

// ---------- Écran ----------

export interface CampScreenProps {
  /** Accès au défilement (l'application le remonte quand l'onglet actif est rechoisi). */
  scrollRef?: Ref<ScreenScrollRef>;
}

export function CampScreen({ scrollRef }: CampScreenProps): React.JSX.Element {
  const game = useGame();
  const toast = useToast();
  const { selectTab } = useNavActions();
  const [savedDraft, setDraft] = useState<MergeDraft | null>(null);
  // Un bataillon a pu partir ou disparaître depuis l'appui : le brouillon est revérifié à chaque rendu.
  const draft = validDraft(content, game, savedDraft);

  const groups = troopGroups(content, game);
  const consumables = consumableRows(content, game);
  const items = campItemRows(content, game);

  const recruit = (typeId: TroopTypeId): void => {
    const outcome = recruitTroop(typeId);
    toast.show(outcome.ok ? recruitedToast(content, outcome.troop) : recruitErrorText(content, game, typeId, outcome.error));
  };
  const upgrade = (typeId: TroopTypeId): void => {
    const outcome = upgradeTroopCap(typeId);
    toast.show(
      outcome.ok ? upgradedToast(content, typeId, outcome.cap) : capUpgradeErrorText(content, game, typeId, outcome.error),
    );
  };
  const buy = (consumableId: ConsumableId): void => {
    const outcome = buyConsumable(consumableId);
    toast.show(
      outcome.ok ? boughtToast(content, consumableId, outcome.count) : buyErrorText(content, game, consumableId, outcome.error),
    );
  };
  const merge: MergeHandlers = {
    onStart: (troopId) => setDraft({ aId: troopId, bId: null }),
    onTarget: (troopId) => {
      if (draft !== null) setDraft({ aId: draft.aId, bId: troopId });
    },
    onCancel: () => setDraft(null),
    onConfirm: () => {
      if (draft === null || draft.bId === null) return;
      const outcome = mergeTroops(draft.aId, draft.bId);
      setDraft(null);
      toast.show(outcome.ok ? mergedToast(content, outcome.troop) : MERGE_ERROR_TEXT[outcome.error]);
    },
  };
  const preview = draft !== null && draft.bId !== null ? mergePreviewView(content, game, draft.aId, draft.bId) : null;

  return (
    <ScreenFrame
      scrollRef={scrollRef}
      bottomInset={false}
      header={
        <AppHeader
          large
          title="Camp"
          subtitle="Dépense ton or, prépare tes troupes"
          right={
            <Chip
              icon="coin"
              iconColor={color.brass300}
              color={color.parch100}
              label={String(game.gold)}
              accessibilityLabel={`Or commun\u00A0: ${piecesLabel(game.gold)}`}
              style={styles.gold}
            />
          }
        />
      }
    >
      <SectionHeader
        title="Bataillons"
        count={countLabel(game.troops.length, content.rules.maxTroopsTotal)}
        accessibilityLabel={`Bataillons, ${game.troops.length} sur ${content.rules.maxTroopsTotal}`}
        style={styles.firstSection}
      />
      {game.troops.length === 0 && (
        <EmptyState
          icon="troop"
          title="Le camp est vide"
          text={"Recrute un bataillon\u00A0: il accompagne tes héros, gagne de l'expérience et renforce l'équipe."}
        />
      )}
      <View style={styles.blocks}>
        {groups.map((group) => (
          <Card key={group.typeId} style={styles.card}>
            <View style={styles.head}>
              <Token emblem={emblemOf({ family: "troop", id: group.typeId })} tone={color.copper300} size={TOKEN} />
              <View style={styles.flex}>
                <View accessible accessibilityRole="header" accessibilityLabel={group.spokenHeading} style={styles.groupTitle}>
                  <AppText variant="h3" style={styles.flex}>
                    {group.name}
                  </AppText>
                  <AppText variant="bodyStrong" color={color.brass300} style={styles.tabular}>
                    {group.counter}
                  </AppText>
                </View>
                {group.abilities.map((ability) => (
                  <View
                    key={ability.id}
                    accessible
                    accessibilityLabel={`${ability.name}. ${ability.description} ${ability.effect}.`}
                  >
                    <AppText variant="caption" color={color.parch300}>
                      {ability.name}
                    </AppText>
                    <AppText variant="caption" color={color.verd300}>
                      {ability.effect}
                    </AppText>
                  </View>
                ))}
              </View>
            </View>
            {group.troops.map((row) => (
              <React.Fragment key={row.id}>
                <TroopLine row={row} step={mergeStep(content, game, draft, row.id)} merge={merge} />
                {preview !== null && draft?.bId === row.id && <MergeCard view={preview} merge={merge} />}
              </React.Fragment>
            ))}
            <PaidRow
              verb="Recruter"
              spokenObject={`un bataillon, ${group.name}`}
              action={group.recruit}
              onPress={() => recruit(group.typeId)}
            />
            <PaidRow
              verb="Agrandir"
              spokenObject={`la limite, ${group.name}`}
              action={group.upgrade}
              onPress={() => upgrade(group.typeId)}
            />
          </Card>
        ))}
      </View>

      <SectionHeader title="Consommables" />
      <AppText variant="caption" color={color.parch300} style={styles.legend}>
        {"À joindre à une mission. Ils sont consommés au départ, même si la mission échoue."}
      </AppText>
      <View style={styles.blocks}>
        {consumables.map((row) => (
          <ConsumableCard key={row.id} row={row} onBuy={buy} />
        ))}
      </View>

      <SectionHeader title="Inventaire commun" actionLabel="Équiper" onAction={() => selectTab("heroes")} />
      {items.length === 0 ? (
        <EmptyState icon="trinket" title="Aucun objet" text="Réussis des missions pour trouver de l'équipement." />
      ) : (
        <Card style={styles.itemList}>
          {items.map((row, index) => (
            <ItemLine key={row.id} row={row} first={index === 0} />
          ))}
        </Card>
      )}
    </ScreenFrame>
  );
}

const TOKEN = 48;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabular: { fontVariant: ["tabular-nums"] },
  gold: { marginRight: space.s12 },
  firstSection: { marginTop: space.s8 },
  blocks: { gap: space.s12 },
  card: { padding: space.s12 },
  legend: { marginBottom: space.s12 },
  head: { flexDirection: "row", gap: space.s12, paddingBottom: space.s12 },
  groupTitle: { flexDirection: "row", alignItems: "baseline", gap: space.s8 },
  divider: { borderTopWidth: border.thin, borderTopColor: color.ink600 },
  paidRow: { minHeight: size.touch, flexDirection: "row", alignItems: "center", gap: space.s12, paddingVertical: space.s8 },
  paidButton: { alignSelf: "center", flexShrink: 0, paddingHorizontal: space.s12 },
  troop: { paddingVertical: space.s8, gap: space.s4 },
  troopPicked: { backgroundColor: color.tintBrass, marginHorizontal: -space.s12, paddingHorizontal: space.s12 },
  troopHead: { minHeight: size.touch, flexDirection: "row", alignItems: "center", gap: space.s8 },
  troopName: { flex: 1, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space.s8 },
  preview: {
    marginHorizontal: -space.s12,
    padding: space.s12,
    gap: space.s8,
    backgroundColor: color.tintBrass,
    borderTopWidth: border.thin,
    borderTopColor: color.brass500,
  },
  previewTexts: { gap: space.s4 },
  previewTitle: { flexDirection: "row", alignItems: "center", gap: space.s8 },
  itemList: { paddingHorizontal: space.s12, paddingVertical: space.s4 },
  itemRow: { minHeight: size.listRow, flexDirection: "row", alignItems: "center", gap: space.s12, paddingVertical: space.s8 },
});
