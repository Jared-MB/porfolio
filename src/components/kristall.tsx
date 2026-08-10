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
  const { chrome } = useLocale();

  return (
    <>
      <DesktopIcon>
        <Image
          src="/kristall.webp"
          alt={chrome.kristallLogo}
          className="size-12"
          width={48}
          height={48}
        />
        <DesktopIconText>{chrome.kristall}</DesktopIconText>
      </DesktopIcon>
      <Window>
        <WindowHeader>
          <WindowName>{chrome.kristall}</WindowName>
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
