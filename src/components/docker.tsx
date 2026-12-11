"use client";

import { useDesktop } from "@dayos/core";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import useMeasure from "react-use-measure";
import {
  discardGenieExit,
  GENIE_CLOSED_EVENT,
  type GenieClosedEvent,
  prepareGenieExit,
} from "@/hooks/use-genie-presence";
import { useLocale } from "@/i18n/locale-context";
import { type RouteKey, routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { APP_ICONS } from "./app-icons";

// Red de seguridad por si la ventana se desmonta sin terminar su genie: la
// captura puede tardar hasta 2s (`SNAPSHOT_TIMEOUT_MS`) más ~0.5s del resorte.
const GENIE_CLOSE_TIMEOUT_MS = 3000;

// El primer tooltip espera; mientras se recorre el dock, los siguientes salen
// al instante (y siguen así un rato después de salir del último tile).
const TOOLTIP_DELAY_MS = 400;
const TOOLTIP_WARM_MS = 300;

type DockTooltip = { id: string; label: string; x: number; bottom: number };

/** Nombre de la app sobre el tile con hover o foco de teclado. */
function useDockTooltip() {
  const [tooltip, setTooltip] = useState<DockTooltip | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastHiddenAt = useRef(0);
  const visible = useRef(false);

  const show = useCallback((id: string, label: string, el: HTMLElement) => {
    clearTimeout(timer.current);
    const reveal = () => {
      // Se mide al mostrarlo: el nav tiene `overflow-hidden` (anima su ancho),
      // así que el tooltip vive fuera y se posiciona fijo sobre el tile.
      const rect = el.getBoundingClientRect();
      visible.current = true;
      setTooltip({
        id,
        label,
        x: rect.left + rect.width / 2,
        bottom: window.innerHeight - rect.top + 8,
      });
    };
    const warm =
      visible.current || Date.now() - lastHiddenAt.current < TOOLTIP_WARM_MS;
    if (warm) reveal();
    else timer.current = setTimeout(reveal, TOOLTIP_DELAY_MS);
  }, []);

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    if (visible.current) lastHiddenAt.current = Date.now();
    visible.current = false;
    setTooltip(null);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return { tooltip, show, hide };
}

/**
 * `openWindows` más las que acaban de cerrarse, hasta que su genie aterrice.
 * El genie primero fotografía la ventana y recién después anima, así que no
 * hay una duración fija que esperar: el tile (y con él el dock entero, si era
 * la última ventana) se queda hasta `GENIE_CLOSED_EVENT`.
 */
function useDockedWindows(
  openWindows: string[],
  windowNames: Record<string, string>,
) {
  const [closing, setClosing] = useState<string[]>([]);
  const [previous, setPrevious] = useState(openWindows);

  // Durante el render y no en un efecto: con un efecto hay un commit en el que
  // la ventana ya no está abierta ni todavía en `closing`. Si era la última, el
  // dock queda vacío ese frame, `AnimatePresence` arranca su salida y el dock
  // vuelve cuando corre el efecto. Se compara por contenido porque
  // `openWindows` es un array nuevo en cada render.
  if (previous.join("\n") !== openWindows.join("\n")) {
    setPrevious(openWindows);
    const closed = previous.filter((id) => !openWindows.includes(id));
    // Reabrir una ventana que se está cerrando la saca de `closing`.
    setClosing((ids) => [
      ...new Set([...ids.filter((id) => !openWindows.includes(id)), ...closed]),
    ]);
  }

  const release = useCallback(
    (appId: string) => setClosing((ids) => ids.filter((id) => id !== appId)),
    [],
  );

  useEffect(() => {
    const onClosed = (event: Event) =>
      release((event as GenieClosedEvent).detail.appId);
    window.addEventListener(GENIE_CLOSED_EVENT, onClosed);
    return () => window.removeEventListener(GENIE_CLOSED_EVENT, onClosed);
  }, [release]);

  // Un temporizador por ventana en `closing`, mientras siga ahí.
  const timeouts = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const pending = timeouts.current;
    for (const [appId, timeout] of pending) {
      if (closing.includes(appId)) continue;
      clearTimeout(timeout);
      pending.delete(appId);
    }
    for (const appId of closing) {
      if (pending.has(appId)) continue;
      pending.set(
        appId,
        setTimeout(() => {
          pending.delete(appId);
          release(appId);
        }, GENIE_CLOSE_TIMEOUT_MS),
      );
    }
  }, [closing, release]);

  useEffect(() => {
    const pending = timeouts.current;
    return () => {
      for (const timeout of pending.values()) clearTimeout(timeout);
      pending.clear();
    };
  }, []);

  // Solo se espera a una ventana que sigue montada, que es la que tiene nombre
  // (dayos lo borra al desmontarla). Una ventana de archivo se desmonta en el
  // acto al cerrarla (`useDynamicWindows` solo devuelve las abiertas), nunca
  // avisa que terminó, y su tile quedaba en el dock hasta el temporizador.
  return [
    ...openWindows,
    ...closing.filter((id) => !openWindows.includes(id) && id in windowNames),
  ];
}

export function Docker() {
  const desktop = useDesktop();
  const { locale } = useLocale();
  // Las minimizadas siguen en el dock: ahí aterriza su genie y desde ahí vuelven.
  const docked = useDockedWindows(
    [
      ...desktop.openWindows,
      ...desktop.minimizedWindows.filter(
        (id) => !desktop.openWindows.includes(id),
      ),
    ],
    desktop.windowNames,
  );

  const [ref, bounds] = useMeasure();
  const { tooltip, show, hide } = useDockTooltip();
  // Si el tile con hover desaparece no llega `pointerleave`.
  const visibleTooltip =
    tooltip && docked.includes(tooltip.id) ? tooltip : null;

  // El id de una ventana es su href, así que el ícono sale de invertir las
  // rutas. Lo que no coincide es una ventana por documento (`/documents/:file`).
  const keyByHref = new Map(
    Object.entries(routes(locale)).map(([key, href]) => [
      href,
      key as RouteKey,
    ]),
  );

  return (
    <>
      <AnimatePresence>
        {docked.length === 0 ? null : (
          <motion.nav
            // Sin medir todavía no hay ancho que animar: el nav se ajusta solo.
            // `initial={false}` evita que el primer ancho medido crezca desde 0.
            initial={{
              opacity: 0,
              y: -20,
            }}
            animate={
              bounds.width
                ? { width: bounds.width, y: 0, opacity: 1 }
                : { y: 0, opacity: 1 }
            }
            exit={{
              y: 20,
              opacity: 0,
            }}
            aria-label="Apps"
            // En teléfono se ve una app a la vez y no se minimiza: sin dock.
            className="phone:hidden fixed bottom-[max(--spacing(4),env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 overflow-hidden rounded-xl bg-background ring-1 ring-border shadow-lg"
          >
            <div className="flex w-max items-center gap-1 p-1.5" ref={ref}>
              {docked.toSorted().map((id) => {
                const Icon = APP_ICONS[keyByHref.get(id) ?? "file"];
                const isActive = desktop.activeWindowId === id;
                const isMinimized = desktop.minimizedWindows.includes(id);
                const label = desktop.windowNames[id] ?? id;
                // El click la minimiza: se fotografía antes, como desde el
                // botón de la ventana, para que el genie salga al instante.
                const minimizes = isActive && !isMinimized;

                return (
                  <button
                    key={id}
                    type="button"
                    aria-label={label}
                    // Solo mouse: en touch el hover queda pegado tras el tap.
                    onPointerEnter={(event) =>
                      event.pointerType === "mouse" &&
                      show(id, label, event.currentTarget)
                    }
                    // `move` y no `enter`: tras restaurar desde acá el puntero
                    // sigue encima, y el próximo click vuelve a minimizar.
                    onPointerMove={() =>
                      minimizes && prepareGenieExit(id, { soon: true })
                    }
                    // Táctil no tiene hover: el pointerdown le gana al click.
                    onPointerDown={() => minimizes && prepareGenieExit(id)}
                    onPointerLeave={() => {
                      hide();
                      discardGenieExit(id);
                    }}
                    onFocus={(event) => {
                      if (minimizes) prepareGenieExit(id);
                      if (event.currentTarget.matches(":focus-visible")) {
                        show(id, label, event.currentTarget);
                      }
                    }}
                    onBlur={() => {
                      hide();
                      discardGenieExit(id);
                    }}
                    aria-current={isActive || undefined}
                    data-minimized={isMinimized || undefined}
                    // Donde aterriza y despega el genie de la ventana.
                    data-genie-target={id}
                    onClick={() => {
                      hide();
                      // Como en macOS: el tile de la ventana al frente la minimiza.
                      minimizes
                        ? desktop.closeWindow(id, { keepMounted: true })
                        : desktop.openWindow(id);
                    }}
                    className="relative flex size-10 cursor-pointer touch-manipulation items-center justify-center rounded-lg hover:bg-current/10 focus-visible:bg-current/10"
                  >
                    <Icon
                      className={cn("size-6", isMinimized && "opacity-60")}
                    />
                    {/* La forma, no solo el color: punto = abierta, raya = minimizada. */}
                    {(isActive || isMinimized) && (
                      <motion.span
                        aria-hidden
                        layout
                        layoutId={`icon-indicator`}
                        className={cn(
                          "absolute bottom-0.5 rounded-full bg-current",
                          isMinimized ? "h-0.5 w-3 opacity-60" : "size-1",
                        )}
                      />
                    )}
                    {(isActive || isMinimized) && (
                      <motion.span
                        aria-hidden
                        layout
                        layoutId={`icon-indicator-${id}`}
                        className={cn(
                          "absolute bottom-0.5 rounded-full bg-current",
                          isMinimized
                            ? "h-0.5 w-3 opacity-60"
                            : "opacity-0! size-1",
                        )}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {visibleTooltip && (
          <motion.div
            key="dock-tooltip"
            // El nombre ya es el `aria-label` del botón.
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            style={{ left: visibleTooltip.x, bottom: visibleTooltip.bottom }}
            className="pointer-events-none fixed z-50 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-md"
          >
            {visibleTooltip.label}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
