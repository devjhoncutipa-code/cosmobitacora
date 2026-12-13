// Con la app instalada, guarda todas las fotos para verlas sin internet.
// En el navegador sin instalar no se descarga nada de más.
import { useEffect, useState } from "react";
import { ASTROS, TEXTURA } from "@/features/home/astros";
import { cargarPortal } from "@/universo/datos";
import { PORTALES } from "@/universo/portales";

/** La misma caché que usa el servicio (vite.config.ts). */
const CACHE = "imagenes-universo";
const A_LA_VEZ = 4;

export type Avance = { hechas: number; total: number; fin: boolean };

type Conexion = { saveData?: boolean; effectiveType?: string };

const instalada = () =>
  matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

/** Con ahorro de datos o red muy lenta no se descarga. */
const convieneDescargar = () => {
  const red = (navigator as { connection?: Conexion }).connection;
  return navigator.onLine && !red?.saveData && !red?.effectiveType?.includes("2g");
};

async function todasLasFotos(): Promise<string[]> {
  const entradas = await cargarPortal(PORTALES.flatMap((p) => p.categorias));
  const rutas = entradas.flatMap(({ imagen }) => [imagen.archivo, imagen.mediana, imagen.detalle]);
  for (const { id } of ASTROS) rutas.push(`/img/thumbs/${id}.webp`, TEXTURA(id));
  rutas.push(TEXTURA("anillo"));
  return [...new Set(rutas.filter((r): r is string => !!r))];
}

/** Descarga lo que falte; si se corta, sigue la próxima vez que se abra la app. */
async function guardar(avisar: (a: Avance) => void, parar: AbortSignal) {
  const cache = await caches.open(CACHE);
  const guardadas = new Set((await cache.keys()).map((p) => new URL(p.url).pathname));
  const faltan = (await todasLasFotos()).filter((r) => !guardadas.has(r));
  if (!faltan.length) return;

  // Pide al navegador que no borre lo guardado si falta espacio.
  await navigator.storage?.persist?.();

  const total = faltan.length;
  let siguiente = 0;
  let hechas = 0;
  let fallos = 0;
  avisar({ hechas, total, fin: false });
  const trabajar = async () => {
    // Varios fallos seguidos indican que se fue la conexión o no queda espacio.
    while (siguiente < total && fallos < 5 && !parar.aborted) {
      const ruta = faltan[siguiente++]!;
      try {
        const respuesta = await fetch(ruta, { signal: parar });
        // Solo imágenes: un archivo que no existe devolvería la página principal.
        if (!respuesta.ok || !respuesta.headers.get("content-type")?.startsWith("image/")) continue;
        await cache.put(ruta, respuesta);
        fallos = 0;
        avisar({ hechas: ++hechas, total, fin: false });
      } catch {
        fallos++;
      }
    }
  };
  await Promise.all(Array.from({ length: A_LA_VEZ }, trabajar));
  if (hechas === total) avisar({ hechas, total, fin: true });
}

/** Empieza al abrir la app instalada o justo al instalarla. */
export function useFotosSinInternet() {
  const [avance, setAvance] = useState<Avance | null>(null);
  useEffect(() => {
    if (!("caches" in window)) return;
    const control = new AbortController();
    let enCurso = false;
    const empezar = () => {
      if (enCurso || !convieneDescargar()) return;
      enCurso = true;
      guardar(setAvance, control.signal)
        .catch(() => setAvance(null))
        .finally(() => (enCurso = false));
    };
    if (instalada()) empezar();
    window.addEventListener("appinstalled", empezar);
    window.addEventListener("online", alVolver);
    function alVolver() {
      if (instalada()) empezar();
    }
    return () => {
      control.abort();
      window.removeEventListener("appinstalled", empezar);
      window.removeEventListener("online", alVolver);
    };
  }, []);
  return [avance, () => setAvance(null)] as const;
}
