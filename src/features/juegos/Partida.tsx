import { useEffect, useRef, useState } from "react";
import { useBlocker, useLocation, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { rutaAstro } from "@/lib/rutas";
import type { Banco, Pregunta } from "./banco";
import { FichaRapida } from "./FichaRapida";
import { imagenDe } from "./imagen";
import { avanzar, iniciarRonda, responder, type Ronda } from "./ronda";
import { VistaPregunta } from "./VistaPregunta";
import { VistaResultado } from "./VistaResultado";

type Props = {
  banco: Banco;
  preguntas: Pregunta[];
  nombre?: "ronda" | "práctica";
  /** Pantalla desde la que se empezó; el texto es el del botón final. */
  volver: { texto: string; ruta: string };
  onRespuesta: (pregunta: Pregunta, acierto: boolean) => void;
  /** Se llama al terminar; devuelve `true` si hay nuevo récord. */
  onTerminar: (ronda: Ronda) => boolean;
  onRepetir: () => void;
};

/** Una partida completa: preguntas, resultado, confirmación de salida y ficha del astro. */
export function Partida({ banco, preguntas, nombre = "ronda", volver, onRespuesta, onTerminar, onRepetir }: Props) {
  const [ronda, setRonda] = useState(() => iniciarRonda(preguntas));
  const [nuevoRecord, setNuevoRecord] = useState(false);
  const [ficha, setFicha] = useState<string | null>(null);
  const navegar = useNavigate();
  const { key } = useLocation();

  // Vuelve atrás en el historial; si se entró directo a esta dirección no hay «atrás» dentro de la web.
  function irAtras() {
    if (key === "default") navegar(volver.ruta, { replace: true });
    else navegar(-1);
  }

  // Descarga ya las imágenes para que cada pregunta salga al instante.
  useEffect(() => {
    for (const { id, reto } of preguntas)
      if (reto !== "distancia") new Image().src = imagenDe(banco.porId.get(id)!);
  }, [banco, preguntas]);

  // Salir pide confirmación mientras la partida no termine; con la ficha abierta, «Atrás» solo la cierra.
  const fichaAbierta = useRef(false);
  const dejarSalir = useRef(false);
  useEffect(() => {
    fichaAbierta.current = ficha !== null;
  }, [ficha]);
  const salida = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !dejarSalir.current &&
      (!ronda.terminada || fichaAbierta.current) &&
      currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    if (salida.state === "blocked" && fichaAbierta.current) {
      setFicha(null);
      salida.reset();
    }
  }, [salida]);

  function alResponder(opcion: string) {
    const siguiente = responder(ronda, opcion);
    if (siguiente === ronda) return;
    setRonda(siguiente);
    const pregunta = ronda.preguntas[ronda.indice];
    onRespuesta(pregunta, opcion === pregunta.correcta);
  }

  function alAvanzar() {
    const siguiente = avanzar(ronda);
    if (siguiente === ronda) return;
    setRonda(siguiente);
    if (siguiente.terminada) setNuevoRecord(onTerminar(siguiente));
  }

  return (
    <>
      <title>Jugando · Atlas del Universo</title>
      {ronda.terminada ? (
        <VistaResultado
          banco={banco}
          nombre={nombre}
          ronda={ronda}
          nuevoRecord={nuevoRecord}
          textoVolver={volver.texto}
          onVolver={irAtras}
          onRepetir={onRepetir}
          onVerAstro={setFicha}
        />
      ) : (
        <VistaPregunta
          banco={banco}
          nombre={nombre}
          ronda={ronda}
          onResponder={alResponder}
          onAvanzar={alAvanzar}
          onSalir={irAtras}
          onVerAstro={setFicha}
        />
      )}

      <FichaRapida
        entrada={ficha ? banco.porId.get(ficha)! : null}
        onCerrar={() => setFicha(null)}
        // Ir a la ficha completa abandonaría la partida: solo al terminar.
        onAbrirCompleta={
          ronda.terminada
            ? (slug) => {
                dejarSalir.current = true;
                navegar(rutaAstro(slug));
              }
            : undefined
        }
      />

      <Dialog
        open={salida.state === "blocked" && ficha === null}
        onOpenChange={(abierto) => !abierto && salida.reset?.()}
      >
        <DialogContent>
          <div>
            <DialogTitle>¿Salir de la {nombre}?</DialogTitle>
            <DialogDescription>
              {nombre === "ronda"
                ? "Tus aciertos y fallos ya están guardados, pero esta ronda no contará para el récord."
                : "La práctica no cuenta para récords ni porcentajes."}
            </DialogDescription>
          </div>
          <div className="grid gap-2">
            <Button onClick={() => salida.reset?.()}>Seguir jugando</Button>
            <Button variant="outline" onClick={() => salida.proceed?.()}>
              Salir
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
