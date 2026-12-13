// Baja de Wikimedia Commons las imágenes de las entradas, guarda autor y licencia, y las convierte a WebP.
//
// Uso:  node scripts/universo/imagenes.mjs [id ...]      (sin ids: todas las que falten)
// Requiere Google Chrome y puppeteer-core FUERA del proyecto (no es dependencia de la app):
//   NAVEGADOR_DIR=<carpeta donde hiciste "npm i puppeteer-core">  CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe"
//
// Cada entrada de scripts/universo/contenido/*.json trae  imagen: { commons, forma, tipo, alt, modo?, umbral? }
//   forma "recorte":  fondo transparente (disco o forma, por luminancia)  → se ve entera
//   forma "negro":    foto sobre fondo negro, cuadrada                    → se ve entera (se mezcla con el fondo)
//   forma "completa": foto rectangular                                    → llena la tarjeta
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, "../..");
const NAVEGADOR_DIR = process.env.NAVEGADOR_DIR;
const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
if (!NAVEGADOR_DIR) throw new Error("Falta NAVEGADOR_DIR (carpeta con puppeteer-core instalado).");
const puppeteer = createRequire(path.join(NAVEGADOR_DIR, "x.js"))("puppeteer-core");

const UA = "AtlasUniversoEducativo/1.0 (proyecto educativo local)";
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
const LICENCIAS_OK = /^(public domain|cc0|cc by(-sa)? [0-9.]+( igo)?|pd[- ])/i;

const cacheArchivo = path.join(aqui, "imagenes-cache.json");
const cache = fs.existsSync(cacheArchivo) ? JSON.parse(fs.readFileSync(cacheArchivo, "utf8")) : {};
const carpetaDescargas = path.join(aqui, ".descargas");
fs.mkdirSync(carpetaDescargas, { recursive: true });
const salida = path.join(raiz, "public/img/astros");
fs.mkdirSync(salida, { recursive: true });

const entradas = fs
  .readdirSync(path.join(aqui, "contenido"))
  .filter((f) => f.endsWith(".json"))
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(aqui, "contenido", f), "utf8")));
const pedidos = process.argv.slice(2);
const LOCAL = process.env.LOCAL === "1"; // LOCAL=1: reprocesa lo ya bajado, sin consultar Commons (conserva autor y licencia)
const nombreLocal = (e) => path.join(carpetaDescargas, e.imagen.commons.replace(/^File:/, "").replace(/[^\w.-]+/g, "_"));
const pendientes = entradas.filter((e) => e.imagen?.commons && (pedidos.length ? pedidos.includes(e.id) : LOCAL ? fs.existsSync(nombreLocal(e)) : !cache[e.id]));
const yaBajada = (e) => fs.existsSync(path.join(carpetaDescargas, e.imagen.commons.replace(/^File:/, "").replace(/[^\w.-]+/g, "_")));
pendientes.sort((a, b) => Number(yaBajada(b)) - Number(yaBajada(a)));
console.log(`${pendientes.length} imágenes por procesar`);

// Wikimedia pide miniaturas de tamaños estándar; si no vino una, la armamos con el mayor tamaño estándar posible.
function urlDescarga(info) {
  if (info.thumburl) return info.thumburl;
  const ancho = [3840, 1920, 1280, 960, 500, 330, 250, 120].find((a) => a <= info.width);
  const m = info.url.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons)\/(\w\/\w\w)\/(.+)$/);
  if (!ancho || !m) return info.url;
  const nombre = m[3];
  return `${m[1]}/thumb/${m[2]}/${nombre}/${ancho}px-${nombre}${/\.(png|jpe?g)$/i.test(nombre) ? "" : ".png"}`;
}
const infoLote = new Map();
async function precargar(titulos) {
  for (let i = 0; i < titulos.length; i += 40) {
    const lote = titulos.slice(i, i + 40);
    const url = "https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({ action: "query", format: "json", prop: "imageinfo", titles: lote.join("|"), iiprop: "url|size|extmetadata", iiurlwidth: "1280" });
    for (let intento = 0; intento < 5; intento++) {
      const r = await fetch(url, { headers: { "User-Agent": UA } });
      if (r.status === 429) { await dormir(15000 * (intento + 1)); continue; }
      const d = await r.json();
      const norm = new Map((d.query.normalized ?? []).map((n) => [n.to, n.from]));
      for (const pg of Object.values(d.query.pages)) if (pg.imageinfo) infoLote.set(norm.get(pg.title) ?? pg.title, pg.imageinfo[0]);
      break;
    }
    await dormir(3000);
  }
}
async function api(titulo) {
  if (infoLote.has(titulo)) return infoLote.get(titulo);
  const url =
    "https://commons.wikimedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query", format: "json", prop: "imageinfo", titles: titulo,
      iiprop: "url|size|extmetadata", iiurlwidth: "1280",
    });
  for (let intento = 0; intento < 5; intento++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (r.status === 429) { await dormir(15000 * (intento + 1)); continue; }
    const d = await r.json();
    const pagina = Object.values(d.query.pages)[0];
    if (!pagina.imageinfo) throw new Error(`No existe ${titulo}`);
    return pagina.imageinfo[0];
  }
  throw new Error("Demasiadas solicitudes");
}
const sinHtml = (t = "") => t.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

if (!LOCAL) await precargar(pendientes.map((e) => e.imagen.commons));
const navegador = await puppeteer.launch({ executablePath: CHROME });
const pagina = await navegador.newPage();

for (const e of pendientes) {
  const im = e.imagen;
  try {
    const reusar = LOCAL && cache[e.id];
    const info = reusar ? null : await api(im.commons);
    const m = info?.extmetadata;
    const licencia = reusar ? cache[e.id].licencia : im.licencia ?? sinHtml(m.LicenseShortName?.value);
    if (!LICENCIAS_OK.test(licencia)) throw new Error(`Licencia no permitida: ${licencia}`);
    const autor = reusar ? cache[e.id].autor : sinHtml(m.Artist?.value).slice(0, 140) || sinHtml(m.Credit?.value).slice(0, 140);
    const local = nombreLocal(e);
    if (!fs.existsSync(local)) {
      let r;
      for (let intento = 0; intento < 3; intento++) {
        r = await fetch(urlDescarga(info), { headers: { "User-Agent": UA } });
        if (r.status !== 429) break;
        await dormir(20000 * (intento + 1));
      }
      if (!r.ok) throw new Error(`Descarga ${r.status}`);
      fs.writeFileSync(local, Buffer.from(await r.arrayBuffer()));
      await dormir(3000);
    }
    const b64 = fs.readFileSync(local).toString("base64");
    const cab = fs.readFileSync(local).subarray(0, 4);
    const mime = cab[0] === 0x89 && cab[1] === 0x50 ? "image/png" : "image/jpeg";
    const r = await pagina.evaluate(procesar, `data:${mime};base64,${b64}`, im.forma, im.umbral ?? 28, im.encuadre ?? null, im.zona ?? null);
    // MAESTRO=carpeta: solo guarda la imagen grande sin pérdida (la usa comprimir.mjs) y no toca nada más.
    if (process.env.MAESTRO) {
      fs.writeFileSync(path.join(process.env.MAESTRO, `${e.id}.png`), Buffer.from(r.maestro.split(",")[1], "base64"));
      console.log("maestro", e.id);
      continue;
    }
    fs.writeFileSync(path.join(salida, `${e.id}.webp`), Buffer.from(r.mini.split(",")[1], "base64"));
    const grande = Buffer.from(r.grande.split(",")[1], "base64");
    fs.writeFileSync(path.join(salida, `${e.id}-g.webp`), grande);
    // Copia de 800 px para pantallas pequeñas, solo si la grande pesa y la copia ahorra.
    const archivoMediana = path.join(salida, `${e.id}-m.webp`);
    const mediana = r.mediana && grande.length > 150 * 1024 ? Buffer.from(r.mediana.split(",")[1], "base64") : null;
    if (mediana && mediana.length < grande.length) fs.writeFileSync(archivoMediana, mediana);
    else fs.rmSync(archivoMediana, { force: true });
    cache[e.id] = {
      autor, licencia, url: reusar ? cache[e.id].url : info.descriptionurl, tipo: im.tipo ?? "foto",
      archivo: `/img/astros/${e.id}.webp`, detalle: `/img/astros/${e.id}-g.webp`,
    };
    const enDisco = fs.existsSync(cacheArchivo) ? JSON.parse(fs.readFileSync(cacheArchivo, "utf8")) : {};
    fs.writeFileSync(cacheArchivo, JSON.stringify({ ...enDisco, [e.id]: cache[e.id] }, null, 1));
    console.log("ok ", e.id, licencia, "|", autor.slice(0, 50));
  } catch (err) {
    console.log("ERR", e.id, err.message);
  }
}
await navegador.close();

/* Corre dentro de Chrome: recorta y convierte. */
async function procesar(src, forma, umbral, encuadre, zona) {
  let img = new Image(); img.src = src; await img.decode();
  let W = img.naturalWidth, H = img.naturalHeight;
  if (zona) { // zona [x0,y0,x1,y1] en fracciones: quita rótulos, escalas o marcas de agua del borde
    const [a, b, c2, d2] = zona, w2 = Math.round((c2 - a) * W), h2 = Math.round((d2 - b) * H);
    const cz = document.createElement("canvas"); cz.width = w2; cz.height = h2;
    cz.getContext("2d").drawImage(img, a * W, b * H, w2, h2, 0, 0, w2, h2);
    img = cz; W = w2; H = h2;
  }
  const dibujar = (px, pyAlto, fnDibujo) => { const c = document.createElement("canvas"); c.width = px; c.height = pyAlto; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; fnDibujo(g, c); return c; };
  const webp = (c, q) => c.toDataURL("image/webp", q);
  const reducida = (c) => c.width > 900 ? webp(dibujar(800, Math.round((c.height * 800) / c.width), (g, d) => g.drawImage(c, 0, 0, d.width, d.height)), 0.8) : null;
  if (forma === "completa") {
    // Miniatura 4:3 con la imagen ENTERA (sin recortar): se ajusta dentro del marco sobre fondo oscuro.
    const mini = dibujar(400, 300, (g) => {
      g.fillStyle = "#05040b"; g.fillRect(0, 0, 400, 300);
      const k2 = Math.min(400 / W, 300 / H), w3 = W * k2, h3 = H * k2;
      g.drawImage(img, (400 - w3) / 2, (300 - h3) / 2, w3, h3);
    });
    const k = Math.min(1, 1200 / W);
    const grande = dibujar(Math.round(W * k), Math.round(H * k), (g, c) => g.drawImage(img, 0, 0, c.width, c.height));
    return { mini: webp(mini, 0.82), grande: webp(grande, 0.8), mediana: reducida(grande), maestro: grande.toDataURL("image/png") };
  }
  // Para "negro" y "recorte": buscar el astro por luminancia y centrarlo en un cuadrado.
  const lectura = dibujar(W, H, (g) => g.drawImage(img, 0, 0));
  const d = lectura.getContext("2d").getImageData(0, 0, W, H).data;
  const lum = (i) => 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
  const fil = new Array(H).fill(0), col = new Array(W).fill(0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lum((y * W + x) * 4) > umbral) { fil[y]++; col[x]++; }
  const piso = (a) => Math.max(3, Math.max(...a) * 0.03);
  const y0 = fil.findIndex((v) => v > piso(fil)), y1 = H - 1 - [...fil].reverse().findIndex((v) => v > piso(fil));
  const x0 = col.findIndex((v) => v > piso(col)), x1 = W - 1 - [...col].reverse().findIndex((v) => v > piso(col));
  const lado = Math.max(x1 - x0, y1 - y0) * 1.08;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const hacer = (px) => dibujar(px, px, (g) => {
    if (forma === "negro") { g.fillStyle = "#000"; g.fillRect(0, 0, px, px); }
    g.drawImage(img, cx - lado / 2, cy - lado / 2, lado, lado, 0, 0, px, px);
    if (forma === "recorte") {
      const o = g.getImageData(0, 0, px, px), q = o.data;
      // Fondo = lo oscuro conectado con el borde; lo de adentro (sombras, cráteres oscuros) queda opaco.
      const T = umbral * 0.9, fondo = new Uint8Array(px * px), pila = [];
      const oscuro = (i) => 0.3 * q[i * 4] + 0.59 * q[i * 4 + 1] + 0.11 * q[i * 4 + 2] < T;
      const sembrar = (i) => { if (!fondo[i] && oscuro(i)) { fondo[i] = 1; pila.push(i); } };
      for (let k = 0; k < px; k++) { sembrar(k); sembrar((px - 1) * px + k); sembrar(k * px); sembrar(k * px + px - 1); }
      while (pila.length) { const i = pila.pop(), x = i % px; if (x > 0) sembrar(i - 1); if (x < px - 1) sembrar(i + 1); if (i >= px) sembrar(i - px); if (i < px * (px - 1)) sembrar(i + px); }
      for (let i = 0; i < px * px; i++) {
        if (!fondo[i]) { q[i * 4 + 3] = 255; continue; }
        const l = 0.3 * q[i * 4] + 0.59 * q[i * 4 + 1] + 0.11 * q[i * 4 + 2];
        q[i * 4 + 3] = Math.max(0, Math.min(255, (l - umbral * 0.4) * 255 / Math.max(1, umbral)));
      }
      g.putImageData(o, 0, 0);
    }
  });
  const g2 = hacer(Math.min(1000, Math.round(lado)));
  return { mini: webp(hacer(400), 0.85), grande: webp(g2, 0.82), mediana: reducida(g2), maestro: g2.toDataURL("image/png") };
}
