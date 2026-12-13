export type Imagen = { archivo: string; alt: string; autor: string; fuente: string; licencia: string; url: string };

/** Sol y planetas de la portada. Cifras de las fichas técnicas de la NASA (NSSDCA). */
export type Astro = {
  id: string;
  nombre: string;
  tipo: string;
  resumen: string;
  /** Color iluminado y color en sombra del dibujo. */
  colores: [string, string];
  /** Radio del dibujo con el lienzo a 600 px (no está a escala). */
  radio: number;
  /** Distancia de la órbita como fracción del lienzo (no está a escala). */
  orbita: number;
  /** Días que tarda en dar una vuelta al Sol. */
  periodo: number;
  anillo?: boolean;
  datos: [string, string][];
  fuente: string;
};

const PLANETAS = "https://nssdc.gsfc.nasa.gov/planetary/factsheet/";

export const ASTROS: Astro[] = [
  {
    id: "sol",
    nombre: "Sol",
    tipo: "Estrella enana amarilla",
    resumen: "La estrella que sostiene todo el sistema: concentra casi toda su masa y su luz.",
    colores: ["#fff3d6", "#f5b84b"],
    radio: 30,
    orbita: 0,
    periodo: 0,
    datos: [
      ["Diámetro", "1,39 millones de km"],
      ["Temperatura en la superficie", "≈ 5500 °C"],
      ["Distancia a la Tierra", "149,6 millones de km"],
      ["Clase", "G2 V"],
    ],
    fuente: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html",
  },
  {
    id: "mercurio",
    nombre: "Mercurio",
    tipo: "Planeta rocoso",
    resumen: "El más pequeño y el más rápido: da la vuelta al Sol en menos de tres meses.",
    colores: ["#c9c3bb", "#5e5852"],
    radio: 4,
    orbita: 0.105,
    periodo: 88,
    datos: [
      ["Distancia al Sol", "57,9 millones de km"],
      ["Diámetro", "4879 km"],
      ["Vuelta al Sol", "88 días"],
      ["Temperatura media", "167 °C"],
    ],
    fuente: PLANETAS,
  },
  {
    id: "venus",
    nombre: "Venus",
    tipo: "Planeta rocoso",
    resumen: "Sus nubes atrapan el calor: es el planeta más caliente, aunque no el más cercano.",
    colores: ["#f3dca6", "#9a6f34"],
    radio: 6.5,
    orbita: 0.14,
    periodo: 224.7,
    datos: [
      ["Distancia al Sol", "108,2 millones de km"],
      ["Diámetro", "12 104 km"],
      ["Vuelta al Sol", "224,7 días"],
      ["Temperatura media", "464 °C"],
    ],
    fuente: PLANETAS,
  },
  {
    id: "tierra",
    nombre: "Tierra",
    tipo: "Planeta rocoso",
    resumen: "El único lugar donde sabemos que hay vida, con agua líquida en su superficie.",
    colores: ["#8fd0ff", "#1d4f8f"],
    radio: 7,
    orbita: 0.175,
    periodo: 365.2,
    datos: [
      ["Distancia al Sol", "149,6 millones de km"],
      ["Diámetro", "12 756 km"],
      ["Vuelta al Sol", "365,2 días"],
      ["Temperatura media", "15 °C"],
    ],
    fuente: PLANETAS,
  },
  {
    id: "marte",
    nombre: "Marte",
    tipo: "Planeta rocoso",
    resumen: "El planeta rojo: frío, seco y con el volcán más alto que se conoce.",
    colores: ["#f0a072", "#8a3a1e"],
    radio: 5,
    orbita: 0.21,
    periodo: 687,
    datos: [
      ["Distancia al Sol", "228 millones de km"],
      ["Diámetro", "6792 km"],
      ["Vuelta al Sol", "687 días"],
      ["Temperatura media", "−65 °C"],
    ],
    fuente: PLANETAS,
  },
  {
    id: "jupiter",
    nombre: "Júpiter",
    tipo: "Gigante gaseoso",
    resumen: "El más grande de todos: dentro cabrían todos los demás planetas juntos.",
    colores: ["#f1d3ae", "#9c6b45"],
    radio: 15,
    orbita: 0.27,
    periodo: 4331,
    datos: [
      ["Distancia al Sol", "778,5 millones de km"],
      ["Diámetro", "142 984 km"],
      ["Vuelta al Sol", "11,9 años"],
      ["Temperatura media", "−110 °C"],
    ],
    fuente: PLANETAS,
  },
  {
    id: "saturno",
    nombre: "Saturno",
    tipo: "Gigante gaseoso",
    resumen: "Famoso por sus anillos, hechos sobre todo de trozos de hielo y roca.",
    colores: ["#f6e2b0", "#a08350"],
    radio: 12.5,
    orbita: 0.335,
    periodo: 10747,
    anillo: true,
    datos: [
      ["Distancia al Sol", "1432 millones de km"],
      ["Diámetro", "120 536 km"],
      ["Vuelta al Sol", "29,4 años"],
      ["Temperatura media", "−140 °C"],
    ],
    fuente: PLANETAS,
  },
  {
    id: "urano",
    nombre: "Urano",
    tipo: "Gigante helado",
    resumen: "Gira casi acostado: su eje está inclinado como si hubiera recibido un gran golpe.",
    colores: ["#c8f3f5", "#3f8f9c"],
    radio: 9,
    orbita: 0.39,
    periodo: 30589,
    datos: [
      ["Distancia al Sol", "2867 millones de km"],
      ["Diámetro", "51 118 km"],
      ["Vuelta al Sol", "84 años"],
      ["Temperatura media", "−195 °C"],
    ],
    fuente: PLANETAS,
  },
  {
    id: "neptuno",
    nombre: "Neptuno",
    tipo: "Gigante helado",
    resumen: "El más lejano y ventoso: sus vientos son los más rápidos del sistema solar.",
    colores: ["#8fb0ff", "#22348f"],
    radio: 9,
    orbita: 0.44,
    periodo: 59800,
    datos: [
      ["Distancia al Sol", "4515 millones de km"],
      ["Diámetro", "49 528 km"],
      ["Vuelta al Sol", "164,8 años"],
      ["Temperatura media", "−200 °C"],
    ],
    fuente: PLANETAS,
  },
];

export const astroPorId = (id: string) => ASTROS.find((a) => a.id === id) ?? null;

/** Esfera dibujada con CSS, para tarjetas y paneles. */
export const fondoAstro = ({ colores: [luz, sombra] }: Astro) =>
  `radial-gradient(circle at 35% 32%, ${luz}, ${sombra} 72%)`;

/** Fotos reales recortadas con fondo transparente (400 px). Revisadas en Wikimedia Commons el 08/12/2026. */
export const IMAGENES: Record<string, Imagen> = {
  sol: { archivo: "/img/thumbs/sol.webp", alt: "El Sol visto en ultravioleta extremo", autor: "NASA / SDO (AIA)", fuente: "Wikimedia Commons", licencia: "Dominio público", url: "https://commons.wikimedia.org/wiki/File:The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA%27s_Solar_Dynamics_Observatory_-_20100819.jpg" },
  mercurio: { archivo: "/img/thumbs/mercurio.webp", alt: "Mercurio con sus cráteres", autor: "NASA / JHUAPL / Carnegie Institution of Washington", fuente: "Wikimedia Commons", licencia: "Dominio público", url: "https://commons.wikimedia.org/wiki/File:Mercury_in_true_color.jpg" },
  venus: { archivo: "/img/thumbs/venus.webp", alt: "Venus cubierto de nubes", autor: "NASA / JPL-Caltech", fuente: "Wikimedia Commons", licencia: "Uso libre con crédito (política de imágenes de JPL)", url: "https://commons.wikimedia.org/wiki/File:PIA23791-Venus-NewlyProcessedView-20200608.jpg" },
  tierra: { archivo: "/img/thumbs/tierra.webp", alt: "La Tierra completa vista desde el espacio", autor: "NASA, tripulación del Apolo 17", fuente: "Wikimedia Commons", licencia: "Dominio público", url: "https://commons.wikimedia.org/wiki/File:The_Earth_seen_from_Apollo_17.jpg" },
  marte: { archivo: "/img/thumbs/marte.webp", alt: "Marte con el cañón Valles Marineris", autor: "NASA / USGS", fuente: "Wikimedia Commons", licencia: "Dominio público", url: "https://commons.wikimedia.org/wiki/File:Mars_Valles_Marineris.jpeg" },
  jupiter: { archivo: "/img/thumbs/jupiter.webp", alt: "Júpiter con sus bandas y la Gran Mancha Roja", autor: "NASA, ESA y A. Simon (GSFC)", fuente: "Wikimedia Commons", licencia: "Dominio público", url: "https://commons.wikimedia.org/wiki/File:Jupiter_and_its_shrunken_Great_Red_Spot.jpg" },
  saturno: { archivo: "/img/thumbs/saturno.webp", alt: "Saturno con sus anillos abiertos, visto por el Hubble", autor: "NASA, ESA, A. Simon (GSFC), M. H. Wong (UC Berkeley) y equipo OPAL", fuente: "Wikimedia Commons", licencia: "Dominio público", url: "https://commons.wikimedia.org/wiki/File:Saturn_-_HST_2019-06-20.jpg" },
  urano: { archivo: "/img/thumbs/urano.webp", alt: "Urano, de color celeste pálido, fotografiado por la sonda Voyager 2 en 1986", autor: "NASA / JPL-Caltech (sonda Voyager 2)", fuente: "Wikimedia Commons", licencia: "Dominio público", url: "https://commons.wikimedia.org/wiki/File:Uranus2.jpg" },
  neptuno: { archivo: "/img/thumbs/neptuno.webp", alt: "Neptuno, de color azul intenso", autor: "NASA / JPL", fuente: "Wikimedia Commons", licencia: "Dominio público", url: "https://commons.wikimedia.org/wiki/File:Neptune_Full.jpg" },
};

/**
 * Cómo se dibuja cada astro en la bitácora.
 * `eje`: inclinación real del eje en grados (fichas de la NASA). `giro`: velocidad del dibujo,
 * negativa si gira al revés (Venus y Urano). `atmosfera`: color del halo.
 */
export const ASPECTO: Record<string, { eje: number; giro: number; atmosfera: string }> = {
  sol: { eje: 7.25, giro: 0.03, atmosfera: "245,184,75" },
  mercurio: { eje: 0.03, giro: 0.04, atmosfera: "170,160,150" },
  venus: { eje: 177.4, giro: -0.04, atmosfera: "240,210,140" },
  tierra: { eje: 23.4, giro: 0.06, atmosfera: "110,170,255" },
  marte: { eje: 25.2, giro: 0.06, atmosfera: "230,130,90" },
  jupiter: { eje: 3.1, giro: 0.09, atmosfera: "230,200,160" },
  saturno: { eje: 26.7, giro: 0.08, atmosfera: "230,210,160" },
  urano: { eje: 97.8, giro: -0.05, atmosfera: "150,230,235" },
  neptuno: { eje: 28.3, giro: 0.06, atmosfera: "100,140,255" },
};

/** Mapas de superficie para la esfera 3D (1024 × 512). */
export const TEXTURA = (id: string) => `/img/texturas/${id}.webp`;
export const TEXTURA_ANILLO = "/img/texturas/anillo.webp";
export const CREDITO_TEXTURAS = {
  autor: "Solar System Scope (basado en datos de la NASA)",
  licencia: "CC BY 4.0",
  url: "https://commons.wikimedia.org/wiki/File:Solarsystemscope_texture_2k_earth_daymap.jpg",
};
