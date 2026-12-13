import { Search } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { buscarAstros } from "@/lib/buscar";
import { rutaAstro } from "@/lib/rutas";
import { cn } from "@/lib/utils";
import type { ItemIndice } from "@/universo/tipos";

const EN_PORTADA = new Set(["sol", "mercurio", "venus", "tierra", "marte", "jupiter", "saturno", "urano", "neptuno"]);

/** Buscador de la cabecera, con sugerencias mientras se escribe. */
export function Buscador({ className }: { className?: string }) {
  const [texto, setTexto] = useState("");
  const [abierto, setAbierto] = useState(false);
  const [activo, setActivo] = useState(0);
  // El índice se descarga la primera vez que se usa el buscador.
  const [indice, setIndice] = useState<ItemIndice[] | null>(null);
  const campo = useRef<HTMLInputElement>(null);
  const navegar = useNavigate();
  const { state, pathname } = useLocation();
  const menuAbierto = Boolean((state as { menu?: boolean } | null)?.menu);
  const id = useId();

  const resultados = indice ? buscarAstros(indice, texto) : [];
  const desplegado = abierto && indice !== null && texto.trim() !== "";
  const idOpcion = (i: number) => `${id}-opcion-${i}`;

  const preparar = () => {
    setAbierto(true);
    if (!indice) void import("@/universo/datos").then((m) => m.cargarIndice()).then(setIndice, () => setIndice([]));
  };

  const ir = (item: ItemIndice) => {
    setTexto("");
    setAbierto(false);
    campo.current?.blur();
    // En la portada, los planetas giran ahí mismo (como el globo del atlas de países).
    const enPortada = pathname === "/" && EN_PORTADA.has(item.slug);
    navegar(enPortada ? `/?astro=${item.slug}` : rutaAstro(item.slug), { replace: menuAbierto });
  };

  const alPulsar = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setAbierto(true);
      const paso = e.key === "ArrowDown" ? 1 : -1;
      if (resultados.length) setActivo((i) => (i + paso + resultados.length) % resultados.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (resultados[activo]) ir(resultados[activo]);
    } else if (e.key === "Escape") {
      if (texto) setTexto("");
      else campo.current?.blur();
    }
  };

  return (
    <div role="search" className={cn("relative", className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-marco-suave"
      />
      <input
        ref={campo}
        type="search"
        role="combobox"
        aria-label="Buscar un astro"
        aria-autocomplete="list"
        aria-expanded={desplegado}
        aria-controls={`${id}-lista`}
        aria-activedescendant={desplegado && resultados[activo] ? idOpcion(activo) : undefined}
        autoComplete="off"
        enterKeyHint="search"
        placeholder="Buscar un astro…"
        value={texto}
        onFocus={preparar}
        onBlur={() => setAbierto(false)}
        onChange={(e) => {
          setTexto(e.target.value);
          setActivo(0);
          preparar();
        }}
        onKeyDown={alPulsar}
        className="h-12 w-full rounded-xl border border-oro/40 bg-white/5 pr-3 pl-9 text-base text-marco-texto outline-none placeholder:text-marco-suave focus-visible:ring-2 focus-visible:ring-oro-claro"
      />

      <ul
        id={`${id}-lista`}
        role="listbox"
        aria-label="Astros"
        hidden={!desplegado || !resultados.length}
        onMouseDown={(e) => e.preventDefault()}
        className="absolute inset-x-0 top-full z-40 mt-1 max-h-[60dvh] overflow-y-auto rounded-xl border bg-surface py-1 text-text shadow-xl"
      >
        {resultados.map((item, i) => (
          <li
            key={item.slug}
            id={idOpcion(i)}
            role="option"
            aria-selected={i === activo}
            onClick={() => ir(item)}
            onPointerMove={() => setActivo(i)}
            className={cn("flex min-h-12 cursor-pointer items-center gap-3 px-3", i === activo && "bg-surface-2")}
          >
            <img src={item.miniatura} alt="" width={32} height={32} className="size-8 shrink-0 rounded-full object-cover" />
            <span className="leading-tight">
              <span className="block font-semibold">{item.nombre}</span>
              <span className="block text-xs text-text-muted">{item.tipo}</span>
            </span>
          </li>
        ))}
      </ul>

      {desplegado && !resultados.length && (
        <p
          role="status"
          className="absolute inset-x-0 top-full z-40 mt-1 rounded-xl border bg-surface px-3 py-3 text-sm text-text-muted shadow-xl"
        >
          No encontré ese astro. Prueba con otro nombre.
        </p>
      )}
    </div>
  );
}
