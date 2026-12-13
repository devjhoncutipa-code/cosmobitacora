import { Fragment } from "react";
import { Link } from "react-router";

type Miga = { nombre: string; a?: string };

const ENLACE =
  "inline-flex min-h-12 min-w-12 items-center justify-center rounded-md outline-none hover:text-gold-text focus-visible:ring-[3px] focus-visible:ring-ring/60";

/** Ruta de navegación de las fichas: el último elemento es la página actual y no lleva enlace. */
export function Migas({ items }: { items: Miga[] }) {
  return (
    <nav
      aria-label="Ruta de navegación"
      className="py-1 text-sm text-text-muted"
    >
      <ol className="flex flex-wrap items-center gap-x-2">
        {items.map(({ nombre, a }, i) => (
          <Fragment key={nombre}>
            {i > 0 && <li aria-hidden>›</li>}
            {a ? (
              <li>
                <Link to={a} className={ENLACE}>
                  {nombre}
                </Link>
              </li>
            ) : (
              <li aria-current="page" className="font-semibold text-text">
                {nombre}
              </li>
            )}
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
