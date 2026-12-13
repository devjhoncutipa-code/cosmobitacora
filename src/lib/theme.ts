export const TEMAS = ["claro", "oscuro", "sistema"] as const;
export type Tema = (typeof TEMAS)[number];

/** Debe coincidir con el script de `index.html`. */
export const CLAVE_TEMA = "atlas-reto:tema";
/** Tema de la primera visita: negro y dorado. */
export const TEMA_INICIAL: Tema = "oscuro";

export const CONSULTA_OSCURO = "(prefers-color-scheme: dark)";

/** Color de la barra del navegador en Android (token `background`). */
const COLOR_BARRA = { claro: "#F6F4FF", oscuro: "#07060F" };

export function esTema(valor: unknown): valor is Tema {
  return TEMAS.includes(valor as Tema);
}

export function usaOscuro(tema: Tema, sistemaOscuro: boolean): boolean {
  return tema === "sistema" ? sistemaOscuro : tema === "oscuro";
}

export function aplicarTema(oscuro: boolean) {
  document.documentElement.classList.toggle("dark", oscuro);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", oscuro ? COLOR_BARRA.oscuro : COLOR_BARRA.claro);
}
