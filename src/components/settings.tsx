"use client";

import { DesktopApp } from "@dayos/core";
import { useWindowRoute } from "@dayos/next";
import { Minus, SettingsIcon, Square, X } from "lucide-react";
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

export function Settings() {
  const href = useRoute("settings");

  return (
    <DesktopApp id={href}>
      <SettingsShell />
    </DesktopApp>
  );
}

function SettingsShell() {
  const content = useWindowRoute();
  const href = useRoute("settings");
  const { chrome } = useLocale();

  return (
    <>
      <DesktopIcon href={href}>
        <SettingsIcon className="size-12" />
        <DesktopIconText>{chrome.settings}</DesktopIconText>
      </DesktopIcon>
      <Window>
        <WindowHeader>
          <WindowName>{chrome.settings}</WindowName>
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
