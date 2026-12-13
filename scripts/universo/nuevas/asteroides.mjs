import { wk, NASA } from "../lib-gen.mjs";
const N = NASA("https://science.nasa.gov/solar-system/asteroids/");
const _A2 = [
 { id:"apofis", nombre:"Apofis", alias:["99942 Apophis","Apophis"], tipo:"Asteroide cercano a la Tierra", c:"PIA24168-Asteroid-99942Apophis-RadarImages-20210326.jpg", forma:"completa", licencia:"Public domain", zona:[0,0.12,1,0.8], alt:"Imágenes de radar del asteroide Apofis",
  resumen:"Un asteroide de unos 340 m que pasará a unos 32 000 km de la Tierra el 13 de abril de 2029, sin riesgo de choque.",
  datos:[["Tipo","Asteroide cercano a la Tierra"],["Diámetro","≈ 340 m"],["Año (órbita)","≈ 0,89 años terrestres"],["Descubierto","2004, Kitt Peak (Arizona)"],["Paso por la Tierra","13 de abril de 2029"],["Visita prevista","OSIRIS-APEX (NASA)"]],
  rel:["bennu","didymos","eros"], f:[NASA("https://science.nasa.gov/solar-system/asteroids/apophis/","NASA, Apofis"), wk("(99942)_Apofis")] },
 { id:"kleopatra", nombre:"Kleopatra", alias:["216 Kleopatra"], tipo:"Asteroide metálico", c:"Kleopatra VLT-SPHERE - eso2113a.jpg", zona:[0.5,0,0.667,0.5], forma:"negro", alt:"Kleopatra, un asteroide con forma de hueso de perro, visto por el telescopio VLT",
  resumen:"Un asteroide metálico con forma de hueso de perro y dos pequeñas lunas.",
  datos:[["Tipo","Asteroide metálico (tipo M)"],["Longitud","≈ 270 km"],["Año (órbita)","≈ 4,7 años terrestres"],["Día","≈ 5,4 horas"],["Descubierto","1880, Johann Palisa"],["Lunas","Alexhelios y Cleoselene"]],
  rel:["vesta","psyche","eros"], f:[NASA("https://www.eso.org/public/news/eso2113/","ESO, Kleopatra"), wk("(216)_Kleopatra")] },
 { id:"steins", nombre:"Šteins", alias:["2867 Šteins","Steins"], tipo:"Asteroide", c:"2867 Šteins by Rosetta (reprocessed).png", alt:"Šteins, un asteroide con forma de diamante, visto por la sonda Rosetta",
  resumen:"Un asteroide de unos 5 km con forma de diamante, fotografiado por la sonda Rosetta en 2008.",
  datos:[["Tipo","Asteroide del cinturón principal"],["Tamaño","≈ 6,7 × 5,8 × 4,5 km"],["Año (órbita)","≈ 3,6 años terrestres"],["Descubierto","1969, Nikolai Chernykh"],["Visitado por","Rosetta (5 de septiembre de 2008)"],["Rasgo","Cadena de cráteres y un cráter de ≈ 2 km"]],
  rel:["lutetia","mathilde","c67p"], f:[NASA("https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Rosetta_s_asteroid_target_Steins","ESA, Šteins"), wk("(2867)_Šteins")] },
 { id:"toutatis", nombre:"Toutatis", alias:["4179 Toutatis"], tipo:"Asteroide cercano a la Tierra", c:"Asteroid 4179 Toutatis close-up.jpg", alt:"Toutatis, un asteroide alargado con dos lóbulos, visto por la sonda china Chang'e 2",
  resumen:"Un asteroide en forma de cacahuate que gira dando tumbos, sin un eje fijo.",
  datos:[["Tipo","Asteroide cercano a la Tierra"],["Tamaño","≈ 4,6 × 2,4 × 1,9 km"],["Año (órbita)","≈ 4 años terrestres"],["Descubierto","1989, Christian Pollas"],["Visitado por","Chang'e 2 (13 de diciembre de 2012)"],["Rotación","Caótica, con dos ejes"]],
  rel:["itokawa","eros","apofis"], f:[N, wk("(4179)_Toutatis")] },
 { id:"didymos", nombre:"Didymos", alias:["65803 Didymos"], tipo:"Asteroide binario", c:"Last image showing all of Didymos & Dimorphos by DART.png", alt:"Didymos y su pequeña luna Dimorphos, vistos por la sonda DART poco antes del impacto",
  resumen:"El asteroide doble donde la misión DART probó, en 2022, cómo desviar un asteroide.",
  datos:[["Tipo","Asteroide binario"],["Diámetro","≈ 780 m"],["Luna","Dimorphos, ≈ 160 m"],["Año (órbita)","≈ 2,1 años terrestres"],["Descubierto","1996, programa Spacewatch"],["Visitado por","DART (26 de septiembre de 2022)"]],
  rel:["dimorphos","bennu","apofis"], f:[NASA("https://science.nasa.gov/mission/dart/","NASA, DART"), wk("(65803)_Didymos")] },
 { id:"dinkinesh", nombre:"Dinkinesh", alias:["152830 Dinkinesh"], tipo:"Asteroide binario de contacto", c:"Dinkinesh First Look L'LORRI.png", alt:"Dinkinesh, un pequeño asteroide, fotografiado por la sonda Lucy",
  resumen:"Un asteroide pequeño que sorprendió a la sonda Lucy en 2023: tenía una luna, y la luna era doble.",
  datos:[["Tipo","Asteroide del cinturón principal"],["Diámetro","≈ 0,7 km"],["Luna","Selam, formada por dos lóbulos unidos"],["Descubierto","1999, programa LINEAR"],["Visitado por","Lucy (1 de noviembre de 2023)"],["Nombre","Amárico: «eres maravilloso»"]],
  rel:["didymos","dimorphos","itokawa"], f:[NASA("https://science.nasa.gov/mission/lucy/","NASA, Lucy"), wk("(152830)_Dinkinesh")] },
];

const QUITAR = {"apofis": "Paso por la Tierra", "kleopatra": "Día", "steins": "Rasgo", "toutatis": "Rotación", "didymos": "Luna", "dinkinesh": "Nombre"};
export const A2 = _A2.map((e) => ({ ...e, datos: e.datos.filter(([k]) => k !== QUITAR[e.id]) }));
