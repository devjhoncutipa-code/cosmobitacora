import type { Pregunta } from "./banco";

const PUNTOS_BASE = 10;
const PUNTOS_EXTRA = 5;
const PUNTOS_MAXIMOS = 30;

/** Puntos de un acierto según la racha que forma: 10, 15, 20, 25 y 30 como máximo. */
export function puntosPorRacha(racha: number): number {
  if (racha < 1) return 0;
  return Math.min(PUNTOS_BASE + PUNTOS_EXTRA * (racha - 1), PUNTOS_MAXIMOS);
}

export type Ronda = {
  preguntas: Pregunta[];
  indice: number;
  /** Opción elegida en la pregunta actual; `null` mientras no responde. */
  elegida: string | null;
  puntos: number;
  /** Puntos ganados con la última respuesta. */
  ganados: number;
  racha: number;
  mejorRacha: number;
  aciertos: number;
  /** Preguntas falladas. */
  fallados: Pregunta[];
  terminada: boolean;
};

export function iniciarRonda(preguntas: Pregunta[]): Ronda {
  return {
    preguntas,
    indice: 0,
    elegida: null,
    puntos: 0,
    ganados: 0,
    racha: 0,
    mejorRacha: 0,
    aciertos: 0,
    fallados: [],
    terminada: false,
  };
}

export function responder(ronda: Ronda, opcion: string): Ronda {
  if (ronda.terminada || ronda.elegida !== null) return ronda;
  const pregunta = ronda.preguntas[ronda.indice];
  const acierto = opcion === pregunta.correcta;
  const racha = acierto ? ronda.racha + 1 : 0;
  const ganados = acierto ? puntosPorRacha(racha) : 0;
  return {
    ...ronda,
    elegida: opcion,
    racha,
    ganados,
    puntos: ronda.puntos + ganados,
    mejorRacha: Math.max(ronda.mejorRacha, racha),
    aciertos: ronda.aciertos + (acierto ? 1 : 0),
    fallados: acierto ? ronda.fallados : [...ronda.fallados, pregunta],
  };
}

/** Pasa a la siguiente pregunta o termina la ronda. */
export function avanzar(ronda: Ronda): Ronda {
  if (ronda.elegida === null || ronda.terminada) return ronda;
  const ultima = ronda.indice === ronda.preguntas.length - 1;
  return ultima
    ? { ...ronda, terminada: true }
    : { ...ronda, indice: ronda.indice + 1, elegida: null, ganados: 0 };
}
