"use client";

import {
  TooltipArrow,
  TooltipContent as TooltipContentPrimitive,
  Tooltip as TooltipRoot,
  TooltipTrigger as TooltipTriggerPrimitive,
} from "@ui-sdk/react/tooltip";
import type * as React from "react";
import { cn } from "@/lib/utils";

function Tooltip({
  delay = 0,
  ...props
}: React.ComponentProps<typeof TooltipRoot>) {
  return <TooltipRoot delay={delay} {...props} />;
}

function TooltipTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TooltipTriggerPrimitive>) {
  return <TooltipTriggerPrimitive className={cn(className)} {...props} />;
}

function TooltipContent({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof TooltipContentPrimitive>, "children"> & {
  children?: React.ReactNode;
}) {
  return (
    <TooltipContentPrimitive
      // El contenido se renderiza en su lugar, y los tooltips viven dentro de
      // párrafos: un `div` ahí es HTML inválido y rompe la hidratación.
      render={<span />}
      className={cn(
        "z-50 m-0 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 overflow-visible rounded-md border-0 bg-foreground px-3 py-1.5 text-background text-xs",
        "transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-95 data-starting-style:scale-95 data-ending-style:opacity-0 data-starting-style:opacity-0 data-instant:transition-none motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100",
        className,
      )}
      {...props}
    >
      {children}
      <TooltipArrow
        render={<span />}
        className="absolute size-2.5 rotate-45 rounded-[2px] bg-foreground data-[side=bottom]:top-0 data-[side=left]:left-full data-[side=right]:left-0 data-[side=top]:top-full data-[side=bottom]:-translate-y-1/2 data-[side=top]:-translate-y-1/2 data-[side=left]:-translate-x-1/2 data-[side=right]:-translate-x-1/2"
      />
    </TooltipContentPrimitive>
  );
}

export { Tooltip, TooltipContent, TooltipTrigger };
