import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Contenedor } from "@/components/Contenedor";
import { Button } from "@/components/ui/button";
import { rutaAstro, rutaPortal } from "@/lib/rutas";
import { cargarIndice } from "@/universo/datos";
import { PORTALES } from "@/universo/portales";
import type { ItemIndice } from "@/universo/tipos";
import { useBitacora } from "@/store/bitacora";
import { ProgresoJuegos } from "@/features/juegos/ProgresoJuegos";

export function PantallaMiBitacora() {
  const visitados = useBitacora((s) => s.visitados);
  const reiniciar = useBitacora((s) => s.reiniciar);
  const [indice, setIndice] = useState<ItemIndice[] | null>(null);
  const [seguro, setSeguro] = useState(false);

  useEffect(() => {
    cargarIndice().then(setIndice, () => setIndice([]));
  }, []);

  if (!indice)
    return (
      <Contenedor className="py-16 text-center">
        <p role="status" className="text-text-muted">
          Abriendo tu bitácora…
        </p>
      </Contenedor>
    );

  const vistos = new Set(visitados);
  const total = indice.length;
  const exploradas = indice.filter((i) => vistos.has(i.slug));

  return (
    <Contenedor className="py-8 pb-16">
      <title>Mi bitácora · Atlas del Universo</title>
      <p className="sobretitulo">Tu diario de exploración</p>
      <h1 className="mt-1 text-4xl font-bold">Mi bitácora</h1>
      <p className="mt-3 text-xl">
        Exploraste <strong className="text-gold-text">{exploradas.length}</strong> de {total} astros.
      </p>
      <p className="mt-1 max-w-2xl text-text-muted">
        Aquí está lo que exploraste y tu avance en los juegos. Se guarda solo en este dispositivo, sin cuenta. Cada astro cuenta cuando abres su ficha o lo visitas en la portada.
      </p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {PORTALES.map((p) => {
          const delPortal = indice.filter((i) => i.portal === p.id);
          const vistosPortal = delPortal.filter((i) => vistos.has(i.slug));
          const completo = delPortal.length > 0 && vistosPortal.length === delPortal.length;
          const pct = delPortal.length ? (vistosPortal.length / delPortal.length) * 100 : 0;
          return (
            <li key={p.id} className="rounded-2xl border bg-surface p-4">
              <div className="flex items-center gap-3">
                <p.Icono aria-hidden className="size-7 shrink-0 text-gold-text" strokeWidth={1.5} />
                <h2 className="min-w-0 flex-1 text-lg font-bold">
                  <Link to={rutaPortal(p.id)} className="hover:text-gold-text hover:underline">
                    {p.nombre}
                  </Link>
                </h2>
                {completo && (
                  <span className="rounded-full border border-oro px-2 py-0.5 text-xs font-semibold text-gold-text">
                    ★ Sello
                  </span>
                )}
              </div>
              <div
                role="progressbar"
                aria-label={`Progreso en ${p.nombre}`}
                aria-valuemin={0}
                aria-valuemax={delPortal.length}
                aria-valuenow={vistosPortal.length}
                className="mt-3 h-2 rounded-full bg-background"
              >
                <div className="h-full rounded-full bg-oro" style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-2 text-sm text-text-muted">
                {vistosPortal.length} de {delPortal.length}
              </p>
            </li>
          );
        })}
      </ul>

      <ProgresoJuegos />

      <h2 className="mt-10 text-2xl font-bold">Lo que has visitado</h2>
      {exploradas.length === 0 ? (
        <p className="mt-3 text-text-muted">
          Todavía no has abierto ninguna ficha.{" "}
          <Link to="/explorar" className="font-semibold text-gold-text underline">
            Empieza a explorar
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-4 flex flex-wrap gap-2">
          {exploradas.map((i) => (
            <li key={i.slug}>
              <Link
                to={rutaAstro(i.slug)}
                className="inline-flex min-h-12 items-center rounded-full border bg-surface px-4 hover:border-oro"
              >
                {i.nombre}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {visitados.length > 0 && (
        <div className="mt-10 border-t pt-6">
          {seguro ? (
            <div className="flex flex-wrap items-center gap-3">
              <p>¿Borrar todo lo que exploraste en este dispositivo?</p>
              <Button
                variant="destructive"
                onClick={() => {
                  reiniciar();
                  setSeguro(false);
                }}
              >
                Sí, borrar
              </Button>
              <Button variant="outline" onClick={() => setSeguro(false)}>
                Cancelar
              </Button>
            </div>
          ) : (
            <Button variant="outline" onClick={() => setSeguro(true)}>
              Borrar lo explorado
            </Button>
          )}
        </div>
      )}
    </Contenedor>
  );
}
