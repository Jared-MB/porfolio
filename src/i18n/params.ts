import { notFound } from "next/navigation";
import { isLocale } from "./config";

/**
 * El middleware solo deja pasar idiomas conocidos, pero `[locale]` es un
 * segmento dinámico y una petición directa a `/de/dayos` llega igual: sin este
 * chequeo, `getDictionary` recibiría un idioma que no existe.
 */
export async function localeFrom(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}
