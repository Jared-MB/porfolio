import {
  ArticlePage,
  articleMetadata,
} from "@/components/article/article-page";
import { getArticle } from "./content";
import { Diagram } from "./diagram";

export const generateMetadata = articleMetadata(getArticle);

export default function DayosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <ArticlePage params={params} load={getArticle} components={{ Diagram }} />
  );
}
