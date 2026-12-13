// Los cuatro cuadros de juegos: en la portada llevan a la página; en la página, eligen el juego.
import { Link } from "react-router";
import { INFO_RETOS, RETOS, type Reto } from "./retos";

type Props = { activo?: Reto; onElegir?: (reto: Reto) => void };

export function TarjetasJuegos({ activo, onElegir }: Props) {
  // En la portada (sin `onElegir`) van grandes, como en el Atlas Reto.
  return (
    <ul className={`grid grid-cols-2 gap-3 ancho:grid-cols-4 ${onElegir ? "" : "ancho:gap-5"}`}>
      {RETOS.map((reto) => {
        const { nombre, descripcion, Icono } = INFO_RETOS[reto];
        const elegido = reto === activo;
        const clases = `flex min-h-28 w-full flex-col items-start gap-1 rounded-2xl border p-4 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 ${
          elegido ? "border-primary bg-primary text-primary-foreground" : "bg-surface hover:border-oro"
        }`;
        const cuerpo = (
          <>
            <Icono aria-hidden className={`size-7 ${elegido ? "" : "text-gold-text"}`} />
            <span className="font-display text-lg font-bold">{nombre}</span>
            <span className={`text-sm ${elegido ? "" : "text-text-muted"}`}>{descripcion}</span>
          </>
        );
        return (
          <li key={reto} className="grid">
            {onElegir ? (
              <button type="button" aria-pressed={elegido} onClick={() => onElegir(reto)} className={clases}>
                {cuerpo}
              </button>
            ) : (
              <Link
                to={`/juegos?reto=${reto}`}
                className="flex flex-col overflow-hidden rounded-2xl border bg-surface outline-none hover:border-oro focus-visible:ring-[3px] focus-visible:ring-ring/60"
              >
                <span className="grid h-32 place-items-center border-b bg-[radial-gradient(ellipse_at_50%_100%,color-mix(in_srgb,var(--color-oro)_32%,transparent),transparent_70%)]">
                  <Icono aria-hidden className="size-11 text-gold-text" strokeWidth={1.5} />
                </span>
                <span className="flex flex-col p-4">
                  <span className="font-display text-lg font-bold">{nombre}</span>
                  <span className="text-sm text-text-muted">{descripcion}</span>
                </span>
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
