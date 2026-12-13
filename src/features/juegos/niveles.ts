/**
 * Dificultad de cada astro según lo conocido que es. Asignada a mano: es un criterio propio,
 * no un dato astronómico. Lo que no aparece aquí es nivel 5.
 */
const LISTAS: [number, string][] = [
  [1, `sol mercurio venus tierra marte jupiter saturno urano neptuno pluton luna
    sirio polaris betelgeuse alfa-centauri antares vega rigel
    orion osa-mayor osa-menor cruz-del-sur escorpio leo tauro geminis
    andromeda via-lactea nebulosa-de-orion pilares-de-la-creacion pleyades nebulosa-del-cangrejo nebulosa-cabeza-de-caballo
    halley sputnik-1 apolo-11 hubble webb iss curiosity perseverance voyager
    aurora eclipse-solar eclipse-lunar perseidas gran-mancha-roja
    m87-agujero sagitario-a`],
  [2, `io europa ganimedes calisto titan encelado fobos deimos triton caronte ceres vesta
    proxima-centauri mira pulsar-del-cangrejo barnard uy-scuti
    casiopea sagitario virgo libra capricornio acuario piscis aries cancer cisne can-mayor pegaso
    nebulosa-del-anillo nebulosa-de-la-helice
    fomalhaut alnitak mizar
    sombrero remolino triangulo nube-magallanes omega-centauri
    cassini juno new-horizons viking galileo-sonda kepler chandra spitzer
    llamarada-solar hexagono-de-saturno tormenta-de-polvo-marciana chelyabinsk sn-1987a
    hale-bopp neowise c67p shoemaker-levy-9 bennu eros apofis
    trappist-1 proxima-b 51-pegasi-b cygnus-x-1 gw150914`],
  [3, `mimas japeto rea tetis dione miranda ariel umbriel titania oberon hiperion febe
    eris haumea makemake sedna arrokoth ida gaspra itokawa ryugu dimorphos psyche oumuamua
    tempel1 hyakutake ison mcnaught lovejoy wild-2 borrelly
    beta-pictoris epsilon-eridani eta-carinae sirio-b vy-canis-majoris r136a1
    lira aguila centauro perseo ofiuco
    nebulosa-ojo-de-gato nebulosa-de-la-laguna nebulosa-del-anillo-sur cosmic-cliffs-carina m13
    rueda-de-carro antenas campo-ultraprofundo primer-campo-profundo-webb tarantula velo mariposa
    osiris kepler-186f kepler-452b kepler-22b k2-18b 55-cancri-e
    pioneer-10 messenger rosetta osiris-rex parker lucy chang-e-4 mars-express maven
    nubes-noctilucentes luz-zodiacal leonidas transito-de-venus eyeccion-de-masa-coronal halo-solar
    lente-gravitacional fondo-cosmico supernova-de-tycho supernova-de-kepler cassiopeia-a
    ton-618 centaurus-a 3c-273`],
  [4, `amaltea pan atlas prometeo epimeteo jano helena calipso telesto dafnis puck nereida proteo nix hidra
    pallas hygiea mathilde lutetia kleopatra steins toutatis didymos dinkinesh
    quaoar gonggong salacia orcus chariklo
    pistol-star mu-cephei gamma-cassiopeiae rs-puppis zeta-ophiuchi r-aquarii hl-tauri t-tauri
    v838-monocerotis wr-124 r-doradus red-rectangle ss-433 vela-pulsar
    burbuja hormiga molinete cigarro m81-bode ngc-1300 trifida girasol m64 m83 m100 m22 m15
    caja-de-joyas m6-mariposa quinteto-de-stephan huevo rho-ophiuchi luna-creciente casco-de-thor
    boomerang cono medusa trompa-de-elefante
    wasp-121b kepler-16b lhs-1140b hd-189733b wasp-12b trappist-1e toi-700d psr-b1257 beta-pictoris-b
    magnetar gamma-burst kilonova duendes-rojos ngc-4889 cygnus-a ngc-1068 gaia-bh1 holmberg-15a`],
];

export const NIVEL_DE = new Map<string, number>(
  LISTAS.flatMap(([nivel, lista]) => lista.trim().split(/\s+/).map((id) => [id, nivel] as const)),
);
