import { Menu, X } from "lucide-react";
import { useEffect } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { SECCIONES } from "@/lib/secciones";
import { cn } from "@/lib/utils";
import { Buscador } from "./Buscador";
import { Contenedor } from "./Contenedor";
import { Marca } from "./Marca";
import { ThemeToggle } from "./ThemeToggle";

const ENFOQUE = "outline-none focus-visible:ring-2 focus-visible:ring-oro-claro";

export function SiteHeader() {
  const ubicacion = useLocation();
  const navegar = useNavigate();
  // El menú del celular vive en el historial: así «Atrás» lo cierra.
  const abierto = Boolean((ubicacion.state as { menu?: boolean } | null)?.menu);

  const alternar = () => {
    if (abierto) navegar(-1);
    else
      navegar(`${ubicacion.pathname}${ubicacion.search}`, {
        state: { menu: true },
        preventScrollReset: true,
      });
  };

  useEffect(() => {
    if (!abierto) return;
    const alPulsar = (e: KeyboardEvent) => e.key === "Escape" && navegar(-1);
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [abierto, navegar]);

  const enlaces = (clase: (activo: boolean) => string) =>
    SECCIONES.map(({ ruta, nombre }) => (
      <NavLink
        key={ruta}
        to={ruta}
        // Al elegir desde el menú abierto, se sustituye su entrada del historial.
        replace={abierto}
        className={({ isActive }) => cn(ENFOQUE, clase(isActive))}
      >
        {nombre}
      </NavLink>
    ));

  return (
    <header className="border-b border-oro/35 bg-marco pt-[env(safe-area-inset-top)] text-marco-texto">
      <Contenedor className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 xl:flex-nowrap xl:gap-x-4">
        <Link to="/" replace={abierto} className={cn("mr-auto rounded-md ancho:mr-0", ENFOQUE)}>
          <Marca className="min-h-12" />
        </Link>

        <nav aria-label="Secciones" className="hidden gap-1 ancho:order-last ancho:flex ancho:w-full ancho:justify-center xl:order-none xl:mr-auto xl:w-auto xl:justify-start">
          {enlaces((activo) =>
            cn(
              "flex min-h-12 items-center border-b px-2 text-sm font-medium lg:px-3",
              activo
                ? "border-oro text-oro-claro"
                : "border-transparent text-marco-suave hover:text-marco-texto",
            ),
          )}
        </nav>

        {/* Celular: línea propia. Tableta: junto al nombre, con el menú debajo. PC: todo en una línea. */}
        <Buscador className="order-last w-full ancho:order-none ancho:w-auto ancho:flex-1 xl:w-56 xl:flex-none" />

        <div className="hidden ancho:block">
          <ThemeToggle compacto />
        </div>

        <button
          type="button"
          onClick={alternar}
          aria-expanded={abierto}
          aria-controls="menu-movil"
          aria-label={abierto ? "Cerrar el menú" : "Abrir el menú"}
          className={cn(
            "grid size-12 place-items-center rounded-xl border border-oro/40 text-oro ancho:hidden",
            ENFOQUE,
          )}
        >
          {abierto ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </Contenedor>

      {abierto && (
        <div id="menu-movil" className="border-t border-oro/20 pb-4 ancho:hidden">
          <Contenedor className="grid gap-3 pt-2">
            <nav aria-label="Secciones" className="grid">
              {enlaces((activo) =>
                cn(
                  "flex min-h-12 items-center border-b border-oro/15 text-base font-medium",
                  activo ? "text-oro-claro" : "text-marco-texto",
                ),
              )}
            </nav>
            <ThemeToggle />
          </Contenedor>
        </div>
      )}
    </header>
  );
}
