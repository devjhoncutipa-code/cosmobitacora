import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import { rutaAstro, rutaExplorar } from "@/lib/rutas";
import { cargarIndice } from "@/universo/datos";

/** Elige un astro según la fecha: todos los visitantes ven el mismo cada día. */
export function PantallaAstroDelDia() {
  const [destino, setDestino] = useState<string | null>(null);
  useEffect(() => {
    cargarIndice().then(
      (lista) => {
        const dia = Math.floor(Date.now() / 86_400_000);
        setDestino(lista.length ? rutaAstro(lista[dia % lista.length].slug) : rutaExplorar);
      },
      () => setDestino(rutaExplorar),
    );
  }, []);
  if (destino) return <Navigate to={destino} replace />;
  return (
    <p role="status" className="p-8 text-text-muted">
      Buscando el astro de hoy…
    </p>
  );
}
