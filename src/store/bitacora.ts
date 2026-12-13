import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { safeStorage } from "@/lib/safe-storage";

type BitacoraState = {
  /** Astros visitados, en el orden de llegada. */
  visitados: string[];
  registrar: (id: string) => void;
  reiniciar: () => void;
};

export const useBitacora = create<BitacoraState>()(
  persist(
    (set) => ({
      visitados: [],
      registrar: (id) =>
        set((s) => (s.visitados.includes(id) ? s : { visitados: [...s.visitados, id] })),
      reiniciar: () => set({ visitados: [] }),
    }),
    {
      name: "atlas-universo:bitacora",
      storage: createJSONStorage(() => safeStorage),
      merge: (guardado, actual) => {
        const lista = (guardado as Partial<BitacoraState> | undefined)?.visitados;
        return Array.isArray(lista) ? { ...actual, visitados: lista.filter((v) => typeof v === "string") } : actual;
      },
    },
  ),
);
