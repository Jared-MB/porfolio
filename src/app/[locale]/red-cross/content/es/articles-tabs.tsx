"use client";

import { Tabs, TabsList } from "@ui-sdk/react/tabs";
import { OnThisPage } from "@/components/article/on-this-page";
import { Separator } from "@/components/ui/separator";
import { JobDuration, JobTitle } from "../../_components/job";
import { TabContent, TabItem } from "../../_components/tab";
import { ProductEngineer } from "./product-engineer";

export function ArticlesTabs() {
  return (
    <Tabs defaultValue="engineer">
      <TabsList
        aria-label="Etapas en la Cruz Roja"
        className="grid grid-cols-2"
      >
        <TabItem tag="engineer">
          <JobTitle>Ingeniero de Producto & Experiencia de Desarrollo</JobTitle>
          <JobDuration>Enero 2026 - Julio 2026</JobDuration>
        </TabItem>
        <TabItem tag="developer">
          <JobTitle>Desarrollador de Software</JobTitle>
          <JobDuration>Noviembre 2024 - Diciembre 2025</JobDuration>
        </TabItem>
      </TabsList>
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
    </Tabs>
  );
}
