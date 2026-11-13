import { type Locale, prefixOf } from "@/i18n/config";

/**
 * Rutas del escritorio, en un módulo propio y sin `"use client"` a propósito:
 * el layout es un server component y los componentes de app son de cliente, así
 * que colgar el href de cada componente (`Home.href`) no funciona — cruzando
 * ese borde el server recibe una referencia serializable, no la función, y la
 * propiedad llega `undefined`.
 *
 * El href de cada ventana es también su id de app: son la misma identidad.
 */
const PATHS = {
  home: "",
  cv: "/cv.pdf",
  github: "/github",
  documents: "/documents",
  file: "/documents/:file",
  "red-cross": "/red-cross",
  gst: "/gst",
  kristall: "/kristall",
  "open-js-chat": "/open-js-chat",
  dayos: "/dayos",
  sfb: "/sfb",
  "are-we-playing": "/are-we-playing",
  settings: "/settings",
} as const;

export type RouteKey = keyof typeof PATHS;

/**
 * El prefijo entra en el href — y por lo tanto en el id de la ventana —, así
 * que la ventana de inicio es `/en` o `/es` y ya no `/`. Sin eso el escritorio
 * no encontraría ninguna ventana para las URLs con idioma.
 */
export const routes = (locale: Locale): Record<RouteKey, string> => {
  const prefix = prefixOf(locale);
  return Object.fromEntries(
    Object.entries(PATHS).map(([key, path]) => [key, `${prefix}${path}`]),
  ) as Record<RouteKey, string>;
};

/** Lo que el provider necesita para saber qué ventana abrir en cada URL. */
export const desktopRoutes = (locale: Locale) => Object.values(routes(locale));
