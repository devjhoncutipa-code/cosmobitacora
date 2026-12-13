import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Contenedor } from "@/components/Contenedor";
import { Seccion } from "@/components/Seccion";
import { CREDITO_TEXTURAS } from "@/features/home/astros";
import { rutaAstro } from "@/lib/rutas";
import { cargarPortal } from "@/universo/datos";
import { PORTALES } from "@/universo/portales";
import type { Entrada } from "@/universo/tipos";

const ENLACE = "underline underline-offset-2 hover:text-text";
const TIPOS = { foto: "Foto", concepto: "Concepto del artista", diagrama: "Diagrama" } as const;

/** Autor, fuente y licencia de cada imagen. Se arma a partir de los mismos datos de las fichas. */
export function PantallaCreditos() {
  const [porPortal, setPorPortal] = useState<{ id: string; nombre: string; entradas: Entrada[] }[] | null>(null);
  useEffect(() => {
    Promise.all(
      PORTALES.map(async (p) => ({ id: p.id, nombre: p.nombre, entradas: await cargarPortal(p.categorias) })),
    ).then((r) => setPorPortal(r.filter((p) => p.entradas.length > 0)), () => setPorPortal([]));
  }, []);

  return (
    <div className="pb-14 ancho:pb-20">
      <title>Créditos y licencias · Atlas del Universo</title>
      <Contenedor className="pt-8 text-center ancho:pt-12">
        <p className="sobretitulo">Transparencia</p>
        <h1 className="mt-2 text-4xl font-bold text-balance ancho:text-5xl">Créditos y licencias</h1>
        <p className="mx-auto mt-3 max-w-2xl text-balance text-text-muted">
          Cada imagen lleva su autor, su fuente y su licencia. Los textos están escritos con palabras propias. Lo que no es una
          foto lleva la etiqueta «Concepto» o «Diagrama».
        </p>
      </Contenedor>

      {porPortal === null && (
        <p role="status" className="py-10 text-center text-text-muted">
          Cargando…
        </p>
      )}
      {porPortal?.map((p) => (
        <Seccion key={p.id} titulo={p.nombre} detalle={`${p.entradas.length} imágenes`}>
          <div className="overflow-hidden rounded-2xl border text-sm">
            <div
              aria-hidden
              className="hidden grid-cols-[1.4fr_1fr_1.6fr_1fr] gap-3 bg-surface-2 px-3 py-2 text-xs tracking-wider text-text-muted uppercase min-[40rem]:grid"
            >
              <span>Entrada</span>
              <span>Tipo</span>
              <span>Autor</span>
              <span>Licencia</span>
            </div>
            <ul>
              {p.entradas.map((e) => (
                <li
                  key={e.slug}
                  className="grid gap-x-3 gap-y-0.5 border-t px-3 py-2.5 [contain-intrinsic-size:auto_4rem] [content-visibility:auto] min-[40rem]:grid-cols-[1.4fr_1fr_1.6fr_1fr]"
                >
                  <span className="font-semibold">
                    <Link to={rutaAstro(e.slug)} className={ENLACE}>
                      {e.nombre}
                    </Link>
                  </span>
                  <span>
                    <span className="text-text-muted min-[40rem]:hidden">Tipo: </span>
                    {TIPOS[e.imagen.tipo]}
                  </span>
                  <span className="min-w-0 break-words text-text-muted">
                    <span className="min-[40rem]:hidden">Autor: </span>
                    {e.imagen.autor}
                  </span>
                  <span>
                    <span className="text-text-muted min-[40rem]:hidden">Licencia: </span>
                    <a href={e.imagen.url} target="_blank" rel="noreferrer" className={ENLACE}>
                      {e.imagen.licencia}
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Seccion>
      ))}

      <Seccion titulo="Mapas 3D y tipografías">
        <ul className="grid gap-2 text-sm">
          <li>
            Mapas de superficie de la bitácora: {CREDITO_TEXTURAS.autor},{" "}
            <a href={CREDITO_TEXTURAS.url} target="_blank" rel="noreferrer" className={ENLACE}>
              {CREDITO_TEXTURAS.licencia}
            </a>
            . Los de Urano, Neptuno y Saturno están ilustrados a partir de esos mapas.
          </li>
          <li>
            Icono de la app: foto de la Luna llena, NASA Goddard Space Flight Center,{" "}
            <a
              href="https://commons.wikimedia.org/wiki/File:Full_Moon_(5836482263).jpg"
              target="_blank"
              rel="noreferrer"
              className={ENLACE}
            >
              dominio público
            </a>
            .
          </li>
          <li>Tipografías Inter y Playfair Display, con licencia abierta OFL, guardadas en el propio sitio.</li>
        </ul>
      </Seccion>
    </div>
  );
}
