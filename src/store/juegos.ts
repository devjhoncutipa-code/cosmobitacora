import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { limpiarProgreso, PROGRESO_INICIAL, type Progreso } from "@/features/juegos/progreso";
import { safeStorage } from "@/lib/safe-storage";

type JuegosState = Progreso & {
  actualizar: (cambio: (p: Progreso) => Progreso) => void;
};

export const useJuegos = create<JuegosState>()(
  persist(
    (set) => ({
      ...PROGRESO_INICIAL,
      actualizar: (cambio) => set((s) => cambio(s)),
    }),
    {
      name: "atlas-universo:juegos",
      storage: createJSONStorage(() => safeStorage),
      merge: (guardado, actual) => ({ ...actual, ...limpiarProgreso(guardado) }),
    },
  ),
);
