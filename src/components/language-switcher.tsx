"use client";

import { usePathname } from "next/navigation";
import { isLocale, LOCALES, type Locale, prefixOf } from "@/i18n/config";
import { useLocale } from "@/i18n/locale-context";

/**
 * Enlaces de verdad y no botones con `router.push`: cambiar de idioma es
 * navegar, y así el ⌘+click abre la otra versión en una pestaña nueva.
 *
 * El `?lang` es para el middleware, que ahí guarda la elección y redirige a la
 * URL limpia. La ruta se conserva — de `/es/dayos` se sale a `/dayos` — porque
 * cambiar de idioma no debería devolverte a la portada.
 */
export function LanguageSwitcher({
  label,
  names,
}: {
  label: string;
  names: Record<Locale, string>;
}) {
  const { locale } = useLocale();
  const pathname = usePathname();

  const [, first, ...rest] = pathname.split("/");
  const bare = isLocale(first) ? `/${rest.join("/")}` : pathname;

  const hrefFor = (target: Locale) =>
    `${prefixOf(target)}${bare === "/" ? "" : bare}?lang=${target}`;

  return (
    <nav
      aria-label={label}
      className="flex items-center gap-1 rounded-md bg-amber-100/40 p-1 text-sm"
    >
      {LOCALES.map((target) => {
        const current = target === locale;
        return (
          <a
            key={target}
            href={hrefFor(target)}
            hrefLang={target}
            aria-current={current ? "true" : undefined}
            className="rounded px-2 py-1 text-foreground/60 hover:text-foreground aria-[current]:bg-amber-200/60 aria-[current]:font-medium aria-[current]:text-foreground"
          >
            {names[target]}
          </a>
        );
      })}
    </nav>
  );
}
