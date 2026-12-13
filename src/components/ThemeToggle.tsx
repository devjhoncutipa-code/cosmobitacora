import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { TEMAS, type Tema } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { useThemeStore } from "@/store/theme";

const OPCIONES: Record<Tema, { etiqueta: string; Icono: LucideIcon }> = {
  claro: { etiqueta: "Claro", Icono: Sun },
  oscuro: { etiqueta: "Oscuro", Icono: Moon },
  sistema: { etiqueta: "Sistema", Icono: Monitor },
};

/** Interruptor de tema para la cabecera (siempre sobre fondo negro). */
export function ThemeToggle({ compacto = false }: { compacto?: boolean }) {
  const tema = useThemeStore((s) => s.tema);
  const cambiarTema = useThemeStore((s) => s.cambiarTema);

  return (
    <div
      role="group"
      aria-label="Tema de color"
      className={cn("flex rounded-xl border border-oro/40 p-0.5", !compacto && "w-full")}
    >
      {TEMAS.map((opcion) => {
        const { etiqueta, Icono } = OPCIONES[opcion];
        const activa = opcion === tema;
        return (
          <button
            key={opcion}
            type="button"
            aria-pressed={activa}
            aria-label={compacto ? `Tema ${etiqueta.toLowerCase()}` : undefined}
            title={compacto ? etiqueta : undefined}
            onClick={() => cambiarTema(opcion)}
            className={cn(
              "flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-md text-sm font-medium text-marco-suave outline-none focus-visible:ring-2 focus-visible:ring-oro-claro",
              !compacto && "flex-1",
              activa && "bg-oro text-marco",
            )}
          >
            <Icono aria-hidden className="size-5" />
            {!compacto && etiqueta}
          </button>
        );
      })}
    </div>
  );
}
