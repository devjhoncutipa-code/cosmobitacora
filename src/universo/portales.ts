import {
  Disc3,
  Earth,
  Orbit,
  Rocket,
  Sparkles,
  Spline,
  Star,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type Portal = {
  id: string;
  nombre: string;
  descripcion: string;
  Icono: LucideIcon;
  /** Entrada cuya imagen representa al portal en Explorar. */
  imagen: string;
  /** Archivos de src/datos que forman este portal. */
  categorias: string[];
  /** Cuántas entradas se planean para este portal. */
  previstas: number;
};

/** Los 8 portales: hacen el papel de los continentes del Atlas Reto. */
export const PORTALES: Portal[] = [
  { id: "sistema-solar", imagen: "sol", nombre: "Sistema Solar", descripcion: "El Sol, planetas, lunas, asteroides y cometas", Icono: Orbit, categorias: ["planetas", "enanos", "lunas", "asteroides", "cometas"], previstas: 91 },
  { id: "estrellas", imagen: "v838-monocerotis", nombre: "Estrellas", descripcion: "De enanas rojas a supergigantes", Icono: Star, categorias: ["estrellas"], previstas: 60 },
  { id: "exoplanetas", imagen: "kepler-22b", nombre: "Exoplanetas", descripcion: "Mundos que giran en otras estrellas", Icono: Earth, categorias: ["exoplanetas"], previstas: 30 },
  { id: "agujeros-negros", imagen: "m87-agujero", nombre: "Agujeros negros", descripcion: "Donde ni la luz escapa", Icono: Disc3, categorias: ["agujeros-negros"], previstas: 12 },
  { id: "nebulosas-galaxias", imagen: "cosmic-cliffs-carina", nombre: "Nebulosas y galaxias", descripcion: "Nubes de gas y mares de estrellas", Icono: Sparkles, categorias: ["nebulosas-galaxias"], previstas: 58 },
  { id: "constelaciones", imagen: "via-lactea", nombre: "Constelaciones", descripcion: "Las figuras del cielo nocturno", Icono: Spline, categorias: ["constelaciones"], previstas: 25 },
  { id: "misiones", imagen: "parker", nombre: "Misiones", descripcion: "Sondas, telescopios y viajes", Icono: Rocket, categorias: ["misiones"], previstas: 25 },
  { id: "fenomenos", imagen: "aurora", nombre: "Fenómenos", descripcion: "Supernovas, púlsares y más", Icono: Zap, categorias: ["fenomenos"], previstas: 25 },
];

export const portalPorId = (id: string | undefined) => PORTALES.find((p) => p.id === id) ?? null;
