import "server-only";
import type { Locale } from "./config";
import type { Dictionary } from "./dictionaries/en";

/**
 * Mapa estático y no `` import(`./dictionaries/${locale}`) ``: con la plantilla
 * el bundler no sabe cuál va a hacer falta y se los trae todos.
 */
const DICTIONARIES: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./dictionaries/en").then((m) => m.en),
  es: () => import("./dictionaries/es").then((m) => m.es),
};

export const getDictionary = (locale: Locale) => DICTIONARIES[locale]();
