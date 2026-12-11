import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  allowedDevOrigins: ["192.168.1.198"],
  /**
   * `mdxRs` es el compilador de MDX en Rust, el que entiende Turbopack. No
   * acepta plugins de remark ni de rehype — son funciones JS y la config cruza
   * a Rust —, así que los artículos están escritos para no necesitar ninguno:
   * el índice sale de un `export` del propio .mdx y no de los encabezados, y
   * `gfm` ya trae tablas y tachado sin plugin.
   */
  experimental: {
    mdxRs: { mdxType: "gfm" },
    agentUpgrade: "latest",
  },
};

/**
 * Los .mdx son contenido que las páginas importan, no rutas, así que
 * `pageExtensions` se queda como está: un .mdx suelto no crea una URL.
 */
export default createMDX()(nextConfig);
