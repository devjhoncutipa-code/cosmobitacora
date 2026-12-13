// Practicar un astro desde su ficha: una pregunta por cada juego en el que sale.
import { useState } from "react";
import { Link, useParams } from "react-router";
import { Pantalla } from "@/components/Pantalla";
import { rutaAstro } from "@/lib/rutas";
import { useJuegos } from "@/store/juegos";
import type { Entrada } from "@/universo/tipos";
import { nivelDe, useBanco, type Banco } from "./banco";
import { Partida } from "./Partida";
import { anotarPractica } from "./progreso";

export function PantallaPractica() {
  const { slug = "" } = useParams();
  const banco = useBanco();
  const [numero, setNumero] = useState(0);
  const astro = banco ? [...banco.porId.values()].find((e) => e.slug === slug) : undefined;

  if (!banco || !astro || banco.retosDe(astro.id).length === 0)
    return (
      <Pantalla className="items-center justify-center text-center">
        <p role="status" className="text-text-muted">
          {banco === undefined
            ? "Preparando las preguntas…"
            : astro
              ? "Este astro todavía no entra en los juegos."
              : "No se pudo cargar la práctica."}
        </p>
        {banco !== undefined && (
          <Link to={rutaAstro(slug)} className="inline-flex min-h-12 items-center font-semibold text-gold-text underline">
            Volver a la ficha
          </Link>
        )}
      </Pantalla>
    );

  return <Practica key={`${slug}-${numero}`} banco={banco} astro={astro} onRepetir={() => setNumero((n) => n + 1)} />;
}

function Practica({ banco, astro, onRepetir }: { banco: Banco; astro: Entrada; onRepetir: () => void }) {
  const actualizar = useJuegos((s) => s.actualizar);
  const [preguntas] = useState(() =>
    banco.retosDe(astro.id).map((reto) => banco.pregunta(reto, astro.id, nivelDe(astro.id), Math.random)),
  );

  return (
    <Partida
      banco={banco}
      preguntas={preguntas}
      nombre="práctica"
      volver={{ texto: "Volver a la ficha", ruta: rutaAstro(astro.slug) }}
      onRepetir={onRepetir}
      onRespuesta={({ id, reto }, acierto) => actualizar((p) => anotarPractica(p, { id, reto, acierto }))}
      onTerminar={() => false}
    />
  );
}
