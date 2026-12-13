import { BookOpen, Check, Flame, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Pantalla } from "@/components/Pantalla";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { Banco } from "./banco";
import { imagenDe } from "./imagen";
import { INFO_RETOS } from "./retos";
import type { Ronda } from "./ronda";

type Props = {
  banco: Banco;
  nombre: "ronda" | "práctica";
  ronda: Ronda;
  onResponder: (opcion: string) => void;
  onAvanzar: () => void;
  onSalir: () => void;
  /** Abre la ficha del astro de la pregunta fallada. */
  onVerAstro: (id: string) => void;
};

export function VistaPregunta({ banco, nombre, ronda, onResponder, onAvanzar, onSalir, onVerAstro }: Props) {
  const { preguntas, indice, elegida, puntos, racha, ganados } = ronda;
  const pregunta = preguntas[indice];
  const astro = banco.porId.get(pregunta.id)!;
  const { reto } = pregunta;
  const { descripcion, Icono } = INFO_RETOS[reto];
  const conNombre = reto === "tipo" || reto === "constelacion";
  const respondida = elegida !== null;
  const acierto = elegida === pregunta.correcta;
  const ultima = indice === preguntas.length - 1;

  const titulo = useRef<HTMLHeadingElement>(null);
  const siguiente = useRef<HTMLButtonElement>(null);

  // Lleva el foco a lo que toca hacer, para teclado y lectores de pantalla.
  useEffect(() => titulo.current?.focus(), [indice]);
  useEffect(() => {
    if (respondida) siguiente.current?.focus();
  }, [respondida]);

  return (
    <Pantalla className="h-dvh gap-3 bajo:gap-2 apaisado:max-w-4xl apaisado:gap-2">
      <header className="flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={onSalir} aria-label={`Salir de la ${nombre}`}>
          <X aria-hidden />
        </Button>
        <div className="flex-1">
          <p className="mb-1 text-sm text-text-muted tabular-nums">
            Pregunta {indice + 1} de {preguntas.length}
          </p>
          <Progress
            value={((indice + (respondida ? 1 : 0)) / preguntas.length) * 100}
            aria-label={`Avance de la ${nombre}`}
          />
        </div>
        <div className="min-w-16 text-right tabular-nums">
          <p className="text-lg leading-tight font-bold">
            {puntos}
            <span className="sr-only"> puntos</span>
          </p>
          <p className="flex items-center justify-end gap-1 text-sm text-text-muted">
            <Flame aria-hidden className={`size-4 ${racha > 1 ? "text-danger" : ""}`} />
            <span className="sr-only">Racha: </span>
            {racha}
          </p>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3 apaisado:flex-row">
        <section className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 rounded-2xl border bg-surface p-3 text-center shadow-sm bajo:gap-1 bajo:p-2">
          {reto === "distancia" ? (
            <Icono aria-hidden className="size-14 text-gold-text bajo:size-8" strokeWidth={1.4} />
          ) : (
            <div className="relative min-h-0 w-full flex-1">
              <img
                key={astro.id}
                src={imagenDe(astro)}
                alt={conNombre ? astro.imagen.alt : "Imagen del astro que hay que adivinar"}
                className="absolute inset-0 size-full rounded-xl bg-[#05040b] object-contain"
              />
              {astro.imagen.tipo === "concepto" && (
                <span className="absolute bottom-1 left-1 rounded-md bg-black/75 px-2 py-0.5 text-[0.7rem] text-white">
                  Concepto del artista
                </span>
              )}
            </div>
          )}
          <h1 ref={titulo} tabIndex={-1} className="outline-none">
            {conNombre && <span className="block text-2xl leading-tight font-bold bajo:text-lg">{astro.nombre}</span>}
            <span
              className={
                reto === "distancia" ? "block text-2xl font-bold" : "block font-sans text-base text-text-muted"
              }
            >
              {descripcion}
            </span>
          </h1>
        </section>

        {/* En horizontal o en celulares bajos, dos columnas: queda más sitio para la imagen. */}
        <ul className="grid shrink-0 content-center gap-2 bajo:gap-1.5 apaisado:flex-[1.4] apaisado:grid-cols-2 [@media(orientation:portrait)_and_(max-height:40rem)]:grid-cols-2">
          {pregunta.opciones.map((opcion) => {
            const correcta = respondida && opcion === pregunta.correcta;
            const errada = respondida && opcion === elegida && !acierto;
            let estado = respondida ? "cursor-default text-text-muted" : "hover:bg-surface-2 active:bg-surface-2";
            if (correcta) estado = "cursor-default border-2 border-success font-semibold text-success";
            if (errada) estado = "cursor-default border-2 border-danger font-semibold text-danger";
            return (
              <li key={`${indice}-${opcion}`} className="grid apaisado:last:col-span-2 [@media(orientation:portrait)_and_(max-height:40rem)]:last:col-span-2">
                <button
                  type="button"
                  aria-disabled={respondida}
                  onClick={() => onResponder(opcion)}
                  className={`flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border bg-surface px-4 py-2 text-left text-sm leading-tight font-medium shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 ${estado}`}
                >
                  <span>{opcion}</span>
                  {correcta && <Check aria-label="Respuesta correcta" className="size-5 shrink-0" />}
                  {errada && <X aria-label="Tu respuesta, incorrecta" className="size-5 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Alto fijo: la pantalla no salta al responder. */}
      <footer className="flex min-h-14 items-center gap-3">
        <p
          role="status"
          // Al fallar, la respuesta ya se ve en verde: el texto queda para lectores de pantalla.
          className={`text-sm leading-tight font-semibold ${respondida && !acierto ? "sr-only" : "flex-1"}`}
        >
          {respondida &&
            (acierto ? (
              <span className="text-success">¡Correcto! +{ganados}</span>
            ) : (
              <span>Incorrecto. Era: {pregunta.correcta}</span>
            ))}
        </p>
        {respondida && !acierto && (
          <Button
            variant="outline"
            size="lg"
            className="min-w-0 flex-1 shrink px-2 leading-tight whitespace-normal has-[>svg]:px-2"
            onClick={() => onVerAstro(pregunta.id)}
          >
            <BookOpen aria-hidden className="max-[22rem]:hidden" /> Ver en el atlas
          </Button>
        )}
        {respondida && (
          <Button ref={siguiente} size="lg" className="px-4" onClick={onAvanzar}>
            {ultima ? "Ver resultado" : "Siguiente"}
          </Button>
        )}
      </footer>
    </Pantalla>
  );
}
