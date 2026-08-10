import type { Metadata } from "next";
import { getDictionary } from "@/i18n/get-dictionary";
import { localeFrom } from "@/i18n/params";
import { articleComponents } from "./article-components";
import { getArticle } from "./content";
import { TableOfContents } from "./table-of-contents";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = await localeFrom(params);
  const { meta } = await getArticle(locale);
  return meta;
}

/**
 * El ancho que decide si cabe la navegación es el de la ventana, no el de la
 * pantalla — la ventana se redimensiona sola — así que la condición es una
 * container query y no un breakpoint.
 */
export default async function DayosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await localeFrom(params);
  const [{ default: Body, sections }, t] = await Promise.all([
    getArticle(locale),
    getDictionary(locale),
  ]);

  return (
    <div className="@container">
      <div className="mx-auto flex max-w-3xl gap-16 p-6 @3xl:max-w-5xl">
        <TableOfContents sections={sections} label={t.article.onThisPage} />
        <article className="flex min-w-0 flex-1 flex-col gap-8 text-foreground">
          <Body components={articleComponents(sections)} />
        </article>
      </div>
    </div>
  );
}
