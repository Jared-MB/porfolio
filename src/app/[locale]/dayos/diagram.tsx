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
