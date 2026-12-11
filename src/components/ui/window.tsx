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
  WindowSnapPreview as WSP,
} from "@dayos/core";
import { type HTMLMotionProps, motion, useReducedMotion } from "motion/react";
import { createContext, useContext, useMemo, useRef, useState } from "react";
import { useGeniePresence } from "@/hooks/use-genie-presence";
import { cn } from "@/lib/utils";

/**
 * El aspecto de las ventanas vive acá y no en dayos, que no pinta nada. Cada
 * componente mergea el `className` que le llegue en vez de descartarlo, así una
 * ventana puntual puede seguir ajustando lo suyo.
 */

/**
 * Fotografiar la ventana para el genie tarda unos cientos de ms. Minimizar lo
 * pide apenas el foco llega al botón, o el puntero se detiene sobre él, así el
 * click anima al instante; si se van sin clickear, se descarta. Cerrar no lo
 * necesita: no anima.
 */
const ExitGenieContext = createContext<{
  prepareExit: () => void;
  prepareExitSoon: () => void;
  discardExit: () => void;
} | null>(null);

function useExitGenieHandlers<T extends React.HTMLAttributes<HTMLElement>>(
  props: T,
): T {
  const exit = useContext(ExitGenieContext);
  if (!exit) return props;
  const chain =
    <E,>(own: ((event: E) => void) | undefined, ours: () => void) =>
    (event: E) => {
      own?.(event);
      ours();
    };
  return {
    ...props,
    // Con espera: el puntero que solo cruza el botón (rumbo a maximizar) no
    // tiene que fotografiar la ventana, que traba el hilo principal.
    onPointerEnter: chain(props.onPointerEnter, exit.prepareExitSoon),
    // Táctil no tiene hover: el pointerdown le gana ~100ms al click.
    onPointerDown: chain(props.onPointerDown, exit.prepareExit),
    onFocus: chain(props.onFocus, exit.prepareExit),
    onPointerLeave: chain(props.onPointerLeave, exit.discardExit),
    onBlur: chain(props.onBlur, exit.discardExit),
  };
}

type BodyProps = HTMLMotionProps<"section"> & {
  "data-snap"?: "left" | "right" | "full";
};

function AnimatedWindowBody({ className, ...props }: BodyProps) {
  const ref = useRef<HTMLElement>(null);
  const { id } = useDesktopApp();
  const { isPresent, safeToRemove } = useWindowPresence();
  const reduceMotion = useReducedMotion();
  const { minimizedWindows, isInteracting } = useDesktop();

  // Minimizar y restaurar hacen un genie hacia y desde el ícono del dock. Abrir
  // la app no anima, como en cualquier OS: la ventana aparece. Cerrar es
  // destructivo y tampoco anima la ventana: desaparece al instante (el tile
  // del dock sí anima su salida). dayos marca la minimizada en el mismo render
  // en que `isPresent` pasa a `false`, así que se distinguen sin desfase.
  const { opacity, prepareExit, prepareExitSoon, discardExit } =
    useGeniePresence({
      ref,
      appId: id,
      isPresent,
      instantExit: !minimizedWindows.includes(id),
      safeToRemove,
    });

  // dayos mueve y redimensiona la caja de `Rnd` en un solo frame al acomodar
  // la ventana (maximizar o a media pantalla), así que no hay nada que
  // interpolar: `layout` mide antes y después del commit y reproduce la
  // diferencia como transform (FLIP).
  const snap = props["data-snap"];

  // Arrastrar una ventana acomodada la restaura en el mismo render que cambia
  // `isInteracting`, y esa restauración tiene que quedar bajo el cursor. Por
  // eso el layout solo se vuelve a medir fuera de un arrastre. Soltarla en un
  // borde sí anima: dayos la acomoda cuando el arrastre ya terminó.
  const [prevSnap, setPrevSnap] = useState(snap);
  const [layoutKey, setLayoutKey] = useState(0);

  if (prevSnap !== snap) {
    setPrevSnap(snap);
    if (!isInteracting) setLayoutKey((key) => key + 1);
  }

  const exit = useMemo(
    () => ({ prepareExit, prepareExitSoon, discardExit }),
    [prepareExit, prepareExitSoon, discardExit],
  );

  return (
    <ExitGenieContext value={exit}>
      <motion.section
        {...props}
        ref={ref}
        className={cn(
          "group h-full overflow-hidden bg-window shadow-sm",
          // El radio va inline (abajo), así que en teléfono hace falta `!`.
          "phone:rounded-none! phone:shadow-none",
          className,
        )}
        // En px e inline, no `var(--radius-md)`: motion solo corrige la escala
        // de radios en px durante el FLIP. 6px es `--radius-md`.
        style={{ ...props.style, opacity, borderRadius: snap ? 0 : 6 }}
        // Solo maximizar/restaurar anima: arrastrar y redimensionar siguen al
        // puntero 1:1.
        layout={!reduceMotion}
        layoutDependency={layoutKey}
        transition={{ layout: { duration: 0.24, type: "spring", bounce: 0 } }}
      />
    </ExitGenieContext>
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
        "flex cursor-move items-center justify-between rounded-t-md border-b-border bg-primary-foreground p-2",
        "data-snap:rounded-none",
        "phone:cursor-auto phone:rounded-none phone:pt-[max(--spacing(2),env(safe-area-inset-top))]",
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
      className={cn("font-medium text-background text-sm", className)}
      {...props}
    />
  );
}

export function WindowActions({
  className,
  ...props
}: React.ComponentProps<typeof WA>) {
  return (
    <WA
      className={cn("flex items-center gap-2 text-background", className)}
      {...props}
    />
  );
}

export function WindowContent({
  className,
  ...props
}: React.ComponentProps<typeof WCo>) {
  return (
    <WCo
      className={cn(
        "phone:overscroll-contain phone:pb-[env(safe-area-inset-bottom)]",
        className,
      )}
      {...props}
    />
  );
}

const actionClassName = "rounded-md p-1 hover:bg-muted/20";

export function WindowExpand({
  className,
  ...props
}: React.ComponentProps<typeof WE>) {
  // En teléfono la app ya ocupa toda la pantalla: no hay qué maximizar.
  return (
    <WE className={cn(actionClassName, "phone:hidden", className)} {...props} />
  );
}

export function WindowClose({
  className,
  ...props
}: React.ComponentProps<typeof WC>) {
  // El único control en teléfono: 44px de objetivo para el dedo.
  return (
    <WC
      className={cn(
        actionClassName,
        "phone:inline-flex phone:size-11 phone:items-center phone:justify-center",
        className,
      )}
      {...props}
    />
  );
}

export function WindowMinimize({
  className,
  ...props
}: React.ComponentProps<typeof WM>) {
  const handlers = useExitGenieHandlers(props);
  // Sin dock en teléfono, minimizar dejaría la app sin forma de volver.
  return (
    <WM
      className={cn(actionClassName, "phone:hidden", className)}
      {...handlers}
    />
  );
}

/**
 * Dónde cae la ventana que se arrastra contra un borde. dayos la posiciona y la
 * deja debajo de esa ventana; el aspecto es de acá. Va una sola vez, como
 * primer hijo del escritorio: su lugar en el DOM es lo que la pone debajo.
 *
 * El recuadro de adentro es el que se ve: queda con un margen respecto de la
 * zona, como en cualquier OS, y es el que anima su entrada desde el centro.
 */
export function WindowSnapPreview() {
  return (
    <WSP>
      <div
        className={cn(
          "absolute inset-2 rounded-lg border border-primary/60 bg-primary/15 shadow-lg backdrop-blur-sm",
          "transition-[opacity,scale] duration-200 ease-out starting:scale-95 starting:opacity-0",
          "motion-reduce:transition-none",
        )}
      />
    </WSP>
  );
}

export { WindowAction };
