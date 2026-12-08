"use client";

import { DesktopApp } from "@dayos/core";
import { useWindowRoute } from "@dayos/next";
import { Minus, Square, X } from "lucide-react";
import { useLocale, useRoute } from "@/i18n/locale-context";
import { GstIcon } from "./app-icons";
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

export function GST() {
  const href = useRoute("gst");

  return (
    <DesktopApp id={href}>
      <GSTShell />
    </DesktopApp>
  );
}

function GSTShell() {
  const content = useWindowRoute();
  const href = useRoute("gst");
  const { chrome } = useLocale();

  return (
    <>
      <DesktopIcon href={href}>
        <GstIcon className="size-12" label={chrome.gstLogo} />
        <DesktopIconText>{chrome.gst}</DesktopIconText>
      </DesktopIcon>
      <Window>
        <WindowHeader>
          <WindowName>{chrome.gst}</WindowName>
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
