import type { Entrada, ItemIndice } from "./tipos";

// Cada categoría es un archivo aparte: se descarga solo cuando hace falta.
const categorias = import.meta.glob<{ default: Entrada[] }>("../datos/*.json");
const indices = import.meta.glob<{ default: ItemIndice[] }>("../datos/indice.json");

const cache = new Map<string, Promise<Entrada[]>>();

/** Entradas de una categoría; si todavía no existe el archivo, lista vacía. */
export function cargarCategoria(nombre: string): Promise<Entrada[]> {
  if (!cache.has(nombre)) {
    const carga = categorias[`../datos/${nombre}.json`];
    cache.set(nombre, carga ? carga().then((m) => m.default) : Promise.resolve([]));
  }
  return cache.get(nombre)!;
}

export async function cargarPortal(categoriasDelPortal: string[]): Promise<Entrada[]> {
  const listas = await Promise.all(categoriasDelPortal.map(cargarCategoria));
  return listas.flat();
}

let indice: Promise<ItemIndice[]> | null = null;
export function cargarIndice(): Promise<ItemIndice[]> {
  indice ??= indices["../datos/indice.json"]().then((m) => m.default);
  return indice;
}

export async function entradaPorSlug(slug: string): Promise<Entrada | null> {
  const item = (await cargarIndice()).find((i) => i.slug === slug);
  if (!item) return null;
  return (await cargarCategoria(item.categoria)).find((e) => e.slug === slug) ?? null;
}
