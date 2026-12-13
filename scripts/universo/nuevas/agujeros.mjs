import { wk, NASA } from "../lib-gen.mjs";
const N = NASA("https://science.nasa.gov/universe/black-holes/", "NASA, agujeros negros");
export const B2 = [
 { id:"gaia-bh1", nombre:"Gaia BH1", tipo:"Agujero negro estelar", sub:"Estelares", c:"Artist's impression of the closest black hole to Earth and its Sun-like companion star.jpg", forma:"completa", t:"concepto", alt:"Concepto del artista: el agujero negro Gaia BH1 y su estrella compañera parecida al Sol",
  resumen:"El agujero negro más cercano a la Tierra que se conoce, con una estrella parecida al Sol como compañera.",
  datos:[["Distancia","≈ 1560 años luz"],["Constelación","Ofiuco"],["Masa","≈ 10 veces la del Sol"],["Compañera","Estrella parecida al Sol, órbita de ≈ 186 días"],["Descubierto","2022, telescopio Gaia"]],
  rel:["cygnus-x-1","gw150914","sagitario-a"], f:[NASA("https://noirlab.edu/public/news/noirlab2227/","NOIRLab, Gaia BH1"), wk("Gaia_BH1")] },
 { id:"ngc-4889", nombre:"NGC 4889", tipo:"Agujero negro supermasivo", sub:"Supermasivos", c:"The sleeping giant NGC 4889 (24415737923).jpg", forma:"completa", alt:"NGC 4889, una galaxia elíptica gigante que alberga un agujero negro enorme",
  resumen:"Una galaxia elíptica gigante cuyo agujero negro central es de los más grandes medidos.",
  datos:[["Distancia","≈ 300 millones de años luz"],["Galaxia","NGC 4889 (cúmulo de Coma)"],["Masa","≈ 21 000 millones de veces la del Sol (estimación incierta)"],["Constelación","Cabellera de Berenice"],["Descubierta","1785, William Herschel"]],
  rel:["ton-618","m87-agujero","centaurus-a"], f:[NASA("https://science.nasa.gov/mission/hubble/","NASA, Hubble"), wk("NGC_4889")] },
 { id:"holmberg-15a", nombre:"Holmberg 15A", tipo:"Agujero negro supermasivo", sub:"Supermasivos", c:"Holmberg 15A chandra.jpg", forma:"completa", alt:"Holmberg 15A, una galaxia elíptica gigante vista en rayos X y luz visible",
  resumen:"Una galaxia gigante cuyo agujero negro, medido en 2019, es uno de los mayores conocidos.",
  datos:[["Distancia","≈ 700 millones de años luz"],["Galaxia","Holmberg 15A (cúmulo Abell 85)"],["Masa","≈ 40 000 millones de veces la del Sol"],["Constelación","Ballena"],["Medición","2019, con el telescopio VLT"]],
  rel:["ton-618","ngc-4889","m87-agujero"], f:[NASA("https://chandra.si.edu/","Chandra, NASA"), wk("Holmberg_15A")] },
];
