import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Contenedor } from "./Contenedor";

type Props = {
  titulo: string;
  /** Texto o enlace a la derecha del título. */
  detalle?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** Bloque de página con título y línea divisoria. */
export function Seccion({ titulo, detalle, className, children }: Props) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn("pt-10 ancho:pt-16", className)}>
      <Contenedor>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b pb-3">
          <h2 id={id} className="text-2xl font-bold ancho:text-3xl">
            {titulo}
          </h2>
          {detalle && <div className="text-sm text-text-muted">{detalle}</div>}
        </div>
        {children}
      </Contenedor>
    </section>
  );
}
