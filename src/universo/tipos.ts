/** Tipos de los datos del Atlas del Universo. Un archivo JSON por categoría, en src/datos. */

export type TipoImagen = "foto" | "concepto" | "diagrama";

export type ImagenEntrada = {
  /** Miniatura (400 px), en /img/astros. */
  archivo: string;
  /** Imagen grande para la ficha (1200 px). */
  detalle?: string;
  /** "recorte": fondo transparente, se ve entera. "completa": foto rectangular. */
  forma: "recorte" | "negro" | "completa";
  alt: string;
  /** Tamaño en píxeles de la imagen grande (reserva su espacio en la ficha). */
  ancho?: number;
  alto?: number;
  /** Copia de 800 px de la imagen grande, para pantallas pequeñas. */
  mediana?: string;
  autor: string;
  licencia: string;
  /** Página de origen, con autor y licencia. */
  url: string;
  tipo: TipoImagen;
};

export type Fuente = { nombre: string; url: string };

export type Nivel = "A" | "B" | "C";

export type Entrada = {
  id: string;
  slug: string;
  nombre: string;
  alias?: string[];
  portal: string;
  subgrupo: string;
  tipo: string;
  nivel: Nivel;
  /** Texto corto propio. */
  resumen: string;
  /** Texto largo propio (solo niveles A y B). */
  descripcion?: string;
  /** Pares etiqueta, valor. */
  datos: [string, string][];
  curiosidades?: string[];
  /** Párrafos extra de «Más información». */
  mas?: string[];
  /** Hasta 5 slugs de otras entradas. */
  relacionados?: string[];
  imagen: ImagenEntrada;
  fuentes: Fuente[];
  /** Fecha de la última revisión, "AAAA-MM-DD". */
  actualizado: string;
};

/** Versión mínima de cada entrada, para buscar sin descargar las categorías. */
export type ItemIndice = {
  slug: string;
  nombre: string;
  alias?: string[];
  portal: string;
  subgrupo: string;
  tipo: string;
  nivel: Nivel;
  /** Archivo de categoría donde está la ficha. */
  categoria: string;
  miniatura: string;
  forma: "recorte" | "negro" | "completa";
};
