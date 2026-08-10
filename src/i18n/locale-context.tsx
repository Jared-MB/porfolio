"use client";

import { createContext, useContext } from "react";
import { type RouteKey, routes } from "@/lib/routes";
import type { Locale } from "./config";
import type { Dictionary } from "./dictionaries/en";

/**
 * Las ventanas son componentes de cliente y necesitan dos cosas del idioma: su
 * href, que ahora lleva prefijo, y el nombre que muestran. El diccionario
 * entero no cruza el borde — solo el cromo, que es lo que usan —, así que el
 * bundle no se lleva la prosa de los artículos.
 */
type LocaleValue = {
  locale: Locale;
  chrome: Dictionary["chrome"];
};

const LocaleContext = createContext<LocaleValue | null>(null);

export function LocaleProvider({
  value,
  children,
}: {
  value: LocaleValue;
  children: React.ReactNode;
}) {
  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const value = useContext(LocaleContext);
  if (value === null) {
    throw new Error("useLocale necesita un LocaleProvider más arriba.");
  }
  return value;
}

/** El href de una ventana en el idioma actual, que es también su id de app. */
export function useRoute(key: RouteKey) {
  const { locale } = useLocale();
  return routes(locale)[key];
}
