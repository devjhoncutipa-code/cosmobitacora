import { createBrowserRouter, Navigate, Outlet, ScrollRestoration } from "react-router";
import { RouterProvider } from "react-router/dom";
import { AvisoVersion } from "@/components/AvisoVersion";
import { Pantalla } from "@/components/Pantalla";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { useThemeSync } from "@/lib/use-theme-sync";

function Raiz() {
  useThemeSync();
  return (
    <>
      <Outlet />
      <AvisoVersion />
      {/* Cada página nueva empieza arriba; al volver, donde estabas. */}
      <ScrollRestoration />
    </>
  );
}

function Cargando() {
  return (
    <Pantalla className="items-center justify-center">
      <p role="status" className="text-text-muted">
        Cargando…
      </p>
    </Pantalla>
  );
}

function Fallo() {
  return (
    <Pantalla className="items-center justify-center text-center">
      <h1 className="text-2xl font-bold">Algo salió mal</h1>
      <p className="text-text-muted">Revisa tu conexión y vuelve a cargar la página.</p>
      <Button onClick={() => window.location.assign("/")}>Volver a cargar</Button>
    </Pantalla>
  );
}

// Cada pantalla se descarga solo cuando se visita.
const router = createBrowserRouter([
  {
    element: <Raiz />,
    errorElement: <Fallo />,
    HydrateFallback: Cargando,
    children: [
      {
        element: <SiteLayout />,
        children: [
          {
            index: true,
            lazy: () =>
              import("@/features/home/PantallaInicio").then((m) => ({
                Component: m.PantallaInicio,
              })),
          },
          {
            path: "explorar",
            lazy: () =>
              import("@/features/explorar/PantallaExplorar").then((m) => ({ Component: m.PantallaExplorar })),
          },
          {
            path: "portal/:portal",
            lazy: () =>
              import("@/features/explorar/PantallaPortal").then((m) => ({ Component: m.PantallaPortal })),
          },
          {
            path: "astro/:slug",
            lazy: () =>
              import("@/features/explorar/PantallaFicha").then((m) => ({ Component: m.PantallaFicha })),
          },
          {
            path: "astro-del-dia",
            lazy: () =>
              import("@/features/explorar/PantallaAstroDelDia").then((m) => ({ Component: m.PantallaAstroDelDia })),
          },
          {
            path: "tour",
            lazy: () => import("@/features/explorar/PantallaTour").then((m) => ({ Component: m.PantallaTour })),
          },
          {
            path: "escala",
            lazy: () =>
              import("@/features/herramientas/PantallaEscala").then((m) => ({ Component: m.PantallaEscala })),
          },
          {
            path: "comparar",
            lazy: () =>
              import("@/features/herramientas/PantallaComparador").then((m) => ({ Component: m.PantallaComparador })),
          },
          {
            path: "mi-bitacora",
            lazy: () =>
              import("@/features/herramientas/PantallaMiBitacora").then((m) => ({ Component: m.PantallaMiBitacora })),
          },
          {
            path: "juegos",
            lazy: () => import("@/features/juegos/PantallaJugar").then((m) => ({ Component: m.PantallaJugar })),
          },
          {
            path: "creditos",
            lazy: () =>
              import("@/features/explorar/PantallaCreditos").then((m) => ({ Component: m.PantallaCreditos })),
          },
        ],
      },
      // La partida va sin cabecera ni pie, para que todo quepa en la pantalla.
      {
        path: "ronda/:reto/:nivel",
        lazy: () => import("@/features/juegos/PantallaRonda").then((m) => ({ Component: m.PantallaRonda })),
      },
      {
        path: "practica/:slug",
        lazy: () => import("@/features/juegos/PantallaPractica").then((m) => ({ Component: m.PantallaPractica })),
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
