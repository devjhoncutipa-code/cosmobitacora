// Genera contenido/planetas.json (Sol + 8 planetas, nivel A) y las imágenes de public/img/astros.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, "../..");
const F = [{ nombre: "NASA, Solar System Exploration", url: "https://science.nasa.gov/solar-system/" }, { nombre: "NSSDCA, hojas de datos planetarios", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/" }];
const wiki = (t) => `https://commons.wikimedia.org/wiki/File:${t}`;
const P = [
 { id:"sol", nombre:"Sol", tipo:"Estrella", sub:"Sol", c:"The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA%27s_Solar_Dynamics_Observatory_-_20100819.jpg", autor:"NASA / SDO (AIA)", alt:"El Sol visto en ultravioleta extremo, con filamentos de plasma",
  resumen:"La estrella que ilumina y calienta todo el Sistema Solar. Contiene el 99,86 % de su masa.",
  descripcion:"El Sol es una esfera de gas caliente, sobre todo hidrógeno y helio, que brilla porque en su núcleo fusiona hidrógeno en helio y libera energía. Esa luz tarda unos ocho minutos en llegar a la Tierra. Su gravedad mantiene en órbita a los planetas, los asteroides y los cometas. Tiene unos 4600 millones de años y está en la mitad de su vida: dentro de unos 5000 millones de años se hinchará hasta convertirse en una gigante roja.",
  datos:[["Tipo","Enana amarilla (clase G2V)"],["Diámetro","1 392 700 km"],["Masa","1,989 × 10³⁰ kg"],["Temperatura en la superficie","≈ 5500 °C"],["Temperatura en el núcleo","≈ 15 millones de °C"],["Edad","≈ 4600 millones de años"],["Distancia a la Tierra","≈ 149,6 millones de km"],["Composición","≈ 73 % hidrógeno, 25 % helio"],["Rotación en el ecuador","≈ 25 días"],["Gravedad en la superficie","274 m/s² (28 veces la terrestre)"]],
  cur:["Cabrían más de un millón de Tierras dentro del Sol.","La luz que ves hoy nació en el núcleo hace decenas de miles de años y tardó solo ocho minutos en cruzar el espacio hasta nosotros.","El Sol pierde unos cuatro millones de toneladas de masa por segundo al convertirla en energía."],
  rel:["mercurio","tierra","jupiter"] },
 { id:"mercurio", nombre:"Mercurio", tipo:"Planeta rocoso", sub:"Planetas", c:"Mercury_in_true_color.jpg", autor:"NASA / JHUAPL / Carnegie Institution of Washington", alt:"Mercurio, un mundo gris lleno de cráteres",
  resumen:"El planeta más pequeño y el más cercano al Sol, con enormes cambios de temperatura entre el día y la noche.",
  descripcion:"Mercurio es un mundo rocoso y gris, lleno de cráteres como la Luna. Casi no tiene atmósfera, así que no retiene el calor: de día supera los 400 °C y de noche baja a unos −180 °C. Da la vuelta al Sol en solo 88 días, aunque su día solar dura 176 días terrestres. Tiene un núcleo de hierro muy grande, que ocupa cerca de la mitad de su volumen. La sonda MESSENGER lo estudió desde su órbita entre 2011 y 2015.",
  datos:[["Tipo","Planeta rocoso"],["Diámetro","4879 km"],["Distancia media al Sol","57,9 millones de km"],["Año (órbita)","88 días terrestres"],["Día solar","176 días terrestres"],["Temperatura","−180 °C a 430 °C"],["Gravedad","3,7 m/s²"],["Lunas","0"],["Atmósfera","Casi inexistente (exosfera)"],["Inclinación del eje","0,03°"]],
  cur:["Es más pequeño que Ganímedes y Titán, dos lunas, aunque tiene más masa que ellas.","Hay hielo de agua en cráteres de sus polos que nunca reciben luz del Sol.","En algunos lugares el Sol sale, se detiene, retrocede un poco y vuelve a salir por su órbita tan alargada."],
  rel:["sol","venus","tierra"] },
 { id:"venus", nombre:"Venus", tipo:"Planeta rocoso", sub:"Planetas", c:"PIA23791-Venus-NewlyProcessedView-20200608_(cropped).jpg", archivoCommons:"PIA23791-Venus-NewlyProcessedView-20200608 (cropped).jpg", autor:"NASA / JPL-Caltech", alt:"Venus cubierto por una capa espesa de nubes",
  resumen:"Casi gemelo de la Tierra en tamaño, pero con un efecto invernadero extremo que lo hace el planeta más caliente.",
  descripcion:"Venus se parece a la Tierra en tamaño y masa, pero es un infierno: su atmósfera de dióxido de carbono, con nubes de ácido sulfúrico, atrapa el calor y mantiene la superficie a unos 465 °C, más que en Mercurio. La presión equivale a la que hay a casi un kilómetro bajo el mar. Gira muy despacio y al revés que casi todos los planetas, así que allí el Sol sale por el oeste. Los radares de la sonda Magellan mapearon su superficie a través de las nubes.",
  datos:[["Tipo","Planeta rocoso"],["Diámetro","12 104 km"],["Distancia media al Sol","108,2 millones de km"],["Año (órbita)","225 días terrestres"],["Día solar","117 días terrestres"],["Temperatura en la superficie","≈ 465 °C"],["Presión en la superficie","≈ 92 veces la terrestre"],["Gravedad","8,9 m/s²"],["Lunas","0"],["Atmósfera","≈ 96 % dióxido de carbono"],["Rotación","Retrógrada (al revés)"]],
  cur:["Un día en Venus dura más que su año: rota una vez cada 243 días terrestres, pero orbita en 225.","Es el segundo objeto más brillante del cielo nocturno, después de la Luna.","Las sondas soviéticas Venera lograron fotografiar su superficie en 1975 y 1982 y aguantaron solo un par de horas."],
  rel:["mercurio","tierra","sol"] },
 { id:"tierra", nombre:"Tierra", tipo:"Planeta rocoso", sub:"Planetas", c:"The_Earth_seen_from_Apollo_17.jpg", autor:"NASA, tripulación del Apolo 17", alt:"La Tierra completa, vista desde el Apolo 17",
  resumen:"Nuestro hogar, el único mundo conocido con vida y con agua líquida en grandes océanos.",
  descripcion:"La Tierra es el tercer planeta desde el Sol y el único donde se ha confirmado vida. Cerca del 71 % de su superficie está cubierta por océanos y su atmósfera, rica en nitrógeno y oxígeno, nos protege de la radiación y de muchos meteoroides. Su campo magnético desvía el viento solar. La inclinación de su eje, de 23,4°, produce las estaciones. Tiene un solo satélite natural, la Luna, que estabiliza ese eje y causa las mareas.",
  datos:[["Tipo","Planeta rocoso"],["Diámetro","12 742 km"],["Distancia media al Sol","149,6 millones de km"],["Año (órbita)","365,25 días"],["Día","24 horas"],["Temperatura media","≈ 15 °C"],["Gravedad","9,8 m/s²"],["Lunas","1 (la Luna)"],["Atmósfera","78 % nitrógeno, 21 % oxígeno"],["Superficie cubierta de agua","≈ 71 %"],["Inclinación del eje","23,4°"],["Edad","≈ 4540 millones de años"]],
  cur:["Es el planeta más denso del Sistema Solar.","La famosa foto de esta ficha, «La canica azul», fue tomada por la tripulación del Apolo 17 en 1972.","Su rotación se va frenando muy poco a poco: hace 400 millones de años el año tenía unos 400 días."],
  rel:["sol","venus","marte"] },
 { id:"marte", nombre:"Marte", tipo:"Planeta rocoso", sub:"Planetas", c:"Mars_Valles_Marineris.jpeg", autor:"NASA / USGS", alt:"Marte con el gran cañón Valles Marineris",
  resumen:"El planeta rojo, frío y seco, con el volcán más alto y el cañón más largo conocidos del Sistema Solar.",
  descripcion:"Marte debe su color al óxido de hierro del suelo. Hoy es frío y tiene una atmósfera muy fina de dióxido de carbono, pero hace miles de millones de años tuvo ríos y lagos de agua líquida. Allí está el Monte Olimpo, un volcán de unos 22 km de altura, y el cañón Valles Marineris, de más de 4000 km de largo. Varios róvers, entre ellos Curiosity y Perseverance, exploran su superficie en busca de señales de vida antigua.",
  datos:[["Tipo","Planeta rocoso"],["Diámetro","6779 km"],["Distancia media al Sol","227,9 millones de km"],["Año (órbita)","687 días terrestres"],["Día","24 h 37 min"],["Temperatura media","≈ −63 °C"],["Gravedad","3,7 m/s²"],["Lunas","2 (Fobos y Deimos)"],["Atmósfera","≈ 95 % dióxido de carbono"],["Monte más alto","Monte Olimpo, ≈ 22 km"],["Inclinación del eje","25,2°"]],
  cur:["Sus dos lunas, Fobos y Deimos, tienen forma de papa y quizá son asteroides capturados.","Un día en Marte dura casi lo mismo que uno terrestre, por eso las misiones usan «soles», los días marcianos.","Las tormentas de polvo pueden cubrir todo el planeta durante semanas."],
  rel:["tierra","jupiter","sol"] },
 { id:"jupiter", nombre:"Júpiter", tipo:"Gigante gaseoso", sub:"Planetas", c:"Jupiter_and_its_shrunken_Great_Red_Spot.jpg", autor:"NASA, ESA y A. Simon (GSFC)", alt:"Júpiter con sus bandas de nubes y la Gran Mancha Roja",
  resumen:"El planeta más grande: una esfera de hidrógeno y helio con una tormenta gigante que dura siglos.",
  descripcion:"Júpiter es tan masivo que pesa más del doble que todos los demás planetas juntos. No tiene superficie sólida: bajo sus bandas de nubes, de amoníaco, el gas se vuelve cada vez más denso y caliente. La Gran Mancha Roja es una tormenta mayor que la Tierra que se observa desde hace siglos, aunque se ha ido encogiendo. Tiene un campo magnético muy potente, anillos tenues y más de noventa lunas conocidas, entre ellas las cuatro galileanas.",
  datos:[["Tipo","Gigante gaseoso"],["Diámetro","139 820 km"],["Distancia media al Sol","778,5 millones de km"],["Año (órbita)","11,86 años terrestres"],["Día","≈ 9 h 56 min"],["Masa","318 veces la de la Tierra"],["Gravedad (en las nubes)","24,8 m/s²"],["Lunas conocidas","Más de 90"],["Composición","Hidrógeno y helio"],["Temperatura en las nubes","≈ −110 °C"],["Anillos","Sí, muy tenues"]],
  cur:["Es el planeta que gira más rápido: un día dura menos de diez horas.","La Gran Mancha Roja es una tormenta que ya existía cuando se observó con los primeros telescopios.","Cabrían unas 1300 Tierras dentro de Júpiter."],
  rel:["saturno","marte","sol"] },
 { id:"saturno", nombre:"Saturno", tipo:"Gigante gaseoso", sub:"Planetas", c:"Saturn_-_HST_2019-06-20.jpg", autor:"NASA, ESA, A. Simon (GSFC), M. H. Wong (UC Berkeley) y equipo OPAL", alt:"Saturno con sus anillos, fotografiado por el telescopio Hubble",
  resumen:"El planeta de los anillos: un gigante tan poco denso que flotaría en el agua.",
  descripcion:"Saturno es un gigante de hidrógeno y helio famoso por su sistema de anillos, formado por incontables trozos de hielo de agua y roca, desde granos de polvo hasta bloques como casas. Los anillos son muy anchos pero tan finos que en algunos lugares miden solo unas decenas de metros de grosor. Su densidad es menor que la del agua. Tiene más de 140 lunas confirmadas; Titán, la mayor, posee una atmósfera espesa y lagos de metano.",
  datos:[["Tipo","Gigante gaseoso"],["Diámetro","116 460 km"],["Distancia media al Sol","1433 millones de km"],["Año (órbita)","29,4 años terrestres"],["Día","≈ 10 h 33 min"],["Masa","95 veces la de la Tierra"],["Densidad","0,69 g/cm³"],["Lunas confirmadas","Más de 140"],["Composición","Hidrógeno y helio"],["Temperatura en las nubes","≈ −140 °C"],["Inclinación del eje","26,7°"]],
  cur:["Es el único planeta menos denso que el agua.","En su polo norte hay una tormenta con forma de hexágono, descubierta por la Voyager.","La sonda Cassini lo estudió durante 13 años y terminó su misión zambulléndose en su atmósfera en 2017."],
  rel:["jupiter","urano","sol"] },
 { id:"urano", nombre:"Urano", tipo:"Gigante helado", sub:"Planetas", c:"Uranus2.jpg", autor:"NASA / JPL-Caltech (sonda Voyager 2)", alt:"Urano, de color celeste pálido, fotografiado por la sonda Voyager 2 en 1986",
  resumen:"Un gigante helado de color celeste que gira «acostado» sobre su órbita.",
  descripcion:"Urano es un gigante de hielos y gas cuyo color celeste proviene del metano de su atmósfera, que absorbe la luz roja. Su eje está inclinado casi 98°, de modo que prácticamente rueda por su órbita, y sus polos pasan décadas a oscuras y décadas a la luz. Tiene 13 anillos conocidos y 28 lunas confirmadas, con nombres tomados de obras de Shakespeare y Pope. Solo una sonda lo visitó: la Voyager 2, en 1986.",
  datos:[["Tipo","Gigante helado"],["Diámetro","50 724 km"],["Distancia media al Sol","2871 millones de km"],["Año (órbita)","84 años terrestres"],["Día","≈ 17 h 14 min"],["Inclinación del eje","97,8°"],["Temperatura en las nubes","≈ −195 °C"],["Lunas confirmadas","28"],["Anillos","13 conocidos"],["Composición","Hidrógeno, helio y metano"],["Rotación","Retrógrada (al revés)"]],
  cur:["Fue el primer planeta descubierto con telescopio, en 1781 por William Herschel.","Su polo recibe luz del Sol durante unos 42 años seguidos.","Es la atmósfera planetaria más fría medida: cerca de −224 °C."],
  rel:["neptuno","saturno","sol"] },
 { id:"neptuno", nombre:"Neptuno", tipo:"Gigante helado", sub:"Planetas", c:"Neptune_Full.jpg", archivoLocal:"neptuno-full.jpg", autor:"NASA / JPL", alt:"Neptuno, de color azul intenso, visto por la Voyager 2",
  resumen:"El planeta más lejano, azul y ventoso, con los vientos más rápidos del Sistema Solar.",
  descripcion:"Neptuno es el octavo planeta y el más lejano del Sol. Tiene un color azul intenso y una atmósfera con los vientos más veloces conocidos del Sistema Solar, que superan los 2000 km/h. Fue el primer planeta hallado con cálculos matemáticos antes de verlo en el telescopio, en 1846. La Voyager 2 lo sobrevoló en 1989 y descubrió la Gran Mancha Oscura, una tormenta que luego desapareció. Su luna mayor, Tritón, orbita al revés.",
  datos:[["Tipo","Gigante helado"],["Diámetro","49 244 km"],["Distancia media al Sol","4495 millones de km"],["Año (órbita)","164,8 años terrestres"],["Día","≈ 16 h 6 min"],["Velocidad del viento","Hasta ≈ 2100 km/h"],["Temperatura en las nubes","≈ −200 °C"],["Lunas confirmadas","16"],["Anillos","5 principales"],["Composición","Hidrógeno, helio y metano"],["Inclinación del eje","28,3°"]],
  cur:["Desde su descubrimiento en 1846 ha dado solo una vuelta completa al Sol, en 2011.","Tritón se aleja del planeta en espiral al revés y quizá fue un objeto capturado del cinturón de Kuiper.","Irradia más del doble de energía de la que recibe del Sol."],
  rel:["urano","saturno","sol"] },
];
const out = P.map((p) => ({
  id:p.id, slug:p.id, nombre:p.nombre, portal:"sistema-solar", subgrupo:p.sub, tipo:p.tipo, nivel:"A",
  resumen:p.resumen, descripcion:p.descripcion, datos:p.datos, curiosidades:p.cur, relacionados:p.rel,
  imagen:{ commons:"File:"+decodeURIComponent(p.archivoCommons ?? p.c).replace(/_/g," "), forma:"negro", tipo:"foto", alt:p.alt },
  fuentes:F, actualizado:"2026-12-09",
}));
fs.writeFileSync(path.join(aqui,"contenido/planetas.json"), JSON.stringify(out,null,1));
console.log(out.length,"fichas");
