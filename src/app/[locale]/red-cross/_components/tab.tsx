"use client";

import { motion } from "motion/react";
import { createContext, useContext } from "react";

export type ArticleType = "engineer" | "developer";

export const ArticleContext = createContext<{
  article: ArticleType;
  setArticle: (article: ArticleType) => void;
} | null>(null);

export function TabContent({
  children,
  tag,
}: {
  children: React.ReactNode;
  tag: ArticleType;
}) {
  const context = useContext(ArticleContext);

  if (!context)
    throw new Error("TabContent must be used within ArticleContext");

  const { article } = context;

  if (article !== tag) return null;

  return <div>{children}</div>;
}

export function TabItem({
  children,
  tag,
}: {
  children: React.ReactNode;
  tag: ArticleType;
}) {
  const context = useContext(ArticleContext);

  if (!context) throw new Error("TabItem must be used within ArticleContext");

  const { article, setArticle } = context;

  return (
    <li data-active={article === tag} className="group">
      <button
        type="button"
        className="flex flex-col items-start px-8 py-6 hover:bg-muted/15 w-full h-full justify-center"
        onClick={() => setArticle(tag)}
      >
        {children}
      </button>
      {article === tag && (
        <motion.div
          layoutId="tab-indicator"
          className="h-px w-full bg-amber-400"
          style={{ borderRadius: 4 }}
        />
      )}
    </li>
  );
}
