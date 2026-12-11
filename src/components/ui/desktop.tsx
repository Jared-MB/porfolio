"use client";

import {
  DesktopIcon as DI,
  DesktopIconText as DIT,
  useDesktop,
  useDesktopApp,
} from "@dayos/core";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import {
  isClientSnapshot,
  setIconCell,
  useIconPositions,
} from "@/hooks/use-icon-positions";
import { stripLocale } from "@/i18n/config";
import {
  BOOT_STYLE_ID,
  CELL_X,
  CELL_Y,
  cellLeft,
  cellTop,
  DESKTOP_PAD,
  ICON_H,
  ICON_W,
  type IconCell,
} from "@/lib/icon-positions";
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

/** Lo que hay que mover antes de que un clic pase a ser un arrastre. */
const DRAG_THRESHOLD = 4;

type Drag = {
  pointerId: number;
  startX: number;
  startY: number;
  dragging: boolean;
  /** Deshace el arrastre y devuelve el ícono a donde estaba. */
  cancel: () => void;
  /** Quita el listener de Escape; es de este arrastre y no de un render. */
  stopListening?: () => void;
};

/**
 * Los íconos se arrastran como en un OS: al soltar encajan en la celda libre
 * más cercana de una cuadrícula y la celda se guarda en localStorage.
 *
 * El ícono vive dentro de un contenedor de tamaño fijo que se queda en su lugar
 * del grid, así mover uno no reacomoda a los demás. Con una celda guardada el
 * ícono pasa a `absolute` contra el escritorio (que es `relative`) — colocación
 * solo con CSS, sin medir nada, para que el script del `<head>` pueda pintar lo
 * mismo antes de que cargue React.
 */
export function DesktopIcon({
  className,
  href,
  onKeyDown,
  style,
  ...props
}: DesktopIconProps) {
  const { id, open } = useDesktopApp();
  const { isStacked } = useDesktop();
  const key = stripLocale(id);
  const cells = useIconPositions();
  const cell = cells[key];

  const wrapperRef = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  /** Dónde estaba el ícono al soltarlo, para animar el encaje (FLIP). */
  const pendingSettle = useRef<DOMRect | null>(null);

  // React ya colocó los íconos con estilo inline: el `<style>` del script de
  // arranque sobra y, si quedara, el reset no podría devolverlos al grid.
  useLayoutEffect(() => {
    if (isClientSnapshot(cells))
      document.getElementById(BOOT_STYLE_ID)?.remove();
  }, [cells]);

  // Corre después de que la celda nueva llegó al DOM y antes del paint.
  // biome-ignore lint/correctness/useExhaustiveDependencies: la celda es el disparador, no se lee.
  useLayoutEffect(() => {
    const from = pendingSettle.current;
    const icon = iconOf(wrapperRef.current);
    if (!from || !icon) return;
    pendingSettle.current = null;
    settle(icon, from);
  }, [cell?.col, cell?.row]);

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    suppressClick.current = false;
    if (event.button !== 0 || !event.isPrimary) return;
    // Apilados (teléfono), los íconos son una pantalla de inicio fija: el dedo
    // hace scroll o toca, no arrastra.
    if (isStacked) return;
    const icon = event.currentTarget;

    const state: Drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      dragging: false,
      cancel: () => {
        const from = icon.getBoundingClientRect();
        endDrag(icon, state);
        settle(icon, from);
      },
    };
    drag.current = state;
  };

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;

    if (!current.dragging) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      current.dragging = true;
      const icon = event.currentTarget;
      try {
        // Sin captura, un movimiento rápido saca el puntero del ícono y el
        // arrastre se corta.
        icon.setPointerCapture(event.pointerId);
      } catch {
        // El puntero ya no está activo (se soltó entre eventos): se sigue igual.
      }
      icon.dataset.dragging = "";
      icon.style.zIndex = "9999";
      icon.style.transition = "none";

      // Escape cancela el arrastre, como en un OS. En captura para ganarle a
      // los atajos del escritorio (cerrar ventana, etc.).
      const onEscape = (keyEvent: KeyboardEvent) => {
        if (keyEvent.key !== "Escape") return;
        keyEvent.preventDefault();
        keyEvent.stopPropagation();
        suppressClick.current = true;
        drag.current = null;
        current.cancel();
      };
      window.addEventListener("keydown", onEscape, true);
      current.stopListening = () =>
        window.removeEventListener("keydown", onEscape, true);
    }

    event.currentTarget.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  };

  const onPointerUp = (event: React.PointerEvent<HTMLElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    if (!current.dragging) return;

    suppressClick.current = true;
    const icon = event.currentTarget;
    const desktop = icon.offsetParent;
    const from = icon.getBoundingClientRect();
    endDrag(icon, current);
    if (!(desktop instanceof HTMLElement)) return settle(icon, from);

    const target = freeCellNear(icon, desktop, from);
    if (cell && cell.col === target.col && cell.row === target.row) {
      // La celda no cambia y React no va a re-renderizar: se anima desde acá.
      settle(icon, from);
      return;
    }
    pendingSettle.current = from;
    setIconCell(key, target);
  };

  const onPointerCancel = (event: React.PointerEvent<HTMLElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    if (current.dragging) current.cancel();
  };

  function endDrag(icon: HTMLElement, current: Drag) {
    current.stopListening?.();
    delete icon.dataset.dragging;
    icon.style.zIndex = "";
    icon.style.transform = "";
  }

  return (
    <div
      ref={wrapperRef}
      data-icon-key={key}
      // En teléfono el tamaño fijo (inline) cede a la columna de la cuadrícula.
      className="shrink-0 phone:h-auto! phone:w-full!"
      style={{ width: ICON_W, height: ICON_H }}
    >
      <DI
        data-desktop-icon=""
        className={cn(
          "relative flex cursor-pointer touch-none *:shrink-0 select-none flex-col items-center justify-center gap-1 rounded-md p-1 hover:bg-current/10 focus-visible:bg-current/10 data-dragging:cursor-grabbing data-dragging:bg-current/10",
          // `static!` ignora la celda guardada (inline o del `<style>` del
          // arranque) sin borrarla: de vuelta en escritorio, el ícono vuelve a
          // ella. Sin `touch-none`, el dedo puede hacer scroll sobre los íconos.
          "phone:static! phone:h-auto! phone:w-full! phone:touch-manipulation phone:py-2",
          className,
        )}
        style={{
          width: ICON_W,
          height: ICON_H,
          ...(cell && {
            position: "absolute",
            left: cellLeft(cell.col),
            top: cellTop(cell.row),
          }),
          ...style,
        }}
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
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        // El `<a>` y las imágenes arrancarían el drag nativo del navegador,
        // que se come los `pointermove`.
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          if (!suppressClick.current) return;
          suppressClick.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        onClick={() => {
          // Apilados, la URL de inicio es la pantalla de inicio y su ventana
          // ("sobre mí") no se abre desde la URL: el link a la URL en la que ya
          // se está no navega, así que el toque la abre directamente.
          if (isStacked && href === window.location.pathname) open();
        }}
        {...props}
      />
    </div>
  );
}

const iconOf = (wrapper: HTMLElement | null) =>
  wrapper?.querySelector<HTMLElement>(":scope > [data-desktop-icon]") ?? null;

/**
 * Anima el ícono desde `from` (donde se soltó) hasta donde quedó, con solo
 * `transform`. Con movimiento reducido simplemente aparece en su lugar.
 */
function settle(icon: HTMLElement, from: DOMRect) {
  icon.style.transition = "";
  icon.style.transform = "";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const to = icon.getBoundingClientRect();
  const dx = from.left - to.left;
  const dy = from.top - to.top;
  if (dx === 0 && dy === 0) return;

  icon.style.transition = "none";
  icon.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  icon.style.zIndex = "9999";
  // Fuerza el layout para que el navegador registre el punto de partida.
  icon.getBoundingClientRect();
  icon.style.transition = "transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1)";
  icon.style.transform = "";
  icon.addEventListener(
    "transitionend",
    () => {
      icon.style.transition = "";
      icon.style.zIndex = "";
    },
    { once: true },
  );
}

/**
 * La celda más cercana a donde se soltó el ícono que no tape a otro. Los íconos
 * que siguen en su grid no están alineados a la cuadrícula, así que la
 * ocupación se mide por solapamiento real y no por celda guardada.
 */
function freeCellNear(
  icon: HTMLElement,
  desktop: HTMLElement,
  dropped: DOMRect,
): IconCell {
  const box = desktop.getBoundingClientRect();
  const maxCol = Math.max(
    0,
    Math.floor((box.width - 2 * DESKTOP_PAD - ICON_W) / CELL_X),
  );
  const maxRow = Math.max(
    0,
    Math.floor((box.height - 2 * DESKTOP_PAD - ICON_H) / CELL_Y),
  );
  const clamp = (n: number, max: number) => Math.min(Math.max(n, 0), max);

  const wanted = {
    col: clamp(
      Math.round((dropped.left - box.left - DESKTOP_PAD) / CELL_X),
      maxCol,
    ),
    row: clamp(
      Math.round((dropped.top - box.top - DESKTOP_PAD) / CELL_Y),
      maxRow,
    ),
  };

  const others = [
    ...desktop.querySelectorAll<HTMLElement>("[data-desktop-icon]"),
  ]
    .filter((other) => other !== icon)
    .map((other) => other.getBoundingClientRect());

  const isFree = ({ col, row }: IconCell) => {
    const left = box.left + DESKTOP_PAD + col * CELL_X;
    const top = box.top + DESKTOP_PAD + row * CELL_Y;
    return others.every((other) => {
      const w =
        Math.min(left + ICON_W, other.right) - Math.max(left, other.left);
      const h = Math.min(top + ICON_H, other.bottom) - Math.max(top, other.top);
      // Un roce en el borde no cuenta: solo si tapa más de un cuarto.
      return w <= 0 || h <= 0 || w * h < (ICON_W * ICON_H) / 4;
    });
  };

  if (isFree(wanted)) return wanted;

  const candidates: IconCell[] = [];
  for (let col = 0; col <= maxCol; col++)
    for (let row = 0; row <= maxRow; row++) candidates.push({ col, row });
  candidates.sort(
    (a, b) =>
      Math.hypot((a.col - wanted.col) * CELL_X, (a.row - wanted.row) * CELL_Y) -
      Math.hypot((b.col - wanted.col) * CELL_X, (b.row - wanted.row) * CELL_Y),
  );
  return candidates.find(isFree) ?? wanted;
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
      className={cn(
        "select-none text-sm text-balance text-center phone:line-clamp-2 phone:text-xs",
        className,
      )}
      {...props}
    />
  );
}
