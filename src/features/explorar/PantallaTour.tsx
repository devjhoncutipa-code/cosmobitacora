import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Contenedor } from "@/components/Contenedor";
import { Button } from "@/components/ui/button";
import { rutaAstro } from "@/lib/rutas";
import { entradaPorSlug } from "@/universo/datos";
import type { Entrada } from "@/universo/tipos";

/** Diez paradas para empezar, de cerca a lejos. */
const PARADAS = ["sol", "tierra", "luna", "marte", "jupiter", "saturno", "pluton", "alfa-centauri", "via-lactea", "campo-ultraprofundo"];

export function PantallaTour() {
  const [params, setParams] = useSearchParams();
  const n = Math.min(Math.max(Number(params.get("p") ?? 1) || 1, 1), PARADAS.length);
  const [entrada, setEntrada] = useState<Entrada | null>(null);

  useEffect(() => {
    setEntrada(null);
    entradaPorSlug(PARADAS[n - 1]).then(setEntrada, () => setEntrada(null));
  }, [n]);

  const ir = (p: number) => setParams({ p: String(p) }, { preventScrollReset: true });
  const im = entrada?.imagen;
  return (
    <Contenedor className="py-8">
      <p className="sobretitulo">
        Tour guiado · parada {n} de {PARADAS.length}
      </p>
      {!entrada ? (
        <p role="status" className="mt-4 text-text-muted">
          Cargando la parada…
        </p>
      ) : (
        <div className="mt-3 grid gap-6 lg:grid-cols-2">
          <img
            src={im!.detalle ?? im!.archivo}
            srcSet={im!.mediana && im!.ancho ? `${im!.mediana} 800w, ${im!.detalle} ${im!.ancho}w` : undefined}
            sizes={im!.mediana ? "(min-width: 64rem) 34rem, min(100vw - 2rem, 36rem)" : undefined}
            alt={im!.alt}
            className="aspect-square w-full rounded-2xl border bg-[#05040b] object-contain"
          />
          <div className="flex flex-col gap-4">
            <h1 className="text-4xl font-bold">{entrada.nombre}</h1>
            <p className="text-lg">{entrada.resumen}</p>
            <dl className="grid grid-cols-2 gap-x-4">
              {entrada.datos.slice(0, 4).map(([a, b]) => (
                <div key={a} className="border-t py-2">
                  <dt className="text-[0.7rem] tracking-wider text-text-muted uppercase">{a}</dt>
                  <dd className="font-semibold">{b}</dd>
                </div>
              ))}
            </dl>
            <Link to={rutaAstro(entrada.slug)} className="inline-flex min-h-12 w-fit items-center font-semibold text-gold-text underline">
              Ver ficha completa
            </Link>
          </div>
        </div>
      )}
      <div className="mt-8 flex items-center justify-between">
        <Button variant="outline" disabled={n === 1} onClick={() => ir(n - 1)}>
          <ChevronLeft aria-hidden /> Anterior
        </Button>
        <Button disabled={n === PARADAS.length} onClick={() => ir(n + 1)}>
          Siguiente <ChevronRight aria-hidden />
        </Button>
      </div>
    </Contenedor>
  );
}
