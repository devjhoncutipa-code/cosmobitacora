import { BookOpen, Trophy } from "lucide-react";
import { useEffect, useRef } from "react";
import { Pantalla } from "@/components/Pantalla";
import { Button } from "@/components/ui/button";
import type { Banco } from "./banco";
import { INFO_RETOS } from "./retos";
import type { Ronda } from "./ronda";

type Props = {
  banco: Banco;
  nombre: "ronda" | "práctica";
  ronda: Ronda;
  nuevoRecord: boolean;
  textoVolver: string;
  onVolver: () => void;
  onRepetir: () => void;
  onVerAstro: (id: string) => void;
};

export function VistaResultado({ banco, nombre, ronda, nuevoRecord, textoVolver, onVolver, onRepetir, onVerAstro }: Props) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => titulo.current?.focus(), []);

  const datos = [
    { nombre: "Puntos", valor: ronda.puntos },
    { nombre: "Aciertos", valor: `${ronda.aciertos}/${ronda.preguntas.length}` },
    { nombre: "Mejor racha", valor: ronda.mejorRacha },
  ];

  return (
    <Pantalla>
      <h1 ref={titulo} tabIndex={-1} className="text-3xl font-bold outline-none">
        {nombre === "ronda" ? "Ronda" : "Práctica"} terminada
      </h1>

      {nuevoRecord && (
        <p className="flex items-center gap-2 rounded-2xl border-2 border-oro bg-surface p-3 font-semibold">
          <Trophy aria-hidden className="text-gold-text" /> ¡Nuevo récord!
        </p>
      )}

      <dl className="grid grid-cols-3 gap-3">
        {datos.map(({ nombre, valor }) => (
          <div key={nombre} className="flex flex-col items-center rounded-2xl border bg-surface p-3 text-center">
            {/* El número va arriba para que las tres tarjetas queden alineadas. */}
            <dt className="order-last text-sm text-text-muted">{nombre}</dt>
            <dd className="text-2xl font-bold tabular-nums">{valor}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="titulo-fallos" className="flex-1">
        <h2 id="titulo-fallos" className="mb-3 text-lg font-semibold">
          {ronda.fallados.length ? "Para repasar" : "¡Sin fallos!"}
        </h2>
        <ul className="grid gap-2">
          {ronda.fallados.map(({ id, reto, correcta }) => {
            const astro = banco.porId.get(id)!;
            return (
              <li key={`${id}-${reto}`}>
                <button
                  type="button"
                  onClick={() => onVerAstro(id)}
                  className="flex min-h-16 w-full items-center gap-3 rounded-2xl border bg-surface p-3 text-left outline-none hover:border-oro focus-visible:ring-[3px] focus-visible:ring-ring/60"
                >
                  <img src={astro.imagen.archivo} alt="" className="h-12 w-16 shrink-0 object-contain" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{astro.nombre}</span>
                    {reto !== "foto" && reto !== "distancia" && (
                      <span className="block text-sm text-text-muted">
                        {INFO_RETOS[reto].nombre}: {correcta}
                      </span>
                    )}
                  </span>
                  <BookOpen aria-hidden className="size-5 shrink-0 text-gold-text" />
                  <span className="sr-only">Ver en el atlas</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-2">
        <Button size="lg" onClick={onRepetir}>
          Jugar otra vez
        </Button>
        <Button size="lg" variant="outline" onClick={onVolver}>
          {textoVolver}
        </Button>
      </div>
    </Pantalla>
  );
}
