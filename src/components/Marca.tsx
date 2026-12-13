import { Orbit } from "lucide-react";
import { cn } from "@/lib/utils";

/** Logotipo y nombre. */
export function Marca({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5 whitespace-nowrap font-display text-2xl font-bold max-[22rem]:gap-2 max-[22rem]:text-xl", className)}>
      <Orbit aria-hidden className="size-7 shrink-0 text-oro" strokeWidth={1.6} />
      Atlas del Universo
    </span>
  );
}
