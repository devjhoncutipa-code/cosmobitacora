import { Outlet } from "react-router";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** Cabecera y pie de todas las páginas, salvo las rondas del juego. */
export function SiteLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      {/* Alto mínimo: el pie queda bajo la primera pantalla y no salta mientras carga el contenido. */}
      <main className="min-h-dvh flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
