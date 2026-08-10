import type { Locale } from "@/i18n/config";

/**
 * Un artículo por idioma, elegidos por un mapa estático y no por
 * `` import(`./${locale}.mdx`) ``: con la plantilla el bundler no sabe cuál va
 * a hacer falta y se trae todos los que encuentre.
 */
const ARTICLES = {
  en: () => import("./en.mdx"),
  es: () => import("./es.mdx"),
};

export const getArticle = (locale: Locale) => ARTICLES[locale]();
