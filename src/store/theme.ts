import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { safeStorage } from "@/lib/safe-storage";
import { CLAVE_TEMA, esTema, TEMA_INICIAL, type Tema } from "@/lib/theme";

type ThemeState = {
  tema: Tema;
  cambiarTema: (tema: Tema) => void;
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      tema: TEMA_INICIAL,
      cambiarTema: (tema) => set({ tema }),
    }),
    {
      name: CLAVE_TEMA,
      storage: createJSONStorage(() => safeStorage),
      partialize: ({ tema }) => ({ tema }),
      // Ignora valores guardados que ya no sean válidos.
      merge: (guardado, actual) => {
        const tema = (guardado as Partial<ThemeState> | undefined)?.tema;
        return esTema(tema) ? { ...actual, tema } : actual;
      },
    },
  ),
);
