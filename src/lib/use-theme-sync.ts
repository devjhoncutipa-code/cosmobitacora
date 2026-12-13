import { useEffect } from "react";
import { useThemeStore } from "@/store/theme";
import { aplicarTema, CONSULTA_OSCURO, usaOscuro } from "./theme";

/** Mantiene la página al día con el tema elegido y con el del sistema. */
export function useThemeSync() {
  const tema = useThemeStore((s) => s.tema);

  useEffect(() => {
    const sistema = window.matchMedia(CONSULTA_OSCURO);
    const actualizar = () => aplicarTema(usaOscuro(tema, sistema.matches));
    actualizar();
    sistema.addEventListener("change", actualizar);
    return () => sistema.removeEventListener("change", actualizar);
  }, [tema]);
}
