/**
 * Esfera con textura pintada píxel a píxel en un canvas 2D (sin WebGL ni librerías).
 * La orientación es una matriz 3 × 3 (del cuerpo a la vista), así se puede girar en cualquier dirección.
 * Ejes de la vista: x a la derecha, y hacia arriba, z hacia quien mira.
 */
export type Textura = { ancho: number; alto: number; px: Uint8ClampedArray };
export type Matriz = number[]; // 9 números, por filas

export async function cargarTextura(url: string): Promise<Textura> {
  const imagen = new Image();
  imagen.src = url;
  await imagen.decode();
  const lienzo = document.createElement("canvas");
  lienzo.width = imagen.naturalWidth;
  lienzo.height = imagen.naturalHeight;
  const ctx = lienzo.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(imagen, 0, 0);
  return { ancho: lienzo.width, alto: lienzo.height, px: ctx.getImageData(0, 0, lienzo.width, lienzo.height).data };
}

// --- Matrices
export const multiplicar = (a: Matriz, b: Matriz): Matriz => {
  const r = new Array(9).fill(0);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++) r[i * 3 + j] += a[i * 3 + k] * b[k * 3 + j];
  return r;
};
export const girarX = (t: number): Matriz => {
  const [c, s] = [Math.cos(t), Math.sin(t)];
  return [1, 0, 0, 0, c, -s, 0, s, c];
};
export const girarY = (t: number): Matriz => {
  const [c, s] = [Math.cos(t), Math.sin(t)];
  return [c, 0, s, 0, 1, 0, -s, 0, c];
};
export const girarZ = (t: number): Matriz => {
  const [c, s] = [Math.cos(t), Math.sin(t)];
  return [c, -s, 0, s, c, 0, 0, 0, 1];
};

/** Corrige el error acumulado para que la matriz siga siendo un giro puro. */
export function enderezar(m: Matriz): Matriz {
  const x = [m[0], m[3], m[6]];
  let n = Math.hypot(...x);
  x.forEach((v, i) => (x[i] = v / n));
  const y = [m[1], m[4], m[7]];
  const p = x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  y.forEach((v, i) => (y[i] = v - p * x[i]));
  n = Math.hypot(...y);
  y.forEach((v, i) => (y[i] = v / n));
  const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
}

/** Posición inicial: eje inclinado en la pantalla y el polo norte un poco hacia quien mira. */
export const orientacionInicial = (eje: number, asomo: number) => multiplicar(girarZ(-eje), girarX(asomo));

export type Vector = [number, number, number];
const normalizar = ([x, y, z]: Vector): Vector => {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};
/** Luz final: arriba a la izquierda y un poco de frente. */
export const LUZ_FRENTE = normalizar([-0.62, 0.38, 0.69]);
/** Luz de llegada: detrás del astro, que se ve como silueta con borde brillante. */
export const LUZ_DETRAS = normalizar([0.35, 0.3, -1]);
/** Mezcla dos direcciones de luz (0 = la primera, 1 = la segunda). */
export const mezclarLuz = (a: Vector, b: Vector, t: number) =>
  normalizar([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);

/** Cómo se ilumina la esfera en un cuadro. */
export type Iluminacion = {
  luz: Vector;
  /** Brillo general (1 = normal). */
  exposicion: number;
  /** Borde de luz de la atmósfera, en «r,g,b», y su fuerza. */
  borde: [number, number, number];
  fuerzaBorde: number;
};
const VUELTA = 1 / (Math.PI * 2);

export function crearEsfera() {
  const lienzo = document.createElement("canvas");
  const ctx = lienzo.getContext("2d")!;
  let imagen: ImageData | null = null;
  let clave = "";
  let vx = new Float32Array(0);
  let vy = new Float32Array(0);
  let vz = new Float32Array(0);
  let sombra = new Float32Array(0);
  let borde = new Float32Array(0);

  const preparar = (diametro: number, emisivo: boolean) => {
    const nueva = `${diametro}|${emisivo}`;
    if (nueva === clave) return;
    clave = nueva;
    const d = diametro;
    const r = d / 2;
    lienzo.width = lienzo.height = d;
    imagen = ctx.createImageData(d, d);
    [vx, vy, vz, sombra, borde] = [0, 0, 0, 0, 0].map(() => new Float32Array(d * d));
    for (let y = 0; y < d; y++) {
      for (let x = 0; x < d; x++) {
        const i = y * d + x;
        const nx = (x + 0.5 - r) / r;
        const ny = -(y + 0.5 - r) / r;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        vx[i] = nx;
        vy[i] = ny;
        vz[i] = nz;
        borde[i] = Math.min(1, (1 - Math.sqrt(d2)) * r);
        // El Sol se oscurece hacia el borde; los planetas guardan cuánto «borde» tiene cada píxel.
        sombra[i] = emisivo ? 0.72 + 0.45 * nz : (1 - nz) ** 3;
      }
    }
  };

  /** Dibuja la esfera con la orientación `m` y devuelve el canvas listo para copiar. */
  const pintar = (diametro: number, emisivo: boolean, tex: Textura, m: Matriz, ilu: Iluminacion) => {
    preparar(diametro, emisivo);
    const [lx, ly, lz] = ilu.luz;
    const [br, bg, bb] = ilu.borde;
    const { exposicion, fuerzaBorde } = ilu;
    const salida = imagen!.data;
    const { px, ancho, alto } = tex;
    // Del punto de la vista al punto del cuerpo: se usa la transpuesta.
    const [a, b, c, d, e, f, g, h, k] = m;
    for (let i = 0; i < borde.length; i++) {
      const o = i * 4;
      const al = borde[i];
      if (!al) {
        salida[o + 3] = 0;
        continue;
      }
      const x = vx[i];
      const y = vy[i];
      const z = vz[i];
      const bx = a * x + d * y + g * z;
      const by = b * x + e * y + h * z;
      const bz = c * x + f * y + k * z;
      let u = Math.atan2(bx, bz) * VUELTA + 0.5;
      u -= Math.floor(u);
      const v = 0.5 - Math.asin(by < -1 ? -1 : by > 1 ? 1 : by) / Math.PI;
      const t = ((Math.min(alto - 1, (v * alto) | 0) * ancho + ((u * ancho) | 0)) << 2);
      if (emisivo) {
        const l = sombra[i] * exposicion;
        salida[o] = px[t] * l;
        salida[o + 1] = px[t + 1] * l;
        salida[o + 2] = px[t + 2] * l;
      } else {
        const difusa = x * lx + y * ly + z * lz;
        const l = (0.035 + 1.12 * (difusa > 0 ? difusa : 0)) * (0.82 + 0.18 * z) * exposicion;
        // Contraluz: el borde brilla más del lado donde está la luz.
        const lado = x * lx + y * ly;
        const anillo = sombra[i] * fuerzaBorde * (0.35 + (lado > 0 ? lado : 0) * 1.3) * 255;
        salida[o] = px[t] * l + br * anillo / 255;
        salida[o + 1] = px[t + 1] * l + bg * anillo / 255;
        salida[o + 2] = px[t + 2] * l + bb * anillo / 255;
      }
      salida[o + 3] = al * 255;
    }
    ctx.putImageData(imagen!, 0, 0);
    return lienzo;
  };

  return { pintar };
}

/** Colores del anillo de Saturno, de adentro hacia afuera, tomados de su textura. */
export function bandasAnillo(tex: Textura, cantidad = 110) {
  const fila = Math.floor(tex.alto / 2) * tex.ancho;
  return Array.from({ length: cantidad }, (_, k) => {
    const t = (fila + Math.floor(((k + 0.5) / cantidad) * tex.ancho)) * 4;
    return `rgba(${tex.px[t]},${tex.px[t + 1]},${tex.px[t + 2]},${(tex.px[t + 3] / 255) * 0.95})`;
  });
}
