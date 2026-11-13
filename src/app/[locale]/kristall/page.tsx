import {
  ArticlePage,
  articleMetadata,
} from "@/components/article/article-page";
import { getArticle } from "./content";

export const generateMetadata = articleMetadata(getArticle);

export default function KristallPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return <ArticlePage params={params} load={getArticle} />;
}
