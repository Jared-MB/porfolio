"use client";

import {
  useDesktop,
  useDesktopApp,
  useWindowPresence,
  Window as W,
  WindowActions as WA,
  WindowClose as WC,
  WindowContent as WCo,
  WindowExpand as WE,
  WindowHeader as WH,
  WindowAction,
  WindowMinimize as WM,
  WindowName as WN,
} from "@dayos/core";
import { type HTMLMotionProps, motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { useGeniePresence } from "@/hooks/use-genie-presence";
import { cn } from "@/lib/utils";

/**
 * El aspecto de las ventanas vive acá y no en dayos, que no pinta nada. Cada
 * componente mergea el `className` que le llegue en vez de descartarlo, así una
 * ventana puntual puede seguir ajustando lo suyo.
 */

type BodyProps = HTMLMotionProps<"section"> & {
  "data-maximized"?: string;
};

function AnimatedWindowBody({ className, ...props }: BodyProps) {
  const ref = useRef<HTMLElement>(null);
  const { id } = useDesktopApp();
  const { isPresent, safeToRemove } = useWindowPresence();
  const reduceMotion = useReducedMotion();

  // Abrir y cerrar hacen un genie desde y hacia el ícono del dock.
  const opacity = useGeniePresence({
    ref,
    appId: id,
    isPresent,
    safeToRemove,
  });

  // dayos mueve y redimensiona la caja de `Rnd` en un solo frame al maximizar,
  // así que no hay nada que interpolar: `layout` mide antes y después del
  // commit y reproduce la diferencia como transform (FLIP).
  const isMaximized = props["data-maximized"] !== undefined;

  // Arrastrar una ventana maximizada la restaura en el mismo render que cambia
  // `isInteracting`, y esa restauración tiene que quedar bajo el cursor. Por
  // eso el layout solo se vuelve a medir fuera de un arrastre.
  const { isInteracting } = useDesktop();
  const [prevMaximized, setPrevMaximized] = useState(isMaximized);
  const [layoutKey, setLayoutKey] = useState(0);

  if (prevMaximized !== isMaximized) {
    setPrevMaximized(isMaximized);
    if (!isInteracting) setLayoutKey((key) => key + 1);
  }

  return (
    <motion.section
      {...props}
      ref={ref}
      className={cn("h-full overflow-hidden bg-amber-50 shadow-sm", className)}
      // En px e inline, no `var(--radius-md)`: motion solo corrige la escala
      // de radios en px durante el FLIP. 6px es `--radius-md`.
      style={{ ...props.style, opacity, borderRadius: isMaximized ? 0 : 6 }}
      // Solo maximizar/restaurar anima: arrastrar y redimensionar siguen al
      // puntero 1:1.
      layout={!reduceMotion}
      layoutDependency={layoutKey}
      transition={{ layout: { duration: 0.24, type: "spring", bounce: 0 } }}
    />
  );
}

export function Window({
  className,
  ...props
}: Omit<React.ComponentProps<typeof W>, "render">) {
  return <W {...props} render={<AnimatedWindowBody className={className} />} />;
}

export function WindowHeader({
  className,
  ...props
}: React.ComponentProps<typeof WH>) {
  return (
    <WH
      className={cn(
        "flex cursor-move items-center justify-between rounded-t-md border-b-border bg-amber-50 p-2",
        // Antes era `isMaximized && "rounded-none"` adentro de dayos; ahora el
        // estado viaja como data-attr y el estilo lo resuelve CSS.
        "data-maximized:rounded-none",
        className,
      )}
      {...props}
    />
  );
}

export function WindowName({
  className,
  ...props
}: React.ComponentProps<typeof WN>) {
  return (
    <WN
      className={cn("font-medium text-foreground/70 text-sm", className)}
      {...props}
    />
  );
}

export function WindowActions({
  className,
  ...props
}: React.ComponentProps<typeof WA>) {
  return <WA className={cn("flex items-center gap-2", className)} {...props} />;
}

export function WindowContent({
  className,
  ...props
}: React.ComponentProps<typeof WCo>) {
  return <WCo className={cn("p-2", className)} {...props} />;
}

const actionClassName = "rounded-md p-1 hover:bg-amber-100/80";

export function WindowExpand({
  className,
  ...props
}: React.ComponentProps<typeof WE>) {
  return <WE className={cn(actionClassName, className)} {...props} />;
}

export function WindowClose({
  className,
  ...props
}: React.ComponentProps<typeof WC>) {
  return <WC className={cn(actionClassName, className)} {...props} />;
}

export function WindowMinimize({
  className,
  ...props
}: React.ComponentProps<typeof WM>) {
  return <WM className={cn(actionClassName, className)} {...props} />;
}

export { WindowAction };
