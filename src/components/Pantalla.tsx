import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Contenedor de pantalla: centrado y con márgenes seguros para muescas y barras. */
export function Pantalla({ className, ...props }: ComponentProps<"main">) {
  return (
    <main
      className={cn(
        "mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-4",
        "pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))]",
        "pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]",
        className,
      )}
      {...props}
    />
  );
}
