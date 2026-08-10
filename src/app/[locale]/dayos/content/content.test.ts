import { describe, expect, it } from "vitest";
import { LOCALES } from "@/i18n/config";
import * as en from "./en.mdx";
import * as es from "./es.mdx";

/**
 * TypeScript llega hasta exigir que un .mdx tenga `meta` y `sections`, pero no
 * puede exigir que dos idiomas declaren las mismas secciones: el .mdx no es un
 * módulo tipado, es contenido. Sin esto, olvidarse una sección al traducir
 * renderiza un artículo al que le falta un pedazo, en silencio.
 *
 * `Section` tira si un id no está en el índice, así que un id mal escrito ya se
 * ve al renderizar. Lo que se escapa es lo contrario: una sección declarada en
 * el índice que nadie escribió en el cuerpo, y la comparación de ids la agarra.
 */
const ARTICLES = { en, es };

describe("el artículo de dayos", () => {
  it("existe en todos los idiomas del sitio", () => {
    expect(Object.keys(ARTICLES).sort()).toEqual([...LOCALES].sort());
  });

  it("declara las mismas secciones, en el mismo orden, en cada idioma", () => {
    const ids = Object.values(ARTICLES).map((article) =>
      article.sections.map((section) => section.id),
    );
    for (const other of ids.slice(1)) expect(other).toEqual(ids[0]);
  });

  it("le pone título a cada sección y no repite ninguno", () => {
    for (const [locale, article] of Object.entries(ARTICLES)) {
      const titles = article.sections.map((section) => section.title);
      expect(
        titles.every((title) => title.trim() !== ""),
        locale,
      ).toBe(true);
      expect(new Set(titles).size, locale).toBe(titles.length);
    }
  });

  it("trae metadatos propios en cada idioma", () => {
    for (const [locale, article] of Object.entries(ARTICLES)) {
      expect(article.meta.title.trim(), locale).not.toBe("");
      expect(article.meta.description.trim(), locale).not.toBe("");
    }
  });
});
