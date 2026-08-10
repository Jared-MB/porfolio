"use client";

import { DesktopApp } from "@dayos/core";
import { useWindowRoute } from "@dayos/next";
import { Square, X } from "lucide-react";
import Image from "next/image";
import { useLocale, useRoute } from "@/i18n/locale-context";
import { DesktopIcon, DesktopIconText } from "./ui/desktop";
import {
  Window,
  WindowActions,
  WindowClose,
  WindowContent,
  WindowExpand,
  WindowHeader,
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
  const { chrome } = useLocale();

  return (
    <>
      <DesktopIcon>
        <Image
          src="/cruz-roja.avif"
          alt={chrome.redCrossLogo}
          className="size-12 aspect-8/9 object-contain"
          width={64}
          height={72}
        />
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
