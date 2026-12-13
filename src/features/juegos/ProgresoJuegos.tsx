// El apartado de juegos de «Mi bitácora»: porcentaje, récords, insignias, fallos, copia y reinicio.
import { useRef, useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { rutaAstro } from "@/lib/rutas";
import { useBitacora } from "@/store/bitacora";
import { useJuegos } from "@/store/juegos";
import { PORTALES } from "@/universo/portales";
import { Anillo } from "./Anillo";
import { useBanco } from "./banco";
import { clave, PROGRESO_INICIAL } from "./progreso";
import { crearRespaldo, leerRespaldo, nombreRespaldo, type Respaldo } from "./respaldo";
import { INFO_NIVELES, INFO_RETOS, NIVELES, RETOS } from "./retos";

const INSIGNIAS = [
  [100, "Oro", "🥇"],
  [50, "Plata", "🥈"],
  [25, "Bronce", "🥉"],
] as const;

export function ProgresoJuegos() {
  const banco = useBanco();
  const progreso = useJuegos();
  const visitados = useBitacora((s) => s.visitados);
  const [seguro, setSeguro] = useState(false);
  const [copia, setCopia] = useState<Respaldo | null>(null);
  const [aviso, setAviso] = useState("");
  const archivo = useRef<HTMLInputElement>(null);

  if (!banco)
    return (
      <p role="status" className="mt-10 text-text-muted">
        {banco === null ? "No se pudo cargar el progreso de los juegos." : "Cargando el progreso de los juegos…"}
      </p>
    );

  const jugables = [...banco.porId.keys()].filter((id) => banco.retosDe(id).length > 0);
  const aciertosDe = (id: string) => banco.retosDe(id).filter((r) => progreso.dominio[id]?.includes(r)).length;
  const dominado = (id: string) => aciertosDe(id) === banco.retosDe(id).length;
  const dominados = jugables.filter(dominado).length;
  // Cada acierto nuevo (un astro en un juego) cuenta, para que el avance se note desde el principio.
  const metas = jugables.reduce((n, id) => n + banco.retosDe(id).length, 0);
  const logradas = jugables.reduce((n, id) => n + aciertosDe(id), 0);
  const total = metas ? (logradas / metas) * 100 : 0;
  const masFallados = Object.entries(progreso.fallos)
    .filter(([id]) => banco.porId.has(id))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  function guardar() {
    const texto = crearRespaldo({ progreso: useJuegos.getState(), visitados });
    const url = URL.createObjectURL(new Blob([texto], { type: "application/json" }));
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombreRespaldo(new Date());
    enlace.click();
    // Se libera después: algunos navegadores aún no han empezado a descargar.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setAviso("Archivo guardado en tus descargas.");
  }

  async function elegirArchivo(fichero: File | undefined) {
    if (!fichero) return;
    const leido = leerRespaldo(await fichero.text());
    setCopia(leido);
    setAviso(leido ? "" : "Ese archivo no es una copia de este atlas.");
    if (archivo.current) archivo.current.value = "";
  }

  function cargar(respaldo: Respaldo) {
    useJuegos.setState(respaldo.progreso);
    useBitacora.setState({ visitados: respaldo.visitados });
    setCopia(null);
    setAviso("Progreso cargado.");
  }

  return (
    <section aria-labelledby="titulo-juegos" className="mt-12 border-t pt-8">
      <h2 id="titulo-juegos" className="text-2xl font-bold">
        Juegos
      </h2>
      <div className="mt-4 flex flex-wrap items-center gap-5">
        <Anillo parte={total / 100} etiqueta="Avance total en los juegos" className="w-32">
          <span className="text-2xl font-bold">{Math.floor(total)} %</span>
        </Anillo>
        <p className="max-w-md min-w-48 flex-1 text-text-muted">
          <strong className="text-text">{dominados}</strong> de {jugables.length} astros dominados: acertados en todos
          los juegos donde salen.
        </p>
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {RETOS.map((reto) => {
          const astros = banco.elegibles(reto);
          const acertados = astros.filter((id) => progreso.dominio[id]?.includes(reto)).length;
          const pct = astros.length ? Math.floor((acertados / astros.length) * 100) : 0;
          return (
            <li key={reto} className="rounded-2xl border bg-surface p-4">
              <h3 className="text-lg font-bold">
                <Link to={`/juegos?reto=${reto}`} className="hover:text-gold-text hover:underline">
                  {INFO_RETOS[reto].nombre}
                </Link>
              </h3>
              <Progress value={pct} aria-label={`Progreso en ${INFO_RETOS[reto].nombre}`} className="mt-2" />
              <p className="mt-2 text-sm text-text-muted">
                {acertados} de {astros.length} · {pct} %
              </p>
              <ul className="mt-2 text-sm">
                {NIVELES.map((nivel) => {
                  const marca = progreso.records[clave(reto, nivel)];
                  return (
                    <li key={nivel} className="flex justify-between gap-2 border-t py-1">
                      <span>{INFO_NIVELES[nivel].nombre}</span>
                      <span className="text-text-muted tabular-nums">
                        {marca ? `${marca.puntos} puntos · ${marca.aciertos}/10` : "Sin jugar"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-8 text-xl font-bold">Insignias</h3>
      <p className="text-sm text-text-muted">Bronce al dominar el 25 % de un portal, plata el 50 % y oro el 100 %.</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {PORTALES.map((portal) => {
          const delPortal = jugables.filter((id) => banco.porId.get(id)!.portal === portal.id);
          const pct = delPortal.length ? (delPortal.filter(dominado).length / delPortal.length) * 100 : 0;
          const insignia = INSIGNIAS.find(([meta]) => pct >= meta);
          return (
            <li key={portal.id} className="rounded-2xl border bg-surface p-3 text-center">
              <span aria-hidden className="block text-3xl">
                {insignia ? insignia[2] : "·"}
              </span>
              <span className="block text-sm font-semibold">{portal.nombre}</span>
              <span className="block text-sm text-text-muted">
                {insignia ? insignia[1] : "Sin insignia"} · {Math.floor(pct)} %
              </span>
            </li>
          );
        })}
      </ul>

      {masFallados.length > 0 && (
        <>
          <h3 className="mt-8 text-xl font-bold">Los que más fallas</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {masFallados.map(([id, veces]) => (
              <li key={id}>
                <Link
                  to={rutaAstro(banco.porId.get(id)!.slug)}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border bg-surface px-4 hover:border-oro"
                >
                  {banco.porId.get(id)!.nombre} <span className="text-sm text-danger">×{veces}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <h3 className="mt-8 text-xl font-bold">Tu progreso</h3>
      <p className="text-sm text-text-muted">Guárdalo en un archivo para no perderlo o para pasarlo a otro equipo.</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button variant="outline" onClick={guardar}>
          Guardar en un archivo
        </Button>
        <Button variant="outline" onClick={() => archivo.current?.click()}>
          Cargar un archivo
        </Button>
        <input
          ref={archivo}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => void elegirArchivo(e.target.files?.[0])}
        />
        <Button variant="outline" onClick={() => setSeguro(true)}>
          Reiniciar juegos
        </Button>
      </div>
      {copia && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p>Se reemplazará tu progreso actual por el del archivo. ¿Continuar?</p>
          <Button onClick={() => cargar(copia)}>Sí, cargar</Button>
          <Button variant="outline" onClick={() => setCopia(null)}>
            Cancelar
          </Button>
        </div>
      )}
      {seguro && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p>¿Borrar récords, porcentajes e insignias de los juegos? No se puede deshacer.</p>
          <Button
            variant="destructive"
            onClick={() => {
              useJuegos.setState(PROGRESO_INICIAL);
              setSeguro(false);
              setAviso("Juegos reiniciados.");
            }}
          >
            Sí, reiniciar
          </Button>
          <Button variant="outline" onClick={() => setSeguro(false)}>
            Cancelar
          </Button>
        </div>
      )}
      <p role="status" className="mt-3 text-sm font-semibold text-gold-text">
        {aviso}
      </p>
    </section>
  );
}
