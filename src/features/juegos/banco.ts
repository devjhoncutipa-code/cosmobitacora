// Qué astros entran en cada juego y cómo se arman las cinco alternativas.
import { useEffect, useState } from "react";
import { cargarIndice, cargarPortal } from "@/universo/datos";
import type { Entrada } from "@/universo/tipos";
import { barajar, type Azar } from "./azar";
import { NIVEL_DE } from "./niveles";
import { RETOS, type NivelJuego, type Reto } from "./retos";

export type Pregunta = {
  id: string;
  reto: Reto;
  correcta: string;
  opciones: string[];
};

export const nivelDe = (id: string) => (NIVEL_DE.get(id) ?? 5) as NivelJuego;

const sinTildes = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const dato = (e: Entrada, nombre: string) => e.datos.find(([k]) => k === nombre)?.[1];

/* ---------- Tipo ---------- */

/** Clases amplias; `null` si el astro es dudoso o no encaja en una sola. */
export function claseDe(e: Entrada): string | null {
  const t = e.tipo;
  if (e.portal === "constelaciones") return "Constelación";
  if (e.portal === "misiones") return "Misión o nave espacial";
  if (e.portal === "exoplanetas") return t.startsWith("Candidato") ? null : "Exoplaneta";
  if (e.portal === "fenomenos") return e.subgrupo === "Explosiones estelares" ? null : "Fenómeno";
  if (e.portal === "agujeros-negros") return t.startsWith("Agujero negro") ? "Agujero negro" : null;
  if (e.portal === "nebulosas-galaxias") {
    if (e.subgrupo === "Galaxias") return "Galaxia";
    if (e.subgrupo === "Cúmulos") return "Cúmulo de estrellas";
    return e.subgrupo === "Nebulosas" ? "Nebulosa" : null;
  }
  if (e.portal === "estrellas") return /enanas marrones|nebulosa/i.test(t) ? null : "Estrella";
  if (e.subgrupo === "Lunas") return "Luna";
  if (e.subgrupo === "Cometas") return "Cometa";
  if (e.subgrupo === "Asteroides") return /interestelar|luna/i.test(t) ? null : "Asteroide";
  if (e.subgrupo === "Sol") return "Estrella";
  if (e.subgrupo === "Planetas") return "Planeta";
  return t === "Planeta enano" ? "Planeta enano" : null;
}

const PARECIDAS = [
  ["Planeta", "Planeta enano", "Luna", "Asteroide", "Cometa", "Exoplaneta"],
  ["Estrella", "Nebulosa", "Galaxia", "Cúmulo de estrellas", "Agujero negro", "Constelación"],
  ["Misión o nave espacial", "Fenómeno"],
];
const CLASES = PARECIDAS.flat();
/** Alternativas que también podrían darse por buenas. */
const CONFUSAS: Record<string, string[]> = {
  Exoplaneta: ["Planeta"],
  "Planeta enano": ["Planeta"],
  Nebulosa: ["Fenómeno"],
};
/** El nombre delata la respuesta. */
const DELATA = /planeta|luna|asteroide|cometa|estrella|galaxia|nebulosa|agujero|cumulo|eclipse|sonda/;

/* ---------- Constelación ---------- */

const ALIAS_CONSTELACION: Record<string, string> = {
  "Serpentario (Ofiuco)": "Ofiuco",
  "Quilla (Carina)": "Quilla",
  Carina: "Quilla",
  Virgen: "Virgo",
  Auriga: "Cochero",
};
/** Trozos de nombre (en español o latín) que delatan la constelación. */
const PISTAS: Record<string, string> = {
  Centauro: "centaur", Cisne: "cygn|cisne", Ofiuco: "ophiuch|ofiuco", Quilla: "carin|quilla",
  Tauro: "tau", Virgo: "vir", Lira: "lyr|lira", Ballena: "ceti|ballena", "Can Mayor": "canis",
  Sagitario: "sagit|sgr", Acuario: "aqua|acuario", Orión: "orio", Andrómeda: "andromed",
  Vela: "vela", Popa: "pup", Dorado: "dorad", Pegaso: "pegas", Leo: "leo", Cefeo: "cep|cefe",
  Casiopea: "cas", Hércules: "hercul", Tucán: "tuca", Cochero: "aurig", Escorpio: "scorp|escorp",
  Unicornio: "monocer", Erídano: "erida", Pintor: "pictor", Águila: "aquil|aguila",
  Triángulo: "triang", Escultor: "sculpt|escultor", Microscopio: "microsc", Hidra: "hydr|hidra",
  "Osa Mayor": "osa|ursa", "Osa Menor": "osa|ursa", "Cruz del Sur": "cruz|crucis",
  Géminis: "gemin", Escudo: "scut|escudo", Mosca: "musc|mosca",
};

export function constelacionDe(e: Entrada): string | null {
  if (e.portal === "constelaciones") return null;
  const texto = dato(e, "Constelación");
  if (!texto || / y /.test(texto)) return null;
  const nombre = ALIAS_CONSTELACION[texto] ?? texto;
  const pista = new RegExp(`${sinTildes(nombre)}${PISTAS[nombre] ? "|" + PISTAS[nombre] : ""}`);
  return pista.test(sinTildes(e.nombre)) ? null : nombre;
}

/* ---------- Distancia ---------- */

/** Años luz como intervalo [mínimo, máximo]; `null` si el texto no da un número. */
export function distanciaDe(e: Entrada): [number, number] | null {
  const texto = dato(e, "Distancia")?.replace(/\(.*?\)/g, "");
  if (!texto?.includes("años luz")) return null;
  const antes = texto.split("años luz")[0].replace(/(\d)\s(?=\d{3})/g, "$1");
  const factor = antes.includes("millones") ? 1e6 : 1;
  const cifras = antes.match(/\d+(,\d+)?/g)?.map((n) => Number(n.replace(",", ".")) * factor);
  return cifras ? [Math.min(...cifras), Math.max(...cifras)] : null;
}

/** Cuántas veces más lejos está, como mínimo, la respuesta correcta que las demás. */
const MARGEN: Record<NivelJuego, number> = { 1: 20, 2: 5, 3: 2, 4: 1.5, 5: 1.25 };

/* ---------- Banco ---------- */

/** Fotos que muestran a la vez otro astro: ese otro no puede ser alternativa. */
const MISMA_FOTO: Record<string, string[]> = {
  "gran-mancha-roja": ["jupiter"],
  "hexagono-de-saturno": ["saturno"],
  "tormenta-de-polvo-marciana": ["marte"],
  "transito-de-venus": ["venus", "sol"],
  "llamarada-solar": ["sol", "eyeccion-de-masa-coronal"],
  "eyeccion-de-masa-coronal": ["sol", "llamarada-solar"],
  "eclipse-solar": ["sol", "luna"],
  "eclipse-lunar": ["luna"],
  "halo-solar": ["sol"],
  "sn-1987a": ["tarantula"],
};

export type Banco = ReturnType<typeof crearBanco>;

export function crearBanco(entradas: Entrada[]) {
  const porId = new Map(entradas.map((e) => [e.id, e]));
  const distancias = new Map<string, [number, number]>();
  const constelaciones = new Map<string, string>();
  for (const e of entradas) {
    const d = distanciaDe(e);
    if (d) distancias.set(e.id, d);
    const c = constelacionDe(e);
    if (c) constelaciones.set(e.id, c);
  }
  const todasConstelaciones = [...new Set(constelaciones.values())];

  /** Astros claramente más cercanos que `id` para ese nivel. */
  const cercanos = (id: string, nivel: NivelJuego) => {
    const limite = distancias.get(id)![0] / MARGEN[nivel];
    return [...distancias].filter(([otro, [, max]]) => otro !== id && max <= limite);
  };

  function sirve(reto: Reto, e: Entrada): boolean {
    if (reto === "foto") return e.imagen.tipo === "foto";
    if (reto === "constelacion") return constelaciones.has(e.id);
    if (reto === "tipo") return claseDe(e) !== null && !DELATA.test(sinTildes(e.nombre));
    return distancias.has(e.id) && cercanos(e.id, nivelDe(e.id)).length >= 4;
  }

  const listas = new Map(
    RETOS.map((reto) => [reto, entradas.filter((e) => sirve(reto, e)).map((e) => e.id)]),
  );
  const elegibles = (reto: Reto, nivel?: NivelJuego) =>
    listas.get(reto)!.filter((id) => !nivel || nivelDe(id) === nivel);

  /** Juegos en los que aparece un astro: con todos acertados queda dominado. */
  const retosDe = (id: string) => RETOS.filter((r) => listas.get(r)!.includes(id));

  function pregunta(reto: Reto, id: string, nivel: NivelJuego, azar: Azar): Pregunta {
    const e = porId.get(id)!;
    let correcta = e.nombre;
    let otras: string[];
    if (reto === "foto") {
      const fuera = new Set([id, ...(MISMA_FOTO[id] ?? [])]);
      const resto = barajar(entradas.filter((o) => !fuera.has(o.id) && o.portal !== "constelaciones"), azar);
      // Fácil: alternativas de otra clase. Desde el nivel 3: de la misma familia.
      const parecido = (o: Entrada) => (o.portal === e.portal ? 1 : 0) + (o.subgrupo === e.subgrupo ? 2 : 0);
      if (nivel >= 3) resto.sort((a, b) => parecido(b) - parecido(a));
      else resto.sort((a, b) => parecido(a) - parecido(b) || nivelDe(a.id) - nivelDe(b.id));
      // Entre las muy conocidas, un puñado al azar y no siempre las mismas.
      otras = barajar(resto.slice(0, nivel >= 3 ? 4 : 30), azar)
        .slice(0, 4)
        .map((o) => o.nombre);
    } else if (reto === "tipo") {
      correcta = claseDe(e)!;
      const fuera = [correcta, ...(CONFUSAS[correcta] ?? [])];
      const resto = barajar(CLASES.filter((c) => !fuera.includes(c)), azar);
      const grupo = PARECIDAS.find((g) => g.includes(correcta))!;
      if (nivel >= 3) resto.sort((a, b) => Number(grupo.includes(b)) - Number(grupo.includes(a)));
      otras = resto.slice(0, 4);
    } else if (reto === "constelacion") {
      correcta = constelaciones.get(id)!;
      otras = barajar(todasConstelaciones.filter((c) => c !== correcta), azar).slice(0, 4);
    } else {
      let cerca = cercanos(id, nivel);
      // En los niveles altos, las alternativas son las que más se le acercan.
      if (nivel >= 3) cerca = cerca.sort((a, b) => b[1][1] - a[1][1]).slice(0, 10);
      otras = barajar(cerca, azar)
        .slice(0, 4)
        .map(([otro]) => porId.get(otro)!.nombre);
    }
    return { id, reto, correcta, opciones: barajar([correcta, ...otras], azar) };
  }

  return { porId, distancias, elegibles, retosDe, pregunta };
}

let carga: Promise<Banco> | null = null;
function cargarBanco() {
  carga ??= cargarIndice()
    .then((indice) => cargarPortal([...new Set(indice.map((i) => i.categoria))]))
    .then(crearBanco)
    .catch((error) => {
      carga = null;
      throw error;
    });
  return carga;
}

/** `undefined` mientras carga; `null` si falla. */
export function useBanco(activo = true) {
  const [banco, setBanco] = useState<Banco | null>();
  useEffect(() => {
    if (activo) cargarBanco().then(setBanco, () => setBanco(null));
  }, [activo]);
  return banco;
}
