import { articleLoader } from "@/components/article/loader";

export const getArticle = articleLoader({
  en: () => import("./en.mdx"),
  es: () => import("./es.mdx"),
});
