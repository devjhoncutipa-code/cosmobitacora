import { useSearchParams } from "react-router";
import { Contenedor } from "@/components/Contenedor";

type Cuerpo = { id: string; nombre: string; km: number };

/** Diámetros aproximados en km. Las estrellas gigantes no tienen borde nítido: varían según el estudio. */
const CUERPOS: Cuerpo[] = [
  { id: "proxima-centauri", nombre: "Próxima Centauri", km: 2.1e5 },
  { id: "pluton", nombre: "Plutón", km: 2377 },
  { id: "luna", nombre: "La Luna", km: 3475 },
  { id: "mercurio", nombre: "Mercurio", km: 4879 },
  { id: "marte", nombre: "Marte", km: 6779 },
  { id: "venus", nombre: "Venus", km: 12104 },
  { id: "tierra", nombre: "La Tierra", km: 12742 },
  { id: "neptuno", nombre: "Neptuno", km: 49244 },
  { id: "urano", nombre: "Urano", km: 50724 },
  { id: "saturno", nombre: "Saturno", km: 116460 },
  { id: "jupiter", nombre: "Júpiter", km: 139820 },
  { id: "sol", nombre: "El Sol", km: 1.3914e6 },
  { id: "sirio", nombre: "Sirio A", km: 2.4e6 },
  { id: "vega", nombre: "Vega", km: 3.3e6 },
  { id: "rigel", nombre: "Rigel", km: 1.1e8 },
  { id: "antares", nombre: "Antares", km: 9.7e8 },
  { id: "betelgeuse", nombre: "Betelgeuse", km: 1.1e9 },
  { id: "uy-scuti", nombre: "UY Scuti", km: 1.25e9 },
  { id: "vy-canis-majoris", nombre: "VY Canis Majoris", km: 1.95e9 },
];

const buscar = (id: string | null, defecto: string) => CUERPOS.find((c) => c.id === id) ?? CUERPOS.find((c) => c.id === defecto)!;

function formato(km: number) {
  return km >= 1e6 ? `${(km / 1e6).toLocaleString("es", { maximumFractionDigits: 1 })} millones de km` : `${Math.round(km).toLocaleString("es")} km`;
}

function Selector({ etiqueta, valor, onCambio }: { etiqueta: string; valor: string; onCambio: (id: string) => void }) {
  return (
    <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-semibold">
      {etiqueta}
      <select
        value={valor}
        onChange={(e) => onCambio(e.target.value)}
        className="min-h-12 rounded-xl border bg-background px-3 text-base font-normal"
      >
        {CUERPOS.map((c) => (
          <option key={c.id} value={c.id}>
            {c.nombre}
          </option>
        ))}
      </select>
    </label>
  );
}

function Disco({ c, pct }: { c: Cuerpo; pct: number }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2" style={{ width: `${pct}%` }}>
      <img
        src={`/img/astros/${c.id}.webp`}
        alt={c.nombre}
        className="aspect-square w-full rounded-full border bg-[#05040b] object-cover"
        style={{ minWidth: 6 }}
      />
    </div>
  );
}

export function PantallaComparador() {
  const [params, setParams] = useSearchParams();
  const a = buscar(params.get("a"), "tierra");
  const b = buscar(params.get("b"), "jupiter");
  const cambiar = (k: "a" | "b", id: string) =>
    setParams({ a: a.id, b: b.id, [k]: id }, { replace: true, preventScrollReset: true });

  const [mayor, menor] = a.km >= b.km ? [a, b] : [b, a];
  const razon = mayor.km / menor.km;
  // El mayor ocupa 62 % del ancho; el menor, en proporción (mínimo 1 %).
  const pctMayor = 62;
  const pctMenor = Math.max(1, pctMayor / razon);
  const iguales = a.id === b.id;

  return (
    <Contenedor className="py-8 pb-16">
      <title>Comparador · Atlas del Universo</title>
      <p className="sobretitulo">Herramienta</p>
      <h1 className="mt-1 text-4xl font-bold">Comparador de tamaño</h1>
      <p className="mt-3 max-w-2xl text-lg text-text-muted">Elige dos astros y míralos lado a lado, con su tamaño real en proporción.</p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Selector etiqueta="Primer astro" valor={a.id} onCambio={(id) => cambiar("a", id)} />
        <Selector etiqueta="Segundo astro" valor={b.id} onCambio={(id) => cambiar("b", id)} />
      </div>

      <div
        className="mt-8 flex min-h-64 items-center justify-center gap-[3%] rounded-2xl border bg-[#05040b] p-4"
        role="img"
        aria-label={`${mayor.nombre} es ${razon.toLocaleString("es", { maximumFractionDigits: 1 })} veces más ancho que ${menor.nombre}`}
      >
        <Disco c={mayor} pct={pctMayor} />
        {!iguales && <Disco c={menor} pct={pctMenor} />}
      </div>

      <dl className="mt-6 grid gap-x-6 sm:grid-cols-2">
        {[a, b].map((c, i) => (
          <div key={i} className="border-t py-3">
            <dt className="text-xs tracking-wider text-text-muted uppercase">{c.nombre}</dt>
            <dd className="text-lg font-semibold">≈ {formato(c.km)} de ancho</dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 text-lg">
        {iguales ? (
          "Elegiste el mismo astro dos veces."
        ) : (
          <>
            <strong>{mayor.nombre}</strong> es unas{" "}
            <strong>{razon >= 100 ? Math.round(razon).toLocaleString("es") : razon.toLocaleString("es", { maximumFractionDigits: 1 })}</strong>{" "}
            veces más ancho que <strong>{menor.nombre}</strong>.
          </>
        )}
      </p>
      <p className="mt-3 text-sm text-text-muted">
        Cifras aproximadas. Las estrellas gigantes no tienen un borde nítido y su tamaño cambia según el estudio. Si el astro pequeño casi no se ve, es porque la diferencia es enorme.
      </p>
    </Contenedor>
  );
}
