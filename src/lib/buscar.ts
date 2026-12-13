import type { ItemIndice } from "@/universo/tipos";

/** Minúsculas y sin tildes: «Júpiter» y «jupiter» son lo mismo. */
export const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

/** Busca por nombre y alias. Primero los que empiezan por el texto, después los que lo contienen. */
export function buscarAstros(indice: ItemIndice[], texto: string, limite = 8): ItemIndice[] {
  const q = normalizar(texto);
  if (!q) return [];
  const puntuar = (i: ItemIndice) => {
    const nombres = [i.nombre, ...(i.alias ?? [])].map(normalizar);
    if (nombres.some((n) => n === q)) return 0;
    if (nombres.some((n) => n.startsWith(q))) return 1;
    if (nombres.some((n) => n.split(/[\s-]+/).some((p) => p.startsWith(q)))) return 2;
    if (nombres.some((n) => n.includes(q))) return 3;
    return 9;
  };
  return indice
    .map((i) => [puntuar(i), i] as const)
    .filter(([p]) => p < 9)
    .sort((a, b) => a[0] - b[0] || a[1].nombre.localeCompare(b[1].nombre, "es"))
    .slice(0, limite)
    .map(([, i]) => i);
}
