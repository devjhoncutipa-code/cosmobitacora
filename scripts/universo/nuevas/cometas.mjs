import { wk, NASA } from "../lib-gen.mjs";
const _C2 = [
 { id:"neowise", nombre:"NEOWISE", alias:["C/2020 F3"], tipo:"Cometa de periodo largo", c:"Kométa C-2020 F3 (NEOWISE).jpg", forma:"completa", alt:"El cometa NEOWISE con su cola sobre el cielo nocturno en julio de 2020",
  resumen:"El cometa que se vio a simple vista en el verano de 2020; no volverá hasta dentro de unos 6800 años.",
  datos:[["Tipo","Cometa de periodo largo"],["Núcleo","≈ 5 km"],["Periodo","≈ 6800 años"],["Descubierto","27 de marzo de 2020, telescopio espacial NEOWISE"],["Paso más cercano al Sol","3 de julio de 2020"],["Paso más cercano a la Tierra","23 de julio de 2020, ≈ 103 millones de km"]],
  rel:["hale-bopp","mcnaught","halley"], f:[NASA("https://science.nasa.gov/solar-system/comets/c-2020-f3-neowise/","NASA, NEOWISE"), wk("C/2020_F3_(NEOWISE)")] },
];

const QUITAR = {"neowise": "Paso más cercano al Sol"};
export const C2 = _C2.map((e) => ({ ...e, datos: e.datos.filter(([k]) => k !== QUITAR[e.id]) }));
