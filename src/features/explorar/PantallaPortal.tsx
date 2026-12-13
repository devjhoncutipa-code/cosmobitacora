import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Navigate, useParams, useSearchParams } from "react-router";
import { Contenedor } from "@/components/Contenedor";
import { Migas } from "@/components/Migas";
import { Button } from "@/components/ui/button";
import { normalizar } from "@/lib/buscar";
import { rutaExplorar } from "@/lib/rutas";
import { cn } from "@/lib/utils";
import { useBanco } from "@/features/juegos/banco";
import { useBitacora } from "@/store/bitacora";
import { useJuegos } from "@/store/juegos";
import { cargarPortal } from "@/universo/datos";
import { portalPorId } from "@/universo/portales";
import type { Entrada } from "@/universo/tipos";
import { TarjetaAstro } from "./TarjetaAstro";

const POR_PAGINA = 24;

export function PantallaPortal() {
  const { portal: id } = useParams();
  const portal = portalPorId(id);
  const [params, setParams] = useSearchParams();
  const [entradas, setEntradas] = useState<Entrada[] | null>(null);
  const [filtro, setFiltro] = useState("");
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const sub = params.get("grupo") ?? "";
  const visitados = useBitacora((s) => s.visitados);
  const dominio = useJuegos((s) => s.dominio);
  // El banco de preguntas solo hace falta si ya se ha acertado algo.
  const banco = useBanco(Object.keys(dominio).length > 0);
  const marcaDe = (astro: string) => {
    const retos = banco?.retosDe(astro) ?? [];
    if (retos.length && retos.every((r) => dominio[astro]?.includes(r))) return "Dominado";
    return visitados.includes(astro) ? "Visto" : undefined;
  };

  useEffect(() => {
    if (!portal) return;
    setEntradas(null);
    cargarPortal(portal.categorias).then(setEntradas, () => setEntradas([]));
  }, [portal]);

  const grupos = useMemo(() => [...new Set((entradas ?? []).map((e) => e.subgrupo))], [entradas]);
  const lista = useMemo(() => {
    const q = normalizar(filtro);
    return (entradas ?? []).filter(
      (e) =>
        (!sub || e.subgrupo === sub) &&
        (!q || [e.nombre, ...(e.alias ?? []), e.tipo].some((t) => normalizar(t).includes(q))),
    );
  }, [entradas, sub, filtro]);

  if (!portal) return <Navigate to={rutaExplorar} replace />;
  const elegirGrupo = (g: string) => {
    setVisibles(POR_PAGINA);
    setParams(g ? { grupo: g } : {}, { replace: true, preventScrollReset: true });
  };

  return (
    <Contenedor className="pb-14 ancho:pb-20">
      <title>{`${portal.nombre} · Atlas del Universo`}</title>
      <div className="pt-4">
        <Migas items={[{ nombre: "Explorar", a: rutaExplorar }, { nombre: portal.nombre }]} />
      </div>
      <header className="pt-2 pb-4">
        <h1 className="flex items-center gap-3 text-4xl font-bold ancho:text-5xl">
          <portal.Icono aria-hidden className="size-9 text-gold-text" strokeWidth={1.5} />
          {portal.nombre}
        </h1>
        <p className="mt-2 text-text-muted">{portal.descripcion}</p>
      </header>

      {entradas && entradas.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {["", ...grupos].map((g) => (
            <button
              key={g || "todos"}
              type="button"
              aria-pressed={sub === g}
              onClick={() => elegirGrupo(g)}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60",
                sub === g ? "border-oro-claro bg-primary/20 text-text" : "bg-surface text-text-muted hover:border-oro hover:text-text",
              )}
            >
              {g || "Todos"}
            </button>
          ))}
          <label className="relative ml-auto w-full min-[30rem]:w-60">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted" />
            <input
              type="search"
              aria-label={`Filtrar en ${portal.nombre}`}
              placeholder="Filtrar…"
              value={filtro}
              onChange={(e) => {
                setFiltro(e.target.value);
                setVisibles(POR_PAGINA);
              }}
              className="h-11 w-full rounded-xl border bg-surface pr-3 pl-9 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
            />
          </label>
        </div>
      )}

      {entradas === null ? (
        <p role="status" className="py-10 text-center text-text-muted">
          Cargando…
        </p>
      ) : entradas.length === 0 ? (
        <p className="rounded-2xl border bg-surface p-6 text-text-muted">
          Este portal se está documentando: se preparan {portal.previstas} entradas.
        </p>
      ) : (
        <>
          <p aria-live="polite" className="mb-3 text-sm text-text-muted">
            {lista.length} {lista.length === 1 ? "entrada" : "entradas"}
          </p>
          <ul className="grid grid-cols-2 gap-3 min-[44rem]:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {lista.slice(0, visibles).map((e) => (
              <TarjetaAstro key={e.slug} entrada={e} marca={marcaDe(e.slug)} />
            ))}
          </ul>
          {lista.length === 0 && <p className="py-10 text-center text-text-muted">Nada coincide con ese filtro.</p>}
          {lista.length > visibles && (
            <div className="mt-8 text-center">
              <Button variant="outline" size="lg" onClick={() => setVisibles((v) => v + POR_PAGINA)}>
                Cargar más ({lista.length - visibles} restantes)
              </Button>
            </div>
          )}
        </>
      )}
    </Contenedor>
  );
}
