import { Link } from "react-router";
import { rutaPortal } from "@/lib/rutas";
import { SECCIONES } from "@/lib/secciones";
import { PORTALES } from "@/universo/portales";
import { Contenedor } from "./Contenedor";
import { Marca } from "./Marca";

const FUENTES = [
  ["NASA", "https://science.nasa.gov"],
  ["ESA", "https://www.esa.int"],
  ["ESO", "https://www.eso.org"],
  ["Wikimedia Commons", "https://commons.wikimedia.org"],
] as const;
const TITULO = "mb-2 text-xs font-semibold tracking-[0.18em] text-oro uppercase";
const ENLACE =
  "flex min-h-12 items-center rounded-md outline-none hover:text-marco-texto focus-visible:ring-2 focus-visible:ring-oro-claro";

export function SiteFooter() {
  return (
    <footer className="border-t border-oro/35 bg-marco pb-[env(safe-area-inset-bottom)] text-sm text-marco-suave">
      <Contenedor className="grid grid-cols-2 gap-8 py-10 ancho:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="col-span-2 ancho:col-span-1">
          <Marca className="mb-2 text-marco-texto" />
          <p className="max-w-xs">
            Atlas del universo en español. Sin anuncios ni cuentas.
          </p>
        </div>

        <nav aria-label="Pie de página">
          <p className={TITULO}>Explorar</p>
          <ul>
            {SECCIONES.map(({ ruta, nombre }) => (
              <li key={ruta}>
                <Link to={ruta} className={ENLACE}>
                  {nombre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Portales">
          <p className={TITULO}>Portales</p>
          <ul>
            {PORTALES.map(({ id, nombre }) => (
              <li key={id}>
                <Link to={rutaPortal(id)} className={ENLACE}>
                  {nombre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className={TITULO}>Fuentes</p>
          <ul>
            {FUENTES.map(([nombre, url]) => (
              <li key={nombre}>
                <a href={url} target="_blank" rel="noopener noreferrer" className={ENLACE}>
                  {nombre}
                </a>
              </li>
            ))}
          </ul>
          <Link to="/creditos" className={ENLACE}>
            Ver créditos y licencias
          </Link>
        </div>
      </Contenedor>
    </footer>
  );
}
