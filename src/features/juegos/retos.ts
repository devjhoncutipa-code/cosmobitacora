import { Camera, MoveHorizontal, Shapes, Sparkles, type LucideIcon } from "lucide-react";

export const RETOS = ["foto", "tipo", "constelacion", "distancia"] as const;
export type Reto = (typeof RETOS)[number];

export type NivelJuego = 1 | 2 | 3 | 4 | 5;
export const NIVELES: readonly NivelJuego[] = [1, 2, 3, 4, 5];

export const INFO_RETOS: Record<Reto, { nombre: string; descripcion: string; Icono: LucideIcon }> = {
  foto: { nombre: "Foto", descripcion: "¿Qué astro es?", Icono: Camera },
  tipo: { nombre: "Tipo", descripcion: "¿De qué tipo es?", Icono: Shapes },
  constelacion: { nombre: "Constelación", descripcion: "¿En qué constelación está?", Icono: Sparkles },
  distancia: { nombre: "Distancia", descripcion: "¿Cuál está más lejos?", Icono: MoveHorizontal },
};

export const INFO_NIVELES: Record<NivelJuego, { nombre: string; clase: string }> = {
  1: { nombre: "Fácil", clase: "bg-nivel-1" },
  2: { nombre: "Intermedio", clase: "bg-nivel-2" },
  3: { nombre: "Difícil", clase: "bg-nivel-3" },
  4: { nombre: "Experto", clase: "bg-nivel-4" },
  5: { nombre: "Pesadilla", clase: "bg-nivel-5" },
};

export const esReto = (valor: unknown): valor is Reto => RETOS.includes(valor as Reto);
export const esNivel = (valor: unknown): valor is NivelJuego => NIVELES.includes(valor as NivelJuego);
