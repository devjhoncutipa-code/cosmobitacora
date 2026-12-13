// Ayuda para elegir imágenes: busca en Wikimedia Commons y muestra título, licencia y autor.
//   node scripts/universo/buscar-imagen.mjs "consulta 1" "consulta 2" ...
const UA = "AtlasUniversoEducativo/1.0 (proyecto educativo local)";
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
const sinHtml = (t = "") => t.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
for (const q of process.argv.slice(2)) {
  console.log(`\n### ${q}`);
  for (let intento = 0; intento < 4; intento++) {
    const url =
      "https://commons.wikimedia.org/w/api.php?" +
      new URLSearchParams({
        action: "query", format: "json", generator: "search", gsrnamespace: "6", gsrlimit: process.env.LIM ?? "6", gsrsearch: q,
        prop: "imageinfo", iiprop: "size|extmetadata", iiextmetadatafilter: "LicenseShortName|Artist",
      });
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (r.status === 429) { await dormir(12000 * (intento + 1)); continue; }
    const d = await r.json();
    const paginas = Object.values(d.query?.pages ?? {}).sort((a, b) => a.index - b.index);
    for (const p of paginas) {
      const i = p.imageinfo?.[0];
      console.log(`${p.title} | ${i?.width}x${i?.height} | ${sinHtml(i?.extmetadata?.LicenseShortName?.value)} | ${sinHtml(i?.extmetadata?.Artist?.value).slice(0, 50)}`);
    }
    break;
  }
  await dormir(4500);
}
