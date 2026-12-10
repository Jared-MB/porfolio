"use client";

import { useState } from "react";
import { OnThisPage } from "@/components/article/on-this-page";
import { Separator } from "@/components/ui/separator";
import { JobDuration, JobTitle } from "../../_components/job";
import {
  ArticleContext,
  type ArticleType,
  TabContent,
  TabItem,
} from "../../_components/tab";
import { ProductEngineer } from "./product-engineer";

export function ArticlesTabs() {
  const [article, setArticle] = useState<ArticleType>("engineer");

  return (
    <ArticleContext value={{ article, setArticle }}>
      <nav>
        <ul className="grid grid-cols-2">
          <TabItem tag="engineer">
            <JobTitle>
              Ingeniero de Producto & Experiencia de Desarrollo
            </JobTitle>
            <JobDuration>Enero 2026 - Julio 2026</JobDuration>
          </TabItem>
          <TabItem tag="developer">
            <JobTitle>Desarrollador de Software</JobTitle>
            <JobDuration>Noviembre 2024 - Diciembre 2025</JobDuration>
          </TabItem>
        </ul>
      </nav>
      <Separator />
      <OnThisPage label="En esta página">
        <TabContent tag="engineer">
          <ProductEngineer />
        </TabContent>
        <TabContent tag="developer">
          <div className="flex flex-col gap-4">
            <input />
          </div>
        </TabContent>
      </OnThisPage>
    </ArticleContext>
  );
}
