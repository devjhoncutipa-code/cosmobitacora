import { Link } from "react-router";
import { rutaAstro } from "@/lib/rutas";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CREDITO_TEXTURAS, fondoAstro, IMAGENES, type Astro } from "./astros";

/** Esfera de color del astro; el Sol lleva brillo cálido. */
export function Esfera({ astro, className }: { astro: Astro; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("block shrink-0 rounded-full", className)}
      style={{
        background: fondoAstro(astro),
        boxShadow: astro.id === "sol" ? "0 0 0.8rem rgb(245 184 75 / 0.6)" : undefined,
      }}
    />
  );
}

/** Foto real con fondo transparente; si no hay foto, la esfera de color. */
export function FotoAstro({ astro, className }: { astro: Astro; className?: string }) {
  const imagen = IMAGENES[astro.id];
  if (!imagen) return <Esfera astro={astro} className={className} />;
  return (
    <img
      src={imagen.archivo}
      alt={imagen.alt}
      width={astro.anillo ? 600 : 400}
      height={astro.anillo ? 257 : 400}
      decoding="async"
      className={cn(
        "h-full w-auto object-contain drop-shadow-[0_0_1.2rem_rgb(139_92_246/0.35)]",
        astro.id === "sol" && "drop-shadow-[0_0_1.6rem_rgb(245_184_75/0.55)]",
        className,
      )}
    />
  );
}

// Mapas con nubes y bandas añadidas a mano, porque no existe un mapa real completo.
const ILUSTRADOS = ["urano", "neptuno", "saturno"];

const ENLACE = "underline underline-offset-2 hover:text-text";

function Entrada({ astro }: { astro: Astro }) {
  const imagen = IMAGENES[astro.id];
  return (
    <>
      <div className="flex h-24 items-center lg:h-32">
        <FotoAstro key={astro.id} astro={astro} className="animate-in duration-200 fade-in" />
      </div>
      <div>
        <h2 className="text-3xl font-bold">{astro.nombre}</h2>
        <p className="text-sm text-text-muted">{astro.tipo}</p>
      </div>
      <p className="flex items-center gap-2 self-start rounded-md border px-3 py-1 text-sm">
        <span aria-hidden className={cn("size-2.5 rounded-full", astro.id === "sol" ? "bg-sol" : "bg-oro-claro")} />
        Sistema Solar
      </p>
      <p className="leading-relaxed text-text-muted">{astro.resumen}</p>
      <dl className="grid grid-cols-2 gap-x-4">
        {astro.datos.map(([nombre, valor]) => (
          <div key={nombre} className="min-w-0 border-t py-2.5">
            <dt className="text-[0.7rem] tracking-wider text-text-muted uppercase">{nombre}</dt>
            <dd className="leading-snug font-semibold tabular-nums">{valor}</dd>
          </div>
        ))}
      </dl>
      <Button size="lg" asChild>
        <Link to={rutaAstro(astro.id)}>Ver ficha completa</Link>
      </Button>
      <p className="text-[0.7rem] leading-relaxed text-text-muted">
        Datos:{" "}
        <a href={astro.fuente} target="_blank" rel="noreferrer" className={ENLACE}>
          NASA · NSSDCA
        </a>
        {imagen && (
          <>
            {" · "}Foto: {imagen.autor},{" "}
            <a href={imagen.url} target="_blank" rel="noreferrer" className={ENLACE}>
              {imagen.licencia.toLowerCase()}
            </a>
          </>
        )}
        {" · "}Mapa 3D: {ILUSTRADOS.includes(astro.id) && "ilustrado a partir de "}
        {CREDITO_TEXTURAS.autor},{" "}
        <a href={CREDITO_TEXTURAS.url} target="_blank" rel="noreferrer" className={ENLACE}>
          {CREDITO_TEXTURAS.licencia}
        </a>
      </p>
    </>
  );
}

function Preparando() {
  return (
    <>
      <h2 className="text-3xl font-bold">Preparando…</h2>
      <p className="text-text-muted">En un momento aparece tu primer planeta.</p>
    </>
  );
}

/** Datos del planeta elegido. */
export function PanelAstro({ astro }: { astro: Astro | null }) {
  return (
    <aside
      aria-live="polite"
      aria-label="Datos del planeta elegido"
      className="flex min-h-[40rem] scroll-mt-4 flex-col gap-4 rounded-2xl border border-t-2 border-t-oro bg-surface p-5 text-left ancho:p-6"
    >
      {astro ? <Entrada astro={astro} /> : <Preparando />}
    </aside>
  );
}
