// Lecture sûre d'une table indexée par id : un id inconnu, non textuel, ou qui porte le nom d'une
// propriété héritée (« constructor », « __proto__ »…) rend toujours undefined.
export function lookup<T>(table: Record<string, T>, id: unknown): T | undefined {
  return typeof id === "string" && Object.prototype.hasOwnProperty.call(table, id) ? table[id] : undefined;
}
