import { useEffect, useState } from "react";
import { Download, RefreshCw, WifiOff, X } from "lucide-react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { Button } from "@/components/ui/button";
import { useFotosSinInternet } from "@/lib/fotos-sin-internet";

/**
 * Registra el servicio de caché solo cuando la página ya cargó y está en reposo:
 * así la descarga de lo necesario para usar sin internet no frena la primera pantalla.
 */
export function AvisoVersion() {
  const [listo, setListo] = useState(false);
  useEffect(() => {
    const activar = () => setTimeout(() => setListo(true), 4000);
    if (document.readyState === "complete") {
      const id = activar();
      return () => clearTimeout(id);
    }
    let id: ReturnType<typeof setTimeout>;
    const alCargar = () => (id = activar());
    window.addEventListener("load", alCargar, { once: true });
    return () => {
      window.removeEventListener("load", alCargar);
      clearTimeout(id);
    };
  }, []);
  return listo ? <Avisos /> : null;
}

/** Avisos: «hay una versión nueva», avance de las fotos (app instalada) y «ya abre sin internet». */
function Avisos() {
  const {
    offlineReady: [listaSinInternet, setListaSinInternet],
    needRefresh: [hayNueva, setHayNueva],
    updateServiceWorker,
  } = useRegisterSW();

  const [fotos, cerrarFotos] = useFotosSinInternet();
  const [ocultas, setOcultas] = useState(false);
  const avance = ocultas ? null : fotos;
  const contando = !hayNueva && !!avance && !avance.fin;

  if (!listaSinInternet && !hayNueva && !avance) return null;

  return (
    <div
      // El contador no se lee en voz alta a cada foto.
      role={contando ? undefined : "status"}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-md items-center gap-3 rounded-md border border-border bg-surface p-3 text-sm shadow-lg"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      {hayNueva ? (
        <RefreshCw aria-hidden className="size-5 shrink-0 text-gold-text" />
      ) : contando ? (
        <Download aria-hidden className="size-5 shrink-0 text-gold-text" />
      ) : (
        <WifiOff aria-hidden className="size-5 shrink-0 text-gold-text" />
      )}
      <p className="flex-1">
        {hayNueva
          ? "Hay una versión nueva del atlas."
          : avance
            ? avance.fin
              ? "Listo: ya tienes todas las fotos sin internet."
              : `Guardando las fotos para verlas sin internet: ${avance.hechas} de ${avance.total}.`
            : "El atlas ya abre sin internet."}
      </p>
      {hayNueva && (
        <Button className="min-h-12" onClick={() => updateServiceWorker(true)}>
          Actualizar
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        className="size-12 shrink-0"
        aria-label="Cerrar aviso"
        onClick={() => {
          // Cerrar el contador solo lo oculta: la descarga sigue.
          if (contando) setOcultas(true);
          else cerrarFotos();
          setListaSinInternet(false);
          setHayNueva(false);
        }}
      >
        <X aria-hidden className="size-5" />
      </Button>
    </div>
  );
}
