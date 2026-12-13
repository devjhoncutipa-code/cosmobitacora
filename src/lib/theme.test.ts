import { afterEach, describe, expect, it, vi } from "vitest";
import { safeStorage } from "./safe-storage";
import { esTema, usaOscuro } from "./theme";

describe("tema", () => {
  it("respeta la elección manual por encima del sistema", () => {
    expect(usaOscuro("claro", true)).toBe(false);
    expect(usaOscuro("oscuro", false)).toBe(true);
  });

  it("sigue al sistema cuando se elige «sistema»", () => {
    expect(usaOscuro("sistema", true)).toBe(true);
    expect(usaOscuro("sistema", false)).toBe(false);
  });

  it("rechaza valores desconocidos", () => {
    expect(esTema("oscuro")).toBe(true);
    expect(esTema("dark")).toBe(false);
    expect(esTema(undefined)).toBe(false);
  });
});

describe("almacenamiento seguro", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("ignora datos dañados", () => {
    vi.stubGlobal("localStorage", { getItem: () => "{roto" });
    expect(safeStorage.getItem("x")).toBeNull();
  });

  it("no falla si el navegador lo bloquea", () => {
    const bloqueado = () => {
      throw new Error("bloqueado");
    };
    vi.stubGlobal("localStorage", {
      getItem: bloqueado,
      setItem: bloqueado,
      removeItem: bloqueado,
    });
    expect(safeStorage.getItem("x")).toBeNull();
    expect(() => safeStorage.setItem("x", "{}")).not.toThrow();
    expect(() => safeStorage.removeItem("x")).not.toThrow();
  });
});
