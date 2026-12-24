// Feuilles ouvertes par-dessus l'écran, vues par le Retour du NAVIGATEUR : il ferme d'abord la feuille du
// dessus, puis seulement l'écran. Pur (testé avec ./browserBack). Sur téléphone, la fenêtre native de la
// feuille reçoit elle-même le Retour (`onRequestClose`) : ce registre ne sert pas.

export interface SheetStack {
  /** Une feuille s'ouvre ; rend de quoi l'enlever quand elle se ferme (sans effet si c'est déjà fait). */
  open(close: () => void): () => void;
  /** Ferme la feuille du dessus ; `false` s'il n'y en a pas. */
  closeTop(): boolean;
  count(): number;
}

/**
 * `onChange` est appelé UNE fois après une rafale de changements : quand une feuille en remplace une autre,
 * leur nombre n'a pas bougé et l'historique du navigateur ne doit pas bouger non plus.
 */
export function createSheetStack(onChange: () => void): SheetStack {
  let sheets: { close: () => void }[] = [];
  let scheduled = false;

  const changed = (): void => {
    if (scheduled) return;
    scheduled = true;
    void Promise.resolve().then(() => {
      scheduled = false;
      onChange();
    });
  };
  const remove = (sheet: { close: () => void }): void => {
    if (!sheets.includes(sheet)) return;
    sheets = sheets.filter((other) => other !== sheet);
    changed();
  };

  return {
    open(close) {
      const sheet = { close };
      sheets = [...sheets, sheet];
      changed();
      return () => remove(sheet);
    },
    closeTop() {
      const top = sheets[sheets.length - 1];
      if (top === undefined) return false;
      // Enlevée tout de suite, sans attendre le rendu : la profondeur lue juste après est déjà la bonne.
      remove(top);
      top.close();
      return true;
    },
    count: () => sheets.length,
  };
}
