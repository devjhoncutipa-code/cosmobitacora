import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const RADIO = 44;
const CONTORNO = 2 * Math.PI * RADIO;

type Props = {
  /** De 0 a 1. */
  parte: number;
  /** Qué mide, para lectores de pantalla. */
  etiqueta: string;
  className?: string;
  children: ReactNode;
};

/** Anillo de progreso con una cifra en el centro. */
export function Anillo({ parte, etiqueta, className, children }: Props) {
  return (
    <div
      role="progressbar"
      aria-label={etiqueta}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(parte * 100)}
      className={cn("relative aspect-square shrink-0", className)}
    >
      <svg viewBox="0 0 100 100" aria-hidden className="size-full -rotate-90">
        <circle cx="50" cy="50" r={RADIO} fill="none" strokeWidth="8" className="stroke-surface-2" />
        {parte > 0 && (
          <circle
            cx="50"
            cy="50"
            r={RADIO}
            fill="none"
            strokeWidth="8"
            strokeDasharray={CONTORNO}
            // Un mínimo visible para que se note el primer país.
            strokeDashoffset={CONTORNO * (1 - Math.max(parte, 0.015))}
            className="stroke-oro"
          />
        )}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center tabular-nums">
        {children}
      </div>
    </div>
  );
}
