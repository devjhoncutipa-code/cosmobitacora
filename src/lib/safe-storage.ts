import type { StateStorage } from "zustand/middleware";

/**
 * `localStorage` que nunca rompe la app: puede estar bloqueado, lleno
 * o contener datos dañados. En esos casos se usan los valores por defecto.
 */
export const safeStorage: StateStorage = {
  getItem(name) {
    try {
      const value = localStorage.getItem(name);
      if (value !== null) JSON.parse(value);
      return value;
    } catch {
      return null;
    }
  },
  setItem(name, value) {
    try {
      localStorage.setItem(name, value);
    } catch {
      // Sin espacio o bloqueado: el cambio dura solo esta sesión.
    }
  },
  removeItem(name) {
    try {
      localStorage.removeItem(name);
    } catch {
      // Bloqueado: no hay nada que borrar.
    }
  },
};
