import type { Locale } from "@/i18n/config";
import {
  A,
  Code,
  Field,
  Fields,
  H1,
  Handwriting,
  Intro,
  Item,
  Items,
  Links,
  Logo,
  Note,
  P,
  Package,
  Packages,
  Pre,
  Quote,
  RepoLink,
  Screenshot,
  Section,
  TitleRow,
  Topic,
} from "./prose";
import { Tab, Tabs } from "./tabs";

/**
 * Lo que el .mdx tiene a mano. Los de minúscula son la salida de markdown —
 * `p`, `a`, un bloque cercado — y los de mayúscula, los que el artículo escribe
 * a propósito.
 *
 * `Section` se arma acá y no se importa derecho porque necesita el título, y el
 * título sale de la lista de secciones del propio artículo: el .mdx solo pone
 * el id, así que el índice y el cuerpo no pueden discrepar aunque se traduzcan
 * por separado.
 *
 * `extra` es para lo que solo un artículo usa — los diagramas de DayOS, por
 * ejemplo —: meterlo acá lo volvería parte del vocabulario de todos.
 */
export type ArticleComponents = ReturnType<typeof articleComponents>;

export function articleComponents(
  sections: { id: string; title: string }[],
  locale: Locale,
  extra: Record<string, React.ComponentType<never>> = {},
) {
  const titleOf = new Map(sections.map(({ id, title }) => [id, title]));

  return {
    ...extra,
    p: P,
    a: ({ href, children }: { href?: string; children?: React.ReactNode }) => (
      <A href={href} locale={locale}>
        {children}
      </A>
    ),
    code: Code,
    pre: Pre,
    h1: H1,
    Intro,
    Note,
    Screenshot,
    Packages,
    Items,
    Item,
    Fields,
    Field,
    Links,
    Quote,
    TitleRow,
    Logo,
    Topic,
    Tabs,
    Tab,
    Package,
    RepoLink,
    Handwriting,
    Section: ({ id, children }: { id: string; children: React.ReactNode }) => {
      const title = titleOf.get(id);
      if (title === undefined) {
        throw new Error(
          `La sección "${id}" no está en el índice del artículo. Agregala al export \`sections\` del .mdx o corregí el id.`,
        );
      }
      return (
        <Section id={id} title={title}>
          {children}
        </Section>
      );
    },
  };
}
