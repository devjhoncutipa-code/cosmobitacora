import { barajar, type Azar } from "./azar";

export const PREGUNTAS_POR_RONDA = 10;
export const MAXIMO_REPASOS = 2;

type Entrada = {
  /** Astros del nivel. */
  astros: string[];
  /** Astros que aún no han salido en la vuelta actual. */
  mazo: string[];
  /** Astros fallados que conviene repasar. */
  pendientes: string[];
};

/** Saca del mazo una sola aparición del astro (la de la vuelta actual). */
export function quitarDelMazo(mazo: string[], id: string): string[] {
  const i = mazo.indexOf(id);
  return i < 0 ? mazo : mazo.toSpliced(i, 1);
}

/**
 * Elige los astroes de una ronda: hasta dos repasos y el resto del mazo.
 * Un astro sale del mazo solo al responderlo, así que abandonar una ronda
 * no hace perder ninguno. Cuando quedan pocos, se añade detrás una vuelta
 * completa: nadie se repite antes de que salgan todos.
 */
export function armarRonda({ astros, mazo, pendientes }: Entrada, azar: Azar) {
  const delNivel = (id: string) => astros.includes(id);
  const repasos = barajar(pendientes.filter(delNivel), azar).slice(0, MAXIMO_REPASOS);
  const nuevas = PREGUNTAS_POR_RONDA - repasos.length;

  let siguiente = mazo.filter(delNivel);
  const disponibles = () => [...new Set(siguiente)].filter((id) => !repasos.includes(id));
  if (disponibles().length < nuevas) siguiente = [...siguiente, ...barajar(astros, azar)];

  return {
    astros: barajar([...repasos, ...disponibles().slice(0, nuevas)], azar),
    mazo: siguiente,
  };
}
