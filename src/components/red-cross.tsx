"use client";

import { DesktopApp } from "@dayos/core";
import { useWindowRoute } from "@dayos/next";
import { Minus, Square, X } from "lucide-react";
import Link from "next/link";
import { useLocale, useRoute } from "@/i18n/locale-context";
import { RedCrossIcon } from "./app-icons";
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

export function RedCross() {
  const href = useRoute("red-cross");

  return (
    <DesktopApp id={href}>
      <RedCrossShell />
    </DesktopApp>
  );
}

function RedCrossShell() {
  const content = useWindowRoute();
  const href = useRoute("red-cross");
  const { chrome } = useLocale();

  return (
    <>
      <DesktopIcon render={<Link href={href} />}>
        <RedCrossIcon className="size-12" label={chrome.redCrossLogo} />
        <DesktopIconText>{chrome.redCross}</DesktopIconText>
      </DesktopIcon>
      <Window
        defaultSize={{
          height: 720,
          width: 1080,
        }}
      >
        <WindowHeader>
          <WindowName>{chrome.redCross}</WindowName>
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
