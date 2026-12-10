import Image from "next/image";
import Link from "next/link";
import { type Locale, prefixOf } from "@/i18n/config";
import { cn } from "@/lib/utils";

/**
 * Todo lo que tiene un `className` o un número vive acá, y por eso el artículo
 * en .mdx no tiene ninguno de los dos: quien traduce escribe prosa y nada más.
 */

/** El párrafo de markdown, que es casi todo el artículo. */
export function P({ children }: { children?: React.ReactNode }) {
  return <p className="text-foreground/80">{children}</p>;
}

export function Handwriting({ children }: { children?: React.ReactNode }) {
  return <span className="font-handwriting line-through">{children}</span>;
}

/** El encabezado del artículo: título y entrada. */
export function Intro({ children }: { children: React.ReactNode }) {
  return <header className="flex flex-col gap-2">{children}</header>;
}

export function H1({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h1
      className={cn(
        "font-medium text-3xl text-foreground leading-tight",
        className,
      )}
    >
      {children}
    </h1>
  );
}

/**
 * Un aparte, más chico y más apagado que el cuerpo.
 *
 * Es un `div` y no un `p`: si en el .mdx el contenido va en sus propias líneas,
 * MDX lo envuelve en párrafos, y un `p` adentro de otro es HTML inválido. En
 * una sola línea llega como texto pelado; los dos casos se ven igual porque
 * los párrafos de adentro heredan el color del aparte en vez del de `P`.
 */
export function Note({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 text-foreground/60 text-sm [&>p]:text-inherit">
      {children}
    </div>
  );
}

/**
 * Un bloque cercado llega como `<pre><code class="language-…">`, y el inline
 * como un `code` pelado: esa clase es lo único que distingue a los dos, y sin
 * mirarla el fondo del inline se dibujaría también adentro del bloque.
 */
export function Code({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  if (className?.startsWith("language-")) {
    return <code className={className}>{children}</code>;
  }
  return (
    <code className="rounded bg-amber-100/60 px-1 font-mono text-[0.85em]">
      {children}
    </code>
  );
}

export function Pre({ children }: { children?: React.ReactNode }) {
  return (
    <pre className="overflow-x-auto rounded-md bg-amber-100/40 p-3 font-mono text-xs leading-relaxed">
      {children}
    </pre>
  );
}

/**
 * Markdown escribe todos los enlaces igual, así que el destino decide el resto:
 * abrir en otra pestaña es para los que salen del sitio, un ancla se queda
 * donde está y una ruta propia (`/kristall`) lleva el prefijo del idioma — el
 * .mdx la escribe sin él, y sin el prefijo saltaría a la versión en inglés.
 */
export function A({
  href = "",
  locale,
  children,
}: {
  href?: string;
  locale: Locale;
  children?: React.ReactNode;
}) {
  const className = "underline underline-offset-2 hover:text-foreground";
  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  }
  if (href.startsWith("/")) {
    return (
      <Link href={`${prefixOf(locale)}${href}`} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

/**
 * El `scroll-mt` es para el salto del ancla: sin él el título queda pegado al
 * borde de arriba de la ventana. El `tabIndex` es para que el índice pueda
 * mandarle el foco al llegar, como haría el ancla; negativo, así no entra en el
 * recorrido del tabulador.
 *
 * El título llega por prop y no del .mdx: la lista de secciones del artículo es
 * la única fuente, y una sección no puede terminar llamándose distinto en la
 * navegación que en el cuerpo.
 */
export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} tabIndex={-1} className="flex scroll-mt-6 flex-col gap-3">
      <h2 className="font-semibold text-foreground/50 text-sm uppercase tracking-wide">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Screenshot({
  src,
  alt,
  width,
  height,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      className="mx-auto h-auto"
      style={{ aspectRatio: `${width}/${height}` }}
    />
  );
}

export function Packages({ children }: { children: React.ReactNode }) {
  return <ul className="flex flex-col gap-3">{children}</ul>;
}

/** El nombre es también la URL en npm, así que el enlace no se escribe aparte. */
export function Package({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex flex-col gap-1 rounded-md bg-amber-100/40 p-3">
      <a
        href={`https://www.npmjs.com/package/${name}`}
        target="_blank"
        rel="noreferrer"
        className="font-medium font-mono text-sm hover:underline"
      >
        {name}
      </a>
      <span className="text-foreground/70 text-sm">{children}</span>
    </li>
  );
}

export function RepoLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="w-fit rounded-md bg-amber-100/40 px-3 py-2 font-mono text-sm hover:underline"
    >
      {children}
    </a>
  );
}

/** Una lista de tarjetas sin enlace: nombre en monoespaciada y su descripción. */
export function Items({ children }: { children: React.ReactNode }) {
  return <ul className="flex flex-col gap-3">{children}</ul>;
}

export function Item({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex flex-col gap-1 rounded-md bg-amber-100/40 p-3">
      <span className="font-medium font-mono text-sm">{name}</span>
      <span className="text-foreground/70 text-sm">{children}</span>
    </li>
  );
}

export function Fields({ children }: { children: React.ReactNode }) {
  return <ul className="flex flex-col gap-2">{children}</ul>;
}

/** Un campo tal como llega y el nombre con el que sale. */
export function Field({ from, to }: { from: string; to: string }) {
  return (
    <li className="flex items-center gap-2 rounded-md bg-amber-100/40 px-3 py-2 font-mono text-sm">
      <span className="text-foreground/60">{from}</span>
      <span aria-hidden className="text-foreground/40">
        →
      </span>
      <span>{to}</span>
    </li>
  );
}

/** Varios enlaces de cierre, uno debajo del otro. */
export function Links({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-2">{children}</div>;
}

/** Una cita con su autor; la cita es el texto y el autor, la prop. */
export function Quote({
  author,
  children,
}: {
  author: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="flex max-w-prose flex-col gap-2 border-amber-400 border-l-2 pl-4">
      <blockquote className="text-foreground/80 italic">{children}</blockquote>
      <figcaption className="text-foreground/60 text-sm">{author}</figcaption>
    </figure>
  );
}

/** Logo y título del encabezado, en la misma fila. */
export function TitleRow({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-2">{children}</div>;
}

export function Logo({
  src,
  alt,
  width,
  height,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
}) {
  return <Image src={src} alt={alt} width={width} height={height} />;
}

/** Un apartado dentro de una pestaña: un nivel debajo de `Section`. */
export function Topic({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-medium text-base text-foreground">{title}</h3>
      {children}
    </section>
  );
}
