import { lazy, Suspense, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Contenedor } from "@/components/Contenedor";
import { Seccion } from "@/components/Seccion";
import { TarjetasJuegos } from "@/features/juegos/TarjetasJuegos";
import { useBitacora } from "@/store/bitacora";
import { astroPorId } from "./astros";
import { Destacados } from "./Destacados";
import { PanelAstro } from "./PanelAstro";

// El planeta se descarga después de mostrar el texto de la portada.
const Bitacora = lazy(() => import("./Bitacora"));

function Hueco() {
  return (
    <div className="grid aspect-square w-full max-w-(--lado-globo) place-items-center">
      <p role="status" className="text-sm text-text-muted">
        Preparando los planetas…
      </p>
    </div>
  );
}

export function PantallaInicio() {
  const [parametros, setParametros] = useSearchParams();
  const destino = astroPorId(parametros.get("astro") ?? "")?.id ?? "tierra";
  const [actual, setActual] = useState<string | null>(null);
  const registrar = useBitacora((s) => s.registrar);

  const elegir = (id: string) => setParametros({ astro: id }, { replace: true, preventScrollReset: true });
  const llegada = (id: string) => {
    setActual(id);
    registrar(id);
  };

  return (
    <div className="pb-14 ancho:pb-20">
      <title>Atlas del Universo</title>

      <section className="border-b bg-[radial-gradient(ellipse_at_30%_70%,color-mix(in_srgb,var(--color-oro)_18%,transparent),transparent_65%)] py-10 ancho:py-12 apaisado:py-4">
        <Contenedor className="text-center">
          <p className="sobretitulo">Atlas del universo · 326 astros</p>
          <h1 className="mx-auto mt-3 max-w-5xl text-4xl leading-tight font-bold text-balance ancho:text-5xl apaisado:mt-1 apaisado:text-2xl">
            Gira los planetas y <em className="font-medium text-gold-text">descubre cada astro</em>
          </h1>
          <p className="mx-auto mt-3 max-w-3xl text-balance text-text-muted apaisado:hidden">
            Arrastra para girar, elige otro planeta con los botones y mira sus datos. También puedes buscar cualquier astro
            arriba.
          </p>
        </Contenedor>

        <Contenedor className="mt-6 grid items-center gap-6 apaisado:mt-3 apaisado:grid-cols-2 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col items-center gap-4">
            <Suspense fallback={<Hueco />}>
              <Bitacora destino={destino} onElegir={elegir} onLlegada={llegada} />
            </Suspense>
          </div>

          <div className="min-w-0 scroll-mt-4">
            <PanelAstro astro={actual ? astroPorId(destino) : null} />
          </div>
        </Contenedor>
      </section>

      <Seccion
        titulo="Astros destacados"
        detalle={
          <Link to="/explorar" className="inline-flex min-h-11 items-center font-semibold text-gold-text hover:underline">
            Ver los 326 astros →
          </Link>
        }
      >
        <Destacados />
      </Seccion>

      <Seccion titulo="Juegos" detalle="Cuatro retos y cinco niveles.">
        <TarjetasJuegos />
      </Seccion>
    </div>
  );
}
