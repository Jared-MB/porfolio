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

export function SuspenseFallbackDebugger() {
  const href = useRoute("sfb");

  return (
    <DesktopApp id={href}>
      <SuspenseFallbackDebuggerShell />
    </DesktopApp>
  );
}

function SuspenseFallbackDebuggerShell() {
  const content = useWindowRoute();
  const href = useRoute("sfb");
  const { chrome } = useLocale();

  return (
    <>
      <DesktopIcon href={href}>
        <FileArchive className="size-12" />
        <DesktopIconText>{chrome.sfb}</DesktopIconText>
      </DesktopIcon>
      <Window>
        <WindowHeader>
          <WindowName>{chrome.sfb}</WindowName>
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
