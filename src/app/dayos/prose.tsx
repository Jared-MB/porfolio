import Image from "next/image";

/**
 * Todo lo que tiene un `className` o un número vive acá, y por eso el artículo
 * en .mdx no tiene ninguno de los dos: quien traduce escribe prosa y nada más.
 */

/** El párrafo de markdown, que es casi todo el artículo. */
export function P({ children }: { children?: React.ReactNode }) {
  return <p className="text-foreground/80">{children}</p>;
}

/** El encabezado del artículo: título y entrada. */
export function Intro({ children }: { children: React.ReactNode }) {
  return <header className="flex flex-col gap-2">{children}</header>;
}

export function H1({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="font-semibold text-2xl text-foreground leading-tight">
      {children}
    </h1>
  );
}

/** Un aparte, más chico y más apagado que el cuerpo. */
export function Note({ children }: { children: React.ReactNode }) {
  return <p className="text-foreground/60 text-sm">{children}</p>;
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
 * abrir en otra pestaña es para los que salen del sitio, y un ancla o una ruta
 * propia se quedan acá.
 */
export function A({
  href = "",
  children,
}: {
  href?: string;
  children?: React.ReactNode;
}) {
  const isExternal = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      {...(isExternal ? { target: "_blank", rel: "noreferrer" } : {})}
      className="underline underline-offset-2 hover:text-foreground"
    >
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

/**
 * Los diagramas son SVG generados en build desde `diagrams/*.mmd` con
 * mermaid-cli (`npm run diagrams`), no mermaid en el cliente: el artículo habla
 * justamente de que la ventana viaja en el HTML del servidor, así que meterle
 * un renderer de diagramas al bundle sería contradecirse.
 *
 * El `width` natural del SVG es también su ancho máximo: a tamaño natural la
 * tipografía del diagrama coincide con la de la prosa, y estirarlo la haría
 * más grande que el texto que lo explica.
 *
 * Las medidas viven acá, indexadas por id, porque no son prosa: el artículo
 * solo aporta el `alt` y el pie, que sí cambian con el idioma.
 */
const DIAGRAMS = {
  composition: { src: "/dayos/composition.svg", width: 333, height: 493 },
  "server-render": { src: "/dayos/server-render.svg", width: 924, height: 704 },
  "url-sync": { src: "/dayos/url-sync.svg", width: 371, height: 655 },
} as const;

export function Diagram({
  id,
  alt,
  caption,
}: {
  id: keyof typeof DIAGRAMS;
  alt: string;
  caption: string;
}) {
  // Desde el .mdx el id llega como string suelto, sin que TypeScript lo mire.
  const diagram = DIAGRAMS[id];
  if (diagram === undefined) {
    throw new Error(
      `No hay un diagrama con id "${id}". Los que hay: ${Object.keys(DIAGRAMS).join(", ")}.`,
    );
  }
  const { src, width, height } = diagram;

  return (
    <figure className="flex flex-col gap-2">
      <div className="overflow-x-auto rounded-md bg-amber-100/40 p-3">
        {/* biome-ignore lint/performance/noImgElement: es un SVG estático, no hay nada que optimizar */}
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          className="mx-auto h-auto w-full"
          style={{ maxWidth: width }}
        />
      </div>
      <figcaption className="text-foreground/60 text-sm">{caption}</figcaption>
    </figure>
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
