import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "../globals.css";
import { RoutedDesktop, WindowRouteProvider } from "@dayos/next";
import { Analytics } from "@vercel/analytics/next";
import { notFound } from "next/navigation";
import { AreWePlaying } from "@/components/are-we-playing";
import { CV } from "@/components/cv";
import { Dayos } from "@/components/dayos";
import { Docker } from "@/components/docker";
import { Documents } from "@/components/documents";
import { Github } from "@/components/github";
import { GST } from "@/components/gst";
import { Home } from "@/components/home";
import { Kristall } from "@/components/kristall";
import { Linkedin } from "@/components/linkedin";
import { OpenJSChat } from "@/components/open-js-chat";
import { RedCross } from "@/components/red-cross";
import { Settings } from "@/components/settings";
import { SuspenseFallbackDebugger } from "@/components/sfb";
import { WindowSnapPreview } from "@/components/ui/window";
import { isLocale, LOCALES, prefixOf } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { LocaleProvider } from "@/i18n/locale-context";
import { bootScript } from "@/lib/icon-positions";
import { desktopRoutes, routes } from "@/lib/routes";

// El mismo VF trae los ejes `wght` e `ital`. Se declara dos veces, una por
// estilo, para que `font-style: italic` use la cursiva real y el navegador no
// la fabrique inclinando las letras.
const timelessSans = localFont({
  src: [
    {
      path: "../../assets/fonts/timeless-sans-vf.woff2",
      weight: "300 800",
      style: "normal",
    },
    {
      path: "../../assets/fonts/timeless-sans-vf.woff2",
      weight: "300 800",
      style: "italic",
    },
  ],
  variable: "--font-timeless-sans",
  display: "swap",
});

const bonheurRoyale = localFont({
  src: "../../assets/fonts/bonheur-royale-400.woff2",
  variable: "--font-bonheur-royale",
  weight: "400",
  display: "swap",
});

/**
 * `cover` para que la pantalla de inicio y las apps lleguen hasta los bordes en
 * un teléfono con notch; el contenido se aparta con `env(safe-area-inset-*)`.
 */
export const viewport: Viewport = {
  viewportFit: "cover",
};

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
      className={`${timelessSans.variable} ${bonheurRoyale.variable} h-full antialiased`}
    >
      {/*
        Los íconos movidos aparecen en su celda desde el primer frame. Sin esto
        los colocaría React al hidratar y se vería un salto: medido con CPU 4×,
        ~275 ms en el lugar equivocado y un CLS de 0.049 contra 0.003, a cambio
        de ~0.5 KB de HTML. Es un `<script>` normal y no `next/script`:
        `beforeInteractive` no bloquea el primer paint, y esto tiene que correr
        antes. Si algún día se agrega CSP, necesita su hash en `script-src`.
      */}
      <head>
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: string propio y constante, sin datos del usuario.
          dangerouslySetInnerHTML={{ __html: bootScript }}
        />
      </head>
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

              `exitHref` es la raíz del idioma y no el `/` por defecto: el
              middleware redirige `/` a `/en`, dayos no reconoce esa URL como
              navegación propia y abre la ventana de inicio al cerrar la última.
            */}
            <RoutedDesktop
              exitHref={routes(locale).home}
              // En teléfono las apps se apilan a pantalla completa y `exitHref`
              // es la pantalla de inicio. El mismo tamaño que la variante
              // `phone` de `globals.css`.
              stackBelow={{ width: 768, height: 512 }}
              className={[
                "grid h-dvh max-h-dvh w-full grid-cols-2 grid-rows-2 bg-background p-4 text-foreground [&[data-interacting]_iframe]:pointer-events-none",
                // En teléfono, una pantalla de inicio: los grupos se disuelven
                // (`contents`) y todos los íconos caen en la misma cuadrícula.
                "phone:grid-cols-4 phone:grid-rows-none phone:content-start phone:justify-items-center phone:gap-x-2 phone:gap-y-4",
                "phone:pt-[max(--spacing(4),env(safe-area-inset-top))] phone:pr-[max(--spacing(4),env(safe-area-inset-right))] phone:pb-[max(--spacing(4),env(safe-area-inset-bottom))] phone:pl-[max(--spacing(4),env(safe-area-inset-left))]",
              ].join(" ")}
            >
              {/* Primero: tiene que quedar antes que las ventanas en el DOM. */}
              <WindowSnapPreview />
              <div className="grid grid-cols-2 w-fit h-fit gap-4 phone:contents">
                <Home />
                <CV />
                <Github />
                <Linkedin label={t.chrome.linkedin} />
              </div>
              <div className="ml-auto grid grid-cols-2 w-fit h-fit gap-4 phone:contents">
                <RedCross />
                <GST />
                <div className="phone:hidden" />
                <Kristall />
              </div>
              <div className="mr-auto mt-auto grid grid-cols-2 w-fit h-fit gap-4 phone:contents">
                <OpenJSChat />
                <Dayos />
                <SuspenseFallbackDebugger />
                <AreWePlaying />
              </div>
              <div className="ml-auto mt-auto phone:contents">
                <Documents />
                <Settings />
              </div>
              <Docker />
            </RoutedDesktop>
          </WindowRouteProvider>
        </LocaleProvider>
        <Analytics />
      </body>
    </html>
  );
}
