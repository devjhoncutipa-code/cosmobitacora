// Une los textos (contenido/*.json) con los créditos de las imágenes (imagenes-cache.json)
// y escribe los datos de la app: src/datos/<categoría>.json y src/datos/indice.json.
//   node scripts/universo/construir.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, "../..");
const cacheArchivo = path.join(aqui, "imagenes-cache.json");
const cache = fs.existsSync(cacheArchivo) ? JSON.parse(fs.readFileSync(cacheArchivo, "utf8")) : {};
const salida = path.join(raiz, "src/datos");
fs.mkdirSync(salida, { recursive: true });

// Texto extra por entrada ("Más información"): scripts/universo/extra/*.json  →  { id: ["párrafo", ...] }
const extra = {};
const carpetaExtra = path.join(aqui, "extra");
if (fs.existsSync(carpetaExtra))
  for (const f of fs.readdirSync(carpetaExtra).filter((f) => f.endsWith(".json")))
    Object.assign(extra, JSON.parse(fs.readFileSync(path.join(carpetaExtra, f), "utf8")));

// Tamaño real de una imagen WebP (para reservar su espacio en la página y evitar saltos al cargar).
const carpetaPublica = path.join(aqui, "..", "..", "public");
function medidaWebp(ruta) {
  try {
    const b = fs.readFileSync(path.join(carpetaPublica, ruta));
    const tipo = b.toString("ascii", 12, 16);
    if (tipo === "VP8X") return { ancho: 1 + b.readUIntLE(24, 3), alto: 1 + b.readUIntLE(27, 3) };
    if (tipo === "VP8L") { const v = b.readUInt32LE(21); return { ancho: (v & 0x3fff) + 1, alto: ((v >> 14) & 0x3fff) + 1 }; }
    if (tipo === "VP8 ") return { ancho: b.readUInt16LE(26) & 0x3fff, alto: b.readUInt16LE(28) & 0x3fff };
  } catch {}
  return null;
}
const idsVistos = new Set();

const indice = [];
let total = 0;
for (const archivo of fs.readdirSync(path.join(aqui, "contenido")).filter((f) => f.endsWith(".json")).sort()) {
  const categoria = archivo.replace(/\.json$/, "");
  const lista = JSON.parse(fs.readFileSync(path.join(aqui, "contenido", archivo), "utf8"));
  const pendientesImagen = lista.filter((e) => e.imagen.commons && !cache[e.id]).map((e) => e.id);
  if (process.env.SALTAR && pendientesImagen.length) console.log("  sin imagen todavía (omitidas):", pendientesImagen.join(", "));
  const final = lista.filter((e) => !(process.env.SALTAR && pendientesImagen.includes(e.id))).map((e) => {
    let imagen;
    if (e.imagen.commons) {
      const c = cache[e.id];
      if (!c && process.env.PARCIAL) imagen = { archivo: `/img/astros/${e.id}.webp`, detalle: `/img/astros/${e.id}-g.webp`, forma: e.imagen.forma, alt: e.imagen.alt, autor: "pendiente", licencia: "Public domain", url: "https://commons.wikimedia.org/", tipo: e.imagen.tipo };
      else if (!c) throw new Error(`Falta bajar la imagen de ${e.id} (node scripts/universo/imagenes.mjs ${e.id})`);
      else imagen = { archivo: c.archivo, detalle: c.detalle, forma: e.imagen.forma, alt: e.imagen.alt, autor: c.autor, licencia: c.licencia, url: c.url, tipo: c.tipo };
    } else {
      imagen = e.imagen;
    }
    const medida = medidaWebp(imagen.detalle ?? imagen.archivo);
    if (medida) imagen = { ...imagen, ...medida };
    // Versión de 800 px para pantallas pequeñas (solo existe en las fotos pesadas).
    const mediana = `/img/astros/${e.id}-m.webp`;
    if (fs.existsSync(path.join(carpetaPublica, mediana))) imagen = { ...imagen, mediana };
    const { id, slug, nombre, alias, portal, subgrupo, tipo, nivel, resumen, descripcion, datos, curiosidades, relacionados, fuentes, actualizado } = e;
    idsVistos.add(id);
    return { id, slug: slug ?? id, nombre, alias, portal, subgrupo, tipo, nivel, resumen, descripcion, datos, curiosidades, mas: extra[id], relacionados, imagen, fuentes, actualizado };
  });
  fs.writeFileSync(path.join(salida, `${categoria}.json`), JSON.stringify(final));
  for (const e of final)
    indice.push({ slug: e.slug, nombre: e.nombre, alias: e.alias, portal: e.portal, subgrupo: e.subgrupo, tipo: e.tipo, nivel: e.nivel, categoria, miniatura: e.imagen.archivo, forma: e.imagen.forma });
  total += final.length;
  console.log(categoria.padEnd(20), final.length);
}
fs.writeFileSync(path.join(salida, "indice.json"), JSON.stringify(indice));
console.log("Total:", total);
const sobran = Object.keys(extra).filter((k) => !idsVistos.has(k));
if (sobran.length) console.log("Extras sin entrada:", sobran.join(", "));
console.log("Con «Más información»:", [...idsVistos].filter((i) => extra[i]).length);
