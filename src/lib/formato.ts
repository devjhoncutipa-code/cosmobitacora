const NUMERO = new Intl.NumberFormat("es", { maximumFractionDigits: 2 });
const MES = new Intl.DateTimeFormat("es", { month: "long", year: "numeric", timeZone: "UTC" });

const PORCENTAJE = new Intl.NumberFormat("es", { style: "percent", maximumFractionDigits: 1 });
const FECHA = new Intl.DateTimeFormat("es", { dateStyle: "long" });

export const numero = (valor: number) => NUMERO.format(valor);

/** 0,5 → «50 %». */
export const porcentaje = (parte: number) => PORCENTAJE.format(parte);

/** «29 de noviembre de 2026», en la hora del dispositivo. */
export const fechaLarga = (fecha: Date) => FECHA.format(fecha);

/** «2026-11-28» → «noviembre de 2026». */
export const mesYAnio = (fecha: string) => MES.format(new Date(fecha));

export const capitalizar = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);
