/** Número aleatorio en [0, 1). Se inyecta para poder repetir las pruebas. */
export type Azar = () => number;

/** Copia desordenada de una lista (Fisher-Yates). */
export function barajar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function elegir<T>(lista: readonly T[], azar: Azar): T {
  return lista[Math.floor(azar() * lista.length)];
}
