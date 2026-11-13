import type { Metadata } from "next";
import { getDictionary } from "@/i18n/get-dictionary";
import { localeFrom } from "@/i18n/params";
import { articleComponents } from "./article-components";
import type { articleLoader } from "./loader";
import { TableOfContents } from "./table-of-contents";

type Params = { params: Promise<{ locale: string }> };
type Load = ReturnType<typeof articleLoader>;

/** El `generateMetadata` de una página de artículo: sale del `meta` del .mdx. */
export const articleMetadata =
  (load: Load) =>
  async ({ params }: Params): Promise<Metadata> => {
    const { meta } = await load(await localeFrom(params));
    return meta;
  };

/**
 * El ancho que decide si cabe la navegación es el de la ventana, no el de la
 * pantalla — la ventana se redimensiona sola — así que la condición es una
 * container query y no un breakpoint.
 *
 * Todos los artículos comparten esta página: la ruta solo aporta de dónde salen
 * los .mdx y, si hace falta, los componentes que ningún otro artículo usa.
 */
export async function ArticlePage({
  params,
  load,
  components,
}: Params & {
  load: Load;
  components?: Record<string, React.ComponentType<never>>;
}) {
  const locale = await localeFrom(params);
  const [{ default: Body, sections = [] }, t] = await Promise.all([
    load(locale),
    getDictionary(locale),
  ]);

  return (
    <div className="@container">
      <div className="mx-auto flex max-w-3xl gap-16 p-6 @3xl:max-w-5xl">
        {sections.length > 0 && (
          <TableOfContents sections={sections} label={t.article.onThisPage} />
        )}
        <article className="flex min-w-0 flex-1 flex-col gap-8 text-foreground">
          <Body components={articleComponents(sections, locale, components)} />
        </article>
      </div>
    </div>
  );
}
