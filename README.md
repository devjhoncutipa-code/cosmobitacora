# Atlas del Universo

Atlas del universo en español: se instala como app (PWA), funciona sin internet y se juega.

## Qué tiene

| Sección | Contenido |
|---|---|
| Portada | El Sol y los 8 planetas en 3D con su ficha, 12 astros destacados y los 4 juegos |
| 8 portales | Sistema Solar, Estrellas, Exoplanetas, Agujeros negros, Nebulosas y galaxias, Constelaciones, Misiones y Fenómenos: 326 fichas |
| 4 juegos | Foto, Tipo, Constelación y Distancia, con 5 niveles, récords y práctica por astro |
| Herramientas | Escala cósmica, Comparador, Tour guiado, Astro del día y Mi bitácora |

Sin cuentas, sin anuncios y sin servidor: el progreso se guarda solo en el dispositivo y se puede guardar en un archivo o reiniciar desde «Mi bitácora».

## Ejecutar

Necesitas [Node.js](https://nodejs.org).

```bash
npm install
npm run dev                            # desarrollo
npm run build                          # compilar (carpeta dist)
npx vite preview                       # probar la versión compilada
node scripts/universo/construir.mjs    # regenerar los datos
node scripts/universo/validar.mjs      # revisar licencias, fuentes y textos alternativos
```

## Fuentes y licencias

Cada ficha enlaza sus fuentes y el autor y la licencia de su imagen (dominio público o Creative Commons). El detalle está en la página «Créditos». Los niveles de dificultad de los juegos son un criterio propio.
