// Revisa que cada entrada cumpla las reglas de calidad. Falla (código 1) si hay errores.
//   node scripts/universo/validar.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, "../..");
const carpeta = path.join(raiz, "src/datos");
const errores = [];
const avisos = [];
const err = (id, msg) => errores.push(`${id}: ${msg}`);
const aviso = (id, msg) => avisos.push(`${id}: ${msg}`);

const LICENCIA = /^(public domain|cc0|cc by(-sa)? [0-9.]+( [a-z]{2,4})?)$/i;
const PORTALES = ["sistema-solar", "estrellas", "exoplanetas", "agujeros-negros", "nebulosas-galaxias", "constelaciones", "misiones", "fenomenos"];
const palabras = (t = "") => t.trim().split(/\s+/).filter(Boolean).length;
const kb = (f) => fs.statSync(f).size / 1024;
const existe = (ruta) => fs.existsSync(path.join(raiz, "public", ruta));

const archivos = fs.readdirSync(carpeta).filter((f) => f.endsWith(".json") && f !== "indice.json");
const todas = archivos.flatMap((f) => JSON.parse(fs.readFileSync(path.join(carpeta, f), "utf8")).map((e) => ({ ...e, _archivo: f })));
const slugs = new Set();

for (const f of archivos) {
  const tam = kb(path.join(carpeta, f));
  if (tam > 120) err(f, `pesa ${tam.toFixed(0)} KB (límite 120 KB)`);
}

for (const e of todas) {
  const id = e.id ?? "(sin id)";
  for (const campo of ["id", "slug", "nombre", "portal", "subgrupo", "tipo", "nivel", "resumen", "datos", "imagen", "fuentes", "actualizado"])
    if (e[campo] === undefined || e[campo] === "") err(id, `falta ${campo}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.slug ?? "")) err(id, `slug inválido: ${e.slug}`);
  if (slugs.has(e.slug)) err(id, `slug repetido: ${e.slug}`);
  slugs.add(e.slug);
  if (!PORTALES.includes(e.portal)) err(id, `portal desconocido: ${e.portal}`);
  if (!["A", "B", "C"].includes(e.nivel)) err(id, `nivel inválido: ${e.nivel}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.actualizado ?? "")) err(id, "fecha 'actualizado' inválida");

  // Textos
  if (palabras(e.resumen) > 60) err(id, `resumen de ${palabras(e.resumen)} palabras (máximo 60)`);
  if (e.nivel !== "C") {
    const n = palabras(e.descripcion);
    if (n < 40 || n > 120) err(id, `descripción de ${n} palabras (debe estar entre 40 y 120)`);
  }
  // Datos y curiosidades según el nivel
  const [dmin, dmax] = { A: [10, 12], B: [6, 8], C: [4, 5] }[e.nivel] ?? [0, 99];
  if (e.datos.length < dmin || e.datos.length > dmax) err(id, `${e.datos.length} datos (nivel ${e.nivel}: de ${dmin} a ${dmax})`);
  for (const d of e.datos) if (!Array.isArray(d) || d.length !== 2 || !d[0] || !d[1]) err(id, "dato mal formado");
  const cur = e.curiosidades?.length ?? 0;
  if (e.nivel === "A" && cur < 3) err(id, `nivel A necesita 3 curiosidades (tiene ${cur})`);
  if (e.nivel === "B" && cur < 2) err(id, `nivel B necesita 2 curiosidades (tiene ${cur})`);
  // Relacionados
  if ((e.relacionados?.length ?? 0) > 5) err(id, "más de 5 relacionados");
  for (const r of e.relacionados ?? []) if (!todas.some((x) => x.slug === r)) err(id, `relacionado inexistente: ${r}`);
  // Fuentes
  if (!e.fuentes?.length) err(id, "sin fuentes");
  for (const fu of e.fuentes ?? []) if (!/^https:\/\//.test(fu.url ?? "")) err(id, `fuente sin https: ${fu.nombre}`);
  // Imagen: licencia, autor, texto alternativo, archivos y peso
  const im = e.imagen ?? {};
  if (!im.alt || im.alt.length < 8) err(id, "imagen sin texto alternativo");
  if (!im.autor) err(id, "imagen sin autor");
  if (!LICENCIA.test(im.licencia ?? "")) err(id, `licencia no permitida o vacía: "${im.licencia}"`);
  if (!/^https:\/\//.test(im.url ?? "")) err(id, "imagen sin enlace de origen");
  if (!["foto", "concepto", "diagrama"].includes(im.tipo)) err(id, `tipo de imagen inválido: ${im.tipo}`);
  if (!["recorte", "negro", "completa"].includes(im.forma)) err(id, `forma de imagen inválida: ${im.forma}`);
  for (const [clave, limite] of [["archivo", 60], ["detalle", e.nivel === "A" ? 300 : 150]]) {
    if (!im[clave]) { if (clave === "archivo") err(id, "falta la miniatura"); continue; }
    if (!existe(im[clave])) { err(id, `no existe ${im[clave]}`); continue; }
    const tam = kb(path.join(raiz, "public", im[clave]));
    if (tam > limite) aviso(id, `${clave} pesa ${tam.toFixed(0)} KB (objetivo ${limite} KB)`);
  }
}

const porPortal = {};
for (const e of todas) porPortal[e.portal] = (porPortal[e.portal] ?? 0) + 1;
console.log(`Entradas: ${todas.length}`, porPortal);
if (avisos.length) console.log(`\n${avisos.length} avisos:\n` + avisos.join("\n"));
if (errores.length) {
  console.log(`\n${errores.length} ERRORES:\n` + errores.join("\n"));
  process.exit(1);
}
console.log("\nTodo en orden.");
