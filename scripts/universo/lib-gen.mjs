// Ayuda común para los generadores de contenido (gen-*.mjs).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const aqui = path.dirname(fileURLToPath(import.meta.url));
export const wk = (t, n) => ({ nombre: n ?? "Wikipedia", url: `https://es.wikipedia.org/wiki/${t}` });
export const NASA = (u, n) => ({ nombre: n ?? "NASA", url: u });
/** e: {id,nombre,alias?,tipo,nivel,c (título en Commons),forma,t (foto|concepto|diagrama),alt,resumen,d?,datos,cur?,rel,f} */
export function escribir(categoria, portal, subgrupo, lista) {
  const out = lista.map((e) => ({
    id: e.id, slug: e.id, nombre: e.nombre, alias: e.alias, portal, subgrupo: e.sub ?? subgrupo, tipo: e.tipo, nivel: e.nivel ?? "C",
    resumen: e.resumen, descripcion: e.d, datos: e.datos, curiosidades: e.cur, relacionados: e.rel,
    imagen: { commons: "File:" + e.c, forma: e.forma ?? "negro", tipo: e.t ?? "foto", alt: e.alt, ...(e.zona ? { zona: e.zona } : {}), ...(e.licencia ? { licencia: e.licencia } : {}), ...(e.umbral ? { umbral: e.umbral } : {}) },
    fuentes: e.f, actualizado: "2026-12-09",
  }));
  fs.writeFileSync(path.join(aqui, "contenido", `${categoria}.json`), JSON.stringify(out, null, 1));
  console.log(categoria, out.length, "fichas");
}
