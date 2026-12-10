"use client";

import { TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { motion } from "motion/react";

export type ArticleType = "engineer" | "developer";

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
