import mdx from "@mdx-js/rollup";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Next compila los .mdx con mdxRs, que vitest no usa; acá hace falta el
  // plugin equivalente para que un test pueda importar un artículo.
  plugins: [mdx(), react()],
  resolve: {
    alias: { "@": new URL("./src", import.meta.url).pathname },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
  },
});
