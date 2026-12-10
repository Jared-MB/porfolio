import type { Locale } from "@/i18n/config";
import type { ArticleComponents } from "./article-components";

/**
 * Lo que exporta un artículo, sea .mdx o .tsx: el loader mira la forma del
 * módulo, no la extensión. Está escrito a mano y no sale de
 * `typeof import("*.mdx")` porque un `declare module` no puede marcar un export
 * como opcional, y `sections` lo es: un artículo corto no necesita índice, y
 * sin él no se dibuja la navegación.
 *
 * `components` llega siempre — `ArticlePage` lo arma — y con su tipo real, así
 * un .tsx saca `Section` de ahí y no de `prose`: el de `prose` pide el título a
 * mano y el de acá lo busca en `sections`, igual que en un .mdx.
 */
export type ArticleModule = {
  meta: { title: string; description: string };
  sections?: { id: string; title: string }[];
  default: (props: { components: ArticleComponents }) => React.JSX.Element;
};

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
