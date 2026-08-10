import {
  A,
  Code,
  Diagram,
  H1,
  Intro,
  Note,
  P,
  Package,
  Packages,
  Pre,
  RepoLink,
  Screenshot,
  Section,
} from "./prose";

/**
 * Lo que el .mdx tiene a mano. Los de minúscula son la salida de markdown —
 * `p`, `a`, un bloque cercado — y los de mayúscula, los que el artículo escribe
 * a propósito.
 *
 * `Section` se arma acá y no se importa derecho porque necesita el título, y el
 * título sale de la lista de secciones del propio artículo: el .mdx solo pone
 * el id, así que el índice y el cuerpo no pueden discrepar aunque se traduzcan
 * por separado.
 */
export function articleComponents(sections: { id: string; title: string }[]) {
  const titleOf = new Map(sections.map(({ id, title }) => [id, title]));

  return {
    p: P,
    a: A,
    code: Code,
    pre: Pre,
    h1: H1,
    Intro,
    Note,
    Diagram,
    Screenshot,
    Packages,
    Package,
    RepoLink,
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
