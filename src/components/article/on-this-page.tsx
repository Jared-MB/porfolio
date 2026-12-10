"use client";

import { useEffect, useId, useRef, useState } from "react";
import { scrollParent, scrollToSection } from "./table-of-contents";

/**
 * Navegación lateral que se arma sola con los `h2` y `h3` que tenga adentro:
 *
 * ```tsx
 * <OnThisPage label="En esta página">
 *   <h3>El punto de inflexión</h3>
 *   <p>…</p>
 * </OnThisPage>
 * ```
 *
 * El índice sale del DOM y no de una lista escrita aparte, así que el artículo
 * se sigue escribiendo con encabezados normales — sin ids, sin `export
 * sections` —, y lo que se ve en la navegación es siempre lo que hay en el
 * cuerpo. Como observa los cambios, una pestaña que cambia el contenido cambia
 * también el índice.
 *
 * Un encabezado sin `id` recibe uno a partir de su texto; si ya lo trae, se
 * respeta, así un enlace puede apuntar a un ancla fija.
 */
type Heading = { id: string; title: string; level: number };

function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function collectHeadings(root: HTMLElement): Heading[] {
  const used = new Set<string>();
  return Array.from(root.querySelectorAll<HTMLElement>("h2, h3")).map((el) => {
    const title = el.textContent?.trim() ?? "";
    if (!el.id) {
      const base = slugify(title) || "seccion";
      let id = base;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
      el.id = id;
    }
    used.add(el.id);
    // Para que el click pueda mandarle el foco, como haría el ancla.
    if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
    return { id: el.id, title, level: Number(el.tagName[1]) };
  });
}

const sameHeadings = (a: Heading[], b: Heading[]) =>
  a.length === b.length &&
  a.every(
    (h, i) =>
      h.id === b[i].id && h.title === b[i].title && h.level === b[i].level,
  );

function useHeadings(ref: React.RefObject<HTMLElement | null>) {
  const [headings, setHeadings] = useState<Heading[]>([]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const scan = () => {
      const next = collectHeadings(root);
      setHeadings((prev) => (sameHeadings(prev, next) ? prev : next));
    };
    scan();

    // Solo hijos y texto: asignar `id` y `tabindex` es un cambio de atributo y
    // no vuelve a disparar el observer.
    const observer = new MutationObserver(scan);
    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, [ref]);

  return headings;
}

/**
 * El activo es el último encabezado que ya pasó una línea al 30% del alto del
 * contenedor: un encabezado es una línea, no un bloque, así que "visible" no
 * dice nada — lo que importa es en qué tramo está leyendo uno. Abajo del todo
 * se marca el último aunque no haya llegado a la línea, porque ya no queda
 * scroll para subirlo.
 */
function useActiveHeading(headings: Heading[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const nodes = headings
      .map(({ id }) => document.getElementById(id))
      .filter((node) => node !== null);
    if (nodes.length === 0) return;

    const root = scrollParent(nodes[0]);
    const scroller = root ?? document.documentElement;
    let frame = 0;

    const update = () => {
      frame = 0;
      const atBottom =
        scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 2;
      if (atBottom) {
        setActive(nodes[nodes.length - 1].id);
        return;
      }
      const top = root ? root.getBoundingClientRect().top : 0;
      const line = top + scroller.clientHeight * 0.3;
      let current = nodes[0].id;
      for (const node of nodes) {
        if (node.getBoundingClientRect().top > line) break;
        current = node.id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    const target = root ?? window;
    target.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headings]);

  return active;
}

export function OnThisPage({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const headings = useHeadings(ref);
  const active = useActiveHeading(headings);
  const labelId = useId();
  const top = Math.min(...headings.map(({ level }) => level));

  return (
    <div className="@container">
      <div className="grid @3xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div ref={ref} className="min-w-0 [&_:is(h2,h3)]:scroll-mt-6">
          {children}
        </div>
        <aside className="hidden border-muted border-l border-dashed @3xl:block">
          {headings.length > 0 && (
            <nav
              aria-labelledby={labelId}
              className="sticky top-0 flex flex-col gap-3 py-8 pr-4 pl-8"
            >
              <p id={labelId} className="font-medium text-sm">
                {label}
              </p>
              <ul className="flex flex-col">
                {headings.map(({ id, title, level }) => (
                  <li key={id} className="flex">
                    <a
                      href={`#${id}`}
                      onClick={(event) => scrollToSection(event, id)}
                      aria-current={active === id ? "location" : undefined}
                      data-nested={level > top || undefined}
                      className="relative py-1 text-muted-foreground/60 text-sm transition-colors before:absolute before:inset-y-0 before:left-[calc(-2rem-1.5px)] before:w-0.5 hover:text-muted-foreground aria-[current=location]:text-foreground aria-[current=location]:before:bg-foreground data-nested:pl-3"
                    >
                      {title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </aside>
      </div>
    </div>
  );
}
