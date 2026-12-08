"use client";

import { DesktopApp } from "@dayos/core";
import { useWindowRoute } from "@dayos/next";
import { AppWindow, Minus, Square, X } from "lucide-react";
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

export function OpenJSChat() {
  const href = useRoute("open-js-chat");

  return (
    <DesktopApp id={href}>
      <OpenJSChatShell />
    </DesktopApp>
  );
}

function OpenJSChatShell() {
  const content = useWindowRoute();
  const href = useRoute("open-js-chat");
  const { chrome } = useLocale();

  return (
    <>
      <DesktopIcon href={href}>
        <AppWindow className="size-12" />
        <DesktopIconText>{chrome.openJsChat}</DesktopIconText>
      </DesktopIcon>
      <Window>
        <WindowHeader>
          <WindowName>{chrome.openJsChat}</WindowName>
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
