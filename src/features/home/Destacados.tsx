// Los astros más conocidos, en dos filas, como los «Países destacados» del Atlas Reto.
import { Link } from "react-router";
import { rutaAstro } from "@/lib/rutas";

// Fijos aquí para que la portada no espere a los datos ni salte al cargar.
const DESTACADOS: [slug: string, nombre: string, tipo: string][] = [
  ["tierra", "Tierra", "Planeta rocoso"],
  ["sol", "Sol", "Estrella"],
  ["via-lactea", "Vía Láctea", "Nuestra galaxia"],
  ["sagitario-a", "Sagitario A*", "Agujero negro"],
  ["luna", "Luna", "Satélite natural"],
  ["marte", "Marte", "Planeta rocoso"],
  ["jupiter", "Júpiter", "Gigante gaseoso"],
  ["saturno", "Saturno", "Gigante gaseoso"],
  ["andromeda", "Andrómeda", "Galaxia espiral"],
  ["m87-agujero", "M87*", "Agujero negro"],
  ["sirio", "Sirio", "Estrella doble"],
  ["nebulosa-de-orion", "Nebulosa de Orión", "Nebulosa"],
];

// Los cuerpos redondos se ven enteros; las demás fotos llenan el cuadro.
const ENTEROS = new Set(["tierra", "sol", "luna", "marte", "jupiter", "saturno"]);

// Estas miniaturas traen franjas negras en los lados: se usa la versión sin ellas.
const SIN_FRANJAS: Record<string, string> = { "via-lactea": "-m", andromeda: "-m", "nebulosa-de-orion": "-g" };

export function Destacados() {
  return (
    <ul className="grid grid-cols-2 gap-3 min-[30rem]:grid-cols-3 ancho:gap-4 lg:grid-cols-6">
      {DESTACADOS.map(([slug, nombre, tipo]) => (
        <li key={slug} className="grid min-w-0">
          <Link
            to={rutaAstro(slug)}
            className="flex min-w-0 flex-col rounded-xl border bg-surface p-3.5 outline-none hover:border-oro focus-visible:ring-[3px] focus-visible:ring-ring/60"
          >
            <img
              src={`/img/astros/${slug}${SIN_FRANJAS[slug] ?? ""}.webp`}
              alt=""
              loading="lazy"
              decoding="async"
              width={300}
              height={200}
              className={`aspect-[3/2] w-full rounded-md bg-black ${ENTEROS.has(slug) ? "object-contain" : "object-cover"}`}
            />
            <span className="mt-3 leading-tight font-bold text-balance">
              {nombre}
            </span>
            <span className="mt-1 text-sm leading-tight text-text-muted">{tipo}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
