"use client";

import { DesktopApp } from "@dayos/core";
import { useWindowRoute } from "@dayos/next";
import { FileArchive, Minus, Square, X } from "lucide-react";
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

export function Dayos() {
  const href = useRoute("dayos");

  return (
    <DesktopApp id={href}>
      <DayosShell />
    </DesktopApp>
  );
}

function DayosShell() {
  const content = useWindowRoute();
  const href = useRoute("dayos");
  const { chrome } = useLocale();

  return (
    <>
      <DesktopIcon href={href}>
        <FileArchive className="size-12" />
        <DesktopIconText>{chrome.dayos}</DesktopIconText>
      </DesktopIcon>
      <Window
        defaultSize={{
          height: 600,
          width: 1180,
        }}
      >
        <WindowHeader>
          <WindowName>{chrome.dayos}</WindowName>
          <WindowActions>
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
