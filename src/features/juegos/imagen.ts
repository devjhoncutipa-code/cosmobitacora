import type { Entrada } from "@/universo/tipos";

/** La imagen que se muestra al jugar: la de 800 px si existe. */
export const imagenDe = ({ imagen }: Entrada) => imagen.mediana ?? imagen.detalle ?? imagen.archivo;
