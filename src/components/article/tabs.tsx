"use client";

import {
  TabsList,
  TabsPanel,
  Tabs as TabsRoot,
  TabsTab,
} from "@ui-sdk/react/tabs";
import { Children, isValidElement, type ReactElement } from "react";

type TabProps = {
  id: string;
  /** El puesto. */
  label: string;
  /** Las fechas, debajo del puesto en la pestaña. */
  period: string;
  children: React.ReactNode;
};

/**
 * Una pestaña tal como la escribe el .mdx. No dibuja nada por sí misma: `Tabs`
 * lee sus props y arma la lista y los paneles. Vive en este archivo, de
 * cliente, para que llegue con sus props intactas y no ya renderizada.
 */
export function Tab(_props: TabProps) {
  return null;
}

/**
 * Los paneles quedan en el HTML del servidor con `hidden="until-found"` en vez
 * de desmontarse: el contenido de las dos estancias es indexable, Ctrl+F lo
 * encuentra y selecciona su pestaña, y cambiar de pestaña no vuelve a montar
 * nada. Las flechas cambian de panel sin confirmar (activación automática).
 */
export function Tabs({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const tabs = Children.toArray(children)
    .filter((child): child is ReactElement<TabProps> => isValidElement(child))
    .map((child) => ({ ...child.props, content: child.props.children }));

  return (
    <TabsRoot
      defaultValue={tabs[0]?.id}
      hiddenUntilFound
      className="flex flex-col gap-6"
    >
      <TabsList
        aria-label={label}
        className="flex flex-wrap gap-6 border-foreground/15 border-b"
      >
        {tabs.map((tab) => (
          <TabsTab
            key={tab.id}
            value={tab.id}
            className="-mb-px flex flex-col items-start gap-0.5 border-transparent border-b-2 pb-3 text-left text-foreground/60 hover:text-foreground data-selected:border-amber-400 data-selected:text-foreground"
          >
            <span className="font-medium text-sm">{tab.label}</span>
            <span className="text-current/70 text-xs">{tab.period}</span>
          </TabsTab>
        ))}
      </TabsList>

      {tabs.map((tab) => (
        <TabsPanel key={tab.id} value={tab.id}>
          <div className="flex flex-col gap-8">{tab.content}</div>
        </TabsPanel>
      ))}
    </TabsRoot>
  );
}
