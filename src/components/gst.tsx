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
  const { chrome } = useLocale();

  return (
    <>
      <DesktopIcon>
        <Image
          src="/gst.avif"
          alt={chrome.gstLogo}
          className="size-12 object-contain"
          width={48}
          height={48}
        />
        <DesktopIconText>{chrome.gst}</DesktopIconText>
      </DesktopIcon>
      <Window>
        <WindowHeader>
          <WindowName>{chrome.gst}</WindowName>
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
