"use client";

import { useDesktop } from "@dayos/core";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import useMeasure from "react-use-measure";
import {
  GENIE_CLOSED_EVENT,
  type GenieClosedEvent,
} from "@/hooks/use-genie-presence";
import { useLocale } from "@/i18n/locale-context";
import { type RouteKey, routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { APP_ICONS } from "./app-icons";

// Red de seguridad por si la ventana se desmonta sin terminar su genie: la
// captura puede tardar hasta 2s (`SNAPSHOT_TIMEOUT_MS`) más ~0.5s del resorte.
const GENIE_CLOSE_TIMEOUT_MS = 3000;

/**
 * `openWindows` más las que acaban de cerrarse, hasta que su genie aterrice.
 * El genie primero fotografía la ventana y recién después anima, así que no
 * hay una duración fija que esperar: el tile (y con él el dock entero, si era
 * la última ventana) se queda hasta `GENIE_CLOSED_EVENT`.
 */
function useDockedWindows(openWindows: string[]) {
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

  return [...openWindows, ...closing.filter((id) => !openWindows.includes(id))];
}

export function Docker() {
  const desktop = useDesktop();
  const { locale } = useLocale();
  // Las minimizadas siguen en el dock: ahí aterriza su genie y desde ahí vuelven.
  const docked = useDockedWindows([
    ...desktop.openWindows,
    ...desktop.minimizedWindows.filter(
      (id) => !desktop.openWindows.includes(id),
    ),
  ]);

  const [ref, bounds] = useMeasure();

  // El id de una ventana es su href, así que el ícono sale de invertir las
  // rutas. Lo que no coincide es una ventana por documento (`/documents/:file`).
  const keyByHref = new Map(
    Object.entries(routes(locale)).map(([key, href]) => [
      href,
      key as RouteKey,
    ]),
  );

  return (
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
          className="fixed bottom-[max(--spacing(4),env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 overflow-hidden rounded-xl bg-background ring-1 ring-border shadow-lg"
        >
          <div className="flex w-max items-center gap-1 p-1.5" ref={ref}>
            {docked.map((id) => {
              const Icon = APP_ICONS[keyByHref.get(id) ?? "file"];
              const isActive = desktop.activeWindowId === id;
              const isMinimized = desktop.minimizedWindows.includes(id);

              return (
                <button
                  key={id}
                  type="button"
                  aria-label={desktop.windowNames[id] ?? id}
                  aria-current={isActive || undefined}
                  data-minimized={isMinimized || undefined}
                  // Donde aterriza y despega el genie de la ventana.
                  data-genie-target={id}
                  onClick={() =>
                    // Como en macOS: el tile de la ventana al frente la minimiza.
                    isActive && !isMinimized
                      ? desktop.closeWindow(id, { keepMounted: true })
                      : desktop.openWindow(id)
                  }
                  className="relative flex size-10 cursor-pointer touch-manipulation items-center justify-center rounded-lg hover:bg-current/10 focus-visible:bg-current/10"
                >
                  <Icon className={cn("size-6", isMinimized && "opacity-60")} />
                  {/* La forma, no solo el color: punto = abierta, raya = minimizada. */}
                  {(isActive || isMinimized) && (
                    <span
                      aria-hidden
                      className={cn(
                        "absolute bottom-0.5 rounded-full bg-current",
                        isMinimized ? "h-0.5 w-3 opacity-60" : "size-1",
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
  );
}
