// Ce que les écrans montrent des quatre caractéristiques : nom, icône, couleur, valeurs prêtes à dessiner.
import { GameContent, GameState, HeroId, STATS, Stat, Stats, bestStat, heroStats } from "../game";

export interface StatLook {
  label: string;
  icon: "stat_force" | "stat_agilite" | "stat_magie" | "stat_meneur";
  color: string;
}

export const STAT_LOOK: Record<Stat, StatLook> = {
  force: { label: "Force", icon: "stat_force", color: "#E0764F" },
  agilite: { label: "Agilité", icon: "stat_agilite", color: "#7FBF6A" },
  magie: { label: "Magie", icon: "stat_magie", color: "#8FA8F0" },
  meneur: { label: "Meneur", icon: "stat_meneur", color: "#E3B95B" },
};

export interface StatRowView extends StatLook {
  stat: Stat;
  total: number;
  /** Part venant de l'équipement (déjà comprise dans `total`). */
  equipment: number;
  /** Meilleure caractéristique du héros. */
  best: boolean;
}

/** Les quatre caractéristiques d'un héros de l'équipe, dans l'ordre fixe. */
export function statRows(content: GameContent, state: GameState, heroId: HeroId): StatRowView[] {
  const { total, equipment } = heroStats(content, state, heroId);
  const best = bestStat(total);
  return STATS.map((stat) => ({ ...STAT_LOOK[stat], stat, total: total[stat], equipment: equipment[stat], best: stat === best }));
}

/** Points d'un objet ou d'un don, du plus fort au plus faible : [{ stat, amount }]. */
export function statGains(stats: Partial<Stats> | undefined): { stat: Stat; amount: number }[] {
  return STATS.map((stat) => ({ stat, amount: stats?.[stat] ?? 0 }))
    .filter((gain) => gain.amount !== 0)
    .sort((a, b) => b.amount - a.amount);
}
