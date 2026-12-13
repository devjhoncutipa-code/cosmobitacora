import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router";
import { Pantalla } from "@/components/Pantalla";
import { useJuegos } from "@/store/juegos";
import { useBanco, type Banco } from "./banco";
import { armarRonda } from "./mazo";
import { Partida } from "./Partida";
import { anotarRespuesta, anotarRonda, clave } from "./progreso";
import { esNivel, esReto, type NivelJuego, type Reto } from "./retos";

export function PantallaRonda() {
  const parametros = useParams();
  const nivel = Number(parametros.nivel);
  const [numero, setNumero] = useState(0);
  const banco = useBanco();

  if (!esReto(parametros.reto) || !esNivel(nivel)) return <Navigate to="/juegos" replace />;
  if (!banco)
    return (
      <Pantalla className="items-center justify-center text-center">
        <p role="status" className="text-text-muted">
          {banco === null ? "No se pudo cargar el juego. Revisa tu conexión y recarga." : "Preparando las preguntas…"}
        </p>
      </Pantalla>
    );

  return (
    <RondaDeNivel
      key={`${parametros.reto}-${nivel}-${numero}`}
      banco={banco}
      reto={parametros.reto}
      nivel={nivel}
      onRepetir={() => setNumero((n) => n + 1)}
    />
  );
}

type Props = { banco: Banco; reto: Reto; nivel: NivelJuego; onRepetir: () => void };

function nuevaRonda(banco: Banco, reto: Reto, nivel: NivelJuego) {
  const { mazos, pendientes } = useJuegos.getState();
  const { astros, mazo } = armarRonda(
    {
      astros: banco.elegibles(reto, nivel),
      mazo: mazos[clave(reto, nivel)] ?? [],
      pendientes: pendientes[reto] ?? [],
    },
    Math.random,
  );
  return { mazo, preguntas: astros.map((id) => banco.pregunta(reto, id, nivel, Math.random)) };
}

function RondaDeNivel({ banco, reto, nivel, onRepetir }: Props) {
  const actualizar = useJuegos((s) => s.actualizar);
  const [inicial] = useState(() => nuevaRonda(banco, reto, nivel));

  useEffect(() => {
    actualizar((p) => ({ ...p, mazos: { ...p.mazos, [clave(reto, nivel)]: inicial.mazo } }));
  }, [actualizar, inicial, reto, nivel]);

  return (
    <Partida
      banco={banco}
      preguntas={inicial.preguntas}
      volver={{ texto: "Cambiar juego o nivel", ruta: `/juegos?reto=${reto}` }}
      onRepetir={onRepetir}
      onRespuesta={({ id }, acierto) => actualizar((p) => anotarRespuesta(p, { reto, nivel, id, acierto }))}
      onTerminar={({ puntos, aciertos, mejorRacha }) => {
        const antes = useJuegos.getState().records[clave(reto, nivel)];
        actualizar((p) => anotarRonda(p, reto, nivel, { puntos, aciertos, racha: mejorRacha }));
        return puntos > (antes?.puntos ?? 0);
      }}
    />
  );
}
