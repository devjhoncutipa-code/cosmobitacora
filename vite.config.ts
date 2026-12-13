import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // «prompt»: la versión nueva espera a que la persona toque «Actualizar» (no corta una partida).
      registerType: "prompt",
      includeAssets: ["icons/favicon-32.png", "icons/apple-touch-icon.png"],
      manifest: {
        name: "Atlas del Universo",
        short_name: "Universo",
        description: "Atlas del universo en español: Sol, planetas, lunas, estrellas, galaxias y más, con fotos reales y fuentes.",
        lang: "es",
        dir: "ltr",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "any",
        background_color: "#07060F",
        theme_color: "#07060F",
        categories: ["education", "reference"],
        icons: [
          { src: "/icons/icono-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/icons/icono-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/icons/icono-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // Ligero: solo el código y los datos (JSON) quedan guardados desde el inicio.
        // Las imágenes se guardan al verlas; con la app instalada, todas (src/lib/fotos-sin-internet.ts).
        globPatterns: ["**/*.{js,css,html,svg,json,woff2}", "icons/*.png"],
        globIgnores: ["**/node_modules/**"],
        maximumFileSizeToCacheInBytes: 1024 * 1024,
        navigateFallback: "/index.html",
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith("/img/"),
            handler: "CacheFirst",
            options: {
              cacheName: "imagenes-universo",
              expiration: { maxEntries: 1000, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
