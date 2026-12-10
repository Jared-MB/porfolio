/**
 * La forma de un artículo. MDX exporta ESM igual que un módulo cualquiera, así
 * que `meta` y `sections` son `export const` dentro del propio .mdx y no hace
 * falta frontmatter ni el plugin que lo parsea.
 *
 * TypeScript llega hasta acá y no más: puede exigir que el archivo tenga estos
 * exports, pero no que el .mdx de un idioma declare las mismas secciones que el
 * de otro. Eso lo cubre `describeArticle`, que cada artículo llama desde su
 * `content.test.ts`.
 */
declare module "*.mdx" {
  export const meta: {
    title: string;
    description: string;
  };

  /**
   * Opcional: un artículo sin índice no dibuja la navegación. Acá solo se puede
   * decir `| undefined`; el `?` de verdad está en `ArticleModule`.
   */
  export const sections: { id: string; title: string }[] | undefined;

  const Body: (props: {
    components?: Record<string, React.ComponentType<never>>;
  }) => React.JSX.Element;

  export default Body;
}
