import { ChevronLeft, ChevronRight, ExternalLink, Gamepad2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { Contenedor } from "@/components/Contenedor";
import { Migas } from "@/components/Migas";
import { Button } from "@/components/ui/button";
import { mesYAnio } from "@/lib/formato";
import { rutaAstro, rutaCreditos, rutaExplorar, rutaPortal } from "@/lib/rutas";
import { cn } from "@/lib/utils";
import { datosNoHallados } from "@/universo/faltantes";
import { cargarIndice, entradaPorSlug } from "@/universo/datos";
import { portalPorId } from "@/universo/portales";
import { useBitacora } from "@/store/bitacora";
import type { Entrada, ItemIndice } from "@/universo/tipos";

const ETIQUETA_IMAGEN = { foto: "Foto", concepto: "Concepto del artista", diagrama: "Diagrama" } as const;
/** Título corto de una curiosidad: sus primeras palabras. */
const titulo = (t: string) => {
  const p = t.replace(/[«»]/g, "").split(/\s+/);
  return p.length > 7 ? `${p.slice(0, 7).join(" ")}…` : t.replace(/\.$/, "");
};
const ENLACE = "underline underline-offset-2 hover:text-text";
const ASTROS_BITACORA = new Set(["sol", "mercurio", "venus", "tierra", "marte", "jupiter", "saturno", "urano", "neptuno"]);

export function PantallaFicha() {
  const { slug = "" } = useParams();
  const [entrada, setEntrada] = useState<Entrada | null | undefined>(undefined);
  const [indice, setIndice] = useState<ItemIndice[]>([]);

  useEffect(() => {
    setEntrada(undefined);
    entradaPorSlug(slug).then(setEntrada, () => setEntrada(null));
    cargarIndice().then(setIndice, () => {});
  }, [slug]);

  const registrar = useBitacora((s) => s.registrar);
  useEffect(() => {
    if (entrada) registrar(entrada.slug);
  }, [entrada, registrar]);

  if (entrada === undefined)
    return (
      <Contenedor className="py-16 text-center">
        <p role="status" className="text-text-muted">
          Cargando…
        </p>
      </Contenedor>
    );
  if (entrada === null)
    return (
      <Contenedor className="py-16 text-center">
        <title>No encontrado · Atlas del Universo</title>
        <h1 className="text-3xl font-bold">No encontré ese astro</h1>
        <p className="mt-2 text-text-muted">
          <Link to={rutaExplorar} className={ENLACE}>
            Volver a explorar
          </Link>
        </p>
      </Contenedor>
    );

  const portal = portalPorId(entrada.portal);
  const { imagen } = entrada;
  const relacionados = (entrada.relacionados ?? [])
    .map((s) => indice.find((i) => i.slug === s))
    .filter((i): i is ItemIndice => Boolean(i))
    .slice(0, 5);
  const enBitacora = ASTROS_BITACORA.has(entrada.id);
  const faltan = datosNoHallados(entrada);
  // Orden de recorrido: el Sol y los planetas van seguidos; lo demás, dentro de su grupo.
  const serie = indice.filter((i) =>
    entrada.subgrupo === "Planetas" || entrada.subgrupo === "Sol"
      ? i.subgrupo === "Planetas" || i.subgrupo === "Sol"
      : i.portal === entrada.portal && i.subgrupo === entrada.subgrupo,
  );
  const posicion = serie.findIndex((i) => i.slug === entrada.slug);
  const anterior = posicion > 0 ? serie[posicion - 1] : null;
  const posterior = posicion >= 0 ? (serie[posicion + 1] ?? null) : null;

  return (
    <Contenedor className="pb-14 ancho:pb-20">
      <title>{`${entrada.nombre} · Atlas del Universo`}</title>
      <meta name="description" content={entrada.resumen} />
      <div className="pt-4">
        <Migas
          items={[
            { nombre: "Explorar", a: rutaExplorar },
            ...(portal ? [{ nombre: portal.nombre, a: rutaPortal(portal.id) }] : []),
            { nombre: entrada.nombre },
          ]}
        />
      </div>

      <article className="grid items-start gap-8 pt-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <figure className="mx-auto grid w-full max-w-xl gap-2 lg:max-w-none">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black">
            <img
              src={imagen.detalle ?? imagen.archivo}
              srcSet={imagen.mediana && imagen.ancho ? `${imagen.mediana} 800w, ${imagen.detalle} ${imagen.ancho}w` : undefined}
              sizes={imagen.mediana ? "(min-width: 64rem) 34rem, min(100vw - 2rem, 36rem)" : undefined}
              alt={imagen.alt}
              width={imagen.ancho ?? 1200}
              height={imagen.alto ?? (imagen.forma === "completa" ? 900 : 1200)}
              fetchPriority="high"
              className="block h-auto max-h-[80vh] w-full object-contain [@media(hover:hover)]:motion-safe:animate-deriva"
            />
            {imagen.tipo !== "foto" && (
              <span className="absolute top-3 right-3 rounded-md border border-sol/40 bg-black/70 px-2 py-0.5 text-xs font-semibold tracking-wider text-sol uppercase">
                {ETIQUETA_IMAGEN[imagen.tipo]}
              </span>
            )}
          </div>
          <figcaption className="text-xs leading-relaxed text-text-muted">
            {ETIQUETA_IMAGEN[imagen.tipo]}: {imagen.autor}.{" "}
            <a href={imagen.url} target="_blank" rel="noreferrer" className={ENLACE}>
              {imagen.licencia}
            </a>
          </figcaption>
        </figure>

        <div className="grid gap-6">
          <header>
            <p className="sobretitulo">
              {entrada.subgrupo} · Ficha {entrada.nivel === "A" ? "completa" : entrada.nivel === "B" ? "estándar" : "breve"}
            </p>
            <h1 className="mt-1 text-4xl font-bold ancho:text-5xl">{entrada.nombre}</h1>
            <p className="mt-1 text-text-muted">{entrada.tipo}</p>
            <p lang="es" className="mt-4 hyphens-auto text-justify text-lg leading-relaxed">{entrada.resumen}</p>
            {enBitacora && (
              <p className="mt-3">
                <Link to={`/?astro=${entrada.id}`} className="font-semibold text-gold-text underline underline-offset-2">
                  Verlo girar en la bitácora
                </Link>
              </p>
            )}
            <Button variant="outline" asChild className="mt-3">
              <Link to={`/practica/${entrada.slug}`}>
                <Gamepad2 aria-hidden /> Practica este astro
              </Link>
            </Button>
          </header>

          <section aria-labelledby="vistazo">
            <h2 id="vistazo" className="mb-1 text-xl font-bold">
              De un vistazo
            </h2>
            <dl className="grid grid-cols-1 gap-x-6 min-[30rem]:grid-cols-2">
              {entrada.datos.map(([n, v]) => (
                <div key={n} className="min-w-0 border-t py-2.5">
                  <dt className="text-[0.7rem] tracking-wider text-text-muted uppercase">{n}</dt>
                  <dd className="leading-snug font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {entrada.descripcion && (
            <section aria-labelledby="desc">
              <h2 id="desc" className="mb-2 text-xl font-bold">
                Cómo es
              </h2>
              <p lang="es" className="hyphens-auto text-justify leading-relaxed text-text-muted">{entrada.descripcion}</p>
            </section>
          )}

          {entrada.mas && entrada.mas.length > 0 && (
            <section aria-labelledby="mas">
              <h2 id="mas" className="mb-2 text-xl font-bold">
                Más información
              </h2>
              <div className="grid gap-3">
                {entrada.mas.map((t, i) => (
                  <p key={i} lang="es" className="hyphens-auto text-justify leading-relaxed text-text-muted">
                    {t}
                  </p>
                ))}
              </div>
            </section>
          )}

          {entrada.curiosidades && entrada.curiosidades.length > 0 && (
            <section aria-labelledby="curio">
              <h2 id="curio" className="mb-2 text-xl font-bold">
                Curiosidades
              </h2>
              <div className="grid gap-2">
                {entrada.curiosidades.map((c, i) => (
                  <details key={i} className="group rounded-xl border bg-surface px-4 py-3 open:bg-surface-2/60">
                    <summary className="cursor-pointer list-none font-semibold marker:content-none">
                      <span className="mr-2 text-gold-text group-open:hidden">＋</span>
                      <span className="mr-2 hidden text-gold-text group-open:inline">－</span>
                      {titulo(c)}
                    </summary>
                    <p lang="es" className="mt-2 hyphens-auto text-justify leading-relaxed text-text-muted">{c}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {faltan.length > 0 && (
            <section aria-labelledby="faltan" className="rounded-xl border border-dashed bg-surface/50 px-4 py-3">
              <h2 id="faltan" className="text-base font-bold">
                Datos no hallados
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-text-muted">
                En los registros de la bitácora no se hallaron datos confirmados sobre: {faltan.join(", ").toLowerCase()}. No los inventamos: si aparecen en fuentes fiables, se agregarán.
              </p>
            </section>
          )}

          {relacionados.length > 0 && (
            <section aria-labelledby="rel">
              <h2 id="rel" className="mb-2 text-xl font-bold">
                Relacionados
              </h2>
              <ul className="flex flex-wrap gap-2">
                {relacionados.map((r) => (
                  <li key={r.slug}>
                    <Link
                      to={rutaAstro(r.slug)}
                      className="flex min-h-12 items-center gap-2 rounded-full border bg-surface py-1 pr-4 pl-1.5 text-sm font-semibold outline-none hover:border-oro focus-visible:ring-[3px] focus-visible:ring-ring/60"
                    >
                      <img src={r.miniatura} alt="" width={36} height={36} className="size-9 rounded-full object-cover" />
                      {r.nombre}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <footer className="border-t pt-4 text-xs leading-relaxed text-text-muted">
            <p>
              Fuentes:{" "}
              {entrada.fuentes.map((f, i) => (
                <span key={f.url}>
                  {i > 0 && " · "}
                  <a href={f.url} target="_blank" rel="noreferrer" className={cn(ENLACE, "inline-flex items-center gap-1")}>
                    {f.nombre}
                    <ExternalLink aria-hidden className="size-3" />
                  </a>
                </span>
              ))}
            </p>
            <p className="mt-1">
              Datos revisados: {mesYAnio(entrada.actualizado)}. Cifras redondeadas.{" "}
              <Link to={rutaCreditos} className={ENLACE}>
                Créditos y licencias
              </Link>
            </p>
          </footer>
        </div>
      </article>

      {(anterior || posterior) && (
        <nav aria-label="Recorrer en orden" className="mt-10 flex justify-between gap-3 border-t pt-4">
          {anterior ? (
            <Link
              to={rutaAstro(anterior.slug)}
              className="flex min-h-12 min-w-0 items-center gap-1 rounded-xl border bg-surface py-2 pr-4 pl-2 font-semibold hover:border-oro"
            >
              <ChevronLeft aria-hidden className="size-5 shrink-0" />
              <span className="sr-only">Anterior: </span>
              <span className="truncate">{anterior.nombre}</span>
            </Link>
          ) : (
            <span />
          )}
          {posterior && (
            <Link
              to={rutaAstro(posterior.slug)}
              className="flex min-h-12 min-w-0 items-center gap-1 rounded-xl border bg-surface py-2 pr-2 pl-4 font-semibold hover:border-oro"
            >
              <span className="sr-only">Siguiente: </span>
              <span className="truncate">{posterior.nombre}</span>
              <ChevronRight aria-hidden className="size-5 shrink-0" />
            </Link>
          )}
        </nav>
      )}
    </Contenedor>
  );
}
