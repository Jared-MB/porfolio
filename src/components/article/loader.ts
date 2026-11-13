import type { Locale } from "@/i18n/config";

/**
 * Lo que un .mdx de artículo exporta. `sections` es opcional: un artículo
 * corto no necesita índice, y sin él no se dibuja la navegación.
 */
export type ArticleModule = typeof import("*.mdx");

/**
 * Un artículo por idioma, elegidos por un mapa estático y no por
 * `` import(`./${locale}.mdx`) ``: con la plantilla el bundler no sabe cuál va
 * a hacer falta y se trae todos los que encuentre.
 *
 * El `Record<Locale, …>` es lo que obliga a escribir el archivo de cada idioma:
 * agregar uno a `LOCALES` rompe el tipo de todos los artículos hasta que exista.
 */
export const articleLoader =
  (articles: Record<Locale, () => Promise<ArticleModule>>) =>
  (locale: Locale) =>
    articles[locale]();
