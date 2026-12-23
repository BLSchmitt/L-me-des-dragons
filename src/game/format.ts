// Formats d'affichage : une seule source pour les durées, les décomptes et les chances.
// Pur (aucun import), testé. Les espaces entre un nombre et son unité sont insécables (U+00A0).

const NBSP = "\u00A0";

function wholeSeconds(sec: number): number {
  return Number.isFinite(sec) && sec > 0 ? Math.round(sec) : 0;
}

/**
 * Durée fixe : « 30 s », « 1 min », « 1 min 30 s », « 2 h », « 1 h 05 min ».
 * Au-delà d'une heure les secondes sont omises (arrondi à la minute). Jamais négatif.
 */
export function formatDuration(sec: number): string {
  const total = wholeSeconds(sec);
  if (total < 60) return `${total}${NBSP}s`;
  if (total < 3600) {
    const min = Math.floor(total / 60);
    const rest = total % 60;
    return rest === 0 ? `${min}${NBSP}min` : `${min}${NBSP}min${NBSP}${rest}${NBSP}s`;
  }
  const totalMin = Math.round(total / 60);
  const hours = Math.floor(totalMin / 60);
  const min = totalMin % 60;
  return min === 0 ? `${hours}${NBSP}h` : `${hours}${NBSP}h${NBSP}${min.toString().padStart(2, "0")}${NBSP}min`;
}

/**
 * Compte à rebours à partir d'un nombre de millisecondes restantes, arrondi à la seconde supérieure :
 * « 0:24 », « 1:05 », « 1:00:00 » à partir d'une heure. Jamais négatif : « 0:00 ».
 */
export function formatCountdown(msRemaining: number): string {
  const total = Number.isFinite(msRemaining) && msRemaining > 0 ? Math.ceil(msRemaining / 1000) : 0;
  const hours = Math.floor(total / 3600);
  const min = Math.floor((total % 3600) / 60);
  const sec = (total % 60).toString().padStart(2, "0");
  if (hours > 0) return `${hours}:${min.toString().padStart(2, "0")}:${sec}`;
  return `${min}:${sec}`;
}

/** Temps restant avant `endTime` : formatCountdown(endTime − now). */
export function formatRemaining(endTime: number, now: number): string {
  return formatCountdown(endTime - now);
}

/** Durée lue par un lecteur d'écran : « 24 secondes », « 1 minute 5 secondes », « 2 heures ». */
export function spokenDuration(sec: number): string {
  const total = wholeSeconds(sec);
  const unit = (n: number, word: string) => `${n}${NBSP}${word}${n > 1 ? "s" : ""}`;
  if (total < 60) return unit(total, "seconde");
  const parts: string[] = [];
  if (total < 3600) {
    parts.push(unit(Math.floor(total / 60), "minute"));
    if (total % 60 > 0) parts.push(unit(total % 60, "seconde"));
  } else {
    const totalMin = Math.round(total / 60);
    parts.push(unit(Math.floor(totalMin / 60), "heure"));
    if (totalMin % 60 > 0) parts.push(unit(totalMin % 60, "minute"));
  }
  return parts.join(" ");
}

/** Chance en pourcentage entier, de 0 à 100 (0 si la valeur est illisible). */
export function chancePercent(p: number): number {
  if (!Number.isFinite(p)) return 0;
  return Math.min(100, Math.max(0, Math.round(p * 100)));
}

/** « 83 % » (espace insécable avant le signe). */
export function formatChance(p: number): string {
  return `${chancePercent(p)}${NBSP}%`;
}

export type ChanceBand = "favorable" | "incertain" | "perilleux";

/** Seuils des bandes, en pourcentage AFFICHÉ : favorable ≥ 70 %, incertain de 45 à 69 %, périlleux < 45 %. */
export const CHANCE_BAND_FAVORABLE = 0.7;
export const CHANCE_BAND_INCERTAIN = 0.45;

/**
 * Bande d'une chance. Elle est calculée sur le pourcentage arrondi, celui que lit le joueur :
 * une chance affichée « 70 % » est toujours « favorable ».
 */
export function chanceBand(p: number): ChanceBand {
  const percent = chancePercent(p);
  if (percent >= Math.round(CHANCE_BAND_FAVORABLE * 100)) return "favorable";
  if (percent >= Math.round(CHANCE_BAND_INCERTAIN * 100)) return "incertain";
  return "perilleux";
}

/** Libellés affichés des bandes de chance. */
export const CHANCE_BAND_LABELS: Record<ChanceBand, string> = {
  favorable: "Favorable",
  incertain: "Incertain",
  perilleux: "Périlleux",
};

/** Nom d'un héros en milieu de phrase : « La Chamane » → « la Chamane », « Le Prince » → « le Prince », « Pierre » inchangé. */
export function heroNameInSentence(name: string): string {
  const startsWithArticle = /^(Le|La|Les)[ \u00A0]/.test(name) || /^L['’]/.test(name);
  return startsWithArticle ? name.charAt(0).toLowerCase() + name.slice(1) : name;
}

/** Paragraphes d'un texte de chronique ou de chapitre (séparés par une ligne vide), sans paragraphe vide. */
export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}
