"use client";

import { Tabs, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { motion } from "motion/react";
import { createContext, useContext, useState } from "react";

export type ArticleType = "engineer" | "developer";

const ActiveTabContext = createContext<ArticleType>("engineer");

export function ArticleTabs({
  children,
  defaultValue,
}: {
  children: React.ReactNode;
  defaultValue: ArticleType;
}) {
  const [value, setValue] = useState<ArticleType>(defaultValue);
  return (
    <ActiveTabContext.Provider value={value}>
      <Tabs value={value} onValueChange={(v) => setValue(v as ArticleType)}>
        {children}
      </Tabs>
    </ActiveTabContext.Provider>
  );
}

/** Renders its children only while `tag` is the selected tab (not a tab panel). */
export function WhenTab({
  children,
  tag,
}: {
  children: React.ReactNode;
  tag: ArticleType;
}) {
  return useContext(ActiveTabContext) === tag ? <>{children}</> : null;
}

/** Shows the reading time (in minutes) of the currently selected tab. */
export function ReadingTime({
  minutes,
}: {
  minutes: Record<ArticleType, number>;
}) {
  const value = minutes[useContext(ActiveTabContext)];
  return <>{value === 1 ? "1 minuto" : `${value} minutos`}</>;
}

export function TabContent({
  children,
  tag,
}: {
  children: React.ReactNode;
  tag: ArticleType;
}) {
  return (
    <TabsPanel value={tag}>
      <div>{children}</div>
    </TabsPanel>
  );
}

export function TabItem({
  children,
  tag,
}: {
  children: React.ReactNode;
  tag: ArticleType;
}) {
  return (
    <TabsTab
      value={tag}
      className="group relative flex h-full w-full flex-col items-start justify-center px-8 py-6 text-left hover:bg-muted/15"
    >
      {(state) => (
        <>
          {children}
          {state.selected && (
            <motion.span
              layoutId="tab-indicator"
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-px bg-amber-400"
              style={{ borderRadius: 4 }}
            />
          )}
        </>
      )}
    </TabsTab>
  );
}
