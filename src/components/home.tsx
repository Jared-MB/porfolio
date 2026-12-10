"use client";

import { DesktopApp } from "@dayos/core";
import { useWindowRoute } from "@dayos/next";
import { FileText, Minus, Square, X } from "lucide-react";
import { useLocale, useRoute } from "@/i18n/locale-context";
import { DesktopIcon, DesktopIconText } from "./ui/desktop";

import {
  Window,
  WindowActions,
  WindowClose,
  WindowContent,
  WindowExpand,
  WindowHeader,
  WindowMinimize,
  WindowName,
} from "./ui/window";

export function Home() {
  const href = useRoute("home");

  return (
    <DesktopApp id={href}>
      <HomeShell />
    </DesktopApp>
  );
}

function HomeShell() {
  const content = useWindowRoute();
  const href = useRoute("home");
  const { chrome } = useLocale();

  return (
    <>
      <DesktopIcon href={href}>
        <FileText className="size-12" />
        <DesktopIconText>{chrome.home}</DesktopIconText>
      </DesktopIcon>
      <Window
        defaultSize={{
          height: 540,
          width: 760,
        }}
      >
        <WindowHeader className="bg-window">
          <WindowName className="text-foreground/70">{chrome.home}</WindowName>
          <WindowActions className="text-foreground/70!">
            <WindowMinimize>
              <Minus className="size-4" />
            </WindowMinimize>
            <WindowExpand>
              <Square className="size-4" />
            </WindowExpand>
            <WindowClose>
              <X className="size-4" />
            </WindowClose>
          </WindowActions>
        </WindowHeader>
        <WindowContent>{content}</WindowContent>
      </Window>
    </>
  );
}
