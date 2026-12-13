import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Contenedor } from "@/components/Contenedor";
import { Seccion } from "@/components/Seccion";
import { rutaPortal } from "@/lib/rutas";
import { cargarIndice } from "@/universo/datos";
import { PORTALES } from "@/universo/portales";
import { Herramientas } from "./Herramientas";

export function PantallaExplorar() {
  const [cuentas, setCuentas] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    cargarIndice().then(
      (lista) => {
        const c: Record<string, number> = {};
        for (const i of lista) c[i.portal] = (c[i.portal] ?? 0) + 1;
        setCuentas(c);
      },
      () => setCuentas({}),
    );
  }, []);
  const total = PORTALES.reduce((s, p) => s + p.previstas, 0);

  return (
    <div className="pb-14 ancho:pb-20">
      <title>Explorar el universo · Atlas del Universo</title>
      <Contenedor className="pt-8 text-center ancho:pt-12">
        <p className="sobretitulo">Ocho portales · {total} entradas previstas</p>
        <h1 className="mt-2 text-4xl font-bold text-balance ancho:text-5xl">Explorar el universo</h1>
        <p className="mx-auto mt-3 max-w-2xl text-balance text-text-muted">
          Cada portal reúne un tipo de objeto. Entra en uno, filtra por grupo y abre cualquier ficha.
        </p>
      </Contenedor>
      <Seccion titulo="Portales">
        <ul className="grid grid-cols-1 gap-3 min-[30rem]:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {PORTALES.map(({ id, nombre, descripcion, imagen, previstas }) => {
            const hechas = cuentas?.[id] ?? 0;
            const contenido = (
              <>
                <img
                  src={`/img/astros/${imagen}.webp`}
                  srcSet={`/img/astros/${imagen}.webp 400w, /img/astros/${imagen}-g.webp 1000w`}
                  sizes="(min-width: 64rem) 25vw, (min-width: 30rem) 50vw, 100vw"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-x-0 top-0 h-[76%] w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black from-30% via-black/70 via-48% to-transparent to-78%" />
                <span className="relative mt-auto block p-4 ancho:p-5">
                  <span className="block font-display text-2xl leading-tight font-bold text-white">{nombre}</span>
                  <span className="mt-1 block text-sm text-white/80">{descripcion}</span>
                  <span className="mt-3 inline-block rounded-full border border-white/25 bg-black/50 px-2.5 py-0.5 text-xs font-semibold text-gold-text backdrop-blur-sm">
                    {hechas > 0 ? `${hechas} de ${previstas} entradas` : `${previstas} previstas`}
                  </span>
                </span>
              </>
            );
            const base = "group relative flex aspect-[4/3] min-w-0 overflow-hidden rounded-2xl border bg-black min-[30rem]:aspect-[4/5]";
            return (
              <li key={id} className="grid min-w-0">
                {hechas > 0 ? (
                  <Link to={rutaPortal(id)} className={`${base} outline-none hover:border-oro focus-visible:ring-[3px] focus-visible:ring-ring/60`}>
                    {contenido}
                  </Link>
                ) : (
                  <div className={`${base} opacity-80`}>
                    {contenido}
                    <span className="absolute top-2 right-2 rounded-md border border-frio/40 bg-black/60 px-1.5 text-[0.7rem] font-semibold tracking-wider text-frio uppercase">
                      Pronto
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Seccion>
      <Seccion titulo="Herramientas" detalle="Para entender el tamaño y la distancia de las cosas.">
        <Herramientas />
      </Seccion>
    </div>
  );
}
