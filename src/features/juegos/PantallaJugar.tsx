import { Trophy } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { Contenedor } from "@/components/Contenedor";
import { Progress } from "@/components/ui/progress";
import { useJuegos } from "@/store/juegos";
import { useBanco } from "./banco";
import { PREGUNTAS_POR_RONDA } from "./mazo";
import { clave } from "./progreso";
import { esReto, INFO_NIVELES, INFO_RETOS, NIVELES, type Reto } from "./retos";
import { TarjetasJuegos } from "./TarjetasJuegos";

export function PantallaJugar() {
  const [parametros, setParametros] = useSearchParams();
  const pedido = parametros.get("reto");
  const reto: Reto = esReto(pedido) ? pedido : "foto";
  const records = useJuegos((s) => s.records);
  const dominio = useJuegos((s) => s.dominio);
  const banco = useBanco();

  return (
    <Contenedor className="grid max-w-4xl gap-8 py-8 ancho:py-12">
      <title>Juegos · Atlas del Universo</title>
      <header className="text-center">
        <p className="sobretitulo">Pon a prueba lo que sabes</p>
        <h1 className="text-4xl font-bold ancho:text-5xl">Juegos</h1>
        <p className="mt-2 text-text-muted">Elige un reto y un nivel.</p>
      </header>

      <section aria-labelledby="titulo-reto">
        <h2 id="titulo-reto" className="mb-4 border-b pb-2 text-xl font-bold">
          Reto
        </h2>
        <TarjetasJuegos
          activo={reto}
          onElegir={(opcion) => setParametros({ reto: opcion }, { replace: true, preventScrollReset: true })}
        />
      </section>

      <section aria-labelledby="titulo-nivel">
        <div className="mb-4 border-b pb-2">
          <h2 id="titulo-nivel" className="text-xl font-bold">
            Nivel · {INFO_RETOS[reto].nombre}
          </h2>
          <p className="text-sm text-text-muted">
            Toca un nivel para jugar {PREGUNTAS_POR_RONDA} preguntas. El porcentaje son los astros que ya acertaste.
          </p>
        </div>
        {banco === null && <p role="alert">No se pudieron cargar los juegos. Revisa tu conexión y recarga.</p>}
        {banco === undefined && (
          <p role="status" className="text-text-muted">
            Preparando los juegos…
          </p>
        )}
        {banco && (
          <ul className="grid gap-2.5">
            {NIVELES.map((nivel) => {
              const marca = records[clave(reto, nivel)];
              const astros = banco.elegibles(reto, nivel);
              const acertados = astros.filter((id) => dominio[id]?.includes(reto)).length;
              const pct = astros.length ? Math.floor((acertados / astros.length) * 100) : 0;
              return (
                <li key={nivel}>
                  <Link
                    to={`/ronda/${reto}/${nivel}`}
                    className="flex min-h-16 items-center gap-4 rounded-2xl border bg-surface px-4 py-3 outline-none hover:border-oro focus-visible:ring-[3px] focus-visible:ring-ring/60"
                  >
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-full font-bold text-nivel-foreground ${INFO_NIVELES[nivel].clase}`}
                    >
                      {nivel}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{INFO_NIVELES[nivel].nombre}</span>
                      <span className="block text-sm text-text-muted tabular-nums">
                        {acertados} de {astros.length} · {pct} %
                      </span>
                      <Progress
                        value={pct}
                        aria-label={`Progreso en nivel ${INFO_NIVELES[nivel].nombre}`}
                        className="mt-1"
                      />
                    </span>
                    <span className="shrink-0 text-right text-sm text-text-muted tabular-nums">
                      {marca ? (
                        <>
                          <span className="flex items-center justify-end gap-1 font-semibold text-gold-text">
                            <Trophy aria-hidden className="size-4" />
                            <span className="sr-only">Récord: </span>
                            {marca.puntos}
                          </span>
                          {marca.aciertos}/{PREGUNTAS_POR_RONDA} aciertos
                        </>
                      ) : (
                        "Sin jugar"
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="text-center text-sm text-text-muted">
        <Link to="/mi-bitacora" className="inline-flex min-h-12 items-center font-semibold text-gold-text underline">
          Ver todo mi progreso
        </Link>
      </p>
    </Contenedor>
  );
}
