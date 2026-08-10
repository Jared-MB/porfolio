import type { Metadata } from "next";
import { articleComponents } from "./article-components";
import { getArticle } from "./content";
import { TableOfContents } from "./table-of-contents";

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getArticle("en");
  return meta;
}

/**
 * El ancho que decide si cabe la navegación es el de la ventana, no el de la
 * pantalla — la ventana se redimensiona sola — así que la condición es una
 * container query y no un breakpoint.
 */
export default async function DayosPage() {
  const { default: Body, sections } = await getArticle("en");

  return (
    <div className="@container">
      <div className="mx-auto flex max-w-3xl gap-16 p-6 @3xl:max-w-5xl">
        <TableOfContents sections={sections} />
        <article className="flex min-w-0 flex-1 flex-col gap-8 text-foreground">
          <Body components={articleComponents(sections)} />
        </article>
      </div>
    </div>
  );
}
