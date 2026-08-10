import { type NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  prefixOf,
} from "@/i18n/config";

/**
 * `Accept-Language` viene ordenado por calidad y con etiquetas de región
 * (`es-MX`), así que hay que mirar la `q` y quedarse con la parte del idioma.
 * La cookie va primero: una elección explícita del visitante gana sobre lo que
 * traiga configurado el navegador.
 */
function preferredLocale(request: NextRequest) {
  const chosen = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(chosen)) return chosen;

  const header = request.headers.get("accept-language");
  if (header === null) return DEFAULT_LOCALE;

  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const quality = params.find((param) => param.startsWith("q="));
      return {
        tag: tag.toLowerCase(),
        q: quality === undefined ? 1 : Number(quality.slice(2)),
      };
    })
    .filter(({ q }) => Number.isFinite(q) && q > 0)
    .sort((a, b) => b.q - a.q);

  for (const { tag } of ranked) {
    const language = tag.split("-")[0];
    if (isLocale(language)) return language;
  }
  return DEFAULT_LOCALE;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  /**
   * El selector de idioma navega a `?lang=xx`. Sin eso, elegir inglés desde una
   * URL en español no funcionaría: el inglés no lleva prefijo, así que la
   * petición llegaría igual que cualquier otra y la cookie — todavía en `es` —
   * la mandaría de vuelta a `/es`. Que sea un parámetro y no un click con JS es
   * lo que hace que el selector siga siendo un enlace de verdad, con su
   * "abrir en pestaña nueva".
   */
  const requested = request.nextUrl.searchParams.get("lang");
  if (isLocale(requested)) {
    const url = request.nextUrl.clone();
    url.searchParams.delete("lang");
    const response = NextResponse.redirect(url);
    response.cookies.set(LOCALE_COOKIE, requested, {
      path: "/",
      maxAge: LOCALE_COOKIE_MAX_AGE,
      sameSite: "lax",
    });
    return response;
  }

  const [, first] = pathname.split("/");

  // Ya trae prefijo: se sirve tal cual y se recuerda la elección.
  if (isLocale(first)) {
    const response = NextResponse.next();
    response.cookies.set(LOCALE_COOKIE, first, {
      path: "/",
      maxAge: LOCALE_COOKIE_MAX_AGE,
      sameSite: "lax",
    });
    return response;
  }

  /**
   * Redirección y no reescritura, y para los dos idiomas por igual. Reescribir
   * dejaría al navegador en `/dayos` mientras el HTML se generó para
   * `/en/dayos`, y dayos lee el pathname en el render del servidor para saber
   * qué ventana abrir: con los dos pathnames distintos no matchea ninguna ruta
   * y la página se renderiza sin ventana. Ver `prefixOf`.
   *
   * Los enlaces viejos sin prefijo no se rompen — llegan acá y salen
   * redirigidos al idioma que corresponda.
   */
  const locale = preferredLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = `${prefixOf(locale)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  /**
   * El matcher que se copia y pega por ahí excluye todo lo que tenga un punto,
   * y eso se comería `/cv.pdf`, que acá es una ruta y no un archivo. Por eso la
   * lista es de extensiones concretas — las que hay en `public/` — y no un
   * `.*\..*` a ciegas.
   */
  matcher: [
    "/((?!_next/|api/|favicon\\.ico$|.*\\.(?:svg|avif|webp|png|jpe?g|gif|ico|woff2?|txt|xml|json)$).*)",
  ],
};
