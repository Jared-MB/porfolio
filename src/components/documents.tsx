"use client";

import { DesktopApp } from "@dayos/core";
import { useDynamicWindows, useWindowRoute } from "@dayos/next";
import { Folder, Minus, Square, X } from "lucide-react";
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

export function Documents() {
  const href = useRoute("documents");

  return (
    <>
      <DesktopApp id={href}>
        <DocumentsShell />
      </DesktopApp>
      <Files />
    </>
  );
}

function DocumentsShell() {
  const content = useWindowRoute();
  const href = useRoute("documents");
  const { chrome } = useLocale();

  return (
    <>
      <DesktopIcon href={href}>
        <Folder className="size-12" />
        <DesktopIconText>{chrome.documents}</DesktopIconText>
      </DesktopIcon>
      <Window>
        <WindowHeader>
          <WindowName>{chrome.documentsWindow}</WindowName>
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

function Files() {
  // El patrón también lleva prefijo, o en español no habría ventana por
  // documento: la que abre `/es/documents/violin.avif` es esta misma.
  const pattern = useRoute("file");
  const windows = useDynamicWindows(pattern);

  return windows.map(({ href, params }) => (
    <DesktopApp id={href} key={href}>
      <FileShell file={params.file} />
    </DesktopApp>
  ));
}

function FileShell({ file }: { file: string }) {
  const content = useWindowRoute();

  return (
    <Window
      className="window"
      defaultPosition={{ x: 220, y: 140 }}
      defaultSize={{ width: 520, height: 726 }}
      keepMounted
    >
      <WindowHeader className="window-header">
        <WindowName className="window-title">{file}</WindowName>
        <WindowActions className="window-actions">
          <WindowExpand className="window-button">▢</WindowExpand>
          <WindowClose className="window-button">✕</WindowClose>
        </WindowActions>
      </WindowHeader>
      <WindowContent className="window-content">{content}</WindowContent>
    </Window>
  );
}
