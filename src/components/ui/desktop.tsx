"use client";

import { DesktopIcon as DI, DesktopIconText as DIT } from "@dayos/core";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** El aspecto de los íconos del escritorio; dayos solo aporta el comportamiento. */

type DesktopIconProps = React.ComponentProps<typeof DI> & {
  /**
   * La ruta de la ventana. Con ella el ícono es un `<Link>` de verdad: el clic
   * navega directo a la página en vez de abrir la ventana vacía y esperar a que
   * dayos sincronice la URL, y se puede abrir en otra pestaña.
   */
  href?: string;
};

export function DesktopIcon({
  className,
  href,
  onKeyDown,
  ...props
}: DesktopIconProps) {
  return (
    <DI
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md p-1 hover:bg-current/10 focus-visible:bg-current/10 w-24",
        className,
      )}
      render={href ? <IntentPrefetchLink href={href} /> : undefined}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // dayos atrapa Enter para abrir la ventana por su cuenta; en un link
        // Enter debe seguirlo, igual que el clic.
        if (href && !event.defaultPrevented && event.key === "Enter") {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
      {...props}
    />
  );
}

/**
 * Todos los íconos están a la vista desde el inicio, así que el prefetch por
 * viewport de `<Link>` pediría todas las páginas al cargar. Se espera a la
 * intención — hover o foco — y entonces se restaura el prefetch por defecto.
 */
function IntentPrefetchLink({
  // dayos le pone `type="button"` al slot; en un `<a>` sobra.
  type: _type,
  onMouseEnter,
  onFocus,
  ...props
}: React.ComponentProps<typeof Link>) {
  const [intent, setIntent] = useState(false);

  return (
    <Link
      prefetch={intent ? null : false}
      onMouseEnter={(event) => {
        setIntent(true);
        onMouseEnter?.(event);
      }}
      onFocus={(event) => {
        setIntent(true);
        onFocus?.(event);
      }}
      {...props}
    />
  );
}

export function DesktopIconText({
  className,
  ...props
}: React.ComponentProps<typeof DIT>) {
  return (
    <DIT
      className={cn("select-none text-sm text-balance text-center", className)}
      {...props}
    />
  );
}
