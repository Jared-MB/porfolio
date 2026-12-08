"use client";

import { DesktopApp } from "@dayos/core";
import { useWindowRoute } from "@dayos/next";
import { Minus, Square, X } from "lucide-react";
import { useLocale, useRoute } from "@/i18n/locale-context";
import { KristallIcon } from "./app-icons";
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

export function Kristall() {
  const href = useRoute("kristall");

  return (
    <DesktopApp id={href}>
      <KristallShell />
    </DesktopApp>
  );
}

function KristallShell() {
  const content = useWindowRoute();
  const href = useRoute("kristall");
  const { chrome } = useLocale();

  return (
    <>
      <DesktopIcon href={href}>
        <KristallIcon className="size-12" label={chrome.kristallLogo} />
        <DesktopIconText>{chrome.kristall}</DesktopIconText>
      </DesktopIcon>
      <Window>
        <WindowHeader>
          <WindowName>{chrome.kristall}</WindowName>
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
