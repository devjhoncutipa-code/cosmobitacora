import { quitarDelMazo } from "./mazo";
import { esReto, type NivelJuego, type Reto } from "./retos";

export type Marca = { puntos: number; aciertos: number; racha: number; partidas: number };

export type Progreso = {
  /** Mejores resultados por juego y nivel. */
  records: Record<string, Marca>;
  /** Astros que faltan por salir en cada juego y nivel. */
  mazos: Record<string, string[]>;
  /** Astros fallados por juego, hasta que se acierten. */
  pendientes: Record<string, string[]>;
  /** Veces que se ha fallado cada astro. */
  fallos: Record<string, number>;
  /** Juegos acertados de cada astro. */
  dominio: Record<string, Reto[]>;
};

export const PROGRESO_INICIAL: Progreso = { records: {}, mazos: {}, pendientes: {}, fallos: {}, dominio: {} };

export const clave = (reto: Reto, nivel: NivelJuego) => `${reto}-${nivel}`;

type Respuesta = { reto: Reto; nivel: NivelJuego; id: string; acierto: boolean };

export function anotarRespuesta(p: Progreso, r: Respuesta): Progreso {
  const k = clave(r.reto, r.nivel);
  const pendientes = (p.pendientes[r.reto] ?? []).filter((id) => id !== r.id);
  const acertados = p.dominio[r.id] ?? [];
  return {
    ...p,
    mazos: { ...p.mazos, [k]: quitarDelMazo(p.mazos[k] ?? [], r.id) },
    pendientes: { ...p.pendientes, [r.reto]: r.acierto ? pendientes : [...pendientes, r.id] },
    fallos: r.acierto ? p.fallos : { ...p.fallos, [r.id]: (p.fallos[r.id] ?? 0) + 1 },
    dominio:
      r.acierto && !acertados.includes(r.reto) ? { ...p.dominio, [r.id]: [...acertados, r.reto] } : p.dominio,
  };
}

/**
 * Práctica desde una ficha: no toca mazos, récords ni dominio (la respuesta se acaba de ver).
 * Los fallos sí vuelven a salir.
 */
export function anotarPractica(p: Progreso, r: Omit<Respuesta, "nivel">): Progreso {
  if (r.acierto) return p;
  const pendientes = (p.pendientes[r.reto] ?? []).filter((id) => id !== r.id);
  return {
    ...p,
    pendientes: { ...p.pendientes, [r.reto]: [...pendientes, r.id] },
    fallos: { ...p.fallos, [r.id]: (p.fallos[r.id] ?? 0) + 1 },
  };
}

type Resultado = { puntos: number; aciertos: number; racha: number };

/** Guarda una ronda terminada; cada marca conserva su mejor valor. */
export function anotarRonda(p: Progreso, reto: Reto, nivel: NivelJuego, r: Resultado): Progreso {
  const k = clave(reto, nivel);
  const antes = p.records[k] ?? { puntos: 0, aciertos: 0, racha: 0, partidas: 0 };
  return {
    ...p,
    records: {
      ...p.records,
      [k]: {
        puntos: Math.max(antes.puntos, r.puntos),
        aciertos: Math.max(antes.aciertos, r.aciertos),
        racha: Math.max(antes.racha, r.racha),
        partidas: antes.partidas + 1,
      },
    },
  };
}

type Objeto = Record<string, unknown>;
const esObjeto = (v: unknown): v is Objeto => typeof v === "object" && v !== null && !Array.isArray(v);
const filtrar = <T>(v: unknown, valido: (x: unknown) => x is T): Record<string, T> =>
  esObjeto(v) ? Object.fromEntries(Object.entries(v).filter((e): e is [string, T] => valido(e[1]))) : {};
const esNumero = (v: unknown): v is number => typeof v === "number" && v >= 0;
const esLista = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");
const esRetos = (v: unknown): v is Reto[] => Array.isArray(v) && v.every(esReto);
const esMarca = (v: unknown): v is Marca =>
  esObjeto(v) && [v.puntos, v.aciertos, v.racha, v.partidas].every(esNumero);

/** Reconstruye el progreso guardado descartando lo que esté dañado. */
export function limpiarProgreso(guardado: unknown): Progreso {
  const g: Objeto = esObjeto(guardado) ? guardado : {};
  return {
    records: filtrar(g.records, esMarca),
    mazos: filtrar(g.mazos, esLista),
    pendientes: filtrar(g.pendientes, esLista),
    fallos: filtrar(g.fallos, esNumero),
    // Sin juegos repetidos: cuatro veces el mismo no es dominar un astro.
    dominio: Object.fromEntries(
      Object.entries(filtrar(g.dominio, esRetos)).map(([id, retos]) => [id, [...new Set(retos)]]),
    ),
  };
}
