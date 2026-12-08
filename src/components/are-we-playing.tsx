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

export function AreWePlaying() {
  const href = useRoute("are-we-playing");

  return (
    <DesktopApp id={href}>
      <AreWePlayingShell />
    </DesktopApp>
  );
}

function AreWePlayingShell() {
  const content = useWindowRoute();
  const href = useRoute("are-we-playing");
  const { chrome } = useLocale();

  return (
    <>
      <DesktopIcon href={href}>
        <AppWindow className="size-12" />
        <DesktopIconText>{chrome.areWePlaying}</DesktopIconText>
      </DesktopIcon>
      <Window>
        <WindowHeader>
          <WindowName>{chrome.areWePlaying}</WindowName>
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
