import type { Entrada } from "./tipos";

/** Un dato que una ficha de ese tipo debería tener y cómo reconocerlo entre sus datos. */
type Esperado = { etiqueta: string; claves: RegExp; texto?: RegExp };

const E = (etiqueta: string, claves: RegExp, texto?: RegExp): Esperado => ({ etiqueta, claves, texto });

const DIAMETRO = E("Tamaño", /di[aá]metro|tama[nñ]o|longitud|n[uú]cleo|radio|extensi[oó]n/i);
const DISTANCIA = E("Distancia", /distancia/i);
const ORBITA = E("Duración del año u órbita", /[oó]rbita|a[nñ]o|periodo|per[ií]odo/i, /vuelta|[oó]rbita|orbita|a[nñ]os? en/i);
const DESCUBRIMIENTO = E("Descubrimiento", /descubiert|detectad|descubrimiento|fecha|lanzamiento|lanzad/i, /descubiert|descubri|detect|se vio|observ|fotografi/i);
const VISITA = E("Naves que la visitaron", /visitad|misi[oó]n|sonda|observad|imagen/i, /sonda|nave|misi[oó]n|sobrevol|aterriz|telescopio/i);
const CONSTELACION = E("Constelación", /constelaci[oó]n/i, /constelaci[oó]n| en (el|la) [A-ZÁÉÍÓÚ]/i);

/** Datos que se esperan según el tipo de ficha. */
function esperados(e: Entrada): Esperado[] {
  switch (e.portal) {
    case "sistema-solar":
      if (e.subgrupo === "Lunas") return [DIAMETRO, E("Planeta que orbita", /distancia a|tipo/i), ORBITA, DESCUBRIMIENTO, E("Gravedad o atmósfera", /gravedad|atm[oó]sfera/i), VISITA];
      if (e.subgrupo === "Asteroides" || e.subgrupo === "Cometas") return [DIAMETRO, ORBITA, DESCUBRIMIENTO, VISITA, E("Composición", /composici[oó]n|tipo|estructura|superficie/i)];
      return [DIAMETRO, DISTANCIA, ORBITA, E("Duración del día", /d[ií]a|rotaci[oó]n/i), DESCUBRIMIENTO, VISITA, E("Temperatura", /temperatura/i)];
    case "estrellas":
      return [DISTANCIA, CONSTELACION, E("Tamaño o masa", /tama[nñ]o|masa|radio/i), E("Temperatura o tipo", /temperatura|tipo|clase/i), E("Brillo", /brillo|luminosidad/i), E("Edad", /edad/i)];
    case "exoplanetas":
      return [DISTANCIA, CONSTELACION, ORBITA, E("Tamaño o masa", /tama[nñ]o|masa|radio/i), E("Estrella que orbita", /estrella|sistema/i), DESCUBRIMIENTO];
    case "agujeros-negros":
      return [DISTANCIA, E("Masa", /masa/i), E("Galaxia o constelación", /galaxia|constelaci[oó]n/i), DESCUBRIMIENTO];
    case "nebulosas-galaxias":
      return [DISTANCIA, CONSTELACION, DIAMETRO, E("Número de catálogo", /cat[aá]logo|messier|ngc|designaci[oó]n/i), DESCUBRIMIENTO];
    case "constelaciones":
      return [E("Estrellas principales", /estrella/i), E("Visible desde", /visible|mejor [eé]poca/i), E("Nombre latino", /latino/i), E("Objeto destacado", /objeto|asterismo/i)];
    case "misiones":
      return [E("Fecha de lanzamiento", /lanzamiento|lanzad|fecha/i), E("Agencia", /agencia|pa[ií]s|organi/i), E("Objetivo", /objetivo|destino|misi[oó]n|tipo/i), E("Estado", /estado|resultado|fin/i)];
    default:
      return [DISTANCIA, DESCUBRIMIENTO];
  }
}

/** Qué datos esperados no aparecen en la ficha. No se inventan: se avisa que no se hallaron. */
export function datosNoHallados(e: Entrada): string[] {
  if (e.nivel === "A") return []; // Sol y planetas: ficha completa
  const nombres = e.datos.map(([n]) => n);
  const texto = [e.resumen, e.descripcion, ...(e.mas ?? []), ...(e.curiosidades ?? [])].join(" ");
  return esperados(e)
    .filter(({ claves, texto: t }) => !nombres.some((n) => claves.test(n)) && !(t && t.test(texto)))
    .map((x) => x.etiqueta);
}
