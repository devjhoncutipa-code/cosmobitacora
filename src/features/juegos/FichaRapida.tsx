import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Entrada } from "@/universo/tipos";
import { imagenDe } from "./imagen";

type Props = {
  entrada: Entrada | null;
  onCerrar: () => void;
  onAbrirCompleta?: (slug: string) => void;
};

/** Resumen de una ficha sobre la partida, sin perderla. */
export function FichaRapida({ entrada, onCerrar, onAbrirCompleta }: Props) {
  return (
    <Dialog open={entrada !== null} onOpenChange={(abierto) => !abierto && onCerrar()}>
      {entrada && (
        <DialogContent>
          <img src={imagenDe(entrada)} alt={entrada.imagen.alt} className="max-h-52 w-full object-contain" />
          <p className="-mt-3 text-[0.7rem] text-text-muted">
            {entrada.imagen.tipo === "concepto" && "Concepto del artista · "}
            {entrada.imagen.autor} · {entrada.imagen.licencia}
          </p>
          <div>
            <DialogTitle>{entrada.nombre}</DialogTitle>
            <DialogDescription>{entrada.resumen}</DialogDescription>
          </div>
          <dl>
            {entrada.datos.slice(0, 4).map(([etiqueta, valor]) => (
              <div key={etiqueta} className="flex justify-between gap-3 border-t py-1.5 text-sm">
                <dt className="text-text-muted">{etiqueta}</dt>
                <dd className="text-right font-semibold">{valor}</dd>
              </div>
            ))}
          </dl>
          <div className="grid gap-2">
            <Button onClick={onCerrar}>Volver al juego</Button>
            {onAbrirCompleta && (
              <Button variant="outline" onClick={() => onAbrirCompleta(entrada.slug)}>
                Ver ficha completa
              </Button>
            )}
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
