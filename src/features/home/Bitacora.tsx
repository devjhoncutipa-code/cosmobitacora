import { ChevronLeft, ChevronRight, Pause, Play, Shuffle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ASPECTO, ASTROS, astroPorId, IMAGENES, TEXTURA, TEXTURA_ANILLO } from "./astros";
import {
  bandasAnillo,
  cargarTextura,
  crearEsfera,
  enderezar,
  girarX,
  girarY,
  LUZ_FRENTE,
  multiplicar,
  orientacionInicial,
  type Matriz,
  type Textura,
} from "./esfera3d";

type Props = {
  /** Astro al que se quiere ir. */
  destino: string;
  onElegir: (id: string) => void;
  /** Se avisa cuando la nave llega y el astro queda en pantalla. */
  onLlegada: (id: string) => void;
};

type Fase = "orbita" | "saliendo" | "llegando";

// Cambio de pantalla directo: se apaga y se enciende el nuevo astro.
const SALIDA = 120;
const LLEGADA = 220;
const RAD = Math.PI / 180;
// Parte del lado de la consola que ocupa cada astro (Saturno deja sitio a su anillo).
const TAMANO = (id: string) => (id === "sol" ? 0.72 : id === "saturno" ? 0.43 : 0.86);
const ASOMO = (id: string) => (id === "saturno" ? 0.42 : id === "sol" ? 0.1 : 0.22);

const salida = (k: number) => 1 - (1 - k) ** 3;
const rgb = (texto: string) => texto.split(",").map(Number) as [number, number, number];

// Las texturas se piden una sola vez y se comparten.
const texturas = new Map<string, Promise<Textura>>();
const textura = (url: string) => {
  if (!texturas.has(url)) texturas.set(url, cargarTextura(url));
  return texturas.get(url)!;
};

export default function Bitacora({ destino, onElegir, onLlegada }: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const reducir = useRef(matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [girando, setGirando] = useState(!reducir.current);
  const [mostrado, setMostrado] = useState<string | null>(null);
  const alLlegar = useRef(onLlegada);
  alLlegar.current = onLlegada;

  const nave = useRef({
    mostrado: null as string | null,
    destino,
    tex: null as Textura | null,
    anillo: null as string[] | null,
    fase: "llegando" as Fase,
    t0: performance.now(),
    /** Orientación del astro: gira solo sobre su eje y con el dedo en cualquier dirección. */
    orientacion: [1, 0, 0, 0, 1, 0, 0, 0, 1] as Matriz,
    inercia: { x: 0, y: 0 },
    arrastrando: false,
    girando,
    esperando: false,
  });
  nave.current.girando = girando;

  // Pedir un destino nuevo: si la nave está en órbita, sale de inmediato.
  useEffect(() => {
    const n = nave.current;
    n.destino = destino;
    textura(TEXTURA(destino)).catch(() => {});
    if (n.mostrado && n.mostrado !== destino && n.fase === "orbita") {
      n.fase = "saliendo";
      n.t0 = performance.now();
    }
  }, [destino]);

  useEffect(() => {
    const canvas = lienzo.current!;
    const ctx = canvas.getContext("2d")!;
    const n = nave.current;
    const esfera = crearEsfera();
    let lado = 0;
    let ppp = 1;
    let anterior = performance.now();
    let cuadro = 0;
    textura(TEXTURA_ANILLO).then((t) => (n.anillo = bandasAnillo(t)), () => {});

    let sucio = true;
    let visible = true;
    const medir = () => {
      lado = canvas.clientWidth;
      // Oculta o sin sitio por un instante: un lienzo de 0 píxeles daría error al copiarlo.
      if (!lado) return;
      ppp = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(lado * ppp);
      canvas.height = Math.round(lado * ppp);
      ctx.setTransform(ppp, 0, 0, ppp, 0, 0);
      sucio = true;
    };
    const observador = new ResizeObserver(medir);
    observador.observe(canvas);
    medir();

    const llegar = (id: string, tex: Textura) => {
      n.mostrado = id;
      n.tex = tex;
      n.orientacion = multiplicar(orientacionInicial(ASPECTO[id].eje * RAD, ASOMO(id)), girarY(0.6));
      n.inercia = { x: 0, y: 0 };
      n.fase = "llegando";
      n.t0 = performance.now();
    };
    const primero = n.destino;
    textura(TEXTURA(primero)).then(
      (t) => {
        llegar(primero, t);
        // Con la pantalla ya encendida, se bajan en segundo plano los mapas y fotos de los demás astros,
        // para que cambiar de planeta sea inmediato.
        const precargar = () =>
          ASTROS.forEach((a) => {
            textura(TEXTURA(a.id)).catch(() => {});
            const foto = IMAGENES[a.id];
            if (foto) new Image().src = foto.archivo;
          });
        // Con «ahorro de datos» o red muy lenta no se adelanta nada: cada astro se baja al elegirlo.
        const red = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
        if (red?.saveData || red?.effectiveType?.includes("2g")) return;
        if ("requestIdleCallback" in window) requestIdleCallback(precargar, { timeout: 3000 });
        else setTimeout(precargar, 1500);
      },
      () => {},
    );

    /**
     * Anillo de Saturno en el plano de su ecuador. Con la orientación, el círculo se ve como una elipse;
     * la mitad de atrás se pinta antes del planeta y la de adelante después.
     */
    // Densidad del anillo: manchas suaves y anchas (degradado cónico) que giran a distinta velocidad
    // según la distancia al planeta. Se crean una vez; en cada cuadro solo se gira el lienzo.
    let giroAnillo = 0;
    let nubesAnillo: { degradado: CanvasGradient; grosor: number }[] | null = null;
    const crearNubes = () =>
      Array.from({ length: 16 }, () => {
        const degradado = ctx.createConicGradient(0, 0, 0);
        const paradas = 12;
        const clara = "255,246,228";
        const oscura = "34,26,18";
        const valores = Array.from({ length: paradas }, () => Math.random());
        valores.push(valores[0]);
        valores.forEach((v, i) => {
          const claro = v > 0.45;
          degradado.addColorStop(i / paradas, `rgba(${claro ? clara : oscura},${(claro ? v - 0.45 : 0.45 - v) * 0.22})`);
        });
        return { degradado, grosor: 3 + Math.random() * 3 };
      });
    const pintarAnillo = (cx: number, cy: number, r: number, delante: boolean, alfa: number) => {
      if (!n.anillo) return;
      const m = n.orientacion;
      const [ux, uy, uz] = [m[0], -m[3], m[6]];
      const [wx, wy, wz] = [m[2], -m[5], m[8]];
      const centro = Math.atan2(wz, uz);
      const desde = delante ? centro - Math.PI / 2 : centro + Math.PI / 2;
      const [dentro, fuera] = [r * 1.24, r * 2.27];
      const ancho = (fuera - dentro) / n.anillo.length;
      ctx.save();
      ctx.globalAlpha = alfa;
      ctx.translate(cx, cy);
      ctx.transform(ux, uy, wx, wy, 0, 0);
      ctx.lineWidth = ancho + 0.6;
      n.anillo.forEach((color, k) => {
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.arc(0, 0, dentro + ancho * (k + 0.5), desde, desde + Math.PI);
        ctx.stroke();
      });

      // Manchas suaves que giran: se recorta la mitad (delante o detrás) y se dibuja la órbita completa.
      if (typeof ctx.createConicGradient === "function") {
        nubesAnillo ??= crearNubes();
        ctx.save();
        ctx.rotate(centro);
        ctx.beginPath();
        if (delante) ctx.rect(0, -fuera, fuera, fuera * 2);
        else ctx.rect(-fuera, -fuera, fuera, fuera * 2);
        ctx.clip();
        ctx.rotate(-centro);
        ctx.globalAlpha = alfa;
        nubesAnillo.forEach((nube, i) => {
          const radio = dentro + ((i + 0.5) / nubesAnillo!.length) * (fuera - dentro);
          ctx.save();
          // Velocidad angular proporcional a radio^-1.5: más rápido cerca del planeta.
          ctx.rotate(giroAnillo * (r / radio) ** 1.5);
          ctx.lineWidth = ancho * nube.grosor;
          ctx.strokeStyle = nube.degradado;
          ctx.beginPath();
          ctx.arc(0, 0, radio, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });
        ctx.restore();
      }
      ctx.restore();
    };

    // Rendimiento: no se dibuja si la consola no se ve o si nada cambia; y si el dispositivo es lento,
    // la esfera se calcula con menos píxeles (se estira al mismo tamaño).
    const vigia = new IntersectionObserver((avisos) => {
      visible = avisos[avisos.length - 1].isIntersecting;
      if (visible) sucio = true;
    });
    vigia.observe(canvas);
    const NIVELES = [1, 0.8, 0.64, 0.5, 0.4];
    // Dispositivos con pocos núcleos o poca memoria empiezan ya con menos píxeles.
    const modesto = (navigator.hardwareConcurrency ?? 8) <= 4 || ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
    let nivel = modesto ? 2 : 0;
    let costo = 0;
    let cuadrosNivel = 0;
    const alVolver = () => (sucio = true);
    document.addEventListener("visibilitychange", alVolver);

    const paso = (t: number) => {
      // Se pide primero: si un cuadro falla, la animación sigue en el siguiente.
      cuadro = requestAnimationFrame(paso);
      const solo = n.fase === "orbita" && !n.arrastrando && !n.inercia.x && !n.inercia.y;
      if (solo && !sucio && t - anterior < 30) return;
      const dt = Math.min(0.05, (t - anterior) / 1000);
      anterior = t;
      const quieto = !n.girando && !n.arrastrando && n.fase === "orbita" && n.destino === n.mostrado && !n.inercia.x && !n.inercia.y;
      if (!lado || !visible || document.hidden || (quieto && !sucio)) return;
      sucio = false;
      const rapido = reducir.current;
      if (n.girando && !n.arrastrando) giroAnillo += dt * 0.2;
      let alfa = 1;
      let escala = 1;

      if (n.fase === "saliendo") {
        const k = rapido ? 1 : Math.min(1, (t - n.t0) / SALIDA);
        alfa = 1 - k;
        if (k >= 1 && !n.esperando) {
          n.esperando = true;
          const id = n.destino;
          textura(TEXTURA(id)).then(
            (tex) => {
              n.esperando = false;
              if (n.fase === "saliendo") llegar(id, tex);
            },
            () => (n.esperando = false),
          );
        }
      } else if (n.fase === "llegando") {
        const k = rapido ? 1 : Math.min(1, (t - n.t0) / LLEGADA);
        alfa = salida(k);
        escala = 0.985 + 0.015 * salida(k);
        if (k >= 1 && n.mostrado) {
          n.fase = "orbita";
          const id = n.mostrado;
          setMostrado(id);
          alLlegar.current(id);
          if (n.destino !== id) {
            n.fase = "saliendo";
            n.t0 = t;
          }
        }
      }
      if (!n.mostrado) alfa = 0;

      const cx = lado / 2;
      const cy = lado / 2;
      const aspecto = n.mostrado ? ASPECTO[n.mostrado] : null;
      ctx.clearRect(0, 0, lado, lado);

      if (n.mostrado && n.tex && aspecto) {
        const id = n.mostrado;
        let m = n.orientacion;
        if (n.fase !== "saliendo" && n.girando && !n.arrastrando)
          m = multiplicar(m, girarY(aspecto.giro * Math.PI * 2 * dt));
        if (!n.arrastrando && (n.inercia.x || n.inercia.y)) {
          m = multiplicar(multiplicar(girarY(n.inercia.x), girarX(n.inercia.y)), m);
          n.inercia = { x: n.inercia.x * 0.93, y: n.inercia.y * 0.93 };
          if (Math.abs(n.inercia.x) + Math.abs(n.inercia.y) < 1e-4) n.inercia = { x: 0, y: 0 };
        }
        n.orientacion = enderezar(m);
        const diametro = lado * TAMANO(id) * escala;
        const r = diametro / 2;
        const sol = id === "sol";

        // Halo: corona en el Sol; en los planetas, atmósfera que brilla más a contraluz.
        // La corona no pasa del borde del cuadro: se vería cortada.
        const corona = sol ? 1.38 : id === "saturno" ? 1.28 : 1.16;
        const halo = ctx.createRadialGradient(cx, cy, r * 0.94, cx, cy, r * corona);
        halo.addColorStop(0, `rgba(${aspecto.atmosfera},${(sol ? 0.75 : 0.26) * alfa})`);
        halo.addColorStop(1, `rgba(${aspecto.atmosfera},0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, r * corona, 0, Math.PI * 2);
        ctx.fill();

        const brilloAnillo = alfa;
        if (id === "saturno") pintarAnillo(cx, cy, r, false, brilloAnillo);
        const interno = Math.min(460, Math.round(lado * TAMANO(id) * ppp * NIVELES[nivel]));
        const t0 = performance.now();
        const dibujo = esfera.pintar(interno, sol, n.tex, n.orientacion, {
          luz: LUZ_FRENTE,
          exposicion: 1,
          borde: rgb(aspecto.atmosfera),
          fuerzaBorde: 0.22,
        });
        // Calidad adaptable: si pintar tarda mucho baja un nivel; si sobra tiempo, sube (con pausa para no oscilar).
        costo = costo * 0.8 + (performance.now() - t0) * 0.2;
        if (++cuadrosNivel > 3) {
          if (costo > 11 && nivel < NIVELES.length - 1) {
            nivel = Math.min(NIVELES.length - 1, nivel + (costo > 24 ? 2 : 1));
            costo = 0;
            cuadrosNivel = 0;
          }
          else if (costo < 3.5 && nivel > 0 && cuadrosNivel > 90) (nivel--, (cuadrosNivel = 0));
        }
        ctx.globalAlpha = alfa;
        ctx.drawImage(dibujo, cx - r, cy - r, diametro, diametro);
        ctx.globalAlpha = 1;
        if (id === "saturno") pintarAnillo(cx, cy, r, true, brilloAnillo);
      }
    };
    cuadro = requestAnimationFrame(paso);

    // Arrastrar gira el astro en cualquier dirección, como una bola en la mano.
    let ultimo: { x: number; y: number } | null = null;
    const rodar = (dx: number, dy: number) => {
      sucio = true;
      const r = (lado * TAMANO(n.mostrado ?? "tierra")) / 2 || 1;
      const [ax, ay] = [dx / r, dy / r];
      n.orientacion = enderezar(multiplicar(multiplicar(girarY(ax), girarX(ay)), n.orientacion));
      return { x: ax, y: ay };
    };
    const abajo = (ev: PointerEvent) => {
      canvas.setPointerCapture(ev.pointerId);
      ultimo = { x: ev.clientX, y: ev.clientY };
      n.arrastrando = true;
      n.inercia = { x: 0, y: 0 };
    };
    const mover = (ev: PointerEvent) => {
      if (!ultimo) return;
      const giro = rodar(ev.clientX - ultimo.x, ev.clientY - ultimo.y);
      ultimo = { x: ev.clientX, y: ev.clientY };
      if (!reducir.current) n.inercia = { x: giro.x * 0.6, y: giro.y * 0.6 };
    };
    const soltar = () => {
      ultimo = null;
      n.arrastrando = false;
    };
    const teclas = (ev: KeyboardEvent) => {
      const flechas: Record<string, [number, number]> = {
        ArrowLeft: [-12, 0],
        ArrowRight: [12, 0],
        ArrowUp: [0, -12],
        ArrowDown: [0, 12],
      };
      const paso = flechas[ev.key];
      if (!paso) return;
      ev.preventDefault();
      rodar(...paso);
    };
    canvas.addEventListener("pointerdown", abajo);
    canvas.addEventListener("pointermove", mover);
    canvas.addEventListener("pointerup", soltar);
    canvas.addEventListener("pointercancel", soltar);
    canvas.addEventListener("keydown", teclas);
    return () => {
      cancelAnimationFrame(cuadro);
      observador.disconnect();
      vigia.disconnect();
      document.removeEventListener("visibilitychange", alVolver);
      canvas.removeEventListener("pointerdown", abajo);
      canvas.removeEventListener("pointermove", mover);
      canvas.removeEventListener("pointerup", soltar);
      canvas.removeEventListener("pointercancel", soltar);
      canvas.removeEventListener("keydown", teclas);
    };
  }, []);

  const indice = ASTROS.findIndex((a) => a.id === destino);
  const mover = (paso: number) => onElegir(ASTROS[(indice + paso + ASTROS.length) % ASTROS.length].id);

  const astro = mostrado ? astroPorId(mostrado) : null;

  return (
    <div className="flex w-full flex-col items-center gap-4">
      {/* El planeta, directamente sobre el fondo de la página */}
      <canvas
        ref={lienzo}
        tabIndex={0}
        role="img"
        aria-label={
          astro
            ? `${astro.nombre} en 3D. Arrástralo o usa las flechas para girarlo en cualquier dirección.`
            : "Planeta en 3D"
        }
        className="aspect-square w-full max-w-(--lado-globo) cursor-grab touch-none rounded-full outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring active:cursor-grabbing"
      />

      {/* Ruta de planetas: ordenada, en filas que se ajustan (sin recortes laterales) */}
      <ol aria-label="Destinos" className="flex w-full max-w-(--lado-globo) flex-wrap justify-center gap-1.5">
        {ASTROS.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              onClick={() => onElegir(a.id)}
              aria-current={a.id === destino ? "true" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-4 text-sm transition-colors",
                a.id === destino
                  ? "border-primary bg-primary/20 text-foreground"
                  : "bg-surface text-muted-foreground hover:border-oro hover:text-foreground",
              )}
            >
              {a.nombre}
            </button>
          </li>
        ))}
      </ol>

      {/* Controles: anterior, siguiente, pausar y sorpréndeme */}
      <div role="group" aria-label="Controles de la nave" className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="outline" size="icon" aria-label="Planeta anterior" title="Planeta anterior" onClick={() => mover(-1)}>
          <ChevronLeft aria-hidden />
        </Button>
        <Button variant="outline" size="icon" aria-label="Planeta siguiente" title="Planeta siguiente" onClick={() => mover(1)}>
          <ChevronRight aria-hidden />
        </Button>
        <Button variant="outline" onClick={() => setGirando(!girando)} aria-pressed={!girando}>
          {girando ? <Pause aria-hidden /> : <Play aria-hidden />}
          {girando ? "Pausar" : "Girar"}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            const otros = ASTROS.filter((_, i) => i !== indice);
            onElegir(otros[Math.floor(Math.random() * otros.length)].id);
          }}
        >
          <Shuffle aria-hidden />
          Sorpréndeme
        </Button>
      </div>
    </div>
  );
}
