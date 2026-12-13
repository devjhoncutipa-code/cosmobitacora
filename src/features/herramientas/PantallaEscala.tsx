import { Link } from "react-router";
import { Contenedor } from "@/components/Contenedor";
import { rutaAstro } from "@/lib/rutas";

type Paso = {
  nombre: string;
  /** Tamaño o distancia en metros (aproximado). */
  m: number;
  texto: string;
  /** Ficha del Atlas, si existe. */
  ficha?: string;
};

/** De lo más pequeño a lo más grande. Todas las cifras son aproximadas. */
const PASOS: Paso[] = [
  { nombre: "Una persona", m: 1.7, texto: "≈ 1,7 m de alto" },
  { nombre: "La Luna", m: 3.475e6, texto: "≈ 3475 km de ancho", ficha: "luna" },
  { nombre: "La Tierra", m: 1.2742e7, texto: "≈ 12 742 km de ancho", ficha: "tierra" },
  { nombre: "El Sol", m: 1.3914e9, texto: "≈ 1,4 millones de km de ancho", ficha: "sol" },
  { nombre: "Betelgeuse", m: 1.1e12, texto: "≈ 1100 millones de km de ancho (estimación)", ficha: "betelgeuse" },
  { nombre: "La órbita de Neptuno", m: 9e12, texto: "≈ 9000 millones de km de ancho" },
  { nombre: "Un año luz", m: 9.461e15, texto: "≈ 9,5 billones de km" },
  { nombre: "Alfa Centauri", m: 4.0e16, texto: "≈ 4,2 años luz de distancia", ficha: "alfa-centauri" },
  { nombre: "Nebulosa de Orión", m: 2.3e17, texto: "≈ 24 años luz de ancho", ficha: "nebulosa-de-orion" },
  { nombre: "La Vía Láctea", m: 9.46e20, texto: "≈ 100 000 años luz de ancho", ficha: "via-lactea" },
  { nombre: "Andrómeda", m: 2.4e22, texto: "≈ 2,5 millones de años luz de distancia", ficha: "andromeda" },
  { nombre: "El universo observable", m: 8.8e26, texto: "≈ 93 000 millones de años luz de ancho" },
];

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (n: number) => String(n).split("").map((c) => SUP[Number(c)] ?? c).join("");

/** «≈ 1300 veces» o «≈ 10⁸ veces», según el tamaño. */
function veces(r: number) {
  if (r < 1e5) return `≈ ${Math.round(r).toLocaleString("es")} veces`;
  return `≈ 10${sup(Math.round(Math.log10(r)))} veces`;
}

const MAX = Math.log10(PASOS[PASOS.length - 1].m);
const MIN = Math.log10(PASOS[0].m);

export function PantallaEscala() {
  return (
    <Contenedor className="py-8 pb-16">
      <title>Escala cósmica · Atlas del Universo</title>
      <p className="sobretitulo">Herramienta</p>
      <h1 className="mt-1 text-4xl font-bold">Escala cósmica</h1>
      <p className="mt-3 max-w-2xl text-lg text-text-muted">
        Baja por la lista: cada paso es mucho más grande que el anterior. La barra usa una escala
        de potencias de 10, porque si no, lo pequeño no se vería. Las cifras son aproximadas.
      </p>
      <ol className="mt-8 flex flex-col">
        {PASOS.map((p, i) => {
          const ancho = Math.max(3, ((Math.log10(p.m) - MIN) / (MAX - MIN)) * 100);
          const previo = i > 0 ? PASOS[i - 1] : null;
          return (
            <li key={p.nombre} className="border-t py-5">
              {previo && (
                <p className="mb-3 text-sm text-text-muted">
                  ↓ {veces(p.m / previo.m)} más grande que «{previo.nombre}»
                </p>
              )}
              <div className="flex items-center gap-4">
                {p.ficha ? (
                  <img
                    src={`/img/astros/${p.ficha}.webp`}
                    alt=""
                    loading="lazy"
                    className="size-16 shrink-0 rounded-xl border bg-[#05040b] object-cover"
                  />
                ) : (
                  <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-xl border bg-surface text-2xl">
                    {i === 0 ? "🧍" : "✦"}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-bold">
                    {p.ficha ? (
                      <Link to={rutaAstro(p.ficha)} className="hover:text-gold-text hover:underline">
                        {p.nombre}
                      </Link>
                    ) : (
                      p.nombre
                    )}
                  </h2>
                  <p className="text-text-muted">{p.texto}</p>
                  <div className="mt-2 h-2 rounded-full bg-surface" aria-hidden>
                    <div className="h-full rounded-full bg-oro" style={{ width: `${ancho}%` }} />
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </Contenedor>
  );
}
