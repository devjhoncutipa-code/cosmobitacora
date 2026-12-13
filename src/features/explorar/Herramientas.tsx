import { BookOpen, Rocket, Ruler, Shapes, Sparkles, type LucideIcon } from "lucide-react";
import { Link } from "react-router";

type Herramienta = { nombre: string; descripcion: string; Icono: LucideIcon; ruta: string };

const HERRAMIENTAS: Herramienta[] = [
  { nombre: "Escala cósmica", descripcion: "De una persona al universo", Icono: Ruler, ruta: "/escala" },
  { nombre: "Comparador", descripcion: "Dos astros lado a lado, a escala", Icono: Shapes, ruta: "/comparar" },
  { nombre: "Tour guiado", descripcion: "Diez paradas para empezar", Icono: Rocket, ruta: "/tour" },
  { nombre: "Astro del día", descripcion: "Un hallazgo nuevo cada día", Icono: Sparkles, ruta: "/astro-del-dia" },
  { nombre: "Mi bitácora", descripcion: "Lo que has explorado", Icono: BookOpen, ruta: "/mi-bitacora" },
];

export function Herramientas() {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-5 lg:gap-5">
      {HERRAMIENTAS.map(({ nombre, descripcion, Icono, ruta }) => (
        <li key={nombre} className="grid">
          <Link
            to={ruta}
            className="flex min-h-28 flex-col items-start gap-1 rounded-2xl border bg-surface p-4 outline-none hover:border-oro focus-visible:ring-[3px] focus-visible:ring-ring/60"
          >
            <Icono aria-hidden className="size-7 text-gold-text" />
            <span className="font-display text-lg font-bold">{nombre}</span>
            <span className="text-sm text-text-muted">{descripcion}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
