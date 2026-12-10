export const LOCALES = ["en", "es"] as const;
export type Locale = (typeof LOCALES)[number];

/**
 * El idioma al que se cae cuando no hay ni cookie ni `Accept-Language` que
 * sirvan. No es "el que no lleva prefijo": todos lo llevan.
 */
export const DEFAULT_LOCALE: Locale = "en";

/** La elección explícita del visitante, para no volver a adivinar en cada visita. */
export const LOCALE_COOKIE = "NEXT_LOCALE";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const isLocale = (value: unknown): value is Locale =>
  LOCALES.includes(value as Locale);

/**
 * Todos los idiomas llevan prefijo, incluido el de por defecto, y esto no es
 * una preferencia estética: dejar el inglés en la raíz obliga a que el
 * middleware reescriba `/dayos` a `/en/dayos`, y entonces el HTML se
 * prerrenderiza con un pathname — `/en/dayos` — distinto del que ve el
 * navegador — `/dayos` —. dayos decide qué ventana está abierta a partir del
 * pathname y durante el render del servidor, así que con la reescritura no
 * encuentra ninguna ruta que matchee, no abre ventana y el contenido de la
 * página se tira: exactamente el escritorio vacío que el adaptador existe para
 * evitar. Sin reescritura, servidor y navegador ven el mismo pathname.
 */
export const prefixOf = (locale: Locale) => `/${locale}`;

/**
 * El inverso de `prefixOf` sobre un href: `/en/github` → `/github`, `/en` → `/`.
 * Para lo que tiene que ser igual en todos los idiomas aunque el href no lo sea,
 * como la posición de un ícono del escritorio.
 */
export const stripLocale = (href: string) => {
  const [, first, ...rest] = href.split("/");
  if (!isLocale(first)) return href;
  return `/${rest.join("/")}`;
};
