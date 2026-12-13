import { Link } from "react-router";
import { rutaAstro } from "@/lib/rutas";
import type { Entrada } from "@/universo/tipos";

/** Abrevia para que cada dato quepa en una sola línea de la tarjeta. */
const corto = (v: string) =>
  v
    .replace(/millones de años luz/g, "M años luz")
    .replace(/millones de km/g, "M km")
    .replace(/ años terrestres/g, " años")
    .replace(/ días terrestres/g, " días")
    .replace(/\s*\([^)]*\)/g, "")
    .trim();
/** Si aún es largo, deja solo lo anterior a la primera coma («19 de octubre de 2017, Pan-STARRS» → «19 de octubre de 2017»). */
const valorTarjeta = (v: string) => {
  const c = corto(v);
  return c.length > 20 && c.includes(", ") ? c.split(", ")[0] : c;
};

const cortoEtiqueta = (n: string) =>
  n
    .replace(/^Distancia media al /, "Dist. al ")
    .replace(/^Distancia media a /, "Dist. a ")
    .replace(/^Distancia a /, "Dist. a ")
    .replace(/^Distancia al /, "Dist. al ")
    .replace(/^Distancia media$/, "Dist. media");

/** Los dos datos de la tarjeta: los primeros que caben en una línea (≤ 20 letras). */
const datosTarjeta = (datos: [string, string][]) => {
  const lista = datos.filter(([n]) => n !== "Tipo");
  const cortos = lista.filter(([n, v]) => valorTarjeta(v).length <= 20 && cortoEtiqueta(n).length <= 18);
  return [...cortos, ...lista.filter((d) => !cortos.includes(d))].slice(0, 2);
};
/** Tarjeta única para todas las categorías: imagen arriba, nombre, tipo y dos datos. */
export function TarjetaAstro({ entrada, marca }: { entrada: Entrada; marca?: "Visto" | "Dominado" }) {
  const { imagen } = entrada;
  return (
    <li className="grid min-w-0">
      <Link
        to={rutaAstro(entrada.slug)}
        className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-surface outline-none hover:border-oro focus-visible:ring-[3px] focus-visible:ring-ring/60"
      >
        <span className="relative block aspect-[4/3] overflow-hidden border-b bg-black">
          <img
            src={imagen.archivo}
            alt={imagen.alt}
            loading="lazy"
            decoding="async"
            width={400}
            height={300}
            className="absolute inset-0 size-full object-contain transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
          />
          {marca && (
            <span className="absolute top-2 left-2 rounded-md border border-oro/60 bg-black/75 px-1.5 text-[0.7rem] font-semibold text-white">
              <span aria-hidden>{marca === "Dominado" ? "★ " : "✓ "}</span>
              {marca}
            </span>
          )}
          {imagen.tipo !== "foto" && (
            <span className="absolute top-2 right-2 rounded-md border border-sol/40 bg-background/80 px-1.5 text-[0.7rem] font-semibold tracking-wider text-sol uppercase">
              {imagen.tipo === "concepto" ? "Concepto" : "Diagrama"}
            </span>
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1 p-3">
          <span title={entrada.nombre} className="truncate font-display text-lg leading-tight font-bold">
            {entrada.nombre}
          </span>
          <span className="truncate text-sm text-text-muted">{entrada.tipo}</span>
          <dl className="mt-1 grid min-w-0 grid-cols-1 gap-1.5 text-xs text-text-muted lg:gap-0.5">
            {datosTarjeta(entrada.datos).map(([n, v]) => (
              <div key={n} className="flex min-w-0 flex-col lg:flex-row lg:justify-between lg:gap-2">
                <dt className="truncate lg:max-w-[55%] lg:shrink-0">{cortoEtiqueta(n)}</dt>
                <dd className="min-w-0 truncate font-semibold text-text lg:text-right">{valorTarjeta(v)}</dd>
              </div>
            ))}
          </dl>
        </span>
      </Link>
    </li>
  );
}
