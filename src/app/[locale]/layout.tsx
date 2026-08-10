import type { Metadata } from "next";
import { Geist_Mono, Manrope } from "next/font/google";
import "../globals.css";
import { RoutedDesktop, WindowRouteProvider } from "@dayos/next";
import { notFound } from "next/navigation";
import { AreWePlaying } from "@/components/are-we-playing";
import { CV } from "@/components/cv";
import { Dayos } from "@/components/dayos";
import { Documents } from "@/components/documents";
import { Github } from "@/components/github";
import { GST } from "@/components/gst";
import { Home } from "@/components/home";
import { Kristall } from "@/components/kristall";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Linkedin } from "@/components/linkedin";
import { OpenJSChat } from "@/components/open-js-chat";
import { RedCross } from "@/components/red-cross";
import { SuspenseFallbackDebugger } from "@/components/sfb";
import { isLocale, LOCALES, prefixOf } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { LocaleProvider } from "@/i18n/locale-context";
import { desktopRoutes } from "@/lib/routes";

const manropeSans = Manrope({
  variable: "--font-manrope-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Dos idiomas conocidos de antemano: el escritorio entero se prerrenderiza. */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);

  return {
    title: t.meta.title,
    description: t.meta.description,
    /**
     * `languages` le dice al buscador que las dos versiones son la misma página
     * en otro idioma y no contenido duplicado.
     */
    alternates: {
      languages: Object.fromEntries(
        LOCALES.map((other) => [other, prefixOf(other)]),
      ),
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  // El middleware solo deja pasar idiomas conocidos, pero el segmento es
  // dinámico y una petición directa a `/de` llegaría igual hasta acá.
  if (!isLocale(locale)) notFound();

  const t = await getDictionary(locale);

  return (
    <html
      lang={locale}
      className={`${manropeSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body>
        <LocaleProvider value={{ locale, chrome: t.chrome }}>
          <WindowRouteProvider
            content={children}
            routes={desktopRoutes(locale)}
          >
            {/*
              El tamaño del escritorio es de la app: dayos solo garantiza que las
              ventanas se posicionen y se recorten contra él.

              La regla de los iframes sí es funcional. Mientras se arrastra o se
              redimensiona una ventana, un iframe se come el `mousemove` y el
              `mouseup` que el arrastre escucha en el `document`, y la ventana
              queda enganchada al cursor. dayos marca la interacción con
              `data-interacting` porque una regla sobre descendientes no entra en
              un `style` inline; neutralizarlos es responsabilidad de acá.
            */}
            <RoutedDesktop className="grid h-dvh max-h-dvh w-full grid-cols-2 grid-rows-2 bg-background p-4 text-foreground [&[data-interacting]_iframe]:pointer-events-none">
              <div className="grid grid-cols-2 w-fit h-fit gap-4">
                <Home />
                <CV />
                <Github />
                <Linkedin label={t.chrome.linkedin} />
              </div>
              <div className="ml-auto grid grid-cols-2 w-fit h-fit gap-4">
                <RedCross />
                <GST />
                <div />
                <Kristall />
              </div>
              <div className="mr-auto mt-auto grid grid-cols-2 w-fit h-fit gap-4">
                <OpenJSChat />
                <Dayos />
                <SuspenseFallbackDebugger />
                <AreWePlaying />
              </div>
              <div className="ml-auto mt-auto">
                <Documents />
              </div>
              {/*
                Fuera de la grilla de cuadrantes: el selector no es un icono del
                escritorio y no debería empujar a ninguno. El escritorio ya es
                `relative`, así que se posiciona contra él.
              */}
              <div className="-translate-x-1/2 absolute top-4 left-1/2">
                <LanguageSwitcher
                  label={t.language.label}
                  names={{ en: t.language.en, es: t.language.es }}
                />
              </div>
            </RoutedDesktop>
          </WindowRouteProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
