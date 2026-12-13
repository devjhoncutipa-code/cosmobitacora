// El archivo con el que se guarda y se recupera el progreso.
import { limpiarProgreso, type Progreso } from "./progreso";

const APP = "atlas-universo";
const VERSION = 1;

export type Respaldo = { progreso: Progreso; visitados: string[] };

export function nombreRespaldo(fecha: Date) {
  const dos = (n: number) => String(n).padStart(2, "0");
  return `atlas-universo-progreso-${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}.json`;
}

export const crearRespaldo = ({ progreso, visitados }: Respaldo) =>
  JSON.stringify({ app: APP, version: VERSION, progreso: limpiarProgreso(progreso), visitados }, null, 2);

/** Lee un archivo de respaldo; `null` si no es de este atlas o está dañado. */
export function leerRespaldo(texto: string): Respaldo | null {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    return null;
  }
  if (typeof datos !== "object" || datos === null) return null;
  const { app, version, progreso, visitados } = datos as Record<string, unknown>;
  if (app !== APP || version !== VERSION || typeof progreso !== "object" || progreso === null) return null;
  return {
    progreso: limpiarProgreso(progreso),
    visitados: Array.isArray(visitados) ? visitados.filter((v) => typeof v === "string") : [],
  };
}
